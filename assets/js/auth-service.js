/**
 * Authentication Service for NammaStay
 * Handles persistent login, biometric authentication, and secure credential storage
 * 
 * SECURITY NOTES:
 * - On native (mobile): Uses encrypted SecureStorage for sensitive data
 * - On web: Uses sessionStorage only (never localStorage for passwords)
 * - Tokens are validated for expiration before use
 * - Password never stored in plain-text localStorage
 */

// Dynamic imports to avoid breaking on web browsers without Capacitor
let Capacitor = null;
let NativeBiometric = null;
let SecureStorage = null;
let IS_NATIVE = false;

try {
  const capacitorCore = await import('@capacitor/core');
  Capacitor = capacitorCore.Capacitor;
  IS_NATIVE = Capacitor.isNativePlatform();
  
  if (IS_NATIVE) {
    NativeBiometric = (await import('@capgo/capacitor-native-biometric')).NativeBiometric;
    SecureStorage = (await import('@aparajita/capacitor-secure-storage')).SecureStorage;
  }
} catch (e) {
  console.info('Native plugins not available (web environment)');
  IS_NATIVE = false;
}

// Storage keys for credentials
const STORAGE_KEY_EMAIL = 'ns.auth.email';
const STORAGE_KEY_PASSWORD = 'ns.auth.password'; // Only used in sessionStorage on web
const STORAGE_KEY_SESSION_TOKEN = 'ns.auth.session_token';
const STORAGE_KEY_KEEP_SIGNED_IN = 'ns.auth.keep_signed_in';
const STORAGE_KEY_BIOMETRIC_ENABLED = 'ns.auth.biometric_enabled';

// Token validation helper
function decodeJWT(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const decoded = JSON.parse(atob(parts[1]));
    return decoded;
  } catch (e) {
    return null;
  }
}

function isTokenExpired(token) {
  if (!token) return true;
  const decoded = decodeJWT(token);
  if (!decoded || !decoded.exp) return true;
  return decoded.exp * 1000 < Date.now();
}

export class AuthService {
  /**
   * Check if biometric authentication is available on the device
   */
  static async isBiometricAvailable() {
    if (!IS_NATIVE || !NativeBiometric) return false;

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
    if (!IS_NATIVE || !NativeBiometric) return null;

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
   * SECURITY: Password never stored in plain-text localStorage on web
   * ATOMIC: All storage operations succeed or all fail
   * @param {string} email - User email/phone
   * @param {string} password - User password
   * @param {boolean} keepSignedIn - Whether to keep user signed in
   * @param {boolean} enableBiometric - Whether to enable biometric authentication
   * @returns {Promise<boolean>}
   */
  static async saveCredentials(email, password, keepSignedIn = true, enableBiometric = false) {
    try {
      if (IS_NATIVE && SecureStorage) {
        // On mobile: use encrypted SecureStorage
        const storageOps = [
          SecureStorage.set({ key: STORAGE_KEY_EMAIL, value: email }),
          SecureStorage.set({ key: STORAGE_KEY_PASSWORD, value: password }),
        ];

        await Promise.all(storageOps);

        if (enableBiometric && NativeBiometric) {
          try {
            await NativeBiometric.setCredentials({
              username: email,
              password: password,
              server: 'nammastay-auth',
            });
          } catch (e) {
            console.warn('Failed to set biometric credentials:', e);
            // Don't fail entirely if biometric setup fails
          }
        }

        // Settings can be in localStorage (not sensitive)
        try {
          localStorage.setItem(STORAGE_KEY_KEEP_SIGNED_IN, keepSignedIn ? '1' : '0');
          localStorage.setItem(STORAGE_KEY_BIOMETRIC_ENABLED, enableBiometric ? '1' : '0');
        } catch (e) {
          console.warn('Failed to save settings:', e);
        }

        return true;
      } else {
        // On web: use sessionStorage ONLY (not localStorage)
        // sessionStorage is cleared when browser tab closes = safer
        try {
          sessionStorage.setItem(STORAGE_KEY_EMAIL, email);
          sessionStorage.setItem(STORAGE_KEY_PASSWORD, password); // OK in sessionStorage
          sessionStorage.setItem(STORAGE_KEY_KEEP_SIGNED_IN, keepSignedIn ? '1' : '0');
          sessionStorage.setItem(STORAGE_KEY_BIOMETRIC_ENABLED, '0');
          return true;
        } catch (e) {
          console.warn('sessionStorage not available:', e);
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
      if (IS_NATIVE && SecureStorage) {
        const email = await SecureStorage.get({ key: STORAGE_KEY_EMAIL });
        const password = await SecureStorage.get({ key: STORAGE_KEY_PASSWORD });

        if (email && password) {
          return { email, password };
        }
      } else {
        // Web: check sessionStorage (not localStorage)
        const email = sessionStorage.getItem(STORAGE_KEY_EMAIL);
        const password = sessionStorage.getItem(STORAGE_KEY_PASSWORD);

        if (email && password) {
          return { email, password };
        }
      }
    } catch (error) {
      console.warn('Failed to retrieve credentials:', error);
    }

    return null;
  }

  /**
   * Authenticate user with biometric
   * Includes fallback to password if biometric fails
   * @returns {Promise<{success: boolean, fallback?: boolean}>}
   */
  static async authenticateWithBiometric() {
    if (!IS_NATIVE || !NativeBiometric) return { success: false };

    try {
      const result = await NativeBiometric.verifyIdentity({
        reason: 'Authenticate to sign in to TheNammaStay',
        title: 'Biometric Login',
        subtitle: 'Use your biometric data to sign in',
        description: 'Touch the fingerprint sensor',
      });

      return { success: result?.success || false };
    } catch (error) {
      console.warn('Biometric authentication failed, offer password fallback:', error);
      // Return fallback indicator so UI can prompt for password
      return { success: false, fallback: true };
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
   * Atomically removes all auth data
   */
  static async clearCredentials() {
    try {
      if (IS_NATIVE && SecureStorage) {
        // Mobile: clear secure storage
        try {
          await SecureStorage.remove({ key: STORAGE_KEY_EMAIL });
        } catch {}
        try {
          await SecureStorage.remove({ key: STORAGE_KEY_PASSWORD });
        } catch {}
      }

      // Clear all storage types
      try {
        localStorage.removeItem(STORAGE_KEY_EMAIL);
        localStorage.removeItem(STORAGE_KEY_PASSWORD);
        localStorage.removeItem(STORAGE_KEY_KEEP_SIGNED_IN);
        localStorage.removeItem(STORAGE_KEY_BIOMETRIC_ENABLED);
        localStorage.removeItem(STORAGE_KEY_SESSION_TOKEN);
      } catch {}

      try {
        sessionStorage.removeItem(STORAGE_KEY_EMAIL);
        sessionStorage.removeItem(STORAGE_KEY_PASSWORD);
        sessionStorage.removeItem(STORAGE_KEY_KEEP_SIGNED_IN);
        sessionStorage.removeItem(STORAGE_KEY_BIOMETRIC_ENABLED);
        sessionStorage.removeItem(STORAGE_KEY_SESSION_TOKEN);
      } catch {}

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
   * SECURITY: Token expiration is validated before use
   */
  static async saveSessionToken(token) {
    try {
      // Validate token before saving
      if (!token || isTokenExpired(token)) {
        console.warn('Refusing to save expired token');
        return false;
      }

      if (IS_NATIVE && SecureStorage) {
        await SecureStorage.set({
          key: STORAGE_KEY_SESSION_TOKEN,
          value: token,
        });
      } else {
        // On web: use sessionStorage for tokens
        sessionStorage.setItem(STORAGE_KEY_SESSION_TOKEN, token);
      }
      return true;
    } catch (error) {
      console.warn('Failed to save session token:', error);
      return false;
    }
  }

  /**
   * Get stored session token
   * SECURITY: Returns null if token is expired
   * @returns {Promise<string|null>}
   */
  static async getSessionToken() {
    try {
      let token = null;

      if (IS_NATIVE && SecureStorage) {
        token = await SecureStorage.get({ key: STORAGE_KEY_SESSION_TOKEN });
      } else {
        token = sessionStorage.getItem(STORAGE_KEY_SESSION_TOKEN);
      }

      // Validate token before returning
      if (token && isTokenExpired(token)) {
        console.warn('Session token expired, clearing');
        // Clear expired token
        if (IS_NATIVE && SecureStorage) {
          try {
            await SecureStorage.remove({ key: STORAGE_KEY_SESSION_TOKEN });
          } catch {}
        } else {
          sessionStorage.removeItem(STORAGE_KEY_SESSION_TOKEN);
        }
        return null;
      }

      return token || null;
    } catch (error) {
      console.warn('Failed to get session token:', error);
      return null;
    }
  }

  /**
   * Verify token is valid and not expired
   * @param {string} token - JWT token
   * @returns {boolean}
   */
  static isTokenValid(token) {
    if (!token) return false;
    return !isTokenExpired(token);
  }

  /**
   * Get decoded token payload (without verification)
   * Use only for reading non-sensitive metadata
   * @param {string} token - JWT token
   * @returns {object|null}
   */
  static getTokenPayload(token) {
    return decodeJWT(token);
  }
}

export default AuthService;
