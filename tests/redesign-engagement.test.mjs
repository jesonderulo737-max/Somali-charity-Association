import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {english} from '../src/english.js';

test('homepage offers existing sponsorship, service map and activity paths in both languages', async () => {
 const home = await readFile(new URL('../src/Home.jsx',import.meta.url),'utf8');
 for (const route of ['/kafaala-qaadka','/nagu-saabsan#goobaha','/hawlaha']) assert.ok(home.includes(route));
 for (const label of ['Eeg fursadaha kafaala-qaadka →','Eeg khariidadda →','Eeg waxqabadka →']) {
  assert.ok(home.includes(label)); assert.ok(english[label]);
 }
});
test('credits remain discoverable through a native map disclosure', async () => {
 const map = await readFile(new URL('../src/ServiceAreas.jsx',import.meta.url),'utf8');
 const credits = map.match(/<figcaption className="service-credits">([\s\S]*?)<\/figcaption>/)?.[1] ?? '';
 assert.match(credits, /<details>\s*<summary>/);
 for (const source of ['geoboundaries.org','geonames.org','faoswalim.org']) assert.ok(credits.includes(source));
});
