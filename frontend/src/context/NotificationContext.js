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
    type: 'ORDER'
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
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 2) {
          return parsed.map((item) => {
            let url = item.url;
            if (!url) {
              if (item.id === 'notif-1' || item.type === 'ORDER') url = '/track-order';
              else if (item.id === 'notif-2' || item.type === 'CATALOG') url = '/uniforms';
              else url = '/track-order';
            }
            return { ...item, url };
          });
        }
      }
    } catch (_) {}
    return DEFAULT_NOTIFICATIONS;
  });

  const [fcmToken, setFcmToken] = useState(() => {
    return localStorage.getItem('shop_fcm_token') || null;
  });

  const [permissionState, setPermissionState] = useState(() => {
    if (typeof window !== 'undefined') {
      if ('Notification' in window) {
        return Notification.permission;
      }
      if (localStorage.getItem('shop_fcm_token')) {
        return 'granted';
      }
    }
    return 'default';
  });

  const [activeToast, setActiveToast] = useState(null);

  // Listen for custom in-app notifications (triggered in Capacitor or Web)
  useEffect(() => {
    const handleInAppNotif = (e) => {
      if (e.detail) {
        setActiveToast(e.detail);
        setTimeout(() => setActiveToast(null), 5500);
      }
    };
    window.addEventListener('shop:in-app-notification', handleInAppNotif);
    return () => window.removeEventListener('shop:in-app-notification', handleInAppNotif);
  }, []);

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
        'You will now receive instant live updates about your orders and store alerts.'
      );

      // Add to list
      addNotification({
        titleEn: 'Push Notifications Enabled',
        titleAr: 'تم تفعيل الإشعارات الفورية بنجاح',
        messageEn: 'Device registered for Firebase Cloud Messaging push alerts.',
        messageAr: 'تم تسجيل جهازك لاستقبال الإشعارات الفورية من المتجر.',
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
    const targetUrl = notif?.url || (notif?.type === 'ORDER' ? '/track-order' : notif?.type === 'CATALOG' ? '/uniforms' : '/track-order');
    const newEntry = {
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      time: 'Just now',
      isRead: false,
      url: targetUrl,
      ...notif
    };
    setNotifications((prev) => [newEntry, ...prev]);

    // Also trigger browser/native app push if permission granted
    const isGranted = (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted')
      || (typeof window !== 'undefined' && Boolean(localStorage.getItem('shop_fcm_token')));
    if (isGranted && notif?.type !== 'FCM') {
      showLocalPushNotification(notif?.titleEn || 'Store Alert', notif?.messageEn || '', { url: targetUrl });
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
    setNotifications((prev) => {
      const base = prev && prev.length >= 2 ? prev : DEFAULT_NOTIFICATIONS;
      return base.map((n) => ({ ...n, isRead: true }));
    });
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
          bottom: '80px',
          right: '16px',
          left: '16px',
          maxWidth: '380px',
          margin: '0 auto',
          zIndex: 999999,
          backgroundColor: 'var(--bg-surface-elevated)',
          color: 'var(--text-primary)',
          borderRadius: '14px',
          border: '1.5px solid var(--accent-amber)',
          padding: '0.95rem 1.15rem',
          boxShadow: '0 12px 36px rgba(0,0,0,0.5)',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.35rem',
          animation: 'slideUp 0.3s ease'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '0.92rem', color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <span>🔔</span>
              <span>{activeToast.title}</span>
            </strong>
            <button
              onClick={() => setActiveToast(null)}
              style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.2rem', padding: 0 }}
            >
              ×
            </button>
          </div>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.4 }}>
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
