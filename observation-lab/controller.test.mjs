import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultMap,readPads,choosePad,validMap,input,learnAxis} from './controller.mjs';
const pad=(id='GameSir G8 test',mapping='',index=0)=>({id,mapping,index,connected:true,axes:[0,0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))});
test('nonstandard Android controllers are enumerated and preferred without rejecting standard pads',()=>{let a=pad('Xbox','standard',0),b=pad('GameSir','',2);assert.equal(choosePad(readPads({getGamepads:()=>[a,null,b]})),b);assert.equal(choosePad([a,b],0),a);assert.deepEqual(readPads({getGamepads:()=>{throw Error()}}),[])});
test('independent right-stick axes, reversed axis and digital button mappings',()=>{const p=pad(),m=defaultMap();m.axes=[0,1,3,4];m.signs=[1,1,-1,1];m.buttons=[5,1,2,3];p.axes=[0,-1,1,.8,0];p.buttons[5].value=.9;assert.ok(validMap(m,p));let x=input(p,m);assert.equal(x.move[1],-1);assert.ok(x.look[0]<-.7);assert.equal(x.buttons[0],true);m.axes=[0,0,3,4];assert.equal(validMap(m,p),false)});
test('calibration uses change from neutral, rejects previously mapped axes',()=>{assert.deepEqual(learnAxis([0,0,-1,0,0],[0,0,-1,-.9,0],[0,1]),{axis:3,sign:-1});assert.equal(learnAxis([0,0],[.1,.2],[]),null)});
test('no input and deadzone return neutral',()=>{assert.deepEqual(input(null),{move:[0,0],look:[0,0],buttons:[false,false,false,false]});const p=pad();p.axes[0]=.06;assert.deepEqual(input(p,defaultMap()).move,[0,0])});
