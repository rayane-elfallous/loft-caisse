# Loft Work Lounge - Backend API

Application backend Node.js/Express pour la gestion d'un espace de coworking avec PostgreSQL, JWT authentication, et WebSocket en temps réel.

## 🚀 Fonctionnalités

- **Authentification JWT** avec sécurité renforcée
- **Base de données PostgreSQL** avec Sequelize ORM
- **WebSocket en temps réel** pour les mises à jour instantanées
- **Gestion des sessions** de coworking
- **Gestion des produits et ventes**
- **Statistiques en temps réel**
- **Cache Redis** (optionnel)
- **Docker** et **PM2** pour la production

## 📋 Prérequis

- Node.js 18+
- PostgreSQL 12+
- Redis (optionnel)
- Docker & Docker Compose (optionnel)

## 🛠️ Installation

### 1. Cloner le projet

```bash
git clone <repository-url>
cd loft-work-lounge/backend
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configuration

Copiez le fichier de configuration et configurez vos variables d'environnement :

```bash
cp .env.example .env
```

**Variables essentielles à configurer :**

```env
# Base de données
DB_HOST=localhost
DB_PORT=5432
DB_NAME=loft_work_lounge
DB_USER=loft_user
DB_PASSWORD=loft123

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# CORS
CORS_ORIGIN=http://localhost:5173
```

### 4. Base de données

Créez la base de données PostgreSQL :

```sql
CREATE DATABASE loft_work_lounge;
CREATE USER loft_user WITH PASSWORD 'loft123';
GRANT ALL PRIVILEGES ON DATABASE loft_work_lounge TO loft_user;
```

Synchronisez les modèles :

```bash
npm run dev  # En développement, synchronisation automatique
```

### 5. Lancer l'application

**En développement :**

```bash
npm run dev
```

**En production :**

```bash
npm run build
npm start
```

## 🐳 Docker

### Avec Docker Compose (Recommandé)

```bash
# Lancer tous les services
docker-compose up -d

# Voir les logs
docker-compose logs -f

# Arrêter les services
docker-compose down
```

### Avec Docker seul

```bash
# Construire l'image
docker build -t loft-work-lounge .

# Lancer le conteneur
docker run -p 3001:3001 \
  -e DB_HOST=your-db-host \
  -e DB_PASSWORD=your-db-password \
  loft-work-lounge
```

## 🚀 Déploiement en Production

### 1. Configuration Production

Utilisez le fichier `.env.production` :

```bash
cp .env.production .env
# Configurez les variables pour votre environnement
```

### 2. Avec PM2

```bash
# Installer PM2 globalement
npm install -g pm2

# Lancer avec PM2
pm2 start ecosystem.config.js --env production

# Redémarrer
pm2 restart loft-work-lounge

# Voir les logs
pm2 logs loft-work-lounge

# Sauvegarder la configuration
pm2 save
```

### 3. Avec Nginx (Reverse Proxy)

Créez un fichier de configuration Nginx :

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 4. Avec SSL (HTTPS)

Utilisez Let's Encrypt pour le SSL :

```bash
# Installer Certbot
sudo apt install certbot python3-certbot-nginx

# Obtenir le certificat
sudo certbot --nginx -d your-domain.com

# Renouvellement automatique
sudo crontab -e
# Ajouter : 0 12 * * * /usr/bin/certbot renew --quiet
```

## 🔧 Structure du Projet

```
backend/
├── src/
│   ├── config/           # Configuration (DB, JWT, Redis, WebSocket)
│   ├── middleware/       # Middleware Express (sécurité, auth, logs)
│   ├── models/           # Modèles Sequelize
│   ├── routes/           # Routes API
│   ├── services/         # Logique métier
│   ├── utils/            # Utilitaires
│   └── server.js         # Point d'entrée
├── logs/                 # Logs de l'application
├── tests/                # Tests unitaires
└── dist/                 # Build production
```

## 📊 API Documentation

### Endpoints Principaux

- `POST /api/auth/login` - Connexion utilisateur
- `GET /api/auth/me` - Informations utilisateur
- `GET /api/sessions` - Liste des sessions
- `POST /api/sessions` - Créer une session
- `GET /api/products` - Liste des produits
- `POST /api/sales` - Enregistrer une vente
- `GET /api/statistics` - Statistiques en temps réel

### Authentification

Toutes les requêtes aux endpoints protégés nécessitent un header Authorization :

```http
Authorization: Bearer your-jwt-token-here
```

## 🔒 Sécurité

- **Helmet.js** pour les en-têtes de sécurité
- **Rate limiting** pour prévenir les attaques
- **Validation Joi** pour les inputs
- **CORS** configuré pour les origines autorisées
- **JWT** avec expiration et vérification stricte
- **Mot de passe hashé** avec bcrypt

## 📈 Monitoring

### Logs

Les logs sont structurés avec Winston :

```javascript
const logger = require('./utils/logger');
logger.info('Message informatif');
logger.error('Erreur survenue', error);
```

### Health Check

Endpoint de santé : `GET /health`

### Monitoring avec PM2

```bash
# Dashboard PM2
pm2 monit

# Statistiques
pm2 show loft-work-lounge
```

## 🧪 Tests

```bash
# Lancer les tests
npm test

# Tests avec couverture
npm run test:coverage

# Tests en mode watch
npm run test:watch
```

## 🚨 Dépannage

### Problèmes Courants

**Erreur de connexion PostgreSQL :**
- Vérifiez que PostgreSQL est installé et démarré
- Vérifiez les credentials dans `.env`
- Vérifiez que le port 5432 est ouvert

**Erreur JWT :**
- Vérifiez que `JWT_SECRET` est bien configuré
- Vérifiez que le token n'est pas expiré

**Problèmes CORS :**
- Vérifiez `CORS_ORIGIN` dans `.env`
- Assurez-vous que votre frontend utilise le bon origin

### Logs

Consultez les logs pour plus d'informations :

```bash
# Logs en développement
npm run dev

# Logs en production (avec PM2)
pm2 logs loft-work-lounge

# Logs fichier
tail -f logs/app.log
```

## 🤝 Contribution

1. Fork le projet
2. Créez une branche feature (`git checkout -b feature/nouvelle-fonctionnalite`)
3. Commit vos changements (`git commit -m 'Ajout de nouvelle fonctionnalité'`)
4. Push vers la branche (`git push origin feature/nouvelle-fonctionnalite`)
5. Ouvrez une Pull Request

## 📄 License

MIT License - voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 🙏 Remerciements

- [Sequelize](https://sequelize.org/) - ORM PostgreSQL
- [Express](https://expressjs.com/) - Framework web
- [JWT](https://jwt.io/) - Authentification
- [WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API) - Communication temps réel

---

**Contact :** [votre-email@example.com]  
**Site :** [votre-site.com]