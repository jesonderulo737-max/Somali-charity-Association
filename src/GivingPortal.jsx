import React,{useRef,useState} from 'react';
import {flushSync} from 'react-dom';
import {useLanguage} from './Language.jsx';
import {ProgrammePhotos} from './ProgrammePhotos.jsx';
import {areaPath,projectAreas} from './ngo-content.js';
import {givingFields} from './giving-fields.js';
import {immediateNeeds,localeIndex,sadaqahOptions} from './navigation-content.js';
import {PeriodicSadaqah} from './PeriodicSadaqah.jsx';

const featuredSlugs=['ceelasha','waxbarashada','raashinka','gurmadka'];
const featured=featuredSlugs.map(slug=>projectAreas.find(project=>project.slug===slug));
const immediateProjects=featured.filter(project=>project.slug==='gurmadka');

const icons={
 water:'07-gift-of-water',education:'06-unfinished-projects',food:'05-just-50',
 relief:'04-humanitarian-cases',care:'02-gaza-winter',zakat:'09-calculate-zakat',
 projects:'01-todays-projects',mosque:'08-masjid'
};

function Icon({name}){
 return <img className="portal-icon" src={'/icons/charity/'+icons[name]+'.webp'} width="62" height="62" alt=""/>;
}

function ProjectActions({project,onProgramDonate}){
 const {t}=useLanguage();
 return <div className="portal-actions">
  <a href={areaPath(project.slug)}>{t(project.completed?'Eeg shaqada la qabtay →':'Eeg mashruuca →')}</a>
  {project.program&&<button type="button" className="primary" onClick={()=>onProgramDonate(project.program)}>{t('Sadaqa bixi')}</button>}
 </div>;
}

export function GivingPortal({onProgramDonate}){
 const {t,locale}=useLanguage();
 const rail=useRef(null);
 const immediatePanel=useRef(null);
 const [selected,setSelected]=useState(givingFields[0].slug);
 const project=givingFields.find(area=>area.slug===selected);
 function selectProject(slug){
  if(slug===selected)return;
  if(!document.startViewTransition||window.matchMedia('(prefers-reduced-motion: reduce)').matches){
   setSelected(slug);
   return;
  }
  document.startViewTransition(()=>flushSync(()=>setSelected(slug)));
 }
 function move(direction){
  const track=rail.current;
  const card=track.children[0];
  const gap=parseFloat(window.getComputedStyle(track).columnGap)||0;
  track.scrollBy({left:direction*(locale==='ar'?-1:1)*(card.offsetWidth+gap),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }
 return <>
  <section className="portal-lead" aria-labelledby="portal-title">
   <nav className="portal-shortcuts" aria-label={t('Jidadka degdegga ah')}>
    <button type="button" aria-haspopup="dialog" onClick={()=>immediatePanel.current.showModal()}><Icon name="projects"/><span>{t('Mashaariicda degdegga ah')}</span></button>
    {featured.map((area,index)=><a key={area.slug} href={areaPath(area.slug)}><Icon name={['water','education','food','relief'][index]}/><span>{t(area.title)}</span></a>)}
    <a href="/kafaala-qaadka"><Icon name="care"/><span>{t('Kafaala-qaadka')}</span></a>
    <a href={areaPath('sadaqo-jaariya')}><Icon name="mosque"/><span>{t('Masjidka cusub')}</span></a>
    <a href="/sakada"><Icon name="zakat"/><span>{t('Sakada')}</span></a>
   </nav>
   <dialog className="immediate-panel" ref={immediatePanel} aria-labelledby="immediate-title"
    onClick={event=>{if(event.target===event.currentTarget)immediatePanel.current.close();}}>
    <div className="immediate-panel-body">
     <button type="button" className="immediate-close" aria-label={t('Xir')} onClick={()=>immediatePanel.current.close()}>×</button>
     <h2 id="immediate-title">{t('Mashaariicda degdegga ah')}</h2>
     <ul>{immediateProjects.map(area=><li key={area.slug}>
      <a href={areaPath(area.slug)} onClick={()=>immediatePanel.current.close()}>
       <img src="/project-media/water-hose-480.webp" alt="" width="70" height="70"/>
       <span><strong>{t(area.title)}</strong><small>{t(area.description)}</small></span>
       <span className="immediate-arrow" aria-hidden="true">→</span>
      </a>
     </li>)}</ul>
    </div>
   </dialog>
   <div className="portal-heading">
    <h1 id="portal-title">{t('Ololayaasha hadda socda')}</h1>
    <a className="text-button" href="/mashaariicda">{t('Eeg mashaariicda →')}</a>
   </div>
   <div className="portal-carousel">
   <div className="portal-track" ref={rail} aria-label={t('Mashaariicda la soo xulay')}>
    {featured.map((area,index)=><article className="portal-card" key={area.slug}>
     <ProgrammePhotos project={area} priority={index===0} sizes="(max-width: 640px) 80vw, 33vw"/>
     <div className="portal-card-copy"><h2>{t(area.slug==='ceelasha'?'Ceelasha':area.slug==='waxbarashada'?'Waxbarashada':area.title)}</h2><p>{t(area.description)}</p><ProjectActions project={area} onProgramDonate={onProgramDonate}/></div>
    </article>)}
   </div>
   <div className="portal-rail-controls">
    <button type="button" aria-label={t('Mashruucii hore')} onClick={()=>move(-1)}>{locale==='ar'?'→':'←'}</button>
    <button type="button" aria-label={t('Mashruuca xiga')} onClick={()=>move(1)}>{locale==='ar'?'←':'→'}</button>
   </div>
   </div>
  </section>
  <PeriodicSadaqah onProgramDonate={onProgramDonate}/>
  <section className="portal-explorer" aria-labelledby="portal-explorer-title">
   <div className="portal-heading"><h2 id="portal-explorer-title">{t('Qaybaha deeqaha')}</h2><a className="text-button" href="/mashaariicda">{t('Eeg mashaariicda →')}</a></div>
   <div className="portal-field">
   <div className="portal-categories" role="group" aria-label={t('Mashaariicda')}>
    {givingFields.map(area=><button key={area.slug} type="button" aria-pressed={selected===area.slug} onClick={()=>selectProject(area.slug)}>{area[locale]}</button>)}
   </div>
   <div className="portal-selection">
    <ProgrammePhotos key={project.slug} project={project} sizes="(max-width: 1440px) 90vw, 1288px"/>
    <div className="portal-selection-copy">
     <div><h3 aria-live="polite">{project[locale]}</h3><p>{locale==='ar'?project.descriptionAr:locale==='so'?project.descriptionSo:project.descriptionEn}</p></div>
     <div className="portal-actions">
      {project.completed&&<a href={areaPath(project.slug)}>{t('Eeg shaqada la qabtay →')}</a>}
      <button type="button" className="primary" onClick={()=>onProgramDonate(project.program??'Where most needed')}>{t('Sadaqa bixi')}</button>
      {!project.program&&<small>{t('Deeqdani waxay ku socotaa sanduuqa guud ee SCO.')}</small>}
     </div>
    </div>
   </div>
   </div>
  </section>
 </>;
}

export function GivingHub({giving,onProgramDonate}){
 const {t,locale}=useLanguage();
 const index=localeIndex(locale);
 const schedule=new window.URLSearchParams(window.location.search).get('schedule');
 return <section className="portal-explorer giving-hub">
  <div className="portal-heading"><div><h1>{t('Sadaqa iyo sakada')}</h1><p>{t('Dooro nooca deeqda aad bixinayso.')}</p></div></div>
  {giving}
  <PeriodicSadaqah key={schedule} initialSchedule={schedule} onProgramDonate={onProgramDonate}/>
  <div className="giving-hub-options giving-directory">
   {[
    ['immediate-needs',['Immediate Needs','Baahiyaha degdegga ah','الاحتياجات العاجلة'],immediateNeeds],
    ['sadaqah-options',['Sadaqah & Kaffarat','Sadaqo iyo kafaaro','الصدقات والكفارات'],sadaqahOptions]
   ].map(([id,title,items])=><section key={id} id={id}><h2>{title[index]}</h2><ul>
    {items.map(entry=><li key={entry[3]}><a href={entry[3]}>{entry[index]}</a></li>)}
   </ul></section>)}
  </div>
  <div className="giving-hub-options">
   <article><Icon name="zakat"/><h2>{t('Sakada')}</h2><a className="text-button" href="/sakada">{t('Xisaabi sakadaada')}</a></article>
   <article><Icon name="care"/><h2>{t('Kafaala-qaadka agoonta')}</h2><a className="text-button" href="/kafaala-qaadka">{t('Eeg fursadaha kafaala-qaadka →')}</a></article>
  </div>
 </section>;
}
