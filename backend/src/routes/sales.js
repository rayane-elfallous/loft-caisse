const express = require('express');
const Joi = require('joi');
const { authenticateToken } = require('../config/auth');
const saleService = require('../services/saleService');
const logger = require('../utils/logger');

const router = express.Router();

// Schémas de validation Joi
const createSaleSchema = Joi.object({
  items: Joi.array().items(
    Joi.object({
      productId: Joi.number().integer().positive().required(),
      quantity: Joi.number().integer().min(1).required()
    })
  ).min(1).required().messages({
    'array.min': 'Au moins un produit doit être ajouté',
    'any.required': 'Les items sont requis'
  }),
  paymentMethod: Joi.string().valid('cash', 'card').required().messages({
    'any.only': 'Méthode de paiement invalide',
    'any.required': 'La méthode de paiement est requise'
  }),
  amountPaid: Joi.number().positive().required().messages({
    'number.base': 'Le montant payé doit être un nombre',
    'number.positive': 'Le montant payé doit être positif',
    'any.required': 'Le montant payé est requis'
  }),
  clientId: Joi.number().integer().positive().optional().messages({
    'number.base': 'L\'ID client doit être un nombre',
    'number.positive': 'L\'ID client doit être positif'
  })
});

const createSessionSaleSchema = Joi.object({
  sessionId: Joi.number().integer().positive().required().messages({
    'number.base': 'L\'ID session doit être un nombre',
    'number.positive': 'L\'ID session doit être positif',
    'any.required': 'L\'ID session est requis'
  }),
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

const createRefundSchema = Joi.object({
  amount: Joi.number().positive().required().messages({
    'number.base': 'Le montant doit être un nombre',
    'number.positive': 'Le montant doit être positif',
    'any.required': 'Le montant est requis'
  }),
  reason: Joi.string().min(5).max(500).required().messages({
    'string.min': 'La raison doit contenir au moins 5 caractères',
    'string.max': 'La raison ne peut pas dépasser 500 caractères',
    'any.required': 'La raison est requise'
  })
});

const cancelSaleSchema = Joi.object({
  reason: Joi.string().min(5).max(500).required().messages({
    'string.min': 'La raison doit contenir au moins 5 caractères',
    'string.max': 'La raison ne peut pas dépasser 500 caractères',
    'any.required': 'La raison est requise'
  })
});

const filtersSchema = Joi.object({
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional(),
  type: Joi.string().valid('session', 'product').optional(),
  userId: Joi.number().integer().positive().optional(),
  clientId: Joi.number().integer().positive().optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  offset: Joi.number().integer().min(0).optional()
});

/**
 * @route   POST /api/sales/pos
 * @desc    Créer une vente POS
 * @access  Private
 */
router.post('/pos', authenticateToken, async (req, res) => {
  try {
    const { error, value } = createSaleSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Données invalides',
        details: error.details.map(d => d.message)
      });
    }

    const result = await saleService.createSalePOS(
      value.items,
      value.paymentMethod,
      value.amountPaid,
      req.user.id,
      value.clientId
    );

    res.status(201).json(result);
  } catch (error) {
    logger.error('Erreur lors de la création de la vente POS:', error.message);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   POST /api/sales/session
 * @desc    Créer une vente de session
 * @access  Private
 */
router.post('/session', authenticateToken, async (req, res) => {
  try {
    const { error, value } = createSessionSaleSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Données invalides',
        details: error.details.map(d => d.message)
      });
    }

    const result = await saleService.createSessionSale(
      value.sessionId,
      value.paymentMethod,
      value.amountPaid,
      req.user.id
    );

    res.status(201).json(result);
  } catch (error) {
    logger.error('Erreur lors de la création de la vente de session:', error.message);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   GET /api/sales
 * @desc    Obtenir l'historique des ventes
 * @access  Private
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { error, value } = filtersSchema.validate(req.query);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Paramètres invalides',
        details: error.details.map(d => d.message)
      });
    }

    const sales = await saleService.getSalesHistory(value);

    res.json({
      success: true,
      sales: sales
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération de l\'historique des ventes:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   GET /api/sales/:id
 * @desc    Obtenir une vente par ID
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
        error: 'ID de vente invalide'
      });
    }

    const sale = await saleService.getSaleById(parseInt(req.params.id));

    res.json({
      success: true,
      sale: sale
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération de la vente:', error.message);
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   POST /api/sales/:id/refund
 * @desc    Créer un remboursement
 * @access  Private
 */
router.post('/:id/refund', authenticateToken, async (req, res) => {
  try {
    const { error: paramsError } = Joi.object({
      id: Joi.number().integer().positive().required()
    }).validate(req.params);

    if (paramsError) {
      return res.status(400).json({
        success: false,
        error: 'ID de vente invalide'
      });
    }

    const { error, value } = createRefundSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Données invalides',
        details: error.details.map(d => d.message)
      });
    }

    const refund = await saleService.createRefund(
      parseInt(req.params.id),
      value.amount,
      value.reason,
      req.user.id
    );

    res.status(201).json({
      success: true,
      refund: refund
    });
  } catch (error) {
    logger.error('Erreur lors de la création du remboursement:', error.message);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   DELETE /api/sales/:id
 * @desc    Annuler une vente
 * @access  Private
 */
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { error: paramsError } = Joi.object({
      id: Joi.number().integer().positive().required()
    }).validate(req.params);

    if (paramsError) {
      return res.status(400).json({
        success: false,
        error: 'ID de vente invalide'
      });
    }

    const { error, value } = cancelSaleSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Données invalides',
        details: error.details.map(d => d.message)
      });
    }

    const result = await saleService.cancelSale(
      parseInt(req.params.id),
      value.reason,
      req.user.id
    );

    res.json(result);
  } catch (error) {
    logger.error('Erreur lors de l\'annulation de la vente:', error.message);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   GET /api/sales/stats
 * @desc    Obtenir les statistiques des ventes
 * @access  Private
 */
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const { error, value } = filtersSchema.validate(req.query);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Paramètres invalides',
        details: error.details.map(d => d.message)
      });
    }

    const stats = await saleService.getSalesStats(value);

    res.json({
      success: true,
      stats: stats
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des stats de ventes:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

module.exports = router;