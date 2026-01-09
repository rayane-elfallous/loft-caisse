import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { toast } from 'react-hot-toast';

const StatisticsContext = createContext();

export const useStatistics = () => {
  const context = useContext(StatisticsContext);
  if (!context) {
    throw new Error('useStatistics must be used within a StatisticsProvider');
  }
  return context;
};

export const StatisticsProvider = ({ children }) => {
  const [dailyStats, setDailyStats] = useState(null);
  const [monthlyStats, setMonthlyStats] = useState(null);
  const [sessionAnalytics, setSessionAnalytics] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [clientAnalytics, setClientAnalytics] = useState(null);
  const [summary, setSummary] = useState(null);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [dateRange, setDateRange] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  // Charger les statistiques quotidiennes
  const fetchDailyStats = useCallback(async (date) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.get(`/statistics/daily/${date}`);
      setDailyStats(data.stats);
    } catch (error) {
      console.error('Error fetching daily stats:', error);
      setError(error.message);
      toast.error('Erreur lors du chargement des statistiques quotidiennes');
    } finally {
      setLoading(false);
    }
  }, []);

  // Charger les statistiques mensuelles
  const fetchMonthlyStats = useCallback(async (year, month) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.get(`/statistics/monthly/${year}/${month}`);
      setMonthlyStats(data.stats);
    } catch (error) {
      console.error('Error fetching monthly stats:', error);
      setError(error.message);
      toast.error('Erreur lors du chargement des statistiques mensuelles');
    } finally {
      setLoading(false);
    }
  }, []);

  // Charger l'analyse des sessions
  const fetchSessionAnalytics = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.get('/statistics/sessions', { params: filters });
      setSessionAnalytics(data.analytics);
    } catch (error) {
      console.error('Error fetching session analytics:', error);
      setError(error.message);
      toast.error('Erreur lors du chargement de l\'analyse des sessions');
    } finally {
      setLoading(false);
    }
  }, []);

  // Charger le top des produits
  const fetchTopProducts = useCallback(async (startDate, endDate, limit = 10) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.get('/statistics/products/top', {
        params: { startDate, endDate, limit }
      });
      setTopProducts(data.topProducts);
    } catch (error) {
      console.error('Error fetching top products:', error);
      setError(error.message);
      toast.error('Erreur lors du chargement du top des produits');
    } finally {
      setLoading(false);
    }
  }, []);

  // Charger l'analyse des clients
  const fetchClientAnalytics = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.get('/statistics/clients', { params: filters });
      setClientAnalytics(data.analytics);
    } catch (error) {
      console.error('Error fetching client analytics:', error);
      setError(error.message);
      toast.error('Erreur lors du chargement de l\'analyse des clients');
    } finally {
      setLoading(false);
    }
  }, []);

  // Charger le résumé
  const fetchSummary = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await api.get('/statistics/summary', { params: filters });
      setSummary(data.summary);
    } catch (error) {
      console.error('Error fetching summary:', error);
      setError(error.message);
      toast.error('Erreur lors du chargement du résumé');
    } finally {
      setLoading(false);
    }
  }, []);

  // Charger toutes les statistiques
  const fetchAllStats = useCallback(async (date) => {
    setLoading(true);
    setError(null);
    
    try {
      await Promise.all([
        fetchDailyStats(date),
        fetchSessionAnalytics(),
        fetchTopProducts(date, date, 5),
        fetchClientAnalytics(),
        fetchSummary({ startDate: date, endDate: date })
      ]);
    } catch (error) {
      console.error('Error fetching all stats:', error);
      setError(error.message);
      toast.error('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  }, [fetchDailyStats, fetchSessionAnalytics, fetchTopProducts, fetchClientAnalytics, fetchSummary]);

  // Charger les statistiques pour une période
  const fetchStatsForPeriod = useCallback(async (startDate, endDate) => {
    setLoading(true);
    setError(null);
    
    try {
      await Promise.all([
        fetchSessionAnalytics({ startDate, endDate }),
        fetchTopProducts(startDate, endDate, 10),
        fetchClientAnalytics({ startDate, endDate }),
        fetchSummary({ startDate, endDate })
      ]);
    } catch (error) {
      console.error('Error fetching stats for period:', error);
      setError(error.message);
      toast.error('Erreur lors du chargement des statistiques pour la période');
    } finally {
      setLoading(false);
    }
  }, [fetchSessionAnalytics, fetchTopProducts, fetchClientAnalytics, fetchSummary]);

  // Obtenir les statistiques pour un mois spécifique
  const getMonthlyStats = useCallback((year, month) => {
    return monthlyStats && monthlyStats.month === `${year}-${month.toString().padStart(2, '0')}` 
      ? monthlyStats 
      : null;
  }, [monthlyStats]);

  // Obtenir les meilleures statistiques
  const getBestStats = useCallback(() => {
    if (!monthlyStats || !monthlyStats.days) return null;

    const bestDay = monthlyStats.days.reduce((best, current) => 
      current.totalRevenue > best.totalRevenue ? current : best
    );

    const worstDay = monthlyStats.days.reduce((worst, current) => 
      current.totalRevenue < worst.totalRevenue ? current : worst
    );

    return {
      bestDay,
      worstDay,
      avgDailyRevenue: monthlyStats.avgDailyRevenue,
      totalRevenue: monthlyStats.totalRevenue
    };
  }, [monthlyStats]);

  // Obtenir les statistiques par heure
  const getHourlyStats = useCallback(() => {
    if (!sessionAnalytics || !sessionAnalytics.peakHours) return [];

    return sessionAnalytics.peakHours.map(hour => ({
      hour: hour.hour,
      count: hour.count,
      label: `${hour.hour}:00`
    }));
  }, [sessionAnalytics]);

  // Obtenir les statistiques par type de session
  const getSessionTypeStats = useCallback(() => {
    if (!sessionAnalytics || !sessionAnalytics.revenueByType) return {};

    return sessionAnalytics.revenueByType;
  }, [sessionAnalytics]);

  // Obtenir les statistiques par catégorie
  const getSessionCategoryStats = useCallback(() => {
    if (!sessionAnalytics || !sessionAnalytics.revenueByCategory) return {};

    return sessionAnalytics.revenueByCategory;
  }, [sessionAnalytics]);

  // Obtenir les statistiques de fréquentation
  const getAttendanceStats = useCallback(() => {
    if (!sessionAnalytics) return null;

    return {
      totalSessions: sessionAnalytics.totalSessions,
      activeSessions: sessionAnalytics.activeSessions,
      avgSessionDuration: sessionAnalytics.avgSessionDuration,
      clientFrequency: sessionAnalytics.clientFrequency
    };
  }, [sessionAnalytics]);

  // Obtenir les statistiques de produits
  const getProductStats = useCallback(() => {
    return {
      topProducts,
      totalProducts: topProducts.length,
      totalRevenue: topProducts.reduce((sum, product) => sum + product.totalRevenue, 0),
      avgPrice: topProducts.length > 0 
        ? topProducts.reduce((sum, product) => sum + product.avgPrice, 0) / topProducts.length 
        : 0
    };
  }, [topProducts]);

  // Obtenir les statistiques de clients
  const getClientStats = useCallback(() => {
    if (!clientAnalytics) return null;

    return {
      totalClients: clientAnalytics.totalClients,
      activeClients: clientAnalytics.activeClients,
      avgSessionsPerClient: clientAnalytics.avgSessionsPerClient,
      clientRetention: clientAnalytics.clientRetention,
      clientValue: clientAnalytics.clientValue
    };
  }, [clientAnalytics]);

  // Exporter les statistiques
  const exportStats = useCallback(async (format = 'json') => {
    try {
      // Cette fonction peut être étendue pour exporter vers différents formats
      const exportData = {
        date: new Date().toISOString(),
        dailyStats,
        monthlyStats,
        sessionAnalytics,
        topProducts,
        clientAnalytics,
        summary
      };

      if (format === 'json') {
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `stats_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.success('Statistiques exportées');
      }

      return exportData;
    } catch (error) {
      console.error('Error exporting stats:', error);
      toast.error('Erreur lors de l\'export des statistiques');
      throw error;
    }
  }, [dailyStats, monthlyStats, sessionAnalytics, topProducts, clientAnalytics, summary]);

  // Rafraîchissement automatique
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    fetchAllStats(today);
    
    // Rafraîchir toutes les 5 minutes
    const interval = setInterval(() => {
      fetchAllStats(today);
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [fetchAllStats]);

  const value = {
    // État
    dailyStats,
    monthlyStats,
    sessionAnalytics,
    topProducts,
    clientAnalytics,
    summary,
    loading,
    error,
    dateRange,
    
    // Méthodes de chargement
    fetchDailyStats,
    fetchMonthlyStats,
    fetchSessionAnalytics,
    fetchTopProducts,
    fetchClientAnalytics,
    fetchSummary,
    fetchAllStats,
    fetchStatsForPeriod,
    
    // Getters
    getMonthlyStats,
    getBestStats,
    getHourlyStats,
    getSessionTypeStats,
    getSessionCategoryStats,
    getAttendanceStats,
    getProductStats,
    getClientStats,
    
    // Export
    exportStats,
    
    // Actions
    setDateRange,
    
    // Statistiques calculées
    stats: {
      bestStats: getBestStats(),
      hourlyStats: getHourlyStats(),
      sessionTypeStats: getSessionTypeStats(),
      sessionCategoryStats: getSessionCategoryStats(),
      attendanceStats: getAttendanceStats(),
      productStats: getProductStats(),
      clientStats: getClientStats()
    }
  };

  return (
    <StatisticsContext.Provider value={value}>
      {children}
    </StatisticsContext.Provider>
  );
};

// Hook utilitaire pour les statistiques
export const useStatisticsUtils = () => {
  const { stats, dailyStats, monthlyStats, sessionAnalytics } = useStatistics();

  const calculateGrowthRate = useCallback((current, previous) => {
    if (!previous || previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  }, []);

  const getRevenueTrend = useCallback(() => {
    if (!monthlyStats || !monthlyStats.days) return [];
    
    return monthlyStats.days.map(day => ({
      date: day.date,
      revenue: day.totalRevenue,
      sessions: day.totalSessions,
      sales: day.totalSales
    }));
  }, [monthlyStats]);

  const getPerformanceMetrics = useCallback(() => {
    if (!dailyStats) return null;

    return {
      revenueGrowth: calculateGrowthRate(dailyStats.totalRevenue, dailyStats.previousRevenue),
      sessionGrowth: calculateGrowthRate(dailyStats.totalSessions, dailyStats.previousSessions),
      salesGrowth: calculateGrowthRate(dailyStats.totalSales, dailyStats.previousSales),
      avgTicketGrowth: calculateGrowthRate(dailyStats.avgTicket, dailyStats.previousAvgTicket)
    };
  }, [dailyStats, calculateGrowthRate]);

  const getEfficiencyMetrics = useCallback(() => {
    if (!sessionAnalytics) return null;

    return {
      occupancyRate: sessionAnalytics.activeSessions / sessionAnalytics.totalSessions * 100,
      avgSessionDuration: sessionAnalytics.avgSessionDuration,
      clientRetentionRate: sessionAnalytics.clientFrequency.length > 0 
        ? sessionAnalytics.clientFrequency.filter(c => c.visitCount > 1).length / sessionAnalytics.clientFrequency.length * 100
        : 0
    };
  }, [sessionAnalytics]);

  return {
    calculateGrowthRate,
    getRevenueTrend,
    getPerformanceMetrics,
    getEfficiencyMetrics,
    
    // Métriques
    metrics: {
      performance: getPerformanceMetrics(),
      efficiency: getEfficiencyMetrics()
    }
  };
};

export default StatisticsContext;