# 🌾 Agrifuture v14.0 — Zenith Edition

**Production-grade MERN Stack · 4-Role Commerce Platform · Full Interconnection**

## 🚀 What's New in v14 Zenith

### ✨ Major Enhancements

#### 🔗 Fully Interconnected 4-Role Commerce Flow
- **Farmer → Buyer → Transporter → Admin** all linked through Products → Orders → Shipments → Payments → Invoices → Disputes
- Every entity cross-references others with full populate chains

#### 🛒 Buyer Marketplace (NEW)
- Browse 200+ approved products by category, grade, state, rating
- Smart shopping cart with multi-seller order splitting
- Qty stepper, price calculator, bulk pricing display
- One-click order placement with delivery details

#### 💰 Farmer Earnings Dashboard (NEW)
- Monthly revenue chart (AreaChart)
- Payment history with method tracking
- Product revenue breakdown (BarChart)
- Net vs gross earnings display

#### 📦 Transporter Bid Engine (UPGRADED)
- Competing bids visible with lowest price highlighted
- Notes to farmer, vehicle type, ETA fields
- Platform fee calculator (8% deducted)
- Job status progress bar (5-stage)

#### 📍 Live Shipment Tracking (UPGRADED)
- Update location with address + note
- 3-stage progress indicator
- Full tracking history timeline
- Proof of Delivery (POD) modal with receiver confirmation

#### 🧾 Auto-Generated Invoices (NEW)
- Invoices auto-generated from every paid/confirmed order
- Browser print / PDF support
- VAT (7.5%) + delivery fee breakdown
- Paid / Pending / Overdue status

#### ⚖️ Full Dispute Lifecycle (UPGRADED)
- SLA tracking with auto-calculated due dates by priority
- Priority escalation (low→medium→high→critical)
- Full message thread per dispute
- Admin resolve with resolution type + amount
- All 4 roles can participate in same thread

#### 🔑 Admin Super-Dashboard (UPGRADED)
- Live platform stats with real API calls
- Revenue charts, user pie chart, activity feed
- 1-click verify users, approve products, resolve disputes
- Platform finance with commission breakdown

### 🔧 Backend Improvements

| Route | New Features |
|-------|-------------|
| `/api/products` | Reviews, bulk pricing, feature flag, farm analytics |
| `/api/orders` | Strict state machine, timeline auto-push, review system |
| `/api/shipments` | Full bid array, accepted bid tracking, POD, transporter stats |
| `/api/disputes` | SLA field, priority escalation, message threading, withdraw |
| `/api/payments` | Initiate/confirm flow, stats aggregation |
| `/api/invoices` | Auto-build from orders, VAT calc, overdue detection |
| `/api/platform` | Admin aggregated stats, activity feed |
| `/api/reviews` | Farmer review aggregation |

## 🏗 Project Structure

```
agrifuture-v14/
├── backend/
│   ├── models/       # 41 Mongoose models (upgraded: Product, Shipment, Dispute)
│   ├── routes/       # 53 Express routes (new: payments, invoices, reviews, platform)
│   ├── middlewares/  # auth.js — RBAC middleware
│   ├── controllers/  # authController.js
│   ├── scripts/      # seedDemoUsers.js
│   └── server.js     # Express app with all routes registered
└── frontend/
    ├── src/
    │   ├── lib/
    │   │   ├── api.js       # Base API client
    │   │   └── roleApi.js   # NEW: Typed role API (products/orders/shipments/disputes/payments/invoices)
    │   ├── context/
    │   │   ├── AuthContext.jsx    # 4-role auth + navigation
    │   │   └── ToastContext.jsx   # Toast notifications
    │   ├── components/
    │   │   ├── Sidebar.jsx        # Role-aware navigation (updated)
    │   │   ├── Topbar.jsx         # Role notifications
    │   │   ├── Layout.jsx         # Role-tinted layouts
    │   │   └── ui/index.jsx       # 80+ shared UI components
    │   └── pages/
    │       ├── farmer/    # 6 pages: Products, Orders, Shipments, Earnings, Contracts, (Marketplace)
    │       ├── buyer/     # 7 pages: Marketplace, Orders, Shipments, Payments, Invoices, Contracts, Disputes
    │       ├── transporter/ # 7 pages: AvailableJobs, Shipments, Earnings, Vehicles, Routes, Payments
    │       ├── admin/     # 13 pages: Dashboard, Users, Products, Orders, Shipments, Disputes, Finance, Analytics, ...
    │       └── shared/    # 1 page: DisputesPage (role-adaptive)
```

## ▶️ Quick Start

```bash
# Backend
cd backend
npm install
cp .env.example .env  # Set MONGODB_URI, JWT_SECRET
npm run dev

# Seed demo accounts
node backend/scripts/seedDemoUsers.js

# Frontend
cd frontend
npm install
npm run dev
```

## 🔑 Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| 👨‍🌾 Farmer | farmer@demo.ng | Demo@12345 |
| 🛍️ Buyer | buyer@demo.ng | Demo@12345 |
| 🚛 Transporter | transporter@demo.ng | Demo@12345 |
| 🔑 Admin | admin@demo.ng | Demo@12345 |

## 🔄 Commerce Flow (How Roles Connect)

```
Farmer lists product (pending_approval)
  → Admin approves product
    → Buyer browses marketplace, adds to cart
      → Buyer places order (pending)
        → Farmer confirms order (confirmed)
          → Buyer initiates payment (payment_pending → paid)
            → Farmer creates shipment request (quote_requested)
              → Transporter places bid
                → Farmer accepts best bid (accepted)
                  → Transporter picks up cargo (picked_up → in_transit)
                    → Transporter uploads POD (delivered)
                      → Buyer confirms receipt (completed)
                        → Invoice auto-generated (paid)
                          → Dispute (if needed, any role)
                            → Admin resolves dispute
```
