const dayjs = require('dayjs');

class PricingService {
  // Tarifs définis dans le cahier des charges
  static PRICING = {
    half_day: {
      regular: {
        early_bird: 15, // Avant 10h
        standard: 25
      },
      premium: {
        early_bird: 20,
        standard: 35
      }
    },
    full_day: {
      regular: 40,
      premium: 50
    }
  };

  /**
   * Calcul du montant pour une session
   * @param {string} sessionType - Type de session (half_day, full_day)
   * @param {string} sessionCategory - Catégorie (regular, premium)
   * @param {number} durationHours - Durée en heures
   * @param {Date|string} startTime - Heure de début
   * @returns {number} Montant à payer
   */
  static calculateSessionAmount(sessionType, sessionCategory, durationHours, startTime) {
    const pricing = this.PRICING[sessionType];
    
    if (!pricing) {
      throw new Error(`Type de session invalide: ${sessionType}`);
    }

    // Pour les demi-journées, vérification Early Bird
    if (sessionType === 'half_day') {
      const startHour = dayjs(startTime).hour();
      const isEarlyBird = startHour < 10;
      
      if (typeof pricing === 'object') {
        return isEarlyBird 
          ? pricing[sessionCategory].early_bird 
          : pricing[sessionCategory].standard;
      }
    }

    // Pour les journées complètes, tarif fixe
    if (sessionType === 'full_day') {
      return pricing[sessionCategory];
    }

    return 0;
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
      const itemTotal = await this.calculateProductAmount(item.productId, item.quantity);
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
   * Vérification de la validité d'un tarif
   * @param {string} sessionType - Type de session
   * @param {string} sessionCategory - Catégorie
   * @returns {boolean} Validité du tarif
   */
  static isValidPricing(sessionType, sessionCategory) {
    const pricing = this.PRICING[sessionType];
    
    if (!pricing) {
      return false;
    }

    if (sessionType === 'half_day') {
      return pricing.hasOwnProperty(sessionCategory);
    }

    if (sessionType === 'full_day') {
      return ['regular', 'premium'].includes(sessionCategory);
    }

    return false;
  }

  /**
   * Obtention des tarifs disponibles
   * @returns {Object} Tarifs configurés
   */
  static getAvailablePricing() {
    return this.PRICING;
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
    
    let totalTime = sessionType === 'half_day' ? 300 : 480; // 5h ou 8h en minutes
    
    // Pour les demi-journées Early Bird (jusqu'à 14h)
    if (sessionType === 'half_day' && start.hour() < 10) {
      const cutOff = dayjs(start).hour(14).minute(0);
      if (now.isBefore(cutOff)) {
        totalTime = cutOff.diff(start, 'minute');
      }
    }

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