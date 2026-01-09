import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useTimer } from '../hooks/useTimer';
import { toast } from 'react-hot-toast';

const SessionContext = createContext();

export const useSessionContext = () => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSessionContext must be used within a SessionProvider');
  }
  return context;
};

export const SessionProvider = ({ children }) => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTimers, setActiveTimers] = useState(new Map());

  // Charger les sessions
  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.get('/sessions/active');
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
    setLoading(true);
    setError(null);
    
    try {
      const result = await api.post('/sessions', sessionData);
      toast.success('Session créée avec succès');
      await fetchSessions();
      return result;
    } catch (error) {
      console.error('Error creating session:', error);
      setError(error.message);
      toast.error(error.response?.data?.error || 'Erreur lors de la création de la session');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchSessions]);

  // Mettre à jour le timer d'une session
  const updateSessionTimer = useCallback(async (sessionId, action) => {
    try {
      const result = await api.patch(`/sessions/${sessionId}/timer`, { action });
      
      // Mettre à jour localement
      setSessions(prev => prev.map(session => 
        session.id === sessionId 
          ? { ...session, ...result.session }
          : session
      ));

      // Gérer le timer local
      setActiveTimers(prev => {
        const newTimers = new Map(prev);
        const currentTimer = newTimers.get(sessionId);
        
        if (action === 'pause') {
          newTimers.set(sessionId, { 
            ...currentTimer, 
            isRunning: false,
            pausedAt: Date.now()
          });
        } else if (action === 'resume') {
          newTimers.set(sessionId, { 
            ...currentTimer, 
            isRunning: true,
            totalPausedTime: currentTimer.totalPausedTime + (Date.now() - (currentTimer.pausedAt || Date.now()))
          });
        } else if (action === 'start') {
          newTimers.set(sessionId, {
            isRunning: true,
            startTime: Date.now(),
            totalPausedTime: 0,
            pausedAt: null
          });
        }

        return newTimers;
      });

      return result;
    } catch (error) {
      console.error('Error updating session timer:', error);
      toast.error('Erreur lors de la mise à jour du timer');
      throw error;
    }
  }, []);

  // Checkout d'une session
  const checkoutSession = useCallback(async (sessionId, paymentData) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await api.post(`/sessions/${sessionId}/checkout`, paymentData);
      toast.success('Session clôturée avec succès');
      await fetchSessions();
      
      // Arrêter le timer
      setActiveTimers(prev => {
        const newTimers = new Map(prev);
        newTimers.delete(sessionId);
        return newTimers;
      });

      return result;
    } catch (error) {
      console.error('Error checking out session:', error);
      setError(error.message);
      toast.error(error.response?.data?.error || 'Erreur lors du checkout');
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchSessions]);

  // Mettre à jour une session
  const updateSession = useCallback(async (sessionId, updateData) => {
    try {
      const result = await api.patch(`/sessions/${sessionId}`, updateData);
      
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
      await api.delete(`/sessions/${sessionId}`);
      setSessions(prev => prev.filter(session => session.id !== sessionId));
      setActiveTimers(prev => {
        const newTimers = new Map(prev);
        newTimers.delete(sessionId);
        return newTimers;
      });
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
      const data = await api.get('/sessions/history', { params: filters });
      return data.sessions || [];
    } catch (error) {
      console.error('Error fetching session history:', error);
      toast.error('Erreur lors du chargement de l\'historique');
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Gérer les timers locaux
  const startLocalTimer = useCallback((sessionId, initialDuration = 0) => {
    setActiveTimers(prev => {
      const newTimers = new Map(prev);
      newTimers.set(sessionId, {
        isRunning: true,
        startTime: Date.now() - initialDuration,
        totalPausedTime: 0,
        pausedAt: null,
        duration: initialDuration
      });
      return newTimers;
    });
  }, []);

  const pauseLocalTimer = useCallback((sessionId) => {
    setActiveTimers(prev => {
      const newTimers = new Map(prev);
      const timer = newTimers.get(sessionId);
      if (timer) {
        newTimers.set(sessionId, {
          ...timer,
          isRunning: false,
          pausedAt: Date.now()
        });
      }
      return newTimers;
    });
  }, []);

  const resumeLocalTimer = useCallback((sessionId) => {
    setActiveTimers(prev => {
      const newTimers = new Map(prev);
      const timer = newTimers.get(sessionId);
      if (timer) {
        newTimers.set(sessionId, {
          ...timer,
          isRunning: true,
          totalPausedTime: timer.totalPausedTime + (Date.now() - (timer.pausedAt || Date.now())),
          pausedAt: null
        });
      }
      return newTimers;
    });
  }, []);

  const stopLocalTimer = useCallback((sessionId) => {
    setActiveTimers(prev => {
      const newTimers = new Map(prev);
      newTimers.delete(sessionId);
      return newTimers;
    });
  }, []);

  // Rafraîchissement automatique
  useEffect(() => {
    fetchSessions();
    
    // Rafraîchir toutes les 30 secondes
    const interval = setInterval(fetchSessions, 30000);
    return () => clearInterval(interval);
  }, [fetchSessions]);

  // Mettre à jour les timers locaux
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTimers(prev => {
        const newTimers = new Map(prev);
        
        newTimers.forEach((timer, sessionId) => {
          if (timer.isRunning && timer.startTime) {
            const now = Date.now();
            const elapsed = now - timer.startTime - timer.totalPausedTime;
            
            newTimers.set(sessionId, {
              ...timer,
              duration: elapsed
            });
          }
        });
        
        return newTimers;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const value = {
    // État
    sessions,
    loading,
    error,
    activeTimers,
    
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
    
    // Timer local
    startLocalTimer,
    pauseLocalTimer,
    resumeLocalTimer,
    stopLocalTimer,
    
    // État global
    hasActiveSessions: getActiveSessions().length > 0,
    hasPausedSessions: getPausedSessions().length > 0
  };

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  );
};

// Hook utilitaire pour les sessions
export const useSessionUtils = () => {
  const { sessions, activeSessions, pausedSessions, completedSessions } = useSessionContext();

  const getSessionStats = useCallback(() => {
    const totalSessions = sessions.length;
    const activeCount = activeSessions.length;
    const pausedCount = pausedSessions.length;
    const completedCount = completedSessions.length;
    
    const totalRevenue = sessions.reduce((sum, session) => sum + (session.amountDue || 0), 0);
    const paidRevenue = sessions.reduce((sum, session) => sum + (session.amountPaid || 0), 0);
    const pendingRevenue = totalRevenue - paidRevenue;

    const avgSessionDuration = activeSessions.length > 0 
      ? activeSessions.reduce((sum, session) => sum + (session.duration || 0), 0) / activeSessions.length 
      : 0;

    return {
      totalSessions,
      activeCount,
      pausedCount,
      completedCount,
      totalRevenue,
      paidRevenue,
      pendingRevenue,
      avgSessionDuration,
      occupancyRate: totalSessions > 0 ? (activeCount / totalSessions) * 100 : 0
    };
  }, [sessions, activeSessions, pausedSessions, completedSessions]);

  const getSessionByClient = useCallback((clientId) => {
    return sessions.filter(session => session.clientId === clientId);
  }, [sessions]);

  const getSessionsByType = useCallback((sessionType) => {
    return sessions.filter(session => session.sessionType === sessionType);
  }, [sessions]);

  const getSessionsByCategory = useCallback((category) => {
    return sessions.filter(session => session.sessionCategory === category);
  }, [sessions]);

  const getRevenueByType = useCallback(() => {
    const revenueByType = {
      half_day: { regular: 0, premium: 0, count: 0 },
      full_day: { regular: 0, premium: 0, count: 0 }
    };

    sessions.forEach(session => {
      const type = session.sessionType;
      const category = session.sessionCategory;
      const revenue = session.amountDue || 0;
      
      revenueByType[type][category] += revenue;
      revenueByType[type].count++;
    });

    return revenueByType;
  }, [sessions]);

  return {
    getSessionStats,
    getSessionByClient,
    getSessionsByType,
    getSessionsByCategory,
    getRevenueByType,
    
    // Statistiques
    stats: getSessionStats()
  };
};

export default SessionContext;