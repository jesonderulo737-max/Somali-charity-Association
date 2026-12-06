import {createHmac} from 'node:crypto';
export const preferences=['monthly','sponsorship','emergency','impact'];
const env=process.env;
const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
export function normalizeSubscription(body){
 if(!body||typeof body.email!=='string'||body.consent!==true||!Array.isArray(body.preferences)||!['en','so'].includes(body.language))return null;
 const email=body.email.trim().toLowerCase();
 if(email.length>254||!emailPattern.test(email)||!body.preferences.length||body.preferences.length>4||body.preferences.some(p=>!preferences.includes(p)))return null;
 return {email,language:body.language,preferences:[...new Set(body.preferences)]};
}
export function dbConfig(e=env){return e.SCO_SUPABASE_URL&&e.SCO_SUPABASE_ANON_KEY&&e.SCO_SUPABASE_SERVICE_ROLE_KEY&&e.SCO_RATE_LIMIT_SECRET?{url:e.SCO_SUPABASE_URL.replace(/\/$/,''),anon:e.SCO_SUPABASE_ANON_KEY,service:e.SCO_SUPABASE_SERVICE_ROLE_KEY,secret:e.SCO_RATE_LIMIT_SECRET}:null;}
export function subscriptionConfig(e=env){
 if(e.SCO_EMAIL_ENABLED!=='true'||!dbConfig(e)||!e.SCO_BREVO_API_KEY||!e.SCO_PUBLIC_ORIGIN)return null;
 try{
  const lists=JSON.parse(e.SCO_BREVO_LISTS_JSON||'{}'),templates=JSON.parse(e.SCO_BREVO_TEMPLATES_JSON||'{}');
  const ids=['en','so'].flatMap(l=>preferences.map(p=>lists[l]?.[p]));
  if(!ids.every(n=>Number.isSafeInteger(n)&&n>0)||new Set(ids).size!==8||!['en','so'].every(l=>Number.isSafeInteger(templates[l])&&templates[l]>0))return null;
  const origin=new URL(e.SCO_PUBLIC_ORIGIN);if(origin.protocol!=='https:'||origin.origin!==e.SCO_PUBLIC_ORIGIN)return null;
  return {lists,templates,origin:origin.origin,key:e.SCO_BREVO_API_KEY};
 }catch{return null;}
}
export const staffEnabled=(e=env)=>e.SCO_STAFF_ENABLED==='true'&&!!dbConfig(e);
export function allowedOrigin(origin,e=env){
 return !!origin&&[e.SCO_PUBLIC_ORIGIN,e.VERCEL_URL?'https://'+e.VERCEL_URL:null,e.SCO_PREVIEW_ORIGIN].filter(Boolean).includes(origin);
}
export function doiPayload(sub,cfg){
 return {email:sub.email,includeListIds:sub.preferences.map(p=>cfg.lists[sub.language][p]),templateId:cfg.templates[sub.language],redirectionUrl:cfg.origin+'/#supporters'};
}
const headers=(db,token=db.service)=>({apikey:db.service,Authorization:'Bearer '+token,'Content-Type':'application/json'});
const timeout=()=>AbortSignal.timeout(12000);
export async function rest(db,path,options={}){
 const r=await fetch(db.url+'/rest/v1/'+path,{...options,headers:{...headers(db),...options.headers},signal:timeout()});
 if(!r.ok)throw Error('database');
 if(r.status===204||options.method==='HEAD')return r;
 return r.json();
}
export async function rateLimit(db,scope,ip,email){
 if(!ip||typeof ip!=='string'||ip.length>200)return false;
 const hash=x=>createHmac('sha256',db.secret).update(scope+':'+x).digest('hex');
 return await rest(db,'rpc/sco_take_rate_limit',{method:'POST',body:JSON.stringify({p_scope:scope,p_ip:hash(ip),p_identity:hash(email)})})===true;
}
export async function staffUser(db,token){
 if(typeof token!=='string'||!token||token.length>8192)return null;
 const r=await fetch(db.url+'/auth/v1/user',{headers:{apikey:db.anon,Authorization:'Bearer '+token},signal:timeout()});
 if(!r.ok)return null;
 const user=await r.json();
 if(!/^[a-f0-9-]{36}$/i.test(user.id||'')||!user.email_confirmed_at)return null;
 const staff=await rest(db,'sco_staff?select=user_id&user_id=eq.'+encodeURIComponent(user.id)+'&active=eq.true&limit=1');
 return staff.length===1?user:null;
}
export async function signIn(db,email,password){
 const r=await fetch(db.url+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:db.anon,'Content-Type':'application/json'},body:JSON.stringify({email,password}),signal:timeout()});
 if(!r.ok)return null;
 const result=await r.json();
 return await staffUser(db,result.access_token)?result.access_token:null;
}
export async function countRows(db,query){
 const r=await rest(db,query,{method:'HEAD',headers:{Prefer:'count=exact'}});
 const value=r.headers.get('content-range')?.split('/')[1];return value&&/^\d+$/.test(value)?Number(value):null;
}
export function normalizeDraft(body){
 if(typeof body.title!=='string'||typeof body.message!=='string'||!preferences.includes(body.audience)||!['en','so'].includes(body.language))return null;
 const title=body.title.trim(),message=body.message.trim();
 return title&&title.length<=140&&message&&message.length<=8000?{title,message,audience:body.audience,language:body.language}:null;
}
