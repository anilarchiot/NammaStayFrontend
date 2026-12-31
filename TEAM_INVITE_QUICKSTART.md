# Quick Start: Team Member Invitations

## 5-Minute Overview

**Goal:** Send team member invites directly from NammaStay instead of going to Supabase.

**How it works:**
```
Owner enters email → System creates invitation → Email sent → Invite link in email → 
Invitee clicks link → Auto account creation → Added to team
```

---

## Three Main Parts

### 1️⃣ Backend (Supabase)
Create a function that:
- Checks if email already has an account
- If new: Creates invitation record + sends email
- If existing: Adds directly to team

**File:** `supabase/migrations/XXX_invite_member.sql`

### 2️⃣ Frontend (Team Dialog)
Update the "Invite member" button to:
- Call the new backend function instead of old flow
- Show appropriate message (invite sent vs. member added)

**File:** `/assets/js/pages/settings.js` (team section)

### 3️⃣ Invite Handler
Create flow so when invitee clicks email link:
- Accepts the invite token
- Auto-adds them to property with correct role
- Redirects to dashboard

**Files:** 
- `/assets/js/invite-handler.js` (new)
- `/signup.html` (modified)

---

## Implementation Order

1. **Create migration** - Add database table + RPC function
2. **Update settings.js** - Change invite dialog submission
3. **Create invite-handler.js** - Handle link clicks
4. **Update signup.html** - Accept invites after account creation
5. **Test the flow** - Invite → Email → Click → Accepted

---

## Code Snippets Quick Reference

### RPC Function Call (Step 2)
```javascript
// OLD: await rpc('add_member', {...})
// NEW:
const result = await rpc('invite_member', { 
  p_property: ctx.property_id, 
  p_email: email, 
  p_role: role, 
  p_name: name 
});

if (result.is_new_user) {
  toast(`Invitation sent to ${email}`);
} else {
  toast(`${email} added as ${role}`);
}
```

### Invite Handler (Step 3)
```javascript
// When user clicks invite link:
// 1. Extract token from URL (?invite=abc123)
// 2. Call: await rpc('accept_invite', { p_token: token })
// 3. Redirect to dashboard
```

---

## Database Changes

**New table:** `team_invites`
- Stores pending invitations
- Tracks who invited whom
- Auto-expires after 7 days

**New function:** `invite_member()`
- Main entry point
- Handles new vs. existing users

**New function:** `accept_invite()`
- Called when user clicks link
- Finalizes team membership

---

## Testing Checklist

- [ ] Invite new user → Check email received ✓
- [ ] Click invite link → Lands on signup ✓
- [ ] Complete signup → Auto accepted ✓
- [ ] Check team table → New member visible ✓
- [ ] Invite existing user → Directly added ✓
- [ ] Expired link → Error message ✓

---

## Full Details

See **`TEAM_INVITE_IMPLEMENTATION.md`** for:
- Complete SQL code
- Full JavaScript implementation
- Email integration setup
- Security considerations
- UI/UX messages

---

## Common Questions

**Q: Where are emails sent from?**  
A: Currently logged in browser → console.log. For production, integrate Resend/SendGrid (see full guide).

**Q: What if email doesn't exist?**  
A: Creates invitation token, they sign up with email, automatically accepted.

**Q: What if user already has account?**  
A: Skips invitation, directly adds them to team with selected role.

**Q: How long do invites last?**  
A: 7 days by default (configurable in migration).

**Q: Can I resend an invite?**  
A: Yes, generate new token (see Step 2 in full guide for resend button).

---

## Next Steps

1. Open `TEAM_INVITE_IMPLEMENTATION.md`
2. Copy the SQL migration (Step 1)
3. Apply it to your Supabase database
4. Update the frontend code (Steps 2-4)
5. Test the full flow
