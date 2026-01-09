const request = require('supertest');
const app = require('../src/server');
const { User } = require('../src/models');
const bcrypt = require('bcrypt');

describe('Auth API', () => {
  beforeEach(async () => {
    // Nettoyer la base de données
    await User.destroy({ where: {} });
  });

  describe('POST /api/auth/login', () => {
    it('devrait se connecter avec des identifiants valides', async () => {
      // Créer un utilisateur de test
      const hashedPassword = await bcrypt.hash('password123', 12);
      await User.create({
        email: 'test@example.com',
        password_hash: hashedPassword,
        name: 'Test User',
        role: 'admin'
      });

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.token).toBeDefined();
      expect(response.body.user.email).toBe('test@example.com');
    });

    it('devrait refuser avec un mot de passe incorrect', async () => {
      const hashedPassword = await bcrypt.hash('password123', 12);
      await User.create({
        email: 'test@example.com',
        password_hash: hashedPassword,
        name: 'Test User'
      });

      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Identifiants invalides');
    });

    it('devrait refuser avec un email inexistant', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123'
        })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Identifiants invalides');
    });

    it('devrait valider les champs requis', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Données invalides');
    });
  });

  describe('GET /api/auth/me', () => {
    let token;

    beforeEach(async () => {
      const hashedPassword = await bcrypt.hash('password123', 12);
      const user = await User.create({
        email: 'test@example.com',
        password_hash: hashedPassword,
        name: 'Test User',
        role: 'admin'
      });

      // Générer un token JWT
      const jwt = require('jsonwebtoken');
      token = jwt.sign(
        { id: user.id, email: user.email, name: user.name, role: user.role },
        process.env.JWT_SECRET || 'test-secret',
        { expiresIn: '24h' }
      );
    });

    it('devrait retourner les informations utilisateur avec un token valide', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.user.email).toBe('test@example.com');
      expect(response.body.user.name).toBe('Test User');
      expect(response.body.user.role).toBe('admin');
    });

    it('devrait refuser sans token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Accès non autorisé - Token manquant');
    });

    it('devrait refuser avec un token invalide', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(403);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Token invalide ou expiré');
    });
  });
});