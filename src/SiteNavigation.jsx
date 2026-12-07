import React,{useEffect,useRef} from 'react';
import {useLanguage} from './Language.jsx';
export const primaryLinks=[['Bogga hore','/'],['Wararka','/wararka']];
export const moreLinks=[['Hawlaha','/hawlaha'],['Sakada','/sakada'],['Nala soo xiriir','/xiriir']];
const groups=[
 ['Annaga nagu saabsan',[['Nagu saabsan','/nagu-saabsan'],['Nala soo xiriir','/xiriir']]],
 ['Waxqabadkeenna',[['Mashaariicda','/mashaariicda'],['Kafaala-qaadka agoonta','/kafaala-qaadka'],['Sawirrada','/sawirrada']]],
 ['Saameynteenna',[['Saameyn iyo isla-xisaabtan','/isla-xisaabtan'],['Hawlaha','/hawlaha'],['Ardayda qalinjabisay','/ardayda'],['Goobaha aan ka shaqayno','/nagu-saabsan#goobaha']]],
 ['Ka qayb qaado',[['Sadaqa iyo sakada','/deeq'],['Kafaala-qaadka agoonta','/kafaala-qaadka'],['Sakada','/sakada'],['Nala soo xiriir','/xiriir']]]
];
export function SiteNavigation({open,onNavigate,currentPath,mobileTools}){
 const {t}=useLanguage();
 const nav=useRef(null);
 const hoverTimer=useRef(null);
 function cancelHoverClose(){
  if(hoverTimer.current!==null){window.clearTimeout(hoverTimer.current);hoverTimer.current=null;}
 }
 function closeAll(except=null){
  cancelHoverClose();
  nav.current?.querySelectorAll('details[open]').forEach(d=>{if(d!==except)d.open=false;});
 }
 function desktopMouse(event){
  return event.pointerType==='mouse'&&window.matchMedia('(min-width: 961px) and (any-hover: hover) and (any-pointer: fine)').matches;
 }
 function enterGroup(event){
  if(!desktopMouse(event))return;
  const group=event.currentTarget;
  closeAll(group);
  group.open=true;
 }
 function leaveGroup(event){
  if(!desktopMouse(event))return;
  const group=event.currentTarget;
  cancelHoverClose();
  // Bridge the small gap between the summary and the floating panel.
  hoverTimer.current=window.setTimeout(()=>{
   hoverTimer.current=null;
   if(!group.contains(document.activeElement)||!document.activeElement.matches(':focus-visible'))group.open=false;
  },180);
 }
 function leaveFocus(event){
  const group=event.currentTarget;
  if(!group.contains(event.relatedTarget)&&!group.matches(':hover'))group.open=false;
 }
 useEffect(()=>{closeAll();},[currentPath,open]);
 useEffect(()=>{
  function close(event){
   if(event.type==='keydown'&&event.key==='Escape'){const d=nav.current?.querySelector('details[open]');if(d){event.preventDefault();cancelHoverClose();d.open=false;d.querySelector('summary').focus();}}
   else if(event.type==='pointerdown'&&!nav.current?.contains(event.target))closeAll();
  }
  document.addEventListener('pointerdown',close);document.addEventListener('keydown',close);
  return()=>{cancelHoverClose();document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',close);};
 },[]);
 function navigate(){closeAll();onNavigate();}
 return <nav ref={nav} id="main-nav" className={open?'open':''} aria-label={t("Liiska bogagga SCO")}>
  <a href="/" aria-current={currentPath==='/'?'page':undefined} onClick={navigate}>{t("Bogga hore")}</a>
  {groups.map(([name,links])=><details key={name} className="nav-more" onPointerEnter={enterGroup} onPointerLeave={leaveGroup} onBlur={leaveFocus} onToggle={e=>{if(e.currentTarget.open)nav.current?.querySelectorAll('details[open]').forEach(d=>{if(d!==e.currentTarget)d.open=false;});}}>
   <summary>{t(name)}<svg className="nav-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 3 5 5-5 5"/></svg></summary>
   <div>{links.map(([label,href])=><a key={href} href={href} aria-current={currentPath===href?'page':undefined} onClick={navigate}>{t(label)}</a>)}</div>
  </details>)}
  <a href="/wararka" aria-current={currentPath==='/wararka'?'page':undefined} onClick={navigate}>{t("Wararka")}</a>
  <div className="menu-theme">{mobileTools}</div>
 </nav>;
}
