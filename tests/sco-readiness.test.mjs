import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/sco.js';
import {readFile} from 'node:fs/promises';
function response(){return {headers:{},setHeader(k,v){this.headers[k]=v;},status(n){this.statusCode=n;return this;},json(body){this.body=body;return this;}};}
test('Unconfigured optional CMS explicitly returns static mode and never accepts reminder writes',async()=>{
 const previous=process.env.SCO_APP_ENV;
 try{
  delete process.env.SCO_APP_ENV;
  const status=response();await handler({method:'GET',query:{},headers:{}},status);
  assert.equal(status.statusCode,200);assert.equal(status.body.sadaqahReminders,false);
  assert.equal(status.body.publishedContent,false);assert.equal(status.body.subscriptions,false);
  const data=response();await handler({method:'GET',query:{action:'content'},headers:{}},data);
  assert.equal(data.statusCode,200);assert.equal(data.body.source,'static');assert.equal(data.body.contentAvailable,false);
  for(const key of ['news','projects','media','settings'])assert.deepEqual(data.body[key],[]);
  const write=response();await handler({method:'POST',query:{},headers:{},body:{action:'request-sadaqah-reminder'}},write);
  assert.equal(write.statusCode,503);assert.equal(write.body.error,'unavailable');
 }finally{if(previous===undefined)delete process.env.SCO_APP_ENV;else process.env.SCO_APP_ENV=previous;}
});
test('Sadaqah UI only submits after positive API readiness and keeps manual donation',async()=>{
 const source=await readFile(new URL('../src/PeriodicSadaqah.jsx',import.meta.url),'utf8');
 assert.match(source,/data\?\.sadaqahReminders===true/);
 assert.match(source,/if\(!remindersReady\|\|!schedule\)return/);
 assert.ok(source.includes('onProgramDonate'));
});
