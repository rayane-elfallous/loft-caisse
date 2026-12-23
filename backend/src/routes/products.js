const express = require('express');
const Joi = require('joi');
const { authenticateToken } = require('../config/auth');
const productService = require('../services/productService');
const logger = require('../utils/logger');

const router = express.Router();

// Schémas de validation Joi
const createProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    'string.empty': 'Le nom est requis',
    'string.min': 'Le nom doit contenir au moins 2 caractères',
    'string.max': 'Le nom ne peut pas dépasser 100 caractères',
    'any.required': 'Le nom est requis'
  }),
  price: Joi.number().positive().required().messages({
    'number.base': 'Le prix doit être un nombre',
    'number.positive': 'Le prix doit être positif',
    'any.required': 'Le prix est requis'
  }),
  category: Joi.string().trim().max(50).allow('', null).empty('').optional().messages({
    'string.max': 'La catégorie ne peut pas dépasser 50 caractères'
  }),
  description: Joi.string().max(500).allow('', null).optional().messages({
    'string.max': 'La description ne peut pas dépasser 500 caractères'
  }),
  // null = stock non suivi (boissons préparées sur place)
  stock: Joi.number().integer().min(0).allow(null).optional().messages({
    'number.base': 'Le stock doit être un nombre entier',
    'number.integer': 'Le stock doit être un nombre entier',
    'number.min': 'Le stock ne peut pas être négatif'
  }),
  image_url: Joi.string().uri().optional().messages({
    'string.uri': 'L\'URL de l\'image doit être valide'
  }),
  barcode: Joi.string().max(100).optional().messages({
    'string.max': 'Le code-barres ne peut pas dépasser 100 caractères'
  })
});

const updateProductSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).optional().messages({
    'string.empty': 'Le nom est requis',
    'string.min': 'Le nom doit contenir au moins 2 caractères',
    'string.max': 'Le nom ne peut pas dépasser 100 caractères'
  }),
  price: Joi.number().positive().optional().messages({
    'number.base': 'Le prix doit être un nombre',
    'number.positive': 'Le prix doit être positif'
  }),
  category: Joi.string().trim().max(50).allow('', null).empty('').optional().messages({
    'string.max': 'La catégorie ne peut pas dépasser 50 caractères'
  }),
  description: Joi.string().max(500).allow('', null).optional().messages({
    'string.max': 'La description ne peut pas dépasser 500 caractères'
  }),
  // null = stock non suivi (boissons préparées sur place)
  stock: Joi.number().integer().min(0).allow(null).optional().messages({
    'number.base': 'Le stock doit être un nombre entier',
    'number.integer': 'Le stock doit être un nombre entier',
    'number.min': 'Le stock ne peut pas être négatif'
  }),
  image_url: Joi.string().uri().optional().messages({
    'string.uri': 'L\'URL de l\'image doit être valide'
  }),
  barcode: Joi.string().max(100).optional().messages({
    'string.max': 'Le code-barres ne peut pas dépasser 100 caractères'
  }),
  is_available: Joi.boolean().optional()
});

const updateStockSchema = Joi.object({
  quantity: Joi.number().integer().required().messages({
    'number.base': 'La quantité doit être un nombre entier',
    'any.required': 'La quantité est requise'
  })
});

const filtersSchema = Joi.object({
  category: Joi.string().optional(),
  available: Joi.boolean().optional(),
  search: Joi.string().optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  offset: Joi.number().integer().min(0).optional()
});

/**
 * @route   GET /api/products
 * @desc    Obtenir tous les produits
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

    const products = await productService.getAllProducts(value);

    res.json({
      success: true,
      products: products
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des produits:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   GET /api/products/categories
 * @desc    Obtenir les catégories de produits
 * @access  Private
 */
router.get('/categories', authenticateToken, async (req, res) => {
  try {
    const categories = await productService.getProductCategories();

    res.json({
      success: true,
      categories: categories
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des catégories:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   GET /api/products/stats
 * @desc    Obtenir les statistiques des produits
 * @access  Private
 */
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const stats = await productService.getProductStats();

    res.json({
      success: true,
      stats: stats
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des stats produits:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   GET /api/products/search/:query
 * @desc    Rechercher des produits
 * @access  Private
 */
router.get('/search/:query', authenticateToken, async (req, res) => {
  try {
    const { query } = req.params;
    
    if (!query || query.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'La requête de recherche doit contenir au moins 2 caractères'
      });
    }

    const products = await productService.searchProducts(query);

    res.json({
      success: true,
      products: products
    });
  } catch (error) {
    logger.error('Erreur lors de la recherche de produits:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   GET /api/products/:id
 * @desc    Obtenir un produit par ID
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
        error: 'ID de produit invalide'
      });
    }

    const product = await productService.getProductById(parseInt(req.params.id));

    res.json({
      success: true,
      product: product
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération du produit:', error.message);
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   POST /api/products
 * @desc    Créer un nouveau produit
 * @access  Private
 */
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { error, value } = createProductSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message,
        details: error.details.map(d => d.message)
      });
    }

    const product = await productService.createProduct(value, req.user.id);

    res.status(201).json({
      success: true,
      product: product
    });
  } catch (error) {
    logger.error('Erreur lors de la création du produit:', error.message);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/products/:id
 * @desc    Mettre à jour un produit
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
        error: 'ID de produit invalide'
      });
    }

    const { error, value } = updateProductSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message,
        details: error.details.map(d => d.message)
      });
    }

    const product = await productService.updateProduct(
      parseInt(req.params.id),
      value,
      req.user.id
    );

    res.json({
      success: true,
      product: product
    });
  } catch (error) {
    logger.error('Erreur lors de la mise à jour du produit:', error.message);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   DELETE /api/products/:id
 * @desc    Désactiver un produit (soft delete)
 * @access  Private
 */
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { error } = Joi.object({
      id: Joi.number().integer().positive().required()
    }).validate(req.params);

    if (error) {
      return res.status(400).json({
        success: false,
        error: 'ID de produit invalide'
      });
    }

    const result = await productService.deleteProduct(
      parseInt(req.params.id),
      req.user.id
    );

    res.json(result);
  } catch (error) {
    logger.error('Erreur lors de la suppression du produit:', error.message);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/products/:id/toggle
 * @desc    Activer/désactiver un produit
 * @access  Private
 */
router.put('/:id/toggle', authenticateToken, async (req, res) => {
  try {
    const { error: paramsError } = Joi.object({
      id: Joi.number().integer().positive().required()
    }).validate(req.params);

    if (paramsError) {
      return res.status(400).json({
        success: false,
        error: 'ID de produit invalide'
      });
    }

    const { isAvailable } = req.body;
    
    if (typeof isAvailable !== 'boolean') {
      return res.status(400).json({
        success: false,
        error: 'Le statut d\'activation doit être un booléen'
      });
    }

    const product = await productService.toggleProductAvailability(
      parseInt(req.params.id),
      isAvailable,
      req.user.id
    );

    res.json({
      success: true,
      product: product
    });
  } catch (error) {
    logger.error('Erreur lors de la modification de l\'état du produit:', error.message);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/products/:id/stock
 * @desc    Mettre à jour le stock d'un produit
 * @access  Private
 */
router.put('/:id/stock', authenticateToken, async (req, res) => {
  try {
    const { error: paramsError } = Joi.object({
      id: Joi.number().integer().positive().required()
    }).validate(req.params);

    if (paramsError) {
      return res.status(400).json({
        success: false,
        error: 'ID de produit invalide'
      });
    }

    const { error, value } = updateStockSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message,
        details: error.details.map(d => d.message)
      });
    }

    const product = await productService.updateStock(
      parseInt(req.params.id),
      value.quantity,
      req.user.id
    );

    res.json({
      success: true,
      product: product,
      message: `Stock mis à jour de ${value.quantity > 0 ? 'ajout' : 'retrait'} de ${Math.abs(value.quantity)} unités`
    });
  } catch (error) {
    logger.error('Erreur lors de la mise à jour du stock:', error.message);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;