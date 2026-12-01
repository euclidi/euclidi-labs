import * as T from 'three';
import {tubeFlow,advanceTank,waveStep} from './fluid.mjs';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {PointerLockControls} from 'three/addons/controls/PointerLockControls.js';
const $=id=>document.getElementById(id),view=$('view');
document.querySelector('header strong').textContent='EQUINE / COOPERATIVE';
document.querySelector('header .muted').textContent='Establishment · 0.2 development';
document.querySelector('#layout').style.gridTemplateColumns='1fr';document.querySelector('#layout').style.gridTemplateRows='1fr';
document.querySelector('aside').style.display='none';
document.querySelector('#toolbar').innerHTML='<button id="walk">Enter / mouse look</button><button id="pump">Water: on</button><button id="fluid">Flow test</button><button id="orders">Reception</button><button id="sound" aria-pressed="false">Sound off</button><a href="?mode=clinical" style="background:#222527;padding:9px 12px">Clinical wing study</a>';
$('status').style.maxWidth='min(620px,calc(100% - 24px))';
const panel=document.createElement('section');panel.style.cssText='position:absolute;right:12px;top:96px;max-height:calc(100% - 160px);overflow:auto;background:#171a18ed;border:1px solid #666b64;padding:14px;width:min(300px,calc(100% - 24px));display:none;color:#e8e9df;z-index:3';
panel.innerHTML='<strong>REFERENCE FLUID STATION</strong><p>Independent closed-loop test; no biological material.</p><label>Dynamic viscosity <output id="muOut">1.0 mPa·s</output><input id="mu" type="range" min="0" max="3" value="0" step=".01" style="width:100%"></label><p id="flowOut"></p><label>Supply pressure <output id="pressureOut">1200 Pa</output><input id="pressure" type="range" min="0" max="1200" step="50" value="1200" style="width:100%"></label><p id="tankOut"></p><button id="refRun">Pause transfer</button> <button id="resetFlow">Refill / reset</button><p style="font-size:11px;color:#b7b9b1">Ideal pressure-driven tube model, not a calibrated veterinary assay.</p>';
view.append(panel);
const reception=document.createElement('section');reception.style.cssText=panel.style.cssText;
reception.innerHTML='<strong>COOPERATIVE / ORDER DESK</strong><p>Simulated inventory · fictional batches · no real transactions.</p><label>Inventory <select id="batch" style="width:100%"><option value="A">A / chilled shipment</option><option value="B">B / frozen inventory</option></select></label><p id="stock"></p><button id="reserve">Reserve one unit</button> <button id="cancelOrder">Cancel reservation</button><p id="orderMsg" role="status"></p>';
view.append(reception);
const inventory={A:12,B:8},reservations={A:0,B:0};
function showStock(){const id=$('batch').value;$('stock').textContent='Available '+inventory[id]+' · Reserved '+reservations[id];$('reserve').disabled=inventory[id]===0;$('cancelOrder').disabled=reservations[id]===0;}
$('batch').onchange=showStock;$('reserve').onclick=()=>{const id=$('batch').value;if(inventory[id]){inventory[id]--;reservations[id]++;$('orderMsg').textContent='Simulation reservation recorded.';}showStock();};
$('cancelOrder').onclick=()=>{const id=$('batch').value;if(reservations[id]){inventory[id]++;reservations[id]--;$('orderMsg').textContent='Simulation reservation cancelled.';}showStock();};showStock();
function togglePanel(p,other){const opening=p.style.display==='none';p.style.display=opening?'block':'none';other.style.display='none';}
$('orders').onclick=()=>togglePanel(reception,panel);$('fluid').onclick=()=>togglePanel(panel,reception);
const S=new T.Scene();S.background=new T.Color(0xa1afa4);S.fog=new T.FogExp2(0xa1afa4,.018);
const camera=new T.PerspectiveCamera(65,1,.035,125);camera.position.set(0,1.68,16);
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.6));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;view.prepend(R.domElement);
const env=new RoomEnvironment(),pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(env,.06).texture;S.environmentIntensity=.65;env.dispose();pm.dispose();
S.add(new T.HemisphereLight(0xe0e8e1,0x646759,1.9));const sun=new T.DirectionalLight(0xffefda,3.1);sun.position.set(-16,25,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,near:1,far:80});sun.shadow.normalBias=.035;S.add(sun);
let seed=704;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
const M=(color,roughness=.75,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const concrete=M(0xa3a39a,.87),dark=M(0x414740,.91),stone=M(0x898d81,.8),metal=M(0x727a76,.28,.83),brass=M(0x987b48,.31,.72),wood=M(0x655543,.66),soil=M(0x35382c,.99),seal=M(0x262c2a,.7),white=M(0xd3d7cd,.66),moss=M(0x445c37,.95);
const glass=new T.MeshPhysicalMaterial({color:0xaec9bd,metalness:.02,roughness:.13,transparent:true,opacity:.25,side:T.DoubleSide,depthWrite:false});
const glow=M(0xffedc9,.4,0,{emissive:0xffe1aa,emissiveIntensity:2.8});
const loadState={};const tx=new T.TextureLoader();
async function surface(mat,name,repeat){
 loadState[name]='loading';
 try{const res=await fetch('https://api.polyhaven.com/files/'+name);if(!res.ok)throw Error(res.status);const data=await res.json();
 const get=(type)=>{const q=data[type]?.['1k'];return q?.jpg?.url||q?.png?.url||q?.webp?.url};
 const maps=await Promise.all(['diff','nor_gl','rough'].map(async(type)=>{const u=get(type);if(!u)return null;const t=await tx.loadAsync(u);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());if(type==='diff')t.colorSpace=T.SRGBColorSpace;return t}));
 if(!maps[0])throw Error('missing diffuse');mat.map=maps[0];mat.normalMap=maps[1];mat.roughnessMap=maps[2];mat.bumpMap=null;mat.color.set(0xffffff);mat.needsUpdate=true;loadState[name]='loaded';
 }catch(e){loadState[name]='unavailable';}
}
// Authored formwork material is a deliberate architectural finish, not a downloaded scan.
function architecturalFinish(mat,kind){
 const n=512,cv=document.createElement('canvas');cv.width=cv.height=n;const ctx=cv.getContext('2d');const im=ctx.createImageData(n,n);
 let state=1337;const noise=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;const seam=kind==='board'&&y%128<2?-.13:0;const grain=kind==='board'?Math.sin(y*.37+Math.sin(x*.026)*1.6)*.028:0;const broad=Math.sin(x*.025+y*.031)*.035+Math.sin(x*.061-y*.018)*.025;const v=Math.max(0,Math.min(255,195+(seam+grain+broad+(noise()-.5)*.12)*255));im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}ctx.putImageData(im,0,0);
 const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;mat.map=t;mat.bumpMap=t;mat.bumpScale=kind==='board'?.018:.008;mat.needsUpdate=true;
}
architecturalFinish(concrete,'board');architecturalFinish(stone,'stone');
surface(concrete,'concrete_wall_005',1);surface(stone,'concrete_floor_02',2);surface(soil,'brown_mud_03',3);
const colliders=[];const group=new T.Group();S.add(group);const geoCache=new Map();
function slab(w,h,d,x,y,z,mat,solid=false,edge=.025){
 const key=[w,h,d,edge].join('/');let g=geoCache.get(key);if(!g){g=new RoundedBoxGeometry(w,h,d,1,Math.min(edge,w/3,h/3,d/3));geoCache.set(key,g)}
 const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;group.add(o);
 if(solid)colliders.push([x-w/2,x+w/2,z-d/2,z+d/2]);return o;
}
function run(a,b,z,h=4.2,y=0,mat=concrete){return slab(b-a,h,.34,(a+b)/2,y+h/2,z,mat,y<1.7)}
function side(a,b,x,h=4.2,y=0,mat=concrete){return slab(.34,h,b-a,x,y+h/2,(a+b)/2,mat,y<1.7)}
function sign(text,sub,x,y,z,w=4,h=.8,rot=0){
 const cv=document.createElement('canvas');cv.width=1024;cv.height=256;const c=cv.getContext('2d');c.fillStyle='#252c29';c.fillRect(0,0,1024,256);c.fillStyle='#d2d7cb';c.font='bold 55px sans-serif';c.fillText(text,35,105);c.font='27px sans-serif';c.fillStyle='#aebcaf';c.fillText(sub,38,170);c.fillStyle='#a9b8a0';c.fillRect(38,204,150,4);
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;const g=new T.Mesh(new T.PlaneGeometry(w,h),M(0xffffff,.8,0,{map}));g.position.set(x,y,z);g.rotation.y=rot;group.add(g);
}
slab(49,.24,54,0,-.13,0,stone);slab(29,.24,27,0,-.1,-5,stone);
for(let x=-13;x<=13;x+=2)for(let z=-17;z<=20;z+=2){slab(1.98,.028,1.98,x,.013,z,stone,false,.009)}
// Board-formed structural module, facade openings, roof overhangs and clerestory.
run(-14,-2,5);run(2,14,5);run(-14,14,5,1.15,4.2);side(-17,5,-14);side(-17,5,14);run(-14,14,-17);
slab(29,.55,5,0,4.72,4.1,concrete);slab(29,.42,8,0,4.95,-13,concrete);slab(8,.42,15,-10,4.95,-5,concrete);slab(8,.42,15,10,4.95,-5,concrete);
for(const x of [-13,-8,-3,3,8,13]){slab(.62,4.7,.72,x,2.35,5.2,concrete,true);for(let y=.65;y<4.5;y+=.86){slab(.63,.012,.73,x,y,5.2,seal)}}
for(let x=-13;x<14;x+=1.35){if(Math.abs(x)<2.05)continue;slab(.018,4.05,.018,x,2.05,5.18,seal);for(let y=.75;y<4;y+=1.45){if(Math.abs(x+.48)<2.05)continue;const pin=new T.Mesh(new T.CircleGeometry(.026,12),seal);pin.position.set(x+.48,y,5.18);group.add(pin)}}
 // Deep, walkable entrance reveal with steel threshold, glazing and roof drainage.
 for(const x of [-2.05,2.05]){slab(.18,4.18,.8,x,2.09,5.08,metal,true);slab(.09,4.2,.17,x+(x<0?-.5:.5),2.1,5.23,metal);}
 slab(4.12,.08,.8,0,.045,5.05,metal);slab(4.15,.12,.8,0,4.08,5.05,metal);
 for(const x of [-11.5,11.5]){slab(3.8,.08,.72,x,.48,2.6,wood,true);for(const dx of [-1.55,1.55])slab(.14,.45,.55,x+dx,.225,2.6,dark,true);}
 for(const x of [-12,12]){slab(.13,3.8,.13,x,1.9,4.66,metal);slab(.29,.13,.3,x,.09,4.66,metal);}
slab(8.25,1.14,.17,0,4.83,6.54,dark);sign('EQUINE COOPERATIVE','REPRODUCTIVE SERVICES  /  MEMBER OWNED',0,4.83,6.64,8.1,1.05);
sign('01  /  RECEPTION','ORDERS · STALLION CATALOGUE',-7,3.15,-16.79,5,1.05);
sign('02  /  ANALYTICAL SERVICES','SAMPLE PROCESSING · COLD CHAIN',7,3.15,-16.79,5,1.05);
sign('03  /  STAFF COMMONS','POTABLE WATER · BREAK AREA',-10,3.5,4.81,5,.9,Math.PI);
sign('04  /  FLUID REFERENCE','NON-BIOLOGICAL TEST LOOP',10,3.5,4.81,5,.9,Math.PI);
for(let x=-11;x<=11;x+=5.5){slab(2.4,.075,.17,x,4.7,-12,glow);const lamp=new T.PointLight(0xffe9c3,18,8,2);lamp.position.set(x,4.3,-12);S.add(lamp);}
for(const x of [-10,10]){slab(2.9,.09,.12,x,3.2,-16.6,metal);slab(2.8,.025,.09,x,3.14,-16.6,glow);}
for(const z of [-13,-11,-9,-7,-5,-3]){slab(.22,.022,.95,0,.038,z,metal);for(let i=0;i<9;i++)slab(.18,.009,.012,0,.054,z-.39+i*.095,seal);}
for(const x of [-4.9,4.9]){side(-16.9,-9,x,3.9,0,white);side(-6,0,x,3.9,0,white);slab(.13,3.9,2.9,x,1.95,-7.5,glass,true);for(const z of [-8.95,-6.05])slab(.18,4,.12,x,2,z,metal)}
// Courtyard roof opening, permanent service islands and integrated drainage.
for(const x of [-9,9]){slab(5.5,.7,1.24,x,.35,-14.9,dark,true);slab(5.75,.12,1.43,x,.82,-14.9,stone,true);for(let i=0;i<4;i++){slab(1.28,.47,.025,x-2.02+i*1.35,.4,-14.265,wood);slab(.32,.035,.045,x-2.02+i*1.35,.57,-14.225,metal)}}
slab(8,.82,1.3,0,.41,-1.65,concrete,true);slab(8.25,.1,1.48,0,.88,-1.65,stone,true);
for(let i=0;i<8;i++)slab(.025,.69,1.31,-3.5+i,.38,-1.65,seal);
sign('WATER BAR','DRINKING WATER ONLY',0,.43,-.982,4.8,.55);
slab(8,.07,.36,0,.96,-1.3,metal);
for(let i=0;i<64;i++)slab(.009,.012,.31,-3.8+i*.12,1.005,-1.3,seal);
function pipe(points,r,mat=metal){const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));const o=new T.Mesh(new T.TubeGeometry(curve,32,r,12,false),mat);o.castShadow=true;group.add(o);return o}
const spouts=[];
for(const x of [-3,-1,1,3]){pipe([[x,.99,-1.9],[x,1.28,-1.9],[x,1.46,-1.79],[x,1.43,-1.45],[x,1.34,-1.38]],.027);slab(.13,.07,.12,x,1.07,-1.76,brass);spouts.push({x,y:1.34,z:-1.38,end:.99})}
// Long architectural water feature, separate from both service loops.
const pools=[];
for(const x of [-9,9]){slab(4.6,.35,5.8,x,.175,11,concrete,true);slab(4.15,.045,5.35,x,.37,11,dark);
 const ref=new Reflector(new T.PlaneGeometry(4.03,5.23),{textureWidth:384,textureHeight:384,color:0x748e83,clipBias:.003});ref.rotation.x=-Math.PI/2;ref.position.set(x,.399,11);S.add(ref);
 const n=33,g=new T.PlaneGeometry(4.03,5.23,n-1,n-1);g.rotateX(-Math.PI/2);
 const water=new T.Mesh(g,new T.MeshPhysicalMaterial({color:0x6d9d94,roughness:.17,metalness:.16,transparent:true,opacity:.27,depthWrite:false,clearcoat:1}));water.position.set(x,.409,11);S.add(water);
 pools.push({x,n,h:new Float64Array(n*n),v:new Float64Array(n*n),mesh:water,ref});
 for(const z of [8.5,13.5])slab(4.55,.14,.16,x,.44,z,stone);
 for(const dx of [-2.18,2.18])slab(.16,.14,5.65,x+dx,.44,11,stone);
 for(const z of [9.3,11,12.7]){pipe([[x,.36,z],[x,.68,z],[x,.83,z]],.035);spouts.push({x,y:.83,z,end:.409,up:2.7,pool:true})}
}
// Custom botanical geometry: individual curved leaf blades, branching vines and clustered undergrowth.
const leafGeo=new T.BufferGeometry();leafGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.055,.065,.014,-.07,.135,0,0,.22,.025,.07,.135,0,.055,.065,.014,0,.11,.04],3));leafGeo.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);leafGeo.computeVertexNormals();
const leafM=M(0xffffff,.81,0,{side:T.DoubleSide});const leaves=new T.InstancedMesh(leafGeo,leafM,15000);leaves.castShadow=true;leaves.receiveShadow=true;S.add(leaves);const temp=new T.Object3D();let count=0;
function leaf(x,y,z,s,rx,ry,rz){if(count>=15000)return;temp.position.set(x,y,z);temp.scale.setScalar(s);temp.rotation.set(rx,ry,rz);temp.updateMatrix();leaves.setMatrixAt(count,temp.matrix);leaves.setColorAt(count,new T.Color().setHSL(.19+rand()*.085,.24+rand()*.22,.16+rand()*.2));count++}
function bed(x,z,w,d){slab(w,.46,d,x,.23,z,concrete,true);slab(w-.18,.045,d-.18,x,.47,z,soil);
 for(let i=0;i<Math.floor(w*d*44);i++){let px=x+(rand()-.5)*(w-.2),pz=z+(rand()-.5)*(d-.2),h=.48+rand()*.5;leaf(px,h,pz,.7+rand()*1.5,rand()*1.8,rand()*6.28,(rand()-.5)*1.5)}}
for(const x of [-16.1,16.1]){bed(x,1,2.9,13);bed(x,13,2.9,7)}
for(const x of [-10,-5,5,10])bed(x,-6.8,2.1,1.6);
for(let x=-13;x<=13;x+=.72){if(Math.abs(x)<2.4)continue;const length=1.2+rand()*3.2,pts=[];for(let i=0;i<=12;i++){const t=i/12,px=x+Math.sin(t*6+length)*.15,y=4.8-length*t,z=5.43+.09*Math.cos(t*8);pts.push([px,y,z]);for(let j=0;j<4;j++)leaf(px+(rand()-.5)*.33,y+(rand()-.5)*.2,z+.05,.65+rand()*.8,rand()*2,rand()*6.28,rand()*3-1.5)}pipe(pts,.011,moss)}
leaves.count=count;leaves.instanceMatrix.needsUpdate=true;
// Real-model candidates, loaded independently from the existing clinical study.
const modelLoader=new GLTFLoader();
async function prop(name,x,z,h,y=0){loadState[name]='loading';try{const res=await fetch('https://api.polyhaven.com/files/'+name);if(!res.ok)throw Error(res.status);const json=await res.json();const url=json.gltf?.['1k']?.gltf?.url;if(!url)throw Error('missing gltf');const o=(await modelLoader.loadAsync(url)).scene;const b=new T.Box3().setFromObject(o),v=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());if(v.y<=0)throw Error('bounds');const scale=h/v.y;o.scale.setScalar(scale);o.position.set(x-c.x*scale,y-b.min.y*scale,z-c.z*scale);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});S.add(o);o.updateMatrixWorld(true);if(y===0){const bb=new T.Box3().setFromObject(o);colliders.push([bb.min.x,bb.max.x,bb.min.z,bb.max.z]);}loadState[name]='loaded'}catch{loadState[name]='unavailable'}}
prop('industrial_microscope',8.1,-14.85,.42,.88);prop('metal_stool_01',-8,-13.4,.73);prop('steel_frame_shelves_01',12,-12,1.9);prop('potted_plant_01',-12,-3,1.25);prop('metal_office_desk',-11.7,-10.8,.78);prop('industrial_wall_sconce',11.9,-15.8,.5,2.6);
// Separate fluid-reference rig: ideal pressure-driven tube with fixed geometry.
slab(2.1,.85,1.1,10,.425,1.4,dark,true);slab(2.25,.1,1.2,10,.9,1.4,stone,true);
pipe([[10,1.0,1.65],[10,1.45,1.65],[10,1.54,1.4],[10,1.45,1.19]],.023);
slab(.55,.035,.6,10,.978,1.2,metal);
const reference={x:10,y:1.45,z:1.19,end:.995};spouts.push(reference);
const fluidMat=new T.MeshPhysicalMaterial({color:0x9abcc1,roughness:.075,metalness:.05,transparent:true,opacity:.73,clearcoat:1,depthWrite:false});
const drops=new T.InstancedMesh(new T.SphereGeometry(1,8,6),fluidMat,spouts.length*28);S.add(drops);
const jets=[];for(const s of spouts){const g=new T.CylinderGeometry(1,1,1,12);const o=new T.Mesh(g,fluidMat);o.position.set(s.x,(s.y+s.end)/2,s.z);o.scale.set(.009,s.y-s.end,.009);S.add(o);jets.push(o)}
let pump=true,mu=1,rate=0,refVolume=0,remaining=100,refRunning=true,steps=0,pressure=1200,waveClock=0;const gravity=9.81;
const flow=()=>tubeFlow(mu,pressure).rate;
function updateFluid(){mu=10**Number($('mu').value);pressure=Number($('pressure').value);const f=tubeFlow(mu,pressure);rate=f.rate;$('muOut').value=mu.toFixed(1)+' mPa·s';$('pressureOut').value=pressure+' Pa';$('flowOut').textContent='Ideal flow '+rate.toFixed(3)+' mL/s · Reynolds '+f.reynolds.toFixed(0)+' · '+(f.reynolds<2300?'laminar range':'outside laminar range');}
$('mu').oninput=$('pressure').oninput=updateFluid;
$('refRun').onclick=()=>{refRunning=!refRunning;$('refRun').textContent=refRunning?'Pause transfer':'Resume transfer'};
$('resetFlow').onclick=()=>{$('mu').value='0';$('pressure').value='1200';refVolume=0;remaining=100;refRunning=true;$('refRun').textContent='Pause transfer';updateFluid()};
updateFluid();$('pump').onclick=()=>{pump=!pump;$('pump').textContent='Water: '+(pump?'on':'off')};
// Make the accumulated volume visible as actual changing liquid heights in two sight glasses.
const vessel=new T.MeshPhysicalMaterial({color:0xd3eeea,roughness:.1,transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide});
const levels=[];
for(const x of [9.55,10.45]){const body=new T.Mesh(new T.CylinderGeometry(.105,.105,.4,32,1,true),vessel);body.position.set(x,1.17,1.6);S.add(body);const level=new T.Mesh(new T.CylinderGeometry(.098,.098,1,32),fluidMat);level.position.set(x,.98,1.6);S.add(level);levels.push(level);slab(.25,.035,.25,x,.963,1.6,metal);}
function tankLevels(){[remaining,refVolume].forEach((v,i)=>{const h=.37*v/100;levels[i].scale.y=Math.max(.0001,h);levels[i].position.y=.98+h/2;levels[i].visible=h>0;});}
tankLevels();
// Batch repeated architectural meshes (same geometry and material) without altering collision data.
const bins=new Map(),cachedGeometry=new Set(geoCache.values());for(const o of [...group.children]){if(!o.isMesh||!o.geometry||o.material.transparent||!cachedGeometry.has(o.geometry))continue;const k=o.geometry.uuid+'/'+o.material.uuid;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o);}
let batchSavings=0;for(const items of bins.values()){if(items.length<4)continue;const first=items[0],batch=new T.InstancedMesh(first.geometry,first.material,items.length);batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;items.forEach((o,i)=>{o.updateMatrix();batch.setMatrixAt(i,o.matrix);group.remove(o);});batch.instanceMatrix.needsUpdate=true;group.add(batch);batchSavings+=items.length-1;}
const control=new PointerLockControls(camera,R.domElement);$('walk').onclick=()=>{$('walk').blur();try{control.lock()}catch{}};control.addEventListener('lock',()=>{$('walk').textContent='Esc to release'});control.addEventListener('unlock',()=>{$('walk').textContent='Enter / mouse look'});
const keys=new Set();window.addEventListener('keydown',e=>{if(e.target?.matches?.('input,textarea,select'))return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft'].includes(e.code)){keys.add(e.code);e.preventDefault()}if(e.code==='KeyE'){if(Math.hypot(camera.position.x-10,camera.position.z-1.4)<2.5)$('fluid').click();else if(Math.hypot(camera.position.x+9,camera.position.z+14.9)<3.5)$('orders').click();}});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());
let audio=null,noiseGain=null,stepGain=null,footTimer=0,soundOn=false;
$('sound').onclick=async()=>{soundOn=!soundOn;$('sound').textContent=soundOn?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',String(soundOn));if(soundOn){if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();const b=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),a=b.getChannelData(0);let v=0;for(let i=0;i<a.length;i++){v=.95*v+.05*(Math.random()*2-1);a[i]=v;}const source=audio.createBufferSource();source.buffer=b;source.loop=true;const filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=1100;filter.Q.value=.4;noiseGain=audio.createGain();noiseGain.gain.value=0;source.connect(filter).connect(noiseGain).connect(audio.destination);source.start();}await audio.resume();}else if(noiseGain)noiseGain.gain.setTargetAtTime(0,audio.currentTime,.1);};
function footstep(){if(!audio||!soundOn)return;const b=audio.createBuffer(1,Math.floor(audio.sampleRate*.11),audio.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.exp(-i/(a.length*.16));const source=audio.createBufferSource();source.buffer=b;const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=480;const g=audio.createGain();g.gain.value=.12;source.connect(f).connect(g).connect(audio.destination);source.start();}
let drag=null;R.domElement.addEventListener('pointerdown',e=>{if(!control.isLocked){drag=[e.clientX,e.clientY];R.domElement.setPointerCapture(e.pointerId)}});R.domElement.addEventListener('pointermove',e=>{if(!drag||control.isLocked)return;const q=new T.Euler().setFromQuaternion(camera.quaternion,'YXZ');q.y-=(e.clientX-drag[0])*.004;q.x=T.MathUtils.clamp(q.x-(e.clientY-drag[1])*.004,-1.45,1.45);camera.quaternion.setFromEuler(q);drag=[e.clientX,e.clientY]});R.domElement.addEventListener('pointerup',()=>drag=null);R.domElement.addEventListener('pointercancel',()=>drag=null);
const nav=document.createElement('div');nav.style.cssText='position:absolute;bottom:65px;left:12px;display:none;grid-template-columns:repeat(3,44px);gap:4px;z-index:2;touch-action:none';nav.innerHTML='<span></span><button data-key="KeyW">↑</button><span></span><button data-key="KeyA">←</button><button data-key="KeyS">↓</button><button data-key="KeyD">→</button>';view.append(nav);if(matchMedia('(pointer:coarse)').matches)nav.style.display='grid';for(const b of nav.querySelectorAll('button')){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)};b.onpointerup=b.onpointercancel=()=>keys.delete(b.dataset.key)}
function free(x,z){return Math.abs(x)<23&&Math.abs(z)<25&&!colliders.some(b=>x>b[0]-.28&&x<b[1]+.28&&z>b[2]-.28&&z<b[3]+.28)}
const dir=new T.Vector3(),right=new T.Vector3(),delta=new T.Vector3();let simTime=0,last=performance.now();
new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;if(w&&h){R.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}}).observe(view);
function frame(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;simTime+=dt;steps++;
 camera.getWorldDirection(dir);dir.y=0;dir.normalize();right.crossVectors(dir,new T.Vector3(0,1,0));delta.set(0,0,0);if(keys.has('KeyW')||keys.has('ArrowUp'))delta.add(dir);if(keys.has('KeyS')||keys.has('ArrowDown'))delta.sub(dir);if(keys.has('KeyD')||keys.has('ArrowRight'))delta.add(right);if(keys.has('KeyA')||keys.has('ArrowLeft'))delta.sub(right);if(delta.lengthSq()){footTimer+=dt;if(footTimer>.48){footTimer=0;footstep();}delta.normalize().multiplyScalar(dt*(keys.has('ShiftLeft')?4.5:2.65));if(free(camera.position.x+delta.x,camera.position.z))camera.position.x+=delta.x;if(free(camera.position.x,camera.position.z+delta.z))camera.position.z+=delta.z}
 if(audio&&noiseGain&&soundOn){const d=Math.min(Math.hypot(camera.position.x+9,camera.position.z-11),Math.hypot(camera.position.x-9,camera.position.z-11),Math.hypot(camera.position.x,camera.position.z+1.65));noiseGain.gain.setTargetAtTime(pump?.12/(1+d*.18):0,audio.currentTime,.15);}
 let index=0;for(let j=0;j<spouts.length;j++){const s=spouts[j],isRef=s===reference,on=isRef?(refRunning&&remaining>0&&rate>0):pump,relative=isRef?Math.min(1,rate/flowAtWater):1;const up=s.up||0,duration=(up+Math.sqrt(up*up+2*gravity*(s.y-s.end)))/gravity;jets[j].visible=on&&relative>.035&&!s.pool;jets[j].scale.x=jets[j].scale.z=(isRef?.004:.010)*Math.sqrt(relative);for(let i=0;i<28;i++){const phase=(simTime*(isRef?Math.max(.06,relative):1)*2+i/28)%1,t=phase*duration;temp.position.set(s.x+Math.sin(i*11.3)*(s.pool?.075:.004)*phase,s.y+up*t-.5*gravity*t*t,s.z+Math.cos(i*13.2)*.004);const scale=on&&(!isRef||relative>.003)?(isRef?.004:.011)*Math.max(.35,Math.sqrt(relative)):0;temp.scale.set(scale,scale*(1+2*phase),scale);temp.rotation.set(0,0,0);temp.updateMatrix();drops.setMatrixAt(index++,temp.matrix)}}
 if(refRunning&&remaining>0){const tank=advanceTank(remaining,100,rate,dt);remaining=tank.remaining;refVolume=tank.received;}
 tankLevels();drops.instanceMatrix.needsUpdate=true;
 waveClock+=dt;while(waveClock>=1/60){waveClock-=1/60;for(const p of pools){if(pump){for(const z of [7,16,25])p.v[z*p.n+16]+=.0006*Math.sin(simTime*19+z);}waveStep(p.h,p.v,p.n,.125,1/60,.55,2.4);}}
 for(const p of pools){const a=p.mesh.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,p.h[i]);a.needsUpdate=true;p.mesh.geometry.computeVertexNormals();}
 if(steps%15===0)$('tankOut').textContent='Supply '+remaining.toFixed(1)+' mL · collected '+refVolume.toFixed(1)+' mL';
 if(steps%20===1){const n=Object.values(loadState).filter(x=>x==='loaded').length,failed=Object.values(loadState).filter(x=>x==='unavailable').length;$('status').textContent='WASD / drag or mouse lock · E near reference station · '+n+' assets loaded, '+failed+' unavailable · reference volume '+refVolume.toFixed(1)+' mL';}
 R.render(S,camera)}
const flowAtWater=tubeFlow(1,1200).rate;
window.__equineEstablishment=()=>({version:'0.2.0-dev',ready:steps>0,x:camera.position.x,z:camera.position.z,mu,pressure,rate,refVolume,remaining,refRunning,pump,batchSavings,inventory:{...inventory},reservations:{...reservations},soundOn,assets:{...loadState},steps,leafCount:count});
R.setAnimationLoop(frame);
