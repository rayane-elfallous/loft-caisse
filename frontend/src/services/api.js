import axios from 'axios';

// Configuration de base pour l'API
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token JWT aux requêtes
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

// Intercepteur pour gérer les erreurs d'authentification
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      // Token expiré ou invalide
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Produits et ventes : chaque méthode renvoie directement le corps de la réponse
const body = (request) => request.then((response) => response.data);

export const productAPI = {
  getAll: (filters = {}) => {
    // L'API refuse les filtres vides
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ''));
    return body(api.get('/products', { params }));
  },
  getById: (id) => body(api.get(`/products/${id}`)),
  getCategories: () => body(api.get('/products/categories')),
  getStats: () => body(api.get('/products/stats')),
  search: (query) => body(api.get(`/products/search/${encodeURIComponent(query)}`)),
  create: (data) => body(api.post('/products', data)),
  update: (id, data) => body(api.put(`/products/${id}`, data)),
  delete: (id) => body(api.delete(`/products/${id}`)),
  setAvailable: (id, isAvailable) => body(api.put(`/products/${id}/toggle`, { isAvailable })),
  updateStock: (id, quantity) => body(api.put(`/products/${id}/stock`, { quantity })),
};

export const saleAPI = {
  createPOS: (sale) => body(api.post('/sales/pos', sale)),
};

export default api;