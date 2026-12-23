const { Op, fn, col } = require('sequelize');
const { Session, Sale, SaleItem, Product, Client, Refund } = require('../models');
const logger = require('../utils/logger');

const DAY = 24 * 60 * 60 * 1000;
const roundMoney = (value) => Math.round(value * 100) / 100;

class StatisticService {
  /**
   * Bilan d'une période : totaux, détail par jour, heures et produits
   * Le total est ce qui est réellement resté en caisse : ventes moins remboursements,
   * chaque remboursement étant compté le jour où il est fait.
   * @param {Date} startDate - Début (inclus)
   * @param {Date} endDate - Fin (exclue)
   * @param {number} offset - Décalage horaire de l'appareil en minutes (getTimezoneOffset)
   */
  async getReport(startDate, endDate, offset = 0) {
    const previousStart = new Date(startDate - (endDate - startDate));
    const [current, previous, topProducts] = await Promise.all([
      this.getMovements(startDate, endDate),
      this.getMovements(previousStart, startDate),
      this.getTopProducts(startDate, endDate, 5)
    ]);

    // Heure affichée sur l'appareil, lue ensuite avec les fonctions UTC
    const local = (date) => new Date(new Date(date).getTime() - offset * 60000);
    const dayKey = (date) => local(date).toISOString().slice(0, 10);

    const days = new Map();
    for (let time = startDate.getTime(); time < endDate.getTime(); time += DAY) {
      days.set(dayKey(time), { date: dayKey(time), sessions: 0, products: 0, sales: 0 });
    }
    const hours = Array.from({ length: 24 }, (_, hour) => ({ hour, sales: 0 }));
    const totals = { sessions: 0, products: 0, cash: 0, card: 0, refunds: 0, sales: 0, sessionCount: 0 };

    for (const { amount, type, method, date, refund, counted } of current) {
      const kind = type === 'session' ? 'sessions' : 'products';
      const day = days.get(dayKey(date));
      totals[kind] += amount;
      totals[method] += amount;
      if (day) day[kind] += amount;
      if (refund) {
        totals.refunds -= amount;
      } else if (counted) {
        totals.sales += 1;
        if (type === 'session') totals.sessionCount += 1;
        if (day) day.sales += 1;
        hours[local(date).getUTCHours()].sales += 1;
      }
    }

    const revenue = totals.sessions + totals.products;
    const money = ['sessions', 'products', 'cash', 'card', 'refunds'];
    money.forEach(key => { totals[key] = roundMoney(totals[key]); });

    return {
      totals: {
        ...totals,
        revenue: roundMoney(revenue),
        averageSale: totals.sales > 0 ? roundMoney(revenue / totals.sales) : 0
      },
      previousRevenue: roundMoney(previous.reduce((sum, movement) => sum + movement.amount, 0)),
      days: [...days.values()].map(day => ({
        ...day,
        sessions: roundMoney(day.sessions),
        products: roundMoney(day.products),
        revenue: roundMoney(day.sessions + day.products)
      })),
      hours,
      topProducts
    };
  }

  /**
   * Entrées (ventes) et sorties (remboursements) de caisse sur une période
   */
  async getMovements(startDate, endDate) {
    const period = { [Op.gte]: startDate, [Op.lt]: endDate };
    const [sales, refunds] = await Promise.all([
      Sale.findAll({
        attributes: ['amount', 'sale_type', 'payment_method', 'status', 'created_at'],
        where: { created_at: period },
        raw: true
      }),
      Refund.findAll({
        attributes: ['amount', 'refund_date'],
        where: { refund_date: period },
        include: [{ model: Sale, as: 'sale', attributes: ['sale_type', 'payment_method'] }]
      })
    ]);

    return [
      ...sales.map(sale => ({
        amount: Number(sale.amount),
        type: sale.sale_type,
        method: sale.payment_method,
        date: sale.created_at,
        // Une vente annulée reste dans la caisse (son remboursement aussi) mais n'est plus une vente
        counted: sale.status !== 'cancelled'
      })),
      ...refunds.map(refund => ({
        amount: -Number(refund.amount),
        type: refund.sale.sale_type,
        method: refund.sale.payment_method,
        date: refund.refund_date,
        refund: true
      }))
    ];
  }

  /**
   * Ce qu'il faut voir en ouvrant la caisse
   */
  async getOverview() {
    const [activeSessions, lowStock, recent] = await Promise.all([
      Session.count({ where: { status: { [Op.in]: ['active', 'paused'] } } }),
      Product.findAll({
        attributes: ['id', 'name', 'stock'],
        where: { is_available: true, stock: { [Op.lt]: 10 } },
        order: [['stock', 'ASC'], ['name', 'ASC']]
      }),
      Sale.findAll({
        include: [
          { model: Client, as: 'client', attributes: ['name'] },
          { model: Session, as: 'session', attributes: ['session_type'] },
          { model: Refund, as: 'refunds', attributes: ['amount'] },
          {
            model: SaleItem,
            as: 'sale_items',
            attributes: ['quantity'],
            include: [{ model: Product, as: 'product', attributes: ['name'] }]
          }
        ],
        order: [['created_at', 'DESC'], ['id', 'DESC']],
        limit: 6
      })
    ]);

    return {
      activeSessions,
      lowStock,
      recentSales: recent.map(sale => ({
        id: sale.id,
        type: sale.sale_type,
        date: sale.get('created_at') || sale.createdAt,
        amount: Number(sale.amount),
        refunded: roundMoney(sale.refunds.reduce((sum, refund) => sum + Number(refund.amount), 0)),
        paymentMethod: sale.payment_method,
        client: sale.client?.name || null,
        sessionType: sale.session?.session_type || null,
        items: sale.sale_items.map(item => ({ name: item.product.name, quantity: item.quantity }))
      }))
    };
  }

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
    // Prix du jour de la vente (unit_price), pas le prix actuel du produit
    const quantity = fn('SUM', col('SaleItem.quantity'));
    const revenue = fn('SUM', col('SaleItem.total_price'));
    const rows = await SaleItem.findAll({
      attributes: ['product_id', [quantity, 'quantity'], [revenue, 'revenue']],
      include: [
        {
          model: Sale,
          as: 'sale',
          attributes: [],
          where: { status: 'completed', created_at: { [Op.gte]: startDate, [Op.lt]: endDate } }
        },
        { model: Product, as: 'product', attributes: ['name', 'category'] }
      ],
      group: ['SaleItem.product_id', 'product.id'],
      order: [[quantity, 'DESC'], [revenue, 'DESC']],
      limit,
      subQuery: false,
      raw: true,
      nest: true
    });

    return rows.map(row => ({
      id: row.product_id,
      name: row.product.name,
      category: row.product.category,
      quantity: Number(row.quantity),
      revenue: Number(row.revenue)
    }));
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
    return (sessions || 0) - await this.calculateRefunds('session', startOfDay, endOfDay);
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
    return (sales || 0) - await this.calculateRefunds('product', startOfDay, endOfDay);
  }

  /**
   * Total remboursé sur la période, par type de vente
   */
  async calculateRefunds(saleType, startOfDay, endOfDay) {
    const refunds = await Refund.findAll({
      where: { refund_date: { [Op.between]: [startOfDay, endOfDay] } },
      include: [{ model: Sale, as: 'sale', attributes: [], where: { sale_type: saleType } }]
    });
    return refunds.reduce((sum, refund) => sum + Number(refund.amount), 0);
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
      totalSpent: client.sessions.reduce((sum, session) => sum + Number(session.amount_due || 0), 0),
      avgSessionValue: client.sessions.length > 0 
        ? client.sessions.reduce((sum, session) => sum + Number(session.amount_due || 0), 0) / client.sessions.length 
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
