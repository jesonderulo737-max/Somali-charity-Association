import React,{useEffect,useState} from 'react';
import {useLanguage} from './Language.jsx';
import {organizationPurpose} from './ngo-content.js';
import {ImpactNumbers,DonorGuidance} from './ImpactEvidence.jsx';
import {ProjectImage} from './ProjectImage.jsx';
import {ProgrammePhotos} from './ProgrammePhotos.jsx';
import {projectAreas,institutionPages,reportPages,areaPath,institutionPath,reportPath} from './ngo-content.js';

export function ProjectGrid({filterable=false,exclude}){
 const {t}=useLanguage();
 const readFilter=()=>new window.URLSearchParams(window.location.search).get('cause')??'';
 const [filter,setFilter]=useState(readFilter);
 useEffect(()=>{
   if(!filterable)return;
   const restore=()=>setFilter(readFilter());
   window.addEventListener('popstate',restore);
   return ()=>window.removeEventListener('popstate',restore);
 },[filterable]);
 function choose(value){
   const url=new window.URL(window.location.href);
   if(value)url.searchParams.set('cause',value);
   else url.searchParams.delete('cause');
   window.history.pushState(window.history.state,'',url);
   setFilter(value);
 }
 const visible=projectAreas.filter(project=>project.slug!==exclude&&(!filterable||!filter||project.slug===filter));
 return <>
  {filterable&&<div className="project-filter">
   <label htmlFor="cause-filter">{t('Mashaariicda')}</label>
   <select id="cause-filter" value={filter} onChange={event=>choose(event.target.value)}>
    <option value="">{t('Mashaariicdeenna')}</option>
    {projectAreas.map(project=><option key={project.slug} value={project.slug}>{t(project.title)}</option>)}
   </select>
   {filter&&<button type="button" onClick={()=>choose('')}>{t('Ka saar kala-soocidda')}</button>}
   <p role="status">{t('Tirada natiijooyinka')}: {visible.length}</p>
  </div>}
  {!visible.length&&<p>{t('Natiijo lama helin.')}</p>}
  <div className="ngo-project-grid">{visible.map(project=><article className="ngo-project-card" key={project.slug}>
   <a href={areaPath(project.slug)} className="ngo-project-link">
    <div className="ngo-project-photo"><ProjectImage src={project.image} alt={t(project.alt??project.title)}/></div>
    <div className="ngo-project-copy"><h3>{t(project.title)}</h3><p>{t(project.description)}</p><span className="text-button" aria-hidden="true">{t(project.completed?'Eeg shaqada la qabtay →':'Eeg mashruuca →')}</span></div>
   </a>
  </article>)}</div>
 </>;
}
function LinkList({links}){
 const {t}=useLanguage();
 return <ul className="ngo-evidence-links">{links.map(([label,href])=><li key={href}><a href={href} target={href.startsWith('https:')?'_blank':undefined} rel={href.startsWith('https:')?'noopener noreferrer':undefined}>{t(label)} <span aria-hidden="true">↗</span></a></li>)}</ul>;
}
function PageHero({title,description,image,alt,project}){
 const {t}=useLanguage();
 return <section className={'ngo-page-hero'+(image?' has-photo':'')}><div><span className="eyebrow">{t('Ururka Samafalka Soomaaliyeed')}</span><h1>{t(title)}</h1>{description&&<p>{t(description)}</p>}</div>{project&&!project.completed?<ProgrammePhotos project={project} priority sizes="(max-width: 720px) 100vw, 50vw"/>:image&&<img src={image} alt={t(alt??title)} decoding="async"/>}</section>;
}
export function ProjectDetail({project,onDonate}){
 const {t}=useLanguage();
 return <><PageHero title={project.title} description={project.description} image={project.image} alt={project.alt} project={project}/><section className="section ngo-detail-grid"><div><p>{t('Sawirka SCO')}{project.completed&&' · '+t('Mashruuc la dhammeeyey')}</p><h2>{t('Caddeynta iyo warbixinnada')}</h2><LinkList links={project.links}/></div>{project.program&&<aside className="ngo-action-panel"><h2>{t('Taageer mashruucan')}</h2><button type="button" className="primary" onClick={()=>onDonate(project.program)}>{t('Sadaqa bixi')}</button><a className="text-button" href="/xiriir">{t('Nala soo xiriir')}</a></aside>}</section><section className="section ngo-other-work"><h2>{t('Mashaariicdeenna')}</h2><ProjectGrid exclude={project.slug}/></section></>;
}
export function InstitutionalLinks(){
 const {t}=useLanguage();
 return <div className="ngo-link-grid">{institutionPages.map(page=><a key={page.slug} href={institutionPath(page.slug)}><strong>{t(page.title)}</strong><span aria-hidden="true">↗</span></a>)}</div>;
}
export function InstitutionDetail({item}){
 const {t}=useLanguage();
 return <><PageHero title={item.title} image={item.slug==='yaan-nahay'?'/slides/team-group.jpg':undefined}/>
 {item.slug==='yaan-nahay'?<section className="section ngo-reading"><h2>{t('Yaan nahay')}</h2><p>{t('Waxaan nahay urur samafal oo taageera carruurta iyo qoysaska Soomaaliyeed.')}</p><p>{t(organizationPurpose.mission)}</p><LinkList links={[[ 'Mashaariicdeenna','/mashaariicda'],['Goobaha aan ka shaqayno','/nagu-saabsan#goobaha']]}/></section>:
 item.slug==='himilo'?<section className="section purpose-grid ngo-reading"><article><h2>{t('Himiladeenna')}</h2><p>{t(organizationPurpose.mission)}</p></article><article><h2>{t('Aragtideenna')}</h2><p>{t(organizationPurpose.vision)}</p></article></section>:
 <ImpactNumbers/>}
 <section className="section"><h2>{t('Annaga nagu saabsan')}</h2><InstitutionalLinks/></section></>;
}
export function TransparencyPage({item}){
 const {t}=useLanguage();
 const finished=[['Ceelkii koowaad waa la dhammeeyey, waxaana laga dhaansadaa biyo.','https://www.facebook.com/reel/2035160277123926/'],['Masjidkan cusub waxaa lagu dhisay sadaqadiinna.','/wararka/new-mosque']];
 const reports=[['Hawlaha la soo sheegay','/hawlaha'],['Afurka Ramadaanka','/wararka/ramadan-iftar'],['Qalin-jabinta 2025 iyo 2026','/ardayda'],['Mashaariicda bulshada','/wararka/new-mosque']];
 return <><PageHero title={item?.title??'Isla-xisaabtan iyo caddeyn'} description="Warbixinno iyo dukumenti rasmi ah"/><section className="section ngo-reading">
 {item?<LinkList links={item.slug==='dhammeystiran'?finished:reports}/>:<div className="ngo-link-grid">{reportPages.map(page=><a href={reportPath(page.slug)} key={page.slug}><strong>{t(page.title)}</strong><span aria-hidden="true">↗</span></a>)}</div>}
 </section>{!item&&<><ImpactNumbers/><DonorGuidance/></>}{item&&<section className="section"><a className="text-button" href="/isla-xisaabtan">{t('Isla-xisaabtan')} →</a></section>}</>;
}
export function ImpactPage(){return <><PageHero title="Bogga waxqabadka"/><ImpactNumbers/><section className="section ngo-reading"><LinkList links={[[ 'Warbixinnada mashaariicda','/hawlaha'],['Mashaariicda la dhammeeyey','/isla-xisaabtan/dhammeystiran'],['Ardayda qalinjabisay','/ardayda'],['Goobaha aan ka shaqayno','/nagu-saabsan#goobaha']]}/></section></>;}
