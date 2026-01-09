# Loft Work Lounge - Backend API (Version Simplifiée)

Application backend Node.js/Express pour la gestion d'un espace de coworking. Version simplifiée pour un usage personnel/étudiant.

## 🚀 Fonctionnalités

- **Authentification JWT** simple
- **Base de données PostgreSQL** avec Sequelize ORM
- **Gestion des sessions** de coworking
- **Gestion des produits et ventes**
- **Statistiques**
- **WebSocket en temps réel** (optionnel)

## 📋 Prérequis

- Node.js 18+
- PostgreSQL 12+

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

Copiez le fichier de configuration :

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

## 📊 API Principale

### Authentification

- `POST /api/auth/login` - Connexion utilisateur
- `GET /api/auth/me` - Informations utilisateur

### Sessions

- `GET /api/sessions` - Liste des sessions
- `POST /api/sessions` - Créer une session
- `PUT /api/sessions/:id` - Mettre à jour une session
- `DELETE /api/sessions/:id` - Supprimer une session

### Produits

- `GET /api/products` - Liste des produits
- `POST /api/products` - Créer un produit
- `PUT /api/products/:id` - Mettre à jour un produit
- `DELETE /api/products/:id` - Supprimer un produit

### Ventes

- `GET /api/sales` - Liste des ventes
- `POST /api/sales` - Enregistrer une vente

### Statistiques

- `GET /api/statistics` - Statistiques

## 🔧 Structure du Projet

```
backend/
├── src/
│   ├── config/           # Configuration (DB, JWT)
│   ├── middleware/       # Middleware Express (sécurité, auth)
│   ├── models/           # Modèles Sequelize
│   ├── routes/           # Routes API
│   ├── services/         # Logique métier
│   ├── utils/            # Utilitaires
│   └── server.js         # Point d'entrée
└── logs/                 # Logs de l'application
```

## 📝 Pour un Étudiant

### Comprendre le Code

1. **Models** (`src/models/`) - Définition des tables de base de données
2. **Routes** (`src/routes/`) - Endpoints API
3. **Services** (`src/services/`) - Logique métier
4. **Middleware** (`src/middleware/`) - Fonctions intermédiaires (auth, sécurité)

### Points Clés à Comprendre

- **JWT** : Authentification par token
- **Sequelize** : ORM pour PostgreSQL
- **Express** : Framework web
- **Middleware** : Fonctions qui traitent les requêtes

### Dépannage

**Erreur de connexion PostgreSQL :**
- Vérifiez que PostgreSQL est installé et démarré
- Vérifiez les credentials dans `.env`

**Problèmes CORS :**
- Vérifiez `CORS_ORIGIN` dans `.env`
- Assurez-vous que votre frontend utilise le bon origin

## 🎓 Apprentissage

Ce projet est conçu pour être **compréhensible** et **éducatif** :

- Code commenté et clair
- Architecture MVC simple
- Bonnes pratiques de sécurité de base
- Documentation détaillée

## 📄 License

MIT License - pour usage personnel et éducatif.

---

**Contact :** [votre-email@example.com]