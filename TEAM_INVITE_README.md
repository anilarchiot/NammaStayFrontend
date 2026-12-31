# Direct Team Member Invitations for NammaStay

## 📋 What You're Getting

A complete implementation guide to send team member invitations directly from NammaStay, instead of going to Supabase.

**Current Experience:** ❌ Owner has to leave app → Go to Supabase → Manually invite user → Return to NammaStay → Add member

**New Experience:** ✅ Click "+ Invite member" → Enter email & role → Done! Invite sent automatically

---

## 📁 Documentation Files

| File | Purpose |
|------|---------|
| **TEAM_INVITE_QUICKSTART.md** | 👈 **Start here!** 5-minute overview of the entire flow |
| **TEAM_INVITE_IMPLEMENTATION.md** | Complete technical guide with all code and explanations |
| **TEAM_INVITE_DIAGRAMS.md** | Visual flowcharts and architecture diagrams |
| **TEAM_INVITE_COPYPASTE.md** | Copy-paste ready code templates you can use directly |
| This file | Overview and structure |

---

## 🚀 Quick Implementation Path

### Phase 1: Backend (15 minutes)
1. Create Supabase migration with:
   - `team_invites` table
   - `invite_member()` RPC function
   - `accept_invite()` RPC function

### Phase 2: Frontend (20 minutes)
2. Update `settings.js` - Replace manual invite step with RPC call
3. Create `invite-handler.js` - Handle invitation acceptance
4. Update `signup.html` - Accept invites after account creation

### Phase 3: Testing (15 minutes)
5. Test all 4 scenarios (see TEAM_INVITE_COPYPASTE.md)
6. Deploy to production

**Total Time: ~50 minutes for full implementation**

---

## 🎯 Key Features

✅ **New Users**
- Send invitation via email
- Link directs to signup
- Auto-accepted after account creation
- Full team access in one flow

✅ **Existing Users**
- Instant team access (no email needed)
- Visible in team members list immediately

✅ **Security**
- Cryptographically secure tokens
- 7-day expiration (configurable)
- One-time use only
- RLS policies verify ownership

✅ **User Experience**
- All within NammaStay app (no context switching)
- Clear confirmation messages
- Error handling for edge cases

---

## 📊 Database Schema

### New Table: `team_invites`
```sql
id              UUID      -- Unique identifier
email           TEXT      -- Invitee email
property_id     UUID      -- Which property
role            TEXT      -- Manager, Front Desk, etc.
display_name    TEXT      -- Name of invitee
invite_token    TEXT      -- Secure unique token
invited_by      UUID      -- Who sent the invite
accepted_at     TIMESTAMP -- When accepted (NULL if pending)
accepted_by     UUID      -- Who accepted it
created_at      TIMESTAMP -- When invite sent
expires_at      TIMESTAMP -- When it expires (7 days)
```

### New Functions
- `invite_member(property, email, role, name)` → Sends invite or adds existing user
- `accept_invite(token)` → Called when user clicks invite link

---

## 🔄 How It Works (3 Scenarios)

### Scenario 1: Invite New User
```
Owner clicks "+ Invite member" in NammaStay
       ↓
Enters: email, name, role
       ↓
System checks: Does account exist?
       ↓
NO → Creates invitation record + sends email
       ↓
Invitee gets email with link
       ↓
Clicks link → Taken to signup.html?invite=TOKEN
       ↓
Signs up with that email
       ↓
Invite auto-accepted
       ↓
✓ User has access
```

### Scenario 2: Invite Existing User
```
Owner clicks "+ Invite member" in NammaStay
       ↓
Enters: email of existing user
       ↓
System checks: Does account exist?
       ↓
YES → Directly adds to team_access
       ↓
✓ User can access next time they sign in
```

### Scenario 3: Resend Expired Invite
```
Owner sees "Resend" button on pending invite
       ↓
Clicks Resend
       ↓
New token generated, old one invalidated
       ↓
✓ Fresh invite sent
```

---

## 📝 Implementation Checklist

- [ ] Read TEAM_INVITE_QUICKSTART.md
- [ ] Read TEAM_INVITE_IMPLEMENTATION.md
- [ ] Copy SQL migration from TEAM_INVITE_COPYPASTE.md
- [ ] Apply migration to Supabase
- [ ] Update settings.js with new invite dialog
- [ ] Create invite-handler.js
- [ ] Update signup.html and signup.js
- [ ] Test: Invite new user
- [ ] Test: Invite existing user
- [ ] Test: Accept invite via link
- [ ] Test: Expired invite error
- [ ] Deploy to production

---

## 🧪 Testing Guide

### Test 1: Invite New User ✓
```
Expected: User receives email with invite link
Check: team_invites table has entry with email
Duration: Real email = minutes (depends on service)
```

### Test 2: Invite Existing User ✓
```
Expected: User added immediately, no email
Check: branch_access table updated
Result: User sees new access next login
```

### Test 3: Accept Invite ✓
```
Steps:
  1. Get invite link from email
  2. Click link in private/incognito window
  3. Sign up with invited email
  4. See: Redirect to dashboard
  5. Verify: branch_access entry exists
```

### Test 4: Expired Invite ✓
```
Steps:
  1. Get a valid token
  2. Wait 7 days OR set expires_at to past
  3. Try to accept invite
  4. See: "Invalid or expired invitation"
```

---

## 🔐 Security Overview

| Aspect | Implementation |
|--------|-----------------|
| **Token Security** | 32-byte random crypto token, hex-encoded |
| **Token Expiry** | 7 days (configurable per invite) |
| **One-Time Use** | Marked as "accepted" after first use |
| **Email Verification** | Email match enforced at acceptance |
| **Ownership** | RLS policies verify property owner |
| **Rate Limiting** | (Optional) Add via rate_limit extension |

---

## 📧 Email Integration (Optional)

Default: Console log only (suitable for dev/demo)

For production, integrate:
- **Resend** (easiest)
- **SendGrid**
- **AWS SES**
- **Custom SMTP**

See TEAM_INVITE_COPYPASTE.md Step 6 for edge function example.

---

## 🎨 UI/UX Changes

### Settings → Users & Roles Tab

**Before:**
```
"Step 1: invite them in Supabase → Authentication → Users..."
⚠️ Sends owner out of app
```

**After:**
```
Dialog: "Invite team member"
├─ Email: [input]
├─ Name: [input]
├─ Role: [dropdown]
└─ [Send Invite] button

✓ Sends invitation directly
✓ Clear confirmation message
```

---

## 🚨 Error Handling

| Error | Message | Solution |
|-------|---------|----------|
| Invalid email | "Please enter a valid email address" | User enters correct format |
| Token expired | "This invitation has expired..." | Owner resends invite |
| Wrong email on signup | "You must accept with invited email..." | User signs up with correct email |
| Property not owned | "Property not found..." | Owner uses correct property |

---

## 📦 Files Created/Modified

```
📁 NammaStayFrontend/

📄 supabase/migrations/
  └─ 065_team_invites.sql (NEW)

📄 assets/js/
  ├─ pages/settings.js (MODIFIED - team dialog)
  └─ invite-handler.js (NEW)

📄 signup.html (MODIFIED - add invite script tag)
📄 assets/js/pages/signup.js (MODIFIED - call handler)

📄 Documentation/
  ├─ TEAM_INVITE_README.md (this file)
  ├─ TEAM_INVITE_QUICKSTART.md
  ├─ TEAM_INVITE_IMPLEMENTATION.md
  ├─ TEAM_INVITE_DIAGRAMS.md
  └─ TEAM_INVITE_COPYPASTE.md
```

---

## 💡 Tips & Tricks

1. **Testing in Dev:**
   - Use test email addresses
   - Check database directly for invites
   - Use browser console to log tokens

2. **Email Service:**
   - Use Resend for free tier (easy setup)
   - SendGrid for higher volume
   - AWS SES for cost-effective scaling

3. **Future Enhancements:**
   - Bulk invite via CSV upload
   - Invite reminders after 3 days
   - Admin dashboard of all invites
   - Invite analytics

---

## ❓ FAQ

**Q: What if the user signs up with a different email?**  
A: Invitation rejects it. They must use the invited email.

**Q: Can I change the 7-day expiry?**  
A: Yes, modify `expires_at` calculation in migration.

**Q: Does this work with existing team members?**  
A: Yes, they're added instantly with the role you select.

**Q: Can I resend an invite?**  
A: Yes, see optional Step 5 in COPYPASTE guide.

**Q: Does this send emails automatically?**  
A: Requires email service setup (Step 6 in COPYPASTE).

**Q: Can I see pending invites?**  
A: Yes, query `team_invites` table where `accepted_at IS NULL`.

---

## 🚀 Next Steps

1. **Choose Your Path:**
   - 📖 Read QUICKSTART.md for overview
   - 🔧 Use COPYPASTE.md for quick implementation
   - 📚 Study IMPLEMENTATION.md for understanding
   - 🎨 Check DIAGRAMS.md for visual reference

2. **Apply Changes:**
   - Start with database migration
   - Then frontend changes
   - Test each scenario

3. **Go Live:**
   - Deploy to production
   - Monitor for errors
   - Gather user feedback

4. **Enhance Later:**
   - Add email service
   - Build invite dashboard
   - Implement analytics

---

## 📞 Support

- Check DIAGRAMS.md for flow explanation
- Look in COPYPASTE.md for specific code issues
- Review IMPLEMENTATION.md for detailed docs
- Use Troubleshooting section in COPYPASTE.md

---

**Happy inviting! 🎉**
