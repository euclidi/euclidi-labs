import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';
const code=fs.readFileSync(new URL('./creative-spectrum.js',import.meta.url),'utf8'),rate=48000;
function run(lane,fn,gen,n=76800,stereo=false){let messages=[];const c=vm.createContext({postMessage:m=>messages.push(m),onmessage:null});vm.runInContext(code,c);for(let frame=0;frame<n;frame+=1024){let l=Float32Array.from({length:1024},(_,i)=>fn(frame+i));c.onmessage({data:{type:'samples',lane,gen,rate,channels:stereo?2:1,frame,l,r:stereo?l.map(x=>-x):null}});}return messages.filter(m=>m.type==='spectrum');}
let fast=run('fast',i=>.5*Math.sin(2*Math.PI*750*i/rate),1);assert.ok(fast.length>60);assert.ok(fast.slice(1).every((m,i)=>m.frame-fast[i].frame<=1024));assert.equal(fast.at(-1).bands.length,96);assert.equal(fast.at(-1).window,4096);
let slow=run('precision',i=>1e-5*Math.sin(2*Math.PI*46.875*i/rate)+.5*Math.sin(2*Math.PI*1000*i/rate),2,76800,true).at(-1);assert.ok(slow);assert.equal(slow.window,65536);assert.ok(Math.abs(slow.narrow[Math.round(46.875/slow.df)]+100)<.1);
let quiet=run('precision',i=>10**(-110/20)*Math.sin(2*Math.PI*23.4375*i/rate),3).at(-1);assert.ok(Math.abs(quiet.narrow[Math.round(23.4375/quiet.df)]+110)<.01);
let silence=run('fast',()=>0,4,8192).at(-1);assert.ok(silence.bands.every(x=>x===-Infinity));
console.log('PASS: fast 96-band lane, precision quiet mixed tone, -110 dBFS tone, silence');
