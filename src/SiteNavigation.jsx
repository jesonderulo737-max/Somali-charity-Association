import React,{useEffect,useRef} from 'react';
import {useLanguage} from './Language.jsx';
import {localeIndex,navigation} from './navigation-content.js';
import './site-navigation.css';
export const primaryLinks=[['Bogga hore','/'],['Wararka','/wararka']];
export const moreLinks=[['Hawlaha','/hawlaha'],['Sakada','/sakada'],['Nala soo xiriir','/xiriir']];
export function SiteNavigation({open,onNavigate,currentPath,mobileTools}){
 const {t,locale}=useLanguage();
 const index=localeIndex(locale);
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
  {navigation.map(({label,path,columns,footer})=><details key={path} className="nav-more sco-mega" onPointerEnter={enterGroup} onPointerLeave={leaveGroup} onBlur={leaveFocus} onToggle={e=>{if(e.currentTarget.open)nav.current?.querySelectorAll('details[open]').forEach(d=>{if(d!==e.currentTarget)d.open=false;});}}>
   <summary onClick={event=>{if(event.detail>0&&event.currentTarget.parentElement.open&&desktopMouse(event.nativeEvent))event.preventDefault();}}>{label[index]}<svg className="nav-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 3 5 5-5 5"/></svg></summary>
   <div className={'sco-mega-panel'+(columns.length>1?' sco-mega-wide':'')+(path==='/deeq'?' sco-mega-sadaqah':'')}>
    <div className="sco-mega-columns">
     {columns.map((column,columnIndex)=><div key={columnIndex}>
      {column.map(([heading,entries],sectionIndex)=><section key={sectionIndex}>
       {heading&&<a className="sco-mega-heading" href={heading[3]} onClick={navigate}>{heading[index]} <span aria-hidden="true">»</span></a>}
       <ul>{entries.map(item=><li key={item[3]}><a href={item[3]} onClick={navigate}>{item[index]}</a></li>)}</ul>
      </section>)}
     </div>)}
    </div>
    {footer&&<a className="sco-mega-footer" href={path} aria-current={currentPath===path?'page':undefined} onClick={navigate}>{label[index]} <span aria-hidden="true">»</span></a>}
   </div>
  </details>)}
  <div className="menu-theme">{mobileTools}</div>
 </nav>;
}
