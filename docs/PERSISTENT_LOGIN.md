# Persistent Login & Biometric Authentication

This document describes the persistent login and biometric authentication features for the NammaStay mobile and web application.

## Features

### 1. Keep Me Signed In

Users can enable the "Keep me signed in on this device" option during login to persist their session across app restarts.

**How it works:**
- When enabled, the user's email and password are securely stored
- On the next app launch, users are prompted to continue as the saved email
- Credentials are encrypted using native secure storage on mobile devices
- On web browsers, localStorage is used (less secure but acceptable for web)

### 2. Biometric Authentication

On mobile devices with biometric capabilities (fingerprint, face recognition), users can enable biometric login after their initial password-based login.

**How it works:**
- After signing in with email/password, users can check "Use biometric login"
- Credentials are saved to native biometric storage
- On subsequent app launches, users can authenticate using their fingerprint or face
- After biometric authentication succeeds, the user is automatically logged in
- If biometric authentication fails, users fall back to password entry

### 3. Auto-Login

When "Keep me signed in" is enabled:
- If biometric is enabled and available, the app first prompts for biometric authentication
- If biometric is not enabled, the app shows a "Continue as [email]" screen
- Users can click "Continue" to auto-login or "Use a different account" to sign in with another email

## Security Considerations

### Credential Storage

**Mobile (Native):**
- Credentials are stored using `@aparajita/capacitor-secure-storage` which uses:
  - Keychain on iOS
  - Keystore on Android
- Biometric data is handled by `@capgo/capacitor-native-biometric` which uses:
  - Face ID/Touch ID on iOS
  - Fingerprint/Face/Iris on Android

**Web:**
- Credentials are stored in browser localStorage with basic base64 encoding
- This is less secure than native storage but acceptable for web
- Users should use HTTPS and browser credential managers when possible

### Session Management

- Credentials are only sent to Supabase authentication endpoints
- All Supabase communication uses HTTPS
- When users sign out, all stored credentials are immediately cleared
- When signing out from "all devices", local credentials are cleared along with the server session

### Timeout Handling

- For sensitive operations, the app tracks the last authentication time
- If the app is backgrounded for more than 30 minutes, re-authentication may be prompted
- This is managed by the `app-init.js` module on app launch

## Implementation Files

### New Files

1. **`assets/js/auth-service.js`**
   - Core authentication service
   - Handles credential storage and retrieval
   - Manages biometric authentication
   - Provides public API for other modules

2. **`assets/js/app-init.js`**
   - App initialization logic
   - Handles auto-login on app launch
   - Manages app lifecycle events

### Modified Files

1. **`login.html`**
   - Added "Keep me signed in" checkbox
   - Added "Use biometric login" checkbox
   - Added "Sign in with biometric" button

2. **`assets/js/pages/login.js`**
   - Integrated AuthService for credential management
   - Added biometric login handler
   - Added "Continue as" screen for auto-login
   - Shows biometric options when available

3. **`assets/js/core.js`**
   - Integrated AuthService import
   - Clear credentials on sign out
   - Added proper cleanup on logout

4. **`assets/js/pages/settings.js`**
   - Integrated AuthService import
   - Clear credentials when signing out from all devices
   - Two sign-out buttons updated for credential cleanup

## API Reference

### AuthService

```javascript
import AuthService from './auth-service.js';

// Check if device supports biometric
const available = await AuthService.isBiometricAvailable();

// Get biometric type (fingerprint, face, iris, etc.)
const biometricType = await AuthService.getBiometricType();

// Save credentials for future logins
await AuthService.saveCredentials(
  email,           // string: user email
  password,        // string: user password
  keepSignedIn,    // boolean: persist across restarts (default: true)
  enableBiometric  // boolean: enable biometric auth (default: false)
);

// Retrieve saved credentials
const creds = await AuthService.getCredentials();
// Returns: { email, password } or null

// Authenticate with biometric
const authenticated = await AuthService.authenticateWithBiometric();
// Returns: boolean

// Check if should auto-login
const shouldAutoLogin = await AuthService.shouldAutoLogin();
// Returns: boolean

// Clear all saved credentials
await AuthService.clearCredentials();

// Check if biometric is enabled
const isBiometricEnabled = await AuthService.isBiometricEnabled();
// Returns: boolean

// Save/get session token
await AuthService.saveSessionToken(token);
const token = await AuthService.getSessionToken();
```

## User Flow

### First-Time User

1. User enters email and password on login screen
2. User checks "Keep me signed in on this device" (optional)
3. User checks "Use biometric login" if they want fingerprint/face auth (optional)
4. User clicks "Sign in"
5. Credentials are saved based on the checkboxes
6. User is logged in normally

### Returning User (with Keep Me Signed In)

**Without biometric:**
1. App detects saved credentials
2. Shows "Continue as [email]?" screen
3. User clicks "Continue"
4. User is logged in with saved credentials

**With biometric:**
1. App detects saved credentials and biometric is enabled
2. Shows biometric authentication prompt
3. User authenticates with fingerprint/face
4. User is automatically logged in
5. If biometric fails, user can tap to enter password manually

### Signing Out

1. User taps "Sign out" or "Sign out from all devices"
2. All stored credentials are cleared
3. User is redirected to login screen
4. User must enter password again on next login

## Browser Support

- **Desktop Web:** Modern browsers with localStorage support
- **iOS:** iOS 13+
- **Android:** Android 6.0+ (API level 23+)

## Testing

### Local Testing

1. **Keep Me Signed In (Web):**
   ```javascript
   // Check localStorage
   localStorage.getItem('ns.auth.email');
   localStorage.getItem('ns.auth.keep_signed_in');
   ```

2. **Clear Testing Data:**
   ```javascript
   localStorage.clear();
   ```

### Mobile Testing

1. Build and deploy to device: `npm run mobile:apk`
2. Test biometric availability in device settings
3. Verify credentials are stored after first login
4. Test auto-login on app restart
5. Test biometric authentication

## Troubleshooting

### Biometric Not Showing

- **On Web:** Biometric features are only available on native (mobile) platforms
- **On Mobile:** Ensure device has biometric hardware enabled in device settings
- **Device Issue:** Some devices may not have fingerprint/face recognition capability

### Auto-Login Not Working

1. Check if "Keep me signed in" was enabled
2. Clear app cache and try again
3. Verify credentials are stored: `AuthService.getCredentials()`
4. Check browser console for errors

### Credentials Not Clearing on Logout

1. Ensure AuthService.clearCredentials() is called after sb.auth.signOut()
2. On mobile, check that SecureStorage is properly initialized
3. Verify no cached sessions in localStorage

## Future Enhancements

1. **Fingerprint/Face Recovery:** If biometric fails, automatically fallback to password entry
2. **Multi-Account Support:** Remember multiple accounts for quick switching
3. **Biometric Settings:** Give users ability to enable/disable biometric per login
4. **Security Alerts:** Notify users when signing in from new devices
5. **Screen Lock Integration:** Lock credentials when device is locked
6. **Passwordless Auth:** Support FIDO2/WebAuthn for web platforms
