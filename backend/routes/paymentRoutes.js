import express from 'express';
import {
  initiatePaymentController,
  verifyPaymentController,
  webhookController,
  getDashboardMetricsController,
  getTransactionsController,
  getTransactionByIdController,
  processRefundController,
  confirmCodCollectionController,
  getPaymentAccountsController,
  updatePaymentAccountController,
  testGatewayConnectionController,
  getReportsController,
  exportCsvController,
  getSettingsController,
  updateSettingsController
} from '../controllers/paymentController.js';
import { authenticate, requireRole, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Strict Admin Authentication Middleware: requires valid JWT + ADMIN/SUPER_ADMIN/STORE_MANAGER role
const adminAuth = [authenticate, requireRole(['ADMIN', 'SUPER_ADMIN', 'STORE_MANAGER'])];

// ------------------------------------------------------------------------------
// CUSTOMER & GATEWAY ROUTES (Authenticated Customer + Signed Webhook)
// ------------------------------------------------------------------------------
router.post('/initiate', authenticate, initiatePaymentController);
router.post('/verify', authenticate, verifyPaymentController);
router.post('/webhook/:gateway', webhookController);

// ------------------------------------------------------------------------------
// ADMIN PAYMENT MANAGEMENT ROUTES
// ------------------------------------------------------------------------------
router.get('/dashboard', adminAuth, getDashboardMetricsController);
router.get('/transactions', adminAuth, getTransactionsController);
router.get('/transactions/:id', adminAuth, getTransactionByIdController);
router.post('/transactions/:id/refund', adminAuth, processRefundController);
router.put('/orders/cod-confirm', adminAuth, confirmCodCollectionController);

router.get('/accounts', adminAuth, getPaymentAccountsController);
router.put('/accounts/:id', adminAuth, updatePaymentAccountController);
router.post('/accounts/test', adminAuth, testGatewayConnectionController);

router.get('/reports', adminAuth, getReportsController);
router.get('/export', adminAuth, exportCsvController);

router.get('/settings', adminAuth, getSettingsController);
router.put('/settings', adminAuth, updateSettingsController);

export default router;
