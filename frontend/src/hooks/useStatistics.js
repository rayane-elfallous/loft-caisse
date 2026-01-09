import { useState, useCallback } from 'react';
import { statisticsService } from '../services/statisticsService';

export const useStatistics = () => {
  const [stats, setStats] = useState({
    overview: null,
    sessions: null,
    sales: null,
    products: null,
    last_updated: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [dateRange, setDateRange] = useState({
    start: null,
    end: null
  });
  const [timeRange, setTimeRange] = useState('today');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = {
        start_date: dateRange.start,
        end_date: dateRange.end,
        time_range: timeRange
      };

      const data = await statisticsService.getStatistics(params);
      setStats(data);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching statistics:', err);
    } finally {
      setLoading(false);
    }
  }, [dateRange, timeRange]);

  const exportData = useCallback(async (format = 'csv') => {
    try {
      const params = {
        start_date: dateRange.start,
        end_date: dateRange.end,
        time_range: timeRange,
        format
      };

      const response = await statisticsService.exportData(params);
      
      // Create download link
      const blob = new Blob([response], { type: format === 'csv' ? 'text/csv' : 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `statistics_${new Date().toISOString().slice(0, 10)}.${format}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      throw new Error('Erreur lors de l\'exportation des données');
    }
  }, [dateRange, timeRange]);

  const refreshData = useCallback(async () => {
    await fetchStats();
  }, [fetchStats]);

  return {
    stats,
    loading,
    error,
    fetchStats,
    exportData,
    refreshData,
    dateRange,
    setDateRange,
    timeRange,
    setTimeRange
  };
};