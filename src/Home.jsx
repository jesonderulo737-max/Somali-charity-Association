import React from 'react';
import {useLanguage} from './Language.jsx';
import {HeroSlideshow} from './HeroSlideshow.jsx';
import news from './news.json';
import {articlePath} from './routes.js';
export function Home({giving}){
 const {t}=useLanguage();

 const featured=news[0];
 return <><HeroSlideshow/>{giving}<section className="section home-overview" aria-labelledby="home-purpose"><div><span className="eyebrow">SOMALI CHARITY ORGANIZATION</span><h2 id="home-purpose">{t("Sadaqadaadu waxay gaartaa bulshada.")}</h2><p>{t("Waxaan taageernaa carruurta iyo qoysaska Soomaaliyeed, annagoo gaarsiinayna biyo, cunto, waxbarasho iyo daryeel.")}</p><a className="text-button" href="/nagu-saabsan">{t("Baro SCO →")}</a></div><div className="home-destinations"><a href="/mashaariicda"><span className="eyebrow">{t("WAXQABADKA")}</span><h3>{t("Mashaariicdeenna")}</h3><p>{t("Eeg mashaariicda iyo fiidiyowyada qaybinta.")}</p><span className="destination-action">{t("Eeg mashaariicda →")}</span></a><a href="/ardayda"><span className="eyebrow">{t("WAXBARASHADA")}</span><h3>{t("Ardayda qalinjabisay")}</h3><p>{t("Baro dufcadaha 2025 iyo 2026.")}</p><span className="destination-action">{t("Eeg ardayda →")}</span></a><a href="/sawirrada"><span className="eyebrow">{t("SAWIRRADA")}</span><h3>{t("Waxqabadka sawirro ku arag")}</h3><p>{t("Daawo sawirrada dugsiga iyo taageerada Ciidda.")}</p><span className="destination-action">{t("Eeg sawirrada →")}</span></a></div></section><section className="section home-news" aria-labelledby="home-news-title"><div className="section-heading"><div><span className="eyebrow">{t("LA SOCO SCO")}</span><h2 id="home-news-title">{t("Wararka SCO")}</h2></div><a className="text-button" href="/wararka">{t("Dhammaan wararka →")}</a></div><article><a className="home-news-image" href={articlePath(featured.id)} aria-label={t('Akhri')+': '+t(featured.title)}><img src={featured.image} alt={t(featured.alt)} loading="lazy"/></a><div><span className="eyebrow">{t(featured.category)}</span><h3>{t(featured.title)}</h3><p>{t(featured.summary)}</p><a className="primary" href={articlePath(featured.id)}>{t("Akhri warka →")}</a></div></article></section></>;
}
