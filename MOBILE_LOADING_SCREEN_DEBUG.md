# Mobile Loading Screen Debug Guide

**Problem**: App shows only loading screen on Android and iOS, never progresses to the main app interface.

**Root Cause Indicators**: The app appears to be stuck during the boot process, specifically when:
1. Waiting for Supabase authentication to complete
2. Loading Supabase library from CDN
3. Fetching initial user/property data
4. Initializing UI modules

---

## Quick Diagnostic: What's on Screen?

### Level 1: Blank Screen
- Nothing visible at all
- **Likely cause**: CSS not loading or app crashed before rendering
- **Fix**: Pull device logs and check for JS errors

### Level 2: Loading Screen with Message
- See loading animation with status text
- Text shows "Still loading after 5s..." or error message
- **Likely cause**: Boot process timeout or Supabase unreachable
- **Action**: Look at debug logs panel (should appear after 5s)

### Level 3: Loading Screen + Debug Panel
- Loading animation visible
- Debug info panel at bottom shows boot steps
- Each step has status (✓, ✗, ⚠, →)
- **Action**: Read bottom-to-top to find where it got stuck
- **Look for**: Last completed step tells you where process stalled

### Level 4: Skip & Continue Button
- Debug panel expanded
- "Skip & Continue" button visible at bottom
- **Can try**: Click button to skip boot and see if app loads
- **What it means**: boot() stuck but rest of app is functional

---

## Reading Debug Logs

The debug panel shows boot progress in this format:
```
✓ 14:32:45 Bootstrap initialized
→ 14:32:46 Supabase init: LIVE=yes, DEMO=no
→ 14:32:47 Supabase client ready
→ 14:33:51 Boot: Starting session check
⚠ 14:33:52 Still loading after 5s...
```

**Symbols**:
- `✓` = Step completed successfully
- `✗` = Error encountered
- `⚠` = Warning or timeout
- `→` = Step in progress

**Key boot steps to look for**:
1. **Bootstrap initialized** - Framework loaded
2. **Supabase init: LIVE=yes** - Config found
3. **Supabase client ready** - CDN library loaded
4. **Boot: Starting session check** - Calling sb.auth.getSession()
5. **Boot: Session check complete** - Auth response received
6. **Boot: User ID loaded** - Authenticated user found
7. **Boot: Cache hit=** - Checking cached data
8. **Boot: Fetching fresh data** - Calling fetchBoot()
9. **Boot: Complete!** - All done, app should show

**If stuck at**:
- **Supabase init**: CDN library didn't load → Network issue
- **Starting session check**: Supabase unreachable → Check internet
- **Session check complete** → Auth failing → Check credentials
- **Fetching fresh data**: Backend slow → Check API
- After 15 seconds: Clear timeout, definitely a network issue

---

## Device Logs (Android)

### View Real-Time Logs
```bash
# In terminal with Android device connected
adb logcat | grep -i nammastay

# Or filter for specific messages
adb logcat | grep -E "NammaStay|Supabase|ERROR|Exception"
```

### Save Logs to File
```bash
# Save last 1000 lines
adb logcat -d > mobile_debug.log

# Keep saving as app runs (press Ctrl+C to stop)
adb logcat > mobile_debug_live.log
```

### What to Look For
```
D/NammaStay: [NammaStay] Bootstrap initialized
D/NammaStay: [NammaStay] Supabase init: LIVE=yes, DEMO=no
D/NammaStay: [NammaStay] Boot: Starting session check

E/NammaStay: [NammaStay] Boot: ERROR - Network connection failed
E/NammaStay: [NammaStay] Boot error: TypeError: Failed to fetch
```

### Common Error Messages
| Message | Meaning | Solution |
|---------|---------|----------|
| `Failed to fetch` | Network request failed | Check WiFi/network connectivity |
| `CORS error` | Cross-origin request blocked | May need proxy or CSP update |
| `timeout` | Request took too long | Network is very slow or Supabase down |
| `Auth error` | Auth credentials invalid | Check NAMMASTAY_CONFIG in config.js |
| `Session missing` | No logged-in user | Expected on first run, should show login |

---

## Device Logs (iOS)

### View Logs in Xcode
1. Open Xcode
2. Window → Devices and Simulators
3. Select your device/simulator
4. Open Console tab
5. Filter: `NammaStay` or `Supabase`

### View from Command Line
```bash
# If simulator is running
xcrun simctl spawn booted log stream --predicate 'eventMessage contains[cd] "nammastay"'

# If physical device connected via USB
# (Xcode Console is easier)
```

### Common iOS Issues
- **CSP violations**: Check Safari console for CSP errors
- **Storage not writable**: Permission issues with localStorage
- **Module loading**: Check if JS files are served correctly

---

## Network Inspection

### Check if Supabase is Reachable

**On Android**:
```bash
# From adb shell
adb shell
ping -c 3 skcqpfyshbxcyyamsgtj.supabase.co
ping -c 3 cdn.jsdelivr.net

# Check DNS
getprop net.dns1
getprop net.dns2
```

**On iOS**:
- Use Safari Developer Console
- Try pinging via WebRTC or making fetch calls

### Manual Testing

**In browser console** (if running web version):
```javascript
// Check if Supabase URL is accessible
fetch('https://skcqpfyshbxcyyamsgtj.supabase.co/rest/v1/')
  .then(r => console.log('Status:', r.status))
  .catch(e => console.error('Error:', e.message));

// Check if CDN is working
fetch('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/+esm')
  .then(r => console.log('CDN Status:', r.status))
  .catch(e => console.error('CDN Error:', e.message));

// Check auth session
window.debugLog?.('Checking auth', 'info');
```

---

## Quick Tests to Try

### Test 1: Skip Boot
1. Wait for 5+ seconds on loading screen
2. Debug panel appears with "Skip & Continue" button
3. Click it
4. If app UI appears → Boot process is stuck, not crashing
5. If still blank → Problem is in native.js logic or module loading

### Test 2: Check Network Status
1. Toggle airplane mode on
2. App should timeout within 15 seconds
3. See error modal: "App took too long to start - Network issue"
4. If error doesn't appear → Timeout handlers not working
5. Toggle airplane mode off and retry

### Test 3: Different Network
1. Try connecting to different WiFi
2. If it works on new network → Original network is blocking Supabase
3. Add Supabase domain to firewall/proxy whitelist

### Test 4: Check Device Time
1. Android: Settings → Date & time → Automatic = ON
2. iOS: Settings → General → Date & Time → Set Automatically = ON
3. Wrong device time can cause auth failures

### Test 5: Clear App Data
**Android**:
```bash
adb shell pm clear com.nammastay.app
```

**iOS**:
1. Settings → General → iPhone Storage
2. Find app → Offload App → Delete App
3. Reinstall from TestFlight

### Test 6: Check Config.js Values
1. Open `assets/js/config.js`
2. Verify Supabase URL: `https://skcqpfyshbxcyyamsgtj.supabase.co`
3. Verify anonKey: Should start with `eyJ...`
4. If empty → app shows blank screen (expected)

---

## Common Issues & Fixes

### Issue: "Still loading after 5s" appears, then times out

**Diagnosis**:
- App entered boot() function
- Waiting for `sb.auth.getSession()` → Supabase not responding

**Solutions**:
1. Check internet connection (airplane mode test)
2. Try different WiFi/mobile network
3. Restart app
4. Check if Supabase is down: https://status.supabase.com
5. Clear app data and reinstall

### Issue: Debug logs show "Supabase init: LIVE=no, DEMO=no"

**Meaning**: Config.js couldn't find Supabase keys

**Solutions**:
1. Run `npm run mobile:build-web` to regenerate index.html
2. Check config.js was copied to mobile/www/
3. Verify Supabase URL and key in config.js:4-5
4. If keys are truly empty → app should show "Not connected"

### Issue: "Module import error" appears

**Meaning**: native.js or core.js failed to import

**Solutions**:
1. Check mobile/www/assets/mobile/native.js exists
2. Check mobile/www/assets/js/core.js exists
3. Run `npm run mobile:build-web` to rebuild
4. Check browser console for import errors

### Issue: Error modal shows but Skip doesn't work

**Meaning**: welcome() or native.js functions not available

**Solutions**:
1. Full app reload (pull down to refresh, or force close + reopen)
2. Check native.js for syntax errors
3. Try web version at https://thenammastay.com/app.html to compare

### Issue: App gets past loading, then shows blank screen

**Meaning**: Boot completed but UI didn't render

**Check**:
1. See if any page content is behind loading screen (scroll up/down)
2. Check if screen is zoomed in (use pinch gesture)
3. Rotate device (portrait ↔ landscape)
4. Check device logs for JS errors

---

## Detailed Boot Flow (What Should Happen)

```
1. HTML loads (mobile/www/index.html)
   ├─ Set up error handlers
   ├─ Set up timeout (15 seconds)
   └─ Log bootstrap initialized

2. Import config.js
   ├─ Read NAMMASTAY_CONFIG (Supabase keys)
   └─ Log "Supabase init: LIVE=yes/no"

3. Import core.js
   ├─ Import Supabase library from CDN
   ├─ Create Supabase client
   └─ Log "Supabase client ready"

4. Import locale.js (translations)

5. Import ui.js (UI framework)

6. Import native.js (main app logic)
   ├─ Call boot() function
   ├─ Log "Boot: Starting session check"
   ├─ await sb.auth.getSession()
   ├─ Log "Boot: Session check complete"
   ├─ Load user ID from session
   ├─ Log "Boot: User ID loaded: [uuid]"
   ├─ Fetch user's properties from API
   ├─ Render first page (home, admin, or guest)
   ├─ Log "Boot: Complete!"
   └─ Dispatch ns:app-booted event

7. Clear timeout
8. App ready!
```

If app stops at any step, check that step in the debug logs.

---

## Enable Maximum Logging (For Development)

If the above debug panel isn't enough, modify `mobile/shell/app.html` to add more verbose logging:

**Edit this line** (around line 50):
```javascript
// Change 5000 to 500 to show debug panel after 500ms
setTimeout(() => {
  if (document.getElementById('app').innerHTML.includes('nv-boot') && !window.APP_ERROR) {
    debugLog('Still loading after 500ms...', 'warn');
    showDebugLogs();
  }
}, 500);  // Changed from 5000
```

Then run:
```bash
npm run mobile:build-web
npx cap sync  # or cd mobile && npx cap sync
```

Now you'll see debug logs much sooner.

---

## Getting Help

When reporting a loading screen issue, include:
1. Device and OS version (e.g., "Android 14 on Pixel 6")
2. Network type (WiFi, cellular, etc.)
3. Screenshot or video of debug panel
4. Last 20 lines from `adb logcat | grep nammastay` (Android)
5. Browser console errors if running web version
6. Device time (must be in correct timezone)

---

## Checklist Before Declaring "Issue Fixed"

- [ ] App loads on first run (shows login screen)
- [ ] Can log in with valid account
- [ ] Debug panel shows "Boot: Complete!" or "App booted successfully"
- [ ] Home screen appears after login
- [ ] Can navigate to Bookings, Rooms, More tabs
- [ ] Can refresh app (pull down) without issues
- [ ] Try on both Android and iOS
- [ ] Try on different network
- [ ] Clear logs, do clean rebuild, test again
