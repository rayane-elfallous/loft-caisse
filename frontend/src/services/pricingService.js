import api from './api';

export const pricingService = {
  async calculateSessionPrice(sessionData) {
    try {
      const response = await api.post('/pricing/calculate', sessionData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors du calcul du prix');
    }
  },

  async getSessionRates() {
    try {
      const response = await api.get('/pricing/rates');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération des tarifs');
    }
  },

  async updateRates(ratesData) {
    try {
      const response = await api.put('/pricing/rates', ratesData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la mise à jour des tarifs');
    }
  }
};