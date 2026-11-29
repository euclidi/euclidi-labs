import assert from 'node:assert/strict';import {catalog,engines,styles} from './catalog.mjs';assert.equal(catalog.length,74);assert.equal(new Set(catalog.map(x=>x.id)).size,74);assert.equal(styles.length,15);for(const x of catalog)for(const v of x.variants)assert(engines.some(e=>e[0]===v.engine));assert.equal(catalog.filter(x=>x.variants.length).length,58);assert.equal(catalog.find(x=>x.title==='Material gallery').variants.length,3);console.log('PASS registry integrity');
assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='experiments').length,12);

assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='audio-lab').length,8);

assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='gameplay').length,10);
assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='autonomy').length,10);

assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='playcanvas').length,2);

import {core,scene} from './arcade.mjs';
assert.equal(catalog.filter(x=>x.group==='Reference games').length,2);
assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='arcade').length,11);
const a=core('snake'),b=core('snake');assert.deepEqual(a.s.food,b.s.food);a.input(2);a.step();assert.equal(a.s.snake[0].x,12);a.s.food={x:13,y:9};a.step();assert.equal(a.s.snake.length,5);assert.equal(a.s.score,10);for(let i=0;i<30;i++)a.step();assert.equal(a.s.phase,'lost');a.reset();assert.equal(a.s.phase,'ready');assert.equal(a.s.score,0);
const m=core('maze');assert([...m.s.pellets,...m.s.powers].every(k=>m.distance(m.s.player,{x:k%m.s.W,y:Math.floor(k/m.s.W)})<10000));assert(m.s.ghosts.every(g=>m.valid(g)));m.input(2);m.step();assert.equal(m.s.score,10);m.reset();assert.equal(m.s.lives,3);
for(const mode of ['snake','maze']){let n=0;scene(core(mode).s,(x,y,w,h,c)=>{assert([x,y,w,h].every(Number.isFinite));assert(/^#[0-9a-f]{6}$/i.test(c));n++},100);assert(n>100)}
console.log('PASS matched arcade rules and scene commands');

import {arcadeStyles,styleColor} from './arcade.mjs';
assert.equal(arcadeStyles.length,5);for(const mode of ['snake','maze'])for(const style of arcadeStyles)scene(core(mode).s,(x,y,w,h,c)=>assert(/^#[0-9a-f]{6}$/i.test(styleColor(c,style))),100);

import {wasmSnake} from './snake-wasm.mjs';import {solveIK,cave} from './native-lab.mjs';
const cw=await wasmSnake(),js=core('snake');assert.deepEqual(cw.s.food,js.s.food);
for(const d of [2,0,0,3,3,2,2,1,1,0,0]){cw.input(d);js.input(d);cw.step();js.step();assert.deepEqual(cw.s.snake,js.s.snake);assert.equal(cw.s.phase,js.s.phase);assert.equal(cw.s.score,js.s.score)}
for(let i=0;i<100;i++){const r=solveIK({x:0,y:0},{x:Math.sin(i)*150,y:Math.cos(i)*150},100,80,i%2?1:-1);assert(Math.abs(Math.hypot(r.joint.x,r.joint.y)-100)<1e-7);assert(Math.abs(Math.hypot(r.tip.x-r.joint.x,r.tip.y-r.joint.y)-80)<1e-7)}
for(let seed=1;seed<=20;seed++){const m=cave(seed),q=[m.cells.indexOf(0)],seen=new Set(q);assert(m.open>0);for(let i=0;i<q.length;i++)for(const k of [q[i]-1,q[i]+1,q[i]-m.W,q[i]+m.W])if(!m.cells[k]&&!seen.has(k)){seen.add(k);q.push(k)}assert.equal(q.length,m.open)}
console.log('PASS C/WASM parity sample, IK fixed lengths, cave connectivity');

import {seedParticles,cpuStep} from './particle-compute.mjs';
assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='particle-compute').length,4);
const initial=seedParticles(15000),particles=seedParticles(15000);assert.deepEqual(initial,particles);
for(let k=0;k<300;k++)cpuStep(particles,1/60,Math.sin(k*.02),Math.cos(k*.02));assert(particles.every((v,i)=>Number.isFinite(v)&&(i%4>=2||Math.abs(v)<=1.000001)));
const boundary=new Float32Array([.999,0,2,0]);cpuStep(boundary,.1,1,0);assert.equal(boundary[0],1);assert(boundary[2]<0);
console.log('PASS seeded CPU particle state and boundaries');
