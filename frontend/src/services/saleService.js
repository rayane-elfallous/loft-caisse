import api from './api';

export const saleService = {
  async getSales(params = {}) {
    try {
      const response = await api.get('/sales', { params });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération des ventes');
    }
  },

  async getSale(id) {
    try {
      const response = await api.get(`/sales/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération de la vente');
    }
  },

  async createSale(saleData) {
    try {
      const response = await api.post('/sales', saleData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la création de la vente');
    }
  },

  async processRefund(saleId, refundData) {
    try {
      const response = await api.post(`/sales/${saleId}/refund`, refundData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors du remboursement');
    }
  },

  async getSalesHistory(params = {}) {
    try {
      const response = await api.get('/sales/history', { params });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération de l\'historique');
    }
  },

  async getSalesByDateRange(startDate, endDate) {
    try {
      const response = await api.get('/sales/date-range', {
        params: {
          start_date: startDate,
          end_date: endDate
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération des ventes par date');
    }
  }
};