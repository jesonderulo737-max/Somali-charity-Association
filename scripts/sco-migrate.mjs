import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { getMigrations } from 'better-auth/db/migration';
import { makeAuth, provisionStaff } from '../server/auth.js';
import { dbConfig, one, openStore, sql, write } from '../server/fundraising-db.js';

const migrationDir = new URL('../migrations/', import.meta.url);

export async function migrate(config, db) {
  const auth = makeAuth(config, db, null);
  await db.execute("CREATE TABLE IF NOT EXISTS sco_environment (id INTEGER PRIMARY KEY CHECK (id = 1),name TEXT NOT NULL CHECK (name IN ('development','preview','production')))");
  const bound = await one(db, sql('SELECT name FROM sco_environment WHERE id=1'));
  if (bound && bound.name !== config.environment) throw Error('database-environment-mismatch');
  await db.execute(sql('INSERT INTO sco_environment VALUES (1,?) ON CONFLICT(id) DO NOTHING', config.environment));
  if ((await one(db, sql('SELECT name FROM sco_environment WHERE id=1')))?.name !== config.environment) throw Error('database-environment-mismatch');
  await db.execute('CREATE TABLE IF NOT EXISTS schema_migrations (file TEXT PRIMARY KEY,checksum TEXT NOT NULL,applied_at INTEGER NOT NULL)');
  const authMigrations = await getMigrations(auth.options);
  await authMigrations.runMigrations();
  const files = (await readdir(migrationDir)).filter(filename => /^\d+-.+\.sql$/.test(filename)).sort();
  for (const filename of files) {
    const source = await readFile(new URL(filename, migrationDir), 'utf8');
    const checksum = createHash('sha256').update(source.replace(/\r\n/g, '\n')).digest('hex');
    await write(db, async tx => {
      const applied = await one(tx, sql('SELECT checksum FROM schema_migrations WHERE file=?', filename));
      if (applied?.checksum === checksum) return;
      if (applied) throw Error('Migration content changed after application: ' + filename);
      for (const statement of source.split(/;\s*(?:\r?\n|$)/).map(s => s.trim()).filter(Boolean)) {
        await tx.execute(statement);
      }
      await tx.execute(sql('INSERT INTO schema_migrations VALUES (?,?,?)', filename, checksum, Date.now()));
    });
  }
  return auth;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const config = dbConfig();
  if (!config) throw Error('Set the SCO environment, database, origin and authentication secret before running migrations.');
  const db = openStore(config);
  try {
    const auth = await migrate(config, db);
    if (process.argv.includes('--owner')) {
      const existing = await one(db, sql("SELECT 1 FROM staff WHERE role='owner' LIMIT 1"));
      if (existing) throw Error('An owner already exists. Manage staff through the portal.');
      await provisionStaff(auth, db, { email: process.env.SCO_OWNER_EMAIL, name: process.env.SCO_OWNER_NAME, role: 'owner' });
      console.log('Owner created. Use the staff password recovery form.');
    }
    console.log('SCO migrations are up to date for ' + config.environment + '.');
  } finally {
    db.close();
  }
}
