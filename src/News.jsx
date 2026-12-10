import React,{useState} from 'react';
import {ProjectImage} from './ProjectImage.jsx';
import {useLanguage} from './Language.jsx';
import news from './news.json';
import {orphanageSlides} from './orphanage-content.js';
import {PublishedNewsCard,usePublishedContent} from './PublishedContent.jsx';
import {articlePath} from './routes.js';
export const newsCategories=['Dhammaan wararka',...new Set(news.map(item=>item.category))];
export function News({page=false}){
 const {t}=useLanguage();

 const [category,setCategory]=useState(newsCategories[0]);
 const Heading=page?'h1':'h2',CardHeading=page?'h2':'h3';
 const {news: published}=usePublishedContent();
 const items=category===newsCategories[0]?news:news.filter(item=>item.category===category);
 return <section className="section news-section" id="news" aria-labelledby="news-title"><div className="section-heading"><div><span className="eyebrow">{t("WARARKA SCO")}</span><Heading id="news-title">{t("Wararka iyo warbixinnada")}</Heading></div><p>{t("La soco waxa ka cusub mashaariicda SCO.")}</p></div><div className="filters news-filters" aria-label={t("Kala dooro wararka")}>{newsCategories.map(label=><button key={label} className={category===label?'chosen':''} aria-pressed={category===label} onClick={()=>setCategory(label)}>{t(label)}</button>)}</div><div className="news-grid">{category===newsCategories[0]&&published.filter(entry=>!news.some(item=>item.id===entry.slug)).map(record=><PublishedNewsCard key={record.slug} record={record} heading={CardHeading}/>)}{items.map(item=><article key={item.id}><a className="news-image" href={articlePath(item.id)} aria-label={t('Akhri')+': '+t(item.title)}><ProjectImage src={item.image} alt={t(item.alt)} sizes="(max-width: 720px) 90vw, 33vw"/></a><div className="news-card-copy"><span className="eyebrow">{t(item.category)}</span><CardHeading><a href={articlePath(item.id)}>{t(item.title)}</a></CardHeading><p>{t(item.summary)}</p><div className="news-card-bottom"><small>{t(item.context)}</small><a className="text-button" href={articlePath(item.id)}>{t("Akhri warkan →")}</a></div></div></article>)}</div></section>;
}
export function NewsArticle({article}){
 const {t}=useLanguage();
 return <article className="section news-article-page"><div className="article-heading"><span className="eyebrow">{t(article.category)}</span><h1>{t(article.title)}</h1><p>{t(article.summary)}</p><small>{t(article.context)}</small></div><img className="news-article-image" src={article.image} alt={t(article.alt)}/><div className="news-article-body">{article.body.map(paragraph=><p key={paragraph}>{t(paragraph)}</p>)}</div>{article.gallery==='orphanage'&&<section className="news-orphanage-gallery" aria-label={t('Sawirrada')}><h2>{t('Sawirrada xarunta agoonta')}</h2><div className="orphanage-gallery-grid">{orphanageSlides.map(photo=><figure key={photo.id}><img src={photo.image} alt={t(photo.alt)} loading="lazy" decoding="async"/><figcaption>{t(photo.title)}</figcaption></figure>)}</div><a className="text-button" href="/kafaala-qaadka">{t('Taageer xarunta agoonta →')}</a></section>}{article.link&&<a className="text-button" href={article.link} target={article.link.startsWith('https:')?'_blank':undefined} rel={article.link.startsWith('https:')?'noopener noreferrer':undefined}>{t(article.linkLabel)} →</a>}<small className="news-source">{t(article.sourceNote)}</small><a className="article-return text-button" href="/wararka">{t("← Ku noqo wararka")}</a></article>;}
