import {dbConfig,subscriptionConfig,staffEnabled,allowedOrigin,normalizeSubscription,doiPayload,rateLimit,staffUser,signIn,countRows,rest,normalizeDraft} from '../server/sco-services.js';
const reply=(res,status,body)=>res.status(status).json(body);
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method==='GET')return reply(res,200,{subscriptions:!!subscriptionConfig(),staff:staffEnabled(),cardPayments:false});
 if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return reply(res,405,{error:'method'});}
 if(!allowedOrigin(req.headers.origin))return reply(res,403,{error:'origin'});
 if(!String(req.headers['content-type']||'').startsWith('application/json'))return reply(res,415,{error:'format'});
 let body=req.body;try{if(typeof body==='string')body=JSON.parse(body);}catch{return reply(res,400,{error:'invalid'});}
 if(!body||typeof body!=='object'||JSON.stringify(body).length>16000)return reply(res,400,{error:'invalid'});
 const db=dbConfig(),ip=req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for'];
 try{
  if(body.action==='subscribe'){
   const cfg=subscriptionConfig();if(!cfg||!db)return reply(res,503,{error:'unavailable'});
   const sub=normalizeSubscription(body);if(!sub)return reply(res,400,{error:'invalid'});
   if(!await rateLimit(db,'subscribe',ip,sub.email))return reply(res,429,{error:'limited'});
   const r=await fetch('https://api.brevo.com/v3/contacts/doubleOptinConfirmation',{method:'POST',headers:{'api-key':cfg.key,'Content-Type':'application/json'},body:JSON.stringify(doiPayload(sub,cfg)),signal:AbortSignal.timeout(12000)});
   // Do not expose provider responses or disclose whether an address is registered.
   if(r.ok||r.status===400||r.status===409)return reply(res,202,{accepted:true});
   return reply(res,503,{error:'unavailable'});
  }
  if(!staffEnabled()||!db)return reply(res,503,{error:'unavailable'});
  if(body.action==='login'){
   if(typeof body.email!=='string'||body.email.length>254||typeof body.password!=='string'||!body.password||body.password.length>1024)return reply(res,400,{error:'invalid'});
   if(!await rateLimit(db,'login',ip,body.email.trim().toLowerCase()))return reply(res,429,{error:'limited'});
   const token=await signIn(db,body.email.trim(),body.password);return token?reply(res,200,{token}):reply(res,401,{error:'unauthorized'});
  }
  const token=String(req.headers.authorization||'').match(/^Bearer (.+)$/)?.[1];
  const user=await staffUser(db,token);if(!user)return reply(res,401,{error:'unauthorized'});
  if(body.action==='logout'){
   await fetch(db.url+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:db.anon,Authorization:'Bearer '+token},signal:AbortSignal.timeout(12000)});
   return reply(res,200,{ok:true});
  }
  if(body.action==='dashboard'){
   const [verifiedDonations,draftCount,drafts]=await Promise.all([countRows(db,'sco_donations?select=id&status=eq.verified'),countRows(db,'sco_campaign_drafts?select=id'),rest(db,'sco_campaign_drafts?select=id,title,message,audience,language,created_at&order=created_at.desc&limit=25')]);
   return reply(res,200,{verifiedDonations,draftCount,drafts});
  }
  if(body.action==='draft'){
   const draft=normalizeDraft(body);if(!draft)return reply(res,400,{error:'invalid'});
   await rest(db,'sco_campaign_drafts',{method:'POST',headers:{Prefer:'return=minimal'},body:JSON.stringify({...draft,created_by:user.id})});
   return reply(res,201,{saved:true});
  }
  return reply(res,400,{error:'unknown'});
 }catch{return reply(res,503,{error:'unavailable'});}
}
