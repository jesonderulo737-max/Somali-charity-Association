import {createHmac, randomUUID, timingSafeEqual} from 'node:crypto';
import {createClient} from '@libsql/client';

export const roles = ['owner','administrator','finance','content_manager','viewer'];

export class RequestError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export function dbConfig(env = process.env) {
  const environment = env.SCO_APP_ENV;
  const url = env.SCO_TURSO_DATABASE_URL;
  if (!['development','preview','production'].includes(environment) || !url) return null;
  if (env.VERCEL && (environment !== env.VERCEL_ENV || !url.startsWith('libsql://') || !env.SCO_TURSO_AUTH_TOKEN)) return null;
  if (!env.VERCEL && !/^(libsql:\/\/|file:)/.test(url)) return null;
  const origin = env.SCO_PUBLIC_ORIGIN || (env.VERCEL_BRANCH_URL && 'https://'+env.VERCEL_BRANCH_URL) || (env.VERCEL_URL && 'https://'+env.VERCEL_URL);
  try {
    const parsed = new URL(origin);
    if (parsed.origin !== origin || (environment !== 'development' && parsed.protocol !== 'https:')) return null;
  } catch {
    return null;
  }
  const secret = env.SCO_AUTH_SECRET;
  if (typeof secret !== 'string' || secret.length < 32) return null;
  return {environment, origin, secret, url, authToken:env.SCO_TURSO_AUTH_TOKEN};
}

export function equalsSecret(a,b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const left = Buffer.from(a), right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function openStore(config) {
  return createClient({url:config.url,authToken:config.authToken});
}

export const sql = (statement, ...args) => ({sql:statement,args});

export async function checkedStore(config, db = openStore(config)) {
  const record = await one(db, sql('SELECT name FROM sco_environment WHERE id = 1'));
  if (record?.name !== config.environment) throw Error('database-environment-mismatch');
  return db;
}

export async function one(db, statement) {
  return (await db.execute(statement)).rows[0] ?? null;
}

export async function rows(db, statement) {
  return (await db.execute(statement)).rows;
}

export async function write(db, work) {
  const tx = await db.transaction('write');
  try {
    const result = await work(tx);
    await tx.commit();
    return result;
  } finally {
    tx.close();
  }
}

export function digest(secret, purpose, value) {
  return createHmac('sha256', secret).update(purpose+'\0'+value).digest('base64url');
}

export function audit(db, actor, action, entity, entityId, details = {}) {
  return db.execute(sql('INSERT INTO audit_log VALUES (?,?,?,?,?,?,?)',
    randomUUID(), actor ?? null, action, entity, entityId ?? null, JSON.stringify(details), Date.now()));
}

export async function rateLimit(db, secret, scope, ip, identity, perIdentity = 3, perIp = 20, minutes = 15) {
  if (typeof ip !== 'string' || !ip || ip.length > 120 || typeof identity !== 'string') return false;
  const bucket = Math.floor(Date.now() / (minutes*60000)) * (minutes*60000);
  const entries = [['ip:'+ip,perIp],['identity:'+identity,perIdentity]];
  const results = await db.batch(entries.map(([subject,limit])=>sql(
    'INSERT INTO request_limits VALUES (?,?,?,1) ON CONFLICT(scope,subject,bucket) DO UPDATE SET hits=hits+1 WHERE hits<? RETURNING hits',
    scope,digest(secret,scope,subject),bucket,limit
  )),'write');
  return results.every(result=>result.rows.length===1);
}
