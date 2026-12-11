# MARQ / MARQX — Master Security Audit

- **Scope:** React 18 Website, Node.js/Express Backend, MariaDB/MySQL, Google OAuth 2.0, Payments, Admin Dashboard, Capacitor Android App, Planned iOS App.
- **Critical Vulnerabilities Resolved:**
  1. `backend/routes/paymentRoutes.js`: Fixed `adminAuth` bypass (`401` enforced).
  2. `backend/routes/adminRoutes.js`: Fixed developer-mode bypass (`401` enforced).
  3. `backend/controllers/authController.js`: Removed unverified Google email fallback; disabled demo passwords in `NODE_ENV=production`.
  4. `backend/server.js`: Enforced strict CORS allowlist.
  5. `frontend/capacitor.config.json`: Set `allowMixedContent: false`.
- **Remaining External / Planned Items:** Admin TOTP MFA, Refresh-token rotation, `brand_id`/`app_id` multi-tenant isolation, live PSP webhooks, iOS app creation, and cloud WAF/backups.
