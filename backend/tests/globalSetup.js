require('./env');
const { Client } = require('pg');

// Crée la base de test si besoin, puis des tables neuves
module.exports = async () => {
  const { config, sequelize } = require('../src/config/database');
  const pg = new Client({
    host: config.host,
    port: config.port,
    user: config.username,
    password: config.password,
    database: 'postgres'
  });
  await pg.connect();
  const { rowCount } = await pg.query('SELECT 1 FROM pg_database WHERE datname = $1', [config.database]);
  if (rowCount === 0) await pg.query(`CREATE DATABASE "${config.database}"`);
  await pg.end();

  require('../src/models');
  await sequelize.sync({ force: true });
  await sequelize.close();
};
