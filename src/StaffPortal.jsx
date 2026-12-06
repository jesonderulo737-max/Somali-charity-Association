import React,{useEffect,useState} from 'react';
import {useLanguage,LanguageToggle} from './Language.jsx';
import {preferenceLabels} from './SupporterSignup.jsx';

async function request(body,token){
 const r=await window.fetch('/api/sco',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});
 if(!r.ok)throw Error(String(r.status));
 return r.json();
}
export function StaffPortal(){
 const {t,language}=useLanguage();
 const [ready,setReady]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[token,setToken]=useState(''),[data,setData]=useState(null),[busy,setBusy]=useState(false),[status,setStatus]=useState('');
 const [title,setTitle]=useState(''),[message,setMessage]=useState(''),[audience,setAudience]=useState('monthly');
 useEffect(()=>{document.title='SCO — '+t('Maamulka SCO');},[t]);
 useEffect(()=>{let active=true;window.fetch('/api/sco',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(active)setReady(d?.staff===true);}).catch(()=>{});return()=>{active=false;};},[]);
 async function login(e){
  e.preventDefault();if(!ready||busy)return;setBusy(true);setStatus('');
  try{const result=await request({action:'login',email,password});const dashboard=await request({action:'dashboard'},result.token);setToken(result.token);setData(dashboard);setPassword('');}
  catch{setPassword('');setStatus('Akoonka lama xaqiijin ama oggolaansho ma leh.');}finally{setBusy(false);}
 }
 async function logout(){const current=token;setToken('');setData(null);setPassword('');setTitle('');setMessage('');setStatus('');try{await request({action:'logout'},current);}catch{}}
 async function draft(e){
  e.preventDefault();if(!token||busy)return;setBusy(true);setStatus('');
  try{await request({action:'draft',title,message,audience,language},token);setTitle('');setMessage('');setData(await request({action:'dashboard'},token));setStatus('Qabyo-qoraalka waa la keydiyey.');}
  catch(err){if(err.message==='401'||err.message==='403'){setToken('');setData(null);}setStatus('Xogta lama soo qaadi karin.');}finally{setBusy(false);}
 }
 return <main className="staff-shell" id="main">
  <div className="staff-top"><a className="brand" href="/"><img src="/sco-logo.jpeg" alt=""/><span>SCO<small>{t('Maamulka SCO')}</small></span></a><div><LanguageToggle/>{token&&<button className="primary" onClick={logout}>{t('Ka bax')}</button>}</div></div>
  {!token?<section className="staff-login"><span className="eyebrow">SCO</span><h1>{t('Geli akoonka shaqaalaha')}</h1>{!ready&&<p className="supporter-notice">{t('Maamulka weli lama hawlgelin.')}</p>}<form onSubmit={login}><fieldset disabled={!ready||busy}><label>{t('Iimaylkaaga')}<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>{t('Furaha sirta ah')}<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="primary" disabled={!ready||busy}>{t('Gal')}</button></fieldset></form><a className="text-button" href="/">{t('Ku noqo bogga hore')}</a></section>:
  <section className="staff-dashboard"><h1>{t('Maamulka SCO')}</h1><div className="staff-metrics"><article><span>{t('Deeqaha la xaqiijiyey')}</span><strong>{data?.verifiedDonations??'—'}</strong></article><article><span>{t('Qoraallada ololaha')}</span><strong>{data?.draftCount??'—'}</strong></article></div>
   <div className="staff-workspace"><form onSubmit={draft} className="staff-panel"><h2>{t('Qor olole cusub')}</h2><label>{t('Cinwaanka')}<input required maxLength="140" value={title} onChange={e=>setTitle(e.target.value)}/></label><label>{t('Nooca ololaha')}<select value={audience} onChange={e=>setAudience(e.target.value)}>{preferenceLabels.map(([id,label])=><option value={id} key={id}>{t(label)}</option>)}</select></label><label>{t('Qoraalka')}<textarea rows="7" required maxLength="8000" value={message} onChange={e=>setMessage(e.target.value)}/></label><button className="primary" disabled={busy}>{t('Keydi qabyo-qoraalka')}</button><p>{t('Qabyo-qoraallada lama diro ilaa la ansixiyo.')}</p></form><div className="staff-panel"><h2>{t('Qoraallada ololaha')}</h2>{data?.drafts?.length?data.drafts.map(d=><article className="staff-draft" key={d.id}><h3>{d.title}</h3><small>{t(preferenceLabels.find(([id])=>id===d.audience)?.[1]??d.audience)} · {d.language.toUpperCase()}</small><p>{d.message}</p></article>):<p>{t('Qabyo-qoraal lama hayo.')}</p>}</div></div>
  </section>}
  {status&&<p className="staff-status" role="status">{t(status)}</p>}
 </main>;
}
