const { Op, fn, col, where: sqlWhere } = require('sequelize');
const { sequelize, Product } = require('../models');
const logger = require('../utils/logger');

class ProductService {
  /**
   * Récupération de tous les produits
   * @param {Object} filters - Filtres de recherche
   * @returns {Promise<Array>} Liste des produits
   */
  async getAllProducts(filters = {}) {
    const where = {};
    
    if (filters.category) {
      where.category = filters.category;
    }
    
    if (filters.available !== undefined) {
      where.is_available = filters.available;
    }

    if (filters.search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${filters.search}%` } },
        { description: { [Op.iLike]: `%${filters.search}%` } }
      ];
    }

    const products = await Product.findAll({
      where,
      order: [['name', 'ASC']]
    });

    return products;
  }

  /**
   * Récupération d'un produit par ID
   * @param {number} productId - ID du produit
   * @returns {Promise<Object>} Produit
   */
  async getProductById(productId) {
    const product = await Product.findByPk(productId);
    
    if (!product) {
      throw new Error('Produit non trouvé');
    }

    return product;
  }

  /**
   * Création d'un nouveau produit
   * @param {Object} productData - Données du produit
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Object>} Produit créé
   */
  async createProduct(productData, userId) {
    try {
      await this.checkNameIsFree(productData.name);
      const product = await Product.create(productData);

      logger.info(`Produit créé: ${product.name} par l'utilisateur ${userId}`);
      
      return product;
    } catch (error) {
      logger.error('Erreur lors de la création du produit:', error.message);
      throw error;
    }
  }

  /**
   * Mise à jour d'un produit
   * @param {number} productId - ID du produit
   * @param {Object} productData - Données à mettre à jour
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Object>} Produit mis à jour
   */
  async updateProduct(productId, productData, userId) {
    const product = await Product.findByPk(productId);
    
    if (!product) {
      throw new Error('Produit non trouvé');
    }

    if (productData.name) {
      await this.checkNameIsFree(productData.name, product.id);
    }
    await product.update(productData);

    logger.info(`Produit mis à jour: ${product.name} par l'utilisateur ${userId}`);
    
    return product;
  }

  /**
   * Suppression d'un produit (soft delete)
   * @param {number} productId - ID du produit
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Object>} Résultat de l'opération
   */
  async deleteProduct(productId, userId) {
    const product = await Product.findByPk(productId);
    
    if (!product) {
      throw new Error('Produit non trouvé');
    }

    await product.update({ is_available: false });

    logger.info(`Produit désactivé: ${product.name} par l'utilisateur ${userId}`);
    
    return {
      success: true,
      message: 'Produit désactivé avec succès'
    };
  }

  /**
   * Activation/désactivation d'un produit
   * @param {number} productId - ID du produit
   * @param {boolean} isAvailable - Statut d'activation
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Object>} Produit mis à jour
   */
  async toggleProductAvailability(productId, isAvailable, userId) {
    const product = await Product.findByPk(productId);
    
    if (!product) {
      throw new Error('Produit non trouvé');
    }

    await product.update({ is_available: isAvailable });

    logger.info(`Produit ${isAvailable ? 'activé' : 'désactivé'}: ${product.name} par l'utilisateur ${userId}`);
    
    return product;
  }

  /**
   * Mise à jour du stock
   * @param {number} productId - ID du produit
   * @param {number} quantity - Quantité à ajuster
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Object>} Produit mis à jour
   */
  async updateStock(productId, quantity, userId) {
    // Verrou : une vente au même moment ne doit pas fausser le stock
    return sequelize.transaction(async (transaction) => {
      const product = await Product.findByPk(productId, { transaction, lock: transaction.LOCK.UPDATE });

      if (!product) {
        throw new Error('Produit non trouvé');
      }
      if (product.stock === null) {
        throw new Error('Ce produit n\'a pas de gestion de stock');
      }
      if (product.stock + quantity < 0) {
        throw new Error('Stock insuffisant');
      }

      await product.update({ stock: product.stock + quantity }, { transaction });

      logger.info(`Stock de ${product.name}: ${quantity > 0 ? '+' : ''}${quantity} par l'utilisateur ${userId}`);

      return product;
    });
  }

  /**
   * Deux produits du même nom seraient impossibles à distinguer à la caisse
   */
  async checkNameIsFree(name, exceptId = null) {
    const conditions = [sqlWhere(fn('lower', col('name')), name.toLowerCase())];
    if (exceptId) {
      conditions.push({ id: { [Op.ne]: exceptId } });
    }
    if (await Product.findOne({ where: { [Op.and]: conditions } })) {
      throw new Error(`Le produit « ${name} » existe déjà`);
    }
  }

  /**
   * Récupération des catégories de produits
   * @returns {Promise<Array>} Liste des catégories
   */
  async getProductCategories() {
    const categories = await Product.findAll({
      attributes: [[fn('DISTINCT', col('category')), 'category']],
      where: {
        category: {
          [Op.ne]: null
        }
      },
      order: [['category', 'ASC']]
    });

    return categories.map(cat => cat.category).filter(cat => cat);
  }

  /**
   * Récupération des statistiques des produits
   * @returns {Promise<Object>} Statistiques
   */
  async getProductStats() {
    const totalProducts = await Product.count();
    const availableProducts = await Product.count({
      where: { is_available: true }
    });
    const outOfStockProducts = await Product.count({
      where: { is_available: true, stock: 0 }
    });
    const lowStockProducts = await Product.count({
      where: { is_available: true, stock: { [Op.gt]: 0, [Op.lt]: 10 } }
    });

    return {
      total: totalProducts,
      available: availableProducts,
      outOfStock: outOfStockProducts,
      lowStock: lowStockProducts
    };
  }

  /**
   * Recherche de produits par nom ou code-barres
   * @param {string} query - Terme de recherche
   * @returns {Promise<Array>} Produits trouvés
   */
  async searchProducts(query) {
    const products = await Product.findAll({
      where: {
        [Op.or]: [
          { name: { [Op.iLike]: `%${query}%` } },
          { barcode: query }
        ],
        is_available: true
      },
      order: [['name', 'ASC']]
    });

    return products;
  }
}

module.exports = new ProductService();