import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import news from '../src/news.json' with {type:'json'};
import {orphanageSlides} from '../src/orphanage-content.js';
import handler,{thumbnailSources} from '../api/zakat-thumbnail.js';
test('Orphanage news uses existing original building photos',async()=>{
 const article=news.find(n=>n.id==='new-orphanage-building');
 assert.equal(article.image,orphanageSlides[0].image);
 assert.equal(article.gallery,'orphanage');
 for(const photo of orphanageSlides)await access(new URL('../public'+photo.image,import.meta.url));
});
test('Thumbnail proxy restricts IDs and only serves allowed publisher images',async()=>{
 assert.equal(Object.keys(thumbnailSources).length,3);
 const res={setHeader(){},status(n){this.code=n;return this;},end(){return this;}};
 await handler({method:'GET',query:{id:'https://evil.example/'}},res);assert.equal(res.code,404);
 await handler({method:'POST',query:{id:'yTgWMrpxbZ0'}},res);assert.equal(res.code,405);
 const jsx=await readFile(new URL('../src/Zakat.jsx',import.meta.url),'utf8');
 assert.match(jsx,/\/api\/zakat-thumbnail\?id=/);
});
