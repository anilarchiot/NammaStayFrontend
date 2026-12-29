/**
 * Test suite for Persistent Login & Biometric Authentication
 * Run this in browser console to test the features
 */

console.log('=== NammaStay Persistent Login & Biometric Auth Tests ===');

// Test 1: Check if AuthService is available
console.log('\n📋 Test 1: AuthService availability');
try {
  import('./auth-service.js').then(module => {
    console.log('✅ AuthService imported successfully');
    console.log('Available methods:', Object.getOwnPropertyNames(module.default));
  }).catch(err => console.error('❌ Failed to import AuthService:', err));
} catch (err) {
  console.error('❌ Error:', err.message);
}

// Test 2: Check biometric availability
console.log('\n📋 Test 2: Biometric availability');
(async () => {
  try {
    const AuthService = (await import('./auth-service.js')).default;
    const available = await AuthService.isBiometricAvailable();
    console.log(available ? '✅ Biometric is available on this device' : '⚠️  Biometric is not available');
    
    if (available) {
      const biometricType = await AuthService.getBiometricType();
      console.log('Biometric type:', biometricType || 'Unknown');
    }
  } catch (err) {
    console.error('❌ Error checking biometric:', err.message);
  }
})();

// Test 3: Credential storage (simulation)
console.log('\n📋 Test 3: Credential storage simulation');
(async () => {
  try {
    const AuthService = (await import('./auth-service.js')).default;
    
    // Save test credentials
    const saved = await AuthService.saveCredentials(
      'test@example.com',
      'test-password',
      true,
      false
    );
    console.log(saved ? '✅ Credentials saved successfully' : '❌ Failed to save credentials');
    
    // Retrieve test credentials
    const retrieved = await AuthService.getCredentials();
    if (retrieved) {
      console.log('✅ Credentials retrieved successfully');
      console.log('Email:', retrieved.email);
      console.log('Password stored:', !!retrieved.password);
    } else {
      console.log('⚠️  No credentials found');
    }
    
    // Check if should auto-login
    const shouldAutoLogin = await AuthService.shouldAutoLogin();
    console.log('Should auto-login:', shouldAutoLogin ? '✅ Yes' : '❌ No');
    
    // Clean up
    await AuthService.clearCredentials();
    console.log('✅ Credentials cleared');
  } catch (err) {
    console.error('❌ Error in credential storage test:', err.message);
  }
})();

// Test 4: Login page elements
console.log('\n📋 Test 4: Login page UI elements');
try {
  const keepCheckbox = document.getElementById('keep-signed-in');
  const biometricOption = document.getElementById('biometric-option');
  const enableBiometricCheckbox = document.getElementById('enable-biometric');
  const biometricLoginBtn = document.getElementById('biometric-login-btn');
  
  console.log('Keep signed in checkbox:', keepCheckbox ? '✅ Found' : '❌ Not found');
  console.log('Biometric option label:', biometricOption ? '✅ Found' : '❌ Not found');
  console.log('Enable biometric checkbox:', enableBiometricCheckbox ? '✅ Found' : '❌ Not found');
  console.log('Biometric login button:', biometricLoginBtn ? '✅ Found' : '❌ Not found');
  
  if (biometricLoginBtn) {
    console.log('Biometric button visible:', biometricLoginBtn.style.display !== 'none' ? '✅ Yes' : '❌ No');
  }
} catch (err) {
  console.error('❌ Error checking UI elements:', err.message);
}

// Test 5: SessionStorage for auth tracking
console.log('\n📋 Test 5: Session tracking');
try {
  const now = Date.now();
  sessionStorage.setItem('ns.last.auth.time', String(now));
  const retrieved = sessionStorage.getItem('ns.last.auth.time');
  
  if (retrieved === String(now)) {
    console.log('✅ Session tracking works');
  } else {
    console.log('❌ Session tracking failed');
  }
  
  sessionStorage.removeItem('ns.last.auth.time');
} catch (err) {
  console.error('❌ Error in session tracking test:', err.message);
}

// Test 6: LocalStorage availability
console.log('\n📋 Test 6: LocalStorage availability');
try {
  const testKey = 'ns.test.storage';
  const testValue = 'test-value-' + Date.now();
  
  localStorage.setItem(testKey, testValue);
  const retrieved = localStorage.getItem(testKey);
  
  if (retrieved === testValue) {
    console.log('✅ LocalStorage works');
  } else {
    console.log('❌ LocalStorage failed');
  }
  
  localStorage.removeItem(testKey);
} catch (err) {
  console.error('❌ LocalStorage not available:', err.message);
  console.warn('⚠️  Private browsing or storage disabled');
}

// Test 7: Capacitor platform detection
console.log('\n📋 Test 7: Capacitor platform detection');
try {
  import('@capacitor/core').then(({ Capacitor }) => {
    const isNative = Capacitor.isNativePlatform();
    console.log('Running on native platform:', isNative ? '✅ Yes (Mobile)' : '❌ No (Web)');
    console.log('Platform:', Capacitor.getPlatform());
  }).catch(() => {
    console.warn('⚠️  Capacitor not available (Web platform)');
  });
} catch (err) {
  console.error('❌ Error detecting platform:', err.message);
}

console.log('\n=== Tests Complete ===\n');
console.log('💡 Tip: Check the browser console for any warnings or errors above.');
console.log('💡 Note: Some tests may require actual mobile device or Capacitor environment.');
