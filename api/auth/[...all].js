import { toNodeHandler } from 'better-auth/node';
import { authFor } from '../../server/auth.js';
import { checkedStore } from '../../server/fundraising-db.js';
import { dbConfig, emailConfig, staffEnabled } from '../../server/sco-services.js';
import { storeFor } from '../sco.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (!staffEnabled()) return res.status(503).json({ error: 'unavailable' });
  try {
    const config = dbConfig();
    const db = await checkedStore(config, storeFor(config));
    return await toNodeHandler(authFor(config, db, emailConfig(process.env, config)))(req, res);
  } catch (error) {
    console.error('SCO auth error', error?.name ?? 'Unknown');
    if (!res.headersSent) return res.status(503).json({ error: 'unavailable' });
  }
}
