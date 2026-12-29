# Mobile App Debugging & Troubleshooting Guide

## Blank Screen Issue - Root Causes & Solutions

### Issue: App launches with blank screen (Android & iOS)

This is typically caused by one of the following:

## 1. **Fallback Bootstrap Handler Added ✅**

The app now has a comprehensive error handling and debugging system:

### Features:
- ✅ **Fallback Loading Screen**: Shows loading indicator even if CSS fails to load
- ✅ **Global Error Catching**: Catches all JS errors and unhandled promise rejections
- ✅ **10-Second Boot Timeout**: If app doesn't boot within 10 seconds, shows error
- ✅ **Error Modal**: Displays error messages to user with retry button
- ✅ **Console Logging**: All major events logged with `[NammaStay]` prefix
- ✅ **Fallback Styles**: Basic CSS built into HTML in case stylesheets fail to load

### How it Works:
```
1. HTML loads with inline fallback styles
2. Bootstrap handler sets up error listeners
3. If CSS/JS loads successfully → normal app flow
4. If errors occur → error modal shown to user
5. If 10 seconds pass without boot → timeout error shown
```

## 2. **Common Causes of Blank Screen**

### **A) CSS Not Loading**
- **Symptom**: Blank white/dark screen, no content visible
- **Cause**: CSS file paths broken or stylesheets failed to download
- **Fix**: Now have fallback styles in HTML
- **Check**: Look in browser console for CSS load errors

### **B) JavaScript Module Import Failure**
- **Symptom**: Blank screen, no console errors
- **Cause**: native.js or core.js module failed to import
- **Fix**: Added error catching for module imports
- **Check**: Console will show `[NammaStay] Error:` messages

### **C) Supabase Connection Failed**
- **Symptom**: Blank screen after showing loading indicator briefly
- **Cause**: Supabase initialization timed out or keys missing
- **Fix**: Check NAMMASTAY_CONFIG in assets/js/config.js
- **Check**: Console will show Supabase connection errors

### **D) Asset Path Issues**
- **Symptom**: Missing images or partial rendering
- **Cause**: Asset paths incorrect in Capacitor webView
- **Fix**: Paths are relative to index.html in www/ directory
- **Verify**: Check mobile/www/index.html asset links

### **E) Content Security Policy (CSP) Violation**
- **Symptom**: Scripts/styles not loading, security warnings in console
- **Cause**: CSP headers too restrictive
- **Fix**: CSP allows: self, cdn.jsdelivr.net, supabase.co
- **Check**: Browser console for CSP violation errors

## 3. **Debugging in Development**

### **Enable Remote Debugging:**

#### **Android**:
```bash
# Enable USB debugging on device
# In Android Studio:
adb devices
adb logcat | grep NammaStay

# Or via Chrome:
chrome://inspect
# Select device and inspect WebView
```

#### **iOS**:
```bash
# In Xcode:
# Debug → Attach to Process
# Or Safari Web Inspector
# Settings → Developer → Web Inspector (enable on device)
```

### **Check Logs:**
```bash
# View console logs from npm run mobile:run:android
# or npm run mobile:run:ios
# Look for messages starting with "[NammaStay]"
```

## 4. **Testing the Fix**

### **What to verify:**
1. ✅ App launches and shows loading screen
2. ✅ Loading screen displays messages/spinner
3. ✅ App boots to login/home screen
4. ✅ If error occurs, error modal appears with message
5. ✅ Clicking "Try again" reloads the app

### **How to test locally:**
```bash
# Build web
npm run mobile:build-web

# Sync to platforms
cd mobile && npx cap sync && cd ..

# Run on device
npm run mobile:run:android
# or
npm run mobile:run:ios
```

## 5. **Bootstrap Handler Details**

### **In mobile/shell/app.html:**

```html
<!-- Inline Fallback Styles -->
<style>
  /* Basic dark theme that works without external CSS */
  body.md-app-body { background: #050608; color: #EEF1F8; }
  .md-phone.md-app { position: fixed; inset: 0; background: #050608; }
  .nv-boot { display: flex; align-items: center; justify-content: center; }
  /* More fallback styles... */
</style>

<!-- Error Handling -->
<script>
  window.APP_ERROR = null;
  
  // Global error handler
  window.addEventListener('error', (e) => {
    if (!window.APP_ERROR) {
      showError('App crashed', e.message);
    }
  }, true);
  
  // Unhandled promise rejection handler
  window.addEventListener('unhandledrejection', (e) => {
    if (!window.APP_ERROR) {
      showError('App crashed', e.reason?.message || String(e.reason));
    }
  }, true);
  
  // Boot timeout (10 seconds)
  const bootTimeout = setTimeout(() => {
    if (!window.APP_ERROR) {
      showError('App took too long to start', 'Network issue or initialization problem');
    }
  }, 10000);
</script>
```

## 6. **Next Steps If Still Blank**

If you still see a blank screen after these changes:

1. **Check Device Logs**:
   - Android: `adb logcat | grep -i error`
   - iOS: Xcode Console

2. **Verify Assets**:
   ```bash
   ls -la mobile/www/assets/mobile/
   ls -la mobile/www/assets/css/
   ls -la mobile/www/assets/js/
   ```

3. **Test Web Version**:
   ```bash
   npm run dev
   # Open browser to localhost
   # Check if web version works (should be same code)
   ```

4. **Check Capacitor Logs**:
   - Look for plugin initialization errors
   - Check for security/permission errors

5. **Verify Configuration**:
   - Check mobile/capacitor.config.json
   - Verify Supabase keys in assets/js/config.js
   - Ensure correct package name in AndroidManifest.xml

## 7. **Files Modified**

- ✅ `mobile/shell/app.html` - Added bootstrap handler and fallback styles
- ✅ `mobile/www/index.html` - Generated from app.html with enhancements

## Status: ✅ Ready for Testing

The app now has comprehensive error handling and debugging features. Any blank screen issues should now either:
1. Show an error message explaining the problem
2. Display a timeout message if initialization takes too long
3. Fall back to basic styling if CSS fails to load

---
**Last Updated**: 2026-12-29
**Version**: v1.0.0 with Debug Bootstrap Handler
