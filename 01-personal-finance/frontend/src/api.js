const API_BASE = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'finpulse_access_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Lỗi ${res.status}`;
    try {
      const data = await res.json();
      message = data.detail || message;
    } catch {
      // ignore json parse error
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export const api = {
  // Auth
  register: (payload) =>
    request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  getMe: () => request('/api/auth/me'),

  // Finance & ML
  getCategories: () => request('/api/categories'),
  getSummary: (month) =>
    request(`/api/analytics/summary${month && month !== 'all' ? `?month=${encodeURIComponent(month)}` : ''}`),
  getMonthlyCashflow: () => request('/api/analytics/monthly'),
  getCategoryBreakdown: (month) =>
    request(`/api/analytics/categories${month && month !== 'all' ? `?month=${encodeURIComponent(month)}` : ''}`),
  getTransactions: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== 'all') qs.set(k, v);
    });
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request(`/api/transactions${suffix}`);
  },
  createTransaction: (payload) =>
    request('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  deleteTransaction: (id) =>
    request(`/api/transactions/${id}`, { method: 'DELETE' }),
  predictCategory: (description, type = 'expense') =>
    request('/api/ml/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description, type }),
    }),
  getMlMetrics: () => request('/api/ml/metrics'),
  retrainMl: () => request('/api/ml/retrain', { method: 'POST' }),
  updateBudget: (category, monthly_limit) =>
    request('/api/budgets', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, monthly_limit }),
    }),
  importCsv: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request('/api/transactions/import-csv', {
      method: 'POST',
      body: formData,
    });
  },
  exportCsvUrl: (month) => {
    const qs = new URLSearchParams();
    if (month && month !== 'all') qs.set('month', month);
    const token = getToken();
    if (token) qs.set('token', token);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return `${API_BASE}/api/transactions/export-csv${suffix}`;
  },
  resetDemo: () => request('/api/demo/reset', { method: 'POST' }),
};

export function formatVND(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}
