# Infrastructure Security Report
- **Frontend Hosting:** Vercel HTTPS with automatic TLS (`https://shop-kprm.vercel.app`).
- **Requires External Configuration:** Deploy `backend/` + Managed MySQL 8 in Middle East VPC (UAE/Bahrain), enable Cloudflare WAF/DDoS, configure Secret Manager, and verify automated PITR backup restoration.
