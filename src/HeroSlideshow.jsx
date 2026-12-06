import React,{useEffect,useState} from 'react';
import {useLanguage} from './Language.jsx';
import {slides,SLIDE_INTERVAL_MS} from './hero-content.js';

export function HeroSlideshow({onDonate}){
 const {t}=useLanguage();
 const [index,setIndex]=useState(0),[paused,setPaused]=useState(false),[engaged,setEngaged]=useState(false);
 const [reducedMotion,setReducedMotion]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [visible,setVisible]=useState(()=>!document.hidden);
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  function motionChanged(){setReducedMotion(media.matches);}
  function visibilityChanged(){setVisible(!document.hidden);}
  media.addEventListener('change',motionChanged);document.addEventListener('visibilitychange',visibilityChanged);
  return ()=>{media.removeEventListener('change',motionChanged);document.removeEventListener('visibilitychange',visibilityChanged);};
 },[]);
 useEffect(()=>{if(reducedMotion||!visible)return;if(paused||engaged)return;const timer=setInterval(()=>setIndex(i=>(i+1)%slides.length),SLIDE_INTERVAL_MS);return ()=>clearInterval(timer);},[reducedMotion,visible,paused,engaged,index]);
 const current=slides[index];
 const move=delta=>{setPaused(true);setIndex(i=>(i+delta+slides.length)%slides.length);};
 return <section className="sco-hero" id="home" aria-label={t("Mashaariicda SCO")}>
  <div className="sco-hero-copy">
   <span className="eyebrow">SOMALI CHARITY ORGANIZATION</span>
   <h1>{t("Taageer bulshooyinka Soomaaliyeed.")}</h1>
   <p>{t("Biyo nadiif ah, raashin, waxbarasho iyo daryeelka agoonta — sadaqadaadu waxay naga caawisaa inaan taageerno qoysaska Soomaaliyeed.")}</p>
   <div className="sco-hero-actions"><button type="button" className="primary" onClick={onDonate}>{t("Sadaqa bixi")}</button><a className="sco-hero-secondary" href="/mashaariicda">{t("Eeg mashaariicdeenna →")}</a></div>
  </div>
  <div className="sco-hero-media" onMouseEnter={()=>setEngaged(true)} onMouseLeave={()=>setEngaged(false)} onFocusCapture={()=>setEngaged(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setEngaged(false);}}>
   <div className="sco-hero-image"><img key={current.id} src={current.image} alt={t(current.alt)} fetchPriority={index===0?'high':'auto'}/></div>
   <div className="sco-hero-caption">
    <div aria-live={paused?'polite':'off'}><span className="eyebrow">{t(current.label)}</span><strong>{t(current.title)}</strong></div>
    <div className="sco-slide-controls">
     <button type="button" aria-label={t("Sawirka hore")} onClick={()=>move(-1)}>‹</button>
     <span aria-label={t("Sawirka")+' '+(index+1)+' / '+slides.length}>{index+1}/{slides.length}</span>
     <button type="button" aria-label={t("Sawirka xiga")} onClick={()=>move(1)}>›</button>
     {!reducedMotion&&<button type="button" aria-label={t(paused?"Sii wad sawirrada":"Jooji sawirrada")} onClick={()=>setPaused(v=>!v)}>{paused?'▶':'Ⅱ'}</button>}
    </div>
   </div>
  </div>
 </section>;
}
