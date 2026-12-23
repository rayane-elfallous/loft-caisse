const express = require('express');
const Joi = require('joi');
const bcrypt = require('bcrypt');
const { User } = require('../models');
const authService = require('../services/authService');
const { authenticateToken } = require('../config/auth');
const { authLimiter } = require('../middleware/security');
const logger = require('../utils/logger');

const router = express.Router();

// Schémas de validation Joi
const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Veuillez saisir une adresse email valide',
    'any.required': 'L\'email est requis',
    'string.empty': 'L\'email ne peut pas être vide'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Le mot de passe doit contenir au moins 6 caractères',
    'any.required': 'Le mot de passe est requis',
    'string.empty': 'Le mot de passe ne peut pas être vide'
  })
});

const changePasswordSchema = Joi.object({
  currentPassword: Joi.string().min(6).required().messages({
    'string.min': 'Le mot de passe actuel doit contenir au moins 6 caractères',
    'any.required': 'Le mot de passe actuel est requis'
  }),
  newPassword: Joi.string().min(8).required().messages({
    'string.min': 'Le nouveau mot de passe doit contenir au moins 8 caractères',
    'any.required': 'Le nouveau mot de passe est requis'
  })
});

/**
 * @route   POST /api/auth/login
 * @desc    Connexion utilisateur
 * @access  Public
 */
router.post('/login', authLimiter, async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Données invalides',
        details: error.details.map(d => d.message)
      });
    }

    const { email, password } = value;
    const result = await authService.login(email, password);

    res.json(result);
  } catch (error) {
    logger.warn(`Échec de connexion pour: ${req.body.email}`);
    res.status(401).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   GET /api/auth/me
 * @desc    Obtenir les informations utilisateur
 * @access  Private
 */
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await authService.getUserInfo(req.user.id);
    
    res.json({
      success: true,
      user: user
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   POST /api/auth/logout
 * @desc    Déconnexion (à implémenter avec blacklist de tokens)
 * @access  Private
 */
router.post('/logout', authenticateToken, (req, res) => {
  // Pour une implémentation complète, il faudrait gérer une blacklist de tokens
  // Pour l'instant, on se contente de répondre positivement
  res.json({
    success: true,
    message: 'Déconnexion réussie'
  });
});

/**
 * @route   POST /api/auth/change-password
 * @desc    Changer le mot de passe
 * @access  Private
 */
router.post('/change-password', authenticateToken, async (req, res) => {
  try {
    const { error, value } = changePasswordSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message,
        details: error.details.map(d => d.message)
      });
    }

    const result = await authService.changePassword(
      req.user.id, 
      value.currentPassword, 
      value.newPassword
    );

    res.json(result);
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   POST /api/auth/validate-token
 * @desc    Valider un token JWT
 * @access  Public
 */
router.post('/validate-token', async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({
        success: false,
        error: 'Token requis'
      });
    }

    const user = await authService.validateToken(token);
    
    res.json({
      success: true,
      valid: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      valid: false,
      error: error.message
    });
  }
});

module.exports = router;