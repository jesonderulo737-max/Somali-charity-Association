import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {scrollFraction,revealDelay,installSiteMotion} from '../src/site-motion.js';
test('scroll progress clamps safely and reveal stagger stays short',()=>{
 assert.equal(scrollFraction(0,1000,500),0);
 assert.equal(scrollFraction(250,1000,500),.5);
 assert.equal(scrollFraction(900,1000,500),1);
 assert.equal(scrollFraction(-50,1000,500),0);
 assert.equal(scrollFraction(20,500,500),0);
 assert.deepEqual([0,1,2,3,10].map(revealDelay),[0,65,130,195,195]);
});
test('reduced motion and unsupported observers leave content visible',()=>{
 let observed=0;
 const listeners=new Map();
 const browser={document:{documentElement:{scrollHeight:1000}},innerHeight:500,scrollY:250,
 matchMedia:()=>({matches:true,addEventListener(){},removeEventListener(){}}),
 addEventListener:(name,fn)=>listeners.set(name,fn),removeEventListener:name=>listeners.delete(name),
 IntersectionObserver:class{constructor(){observed++;}},
 };
 const root={addEventListener(){},removeEventListener(){},querySelectorAll(){throw Error('should not scan');}};
 const progress={style:{}};
 const dispose=installSiteMotion(root,progress,browser);
 assert.equal(observed,0);assert.equal(progress.style.transform,'scaleX(0.5)');
 dispose();assert.equal(listeners.size,0);
});
test('only offscreen elements reveal once; cleanup removes animation classes',()=>{
 const observed=[],removed=[],classes=new Set(),style=new Map();
 let callback,disconnected=false;
 const below={getBoundingClientRect:()=>({top:650}),contains:()=>false,
 classList:{add:v=>classes.add(v),remove:v=>classes.delete(v)},
 style:{setProperty:(k,v)=>style.set(k,v),removeProperty:k=>style.delete(k)}};
 const above={getBoundingClientRect:()=>({top:100})};
 const browser={document:{documentElement:{scrollHeight:1000},activeElement:null},innerHeight:500,scrollY:0,
 matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){}}),
 addEventListener(){},removeEventListener(){},
 IntersectionObserver:class{constructor(cb){callback=cb;} observe(el){observed.push(el);} unobserve(el){removed.push(el);} disconnect(){disconnected=true;}}};
 const root={addEventListener(){},removeEventListener(){},querySelectorAll:()=>[above,below]};
 const dispose=installSiteMotion(root,null,browser);
 assert.deepEqual(observed,[below]);
 callback([{isIntersecting:true,target:below}]);
 assert.deepEqual(removed,[below]);assert.ok(classes.has('sco-reveal-in'));
 dispose();assert.ok(disconnected);assert.equal(classes.size,0);assert.equal(style.size,0);
});
test('motion styles use reduced-motion safeguards, and the app imports the feature',async()=>{
 const css=await readFile(new URL('../src/site-motion.css',import.meta.url),'utf8');
 const app=await readFile(new URL('../src/App.jsx',import.meta.url),'utf8');
 const main=await readFile(new URL('../src/main.jsx',import.meta.url),'utf8');
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/\.sco-reveal-in:focus-within/);
 assert.match(app,/installSiteMotion/);assert.match(main,/site-motion\.css/);
});
