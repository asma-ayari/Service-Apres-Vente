import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token à chaque requête
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs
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

// ==================== AUTH ====================
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
};

// ==================== CLIENT INFO ====================
export const clientInfoAPI = {
  create: (data) => api.post('/clientinfo', data),
  getMyInfo: () => api.get('/clientinfo/my-info'),
  update: (data) => api.put('/clientinfo', data),
};

// ==================== ARTICLES ====================
export const articlesAPI = {
  getAll: () => api.get('/articles'),
  getById: (id) => api.get(`/articles/${id}`),
  getByCategory: (category) => api.get(`/articles/category/${category}`),
  getCategories: () => api.get('/articles/categories'),
  create: (data) => api.post('/articles', data),
  update: (id, data) => api.put(`/articles/${id}`, data),
  delete: (id) => api.delete(`/articles/${id}`),
};

// ==================== CLIENT ARTICLES ====================
export const clientArticlesAPI = {
  add: (clientId, data) => api.post(`/clientarticles/client/${clientId}`, data),
  getByClient: (clientId) => api.get(`/clientarticles/client/${clientId}`),
  getById: (id) => api.get(`/clientarticles/${id}`),
  delete: (id, clientId) => api.delete(`/clientarticles/${id}/client/${clientId}`),
};

// ==================== RECLAMATIONS ====================
export const reclamationsAPI = {
  create: (data) => api.post('/reclamations', data),
  getMyReclamations: () => api.get('/reclamations/my-reclamations'),
  getAll: () => api.get('/reclamations'),
  getById: (id) => api.get(`/reclamations/${id}`),
  getByStatus: (status) => api.get(`/reclamations/status/${status}`),
  updateStatus: (id, data) => api.put(`/reclamations/${id}/status`, data),
  delete: (id) => api.delete(`/reclamations/${id}`),
};

// ==================== INTERVENTIONS ====================
export const interventionsAPI = {
  create: (data) => api.post('/interventions', data),
  getAll: () => api.get('/interventions'),
  getById: (id) => api.get(`/interventions/${id}`),
  getByClient: (clientId) => api.get(`/interventions/client/${clientId}`),
  getByTechnician: (technicianId) => api.get(`/interventions/technician/${technicianId}`),
  getByStatus: (status) => api.get(`/interventions/status/${status}`),
  update: (id, data) => api.put(`/interventions/${id}`, data),
  updateStatus: (id, data) => api.put(`/interventions/${id}/status`, data),
  delete: (id) => api.delete(`/interventions/${id}`),
};

// ==================== INVOICES ====================
export const invoicesAPI = {
  create: (data) => api.post('/invoices', data),
  getAll: () => api.get('/invoices'),
  getById: (id) => api.get(`/invoices/${id}`),
  getByIntervention: (interventionId) => api.get(`/invoices/intervention/${interventionId}`),
  updateStatus: (id, data) => api.put(`/invoices/${id}/status`, data),
};

export default api;