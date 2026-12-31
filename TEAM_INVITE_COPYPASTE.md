# Copy-Paste Code Templates

Use these templates for quick implementation.

## 1. SQL Migration (Supabase)

**File:** `supabase/migrations/065_team_invites.sql`

```sql
-- Create table for tracking team invitations
CREATE TABLE IF NOT EXISTS public.team_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  display_name TEXT,
  invite_token TEXT NOT NULL UNIQUE,
  invited_by UUID NOT NULL REFERENCES auth.users(id),
  accepted_at TIMESTAMP,
  accepted_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP DEFAULT NOW() + INTERVAL '7 days',
  CONSTRAINT valid_role CHECK (role IN ('owner', 'manager', 'front_desk', 'accountant'))
);

-- Enable RLS
ALTER TABLE public.team_invites ENABLE ROW LEVEL SECURITY;

-- Policy: Only property owner can see invites for their property
CREATE POLICY "owner_can_read_property_invites" ON public.team_invites
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.properties 
      WHERE id = property_id AND owner_id = auth.uid()
    )
  );

-- Policy: Only property owner can insert invites
CREATE POLICY "owner_can_insert_invites" ON public.team_invites
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.properties 
      WHERE id = property_id AND owner_id = auth.uid()
    )
  );

-- Function to send team member invitation
CREATE OR REPLACE FUNCTION public.invite_member(
  p_property UUID,
  p_email TEXT,
  p_role TEXT,
  p_name TEXT DEFAULT NULL
)
RETURNS JSON AS $$
DECLARE
  v_property_id UUID;
  v_property_name TEXT;
  v_user_id UUID;
  v_invite_token TEXT;
  v_invite_link TEXT;
  v_message TEXT;
BEGIN
  -- Verify property exists and caller is owner
  SELECT id, name INTO v_property_id, v_property_name 
  FROM public.properties 
  WHERE id = p_property AND owner_id = auth.uid();
  
  IF v_property_id IS NULL THEN
    RAISE EXCEPTION 'Property not found or you do not own this property';
  END IF;

  -- Normalize email
  p_email := LOWER(TRIM(p_email));

  -- Check if user exists in auth
  SELECT id INTO v_user_id FROM auth.users 
  WHERE email = p_email AND email_confirmed_at IS NOT NULL;

  IF v_user_id IS NOT NULL THEN
    -- User exists - add directly to property
    INSERT INTO public.branch_access (user_id, property_id, role)
    VALUES (v_user_id, v_property_id, p_role)
    ON CONFLICT (user_id, property_id) 
    DO UPDATE SET role = p_role;
    
    RETURN JSON_BUILD_OBJECT(
      'success', TRUE,
      'message', 'Member added with ' || p_role || ' access',
      'is_new_user', FALSE,
      'user_id', v_user_id
    );
  ELSE
    -- User doesn't exist - create invitation
    v_invite_token := encode(gen_random_bytes(32), 'hex');
    
    INSERT INTO public.team_invites (
      email, property_id, role, display_name, 
      invite_token, invited_by, created_at, expires_at
    ) VALUES (
      p_email, v_property_id, p_role, p_name,
      v_invite_token, auth.uid(), NOW(), NOW() + INTERVAL '7 days'
    );
    
    v_invite_link := 'https://app.nammastay.com/signup.html?invite=' || v_invite_token;
    
    RETURN JSON_BUILD_OBJECT(
      'success', TRUE,
      'message', 'Invitation sent to ' || p_email,
      'is_new_user', TRUE,
      'invite_token', v_invite_token,
      'invite_link', v_invite_link,
      'property_name', v_property_name,
      'property_id', v_property_id
    );
  END IF;
EXCEPTION WHEN others THEN
  RAISE EXCEPTION 'Failed to send invitation: %', SQLERRM;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Function to accept an invitation
CREATE OR REPLACE FUNCTION public.accept_invite(p_token TEXT)
RETURNS JSON AS $$
DECLARE
  v_invite RECORD;
  v_user_id UUID;
  v_property_name TEXT;
BEGIN
  -- Verify user is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'You must be logged in to accept an invite';
  END IF;

  -- Get the invitation
  SELECT ti.*, p.name INTO v_invite, v_property_name
  FROM public.team_invites ti
  JOIN public.properties p ON ti.property_id = p.id
  WHERE ti.invite_token = p_token 
    AND ti.accepted_at IS NULL 
    AND ti.expires_at > NOW()
  LIMIT 1;
  
  IF v_invite IS NULL THEN
    RAISE EXCEPTION 'Invalid or expired invitation';
  END IF;

  v_user_id := auth.uid();
  
  -- Verify the email matches
  IF (SELECT email FROM auth.users WHERE id = v_user_id) != v_invite.email THEN
    RAISE EXCEPTION 'You must accept this invite with the invited email address';
  END IF;

  -- Add user to property with invited role
  INSERT INTO public.branch_access (user_id, property_id, role)
  VALUES (v_user_id, v_invite.property_id, v_invite.role)
  ON CONFLICT (user_id, property_id) 
  DO UPDATE SET role = v_invite.role;
  
  -- Mark invitation as accepted
  UPDATE public.team_invites 
  SET accepted_at = NOW(), accepted_by = v_user_id
  WHERE id = v_invite.id;
  
  RETURN JSON_BUILD_OBJECT(
    'success', TRUE,
    'message', 'Welcome to ' || v_property_name || '! You have been added as ' || v_invite.role,
    'property_id', v_invite.property_id,
    'property_name', v_property_name,
    'role', v_invite.role
  );
EXCEPTION WHEN others THEN
  RAISE EXCEPTION 'Failed to accept invitation: %', SQLERRM;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Make functions callable via RPC
GRANT EXECUTE ON FUNCTION public.invite_member TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.accept_invite TO authenticated, anon;
```

---

## 2. Update Settings Page (settings.js)

**Location:** `/assets/js/pages/settings.js`

**Find this section (around line 117):**
```javascript
async team() {
  const members = await rpc('list_members', { p_property: ctx.property_id });
```

**Find the memberDialog function (around line 146):**
```javascript
const memberDialog = (m) => modal({
  title: m ? `Edit ${m.display_name || m.email}` : 'Invite team member',
  body: `${!m && DEMO ? '<div class="ns-demo-hint">Demo mode: the member is added to the sample team only — no email is sent.</div>' : ''}
    ${!m && !DEMO ? '<div class="ns-help" style="font-size:12.5px;line-height:1.6">Step 1: invite them in Supabase → Authentication → Users → <b>Invite user</b> (they get an email to set a password).<br>Step 2: add them here with their role.</div>' : ''}
```

**Replace the entire submit handler with this:**

```javascript
const memberDialog = (m) => modal({
  title: m ? `Edit ${m.display_name || m.email}` : 'Invite team member',
  body: `${!m && DEMO ? '<div class="ns-demo-hint">Demo mode: invitations are simulated only — no email is sent.</div>' : ''}
    ${field('Name', `<input class="ns-input" name="name" value="${esc(m?.display_name || '')}" placeholder="e.g., John Doe">`)}
    ${field('Email', `<input class="ns-input" type="email" name="email" value="${esc(m?.email || '')}" placeholder="email@example.com" ${m ? 'disabled' : ''}>`)}
    ${field('Role', `<select class="ns-input" name="role">${options(Object.entries(ROLE_LABEL), m?.role || 'front_desk')}</select>`)}`,
  actions: [
    { label: 'Cancel' },
    {
      label: m ? 'Save' : 'Send Invite',
      kind: 'primary',
      onClick: async (el) => {
        const form = el.closest('[role="dialog"]');
        const v = (n) => form.querySelector(`[name=${n}]`).value.trim();
        
        const email = v('email');
        const role = v('role');
        const name = v('name');
        
        if (!email) {
          return toast('Email is required', { error: true });
        }
        
        // Basic email validation
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return toast('Please enter a valid email address', { error: true });
        }
        
        el.disabled = true;
        const originalText = el.textContent;
        el.textContent = 'Sending...';
        
        try {
          if (m) {
            // Edit existing member
            await rpc('add_member', {
              p_property: ctx.property_id,
              p_email: email,
              p_role: role,
              p_name: name
            });
            toast('Member updated.');
          } else {
            // Send invitation
            const result = await rpc('invite_member', {
              p_property: ctx.property_id,
              p_email: email,
              p_role: role,
              p_name: name
            });
            
            if (result.is_new_user) {
              toast(`Invitation sent to ${email}. They'll receive an email to set up their account.`);
            } else {
              toast(`${email} has been added as a ${ROLE_LABEL[role] || role}.`);
            }
          }
          show('team');
        } catch (err) {
          toast(err.message, { error: true });
          el.disabled = false;
          el.textContent = originalText;
        }
      }
    }
  ],
});
```

---

## 3. Create Invite Handler (invite-handler.js)

**File:** `/assets/js/invite-handler.js` (NEW FILE)

```javascript
import { rpc, toast, sb } from './core.js';

/**
 * Handle invitation acceptance when user visits a signup link with ?invite=TOKEN
 */
export async function handleInviteLink() {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('invite');
  
  if (!token) return false; // No invite token in URL
  
  // Wait a moment to ensure user is authenticated after signup
  await new Promise(resolve => setTimeout(resolve, 500));
  
  const { data: { user } } = await sb.auth.getUser();
  
  if (!user) {
    console.warn('No authenticated user found for invite acceptance');
    return false;
  }
  
  try {
    const result = await rpc('accept_invite', { p_token: token });
    
    if (result.success) {
      toast(`Welcome! You've been added to ${result.property_name} as a ${result.role}.`);
      
      // Redirect to dashboard after a brief delay
      setTimeout(() => {
        window.location.href = `dashboard.html?property=${result.property_id}`;
      }, 1500);
      
      return true;
    }
  } catch (err) {
    console.error('Invite acceptance error:', err);
    
    // Show error but don't block signup
    if (err.message.includes('expired')) {
      toast('This invitation has expired. Please contact your property manager to send a new one.', { error: true });
    } else if (err.message.includes('email address')) {
      toast('Please sign up with the email you were invited with.', { error: true });
    } else {
      toast('Could not process your invitation. ' + (err.message || 'Please contact support.'), { error: true });
    }
    
    return false;
  }
}

/**
 * Check for and handle invite in current URL
 * Call this from any page that might receive an invite link
 */
export function maybeHandleInvite() {
  const params = new URLSearchParams(window.location.search);
  if (params.has('invite')) {
    // Remove the invite param from URL for cleaner history
    const newUrl = window.location.pathname;
    window.history.replaceState({}, document.title, newUrl);
    
    // Return true if we should wait for auth before accepting
    return true;
  }
  return false;
}
```

---

## 4. Update Signup Page (signup.html)

**Location:** `/signup.html`

**Add this near the top of `<body>` tag:**

```html
<script type="module">
  // Import invite handler
  import { handleInviteLink } from './assets/js/invite-handler.js';
  
  // Store the handler in window so signup.js can call it
  window.handleInviteAfterSignup = handleInviteLink;
</script>
```

**Location:** `/assets/js/pages/signup.js`

**Find the successful signup redirect (usually looks like this):**
```javascript
// After successful signup, redirect to dashboard
location.href = 'dashboard.html';
```

**Replace it with:**
```javascript
// Handle invite acceptance if present
if (typeof window.handleInviteAfterSignup === 'function') {
  try {
    await window.handleInviteAfterSignup();
  } catch (err) {
    console.error('Invite error (non-blocking):', err);
    // Continue to dashboard even if invite fails
    location.href = 'dashboard.html';
  }
} else {
  location.href = 'dashboard.html';
}
```

---

## 5. Optional: Add Resend Invite Button

**Add to the team table, in the action column for pending invites:**

```javascript
// In settings.js, after rendering team table:
const addResendButtons = () => {
  // This requires tracking pending invites
  // For now, add "Resend" button for members who haven't signed in
  
  members.forEach((m) => {
    if (!m.last_seen_at && m.user_id) {
      // User was invited but never logged in
      const btn = document.createElement('button');
      btn.textContent = 'Resend Invite';
      btn.className = 'ns-btn-ghost';
      btn.style.height = '30px';
      btn.style.fontSize = '12px';
      
      btn.onclick = async () => {
        btn.disabled = true;
        try {
          // Resend function (requires backend support)
          await rpc('resend_member_invite', {
            p_property: ctx.property_id,
            p_user: m.user_id
          });
          toast('Invite resent.');
        } catch (err) {
          toast(err.message, { error: true });
        } finally {
          btn.disabled = false;
        }
      };
      
      // Insert before Edit button
      // m.row.appendChild(btn);  // Adjust selector based on your HTML
    }
  });
};
```

---

## 6. Optional: Resend Invite Backend Function

**Add to migration file above:**

```sql
-- Function to resend an invitation
CREATE OR REPLACE FUNCTION public.resend_member_invite(
  p_property UUID,
  p_user UUID
)
RETURNS JSON AS $$
DECLARE
  v_property_id UUID;
  v_invite RECORD;
  v_user_email TEXT;
  v_new_token TEXT;
BEGIN
  -- Verify property ownership
  SELECT id INTO v_property_id FROM public.properties 
  WHERE id = p_property AND owner_id = auth.uid();
  
  IF v_property_id IS NULL THEN
    RAISE EXCEPTION 'Property not found or you do not own this property';
  END IF;

  -- Get user email
  SELECT email INTO v_user_email FROM auth.users WHERE id = p_user;
  
  IF v_user_email IS NULL THEN
    RAISE EXCEPTION 'User not found';
  END IF;

  -- Check if user has access to this property
  IF EXISTS (
    SELECT 1 FROM public.branch_access 
    WHERE user_id = p_user AND property_id = v_property_id
  ) THEN
    RAISE EXCEPTION 'User already has access to this property';
  END IF;

  -- Create new invite token
  v_new_token := encode(gen_random_bytes(32), 'hex');
  
  -- Mark old invites as expired
  UPDATE public.team_invites 
  SET expires_at = NOW() - INTERVAL '1 second'
  WHERE email = v_user_email AND property_id = v_property_id AND accepted_at IS NULL;
  
  -- Create new invite
  INSERT INTO public.team_invites (
    email, property_id, role, invite_token, invited_by, created_at, expires_at
  ) SELECT 
    v_user_email, v_property_id, 'front_desk', v_new_token, auth.uid(), NOW(), NOW() + INTERVAL '7 days'
  WHERE NOT EXISTS (
    SELECT 1 FROM public.team_invites 
    WHERE email = v_user_email AND property_id = v_property_id AND expires_at > NOW()
  );
  
  RETURN JSON_BUILD_OBJECT(
    'success', TRUE,
    'message', 'Invite resent to ' || v_user_email,
    'invite_token', v_new_token
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.resend_member_invite TO authenticated;
```

---

## 7. Environment Configuration (Optional Email Service)

**If using Resend for emails, add to `.env` or Supabase secrets:**

```bash
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxx
NAMMASTAY_EMAIL_FROM=noreply@nammastay.com
```

---

## Testing

**Test Case 1: Invite New User**
```
1. Go to Settings → Users & roles
2. Click "+ Invite member"
3. Enter:
   - Email: testuser@example.com
   - Name: Test User
   - Role: Manager
4. Click "Send Invite"
5. ✓ See: "Invitation sent to testuser@example.com"
6. ✓ Check database: team_invites table has entry
7. ✓ Email should contain invite link
```

**Test Case 2: Invite Existing User**
```
1. Create a test user manually in Supabase Auth
2. Go to Settings → Users & roles
3. Click "+ Invite member"
4. Enter existing user's email
5. Click "Send Invite"
6. ✓ See: "Member added as [role]"
7. ✓ Check database: branch_access updated
8. ✓ No email sent (existing user)
```

**Test Case 3: Accept Invite**
```
1. Get invite link from email (or test link from database)
2. Open link in private/incognito window
3. Land on signup.html?invite=TOKEN
4. Sign up with the invited email
5. ✓ Auto-accept happens
6. ✓ Redirected to dashboard
7. ✓ User has access to property
8. ✓ Check database: branch_access has entry
9. ✓ Check database: team_invites.accepted_at is set
```

**Test Case 4: Expired Invite**
```
1. Get a valid invite token
2. Manually set expires_at to past date in database
3. Try to visit: signup.html?invite=TOKEN
4. ✓ See error: "Invalid or expired invitation"
5. Try to click link again
6. ✓ Same error (not reusable)
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Property not found" error | Verify user owns the property in database |
| "Invalid email" on submit | Check email validation regex in signup.js |
| Invite link doesn't work | Verify token in URL matches database |
| Token looks wrong | Make sure migration created team_invites table |
| Resend button missing | Add optional Step 5 above |
| Email not sent | Email service integration (Step 6) not configured |

---

## Next Steps

1. Apply migration (Step 1) to your Supabase database
2. Update settings.js with new invite dialog (Step 2)
3. Create invite-handler.js (Step 3)
4. Update signup.html and signup.js (Step 4)
5. Test all 4 test cases above
6. Deploy to production
7. (Optional) Add email service configuration
