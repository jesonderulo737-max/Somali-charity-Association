import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {resolveRoute} from '../src/routes.js';
import {slides} from '../src/hero-content.js';
import {gedo, mapPoint, serviceTowns} from '../src/service-areas.js';

test('mosque slides distinguish the new building, prayer hall and ablution area',()=>{
 const exterior=slides.find(s=>s.id==='mosque-exterior'),interior=slides.find(s=>s.id==='mosque-interior'),ablution=slides.find(s=>s.id==='mosque-ablution');
 assert.equal(exterior.title,'Masjidka cusub');assert.match(exterior.description,/lagu dhisay deeqihiinna iyo sadaqadiinna/);
 assert.equal(interior.title,'Gudaha masjidka');assert.match(interior.description,/salaadda lagu tukadaa/);
 assert.equal(ablution.title,'Qaybta weysada ee masjidka');assert.match(ablution.description,/lagu weysaystaa/);
 for(const item of [exterior,interior,ablution]){assert.equal(item.figure,undefined);assert.doesNotMatch(item.title,/Goobo adeeg|Goobo ay/);}
});

test('news articles have real local images, unique identities and safe optional sources',async()=>{
 const items=JSON.parse(await readFile(new URL('../src/news.json',import.meta.url),'utf8'));
 assert.ok(items.some(item=>item.id==='new-orphanage-building'));assert.equal(new Set(items.map(n=>n.id)).size,items.length);
 for(const item of items){for(const key of ['title','summary','alt','category','context','sourceNote'])assert.ok(item[key]?.trim(),item.id+' '+key);assert.ok(item.body.length>=2);await access(new URL('../public'+item.image,import.meta.url));if(item.link){if(item.link.startsWith('https:'))assert.match(item.link,/^https:\/\//);else assert.notEqual(resolveRoute(item.link).id,'not-found');}assert.equal(item.publishedAt,undefined);}
 assert.match(items.find(n=>n.id==='ramadan-iftar').body.join(' '),/75,600 waa qaybihii cuntada iyo afurka la bixiyey/);
});

test('old project and donation labels do not return to the visible source',async()=>{
 for(const file of ['App.jsx','GivingPortal.jsx','Campaigns.jsx','Donations.jsx','About.jsx','News.jsx','SiteNavigation.jsx','SiteHeader.jsx','hero-content.js','localization.js'])assert.doesNotMatch(await readFile(new URL('../src/'+file,import.meta.url),'utf8'),/Barnaamijyada|barnaamijyada|Deeq bixi|deeq bixi/);
 const app=await readFile(new URL('../src/App.jsx',import.meta.url),'utf8');assert.match(app,/<About page\/>/);assert.match(app,/<News page\/>/);assert.match(await readFile(new URL('../src/SiteHeader.jsx',import.meta.url),'utf8'),/Sadaqa bixi/);
});

test('service areas include all requested towns and Gedo, with Jigjiga in Ethiopia',()=>{
 const expected=['Mogadishu','Baidoa','Bosaso','Marko','Barawe','Bardhere','Hargeisa','Berbera','Burco','Borama','Jigjiga','Garbaharey','Ceelwaaq','Cabudwaaq','Dhuuso Mareeb','Luuq','Doolow','Beled Xaawo','Buurdhuubo','Balanbale','Lascanod'];
 assert.deepEqual(serviceTowns.map(town=>town.en).sort(),expected.sort());
 assert.equal(gedo.en,'Gedo region');
 assert.equal(serviceTowns.filter(town=>town.group==='gedo').length,7);
 assert.deepEqual(serviceTowns.filter(town=>town.group==='ethiopia').map(town=>town.en),['Jigjiga']);
 for(const {id,latitude,longitude} of serviceTowns){
  const [x,y]=mapPoint(latitude,longitude);
  assert.ok(x>0&&x<565&&y>0&&y<600,id+' appears inside the map');
 }
});
