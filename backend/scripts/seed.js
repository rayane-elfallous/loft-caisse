/**
 * Prépare la base : tables, compte admin et carte des boissons du site (menu.js).
 * Usage : npm run db:seed
 * Le compte admin vient de backend/.env (ADMIN_EMAIL, ADMIN_PASSWORD).
 * Relancer la commande remet le mot de passe admin à la valeur du .env.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const { sequelize, User, Product } = require('../src/models');
const authService = require('../src/services/authService');
const products = require('./menu');

async function seed() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('ADMIN_EMAIL et ADMIN_PASSWORD doivent être définis dans backend/.env');
  }

  if (ADMIN_PASSWORD.length < 8) {
    throw new Error('ADMIN_PASSWORD doit contenir au moins 8 caractères');
  }

  await sequelize.sync();

  const email = ADMIN_EMAIL.toLowerCase();
  const values = {
    email,
    name: ADMIN_NAME || 'Administrateur',
    password_hash: await authService.hashPassword(ADMIN_PASSWORD),
    role: 'admin',
    is_active: true
  };
  const existing = await User.findOne({ where: { email } });
  if (existing) await existing.update(values);
  else await User.create(values);
  console.log(`✅ Compte admin ${existing ? 'mis à jour' : 'créé'} : ${email}`);

  if (await Product.count() === 0) {
    await Product.bulkCreate(products);
    console.log(`✅ ${products.length} produits ajoutés`);
  }
}

seed()
  .catch((error) => {
    console.error('❌ Préparation de la base impossible :', error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
