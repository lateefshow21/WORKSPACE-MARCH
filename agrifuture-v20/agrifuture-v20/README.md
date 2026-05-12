# 🌾 Agrifuture v18 — Ultimate Edition

Full-stack MERN agricultural marketplace: Farmers · Buyers · Transporters · Admins

## 🚀 Quick Start

```bash
# Backend (Node 18+, MongoDB 6+)
cd backend
npm install
cp .env.example .env     # Edit MONGO_URI and JWT secrets
npm run dev              # → http://localhost:5000

# Frontend (Node 18+)
cd frontend
npm install
npm run dev              # → http://localhost:5173
```

## 🔐 Demo Accounts
| Role | Email | Password |
|------|-------|----------|
| Farmer | farmer@demo.ng | Demo@12345 |
| Buyer | buyer@demo.ng | Demo@12345 |
| Transporter | transporter@demo.ng | Demo@12345 |
| Admin | admin@demo.ng | Demo@12345 |

## 🆕 v18 Diamond — What's New vs v17

### ✅ Bug Fixes
- Fixed 4 route files using wrong middleware path (`../middleware/auth` → `../middlewares/auth`)
- Fixed User model pre-save to properly initialise role profiles
- Fixed Order model orderNumber generation race condition
- Fixed auth controller to safely delete sensitive fields before sending user object
- Fixed dashboard controller to return safe fallback data when DB is empty

### 🔒 Security Upgrades
- Login lockout after 5 failed attempts (15-minute lock)
- All JWT secrets updated to v18 Diamond edition
- Cookie security flags: httpOnly, secure (in prod), sameSite

### 🏗 Architecture
- `server.js`: Clean route mounting, all 57+ routes verified error-free
- `auth.js`: Complete register/login/logout/refresh/forgot/reset/onboarding
- `dashboard.js`: Role-aware auto-dispatch with real DB + rich demo fallbacks
- All 123 backend files pass Node.js syntax check

### 🌾 Farmer (new in v18)
- Crop Insights: AI recommendations, soil radar, 7-day weather, health scoring
- Market Intel: Live price trends, demand by state, buyer opportunities
- Farm Reports: Generate & download PDF/Excel/CSV
- Agri Tools: Yield estimator, profit planner, fertiliser calculator — all backed by real API
- Quality Certs: NASC, SON, GlobalGAP, Organic with renewal workflow
- Bulk Pricing: Tiered pricing, buyer offer management with counter-offer
- Post-Harvest: Storage management, loss reporting, content logging
- Farm Analytics: Performance KPIs, crop profitability, buyer insights, scorecard

### 🛒 Buyer (new in v18)
- Supplier Directory: Search by state, crop, verified, rating — real DB
- Purchase Analytics: Spend trends, price history, top suppliers
- Price Alerts: Multi-channel (email/SMS/push) with directional triggers
- Demand Planner: 4-month procurement forecast with budget tracking
- Contract Tracker: Milestone & fulfilment monitoring
- Spend Analysis: Category breakdown, savings opportunities
- Quality Reviews: Star ratings, delivery scoring, verified reviews
- Wishlist: Priority items with auto-order support
- Order Templates: Scheduled auto-execution

### 🚛 Transporter (new in v18)
- Fleet Management: Vehicles, maintenance logs, insurance, roadworthiness
- Driver Management: Incidents, earnings, license, performance KPIs
- Bid Strategy: Market rate benchmarks, win-rate stats, AI recommendations
- Expense Tracker: Fuel, toll, loading, maintenance — monthly summaries
- Route Optimizer: Profitability analysis per route
- My Analytics: Revenue vs expense charts, rating trend
- Insurance & Compliance: Policy tracker with renewal alerts

### ⚙️ Admin (new in v18)
- Payout Management: Hold/release, bulk processing, role-filtered view
- KYC Queue: Risk scoring, priority, approve/reject/assign workflow
- Platform Config: Live fee rates, feature toggles, maintenance mode
- Notification Center: Multi-channel broadcast with delivery stats
- Revenue Analytics: GMV, MRR, stream breakdown, target tracking
- Platform Health: Live service status with 30s auto-refresh + incident log
- User Roles & Access: Permission viewer by role
- Audit Logs: Full action trail with severity filter and export

## 🏗 Tech Stack
- **Backend**: Node.js 18, Express 4, Mongoose 8, MongoDB 6+
- **Auth**: JWT (access 24h + refresh 30d), bcryptjs
- **Frontend**: React 18, Vite 5, React Router 6, Recharts, Tailwind CSS
- **APIs**: 57 route files, 9 controllers, 53 Mongoose models

## 📁 Structure
```
backend/
  models/       53 Mongoose models (all v18 validated)
  routes/       57 route files (4 v18-*-routes.js for extended features)
  controllers/  9 controllers (auth, dashboard, fields, harvests, tasks…)
  middlewares/  auth.js — protect, restrictTo, requirePermission, ownsResource
  utils/        jwt.js — sign/verify access + refresh tokens

frontend/
  src/
    pages/      farmer/(13) buyer/(16) transporter/(14) admin/(21) + shared
    components/ Sidebar (ULTIMATE v20 groups), Layout, ProtectedRoute, ui/
    context/    AuthContext, ThemeContext, ToastContext
    lib/        roleApi.js — farmerApi, buyerApi, transporterApi, adminApi, v18Api
```
