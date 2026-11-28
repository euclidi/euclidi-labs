import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 const page=await browser.newPage({viewport:{width:960,height:640},reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8123/acoustica/?lab=1');
 const result=await page.evaluate(async()=>{
  const {CreativeRenderer}=await import('./creative-renderer.js');
  const {MotionResponse}=await import('./creative-response.mjs');const {DrivenPlate,plateField}=await import('./driven-plate.mjs');
  const {FastFeatures}=await import('./fast-features.mjs');
  const c=document.createElement('canvas'),o=document.createElement('canvas');c.style.width='256px';c.style.height='192px';o.style.width='256px';o.style.height='192px';document.body.append(c,o);
  const engine=new CreativeRenderer(c,o);engine.resize(256,192,1);
  const rate=48000,mapper=new MotionResponse(),extractor=new FastFeatures(rate);
  let signal;
  for(let i=0;i<rate*.4;i+=240){const l=Float32Array.from({length:240},(_,j)=>.48*Math.sin((i+j)*2*Math.PI*55/rate)+.08*Math.sin((i+j)*2*Math.PI*880/rate));extractor.feed(l,l,i,f=>{mapper.feed(f);signal=mapper.sample(true);});}
  const tone=Float32Array.from({length:1024},(_,i)=>.48*Math.sin(i*2*Math.PI*55/rate)+.08*Math.sin(i*2*Math.PI*880/rate)),silent=new Float32Array(1024);
  const driven=new DrivenPlate(rate,2);for(let i=0;i<rate*.5;i+=480){let l=Float32Array.from({length:480},(_,j)=>.48*Math.sin((i+j)*2*Math.PI*driven.modes[0].hz/rate)+.08*Math.sin((i+j)*2*Math.PI*880/rate));driven.feed(l,l);}const field=plateField(driven.snapshot());
  const quiet={level:0,rawLevel:0,bass:0,hit:0,texture:0,bands:Array(8).fill(0),spectrum:Array(96).fill(0),plateMode:null,response:'Adaptive'};
  const loud={...signal,hit:.8,spectrum:Array.from({length:96},(_,i)=>i<28?.86:i<58?.22:.07),plateField:field,response:'Adaptive'};
  const config={motion:'Natural'},sample=document.createElement('canvas');sample.width=256;sample.height=192;let g=sample.getContext('2d',{willReadFrequently:true}),out=[];
  function pixels(id,f,wave){engine.reset(id);engine.setWave(wave,wave);for(let j=0;j<12;j++)engine.render(1/60,f,config);g.drawImage(id>=40&&id<50?o:c,0,0,256,192);return g.getImageData(0,0,256,192).data;}
  for(const id of [0,1,2,6,10,11,17,20,21,23,28,30,31,38,40,42,44,46,48,50,52,55,56,59]){
   let a=pixels(id,quiet,silent),b=pixels(id,loud,tone),changed=0,union=0,total=0;
   for(let i=0;i<a.length;i+=4){let d=(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/3;let bright=Math.max(a[i],a[i+1],a[i+2],b[i],b[i+1],b[i+2]);if(bright>18){union++;total+=d;if(d>12)changed++;}}
   out.push({id,changed:union?changed/union:0,mean:union?total/union:0});
  }
  engine.dispose();c.remove();o.remove();return {bass:signal.bass,results:out};
 });
 console.log('Rendered silence vs driven PCM audit',JSON.stringify(result));
 assert.ok(result.bass>.8);
 for(const id of [0,10,20,30,40,52]){const r=result.results.find(x=>x.id===id);assert.ok(r.changed>.06&&r.mean>2.5,'Insufficient rendered contrast for scene '+id+': '+JSON.stringify(r));}
 // Check opening's full nominal duration and all three control surfaces at a narrow viewport.
 const mobile=await browser.newPage({viewport:{width:320,height:640},reducedMotion:'no-preference'});
 await mobile.goto('http://127.0.0.1:8123/acoustica/?scene=0');
 await mobile.locator('#ce-opening').waitFor({state:'visible'});
 await mobile.waitForTimeout(1400);assert.ok(await mobile.locator('#ce-opening').isVisible());
 await mobile.locator('#ce-skip').click();await mobile.waitForFunction(()=>__acousticaCreative?.ready,{},{timeout:30000});
 for(const id of ['ce-explore','ce-style','ce-input','ce-science']){
  await mobile.locator('#'+id).click();const overflow=await mobile.locator('#ce-dock').evaluate(x=>x.scrollWidth>x.clientWidth+2);assert.equal(overflow,false);
  await mobile.locator('#ce-panel button[aria-label="Close panel"]').click();
 }
 console.log('PASS: six family contrast gates, 24 scene diagnostic comparisons, opening hold and narrow HUD');
}finally{await browser.close()}
