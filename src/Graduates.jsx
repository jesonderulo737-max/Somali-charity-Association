import React,{useState} from 'react';
import {useLanguage} from './Language.jsx';
import cohorts from './graduate-cohorts.json';

export function Graduates({page=false}){
 const {t}=useLanguage();

 const Heading=page?'h1':'h2',CohortHeading=page?'h2':'h3';
 const [year,setYear]=useState('2025');
 const cohort=cohorts.find(c=>c.id===year);
 return <section className="section graduates" id="graduates" aria-labelledby="graduates-title">
  <div className="section-heading"><div><span className="eyebrow">{t("WAXBARASHADA")}</span><Heading id="graduates-title">{t("Ardayda qalinjabisay")}</Heading></div><p>{t("Labada dufcadood waxaa ka qalin-jabiyey 40 arday.")}</p></div>
  <p className="graduate-intro">{t("Deeqaha aad bixiseen ayaa ardayda ka caawiyey inay waxbarashadooda dhammaystaan.")}</p>
  <div className="cohort-filters" aria-label={t("Dooro sannadkii ay ardaydu qalin-jabiyeen")}>{cohorts.map(c=><button key={c.id} className={year===c.id?'selected':''} aria-pressed={year===c.id} aria-controls="cohort-students" onClick={()=>setYear(c.id)}><span>{t(c.label)}</span><strong>{c.year}</strong><small>{c.students.length} {t("arday oo qalinjabisay")}</small></button>)}</div>
  <div className="cohort-panel" id="cohort-students"><div className="cohort-heading"><div><span className="eyebrow">{t(cohort.label)} · {cohort.year}</span><CohortHeading>{t(cohort.heading)}</CohortHeading></div><span className="cohort-count">{cohort.students.length} {t("arday oo qalinjabisay")}</span></div><ol className="graduate-list" aria-label={cohort.year+' '+t('ardayda qalinjabisay')}>{cohort.students.map(name=><li key={name} lang="so" translate="no">{name}</li>)}</ol></div>
 </section>;
}
