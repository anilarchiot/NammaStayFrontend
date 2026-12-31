# Team Invite Flow Diagram

## Current Flow (What We're Fixing)
```
┌─────────────────────────────────────────────────────────────┐
│                  NammaStay Settings Page                     │
│                                                               │
│  "Step 1: invite them in Supabase → Authentication → ..."  │
│                                                               │
│  Owner has to leave app ↓                                    │
└─────────────────────────────────────────────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │      Switch to Supabase Console       │
        │  Auth → Users → Invite user           │
        │  Enter email, send invitation         │
        └───────────────────────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │  Supabase sends invite email          │
        │  User clicks link, sets password      │
        └───────────────────────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │  Switch back to NammaStay              │
        │  Settings → Users → Add member        │
        │  Select email & role                  │
        └───────────────────────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │  User now has team access             │
        └───────────────────────────────────────┘

TIME REQUIRED: 5-10 minutes, context switching, manual steps ❌
```

---

## New Flow (What We're Building)
```
┌──────────────────────────────────────────────────────────────┐
│                   NammaStay Settings Page                     │
│                                                                │
│  Team Members:  [+ Invite member]  Button                    │
│                        ↓                                      │
│  Dialog opens:                                                │
│  ┌────────────────────────────────────────┐                  │
│  │ Invite team member                     │                  │
│  │                                        │                  │
│  │ Email: [________@gmail.com]            │                  │
│  │ Name:  [_________________]             │                  │
│  │ Role:  [Manager ▼]                     │                  │
│  │                                        │                  │
│  │  [Cancel]  [Send Invite]  → Button     │                  │
│  └────────────────────────────────────────┘                  │
└──────────────────────────────────────────────────────────────┘
                            ↓
        ┌────────────────────────────────────┐
        │ Backend (Supabase RPC Function)    │
        │                                    │
        │ invoke_member():                   │
        │  1. Check if user exists           │
        │  2. If NO:                         │
        │     - Create invitation record     │
        │     - Generate secure token       │
        │     - Send email with link        │
        │  3. If YES:                        │
        │     - Add directly to team        │
        │                                    │
        │ ✓ Success response                 │
        └────────────────────────────────────┘
                            ↓
        ┌────────────────────────────────────┐
        │  NammaStay Shows Confirmation      │
        │                                    │
        │  "Invitation sent to email@..."    │
        │  or                                │
        │  "Member added as Manager"         │
        └────────────────────────────────────┘
                            ↓
   ┌────────────────────────────────────────────┐
   │                                            │
   │  NEW USER PATH          EXISTING USER PATH│
   │                                            │
   │  Invitee gets email     Already logged in?│
   │  with magic link        Yes → Added to    │
   │       ↓                      team now     │
   │  Clicks link                 ↓            │
   │       ↓                  Sees new team    │
   │  Directed to signup          access next  │
   │       ↓                  time they open   │
   │  Signs up with email    dashboard         │
   │       ↓                                   │
   │  Accept invite handler                   │
   │  runs automatically                      │
   │       ↓                                   │
   │  Redirected to dashboard                │
   │       ↓                                   │
   │  ✓ Full access granted                   │
   └────────────────────────────────────────────┘

TIME REQUIRED: 1-2 minutes, all within NammaStay ✅
```

---

## Technical Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         NammaStay Frontend                       │
│                                                                  │
│  ┌────────────────────┐         ┌──────────────────┐           │
│  │  Settings Page     │         │  Signup Page     │           │
│  │  (settings.js)     │         │  (signup.html)   │           │
│  │                    │         │                  │           │
│  │  + Invite button   │         │  invite handler  │           │
│  │  → Dialog form     │         │  (invite-       │           │
│  │  → RPC call        │         │   handler.js)    │           │
│  └────────────────────┘         └──────────────────┘           │
│           ↓                               ↓                     │
│  rpc('invite_member')     rpc('accept_invite', token)          │
│           ↓                               ↓                     │
└─────────────────────────────────────────────────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │      Supabase PostgreSQL Backend       │
        │                                       │
        │  Tables:                              │
        │  ├─ team_invites (new)               │
        │  │  ├─ invite_token                  │
        │  │  ├─ email                         │
        │  │  ├─ property_id                   │
        │  │  ├─ expires_at                    │
        │  │  └─ accepted_at                   │
        │  │                                   │
        │  ├─ auth.users                       │
        │  │  └─ Used for existing users       │
        │  │                                   │
        │  └─ branch_access                    │
        │     └─ User + role mapping          │
        │                                       │
        │  Functions:                           │
        │  ├─ invite_member()                  │
        │  │  ├─ Check if user exists         │
        │  │  ├─ Create invite OR add user    │
        │  │  └─ Call email service (optional)│
        │  │                                   │
        │  └─ accept_invite(token)            │
        │     ├─ Validate token + expiry      │
        │     ├─ Add to branch_access         │
        │     └─ Mark as accepted             │
        └───────────────────────────────────────┘
                            ↓
        ┌───────────────────────────────────────┐
        │       Email Service (Optional)         │
        │                                       │
        │  - Resend                            │
        │  - SendGrid                          │
        │  - AWS SES                           │
        │                                       │
        │  Sends: Invite email with link      │
        └───────────────────────────────────────┘
```

---

## State Diagram: Invitation Lifecycle

```
                          ┌──────────────┐
                          │ Not Invited  │
                          └──────────────┘
                                  ↓
                     [Owner sends invite]
                                  ↓
                          ┌──────────────┐
                          │   PENDING    │ ← 7-day expiry clock starts
                          └──────────────┘
                                  ↓
                     ┌─────────────┴─────────────┐
                     ↓                           ↓
            [User accepts]              [7 days pass]
                     ↓                           ↓
            ┌──────────────┐          ┌──────────────┐
            │  ACCEPTED    │          │   EXPIRED    │
            └──────────────┘          └──────────────┘
                     ↓                           ↓
       User gets full access    [Owner resends]
                                              ↓
                                      ┌──────────────┐
                                      │  PENDING     │
                                      └──────────────┘
```

---

## Code Flow Sequence

```
1. User clicks "+ Invite member" button
   │
   ├─→ Dialog opens (team-access.js)
   │
   ├─→ User enters:
   │   ├─ Email
   │   ├─ Name
   │   └─ Role
   │
   ├─→ Dialog submit handler (settings.js)
   │   │
   │   ├─→ Validate email format
   │   │
   │   ├─→ Call: rpc('invite_member', {
   │   │       p_property: ctx.property_id,
   │   │       p_email: email,
   │   │       p_role: role,
   │   │       p_name: name
   │   │     })
   │   │
   │   └─→ Backend (Supabase Function)
   │       │
   │       ├─→ Check: Does user exist?
   │       │   │
   │       │   ├─→ NO:
   │       │   │   ├─ Create invite record
   │       │   │   ├─ Generate token
   │       │   │   ├─ Send email
   │       │   │   └─ Return: { is_new_user: true }
   │       │   │
   │       │   └─→ YES:
   │       │       ├─ Add to branch_access
   │       │       └─ Return: { is_new_user: false }
   │       │
   │       └─→ Return to Frontend
   │
   ├─→ Frontend receives response
   │   │
   │   ├─→ If new_user:
   │   │   └─ Toast: "Invitation sent to..."
   │   │
   │   └─→ If existing:
   │       └─ Toast: "Member added as..."
   │
   └─→ Refresh team table

2. Invitee receives email
   │
   └─→ Clicks invite link with token
       │
       ├─→ Redirected to signup.html?invite=TOKEN
       │
       ├─→ User signs up with that email
       │
       ├─→ Signup success handler (signup.js)
       │   │
       │   └─→ Call: invite-handler.js
       │       │
       │       └─→ rpc('accept_invite', { p_token: TOKEN })
       │           │
       │           └─→ Supabase:
       │               ├─ Validate token
       │               ├─ Check expiry
       │               ├─ Add to branch_access
       │               └─ Mark invite as accepted
       │
       └─→ Redirect to dashboard
           └─→ User can now access property
```

---

## File Structure: What Gets Created/Modified

```
NammaStayFrontend/
├── supabase/
│   └── migrations/
│       └── XXX_invite_member.sql  ← NEW: Creates table + functions
│
├── assets/js/
│   ├── pages/
│   │   └── settings.js  ← MODIFY: Update invite dialog
│   │
│   └── invite-handler.js  ← NEW: Accept invite token
│
├── signup.html  ← MODIFY: Handle invite token
│
└── DOCUMENTATION/
    ├── TEAM_INVITE_IMPLEMENTATION.md  ← Full guide
    └── TEAM_INVITE_QUICKSTART.md  ← Quick reference
```

---

## Security Flow

```
Step 1: Generate Secure Token
  ├─ 32 random bytes from crypto
  └─ Hex encoded = unguessable token

Step 2: Secure Invite URL
  ├─ Contains token only
  ├─ No personal data in URL
  └─ Works only within 7 days

Step 3: Accept Invitation
  ├─ Verify token exists
  ├─ Verify not expired
  ├─ Verify user authenticated
  ├─ Add with claimed role
  └─ Mark token as "used"

Step 4: Prevent Reuse
  ├─ Token marked accepted
  ├─ Token expires after 7 days
  └─ Second click = "invalid or expired" error
```
