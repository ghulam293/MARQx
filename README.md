# Shop - Modern E-Commerce Platform

Official modern e-commerce storefront, catalog, and executive dashboard platform.

---

## 1. System Overview

- **Platform:** High-Performance Responsive Web App (Vite + React) + Android Mobile App Ready (Capacitor)
- **Visual Design:** Eye Comfort & Zero Screen Glare with dynamic toggle:
  - **Warm Dark (Default):** Deep warm charcoal (`#1C1B1A`), elevated slate (`#262523`), warm ivory text (`#EAE6DF`)
  - **Soft Paper:** Warm cream (`#FAF8F5`), soft sand (`#F2EFE9`), charcoal ink text (`#292524`)
  - **Accents:** Soothing warm amber (`#D97706`) and muted sage green (`#65A30D`)
- **Currency:** Omani Rial (OMR — 3 Decimal Precision: e.g. `6.500 OMR`)
- **Languages:** English (LTR) & Arabic (RTL) with bilingual switching
- **Payment Methods:**
  - **Debit Card:** Secure client-side card input with 3D-Secure modal & webhook simulation (raw card data is never stored; only brand and last 4 digits)
  - **Cash on Delivery (COD):** Seamless checkout without upfront payment, marked pending collection
- **Customer Order Tracking:** Public lookup via Order ID + Phone/Email with 4-stage visual progress tracking (Order Placed → Processing → Shipped → Delivered)
- **Navigation:**
  - Desktop: Category navigation, quick search pill, live cart counter, and language toggle
  - Mobile: Temu-style horizontal scrolling categories, green guarantee trust strip, 2-column product grid, and bottom navigation bar
- **Admin Dashboard:**
  - Real-time revenue & sales KPI metrics (OMR revenue, order count, SKU inventory, satisfaction)
  - Unified Payment & Merchant Payout settings with live Shop Balance/Wallet and withdraw request flow
  - Order management with courier assignment, tracking code input, and COD payment settlement
  - Real-time inventory & stock editor with low-stock alerts

---

## 2. Security & Role-Based Access Control

- **Authentication:** Role-Based Access Control (RBAC) supporting Store Administrators, Managers, and Registered Customers.
- **Password Security:** Multi-round Argon2id password hashing with brute-force rate limiting.
- **Data Protection:** Sensitive credentials and environment configurations are excluded from version control via `.gitignore`.
- **Zero Raw Card Storage:** In compliance with payment security best practices, only masked card details (`card_brand` and `card_last4`) are persisted for customer reference.

---

## 3. Quick Start Guide

### Frontend Development
```powershell
cd frontend
npm install
npm run dev
```
*Runs locally on `http://localhost:3000`.*

### Frontend Production Build
```powershell
npm run build --prefix frontend
```
*Compiles optimized production assets directly into `frontend/dist`.*

### Backend Server (Optional API)
```powershell
node backend/server.js
```
*Runs backend API on port 5000.*

---

## 4. Deploying to Vercel

When importing the GitHub repository into Vercel:

1. **Option 1 (Recommended - Direct Frontend):**
   - Click **`Import single project ->`** next to **`frontend (Vite)`**.
   - Vercel automatically sets Root Directory to `frontend`, Preset to `Vite`, and deploys instantly.

2. **Option 2 (Root Monorepo):**
   - Keep Root Directory as `./`.
   - Vercel will use the pre-configured root `vercel.json` and build command `cd frontend && npm install && npm run build`.
