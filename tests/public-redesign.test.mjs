import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {english} from '../src/english.js';
import {givingFields} from '../src/giving-fields.js';

test('donation fields have equally sized bilingual descriptions and the supplied health image',async()=>{
 assert.equal(givingFields[0].slug,'ceelasha');
 for(const field of givingFields){
  assert.equal(field.descriptionEn.trim().split(/\s+/).length,40,field.slug);
  assert.equal(field.descriptionSo.trim().split(/\s+/).length,40,field.slug);
  assert.equal(field.descriptionAr.trim().split(/\s+/).length,40,field.slug);
  await access(new URL('../public'+field.image,import.meta.url));
 }
 assert.equal(givingFields.find(field=>field.slug==='health').image,'/project-media/health-care.jpg');
});
const source=p=>readFile(new URL('../src/'+p,import.meta.url),'utf8');
test('homepage has the giving portal and three source-backed news cards',async()=>{
 const home=await source('Home.jsx');
 assert.match(home,/<GivingPortal onProgramDonate=/);assert.match(home,/news.slice\(0,3-announcements.length\)/);assert.match(home,/announcements.map\(record=><PublishedNewsCard/);
 const portal=await source('GivingPortal.jsx');
 assert.match(portal,/onProgramDonate\(project.program\)/);
 const projects=await source('ngo-content.js');
 for(const path of ['/campaigns/water-project.jpg','/slides/food-packages.jpg','/slides/graduates.jpg','/slides/mosque-exterior.jpg']){assert.ok(projects.includes(path));await access(new URL('../public'+path,import.meta.url));}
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
test('new UI strings have English translations and featured programmes use responsive images',async()=>{
 for(const key of ['Annaga nagu saabsan','Waxqabadkeenna','Saameynteenna','Ka qayb qaado','Taageer hawlaha SCO'])assert.ok(english[key]);
 const portal=await source('GivingPortal.jsx');
 assert.doesNotMatch(portal,/setInterval|setPaused/);assert.match(portal,/<ProgrammePhotos[^>]+priority/);
});
