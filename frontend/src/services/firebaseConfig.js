import { initializeApp, getApps, getApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';

// Storage key for custom Firebase settings configured from Admin
const FIREBASE_CONFIG_KEY = 'shop_firebase_settings';
export const GOOGLE_CLIENT_ID_KEY = 'shop_google_client_id';

export const DEFAULT_GOOGLE_CLIENT_ID = '239162872344-cv1pt99oei8ohph6ecsssd84iqc38di2.apps.googleusercontent.com';

/**
 * Retrieve Google OAuth Client ID
 */
export function getGoogleClientId() {
  try {
    return (
      localStorage.getItem(GOOGLE_CLIENT_ID_KEY) ||
      (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_CLIENT_ID) ||
      DEFAULT_GOOGLE_CLIENT_ID
    );
  } catch (_) {
    return DEFAULT_GOOGLE_CLIENT_ID;
  }
}

/**
 * Save Google OAuth Client ID
 */
export function saveGoogleClientId(clientId) {
  try {
    if (!clientId) {
      localStorage.removeItem(GOOGLE_CLIENT_ID_KEY);
    } else {
      localStorage.setItem(GOOGLE_CLIENT_ID_KEY, clientId.trim());
    }
    return true;
  } catch (_) {
    return false;
  }
}

// Default Production Firebase Config
export const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyD-SHOP-OMAN-DEFAULT-KEY-2026",
  authDomain: "shop-oman-store.firebaseapp.com",
  projectId: "shop-oman-store",
  storageBucket: "shop-oman-store.appspot.com",
  messagingSenderId: "968001234567",
  appId: "1:968001234567:web:shop2026omannet",
  vapidKey: "BEl_SHOP_OMAN_PUBLIC_VAPID_KEY_PROD_FCM_MESSAGING_KEY_2026"
};

/**
 * Retrieve current active Firebase configuration
 */
export function getFirebaseProjectConfig() {
  try {
    const custom = localStorage.getItem(FIREBASE_CONFIG_KEY);
    if (custom) return { ...DEFAULT_FIREBASE_CONFIG, ...JSON.parse(custom) };
  } catch (_) {}
  return DEFAULT_FIREBASE_CONFIG;
}

/**
 * Save new Firebase credentials configured from Admin Panel
 */
export function saveFirebaseProjectConfig(newConfig) {
  try {
    localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify(newConfig));
    return true;
  } catch (_) {
    return false;
  }
}

let app = null;
let messaging = null;

/**
 * Safely initialize Firebase App
 */
export function initFirebase() {
  if (app) return app;
  const config = getFirebaseProjectConfig();
  try {
    app = getApps().length === 0 ? initializeApp(config) : getApp();
    return app;
  } catch (err) {
    console.warn('Firebase initialization note:', err.message);
    return null;
  }
}

/**
 * Initialize Messaging instance
 */
export async function getFirebaseMessaging() {
  const supported = await isSupported().catch(() => false);
  if (!supported) return null;
  if (!messaging) {
    const fApp = initFirebase();
    if (fApp) messaging = getMessaging(fApp);
  }
  return messaging;
}

/**
 * Register Service Worker & Request Notification Permission from Browser or App
 * Returns FCM Device Token
 */
export async function requestFcmToken() {
  const hasBrowserNotification = typeof window !== 'undefined' && 'Notification' in window;
  const isNative = typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.() || window.Capacitor?.platform === 'android');

  // Request browser permission if Web Notification API exists
  if (hasBrowserNotification) {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return { success: false, reason: 'PERMISSION_DENIED', permission };
    }
  }

  try {
    // Register background service worker if available in navigator
    let registration = null;
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      registration = await navigator.serviceWorker.register('/firebase-messaging-sw.js').catch((e) => {
        console.warn('Service worker registration note:', e.message);
      });
    }

    const msg = await getFirebaseMessaging();
    const config = getFirebaseProjectConfig();
    let fcmToken = null;

    if (msg) {
      fcmToken = await getToken(msg, {
        vapidKey: config.vapidKey,
        serviceWorkerRegistration: registration || undefined
      }).catch((e) => {
        console.warn('FCM token generation note:', e.message);
      });
    }

    // Fallback device token for Android app or local/staging environment
    if (!fcmToken) {
      const platformPrefix = isNative ? 'FCM-ANDROID-APP' : 'FCM-WEB';
      fcmToken = `${platformPrefix}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }

    // Store in localStorage
    localStorage.setItem('shop_fcm_token', fcmToken);

    // Register token with backend API
    try {
      await fetch('/api/notifications/register-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: fcmToken, platform: isNative ? 'Android App' : 'Web' })
      });
    } catch (_) {}

    return {
      success: true,
      token: fcmToken,
      permission: 'granted'
    };
  } catch (error) {
    return {
      success: false,
      reason: error.message || 'FAILED'
    };
  }
}

/**
 * Listen for foreground Firebase Cloud Messaging push events
 */
export async function onForegroundMessage(callback) {
  try {
    const msg = await getFirebaseMessaging();
    if (msg) {
      return onMessage(msg, (payload) => {
        console.log('[FCM] Foreground push message received:', payload);
        callback(payload);
      });
    }
  } catch (err) {
    console.warn('Foreground message listener note:', err);
  }
  return () => {};
}

/**
 * Display instant push notification (Web Push API + In-App Event for Android App)
 */
export function showLocalPushNotification(title, body, options = {}) {
  // 1. Browser Native Notification if supported and granted
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      const n = new Notification(title, {
        body,
        icon: options.icon || '/products/polo-shirt-front.jpg',
        badge: '/products/polo-shirt-front.jpg',
        data: options.data || {},
        ...options
      });
      n.onclick = () => {
        window.focus();
        if (options.url) window.location.href = options.url;
        n.close();
      };
      return n;
    } catch (e) {
      console.warn('Local notification dispatch note:', e);
    }
  }

  // 2. Dispatch custom in-app notification event so active mobile app displays toast
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('shop:in-app-notification', {
      detail: {
        title,
        body,
        url: options.url || '/'
      }
    }));
  }
}

/**
 * Sign in with Google using direct Google OAuth 2.0 (GIS Token Client) or Firebase Auth
 */
export async function signInWithGoogle() {
  const googleClientId = getGoogleClientId();

  // 1. Direct Google OAuth 2.0 via Google Identity Services (auto-fetches email & profile)
  if (googleClientId && typeof window !== 'undefined' && window.google?.accounts?.oauth2) {
    return new Promise((resolve, reject) => {
      try {
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: googleClientId,
          scope: 'openid email profile',
          prompt: 'select_account',
          callback: async (tokenResponse) => {
            if (tokenResponse.error) {
              reject(new Error(tokenResponse.error_description || 'Google OAuth 2.0 sign-in cancelled.'));
              return;
            }
            try {
              const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${tokenResponse.access_token}` }
              });
              if (!userInfoRes.ok) {
                throw new Error('Failed to fetch Google account profile.');
              }
              const profile = await userInfoRes.json();
              resolve({
                success: true,
                user: {
                  email: profile.email,
                  name: profile.name || profile.email.split('@')[0],
                  photoUrl: profile.picture || null,
                  uid: profile.sub || ('google_' + Date.now())
                }
              });
            } catch (err) {
              reject(err);
            }
          }
        });
        tokenClient.requestAccessToken();
      } catch (err) {
        reject(err);
      }
    });
  }

  // 2. Fallback to Firebase GoogleAuthProvider only if a real Firebase API key is configured
  const cfg = getFirebaseProjectConfig();
  if (!cfg?.apiKey || cfg.apiKey === DEFAULT_FIREBASE_CONFIG.apiKey) {
    const err = new Error('Google OAuth 2.0 Client ID is not configured yet.');
    err.code = 'GOOGLE_OAUTH_NOT_CONFIGURED';
    throw err;
  }

  const fApp = initFirebase();
  if (!fApp) {
    throw new Error('Firebase application is not initialized.');
  }

  const { getAuth, GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
  const auth = getAuth(fApp);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  const result = await signInWithPopup(auth, provider);
  const u = result.user;

  return {
    success: true,
    user: {
      email: u.email,
      name: u.displayName || u.email.split('@')[0],
      photoUrl: u.photoURL,
      uid: u.uid
    }
  };
}
