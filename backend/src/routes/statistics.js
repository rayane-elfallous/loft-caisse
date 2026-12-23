const express = require('express');
const Joi = require('joi');
const { authenticateToken } = require('../config/auth');
const statisticService = require('../services/statisticService');
const logger = require('../utils/logger');

const router = express.Router();

// Schémas de validation Joi
const dateRangeSchema = Joi.object({
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional()
}).custom((value, helpers) => {
  if (value.startDate && value.endDate && value.startDate > value.endDate) {
    return helpers.error('startDate.greaterThanEndDate');
  }
  return value;
}).messages({
  'startDate.greaterThanEndDate': 'La date de début doit être antérieure à la date de fin'
});

const sessionAnalyticsSchema = Joi.object({
  clientId: Joi.number().integer().positive().optional(),
  sessionType: Joi.string().valid('half_day', 'full_day').optional(),
  sessionCategory: Joi.string().valid('regular', 'premium').optional(),
  status: Joi.string().valid('active', 'paused', 'completed').optional(),
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional()
});

const clientAnalyticsSchema = Joi.object({
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional()
});

const reportSchema = Joi.object({
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().greater(Joi.ref('startDate')).required(),
  offset: Joi.number().integer().min(-840).max(840).default(0)
}).custom((value, helpers) =>
  (value.endDate - value.startDate > 100 * 24 * 60 * 60 * 1000 ? helpers.error('period.tooLong') : value)
).messages({
  'date.greater': 'La date de fin doit être après la date de début',
  'period.tooLong': 'La période ne peut pas dépasser 100 jours'
});

/**
 * @route   GET /api/statistics/report?startDate&endDate&offset
 * @desc    Bilan d'une période (fin exclue), comparé à la période précédente
 * @access  Private
 */
router.get('/report', authenticateToken, async (req, res) => {
  const { error, value } = reportSchema.validate(req.query);
  if (error) {
    return res.status(400).json({ success: false, error: error.details[0].message });
  }
  try {
    const report = await statisticService.getReport(value.startDate, value.endDate, value.offset);
    res.json({ success: true, report });
  } catch (error) {
    logger.error('Erreur lors du calcul du bilan:', error.message);
    res.status(500).json({ success: false, error: 'Erreur serveur interne' });
  }
});

/**
 * @route   GET /api/statistics/overview
 * @desc    Sessions en cours, stock bas et dernières ventes
 * @access  Private
 */
router.get('/overview', authenticateToken, async (req, res) => {
  try {
    res.json({ success: true, overview: await statisticService.getOverview() });
  } catch (error) {
    logger.error('Erreur lors de la lecture du tableau de bord:', error.message);
    res.status(500).json({ success: false, error: 'Erreur serveur interne' });
  }
});

/**
 * @route   GET /api/statistics/daily/:date
 * @desc    Obtenir les statistiques quotidiennes
 * @access  Private
 */
router.get('/daily/:date', authenticateToken, async (req, res) => {
  try {
    const { error } = Joi.object({
      date: Joi.date().iso().required()
    }).validate(req.params);

    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Date invalide'
      });
    }

    const stats = await statisticService.getDailyStats(req.params.date);

    res.json({
      success: true,
      stats: stats
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des stats quotidiennes:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   GET /api/statistics/monthly/:year/:month
 * @desc    Obtenir les statistiques mensuelles
 * @access  Private
 */
router.get('/monthly/:year/:month', authenticateToken, async (req, res) => {
  try {
    const { error } = Joi.object({
      year: Joi.number().integer().min(2020).max(2030).required(),
      month: Joi.number().integer().min(1).max(12).required()
    }).validate({
      year: parseInt(req.params.year),
      month: parseInt(req.params.month)
    });

    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Paramètres de date invalides'
      });
    }

    const stats = await statisticService.getMonthlyStats(
      parseInt(req.params.month),
      parseInt(req.params.year)
    );

    res.json({
      success: true,
      stats: stats
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération des stats mensuelles:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   GET /api/statistics/sessions
 * @desc    Obtenir l'analyse des sessions
 * @access  Private
 */
router.get('/sessions', authenticateToken, async (req, res) => {
  try {
    const { error, value } = sessionAnalyticsSchema.validate(req.query);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Paramètres invalides',
        details: error.details.map(d => d.message)
      });
    }

    const analytics = await statisticService.getSessionAnalytics(value);

    res.json({
      success: true,
      analytics: analytics
    });
  } catch (error) {
    logger.error('Erreur lors de l\'analyse des sessions:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   GET /api/statistics/products/top
 * @desc    Obtenir le top des produits
 * @access  Private
 */
router.get('/products/top', authenticateToken, async (req, res) => {
  try {
    const { error, value } = dateRangeSchema.validate(req.query);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Paramètres de date invalides',
        details: error.details.map(d => d.message)
      });
    }

    // Validation des dates
    if (!value.startDate || !value.endDate) {
      return res.status(400).json({
        success: false,
        error: 'Les dates de début et de fin sont requises'
      });
    }

    const limit = req.query.limit ? parseInt(req.query.limit) : 10;
    
    if (limit < 1 || limit > 100) {
      return res.status(400).json({
        success: false,
        error: 'La limite doit être comprise entre 1 et 100'
      });
    }

    const topProducts = await statisticService.getTopProducts(
      value.startDate,
      value.endDate,
      limit
    );

    res.json({
      success: true,
      topProducts: topProducts
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération du top produits:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   GET /api/statistics/clients
 * @desc    Obtenir l'analyse des clients
 * @access  Private
 */
router.get('/clients', authenticateToken, async (req, res) => {
  try {
    const { error, value } = clientAnalyticsSchema.validate(req.query);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Paramètres invalides',
        details: error.details.map(d => d.message)
      });
    }

    const analytics = await statisticService.getClientAnalytics(value);

    res.json({
      success: true,
      analytics: analytics
    });
  } catch (error) {
    logger.error('Erreur lors de l\'analyse des clients:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   GET /api/statistics/summary
 * @desc    Obtenir un résumé des statistiques
 * @access  Private
 */
router.get('/summary', authenticateToken, async (req, res) => {
  try {
    const { error, value } = dateRangeSchema.validate(req.query);
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Paramètres de date invalides',
        details: error.details.map(d => d.message)
      });
    }

    // Récupérer les stats quotidiennes pour la période
    const today = new Date();
    const startDate = value.startDate || new Date(today.getFullYear(), today.getMonth(), 1);
    const endDate = value.endDate || today;

    const dailyStats = [];
    const currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      try {
        const stats = await statisticService.getDailyStats(currentDate);
        dailyStats.push(stats);
      } catch (error) {
        logger.warn(`Impossible de calculer les stats pour ${currentDate.toISOString()}`);
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    // Calculer les totaux
    const totalRevenue = dailyStats.reduce((sum, day) => sum + day.totalRevenue, 0);
    const totalSessions = dailyStats.reduce((sum, day) => sum + day.totalSessions, 0);
    const totalSales = dailyStats.reduce((sum, day) => sum + day.totalSales, 0);
    const avgDailyRevenue = dailyStats.length > 0 ? totalRevenue / dailyStats.length : 0;

    const summary = {
      period: {
        start: startDate,
        end: endDate
      },
      totals: {
        revenue: parseFloat(totalRevenue.toFixed(2)),
        sessions: totalSessions,
        sales: totalSales
      },
      averages: {
        dailyRevenue: parseFloat(avgDailyRevenue.toFixed(2)),
        ticket: totalSales > 0 ? parseFloat((totalRevenue / totalSales).toFixed(2)) : 0
      },
      bestDay: dailyStats.length > 0 ? statisticService.findBestDay(dailyStats) : null,
      worstDay: dailyStats.length > 0 ? statisticService.findWorstDay(dailyStats) : null
    };

    res.json({
      success: true,
      summary: summary
    });
  } catch (error) {
    logger.error('Erreur lors de la récupération du résumé des stats:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

/**
 * @route   GET /api/statistics/export
 * @desc    Exporter les statistiques (à implémenter)
 * @access  Private
 */
router.get('/export', authenticateToken, async (req, res) => {
  try {
    // Cette route servira pour l'export CSV/Excel
    // À implémenter selon les besoins
    res.status(501).json({
      success: false,
      error: 'Fonctionnalité d\'export non implémentée'
    });
  } catch (error) {
    logger.error('Erreur lors de l\'export des stats:', error.message);
    res.status(500).json({
      success: false,
      error: 'Erreur serveur interne'
    });
  }
});

module.exports = router;