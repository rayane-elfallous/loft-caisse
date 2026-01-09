const { Op } = require('sequelize');
const { Session, Sale, Product, Client } = require('../models');
const logger = require('../utils/logger');

class StatisticService {
  /**
   * Statistiques quotidiennes
   * @param {Date|string} date - Date à analyser
   * @returns {Promise<Object>} Statistiques quotidiennes
   */
  async getDailyStats(date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    try {
      const [
        dailySales,
        dailySessions,
        activeSessions,
        totalRevenue,
        sessionRevenue,
        productRevenue
      ] = await Promise.all([
        Sale.count({
          where: {
            created_at: {
              [Op.between]: [startOfDay, endOfDay]
            }
          }
        }),
        Session.count({
          where: {
            created_at: {
              [Op.between]: [startOfDay, endOfDay]
            },
            status: 'completed'
          }
        }),
        Session.count({
          where: {
            status: {
              [Op.in]: ['active', 'paused']
            }
          }
        }),
        this.calculateDailyRevenue(startOfDay, endOfDay),
        this.calculateSessionRevenue(startOfDay, endOfDay),
        this.calculateProductRevenue(startOfDay, endOfDay)
      ]);

      return {
        date: date,
        totalSales: dailySales,
        totalSessions: dailySessions,
        activeSessions: activeSessions,
        totalRevenue: parseFloat(totalRevenue),
        sessionRevenue: parseFloat(sessionRevenue),
        productRevenue: parseFloat(productRevenue),
        avgTicket: dailySales > 0 ? totalRevenue / dailySales : 0
      };
    } catch (error) {
      logger.error('Erreur lors du calcul des stats quotidiennes:', error);
      throw error;
    }
  }

  /**
   * Statistiques mensuelles
   * @param {number} month - Mois (1-12)
   * @param {number} year - Année
   * @returns {Promise<Object>} Statistiques mensuelles
   */
  async getMonthlyStats(month, year) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    const dailyStats = [];
    const daysInMonth = endDate.getDate();

    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(year, month - 1, day);
      try {
        const stats = await this.getDailyStats(currentDate);
        dailyStats.push(stats);
      } catch (error) {
        logger.warn(`Impossible de calculer les stats pour le ${currentDate.toISOString()}`);
        dailyStats.push({
          date: currentDate,
          totalSales: 0,
          totalSessions: 0,
          activeSessions: 0,
          totalRevenue: 0,
          sessionRevenue: 0,
          productRevenue: 0,
          avgTicket: 0
        });
      }
    }

    const totalRevenue = dailyStats.reduce((sum, day) => sum + day.totalRevenue, 0);
    const totalSessions = dailyStats.reduce((sum, day) => sum + day.totalSessions, 0);
    const totalSales = dailyStats.reduce((sum, day) => sum + day.totalSales, 0);

    return {
      month: `${year}-${month.toString().padStart(2, '0')}`,
      days: dailyStats,
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      totalSessions,
      totalSales,
      avgDailyRevenue: parseFloat((totalRevenue / daysInMonth).toFixed(2)),
      bestDay: this.findBestDay(dailyStats),
      worstDay: this.findWorstDay(dailyStats)
    };
  }

  /**
   * Analyse des sessions
   * @param {Object} filters - Filtres de recherche
   * @returns {Promise<Object>} Analyse des sessions
   */
  async getSessionAnalytics(filters = {}) {
    const where = this.buildSessionFilters(filters);

    try {
      const sessions = await Session.findAll({
        where,
        include: [{ model: Client, as: 'client' }]
      });

      const analytics = {
        totalSessions: sessions.length,
        activeSessions: sessions.filter(s => s.status === 'active').length,
        pausedSessions: sessions.filter(s => s.status === 'paused').length,
        completedSessions: sessions.filter(s => s.status === 'completed').length,
        revenueByType: this.groupBy(sessions, 'session_type'),
        revenueByCategory: this.groupBy(sessions, 'session_category'),
        avgSessionDuration: this.calculateAvgDuration(sessions),
        peakHours: this.calculatePeakHours(sessions),
        clientFrequency: this.calculateClientFrequency(sessions)
      };

      return analytics;
    } catch (error) {
      logger.error('Erreur lors de l\'analyse des sessions:', error);
      throw error;
    }
  }

  /**
   * Top produits
   * @param {Date} startDate - Date de début
   * @param {Date} endDate - Date de fin
   * @param {number} limit - Limite de résultats
   * @returns {Promise<Array>} Top produits
   */
  async getTopProducts(startDate, endDate, limit = 10) {
    try {
      const sales = await Sale.findAll({
        where: {
          created_at: {
            [Op.between]: [startDate, endDate]
          },
          sale_type: 'product'
        },
        include: [{
          model: Product,
          through: { attributes: ['quantity'] },
          as: 'products'
        }]
      });

      const productStats = new Map();

      sales.forEach(sale => {
        sale.products.forEach(product => {
          if (!productStats.has(product.id)) {
            productStats.set(product.id, {
              ...product.toJSON(),
              totalSold: 0,
              totalRevenue: 0,
              totalQuantity: 0
            });
          }

          const stats = productStats.get(product.id);
          stats.totalSold += 1;
          // Correction: accéder aux données de jointure via SaleItem
          const saleItem = sale.sale_items?.find(si => si.product_id === product.id);
          const quantity = saleItem ? saleItem.quantity : 1;
          stats.totalQuantity += quantity;
          stats.totalRevenue += product.price * quantity;
        });
      });

      return Array.from(productStats.values())
        .sort((a, b) => b.totalRevenue - a.totalRevenue)
        .slice(0, limit)
        .map(product => ({
          ...product,
          avgPrice: product.totalRevenue / product.totalQuantity
        }));
    } catch (error) {
      logger.error('Erreur lors du calcul du top produits:', error);
      throw error;
    }
  }

  /**
   * Analyse des clients
   * @param {Object} filters - Filtres de recherche
   * @returns {Promise<Object>} Analyse des clients
   */
  async getClientAnalytics(filters = {}) {
    try {
      const clients = await Client.findAll({
        where: { is_active: true },
        include: [{
          model: Session,
          as: 'sessions',
          where: filters,
          required: false
        }]
      });

      const analytics = {
        totalClients: clients.length,
        activeClients: clients.filter(c => c.sessions.length > 0).length,
        avgSessionsPerClient: clients.length > 0 
          ? clients.reduce((sum, c) => sum + c.sessions.length, 0) / clients.length 
          : 0,
        clientRetention: this.calculateClientRetention(clients),
        clientValue: this.calculateClientValue(clients)
      };

      return analytics;
    } catch (error) {
      logger.error('Erreur lors de l\'analyse des clients:', error);
      throw error;
    }
  }

  // Méthodes auxiliaires

  /**
   * Calcul du CA quotidien
   */
  async calculateDailyRevenue(startOfDay, endOfDay) {
    const [sessionRevenue, productRevenue] = await Promise.all([
      this.calculateSessionRevenue(startOfDay, endOfDay),
      this.calculateProductRevenue(startOfDay, endOfDay)
    ]);
    return sessionRevenue + productRevenue;
  }

  /**
   * Calcul du CA sessions
   */
  async calculateSessionRevenue(startOfDay, endOfDay) {
    const sessions = await Session.sum('amount_due', {
      where: {
        end_time: {
          [Op.between]: [startOfDay, endOfDay]
        },
        status: 'completed'
      }
    });
    return sessions || 0;
  }

  /**
   * Calcul du CA produits
   */
  async calculateProductRevenue(startOfDay, endOfDay) {
    const sales = await Sale.sum('amount', {
      where: {
        created_at: {
          [Op.between]: [startOfDay, endOfDay]
        },
        sale_type: 'product'
      }
    });
    return sales || 0;
  }

  /**
   * Construction des filtres pour les sessions
   */
  buildSessionFilters(filters) {
    const where = {};
    
    if (filters.clientId) {
      where.client_id = filters.clientId;
    }
    
    if (filters.sessionType) {
      where.session_type = filters.sessionType;
    }
    
    if (filters.sessionCategory) {
      where.session_category = filters.sessionCategory;
    }
    
    if (filters.status) {
      where.status = filters.status;
    }
    
    if (filters.startDate && filters.endDate) {
      where.created_at = {
        [Op.between]: [filters.startDate, filters.endDate]
      };
    }

    return where;
  }

  /**
   * Grouper par attribut
   */
  groupBy(array, key) {
    return array.reduce((groups, item) => {
      const group = item[key];
      if (!groups[group]) {
        groups[group] = [];
      }
      groups[group].push(item);
      return groups;
    }, {});
  }

  /**
   * Calcul de la durée moyenne
   */
  calculateAvgDuration(sessions) {
    const completedSessions = sessions.filter(s => s.status === 'completed');
    if (completedSessions.length === 0) return 0;

    const totalDuration = completedSessions.reduce((sum, session) => {
      return sum + (session.total_duration || 0);
    }, 0);

    return totalDuration / completedSessions.length;
  }

  /**
   * Calcul des heures de pointe
   */
  calculatePeakHours(sessions) {
    const hourCounts = new Array(24).fill(0);
    
    sessions.forEach(session => {
      const hour = new Date(session.start_time).getHours();
      hourCounts[hour]++;
    });

    return hourCounts.map((count, hour) => ({ hour, count }));
  }

  /**
   * Fréquence des clients
   */
  calculateClientFrequency(sessions) {
    const clientCounts = {};
    sessions.forEach(session => {
      const clientId = session.client_id;
      clientCounts[clientId] = (clientCounts[clientId] || 0) + 1;
    });

    return Object.entries(clientCounts).map(([clientId, count]) => ({
      clientId: parseInt(clientId),
      visitCount: count
    })).sort((a, b) => b.visitCount - a.visitCount);
  }

  /**
   * Calcul de la rétention client
   */
  calculateClientRetention(clients) {
    const retention = {
      oneTime: 0,
      repeat: 0,
      loyal: 0
    };

    clients.forEach(client => {
      const sessionCount = client.sessions.length;
      if (sessionCount === 1) retention.oneTime++;
      else if (sessionCount >= 2 && sessionCount <= 5) retention.repeat++;
      else if (sessionCount > 5) retention.loyal++;
    });

    return retention;
  }

  /**
   * Calcul de la valeur client
   */
  calculateClientValue(clients) {
    return clients.map(client => ({
      clientId: client.id,
      clientName: client.name,
      totalSessions: client.sessions.length,
      totalSpent: client.sessions.reduce((sum, session) => sum + (session.amount_due || 0), 0),
      avgSessionValue: client.sessions.length > 0 
        ? client.sessions.reduce((sum, session) => sum + (session.amount_due || 0), 0) / client.sessions.length 
        : 0
    })).sort((a, b) => b.totalSpent - a.totalSpent);
  }

  /**
   * Jour le plus rentable
   */
  findBestDay(dailyStats) {
    return dailyStats.reduce((best, current) => 
      current.totalRevenue > best.totalRevenue ? current : best
    );
  }

  /**
   * Jour le moins rentable
   */
  findWorstDay(dailyStats) {
    return dailyStats.reduce((worst, current) => 
      current.totalRevenue < worst.totalRevenue ? current : worst
    );
  }
}

module.exports = new StatisticService();
