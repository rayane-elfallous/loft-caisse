const { sequelize, Sale, SaleItem, Product, Session, Refund } = require('../models');
const logger = require('../utils/logger');

// Arrondi au centime
const roundMoney = (value) => Math.round(value * 100) / 100;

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
    // Regrouper les lignes d'un même produit
    const quantities = new Map();
    for (const { productId, quantity } of items) {
      quantities.set(productId, (quantities.get(productId) || 0) + quantity);
    }

    try {
      // Transaction : si une étape échoue, ni le stock ni la vente ne changent
      const result = await sequelize.transaction(async (transaction) => {
        // Verrou pour que deux ventes simultanées ne vendent pas le même stock
        const products = await Product.findAll({
          where: { id: [...quantities.keys()], is_available: true },
          order: [['id', 'ASC']],
          lock: transaction.LOCK.UPDATE,
          transaction
        });

        if (products.length !== quantities.size) {
          const foundIds = products.map(p => p.id);
          const missingIds = [...quantities.keys()].filter(id => !foundIds.includes(id));
          throw new Error(`Certains produits ne sont plus disponibles: ${missingIds.join(', ')}`);
        }

        const saleItems = products.map((product) => {
          const quantity = quantities.get(product.id);
          if (product.stock !== null && product.stock < quantity) {
            throw new Error(`Stock insuffisant pour ${product.name}: ${product.stock} disponible(s), ${quantity} demandé(s)`);
          }
          const unitPrice = Number(product.price);
          return {
            product_id: product.id,
            quantity,
            unit_price: unitPrice,
            total_price: roundMoney(unitPrice * quantity)
          };
        });

        const total = roundMoney(saleItems.reduce((sum, item) => sum + item.total_price, 0));
        const changeAmount = roundMoney(amountPaid - total);

        if (changeAmount < 0) {
          throw new Error('Montant payé insuffisant');
        }

        const sale = await Sale.create({
          user_id: userId,
          client_id: clientId,
          sale_type: 'product',
          payment_method: paymentMethod,
          amount: total,
          change_amount: changeAmount
        }, { transaction });

        await SaleItem.bulkCreate(
          saleItems.map(item => ({ ...item, sale_id: sale.id })),
          { transaction }
        );

        for (const product of products) {
          if (product.stock !== null) {
            await product.decrement('stock', { by: quantities.get(product.id), transaction });
          }
        }

        return { saleId: sale.id, total, changeAmount, items: saleItems };
      });

      logger.info(`Vente POS créée: ${result.saleId}, montant: ${result.total} DH, payé: ${amountPaid} DH, monnaie: ${result.changeAmount} DH`);

      return { success: true, ...result, amountPaid, paymentMethod };
    } catch (error) {
      logger.error(`Erreur lors de la création de la vente POS: ${error.message}`);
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
    return sequelize.transaction(async (transaction) => {
      const { sale, remaining } = await this.lockRefundableSale(saleId, transaction);

      if (amount > remaining) {
        throw new Error(`Montant du remboursement supérieur au montant restant (${remaining} DH)`);
      }

      const refund = await Refund.create({
        sale_id: saleId,
        user_id: userId,
        amount,
        reason
      }, { transaction });

      // Un remboursement partiel ne dit pas quels produits reviennent :
      // le stock n'est remis que lorsque toute la vente est remboursée d'un coup
      if (amount === Number(sale.amount)) {
        await this.restoreStock(saleId, transaction);
      }

      logger.info(`Remboursement créé: ${refund.id}, vente: ${saleId}, montant: ${amount} DH`);

      return refund;
    });
  }

  /**
   * Verrouille une vente et calcule ce qui peut encore être remboursé
   */
  async lockRefundableSale(saleId, transaction) {
    const sale = await Sale.findByPk(saleId, { transaction, lock: transaction.LOCK.UPDATE });

    if (!sale) {
      throw new Error('Vente non trouvée');
    }
    if (sale.status === 'cancelled') {
      throw new Error('Vente déjà annulée');
    }

    const refunded = Number(await Refund.sum('amount', { where: { sale_id: saleId }, transaction })) || 0;
    return { sale, refunded, remaining: roundMoney(Number(sale.amount) - refunded) };
  }

  /**
   * Remet en stock les produits d'une vente (sans effet pour une session)
   */
  async restoreStock(saleId, transaction) {
    const items = await SaleItem.findAll({
      where: { sale_id: saleId },
      include: [{ model: Product, as: 'product' }],
      transaction
    });
    for (const item of items) {
      if (item.product.stock !== null) {
        await item.product.increment('stock', { by: item.quantity, transaction });
      }
    }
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
        { model: SaleItem, as: 'sale_items' },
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
        { model: SaleItem, as: 'sale_items' },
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
    await sequelize.transaction(async (transaction) => {
      const { sale, refunded } = await this.lockRefundableSale(saleId, transaction);

      if (sale.sale_type === 'session') {
        throw new Error('Les ventes de sessions ne peuvent pas être annulées');
      }
      if (refunded > 0) {
        throw new Error('Vente déjà remboursée en partie : utilisez le remboursement');
      }

      await Refund.create({
        sale_id: saleId,
        user_id: userId,
        amount: sale.amount,
        reason: reason || 'Annulation de vente'
      }, { transaction });
      await this.restoreStock(saleId, transaction);
      await sale.update({ status: 'cancelled' }, { transaction });
    });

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