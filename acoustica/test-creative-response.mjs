import {MotionResponse,PlateTracker} from './creative-response.mjs';
import {FastFeatures} from './fast-features.mjs';
const rate=48000,R=new MotionResponse(),P=new PlateTracker(),A=new FastFeatures(rate),low=[],high=[];
let observations=0;
for(let i=0;i<rate*5;i+=240){let cycle=Math.floor(i/(rate*.2))%2,amp=cycle?.48:.004;let l=Float32Array.from({length:240},(_,j)=>amp*Math.sin((i+j)*2*Math.PI*55/rate));A.feed(l,l,i,f=>{R.feed(f);const v=R.sample(true);if(Math.floor(i/(rate*.2))>2&&i%(rate*.2)>rate*.16)(cycle?high:low).push(v.bass);P.observe({hz:440+(observations++%7-3)*.25,amp},f.frame,rate)})}
const held=P.mode,initial=P.switches;
for(let i=1001;i<1041;i++)P.observe({hz:1000,amp:.5},i*240,rate);const shortHeld=P.mode===held;
for(let i=1041;i<1201;i++)P.observe({hz:1000,amp:.5},i*240,rate);
const results={highMean:high.reduce((a,b)=>a+b,0)/high.length,lowMean:low.reduce((a,b)=>a+b,0)/low.length,steadySwitches:initial,shortHeld,changed:P.mode!==held,silence:R.sample(false).bass===0};
if(!(results.highMean>.8&&results.lowMean<.45&&results.highMean-results.lowMean>.4&&initial===1&&shortHeld&&results.changed&&results.silence))throw Error(JSON.stringify(results));

console.log('PASS',results);
