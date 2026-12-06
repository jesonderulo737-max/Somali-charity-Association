import React,{useEffect,useState} from 'react';
import {useLanguage} from './Language.jsx';

export const preferenceLabels=[
 ['monthly','Xusuusinta sadaqada bil kasta'],
 ['sponsorship','Fursadaha kafaala-qaadka'],
 ['emergency','Baaqyada gurmadka'],
 ['impact','Warbixinnada waxqabadka']
];
export function SupporterSignup(){
 const {t,language}=useLanguage();
 const [ready,setReady]=useState(false),[email,setEmail]=useState(''),[choices,setChoices]=useState([]),[consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState('');
 useEffect(()=>{let active=true;window.fetch('/api/sco',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(data=>{if(active)setReady(data?.subscriptions===true);}).catch(()=>{});return()=>{active=false;};},[]);
 async function submit(e){
  e.preventDefault();if(!ready||busy||!consent||!choices.length)return;
  setBusy(true);setStatus('');
  try{
   const r=await window.fetch('/api/sco',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'subscribe',email,preferences:choices,language,consent})});
   if(r.ok){setStatus('Hubi sanduuqa iimaylkaaga si aad u xaqiijiso codsiga.');setEmail('');setChoices([]);setConsent(false);}
   else setStatus(r.status===429?'Fadlan sug ka hor intaadan mar kale codsan.':r.status===503?'Adeegga iimaylka weli lama hawlgelin.':'Codsiga lama dhammaystirin. Fadlan isku day mar kale.');
  }catch{setStatus('Codsiga lama dhammaystirin. Fadlan isku day mar kale.');}finally{setBusy(false);}
 }
 return <section className="section supporter-signup" id="supporters" aria-labelledby="supporter-title">
  <div className="supporter-copy"><span className="eyebrow">{t('Bulshada deeq-bixiyeyaasha')}</span><h2 id="supporter-title">{t('Sadaqada ka dhig caado.')}</h2><p>{t('Hel xusuusin sadaqo iyo wararka mashaariicda aad doorato.')}</p><small>{t('Xasuusin: codsigan ma bilaabayo lacag-bixin toos ah.')}</small></div>
  <form onSubmit={submit} className="supporter-form">
   {!ready&&<p role="status" className="supporter-notice">{t('Adeegga iimaylka weli lama hawlgelin.')}</p>}
   <fieldset disabled={!ready||busy}><label>{t('Iimaylkaaga')}<input type="email" autoComplete="email" required maxLength="254" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label>
   <div className="supporter-preferences">{preferenceLabels.map(([id,label])=><label key={id}><input type="checkbox" checked={choices.includes(id)} onChange={e=>setChoices(old=>e.target.checked?[...old,id]:old.filter(x=>x!==id))}/>{t(label)}</label>)}</div>
   <label className="supporter-consent"><input type="checkbox" required checked={consent} onChange={e=>setConsent(e.target.checked)}/>{t('Waxaan oggolahay inaan helo iimayllada aan doortay.')}</label>
   <button className="primary" type="submit" disabled={!ready||busy||!consent||!choices.length}>{t(busy?'Waa la dirayaa…':'Ku biir bulshada')}</button></fieldset>
   <p className="supporter-footnote">{t('Waxaad iska joojin kartaa iimayllada wakhti kasta.')}</p>{status&&<p role="status" className="supporter-notice">{t(status)}</p>}
  </form>
 </section>;
}
