const { sequelize } = require('../src/config/database');

// Configuration des tests
beforeAll(async () => {
  // S'assurer que la base de données est prête
  await sequelize.authenticate();
});

afterAll(async () => {
  // Nettoyer après les tests
  await sequelize.close();
});

beforeEach(async () => {
  // Nettoyer les données entre chaque test
  const models = Object.values(sequelize.models);
  for (const model of models) {
    if (model.truncate) {
      await model.truncate({ cascade: true });
    }
  }
});