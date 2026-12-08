import { migrate } from './sco-migrate.mjs';
import { dbConfig, openStore } from '../server/fundraising-db.js';

if (process.env.VERCEL_ENV === 'production' && process.env.SCO_RUN_PRODUCTION_MIGRATIONS === 'true') {
  const config = dbConfig();
  if (config?.environment !== 'production') throw new Error('SCO production database configuration is incomplete');
  let db;
  try {
    db = openStore(config);
    await migrate(config, db);
    console.log('SCO production database migrations applied and verified.');
  } catch (error) {
    console.error('SCO production database migration failed:', error?.code ?? error?.name ?? 'Unknown');
    process.exitCode = 1;
  } finally {
    db?.close();
  }
}
