# OWASP Compliance Report (ASVS & API Security Top 10)
- **API1 Broken Object Level Authorization / API5 Broken Function Level Auth:** Remediated on `/api/admin/*` and `/api/payments/*` (`401` verified).
- **API2 Broken Authentication:** Argon2id, 6-attempt lockout, real SMTP OTP, verified Google ID token.
- **API4 Unrestricted Resource Consumption:** Tiered `express-rate-limit` + `1mb` body limit.
- **API8 Security Misconfiguration:** Strict CORS allowlist, `helmet`, `allowMixedContent: false`.
