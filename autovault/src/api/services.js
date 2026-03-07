import api from './axios';

/* ── AUTH / USERS ── */
export const authAPI = {
  register: data => api.post('/api/users/register', data),
  login:    data => api.post('/api/users/login', data),
  getProfile: () => api.get('/api/users/profile'),
  updateProfile: data => api.put('/api/users/profile', data),
  getUserById: id => api.get(`/api/users/${id}`),
  // Admin
  getAllUsers: () => api.get('/api/users/admin/all'),
  getUsersByRole: role => api.get(`/api/users/admin/role/${role}`),
  adminUpdateUser: (id, data) => api.put(`/api/users/admin/${id}`, data),
  deleteUser: id => api.delete(`/api/users/admin/${id}`),
  activateUser: id => api.patch(`/api/users/admin/${id}/activate`),
  deactivateUser: id => api.patch(`/api/users/admin/${id}/deactivate`),
};

/* ── VEHICLES ── */
export const vehicleAPI = {
  getAll:       (page=0,size=12,sortBy='createdAt',sortDir='desc') => api.get(`/api/vehicles/all?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`),
  getAvailable: (page=0,size=12) => api.get(`/api/vehicles/available?page=${page}&size=${size}`),
  getById:      id => api.get(`/api/vehicles/${id}`),
  getByVin:     vin => api.get(`/api/vehicles/vin/${vin}`),
  search:       (keyword,page=0,size=12) => api.get(`/api/vehicles/search?keyword=${keyword}&page=${page}&size=${size}`),
  filter:       (params) => api.get('/api/vehicles/filter', { params }),
  getByStatus:  status => api.get(`/api/vehicles/status/${status}`),
  // Admin
  add:          data => api.post('/api/vehicles', data),
  update:       (id,data) => api.put(`/api/vehicles/${id}`, data),
  updateStatus: (id,status) => api.patch(`/api/vehicles/${id}/status`, { status }),
  delete:       id => api.delete(`/api/vehicles/${id}`),
};

/* ── CART ── */
export const cartAPI = {
  getCart:          () => api.get('/api/cart'),
  addToCart:        vehicleId => api.post('/api/cart', { vehicleId }),
  removeFromCart:   vehicleId => api.delete(`/api/cart/${vehicleId}`),
  clearCart:        () => api.delete('/api/cart/clear'),
  getWishlist:      () => api.get('/api/cart/wishlist'),
  addToWishlist:    vehicleId => api.post('/api/cart/wishlist', { vehicleId }),
  removeFromWishlist: vehicleId => api.delete(`/api/cart/wishlist/${vehicleId}`),
  clearWishlist:    () => api.delete('/api/cart/wishlist/clear'),
  moveToCart:       vehicleId => api.post(`/api/cart/wishlist/${vehicleId}/move-to-cart`),
  getSummary:       () => api.get('/api/cart/summary'),
};

/* ── ORDERS ── */
export const orderAPI = {
  place:       data => api.post('/api/orders', data),
  getMyOrders: (page=0,size=10) => api.get(`/api/orders/my-orders?page=${page}&size=${size}`),
  getMyOrderById: id => api.get(`/api/orders/my-orders/${id}`),
  cancelMyOrder:  id => api.patch(`/api/orders/my-orders/${id}/cancel`),
  getById:     id => api.get(`/api/orders/${id}`),
  getByNumber: num => api.get(`/api/orders/number/${num}`),
  // Sales / Admin
  getAll:      (page=0,size=15,sortBy='createdAt',sortDir='desc') => api.get(`/api/orders/all?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`),
  getSummary:  () => api.get('/api/orders/summary'),
  search:      (keyword,page=0,size=15) => api.get(`/api/orders/search?keyword=${keyword}&page=${page}&size=${size}`),
  getByStatus: (status,page=0,size=15) => api.get(`/api/orders/status/${status}?page=${page}&size=${size}`),
  updateStatus: (id,data) => api.patch(`/api/orders/${id}/status`, data),
};

/* ── SERVICE REQUESTS ── */
export const serviceAPI = {
  submit:      data => api.post('/api/service-requests', data),
  getMyRequests:   (page=0,size=10) => api.get(`/api/service-requests/my-requests?page=${page}&size=${size}`),
  getMyRequestById: id => api.get(`/api/service-requests/my-requests/${id}`),
  cancelMyRequest:  id => api.patch(`/api/service-requests/my-requests/${id}/cancel`),
  getById:     id => api.get(`/api/service-requests/${id}`),
  // Technician
  getAssigned:   (page=0,size=10) => api.get(`/api/service-requests/assigned?page=${page}&size=${size}`),
  getUnassigned: (page=0,size=10) => api.get(`/api/service-requests/unassigned?page=${page}&size=${size}`),
  selfAssign:    id => api.patch(`/api/service-requests/${id}/self-assign`),
  updateStatus:  (id,data) => api.patch(`/api/service-requests/${id}/status`, data),
  // Admin
  getAll:     (page=0,size=15) => api.get(`/api/service-requests/all?page=${page}&size=${size}`),
  getSummary: () => api.get('/api/service-requests/summary'),
  search:     (keyword,page=0,size=15) => api.get(`/api/service-requests/search?keyword=${keyword}&page=${page}&size=${size}`),
  getByStatus:(status,page=0,size=15) => api.get(`/api/service-requests/status/${status}?page=${page}&size=${size}`),
  assign:     (id,data) => api.patch(`/api/service-requests/${id}/assign`, data),
};


/* ── FORGOT PASSWORD ── */
export const forgotPasswordAPI = {
  sendOtp:      email    => api.post('/api/users/forgot-password/send-otp',  { email }),
  verifyOtp:    (email, otp) => api.post('/api/users/forgot-password/verify-otp', { email, otp }),
  resetPassword:(email, otp, newPassword) => api.post('/api/users/forgot-password/reset', { email, otp, newPassword }),
};