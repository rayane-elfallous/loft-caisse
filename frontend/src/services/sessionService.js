import api from './api';

export const sessionService = {
  async getSessions(params = {}) {
    try {
      const response = await api.get('/sessions', { params });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération des sessions');
    }
  },

  async getSession(id) {
    try {
      const response = await api.get(`/sessions/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération de la session');
    }
  },

  async createSession(sessionData) {
    try {
      const response = await api.post('/sessions', sessionData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la création de la session');
    }
  },

  async updateSession(id, sessionData) {
    try {
      const response = await api.put(`/sessions/${id}`, sessionData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la mise à jour de la session');
    }
  },

  async deleteSession(id) {
    try {
      await api.delete(`/sessions/${id}`);
      return { success: true };
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la suppression de la session');
    }
  },

  async pauseSession(id) {
    try {
      const response = await api.patch(`/sessions/${id}/pause`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la pause de la session');
    }
  },

  async resumeSession(id) {
    try {
      const response = await api.patch(`/sessions/${id}/resume`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la reprise de la session');
    }
  },

  async checkoutSession(id, paymentData) {
    try {
      const response = await api.post(`/sessions/${id}/checkout`, paymentData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors du checkout de la session');
    }
  },

  async getActiveSessions() {
    try {
      const response = await api.get('/sessions/active');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération des sessions actives');
    }
  },

  async getSessionsByDateRange(startDate, endDate) {
    try {
      const response = await api.get('/sessions/date-range', {
        params: {
          start_date: startDate,
          end_date: endDate
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Erreur lors de la récupération des sessions par date');
    }
  }
};