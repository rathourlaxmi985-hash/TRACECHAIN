const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const TOKEN_KEY = 'tracechain_jwt_token';

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage failures
  }
}

export async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const err = new Error(data?.message || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const authApi = {
  register: (payload) =>
    apiRequest('/api/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) =>
    apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  me: () => apiRequest('/api/auth/me'),
  logout: () => apiRequest('/api/auth/logout', { method: 'POST' }),
};

export const productsApi = {
  list: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.set('search', params.search);
    if (params.status && params.status !== 'All Products') searchParams.set('status', params.status);
    if (params.category) searchParams.set('category', params.category);
    const qs = searchParams.toString();
    return apiRequest(`/api/products${qs ? `?${qs}` : ''}`);
  },
  register: (payload) =>
    apiRequest('/api/products/register', { method: 'POST', body: JSON.stringify(payload) }),
  getById: (productId) => apiRequest(`/api/products/${encodeURIComponent(productId)}`),
  update: (productId, payload) =>
    apiRequest(`/api/products/${encodeURIComponent(productId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (productId) =>
    apiRequest(`/api/products/${encodeURIComponent(productId)}`, { method: 'DELETE' }),
};

export const shipmentsApi = {
  list: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.status) searchParams.set('status', params.status);
    if (params.productId) searchParams.set('productId', params.productId);
    const qs = searchParams.toString();
    return apiRequest(`/api/shipments${qs ? `?${qs}` : ''}`);
  },
  getByProductId: (productId) => apiRequest(`/api/shipments/${encodeURIComponent(productId)}`),
  create: (payload) =>
    apiRequest('/api/shipments', { method: 'POST', body: JSON.stringify(payload) }),
  update: (shipmentId, payload) =>
    apiRequest(`/api/shipments/${encodeURIComponent(shipmentId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};

export const historyApi = {
  listAll: () => apiRequest('/api/history'),
  getByProductId: (productId) => apiRequest(`/api/history/${encodeURIComponent(productId)}`),
};

export const verifyApi = {
  verify: (productId) => apiRequest(`/api/verify/${encodeURIComponent(productId)}`),
};

export const dashboardApi = {
  stats: () => apiRequest('/api/dashboard/stats'),
};

export const healthApi = {
  check: () => apiRequest('/api/health'),
};
