import api from './api';

export const authService = {
  async login(email, password) {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la connexion');
    }
  },

  async logout() {
    try {
      await api.post('/auth/logout');
      return { success: true };
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la déconnexion');
    }
  },

  async getCurrentUser() {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération de l\'utilisateur');
    }
  },

  async refreshToken() {
    try {
      const response = await api.post('/auth/refresh');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors du rafraîchissement du token');
    }
  }
};