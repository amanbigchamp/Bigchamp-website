const BASE_URL = '/api/v1';

export function getAccessToken() {
  return localStorage.getItem('bc_access_token');
}

export function setAuthTokens({ access_token, refresh_token, user }) {
  if (access_token) localStorage.setItem('bc_access_token', access_token);
  if (refresh_token) localStorage.setItem('bc_refresh_token', refresh_token);
  if (user) localStorage.setItem('bc_user', JSON.stringify(user));
}

export function clearAuthTokens() {
  localStorage.removeItem('bc_access_token');
  localStorage.removeItem('bc_refresh_token');
  localStorage.removeItem('bc_user');
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem('bc_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function refreshAccessToken() {
  const refresh_token = localStorage.getItem('bc_refresh_token');
  if (!refresh_token) throw new Error('Session expired');
  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token }),
  });
  if (!res.ok) throw new Error('Refresh failed');
  const data = await res.json();
  if (data.access_token) {
    localStorage.setItem('bc_access_token', data.access_token);
    return data.access_token;
  }
  throw new Error('No access token returned');
}

export async function apiRequest(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const token = getAccessToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res = await fetch(url, { ...options, headers });

  const skipRefresh = ['/auth/login', '/auth/register', '/auth/refresh'].some((p) =>
    path.startsWith(p)
  );

  if (res.status === 401 && !skipRefresh && !options._retried) {
    try {
      const nextToken = await refreshAccessToken();
      res = await fetch(url, {
        ...options,
        _retried: true,
        headers: { ...headers, Authorization: `Bearer ${nextToken}` },
      });
    } catch {
      clearAuthTokens();
    }
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    const detail = data?.detail;
    const message =
      typeof detail === 'string'
        ? detail
        : detail?.reason || detail?.message || data?.message || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const authApi = {
  login: (identifier, password) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),
  register: (payload) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: () => apiRequest('/auth/me'),
  updateProfile: (payload) =>
    apiRequest('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  logout: () =>
    apiRequest('/auth/logout', { method: 'POST' }).catch(() => {}),
};

export const orderApi = {
  createOrder: (payload) =>
    apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMyOrders: () => apiRequest('/orders/my'),
  cancelOrder: (orderRef, reason) =>
    apiRequest(`/orders/my/${orderRef}/cancel`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    }),
};

export const couponApi = {
  validate: (payload) =>
    apiRequest('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const walletApi = {
  getBalance: () => apiRequest('/wallet/me'),
  getSummary: () => apiRequest('/wallet/me'),
  getTransactions: (skip = 0, limit = 100) =>
    apiRequest(`/wallet/me/transactions?skip=${skip}&limit=${limit}`),
};

export const paymentApi = {
  loadRazorpayScript() {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  },
  createPaymentOrder: (orderId) =>
    apiRequest('/payments/create-order', {
      method: 'POST',
      body: JSON.stringify({ order_id: orderId }),
    }),
  verifyPayment: (payload) =>
    apiRequest('/payments/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  cancelPayment: (payload) =>
    apiRequest('/payments/cancel', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const membershipApi = {
  getSettings: () => apiRequest('/membership/settings'),
  getStatus: () => apiRequest('/membership/status'),
  purchase: (payload) =>
    apiRequest('/membership/purchase', {
      method: 'POST',
      body: JSON.stringify(typeof payload === 'string' ? { idempotency_key: payload } : payload),
    }),
  verify: (payload) =>
    apiRequest('/membership/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  cancel: (purchase_id, reason) =>
    apiRequest('/membership/cancel', {
      method: 'POST',
      body: JSON.stringify({ purchase_id, reason }),
    }),
};

export const cookeyApi = {
  getActive: () => apiRequest('/cookey/active'),
  initiate: (round_id) =>
    apiRequest('/cookey/initiate', {
      method: 'POST',
      body: JSON.stringify({ round_id }),
    }),
  verifyPayment: (payload) =>
    apiRequest('/cookey/verify-payment', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMyTickets: () => apiRequest('/cookey/my-tickets'),
};
