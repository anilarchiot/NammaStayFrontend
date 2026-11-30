# TheNammaStay — Go-to-market plan: 500+ paying properties by Dec 2027

## 1. The goal, in numbers

"500 customers" = **500 properties on a paid plan** at the end of 2027 (not trials, not sign-ups).

| Lever | Assumption | Why |
|---|---|---|
| Blended price | ≈ ₹3,000 / property / month (mix of hostel ₹3,999, homestay ₹1,999, hotel ₹3,999–6,999, yearly discounts) | From current plans in `index.html` |
| Trial → paid | 25 % (target 30 % by Q3) | Realistic for no-card, 7-day, founder-assisted trials |
| Monthly churn | ≤ 2 % | Small properties churn mostly in the first 90 days |
| Paid adds needed | ≈ 560 (500 + churn cover) | |
| **Trials needed** | **≈ 2,200 in 12 months (~185 / month on average)** | 560 ÷ 0.25 |

Outcome at 500 paid: **≈ ₹15 lakh MRR / ₹1.8 crore ARR**.

Quarterly targets (ramp, not straight line):

| Quarter | New trials | New paid | Paid at quarter end |
|---|---|---|---|
| Q1 (Jan–Mar) | 300 | 70 | 70 |
| Q2 (Apr–Jun) | 450 | 115 | 180 |
| Q3 (Jul–Sep) | 650 | 180 | 340 |
| Q4 (Oct–Dec) | 800 | 210 | **≥ 520** |

## 2. Who we sell to (in this order)

1. **Backpacker hostels** (dorm beds, foreign guests). Strongest fit: bed-level calendar, Form C, online check-in, OTA sync. Dense clusters, owners talk to each other → fastest word of mouth.
2. **Homestays (≤ 6 rooms)**. Huge count in Kerala, Coorg, Chikmagalur, Ooty/Kodai, Goa, Himachal. Lowest price plan, quickest decision.
3. **PGs / co-living** in Bengaluru, Chennai, Hyderabad, Pune. Rent tracking + tenants module; high volume, recurring need, decision maker is the owner.
4. **Small hotels / resorts (≤ 50 rooms)**. Higher ARPU, longer sales cycle — handled by founder-led demos, not volume marketing.

**Positioning line:** *"Run your property from your phone — bed by bed. One flat price, no commission, pay by UPI, in your language."*

Why we win against bigger PMS tools: flat price (no per-booking fee), UPI billing, Form C built in, bed-level (not just room-level) calendar, Tamil / Kannada / Telugu / Malayalam UI, WhatsApp-first guest flow, PG mode in the same product.

## 3. Fix the funnel before spending (Weeks 1–3)

| # | Fix | Impact |
|---|---|---|
| 1 | **Set `NS_SITE.whatsapp` in `index.html`** (currently empty → "Book a free walkthrough" and the early-access form send nothing) | Every walkthrough lead is currently lost |
| 2 | Track the funnel: visit → sign-up → property set up → first booking → paid. Add a privacy-friendly analytics tool and a `signup_source` field (ask "How did you hear about us?" at sign-up) | Without it we can't tell which channel works |
| 3 | **Activation in 24 h**: WhatsApp the owner within 1 hour of sign-up; offer to import their rooms/beds and current bookings from a photo of the register or an Excel file | Properties that enter 3+ real bookings in the trial convert far better |
| 4 | Trial nudges on day 1, 3, 5, 6 (WhatsApp + email): "add your rooms", "send your first online check-in link", "connect OTA", "pick a plan" | Lifts trial → paid |
| 5 | Extend trial to 14 days for anyone who booked a walkthrough | Bigger properties need more time |
| 6 | Testimonials + 3 case studies (real numbers: hours saved, Form C on time, no double bookings) on the home page | Trust for small owners |

## 4. Channels (ranked by expected customers)

### A. Cluster field sales — target ~170 paid
Owners trust what they see working at the place next door.
- Pick **8 clusters**, 2 per quarter: Pondicherry–Auroville, Tiruvannamalai, Gokarna–Hampi, Varkala–Kochi, Munnar–Ooty–Kodaikanal, Goa, Coorg–Chikmagalur, Rishikesh–Manali.
- 1 field rep (or founder) spends 2 weeks per cluster: walk in, 10-minute demo on their phone, set up the property on the spot.
- **"Cluster launch offer"**: first 10 properties in a town get the yearly plan at the monthly-×-8 price and become reference customers.
- Leave behind a QR card (→ signup with `?src=cluster-<town>`).

### B. Referral program — target ~100 paid
- Owner refers another owner → **both get 1 month free** when the referred property pays. 3 referrals → 6 months free.
- Built into the app: "Invite a fellow owner" in Settings with a WhatsApp share link.
- Hostel staff/managers move between properties — give managers a ₹500 UPI reward per paid referral.

### C. WhatsApp + regional short video — target ~80 paid
- 3 short videos / week (Instagram Reels, YouTube Shorts) in **Tamil, Kannada, Malayalam, Telugu, Hindi**: "Check in a foreign guest + Form C in 60 seconds", "Stop double bookings from Booking.com", "PG rent reminders on autopilot".
- Every video ends with "WhatsApp us 'DEMO'". Run a WhatsApp Business catalogue + quick-reply demo flow.
- Collaborate with 10–15 travel/hostel creators and "how to start a homestay/PG" YouTubers (₹5–20k per video, tracked link).

### D. SEO + free tools — target ~70 paid (compounding, starts slow)
- Already have: **Startup cost planner** (`cost-planner.html`). Promote it and add more free tools:
  - Form C deadline checker / guide
  - PG rent receipt generator
  - Homestay registration checklist by state
  - Occupancy & ADR calculator
- 2 articles / week targeting buyer searches: "hostel management software India", "PG management app", "homestay booking software Kerala", "Form C for hotels how to file", "how to start a hostel in India".
- Local-language landing pages (`/ta`, `/kn`, `/ml`, `/te`).

### E. Partnerships — target ~60 paid
- **Associations**: homestay owner associations (Kerala, Coorg, Goa), hostel communities, PG owner groups → member discount (15 % off yearly), talk at their meetings.
- **State tourism homestay registration** offices / helpdesks: offer a free onboarding session for newly registered homestays.
- **Accountants / CAs** serving hospitality clients: 10 % recurring commission.
- **Interior designers, hostel consultants, furniture suppliers** (people who meet owners *before* opening) — pair with the cost planner.
- **Channex / OTA partners**: listing in their partner directories.

### F. nammaBookings marketplace flywheel — target ~40 paid
- Free listing on nammaBookings for every paid property → "commission-free direct bookings" becomes a reason to pay.
- Guests who book direct see "Powered by TheNammaStay" → owners of other properties notice.

### G. Paid acquisition (controlled) — target ~60 paid
- **Google Search** only on high-intent keywords (software / app / PMS + hostel / PG / homestay / hotel + India / city). Start ₹30k/month, scale what converts at ≤ ₹4,000 cost per paid customer.
- **Meta click-to-WhatsApp ads** in cluster towns during cluster launches (₹15–25k per cluster).
- Retarget site visitors who didn't sign up.

Channel total ≈ 580 paid (buffer above the 560 needed).

## 5. Offers & pricing tactics

- **Founding 500 price lock**: first 500 paying properties keep today's price for life. Creates urgency, shows a counter on the site.
- Push **yearly plans** (already ≈ 40 % cheaper): improves cash flow and cuts churn. Offer "pay yearly, get Housekeeping free for 3 months".
- **Switch-over service**: free migration of rooms, beds and future bookings from any other software or Excel within 48 hours.
- **Seasonal pushes**: Aug–Sep (pre-season for Goa, Kerala, hills), Feb–Mar (financial-year-end yearly-plan offer), Apr–May (PG intake season).

## 6. Retention (protects the 500)

- Onboarding call on day 1, check-in call on day 30.
- Monthly WhatsApp "Your month on NammaStay" summary: bookings, revenue, occupancy (pull from existing reports).
- In-app NPS after 60 days; promoters get the referral link, detractors get a call within 48 h.
- Renewal reminders 7 / 3 / 1 days before expiry (data stays visible after expiry — keep that promise visible).
- Ship features owners ask for repeatedly; announce them in a monthly changelog on WhatsApp.

## 7. Team & budget (12 months, indicative)

| Item | Monthly | Year |
|---|---|---|
| 1 field sales rep (travel incl.), from Q1 | ₹60k | ₹7.2 L |
| 1 customer success / onboarding (regional languages), from Q1; 2nd from Q3 | ₹35–70k | ₹6.3 L |
| Content: video editor + writer (freelance) | ₹40k | ₹4.8 L |
| Creators & partnerships | ₹25k | ₹3.0 L |
| Google + Meta ads | ₹50k avg | ₹6.0 L |
| Referral rewards & offers (mostly free months, not cash) | ₹10k | ₹1.2 L |
| Print QR cards, events, association stalls | ₹10k | ₹1.2 L |
| **Total** | | **≈ ₹30 L** |

≈ ₹5,400 blended cost per paid property vs ≈ ₹36,000 first-year revenue per property → payback in about 2 months.

## 8. Weekly scorecard

Track every Monday (one sheet, one owner per metric):

1. Site visitors → sign-ups (conversion %), by source
2. New trials, and % that add rooms + first booking within 48 h (activation)
3. Trial → paid %
4. New paid, total paid, MRR
5. Churned properties and reason
6. Referrals sent / converted
7. Cost per paid property by channel

Kill or double any channel after 8 weeks based on cost per paid property.

## 9. 90-day action list

**Month 1**
- Fix WhatsApp/lead form, add analytics + sign-up source.
- Build onboarding script + trial nudge messages.
- Turn on referral program (manual tracking is fine at first).
- Collect 5 testimonials + 3 case studies from current users.
- Launch founding-500 price lock page.

**Month 2**
- First cluster launch (Pondicherry–Auroville + Tiruvannamalai — existing customers nearby).
- Start 3 videos / week in Tamil + English.
- Publish 8 SEO articles + Form C guide tool.
- Start Google Search at ₹30k.

**Month 3**
- Second cluster (Gokarna–Hampi or Varkala–Kochi).
- Sign 2 association partnerships + 5 CA partners.
- Review scorecard; reallocate budget to the top 2 channels.
