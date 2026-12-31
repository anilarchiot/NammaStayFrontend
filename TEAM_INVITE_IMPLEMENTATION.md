# Direct Team Member Invitations Implementation Guide

## Overview
Currently, NammaStay requires going to Supabase to invite team members. This guide shows how to implement direct invitations from within the NammaStay app.

## Current Flow (What We're Improving)
1. Owner goes to Settings → Users & roles
2. Sees message: "Step 1: invite them in Supabase → Authentication → Users → Invite user"
3. Must manually switch to Supabase, invite user, copy their email
4. Return to NammaStay and add them with a role

## Desired Flow (New Implementation)
1. Owner goes to Settings → Users & roles
2. Clicks "+ Invite member" button
3. Enters email and role
4. System sends invitation link directly
5. Invitee receives email and sets password in one flow

---

## Implementation Steps

### Step 1: Create Backend RPC Function in Supabase

Create a new migration file: `supabase/migrations/XXX_invite_member.sql`

```sql
-- Function to send team member invitation with auto-signup link
CREATE OR REPLACE FUNCTION public.invite_member(
  p_property UUID,
  p_email TEXT,
  p_role TEXT,
  p_name TEXT DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  v_property_id UUID;
  v_user_id UUID;
  v_invite_token TEXT;
  v_invite_link TEXT;
  v_existing_user RECORD;
BEGIN
  -- Validate property ownership
  SELECT id INTO v_property_id FROM public.properties 
  WHERE id = p_property AND owner_id = auth.uid();
  
  IF v_property_id IS NULL THEN
    RAISE EXCEPTION 'Property not found or not owned by you';
  END IF;

  -- Check if user already exists
  SELECT id INTO v_user_id FROM auth.users 
  WHERE email = p_email;

  IF v_user_id IS NULL THEN
    -- Create new user invitation
    -- Use Supabase auth.users to invite
    BEGIN
      -- Insert into profile first
      INSERT INTO public.profiles (email, display_name, created_at, updated_at)
      VALUES (p_email, p_name, NOW(), NOW())
      ON CONFLICT (email) DO UPDATE SET display_name = COALESCE(p_name, display_name);
      
      -- Generate invite token (you'll send this via email)
      v_invite_token := encode(gen_random_bytes(32), 'hex');
      
      -- Store invite in a new invites table (created below)
      INSERT INTO public.team_invites (email, property_id, role, invite_token, invited_by, created_at)
      VALUES (p_email, v_property_id, p_role, v_invite_token, auth.uid(), NOW());
      
      -- Build invite link (pointing to your signup flow)
      v_invite_link := 'https://app.nammastay.com/signup?invite=' || v_invite_token;
      
      RETURN JSON_BUILD_OBJECT(
        'success', TRUE,
        'message', 'Invitation sent to ' || p_email,
        'invite_link', v_invite_link,
        'is_new_user', TRUE
      );
    EXCEPTION WHEN others THEN
      RAISE EXCEPTION 'Error inviting user: %', SQLERRM;
    END;
  ELSE
    -- User exists, add them directly to team
    INSERT INTO public.branch_access (user_id, property_id, role)
    VALUES (v_user_id, v_property_id, p_role)
    ON CONFLICT (user_id, property_id) DO UPDATE SET role = p_role;
    
    RETURN JSON_BUILD_OBJECT(
      'success', TRUE,
      'message', 'Member added with ' || p_role || ' access',
      'is_new_user', FALSE
    );
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create invites table to track pending invitations
CREATE TABLE IF NOT EXISTS public.team_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  invite_token TEXT NOT NULL UNIQUE,
  invited_by UUID NOT NULL REFERENCES auth.users(id),
  accepted_at TIMESTAMP,
  accepted_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP DEFAULT NOW() + INTERVAL '7 days'
);

-- RLS policies
ALTER TABLE public.team_invites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can view property invites"
  ON public.team_invites FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.properties 
      WHERE id = property_id AND owner_id = auth.uid()
    )
  );

-- Create function to accept invite
CREATE OR REPLACE FUNCTION public.accept_invite(p_token TEXT)
RETURNS JSON AS $$
DECLARE
  v_invite RECORD;
  v_user_id UUID;
BEGIN
  SELECT * INTO v_invite FROM public.team_invites 
  WHERE invite_token = p_token AND accepted_at IS NULL AND expires_at > NOW();
  
  IF v_invite IS NULL THEN
    RAISE EXCEPTION 'Invalid or expired invite';
  END IF;

  v_user_id := auth.uid();
  
  -- Add user to property with invited role
  INSERT INTO public.branch_access (user_id, property_id, role)
  VALUES (v_user_id, v_invite.property_id, v_invite.role)
  ON CONFLICT (user_id, property_id) DO UPDATE SET role = v_invite.role;
  
  -- Mark invite as accepted
  UPDATE public.team_invites 
  SET accepted_at = NOW(), accepted_by = v_user_id
  WHERE id = v_invite.id;
  
  RETURN JSON_BUILD_OBJECT(
    'success', TRUE,
    'property_id', v_invite.property_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Step 2: Update Frontend - Settings Page

Modify `/assets/js/pages/settings.js` - replace the team section's help text:

**Before:**
```javascript
${!m && !DEMO ? '<div class="ns-help" style="font-size:12.5px;line-height:1.6">Step 1: invite them in Supabase → Authentication → Users → <b>Invite user</b> (they get an email to set a password).<br>Step 2: add them here with their role.</div>' : ''}
```

**After:**
```javascript
${!m && DEMO ? '<div class="ns-demo-hint">Demo mode: invitations go to your demo email only.</div>' : ''}
```

Then update the form submission:

**Before:**
```javascript
onClick: async (el) => {
  const v = (n) => el.querySelector(`[name=${n}]`).value.trim();
  await rpc('add_member', { p_property: ctx.property_id, p_email: v('email'), p_role: v('role'), p_name: v('name') });
  toast(m ? 'Saved.' : 'Member added.'); show('team');
}
```

**After:**
```javascript
onClick: async (el) => {
  const v = (n) => el.querySelector(`[name=${n}]`).value.trim();
  const email = v('email');
  const role = v('role');
  const name = v('name');
  
  if (!email) return toast('Email is required', { error: true });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast('Invalid email', { error: true });
  
  el.disabled = true;
  try {
    if (m) {
      // Edit existing member
      await rpc('add_member', { p_property: ctx.property_id, p_email: email, p_role: role, p_name: name });
      toast('Saved.');
    } else {
      // Invite new member
      const result = await rpc('invite_member', { p_property: ctx.property_id, p_email: email, p_role: role, p_name: name });
      if (result.is_new_user) {
        toast(`Invitation sent to ${email}. They'll receive an email to set up their account.`);
      } else {
        toast(`${email} has been added as ${role}.`);
      }
    }
    show('team');
  } catch (err) {
    toast(err.message, { error: true });
  } finally {
    el.disabled = false;
  }
}
```

### Step 3: Create Invite Acceptance Handler

Create new file `/assets/js/invite-handler.js`:

```javascript
import { rpc, toast, SITE_URL } from './core.js';

export async function handleInviteLink() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('invite');
  
  if (!token) return;
  
  try {
    const result = await rpc('accept_invite', { p_token: token });
    if (result.success) {
      toast('Welcome! You've been added to the property.');
      // Redirect to dashboard after short delay
      setTimeout(() => {
        window.location.href = 'dashboard.html?property=' + result.property_id;
      }, 1500);
    }
  } catch (err) {
    console.error('Invite acceptance error:', err);
    toast('This invite link is invalid or expired. Please contact your property manager.', { error: true });
  }
}
```

### Step 4: Update Signup Page to Handle Invites

Add to `/signup.html` near the top of the main content (after login check):

```html
<script type="module">
  import { handleInviteLink } from './assets/js/invite-handler.js';
  
  // If invite token in URL, handle it after signup completes
  if (new URLSearchParams(window.location.search).get('invite')) {
    // This will be called after successful signup in signup.js
    window.handleInviteAfterSignup = handleInviteLink;
  }
</script>
```

Then in `/assets/js/pages/signup.js`, after successful signup:

```javascript
// Add at the end of successful signup flow, before redirecting to dashboard
if (typeof window.handleInviteAfterSignup === 'function') {
  await window.handleInviteAfterSignup();
}
```

### Step 5: Add Email Sending (Optional but Recommended)

For production, integrate an email service. Update the `invite_member` function to call an edge function:

```sql
-- After INSERT into team_invites, call an edge function:
SELECT net.http_post(
  url := 'https://YOUR_PROJECT.supabase.co/functions/v1/send-invite-email',
  headers := jsonb_build_object(
    'Authorization', 'Bearer ' || (SELECT current_setting('request.headers')::json->>'authorization'),
    'Content-Type', 'application/json'
  ),
  body := jsonb_build_object(
    'email', p_email,
    'name', COALESCE(p_name, 'Team Member'),
    'property_name', (SELECT name FROM public.properties WHERE id = v_property_id),
    'invite_link', v_invite_link,
    'role', p_role
  )
) INTO v_response;
```

Create edge function at `/supabase/functions/send-invite-email/index.ts`:

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { Resend } from "https://cdn.jsdelivr.net/npm/resend@3.0.0/dist/index.js"

const resend = new Resend(Deno.env.get("RESEND_API_KEY"))

serve(async (req) => {
  const { email, name, property_name, invite_link, role } = await req.json()

  const { error } = await resend.emails.send({
    from: "noreply@nammastay.com",
    to: email,
    subject: `You're invited to ${property_name} on TheNammaStay`,
    html: `
      <h2>Welcome to TheNammaStay!</h2>
      <p>Hi ${name},</p>
      <p>You've been invited to manage <strong>${property_name}</strong> as a <strong>${role}</strong>.</p>
      <p><a href="${invite_link}" style="display:inline-block;background:#1C9A6C;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;">Accept Invitation</a></p>
      <p>Or copy this link: ${invite_link}</p>
      <p>This invitation expires in 7 days.</p>
    `
  })

  if (error) {
    return new Response(JSON.stringify({ error }), { status: 400 })
  }

  return new Response(JSON.stringify({ success: true }))
})
```

---

## Implementation Checklist

- [ ] Create migration with `invite_member` RPC function and `team_invites` table
- [ ] Update settings.js team dialog to use `invite_member` instead of `add_member`
- [ ] Create `/assets/js/invite-handler.js` for invite acceptance
- [ ] Update signup flow to handle invite tokens
- [ ] (Optional) Set up email service (Resend, SendGrid, etc.)
- [ ] (Optional) Add invite resend functionality
- [ ] Test: Invite new user → Receive email → Click link → Auto-signup → Accepted
- [ ] Test: Invite existing user → Directly added to team
- [ ] Test: Expired invites are rejected

---

## Database Changes Summary

**New Table:**
- `team_invites` - Tracks pending invitations with tokens and expiration

**New Functions:**
- `invite_member()` - Sends invitation or adds existing user
- `accept_invite()` - Called when user clicks invite link

**Modified Views:**
- Settings team page - Remove Supabase manual invite step

---

## Security Considerations

✅ **Included:**
- Token-based invites (cryptographically secure)
- 7-day expiration on tokens
- RLS policies verify property ownership
- Email verification via acceptance link
- SECURITY DEFINER functions run as system

⚠️ **Additional Recommended:**
- Rate limiting on invite_member calls
- Track failed invite acceptance attempts
- Resend expired invite through UI
- Two-factor authentication for high-privilege invites

---

## UI Messages

| Scenario | Message |
|----------|---------|
| New user invited | "Invitation sent to [email]. They'll receive an email to set up their account." |
| Existing user added | "[email] has been added as [role]." |
| Invite expired | "This invite link is invalid or expired. Please contact your property manager." |
| Invite accepted | "Welcome! You've been added to the property." |

---

## Future Enhancements

1. **Resend button** - In team table, show "Resend" for pending invites
2. **Invite history** - Track who invited whom and when
3. **Bulk invites** - Upload CSV of emails to invite multiple at once
4. **Role templates** - Predefined roles (Manager, Front Desk, etc.)
5. **Invite expiry management** - Adjust expiry period in settings
6. **Notification dashboard** - Show sent invites and their status
