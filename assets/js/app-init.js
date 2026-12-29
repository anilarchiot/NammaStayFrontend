/**
 * App Initialization
 * Runs when the app first loads to check for auto-login scenarios
 */

import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import AuthService from './auth-service.js';

const IS_NATIVE = Capacitor.isNativePlatform();

export async function initializeApp() {
  if (!IS_NATIVE) return;

  try {
    // Handle app lifecycle events on mobile
    App.addListener('appStateChange', async (state) => {
      if (state.isActive) {
        // App is in foreground - check if re-authentication is needed
        await checkReAuthenticationNeeded();
      }
    });

    // On app launch, check if we should auto-login
    await handleAppLaunch();
  } catch (error) {
    console.warn('App initialization failed:', error);
  }
}

async function handleAppLaunch() {
  try {
    // Don't auto-login if already on login page or authenticated
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    if (currentPage === 'login.html' || currentPage === 'admin-login.html') {
      return;
    }

    const shouldAutoLogin = await AuthService.shouldAutoLogin();
    if (!shouldAutoLogin) return;

    const isBiometricEnabled = await AuthService.isBiometricEnabled();
    const isBiometricAvailable = await AuthService.isBiometricAvailable();

    // If biometric is enabled and available, prompt for it
    if (isBiometricEnabled && isBiometricAvailable) {
      const authenticated = await AuthService.authenticateWithBiometric();
      if (!authenticated) {
        // Fall back to password-based login
        const credentials = await AuthService.getCredentials();
        if (credentials) {
          await attemptAutoLogin(credentials.email, credentials.password);
        }
      }
    } else {
      // Use saved credentials directly
      const credentials = await AuthService.getCredentials();
      if (credentials) {
        await attemptAutoLogin(credentials.email, credentials.password);
      }
    }
  } catch (error) {
    console.warn('App launch auto-login failed:', error);
  }
}

async function checkReAuthenticationNeeded() {
  try {
    // If app was backgrounded for a long time, may need to re-authenticate
    const lastAuthTime = sessionStorage.getItem('ns.last.auth.time');
    const now = Date.now();
    const thirtyMinutesMs = 30 * 60 * 1000;

    if (lastAuthTime && now - parseInt(lastAuthTime) > thirtyMinutesMs) {
      // Session might have expired, but Supabase should handle this
      // This is just for extra security on sensitive operations
      sessionStorage.removeItem('ns.last.auth.time');
    } else {
      // Update the auth time
      sessionStorage.setItem('ns.last.auth.time', String(now));
    }
  } catch (error) {
    console.warn('Re-authentication check failed:', error);
  }
}

async function attemptAutoLogin(email, password) {
  try {
    // This should be called from the auth system
    // For now, just ensure credentials are available
    const credentialsSaved = await AuthService.getCredentials();
    if (!credentialsSaved) {
      console.warn('Auto-login: credentials no longer available');
    }
  } catch (error) {
    console.warn('Auto-login attempt failed:', error);
  }
}

// Export for use in other modules
export { checkReAuthenticationNeeded };
