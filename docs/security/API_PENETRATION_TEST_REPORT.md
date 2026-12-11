# API Penetration Test Report (Controlled Staging/Local)

| Test Case | Target | Expected | Observed |
|---|---|---|---|
| Unauthenticated Admin Stats | `GET /api/admin/stats` | `401` | **PASS (`401`)** |
| Forged JWT Admin Stats | `GET /api/admin/stats` (`Bearer invalid.jwt.token`) | `401` | **PASS (`401`)** |
| Unauthenticated Payment Dashboard | `GET /api/payments/dashboard` | `401` | **PASS (`401`)** |
| Unauthenticated Refund | `POST /api/payments/transactions/1/refund` | `401` | **PASS (`401`)** |
| Unauthenticated Orders | `GET /api/orders` | `401` | **PASS (`401`)** |
| Forged Google Login | `POST /api/auth/google` (no `credential`) | `401` | **PASS (`401`)** |
| SQLi Search Probe | `GET /api/products?search=' OR 1=1--` | Safe `200` (no dump) | **PASS (`200`, 40B empty)** |
