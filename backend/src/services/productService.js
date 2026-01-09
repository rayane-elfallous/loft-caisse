const { Product } = require('../models');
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
      where[require('sequelize').Op.or] = [
        { name: { [require('sequelize').Op.iLike]: `%${filters.search}%` } },
        { description: { [require('sequelize').Op.iLike]: `%${filters.search}%` } }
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
      const product = await Product.create({
        ...productData,
        created_by: userId
      });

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

    await product.update({
      ...productData,
      updated_by: userId
    });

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

    await product.update({
      is_available: false,
      deleted_at: new Date(),
      deleted_by: userId
    });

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

    await product.update({
      is_available: isAvailable,
      updated_by: userId
    });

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
    const product = await Product.findByPk(productId);
    
    if (!product) {
      throw new Error('Produit non trouvé');
    }

    if (product.stock === null) {
      throw new Error('Ce produit n\'a pas de gestion de stock');
    }

    const newStock = product.stock + quantity;
    
    if (newStock < 0) {
      throw new Error('Stock insuffisant');
    }

    await product.update({
      stock: newStock,
      updated_by: userId
    });

    logger.info(`Stock mis à jour pour ${product.name}: ${quantity > 0 ? 'ajout' : 'retrait'} de ${Math.abs(quantity)} unités par l'utilisateur ${userId}`);
    
    return product;
  }

  /**
   * Récupération des catégories de produits
   * @returns {Promise<Array>} Liste des catégories
   */
  async getProductCategories() {
    const categories = await Product.findAll({
      attributes: [[require('sequelize').fn('DISTINCT', require('sequelize').col('category')), 'category']],
      where: {
        category: {
          [require('sequelize').Op.ne]: null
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
      where: {
        stock: { [require('sequelize').Op.lt]: 10 },
        stock: { [require('sequelize').Op.gt]: 0 }
      }
    });

    return {
      total: totalProducts,
      available: availableProducts,
      outOfStock: outOfStockProducts,
      lowStock: outOfStockProducts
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
        [require('sequelize').Op.or]: [
          { name: { [require('sequelize').Op.iLike]: `%${query}%` } },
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