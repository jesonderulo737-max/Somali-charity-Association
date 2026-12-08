import { randomUUID } from 'node:crypto';
import { one, rows, sql, write } from './fundraising-db.js';
import { deliver, enqueue, releaseStaleJobs } from './email-queue.js';
import { queueSadaqahEmails } from './sadaqah-email.js';
import { managementLinks } from './subscribers.js';

const localCalendar = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Africa/Mogadishu',
});

function calendar(now) {
  const parts = Object.fromEntries(localCalendar.formatToParts(now).map(({ type, value }) => [type, value]));
  return {
    period: parts.year + '-' + parts.month, day: Number(parts.day),
    lastDay: new Date(Date.UTC(Number(parts.year), Number(parts.month), 0)).getUTCDate(),
  };
}

async function reminder(db, kind, recipient, period, job) {
  const prior = await one(db, sql('SELECT 1 FROM reminders WHERE kind=? AND recipient_id=? AND period=?', kind, recipient, period));
  if (prior) return;
  const id = randomUUID();
  await enqueue(db, { ...job, id, key: [kind, recipient, period].join(':') });
  await db.execute(sql('INSERT INTO reminders VALUES (?,?,?,?,?,?)', randomUUID(), kind, recipient, period, id, Date.now()));
}

export async function queueScheduled(db, config, mail, now = Date.now()) {
  const { period, day, lastDay } = calendar(now);
  await queueSadaqahEmails(db, config, now);
  if (mail.sadaqahOnly) return;
  // Roll over on the first service day, with two days of recovery if a scheduled run is missed.
  if (day <= 3) {
    const monthly = await rows(db, sql("SELECT s.* FROM subscribers s JOIN subscription_preferences p ON s.id=p.subscriber_id WHERE s.status='confirmed' AND p.topic='monthly' AND s.confirmed_at<=?", now));
    for (const sub of monthly) {
      await write(db, tx => reminder(tx, 'monthly', sub.id, period, {
        kind: 'monthly', channel: 'marketing', priority: 30, email: sub.email, language: sub.language,
        subscriberId: sub.id, payload: { topic: 'monthly', ...managementLinks(config, sub.id, sub.language) },
      }));
    }
  }
  const sponsors = await rows(db, sql(
    "SELECT s.*,d.email FROM sponsorships s JOIN donors d ON d.id=s.donor_id WHERE s.status='active' AND s.reminder_consent=1 AND s.created_at<=? AND d.email IS NOT NULL AND min(s.day_of_month,?)<=? AND NOT EXISTS (SELECT 1 FROM sponsorship_payments p JOIN donations d ON d.id=p.donation_id WHERE p.sponsorship_id=s.id AND p.period=? AND d.status='verified' GROUP BY p.sponsorship_id HAVING SUM(d.amount_minor)>=s.amount_minor)",
    now, lastDay, day, period,
  ));
  for (const sponsor of sponsors) {
    await write(db, tx => reminder(tx, 'sponsorship', sponsor.id, period, {
      kind: 'sponsor_due', priority: 12, email: sponsor.email, language: sponsor.language,
      payload: { sponsorshipId: sponsor.id, period, details: [new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(sponsor.amount_minor / 100)] },
    }));
  }
  if (!mail.sendCampaigns) return;
  const campaigns = await rows(db, sql("SELECT * FROM campaigns WHERE status='approved' AND scheduled_at<=?", now));
  for (const campaign of campaigns) {
    await write(db, async tx => {
      const current = await one(tx, sql("SELECT status FROM campaigns WHERE id=? AND status='approved'", campaign.id));
      if (!current) return;
      const audience = await rows(tx, sql(
        "SELECT s.* FROM subscribers s JOIN subscription_preferences p ON p.subscriber_id=s.id WHERE s.status='confirmed' AND s.language=? AND p.topic=?", campaign.language, campaign.topic,
      ));
      for (const sub of audience) {
        await enqueue(tx, {
          key: 'campaign:' + campaign.id + ':' + sub.id, channel: 'marketing', kind: campaign.template, priority: 40,
          email: sub.email, language: sub.language, subscriberId: sub.id, campaignId: campaign.id,
          payload: { title: campaign.title, message: campaign.message, topic: campaign.topic, ...managementLinks(config, sub.id, sub.language) },
        });
      }
      await tx.execute(sql("UPDATE campaigns SET status=? WHERE id=?", audience.length ? 'queued' : 'complete', campaign.id));
    });
  }
}

export async function processQueue(db, config, mail) {
  await releaseStaleJobs(db);
  if (!mail) return { processed: 0 };
  await queueScheduled(db, config, mail);
  const deadline = Date.now() + 245000;
  let processed = 0;
  while (processed < (mail.dailyLimit + 100) && Date.now() < deadline) {
    const batch = await Promise.all(Array.from({ length: 5 }, () => deliver(db, mail)));
    processed += batch.filter(result => result?.id || result?.skipped).length;
    if (batch.every(result => !result || result.quota)) break;
  }
  await db.execute(
    "UPDATE campaigns SET status='complete' WHERE status='queued' AND NOT EXISTS (SELECT 1 FROM email_jobs j WHERE j.campaign_id=campaigns.id AND j.status IN ('pending','sending'))",
  );
  return { processed };
}
