import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:520,height:440},reducedMotion:'reduce'});let errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text());});
 await page.goto('http://127.0.0.1:8123/acoustica/');await page.waitForFunction(()=>window.__acousticaCreative?.ready,{},{timeout:30000});
 assert.equal(await page.locator('#creativeExperience').isVisible(),true);assert.equal(await page.locator('#ce-scene-title').textContent(),'Resonance plate');assert.equal(await page.evaluate(()=>__acousticaCreative.scenes.length),60);assert.equal(await page.evaluate(()=>new Set(__acousticaCreative.scenes.map(s=>s.name)).size),60);
 await page.locator('#ce-input').click();await page.locator('#ce-panel button').filter({hasText:'Reference tone'}).click();await page.waitForFunction(()=>__acousticaCreative.latest?.rms>0,{},{timeout:15000});
 await page.locator('#ce-explore').click();await page.locator('#ce-panel .ce-categories button').filter({hasText:'Particles'}).click();await page.locator('#ce-panel .ce-grid button').filter({hasText:'Particle cube'}).click();assert.equal(await page.locator('#ce-scene-title').textContent(),'Particle cube');
 for(let id=0;id<60;id++){let frame=await page.evaluate(id=>{__acousticaCreative.setScene(id);return __acousticaCreative.renderFrames},id);await page.waitForFunction(f=>__acousticaCreative.renderFrames>f&&__acousticaCreative.ready,frame,{timeout:15000});assert.equal(await page.evaluate(()=>__acousticaCreative.current),id);assert.equal(await page.locator('#ce-fail').isVisible(),false);}
 await page.locator('#ce-style').click();await page.getByRole('button',{name:'Save favorite',exact:true}).click();await page.locator('#ce-explore').click();await page.locator('#ce-panel .ce-categories button').filter({hasText:'Favorites'}).click();assert.equal(await page.locator('#ce-panel .ce-grid button').count(),1);
 await page.locator('#ce-hide').click();assert.equal(await page.locator('#ce-dock').isVisible(),false);await page.locator('#ce-reveal').click();assert.equal(await page.locator('#ce-dock').isVisible(),true);
 await page.locator('#ce-science').click();await page.getByRole('button',{name:'Scientific instruments',exact:true}).click();assert.equal(await page.locator('#creativeExperience').isVisible(),false);assert.ok(await page.locator('[data-plot=spectrum]').isVisible());await page.locator('#stop').click();
 assert.deepEqual(errors,[]);console.log('PASS: creative opening, audio, collection navigation, all 60 scene render paths, favorite, hidden dock and scientific workspace');
}finally{await browser.close();}
