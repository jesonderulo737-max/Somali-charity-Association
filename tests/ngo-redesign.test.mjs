import test from 'node:test';
import assert from 'node:assert/strict';
import {access,readFile} from 'node:fs/promises';
import {projectAreas,institutionPages,reportPages,areaPath,institutionPath,reportPath} from '../src/ngo-content.js';
import {resolveRoute} from '../src/routes.js';
import {givingPrograms} from '../src/donations.js';
import {english} from '../src/english.js';
import {arabic} from '../src/arabic.js';
test('all new project routes use original images and valid existing donation causes',async()=>{
 assert.equal(projectAreas.length,6);
 for(const p of projectAreas){assert.equal(resolveRoute(areaPath(p.slug)).id,'project-detail');assert.ok(givingPrograms.some(x=>x.name===p.program));await access(new URL('../public'+p.image,import.meta.url));assert.ok(english[p.title]&&arabic[p.title]);for(const [,href]of p.links){if(href.startsWith('/'))assert.notEqual(resolveRoute(href).id,'not-found');}}
});
test('institutional and report sections resolve, and initial Arabic labels exist',()=>{
 for(const [pages,path,id]of [[institutionPages,institutionPath,'institution-detail'],[reportPages,reportPath,'report-detail']])for(const p of pages){assert.equal(resolveRoute(path(p.slug)).id,id);assert.ok(english[p.title]&&arabic[p.title]);}
});
test('Arabic is public preview only; existing backend continues using English/Somali',async()=>{
 const language=await readFile(new URL('../src/Language.jsx',import.meta.url),'utf8');
 assert.match(language,/document.documentElement.dir=locale==='ar'\?'rtl':'ltr'/);
 assert.match(language,/const language=locale==='so'\?'so':'en'/);
 const main=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8');
 assert.match(main,/allowArabic=\{page!=='\/staff'&&page!=='\/supporter'\}/);
});
