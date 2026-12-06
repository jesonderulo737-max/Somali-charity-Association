import React from 'react';
import {useLanguage} from './Language.jsx';
import {HeroSlideshow} from './HeroSlideshow.jsx';
import news from './news.json';
import {articlePath} from './routes.js';
import {PublishedNewsCard,useContentSetting,usePublishedContent} from './PublishedContent.jsx';
import {SupporterSignup} from './SupporterSignup.jsx';

const causes=[
 {image:'/campaigns/water-project.jpg',title:'Biyo nadiif ah',description:'Taageer gurmadka biyaha iyo helitaanka biyo nadiif ah.',href:'/mashaariicda'},
 {image:'/slides/food-packages.jpg',title:'Gargaarka raashinka',description:'Taageer qoysaska u baahan raashin iyo afur.',href:'/mashaariicda'},
 {image:'/slides/graduates.jpg',title:'Waxbarashada iyo daryeelka agoonta',description:'Taageer waxbarashada iyo daryeelka carruurta.',href:'/kafaala-qaadka'},
 {image:'/slides/mosque-exterior.jpg',title:'Sadaqo jaariya iyo adeegga bulshada',description:'Taageer mashaariicda bulshada sida masaajidda iyo ceelasha.',href:'/mashaariicda'}
];
const waysToEngage = [
 ['/kafaala-qaadka','Kafaala-qaadka agoonta','Eeg fursadaha aad ku taageeri karto waxbarashada iyo daryeelka carruurta.','Eeg fursadaha kafaala-qaadka →'],
 ['/nagu-saabsan#goobaha','Goobaha aan ka shaqayno','Khariidadda ka eeg magaalooyinka iyo gobollada ay SCO ka shaqayso.','Eeg khariidadda →'],
 ['/hawlaha','Hawlaheenna','Eeg waxqabadka iyo natiijooyinka mashaariicda.','Eeg waxqabadka →']
];
export function Home({giving,onDonate}){
 const {t}=useLanguage();
 const introduction=useContentSetting('home-introduction');
 const impact=useContentSetting('impact-note');
 const announcements=usePublishedContent().news.filter(entry=>!news.some(item=>item.id===entry.slug)).slice(0,3);
 return <><HeroSlideshow onDonate={onDonate}/>{giving}
  <section className="section sco-intro" aria-labelledby="home-purpose">
   <div><span className="eyebrow">SOMALI CHARITY ORGANIZATION</span><h2 id="home-purpose">{t("Sadaqadaadu waxay caawisaa qoysas Soomaaliyeed.")}</h2></div>
   <div><p>{introduction||t("Waxaan qoysaska u gudbinnaa biyo iyo raashin, carruurtana waxaan ka taageernaa waxbarashada iyo daryeelka.")}</p><a className="text-button" href="/nagu-saabsan">{t("Baro SCO →")}</a></div>
  </section>
  <section className="section sco-causes" aria-labelledby="causes-title">
   <div className="section-heading"><div><span className="eyebrow">{t("Mashaariicda hadda")}</span><h2 id="causes-title">{t("Dooro waxqabad aad taageerto")}</h2></div><a className="text-button" href="/mashaariicda">{t("Eeg mashaariicda →")}</a></div>
   <div className="sco-cause-grid">{causes.map(c=><article key={c.title} className="sco-cause"><a href={c.href}><img src={c.image} alt={t(c.title)} loading="lazy"/></a><div><h3>{t(c.title)}</h3><p>{t(c.description)}</p><a className="text-button" href={c.href}>{t("Eeg mashaariicdeenna →")}</a></div></article>)}</div>
  </section>
  <section className="section sco-impact" aria-labelledby="impact-title">
   <div><span className="eyebrow">{t("Saameynteenna")}</span><h2 id="impact-title">{t("Waxbarashada: 2025–2026")}</h2><p>{impact||t("Deeqaha aad bixiseen ayaa ardayda ka caawiyey inay waxbarashadooda dhammaystaan.")}</p><a href="/ardayda" className="sco-hero-secondary">{t("Eeg ardayda →")}</a></div>
   <div className="sco-impact-stat"><strong>40</strong><span>{t("arday oo qalin-jabisay")}</span><small>20 · 2025 &nbsp; / &nbsp; 20 · 2026</small></div>
  </section>
  <section className="section home-engagement" aria-labelledby="home-engagement-title"><div className="section-heading"><h2 id="home-engagement-title">{t('Baro waxqabadkeenna iyo sida aad uga qayb qaadan karto')}</h2></div><ul>{waysToEngage.map(([href,title,description,action])=><li key={href}><h3>{t(title)}</h3><p>{t(description)}</p><a className="text-button" href={href}>{t(action)}</a></li>)}</ul></section>
  <section className="section home-news" aria-labelledby="home-news-title"><div className="section-heading"><div><span className="eyebrow">{t("LA SOCO SCO")}</span><h2 id="home-news-title">{t("Wararka iyo sheekooyinka")}</h2></div><a className="text-button" href="/wararka">{t("Dhammaan wararka →")}</a></div><div className="news-grid">{announcements.map(record=><PublishedNewsCard key={record.slug} record={record} heading="h3"/>)}{news.slice(0,3-announcements.length).map(item=><article key={item.id}><a className="news-image" href={articlePath(item.id)}><img src={item.image} alt={t(item.alt)} loading="lazy"/></a><div className="news-card-copy"><span className="eyebrow">{t(item.category)}</span><h3><a href={articlePath(item.id)}>{t(item.title)}</a></h3><p>{t(item.summary)}</p><a className="text-button" href={articlePath(item.id)}>{t("Akhri warkan →")}</a></div></article>)}</div></section>
  <SupporterSignup/>
  <section className="section sco-final-cta"><div><h2>{t("Taageer hadafkeenna")}</h2><p>{t("Nala soo xiriir si aad uga qayb qaadato.")}</p></div><div className="sco-hero-actions"><button className="primary" onClick={onDonate}>{t("Sadaqa bixi")}</button><a href="/xiriir" className="text-button">{t("Nala soo xiriir")}</a></div></section>
 </>;
}
