const express = require('express');
const Joi = require('joi');
const { Op, fn, col } = require('sequelize');
const { authenticateToken } = require('../config/auth');
const { Client, Session, Sale, Refund } = require('../models');
const sessionService = require('../services/sessionService');

const router = express.Router();

const fields = {
  name: Joi.string().trim().min(2).max(100).messages({
    'string.empty': 'Le nom est requis',
    'string.min': 'Le nom doit contenir au moins 2 caractères',
    'any.required': 'Le nom est requis'
  }),
  // Les espaces et tirets sont retirés avant la vérification : 06 12-34... -> 061234...
  phone: Joi.string().replace(/[\s.-]/g, '').pattern(/^\+?\d{6,15}$/).allow('', null).messages({
    'string.pattern.base': 'Numéro de téléphone invalide'
  }),
  email: Joi.string().email().max(255).allow('', null).messages({
    'string.email': 'Adresse email invalide'
  }),
  language: Joi.string().valid('fr', 'en', 'ar'),
  notes: Joi.string().max(1000).allow('', null)
};
const createSchema = Joi.object({ ...fields, name: fields.name.required() });
const updateSchema = Joi.object(fields).min(1);

const validate = (schema, body) => {
  const { error, value } = schema.validate(body, { abortEarly: false });
  if (error) {
    const details = error.details.map(d => d.message);
    throw Object.assign(new Error(details[0]), { status: 400 });
  }
  // Un champ vide devient NULL en base
  for (const key of ['phone', 'email', 'notes']) {
    if (value[key] === '') value[key] = null;
  }
  return value;
};

const findClient = async (id) => {
  const client = /^\d+$/.test(id) ? await Client.findOne({ where: { id, is_active: true } }) : null;
  if (!client) throw Object.assign(new Error('Client non trouvé'), { status: 404 });
  return client;
};

// Transmet les erreurs des fonctions async au errorHandler
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);

const listClients = (search) => {
  const where = { is_active: true };
  if (search) {
    const like = { [Op.iLike]: `%${search}%` };
    where[Op.or] = [{ name: like }, { phone: like }, { email: like }];
  }
  return Client.findAll({ where, order: [['name', 'ASC']] });
};

// Visites, dernière visite et dépenses (remboursements déduits) de chaque client
const withActivity = async (clients) => {
  const client_id = clients.map(client => client.id);
  const [visits, sales, refunds] = await Promise.all([
    Session.findAll({
      attributes: ['client_id', [fn('COUNT', col('id')), 'count'], [fn('MAX', col('start_time')), 'last']],
      where: { client_id },
      group: ['client_id'],
      raw: true
    }),
    Sale.findAll({
      attributes: ['client_id', [fn('SUM', col('amount')), 'total']],
      where: { client_id },
      group: ['client_id'],
      raw: true
    }),
    Refund.findAll({
      attributes: [[col('sale.client_id'), 'client_id'], [fn('SUM', col('Refund.amount')), 'total']],
      include: [{ model: Sale, as: 'sale', attributes: [], where: { client_id } }],
      group: [col('sale.client_id')],
      raw: true
    })
  ]);
  const byClient = (rows) => new Map(rows.map(row => [row.client_id, row]));
  const [visitMap, saleMap, refundMap] = [visits, sales, refunds].map(byClient);

  return clients.map(client => ({
    ...client.toJSON(),
    sessionCount: Number(visitMap.get(client.id)?.count || 0),
    lastVisit: visitMap.get(client.id)?.last || null,
    totalSpent: Number(saleMap.get(client.id)?.total || 0) - Number(refundMap.get(client.id)?.total || 0)
  }));
};

router.use(authenticateToken);

router.get('/', handle(async (req, res) => {
  res.json({ success: true, clients: await withActivity(await listClients(req.query.search)) });
}));

router.get('/search', handle(async (req, res) => {
  res.json({ success: true, clients: await listClients(req.query.q) });
}));

router.get('/:id', handle(async (req, res) => {
  res.json({ success: true, client: await findClient(req.params.id) });
}));

router.get('/:id/sessions', handle(async (req, res) => {
  const client = await findClient(req.params.id);
  const [active, history] = await Promise.all([
    sessionService.getActiveSessions({ clientId: client.id }),
    sessionService.getSessionHistory({ clientId: client.id })
  ]);
  res.json({ success: true, sessions: [...active, ...history] });
}));

router.post('/', handle(async (req, res) => {
  const client = await Client.create(validate(createSchema, req.body));
  res.status(201).json({ success: true, client });
}));

router.put('/:id', handle(async (req, res) => {
  const client = await findClient(req.params.id);
  await client.update(validate(updateSchema, req.body));
  res.json({ success: true, client });
}));

// Désactivation : l'historique des sessions et des ventes est conservé
router.delete('/:id', handle(async (req, res) => {
  const client = await findClient(req.params.id);
  const open = await Session.count({
    where: { client_id: client.id, status: { [Op.in]: ['active', 'paused'] } }
  });
  if (open) {
    throw Object.assign(new Error('Ce client a une session en cours'), { status: 400 });
  }
  await client.update({ is_active: false });
  res.json({ success: true, message: 'Client supprimé' });
}));

module.exports = router;
