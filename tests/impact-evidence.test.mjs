import test from 'node:test';
import assert from 'node:assert/strict';
import {impactMetrics,impactNotes,donorQuestions} from '../src/impact-evidence.js';
import {english} from '../src/english.js';
import {resolveRoute} from '../src/routes.js';
test('reported impact uses distinct source units, not a combined total',()=>{
 assert.deepEqual(impactMetrics.map(x=>x.value),['148,000+','544,000+','75,600+','40']);
 assert.equal(new Set(impactMetrics.map(x=>x.label)).size,4);
 for(const item of impactMetrics){assert.ok(english[item.label]);assert.ok(english[item.scope]);assert.notEqual(resolveRoute(item.href).id,'not-found');}
 assert.equal(impactNotes.length,2);for(const note of impactNotes)assert.ok(english[note]);
});
test('donor questions are bilingual and link only to existing public routes',()=>{
 assert.equal(donorQuestions.length,8);
 for(const [q,a,href,label] of donorQuestions){assert.ok(english[q]);assert.ok(english[a]);if(href){assert.ok(english[label]);assert.notEqual(resolveRoute(href).id,'not-found');}}
});
