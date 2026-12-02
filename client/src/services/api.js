import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export const TAPE_CATEGORIES = [
  'Acrylic Foam Tapes',
  'High-Temp Masking Tapes',
  'Harness & Bundling Cloth Tapes',
  'Double-Sided PET & Transfer Tapes',
  'NVH & Acoustic Foam Tapes',
  'Die-Cut & Trim Mounting Tapes',
  'EMI & Thermal Shielding Tapes',
  'Surface Protection Films',
];

export const inventoryApi = {
  getInventory: (params) => api.get('/inventory', { params }).then((r) => r.data),
  getProductRolls: (productId, params) =>
    api.get(`/inventory/${productId}/rolls`, { params }).then((r) => r.data),
  addStock: (payload) => api.post('/inventory/stock', payload).then((r) => r.data),
  cutTape: (payload) => api.post('/inventory/cut', payload).then((r) => r.data),
  markRollDamaged: (rollId, payload) =>
    api.patch(`/inventory/rolls/${rollId}/damage`, payload).then((r) => r.data),
  adjustRoll: (rollId, payload) =>
    api.patch(`/inventory/rolls/${rollId}/adjust`, payload).then((r) => r.data),
  getHistory: (params) => api.get('/inventory/history', { params }).then((r) => r.data),
};

export const productApi = {
  list: (params) => api.get('/products', { params }).then((r) => r.data),
  create: (payload) => api.post('/products', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/products/${id}`, payload).then((r) => r.data),
  toggle: (id) => api.patch(`/products/${id}/toggle`).then((r) => r.data),
};

export const vendorApi = {
  list: () => api.get('/vendors').then((r) => r.data),
  create: (payload) => api.post('/vendors', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/vendors/${id}`, payload).then((r) => r.data),
  details: (id) => api.get(`/vendors/${id}`).then((r) => r.data),
};

export const adminApi = {
  getDashboard: () => api.get('/admin/dashboard').then((r) => r.data),
};

export const enquiryApi = {
  create: (payload) => api.post('/enquiries', payload).then((r) => r.data),
  list: () => api.get('/enquiries').then((r) => r.data),
};

export default api;
