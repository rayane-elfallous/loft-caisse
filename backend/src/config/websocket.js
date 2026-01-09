const WebSocket = require('ws');
const logger = require('../utils/logger');

class WebSocketService {
  constructor(server) {
    this.wss = new WebSocket.Server({ server });
    this.clients = new Map();
    this.sessions = new Map();

    this.setupEvents();
  }

  setupEvents() {
    this.wss.on('connection', (ws, req) => {
      const userId = this.extractUserId(req);
      const clientId = this.generateClientId();

      this.clients.set(clientId, { ws, userId, clientId });

      logger.info(`Client WebSocket connecté: ${clientId} (User: ${userId})`);

      // Envoyer l'état initial
      this.sendInitialData(ws, userId);

      ws.on('message', (message) => {
        this.handleMessage(ws, clientId, message);
      });

      ws.on('close', () => {
        this.clients.delete(clientId);
        logger.info(`Client WebSocket déconnecté: ${clientId}`);
      });

      ws.on('error', (error) => {
        logger.error(`Erreur WebSocket pour ${clientId}:`, error);
      });
    });
  }

  extractUserId(req) {
    // Extraire l'ID utilisateur du token JWT dans les headers
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return null;
    }

    try {
      const jwt = require('jsonwebtoken');
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production');
      return decoded.id;
    } catch (error) {
      logger.warn('Token JWT invalide dans la connexion WebSocket');
      return null;
    }
  }

  generateClientId() {
    return `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  sendInitialData(ws, userId) {
    // Envoyer les sessions actives pour cet utilisateur
    this.send(ws, {
      type: 'initial_data',
      data: {
        timestamp: new Date().toISOString()
      }
    });
  }

  handleMessage(ws, clientId, message) {
    try {
      const data = JSON.parse(message);

      switch (data.type) {
        case 'subscribe_sessions':
          this.subscribeToSessions(ws, clientId, data.payload);
          break;
        case 'subscribe_stats':
          this.subscribeToStats(ws, clientId, data.payload);
          break;
        case 'ping':
          this.send(ws, { type: 'pong', timestamp: Date.now() });
          break;
        default:
          logger.warn(`Message WebSocket inconnu: ${data.type}`);
      }
    } catch (error) {
      logger.error('Erreur lors du traitement du message WebSocket:', error);
    }
  }

  subscribeToSessions(ws, clientId, payload) {
    // S'abonner aux mises à jour de sessions
    this.sessions.set(clientId, ws);
    this.send(ws, {
      type: 'session_subscription',
      data: { status: 'subscribed' }
    });
  }

  subscribeToStats(ws, clientId, payload) {
    // S'abonner aux mises à jour de statistiques
    this.send(ws, {
      type: 'stats_subscription',
      data: { status: 'subscribed' }
    });
  }

  // Méthodes de notification

  notifySessionUpdate(sessionId, sessionData) {
    this.broadcast('session_update', {
      sessionId,
      session: sessionData,
      timestamp: new Date().toISOString()
    });
  }

  notifyNewSession(session) {
    this.broadcast('new_session', {
      session,
      timestamp: new Date().toISOString()
    });
  }

  notifySessionCheckout(sessionId, receipt) {
    this.broadcast('session_checkout', {
      sessionId,
      receipt,
      timestamp: new Date().toISOString()
    });
  }

  notifySaleCreated(sale) {
    this.broadcast('sale_created', {
      sale,
      timestamp: new Date().toISOString()
    });
  }

  notifyStatsUpdate(statsType, data) {
    this.broadcast('stats_update', {
      type: statsType,
      data,
      timestamp: new Date().toISOString()
    });
  }

  // Broadcast à tous les clients
  broadcast(event, data) {
    this.wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        this.send(client, { event, data });
      }
    });
  }

  // Broadcast à un utilisateur spécifique
  broadcastToUser(userId, event, data) {
    this.clients.forEach((client, clientId) => {
      if (client.userId === userId && client.ws.readyState === WebSocket.OPEN) {
        this.send(client.ws, { event, data });
      }
    });
  }

  // Broadcast à une salle spécifique
  broadcastToRoom(room, event, data) {
    this.clients.forEach((client, clientId) => {
      if (client.ws.readyState === WebSocket.OPEN) {
        this.send(client.ws, { event, data, room });
      }
    });
  }

  send(ws, data) {
    if (ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(data));
      } catch (error) {
        logger.error('Erreur lors de l\'envoi du message WebSocket:', error);
      }
    }
  }

  // Gestion des salles (rooms)
  joinRoom(clientId, room) {
    const client = this.clients.get(clientId);
    if (client) {
      client.room = room;
      this.send(client.ws, {
        type: 'room_joined',
        data: { room }
      });
    }
  }

  leaveRoom(clientId, room) {
    const client = this.clients.get(clientId);
    if (client && client.room === room) {
      client.room = null;
      this.send(client.ws, {
        type: 'room_left',
        data: { room }
      });
    }
  }

  // Statistiques en temps réel
  updateRealTimeStats(stats) {
    this.broadcast('realtime_stats', {
      type: 'stats',
      data: stats,
      timestamp: new Date().toISOString()
    });
  }

  // Compteur de clients connectés
  getConnectedClientsCount() {
    return this.wss.clients.size;
  }

  // Fermeture propre
  close() {
    this.wss.close();
    logger.info('Serveur WebSocket fermé');
  }
}

module.exports = WebSocketService;