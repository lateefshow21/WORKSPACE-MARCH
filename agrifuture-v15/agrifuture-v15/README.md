# 🌾 Agrifuture v15.0 — **Apex Edition**

> Full-stack MERN agri-commerce platform · 4-role ecosystem · Production-grade UI

---

## 🚀 What's New in v15.0 Apex

| Feature | Details |
|---|---|
| 💬 Price Negotiation Engine | Buyer proposes → Farmer accepts/counters → multi-round |
| 📦 Smart Stock Management | Set-exact or add-to-stock modal |
| ❌→🔄 Rejection-Resubmit Flow | Farmer sees rejection reason, fixes, resubmits |
| 📊 Bid Ranking | Transporter bids sorted lowest-first, net pay shown |
| ❄️ Cold Chain Flag | Shipments can require refrigerated transport |
| ⚖️ SLA-Enforced Disputes | Critical=4h, High=24h, Medium=72h, Low=7d |
| 💳 Multi-Gateway Payments | Paystack / Flutterwave / Bank Transfer / USSD simulation |
| 💰 Platform Revenue Analytics | Admin finance dashboard with GMV/commission/fees breakdown |
| ⭐ Full Review System | Buyer rates farmer + transporter after delivery |
| 👁️ Product View Tracking | Marketplace increments view count on browse |
| 🔍 Smart Marketplace Filters | Organic, negotiable, grade, state, price range, tags |
| 📊 Admin Analytics | User growth, funnel, retention, dispute rate, geo breakdown |
| 📄 Contracts v15 | Delivery progress tracker, escrow display, penalty/day |
| 🖨️ Invoice Print/PDF | Browser-native print dialog with formatted tax invoice |

---

## 🏗️ Stack

- **Backend**: Node.js · Express · MongoDB (Mongoose) · JWT Auth
- **Frontend**: React 18 · Vite · Tailwind CSS · Recharts
- **DB**: `agrifuture_v15`

---

## 👤 Demo Accounts

| Role | Email | Password |
|---|---|---|
| 👨‍🌾 Farmer | farmer@demo.ng | Demo@12345 |
| 🛍️ Buyer | buyer@demo.ng | Demo@12345 |
| 🚛 Transporter | transporter@demo.ng | Demo@12345 |
| 🔑 Admin | admin@demo.ng | Demo@12345 |

---

## ⚙️ Setup

```bash
# 1. Clone / extract
cd agrifuture-v15

# 2. Backend
cd backend
npm install
cp .env.example .env    # set MONGO_URI, JWT_SECRET, PORT
npm run dev             # starts on :5000

# 3. Frontend
cd ../frontend
npm install
npm run dev             # starts on :5173

# 4. Seed demo data
cd ../backend
node scripts/seedDatabase.js
```

---

## 💸 Platform Economics

| Fee | Rate | Applied To |
|---|---|---|
| Commission | 3% | Order subtotal |
| Transport Platform Fee | 8% | Agreed shipment price |
| VAT | 7.5% | Buyer invoice |

---

## 🔄 Commerce Flow

```
Farmer lists product
  → Admin approves
    → Buyer browses & adds to cart
      → Buyer places order (optionally negotiates price)
        → Farmer confirms + sets ETA
          → Buyer pays (multi-gateway)
            → Farmer creates shipment
              → Transporters bid (ranked by price)
                → Farmer accepts best bid
                  → Transporter picks up + updates GPS location
                    → Delivers + uploads POD
                      → Buyer confirms delivery + rates transporter
                        → Invoice auto-generated
                          → Dispute if needed → Admin resolves with SLA
```

---

## 📁 Structure

```
agrifuture-v15/
├── backend/
│   ├── routes/          # orders, products, shipments, disputes, payments, ...
│   ├── models/          # Mongoose schemas
│   ├── middleware/       # auth, roles
│   └── scripts/         # seedDatabase.js
└── frontend/
    └── src/
        ├── pages/
        │   ├── farmer/  # MyProducts, Orders, Shipments, Earnings, Contracts
        │   ├── buyer/   # Marketplace, Orders, Shipments, Payments, Invoices, Contracts
        │   ├── transporter/ # AvailableJobs, Shipments, Earnings, Vehicles, Routes, Payments
        │   ├── admin/   # Dashboard, Users, Products, Orders, Finance, Analytics, Disputes
        │   └── shared/  # DisputesPage (role-adaptive)
        ├── components/
        │   ├── ui/      # Badge, Button, DataCard, KPICard, Modal, Tabs
        │   └── Sidebar.jsx
        └── lib/
            └── roleApi.js   # Unified API client for all roles
```

---

*Agrifuture v15.0 Apex — Built with ❤️ for Nigerian agriculture*
