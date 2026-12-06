import React from 'react';
import {useLanguage} from './Language.jsx';
import {HeroSlideshow} from './HeroSlideshow.jsx';
import news from './news.json';
import {articlePath} from './routes.js';
const waysToEngage = [
 ['/kafaala-qaadka','Kafaala-qaadka agoonta','Eeg fursadaha aad ku taageeri karto waxbarashada iyo daryeelka carruurta.','Eeg fursadaha kafaala-qaadka →'],
 ['/nagu-saabsan#goobaha','Goobaha aan ka shaqayno','Khariidadda ka eeg magaalooyinka iyo gobollada ay SCO ka shaqayso.','Eeg khariidadda →'],
 ['/hawlaha','Hawlaheenna','Eeg hawlihii aan qabannay iyo ilaha la socda.','Eeg waxqabadka →'],
];

function HomeEngagement({t}){
 return <section className="section home-engagement" aria-labelledby="home-engagement-title">
   <h2 id="home-engagement-title">{t('Baro waxqabadkeenna iyo sida aad uga qayb qaadan karto')}</h2>
   <ul>{waysToEngage.map(([href,title,description,action])=><li key={href}>
     <h3>{t(title)}</h3><p>{t(description)}</p><a className="text-button" href={href}>{t(action)}</a>
   </li>)}</ul>
 </section>;
}

export function Home({giving}){
 const {t}=useLanguage();

 const featured=news[0];
 return <><HeroSlideshow/>{giving}<section className="section home-overview" aria-labelledby="home-purpose"><div><span className="eyebrow">SOMALI CHARITY ORGANIZATION</span><h2 id="home-purpose">{t("Sadaqadaadu waxay caawisaa qoysas Soomaaliyeed.")}</h2><p>{t("Waxaan qoysaska u gudbinnaa biyo iyo raashin, carruurtana waxaan ka taageernaa waxbarashada iyo daryeelka.")}</p><a className="text-button" href="/nagu-saabsan">{t("Baro SCO →")}</a></div><div className="home-destinations"><a href="/mashaariicda"><span className="eyebrow">{t("WAXQABADKA")}</span><h3>{t("Mashaariicdeenna")}</h3><p>{t("Eeg mashaariicda iyo muuqaallada laga duubay qaybinta deeqaha.")}</p><span className="destination-action">{t("Eeg mashaariicda →")}</span></a><a href="/ardayda"><span className="eyebrow">{t("WAXBARASHADA")}</span><h3>{t("Ardayda qalinjabisay")}</h3><p>{t("Baro ardaydii qalin-jabisay 2025 iyo 2026.")}</p><span className="destination-action">{t("Eeg ardayda →")}</span></a><a href="/sawirrada"><span className="eyebrow">{t("SAWIRRADA")}</span><h3>{t("Sawirrada hawlaheenna")}</h3><p>{t("Eeg sawirrada xafladda dugsiga iyo kuwii qaybinta deeqaha Ciidda.")}</p><span className="destination-action">{t("Eeg sawirrada →")}</span></a></div></section><section className="section home-news" aria-labelledby="home-news-title"><div className="section-heading"><div><span className="eyebrow">{t("LA SOCO SCO")}</span><h2 id="home-news-title">{t("Wararka SCO")}</h2></div><a className="text-button" href="/wararka">{t("Dhammaan wararka →")}</a></div><article><a className="home-news-image" href={articlePath(featured.id)} aria-label={t('Akhri')+': '+t(featured.title)}><img src={featured.image} alt={t(featured.alt)} loading="lazy"/></a><div><span className="eyebrow">{t(featured.category)}</span><h3>{t(featured.title)}</h3><p>{t(featured.summary)}</p><a className="primary" href={articlePath(featured.id)}>{t("Akhri warkan →")}</a></div></article></section><HomeEngagement t={t}/></>;
}
