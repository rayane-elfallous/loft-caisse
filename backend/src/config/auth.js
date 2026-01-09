const jwt = require('jsonwebtoken');
const winston = require('../utils/logger');

// Configuration JWT
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * Génère un token JWT pour un utilisateur
 * @param {Object} user - Informations utilisateur
 * @returns {String} Token JWT
 */
const generateToken = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role || 'user'
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
    issuer: 'loft-work-lounge',
    audience: 'loft-work-lounge-api'
  });
};

/**
 * Vérifie et decode un token JWT
 * @param {String} token - Token JWT
 * @returns {Object} Payload décodé
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    winston.error('Erreur lors de la vérification du token:', error.message);
    throw new Error('Token invalide ou expiré');
  }
};

/**
 * Middleware d'authentification
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Accès non autorisé - Token manquant'
    });
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      error: 'Token invalide ou expiré'
    });
  }
};

/**
 * Middleware pour vérifier les permissions admin
 */
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Accès refusé - Permissions insuffisantes'
    });
  }
  next();
};

module.exports = {
  generateToken,
  verifyToken,
  authenticateToken,
  requireAdmin
};