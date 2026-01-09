const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const logger = require('../utils/logger');

class AuthService {
  /**
   * Hachage du mot de passe
   * @param {string} password - Mot de passe à hacher
   * @returns {Promise<string>} Mot de passe hashé
   */
  async hashPassword(password) {
    const saltRounds = 12;
    return await bcrypt.hash(password, saltRounds);
  }

  /**
   * Vérification du mot de passe
   * @param {string} password - Mot de passe en clair
   * @param {string} hash - Mot de passe hashé
   * @returns {Promise<boolean>} Résultat de la vérification
   */
  async verifyPassword(password, hash) {
    return await bcrypt.compare(password, hash);
  }

  /**
   * Génération d'un token JWT
   * @param {Object} user - Informations utilisateur
   * @returns {string} Token JWT
   */
  generateToken(user) {
    const payload = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    };

    return jwt.sign(
      payload,
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { 
        expiresIn: process.env.JWT_EXPIRES_IN || '24h',
        issuer: 'loft-work-lounge',
        audience: 'loft-work-lounge-api'
      }
    );
  }

  /**
   * Connexion d'un utilisateur
   * @param {string} email - Email de l'utilisateur
   * @param {string} password - Mot de passe
   * @returns {Promise<Object>} Résultat de la connexion
   */
  async login(email, password) {
    try {
      // Recherche de l'utilisateur
      const user = await User.findOne({
        where: { 
          email: email.toLowerCase(),
          is_active: true 
        }
      });

      if (!user) {
        throw new Error('Email ou mot de passe incorrect');
      }

      // Vérification du mot de passe
      const isValidPassword = await this.verifyPassword(password, user.password_hash);
      
      if (!isValidPassword) {
        throw new Error('Email ou mot de passe incorrect');
      }

      // Mise à jour de la date de dernière connexion
      await user.update({ last_login: new Date() });

      // Génération du token
      const token = this.generateToken(user);

      logger.info(`Utilisateur connecté: ${user.email}`);

      return {
        success: true,
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      };
    } catch (error) {
      logger.warn(`Tentative de connexion échouée pour: ${email}`);
      throw error;
    }
  }

  /**
   * Validation d'un token JWT
   * @param {string} token - Token JWT
   * @returns {Promise<Object>} Informations utilisateur
   */
  async validateToken(token) {
    try {
      const decoded = jwt.verify(
        token, 
        process.env.JWT_SECRET || 'your-secret-key-change-in-production'
      );

      const user = await User.findByPk(decoded.id);
      
      if (!user || !user.is_active) {
        throw new Error('Utilisateur non trouvé ou désactivé');
      }

      return user;
    } catch (error) {
      logger.error('Erreur lors de la validation du token:', error.message);
      throw new Error('Token invalide');
    }
  }

  /**
   * Récupération des informations utilisateur
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Object>} Informations utilisateur
   */
  async getUserInfo(userId) {
    const user = await User.findByPk(userId, {
      attributes: { exclude: ['password_hash'] }
    });

    if (!user || !user.is_active) {
      throw new Error('Utilisateur non trouvé');
    }

    return user;
  }

  /**
   * Changement de mot de passe
   * @param {number} userId - ID de l'utilisateur
   * @param {string} currentPassword - Mot de passe actuel
   * @param {string} newPassword - Nouveau mot de passe
   * @returns {Promise<Object>} Résultat de l'opération
   */
  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }

    // Vérification du mot de passe actuel
    const isValidPassword = await this.verifyPassword(currentPassword, user.password_hash);
    
    if (!isValidPassword) {
      throw new Error('Mot de passe actuel incorrect');
    }

    // Hachage du nouveau mot de passe
    const hashedPassword = await this.hashPassword(newPassword);
    
    // Mise à jour du mot de passe
    await user.update({ password_hash: hashedPassword });

    logger.info(`Mot de passe changé pour l'utilisateur: ${user.email}`);

    return {
      success: true,
      message: 'Mot de passe mis à jour avec succès'
    };
  }
}

module.exports = new AuthService();