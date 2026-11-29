import assert from 'node:assert/strict';import {catalog,engines,styles} from './catalog.mjs';assert.equal(catalog.length,74);assert.equal(new Set(catalog.map(x=>x.id)).size,74);assert.equal(styles.length,15);for(const x of catalog)for(const v of x.variants)assert(engines.some(e=>e[0]===v.engine));assert.equal(catalog.filter(x=>x.variants.length).length,55);assert.equal(catalog.find(x=>x.title==='Material gallery').variants.length,3);console.log('PASS registry integrity');
assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='experiments').length,12);

assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='audio-lab').length,8);

assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='gameplay').length,10);
assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='autonomy').length,10);

assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='playcanvas').length,2);

import {core,scene} from './arcade.mjs';
assert.equal(catalog.filter(x=>x.group==='Reference games').length,2);
assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='arcade').length,10);
const a=core('snake'),b=core('snake');assert.deepEqual(a.s.food,b.s.food);a.input(2);a.step();assert.equal(a.s.snake[0].x,12);a.s.food={x:13,y:9};a.step();assert.equal(a.s.snake.length,5);assert.equal(a.s.score,10);for(let i=0;i<30;i++)a.step();assert.equal(a.s.phase,'lost');a.reset();assert.equal(a.s.phase,'ready');assert.equal(a.s.score,0);
const m=core('maze');assert([...m.s.pellets,...m.s.powers].every(k=>m.distance(m.s.player,{x:k%m.s.W,y:Math.floor(k/m.s.W)})<10000));assert(m.s.ghosts.every(g=>m.valid(g)));m.input(2);m.step();assert.equal(m.s.score,10);m.reset();assert.equal(m.s.lives,3);
for(const mode of ['snake','maze']){let n=0;scene(core(mode).s,(x,y,w,h,c)=>{assert([x,y,w,h].every(Number.isFinite));assert(/^#[0-9a-f]{6}$/i.test(c));n++},100);assert(n>100)}
console.log('PASS matched arcade rules and scene commands');

import {arcadeStyles,styleColor} from './arcade.mjs';
assert.equal(arcadeStyles.length,5);for(const mode of ['snake','maze'])for(const style of arcadeStyles)scene(core(mode).s,(x,y,w,h,c)=>assert(/^#[0-9a-f]{6}$/i.test(styleColor(c,style))),100);
