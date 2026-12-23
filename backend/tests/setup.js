const { sequelize } = require('../src/models');

// Dernière sécurité avant d'effacer quoi que ce soit
if (!sequelize.config.database.endsWith('_test')) {
  throw new Error(`Tests refusés sur la base « ${sequelize.config.database} »`);
}

beforeEach(() => sequelize.truncate({ cascade: true, restartIdentity: true }));

afterAll(() => sequelize.close());
