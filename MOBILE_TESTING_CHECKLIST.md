# Mobile App Testing Checklist

## Pre-Build Verification ✅

Before building APK/IPA, verify these items are in place:

### 1. Configuration Files
- [ ] `capacitor.config.json` exists in mobile root
- [ ] Supabase keys configured in `assets/js/config.js`
- [ ] Android package name: `com.nammastay.app`
- [ ] iOS bundle ID: `com.nammastay.app`

### 2. Build Assets
- [ ] `mobile/www/` directory exists with all assets
- [ ] `mobile/www/index.html` has bootstrap handler
- [ ] `mobile/www/assets/mobile/` contains CSS and JS
- [ ] All images and fonts present

### 3. Mobile Configuration
- [ ] `mobile/android/capacitor.settings.gradle` points to correct node_modules path
- [ ] `mobile/ios/App/Podfile` configured correctly
- [ ] No uncommitted changes in mobile/ directory

## Build Process

### Android APK Build
```bash
# 1. Clean build
npm run mobile:build-web
cd mobile && npx cap sync && cd ..

# 2. Build APK (debug)
npm run mobile:apk

# 3. Verify output
# Output: mobile/android/app/build/outputs/apk/debug/app-debug.apk
```

### iOS IPA Build (macOS only)
```bash
# 1. Clean build
npm run mobile:build-web
cd mobile && npx cap sync && cd ..

# 2. Open Xcode
npm run mobile:ios

# 3. Build in Xcode or use:
npm run mobile:ipa

# 4. Verify output
# Output: build/Release-iphoneos/TheNammaStay.ipa
```

## Testing on Device

### Android Device
- [ ] Enable USB Debugging in device settings
- [ ] Connect via USB cable
- [ ] Run: `npm run mobile:run:android`
- [ ] Or manually install APK: `adb install app-debug.apk`

### iOS Device
- [ ] Connect via USB to Mac with Xcode
- [ ] Run: `npm run mobile:run:ios`
- [ ] Or build in Xcode and run

## Functionality Testing

### App Launch
- [ ] App starts without crashing
- [ ] Loading indicator appears
- [ ] No blank white/black screen
- [ ] Home screen or login screen appears within 5 seconds

### Error Handling
- [ ] Disconnect network: app shows appropriate message
- [ ] Kill app while loading: restart shows loading again
- [ ] Force close: restart boots normally

### Authentication
- [ ] Login page loads
- [ ] Demo mode works (login.html?demo=1)
- [ ] Persistent login works (if credentials saved)
- [ ] Logout works properly

### Navigation
- [ ] Tab navigation works (home, bookings, rooms, more)
- [ ] Screen transitions smooth
- [ ] Back button works correctly
- [ ] No console errors in WebView

### Performance
- [ ] App responsive (no lag > 100ms)
- [ ] Smooth scrolling
- [ ] Fast tap feedback
- [ ] No memory warnings

### Visual
- [ ] Dark theme applied correctly
- [ ] All text readable
- [ ] Images load properly
- [ ] Icons display correctly
- [ ] Safe area respected (notch, home indicator)

## Debugging During Testing

### View Console Logs
**Android:**
```bash
adb logcat | grep -i nammastay
# Or see all logs
adb logcat
```

**iOS:**
```bash
# In Xcode Console while running
# Or use Safari Web Inspector
```

### Check for Errors
Look for messages starting with:
- `[NammaStay]` - App logs
- `ERROR` - Any errors
- `Uncaught` - JavaScript errors
- `Violation` - CSP or security issues

### Remote WebView Debugging
**Android:**
1. Open Chrome on computer
2. Go to `chrome://inspect`
3. Enable USB debugging on phone
4. Connect phone via USB
5. Select app to inspect
6. Use Chrome DevTools to debug

**iOS:**
1. Connect to Mac with Xcode
2. Open Safari on computer
3. Develop → [Your Device] → [App]
4. Use Safari Web Inspector

## Common Issues & Fixes

### Blank Screen
- [ ] Check if any JS errors in console
- [ ] Check if CSS files loaded (network tab)
- [ ] Check Supabase keys in config.js
- [ ] Try refreshing the app

### Login Not Working
- [ ] Check Supabase connection
- [ ] Check API keys are valid
- [ ] Try demo mode: append `?demo=1`
- [ ] Check network connectivity

### Styling Issues
- [ ] Clear app cache: `adb shell pm clear com.nammastay.app`
- [ ] Rebuild web: `npm run mobile:build-web`
- [ ] Re-sync: `cd mobile && npx cap sync && cd ..`

### Performance Issues
- [ ] Check if running on simulator vs device
- [ ] Check device storage space
- [ ] Check device RAM availability
- [ ] Look for memory leaks in console

## Sign APK for Release

```bash
# Generate key (one time only)
keytool -genkey -v -keystore nammastay.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias nammastay

# Build release APK
npm run mobile:apk -- --release

# Sign APK
jarsigner -verbose -sigalg MD5withRSA \
  -digestalg SHA1 \
  -keystore nammastay.keystore \
  app-release.apk nammastay
```

## Firebase/Play Store Deployment

### Android
1. Create Play Store account
2. Create app in Play Console
3. Build release APK (signed)
4. Upload to Internal Testing track
5. Test with beta users
6. Promote to Production

### iOS
1. Create Apple Developer account
2. Create app in App Store Connect
3. Build release IPA
4. Submit for review
5. Wait for approval
6. Release when approved

## Post-Launch Monitoring

- [ ] Monitor crash reports
- [ ] Track user feedback
- [ ] Monitor performance metrics
- [ ] Check for update needs
- [ ] Review app store ratings

## Status: Ready for Testing ✅

All files prepared for mobile testing. Follow this checklist before every build to ensure quality.

---
**Last Updated**: 2026-12-29
**Version**: v1.0.0
