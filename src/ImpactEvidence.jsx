import React from 'react';
import {useLanguage} from './Language.jsx';
import {impactMetrics,impactNotes,donorQuestions} from './impact-evidence.js';
import './impact-evidence.css';

export function ImpactNumbers({compact=false,note}){
 const {t}=useLanguage();
 const Heading=compact?'h2':'h2';
 return <section className={'section evidence-impact'+(compact?' evidence-compact':'')} aria-labelledby="evidence-title">
  <div className="evidence-heading"><div><span className="eyebrow">{t('Saameynteenna')}</span><Heading id="evidence-title">{t('Waxqabadka SCO oo tirooyin ah')}</Heading></div><p>{note||t('Tirooyinkan waxay ka yimaadeen xogta SCO.')}</p></div>
  <div className="evidence-grid">{impactMetrics.map(metric=><article className="evidence-stat" key={metric.id}><strong>{metric.value}</strong><h3>{t(metric.label)}</h3><p>{t(metric.scope)}</p><a className="evidence-link" href={compact?metric.href:metric.href==='/hawlaha'?'/mashaariicda':metric.href}>{t(metric.id==='graduates'?'Eeg ardayda →':metric.id==='iftar'?'Akhri warkan →':'Eeg mashaariicda →')}</a></article>)}</div>
  <details className="evidence-notes"><summary>{t('Tirada iyo muddada la tiriyey')}</summary>{impactNotes.map(note=><p key={note}>{t(note)}</p>)}</details>
  {compact&&<a className="evidence-more" href="/hawlaha">{t('Xogta guud ee waxqabadka')} →</a>}
 </section>;
}
export function DonorGuidance(){
 const {t}=useLanguage();
 return <section className="section donor-guidance" aria-labelledby="donor-guide-title">
  <div className="section-heading"><div><span className="eyebrow">{t('Macluumaadka deeq-bixiyaha')}</span><h2 id="donor-guide-title">{t('Su’aalaha inta badan la isweydiiyo')}</h2></div><a className="text-button" href="/xiriir">{t('Nala soo xiriir')}</a></div>
  <div className="donor-questions">{donorQuestions.map(([q,a,href,label])=><details key={q}><summary>{t(q)}</summary><p>{t(a)}</p>{href&&<a className="text-button" href={href}>{t(label)} →</a>}</details>)}</div>
 </section>;
}
export function FinancialTransparency(){
 const {t}=useLanguage();
 return <section className="section financial-transparency" aria-labelledby="financial-transparency-title">
  <div className="financial-transparency-inner"><div><span className="eyebrow">{t('Saameyn iyo isla-xisaabtan')}</span><h2 id="financial-transparency-title">{t('Warbixinno maaliyadeed')}</h2><p>{t('Warbixin maaliyadeed oo la hubiyey weli laguma soo bandhigin boggan. Nala soo xiriir haddii aad u baahan tahay warbixin dheeraad ah.')}</p></div><a className="primary" href="/xiriir">{t('Nala soo xiriir')}</a></div>
 </section>;
}
