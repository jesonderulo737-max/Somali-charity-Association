import React,{useEffect,useRef} from 'react';
import {useLanguage} from './Language.jsx';
import {projectAreas,institutionPages,reportPages,areaPath,institutionPath,reportPath} from './ngo-content.js';
export const primaryLinks=[['Bogga hore','/'],['Wararka','/wararka']];
export const moreLinks=[['Hawlaha','/hawlaha'],['Sakada','/sakada'],['Nala soo xiriir','/xiriir']];
const groups=[
 ['Annaga nagu saabsan',[['Annaga nagu saabsan','/nagu-saabsan'],...institutionPages.map(p=>[p.title,institutionPath(p.slug)]),['Goobaha aan ka shaqayno','/nagu-saabsan#goobaha']]],
 ['Waxqabadkeenna',[['Mashaariicdeenna','/mashaariicda'],...projectAreas.map(p=>[p.title,areaPath(p.slug)]),['Sawirrada','/sawirrada']]],
 ['Saameynteenna',[['Bogga waxqabadka','/saameyn'],['Hawlaha','/hawlaha'],['Ardayda qalinjabisay','/ardayda']]],
 ['Isla-xisaabtan',[['Isla-xisaabtan iyo caddeyn','/isla-xisaabtan'],...reportPages.map(p=>[p.title,reportPath(p.slug)])]],
 ['Ka qayb qaado',[['Kafaala-qaadka agoonta','/kafaala-qaadka'],['Sakada','/sakada'],['Nala soo xiriir','/xiriir']]]
];
export function SiteNavigation({open,onNavigate,currentPath,mobileTools}){
 const {t}=useLanguage();
 const nav=useRef(null);
 const closeAll=()=>nav.current?.querySelectorAll('details[open]').forEach(d=>{d.open=false;});
 useEffect(()=>{
  function close(event){
   if(event.type==='keydown'&&event.key==='Escape'){const d=nav.current?.querySelector('details[open]');if(d){d.open=false;d.querySelector('summary').focus();}}
   else if(event.type==='pointerdown'&&!nav.current?.contains(event.target))closeAll();
  }
  document.addEventListener('pointerdown',close);document.addEventListener('keydown',close);
  return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',close);};
 },[]);
 function navigate(){closeAll();onNavigate();}
 return <nav ref={nav} id="main-nav" className={open?'open':''} aria-label={t("Liiska bogagga SCO")}>
  <a href="/" aria-current={currentPath==='/'?'page':undefined} onClick={navigate}>{t("Bogga hore")}</a>
  {groups.map(([name,links])=><details key={name} className="nav-more" onToggle={e=>{if(e.currentTarget.open)nav.current?.querySelectorAll('details[open]').forEach(d=>{if(d!==e.currentTarget)d.open=false;});}}>
   <summary>{t(name)}<svg className="nav-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 3 5 5-5 5"/></svg></summary>
   <div>{links.map(([label,href])=><a key={href} href={href} aria-current={currentPath===href?'page':undefined} onClick={navigate}>{t(label)}</a>)}</div>
  </details>)}
  <a href="/wararka" aria-current={currentPath==='/wararka'?'page':undefined} onClick={navigate}>{t("Wararka")}</a>
  <a href="/xiriir" aria-current={currentPath==='/xiriir'?'page':undefined} onClick={navigate}>{t("Nala soo xiriir")}</a>
  <div className="menu-theme">{mobileTools}</div>
 </nav>;
}
