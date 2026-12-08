import { storeFor } from './sco.js';
import { checkedStore, equalsSecret } from '../server/fundraising-db.js';
import { dbConfig, sadaqahMailConfig } from '../server/sco-services.js';
import { processQueue } from '../server/scheduler.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const secret = process.env.CRON_SECRET;
  if (req.method !== 'GET' || !secret || !equalsSecret('Bearer ' + secret, req.headers.authorization)) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  const config = dbConfig();
  if (!config) return res.status(503).json({ error: 'unavailable' });
  try {
    const db = await checkedStore(config, storeFor(config));
    return res.status(200).json(await processQueue(db, config, sadaqahMailConfig(process.env, config)));
  } catch (error) {
    console.error('SCO cron error', error?.name ?? 'Unknown');
    return res.status(503).json({ error: 'unavailable' });
  }
}
