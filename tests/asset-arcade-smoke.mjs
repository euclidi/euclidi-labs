import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
 for (const viewport of [{width:1280,height:850},{width:390,height:844}]) {
 const page=await browser.newPage({viewport,hasTouch:viewport.width<600});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8123/asset-arcade/',{waitUntil:'domcontentloaded'});
 assert.equal(await page.locator('.cabinet').count(),20);
 await page.locator('#cabinet-search').fill('Gatekeeper');
 assert.equal(await page.locator('.cabinet:visible').count(),1);
 await page.locator('#cabinet-search').fill('');
 await page.locator('[data-game=dungeon]').click();
 for(const k of ['Up','Right','Down','Right','Right','Up','Up','Up','Down','Down','Down','Left','Left','Left']) {
 const b=page.locator('[data-key="Arrow'+k+'"]');
 if(viewport.width<600)await b.tap();else await page.keyboard.press('Arrow'+k);
 }
 assert.match(await page.locator('#goal').innerText(),/TREASURE 1\/1/);
 assert.equal(await page.locator('#messageTitle').innerText(),'Cabinet cleared');
 await page.locator('#back').click();
 await page.locator('[data-game=knight]').click();
 for (const c of ['1,2','3,3','4,1','2,0','0,1']) await page.locator('[data-cell="'+c+'"]').click();
 assert.match(await page.locator('#goal').innerText(),/RELICS 5\/5/);
 await page.locator('#back').click();
 await page.locator('[data-game=impulse]').click();
 if(viewport.width<600)await page.locator('#action').tap();else await page.keyboard.press('Space');
 await page.waitForFunction(()=>document.querySelector('#goal').innerText.includes('TARGETS 1/3'),{},{timeout:15000});
 await page.locator('#restart').click();
 assert.match(await page.locator('#goal').innerText(),/TARGETS 0\/3.*SHOTS 0\/6/);
 await page.locator('#back').click();
 await page.locator('[data-game=signal]').click();
 if(viewport.width<600)await page.locator('#action').tap();else await page.keyboard.press('Space');
 for(const k of ['dot','brackets','plus','brackets','dot','plus','brackets']){
  const b=page.locator('.signal-cell[data-signal-symbol="'+k+'"]');
  if(viewport.width<600)await b.tap();else await b.click();
 }
 assert.match(await page.locator('#goal').innerText(),/LOCKS 8\/8/);
 assert.equal(await page.locator('#messageTitle').innerText(),'Cabinet cleared');
 await page.locator('#back').click();
 assert.ok(Number((await page.locator('[data-game=signal] .cabinet-best').innerText()).split(' ')[1])>=1200);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.deepEqual(errors,[]);
 await page.close();
 }
 console.log('PASS Asset Arcade catalog, desktop/touch Gatekeeper, Knight Quest, Impulse Table and Signal Lock');
}finally{await browser.close()}
