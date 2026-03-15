/**
 * roleApi.js — v14 Zenith
 * Typed API client for all 4-role commerce endpoints
 * All functions return { data, error }
 */

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function req(method, path, body, token) {
  try {
    const opts = {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
    };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(`${API}${path}`, opts);
    const json = await res.json();
    if (!res.ok) return { data: null, error: json.message || 'Request failed', status: res.status };
    return { data: json, error: null, status: res.status };
  } catch (e) {
    return { data: null, error: e.message || 'Network error', status: 0 };
  }
}

const getToken = () => localStorage.getItem('agri_token') || sessionStorage.getItem('agri_token');
const auth = (m, p, b) => req(m, p, b, getToken());

// ── Products ──────────────────────────────────────────────────────
export const productsApi = {
  browse:     (params = {}) => auth('GET', `/products?${new URLSearchParams(params)}`),
  categories: ()            => auth('GET', '/products/categories'),
  getOne:     (id)          => auth('GET', `/products/${id}`),
  getMine:    (params = {}) => auth('GET', `/products/mine/all?${new URLSearchParams(params)}`),
  getStats:   ()            => auth('GET', '/products/stats/farmer'),
  create:     (data)        => auth('POST', '/products', data),
  update:     (id, data)    => auth('PATCH', `/products/${id}`, data),
  archive:    (id)          => auth('DELETE', `/products/${id}`),
  review:     (id, data)    => auth('POST', `/products/${id}/review`, data),
  approve:    (id)          => auth('PATCH', `/products/${id}/approve`),
  reject:     (id, reason)  => auth('PATCH', `/products/${id}/reject`, { reason }),
  feature:    (id, data)    => auth('PATCH', `/products/${id}/feature`, data),
  adminAll:   (params = {}) => auth('GET', `/products/admin/all?${new URLSearchParams(params)}`),
};

// ── Orders ────────────────────────────────────────────────────────
export const ordersApi = {
  list:        (params = {})     => auth('GET', `/orders?${new URLSearchParams(params)}`),
  getOne:      (id)              => auth('GET', `/orders/${id}`),
  create:      (data)            => auth('POST', '/orders', data),
  confirm:     (id, notes)       => auth('PATCH', `/orders/${id}/confirm`, { notes }),
  cancel:      (id, reason)      => auth('PATCH', `/orders/${id}/cancel`, { reason }),
  updateStatus:(id, status, note)=> auth('PATCH', `/orders/${id}/status`, { status, note }),
  review:      (id, data)        => auth('PATCH', `/orders/${id}/review`, data),
  adminAll:    (params = {})     => auth('GET', `/orders/admin/all?${new URLSearchParams(params)}`),
};

// ── Shipments ─────────────────────────────────────────────────────
export const shipmentsApi = {
  list:             (params = {}) => auth('GET', `/shipments?${new URLSearchParams(params)}`),
  available:        (params = {}) => auth('GET', `/shipments/available/jobs?${new URLSearchParams(params)}`),
  getOne:           (id)          => auth('GET', `/shipments/${id}`),
  create:           (data)        => auth('POST', '/shipments', data),
  placeBid:         (id, data)    => auth('POST', `/shipments/${id}/bid`, data),
  acceptBid:        (id, bidId, agreedPrice) => auth('PATCH', `/shipments/${id}/accept-bid`, { bidId, agreedPrice }),
  updateTracking:   (id, data)    => auth('PATCH', `/shipments/${id}/tracking`, data),
  uploadPOD:        (id, data)    => auth('PATCH', `/shipments/${id}/pod`, data),
  confirmDelivery:  (id, data)    => auth('PATCH', `/shipments/${id}/confirm-delivery`, data),
  cancel:           (id, reason)  => auth('PATCH', `/shipments/${id}/cancel`, { reason }),
  transporterStats: ()            => auth('GET', '/shipments/stats/transporter'),
};

// ── Disputes ──────────────────────────────────────────────────────
export const disputesApi = {
  list:      (params = {}) => auth('GET', `/disputes?${new URLSearchParams(params)}`),
  getOne:    (id)          => auth('GET', `/disputes/${id}`),
  create:    (data)        => auth('POST', '/disputes', data),
  addMsg:    (id, msg, attachments) => auth('POST', `/disputes/${id}/messages`, { message: msg, attachments }),
  addEvidence:(id, data)   => auth('POST', `/disputes/${id}/evidence`, data),
  assign:    (id, adminId) => auth('PATCH', `/disputes/${id}/assign`, { adminId }),
  escalate:  (id)          => auth('PATCH', `/disputes/${id}/escalate`),
  resolve:   (id, data)    => auth('PATCH', `/disputes/${id}/resolve`, data),
  close:     (id)          => auth('PATCH', `/disputes/${id}/close`),
  withdraw:  (id)          => auth('PATCH', `/disputes/${id}/withdraw`),
  stats:     ()            => auth('GET', '/disputes/stats/summary'),
};

// ── Payments ──────────────────────────────────────────────────────
export const paymentsApi = {
  list:     ()            => auth('GET', '/payments'),
  stats:    ()            => auth('GET', '/payments/stats/summary'),
  initiate: (orderId, method) => auth('POST', `/payments/${orderId}/initiate`, { method }),
  confirm:  (orderId)     => auth('POST', `/payments/${orderId}/confirm`),
};

// ── Invoices ──────────────────────────────────────────────────────
export const invoicesApi = {
  list:    ()    => auth('GET', '/invoices'),
  getOne:  (id)  => auth('GET', `/invoices/${id}`),
  stats:   ()    => auth('GET', '/invoices/stats/summary'),
};

// ── Platform (admin) ──────────────────────────────────────────────
export const platformApi = {
  stats:    () => auth('GET', '/platform/stats'),
  activity: () => auth('GET', '/platform/activity'),
};

// ── Reviews ───────────────────────────────────────────────────────
export const reviewsApi = {
  submit:        (orderId, data) => auth('POST', `/reviews/${orderId}`, data),
  forFarmer:     (farmerId)      => auth('GET', `/reviews/farmer/${farmerId}`),
};

export default { productsApi, ordersApi, shipmentsApi, disputesApi, paymentsApi, invoicesApi, platformApi, reviewsApi };
