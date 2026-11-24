import express from 'express';
import {
  registerDeviceToken,
  getRegisteredTokens,
  getNotificationLogs,
  broadcastNotification,
  sendOrderAlert
} from '../services/firebaseService.js';
import { authenticate, authorizeAdmin } from '../middleware/auth.js';

const router = express.Router();

/**
 * POST /api/notifications/register-token
 * Public/User endpoint to register FCM push token from browser
 */
router.post('/register-token', async (req, res, next) => {
  try {
    const { token, platform, userAgent } = req.body;
    const userId = req.user?.id || null;

    if (!token) {
      return res.status(400).json({ success: false, message: 'FCM token is required.' });
    }

    const result = await registerDeviceToken({ token, userId, platform, userAgent });
    return res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/notifications/logs
 * Retrieve notification history
 */
router.get('/logs', (req, res) => {
  const logs = getNotificationLogs();
  return res.status(200).json({ success: true, logs, total: logs.length });
});

/**
 * GET /api/notifications/tokens (Admin only)
 * Get registered device count & list
 */
router.get('/tokens', authenticate, authorizeAdmin, (req, res) => {
  const tokens = getRegisteredTokens();
  return res.status(200).json({
    success: true,
    totalDevices: tokens.length,
    tokens: tokens.map((t) => ({
      platform: t.platform,
      createdAt: t.createdAt,
      userAgent: t.userAgent?.substring(0, 50) || 'Web Browser'
    }))
  });
});

/**
 * POST /api/notifications/broadcast (Admin only)
 * Dispatch push broadcast to all customers
 */
router.post('/broadcast', authenticate, authorizeAdmin, async (req, res, next) => {
  try {
    const { titleEn, titleAr, bodyEn, bodyAr, url, target } = req.body;

    if (!titleEn || !bodyEn) {
      return res.status(400).json({ success: false, message: 'English Title and Body are required.' });
    }

    const result = await broadcastNotification({
      titleEn,
      titleAr,
      bodyEn,
      bodyAr,
      url,
      target,
      senderAdmin: req.user?.name || 'Administrator'
    });

    return res.status(200).json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/notifications/test
 * Quick test endpoint to verify push dispatch
 */
router.post('/test', async (req, res, next) => {
  try {
    const { token } = req.body;
    const testResult = await broadcastNotification({
      titleEn: '🔔 Test Notification from Online Shop',
      titleAr: '🔔 إشعار تجريبي من متجر المدرسة',
      bodyEn: 'Firebase Cloud Messaging integration is active and operating perfectly in Oman!',
      bodyAr: 'نظام إشعارات فايربيس يعمل بنجاح وبأعلى كفاءة في سلطنة عمان!',
      url: '/track-order',
      target: 'TEST'
    });

    return res.status(200).json({
      success: true,
      message: 'Test notification triggered successfully',
      result: testResult
    });
  } catch (err) {
    next(err);
  }
});

export default router;
