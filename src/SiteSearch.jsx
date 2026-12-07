import React,{useRef,useState} from 'react';
import {useLanguage} from './Language.jsx';
import {articlePath,pageRoutes} from './routes.js';
import news from './news.json';

const pages=[
 ...pageRoutes.map(page=>({path:page.path,title:page.label,description:page.description})),
 ...news.map(item=>({path:articlePath(item.id),title:item.title,description:item.summary}))
];

export function SiteSearch(){
 const {t}=useLanguage();
 const [query,setQuery]=useState('');
 const dialog=useRef(null);
 const button=useRef(null);
 const words=query.trim().toLowerCase().split(/\s+/);
 const results=query.trim()?pages.filter(page=>{
  const text=[page.title,page.description,t(page.title),t(page.description)].join(' ').toLowerCase();
  return words.every(word=>text.includes(word));
 }).slice(0,12):[];
 return <>
  <button ref={button} className="theme-toggle portal-search-button" type="button" aria-label={t('Raadi bogga')} onClick={()=>{setQuery('');dialog.current.showModal();}}>
   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></svg>
  </button>
  <dialog ref={dialog} className="portal-search" aria-labelledby="portal-search-label" onClose={()=>{if(dialog.current.dataset.followed!=='true')button.current.focus();delete dialog.current.dataset.followed;}}>
   <button type="button" className="close" onClick={()=>dialog.current.close()}>{t('Xir')}</button>
   <label id="portal-search-label" htmlFor="portal-query">{t('Raadi bogga')}</label>
   <input autoFocus type="search" id="portal-query" value={query} onChange={event=>setQuery(event.target.value)}/>
   {query.trim()&&<p role="status">{t('Tirada natiijooyinka')}: {results.length}</p>}
   <ul>{results.map(page=><li key={page.path}><a href={page.path} onClick={event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    dialog.current.dataset.followed='true';
    dialog.current.close();
   }}>{t(page.title)}</a></li>)}</ul>
  </dialog>
 </>;
}
