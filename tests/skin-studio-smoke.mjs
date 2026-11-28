import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 for(const viewport of [{width:390,height:844},{width:822,height:370},{width:320,height:568},{width:1366,height:768}]){
  const page=await browser.newPage({viewport,hasTouch:viewport.width<1000});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto('http://localhost:8123/skin-studio/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('#name').value==='Steve');
  const mobile=viewport.width<=760||viewport.height<=540;
  assert.equal(await page.locator('body').getAttribute('data-layout'),mobile?'mobile':'desktop');
  assert.equal(await page.locator('#model').inputValue(),'default');
  if(mobile){
   assert.equal(await page.locator('#left').isVisible(),false);assert.equal(await page.locator('#right').isVisible(),false);
   await page.locator('#toggleTools').click();assert.equal(await page.locator('#left').isVisible(),true);
  }
  await page.locator('#left [data-default-skin=Alex]').click();await page.waitForFunction(()=>document.querySelector('#name').value==='Alex');assert.equal(await page.locator('#model').inputValue(),'slim');
  await page.locator('#add').click();assert.equal(await page.locator('.layer').count(),2);
  if(mobile){
   await page.locator('#left [data-close-drawer]').click();
   await page.locator('[data-surface=uv]').click();assert.equal(await page.locator('#atlas').isVisible(),true);assert.equal(await page.locator('#stage').isVisible(),false);
   await page.locator('[data-proxy=undo]').click();await page.waitForFunction(()=>document.querySelectorAll('.layer').length===1);
   await page.locator('#quickTool').selectOption('Eraser');assert.equal(await page.locator('#tools button').filter({hasText:'Eraser'}).getAttribute('aria-pressed'),'true');
   await page.locator('#mobileTools').click();assert.equal(await page.locator('#right').isVisible(),true);
   await page.locator('#right [data-close-drawer]').click();
   await page.locator('#mobileFocus').click();assert.equal(await page.locator('#modes').isVisible(),false);await page.locator('#mobileFocus').click();
   await page.locator('[data-surface=split]').click();assert.equal(await page.locator('#stage').isVisible(),true);assert.equal(await page.locator('#atlas').isVisible(),true);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+2),'vertical overflow');
  }else{await page.locator('#undo').click();await page.waitForFunction(()=>document.querySelectorAll('.layer').length===1)}
  await page.locator('#modes [data-mode=pose]').click();await page.locator('#posePreset').selectOption('Wave');await page.locator('#applyPose').click();await page.locator('#joint').selectOption('rightArm');assert.ok(Number(await page.locator('#axis2').inputValue())>100);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow');
  assert.deepEqual(errors,[]);await page.close();console.log('PASS layout '+viewport.width+'x'+viewport.height);
 }
}finally{await browser.close()}
