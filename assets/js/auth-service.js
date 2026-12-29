/**
 * Authentication Service for NammaStay
 * Handles persistent login, biometric authentication, and secure credential storage
 */

let Capacitor, NativeBiometric, SecureStorage, IS_NATIVE = false;

try {
  // These are only available on native platforms (Capacitor)
  Capacitor = (await import('@capacitor/core')).Capacitor;
  NativeBiometric = (await import('@capgo/capacitor-native-biometric')).NativeBiometric;
  SecureStorage = (await import('@aparajita/capacitor-secure-storage')).SecureStorage;
  IS_NATIVE = Capacitor.isNativePlatform();
} catch (e) {
  // Web platform: Capacitor libraries not available
  IS_NATIVE = false;
}

// Storage keys for credentials
const STORAGE_KEY_EMAIL = 'ns.auth.email';
const STORAGE_KEY_PASSWORD = 'ns.auth.password';
const STORAGE_KEY_SESSION_TOKEN = 'ns.auth.session_token';
const STORAGE_KEY_KEEP_SIGNED_IN = 'ns.auth.keep_signed_in';
const STORAGE_KEY_BIOMETRIC_ENABLED = 'ns.auth.biometric_enabled';

export class AuthService {
  /**
   * Check if biometric authentication is available on the device
   */
  static async isBiometricAvailable() {
    if (!IS_NATIVE) return false;

    try {
      const result = await NativeBiometric.isAvailable();
      return result.isAvailable;
    } catch (error) {
      console.warn('Biometric availability check failed:', error);
      return false;
    }
  }

  /**
   * Get biometric type information (fingerprint, face, iris, etc.)
   */
  static async getBiometricType() {
    if (!IS_NATIVE) return null;

    try {
      const result = await NativeBiometric.biometricType();
      return result.biometryType || null;
    } catch (error) {
      console.warn('Failed to get biometric type:', error);
      return null;
    }
  }

  /**
   * Save credentials securely for future logins
   * @param {string} email - User email/phone
   * @param {string} password - User password
   * @param {boolean} keepSignedIn - Whether to keep user signed in
   * @param {boolean} enableBiometric - Whether to enable biometric authentication
   */
  static async saveCredentials(email, password, keepSignedIn = true, enableBiometric = false) {
    try {
      if (IS_NATIVE) {
        // Use secure storage on native platforms
        const credentialData = JSON.stringify({ email, password });

        await SecureStorage.set({
          key: STORAGE_KEY_EMAIL,
          value: email,
        });

        await SecureStorage.set({
          key: STORAGE_KEY_PASSWORD,
          value: password,
        });

        if (enableBiometric) {
          // Save for biometric use
          await NativeBiometric.setCredentials({
            username: email,
            password: password,
            server: 'nammastay-auth', // server identifier
          });
        }

        // Save settings
        localStorage.setItem(STORAGE_KEY_KEEP_SIGNED_IN, keepSignedIn ? '1' : '0');
        localStorage.setItem(STORAGE_KEY_BIOMETRIC_ENABLED, enableBiometric ? '1' : '0');

        return true;
      } else {
        // Use localStorage on web (less secure but acceptable for demo)
        try {
          localStorage.setItem(STORAGE_KEY_EMAIL, email);
          localStorage.setItem(STORAGE_KEY_PASSWORD, btoa(password)); // Basic encoding only
          localStorage.setItem(STORAGE_KEY_KEEP_SIGNED_IN, keepSignedIn ? '1' : '0');
          localStorage.setItem(STORAGE_KEY_BIOMETRIC_ENABLED, '0'); // Biometric not supported on web
          return true;
        } catch (e) {
          console.warn('localStorage not available:', e);
          return false;
        }
      }
    } catch (error) {
      console.error('Failed to save credentials:', error);
      return false;
    }
  }

  /**
   * Retrieve saved credentials
   * @returns {Promise<{email: string, password: string} | null>}
   */
  static async getCredentials() {
    try {
      if (IS_NATIVE) {
        const email = await SecureStorage.get({ key: STORAGE_KEY_EMAIL });
        const password = await SecureStorage.get({ key: STORAGE_KEY_PASSWORD });

        if (email && password) {
          return { email, password };
        }
      } else {
        // Web fallback
        const email = localStorage.getItem(STORAGE_KEY_EMAIL);
        const password = localStorage.getItem(STORAGE_KEY_PASSWORD);

        if (email && password) {
          return { email, password: atob(password) };
        }
      }
    } catch (error) {
      console.warn('Failed to retrieve credentials:', error);
    }

    return null;
  }

  /**
   * Authenticate user with biometric
   * @returns {Promise<boolean>} - True if biometric authentication succeeds
   */
  static async authenticateWithBiometric() {
    if (!IS_NATIVE) return false;

    try {
      const result = await NativeBiometric.verifyIdentity({
        reason: 'Authenticate to sign in to TheNammaStay',
        title: 'Biometric Login',
        subtitle: 'Use your biometric data to sign in',
        description: 'Touch the fingerprint sensor',
      });

      return result?.success || false;
    } catch (error) {
      console.warn('Biometric authentication failed:', error);
      return false;
    }
  }

  /**
   * Check if user should be auto-logged in
   * @returns {Promise<boolean>}
   */
  static async shouldAutoLogin() {
    try {
      const keepSignedIn = localStorage.getItem(STORAGE_KEY_KEEP_SIGNED_IN) === '1';
      if (!keepSignedIn) return false;

      const credentials = await AuthService.getCredentials();
      return !!credentials;
    } catch (error) {
      console.warn('Failed to check auto-login:', error);
      return false;
    }
  }

  /**
   * Clear saved credentials
   */
  static async clearCredentials() {
    try {
      if (IS_NATIVE) {
        try {
          await SecureStorage.remove({ key: STORAGE_KEY_EMAIL });
        } catch {}
        try {
          await SecureStorage.remove({ key: STORAGE_KEY_PASSWORD });
        } catch {}
      }

      localStorage.removeItem(STORAGE_KEY_EMAIL);
      localStorage.removeItem(STORAGE_KEY_PASSWORD);
      localStorage.removeItem(STORAGE_KEY_KEEP_SIGNED_IN);
      localStorage.removeItem(STORAGE_KEY_BIOMETRIC_ENABLED);
      localStorage.removeItem(STORAGE_KEY_SESSION_TOKEN);

      return true;
    } catch (error) {
      console.error('Failed to clear credentials:', error);
      return false;
    }
  }

  /**
   * Check if biometric is enabled for user
   */
  static async isBiometricEnabled() {
    try {
      return localStorage.getItem(STORAGE_KEY_BIOMETRIC_ENABLED) === '1';
    } catch {
      return false;
    }
  }

  /**
   * Save session token for future reference
   */
  static async saveSessionToken(token) {
    try {
      if (IS_NATIVE) {
        await SecureStorage.set({
          key: STORAGE_KEY_SESSION_TOKEN,
          value: token,
        });
      } else {
        localStorage.setItem(STORAGE_KEY_SESSION_TOKEN, token);
      }
    } catch (error) {
      console.warn('Failed to save session token:', error);
    }
  }

  /**
   * Get stored session token
   */
  static async getSessionToken() {
    try {
      if (IS_NATIVE) {
        return await SecureStorage.get({ key: STORAGE_KEY_SESSION_TOKEN });
      } else {
        return localStorage.getItem(STORAGE_KEY_SESSION_TOKEN);
      }
    } catch (error) {
      console.warn('Failed to get session token:', error);
      return null;
    }
  }
}

export default AuthService;
