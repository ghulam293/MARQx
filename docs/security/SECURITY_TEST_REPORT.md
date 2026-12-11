# 8. Security Test Report

Executed against local Node.js backend (`http://localhost:5000`) after hardening:

| Test Case | Endpoint | Expected | Actual Result |
|---|---|---|---|
| Unauthorized Admin Stats | `GET /api/admin/stats` (no token) | `401` | **PASS (Blocked)** |
| Unauthorized Payment Dashboard | `GET /api/payments/dashboard` (no token) | `401` | **PASS (`401`)** |
| Unauthorized Payment Export | `GET /api/payments/export` (no token) | `401` | **PASS (`401`)** |
| Unauthorized Payment Initiate | `POST /api/payments/initiate` (no token) | `401` | **PASS (`401`)** |
| Forged Google Login (No Token) | `POST /api/auth/google` (`{"email":"forged@gmail.com"}`) | `401` | **PASS (`401`)** |
| Frontend Production Build | `npm run build --prefix frontend` | `Exit 0` | **PASS** |
