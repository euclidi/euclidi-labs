import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const base='http://127.0.0.1:8123/';
const browser=await chromium.launch();
try {
 for(const viewport of [{width:1280,height:720},{width:390,height:844}]){
 const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'foot-pose-lab/');await page.waitForFunction(()=>document.querySelector('#archiveStatus').textContent==='Model source unavailable',{},{timeout:10000});
 assert.equal(await page.locator('input[type=file]').count(),0);assert.ok(await page.locator('#retry').isVisible());assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 await page.evaluate(()=>new Promise((resolve,reject)=>{const r=indexedDB.open('euclidi-model-archive',1);r.onupgradeneeded=()=>r.result.createObjectStore('records',{keyPath:'id'});r.onerror=()=>reject(r.error);r.onsuccess=()=>{const db=r.result,tx=db.transaction('records','readwrite');tx.objectStore('records').put({id:'fixture',name:'Adriana',primary:'adriana.glb',files:[{name:'adriana.glb',blob:new Blob(['fixture'])}]});tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>reject(tx.error)}}));
 await page.route('**/model-archive/?workspace=foot-pose&asset=fixture',r=>r.fulfill({contentType:'text/html',body:'<h1>Fixture route</h1>'}));
 await page.locator('#retry').click();await page.waitForURL('**/model-archive/?workspace=foot-pose&asset=fixture');assert.deepEqual(errors,[]);await page.close();
 }
 console.log('PASS: Foot Pose Lab launch states and automatic archive routing (fixture only)');
}finally{await browser.close()}
