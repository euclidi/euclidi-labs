import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const {initializeRapier}=await import(pathToFileURL(resolve(process.argv[2]||'acoustica/vendor/rapier-runtime.mjs')).href);
const World=await initializeRapier();
for(const id of [50,51,52,53,54,56,59]){
 const count=id===54?36:id===56?16:9;
 const bodies=Array.from({length:count},(_,i)=>{const x=id===54?(i%6-2.5)*.46:id===56?(i-7.5)*.17:(i-4)*.29,y=id===54?(Math.floor(i/6)-2.5)*.46:id===56?-1.23:.6;return{x,y,r:id===56?.105:.06,homeX:x,homeY:y}});
 const world=new World(id,bodies);
 for(let i=0;i<180;i++){const poses=world.step(1/60,{bands:Array(8).fill(.3),level:.3,hit:i%30===0?.6:0},0,0,i<45);assert.equal(poses.length,count);assert.ok(poses.every(p=>Object.values(p).every(Number.isFinite)));assert.ok(poses.every(p=>Math.abs(p.x)<1.8&&Math.abs(p.y)<1.8));}
 world.dispose();
}
console.log('PASS: Rapier WASM initialization and seven bounded rigid-body scene fixtures');
