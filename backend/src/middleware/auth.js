const { authenticateToken, requireAdmin } = require('../config/auth');
const logger = require('../utils/logger');

/**
 * Middleware d'authentification avancé
 * Vérifie le token JWT et enrichit la requête avec les informations utilisateur
 */
const authMiddleware = async (req, res, next) => {
  try {
    // Extraire le token du header Authorization
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Accès non autorisé - Token manquant'
      });
    }

    // Vérifier et décoder le token
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(
      token, 
      process.env.JWT_SECRET || 'your-secret-key-change-in-production'
    );

    // Charger les informations utilisateur depuis la base de données
    const { User } = require('../models');
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password_hash'] }
    });

    if (!user || !user.is_active) {
      return res.status(403).json({
        success: false,
        error: 'Utilisateur non trouvé ou désactivé'
      });
    }

    // Ajouter les informations utilisateur à la requête
    req.user = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      is_active: user.is_active
    };

    // Logger l'accès (optionnel en production)
    if (process.env.NODE_ENV === 'development') {
      logger.info(`Accès API: ${user.email} - ${req.method} ${req.path}`);
    }

    next();
  } catch (error) {
    logger.warn(`Accès refusé: ${req.ip} - ${req.path}`);
    return res.status(403).json({
      success: false,
      error: 'Token invalide ou expiré'
    });
  }
};

/**
 * Middleware de vérification des permissions admin
 */
const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Authentification requise'
    });
  }

  if (req.user.role !== 'admin') {
    logger.warn(`Accès admin refusé: ${req.user.email} - ${req.path}`);
    return res.status(403).json({
      success: false,
      error: 'Accès refusé - Permissions insuffisantes'
    });
  }

  next();
};

/**
 * Middleware de vérification des permissions staff
 */
const staffOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Authentification requise'
    });
  }

  if (!['admin', 'staff'].includes(req.user.role)) {
    logger.warn(`Accès staff refusé: ${req.user.email} - ${req.path}`);
    return res.status(403).json({
      success: false,
      error: 'Accès refusé - Permissions insuffisantes'
    });
  }

  next();
};

/**
 * Middleware de vérification de l'ownership
 * Pour les routes où l'utilisateur ne peut accéder qu'à ses propres données
 */
const ownDataOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Authentification requise'
    });
  }

  // Pour les routes comme /api/users/:id, vérifier que l'utilisateur accède à ses propres données
  if (req.params.userId && parseInt(req.params.userId) !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Accès refusé - Vous ne pouvez accéder qu\'à vos propres données'
    });
  }

  next();
};

/**
 * Middleware de logging des requêtes authentifiées
 */
const authLogger = (req, res, next) => {
  if (req.user) {
    // Ajouter les informations utilisateur au logger
    req.logInfo = {
      userId: req.user.id,
      userEmail: req.user.email,
      userRole: req.user.role,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    };
  }
  next();
};

/**
 * Middleware de vérification de la validité du token
 * Utilisé pour les routes publiques mais qui acceptent un token optionnel
 */
const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    // Pas de token, continuer sans authentification
    return next();
  }

  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(
      token, 
      process.env.JWT_SECRET || 'your-secret-key-change-in-production'
    );

    const { User } = require('../models');
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password_hash'] }
    });

    if (user && user.is_active) {
      req.user = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        is_active: user.is_active
      };
    }
  } catch (error) {
    // Token invalide, continuer sans authentification
    logger.warn('Token optionnel invalide:', error.message);
  }

  next();
};

module.exports = {
  authMiddleware,
  adminOnly,
  staffOnly,
  ownDataOnly,
  authLogger,
  optionalAuth
};