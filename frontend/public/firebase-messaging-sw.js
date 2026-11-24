// Firebase Cloud Messaging Background Service Worker
// Scripts for firebase and firebase messaging
importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-messaging-compat.js');

// Default Firebase Configuration (can be customized via Firebase Settings)
const firebaseConfig = {
  apiKey: "AIzaSyD-SHOP-OMAN-DEFAULT-KEY-2026",
  authDomain: "shop-oman-store.firebaseapp.com",
  projectId: "shop-oman-store",
  storageBucket: "shop-oman-store.appspot.com",
  messagingSenderId: "968001234567",
  appId: "1:968001234567:web:shop2026omannet"
};

try {
  firebase.initializeApp(firebaseConfig);
  const messaging = firebase.messaging();

  // Background Push Notification Handler
  messaging.onBackgroundMessage((payload) => {
    console.log('[firebase-messaging-sw.js] Received background push message:', payload);
    
    const notificationTitle = payload.notification?.title || 'Store Notification';
    const notificationOptions = {
      body: payload.notification?.body || 'You have a new update from School Store.',
      icon: payload.notification?.icon || '/products/polo-shirt-front.jpg',
      badge: '/products/polo-shirt-front.jpg',
      data: payload.data || {},
      tag: payload.data?.tag || 'store-notification',
      renotify: true
    };

    return self.registration.showNotification(notificationTitle, notificationOptions);
  });
} catch (err) {
  console.warn('[firebase-messaging-sw.js] Offline or fallback notification handling:', err);
}

// Notification Click Handler (opens store order or page)
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const urlToOpen = event.notification.data?.click_action || event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let client of windowClients) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});
