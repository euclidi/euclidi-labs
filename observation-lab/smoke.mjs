import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const out='playtest-results/observation-lab';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
const p=await browser.newPage({viewport:{width:1100,height:720}});
const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:8124/observation-lab/?test=1');
await p.waitForFunction(()=>window.labState?.().frames>2,{},{timeout:45000});
assert.deepEqual(await p.evaluate(()=>labState().powered),[false,false,false,false]);
await p.screenshot({path:out+'/observation-off.png'});
await p.locator('#tools').click();await p.locator('#power').click();await p.waitForTimeout(1400);
assert.ok((await p.evaluate(()=>labState().powered)).every(Boolean));
await p.locator('#theme').selectOption('terminal');assert.equal(await p.locator('body').getAttribute('data-theme'),'terminal');
await p.locator('#access').click();await p.waitForFunction(()=>labState().doors[0]>1.4);
await p.locator('#chair').click();await p.waitForFunction(()=>labState().chairs[0]<-3.2);
await p.locator('#tools').click();let before=await p.evaluate(()=>labState().position[2]);await p.keyboard.down('w');await p.waitForTimeout(1200);await p.keyboard.up('w');assert.ok((await p.evaluate(()=>labState().position[2]))>before+.1);
await p.screenshot({path:out+'/observation-on.png'});
assert.deepEqual(errors,[]);console.log('PASS: launch, power default and toggle, theme, door, chair, movement');
}finally{await browser.close()}
