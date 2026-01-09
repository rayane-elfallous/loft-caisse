const { sequelize } = require('../config/database');
const User = require('./User');
const Client = require('./Client');
const Session = require('./Session');
const Product = require('./Product');
const Sale = require('./Sale');
const SaleItem = require('./SaleItem');
const Refund = require('./Refund');

// Définir les relations
Object.values(sequelize.models)
  .filter(model => typeof model.associate === 'function')
  .forEach(model => model.associate(sequelize.models));

// Synchronisation des modèles (optionnel, généralement gérée par des migrations)
const syncModels = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('✅ Modèles synchronisés avec succès');
  } catch (error) {
    console.error('❌ Erreur lors de la synchronisation des modèles:', error);
  }
};

module.exports = {
  sequelize,
  User,
  Client,
  Session,
  Product,
  Sale,
  SaleItem,
  Refund,
  syncModels
};