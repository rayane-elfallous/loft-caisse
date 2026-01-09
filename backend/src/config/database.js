const { Sequelize } = require('sequelize');
const winston = require('../utils/logger');

// Configuration de la base de données
const dbConfig = {
  development: {
    username: process.env.DB_USER || 'loft_user',
    password: process.env.DB_PASSWORD || 'loft123',
    database: process.env.DB_NAME || 'loft_work_lounge',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    dialectOptions: {
      ssl: false,
      application_name: 'loft-work-lounge-backend'
    }
  },
  test: {
    username: process.env.DB_USER || 'loft_user',
    password: process.env.DB_PASSWORD || 'loft123',
    database: process.env.DB_NAME || 'loft_work_lounge_test',
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false,
    dialectOptions: {
      ssl: false,
      application_name: 'loft-work-lounge-backend-test'
    }
  },
  production: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: false,
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    }
  }
};

const env = process.env.NODE_ENV || 'development';
const config = dbConfig[env];

// Initialisation de Sequelize
const sequelize = new Sequelize(
  config.database,
  config.username,
  config.password,
  {
    host: config.host,
    port: config.port,
    dialect: config.dialect,
    dialectOptions: config.dialectOptions,
    logging: config.logging,
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: true,
      underscored: true,
      freezeTableName: true
    }
  }
);

// Test de connexion
const testConnection = async () => {
  try {
    // Afficher les informations de connexion (sans mot de passe)
    console.log('🔍 Informations de connexion PostgreSQL:');
    console.log(`  Host: ${config.host}`);
    console.log(`  Port: ${config.port}`);
    console.log(`  Database: ${config.database}`);
    console.log(`  Username: ${config.username}`);
    console.log(`  Dialect: ${config.dialect}`);
    console.log(`  SSL: ${config.dialectOptions?.ssl ? 'Oui' : 'Non'}`);
    
    await sequelize.authenticate();
    winston.info('✅ Connexion à la base de données établie avec succès');
  } catch (error) {
    console.log('❌ Erreur de connexion PostgreSQL:', error.message);
    console.log('   Code d\'erreur:', error.original?.code);
    console.log('   Détails:', error.original);
    winston.error('❌ Impossible de se connecter à la base de données:', error);
    throw error;
  }
};

module.exports = {
  sequelize,
  testConnection,
  config
};