import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const out='playtest-results/observation-lab';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
const p=await browser.newPage({viewport:{width:1100,height:720}});
// Verify the lab can boot without any third-party network requests.
const externalRequests=[];
await p.route('**/*', route=>{const url=new URL(route.request().url());if(url.protocol.startsWith('http')&&url.origin!=='http://127.0.0.1:8124'){externalRequests.push(url.href);return route.abort()}return route.continue()});
const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:8124/observation-lab/?test=1');
await p.waitForFunction(()=>window.labState?.().frames>2,{},{timeout:45000});
assert.deepEqual(await p.evaluate(()=>labState().powered),[false,false,false,false]);assert.deepEqual(await p.evaluate(()=>labState().chairParts),[{wheels:10,seat:true,back:true},{wheels:10,seat:true,back:true}]);
await p.screenshot({path:out+'/observation-off.png'});
await p.locator('#tools').click();await p.locator('#power').click();await p.waitForTimeout(1400);
assert.ok((await p.evaluate(()=>labState().powered)).every(Boolean));
await p.locator('#theme').selectOption('terminal');assert.equal(await p.locator('body').getAttribute('data-theme'),'terminal');
await p.locator('#access').click();await p.waitForFunction(()=>labState().doors[0]>1.4);
await p.locator('#chair').click();await p.waitForFunction(()=>labState().chairs[0]<-3.2);
await p.locator('#tools').click();let before=await p.evaluate(()=>labState().position[2]);await p.keyboard.down('w');await p.waitForFunction(v=>labState().position[2]>v+.1,before,{timeout:20000});await p.keyboard.up('w');
await p.screenshot({path:out+'/observation-on.png'});
// Non-standard Android-style GameSir: trigger at axis 2, right stick axes 3/4.
await p.evaluate(()=>{window.fakePad={index:0,id:'GameSir Android test fixture',mapping:'',connected:true,axes:[0,0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[window.fakePad]})});
await p.waitForFunction(()=>labState().controller?.id.includes('GameSir'));
await p.locator('#tools').click();await p.locator('#controller summary').click();
await p.locator('#axis3').selectOption('4');await p.locator('#axis2').selectOption('3');
assert.deepEqual(await p.evaluate(()=>labState().controller.axes),[0,1,3,4]);
await p.locator('#tools').click();
await p.evaluate(()=>{fakePad.axes[1]=-1;fakePad.axes[3]=.5});
await p.waitForFunction(()=>labState().controller.move[1]<-.8&&labState().controller.look[0]>.2);
await p.evaluate(()=>{fakePad.axes.fill(0)});
await p.screenshot({path:out+'/gamesir-mapped.png'});
assert.deepEqual(externalRequests,[]);assert.deepEqual(errors,[]);console.log('PASS: launch, power default and toggle, theme, door, chair, movement');
}finally{await browser.close()}
