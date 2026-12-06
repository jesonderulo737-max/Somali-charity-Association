import React,{useEffect,useRef} from 'react';
import {useLanguage} from './Language.jsx';
export const primaryLinks=[['Bogga hore','/'],['Mashaariicda','/mashaariicda'],['Wararka','/wararka'],['Nagu saabsan','/nagu-saabsan'],['Sawirrada','/sawirrada'],['Ardayda qalinjabisay','/ardayda']];
export const moreLinks=[['Hawlaha','/hawlaha'],['Sakada','/sakada'],['Nala soo xiriir','/xiriir']];
export function SiteNavigation({open,onNavigate,currentPath,mobileTools}){
 const {t}=useLanguage();

 const more=useRef(null);
 useEffect(()=>{function close(event){if(event.type==='keydown'&&event.key==='Escape'){if(more.current?.open){more.current.open=false;more.current.querySelector('summary').focus();}}else if(event.type==='pointerdown'&&!more.current?.contains(event.target)){if(more.current)more.current.open=false;}}document.addEventListener('pointerdown',close);document.addEventListener('keydown',close);return()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',close);};},[]);
 function navigate(){if(more.current)more.current.open=false;onNavigate();}
 return <nav id="main-nav" className={open?'open':''} aria-label={t("Liiska bogagga SCO")}>{primaryLinks.map(([name,href])=><a key={href} href={href} aria-current={currentPath===href?'page':undefined} onClick={navigate}>{t(name)}</a>)}<details className="nav-more" ref={more}><summary>{t("Wax dheeraad ah")}<svg className="nav-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 3 5 5-5 5"/></svg></summary><div>{moreLinks.map(([name,href])=><a key={href} href={href} aria-current={currentPath===href?'page':undefined} onClick={navigate}>{t(name)}</a>)}</div></details><div className="menu-theme">{mobileTools}</div></nav>;
}
