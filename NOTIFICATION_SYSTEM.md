# Check-in/Checkout Notification System

## Overview

The NotificationService provides loud, distinct audio alerts for check-in and checkout reminders. Staff members receive notifications **1 hour before** scheduled check-in and checkout times, allowing them to prepare and remember important guest transitions.

## Features

### 🔊 Two Distinct Sounds

#### ✅ Check-in Sound
- **Frequency:** 800 Hz (higher pitched)
- **Pattern:** 3 high-frequency beeps
- **Duration:** ~2 seconds
- **Type:** Alert/notification pattern
- **Purpose:** "Guest is arriving soon - prepare for check-in"

#### 🚪 Checkout Sound  
- **Frequency:** 400 Hz (lower pitched)
- **Pattern:** Alternating double beeps (alarm pattern)
- **Duration:** ~2.5 seconds
- **Type:** Alarm/warning pattern
- **Purpose:** "Guest will be checking out soon - prepare for departure"

### 📱 Browser Notifications
- Push notifications that appear on screen
- Require `requireInteraction: true` (user must dismiss)
- Automatically triggered alongside audio alerts

### 🕐 Automatic Scheduling
- Notifications are scheduled as soon as a booking is opened
- Works for bookings in any status (pending, confirmed, checked_in, checked_out)
- Calculations account for current time - notifications only schedule if future

### 🚪 Extended Checkout Option
- **NEW:** Guests can now be checked out even after the scheduled checkout time has passed
- Previously checkout was only available during "checked_in" status
- Now checkout is available for both "checked_in" and "checked_out" statuses

## How to Use

### Automatic Notifications

1. **Open a booking** in the booking detail page (any status except cancelled/no_show)
2. **Wait for the notification** - it will trigger automatically 1 hour before:
   - Check-in time → plays check-in sound (high beeps)
   - Checkout time → plays checkout sound (low alarm beeps)
3. **Audio alert plays** - listen for the distinct sound and prepare accordingly
4. **Browser notification appears** - shows booking code and action needed
5. **Process the action** - check in or check out the guest

### Testing Sounds

Visit the notification test page to hear the sounds:

```
http://localhost:3000/notification-test.html
```

Features on test page:
- Play individual sounds for preview
- Request browser notification permission
- Schedule test notifications (triggers in 5-15 seconds)
- Learn more about how the system works

### Permissions

Browser notifications require user permission:
- Permission dialog appears on first notification attempt
- Grant "Allow" to see push notifications on screen
- Without permission, audio still plays, but browser notifications won't appear

## Technical Details

### File Locations

- **Service:** `/assets/js/notification-service.js` - Core notification logic
- **Integration:** `/assets/js/pages/booking-detail.js` - Booking page integration
- **Test Page:** `/notification-test.html` - Demo and testing
- **Test Script:** `/assets/js/pages/notification-test.js` - Test functionality

### API Reference

#### NotificationService Class

##### `constructor()`
Initialize the service

##### `scheduleNotifications(booking, onNotification)`
Schedule notifications for a booking

**Parameters:**
- `booking` - Object with:
  - `id` - Booking UUID
  - `code` - Booking code (e.g., "NS001")
  - `check_in_at` - ISO 8601 check-in datetime
  - `check_out_at` - ISO 8601 checkout datetime
- `onNotification(notification)` - Callback with notification object:
  - `type` - "check-in" or "check-out"
  - `booking` - Booking object
  - `message` - Human-readable message

**Example:**
```javascript
notificationService.scheduleNotifications({
  id: booking.id,
  code: booking.code,
  check_in_at: booking.check_in_at,
  check_out_at: booking.check_out_at,
}, (notification) => {
  console.log(`Reminder: ${notification.message}`);
  showToastNotification(notification.message);
});
```

##### `playCheckInSound()`
Manually play the check-in sound

##### `playCheckOutSound()`
Manually play the checkout sound

##### `clearNotifications(bookingId)`
Clear scheduled notifications for a booking (called on checkout completion)

**Example:**
```javascript
notificationService.clearNotifications(bookingId);
```

##### `showBrowserNotification(title, options)`
Show a browser push notification

**Parameters:**
- `title` - Notification title
- `options` - Notification options (icon, badge, etc.)

##### `static requestPermission()`
Request browser notification permission

**Returns:** Boolean - true if permission granted

### Integration Points

#### Booking Detail Page (`booking-detail.js`)

1. **On Page Load:**
   - Imports `notificationService`
   - Requests notification permission
   - Schedules notifications for current booking

```javascript
import { notificationService } from '../notification-service.js';

// In page handler:
await NotificationService.requestPermission();
notificationService.scheduleNotifications({
  id: b.id,
  code: b.code,
  check_in_at: b.check_in_at,
  check_out_at: b.check_out_at,
}, (notification) => {
  toast(`🔔 ${notification.message}`);
});
```

2. **On Checkout:**
   - Clears notifications for that booking

```javascript
if (act === 'check_out') {
  notificationService.clearNotifications(b.id);
}
```

### Audio Generation

Sounds are generated using Web Audio API for:
- No external audio files needed
- Consistent, synchronous playback
- Works offline
- Customizable frequencies and patterns

#### Check-in Pattern
```
Beep 1 (800Hz, 300ms) → Silence (200ms)
Beep 2 (800Hz, 300ms) → Silence (200ms)
Beep 3 (800Hz, 300ms)
```

#### Checkout Pattern
```
Beep 1 (400Hz, 250ms) → Silence (100ms)
Beep 2 (400Hz, 250ms) → Silence (300ms)
Beep 3 (400Hz, 250ms) → Silence (100ms)
Beep 4 (400Hz, 250ms) → Silence (300ms)
Beep 5 (400Hz, 250ms) → Silence (100ms)
Beep 6 (400Hz, 250ms) → Silence (300ms)
```

## Browser Support

- ✅ Chrome/Edge (88+)
- ✅ Firefox (79+)
- ✅ Safari (14+)
- ✅ Mobile browsers (with Audio Context support)

### Limitations

- Audio may be muted if browser is silenced on mobile
- Some browsers require user interaction before audio plays
- Web Audio API requires HTTPS in production

## Accessibility

- **Sound-based alerts:** Good for attention-getting
- **Visual notifications:** Browser push notifications provide visual feedback
- **Toast messages:** Additional text confirmation
- **Distinct frequencies:** Different frequencies help distinguish types

For users with hearing impairments:
- Visual notifications are always shown
- Longer durations make visual feedback easier to see
- Toast messages provide text alternative

## Future Enhancements

Possible future features:
- Customizable notification times (30 min, 15 min, etc.)
- Multiple notification repetitions
- Custom sound selection
- Vibration patterns (mobile)
- Do Not Disturb scheduling
- Per-property notification settings
- Integration with mobile app notifications (Capacitor)

## Troubleshooting

### Sound not playing
1. Check browser volume/mute status
2. Check page volume controls
3. Test on notification-test.html page
4. Browser may require user interaction first

### Notifications not showing
1. Browser notification permission not granted
2. Page/browser not in focus
3. Check browser settings > Notifications

### Permissions not requested
1. Grant permission manually in browser settings
2. Test page provides button to request permission
3. Some browsers auto-allow for trusted domains

## Testing

### Manual Testing

1. Open booking detail page
2. Wait for 1 hour (or use test page to schedule for 5 seconds)
3. Listen for audio alert
4. Verify browser notification appears
5. Click notification or toast to confirm

### Automated Testing

Use the notification test page:
```
notification-test.html
```

Features:
- Play sounds on demand
- Schedule test notifications
- Verify browser permission
- Check sound quality and volume

### Development

Enable detailed logging:
```javascript
// In notification-service.js or console:
notificationService.scheduleNotifications(booking, (n) => {
  console.log('Notification fired:', n);
});
```

## Security & Privacy

- No personal data stored in notifications
- Only booking ID and code visible
- Notifications don't require internet (audio is generated locally)
- Audio context limited to same origin
- Browser notification permission is user-granted

## Performance

- Lightweight service (~8KB minified)
- No continuous polling - uses native setTimeout
- Cleared automatically after checkout
- No memory leaks (timers cleared properly)

## Support

For issues or questions:
1. Check notification-test.html page
2. Review browser console for errors
3. Verify notification permission settings
4. Test sound playback on test page
5. Check booking dates/times are correct
