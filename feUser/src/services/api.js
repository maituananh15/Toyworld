const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// ── Helper ────────────────────────────────────────────────────
const getToken = () => localStorage.getItem('tw_token');

const request = async (path, options = {}) => {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Lỗi máy chủ');
  return data;
};

// ── Auth ──────────────────────────────────────────────────────
export const authApi = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login:    (body) => request('/auth/login',    { method: 'POST', body: JSON.stringify(body) }),
  getMe:    ()     => request('/auth/me'),
};

// ── Products ──────────────────────────────────────────────────
export const productApi = {
  getAll:  (params = {}) => request('/products?' + new URLSearchParams(params)),
  getById: (id)          => request(`/products/${id}`),
};

// ── Categories ────────────────────────────────────────────────
export const categoryApi = {
  getAll: () => request('/categories'),
};

// ── Cart ──────────────────────────────────────────────────────
export const cartApi = {
  get:    ()     => request('/cart'),
  add:    (body) => request('/cart/add',    { method: 'POST', body: JSON.stringify(body) }),
  update: (body) => request('/cart/update', { method: 'PUT',  body: JSON.stringify(body) }),
  remove: (variantId) => request(`/cart/item/${variantId}`, { method: 'DELETE' }),
  clear:  ()     => request('/cart/clear',  { method: 'DELETE' }),
};

// ── Orders ────────────────────────────────────────────────────
export const orderApi = {
  create:  (body)   => request('/orders',           { method: 'POST', body: JSON.stringify(body) }),
  getMy:   (params) => request('/orders/my?' + new URLSearchParams(params || {})),
  getById: (id)     => request(`/orders/${id}`),
  cancel:  (id, reason) => request(`/orders/${id}/cancel`, { method: 'PUT', body: JSON.stringify({ reason }) }),
};

// ── Reviews ───────────────────────────────────────────────────
export const reviewApi = {
  getByProduct: (productId) => request(`/reviews/product/${productId}`),
  create: (body) => request('/reviews', { method: 'POST', body: JSON.stringify(body) }),
};

// ── Vouchers ──────────────────────────────────────────────────
export const voucherApi = {
  check: (code) => request('/vouchers/check', { method: 'POST', body: JSON.stringify({ code }) }),
};

// ── User / Profile ────────────────────────────────────────────
export const userApi = {
  getProfile:     ()     => request('/users/profile'),
  updateProfile:  (body) => request('/users/profile', { method: 'PUT', body: JSON.stringify(body) }),
  getAddresses:   ()     => request('/users/addresses'),
  addAddress:     (body) => request('/users/addresses',     { method: 'POST', body: JSON.stringify(body) }),
  updateAddress:  (id, body) => request(`/users/addresses/${id}`, { method: 'PUT',  body: JSON.stringify(body) }),
  deleteAddress:  (id)   => request(`/users/addresses/${id}`,     { method: 'DELETE' }),
};

// ── Loyalty ───────────────────────────────────────────────────
export const loyaltyApi = {
  getMy:   () => request('/loyalty/my'),
  getPolicy: () => request('/loyalty/policy'),
};

export const formatPrice = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
