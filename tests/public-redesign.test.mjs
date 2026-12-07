import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {english} from '../src/english.js';
const source=p=>readFile(new URL('../src/'+p,import.meta.url),'utf8');
test('homepage has direct giving, four causes and three source-backed news cards',async()=>{
 const home=await source('Home.jsx');const areas=await source('ngo-content.js');
 assert.match(home,/<HeroSlideshow onDonate=/);assert.match(home,/news.slice\(0,3-announcements.length\)/);assert.match(home,/announcements.map\(record=><PublishedNewsCard/);
 for(const path of ['/campaigns/water-project.jpg','/slides/food-packages.jpg','/slides/graduates.jpg','/slides/mosque-exterior.jpg']){assert.ok(areas.includes(path));await access(new URL('../public'+path,import.meta.url));}
});
test('public education view is aggregate only; existing archive is not imported',async()=>{
 const graduates=await source('Graduates.jsx');
 assert.doesNotMatch(graduates,/graduate-cohorts\.json|\.students|graduate-list/);
 assert.match(graduates,/year:2025,count:20/);assert.match(graduates,/year:2026,count:20/);
});
test('activity view shows summaries and sources, not raw social quotations',async()=>{
 const content=await source('ActivitySummary.jsx');
 assert.doesNotMatch(content,/\{r\.so\}|\{t\(r\.translation\)\}/);
 assert.match(content,/activity-cards/);
});
test('new UI strings have English translations and the slideshow has user controls',async()=>{
 for(const key of ['Annaga nagu saabsan','Waxqabadkeenna','Saameynteenna','Ka qayb qaado','Jooji sawirrada','Sii wad sawirrada'])assert.ok(english[key]);
 const hero=await source('HeroSlideshow.jsx');
 assert.match(hero,/setPaused/);assert.match(hero,/onClick=\{\(\)=>move\(-1\)\}/);
});
