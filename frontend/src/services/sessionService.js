import api from './api';

const call = async (request, fallback) => {
  try {
    return (await request).data;
  } catch (error) {
    throw new Error(error.response?.data?.error || fallback);
  }
};

export const sessionService = {
  getRates: () =>
    call(api.get('/sessions/rates'), 'Erreur lors de la récupération des tarifs'),

  getActiveSessions: () =>
    call(api.get('/sessions/active'), 'Erreur lors de la récupération des sessions'),

  getHistory: (startDate, endDate) =>
    call(
      api.get('/sessions/history', {
        params: { startDate: startDate.toISOString(), endDate: endDate.toISOString() }
      }),
      "Erreur lors de la récupération de l'historique"
    ),

  createSession: (clientId, sessionType) =>
    call(api.post('/sessions', { clientId, sessionType }), "Erreur lors de l'ouverture de la session"),

  pauseSession: (id) =>
    call(api.put(`/sessions/${id}/timer`, { action: 'pause' }), 'Erreur lors de la pause'),

  resumeSession: (id) =>
    call(api.put(`/sessions/${id}/timer`, { action: 'resume' }), 'Erreur lors de la reprise'),

  checkoutSession: (id, paymentMethod, amountPaid) =>
    call(
      api.put(`/sessions/${id}/checkout`, { paymentMethod, amountPaid }),
      "Erreur lors de l'encaissement"
    ),

  cancelSession: (id) =>
    call(api.delete(`/sessions/${id}`), "Erreur lors de l'annulation")
};
