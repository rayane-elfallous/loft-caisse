import api from './api';

export const statisticsService = {
  async getStatistics(params = {}) {
    try {
      const response = await api.get('/statistics', { params });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération des statistiques');
    }
  },

  async exportData(params = {}) {
    try {
      const response = await api.get('/statistics/export', { 
        params,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de l\'exportation des données');
    }
  },

  async getRealTimeStats() {
    try {
      const response = await api.get('/statistics/realtime');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération des stats en temps réel');
    }
  }
};