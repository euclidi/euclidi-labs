import assert from 'node:assert/strict';import {chromium,devices} from 'playwright';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({...devices['Pixel 7'],reducedMotion:'reduce'});
 await page.goto('http://127.0.0.1:8123/acoustica/?scene=60');await page.waitForFunction(()=>window.__acousticaCreative?.ready,{},{timeout:30000});
 async function fit(){const m=await page.evaluate(()=>{const root=document.querySelector('#creativeExperience'),r=root.getBoundingClientRect(),d=document.querySelector('#ce-dock'),v=visualViewport,full=document.fullscreenElement===root,buttons=[...d.querySelectorAll('button')].map(b=>{const x=b.getBoundingClientRect();return{x:x.left,y:x.top,right:x.right,bottom:x.bottom,h:x.height}});return{r:{x:r.x,y:r.y,w:r.width,h:r.height},w:full?innerWidth:v.width,h:full?innerHeight:v.height,full,overflow:d.scrollWidth>d.clientWidth+2,buttons};});assert.ok(Math.abs(m.r.w-m.w)<=2&&Math.abs(m.r.h-m.h)<=2,JSON.stringify(m));assert.equal(m.overflow,false);for(const b of m.buttons)assert.ok(b.h>=42&&b.x>=m.r.x-1&&b.right<=m.r.x+m.r.w+1&&b.bottom<=m.r.y+m.r.h+1,JSON.stringify(b));}
 await fit();await page.setViewportSize({width:320,height:560});await fit();await page.setViewportSize({width:800,height:360});await fit();await page.setViewportSize({width:390,height:700});await fit();
 await page.getByRole('button',{name:'Enter fullscreen',exact:true}).click();await page.waitForFunction(()=>document.fullscreenElement?.id==='creativeExperience',{},{timeout:10000});await page.locator('#ce-reveal').waitFor({state:'visible'});assert.equal(await page.locator('#ce-dock').isVisible(),false);await page.locator('#ce-reveal').click();await fit();
 await page.locator('#ce-playback').click();const panel=await page.locator('#ce-panel').boundingBox();const root=await page.locator('#creativeExperience').boundingBox();assert.ok(panel.y>=root.y&&panel.y+panel.height<=root.y+root.height);
 await page.getByRole('button',{name:'Close panel',exact:true}).click();await page.getByRole('button',{name:'Exit fullscreen',exact:true}).click();await page.waitForFunction(()=>!document.fullscreenElement);await fit();
 console.log('PASS: Android Chrome mobile emulation, portrait/narrow/landscape resize, all dock controls contained, fullscreen enter/exit');
}finally{await browser.close();}
