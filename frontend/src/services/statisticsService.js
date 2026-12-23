import api from './api';

export const statisticsService = {
  // Bilan de `start` (inclus) à `end` (exclu), découpé selon l'heure de cet appareil
  async getReport(start, end) {
    try {
      const response = await api.get('/statistics/report', {
        params: {
          startDate: start.toISOString(),
          endDate: end.toISOString(),
          offset: new Date().getTimezoneOffset()
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Impossible de charger les statistiques');
    }
  },

  async getOverview() {
    try {
      const response = await api.get('/statistics/overview');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Impossible de charger le tableau de bord');
    }
  },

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