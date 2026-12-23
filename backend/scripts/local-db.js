/**
 * Base PostgreSQL locale pour le développement, sans Docker ni installation.
 * Usage : npm run db:start (laisser ouvert, Ctrl+C pour arrêter)
 * Les données restent dans backend/.local-db (ignoré par Git).
 */
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const databaseDir = path.join(__dirname, '../.local-db');
const database = process.env.DB_NAME || 'loft_work_lounge';
const port = Number(process.env.DB_PORT) || 5432;

async function main() {
  const { default: EmbeddedPostgres } = await import('embedded-postgres');

  const pg = new EmbeddedPostgres({
    databaseDir,
    port,
    user: process.env.DB_USER || 'loft_user',
    password: process.env.DB_PASSWORD || 'loft123',
    persistent: true,
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
    postgresFlags: ['-c', 'listen_addresses=localhost']
  });

  const firstRun = !fs.existsSync(path.join(databaseDir, 'PG_VERSION'));
  if (firstRun) await pg.initialise();
  await pg.start();
  if (firstRun) await pg.createDatabase(database);

  console.log(`✅ PostgreSQL prêt : localhost:${port}/${database}`);
}

main().catch((error) => {
  console.error('❌ Impossible de démarrer la base locale :', error);
  process.exit(1);
});
