# Backend Security Report
- **Headers & Sanitization:** `helmet` + recursive `sanitizeInput` + `1mb` JSON limit in `backend/server.js` & `backend/middleware/security.js`.
- **Rate Limiting:** Global (300/15m), Auth (10/15m), Orders (10/10m), Admin (60/1m).
- **Auth & Roles:** `authenticate` + `requireRole` enforced on `/api/admin/*`, `/api/payments/*`, `/api/orders/*`.
- **Remaining Risk:** Switch `express-rate-limit` to `rate-limit-redis` before scaling to 2+ backend instances.
