# GOOGLE_AUTH_AUDIT.md

**Project:** MARQX / Shop E-Commerce Ecosystem (`c:\Users\Ghulam Hussain\Desktop\shop`)  
**Audit Date:** 2026-12-07  
**Target Scope:** React.js Website + 3 Mobile Apps (2 Brand A, 1 Brand B) + Shared Node.js/Express Backend

---

## 1. Existing Architecture Identified

| Component | Technology | Current Google Auth Status |
| :--- | :--- | :--- |
| **Website** | React 18.3.1, Vite 6.0.3, React Router 7.0.2 | **PARTIAL** (GIS on `LoginPage.js`; missing on `RegisterPage.js`) |
| **Android** | Capacitor 8.6.0 (`frontend/android`, `com.ipsoman.schoolshop`) | **NOT IMPLEMENTED** (No native Credential Manager / Sign in with Google plugin; relies on web GIS) |
| **iOS** | Not initialized (`frontend/ios` does not exist) | **NOT IMPLEMENTED** (No iOS project, no Google Sign-In SDK, no Sign in with Apple) |
| **Backend** | Node.js / Express (`backend/controllers/authController.js`), JWT, Argon2id | **PARTIAL** (`POST /api/auth/google` verifies `credential` via `tokeninfo`, but still accepts unverified `{ email }` fallback) |
| **Database** | MariaDB / MySQL (`shop` on port `3307`) + in-memory fallback | **PARTIAL** (No `google_sub` column, no `brand_id`/`app_id` column, no refresh-token table) |

---

## 2. Detailed Findings by Phase

### 2.1 Website Google Sign-In
- **Google Identity Services (`frontend/index.html` line 15):** **PASS** — Loads official `https://accounts.google.com/gsi/client`.
- **Login Page (`frontend/src/pages/LoginPage.js`):** **PASS** — Renders official Google Sign-In button (`window.google.accounts.id.renderButton`), calls `loginWithGoogleCredential(response.credential)`, and displays loading/error states.
- **Registration Page (`frontend/src/pages/RegisterPage.js`):** **NOT IMPLEMENTED** — No "Continue with Google" option on registration.
- **Session Storage (`frontend/src/context/AuthContext.js`):** **PARTIAL** — Stores app JWT (`ips_token`) and user (`ips_user`) in `localStorage` (not HttpOnly cookies). Google ID token is not stored permanently (**PASS**).

### 2.2 Backend Token Verification & Security (`backend/controllers/authController.js`)
- **ID Token Verification (`googleLogin` lines 335–354):** **PARTIAL**
  - When `credential` is sent, it verifies via `https://oauth2.googleapis.com/tokeninfo?id_token=...`, checks `aud` against `GOOGLE_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID`, and checks `email_verified`.
  - **Vulnerability (`FAIL`):** If `credential` is omitted, `googleLogin` still falls back to reading `req.body.email` directly without verification! This must be rejected in production so frontend assertions are never trusted.
  - **Recommendation:** Use Google's official `google-auth-library` (`OAuth2Client.verifyIdToken`) instead of calling `/tokeninfo` over HTTP, validate `iss` (`accounts.google.com` / `https://accounts.google.com`), `aud` (per-app/platform allowlist), `exp`, `sub`, and `email_verified`, and store `sub` as the stable external Google identifier.
- **Account Linking & Duplicate Prevention:** **PARTIAL** — Looks up `LOWER(email)`, but does not store `google_sub` or `auth_provider` in the `users` table, and does not isolate Brand A vs. Brand B.
- **Refresh Tokens & Revocation:** **NOT IMPLEMENTED** — Uses a single 7-day JWT without refresh-token rotation or server-side revocation (`logout-all`).

### 2.3 Android & iOS Mobile Apps
- **Android (`frontend/android/app/build.gradle`):** **NOT IMPLEMENTED** — Single `applicationId "com.ipsoman.schoolshop"`. Needs 3 distinct app flavors/package IDs (2 Brand A, 1 Brand B), native **Android Credential Manager** (`@capawesome/capacitor-firebase-authentication` or native Credential Manager plugin) instead of WebView OAuth, and debug/release SHA-1 & SHA-256 fingerprints registered in Google Cloud.
- **iOS (`frontend/ios`):** **NOT IMPLEMENTED** — iOS project not initialized yet. Needs `npx cap add ios`, 3 bundle IDs, Google Sign-In iOS SDK + reversed client ID URL schemes, and **Sign in with Apple** (required by Apple App Review Guideline 4.8 when Google Sign-In is offered).

### 2.4 Google Cloud & Three-App Configuration
- **Current Client ID (`frontend/src/services/firebaseConfig.js`):** `756559336811-jkqd16q7g4kqluidumdpra464meql0cu.apps.googleusercontent.com` (**NEEDS MANUAL VERIFICATION** — verify Authorized JavaScript origins and OAuth consent screen **In production** status).
- **Separate Brand A & Brand B OAuth Clients:** **NOT IMPLEMENTED** — Needs separate OAuth clients for Website, Android App 1, Android App 2, iOS App 1, iOS App 2 (Brand A) and Website, Android, iOS (Brand B).

---

## 3. Recommended Next Steps (Awaiting Your Approval)

1. **Stage 1 (Backend Security):** Install `google-auth-library`, reject unverified `{ email }` requests in `POST /api/auth/google`, verify `iss`/`aud`/`sub`/`email_verified`, and add `Continue with Google` to `RegisterPage.js`.
2. **Stage 2 (Google Cloud & Multi-App Docs):** Generate `GOOGLE_CLOUD_SETUP_GUIDE.md`, `OAUTH_CLIENT_CONFIGURATION.md`, `ENVIRONMENT_VARIABLES_TEMPLATE.md`, and `BACKEND_AUTH_SECURITY.md`.
3. **Stage 3 (Mobile & Store Readiness):** Add Capacitor Android Credential Manager & iOS Google/Apple Sign-In guides + automated auth test suite (`AUTHENTICATION_TEST_REPORT.md`).
