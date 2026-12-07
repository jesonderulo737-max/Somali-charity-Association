import React from 'react';
import {useLanguage} from './Language.jsx';
import {impactMetrics,impactNotes,donorQuestions} from './impact-evidence.js';
import './impact-evidence.css';

// Keep the reported value available to assistive technology throughout the animation.
const numberFormat = new Intl.NumberFormat('en-US');
function ImpactCounter({value,index}){
 const ref=React.useRef(null);
 const [display,setDisplay]=React.useState(value);
 React.useLayoutEffect(()=>{
  const match=/^([\d,]+)(\+?)$/.exec(value);
  if(!match||!window.IntersectionObserver||!window.matchMedia){setDisplay(value);return;}
  const target=Number(match[1].replace(/,/g,''));
  if(!Number.isSafeInteger(target)){setDisplay(value);return;}
  const suffix=match[2];
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  let observer,frame=null,disposed=false,finished=false;
  const finish=()=>{
   finished=true;
   observer?.disconnect();
   if(frame!==null){window.cancelAnimationFrame(frame);frame=null;}
   if(!disposed)setDisplay(value);
  };
  const onMotionChange=()=>{if(media.matches)finish();};
  if(media.matches){setDisplay(value);return;}
  setDisplay('0'+suffix);
  observer=new window.IntersectionObserver(entries=>{
   if(disposed||finished||!entries.some(entry=>entry.isIntersecting&&entry.intersectionRatio>=.25))return;
   observer.disconnect();
   let start=null;
   const tick=now=>{
    if(disposed||finished)return;
    if(media.matches){finish();return;}
    if(start===null)start=now;
    const progress=Math.min(1,Math.max(0,(now-start-index*85)/1800));
    if(progress===1){finish();return;}
    const eased=1-Math.pow(1-progress,3);
    setDisplay(numberFormat.format(Math.floor(target*eased))+suffix);
    frame=window.requestAnimationFrame(tick);
   };
   frame=window.requestAnimationFrame(tick);
  },{threshold:.25});
  observer.observe(ref.current.closest('.evidence-stat')||ref.current);
  if(media.addEventListener)media.addEventListener('change',onMotionChange);
  else media.addListener?.(onMotionChange);
  return ()=>{
   disposed=true;
   observer.disconnect();
   if(frame!==null)window.cancelAnimationFrame(frame);
   if(media.removeEventListener)media.removeEventListener('change',onMotionChange);
   else media.removeListener?.(onMotionChange);
  };
 },[value,index]);
 return <strong ref={ref}><span className="evidence-counter-readable">{value}</span><span aria-hidden="true">{display}</span></strong>;
}

export function ImpactNumbers({compact=false,note}){
 const {t}=useLanguage();
 const Heading=compact?'h2':'h2';
 return <section className={'section evidence-impact'+(compact?' evidence-compact':'')} aria-labelledby="evidence-title">
  <div className="evidence-heading"><div><span className="eyebrow">{t('Saameynteenna')}</span><Heading id="evidence-title">{t('Waxqabadka SCO oo tirooyin ah')}</Heading></div><p>{note||t('Tirooyinkan waxay ka yimaadeen xogta SCO.')}</p></div>
  <div className="evidence-grid">{impactMetrics.map((metric,index)=><article className="evidence-stat" key={metric.id}><ImpactCounter value={metric.value} index={index}/><h3>{t(metric.label)}</h3><p>{t(metric.scope)}</p><a className="evidence-link" href={compact?metric.href:metric.href==='/hawlaha'?'/mashaariicda':metric.href}>{t(metric.id==='graduates'?'Eeg ardayda →':metric.id==='iftar'?'Akhri warkan →':'Eeg mashaariicda →')}</a></article>)}</div>
  <details className="evidence-notes"><summary>{t('Tirada iyo muddada la tiriyey')}</summary>{impactNotes.map(note=><p key={note}>{t(note)}</p>)}</details>
  {compact&&<a className="evidence-more" href="/hawlaha">{t('Xogta guud ee waxqabadka')} →</a>}
 </section>;
}
export function DonorGuidance(){
 const {t}=useLanguage();
 return <section className="section donor-guidance" aria-labelledby="donor-guide-title">
  <div className="section-heading"><div><span className="eyebrow">{t('Macluumaadka deeq-bixiyaha')}</span><h2 id="donor-guide-title">{t('Su’aalaha inta badan la isweydiiyo')}</h2></div><a className="text-button" href="/xiriir">{t('Nala soo xiriir')}</a></div>
  <div className="donor-questions">{donorQuestions.map(([q,a,href,label])=><details key={q}><summary>{t(q)}</summary><p>{t(a)}</p>{href&&<a className="text-button" href={href}>{t(label)} →</a>}</details>)}</div>
 </section>;
}
export function FinancialTransparency(){
 const {t}=useLanguage();
 return <section className="section financial-transparency" aria-labelledby="financial-transparency-title">
  <div className="financial-transparency-inner"><div><span className="eyebrow">{t('Saameyn iyo isla-xisaabtan')}</span><h2 id="financial-transparency-title">{t('Warbixinno maaliyadeed')}</h2><p>{t('Warbixin maaliyadeed oo la hubiyey weli laguma soo bandhigin boggan. Nala soo xiriir haddii aad u baahan tahay warbixin dheeraad ah.')}</p></div><a className="primary" href="/xiriir">{t('Nala soo xiriir')}</a></div>
 </section>;
}
