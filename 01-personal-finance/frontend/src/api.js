const API_BASE = import.meta.env.VITE_API_URL || '';
const TOKEN_KEY = 'soquy_access_token';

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

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Không kết nối được máy chủ. Vui lòng kiểm tra Backend (cổng 8000) đang chạy.');
  }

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

  // User Finance
  getCategories: () => request('/api/categories'),
  getSummary: (fundType, period = 'month', refDate = '') => {
    const qs = new URLSearchParams({ fund_type: fundType, period });
    if (refDate) qs.set('ref_date', refDate);
    return request(`/api/analytics/summary?${qs.toString()}`);
  },
  getMonthlyCashflow: (fundType, period = 'month', refDate = '') => {
    const qs = new URLSearchParams({ fund_type: fundType, period });
    if (refDate) qs.set('ref_date', refDate);
    return request(`/api/analytics/monthly?${qs.toString()}`);
  },
  getCategoryBreakdown: (fundType, period = 'month', refDate = '') => {
    const qs = new URLSearchParams({ fund_type: fundType, period });
    if (refDate) qs.set('ref_date', refDate);
    return request(`/api/analytics/categories?${qs.toString()}`);
  },
  getTransactions: (params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== 'all') qs.set(k, v);
    });
    return request(`/api/transactions?${qs.toString()}`);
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
  updateBudget: (fund_type, category, monthly_limit) =>
    request('/api/budgets', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fund_type, category, monthly_limit }),
    }),
  importCsv: async (fundType, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request(`/api/transactions/import-csv?fund_type=${encodeURIComponent(fundType)}`, {
      method: 'POST',
      body: formData,
    });
  },
  exportCsvUrl: (fundType, month) => {
    const qs = new URLSearchParams({ fund_type: fundType });
    if (month && month !== 'all') qs.set('month', month);
    const token = getToken();
    if (token) qs.set('token', token);
    return `${API_BASE}/api/transactions/export-csv?${qs.toString()}`;
  },
  resetDemo: () => request('/api/demo/reset', { method: 'POST' }),

  // Rewards & Daily Check-in
  getRewardsStatus: () => request('/api/rewards/status'),
  dailyCheckin: () => request('/api/rewards/checkin', { method: 'POST' }),
  claimMission: (missionKey) =>
    request(`/api/rewards/missions/${encodeURIComponent(missionKey)}/claim`, {
      method: 'POST',
    }),
  unlockBadge: (badgeKey) =>
    request(`/api/rewards/badges/${encodeURIComponent(badgeKey)}/unlock`, {
      method: 'POST',
    }),

  // Couple Linking
  getCoupleStatus: () => request('/api/couple/status'),
  createCoupleInvite: (partner_email = '') =>
    request('/api/couple/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ partner_email: partner_email || null }),
    }),
  joinCouple: (invite_code) =>
    request('/api/couple/join', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invite_code }),
    }),
  declineCoupleInvite: (groupId) =>
    request(`/api/couple/decline/${groupId}`, { method: 'POST' }),
  unlinkCouple: () => request('/api/couple/unlink', { method: 'POST' }),

  // Contact
  submitContact: (payload) =>
    request('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  // Admin Only
  getAdminOverview: () => request('/api/admin/overview'),
  retrainAdminMl: () => request('/api/admin/ml/retrain', { method: 'POST' }),
  updateUserRole: (userId, role) =>
    request(`/api/admin/users/${userId}/role`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    }),
};

export function formatVND(amount) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

export function parseAmountInput(raw) {
  const digits = String(raw ?? '').replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

export function formatAmountInput(raw) {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('vi-VN');
}
