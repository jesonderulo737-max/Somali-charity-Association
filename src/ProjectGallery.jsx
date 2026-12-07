import React,{useRef,useState} from 'react';
import {useLanguage} from './Language.jsx';
import {slides} from './hero-content.js';

export function ProjectGallery(){
 const {t}=useLanguage();
 const [index,setIndex]=useState(0);
 const dialog=useRef(null);
 const opener=useRef(null);
 const photo=slides[index];
 function open(event,position){
  opener.current=event.currentTarget;
  setIndex(position);
  dialog.current.showModal();
 }
 function move(delta){
  setIndex(current=>(current+delta+slides.length)%slides.length);
 }
 return <section className="section" aria-labelledby="project-photos">
  <h2 id="project-photos">{t('Sawirrada mashaariicda')}</h2>
  <div className="school-grid">{slides.map((slide,position)=><figure key={slide.id}>
   <button type="button" className="school-photo" onClick={event=>open(event,position)} aria-label={t('Weynee')+': '+t(slide.alt)}>
    <img src={slide.image} alt={t(slide.alt)} loading="lazy" decoding="async"/>
   </button>
   <figcaption>{t(slide.title)}</figcaption>
  </figure>)}</div>
  <dialog ref={dialog} className="school-lightbox" aria-labelledby="project-photo-title" onClose={()=>opener.current?.focus()}>
   <button type="button" className="close" onClick={()=>dialog.current.close()}>{t('Xir')}</button>
   <img className="lightbox-photo" src={photo.image} alt={t(photo.alt)}/>
   <div className="lightbox-copy">
    <h3 id="project-photo-title">{t(photo.title)}</h3>
    <p>{t('Sawirka SCO')}</p>
    <div className="project-filter">
     <button type="button" onClick={()=>move(-1)}>{t('Sawirka hore')}</button>
     <span role="status">{index+1}/{slides.length}</span>
     <button type="button" onClick={()=>move(1)}>{t('Sawirka xiga')}</button>
    </div>
   </div>
  </dialog>
 </section>;
}
