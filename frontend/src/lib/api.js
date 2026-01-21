import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL;

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Merchant API
export const merchantAPI = {
  getProfile: () => api.get('/merchant/profile'),
  updateProfile: (data) => api.put('/merchant/profile', data),
  getBalance: () => api.get('/merchant/balance'),
  createPayout: (data) => api.post('/merchant/payout', data),
  getPayouts: () => api.get('/merchant/payouts'),
};

// Payments API
export const paymentsAPI = {
  create: (data) => api.post('/payments/create', data),
  getAll: () => api.get('/payments'),
  getById: (id) => api.get(`/payments/${id}`),
  complete: (id) => api.post(`/payments/${id}/complete`),
  expire: (id) => api.post(`/payments/${id}/expire`),
};

// Transactions API
export const transactionsAPI = {
  getAll: () => api.get('/transactions'),
};

// API Keys
export const apiKeysAPI = {
  getAll: () => api.get('/apikeys'),
  create: (data) => api.post('/apikeys/create', data),
  delete: (id) => api.delete(`/apikeys/${id}`),
};

// Webhooks API
export const webhooksAPI = {
  getAll: () => api.get('/webhooks'),
  create: (data) => api.post('/webhooks/create', data),
  delete: (id) => api.delete(`/webhooks/${id}`),
  test: () => api.post('/webhooks/test'),
};

// Notifications API
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

// Dashboard API
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

export default api;
