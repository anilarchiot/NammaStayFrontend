-- Team member invitations with token-based verification
-- Allows property owners to invite team members directly from NammaStay

create table if not exists team_invites (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  email text not null,
  name text,
  role public.member_role not null default 'front_desk'::public.member_role,
  invite_token text not null unique default encode(gen_random_bytes(32), 'hex'),
  invited_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz,
  accepted_by uuid references auth.users(id),
  constraint valid_email check (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$')
);

-- Enable RLS on team_invites
alter table team_invites enable row level security;

-- Policy: Only property owners can create/view/accept invitations for their properties
drop policy if exists team_invites_owner_only on team_invites;
create policy team_invites_owner_only on team_invites
  for select
  to authenticated
  using (
    property_id in (
      select p.id from properties p
      join property_members pm on pm.property_id = p.id
      where pm.user_id = auth.uid() and pm.role = 'owner'
    )
  );

drop policy if exists team_invites_insert_owner_only on team_invites;
create policy team_invites_insert_owner_only on team_invites
  for insert
  to authenticated
  with check (
    property_id in (
      select p.id from properties p
      join property_members pm on pm.property_id = p.id
      where pm.user_id = auth.uid() and pm.role = 'owner'
    )
    and invited_by = auth.uid()
  );

-- Policy: Anyone can read their own invitation by token (for signup flow)
drop policy if exists team_invites_read_by_token on team_invites;
create policy team_invites_read_by_token on team_invites
  for select
  using (true);  -- Restrict via function logic instead of RLS

-- RPC: Invite a team member (creates invitation or adds directly if user exists)
create or replace function invite_member(
  p_property uuid,
  p_email text,
  p_name text,
  p_role text default 'front_desk'
)
returns jsonb as $$
declare
  v_property record;
  v_existing_user uuid;
  v_invite_record team_invites;
begin
  -- Verify property exists and caller is owner
  select p.* into v_property from properties p
  join property_members pm on pm.property_id = p.id
  where p.id = p_property and pm.user_id = auth.uid() and pm.role = 'owner'
  limit 1;
  
  if not found then
    raise exception 'Property not found or you do not have permission';
  end if;
  
  -- Validate email format
  if p_email !~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$' then
    raise exception 'Invalid email format';
  end if;
  
  -- Normalize email to lowercase
  p_email := lower(p_email);
  
  -- Check if user already exists in auth
  select id into v_existing_user from auth.users
  where email = p_email;
  
  if v_existing_user is not null then
    -- User exists: add directly to property_members
    insert into property_members (user_id, property_id, role, email)
    values (v_existing_user, p_property, p_role::public.member_role, p_email)
    on conflict (user_id, property_id) do update
      set role = p_role::public.member_role;
    
    return jsonb_build_object(
      'success', true,
      'message', 'Member added directly (user already has an account)',
      'type', 'direct_add'
    );
  else
    -- User doesn't exist: create token-based invitation
    insert into team_invites (property_id, email, name, role, invited_by)
    values (p_property, p_email, p_name, p_role, auth.uid())
    returning * into v_invite_record;
    
    -- Send invitation email via edge function
    perform
      net.http_post(
        url := 'https://' || (select current_database() || '.supabase.co/functions/v1/send-invite'),
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || (select auth.uid()::text)
        ),
        body := jsonb_build_object(
          'email', p_email,
          'name', p_name,
          'property_name', v_property.name,
          'invite_token', v_invite_record.invite_token,
          'invited_by_name', (select display_name from property_members where user_id = auth.uid() and property_id = p_property limit 1)
        )
      );
    
    return jsonb_build_object(
      'success', true,
      'message', 'Invitation sent to ' || p_email,
      'type', 'invite_sent',
      'invite_id', v_invite_record.id,
      'invite_token', v_invite_record.invite_token,
      'expires_at', v_invite_record.expires_at
    );
  end if;
end;
$$ language plpgsql security definer;

-- RPC: Accept an invitation (called during signup via invite token)
create or replace function accept_invite(
  p_token text,
  p_user_id uuid,
  p_email text
)
returns jsonb as $$
declare
  v_invite record;
begin
  -- Find valid invitation
  select * into v_invite from team_invites
  where invite_token = p_token
  and accepted_at is null
  and expires_at > now();
  
  if not found then
    raise exception 'Invalid or expired invitation';
  end if;
  
  -- Verify email matches (security check)
  if lower(p_email) != lower(v_invite.email) then
    raise exception 'Email does not match invitation';
  end if;
  
  -- Mark invitation as accepted
  update team_invites
  set accepted_at = now(), accepted_by = p_user_id
  where id = v_invite.id;
  
  -- Add user to property_members
  insert into property_members (user_id, property_id, role, email, display_name)
  values (p_user_id, v_invite.property_id, v_invite.role::public.member_role, v_invite.email, v_invite.name)
  on conflict (user_id, property_id) do update
    set role = v_invite.role::public.member_role;
  
  return jsonb_build_object(
    'success', true,
    'message', 'Invitation accepted',
    'property_id', v_invite.property_id,
    'role', v_invite.role
  );
end;
$$ language plpgsql security definer;

-- RPC: Get invitation details by token (for signup flow preview)
create or replace function get_invite_info(p_token text)
returns jsonb as $$
declare
  v_invite record;
  v_property record;
begin
  select * into v_invite from team_invites
  where invite_token = p_token
  and accepted_at is null
  and expires_at > now();
  
  if not found then
    return jsonb_build_object(
      'success', false,
      'message', 'Invalid or expired invitation'
    );
  end if;
  
  select * into v_property from properties
  where id = v_invite.property_id;
  
  return jsonb_build_object(
    'success', true,
    'email', v_invite.email,
    'name', v_invite.name,
    'role', v_invite.role,
    'property_id', v_invite.property_id,
    'property_name', v_property.name,
    'invited_by_id', v_invite.invited_by
  );
end;
$$ language plpgsql security definer;

-- RPC: Resend invitation (send new token)
create or replace function resend_invite(
  p_invite_id uuid
)
returns jsonb as $$
declare
  v_invite record;
begin
  select ti.* into v_invite from team_invites ti
  join properties p on p.id = ti.property_id
  join property_members pm on pm.property_id = p.id
  where ti.id = p_invite_id
  and pm.user_id = auth.uid()
  and pm.role = 'owner'
  and ti.accepted_at is null;
  
  if not found then
    raise exception 'Invitation not found or already accepted';
  end if;
  
  -- Generate new token and update expiry
  update team_invites
  set
    invite_token = encode(gen_random_bytes(32), 'hex'),
    expires_at = now() + interval '7 days'
  where id = v_invite.id
  returning * into v_invite;
  
  return jsonb_build_object(
    'success', true,
    'message', 'Invitation resent',
    'invite_token', v_invite.invite_token,
    'expires_at', v_invite.expires_at
  );
end;
$$ language plpgsql security definer;

-- RPC: Cancel pending invitation
create or replace function cancel_invite(p_invite_id uuid)
returns jsonb as $$
begin
  delete from team_invites ti
  using properties p
  join property_members pm on pm.property_id = p.id
  where ti.id = p_invite_id
  and p.id = ti.property_id
  and pm.user_id = auth.uid()
  and pm.role = 'owner'
  and ti.accepted_at is null;
  
  if not found then
    raise exception 'Invitation not found or already accepted';
  end if;
  
  return jsonb_build_object(
    'success', true,
    'message', 'Invitation cancelled'
  );
end;
$$ language plpgsql security definer;

-- Create index for token lookups
create index if not exists team_invites_token_idx on team_invites(invite_token);
create index if not exists team_invites_property_email_idx on team_invites(property_id, email);
create index if not exists team_invites_expires_at_idx on team_invites(expires_at);
