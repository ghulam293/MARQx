import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  requestFcmToken,
  onForegroundMessage,
  showLocalPushNotification
} from '../services/firebaseConfig.js';
import { useAuth } from './AuthContext.js';

const NotificationContext = createContext();

const STORAGE_KEY = 'shop_user_notifications';

const DEFAULT_NOTIFICATIONS = [
  {
    id: 'notif-1',
    titleEn: 'Order Tracking & Delivery Active',
    titleAr: 'تتبع الطلبات والتوصيل متاح الآن',
    messageEn: 'Track your packages with live courier status updates in Salalah and across Oman.',
    messageAr: 'يمكنك الآن متابعة حالة وتوصيل شحنتك لحظة بلحظة في صلالة وسلطنة عمان.',
    time: 'Just now',
    isRead: false,
    url: '/track-order',
    type: 'SYSTEM'
  },
  {
    id: 'notif-2',
    titleEn: 'Official Uniform Catalog Updated',
    titleAr: 'تم تحديث تشكيلة الزي المدرسي والمستلزمات',
    messageEn: 'New polo shirts, trousers, backpacks and Cambridge books are available.',
    messageAr: 'تتوفر الآن قمصان البولو المدرسية الرسمية والحقائب وكتب كامبريدج.',
    time: '2 hours ago',
    isRead: false,
    url: '/uniforms',
    type: 'CATALOG'
  }
];

export function NotificationProvider({ children }) {
  const { user, isAuthenticated } = useAuth();

  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return DEFAULT_NOTIFICATIONS;
  });

  const [fcmToken, setFcmToken] = useState(() => {
    return localStorage.getItem('shop_fcm_token') || null;
  });

  const [permissionState, setPermissionState] = useState(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  const [activeToast, setActiveToast] = useState(null);

  // Sync with localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    } catch (_) {}
  }, [notifications]);

  // Request Push Notification Permission
  const enablePushNotifications = useCallback(async () => {
    const result = await requestFcmToken();
    if (result.success && result.token) {
      setFcmToken(result.token);
      setPermissionState('granted');
      
      // Send a welcome push notification
      showLocalPushNotification(
        'Push Notifications Enabled! 🔔',
        'You will now receive instant live updates about your orders and store alerts.',
        { url: '/track-order' }
      );

      // Add to list
      addNotification({
        titleEn: 'Push Notifications Enabled',
        titleAr: 'تم تفعيل الإشعارات الفورية بنجاح',
        messageEn: 'Device registered for Firebase Cloud Messaging push alerts.',
        messageAr: 'تم تسجيل جهازك لاستقبال الإشعارات الفورية من المتجر.',
        url: '/track-order',
        type: 'FCM'
      });
      return true;
    } else {
      setPermissionState(result.permission || 'denied');
      return false;
    }
  }, []);

  // Listen for foreground Firebase Cloud Messaging events
  useEffect(() => {
    let unsubscribe = () => {};
    onForegroundMessage((payload) => {
      const title = payload.notification?.title || 'Store Update';
      const body = payload.notification?.body || 'New message received.';
      const url = payload.data?.url || '/';

      // 1. Show browser notification
      showLocalPushNotification(title, body, { url });

      // 2. Add to in-app notification center
      addNotification({
        titleEn: title,
        titleAr: title,
        messageEn: body,
        messageAr: body,
        url,
        type: 'PUSH'
      });

      // 3. Show in-app banner toast
      setActiveToast({ title, body, url });
      setTimeout(() => setActiveToast(null), 5000);
    }).then((unsub) => {
      if (typeof unsub === 'function') unsubscribe = unsub;
    });

    return () => unsubscribe();
  }, []);

  // Add a new notification
  const addNotification = useCallback((notif) => {
    const newEntry = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      time: 'Just now',
      isRead: false,
      ...notif
    };
    setNotifications((prev) => [newEntry, ...prev]);

    // Also trigger browser push if permission granted
    if (Notification.permission === 'granted' && notif.type !== 'FCM') {
      showLocalPushNotification(notif.titleEn, notif.messageEn, { url: notif.url });
    }
  }, []);

  // Mark single as read
  const markAsRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  }, []);

  // Mark all as read
  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, []);

  // Clear all
  const clearAllNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  // Unread count
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        fcmToken,
        permissionState,
        enablePushNotifications,
        addNotification,
        markAsRead,
        markAllAsRead,
        clearAllNotifications,
        activeToast
      }}
    >
      {children}

      {/* Floating Push Notification In-App Toast */}
      {activeToast && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 99999,
          backgroundColor: '#800020',
          color: '#ffffff',
          borderRadius: '12px',
          padding: '1rem 1.25rem',
          boxShadow: '0 10px 25px rgba(128,0,32,0.35)',
          maxWidth: '360px',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.25rem',
          animation: 'slideUp 0.3s ease'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '0.92rem' }}>🔔 {activeToast.title}</strong>
            <button
              onClick={() => setActiveToast(null)}
              style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', fontSize: '1rem' }}
            >
              ×
            </button>
          </div>
          <p style={{ fontSize: '0.8rem', margin: 0, opacity: 0.9 }}>
            {activeToast.body}
          </p>
        </div>
      )}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}
