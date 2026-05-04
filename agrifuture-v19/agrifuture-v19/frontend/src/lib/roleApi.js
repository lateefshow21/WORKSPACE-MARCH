/**
 * roleApi.js — v15 Apex
 * Typed API client for all 4-role commerce endpoints
 * All functions return { data, error }
 */

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function req(method, path, body) {
  try {
    const token = localStorage.getItem('agri_token') || sessionStorage.getItem('agri_token');
    const opts = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
    };
    if (body) opts.body = JSON.stringify(body);
    const res  = await fetch(`${API}${path}`, opts);
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { data: null, error: json.error || json.message || 'Request failed', status: res.status };
    return { data: json, error: null, status: res.status };
  } catch (e) {
    return { data: null, error: e.message || 'Network error', status: 0 };
  }
}

const g = (p, q = {}) => req('GET',    `${p}${Object.keys(q).length ? '?' + new URLSearchParams(q) : ''}`);
const p = (p, b)       => req('POST',   p, b);
const pa = (p, b)      => req('PATCH',  p, b);
const d = (p)          => req('DELETE', p);

// ── Products ──────────────────────────────────────────────────────
export const productsApi = {
  browse:      (q = {})     => g('/products/browse', q),
  getMine:     (q = {})     => g('/products/mine', q),
  getStats:    ()            => g('/products/stats'),
  getOne:      (id)          => g(`/products/${id}`),
  adminPending:()            => g('/products/admin/pending'),
  adminAll:    (q = {})     => g('/products/browse', q),
  create:      (data)        => p('/products', data),
  update:      (id, data)    => pa(`/products/${id}`, data),
  updateStock: (id, data)    => pa(`/products/${id}/stock`, data),
  archive:     (id)          => pa(`/products/${id}/archive`),
  approve:     (id)          => pa(`/products/${id}/approve`),
  reject:      (id, reason)  => pa(`/products/${id}/reject`, { reason }),
  feature:     (id, data)    => pa(`/products/${id}/feature`, data),
  submitReview:(id, data)    => p(`/products/${id}/reviews`, data),
};

// ── Orders ────────────────────────────────────────────────────────
export const ordersApi = {
  list:            (q = {})          => g('/orders', q),
  stats:           ()                 => g('/orders/stats'),
  adminAll:        (q = {})          => g('/orders/admin/all', q),
  getOne:          (id)               => g(`/orders/${id}`),
  create:          (data)             => p('/orders', data),
  confirm:         (id, notes, eta)   => pa(`/orders/${id}/confirm`, { notes, estimatedReadyDate: eta }),
  cancel:          (id, reason)       => pa(`/orders/${id}/cancel`, { reason }),
  updateStatus:    (id, status, note) => pa(`/orders/${id}/status`, { status, note }),
  submitReview:    (id, data)         => p(`/orders/${id}/review`, data),
  negotiate:       (id, data)         => pa(`/orders/${id}/negotiate`, data),
  negotiateRespond:(id, data)         => pa(`/orders/${id}/negotiate/respond`, data),
};

// ── Shipments ─────────────────────────────────────────────────────
export const shipmentsApi = {
  list:            (q = {})           => g('/shipments', q),
  available:       (q = {})           => g('/shipments/available', q),
  stats:           ()                  => g('/shipments/stats'),
  getOne:          (id)                => g(`/shipments/${id}`),
  create:          (data)              => p('/shipments', data),
  placeBid:        (id, data)          => p(`/shipments/${id}/bid`, data),
  acceptBid:       (id, bidId, price)  => pa(`/shipments/${id}/accept-bid`, { bidId, agreedPrice: price }),
  updateTracking:  (id, data)          => pa(`/shipments/${id}/tracking`, data),
  uploadPOD:       (id, data)          => p(`/shipments/${id}/pod`, data),
  confirmDelivery: (id, data)          => pa(`/shipments/${id}/confirm-delivery`, data),
};

// ── Disputes ──────────────────────────────────────────────────────
export const disputesApi = {
  list:       (q = {})  => g('/disputes', q),
  stats:      ()         => g('/disputes/stats'),
  analytics:  ()         => g('/disputes/analytics'),
  getOne:     (id)       => g(`/disputes/${id}`),
  create:     (data)     => p('/disputes', data),
  addMsg:     (id, msg)  => p(`/disputes/${id}/messages`, { message: msg }),
  addEvidence:(id, data) => p(`/disputes/${id}/evidence`, data),
  assign:     (id)       => pa(`/disputes/${id}/assign`),
  escalate:   (id)       => pa(`/disputes/${id}/escalate`),
  resolve:    (id, data) => pa(`/disputes/${id}/resolve`, data),
  withdraw:   (id)       => pa(`/disputes/${id}/withdraw`),
};

// ── Payments ──────────────────────────────────────────────────────
export const paymentsApi = {
  list:     (q = {})       => g('/payments', q),
  stats:    ()              => g('/payments/stats/summary'),
  revenue:  ()              => g('/payments/platform/revenue'),
  initiate: (orderId, data) => p(`/payments/${orderId}/initiate`, data),
  verify:   (orderId, data) => p(`/payments/${orderId}/verify`, data),
  confirm:  (orderId)       => p(`/payments/${orderId}/confirm`),
};

// ── Invoices ──────────────────────────────────────────────────────
export const invoicesApi = {
  list:   (q = {}) => g('/invoices', q),
  getOne: (id)      => g(`/invoices/${id}`),
  stats:  ()        => g('/invoices/stats/summary'),
};

// ── Platform (admin) ──────────────────────────────────────────────
export const platformApi = {
  stats:    () => g('/platform/stats'),
  activity: () => g('/platform/activity'),
};

export default { productsApi, ordersApi, shipmentsApi, disputesApi, paymentsApi, invoicesApi, platformApi };

// ── v15 additions ──────────────────────────────────────────────
// Products extras
if (productsApi) {
  productsApi.getPending = () => api('/api/products/admin/pending');
  productsApi.approve    = (id) => api(`/api/products/${id}/approve`, 'PATCH');
  productsApi.reject     = (id, reason) => api(`/api/products/${id}/reject`, 'PATCH', { reason });
  productsApi.feature    = (id, body) => api(`/api/products/${id}/feature`, 'PATCH', body);
  productsApi.archive    = (id) => api(`/api/products/${id}/archive`, 'PATCH');
  productsApi.getStats   = () => api('/api/products/stats');
  productsApi.updateStock= (id, body) => api(`/api/products/${id}/stock`, 'PATCH', body);
  productsApi.browse     = (q={}) => api('/api/products/browse?' + new URLSearchParams(q).toString());
}
// Orders extras
if (ordersApi) {
  ordersApi.stats          = () => api('/api/orders/stats');
  ordersApi.confirm        = (id, notes, eta) => api(`/api/orders/${id}/confirm`, 'PATCH', { notes, estimatedReadyDate:eta });
  ordersApi.updateStatus   = (id, status, note) => api(`/api/orders/${id}/status`, 'PATCH', { status, note, currentStatus:status });
  ordersApi.cancel         = (id, reason) => api(`/api/orders/${id}/cancel`, 'PATCH', { reason });
  ordersApi.review         = (id, body) => api(`/api/orders/${id}/review`, 'POST', body);
  ordersApi.negotiate      = (id, body) => api(`/api/orders/${id}/negotiate`, 'PATCH', body);
  ordersApi.negotiateRespond=(id, body) => api(`/api/orders/${id}/negotiate/respond`, 'PATCH', body);
  ordersApi.list           = (q={}) => api('/api/orders?' + new URLSearchParams(q).toString());
  ordersApi.create         = (body) => api('/api/orders', 'POST', body);
}
// Shipments extras
if (shipmentsApi) {
  shipmentsApi.list           = (q={}) => api('/api/shipments?' + new URLSearchParams(q).toString());
  shipmentsApi.create         = (body) => api('/api/shipments', 'POST', body);
  shipmentsApi.getAvailable   = (q={}) => api('/api/shipments/available?' + new URLSearchParams(q).toString());
  shipmentsApi.placeBid       = (id, body) => api(`/api/shipments/${id}/bid`, 'POST', body);
  shipmentsApi.acceptBid      = (id, bidId, agreedPrice) => api(`/api/shipments/${id}/accept-bid`, 'PATCH', { bidId, agreedPrice });
  shipmentsApi.updateTracking = (id, body) => api(`/api/shipments/${id}/tracking`, 'PATCH', body);
  shipmentsApi.submitPOD      = (id, body) => api(`/api/shipments/${id}/pod`, 'POST', body);
  shipmentsApi.confirmDelivery= (id, rating, review) => api(`/api/shipments/${id}/confirm-delivery`, 'PATCH', { rating, review });
  shipmentsApi.stats          = () => api('/api/shipments/stats');
}
// Disputes extras
if (disputesApi) {
  disputesApi.list     = (q={}) => api('/api/disputes?' + new URLSearchParams(q).toString());
  disputesApi.stats    = () => api('/api/disputes/stats');
  disputesApi.create   = (body) => api('/api/disputes', 'POST', body);
  disputesApi.addMsg   = (id, message) => api(`/api/disputes/${id}/messages`, 'POST', { message });
  disputesApi.assign   = (id) => api(`/api/disputes/${id}/assign`, 'PATCH');
  disputesApi.escalate = (id) => api(`/api/disputes/${id}/escalate`, 'PATCH');
  disputesApi.resolve  = (id, body) => api(`/api/disputes/${id}/resolve`, 'PATCH', body);
  disputesApi.withdraw = (id) => api(`/api/disputes/${id}/withdraw`, 'PATCH');
}
// Payments extras
if (paymentsApi) {
  paymentsApi.history  = (q={}) => api('/api/payments?' + new URLSearchParams(q).toString());
  paymentsApi.stats    = () => api('/api/payments/stats/summary');
  paymentsApi.initiate = (orderId, paymentMethod) => api(`/api/payments/${orderId}/initiate`, 'POST', { paymentMethod });
  paymentsApi.verify   = (orderId, ref) => api(`/api/payments/${orderId}/verify`, 'POST', { ref, status:'success' });
  paymentsApi.confirm  = (orderId) => api(`/api/payments/${orderId}/confirm`, 'POST');
  paymentsApi.platformRevenue = () => api('/api/payments/platform/revenue');
}
// Platform/admin
if (platformApi) {
  platformApi.stats = () => api('/api/platform/stats');
}

// ════════════════════════════════════════════════════════════════════
// v17 SOVEREIGN — Extended Role APIs
// All wired to v17 backend routes
// ════════════════════════════════════════════════════════════════════

// ── FARMER v17 ────────────────────────────────────────────────────
export const farmerApi = {
  // Post-Harvest Storage
  getStorage:       ()       => request('/api/post-harvest/storage'),
  createStorage:    (body)   => request('/api/post-harvest/storage', 'POST', body),
  updateStorage:    (id, b)  => request(`/api/post-harvest/storage/${id}`, 'PATCH', b),
  logStorage:       (id, b)  => request(`/api/post-harvest/storage/${id}/log`, 'POST', b),
  deleteStorage:    (id)     => request(`/api/post-harvest/storage/${id}`, 'DELETE'),
  // Post-Harvest Losses
  getLosses:        ()       => request('/api/post-harvest/losses'),
  createLoss:       (body)   => request('/api/post-harvest/losses', 'POST', body),
  // Quality Certs
  getCerts:         ()       => request('/api/quality-certs'),
  createCert:       (body)   => request('/api/quality-certs', 'POST', body),
  updateCert:       (id, b)  => request(`/api/quality-certs/${id}`, 'PATCH', b),
  renewCert:        (id, b)  => request(`/api/quality-certs/${id}/renew`, 'POST', b),
  deleteCert:       (id)     => request(`/api/quality-certs/${id}`, 'DELETE'),
  // Bulk Pricing
  getPricingTiers:  ()       => request('/api/bulk-pricing/tiers'),
  updateTiers:      (pid, b) => request(`/api/bulk-pricing/tiers/${pid}`, 'PATCH', b),
  getBulkOffers:    ()       => request('/api/bulk-pricing/offers'),
  respondOffer:     (id, b)  => request(`/api/bulk-pricing/offers/${id}/respond`, 'POST', b),
  // Farm Analytics
  getPerformance:   ()       => request('/api/farm-analytics/performance'),
  getCropProfit:    ()       => request('/api/farm-analytics/crop-profitability'),
  getBuyerInsights: ()       => request('/api/farm-analytics/buyer-insights'),
  getScorecard:     ()       => request('/api/farm-analytics/scorecard'),
};

// ── BUYER v17 ─────────────────────────────────────────────────────
export const buyerApi = {
  // Supplier Directory
  getSuppliers:        (q={}) => request('/api/supplier-directory?' + new URLSearchParams(q)),
  getSupplier:         (id)   => request(`/api/supplier-directory/${id}`),
  enquireSupplier:     (id,b) => request(`/api/supplier-directory/${id}/enquire`, 'POST', b),
  // Purchase Analytics
  getAnalyticsSummary: ()     => request('/api/purchase-analytics/summary'),
  getPriceHistory:     ()     => request('/api/purchase-analytics/price-history'),
  getTopSuppliers:     ()     => request('/api/purchase-analytics/top-suppliers'),
  // Price Alerts
  getAlerts:           ()     => request('/api/price-alerts'),
  createAlert:         (b)    => request('/api/price-alerts', 'POST', b),
  updateAlert:         (id,b) => request(`/api/price-alerts/${id}`, 'PATCH', b),
  deleteAlert:         (id)   => request(`/api/price-alerts/${id}`, 'DELETE'),
  // Wishlist
  getWishlist:         ()     => request('/api/wishlist'),
  addWishlist:         (b)    => request('/api/wishlist', 'POST', b),
  updateWishlist:      (id,b) => request(`/api/wishlist/${id}`, 'PATCH', b),
  deleteWishlist:      (id)   => request(`/api/wishlist/${id}`, 'DELETE'),
  // Order Templates
  getTemplates:        ()     => request('/api/order-templates'),
  createTemplate:      (b)    => request('/api/order-templates', 'POST', b),
  updateTemplate:      (id,b) => request(`/api/order-templates/${id}`, 'PUT', b),
  executeTemplate:     (id)   => request(`/api/order-templates/${id}/execute`, 'POST'),
  deleteTemplate:      (id)   => request(`/api/order-templates/${id}`, 'DELETE'),
};

// ── TRANSPORTER v17 ───────────────────────────────────────────────
export const transporterApi = {
  // Fleet
  getFleet:           (q={}) => request('/api/fleet?' + new URLSearchParams(q)),
  addVehicle:         (b)    => request('/api/fleet', 'POST', b),
  updateVehicle:      (id,b) => request(`/api/fleet/${id}`, 'PATCH', b),
  setVehicleStatus:   (id,b) => request(`/api/fleet/${id}/status`, 'PATCH', b),
  addMaintenanceLog:  (id,b) => request(`/api/fleet/${id}/maintenance-log`, 'POST', b),
  getMaintSchedule:   ()     => request('/api/fleet/maintenance-schedule'),
  deleteVehicle:      (id)   => request(`/api/fleet/${id}`, 'DELETE'),
  // Drivers
  getDrivers:         ()     => request('/api/fleet/drivers'),
  addDriver:          (b)    => request('/api/fleet/drivers', 'POST', b),
  updateDriver:       (id,b) => request(`/api/fleet/drivers/${id}`, 'PATCH', b),
  getDriverPerf:      (id)   => request(`/api/fleet/drivers/${id}/performance`),
  addDriverIncident:  (id,b) => request(`/api/fleet/drivers/${id}/incident`, 'POST', b),
  deleteDriver:       (id)   => request(`/api/fleet/drivers/${id}`, 'DELETE'),
  // Bid Strategy
  getMarketRates:     ()     => request('/api/bid-strategy/market-rates'),
  getWinStats:        ()     => request('/api/bid-strategy/win-stats'),
  getRecommendations: ()     => request('/api/bid-strategy/recommendations'),
  // Expenses
  getExpenses:        (q={}) => request('/api/expenses?' + new URLSearchParams(q)),
  addExpense:         (b)    => request('/api/expenses', 'POST', b),
  updateExpense:      (id,b) => request(`/api/expenses/${id}`, 'PATCH', b),
  deleteExpense:      (id)   => request(`/api/expenses/${id}`, 'DELETE'),
  getExpenseSummary:  ()     => request('/api/expenses/summary'),
};

// ── ADMIN v17 ─────────────────────────────────────────────────────
export const adminApi = {
  // Payouts
  getPayouts:       (q={}) => request('/api/payouts?' + new URLSearchParams(q)),
  processPayout:    (id,b) => request(`/api/payouts/${id}/process`, 'POST', b),
  bulkProcess:      (b)    => request('/api/payouts/bulk-process', 'POST', b),
  holdPayout:       (id,b) => request(`/api/payouts/${id}/hold`, 'PATCH', b),
  releasePayout:    (id)   => request(`/api/payouts/${id}/release`, 'PATCH'),
  getPayoutSummary: ()     => request('/api/payouts/summary'),
  // KYC
  getKYCQueue:      (q={}) => request('/api/kyc/queue?' + new URLSearchParams(q)),
  approveKYC:       (id)   => request(`/api/kyc/${id}/approve`, 'PATCH'),
  rejectKYC:        (id,b) => request(`/api/kyc/${id}/reject`, 'PATCH', b),
  assignKYC:        (id)   => request(`/api/kyc/${id}/assign`, 'PATCH'),
  noteKYC:          (id,b) => request(`/api/kyc/${id}/notes`, 'PATCH', b),
  // Platform Config
  getConfig:        ()     => request('/api/platform-config'),
  updateConfig:     (b)    => request('/api/platform-config', 'PATCH', b),
  setMaintenance:   (b)    => request('/api/platform-config/maintenance', 'POST', b),
  resetSection:     (sec)  => request(`/api/platform-config/reset/${sec}`, 'POST'),
  // Notification Center
  getBroadcasts:    (q={}) => request('/api/notification-center?' + new URLSearchParams(q)),
  createBroadcast:  (b)    => request('/api/notification-center', 'POST', b),
  sendBroadcast:    (id,b) => request(`/api/notification-center/${id}/send`, 'POST', b),
  updateBroadcast:  (id,b) => request(`/api/notification-center/${id}`, 'PUT', b),
  deleteBroadcast:  (id)   => request(`/api/notification-center/${id}`, 'DELETE'),
};

// ── Helper: request with auth token ──────────────────────────────
function request(url, method='GET', body=null) {
  const token = localStorage.getItem('agri_token') || sessionStorage.getItem('agri_token');
  const base  = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  return fetch(`${base}${url}`, {
    method,
    headers: { 'Content-Type':'application/json', ...(token ? { Authorization:`Bearer ${token}` } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  }).then(r => r.json());
}

// ── v18 Diamond — Additional API helpers ──────────────────────
export const v18Api = {
  // Farmer
  cropInsights:     ()     => request('/api/crop-insights/overview'),
  marketPrices:     ()     => request('/api/market-intel/prices'),
  buyerOpportunities: ()   => request('/api/market-intel/buyer-opportunities'),
  yieldEstimate:    (b)    => request('/api/tools/yield-estimate', 'POST', b),
  profitPlanner:    (b)    => request('/api/tools/profit-planner', 'POST', b),
  fertiliserCalc:   (b)    => request('/api/tools/fertiliser-calc', 'POST', b),
  farmScorecard:    ()     => request('/api/farm-analytics/scorecard'),

  // Buyer
  demandForecast:   ()     => request('/api/demand-planner/forecast'),
  qualityReviews:   ()     => request('/api/quality-reviews'),
  postReview:       (b)    => request('/api/quality-reviews', 'POST', b),

  // Transporter
  fleetInsurance:   ()     => request('/api/insurance/policies'),
  addInsurance:     (b)    => request('/api/insurance/policies', 'POST', b),
  routeOptimizer:   ()     => request('/api/route-optimizer/available'),
  bidWinStats:      ()     => request('/api/bid-strategy/win-stats'),

  // Admin
  revenueOverview:  ()     => request('/api/admin/revenue-analytics/overview'),
  platformHealth:   ()     => request('/api/admin/platform-health/status'),
  userStats:        ()     => request('/api/admin/user-stats'),
  auditLogs:        (q={}) => request('/api/admin/audit-logs?' + new URLSearchParams(q)),
};

// ── v19 Platinum Extended API ──────────────────────────────────────
export const v19Api = {
  // ── FARMER
  storageList:         ()        => g('/post-harvest/storage'),
  storageAdd:          (data)    => p('/post-harvest/storage', data),
  storagePatch:        (id,data) => pa(`/post-harvest/storage/${id}`, data),
  storageLogEntry:     (id,data) => p(`/post-harvest/storage/${id}/log-entry`, data),
  storageInspect:      (id,data) => p(`/post-harvest/storage/${id}/inspect`, data),
  lossList:            ()        => g('/post-harvest/losses'),
  lossAdd:             (data)    => p('/post-harvest/losses', data),
  certList:            ()        => g('/quality-certs'),
  certAdd:             (data)    => p('/quality-certs', data),
  certRenew:           (id,data) => p(`/quality-certs/${id}/renew`, data),
  certReminders:       ()        => g('/quality-certs/reminders'),
  bulkOffers:          ()        => g('/bulk-pricing/offers'),
  bulkRespond:         (id,data) => p(`/bulk-pricing/offers/${id}/respond`, data),
  bulkTiers:           ()        => g('/bulk-pricing/tiers'),
  bulkSetTiers:        (id,data) => pa(`/bulk-pricing/tiers/${id}`, data),
  farmPerf:            ()        => g('/farm-analytics/performance'),
  cropProfit:          ()        => g('/farm-analytics/crop-profitability'),
  buyerInsights:       ()        => g('/farm-analytics/buyer-insights'),
  farmScorecard:       ()        => g('/farm-analytics/scorecard'),
  revenueForecast:     ()        => g('/farm-analytics/revenue-forecast'),
  cropOverview:        ()        => g('/crop-insights/overview'),
  dismissRec:          (id)      => pa(`/crop-insights/recommendations/${id}/dismiss`),
  marketPrices:        ()        => g('/market-intel/prices'),
  buyerOps:            ()        => g('/market-intel/buyer-opportunities'),
  priceForecast:       ()        => g('/market-intel/price-forecast'),
  respondOp:           (id,data) => p(`/market-intel/respond-opportunity/${id}`, data),
  yieldEstimate:       (data)    => p('/tools/yield-estimate', data),
  profitPlanner:       (data)    => p('/tools/profit-planner', data),
  fertiliserCalc:      (data)    => p('/tools/fertiliser-calc', data),
  irrigationPlan:      (data)    => p('/tools/irrigation-plan', data),
  sprayCalendar:       (data)    => p('/tools/spray-calendar', data),
  farmEarnings:        ()        => g('/farm-earnings/summary'),
  farmReports:         ()        => g('/farm-reports'),
  generateReport:      (data)    => p('/farm-reports/generate', data),
  farmerReviews:       ()        => g('/farmer-reviews/received'),

  // ── BUYER
  supplierList:        (q={})    => g('/supplier-directory', q),
  supplierProfile:     (id)      => g(`/supplier-directory/${id}`),
  supplierEnquire:     (id,data) => p(`/supplier-directory/${id}/enquire`, data),
  supplierQuote:       (id,data) => p(`/supplier-directory/${id}/request-quote`, data),
  supplierFavourite:   (id)      => p(`/supplier-directory/${id}/favourite`),
  supplierReviews:     (id)      => g(`/supplier-directory/${id}/reviews`),
  purchaseSummary:     ()        => g('/purchase-analytics/summary'),
  priceHistory:        ()        => g('/purchase-analytics/price-history'),
  purchaseSavings:     ()        => g('/purchase-analytics/savings'),
  alertList:           ()        => g('/price-alerts'),
  alertAdd:            (data)    => p('/price-alerts', data),
  alertUpdate:         (id,data) => pa(`/price-alerts/${id}`, data),
  alertDelete:         (id)      => d(`/price-alerts/${id}`),
  wishlist:            ()        => g('/wishlist'),
  wishlistAdd:         (data)    => p('/wishlist', data),
  wishlistUpdate:      (id,data) => pa(`/wishlist/${id}`, data),
  wishlistOrderNow:    (id)      => p(`/wishlist/${id}/order-now`),
  templates:           ()        => g('/order-templates'),
  templateAdd:         (data)    => p('/order-templates', data),
  templateUpdate:      (id,data) => req('PUT',`/order-templates/${id}`,data),
  templateExecute:     (id)      => p(`/order-templates/${id}/execute`),
  templateToggle:      (id)      => pa(`/order-templates/${id}/toggle`),
  demandForecast:      ()        => g('/demand-planner/forecast'),
  demandHistorical:    ()        => g('/demand-planner/historical'),
  qualityReviews:      ()        => g('/quality-reviews'),
  qualityReviewAdd:    (data)    => p('/quality-reviews', data),
  contractTracker:     ()        => g('/buyer/contract-tracker'),
  spendAnalysis:       (q={})    => g('/buyer/spend-analysis', q),

  // ── TRANSPORTER
  fleetList:           ()        => g('/fleet'),
  fleetAdd:            (data)    => p('/fleet', data),
  fleetPatch:          (id,data) => pa(`/fleet/${id}`, data),
  fleetStatus:         (id,data) => pa(`/fleet/${id}/status`, data),
  fleetMaintLog:       (id,data) => p(`/fleet/${id}/maintenance-log`, data),
  fleetSchedule:       ()        => g('/fleet/maintenance-schedule'),
  driverList:          ()        => g('/fleet/drivers'),
  driverAdd:           (data)    => p('/fleet/drivers', data),
  driverPatch:         (id,data) => pa(`/fleet/drivers/${id}`, data),
  driverAssign:        (id,data) => p(`/fleet/drivers/${id}/assign`, data),
  driverPerf:          (id)      => g(`/fleet/drivers/${id}/performance`),
  bidMarketRates:      ()        => g('/bid-strategy/market-rates'),
  bidWinStats:         ()        => g('/bid-strategy/win-stats'),
  bidRecs:             ()        => g('/bid-strategy/recommendations'),
  bidSimulate:         (data)    => p('/bid-strategy/simulate', data),
  expenseList:         (q={})    => g('/expenses', q),
  expenseAdd:          (data)    => p('/expenses', data),
  expenseSummary:      ()        => g('/expenses/summary'),
  routeAvailable:      ()        => g('/route-optimizer/available'),
  routePlan:           (data)    => p('/route-optimizer/plan', data),
  insuranceList:       ()        => g('/insurance/policies'),
  insuranceAdd:        (data)    => p('/insurance/policies', data),
  insuranceRenew:      (id,data) => p(`/insurance/policies/${id}/renew`, data),
  transporterAnalytics:()        => g('/transporter-analytics/overview'),
  transporterEarnings: ()        => g('/transporter-analytics/earnings'),

  // ── ADMIN
  payoutList:          (q={})    => g('/payouts', q),
  payoutProcess:       (id,data) => p(`/payouts/${id}/process`, data),
  payoutBulk:          (data)    => p('/payouts/bulk-process', data),
  payoutHold:          (id,data) => pa(`/payouts/${id}/hold`, data),
  payoutRelease:       (id)      => pa(`/payouts/${id}/release`),
  kycQueue:            (q={})    => g('/kyc/queue', q),
  kycApprove:          (id)      => pa(`/kyc/${id}/approve`),
  kycReject:           (id,data) => pa(`/kyc/${id}/reject`, data),
  kycAssign:           (id)      => pa(`/kyc/${id}/assign`),
  kycNote:             (id,data) => pa(`/kyc/${id}/notes`, data),
  platformConfig:      ()        => g('/platform-config'),
  updateConfig:        (data)    => pa('/platform-config', data),
  updateFees:          (data)    => pa('/platform-config/fees', data),
  updateFeatures:      (data)    => pa('/platform-config/features', data),
  broadcasts:          ()        => g('/notification-center'),
  broadcastSend:       (id)      => p(`/notification-center/${id}/send`),
  broadcastCreate:     (data)    => p('/notification-center', data),
  revenueOverview:     ()        => g('/admin/revenue-analytics/overview'),
  platformHealth:      ()        => g('/admin/platform-health/status'),
  userStats:           ()        => g('/admin/user-stats'),
  auditLogs:           (q={})    => g('/admin/audit-logs', q),
  disputeOverview:     ()        => g('/admin/disputes/overview'),
};
