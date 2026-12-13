const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  if (!res.ok) {
    let message = `Lỗi ${res.status}`;
    try {
      const data = await res.json();
      message = data.detail || message;
    } catch {
      // ignore json parse error
    }
    throw new Error(message);
  }
  return res.json();
}

export const api = {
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
  exportCsvUrl: (month) =>
    `${API_BASE}/api/transactions/export-csv${month && month !== 'all' ? `?month=${encodeURIComponent(month)}` : ''}`,
  resetDemo: () => request('/api/demo/reset', { method: 'POST' }),
};

export function formatVND(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}
