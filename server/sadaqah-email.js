import { randomUUID } from 'node:crypto';
import { digest, equalsSecret, one, rateLimit, RequestError, rows, sql, write } from './fundraising-db.js';
import { deliver, enqueue } from './email-queue.js';
import { normalizeEmail } from './sco-services.js';
import { mogadishuDateKey, sadaqahSchedules } from '../src/sadaqah-schedules.js';

const asDate = value => new Date(value + 'T00:00:00Z');
const asKey = date => date.toISOString().slice(0, 10);
const signed = (config, action, id) => id + '.' + digest(config.secret, 'sadaqah-' + action, id);
const page = (config, action, { id, language }) =>
  config.origin + '/supporter?lang=' + language + '#sadaqah-' + action + '=' + signed(config, action, id);

export async function reminderAvailable(db) {
  return !!await one(db, "SELECT 1 FROM sqlite_master WHERE type='table' AND name='sadaqah_email_reminders'");
}

function nextDate(schedule, first, after) {
  if (first > after) return first;
  const anchor = asDate(first);
  const date = asDate(after);
  if (schedule === 'monthly') {
    const monthDate = offset => {
      const month = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + offset, 1));
      const last = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate();
      month.setUTCDate(Math.min(anchor.getUTCDate(), last));
      return asKey(month);
    };
    const current = monthDate(0);
    return current > after ? current : monthDate(1);
  }
  const selected = sadaqahSchedules.find(item => item.id === schedule);
  const days = schedule === 'weekly' ? [anchor.getUTCDay()] : selected.days;
  do { date.setUTCDate(date.getUTCDate() + 1); }
  while (days && !days.includes(date.getUTCDay()));
  return asKey(date);
}

export async function requestSadaqahEmail(db, config, mail, body, ip, request) {
  const email = normalizeEmail(body.email);
  const selected = sadaqahSchedules.find(item => item.id === body.schedule);
  const first = body.date;
  const date = typeof first === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(first) ? asDate(first) : null;
  const now = Date.now();
  if (!email || !selected || !['en','so','ar'].includes(body.language) || !date || !Number.isFinite(+date) ||
      asKey(date) !== first || first <= mogadishuDateKey(now) || date > +asDate(mogadishuDateKey(now)) + 365 * 86400000 ||
      (selected.days && !selected.days.includes(date.getUTCDay()))) {
    throw new RequestError(400, 'invalid-reminder');
  }
  if (!(mail.canSendReminder??mail.canSend)(email)) return;
  if (!await rateLimit(db, config.secret, 'sadaqah-reminder', ip, email)) throw new RequestError(429, 'rate-limited');
  const job = await write(db, async tx => {
    const suppression = await one(tx, sql('SELECT reason FROM email_suppression WHERE email=?', email));
    if (suppression && suppression.reason !== 'unsubscribed') return null;
    await tx.execute(sql("DELETE FROM sadaqah_email_reminders WHERE email=? AND status='pending' AND expires_at<=?", email, now));
    const id = randomUUID(), job = randomUUID(), expiresAt = now + 86400000;
    await tx.execute(sql("INSERT INTO sadaqah_email_reminders VALUES (?,?,?,?,?,?,?,'pending')",
      id, email, body.language, selected.id, first, first, expiresAt));
    await enqueue(tx, { id: job, key: 'sadaqah-confirm:' + id, kind: 'sadaqah_confirm', priority: 2, email, language: body.language === 'ar' ? 'en' : body.language,
      payload: { locale: body.language, expiresAt, url: page(config, 'confirm', { id, language: body.language }), schedule: selected.id, date: first } });
    return job;
  });
  if (job) await deliver(db, mail, { jobId: job, request });
}

export async function updateSadaqahEmail(db, config, action, access) {
  const id = typeof access === 'string' && /^[a-f0-9-]{36}\.[_a-zA-Z0-9-]{43}$/.test(access) && access.slice(0, 36);
  if (!id || !equalsSecret(access, signed(config, action, id))) throw new RequestError(400, 'invalid-link');
  return write(db, async tx => {
    const reminder = await one(tx, sql('SELECT * FROM sadaqah_email_reminders WHERE id=?', id));
    if (!reminder) throw new RequestError(400, 'expired-link');
    if (action === 'stop') {
      await tx.execute(sql("UPDATE sadaqah_email_reminders SET status='stopped' WHERE id=?", id));
      return { status: 'stopped' };
    }
    if (reminder.status === 'active') return { status: 'active' };
    const now = Date.now();
    if (reminder.status !== 'pending' || reminder.expires_at <= now) throw new RequestError(400, 'expired-link');
    const suppression = await one(tx, sql('SELECT reason FROM email_suppression WHERE email=?', reminder.email));
    if (suppression && suppression.reason !== 'unsubscribed') throw new RequestError(409, 'address-suppressed');
    await tx.execute(sql("UPDATE sadaqah_email_reminders SET status='stopped' WHERE email=? AND id<>? AND status='active'", reminder.email, id));
    await tx.execute(sql("UPDATE sadaqah_email_reminders SET status='active',next_date=? WHERE id=?",
      nextDate(reminder.schedule, reminder.start_date, mogadishuDateKey(now)), id));
    return { status: 'active' };
  });
}

export async function queueSadaqahEmails(db, config, now) {
  if (!await reminderAvailable(db)) return;
  const serviceDate = mogadishuDateKey(now);
  await db.execute(sql("DELETE FROM sadaqah_email_reminders WHERE status='pending' AND expires_at<=?", now));
  const due = await rows(db, sql("SELECT id FROM sadaqah_email_reminders WHERE status='active' AND next_date<=?", serviceDate));
  for (const { id } of due) {
    await write(db, async tx => {
      const reminder = await one(tx, sql("SELECT * FROM sadaqah_email_reminders WHERE id=? AND status='active' AND next_date<=?", id, serviceDate));
      if (!reminder) return;
      await enqueue(tx, { key: 'sadaqah:' + id + ':' + reminder.next_date, kind: 'sadaqah_reminder',
        email: reminder.email, language: reminder.language === 'ar' ? 'en' : reminder.language,
        payload: { locale: reminder.language, sadaqahReminderId: id, schedule: reminder.schedule, url: config.origin + '/deeq',
          manageUrl: page(config, 'stop', reminder),
          oneClickUrl: config.origin + '/api/sco?action=stop-sadaqah&access=' + signed(config, 'stop', id),
          expiresAt: now + 86400000 } });
      await tx.execute(sql('UPDATE sadaqah_email_reminders SET next_date=? WHERE id=?',
        nextDate(reminder.schedule, reminder.start_date, serviceDate), id));
    });
  }
}
