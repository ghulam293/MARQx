# Admin Security Report
- **Enforced:** Every `/api/admin/*` and `/api/payments/*` admin endpoint requires valid JWT + `ADMIN`/`SUPER_ADMIN`/`STORE_MANAGER` role.
- **Audit Logging:** Account lockouts and unblocks logged to `audit_logs`.
- **Not Yet Implemented:** Mandatory Admin TOTP MFA (2FA), logout-from-all-devices token revocation list, and re-authentication prompt before refunds/exports.
