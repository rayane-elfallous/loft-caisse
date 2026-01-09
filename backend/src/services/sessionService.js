const { Session, Client, User } = require('../models');
const { calculateSessionAmount } = require('./pricingService');
const logger = require('../utils/logger');

class SessionService {
  /**
   * Création d'une nouvelle session
   * @param {number} clientId - ID du client
   * @param {string} sessionType - Type de session (half_day, full_day)
   * @param {string} sessionCategory - Catégorie (regular, premium)
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Object>} Session créée
   */
  async createSession(clientId, sessionType, sessionCategory, userId) {
    try {
      // Vérification du client
      const client = await Client.findByPk(clientId);
      if (!client || !client.is_active) {
        throw new Error('Client non trouvé ou désactivé');
      }

      // Vérification de l'utilisateur
      const user = await User.findByPk(userId);
      if (!user || !user.is_active) {
        throw new Error('Utilisateur non autorisé');
      }

      // Création de la session
      const session = await Session.create({
        client_id: clientId,
        user_id: userId,
        session_type: sessionType,
        session_category: sessionCategory,
        start_time: new Date(),
        status: 'active'
      });

      logger.info(`Session créée: ${session.id} pour le client ${client.name}`);

      return this.formatSession(session);
    } catch (error) {
      logger.error('Erreur lors de la création de la session:', error.message);
      throw error;
    }
  }

  /**
   * Mise à jour du timer de session
   * @param {number} sessionId - ID de la session
   * @param {string} action - Action (pause, resume, update)
   * @returns {Promise<Object>} Session mise à jour
   */
  async updateSessionTimer(sessionId, action) {
    const session = await Session.findByPk(sessionId);
    
    if (!session) {
      throw new Error('Session non trouvée');
    }

    if (session.status === 'completed') {
      throw new Error('Session déjà terminée');
    }

    const now = new Date();
    
    switch (action) {
      case 'pause':
        if (session.status === 'active') {
          session.status = 'paused';
          session.paused_at = now;
          session.pause_duration = session.pause_duration || 0;
        }
        break;

      case 'resume':
        if (session.status === 'paused') {
          session.status = 'active';
          const pauseTime = now - new Date(session.paused_at);
          session.pause_duration += pauseTime;
          session.paused_at = null;
        }
        break;

      case 'update':
        // Mise à jour continue du timer
        if (session.status === 'active') {
          const currentDuration = this.calculateCurrentDuration(session);
          session.total_duration = currentDuration;
          session.amount_due = this.calculateAmountDue(session);
        }
        break;

      default:
        throw new Error('Action invalide');
    }

    await session.save();
    
    logger.info(`Timer mis à jour pour la session ${sessionId}: ${action}`);
    
    return this.formatSession(session);
  }

  /**
   * Checkout d'une session
   * @param {number} sessionId - ID de la session
   * @param {string} paymentMethod - Méthode de paiement (cash, card)
   * @param {number} amountPaid - Montant payé
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Object>} Résultat du checkout
   */
  async checkoutSession(sessionId, paymentMethod, amountPaid, userId) {
    const session = await Session.findByPk(sessionId);
    
    if (!session) {
      throw new Error('Session non trouvée');
    }

    if (session.status === 'completed') {
      throw new Error('Session déjà terminée');
    }

    // Calcul final de la durée et du montant
    const finalDuration = this.calculateCurrentDuration(session);
    const amountDue = this.calculateAmountDue(session);
    const changeAmount = amountPaid - amountDue;

    if (amountPaid < amountDue) {
      throw new Error('Montant payé insuffisant');
    }

    session.end_time = new Date();
    session.total_duration = finalDuration;
    session.amount_due = amountDue;
    session.amount_paid = amountPaid;
    session.payment_method = paymentMethod;
    session.change_amount = changeAmount;
    session.status = 'completed';
    session.is_paid = true;

    await session.save();

    // Créer une entrée de vente pour la session
    await this.createSessionSale(session, userId);

    logger.info(`Session ${sessionId} checkoutée: ${amountDue} DH, payé: ${amountPaid} DH, monnaie: ${changeAmount} DH`);

    return {
      session: this.formatSession(session),
      receipt: {
        amountDue,
        amountPaid,
        changeAmount,
        paymentMethod
      }
    };
  }

  /**
   * Récupération des sessions actives
   * @param {Object} filters - Filtres de recherche
   * @returns {Promise<Array>} Liste des sessions actives
   */
  async getActiveSessions(filters = {}) {
    const where = {
      status: {
        [require('sequelize').Op.in]: ['active', 'paused']
      }
    };

    if (filters.clientId) {
      where.client_id = filters.clientId;
    }

    const sessions = await Session.findAll({
      where,
      include: [
        { model: Client, as: 'client' },
        { model: User, as: 'user' }
      ],
      order: [['start_time', 'DESC']]
    });

    return sessions.map(session => this.formatSession(session));
  }

  /**
   * Récupération de l'historique des sessions
   * @param {Object} filters - Filtres de recherche
   * @returns {Promise<Array>} Historique des sessions
   */
  async getSessionHistory(filters = {}) {
    const where = {
      status: 'completed'
    };

    if (filters.clientId) {
      where.client_id = filters.clientId;
    }

    if (filters.startDate && filters.endDate) {
      where.end_time = {
        [require('sequelize').Op.between]: [filters.startDate, filters.endDate]
      };
    }

    const sessions = await Session.findAll({
      where,
      include: [
        { model: Client, as: 'client' },
        { model: User, as: 'user' }
      ],
      order: [['end_time', 'DESC']]
    });

    return sessions.map(session => this.formatSession(session));
  }

  /**
   * Calcul de la durée actuelle d'une session
   * @param {Object} session - Session
   * @returns {number} Durée en millisecondes
   */
  calculateCurrentDuration(session) {
    const startTime = new Date(session.start_time);
    const now = new Date();
    const totalElapsed = now - startTime;
    
    let pauseDuration = 0;
    if (session.paused_at) {
      // Session en pause, calculer jusqu'au moment de la pause
      pauseDuration = now - new Date(session.paused_at);
    }
    
    if (session.pause_duration) {
      pauseDuration += session.pause_duration;
    }

    return totalElapsed - pauseDuration;
  }

  /**
   * Calcul du montant dû pour une session
   * @param {Object} session - Session
   * @returns {number} Montant dû
   */
  calculateAmountDue(session) {
    const durationMs = this.calculateCurrentDuration(session);
    const durationHours = durationMs / (1000 * 60 * 60);
    
    return calculateSessionAmount(
      session.session_type,
      session.session_category,
      durationHours,
      session.start_time
    );
  }

  /**
   * Création d'une vente pour une session
   * @param {Object} session - Session
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Object>} Vente créée
   */
  async createSessionSale(session, userId) {
    const { Sale } = require('../models');
    
    const sale = await Sale.create({
      user_id: userId,
      client_id: session.client_id,
      session_id: session.id,
      sale_type: 'session',
      payment_method: session.payment_method,
      amount: session.amount_due,
      change_amount: session.change_amount
    });

    return sale;
  }

  /**
   * Formatage d'une session pour la réponse API
   * @param {Object} session - Session brute
   * @returns {Object} Session formatée
   */
  formatSession(session) {
    return {
      id: session.id,
      client: {
        id: session.client_id,
        name: session.client?.name,
        phone: session.client?.phone
      },
      user: {
        id: session.user_id,
        name: session.user?.name
      },
      sessionType: session.session_type,
      sessionCategory: session.session_category,
      startTime: session.start_time,
      endTime: session.end_time,
      duration: session.total_duration,
      pauseDuration: session.pause_duration,
      status: session.status,
      amountDue: session.amount_due,
      amountPaid: session.amount_paid,
      paymentMethod: session.payment_method,
      isPaid: session.is_paid,
      changeAmount: session.change_amount,
      notes: session.notes,
      createdAt: session.created_at,
      updatedAt: session.updated_at
    };
  }
}

module.exports = new SessionService();