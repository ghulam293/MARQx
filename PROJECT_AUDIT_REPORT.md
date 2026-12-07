# PROJECT_AUDIT_REPORT.md

**Project:** Shop E-Commerce Platform (`c:\Users\Ghulam Hussain\Desktop\shop`)  
**Inspection Date:** 2026-12-07  
**Target Scope:** Saudi-registered GCC E-Commerce Ecosystem (SAR, AED, KWD, QAR, BHD, OMR) + 1 Website + 3 Mobile Apps (App 1: Brand A, App 2: Brand A, App 3: Brand B)

---

## 1. Executive Summary & Tech Stack

| Layer | Current Technology | Status |
| :--- | :--- | :--- |
| **Frontend Web** | React 18.3.1, Vite 6.0.3, React Router 7.0.2, Axios | **PASS** |
| **Mobile (Android)** | Capacitor 8.6.0 (`frontend/android`, `com.ipsoman.schoolshop`) | **PARTIAL** |
| **Mobile (iOS)** | Not initialized (`frontend/ios` missing) | **NOT IMPLEMENTED** |
| **Backend API** | Node.js / Express (`backend/server.js`), JWT, Argon2id, Helmet, Rate Limit | **PARTIAL** |
| **Database** | MariaDB / MySQL (`database/schema.sql`, `payment_migrations.sql`) + in-memory fallback | **PARTIAL** |
| **Authentication** | Email/Password (Argon2id + JWT), Forgot/Reset Password, Google OAuth 2.0 (GIS) | **PARTIAL** |
| **Payments** | Simulated OmanNet / Debit Card / COD (`paymentController.js`) | **PARTIAL** |

---

## 2. Phase-by-Phase Inspection Results

### 2.1 Existing Working Features
- **Storefront & Catalog (`frontend/src/pages/HomePage.js`, `UniformsPage.js`, `ProductDetailPage.js`):** **PASS** — Responsive web & mobile layout, 23 admin-managed categories (`productStore.js`), search, category filtering, wishlist, cart, and single-click `Buy` flow.
- **Authentication (`backend/controllers/authController.js`, `frontend/src/pages/LoginPage.js`):** **PASS** — Argon2id password hashing, JWT issuance, Google OAuth 2.0 (`POST /api/auth/google` with server-side `tokeninfo` verification), and Forgot/Reset Password (`POST /api/auth/forgot-password`, `POST /api/auth/reset-password`).
- **Admin Dashboard (`frontend/src/pages/AdminDashboardPage.js`):** **PASS** — Executive overview, order management, product/category CRUD, customer directory, push notification broadcast center, and treasury/hold ledger.
- **Notifications (`NotificationContext.js`, `AdminNotificationCenter.js`):** **PASS** — In-app notification center with detail modal, clear-all, and FCM/broadcast scaffolding.

---

### 2.2 Critical Security Vulnerabilities & Broken Controls (Immediate Priority)

1. **Unauthenticated Admin Payment Endpoints (`FAIL`)**
   - **Location:** `backend/routes/paymentRoutes.js` (lines 24–31, `adminAuth`)
   - **Problem:** When `req.headers.authorization` is omitted, `adminAuth` calls `next()` without rejecting the request. Anyone can call `/api/payments/dashboard`, `/api/payments/transactions`, `/api/payments/transactions/:id/refund`, `/api/payments/accounts`, `/api/payments/settings`, and `/api/payments/export` without a token.
   - **Risk:** Critical OWASP A01:2021 Broken Access Control — unauthorized users can view payment records, modify gateway settings, or trigger refunds.
   - **Recommended Fix:** Require `authenticate` and `requireRole(['ADMIN', 'STORE_MANAGER'])` unconditionally on all admin payment routes.

2. **Permissive CORS Policy (`FAIL`)**
   - **Location:** `backend/server.js` (lines 52–60)
   - **Problem:** The `cors` origin callback executes `callback(null, true)` even when the origin is not in `allowedOrigins`.
   - **Risk:** Allows any third-party website to make credentialed cross-origin requests.
   - **Recommended Fix:** Reject non-whitelisted origins in production (`callback(new Error('Not allowed by CORS'))`).

3. **Client-Side Auth/Cart/Catalog Fallbacks (`PARTIAL`)**
   - **Location:** `frontend/src/context/AuthContext.js`, `CartContext.js`, `productStore.js`
   - **Problem:** When the backend is unreachable, `AuthContext` falls back to hardcoded demo credentials (`admin123` / `password123`) and `localStorage` state.
   - **Risk:** Acceptable only for offline/static preview; must be disabled in production builds (`VITE_STRICT_API=true`).

4. **Missing MFA, Refresh Token Rotation & Logout-All-Devices (`NOT IMPLEMENTED`)**
   - **Location:** `backend/controllers/authController.js`
   - **Problem:** Single 7-day JWT without refresh-token rotation, token revocation list, or admin MFA.
   - **Recommended Fix:** Implement short-lived access tokens + rotating refresh tokens stored in DB/Redis, `POST /api/auth/logout-all`, and TOTP/email MFA for admins.

---

### 2.3 GCC International Commerce (Phase 2)

| Requirement | Status | Notes |
| :--- | :--- | :--- |
| Multi-Country Support (SA, AE, KW, QA, BH, OM) | **NOT IMPLEMENTED** | Currently hardcoded to Oman (`OMR`, Salalah/Muscat). |
| Country-Specific Currencies & Precision (SAR, AED, KWD, QAR, BHD, OMR) | **NOT IMPLEMENTED** | Currently hardcoded to `OMR` (3 decimals). |
| Configurable VAT / Tax Engine | **NOT IMPLEMENTED** | Needs per-country configurable VAT (e.g., KSA 15%, UAE 5%, Bahrain 10%, Oman 5%, Kuwait/Qatar 0% — **NEEDS MANUAL VERIFICATION** with tax advisor). |
| Localized Checkout, Address Validation & Timezones | **PARTIAL** | Bilingual EN/AR + RTL exists (`LanguageContext.js`); country-specific address formats and timezone-aware order timestamps are missing. |

---

### 2.4 Payment Gateway & Store Billing (Phase 3)

| Requirement | Status | Notes |
| :--- | :--- | :--- |
| Approved GCC Gateway (Tap Payments / Amazon Payment Services) | **NOT IMPLEMENTED** | Current `paymentController.js` simulates OmanNet/Card/COD. Needs Tap or APS integration + merchant credentials (**NEEDS MANUAL VERIFICATION**). |
| Regional Methods (mada, STC Pay, Apple Pay, KNET, NAPS, Benefit, OmanNet) | **NOT IMPLEMENTED** | Requires Saudi merchant onboarding and per-country method activation. |
| Webhook Signature Verification & Idempotency | **PARTIAL** | `webhookController` exists in `paymentRoutes.js`, but needs cryptographic HMAC signature verification per provider and idempotency keys. |
| Digital Goods vs. Physical Goods Separation (IAP / Play Billing) | **NOT IMPLEMENTED** | Required if any app sells digital goods, subscriptions, or premium features. |

---

### 2.5 Three-App & Multi-Tenant Architecture (Phase 5)

| Requirement | Status | Notes |
| :--- | :--- | :--- |
| Tenant / Brand Isolation (`brand_id` / `app_id` for Brand A & Brand B) | **NOT IMPLEMENTED** | Single-tenant schema and APIs. Needs `brands` / `apps` table, `X-App-Id` / JWT brand scoping, and strict query filtering. |
| Separate App Identifiers & Branding | **PARTIAL** | Currently 1 Android app (`com.ipsoman.schoolshop`). Needs 3 distinct package/bundle IDs and app configs. |

---

### 2.6 Google Play & Apple App Store Compliance (Phases 7 & 8)

| Requirement | Status | Notes |
| :--- | :--- | :--- |
| Android App Bundle (`.aab`), Target API Level & Signing | **PARTIAL** | Currently builds debug `.apk` (`com.ipsoman.schoolshop`). Release keystore & `.aab` needed. |
| In-App Account Deletion + External Deletion URL | **NOT IMPLEMENTED** | Mandatory for both Google Play and Apple App Store. |
| Privacy Policy & Data Safety / App Privacy Disclosures | **NOT IMPLEMENTED** | Required before store submission. |
| iOS Project (`frontend/ios`), Sign in with Apple, ATT | **NOT IMPLEMENTED** | `frontend/ios` does not exist yet; Sign in with Apple is required on iOS if Google Sign-In is offered. |

---

## 3. Recommended Execution Order (Awaiting Your Approval)

1. **Stage 1 (Immediate Security Fixes):** Lock down `adminAuth` in `paymentRoutes.js`, tighten CORS in `server.js`, and add `POST /api/auth/delete-account` (Play/App Store requirement).
2. **Stage 2 (Multi-Tenant 3-App Architecture):** Add `app_id` / `brand_id` isolation across DB, backend middleware, and frontend config.
3. **Stage 3 (GCC Commerce & Payments):** Add 6-country/currency selector, configurable VAT/shipping, and modular Tap Payments / APS adapter.
4. **Stage 4 (Store Compliance & Remaining 9 Reports):** Complete mobile compliance, automated test suite, and generate all remaining audit/compliance reports.
