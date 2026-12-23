const dayjs = require('dayjs');

class PricingService {
  // Tarifs en DH, identiques à la page pricing.html du site
  static PRICING = {
    half_day: 20, // 5 heures
    full_day: 30  // de 9h à 23h
  };

  /**
   * Montant d'une session : un prix fixe par formule
   * @param {string} sessionType - Type de session (half_day, full_day)
   * @returns {number} Montant à payer
   */
  static calculateSessionAmount(sessionType) {
    const amount = PricingService.PRICING[sessionType];

    if (amount === undefined) {
      throw new Error(`Type de session invalide: ${sessionType}`);
    }

    return amount;
  }

  /**
   * Calcul du montant pour un produit
   * @param {number} productId - ID du produit
   * @param {number} quantity - Quantité
   * @returns {Promise<number>} Montant total
   */
  static async calculateProductAmount(productId, quantity) {
    const { Product } = require('../models');
    
    const product = await Product.findByPk(productId);
    
    if (!product || !product.is_available) {
      throw new Error('Produit non disponible');
    }

    return product.price * quantity;
  }

  /**
   * Calcul du montant total d'une commande
   * @param {Array} items - Liste des items [{productId, quantity}]
   * @returns {Promise<number>} Montant total
   */
  static async calculateOrderTotal(items) {
    let total = 0;

    for (const item of items) {
      const itemTotal = await PricingService.calculateProductAmount(item.productId, item.quantity);
      total += itemTotal;
    }

    return total;
  }

  /**
   * Application d'une remise
   * @param {number} amount - Montant de base
   * @param {number} discountPercent - Pourcentage de remise
   * @returns {number} Montant après remise
   */
  static applyDiscount(amount, discountPercent) {
    if (discountPercent <= 0 || discountPercent > 100) {
      return amount;
    }

    const discountAmount = amount * (discountPercent / 100);
    return amount - discountAmount;
  }

  /**
   * Calcul de la TVA (si nécessaire)
   * @param {number} amount - Montant HT
   * @param {number} taxRate - Taux de TVA (ex: 20 pour 20%)
   * @returns {number} Montant TTC
   */
  static calculateTax(amount, taxRate = 20) {
    return amount * (1 + taxRate / 100);
  }

  /**
   * Formatage d'un montant
   * @param {number} amount - Montant à formater
   * @returns {string} Montant formaté
   */
  static formatAmount(amount) {
    return parseFloat(amount).toFixed(2);
  }

  /**
   * Obtention des tarifs disponibles
   * @returns {Object} Tarifs configurés
   */
  static getAvailablePricing() {
    return PricingService.PRICING;
  }

  /**
   * Calcul du temps de session restant (pour affichage)
   * @param {Date} startTime - Heure de début
   * @param {string} sessionType - Type de session
   * @returns {Object} Temps restant
   */
  static getSessionTimeRemaining(startTime, sessionType) {
    const start = dayjs(startTime);
    const now = dayjs();
    const elapsed = now.diff(start, 'minute');
    
    // Demi-journée : 5 heures. Journée : jusqu'à la fermeture (23h)
    const totalTime = sessionType === 'half_day'
      ? 300
      : Math.max(1, start.hour(23).minute(0).second(0).diff(start, 'minute'));

    const remaining = Math.max(0, totalTime - elapsed);
    
    return {
      elapsed: elapsed,
      remaining: remaining,
      total: totalTime,
      isExpired: remaining === 0,
      percentage: ((elapsed / totalTime) * 100).toFixed(1)
    };
  }
}

module.exports = PricingService;