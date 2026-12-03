const API_BASE = '/api';

async function request(path, options = {}) {
  const { token, body, isFormData = false, ...rest } = options;
  const headers = { ...(options.headers || {}) };
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  // Storefront
  getMeta: () => request('/store/meta'),
  getProducts: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '' && v !== null)
    ).toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },
  getProduct: (id) => request(`/products/${id}`),
  addReview: (id, body, token) => request(`/products/${id}/reviews`, { method: 'POST', body, token }),

  // Auth (User ID + Password & Registration)
  registerUser: (body) => request('/auth/register', { method: 'POST', body }),
  loginUserAccount: (body) => request('/auth/login', { method: 'POST', body }),
  forgotPassword: (body) => request('/auth/forgot-password', { method: 'POST', body }),
  getProfile: (token) => request('/auth/me', { token }),
  updateProfile: (body, token) => request('/auth/profile', { method: 'PUT', body, token }),
  getCart: (token) => request('/auth/cart', { token }),
  saveCart: (items, token) => request('/auth/cart', { method: 'PUT', body: { items }, token }),

  // Coupons & Gateways & Orders & Shipping
  validateCoupon: (body) => request('/coupons/validate', { method: 'POST', body }),
  checkIndiaPincode: (pincode, cod = false) =>
    request(`/shipping/serviceability?pincode=${encodeURIComponent(pincode)}&cod=${cod ? '1' : '0'}`),
  getGateways: (region) => request(`/orders/gateways?region=${encodeURIComponent(region)}`),
  createRazorpayOrder: (body, token) =>
    request('/orders/razorpay/create-order', { method: 'POST', body, token }),
  verifyRazorpayPayment: (body, token) =>
    request('/orders/razorpay/verify', { method: 'POST', body, token }),
  createStripeSession: (body, token) =>
    request('/orders/stripe/create-session', { method: 'POST', body, token }),
  verifyStripeSession: (body, token) =>
    request('/orders/stripe/verify', { method: 'POST', body, token }),
  createOrder: (body, token) => request('/orders', { method: 'POST', body, token }),
  getMyOrders: (token) => request('/orders', { token }),
  getOrderDetail: (id, token) => request(`/orders/${id}`, { token }),
  requestReturn: (id, body, token) => request(`/orders/${id}/return`, { method: 'POST', body, token }),

  // Contact
  submitContact: (body) => request('/contact', { method: 'POST', body }),

  // Admin
  adminLogin: (body) => request('/admin/login', { method: 'POST', body }),
  adminUpdateAccount: (body, token) => request('/admin/account', { method: 'PUT', body, token }),
  adminDashboard: (token) => request('/admin/dashboard', { token }),
  adminUploadImages: (formData, token) =>
    request('/admin/upload', { method: 'POST', body: formData, isFormData: true, token }),
  adminGetProducts: (token) => request('/admin/products', { token }),
  adminCreateProduct: (body, token) => request('/admin/products', { method: 'POST', body, token }),
  adminUpdateProduct: (id, body, token) => request(`/admin/products/${id}`, { method: 'PUT', body, token }),
  adminDeleteProduct: (id, token) => request(`/admin/products/${id}`, { method: 'DELETE', token }),
  adminCreateCategory: (body, token) => request('/admin/categories', { method: 'POST', body, token }),
  adminUpdateCategory: (id, body, token) => request(`/admin/categories/${id}`, { method: 'PUT', body, token }),
  adminDeleteCategory: (id, token) => request(`/admin/categories/${id}`, { method: 'DELETE', token }),
  adminGetOrders: (params, token) => {
    const qs = new URLSearchParams(params || {}).toString();
    return request(`/admin/orders${qs ? `?${qs}` : ''}`, { token });
  },
  adminUpdateOrderStatus: (id, body, token) =>
    request(`/admin/orders/${id}/status`, { method: 'PUT', body, token }),
  adminBookIndiaShipment: (id, token) =>
    request(`/admin/orders/${id}/book-india-shipment`, { method: 'POST', token }),
  adminUpdateReturnStatus: (id, body, token) =>
    request(`/admin/orders/${id}/return`, { method: 'PUT', body, token }),
  adminGetCoupons: (token) => request('/admin/coupons', { token }),
  adminCreateCoupon: (body, token) => request('/admin/coupons', { method: 'POST', body, token }),
  adminUpdateCoupon: (id, body, token) => request(`/admin/coupons/${id}`, { method: 'PUT', body, token }),
  adminDeleteCoupon: (id, token) => request(`/admin/coupons/${id}`, { method: 'DELETE', token }),
  adminGetContacts: (token) => request('/admin/contacts', { token }),
  adminUpdateContact: (id, body, token) => request(`/admin/contacts/${id}`, { method: 'PUT', body, token }),
  adminDeleteContact: (id, token) => request(`/admin/contacts/${id}`, { method: 'DELETE', token }),
};
