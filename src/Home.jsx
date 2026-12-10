import React from 'react';
import {useLanguage} from './Language.jsx';
import {ProjectImage} from './ProjectImage.jsx';
import {GivingPortal} from './GivingPortal.jsx';
import news from './news.json';
import {articlePath} from './routes.js';
import {PublishedNewsCard,useContentSetting,usePublishedContent} from './PublishedContent.jsx';
import {SupporterSignup} from './SupporterSignup.jsx';
import {ImpactNumbers} from './ImpactEvidence.jsx';
import {organizationPurpose} from './ngo-content.js';
import {ServiceAreas} from './ServiceAreas.jsx';
const waysToEngage = [
 ['/kafaala-qaadka','Kafaala-qaadka agoonta','Eeg fursadaha aad ku taageeri karto waxbarashada iyo daryeelka carruurta.','Eeg fursadaha kafaala-qaadka →'],
 ['/hawlaha','Hawlaheenna','Eeg waxqabadka iyo natiijooyinka mashaariicda.','Eeg waxqabadka →']
];
export function Home({onProgramDonate}){
 const {t}=useLanguage();
 const introduction=useContentSetting('home-introduction');
 const impact=useContentSetting('impact-note');
 const announcements=usePublishedContent().news.filter(entry=>!news.some(item=>item.id===entry.slug)).slice(0,3);
 return <><GivingPortal onProgramDonate={onProgramDonate}/>
  <section className="section ngo-purpose-band" aria-label={t('Himiladeenna iyo aragtideenna')}>
   <article><h2>{t('Himiladeenna')}</h2><p>{introduction||t(organizationPurpose.mission)}</p></article>
   <article><h2>{t('Aragtideenna')}</h2><p>{t(organizationPurpose.vision)}</p></article>
   <a href="/nagu-saabsan/himilo" className="text-button">{t('Baro SCO →')}</a>
  </section>
  <ImpactNumbers compact note={impact}/>
  <ServiceAreas/>
  <section className="section home-engagement" aria-labelledby="home-engagement-title"><div className="section-heading"><h2 id="home-engagement-title">{t('Baro waxqabadkeenna iyo sida aad uga qayb qaadan karto')}</h2><a className="text-button" href="/ardayda">{t("Eeg ardayda →")}</a></div><ul>{waysToEngage.map(([href,title,description,action])=><li key={href}><h3>{t(title)}</h3><p>{t(description)}</p><a className="text-button" href={href}>{t(action)}</a></li>)}</ul></section>
  <section className="section home-news" aria-labelledby="home-news-title"><div className="section-heading"><div><span className="eyebrow">{t("LA SOCO SCO")}</span><h2 id="home-news-title">{t("Wararka iyo sheekooyinka")}</h2></div><a className="text-button" href="/wararka">{t("Dhammaan wararka →")}</a></div><div className="news-grid">{announcements.map(record=><PublishedNewsCard key={record.slug} record={record} heading="h3"/>)}{news.slice(0,3-announcements.length).map(item=><article key={item.id}><a className="news-image" href={articlePath(item.id)}><ProjectImage src={item.image} alt={t(item.alt)} sizes="(max-width: 720px) 90vw, 33vw"/></a><div className="news-card-copy"><span className="eyebrow">{t(item.category)}</span><h3><a href={articlePath(item.id)}>{t(item.title)}</a></h3><p>{t(item.summary)}</p><a className="text-button" href={articlePath(item.id)}>{t("Akhri warkan →")}</a></div></article>)}</div></section>
  <SupporterSignup/>
 </>;
}
