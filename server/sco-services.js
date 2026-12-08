import {topicIds} from '../src/supporter-topics.js';
import {dbConfig} from './fundraising-db.js';
export {dbConfig};
export const preferences = topicIds;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
export function normalizeEmail(value) {
  if (typeof value !== 'string') return null;
  const email=value.trim().toLowerCase();
  return email.length<=254 && emailPattern.test(email) ? email : null;
}
export function normalizeTopics(values, allowEmpty=false) {
  if(!Array.isArray(values)||(!allowEmpty&&!values.length)||values.length>preferences.length||values.some(topic=>!preferences.includes(topic)))return null;
  return [...new Set(values)];
}
export const validLanguage = language => ['en','so'].includes(language);
export function normalizeSubscription(body) {
  if (body?.consent !== true || !validLanguage(body.language)) return null;
  const email = normalizeEmail(body.email);
  const topics = normalizeTopics(body.preferences);
  return email && topics ? {email,language:body.language,preferences:topics} : null;
}

export function emailConfig(e=process.env, db=dbConfig(e)) {
  const sender=normalizeEmail(e.SCO_BREVO_FROM);
  if(e.SCO_EMAIL_ENABLED!=='true'||!db||!e.SCO_BREVO_API_KEY||!sender) return null;
  try{
    const lists=JSON.parse(e.SCO_BREVO_LISTS_JSON||'{}');
    const ids=['en','so'].flatMap(l=>preferences.map(p=>lists[l]?.[p]));
    if(!ids.every(n=>Number.isSafeInteger(n)&&n>0)||new Set(ids).size!==14)return null;
    const allowedTestEmails=(e.SCO_TEST_EMAILS||'').split(',').map(normalizeEmail).filter(Boolean);
    if(db.environment!=='production'&&!allowedTestEmails.length)return null;
    return {lists,key:e.SCO_BREVO_API_KEY,sender,replyTo:normalizeEmail(e.SCO_BREVO_REPLY_TO),
      domain:e.SCO_EMAIL_ASSET_ORIGIN||'https://somalicharity1.org',origin:db.origin,
      dailyLimit:db.environment==='production'?280:10,
      transactionalReserve:db.environment==='production'?40:5,
      canSend:email=>db.environment==='production'||allowedTestEmails.includes(email),
      sendCampaigns:e.SCO_CAMPAIGN_SENDS_ENABLED==='true'};
  }catch{return null;}
}
export function sadaqahMailConfig(e=process.env, db=dbConfig(e), api=emailConfig(e,db)) {
  const mode=e.SCO_SADAQAH_SMTP_MODE;
  if (!['test','live'].includes(mode)) return api;
  const sender=normalizeEmail(e.SCO_BREVO_FROM);
  const user=normalizeEmail(e.SCO_BREVO_SMTP_USER);
  const key=e.SCO_BREVO_SMTP_KEY;
  const testEmail=normalizeEmail(e.SCO_SADAQAH_SMTP_TEST_EMAIL);
  if (!db || !sender || !user || !key || (mode==='test'&&!testEmail) || (mode==='live'&&db.environment!=='production')) return api;
  return {
    ...api, sender, smtp:{user,key}, smtpTest:mode==='test', sadaqahOnly:!api,
    replyTo:normalizeEmail(e.SCO_BREVO_REPLY_TO), domain:e.SCO_EMAIL_ASSET_ORIGIN||'https://somalicharity1.org', origin:db.origin,
    dailyLimit:api?.dailyLimit??(mode==='live'?280:10), transactionalReserve:api?.transactionalReserve??0,
    canSend:api?.canSend??(()=>true), canSendReminder:email=>mode==='live'||email===testEmail,
  };
}
export const subscriptionConfig = emailConfig;
export const staffEnabled = (env=process.env) => env.SCO_STAFF_ENABLED==='true' && !!dbConfig(env);

export function allowedOrigin(origin,env=process.env) {
  return !!origin && [env.SCO_PUBLIC_ORIGIN,env.SCO_PREVIEW_ORIGIN,
    env.VERCEL_URL?'https://'+env.VERCEL_URL:null,
    env.VERCEL_BRANCH_URL?'https://'+env.VERCEL_BRANCH_URL:null].filter(Boolean).includes(origin);
}

export function normalizeDraft(body) {
  if(typeof body.title!=='string'||typeof body.message!=='string'||!preferences.includes(body.audience)||!validLanguage(body.language))return null;
  const title=body.title.trim(),message=body.message.trim();
  return title&&title.length<=140&&message&&message.length<=8000?{title,message,audience:body.audience,language:body.language}:null;
}
