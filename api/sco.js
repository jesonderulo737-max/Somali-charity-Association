import { authFor, currentStaff } from '../server/auth.js';
import { allowedOrigin, dbConfig, emailConfig, sadaqahMailConfig, staffEnabled } from '../server/sco-services.js';
import { checkedStore, equalsSecret, openStore, RequestError, rows, sql } from '../server/fundraising-db.js';
import { changePreferences, confirmSubscription, handleBrevoEvent, preferencesFor, subscribe, unsubscribe } from '../server/subscribers.js';
import { reminderAvailable, requestSadaqahEmail, updateSadaqahEmail } from '../server/sadaqah-email.js';
import { deliver } from '../server/email-queue.js';
import { staffRequest } from '../server/staff.js';

const reply = (res, status, body) => res.status(status).json(body);

function jsonBody(req) {
  if (!String(req.headers['content-type'] ?? '').startsWith('application/json')) throw new RequestError(415, 'invalid-format');
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { throw new RequestError(400, 'invalid-json'); }
  }
  if (!body || typeof body !== 'object' || Array.isArray(body) || JSON.stringify(body).length > 48000) throw new RequestError(400, 'invalid-body');
  return body;
}

const publicData = async db => {
  const [news, projects, media, settings] = await Promise.all([
    rows(db, sql("SELECT slug,title_en,title_so,body_en,body_so,updated_at FROM news_articles WHERE status='published' ORDER BY updated_at DESC LIMIT 40")),
    rows(db, sql("SELECT id,slug,title_en,title_so,body_en,body_so,updated_at FROM projects WHERE status='published' ORDER BY updated_at DESC LIMIT 40")),
    rows(db, sql("SELECT m.path,m.kind,m.alt_en,m.alt_so,p.slug FROM media m JOIN projects p ON m.project_id=p.id WHERE p.status='published' ORDER BY m.updated_at DESC LIMIT 60")),
    rows(db, sql("SELECT key,value_en,value_so FROM settings WHERE key IN ('home-introduction','impact-note','service-areas')")),
  ]);
  return { news, projects, media, settings };
};

const stores = new Map();
export function storeFor(config) {
  const key = config.url;
  if (!stores.has(key)) stores.set(key, openStore(config));
  return stores.get(key);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const config = dbConfig();
  const mail = emailConfig(process.env, config);
  const reminderMail = sadaqahMailConfig(process.env, config, mail);
  const action = req.query?.action;
  if (req.method === 'GET' && action !== 'content') {
    let sadaqahReminders = false;
    if (reminderMail && !reminderMail.smtpTest && config) {
      try { sadaqahReminders = await reminderAvailable(await checkedStore(config, storeFor(config))); }
      catch (error) { console.error('SCO reminder readiness error', error?.name ?? 'Unknown'); }
    }
    return reply(res, 200, { subscriptions: !!mail, staff: staffEnabled(), cardPayments: false, sadaqahReminders, publishedContent: !!config });
  }
  if (!['GET','POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return reply(res, 405, { error: 'method' });
  }
  // The public site ships its own content. An unconfigured optional CMS is
  // a supported static-only mode, not a successful database query.
  if (req.method === 'GET' && action === 'content' && !config) {
    return reply(res, 200, { news: [], projects: [], media: [], settings: [], source: 'static', contentAvailable: false });
  }
  try {
    if (!config) throw new RequestError(503, 'unavailable');
    const isWebhook = req.method === 'POST' && action === 'brevo';
    const oneClick = req.method === 'POST' && ['unsubscribe','stop-sadaqah'].includes(action);
    if (isWebhook) {
      const secret = process.env.SCO_BREVO_WEBHOOK_SECRET;
      if ((!mail && !reminderMail) || !secret || !equalsSecret(secret, req.headers['x-sco-webhook'])) throw new RequestError(401, 'unauthorized');
    } else if (oneClick) {
      if (!String(req.headers['content-type'] ?? '').startsWith('application/x-www-form-urlencoded')) throw new RequestError(415, 'invalid-format');
      const value = typeof req.body === 'string' ? new URLSearchParams(req.body).get('List-Unsubscribe') : req.body?.['List-Unsubscribe'];
      if (value !== 'One-Click') throw new RequestError(400, 'invalid-body');
    } else if (req.method === 'POST' && !allowedOrigin(req.headers.origin)) {
      throw new RequestError(403, 'origin');
    }
    const db = await checkedStore(config, storeFor(config));
    if (req.method === 'GET') return reply(res, 200, { ...await publicData(db), source: 'database', contentAvailable: true });
    if (isWebhook) {
      await handleBrevoEvent(db, jsonBody(req));
      return res.status(204).end();
    }
    if (oneClick) {
      if (action === 'stop-sadaqah') await updateSadaqahEmail(db, config, 'stop', req.query.access);
      else await unsubscribe(db, config, req.query.access);
      return res.status(204).end();
    }

    const body = jsonBody(req);
    switch (body.action) {
      case 'request-sadaqah-reminder': {
        if (!reminderMail || !await reminderAvailable(db)) throw new RequestError(503, 'unavailable');
        const ip = req.headers['x-vercel-forwarded-for'] ?? req.socket?.remoteAddress;
        await requestSadaqahEmail(db, config, reminderMail, body, ip);
        return reply(res, 202, { accepted: true });
      }
      case 'confirm-sadaqah-reminder':
      case 'stop-sadaqah-reminder':
        if (!await reminderAvailable(db) || (body.action.startsWith('confirm') && !reminderMail)) throw new RequestError(503, 'unavailable');
        return reply(res, 200, await updateSadaqahEmail(db, config, body.action.split('-')[0], body.access));
      case 'subscribe': {
        if (!mail) throw new RequestError(503, 'unavailable');
        const ip = req.headers['x-vercel-forwarded-for'] ?? req.socket?.remoteAddress;
        await subscribe(db, config, mail, body, ip);
        return reply(res, 202, { accepted: true });
      }
      case 'confirm': {
        const result = await confirmSubscription(db, config, body.access);
        if (mail) await deliver(db, mail);
        return reply(res, 200, result);
      }
      case 'preferences':
        return reply(res, 200, await preferencesFor(db, config, body.access));
      case 'change-preferences':
        return reply(res, 200, await changePreferences(db, config, body.access, body.language, body.preferences));
      case 'unsubscribe':
        return reply(res, 200, await unsubscribe(db, config, body.access));
      default: {
        if (!staffEnabled()) throw new RequestError(503, 'unavailable');
        const auth = authFor(config, db, mail);
        const staff = await currentStaff(auth, db, req);
        if (!staff) throw new RequestError(401, 'unauthorized');
        return reply(res, 200, await staffRequest(db, config, mail, auth, staff, body));
      }
    }
  } catch (error) {
    if (error instanceof RequestError) return reply(res, error.status, { error: error.code });
    if (typeof error?.code === 'string' && error.code.startsWith('SQLITE_CONSTRAINT')) {
      return reply(res, 409, { error: 'record-conflict' });
    }
    console.error('SCO API error', error?.name ?? 'Unknown');
    return reply(res, 503, { error: 'unavailable' });
  }
}
