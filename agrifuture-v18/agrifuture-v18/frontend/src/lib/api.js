const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiError extends Error {
  constructor(message, status, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.name = 'ApiError';
  }
}

// Request deduplication cache
const pendingRequests = new Map();

let isRefreshing = false;
let queue = [];
const drain = (err, token) => { queue.forEach(p => err ? p.reject(err) : p.resolve(token)); queue = []; };

const apiFetch = async (endpoint, options = {}, retry = true) => {
  const token = localStorage.getItem('agrifuture_token');
  const config = {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'X-API-Version': '5.0.0',
      ...options.headers,
    },
    ...options,
  };

  // Remove Content-Type for FormData
  if (options.body instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  // Deduplicate identical GET requests
  if (!options.method || options.method === 'GET') {
    const key = `${endpoint}`;
    if (pendingRequests.has(key)) return pendingRequests.get(key);
    const promise = fetch(`${BASE}${endpoint}`, config)
      .then(async (r) => {
        pendingRequests.delete(key);
        return processResponse(r, endpoint, options, retry);
      })
      .catch(err => { pendingRequests.delete(key); throw err; });
    pendingRequests.set(key, promise);
    return promise;
  }

  const r = await fetch(`${BASE}${endpoint}`, config);
  return processResponse(r, endpoint, options, retry);
};

const processResponse = async (r, endpoint, options, retry) => {
  let data;
  const contentType = r.headers.get('content-type');
  try {
    data = contentType?.includes('application/json') ? await r.json() : await r.text();
  } catch { throw new ApiError('Invalid response', r.status); }

  if (r.status === 401 && retry && !endpoint.includes('/auth/')) {
    if (isRefreshing) {
      return new Promise((res, rej) => queue.push({ resolve: res, reject: rej }))
        .then(t => { options.headers = { ...options.headers, Authorization: `Bearer ${t}` }; return apiFetch(endpoint, options, false); });
    }
    isRefreshing = true;
    try {
      const rr = await fetch(`${BASE}/auth/refresh`, { method: 'POST', credentials: 'include' });
      const rd = await rr.json();
      if (rd.token) {
        localStorage.setItem('agrifuture_token', rd.token);
        drain(null, rd.token);
        isRefreshing = false;
        options.headers = { ...options.headers, Authorization: `Bearer ${rd.token}` };
        return apiFetch(endpoint, options, false);
      }
    } catch {
      drain(new ApiError('Session expired', 401));
      localStorage.removeItem('agrifuture_token');
      window.location.href = '/login';
    }
    isRefreshing = false;
  }

  if (!r.ok) {
    throw new ApiError(
      data?.message || `Request failed (${r.status})`,
      r.status,
      data?.errors
    );
  }
  return data;
};

const qs = (p) => {
  if (!p) return '';
  const params = Object.entries(p).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return params.length ? `?${new URLSearchParams(params)}` : '';
};

// Upload helper with progress
export const uploadFile = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('file', file);
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (e) => { if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100)); };
    xhr.onload = () => {
      const data = JSON.parse(xhr.responseText);
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new ApiError(data.message, xhr.status));
    };
    xhr.onerror = () => reject(new ApiError('Upload failed', 0));
    xhr.open('POST', `${BASE}/uploads`);
    const token = localStorage.getItem('agrifuture_token');
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.send(formData);
  });
};

// ── API Modules ─────────────────────────────────────────────────────────────

export const authApi = {
  register:         (b) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(b) }),
  login:            (b) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(b) }),
  logout:           () => apiFetch('/auth/logout', { method: 'POST' }),
  getMe:            () => apiFetch('/auth/me'),
  updateProfile:    (b) => apiFetch('/auth/me', { method: 'PATCH', body: JSON.stringify(b) }),
  changePassword:   (b) => apiFetch('/auth/change-password', { method: 'PATCH', body: JSON.stringify(b) }),
  forgotPassword:   (b) => apiFetch('/auth/forgot-password', { method: 'POST', body: JSON.stringify(b) }),
  resetPassword:    (t, b) => apiFetch(`/auth/reset-password/${t}`, { method: 'PATCH', body: JSON.stringify(b) }),
  setup2FA:         () => apiFetch('/auth/2fa/setup', { method: 'POST' }),
  verify2FA:        (b) => apiFetch('/auth/2fa/verify', { method: 'POST', body: JSON.stringify(b) }),
  disable2FA:       (b) => apiFetch('/auth/2fa/disable', { method: 'POST', body: JSON.stringify(b) }),
  getSessions:      () => apiFetch('/auth/sessions'),
  revokeSession:    (id) => apiFetch(`/auth/sessions/${id}`, { method: 'DELETE' }),
  revokeAllSessions:() => apiFetch('/auth/sessions', { method: 'DELETE' }),
  getUsers:         (p) => apiFetch(`/auth/users${qs(p)}`),
  createUser:       (b) => apiFetch('/auth/users', { method: 'POST', body: JSON.stringify(b) }),
  updateUser:       (id, b) => apiFetch(`/auth/users/${id}`, { method: 'PATCH', body: JSON.stringify(b) }),
  deleteUser:       (id) => apiFetch(`/auth/users/${id}`, { method: 'DELETE' }),
  impersonate:      (id) => apiFetch(`/auth/users/${id}/impersonate`, { method: 'POST' }),
};

export const dashboardApi = {
  getSummary:       () => apiFetch('/dashboard/summary'),
  getWidgets:       () => apiFetch('/dashboard/widgets'),
  updateWidgets:    (b) => apiFetch('/dashboard/widgets', { method: 'PATCH', body: JSON.stringify(b) }),
};

export const fieldApi = {
  getAll:           (p) => apiFetch(`/fields${qs(p)}`),
  getOne:           (id) => apiFetch(`/fields/${id}`),
  create:           (b) => apiFetch('/fields', { method: 'POST', body: JSON.stringify(b) }),
  update:           (id, b) => apiFetch(`/fields/${id}`, { method: 'PATCH', body: JSON.stringify(b) }),
  delete:           (id) => apiFetch(`/fields/${id}`, { method: 'DELETE' }),
  updateGrid:       (id, b) => apiFetch(`/fields/${id}/grid`, { method: 'PATCH', body: JSON.stringify(b) }),
  getStats:         () => apiFetch('/fields/stats'),
  addSensorReading: (id, b) => apiFetch(`/fields/${id}/sensors`, { method: 'POST', body: JSON.stringify(b) }),
  addPhoto:         (id, b) => apiFetch(`/fields/${id}/photos`, { method: 'POST', body: JSON.stringify(b) }),
  logActivity:      (id, b) => apiFetch(`/fields/${id}/activities`, { method: 'POST', body: JSON.stringify(b) }),
};

export const harvestApi = {
  getAll:           (p) => apiFetch(`/harvests${qs(p)}`),
  getOne:           (id) => apiFetch(`/harvests/${id}`),
  create:           (b) => apiFetch('/harvests', { method: 'POST', body: JSON.stringify(b) }),
  update:           (id, b) => apiFetch(`/harvests/${id}`, { method: 'PATCH', body: JSON.stringify(b) }),
  delete:           (id) => apiFetch(`/harvests/${id}`, { method: 'DELETE' }),
  getAnalytics:     (p) => apiFetch(`/harvests/analytics${qs(p)}`),
  addGrade:         (id, b) => apiFetch(`/harvests/${id}/grades`, { method: 'POST', body: JSON.stringify(b) }),
  export:           (p) => apiFetch(`/harvests/export${qs(p)}`),
};

export const taskApi = {
  getAll:           (p) => apiFetch(`/tasks${qs(p)}`),
  getOne:           (id) => apiFetch(`/tasks/${id}`),
  getKanban:        () => apiFetch('/tasks?view=kanban&limit=200'),
  create:           (b) => apiFetch('/tasks', { method: 'POST', body: JSON.stringify(b) }),
  update:           (id, b) => apiFetch(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(b) }),
  delete:           (id) => apiFetch(`/tasks/${id}`, { method: 'DELETE' }),
  addComment:       (id, b) => apiFetch(`/tasks/${id}/comments`, { method: 'POST', body: JSON.stringify(b) }),
  deleteComment:    (id, cid) => apiFetch(`/tasks/${id}/comments/${cid}`, { method: 'DELETE' }),
  toggleChecklist:  (id, b) => apiFetch(`/tasks/${id}/checklist`, { method: 'PATCH', body: JSON.stringify(b) }),
  logTime:          (id, b) => apiFetch(`/tasks/${id}/time-log`, { method: 'POST', body: JSON.stringify(b) }),
  addWatcher:       (id, b) => apiFetch(`/tasks/${id}/watchers`, { method: 'POST', body: JSON.stringify(b) }),
  bulkUpdate:       (b) => apiFetch('/tasks/bulk', { method: 'PATCH', body: JSON.stringify(b) }),
  getStats:         () => apiFetch('/tasks/stats'),
  getSprints:       () => apiFetch('/tasks/sprints'),
  recurring:        (b) => apiFetch('/tasks/recurring', { method: 'POST', body: JSON.stringify(b) }),
};

export const financialApi = {
  getAll:           (p) => apiFetch(`/financial${qs(p)}`),
  getOne:           (id) => apiFetch(`/financial/${id}`),
  create:           (b) => apiFetch('/financial', { method: 'POST', body: JSON.stringify(b) }),
  update:           (id, b) => apiFetch(`/financial/${id}`, { method: 'PATCH', body: JSON.stringify(b) }),
  delete:           (id) => apiFetch(`/financial/${id}`, { method: 'DELETE' }),
  getAnalytics:     (p) => apiFetch(`/financial/analytics${qs(p)}`),
  getBudgets:       (p) => apiFetch(`/financial/budgets${qs(p)}`),
  createBudget:     (b) => apiFetch('/financial/budgets', { method: 'POST', body: JSON.stringify(b) }),
  bulkImport:       (b) => apiFetch('/financial/import', { method: 'POST', body: JSON.stringify(b) }),
  export:           (p) => apiFetch(`/financial/export${qs(p)}`),
  addPayment:       (id, b) => apiFetch(`/financial/${id}/payments`, { method: 'POST', body: JSON.stringify(b) }),
};

export const pestApi = {
  getAll:           (p) => apiFetch(`/pest-reports${qs(p)}`),
  getOne:           (id) => apiFetch(`/pest-reports/${id}`),
  create:           (b) => apiFetch('/pest-reports', { method: 'POST', body: JSON.stringify(b) }),
  update:           (id, b) => apiFetch(`/pest-reports/${id}`, { method: 'PATCH', body: JSON.stringify(b) }),
  delete:           (id) => apiFetch(`/pest-reports/${id}`, { method: 'DELETE' }),
  logTreatment:     (id, b) => apiFetch(`/pest-reports/${id}/treatment`, { method: 'POST', body: JSON.stringify(b) }),
  resolve:          (id, b) => apiFetch(`/pest-reports/${id}/resolve`, { method: 'PATCH', body: JSON.stringify(b) }),
  getStats:         () => apiFetch('/pest-reports/stats'),
};

export const equipmentApi = {
  getAll:           (p) => apiFetch(`/equipment${qs(p)}`),
  getOne:           (id) => apiFetch(`/equipment/${id}`),
  create:           (b) => apiFetch('/equipment', { method: 'POST', body: JSON.stringify(b) }),
  update:           (id, b) => apiFetch(`/equipment/${id}`, { method: 'PATCH', body: JSON.stringify(b) }),
  delete:           (id) => apiFetch(`/equipment/${id}`, { method: 'DELETE' }),
  logMaintenance:   (id, b) => apiFetch(`/equipment/${id}/maintenance`, { method: 'POST', body: JSON.stringify(b) }),
  logFuel:          (id, b) => apiFetch(`/equipment/${id}/fuel`, { method: 'POST', body: JSON.stringify(b) }),
  assignField:      (id, b) => apiFetch(`/equipment/${id}/assign`, { method: 'PATCH', body: JSON.stringify(b) }),
  getStats:         () => apiFetch('/equipment/stats'),
};

export const notificationApi = {
  getAll:           (p) => apiFetch(`/notifications${qs(p)}`),
  markRead:         (id) => apiFetch(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllRead:      () => apiFetch('/notifications/read-all', { method: 'PATCH' }),
  delete:           (id) => apiFetch(`/notifications/${id}`, { method: 'DELETE' }),
  deleteAll:        () => apiFetch('/notifications', { method: 'DELETE' }),
  getPreferences:   () => apiFetch('/notifications/preferences'),
  updatePreferences:(b) => apiFetch('/notifications/preferences', { method: 'PATCH', body: JSON.stringify(b) }),
};

export const auditApi = {
  getAll:           (p) => apiFetch(`/audit${qs(p)}`),
  getStats:         () => apiFetch('/audit/stats'),
  export:           (p) => apiFetch(`/audit/export${qs(p)}`),
};

export const analyticsApi = {
  getOverview:      (p) => apiFetch(`/analytics/overview${qs(p)}`),
  getYield:         (p) => apiFetch(`/analytics/yield${qs(p)}`),
  getFinancial:     (p) => apiFetch(`/analytics/financial${qs(p)}`),
  getPredictions:   () => apiFetch('/analytics/predictions'),
  getCarbon:        () => apiFetch('/analytics/carbon'),
};

export const inventoryApi = {
  getAll:           (p) => apiFetch(`/inventory${qs(p)}`),
  create:           (b) => apiFetch('/inventory', { method: 'POST', body: JSON.stringify(b) }),
  update:           (id, b) => apiFetch(`/inventory/${id}`, { method: 'PATCH', body: JSON.stringify(b) }),
  delete:           (id) => apiFetch(`/inventory/${id}`, { method: 'DELETE' }),
  restock:          (id, b) => apiFetch(`/inventory/${id}/restock`, { method: 'POST', body: JSON.stringify(b) }),
  dispense:         (id, b) => apiFetch(`/inventory/${id}/dispense`, { method: 'POST', body: JSON.stringify(b) }),
};

export const marketApi = {
  getPrices:        (p) => apiFetch(`/markets/prices${qs(p)}`),
  getBuyers:        (p) => apiFetch(`/markets/buyers${qs(p)}`),
  getPriceHistory:  (crop) => apiFetch(`/markets/price-history/${crop}`),
  setPriceAlert:    (b) => apiFetch('/markets/price-alert', { method: 'POST', body: JSON.stringify(b) }),
};

export const reportsApi = {
  getFarmPerformance:(p) => apiFetch(`/reports/farm-performance${qs(p)}`),
  getHarvestReport: (p) => apiFetch(`/reports/harvest${qs(p)}`),
  getFinancialReport:(p) => apiFetch(`/reports/financial${qs(p)}`),
  getPestReport:    (p) => apiFetch(`/reports/pest${qs(p)}`),
  exportPDF:        (type, p) => apiFetch(`/reports/export/${type}${qs(p)}`),
};

export const activityApi = {
  getAll:           (p) => apiFetch(`/activities${qs(p)}`),
  markAllRead:      () => apiFetch('/activities/read-all', { method: 'PATCH' }),
  markRead:         (id) => apiFetch(`/activities/${id}/read`, { method: 'PATCH' }),
  delete:           (id) => apiFetch(`/activities/${id}`, { method: 'DELETE' }),
};

export default apiFetch;

// ── Weather API (v6) ──────────────────────────────────────────────
export const weatherApi = {
  getCurrent: () => api.get('/weather/current'),
  getHistorical: (params) => api.get('/weather/historical', { params }),
  createAlert: (data) => api.post('/weather/alerts', data),
  deleteAlert: (id) => api.delete(`/weather/alerts/${id}`),
};

// ── Sensors API (v6) ──────────────────────────────────────────────
export const sensorsApi = {
  getAll: (params) => api.get('/sensors', { params }),
  getById: (id) => api.get(`/sensors/${id}`),
  getReadings: (id, params) => api.get(`/sensors/${id}/readings`, { params }),
  create: (data) => api.post('/sensors', data),
  calibrate: (id, data) => api.put(`/sensors/${id}/calibrate`, data),
  remove: (id) => api.delete(`/sensors/${id}`),
};

// ── Teams API (v6) ────────────────────────────────────────────────
export const teamsApi = {
  getAll: (params) => api.get('/teams', { params }),
  getById: (id) => api.get(`/teams/${id}`),
  getPerformance: (id) => api.get(`/teams/${id}/performance`),
  create: (data) => api.post('/teams', data),
  updatePerformance: (id, data) => api.patch(`/teams/${id}/performance`, data),
};

// ── Livestock API (v7) ────────────────────────────────────────────
export const livestockApi = {
  getAll: (params) => api.get('/livestock', { params }),
  getById: (id) => api.get(`/livestock/${id}`),
  getStats: () => api.get('/livestock/stats'),
  create: (data) => api.post('/livestock', data),
  update: (id, data) => api.put(`/livestock/${id}`, data),
  remove: (id) => api.delete(`/livestock/${id}`),
  logVetVisit: (id, data) => api.post(`/livestock/${id}/vet-visit`, data),
  addVaccination: (id, data) => api.post(`/livestock/${id}/vaccination`, data),
  logWeight: (id, data) => api.post(`/livestock/${id}/weight`, data),
};

// ── Supply Chain API (v7) ─────────────────────────────────────────
export const supplyChainApi = {
  getOrders: (params) => api.get('/supply-chain/orders', { params }),
  getStats: () => api.get('/supply-chain/orders/stats'),
  createOrder: (data) => api.post('/supply-chain/orders', data),
  updateStatus: (id, status) => api.patch(`/supply-chain/orders/${id}/status`, { status }),
  deleteOrder: (id) => api.delete(`/supply-chain/orders/${id}`),
};

// ── Compliance API (v7) ───────────────────────────────────────────
export const complianceApi = {
  getAll: (params) => api.get('/compliance', { params }),
  getScore: () => api.get('/compliance/score'),
  create: (data) => api.post('/compliance', data),
  update: (id, data) => api.put(`/compliance/${id}`, data),
  complete: (id) => api.patch(`/compliance/${id}/complete`),
  remove: (id) => api.delete(`/compliance/${id}`),
};

// ── Crop Calendar API (v7) ────────────────────────────────────────
export const cropCalendarApi = {
  getAll: (params) => api.get('/crop-calendar', { params }),
  create: (data) => api.post('/crop-calendar', data),
  update: (id, data) => api.put(`/crop-calendar/${id}`, data),
  complete: (id) => api.patch(`/crop-calendar/${id}/complete`),
  remove: (id) => api.delete(`/crop-calendar/${id}`),
};

// ── AI Advisor API (v8) ───────────────────────────────────────────
export const aiAdvisorApi = {
  getInsights: () => api.get('/ai-advisor'),
  chat: (message, history) => api.post('/ai-advisor/chat', { message, history }),
  dismiss: (id) => api.patch(`/ai-advisor/${id}/dismiss`),
  acknowledge: (id) => api.patch(`/ai-advisor/${id}/acknowledge`),
};

// ── Lab Results API (v8) ──────────────────────────────────────────
export const labResultsApi = {
  getAll: (params) => api.get('/lab-results', { params }),
  getById: (id) => api.get(`/lab-results/${id}`),
  create: (data) => api.post('/lab-results', data),
  update: (id, data) => api.put(`/lab-results/${id}`, data),
  remove: (id) => api.delete(`/lab-results/${id}`),
  getRecommendations: (fieldId) => api.get(`/lab-results/recommendations/${fieldId}`),
};

// ── Forecasting API (v8) ──────────────────────────────────────────
export const forecastingApi = {
  getAll: () => api.get('/forecasting'),
  runModel: (data) => api.post('/forecasting/run', data),
  updateActual: (id, actualYield) => api.patch(`/forecasting/${id}/actual`, { actualYield }),
  remove: (id) => api.delete(`/forecasting/${id}`),
};

// ── Sensor Hub API (v8) ───────────────────────────────────────────
export const sensorHubApi = {
  getAll: (params) => api.get('/sensor-hub', { params }),
  getById: (id) => api.get(`/sensor-hub/${id}`),
  create: (data) => api.post('/sensor-hub', data),
  update: (id, data) => api.put(`/sensor-hub/${id}`, data),
  updateReading: (id, value, batteryLevel) => api.patch(`/sensor-hub/${id}/reading`, { value, batteryLevel }),
  calibrate: (id, data) => api.patch(`/sensor-hub/${id}/calibrate`, data),
  remove: (id) => api.delete(`/sensor-hub/${id}`),
  getStats: () => api.get('/sensor-hub/stats/summary'),
};

// ── Drone Operations API (v9) ─────────────────────────────────────
export const droneApi = {
  getAll: (params) => api.get('/drone-operations', { params }),
  getById: (id) => api.get(`/drone-operations/${id}`),
  create: (data) => api.post('/drone-operations', data),
  update: (id, data) => api.patch(`/drone-operations/${id}`, data),
  launch: (id, data) => api.post(`/drone-operations/${id}/launch`, data),
  complete: (id, data) => api.post(`/drone-operations/${id}/complete`, data),
  remove: (id) => api.delete(`/drone-operations/${id}`),
  getStats: () => api.get('/drone-operations/stats/summary'),
};

// ── Market Intelligence API (v9) ──────────────────────────────────
export const marketIntelApi = {
  getAll: (params) => api.get('/market-intelligence', { params }),
  getById: (id) => api.get(`/market-intelligence/${id}`),
  create: (data) => api.post('/market-intelligence', data),
  update: (id, data) => api.patch(`/market-intelligence/${id}`, data),
  updatePrice: (id, newPrice) => api.patch(`/market-intelligence/${id}/price`, { newPrice }),
  getAlerts: () => api.get('/market-intelligence/alerts/triggered'),
  remove: (id) => api.delete(`/market-intelligence/${id}`),
};

// ── Carbon Credits API (v9) ───────────────────────────────────────
export const carbonApi = {
  getAll: () => api.get('/carbon-credits'),
  getById: (id) => api.get(`/carbon-credits/${id}`),
  create: (data) => api.post('/carbon-credits', data),
  update: (id, data) => api.patch(`/carbon-credits/${id}`, data),
  retire: (id, amount, reason) => api.post(`/carbon-credits/${id}/retire`, { amount, reason }),
  getSummary: () => api.get('/carbon-credits/summary/portfolio'),
  remove: (id) => api.delete(`/carbon-credits/${id}`),
};

// ── Traceability API (v9) ─────────────────────────────────────────
export const traceabilityApi = {
  getAll: (params) => api.get('/traceability', { params }),
  getById: (id) => api.get(`/traceability/${id}`),
  scan: (code) => api.get(`/traceability/scan/${code}`),
  create: (data) => api.post('/traceability', data),
  update: (id, data) => api.patch(`/traceability/${id}`, data),
  addEvent: (id, event) => api.post(`/traceability/${id}/event`, event),
  recall: (id, reason) => api.post(`/traceability/${id}/recall`, { reason }),
  remove: (id) => api.delete(`/traceability/${id}`),
};

// ── Farm Financing API (v9) ───────────────────────────────────────
export const financingApi = {
  getAll: (params) => api.get('/financing', { params }),
  getById: (id) => api.get(`/financing/${id}`),
  create: (data) => api.post('/financing', data),
  update: (id, data) => api.patch(`/financing/${id}`, data),
  logRepayment: (id, amount) => api.post(`/financing/${id}/repayment`, { amount }),
  getSummary: () => api.get('/financing/summary/portfolio'),
  remove: (id) => api.delete(`/financing/${id}`),
};
