const express = require('express');
const Joi = require('joi');
const { authenticateToken } = require('../config/auth');
const sessionService = require('../services/sessionService');
const logger = require('../utils/logger');

const router = express.Router();

const PricingService = require('../services/pricingService');

// Schémas de validation Joi
const createSessionSchema = Joi.object({
  clientId: Joi.number().integer().positive().required().messages({
    'number.base': 'L\'ID client doit être un nombre',
    'number.positive': 'L\'ID client doit être positif',
    'any.required': 'L\'ID client est requis'
  }),
  sessionType: Joi.string().valid('half_day', 'full_day').required().messages({
    'any.only': 'Type de session invalide',
    'any.required': 'Le type de session est requis'
  }),
  // Une seule catégorie est vendue : le site n'a pas de formule premium
  sessionCategory: Joi.string().valid('regular').default('regular').messages({
    'any.only': 'Catégorie de session invalide'
  })
});

const updateTimerSchema = Joi.object({
  action: Joi.string().valid('pause', 'resume', 'update').required().messages({
    'any.only': 'Action invalide',
    'any.required': 'L\'action est requise'
  })
});

const checkoutSchema = Joi.object({
  paymentMethod: Joi.string().valid('cash', 'card').required().messages({
    'any.only': 'Méthode de paiement invalide',
    'any.required': 'La méthode de paiement est requise'
  }),
  amountPaid: Joi.number().positive().required().messages({
    'number.base': 'Le montant payé doit être un nombre',
    'number.positive': 'Le montant payé doit être positif',
    'any.required': 'Le montant payé est requis'
  })
});

const filtersSchema = Joi.object({
  clientId: Joi.number().integer().positive().optional(),
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional(),
  status: Joi.string().valid('active', 'paused', 'completed').optional()
});

/**
 * @route   POST /api/sessions
 * @desc    Créer une nouvelle session
 * @access  Private
 */
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { error, value } = createSessionSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Données invalides',
        details: error.details.map(d => d.message)
      });
    }

    const session = await sessionService.createSession(
      value.clientId,
      value.sessionType,
      value.sessionCategory,
      req.user.id
    );

    res.status(201).json({
      success: true,
      session: session
    });
  } catch (error) {
    logger.error('Erreur lors de la création de la session:', error.message);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   GET /api/sessions/rates
 * @desc    Tarifs des formules
 * @access  Private
 */
router.get('/rates', authenticateToken, (req, res) => {
  res.json({ success: true, rates: PricingService.getAvailablePricing() });
});

/**
 * @route   GET /api/sessions/active
 * @desc    Obtenir les sessions actives
 * @access  Private
 */
router.get('/active', authenticateToken, async (req, res) => {
  try {
    const { error, value } = filtersSchema.validate(req.query);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Paramètres invalides',
        details: error.details.map(d => d.message)
      });
    }

    const sessions = await sessionService.getActiveSessions(value);

    res.json({
      success: true,
      sessions: sessions
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des sessions actives:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   GET /api/sessions/history
 * @desc    Obtenir l'historique des sessions
 * @access  Private
 */
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const { error, value } = filtersSchema.validate(req.query);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Paramètres invalides',
        details: error.details.map(d => d.message)
      });
    }

    const sessions = await sessionService.getSessionHistory(value);

    res.json({
      success: true,
      sessions: sessions
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération de l\'historique des sessions:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   PUT /api/sessions/:id/timer
 * @desc    Mettre à jour le timer d'une session
 * @access  Private
 */
router.put('/:id/timer', authenticateToken, async (req, res) => {
  try {
    const { error: paramsError } = Joi.object({
      id: Joi.number().integer().positive().required()
    }).validate(req.params);

    if (paramsError) {
      return res.status(400).json({
        success: false,
        error: 'ID de session invalide'
      });
    }

    const { error, value } = updateTimerSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Données invalides',
        details: error.details.map(d => d.message)
      });
    }

    const session = await sessionService.updateSessionTimer(
      parseInt(req.params.id),
      value.action
    );

    res.json({
      success: true,
      session: session
    });
  } catch (error) {
    logger.error('Erreur lors de la mise à jour du timer:', error.message);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/sessions/:id/checkout
 * @desc    Checkout d'une session
 * @access  Private
 */
router.put('/:id/checkout', authenticateToken, async (req, res) => {
  try {
    const { error: paramsError } = Joi.object({
      id: Joi.number().integer().positive().required()
    }).validate(req.params);

    if (paramsError) {
      return res.status(400).json({
        success: false,
        error: 'ID de session invalide'
      });
    }

    const { error, value } = checkoutSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Données invalides',
        details: error.details.map(d => d.message)
      });
    }

    const result = await sessionService.checkoutSession(
      parseInt(req.params.id),
      value.paymentMethod,
      value.amountPaid,
      req.user.id
    );

    res.json(result);
  } catch (error) {
    logger.error('Erreur lors du checkout de la session:', error.message);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   GET /api/sessions/:id
 * @desc    Obtenir une session par ID
 * @access  Private
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { error } = Joi.object({
      id: Joi.number().integer().positive().required()
    }).validate(req.params);

    if (error) {
      return res.status(400).json({
        success: false,
        error: 'ID de session invalide'
      });
    }

    const { Session } = require('../models');
    const session = await Session.findByPk(req.params.id, {
      include: [
        { model: require('../models/Client'), as: 'client' },
        { model: require('../models/User'), as: 'user' }
      ]
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session non trouvée'
      });
    }

    res.json({
      success: true,
      session: session
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération de la session:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   PUT /api/sessions/:id
 * @desc    Mettre à jour une session (notes, etc.)
 * @access  Private
 */
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { error: paramsError } = Joi.object({
      id: Joi.number().integer().positive().required()
    }).validate(req.params);

    if (paramsError) {
      return res.status(400).json({
        success: false,
        error: 'ID de session invalide'
      });
    }

    const { notes } = req.body;
    
    if (!notes && notes !== '') {
      return res.status(400).json({
        success: false,
        error: 'Au moins un champ doit être fourni'
      });
    }

    const { Session } = require('../models');
    const session = await Session.findByPk(req.params.id);

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session non trouvée'
      });
    }

    await session.update({ notes });

    res.json({
      success: true,
      session: session
    });
  } catch (error) {
    logger.error('Erreur lors de la mise à jour de la session:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   DELETE /api/sessions/:id
 * @desc    Annuler une session ouverte par erreur
 * @access  Private
 */
router.delete('/:id(\\d+)', authenticateToken, async (req, res) => {
  try {
    await sessionService.cancelSession(parseInt(req.params.id), req.user.id);
    res.json({ success: true, message: 'Session annulée' });
  } catch (error) {
    logger.error(`Erreur lors de l'annulation de la session: ${error.message}`);
    res.status(400).json({ success: false, error: error.message });
  }
});

module.exports = router;