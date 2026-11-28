import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code=fs.readFileSync(new URL('./studio-dsp.js',import.meta.url),'utf8');
let messages=[];
const context=vm.createContext({postMessage:m=>messages.push(m),onmessage:null});
vm.runInContext(code,context);
const rate=48000,db=x=>20*Math.log10(x);
function testSignal({f,amp,stereo=false,gen=1}){
 messages=[];
 for(let frame=0;frame<76800;frame+=1024){
 const l=Float32Array.from({length:1024},(_,i)=>amp*Math.sin(2*Math.PI*f*(frame+i)/rate));
 context.onmessage({data:{type:'samples',gen,rate,frame,channels:stereo?2:1,l,r:stereo?l.map(x=>-x):null}});
 }
 const m=messages.filter(x=>x.type==='analysis').at(-1);
 assert.ok(m?.bassDf>0);return m;
}
for(const [f,level,gen] of [[46.875,-100,1],[23.4375,-110,2]]){
 const m=testSignal({f,amp:10**(level/20),gen,stereo:true});
 assert.ok(Math.abs(m.dominant-f)<m.bassDf);
 assert.ok(Math.abs(m.bass[Math.round(f/m.bassDf)]-level)<.01);
 assert.ok(Math.abs(m.corr+1)<1e-7);
 assert.ok(Math.abs(m.rms-(level-3.0103))<1);
 assert.ok(m.groups[0]>level-5);
}
const silent=testSignal({f:440,amp:0,gen:3});assert.equal(silent.rms,-Infinity);assert.equal(silent.dominant,0);assert.ok(silent.bands.every(x=>x===-Infinity));
const loud=testSignal({f:750,amp:.5,gen:4});assert.ok(Math.abs(loud.dominant-750)<loud.bassDf);assert.ok(Math.abs(loud.spectrum[64]-db(.5))<.01);
console.log('Visualizer DSP: quiet bass, stereo phase, silence and coherent amplitude fixtures passed.');
