import { useState, useEffect, useCallback } from 'react';
import { sessionAPI } from '../services/api';
import { useTimer } from './useTimer';
import { toast } from 'react-hot-toast';

/**
 * Hook personnalisé pour gérer les sessions
 * @param {Object} options - Options de configuration
 * @returns {Object} État et méthodes des sessions
 */
export const useSessions = (options = {}) => {
  const {
    autoRefresh = true,
    refreshInterval = 30000, // 30 secondes
    enableRealTime = true
  } = options;

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeSession, setActiveSession] = useState(null);

  // Timer pour les sessions actives
  const [timers, setTimers] = useState(new Map());

  // Charger les sessions
  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await sessionAPI.getActive();
      setSessions(data.sessions || []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
      setError(error.message);
      toast.error('Erreur lors du chargement des sessions');
    } finally {
      setLoading(false);
    }
  }, []);

  // Créer une nouvelle session
  const createSession = useCallback(async (sessionData) => {
    try {
      setLoading(true);
      const result = await sessionAPI.create(sessionData);
      toast.success('Session créée avec succès');
      await fetchSessions();
      return result;
    } catch (error) {
      console.error('Error creating session:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la création de la session');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchSessions]);

  // Mettre à jour le timer d'une session
  const updateSessionTimer = useCallback(async (sessionId, action) => {
    try {
      const result = await sessionAPI.updateTimer(sessionId, action);
      
      // Mettre à jour localement
      setSessions(prev => prev.map(session => 
        session.id === sessionId 
          ? { ...session, ...result.session }
          : session
      ));

      // Gérer le timer local
      if (action === 'pause') {
        setTimers(prev => {
          const newTimers = new Map(prev);
          newTimers.set(sessionId, { ...newTimers.get(sessionId), isPaused: true });
          return newTimers;
        });
      } else if (action === 'resume') {
        setTimers(prev => {
          const newTimers = new Map(prev);
          newTimers.set(sessionId, { ...newTimers.get(sessionId), isPaused: false });
          return newTimers;
        });
      }

      return result;
    } catch (error) {
      console.error('Error updating session timer:', error);
      toast.error('Erreur lors de la mise à jour du timer');
      throw error;
    }
  }, []);

  // Checkout d'une session
  const checkoutSession = useCallback(async (sessionId, paymentData) => {
    try {
      setLoading(true);
      const result = await sessionAPI.checkout(sessionId, paymentData);
      toast.success('Session clôturée avec succès');
      await fetchSessions();
      return result;
    } catch (error) {
      console.error('Error checking out session:', error);
      toast.error(error.response?.data?.error || 'Erreur lors du checkout');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchSessions]);

  // Mettre à jour une session
  const updateSession = useCallback(async (sessionId, updateData) => {
    try {
      const result = await sessionAPI.update(sessionId, updateData);
      
      setSessions(prev => prev.map(session => 
        session.id === sessionId 
          ? { ...session, ...result.session }
          : session
      ));

      return result;
    } catch (error) {
      console.error('Error updating session:', error);
      toast.error('Erreur lors de la mise à jour de la session');
      throw error;
    }
  }, []);

  // Supprimer une session
  const deleteSession = useCallback(async (sessionId) => {
    try {
      await sessionAPI.delete(sessionId);
      setSessions(prev => prev.filter(session => session.id !== sessionId));
      toast.success('Session supprimée');
    } catch (error) {
      console.error('Error deleting session:', error);
      toast.error('Erreur lors de la suppression de la session');
      throw error;
    }
  }, []);

  // Obtenir une session par ID
  const getSessionById = useCallback((sessionId) => {
    return sessions.find(session => session.id === sessionId);
  }, [sessions]);

  // Obtenir les sessions par statut
  const getSessionsByStatus = useCallback((status) => {
    return sessions.filter(session => session.status === status);
  }, [sessions]);

  // Obtenir les sessions actives
  const getActiveSessions = useCallback(() => {
    return getSessionsByStatus('active');
  }, [getSessionsByStatus]);

  // Obtenir les sessions en pause
  const getPausedSessions = useCallback(() => {
    return getSessionsByStatus('paused');
  }, [getSessionsByStatus]);

  // Obtenir les sessions complétées
  const getCompletedSessions = useCallback(() => {
    return getSessionsByStatus('completed');
  }, [getSessionsByStatus]);

  // Compter les sessions par statut
  const getSessionCounts = useCallback(() => {
    return {
      active: getActiveSessions().length,
      paused: getPausedSessions().length,
      completed: getCompletedSessions().length,
      total: sessions.length
    };
  }, [getActiveSessions, getPausedSessions, getCompletedSessions, sessions.length]);

  // Calculer le CA total des sessions actives
  const getActiveRevenue = useCallback(() => {
    return getActiveSessions().reduce((sum, session) => sum + (session.amountDue || 0), 0);
  }, [getActiveSessions]);

  // Charger l'historique des sessions
  const fetchSessionHistory = useCallback(async (filters = {}) => {
    try {
      setLoading(true);
      const data = await sessionAPI.getHistory(filters);
      return data.sessions || [];
    } catch (error) {
      console.error('Error fetching session history:', error);
      toast.error('Erreur lors du chargement de l\'historique');
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // S'abonner aux mises à jour en temps réel (à implémenter avec WebSocket)
  const subscribeToUpdates = useCallback(() => {
    if (!enableRealTime) return;

    // À implémenter avec WebSocket
    // const ws = new WebSocket('ws://localhost:3001');
    // ws.onmessage = (event) => {
    //   const data = JSON.parse(event.data);
    //   if (data.type === 'session_update') {
    //     setSessions(prev => prev.map(session => 
    //       session.id === data.session.id 
    //         ? { ...session, ...data.session }
    //         : session
    //     ));
    //   }
    // };
  }, [enableRealTime]);

  // Rafraîchissement automatique
  useEffect(() => {
    fetchSessions();
    
    if (autoRefresh) {
      const interval = setInterval(fetchSessions, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [fetchSessions, autoRefresh, refreshInterval]);

  // S'abonner aux mises à jour
  useEffect(() => {
    subscribeToUpdates();
  }, [subscribeToUpdates]);

  return {
    // État
    sessions,
    loading,
    error,
    activeSession,
    
    // Sessions actives
    activeSessions: getActiveSessions(),
    pausedSessions: getPausedSessions(),
    completedSessions: getCompletedSessions(),
    
    // Compteurs
    sessionCounts: getSessionCounts(),
    activeRevenue: getActiveRevenue(),
    
    // Méthodes
    fetchSessions,
    createSession,
    updateSessionTimer,
    checkoutSession,
    updateSession,
    deleteSession,
    fetchSessionHistory,
    
    // Getters
    getSessionById,
    getSessionsByStatus,
    getActiveSessions,
    getPausedSessions,
    getCompletedSessions,
    getSessionCounts,
    getActiveRevenue,
    
    // Actions rapides
    pauseSession: (sessionId) => updateSessionTimer(sessionId, 'pause'),
    resumeSession: (sessionId) => updateSessionTimer(sessionId, 'resume'),
    startSession: (sessionId) => updateSessionTimer(sessionId, 'start'),
    
    // État global
    hasActiveSessions: getActiveSessions().length > 0,
    hasPausedSessions: getPausedSessions().length > 0
  };
};

/**
 * Hook pour gérer une session spécifique
 */
export const useSession = (sessionId) => {
  const { 
    sessions, 
    updateSessionTimer, 
    checkoutSession, 
    updateSession,
    getSessionById,
    loading 
  } = useSessions();

  const session = getSessionById(sessionId);

  // Timer pour la session spécifique
  const timer = useTimer(session?.duration || 0, session?.status === 'active');

  // Mettre à jour le timer local quand la session change
  useEffect(() => {
    if (session) {
      timer.updateDuration(session.duration || 0);
      if (session.status === 'active') {
        timer.start();
      } else {
        timer.stop();
      }
    }
  }, [session, timer]);

  const handleTimerAction = useCallback(async (action) => {
    try {
      const result = await updateSessionTimer(sessionId, action);
      timer[action]();
      return result;
    } catch (error) {
      throw error;
    }
  }, [updateSessionTimer, sessionId, timer]);

  const handleCheckout = useCallback(async (paymentData) => {
    try {
      const result = await checkoutSession(sessionId, paymentData);
      timer.stop();
      return result;
    } catch (error) {
      throw error;
    }
  }, [checkoutSession, sessionId, timer]);

  return {
    session,
    timer,
    loading,
    
    // Actions
    pause: () => handleTimerAction('pause'),
    resume: () => handleTimerAction('resume'),
    start: () => handleTimerAction('start'),
    checkout: handleCheckout,
    update: updateSession,
    
    // État
    isActive: session?.status === 'active',
    isPaused: session?.status === 'paused',
    isCompleted: session?.status === 'completed',
    
    // Données formatées
    formattedDuration: timer.formattedTimeHMS,
    amountDue: session?.amountDue || 0,
    clientName: session?.client?.name || 'Inconnu'
  };
};

/**
 * Hook pour gérer les statistiques de sessions
 */
export const useSessionStats = () => {
  const { sessions, loading } = useSessions();
  
  const calculateStats = useCallback(() => {
    const totalSessions = sessions.length;
    const activeSessions = sessions.filter(s => s.status === 'active').length;
    const pausedSessions = sessions.filter(s => s.status === 'paused').length;
    const completedSessions = sessions.filter(s => s.status === 'completed').length;
    
    const totalRevenue = sessions.reduce((sum, session) => sum + (session.amountDue || 0), 0);
    const paidRevenue = sessions.reduce((sum, session) => sum + (session.amountPaid || 0), 0);
    const pendingRevenue = totalRevenue - paidRevenue;

    return {
      totalSessions,
      activeSessions,
      pausedSessions,
      completedSessions,
      totalRevenue,
      paidRevenue,
      pendingRevenue,
      avgSessionValue: totalSessions > 0 ? totalRevenue / totalSessions : 0
    };
  }, [sessions]);

  const stats = calculateStats();

  return {
    stats,
    loading,
    calculateStats
  };
};