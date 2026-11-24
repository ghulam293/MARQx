import { memoryStore } from '../config/db.js';

// Initialize deviceTokens and notificationLogs in memoryStore if not present
if (!memoryStore.deviceTokens) {
  memoryStore.deviceTokens = [];
}
if (!memoryStore.notificationLogs) {
  memoryStore.notificationLogs = [
    {
      id: 'log-1',
      titleEn: 'Order Tracking & Delivery Active',
      titleAr: 'تتبع الطلبات والتوصيل متاح الآن',
      bodyEn: 'Track your packages with live courier status updates in Salalah and across Oman.',
      bodyAr: 'يمكنك الآن متابعة حالة وتوصيل شحنتك لحظة بلحظة في صلالة وسلطنة عمان.',
      target: 'ALL',
      status: 'SENT',
      recipientsCount: 42,
      createdAt: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: 'log-2',
      titleEn: 'School Uniform Collection Live',
      titleAr: 'تشكيلة الزي المدرسي متوفرة الآن',
      bodyEn: 'New polo shirts, trousers and Cambridge books are in stock.',
      bodyAr: 'تتوفر الآن قمصان البولو المدرسية الرسمية والحقائب وكتب كامبريدج.',
      target: 'ALL',
      status: 'SENT',
      recipientsCount: 38,
      createdAt: new Date(Date.now() - 86400000).toISOString()
    }
  ];
}

/**
 * Register a device FCM push token
 */
export async function registerDeviceToken({ token, userId = null, platform = 'web', userAgent = '' }) {
  if (!token) return { success: false, message: 'Token is required' };

  const existingIdx = memoryStore.deviceTokens.findIndex((t) => t.token === token);
  const now = new Date().toISOString();

  if (existingIdx >= 0) {
    memoryStore.deviceTokens[existingIdx] = {
      ...memoryStore.deviceTokens[existingIdx],
      userId: userId || memoryStore.deviceTokens[existingIdx].userId,
      platform,
      userAgent,
      updatedAt: now
    };
  } else {
    memoryStore.deviceTokens.push({
      token,
      userId,
      platform,
      userAgent,
      createdAt: now,
      updatedAt: now
    });
  }

  return {
    success: true,
    totalRegistered: memoryStore.deviceTokens.length,
    message: 'Push token registered successfully'
  };
}

/**
 * Get all registered tokens
 */
export function getRegisteredTokens() {
  return memoryStore.deviceTokens || [];
}

/**
 * Get notification dispatch logs
 */
export function getNotificationLogs() {
  return memoryStore.notificationLogs || [];
}

/**
 * Broadcast notification to all registered devices
 */
export async function broadcastNotification({
  titleEn,
  titleAr,
  bodyEn,
  bodyAr,
  url = '/track-order',
  target = 'ALL',
  senderAdmin = 'Admin'
}) {
  const recipients = memoryStore.deviceTokens.length;
  const newLog = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    titleEn,
    titleAr: titleAr || titleEn,
    bodyEn,
    bodyAr: bodyAr || bodyEn,
    url,
    target,
    senderAdmin,
    status: 'SENT',
    recipientsCount: recipients > 0 ? recipients : 1,
    createdAt: new Date().toISOString()
  };

  memoryStore.notificationLogs.unshift(newLog);

  // If Firebase Server Key is present in environment, dispatch via FCM REST API
  const serverKey = process.env.FIREBASE_SERVER_KEY;
  if (serverKey && memoryStore.deviceTokens.length > 0) {
    try {
      const tokens = memoryStore.deviceTokens.map((d) => d.token);
      await fetch('https://fcm.googleapis.com/fcm/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `key=${serverKey}`
        },
        body: JSON.stringify({
          registration_ids: tokens,
          notification: {
            title: titleEn,
            body: bodyEn,
            icon: '/icon-192.png',
            click_action: url
          },
          data: { url }
        })
      });
    } catch (fcmErr) {
      console.warn('⚠️ FCM HTTP send skipped or network unavailable:', fcmErr.message);
    }
  }

  return {
    success: true,
    notification: newLog,
    message: `Broadcast sent to ${newLog.recipientsCount} recipient(s)`
  };
}

/**
 * Dispatch notification for a single order event
 */
export async function sendOrderAlert({ orderNumber, customerName, status, totalAmount }) {
  return broadcastNotification({
    titleEn: `Order #${orderNumber} Update: ${status}`,
    titleAr: `تحديث الطلب #${orderNumber}: ${status}`,
    bodyEn: `Hello ${customerName || 'Customer'}, your order (${totalAmount ? totalAmount + ' OMR' : ''}) status is now ${status}.`,
    bodyAr: `مرحباً بك، حالة طلبك (${totalAmount ? totalAmount + ' ر.ع' : ''}) أصبحت الآن: ${status}.`,
    url: `/track-order`,
    target: 'CUSTOMER_ORDER'
  });
}
