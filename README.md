# Loft Work Lounge : caisse et gestion d'un espace de coworking

Application web pour gérer un café-coworking : vente au comptoir, sessions de travail au forfait, clients, stock et statistiques. Elle fonctionne sur ordinateur, tablette et téléphone.

> **In English:** a point-of-sale and session manager for a coworking café. React 18, Node.js/Express and PostgreSQL. It handles counter sales, timed coworking passes, refunds, stock and reports, with automated tests for payments and concurrent checkouts. The interface is in French.

![Tableau de bord](docs/images/tableau-de-bord.png)

*Les clients et les chiffres visibles sur les captures sont des données de démonstration.*

## Fonctionnalités

- **Caisse** : carte des boissons par catégorie et par taille, panier, paiement en espèces (monnaie calculée) ou par carte
- **Sessions** : forfaits demi-journée et journée complète, chronomètre, pause et reprise, encaissement
- **Clients** : recherche, nombre de visites, dernière visite, total dépensé
- **Produits** : prix, catégories, stock facultatif, alerte de stock bas
- **Statistiques** : encaissements par jour et par heure, produits les plus vendus, export CSV pour Excel
- **Accès** : connexion obligatoire, changement de mot de passe, tentatives de connexion limitées

| Caisse | Sessions |
| --- | --- |
| ![Caisse](docs/images/caisse.png) | ![Sessions](docs/images/sessions.png) |

![Statistiques sur 30 jours](docs/images/statistiques.png)

<p>
  <img src="docs/images/mobile-tableau-de-bord.png" alt="Tableau de bord sur téléphone" width="260">
  <img src="docs/images/mobile-sessions.png" alt="Sessions sur téléphone" width="260">
</p>

## Technologies

| Partie | Outils |
| --- | --- |
| Interface | React 18, Vite, Tailwind CSS, React Router |
| API | Node.js, Express, Sequelize, Joi |
| Base de données | PostgreSQL |
| Sécurité | JWT, bcrypt, Helmet |
| Tests | Jest, Supertest |

## Points techniques

- **Un double clic n'encaisse qu'une fois.** L'encaissement se fait dans une transaction qui verrouille la session. La seconde requête est refusée.
- **Le dernier article ne se vend pas deux fois.** Le stock est verrouillé, vérifié et modifié dans la même transaction que la vente.
- **Les anciens chiffres ne changent pas avec les prix.** Chaque ligne de vente garde le prix du jour.
- **Un remboursement ne dépasse jamais la vente**, et il est déduit des statistiques.
- **Le total est calculé par le serveur**, pas par le navigateur.
- **Aucune clé de connexion par défaut.** Le serveur refuse de démarrer si `JWT_SECRET` est absent ou trop court.

## Installation

Il faut seulement [Node.js](https://nodejs.org) 20 ou plus. Une base PostgreSQL locale est fournie par les dépendances, sans Docker.

**1. Configurer l'API**

```bash
cd backend
npm install
cp .env.example .env
```

Dans `backend/.env`, remplir `JWT_SECRET`, `ADMIN_EMAIL` et `ADMIN_PASSWORD`. Pour générer une clé :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**2. Lancer la base de données** (laisser ce terminal ouvert)

```bash
npm run db:start
```

**3. Créer les tables, le compte admin et la carte, puis lancer l'API** (deuxième terminal, dans `backend`)

```bash
npm run db:seed
npm run dev
```

**4. Lancer l'interface** (troisième terminal, dans `frontend`)

```bash
npm install
npm run dev
```

L'application est sur <http://localhost:3000>. La connexion se fait avec le compte défini dans `backend/.env`.

## Tests

Avec la base de données lancée :

```bash
cd backend
npm test
```

Les tests utilisent une base séparée, `loft_work_lounge_test`, créée automatiquement. Les données de la caisse ne sont pas touchées. Ils couvrent la connexion, les ventes, le stock, les remboursements, les sessions et les encaissements simultanés.

## Organisation

```
backend/
  src/routes/      routes de l'API
  src/services/    règles métier (ventes, sessions, statistiques)
  src/models/      tables PostgreSQL
  scripts/         base locale, compte admin et carte
  tests/           tests automatiques
frontend/
  src/components/  écrans et éléments d'interface
  src/services/    appels à l'API
```

Le dossier `src/` à la racine est une première version du projet, avec Firebase. Elle n'est plus utilisée. Les fichiers Docker et les scripts `.sh` datent aussi d'avant et ne correspondent plus à l'application actuelle.

## Limites actuelles

- Projet testé en local, pas encore déployé en ligne
- Paiement par carte seulement enregistré : aucun terminal de paiement n'est relié
- Pas d'impression de ticket
- Tests automatiques sur l'API, pas encore sur l'interface

## Auteur

Rayane Elfallous, étudiant en génie informatique : [github.com/rayane-elfallous](https://github.com/rayane-elfallous)

Licence [MIT](LICENSE).
