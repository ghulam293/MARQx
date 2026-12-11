# Android Security Report
- **Implemented:** `allowMixedContent: false` in `frontend/capacitor.config.json`; debug APK verified (`app-debug.apk`).
- **Requires External Configuration:** Set `VITE_API_URL=https://api.yourdomain.com/api` for release builds, generate signed release `.aab` keystore, and configure Android Keystore/EncryptedSharedPreferences for native token storage.
