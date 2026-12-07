import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('Zakat resources use genuine local icons and exact lecture thumbnails with click-to-play',async()=>{
 const jsx=await read('src/Zakat.jsx'),css=await read('src/zakat.css'),config=JSON.parse(await read('vercel.json'));
 for(const id of ['yTgWMrpxbZ0','dpkr--h-roE','0OUMDdOAhyA'])assert.ok(jsx.includes(id));
 for(const icon of ['currency-usd','gold','cow','chart-line','book-open-variant','play-circle']){
  const svg=await read('public/icons/zakat/mdi-'+icon+'.svg');
  assert.ok(svg.includes('id="mdi-'+icon+'"'));
  assert.ok(svg.includes('viewBox="0 0 24 24"'));
 }
 assert.match(jsx,/data-icon="book"/);
 assert.ok(jsx.includes('https://i.ytimg.com/vi/'));
 assert.ok(jsx.includes('https://www.youtube-nocookie.com/embed/'));
 assert.match(css,/\.zk-video-frame\{[^}]*aspect-ratio:16\/9/);
 const csp=config.headers[0].headers.find(item=>item.key==='Content-Security-Policy').value;
 assert.match(csp,/img-src 'self' data: https:\/\/i\.ytimg\.com https:\/\/d1\.islamhouse\.com;/);
});
