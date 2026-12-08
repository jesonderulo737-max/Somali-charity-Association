import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { fromNodeHeaders } from 'better-auth/node';
import { currentStaff, makeAuth, provisionStaff } from '../server/auth.js';
import { checkedStore, dbConfig, one, openStore, rows, sql } from '../server/fundraising-db.js';
import { allowedOrigin, emailConfig, normalizeDraft, normalizeSubscription, staffEnabled } from '../server/sco-services.js';
import { deliver, deliveryStats, enqueue } from '../server/email-queue.js';
import { reconcileCheckout } from '../server/card-reconciliation.js';
import { renderEmail } from '../server/email-templates.js';
import { changePreferences, confirmSubscription, handleBrevoEvent, managementLinks, subscribe, unsubscribe } from '../server/subscribers.js';
import { queueSadaqahEmails, requestSadaqahEmail, updateSadaqahEmail } from '../server/sadaqah-email.js';
import { mogadishuDateKey } from '../src/sadaqah-schedules.js';
import { queueScheduled } from '../server/scheduler.js';
import { staffRequest } from '../server/staff.js';
import { migrate } from '../scripts/sco-migrate.mjs';
import { topicIds } from '../src/supporter-topics.js';

async function fixture(t) {
  const folder = await mkdtemp(join('node_modules', 'sco-fundraising-'));
  const config = {
    environment: 'development', origin: 'http://localhost:4173',
    secret: 'local-fixture-secret-0123456789-0123456789',
    url: 'file:' + join(folder, 'test.sqlite').replaceAll('\\', '/'),
  };
  const db = openStore(config);
  const auth = await migrate(config, db);
  t.after(async () => { db.close(); await rm(folder, { recursive: true, force: true }).catch(() => {}); });
  return { config, db, auth };
}

const phone = '192.0.2.1';
function fakeMail(config, overrides = {}) {
  const listMap = start => Object.fromEntries(topicIds.map((topic, index) => [topic, start + index]));
  return {
    origin: config.origin, domain: 'https://somalicharity1.org',
    sender: 'sender@example.com', canSend: email => email.endsWith('@example.com'),
    dailyLimit: 10, transactionalReserve: 2, lists: { en: listMap(1), so: listMap(8) }, ...overrides,
  };
}

function fakeBrevo() {
  const calls = [], contacts = new Map();
  const request = async (config, path, options) => {
    calls.push({ path, options });
    if (path === '/smtp/email') return { ok: true, status: 201, data: { messageId: '<' + randomUUID() + '@test>' } };
    if (path === '/contacts') {
      contacts.set(options.data.email, options.data.listIds);
      return { ok: true, status: 201, data: { id: 1 } };
    }
    const email = decodeURIComponent(path.slice('/contacts/'.length));
    if (!contacts.has(email)) return { ok: false, status: 404 };
    if (options?.method === 'PUT') contacts.set(email, options.data.listIds);
    return { ok: true, status: 204 };
  };
  return { calls, contacts, request };
}
async function subscriber(db, config, mail, fake, email = 'supporter@example.com') {
  await subscribe(db, config, mail, { email, preferences: ['monthly','impact'], consent: true, language: 'so' }, phone, fake.request);
  const sub = await one(db, sql('SELECT * FROM subscribers WHERE email=?', email));
  const confirmation = fake.calls.find(call => call.options?.data?.to?.[0]?.email === email).options.data;
  const token = confirmation.textContent.match(/#confirm=([^\s]+)/)[1];
  return { sub, token };
}

test('subscription and draft input validation and environment isolation', () => {
  const valid = { email:' TEST@example.com ', language:'so', preferences:['monthly','monthly','impact'], consent:true };
  assert.deepEqual(normalizeSubscription(valid), { email:'test@example.com',language:'so',preferences:['monthly','impact'] });
  for (const patch of [{ consent:false },{ email:'bad' },{ language:'xx' },{ preferences:[] },{ preferences:['other'] }]) assert.equal(normalizeSubscription({ ...valid, ...patch }), null);
  const draft = { title:' Test ',message:'Body',audience:'monthly',language:'en' };
  assert.equal(normalizeDraft(draft).title, 'Test');
  assert.equal(normalizeDraft({ ...draft,audience:'all' }), null);
  assert.equal(emailConfig({}), null);
  assert.equal(staffEnabled({}), false);
  assert.equal(allowedOrigin('https://evil.example', { SCO_PUBLIC_ORIGIN:'https://somalicharity1.org' }), false);
  assert.equal(dbConfig({ VERCEL:'1', VERCEL_ENV:'preview', SCO_APP_ENV:'production', SCO_TURSO_DATABASE_URL:'libsql://example.com' }), null);
});

test('migrations are repeatable, isolate databases, and enforce FK relationships', async t => {
  const { db, config } = await fixture(t);
  await migrate(config, db);
  assert.equal((await rows(db, sql('SELECT * FROM schema_migrations'))).length, 3);
  await assert.rejects(checkedStore({ ...config, environment: 'preview' }, db), /environment-mismatch/);
  await assert.rejects(db.execute(sql('INSERT INTO subscription_preferences VALUES (?,?)', 'absent','monthly')), /FOREIGN KEY/);
});

test('Better Auth sessions, signup prevention, staff roles and revocation', async t => {
  const { db, config } = await fixture(t);
  const auth = makeAuth(config, db, null);
  const id = await provisionStaff(auth, db, { name: 'Finance tester', email: 'finance@example.com', role: 'finance' });
  const ctx = await auth.$context;
  const password = 'local-test-password-2026';
  await ctx.internalAdapter.updatePassword(id, await ctx.password.hash(password));
  const anonymous = await currentStaff(auth, db, { headers: {} });
  assert.equal(anonymous, null);
  await assert.rejects(auth.api.signUpEmail({ body: { email:'public@example.com', password, name:'Public' } }));
  const result = await auth.api.signInEmail({ body: { email: 'finance@example.com', password }, asResponse: true });
  assert.equal(result.status, 200);
  const cookie = result.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Lax/i);
  const req = { headers: { cookie: cookie.split(';')[0] } };
  const account = await currentStaff(auth, db, req);
  assert.equal(account.role, 'finance');
  await assert.rejects(staffRequest(db, config, null, auth, account, { action:'list', module:'subscribers' }), /forbidden/);
  await assert.rejects(staffRequest(db, config, null, auth, { ...account, role:'viewer' }, { action:'list', module:'donations' }), /forbidden/);
  await auth.api.signOut({ headers: fromNodeHeaders(req.headers) });
  assert.equal(await currentStaff(auth, db, req), null);
});

test('confirmation, localized list sync, preference changes and unsubscribe reach Brevo request boundary', async t => {
  const { db, config } = await fixture(t);
  const mail = fakeMail(config), fake = fakeBrevo();
  const { sub, token } = await subscriber(db, config, mail, fake);
  assert.equal(sub.status, 'pending');
  assert.deepEqual(await rows(db, sql('SELECT * FROM subscription_preferences')), []);
  const result = await confirmSubscription(db, config, token);
  assert.equal(result.status, 'confirmed');
  await assert.rejects(confirmSubscription(db, config, token), /expired-link/);
  await deliver(db, mail, { request: fake.request });
  assert.deepEqual(fake.contacts.get(sub.email).toSorted((a,b)=>a-b), [8,11]);
  await changePreferences(db, config, result.access, 'en', ['eid']);
  await deliver(db, mail, { request: fake.request });
  assert.deepEqual(fake.contacts.get(sub.email), [6]);
  await unsubscribe(db, config, result.access);
  await deliver(db, mail, { request: fake.request });
  assert.deepEqual(fake.contacts.get(sub.email), []);
  await deliver(db, mail, { request: fake.request });
  assert.equal((await one(db, sql("SELECT status FROM email_jobs WHERE kind='welcome'"))).status, 'suppressed');
  assert.deepEqual((await rows(db, sql('SELECT event FROM consent_events ORDER BY rowid'))).map(r=>r.event),
    ['requested','confirmed','preferences','unsubscribed']);
});

test('delivery errors are tracked, event replays are idempotent and hard bounces suppress email', async t => {
  const { db, config } = await fixture(t);
  const mail = fakeMail(config), fake = fakeBrevo();
  const { sub, token } = await subscriber(db, config, mail, fake);
  await confirmSubscription(db, config, token);
  const job = await one(db, sql("SELECT * FROM email_jobs WHERE kind='confirm'"));
  const bounce = { event:'hard_bounce', email:sub.email, 'message-id':job.provider_id, ts_event:1700000 };
  await handleBrevoEvent(db, bounce);
  await handleBrevoEvent(db, bounce);
  assert.equal((await one(db, sql('SELECT status FROM subscribers WHERE id=?', sub.id))).status,'suppressed');
  assert.equal((await rows(db, sql("SELECT * FROM email_events WHERE event='hard_bounce'"))).length, 1);
  const uncertain = randomUUID();
  await enqueue(db, { id:uncertain, key:'network-failure', kind:'test', email:'qa@example.com' });
  assert.equal((await deliver(db, mail, { jobId:uncertain, request:async()=>{throw Error('timeout');} })).status,'uncertain');
  assert.equal(await deliver(db, mail, { jobId:uncertain, request:fake.request }),null);
});

test('scheduler respects Mogadishu date, approval, segments and transactional reserve', async t => {
  const { db, config, auth } = await fixture(t);
  const mail = fakeMail(config,{ dailyLimit:5, transactionalReserve:2, sendCampaigns:true }), fake = fakeBrevo();
  const { sub, token } = await subscriber(db, config, mail, fake);
  await confirmSubscription(db, config, token);
  await db.execute(sql('UPDATE subscribers SET confirmed_at=1 WHERE id=?',sub.id));
  const id = await provisionStaff(auth, db, { name:'Tester', email:'staff@example.com', role:'owner' });
  const owner = { role:'owner', id };
  const { id:campaign } = await staffRequest(db,config,mail,auth,owner,{ action:'create-campaign', title:'Impact', message:'Preview test', audience:'impact', language:'so', template:'impact' });
  await queueScheduled(db, config, mail, Date.parse('2027-01-31T20:59:00Z'));
  assert.equal((await rows(db, sql('SELECT * FROM reminders'))).length,0);
  const start = Date.parse('2027-01-31T21:00:00Z');
  await queueScheduled(db, config, mail, start);
  await queueScheduled(db, config, mail, start);
  assert.equal((await rows(db, sql('SELECT * FROM reminders'))).length,1);
  assert.equal((await rows(db, sql('SELECT * FROM email_jobs WHERE campaign_id=?', campaign))).length,0);
  await staffRequest(db,config,mail,auth,owner,{ action:'approve-campaign',id:campaign,at:Date.now()+120000 });
  await queueScheduled(db,config,mail,Math.max(start,Date.now()+130000));
  assert.equal((await rows(db, sql('SELECT * FROM email_jobs WHERE campaign_id=?', campaign))).length,1);
  for (const i of [1,2]) {
    const id = 'quota-' + i;
    await enqueue(db,{ id,key:id,kind:'monthly',email:sub.email,language:'so',subscriberId:sub.id,channel:'marketing',payload:{topic:'monthly',...managementLinks(config,sub.id,'so')} });
    assert.equal((await deliver(db,mail,{jobId:id,request:fake.request})).status,'sent');
  }
  await enqueue(db,{ id:'quota-blocked',key:'quota-blocked',kind:'monthly',email:sub.email,language:'so',subscriberId:sub.id,channel:'marketing',payload:{topic:'monthly'} });
  assert.deepEqual(await deliver(db,mail,{jobId:'quota-blocked',request:fake.request}),{quota:true});
  await enqueue(db,{ id:'essential',key:'essential',kind:'test',email:'test@example.com' });
  assert.equal((await deliver(db,mail,{jobId:'essential',request:fake.request})).status,'sent');
  assert.equal((await deliveryStats(db,mail)).remaining,1);
});

test('financial verification checks amount and currency, rejects duplicate payments and reconciles test checkout', async t => {
  const { db, config, auth } = await fixture(t);
  const id = await provisionStaff(auth, db, { name:'Tester', email:'finance@example.com', role:'finance' });
  const staff = { id, role:'finance' };
  const act = (action, fields) => staffRequest(db,config,null,auth,staff,{action,...fields});
  const donor = await act('save',{module:'donors',record:{name:'Test donor',email:'donor@example.com'}});
  const detail = { donor_id:donor.id, currency:'USD', amount_minor:5500, language:'en' };
  const donation = await act('create-donation',detail);
  const evidence = { id:donation.id, method:'evc', reference:'test-transfer', currency:'USD', amount_minor:5500 };
  await assert.rejects(act('verify-donation',{...evidence, amount_minor:5501}),/verification-mismatch/);
  assert.deepEqual(await act('verify-donation',evidence),{verified:true,receiptQueued:true});
  await assert.rejects(act('verify-donation',evidence),/verification-mismatch/);
  const second = await act('create-donation',detail);
  await assert.rejects(act('verify-donation',{...evidence,id:second.id}),/duplicate-transaction/);
  assert.equal((await rows(db,sql("SELECT * FROM email_jobs WHERE kind='receipt'"))).length,1);
  await db.execute(sql('INSERT INTO hosted_checkout VALUES (?,?,?,?,?,?,?,?)','test-order',second.id,'sandbox','external','USD',5500,'pending',Date.now()));
  const settlement = { provider:'sandbox',eventId:'event',order:'external',currency:'USD',amountMinor:5500,transactionId:'payment' };
  assert.equal(await reconcileCheckout(db,{...settlement,currency:'KES'}),'unmatched');
  assert.equal(await reconcileCheckout(db,settlement),'verified');
  assert.equal(await reconcileCheckout(db,settlement),'unmatched');
});

test('email templates render both languages and escape campaign text', () => {
  for (const language of ['en','so']) {
    const content = renderEmail('ramadan',language,{ origin:'https://somalicharity1.org' }, { message:'<script>bad</script>' });
    assert.match(content.htmlContent,new RegExp('lang="'+language+'"'));
    assert.doesNotMatch(content.htmlContent,/<script>/);
    assert.match(content.textContent,/<script>bad<\/script>/);
  }
});

test('Sadaqah reminder verifies the address, sends one branded email per due date and stops queued mail', async t => {
  const { db, config } = await fixture(t);
  const mail = fakeMail(config, { replyTo:'info@charity.so' });
  const fake = fakeBrevo();
  const future = offset => new Date(Date.now() + offset * 86400000);
  const date = mogadishuDateKey(future(2));
  const email = 'reminder@example.com';
  await requestSadaqahEmail(db, config, mail, { email, language:'ar', schedule:'daily', date }, phone, fake.request);
  const confirmation = fake.calls[0].options.data;
  const access = confirmation.textContent.match(/#sadaqah-confirm=([^\s]+)/)[1];
  assert.equal(confirmation.sender.email, mail.sender);
  assert.equal(confirmation.replyTo.email, mail.replyTo);
  assert.match(confirmation.htmlContent, /lang="ar" dir="rtl"/);
  await queueSadaqahEmails(db, config, Date.now());
  assert.equal((await rows(db, "SELECT id FROM email_jobs WHERE kind='sadaqah_reminder'")).length, 0);
  await assert.rejects(updateSadaqahEmail(db, config, 'stop', access), /invalid-link/);
  await updateSadaqahEmail(db, config, 'confirm', access);
  await queueSadaqahEmails(db, config, +future(2));
  await queueSadaqahEmails(db, config, +future(2));
  await deliver(db, mail, { request:fake.request });
  assert.equal(fake.calls.length, 2);
  const reminder = fake.calls[1].options.data;
  assert.match(reminder.htmlContent, /sco-logo\.jpeg/);
  assert.match(reminder.htmlContent, /facebook\.com/);
  assert.match(reminder.htmlContent, /youtube\.com/);
  assert.match(reminder.htmlContent, /mailto:info@charity\.so/);
  assert.match(reminder.htmlContent, /\/deeq/);
  assert.match(reminder.headers['List-Unsubscribe'], /action=stop-sadaqah/);
  const stop = reminder.textContent.match(/#sadaqah-stop=([^\s]+)/)[1];
  await queueSadaqahEmails(db, config, +future(3));
  await updateSadaqahEmail(db, config, 'stop', stop);
  await deliver(db, mail, { request:fake.request });
  assert.equal(fake.calls.length, 2);
  assert.equal((await rows(db, 'SELECT id FROM subscribers')).length, 0);
});

test('SMTP test mode is restricted to one inbox and does not require an API key or marketing lists', async () => {
  const { sadaqahMailConfig } = await import('../server/sco-services.js');
  const db = { environment:'production', origin:'https://somalicharity1.org' };
  const env = {
    SCO_SADAQAH_SMTP_MODE:'test', SCO_SADAQAH_SMTP_TEST_EMAIL:'pilot@example.com',
    SCO_BREVO_FROM:'updates@somalicharity1.org', SCO_BREVO_SMTP_USER:'smtp@example.com', SCO_BREVO_SMTP_KEY:'fixture',
  };
  const testMail = sadaqahMailConfig(env, db);
  assert.equal(testMail.sadaqahOnly,true);
  assert.equal(testMail.smtpTest,true);
  assert.equal(testMail.canSendReminder('pilot@example.com'),true);
  assert.equal(testMail.canSendReminder('other@example.com'),false);
  assert.equal(sadaqahMailConfig({...env,SCO_BREVO_SMTP_KEY:''},db),null);
  assert.equal(sadaqahMailConfig({...env,SCO_SADAQAH_SMTP_MODE:'live'},{...db,environment:'preview'}),null);
});
