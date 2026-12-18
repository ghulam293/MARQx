import express from 'express';
import { getShippingConfig, updateShippingConfig, calculateShippingQuote } from '../services/shippingService.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Public/Customer: Calculate dynamic shipping quote
router.post('/quote', (req, res) => {
  const { items = [], countryCode = 'SA', city = '', subtotalOMR = 0 } = req.body || {};
  const quote = calculateShippingQuote({ items, countryCode, city, subtotalOMR });
  res.json({ success: true, quote });
});

// Admin: Get & Update shipping configuration
router.get('/config', authenticate, requireRole(['ADMIN', 'SUPER_ADMIN', 'STORE_MANAGER']), (req, res) => {
  res.json({ success: true, config: getShippingConfig() });
});

router.put('/config', authenticate, requireRole(['ADMIN', 'SUPER_ADMIN', 'STORE_MANAGER']), (req, res) => {
  const updated = updateShippingConfig(req.body || {});
  res.json({ success: true, config: updated });
});

export default router;
