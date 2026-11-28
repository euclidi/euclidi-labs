import {DrivenPlate,plateField} from './driven-plate.mjs';

const rate=48000;
function run(fn,seconds=.7,anti=false){const s=new DrivenPlate(rate,anti?2:1);for(let i=0;i<seconds*rate;i+=480){const l=Float32Array.from({length:480},(_,j)=>fn((i+j)/rate));s.feed(l,anti?l.map(x=>-x):null);}return s;}
const hz=new DrivenPlate(rate).modes[0].hz,other=new DrivenPlate(rate).modes.find(m=>m.n===2&&m.m===3).hz;
const silence=run(()=>0).snapshot(),a=run(t=>.5*Math.sin(2*Math.PI*hz*t)).snapshot(),b=run(t=>.25*Math.sin(2*Math.PI*hz*t)).snapshot(),c=run(t=>.5*Math.sin(2*Math.PI*other*t)).snapshot(),mix=run(t=>.3*Math.sin(2*Math.PI*hz*t)+.3*Math.sin(2*Math.PI*other*t)).snapshot(),anti=run(t=>.5*Math.sin(2*Math.PI*hz*t),.7,true).snapshot();
const top=s=>s.modes.reduce((a,b)=>a.rms>b.rms?a:b),field=plateField(mix),first=mix.modes[0],second=mix.modes.find(m=>m.n===2&&m.m===3);
const metrics={fundamentalHz:hz,secondHz:other,modes:a.modes.length,silence:silence.displacementRms,linearRatio:a.displacementRms/b.displacementRms,peak1:top(a).hz,peak2:top(c).hz,mixed1:first.rms,mixed2:second.rms,stereoRatio:anti.displacementRms/a.displacementRms,fieldMax:field.max};
if(!(silence.displacementRms===0&&Math.abs(metrics.linearRatio-2)<1e-8&&Math.abs(metrics.peak1-hz)<1e-6&&Math.abs(metrics.peak2-other)<1e-6&&first.rms>1e-7&&second.rms>1e-8&&Math.abs(metrics.stereoRatio-1)<1e-8&&field.max>0&&field.height.every(Number.isFinite)))throw Error(JSON.stringify(metrics));
const tail=run(t=>.5*Math.sin(2*Math.PI*hz*t)),before=tail.snapshot().displacementRms;for(let i=0;i<100;i++)tail.feed(new Float32Array(480));if(!(tail.snapshot().displacementRms<before*.01))throw Error('ringdown failed');

console.log('PASS',metrics);
