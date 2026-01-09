# Loft Work Lounge - Application de Gestion & Caisse

Application web complète pour la gestion d'un espace de coworking et de lounge, incluant un système de caisse (POS) pour la vente de produits.

## 🎯 Fonctionnalités Principales

### 📋 Gestion des Sessions
- Création et suivi des sessions clients (Demi-journée, Journée complète)
- Timer en temps réel avec pause/reprise
- Calcul automatique des tarifs selon le type de session et l'heure
- Paiement cash et carte avec monnaie automatique

### 💰 Système de Caisse (POS)
- Interface de vente rapide avec panier
- Gestion des produits avec stock et catégories
- Paiement cash/carte avec reçus
- Historique des ventes et remboursements

### 📊 Statistiques & Reporting
- Chiffre d'affaires par jour/mois
- Fréquentation et types de passes
- Performances journalières
- Export des données

### 🔐 Sécurité & Authentification
- Authentification utilisateur unique (Admin/Gérant)
- JWT avec sécurité renforcée
- Middleware de protection des routes

## 🛠️ Architecture Technique

### Stack Technologique
- **Frontend**: React 19 + Vite + Tailwind CSS
- **Backend**: Node.js + Express + PostgreSQL
- **Base de données**: PostgreSQL avec relations complexes
- **Cache**: Redis pour les sessions et performances
- **Containerisation**: Docker + Docker Compose
- **Monitoring**: Prometheus + Grafana

### Architecture
```
loft-work-lounge/
├── backend/          # API REST Node.js/Express
├── frontend/         # Application React
├── database/         # Scripts SQL d'initialisation
├── scripts/          # Scripts de déploiement et maintenance
├── monitoring/       # Configuration monitoring
└── docker-compose.yml # Orchestration Docker
```

## 🚀 Installation & Démarrage

### Prérequis
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL (optionnel, géré par Docker)

### Installation Rapide

1. **Cloner le projet**
```bash
git clone <repository-url>
cd loft-work-lounge
```

2. **Configurer l'environnement**
```bash
# Backend
cp backend/.env.example backend/.env
# Modifier backend/.env avec vos paramètres

# Frontend
echo "REACT_APP_API_URL=http://localhost:3001/api" > frontend/.env
```

3. **Installer les dépendances**
```bash
# Backend
cd backend && npm install && cd ..

# Frontend
cd frontend && npm install && cd ..
```

4. **Démarrer avec Docker Compose**
```bash
# Lancer tous les services
docker-compose up -d

# Lancer en mode développement
./scripts/dev-start.sh
```

5. **Accéder à l'application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Grafana: http://localhost:3001 (admin/admin)

## 📖 Documentation

### Structure du Backend

#### Modèles de Données
- **User**: Gestion des utilisateurs administrateurs
- **Client**: Base de données clients avec QR code optionnel
- **Session**: Suivi des sessions avec timer et paiement
- **Product**: Catalogue de produits avec stock et catégories
- **Sale**: Ventes avec paiement et historique
- **SaleItem**: Détails des articles vendus
- **Refund**: Gestion des remboursements

#### Services
- **authService**: Authentification et gestion des tokens
- **sessionService**: Création et suivi des sessions
- **productService**: Gestion du catalogue produits
- **saleService**: Traitement des ventes et remboursements
- **statisticService**: Calculs et export de statistiques

#### Routes API
- `/auth/*` - Authentification et gestion des utilisateurs
- `/sessions/*` - Gestion des sessions clients
- `/products/*` - Catalogue et inventaire
- `/sales/*` - Ventes et historique
- `/statistics/*` - Données analytiques

### Structure du Frontend

#### Composants Principaux
- **Login**: Authentification sécurisée
- **Dashboard**: Vue d'ensemble en temps réel
- **Sessions**: Gestion des sessions clients
- **POS**: Interface de caisse complète
- **Products**: Gestion du catalogue
- **Statistics**: Tableaux de bord analytiques

#### Contextes React
- **AuthContext**: Gestion de l'état d'authentification
- **CartContext**: Panier pour le système de caisse
- **SessionContext**: État des sessions en cours
- **StatisticsContext**: Données statistiques en temps réel

#### Hooks Personnalisés
- **useAuth**: Gestion de l'authentification
- **useTimer**: Timer pour les sessions
- **useCart**: Logique du panier
- **useSessions**: Gestion des sessions
- **useProducts**: Catalogue produits
- **useStatistics**: Données analytiques

## 🐳 Docker & Déploiement

### Services Docker
- **postgres**: Base de données PostgreSQL
- **redis**: Cache et sessions
- **backend**: API Node.js
- **frontend**: Application React
- **nginx**: Reverse proxy et load balancer
- **prometheus**: Monitoring des métriques
- **grafana**: Dashboard de supervision

### Scripts de Déploiement
```bash
# Setup complet
./scripts/setup.sh development

# Déploiement
./scripts/deploy.sh production

# Tests
./scripts/test.sh all

# Backup
./scripts/backup.sh full
```

## 🔧 Configuration

### Variables d'Environnement Backend
```env
NODE_ENV=production
PORT=3001
DB_HOST=postgres
DB_PORT=5432
DB_NAME=loft_work_lounge
DB_USER=loft_user
DB_PASSWORD=loft_password
REDIS_URL=redis://redis:6379
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX=100
```

### Variables d'Environnement Frontend
```env
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_THEME=dark
REACT_APP_COMPANY_NAME=Loft Work Lounge
```

## 🧪 Tests

### Types de Tests
- **Unitaires**: Tests unitaires backend et frontend
- **Intégration**: Tests des API et services
- **E2E**: Tests bout-en-bout avec Cypress
- **Performance**: Tests de charge et benchmarking
- **Sécurité**: Audit de sécurité et vulnérabilités

### Exécution des Tests
```bash
# Backend
cd backend && npm test

# Frontend
cd frontend && npm test

# Tous les tests
./scripts/test.sh all

# Tests spécifiques
./scripts/test.sh backend
./scripts/test.sh frontend
./scripts/test.sh integration
```

## 📊 Monitoring & Supervision

### Métriques Disponibles
- Temps de réponse API
- Taux de succès des requêtes
- Utilisation CPU/Mémoire
- Statistiques commerciales
- Activité utilisateur

### Dashboard Grafana
- Vue d'ensemble du système
- Performances API
- Statistiques commerciales
- Alertes et notifications

## 🔒 Sécurité

### Mesures de Sécurité
- **Authentification**: JWT avec expiration
- **Autorisation**: Middleware de protection
- **Validation**: Joi pour la validation des données
- **Rate Limiting**: Protection contre les attaques
- **CORS**: Configuration stricte
- **HSTS**: Sécurité HTTPS
- **Audit**: Journalisation des actions

### Bonnes Pratiques
- Mots de passe hachés avec bcrypt
- Tokens JWT signés et expirés
- Validation des entrées utilisateur
- Journalisation des erreurs
- Backup réguliers

## 🚀 Production

### Checklist de Production
- [ ] Configuration SSL/TLS
- [ ] Variables d'environnement sécurisées
- [ ] Backup automatisé
- [ ] Monitoring activé
- [ ] Logs centralisés
- [ ] Performance optimisée
- [ ] Tests automatisés
- [ ] Documentation mise à jour

### Performance
- **Cache Redis**: Sessions et données fréquemment accédées
- **Compression gzip**: Réduction de la taille des réponses
- **Optimisation React**: Memoization et lazy loading
- **Base de données**: Index et requêtes optimisées

## 🤝 Contribution

### Processus de Contribution
1. Fork le projet
2. Créer une branche feature
3. Commiter les changements
4. Push vers la branche
5. Créer une Pull Request

### Standards de Code
- ESLint pour la cohérence
- Prettier pour le formatage
- Tests pour chaque fonctionnalité
- Documentation mise à jour

## 📄 License

Ce projet est sous license MIT. Voir le fichier LICENSE pour plus de détails.

## 🙏 Remerciements

- Équipe de développement Loft Work Lounge
- Communauté open source
- Utilisateurs beta testeurs

---

**Loft Work Lounge** - Application professionnelle de gestion de coworking et de caisse POS
