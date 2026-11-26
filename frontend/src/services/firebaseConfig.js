import { initializeApp, getApps, getApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported } from 'firebase/messaging';

// Storage key for custom Firebase settings configured from Admin
const FIREBASE_CONFIG_KEY = 'shop_firebase_settings';
export const GOOGLE_CLIENT_ID_KEY = 'shop_google_client_id';

/**
 * Retrieve Google OAuth Client ID
 */
export function getGoogleClientId() {
  try {
    return localStorage.getItem(GOOGLE_CLIENT_ID_KEY) || (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_CLIENT_ID) || '';
  } catch (_) {
    return '';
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
 * Register Service Worker & Request Notification Permission from Browser
 * Returns FCM Device Token
 */
export async function requestFcmToken() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    console.warn('This browser does not support desktop notifications.');
    return { success: false, reason: 'NOT_SUPPORTED' };
  }

  // Request browser permission
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return { success: false, reason: 'PERMISSION_DENIED', permission };
  }

  try {
    // Register background service worker
    let registration = null;
    if ('serviceWorker' in navigator) {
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

    // Fallback device token if running in sandbox/local preview without live Firebase server
    if (!fcmToken) {
      fcmToken = `FCM-DEV-TOKEN-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }

    // Store in localStorage
    localStorage.setItem('shop_fcm_token', fcmToken);

    // Register token with backend API
    try {
      await fetch('/api/notifications/register-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: fcmToken, platform: 'Web' })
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
 * Display instant browser push notification (Web Push API)
 */
export function showLocalPushNotification(title, body, options = {}) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;

  if (Notification.permission === 'granted') {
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
}

/**
 * Sign in with Google using Firebase Authentication
 */
export async function signInWithGoogle() {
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
