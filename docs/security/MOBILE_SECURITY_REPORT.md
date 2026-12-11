# 7. Mobile Security Report (Android & Planned iOS)

- **Android `allowMixedContent`:** **Implemented** (`false` in `frontend/capacitor.config.json`).
- **Android HTTPS API:** **Requires External Configuration** (`VITE_API_URL=https://api.yourdomain.com/api` when building release `.aab`).
- **Android Release Signing:** **Requires External Configuration** (generate release keystore in Android Studio).
- **iOS Application:** **Not Implemented** (iOS project does not exist yet; Keychain, Sign in with Apple, and ATS will be configured when iOS is created).
