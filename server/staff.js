import { randomUUID } from 'node:crypto';
import { audit, one, RequestError, roles, rows, sql, write } from './fundraising-db.js';
import { provisionStaff } from './auth.js';
import { deliver, deliveryStats, enqueue, retryDelivery } from './email-queue.js';
import { renderEmail, templateIds } from './email-templates.js';
import { normalizeDraft, normalizeEmail, validLanguage } from './sco-services.js';

const currencies = ['USD', 'KES', 'SOS'];
const methods = ['evc', 'mpesa', 'zaad', 'sahal', 'edahab', 'salaam', 'cash'];
const states = ['active', 'paused', 'ended'];
const publication = ['draft', 'published', 'archived'];
const editors = ['owner', 'administrator', 'content_manager'];
const financiers = ['owner', 'administrator', 'finance'];
const administrators = ['owner', 'administrator'];
const textField = (value, max, required = true) => {
  if (value == null && !required) return null;
  if (typeof value !== 'string' || value.trim().length > max || (required && !value.trim())) throw new RequestError(400, 'invalid-field');
  return value.trim() || null;
};
const enumField = allowed => value => {
  if (!allowed.includes(value)) throw new RequestError(400, 'invalid-field');
  return value;
};
const integer = (value, min, max) => {
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new RequestError(400, 'invalid-number');
  return value;
};
const idField = value => textField(value, 60);
const optionalId = value => textField(value, 60, false);
const amount = value => integer(value, 1, 100000000);
const day = value => integer(value, 1, 31);
const slug = value => {
  if (typeof value !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) || value.length > 100) throw new RequestError(400, 'invalid-slug');
  return value;
};
const path = value => {
  if (typeof value !== 'string' || value.length > 350 || !/^\/(?:slides|videos|campaigns|scholarships)\/[A-Za-z0-9/_.-]+\.(?:jpg|jpeg|png|webp|avif|mp4|webm)$/i.test(value) || value.split('/').includes('..')) throw new RequestError(400, 'invalid-media-path');
  return value;
};
const emailField = value => {
  if (!value) return null;
  const email = normalizeEmail(value);
  if (!email) throw new RequestError(400, 'invalid-email');
  return email;
};
const yesNo = value => integer(value, 0, 1);

const content = {
  slug, title_en: v => textField(v, 180), title_so: v => textField(v, 180),
  body_en: v => textField(v, 20000), body_so: v => textField(v, 20000), status: enumField(publication),
};

const resources = {
  subscribers: { roles: editors, order: 'updated_at DESC', select: "id,email,language,status,confirmed_at,updated_at,(SELECT json_group_array(topic) FROM subscription_preferences p WHERE p.subscriber_id=subscribers.id) AS topics" },
  email_jobs: { roles: editors, order: 'created_at DESC', select: 'id,kind,channel,recipient,status,attempts,scheduled_at,failure_code,created_at' },
  email_events: { roles: editors, order: 'created_at DESC' },
  email_suppression: { roles: editors, order: 'created_at DESC' },
  consent_events: { roles: editors, order: 'created_at DESC' },
  campaigns: { roles: editors, order: 'created_at DESC' },
  email_template_overrides: { roles: editors, order: 'updated_at DESC' },
  donors: { roles: financiers, order: 'created_at DESC', fields: { name: v => textField(v, 140), email: emailField, phone: v => textField(v, 32, false) }, clock: 'created_at' },
  donations: { roles: financiers, order: 'created_at DESC' },
  payment_transactions: { roles: financiers, order: 'recorded_at DESC' },
  giving_commitments: { roles: financiers, order: 'created_at DESC', clock: 'created_at',
    fields: { donor_id: idField, amount_minor: amount, currency: enumField(currencies), day_of_month: day, status: enumField(states) } },
  sponsorship_packages: { roles: financiers, order: 'id', fields: { name_en: v => textField(v, 130), name_so: v => textField(v, 130), amount_minor: amount, active: yesNo } },
  sponsorships: { roles: financiers, order: 'created_at DESC', clock: 'created_at',
    fields: { donor_id: idField, package_id: idField, amount_minor: amount, day_of_month: day, status: enumField(states), reminder_consent: yesNo, language: enumField(['en','so']) } },
  sponsorship_payments: { roles: financiers, order: 'period DESC' },
  financial_reports: { roles: financiers, order: 'created_at DESC' },
  projects: { roles: editors, order: 'updated_at DESC', fields: content, clock: 'updated_at' },
  news_articles: { roles: editors, order: 'updated_at DESC', fields: content, clock: 'updated_at' },
  media: { roles: editors, order: 'updated_at DESC', fields: { path, kind: enumField(['photo','video']), alt_en: v => textField(v, 200), alt_so: v => textField(v, 200), project_id: optionalId }, clock: 'updated_at' },
  settings: { roles: editors, order: 'updated_at DESC', key: 'key', clock: 'updated_at',
    fields: { value_en: v => textField(v, 10000), value_so: v => textField(v, 10000) } },
  staff: { roles: administrators, order: 's.created_at DESC', from: 'staff s JOIN "user" u ON u.id=s.user_id', select: 's.user_id AS id,u.email,u.name,s.role,s.active,s.created_at' },
  audit_log: { roles: administrators, order: 'created_at DESC' },
};

function permit(staff, permitted) {
  if (!permitted.includes(staff.role)) throw new RequestError(403, 'forbidden');
}

function resourceFor(staff, name) {
  const resource = Object.hasOwn(resources, name) ? resources[name] : null;
  if (!resource) throw new RequestError(400, 'invalid-module');
  permit(staff, resource.roles);
  return resource;
}

async function save(db, staff, entity, input) {
  const resource = resourceFor(staff, entity);
  if (!resource.fields) throw new RequestError(400, 'invalid-module');
  const key = resource.key ?? 'id';
  const id = resource.key ? slug(input.id) : input.id ? idField(input.id) : randomUUID();
  const fields = Object.entries(resource.fields).map(([name, parse]) => [name, parse(input[name])]);
  if (resource.clock) fields.push([resource.clock, Date.now()]);
  const columns = fields.map(([name]) => name);
  const argumentsList = fields.map(([, value]) => value);
  return write(db, async tx => {
    const updates = columns.filter(column => column !== 'created_at').map(column => column + '=excluded.' + column);
    await tx.execute(sql('INSERT INTO ' + entity + ' (' + [key, ...columns].join(',') + ') VALUES (' +
      Array(columns.length + 1).fill('?').join(',') + ') ON CONFLICT(' + key + ') DO UPDATE SET ' + updates.join(','),
    id, ...argumentsList));
    await audit(tx, staff.id, 'save', entity, id);
    return { id };
  });
}

async function dashboard(db, staff, mail) {
  const canFinance = financiers.includes(staff.role);
  const canEmail = editors.includes(staff.role);
  const canAudit = administrators.includes(staff.role);
  const count = async statement => Number((await one(db, sql(statement))).value);
  return {
    staff, modules: Object.keys(resources).filter(name => resources[name].roles.includes(staff.role)),
    metrics: {
      supporters: await count("SELECT COUNT(*) AS value FROM subscribers WHERE status='confirmed'"),
      commitments: await count("SELECT COUNT(*) AS value FROM giving_commitments WHERE status='active'"),
      sponsorships: await count("SELECT COUNT(*) AS value FROM sponsorships WHERE status='active'"),
      donations: await count("SELECT COUNT(*) AS value FROM donations WHERE status='verified'"),
    },
    totals: canFinance ? await rows(db, sql("SELECT currency, SUM(amount_minor) AS amount_minor FROM donations WHERE status='verified' GROUP BY currency")) : [],
    campaigns: canEmail ? await rows(db, sql(
      "SELECT c.id,c.title,c.status, (SELECT COUNT(*) FROM email_jobs j WHERE j.campaign_id=c.id AND j.status='sent') AS accepted, (SELECT COUNT(DISTINCT e.job_id) FROM email_events e JOIN email_jobs j ON j.id=e.job_id WHERE j.campaign_id=c.id AND e.event='delivered') AS delivered FROM campaigns c ORDER BY c.created_at DESC LIMIT 10",
    )) : [],
    activity: canAudit ? await rows(db, sql('SELECT action,entity,created_at FROM audit_log ORDER BY created_at DESC LIMIT 12')) : [],
    delivery: canEmail ? await deliveryStats(db, mail) : null,
    integration: canAudit ? { database: true, email: !!mail, campaignSending: !!mail?.sendCampaigns, backup: 'Turso console or encrypted offline export' } : null,
  };
}

function createDonation(db, staff, body) {
  permit(staff, financiers);
  const id = randomUUID();
  const currency = enumField(currencies)(body.currency);
  if (!validLanguage(body.language)) throw new RequestError(400, 'invalid-language');
  return write(db, async tx => {
    await tx.execute(sql('INSERT INTO donations (id,donor_id,project_id,amount_minor,currency,note,language,created_at) VALUES (?,?,?,?,?,?,?,?)',
      id, optionalId(body.donor_id), optionalId(body.project_id), amount(body.amount_minor), currency,
      textField(body.note, 600, false), body.language, Date.now()));
    await audit(tx, staff.id, 'create', 'donation', id, { currency });
    return { id };
  });
}

async function verifyDonation(db, staff, body, mail) {
  permit(staff, financiers);
  const id = idField(body.id);
  const paymentMethod = enumField(methods)(body.method);
  const reference = textField(body.reference, 120);
  const paymentAmount = amount(body.amount_minor);
  const currency = enumField(currencies)(body.currency);
  const enqueueReceipt = await write(db, async tx => {
    const donation = await one(tx, sql(
      'SELECT d.*,p.email FROM donations d LEFT JOIN donors p ON d.donor_id=p.id WHERE d.id=?', id,
    ));
    if (donation?.status !== 'pending' || donation.amount_minor !== paymentAmount || donation.currency !== currency) {
      throw new RequestError(409, 'verification-mismatch');
    }
    const transaction = await tx.execute(sql(
      'INSERT INTO payment_transactions VALUES (?,?,?,?,?,?,?) ON CONFLICT(method,external_reference) DO NOTHING',
      randomUUID(), id, paymentMethod, reference, paymentAmount, currency, Date.now(),
    ));
    if (!transaction.rowsAffected) throw new RequestError(409, 'duplicate-transaction');
    await tx.execute(sql("UPDATE donations SET status='verified',verified_at=?,verified_by=? WHERE id=?", Date.now(), staff.id, id));
    await audit(tx, staff.id, 'verify', 'donation', id, { method: paymentMethod, currency });
    if (!donation.email) return null;
    const receiptId = randomUUID();
    const paid = new Intl.NumberFormat('en-US', { style: 'currency', currency, currencyDisplay: 'code' }).format(paymentAmount / 100);
    await enqueue(tx, { id: receiptId, key: 'receipt:' + id, kind: 'receipt', priority: 3,
      email: donation.email, language: donation.language, payload: { details: [paid, reference] } });
    await enqueue(tx, { key: 'thank-you:' + id, kind: 'thank_you', priority: 12,
      email: donation.email, language: donation.language });
    return receiptId;
  });
  if (enqueueReceipt && mail) await deliver(db, mail, { jobId: enqueueReceipt });
  return { verified: true, receiptQueued: !!enqueueReceipt };
}

function recordSponsorPayment(db, staff, body) {
  permit(staff, financiers);
  const period = periodField(body.period);
  return write(db, async tx => {
    const sponsor = await one(tx, sql('SELECT donor_id FROM sponsorships WHERE id=?', idField(body.sponsorship_id)));
    const donation = await one(tx, sql('SELECT donor_id,currency,status FROM donations WHERE id=?', idField(body.donation_id)));
    if (!sponsor || !donation || sponsor.donor_id !== donation.donor_id || donation.currency !== 'USD' || donation.status !== 'verified') {
      throw new RequestError(409, 'verification-mismatch');
    }
    await tx.execute(sql('INSERT INTO sponsorship_payments VALUES (?,?,?)', body.sponsorship_id, body.donation_id, period));
    await audit(tx, staff.id, 'allocate', 'sponsorship', body.sponsorship_id, { period });
    return { linked: true };
  });
}

function periodField(value) {
  if (typeof value !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) throw new RequestError(400, 'invalid-period');
  return value;
}

async function financialReport(db, staff, body) {
  permit(staff, financiers);
  const period = periodField(body.period);
  const next = new Date(Date.parse(period + '-01T00:00:00+03:00') + 36 * 86400000).toISOString().slice(0, 7);
  const start = Date.parse(period + '-01T00:00:00+03:00');
  const end = Date.parse(next + '-01T00:00:00+03:00');
  const report = await rows(db, sql(
    "SELECT d.currency,p.method,COUNT(*) AS donations,SUM(p.amount_minor) AS amount_minor FROM donations d JOIN payment_transactions p ON p.donation_id=d.id WHERE d.status='verified' AND d.verified_at>=? AND d.verified_at<? GROUP BY d.currency,p.method", start, end,
  ));
  const id = randomUUID();
  await write(db, async tx => {
    await tx.execute(sql('INSERT INTO financial_reports VALUES (?,?,?,?,?,?,?)', id, 'Verified donations ' + period, period + '-01', next + '-01', staff.id, JSON.stringify(report), Date.now()));
    await audit(tx, staff.id, 'generate', 'financial_report', id, { period });
  });
  return { id, period, report };
}

async function sponsorStatus(db, staff, body) {
  permit(staff, financiers);
  const period = periodField(body.period);
  return rows(db, sql(
    "SELECT s.id,d.name,s.amount_minor,COALESCE(SUM(dn.amount_minor),0) AS paid_minor,MAX(0,s.amount_minor-COALESCE(SUM(dn.amount_minor),0)) AS outstanding_minor FROM sponsorships s JOIN donors d ON d.id=s.donor_id LEFT JOIN sponsorship_payments p ON p.sponsorship_id=s.id AND p.period=? LEFT JOIN donations dn ON dn.id=p.donation_id AND dn.status='verified' WHERE s.status='active' GROUP BY s.id ORDER BY outstanding_minor DESC", period,
  ));
}

function draftPayload(body) {
  const draft = normalizeDraft(body);
  if (!draft || !templateIds.includes(body.template)) throw new RequestError(400, 'invalid-draft');
  return draft;
}

function campaign(db, staff, mail, body) {
  permit(staff, editors);
  if (body.action === 'preview-campaign') {
    const draft = draftPayload(body);
    return renderEmail(body.template, draft.language, mail, draft);
  }
  return write(db, async tx => {
    if (body.action === 'approve-campaign') {
      permit(staff, administrators);
      const id = idField(body.id);
      const at = integer(body.at, Date.now() + 60000, Date.now() + 366 * 86400000);
      const changed = await tx.execute(sql("UPDATE campaigns SET status='approved',approved_by=?,scheduled_at=? WHERE id=? AND status='draft'", staff.id, at, id));
      if (!changed.rowsAffected) throw new RequestError(409, 'draft-required');
      await audit(tx, staff.id, 'approve', 'campaign', id, { scheduledAt: at });
      return { id };
    }
    if (body.action === 'cancel-campaign') {
      permit(staff, administrators);
      const id = idField(body.id);
      await tx.execute(sql("UPDATE campaigns SET status='cancelled' WHERE id=? AND status IN ('draft','approved','queued')", id));
      await tx.execute(sql("UPDATE email_jobs SET status='suppressed',failure_code='campaign-cancelled' WHERE campaign_id=? AND status='pending'", id));
      await audit(tx, staff.id, 'cancel', 'campaign', id);
      return { id };
    }
    const draft = draftPayload(body);
    if(body.id){
      const id=idField(body.id);
      const changed=await tx.execute(sql("UPDATE campaigns SET title=?,message=?,topic=?,language=?,template=? WHERE id=? AND status='draft'",draft.title,draft.message,draft.audience,draft.language,body.template,id));
      if(!changed.rowsAffected)throw new RequestError(409,'draft-required');
      await audit(tx,staff.id,'update','campaign',id);
      return {id};
    }
    const id = randomUUID();
    await tx.execute(sql('INSERT INTO campaigns (id,title,message,topic,language,template,created_by,created_at) VALUES (?,?,?,?,?,?,?,?)',
      id, draft.title, draft.message, draft.audience, draft.language, body.template, staff.id, Date.now()));
    await audit(tx, staff.id, 'create', 'campaign', id);
    return { id };
  });
}

function staffAccess(db, staff, body) {
  permit(staff, ['owner']);
  const id = idField(body.id);
  const role = enumField(roles.filter(value => value !== 'owner'))(body.role);
  const active = yesNo(body.active);
  return write(db, async tx => {
    const result = await tx.execute(sql("UPDATE staff SET role=?,active=? WHERE user_id=? AND role<>'owner'", role, active, id));
    if (!result.rowsAffected) throw new RequestError(400, 'invalid-staff');
    await tx.execute(sql('DELETE FROM session WHERE userId=?', id));
    await audit(tx, staff.id, 'access', 'staff', id, { role, active });
    return { updated: true };
  });
}

async function editTemplate(db, staff, body) {
  permit(staff, editors);
  const kind = enumField(templateIds)(body.template);
  const language = enumField(['en','so'])(body.language);
  const title = textField(body.title, 140), message = textField(body.message, 8000);
  return write(db, async tx => {
    await tx.execute(sql('INSERT INTO email_template_overrides VALUES (?,?,?,?,?) ON CONFLICT(kind,language) DO UPDATE SET title=excluded.title,message=excluded.message,updated_at=excluded.updated_at', kind, language, title, message, Date.now()));
    await audit(tx, staff.id, 'save', 'email_template', kind + ':' + language);
    return { saved: true };
  });
}

async function sendTest(db, staff, config, mail, body) {
  permit(staff, administrators);
  if (config.environment !== 'preview' && config.environment !== 'development') throw new RequestError(403, 'preview-only');
  const email = normalizeEmail(body.email);
  if (!email || !mail?.canSend(email) || !validLanguage(body.language)) throw new RequestError(400, 'test-address-required');
  const id = randomUUID();
  await write(db, async tx => {
    await enqueue(tx, { id, key: 'test:' + id, kind: 'test', priority: 4, email, language: body.language });
    await audit(tx, staff.id, 'test', 'email_job', id);
  });
  return { id, delivery: await deliver(db, mail, { jobId: id }) };
}

export async function staffRequest(db, config, mail, auth, staff, body) {
  switch (body.action) {
    case 'dashboard': return dashboard(db, staff, mail);
    case 'list': {
      const resource = resourceFor(staff, body.module);
      const offset = integer(body.offset ?? 0, 0, 1000000);
      const query = 'SELECT ' + (resource.select ?? '*') + ' FROM ' + (resource.from ?? body.module) + ' ORDER BY ' + resource.order + ' LIMIT 50 OFFSET ?';
      return { records: await rows(db, sql(query, offset)) };
    }
    case 'save': return save(db, staff, body.module, body.record ?? {});
    case 'create-donation': return createDonation(db, staff, body);
    case 'verify-donation': return verifyDonation(db, staff, body, mail);
    case 'sponsor-payment': return recordSponsorPayment(db, staff, body);
    case 'sponsor-status': return { records: await sponsorStatus(db, staff, body) };
    case 'finance-report': return financialReport(db, staff, body);
    case 'preview-campaign':
    case 'create-campaign':
    case 'approve-campaign':
    case 'cancel-campaign': return campaign(db, staff, mail ?? { origin: config.origin, domain: config.origin }, body);
    case 'edit-template': return editTemplate(db, staff, body);
    case 'test-email': return sendTest(db, staff, config, mail, body);
    case 'retry-email':
      permit(staff, editors);
      return { retried: await retryDelivery(db, staff.id, idField(body.id)) };
    case 'invite':
      permit(staff, ['owner']);
      return { id: await provisionStaff(auth, db, { name: body.name, email: body.email, role: body.role, actor: staff.id }) };
    case 'staff-access': return staffAccess(db, staff, body);
    default: throw new RequestError(400, 'unknown-action');
  }
}
