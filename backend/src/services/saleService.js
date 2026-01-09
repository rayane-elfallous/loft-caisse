const { Sale, SaleItem, Product, Session } = require('../models');
const { calculateProductAmount } = require('./pricingService');
const logger = require('../utils/logger');

class SaleService {
  /**
   * Création d'une vente POS
   * @param {Array} items - Liste des items [{productId, quantity}]
   * @param {string} paymentMethod - Méthode de paiement (cash, card)
   * @param {number} amountPaid - Montant payé
   * @param {number} userId - ID de l'utilisateur
   * @param {number} clientId - ID du client (optionnel)
   * @returns {Promise<Object>} Résultat de la vente
   */
  async createSalePOS(items, paymentMethod, amountPaid, userId, clientId = null) {
    try {
      // Validation des produits
      const productIds = items.map(item => item.productId);
      const products = await Product.findAll({
        where: {
          id: productIds,
          is_available: true
        }
      });

      if (products.length !== items.length) {
        const availableIds = products.map(p => p.id);
        const missingIds = productIds.filter(id => !availableIds.includes(id));
        throw new Error(`Certains produits ne sont plus disponibles: ${missingIds.join(', ')}`);
      }

      // Vérification du stock
      for (const item of items) {
        const product = products.find(p => p.id === item.productId);
        if (product.stock !== null && product.stock < item.quantity) {
          throw new Error(`Stock insuffisant pour ${product.name}: ${product.stock} disponible(s), ${item.quantity} demandé(s)`);
        }
      }

      // Calcul du total
      let totalAmount = 0;
      const saleItems = [];

      for (const item of items) {
        const product = products.find(p => p.id === item.productId);
        const itemTotal = await calculateProductAmount(product.id, item.quantity);
        
        totalAmount += itemTotal;
        
        saleItems.push({
          product_id: product.id,
          quantity: item.quantity,
          unit_price: product.price,
          total_price: itemTotal
        });

        // Mise à jour du stock
        if (product.stock !== null) {
          await product.update({ stock: product.stock - item.quantity });
        }
      }

      const changeAmount = amountPaid - totalAmount;

      if (changeAmount < 0) {
        throw new Error('Montant payé insuffisant');
      }

      // Création de la vente
      const sale = await Sale.create({
        user_id: userId,
        client_id: clientId,
        sale_type: 'product',
        payment_method: paymentMethod,
        amount: totalAmount,
        change_amount: changeAmount
      });

      // Création des items de vente
      await SaleItem.bulkCreate(
        saleItems.map(item => ({
          ...item,
          sale_id: sale.id
        }))
      );

      logger.info(`Vente POS créée: ${sale.id}, montant: ${totalAmount} DH, payé: ${amountPaid} DH, monnaie: ${changeAmount} DH`);

      return {
        success: true,
        saleId: sale.id,
        total: totalAmount,
        changeAmount,
        items: saleItems
      };
    } catch (error) {
      logger.error('Erreur lors de la création de la vente POS:', error.message);
      throw error;
    }
  }

  /**
   * Création d'une vente de session
   * @param {number} sessionId - ID de la session
   * @param {string} paymentMethod - Méthode de paiement
   * @param {number} amountPaid - Montant payé
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Object>} Résultat de la vente
   */
  async createSessionSale(sessionId, paymentMethod, amountPaid, userId) {
    const session = await Session.findByPk(sessionId);
    
    if (!session) {
      throw new Error('Session non trouvée');
    }

    if (session.status !== 'completed') {
      throw new Error('Session non terminée');
    }

    const changeAmount = amountPaid - session.amount_due;

    if (changeAmount < 0) {
      throw new Error('Montant payé insuffisant');
    }

    const sale = await Sale.create({
      user_id: userId,
      client_id: session.client_id,
      session_id: session.id,
      sale_type: 'session',
      payment_method: paymentMethod,
      amount: session.amount_due,
      change_amount: changeAmount
    });

    logger.info(`Vente de session créée: ${sale.id}, session: ${sessionId}, montant: ${session.amount_due} DH`);

    return {
      success: true,
      saleId: sale.id,
      total: session.amount_due,
      changeAmount
    };
  }

  /**
   * Création d'un remboursement
   * @param {number} saleId - ID de la vente
   * @param {number} amount - Montant du remboursement
   * @param {string} reason - Raison du remboursement
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Object>} Remboursement créé
   */
  async createRefund(saleId, amount, reason, userId) {
    const sale = await Sale.findByPk(saleId, {
      include: [{ model: SaleItem, include: [Product] }]
    });
    
    if (!sale) {
      throw new Error('Vente non trouvée');
    }

    if (sale.amount < amount) {
      throw new Error('Montant du remboursement supérieur au montant de la vente');
    }

    // Création du remboursement (à implémenter avec modèle Refund)
    const refund = await require('../models/Refund').create({
      sale_id: saleId,
      user_id: userId,
      amount: amount,
      reason: reason
    });

    // Mise à jour du stock pour les produits remboursés
    if (sale.sale_type === 'product') {
      for (const item of sale.sale_items) {
        const product = item.product;
        if (product.stock !== null) {
          await product.update({ stock: product.stock + item.quantity });
        }
      }
    }

    logger.info(`Remboursement créé: ${refund.id}, vente: ${saleId}, montant: ${amount} DH`);

    return refund;
  }

  /**
   * Récupération de l'historique des ventes
   * @param {Object} filters - Filtres de recherche
   * @returns {Promise<Array>} Historique des ventes
   */
  async getSalesHistory(filters = {}) {
    const where = {};
    
    if (filters.startDate && filters.endDate) {
      where.created_at = {
        [require('sequelize').Op.between]: [filters.startDate, filters.endDate]
      };
    }
    
    if (filters.type) {
      where.sale_type = filters.type;
    }
    
    if (filters.userId) {
      where.user_id = filters.userId;
    }

    if (filters.clientId) {
      where.client_id = filters.clientId;
    }

    const sales = await Sale.findAll({
      where,
      include: [
        { 
          model: Product, 
          through: { attributes: ['quantity', 'unit_price', 'total_price'] },
          as: 'products'
        },
        { model: Session, as: 'session' },
        { model: require('../models/User'), as: 'user' },
        { model: require('../models/Client'), as: 'client' }
      ],
      order: [['created_at', 'DESC']]
    });

    return sales;
  }

  /**
   * Récupération d'une vente par ID
   * @param {number} saleId - ID de la vente
   * @returns {Promise<Object>} Vente
   */
  async getSaleById(saleId) {
    const sale = await Sale.findByPk(saleId, {
      include: [
        { 
          model: Product, 
          through: { attributes: ['quantity', 'unit_price', 'total_price'] },
          as: 'products'
        },
        { model: Session, as: 'session' },
        { model: require('../models/User'), as: 'user' },
        { model: require('../models/Client'), as: 'client' }
      ]
    });

    if (!sale) {
      throw new Error('Vente non trouvée');
    }

    return sale;
  }

  /**
   * Annulation d'une vente
   * @param {number} saleId - ID de la vente
   * @param {string} reason - Raison de l'annulation
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Object>} Résultat de l'annulation
   */
  async cancelSale(saleId, reason, userId) {
    const sale = await Sale.findByPk(saleId, {
      include: [{ model: SaleItem, include: [Product] }]
    });
    
    if (!sale) {
      throw new Error('Vente non trouvée');
    }

    if (sale.sale_type === 'session') {
      throw new Error('Les ventes de sessions ne peuvent pas être annulées');
    }

    // Création d'un remboursement total
    await require('../models/Refund').create({
      sale_id: saleId,
      user_id: userId,
      amount: sale.amount,
      reason: reason || 'Annulation de vente'
    });

    // Restauration du stock
    for (const item of sale.sale_items) {
      const product = item.product;
      if (product.stock !== null) {
        await product.update({ stock: product.stock + item.quantity });
      }
    }

    // Marquer la vente comme annulée (à implémenter avec champ status)
    await sale.update({ status: 'cancelled' });

    logger.info(`Vente annulée: ${saleId}, raison: ${reason}`);

    return {
      success: true,
      message: 'Vente annulée avec succès'
    };
  }

  /**
   * Statistiques des ventes
   * @param {Object} filters - Filtres de recherche
   * @returns {Promise<Object>} Statistiques
   */
  async getSalesStats(filters = {}) {
    const sales = await this.getSalesHistory(filters);
    
    const totalRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.amount), 0);
    const totalSales = sales.length;
    const totalProducts = sales
      .filter(s => s.sale_type === 'product')
      .reduce((sum, sale) => sum + sale.sale_items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0);

    const sessionRevenue = sales
      .filter(s => s.sale_type === 'session')
      .reduce((sum, sale) => sum + parseFloat(sale.amount), 0);

    const productRevenue = sales
      .filter(s => s.sale_type === 'product')
      .reduce((sum, sale) => sum + parseFloat(sale.amount), 0);

    return {
      totalRevenue,
      totalSales,
      totalProducts,
      sessionRevenue,
      productRevenue,
      avgTicket: totalSales > 0 ? totalRevenue / totalSales : 0
    };
  }
}

module.exports = new SaleService();