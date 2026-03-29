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
