// Run from repo root with a locally installed Playwright and Chromium.
// Serves the actual committed adapter, not a substitute shader.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('./particle-compute.mjs',import.meta.url));
const server=createServer((req,res)=>{if(req.url==='/particle-compute.mjs'){res.setHeader('Content-Type','text/javascript');res.end(source)}else{res.setHeader('Content-Type','text/html');res.end('<!doctype html><div id="stage" style="width:640px;height:480px"></div>')}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
try{
 browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
 const page=await browser.newPage();await page.goto('http://127.0.0.1:'+server.address().port);
 const result=await page.evaluate(async()=>{const {seedParticles,cpuStep,makeGPU,mount}=await import('/particle-compute.mjs');const a=seedParticles(1000),c=document.createElement('canvas'),gl=c.getContext('webgl2');if(!gl)throw Error('WebGL2 unavailable');const gpu=makeGPU(gl,a);for(let i=0;i<120;i++){gpu.step(1/60,.15,-.2);cpuStep(a,1/60,.15,-.2)}gpu.draw(3);const actual=gpu.read(),error=Math.max(...a.map((v,i)=>Math.abs(v-actual[i]))),glError=gl.getError();gpu.dispose();const host=document.getElementById('stage');const cpu=await mount(host,{engine:'canvas2d',count:10});await new Promise(r=>setTimeout(r,100));const cpuMetrics=cpu.metrics();cpu.dispose();const g=await mount(host,{engine:'webgl2',count:10});await new Promise(r=>setTimeout(r,100));const gpuMetrics=g.metrics();g.dispose();return {error,glError,cpuMetrics,gpuMetrics,clean:host.childElementCount===0}});
 assert.equal(result.glError,0);assert(result.error<.001);assert(result.cpuMetrics.steps>0);assert(result.gpuMetrics.steps>0);assert(result.clean);console.log('PASS particle browser smoke',result);
}finally{await browser?.close();server.close()}
