# Notification System - Troubleshooting Guide

## Issue: Sounds Not Playing

### Common Causes & Solutions

#### 1. **Audio Context Suspended (Most Common)**
**Symptom:** No sound when clicking buttons, but no console errors

**Why:** Modern browsers require user interaction to enable audio playback

**Solution:**
- Click **anywhere on the page** first (buttons, text, etc.)
- Then click the sound test button
- Audio context should resume after interaction

#### 2. **System Volume Muted**
**Symptom:** Buttons work but no sound output

**Solution:**
- Check your system volume is not muted
- Check your browser volume is not muted (browser-specific settings)
- Check your device isn't in silent mode (mobile)

#### 3. **Browser Permissions Denied**
**Symptom:** Sound plays in some contexts but not others

**Solution:**
- Check browser permissions for microphone/audio
- Some browsers block audio in iframes - use main window
- Try a different browser to test

#### 4. **Web Audio API Not Supported**
**Symptom:** Console shows "AudioContext is not defined"

**Solution:**
- Your browser doesn't support Web Audio API
- Use a modern browser: Chrome 88+, Firefox 79+, Safari 14+, Edge 88+

---

## Issue: Notifications Not Showing

### Common Causes & Solutions

#### 1. **Permission Not Granted**
**Symptom:** No browser notification appears despite sound playing

**Why:** Browser notifications require explicit permission

**Solution:**
1. Click **[Request notification permission]** button
2. Click **"Allow"** in the browser dialog
3. Permission is now granted for this site

#### 2. **Notification Permission Denied Permanently**
**Symptom:** Can't re-enable notifications after denying

**Solution:**
- Chrome/Edge: Click lock icon in address bar → Notifications → Allow
- Firefox: Click shield icon → Permissions → Allow notifications
- Safari: System Preferences → Notifications → Allow for this browser

#### 3. **Notifications Blocked by Browser Extension**
**Symptom:** Permission dialog doesn't appear

**Solution:**
- Check browser extensions for notification blockers
- Disable extensions temporarily to test
- Whitelist notification-test.html in extension settings

---

## Issue: Notifications Not Triggering at Scheduled Time

### Common Causes & Solutions

#### 1. **Page Closed or Refreshed**
**Symptom:** Scheduled notifications never trigger

**Why:** JavaScript timers don't survive page navigation

**Solution:**
- Keep the booking detail page open
- Don't close the tab/window
- Notifications will trigger 1 hour before check-in/checkout
- If page closes before trigger, notifications are lost

#### 2. **Check-in/Checkout Times in the Past**
**Symptom:** "No notification scheduled" message

**Why:** Can't schedule notifications for past events

**Solution:**
- Use a booking with future check-in/checkout times
- Booking must be upcoming (not in the past)

#### 3. **Browser Tab Sleeping/Inactive**
**Symptom:** Notifications trigger late or not at all

**Why:** Some browsers throttle inactive tabs

**Solution:**
- Keep tab active and visible
- Check browser settings for tab throttling
- Use "Keep tab active" extension if needed

---

## Issue: Wrong Sound Playing or Sounds Mixed Up

### Solutions

#### Check Sound Frequencies
```
Check-in sound:  800 Hz (HIGH beep) - sine wave - 3 beeps
Checkout sound:  400 Hz (LOW alarm) - square wave - double beeps
```

#### Verify Audio Hardware
- Check speakers/headphones are working
- Test audio with other applications
- Try different audio output devices

#### Check Volume Levels
- System volume should be at normal level (50-100%)
- Web Audio API generates at 80-90% of available amplitude
- If too quiet, increase system volume

---

## Debugging: Using Browser Console

### Step 1: Open Developer Tools
- **Chrome/Edge:** Press `F12` or `Ctrl+Shift+I` (Windows) / `Cmd+Option+I` (Mac)
- **Firefox:** Press `F12` or `Ctrl+Shift+I` (Windows) / `Cmd+Option+I` (Mac)
- **Safari:** Enable Developer Menu in Preferences, then `Cmd+Option+I`

### Step 2: Go to Console Tab
Look for messages like:
```
[timestamp] LOG: Notification test page loaded
[timestamp] LOG: Playing check-in sound...
[timestamp] LOG: Check-in sound played successfully
[timestamp] LOG: Audio context resumed
```

### Step 3: Check for Errors
Look for any lines starting with:
```
[timestamp] ERROR: ...
[timestamp] WARN: ...
```

### Step 4: Test Audio Context
Run in console:
```javascript
const ctx = new (window.AudioContext || window.webkitAudioContext)();
console.log('Audio Context State:', ctx.state); // Should be "running"
console.log('Sample Rate:', ctx.sampleRate); // Should be ~44100
```

### Step 5: Test Notification Permission
Run in console:
```javascript
console.log('Notification Permission:', Notification.permission);
// Should be "granted", "denied", or "default"
```

---

## Testing Checklist

### ✅ Basic Sound Test
- [ ] Open http://localhost:4173/notification-test.html
- [ ] Click anywhere on the page first
- [ ] Click [Play check-in sound] → Hear HIGH beep
- [ ] Click [Play checkout sound] → Hear LOW alarm
- [ ] Verify sounds are different and loud

### ✅ Permission Test
- [ ] Click [Request notification permission]
- [ ] Browser dialog appears
- [ ] Click "Allow"
- [ ] Message shows "permission granted"

### ✅ Scheduling Test
- [ ] Click [Schedule test notification]
- [ ] Wait 5 seconds
- [ ] Hear check-in sound + see browser notification
- [ ] Wait 10 more seconds
- [ ] Hear checkout sound + see browser notification

### ✅ Production Test (After Deploy)
- [ ] Open a booking detail page
- [ ] Check console for "Notification test page loaded"
- [ ] Wait 1 hour, verify sounds trigger at expected times
- [ ] Verify browser notifications appear
- [ ] Verify can checkout after checkout time

---

## Troubleshooting Steps (In Order)

### Issue: No Sound Playing

1. **Click on the page first** (some browsers require user interaction)
2. **Check system volume** is not muted (0%)
3. **Check browser volume** in browser settings
4. **Open console (F12)** and look for errors
5. **Check if Audio Context is running:**
   ```javascript
   const ctx = new (window.AudioContext || window.webkitAudioContext)();
   console.log(ctx.state);
   ```
6. **Try different browser** to rule out browser-specific issues
7. **Try different device** to rule out hardware issues

### Issue: No Notifications Showing

1. **Grant permission** - Click [Request notification permission]
2. **Check permission settings** - Look for lock icon in address bar
3. **Check browser settings** - Ensure notifications are enabled globally
4. **Disable extensions** that might block notifications
5. **Check Do Not Disturb** on your device

### Issue: Notifications Not Triggering

1. **Keep page open** - Close page = no notifications
2. **Use future times** - Past times won't schedule
3. **Keep tab active** - Some browsers throttle inactive tabs
4. **Wait the full time** - Must wait until scheduled time
5. **Refresh page** - Notifications reschedule on page load

---

## Getting Help

### What Information to Provide

When reporting issues, include:

1. **Browser & Version:** Chrome 88, Firefox 79, Safari 14, etc.
2. **Operating System:** Windows, Mac, Linux, iOS, Android
3. **Check Times:** Actual check-in and checkout times
4. **Current Time:** When you tested
5. **Console Output:** Screenshot of console tab
6. **Notification Permission:** Granted? Denied? Default?
7. **Audio Hardware:** Speakers? Headphones? Muted?

### Quick Test Command

Run this in console and share output:
```javascript
const ctx = new (window.AudioContext || window.webkitAudioContext)();
console.log({
  browser: navigator.userAgent,
  audioContextState: ctx.state,
  sampleRate: ctx.sampleRate,
  notificationPermission: Notification.permission,
  supportsNotification: 'Notification' in window,
  supportsAudioContext: 'AudioContext' in window || 'webkitAudioContext' in window
});
```

---

## Advanced: Monitoring Notifications

### Monitor Scheduled Notifications
Open console and run:
```javascript
// Monitor all notification scheduling
const originalSchedule = notificationService.scheduleNotifications;
notificationService.scheduleNotifications = function(booking, callback) {
  console.log('SCHEDULING:', {
    bookingCode: booking.code,
    checkInTime: new Date(booking.check_in_at).toLocaleString(),
    checkOutTime: new Date(booking.check_out_at).toLocaleString()
  });
  return originalSchedule.call(this, booking, callback);
};
```

### Monitor Active Timers
```javascript
// View all active timers
console.log('Active timers:', notificationService.timers);
console.log('Active notifications:', notificationService.activeNotifications);
```

### Clear All Notifications
```javascript
// Clear all scheduled notifications
notificationService.timers.forEach((_, bookingId) => {
  notificationService.clearNotifications(bookingId);
});
console.log('All notifications cleared');
```

---

## Common Error Messages

### "AudioContext is not defined"
**Cause:** Browser doesn't support Web Audio API
**Solution:** Use modern browser (Chrome 88+, Firefox 79+, Safari 14+)

### "User has denied the permission to access the feature"
**Cause:** User clicked "Deny" on notification permission dialog
**Solution:** Reset permission in browser settings and try again

### "The play() request was interrupted"
**Cause:** Audio playback interrupted by another event
**Solution:** Ensure page is focused before playing sounds

### "NotificationError: No notification permission found"
**Cause:** Notification permission not granted
**Solution:** Click [Request notification permission] button first

---

## Success Indicators

### ✅ Sounds Working
- [ ] Hear HIGH beep when clicking [Play check-in sound]
- [ ] Hear LOW alarm when clicking [Play checkout sound]
- [ ] Sounds are loud and clear
- [ ] Console shows "Check-in/Checkout sound played successfully"

### ✅ Notifications Working
- [ ] Browser notification appears on screen
- [ ] Notification shows booking code
- [ ] Notification requires user interaction to dismiss
- [ ] Console shows no permission errors

### ✅ Scheduling Working
- [ ] Console shows scheduled times 1 hour before events
- [ ] Sounds trigger at expected times
- [ ] Browser notifications appear with sounds
- [ ] Notifications clear after checkout

---

**Need more help?** Check the browser console for detailed logs and error messages!
