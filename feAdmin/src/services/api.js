const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('admin_token');

const req = async (path, opts = {}) => {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...opts,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Server error');
  return data;
};

export const adminApi = {
  login:    (body) => req('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe:    ()     => req('/auth/me'),
  getStats: ()     => req('/admin/stats'),

  // Orders
  getOrders:       (p) => req('/admin/orders?' + new URLSearchParams(p || {})),
  updateOrderStatus: (id, body) => req(`/admin/orders/${id}/status`, { method: 'PUT', body: JSON.stringify(body) }),

  // Products
  getProducts: (p) => req('/products?' + new URLSearchParams(p || {})),
  createProduct:   (body) => req('/products', { method: 'POST', body: JSON.stringify(body) }),
  updateProduct:   (id, body) => req(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteProduct:   (id) => req(`/products/${id}`, { method: 'DELETE' }),

  // Categories
  getCategories:   ()     => req('/categories'),
  createCategory:  (body) => req('/categories', { method: 'POST', body: JSON.stringify(body) }),
  updateCategory:  (id, b) => req(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(b) }),
  deleteCategory:  (id)   => req(`/categories/${id}`, { method: 'DELETE' }),

  // Suppliers
  getSuppliers:    ()     => req('/suppliers'),
  createSupplier:  (body) => req('/suppliers', { method: 'POST', body: JSON.stringify(body) }),
  updateSupplier:  (id, b) => req(`/suppliers/${id}`, { method: 'PUT', body: JSON.stringify(b) }),
  deleteSupplier:  (id)   => req(`/suppliers/${id}`, { method: 'DELETE' }),

  // Users
  getUsers:        (p)    => req('/users?' + new URLSearchParams(p || {})),
  updateUserStatus:(id, status) => req(`/users/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),

  // Reviews
  getPendingReviews: () => req('/admin/reviews/pending'),
  approveReview:   (id) => req(`/reviews/${id}/approve`, { method: 'PUT' }),
  deleteReview:    (id) => req(`/reviews/${id}`, { method: 'DELETE' }),

  // Vouchers
  getVouchers:     () => req('/vouchers'),
  createVoucher:   (body) => req('/vouchers', { method: 'POST', body: JSON.stringify(body) }),
  deleteVoucher:   (id)   => req(`/vouchers/${id}`, { method: 'DELETE' }),

  // Loyalty
  getLoyaltyAccounts: () => req('/loyalty'),
  getLoyaltyPolicy:   () => req('/loyalty/policy'),
  updateLoyaltyPolicy:(body) => req('/loyalty/policy', { method: 'PUT', body: JSON.stringify(body) }),
};

export const formatPrice = (p) => new Intl.NumberFormat('vi-VN', { style:'currency', currency:'VND' }).format(p);
export const formatDate  = (d) => d ? new Date(d).toLocaleDateString('vi-VN') : '—';
