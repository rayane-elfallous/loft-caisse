const jwt = require('jsonwebtoken');
const winston = require('../utils/logger');

// Configuration JWT
// Pas de clé par défaut : avec une clé connue, n'importe qui pourrait fabriquer un accès admin
const { JWT_SECRET } = process.env;
if (!JWT_SECRET || JWT_SECRET.length < 32 || JWT_SECRET.startsWith('your-')) {
  throw new Error('JWT_SECRET manquant ou trop faible (32 caractères minimum) : voir backend/.env.example');
}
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
    return res.status(401).json({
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
  JWT_SECRET,
  generateToken,
  verifyToken,
  authenticateToken,
  requireAdmin
};