import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeSubscription,normalizeDraft,subscriptionConfig,doiPayload,allowedOrigin,staffEnabled} from '../server/sco-services.js';
test('subscription requires explicit consent, valid email, language and selected topics',()=>{
 const valid={email:' TEST@example.com ',language:'so',preferences:['monthly','monthly','impact'],consent:true};
 assert.deepEqual(normalizeSubscription(valid),{email:'test@example.com',language:'so',preferences:['monthly','impact']});
 for(const invalid of [{...valid,consent:false},{...valid,email:'bad'},{...valid,language:'xx'},{...valid,preferences:[]},{...valid,preferences:['other']}])assert.equal(normalizeSubscription(invalid),null);
});
test('both integrations fail closed with no configuration',()=>{
 assert.equal(subscriptionConfig({}),null);assert.equal(staffEnabled({}),false);
 assert.equal(allowedOrigin('https://evil.example',{SCO_PUBLIC_ORIGIN:'https://somalicharity1.org'}),false);
 assert.equal(allowedOrigin('https://somalicharity1.org',{SCO_PUBLIC_ORIGIN:'https://somalicharity1.org'}),true);
});
test('DOI request contains only selected localized audience IDs',()=>{
 const cfg={lists:{so:{monthly:5,impact:8},en:{monthly:1}},templates:{so:12},origin:'https://somalicharity1.org'};
 assert.deepEqual(doiPayload({email:'a@example.com',language:'so',preferences:['monthly','impact']},cfg),{email:'a@example.com',includeListIds:[5,8],templateId:12,redirectionUrl:'https://somalicharity1.org/#supporters'});
});
test('draft validation rejects missing content, unexpected audiences and overlong values',()=>{
 const d={title:' Test ',message:'Body',audience:'monthly',language:'en'};
 assert.deepEqual(normalizeDraft(d),{title:'Test',message:'Body',audience:'monthly',language:'en'});
 assert.equal(normalizeDraft({...d,audience:'all'}),null);
 assert.equal(normalizeDraft({...d,message:' '}),null);
 assert.equal(normalizeDraft({...d,title:'a'.repeat(141)}),null);
});
