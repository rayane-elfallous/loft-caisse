import api from './api';

export const clientService = {
  async getClients(params = {}) {
    try {
      const response = await api.get('/clients', { params });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération des clients');
    }
  },

  async getClient(id) {
    try {
      const response = await api.get(`/clients/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération du client');
    }
  },

  async createClient(clientData) {
    try {
      const response = await api.post('/clients', clientData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la création du client');
    }
  },

  async updateClient(id, clientData) {
    try {
      const response = await api.put(`/clients/${id}`, clientData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la mise à jour du client');
    }
  },

  async deleteClient(id) {
    try {
      await api.delete(`/clients/${id}`);
      return { success: true };
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la suppression du client');
    }
  },

  async searchClients(query) {
    try {
      const response = await api.get('/clients/search', { params: { q: query } });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la recherche de clients');
    }
  },

  async getSessionsByClient(clientId) {
    try {
      const response = await api.get(`/clients/${clientId}/sessions`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération des sessions du client');
    }
  }
};