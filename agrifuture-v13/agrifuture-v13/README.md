# 🌿 Agrifuture v13.0 — Apex Edition

Nigeria's Smart Agricultural Platform — complete MERN stack with **4-role authentication & authorization**.

## 🔐 4 Core Roles

| Role | Description | Portal |
|------|-------------|--------|
| 👨‍🌾 **Farmer** | Grow, list, and sell produce | `/dashboard` |
| 🛍️ **Buyer** | Browse and purchase farm produce | `/buyer/dashboard` |
| 🚛 **Transporter** | Bid on and deliver shipments | `/transporter/dashboard` |
| 🔑 **Admin** | Full platform management | `/admin/dashboard` |

## 🆕 v13 Apex Changes from v12 Horizon

### Authentication & Authorization
- ✅ 4-role JWT system (farmer, buyer, transporter, admin)
- ✅ Role-aware login page with role selector
- ✅ Multi-step registration with role-specific onboarding profiles
- ✅ Protected routes per role (`FarmerRoute`, `BuyerRoute`, etc.)
- ✅ Role-based sidebar navigation (different nav for each role)
- ✅ Role-based Topbar with role-specific notifications
- ✅ Admin profile verification system
- ✅ Granular permission system with per-user overrides
- ✅ `requireVerified` middleware for profile verification

### New Backend Models
- ✅ `Order.js` — 4-party orders (buyer→farmer→transporter)
- ✅ `Product.js` — Farmer marketplace listings with admin approval
- ✅ `Shipment.js` — Transporter bid & delivery system
- ✅ `Dispute.js` — Cross-role dispute resolution

### New Backend Routes
- ✅ `POST /api/auth/register` — role-specific registration
- ✅ `POST /api/auth/login` — role-validated login
- ✅ `PATCH /api/auth/users/:id/verify` — admin verifies profiles
- ✅ `/api/products` — CRUD with admin approval workflow
- ✅ `/api/orders` — role-gated order lifecycle
- ✅ `/api/shipments` — bid → accept → track → POD
- ✅ `/api/disputes` — raise, message, resolve

### New Frontend Pages (20 new pages)
**Farmer:** MyProducts, FarmerOrders, FarmerShipments, FarmerContracts
**Buyer:** BuyerDashboard, BuyerOrders, BuyerShipments, BuyerPayments, BuyerInvoices, BuyerFavourites, BuyerContracts
**Transporter:** TransporterDashboard, AvailableJobs, TransporterShipments, TransporterVehicles, TransporterEarnings, TransporterRoutes, TransporterPayments
**Admin:** AdminDashboard, AdminUsers, AdminFarmers, AdminBuyers, AdminTransporters, AdminProducts, AdminOrders, AdminShipments, AdminDisputesPage, AdminFinance, AdminAnalytics, AdminBroadcast, AdminSettings
**Shared:** DisputesPage (role-adaptive)

## 🚀 Getting Started

```bash
# Backend
cd backend
npm install
cp .env.example .env  # set MONGO_URI, JWT_SECRET
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

## 🧪 Demo Accounts (seed in dev)
| Role | Email | Password |
|------|-------|----------|
| Farmer | farmer@demo.ng | Demo@12345 |
| Buyer | buyer@demo.ng | Demo@12345 |
| Transporter | transporter@demo.ng | Demo@12345 |
| Admin | admin@demo.ng | Demo@12345 |

## Stack
- **Frontend:** React + Vite + TailwindCSS + Recharts
- **Backend:** Node.js + Express + MongoDB/Mongoose
- **Auth:** JWT (access + refresh tokens), HTTP-only cookies
- **Roles:** farmer · buyer · transporter · admin
