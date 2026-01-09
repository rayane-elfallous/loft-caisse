const redis = require('redis');
const logger = require('../utils/logger');

// Configuration Redis (optionnel pour la v1)
const redisConfig = {
  development: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
    db: process.env.REDIS_DB || 0
  },
  production: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD,
    db: process.env.REDIS_DB || 0,
    retry_strategy: (options) => {
      if (options.error && options.error.code === 'ECONNREFUSED') {
        return new Error('Le serveur Redis refuse la connexion');
      }
      if (options.total_retry_time > 1000 * 60 * 60) {
        return new Error('Trop de tentatives de reconnexion à Redis');
      }
      return Math.min(options.attempt * 100, 3000);
    }
  }
};

const env = process.env.NODE_ENV || 'development';
const config = redisConfig[env];

let client = null;

/**
 * Initialisation du client Redis
 */
const initRedis = () => {
  if (client) {
    return client;
  }

  try {
    client = redis.createClient({
      host: config.host,
      port: config.port,
      password: config.password,
      db: config.db
    });

    client.on('connect', () => {
      logger.info('✅ Connecté à Redis');
    });

    client.on('error', (err) => {
      logger.error('❌ Erreur Redis:', err);
    });

    client.on('end', () => {
      logger.warn('🔌 Connexion Redis fermée');
    });

    return client;
  } catch (error) {
    logger.error('❌ Impossible d\'initialiser Redis:', error);
    return null;
  }
};

/**
 * Vérification de la connexion Redis
 */
const testConnection = async () => {
  if (!client) {
    return false;
  }

  try {
    await client.ping();
    return true;
  } catch (error) {
    logger.error('❌ Test de connexion Redis échoué:', error);
    return false;
  }
};

/**
 * Cache de session
 */
const sessionCache = {
  set: async (sessionId, data, ttl = 3600) => {
    if (!client) return false;
    try {
      await client.setex(`session:${sessionId}`, ttl, JSON.stringify(data));
      return true;
    } catch (error) {
      logger.error('❌ Erreur lors de la mise en cache de la session:', error);
      return false;
    }
  },

  get: async (sessionId) => {
    if (!client) return null;
    try {
      const data = await client.get(`session:${sessionId}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      logger.error('❌ Erreur lors de la récupération de la session en cache:', error);
      return null;
    }
  },

  del: async (sessionId) => {
    if (!client) return false;
    try {
      await client.del(`session:${sessionId}`);
      return true;
    } catch (error) {
      logger.error('❌ Erreur lors de la suppression de la session en cache:', error);
      return false;
    }
  }
};

/**
 * Cache de statistiques
 */
const statsCache = {
  set: async (key, data, ttl = 300) => { // 5 minutes par défaut
    if (!client) return false;
    try {
      await client.setex(`stats:${key}`, ttl, JSON.stringify(data));
      return true;
    } catch (error) {
      logger.error('❌ Erreur lors de la mise en cache des stats:', error);
      return false;
    }
  },

  get: async (key) => {
    if (!client) return null;
    try {
      const data = await client.get(`stats:${key}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      logger.error('❌ Erreur lors de la récupération des stats en cache:', error);
      return null;
    }
  },

  invalidate: async (pattern) => {
    if (!client) return false;
    try {
      const keys = await client.keys(`stats:${pattern}*`);
      if (keys.length > 0) {
        await client.del(...keys);
      }
      return true;
    } catch (error) {
      logger.error('❌ Erreur lors de l\'invalidation du cache stats:', error);
      return false;
    }
  }
};

/**
 * Rate limiting avec Redis
 */
const rateLimit = {
  check: async (key, limit, windowMs) => {
    if (!client) return { allowed: true, remaining: limit };

    const now = Date.now();
    const windowStart = now - windowMs;

    try {
      // Supprimer les anciennes entrées
      await client.zremrangebyscore(key, 0, windowStart);

      // Compter les requêtes dans la fenêtre
      const current = await client.zcard(key);

      if (current >= limit) {
        return { allowed: false, remaining: 0, resetTime: windowStart + windowMs };
      }

      // Ajouter la nouvelle requête
      await client.zadd(key, now, `${now}-${Math.random()}`);
      await client.expire(key, Math.ceil(windowMs / 1000));

      return { allowed: true, remaining: limit - current - 1 };
    } catch (error) {
      logger.error('❌ Erreur lors du rate limiting:', error);
      return { allowed: true, remaining: limit };
    }
  }
};

module.exports = {
  initRedis,
  testConnection,
  sessionCache,
  statsCache,
  rateLimit,
  getClient: () => client
};