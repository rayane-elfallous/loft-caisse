/**
 * Les tests effacent tout entre chaque cas : ils ont leur propre base, jamais celle de la caisse.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env'), quiet: true });

process.env.NODE_ENV = 'test';
process.env.DB_NAME = 'loft_work_lounge_test';
process.env.JWT_SECRET = require('crypto').randomBytes(32).toString('hex');
process.env.RATE_LIMIT_MAX_REQUESTS = '1000';
