# Quick Start: Notification System

## What You Get

✅ **Loud, Distinct Audio Alerts**
- Check-in: High-pitched beep (800Hz) - 3 beeps
- Checkout: Low-pitched alarm (400Hz) - double beeps pattern
- Triggers automatically 1 hour before each time

✅ **Browser Push Notifications**
- Visual alert on screen
- Shows booking code and action
- Requires user interaction to dismiss

✅ **Automatic Scheduling**
- No setup needed
- Schedules when you open a booking
- Clears when guest checks out

✅ **Extended Checkout**
- Process checkout even after checkout time has passed
- Useful for late departures
- No time restrictions anymore

## Testing

### Step 1: Hear the Sounds
1. Open: `http://localhost:3000/notification-test.html`
2. Click "Play check-in sound" → Hear high beeps
3. Click "Play checkout sound" → Hear low alarm
4. Verify volume is loud enough

### Step 2: Enable Notifications
1. On test page, click "Request notification permission"
2. Click "Allow" in browser dialog
3. Now you'll see push notifications

### Step 3: Test Scheduling
1. On test page, click "Schedule test notification"
2. Listen for sounds in 5-15 seconds
3. Browser notification will pop up
4. Toast message appears in app

## Using in Production

### Automatic Notifications
1. Open any booking in booking detail page
2. Staff will be notified automatically 1 hour before:
   - Check-in time → hear high beeps + notification
   - Checkout time → hear low alarm + notification
3. Different sounds make it easy to tell them apart

### Late Checkout
1. Open a booking that's past checkout time
2. Notice "Check out" button is now visible (previously hidden)
3. Click to process checkout
4. Notifications are cleared automatically

## Key Files

| File | Purpose |
|------|---------|
| `assets/js/notification-service.js` | Core notification engine |
| `assets/js/pages/booking-detail.js` | Integration with bookings |
| `notification-test.html` | Testing and demo page |
| `NOTIFICATION_SYSTEM.md` | Full technical documentation |
| `NOTIFICATION_IMPLEMENTATION.md` | Implementation details |

## Configuration

Default settings:
- Notification time: **1 hour before** check-in/checkout
- Sound 1 (Check-in): 800 Hz, 3 beeps, ~2 seconds
- Sound 2 (Checkout): 400 Hz, double beeps, ~2.5 seconds

To change notification timing:
1. Edit `assets/js/notification-service.js`
2. Search for `const oneHourMs = 60 * 60 * 1000;`
3. Change to desired time (e.g., `30 * 60 * 1000` for 30 minutes)

## Troubleshooting

| Issue | Solution |
|-------|----------|
| No sound | Check browser/system volume; test on test page |
| No notifications | Grant browser permission; ensure page has focus |
| Permission dialog doesn't appear | Open test page and click "Request notification permission" |
| Checkout button not visible | Stay past checkout time to see button for already-checked-out guests |

## Browser Support

- ✅ Chrome/Edge 88+
- ✅ Firefox 79+
- ✅ Safari 14+
- ✅ Mobile browsers (with Audio Context)

## Performance

- Minimal impact (8KB service file)
- No background polling
- Cleared automatically after checkout
- Web Audio API generates sounds locally (no files needed)

## What Changed

### New Features
- ✨ Automatic check-in reminder (1 hour before)
- ✨ Automatic checkout reminder (1 hour before)
- ✨ Two distinct audio alerts (different frequencies)
- ✨ Browser push notifications
- ✨ Can now checkout past checkout time

### Files Modified
- `assets/js/pages/booking-detail.js`
  - Added notification service import
  - Added notification scheduling on page load
  - Added checkout button visible for "checked_out" status
  - Added notification cleanup on checkout

### Files Created
- `assets/js/notification-service.js` (297 lines)
- `assets/js/pages/notification-test.js` (155 lines)
- `notification-test.html` (128 lines)
- `NOTIFICATION_SYSTEM.md` (421 lines)
- `NOTIFICATION_IMPLEMENTATION.md` (280 lines)

## Summary

You now have a complete notification system that:
1. **Alerts staff** 1 hour before check-in with high-pitched beeps
2. **Alerts staff** 1 hour before checkout with low-pitched alarm
3. **Shows push notifications** on screen for visual confirmation
4. **Allows late checkout** without time restrictions
5. **Requires no configuration** - works automatically

Just open a booking, and notifications are scheduled!

For more details, see:
- `NOTIFICATION_SYSTEM.md` - Complete technical docs
- `notification-test.html` - Test page with full functionality
