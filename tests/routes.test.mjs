import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pageRoutes,resolveRoute,legacyPages,articlePath} from '../src/routes.js';

test('each website section has its own distinct route',()=>{
 const expected={'/':'home','/mashaariicda':'projects','/wararka':'news','/nagu-saabsan':'about','/sawirrada':'photos','/ardayda':'graduates','/hawlaha':'activities','/sakada':'zakat','/xiriir':'contact','/kafaala-qaadka':'sponsorship'};
 assert.equal(new Set(pageRoutes.map(p=>p.path)).size,pageRoutes.length);
 for(const [path,id]of Object.entries(expected)){assert.equal(resolveRoute(path).id,id);assert.ok(resolveRoute(path).description);assert.equal(resolveRoute(path+'/').id,id);}
});

test('programme detail routes resolve stable slugs and preserve the completed mosque',()=>{
 assert.equal(resolveRoute('/mashaariicda/ceelasha').project.program,'Water relief');
 const mosque=resolveRoute('/mashaariicda/sadaqo-jaariya').project;
 assert.equal(mosque.image,'/slides/mosque-exterior.jpg');
 assert.equal(mosque.completed,true);
 assert.equal(mosque.program,undefined);
 assert.equal(resolveRoute('/mashaariicda/invalid').id,'not-found');
});

test('old section bookmarks resolve to their new full pages',()=>{
 for(const [hash,path]of Object.entries(legacyPages))assert.equal(resolveRoute('/',hash).path,path);
 assert.equal(resolveRoute('/','#main').id,'home');
});

test('news stories have shareable routes, and missing stories show a real not-found state',async()=>{
 const news=JSON.parse(await readFile(new URL('../src/news.json',import.meta.url),'utf8'));
 for(const article of news){const route=resolveRoute(articlePath(article.id));assert.equal(route.id,'article');assert.equal(route.article.id,article.id);assert.equal(route.label,article.title);}
 const dynamic=resolveRoute('/wararka/new-staff-article');
 assert.equal(dynamic.id,'published-article');assert.equal(dynamic.slug,'new-staff-article');
 const handler=await readFile(new URL('../src/PublishedContent.jsx',import.meta.url),'utf8');
 assert.match(handler,/if \(!record\) return <section className="section not-found"/);
 for(const path of ['/unknown','/wararka/%E0%A4%A','/wararka/new-mosque/extra'])assert.equal(resolveRoute(path).id,'not-found');
});

test('home is an overview rather than the full archive, calculator and cohort lists',async()=>{
 const source=await readFile(new URL('../src/Home.jsx',import.meta.url),'utf8');
 assert.doesNotMatch(source,/<(?:Campaigns|Scholarships|Graduates|ActivitySummary|Zakat|About|News)\b/);
 assert.match(source,/<GivingPortal\b/);assert.match(source,/href="\/ardayda"/);assert.match(source,/href="\/wararka"/);
 assert.equal(resolveRoute('/deeq').id,'giving');
});

test('header menus have localized labels, real destinations and valid inquiry subjects', async () => {
 const { navigation, inquiryLabel } = await import('../src/navigation-content.js');
 const giving = await readFile(new URL('../src/GivingPortal.jsx',import.meta.url),'utf8');
 const calendar = await readFile(new URL('../src/PeriodicSadaqah.jsx',import.meta.url),'utf8');
 for (const { columns } of navigation) {
  for (const [heading, links] of columns.flat()) {
   for (const [en, so, ar, href] of heading ? [heading,...links] : links) {
    assert.ok(en && so && ar);
    if (!href.startsWith('/')) {
     assert.equal(new URL(href).protocol,'https:');
     continue;
    }
    const {pathname,searchParams,hash} = new URL(href,'https://somalicharity1.org');
    assert.notEqual(resolveRoute(pathname).id,'not-found',href);
    if (searchParams.has('topic')) assert.equal(inquiryLabel(searchParams.get('topic'),'ar'),ar);
    if (pathname==='/deeq' && hash && hash!=='#giving') assert.ok((giving+calendar).includes(hash.slice(1)),href);
   }
  }
 }
 assert.equal(inquiryLabel('unknown','en'),undefined);
});
