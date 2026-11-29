import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdir} from 'node:fs/promises';
import {runTests} from './motion-core.mjs';
import {runIKTests} from './ik-core.mjs';
import {runContactTests} from './contact-core.mjs';
assert.equal(runTests()+runIKTests()+runContactTests(),48);
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await mkdir('motion-results',{recursive:true});
try{
 for(const viewport of [{width:1280,height:800},{width:412,height:915}]){
  const page=await browser.newPage({viewport,hasTouch:viewport.width<700});const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  try{
   await page.goto('http://127.0.0.1:8765/shared/motion/editor.html',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.querySelector('#status')?.textContent.startsWith('Ready'),{},{timeout:120000});
   assert.ok(await page.locator('#bone option').count()>10);
   await page.locator('#add').click();
   await page.locator('#time').evaluate(e=>{e.value='1';e.dispatchEvent(new Event('input',{bubbles:true}))});
   await page.locator('#rot0').evaluate(e=>{e.value='35';e.dispatchEvent(new Event('input',{bubbles:true}))});
   await page.locator('#add').click();
   assert.equal(await page.locator('#keys button').count(),2);
   await page.locator('#play').click();
   await page.waitForFunction(()=>document.querySelector('#play').textContent==='Play');
   assert.equal(await page.locator('#clock').textContent(),'1.00 s');
   assert.deepEqual(errors,[]);
  }finally{await page.screenshot({path:'motion-results/editor-'+viewport.width+'.png'}).catch(()=>{});await page.close();}
 }
}finally{await browser.close();}
