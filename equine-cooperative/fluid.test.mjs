import assert from 'node:assert/strict';
import {tubeFlow,advanceTank,waveStep} from './fluid.mjs';
const water=tubeFlow(1),thick=tubeFlow(1000);
assert.ok(Math.abs(water.rate-1.9301945263655693)<1e-12);
assert.ok(Math.abs(water.rate/thick.rate-1000)<1e-9);
assert.ok(water.reynolds<2300);
assert.equal(tubeFlow(1,0).rate,0);
assert.throws(()=>tubeFlow(0),RangeError);
assert.throws(()=>tubeFlow(1,-1),RangeError);
let remaining=100,received=0;
for(let i=0;i<10000;i++){const s=advanceTank(remaining,100,water.rate,.016);remaining=s.remaining;received=s.received;assert.ok(Math.abs(remaining+received-100)<1e-9);assert.ok(remaining>=0&&received<=100);}
assert.equal(remaining,0);assert.equal(received,100);
const n=17,h=new Float64Array(n*n),v=new Float64Array(n*n);h[8*n+8]=.01;
for(let i=0;i<180;i++)waveStep(h,v,n,.05,1/120,.4,3);
assert.ok(h.every(Number.isFinite));assert.ok(Math.max(...h.map(Math.abs))<.01);
assert.throws(()=>waveStep(h,v,n,.05,1,.4,3),RangeError);
console.log('PASS: fluid model numerical checks');
