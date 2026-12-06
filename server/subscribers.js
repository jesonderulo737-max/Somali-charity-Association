import { createHash, randomUUID } from 'node:crypto';
import { digest, equalsSecret, one, rateLimit, RequestError, rows, sql, write } from './fundraising-db.js';
import { deliver, enqueue } from './email-queue.js';
import { normalizeEmail, normalizeSubscription, normalizeTopics, validLanguage } from './sco-services.js';

function token(config, purpose, id) {
  return id + '.' + digest(config.secret, purpose, id);
}

function tokenId(config, purpose, value) {
  if (typeof value !== 'string' || !/^[a-f0-9-]{36}\.[_a-zA-Z0-9-]{43}$/.test(value)) return null;
  const id = value.slice(0, 36);
  return equalsSecret(value, token(config, purpose, id)) ? id : null;
}

function consent(db, sub, event, topics) {
  return db.execute(sql('INSERT INTO consent_events VALUES (?,?,?,?,?,?,?)',
    randomUUID(), sub.id, event, sub.language, JSON.stringify(topics), 'sco-email-v1', Date.now()));
}

function sync(db, sub) {
  return enqueue(db, { key: 'sync:' + randomUUID(), kind: 'contact_sync', channel: 'sync', priority: 0, email: sub.email, subscriberId: sub.id, language: sub.language });
}

export function managementLinks(config, id, language) {
  const access = token(config, 'manage', id);
  return {
    manageUrl: config.origin + '/supporter?lang=' + language + '#manage=' + access,
    oneClickUrl: config.origin + '/api/sco?action=unsubscribe&access=' + access,
  };
}

async function replaceTopics(db, id, topics) {
  await db.execute(sql('DELETE FROM subscription_preferences WHERE subscriber_id=?', id));
  for (const topic of topics) await db.execute(sql('INSERT INTO subscription_preferences VALUES (?,?)', id, topic));
}

export async function subscribe(db, config, mail, body, ip, request) {
  const data = normalizeSubscription(body);
  if (!data) throw new RequestError(400, 'invalid-subscription');
  if (!mail.canSend(data.email)) return;
  if (!(await rateLimit(db, config.secret, 'subscribe', ip, data.email))) throw new RequestError(429, 'rate-limited');
  const jobId = await write(db, async tx => {
    const suppression = await one(tx, sql('SELECT reason FROM email_suppression WHERE email=?', data.email));
    if (suppression && suppression.reason !== 'unsubscribed') return null;
    const now = Date.now();
    const id = randomUUID();
    await tx.execute(sql("INSERT INTO subscribers VALUES (?,?,?,'pending',NULL,?) ON CONFLICT(email) DO NOTHING", id, data.email, data.language, now));
    const subscriber = await one(tx, sql('SELECT id FROM subscribers WHERE email=?', data.email));
    const requestId = randomUUID(), job = randomUUID();
    const expiresAt = now + 24 * 3600000;
    await tx.execute(sql('INSERT INTO confirmation_requests VALUES (?,?,?,?,?,NULL)', requestId, subscriber.id, data.language, JSON.stringify(data.preferences), expiresAt));
    await consent(tx, { ...data, id: subscriber.id }, 'requested', data.preferences);
    await enqueue(tx, {
      id: job, key: 'confirm:' + requestId, kind: 'confirm', priority: 2, email: data.email, language: data.language, subscriberId: subscriber.id,
      payload: { expiresAt, url: config.origin + '/supporter?lang=' + data.language + '#confirm=' + token(config, 'confirm', requestId) },
    });
    return job;
  });
  if (jobId) await deliver(db, mail, { jobId, request });
}

export function confirmSubscription(db, config, access) {
  const id = tokenId(config, 'confirm', access);
  if (!id) throw new RequestError(400, 'invalid-link');
  return write(db, async tx => {
    const now = Date.now();
    const data = await one(tx, sql('SELECT c.*,s.email,s.status FROM confirmation_requests c JOIN subscribers s ON s.id=c.subscriber_id WHERE c.id=?', id));
    if (!data || data.used_at || data.expires_at <= now) throw new RequestError(400, 'expired-link');
    const suppression = await one(tx, sql('SELECT reason FROM email_suppression WHERE email=?', data.email));
    if (suppression && suppression.reason !== 'unsubscribed') throw new RequestError(409, 'address-suppressed');
    const sub = { id: data.subscriber_id, email: data.email, language: data.language };
    const topics = JSON.parse(data.topics);
    await tx.execute(sql('UPDATE confirmation_requests SET used_at=? WHERE subscriber_id=? AND used_at IS NULL', now, sub.id));
    await tx.execute(sql("UPDATE subscribers SET status='confirmed',language=?,confirmed_at=?,updated_at=? WHERE id=?", sub.language, now, now, sub.id));
    await tx.execute(sql("DELETE FROM email_suppression WHERE email=? AND reason='unsubscribed'", sub.email));
    await replaceTopics(tx, sub.id, topics);
    await consent(tx, sub, 'confirmed', topics);
    await sync(tx, sub);
    if (data.status !== 'confirmed') await enqueue(tx, {
      key: 'welcome:' + id, kind: 'welcome', email: sub.email, language: sub.language, subscriberId: sub.id,
      payload: managementLinks(config, sub.id, sub.language),
    });
    return { language: sub.language, access: token(config, 'manage', sub.id), topics, status: 'confirmed' };
  });
}

async function managed(db, config, access) {
  const id = tokenId(config, 'manage', access);
  const sub = id && await one(db, sql('SELECT * FROM subscribers WHERE id=?', id));
  if (!sub) throw new RequestError(400, 'invalid-link');
  return sub;
}

async function suppress(tx, sub, reason) {
  const event = reason === 'unsubscribed' ? 'unsubscribed' : 'suppressed';
  const result = await tx.execute(sql("INSERT INTO email_suppression VALUES (?,?,?) ON CONFLICT(email) DO UPDATE SET reason=excluded.reason,created_at=excluded.created_at WHERE email_suppression.reason='unsubscribed' AND excluded.reason<>email_suppression.reason",
    sub.email, reason, Date.now()));
  if (!result.rowsAffected) return;
  await tx.execute(sql('UPDATE subscribers SET status=?,updated_at=? WHERE id=?', event, Date.now(), sub.id));
  await tx.execute(sql('UPDATE confirmation_requests SET used_at=? WHERE subscriber_id=? AND used_at IS NULL', Date.now(), sub.id));
  await replaceTopics(tx, sub.id, []);
  await consent(tx, sub, event, []);
  await sync(tx, sub);
}

export async function preferencesFor(db, config, access) {
  const sub = await managed(db, config, access);
  const topics = await rows(db, sql('SELECT topic FROM subscription_preferences WHERE subscriber_id=? ORDER BY topic', sub.id));
  return { language: sub.language, status: sub.status, topics: topics.map(({ topic }) => topic) };
}

export function changePreferences(db, config, access, language, values) {
  const topics = normalizeTopics(values, true);
  if (!topics || !validLanguage(language)) throw new RequestError(400, 'invalid-preferences');
  return write(db, async tx => {
    const sub = await managed(tx, config, access);
    if (sub.status !== 'confirmed') throw new RequestError(409, 'confirmation-required');
    if (!topics.length) {
      await suppress(tx, sub, 'unsubscribed');
      return { status: 'unsubscribed', language: sub.language, topics: [] };
    }
    await tx.execute(sql('UPDATE subscribers SET language=?,updated_at=? WHERE id=?', language, Date.now(), sub.id));
    await replaceTopics(tx, sub.id, topics);
    await consent(tx, { ...sub, language }, 'preferences', topics);
    await sync(tx, { ...sub, language });
    return { language, status: 'confirmed', topics };
  });
}

export function unsubscribe(db, config, access) {
  return write(db, async tx => {
    const sub = await managed(tx, config, access);
    await suppress(tx, sub, 'unsubscribed');
    return { language: sub.language, status: 'unsubscribed', topics: [] };
  });
}

const delivery = new Map([
  ['hard_bounce', 'hard_bounce'], ['hardBounce', 'hard_bounce'], ['spam', 'complaint'],
  ['complaint', 'complaint'], ['blocked', 'blocked'], ['unsubscribed', 'unsubscribed'],
  ['unsubscribe', 'unsubscribed'], ['delivered', 'delivered'], ['soft_bounce', 'soft_bounce'],
  ['softBounce', 'soft_bounce'], ['deferred', 'deferred'], ['error', 'error'],
  ['invalid_email', 'hard_bounce'], ['invalid', 'hard_bounce'],
]);
const suppressingEvents = ['hard_bounce', 'complaint', 'blocked', 'unsubscribed'];

export async function handleBrevoEvent(db, body) {
  const email = normalizeEmail(body?.email);
  const event = delivery.get(body?.event);
  const providerValue = body?.['message-id'] ?? body?.messageId;
  const providerId = typeof providerValue === 'string' ? providerValue.slice(0, 400).replace(/[<>]/g, '') : null;
  if (!event || !email) return;
  const id = createHash('sha256').update(JSON.stringify([event, email, providerId, body.ts_event ?? body.ts ?? body.id ?? null])).digest('hex');
  await write(db, async tx => {
    const job = providerId ? await one(tx, sql('SELECT id FROM email_jobs WHERE provider_id=? AND recipient=?', providerId, email)) : null;
    const sub = await one(tx, sql('SELECT * FROM subscribers WHERE email=?', email));
    if (!job) return;
    const inserted = await tx.execute(sql('INSERT INTO email_events VALUES (?,?,?,?,?) ON CONFLICT(id) DO NOTHING', id, job?.id ?? null, email, event, Date.now()));
    if (!inserted.rowsAffected || !suppressingEvents.includes(event)) return;
    if (sub) await suppress(tx, sub, event);
    else await tx.execute(sql('INSERT INTO email_suppression VALUES (?,?,?) ON CONFLICT(email) DO NOTHING', email, event, Date.now()));
  });
}
