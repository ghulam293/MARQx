import express from 'express';
import {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
  getInventory,
  updateStock,
  createProduct,
  updateProduct,
  deleteProduct,
  getAllCustomers,
  createCustomer,
  getCategoriesSummary,
  getTreasury,
  setMasterHold,
  setOrderHold,
  createPayout
} from '../controllers/adminController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Strict Admin Authorization: requires valid JWT token and ADMIN, SUPER_ADMIN, or STORE_MANAGER role
router.use(authenticate, requireRole(['ADMIN', 'SUPER_ADMIN', 'STORE_MANAGER']));

// Metrics & Orders
router.get('/stats', getDashboardStats);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);

// Inventory & Products Management
router.get('/inventory', getInventory);
router.put('/inventory/:variantId', updateStock);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

// Customers & Categories
router.get('/customers', getAllCustomers);
router.post('/customers', createCustomer);
router.get('/categories', getCategoriesSummary);

// Store Treasury & Money Hold Management
router.get('/treasury', getTreasury);
router.post('/treasury/master-hold', setMasterHold);
router.post('/treasury/order-hold', setOrderHold);
router.post('/treasury/payout', createPayout);

export default router;
