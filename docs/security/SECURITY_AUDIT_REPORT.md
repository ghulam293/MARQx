# 1. Security Audit Report — MARQX Smart E-Store

| Security Feature | Current Implementation | Vulnerability | Risk Level | Required Solution | Status |
|---|---|---|---|---|---|
| **Payment Admin Auth** | `paymentRoutes.js` | Missing `Authorization` header bypassed `adminAuth` | **Critical** | Replaced with `[authenticate, requireRole(['ADMIN','SUPER_ADMIN','STORE_MANAGER'])]` | **Implemented & Tested (401)** |
| **Admin Routes Auth** | `adminRoutes.js` | Developer-mode bypass when no `Authorization` header | **Critical** | Replaced with `router.use(authenticate, requireRole(...))` | **Implemented & Tested** |
| **CORS Policy** | `backend/server.js` | Permissive `else` allowed all origins | **Critical** | Strict allowlist rejecting unapproved origins | **Implemented** |
| **Google OAuth 2.0** | `authController.js` | Accepted unverified email without `credential` | **Critical** | Strictly requires verified Google ID token (`credential`) | **Implemented & Tested (401)** |
| **Demo Credentials** | `authController.js` | `admin123`/`password123` accepted | **High** | Disabled when `NODE_ENV=production` | **Implemented** |
| **Android Mixed Content** | `capacitor.config.json` | `allowMixedContent: true` | **High** | Set `allowMixedContent: false` | **Implemented** |
| **Admin MFA (TOTP)** | Not present | Single-factor admin login | **Medium** | Add TOTP 2FA for `/admin` accounts | **Not Implemented** |
| **Multi-Brand Isolation** | Single-tenant schema | No `brand_id`/`app_id` column | **Medium** | Add `brand_id`/`app_id` tenant middleware when launching Brand A/B | **Not Implemented** |
| **Session Storage** | `localStorage` JWT | Accessible to XSS if any | **Medium** | Migrate to `HttpOnly; Secure; SameSite=Strict` cookies | **Partially Implemented** |
