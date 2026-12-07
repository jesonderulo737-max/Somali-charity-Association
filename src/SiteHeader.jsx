import React,{useEffect,useRef,useState} from 'react';
import {useLanguage,LanguageToggle} from './Language.jsx';
import {SiteNavigation} from './SiteNavigation.jsx';
export function SiteHeader({currentPath,onDonate}){
 const {t,locale}=useLanguage();

 const [open,setOpen]=useState(false),[hidden,setHidden]=useState(false);
 const [theme,setTheme]=useState(()=>document.documentElement.dataset.theme==='dark'?'dark':'light');
 const header=useRef(null);
 useEffect(()=>{setOpen(false);setHidden(false);},[currentPath]);
 useEffect(()=>{
  document.documentElement.dataset.theme=theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#101c2c':'#ffffff');
  try{window.localStorage.setItem('sco-theme-v1',theme);}catch{}
 },[theme]);
 useEffect(()=>{
  let timer;
  function scroll(){
   window.clearTimeout(timer);
   const engaged=open||header.current?.querySelector(':focus-visible,details[open]')||document.querySelector('dialog[open]');
   setHidden(window.scrollY>90&&!engaged);
   timer=window.setTimeout(()=>setHidden(false),1500);
  }
  function focus(){setHidden(false);}
  window.addEventListener('scroll',scroll,{passive:true});
  header.current?.addEventListener('focusin',focus);
  const element=header.current;
  return()=>{window.clearTimeout(timer);window.removeEventListener('scroll',scroll);element?.removeEventListener('focusin',focus);};
 },[open]);
 useEffect(()=>{
  function escape(event){if(event.key==='Escape'&&open){setOpen(false);header.current?.querySelector('.menu').focus();}}
  document.addEventListener('keydown',escape);return()=>document.removeEventListener('keydown',escape);
 },[open]);
 const themeControl=<button type="button" className="theme-toggle" onClick={()=>setTheme(theme==='light'?'dark':'light')} aria-label={t(theme==='light'?"Shid muuqaalka madow":"Shid muuqaalka iftiinka leh")} title={t(theme==='light'?'Muuqaalka madow':"Muuqaalka iftiinka leh")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">{theme==='light'?<path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 8.5 8.5 0 1 0 20.5 13Z"/>:<><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></>}</svg></button>;
 return <><header ref={header} className={`site-header${hidden?' header-hidden':''}`}>
  <a className="brand" href="/" aria-label={t("Bogga hore ee SCO")}><img src="/sco-logo.jpeg" alt={t("Astaanta SCO")}/><span>SCO<small>{t("Ururka Samafalka Soomaaliyeed")}</small></span></a>
  <SiteNavigation open={open} currentPath={currentPath} onNavigate={()=>setOpen(false)} mobileTools={themeControl}/>
  <div className="header-actions">
   <a className="header-sponsorship" href="/kafaala-qaadka"
      aria-current={currentPath==='/kafaala-qaadka'?'page':undefined}
      aria-label={t("Kafaala-qaadka agoonta")} title={t("Kafaala-qaadka agoonta")}
      onClick={()=>setOpen(false)}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
     <path d="M12 15.5 5.5 9.4a3.8 3.8 0 0 1 5.4-5.3L12 5.2l1.1-1.1a3.8 3.8 0 0 1 5.4 5.3zM3 15l4 4h10l4-4M8 22v-3m8 3v-3"/>
    </svg>
    <span>{t("Kafaala-qaadka")}</span>
   </a>
   <LanguageToggle/>
   <div className="header-theme">{themeControl}</div>
   <button className="menu" aria-label={t(open?'Xir liiska':'Liiska')} aria-expanded={open} aria-controls="main-nav" onClick={()=>setOpen(!open)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={open?'m6 6 12 12M6 18 18 6':'M4 6h16M4 12h16M4 18h16'}/></svg><span>{t(open?'Xir':'Liiska')}</span></button>
   <button className="primary header-donate" onClick={onDonate}>{t("Sadaqa bixi")}</button>
  </div>
 </header>{locale==='ar'&&<div className="ngo-locale-notice" lang="ar">النسخة العربية تجريبية؛ بعض المحتوى القديم وخدمات التبرع والبريد متاحة بالإنجليزية أو الصومالية.</div>}</>;
}
