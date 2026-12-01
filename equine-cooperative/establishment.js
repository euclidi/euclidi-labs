import * as T from 'three';
import {PLAN,rect,walkable,routeAudit} from './layout.mjs';
const F=PLAN.fixtures;
import {tubeFlow,advanceTank,waveStep,ballisticFlight,impactGrid,cylinderVolumeHeight,referenceJet} from './fluid.mjs?v=0.3.0';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {PointerLockControls} from 'three/addons/controls/PointerLockControls.js';
if(document.body.dataset.project!=='equine-cooperative')throw Error('Wrong project: storefront requires its own entrypoint');
const $=id=>document.getElementById(id),view=$('view');
$('status').style.maxWidth='min(620px,calc(100% - 24px))';
const panel=document.createElement('section');panel.style.cssText='position:absolute;right:12px;top:96px;max-height:calc(100% - 160px);overflow:auto;background:#171a18ed;border:1px solid #666b64;padding:14px;width:min(300px,calc(100% - 24px));display:none;color:#e8e9df;z-index:3';
panel.innerHTML='<strong>REFERENCE FLUID STATION</strong><p>Independent closed-loop test; no biological material.</p><label>Dynamic viscosity <output id="muOut">1.0 mPa·s</output><input id="mu" type="range" min="0" max="3" value="0" step=".01" style="width:100%"></label><p id="flowOut"></p><label>Supply pressure <output id="pressureOut">1200 Pa</output><input id="pressure" type="range" min="0" max="1200" step="50" value="1200" style="width:100%"></label><p id="tankOut"></p><button id="refRun">Pause transfer</button> <button id="resetFlow">Refill / reset</button><p style="font-size:11px;color:#b7b9b1">Ideal pressure-driven tube model, not a calibrated veterinary assay.</p>';
view.append(panel);
const reception=document.createElement('section');reception.style.cssText=panel.style.cssText;
reception.innerHTML='<strong>COOPERATIVE / ORDER DESK</strong><p>Simulated inventory · fictional batches · no real transactions.</p><label>Inventory <select id="batch" style="width:100%"><option value="A">A / chilled shipment</option><option value="B">B / frozen inventory</option></select></label><p id="stock"></p><button id="reserve">Reserve one unit</button> <button id="cancelOrder">Cancel reservation</button><p id="orderMsg" role="status"></p>';
view.append(reception);
const stockKey='euclidi.equine-cooperative.stock.v1',initialStock={A:12,B:8},inventory={...initialStock},reservations={A:0,B:0};
let stockPersistent=false;
try{const saved=JSON.parse(localStorage.getItem(stockKey)||'null');if(saved&&['A','B'].every(k=>Number.isInteger(saved[k])&&saved[k]>=0&&saved[k]<=initialStock[k]))for(const k of ['A','B']){reservations[k]=saved[k];inventory[k]=initialStock[k]-saved[k];}stockPersistent=true;}catch{}
function saveStock(){try{localStorage.setItem(stockKey,JSON.stringify(reservations));stockPersistent=true;}catch{stockPersistent=false;}}

function showStock(){const id=$('batch').value;$('stock').textContent='Available '+inventory[id]+' · Reserved '+reservations[id];$('reserve').disabled=inventory[id]===0;$('cancelOrder').disabled=reservations[id]===0;}
$('batch').onchange=showStock;$('reserve').onclick=()=>{const id=$('batch').value;if(inventory[id]){inventory[id]--;reservations[id]++;saveStock();$('orderMsg').textContent='Simulation reservation recorded.';}showStock();};
$('cancelOrder').onclick=()=>{const id=$('batch').value;if(reservations[id]){inventory[id]++;reservations[id]--;saveStock();$('orderMsg').textContent='Simulation reservation cancelled.';}showStock();};showStock();
function togglePanel(p,other){const opening=p.style.display==='none';p.style.display=opening?'block':'none';other.style.display='none';if(opening&&document.pointerLockElement)document.exitPointerLock();}
$('orders').onclick=()=>togglePanel(reception,panel);$('fluid').onclick=()=>togglePanel(panel,reception);
const S=new T.Scene();S.background=new T.Color(0xa1afa4);S.fog=new T.FogExp2(0xa1afa4,.018);
const camera=new T.PerspectiveCamera(65,1,.035,125);camera.position.set(PLAN.spawn[0],1.68,PLAN.spawn[1]);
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
// Continuous compact site: interior and exterior have separate, non-overlapping finishes.
const paving=M(0x909087,.9),interiorFloor=M(0xa5a29a,.65);
architecturalFinish(paving,'stone');architecturalFinish(interiorFloor,'stone');
slab(14,.22,15,0,-.15,1.5,soil);
slab(9.34,.22,7.34,0,-.09,-.5,interiorFloor);
slab(10.4,.20,6.03,0,-.08,6.185,paving);
slab(3.2,.015,6.03,0,.027,6.185,stone);
for(let x=-4.8;x<=4.8;x+=1.2){if(Math.abs(x)<1.65)continue;for(let z=3.8;z<9.15;z+=1.2)slab(1.17,.018,1.17,x,.031,z,paving,false,.006);}
for(const x of [-5.2,5.2])slab(.12,.1,5.9,x,.04,6.25,concrete,true);
slab(10.4,.1,.12,0,.04,9.2,concrete);
for(let x=-3.6;x<=3.6;x+=1.2)slab(.009,.002,6.45,x,.021,-.5,seal);
for(let z=-3.4;z<2.8;z+=1.2)slab(8.6,.002,.009,0,.021,z,seal);
const roofH=3.2;run(-4.5,4.5,-4,roofH);side(-4,3,-4.5,roofH);side(-4,3,4.5,roofH);
run(-4.5,-3.9,3,roofH);run(3.9,4.5,3,roofH);run(-4.5,4.5,3,.48,2.72);
for(const [a,b] of [[-3.9,-.92],[.92,3.9]]){const w=b-a,x=(a+b)/2;slab(w,.37,.29,x,.185,3,concrete,true);slab(w,2.32,.09,x,1.53,3,glass,true);for(const px of [a,(a+b)/2,b])slab(.055,2.35,.13,px,1.52,3,metal);}
for(const x of [-.95,.95])slab(.12,2.72,.4,x,1.36,3,metal,true);
slab(1.76,.025,.5,0,.032,3,metal);slab(2,.12,.5,0,2.68,3,metal);
slab(9.65,.38,8.4,0,3.39,-.1,concrete);slab(9.7,.16,1.65,0,2.97,3.85,concrete);
slab(4.8,.35,.13,0,3.39,4.105,dark);sign('EQUINE COOPERATIVE','INDEPENDENT EQUINE BREEDING SUPPLY',0,3.39,4.179,4.7,.34);
for(const x of [-4.32,4.32]){slab(.09,2.8,.09,x,1.4,3.43,metal);slab(.21,.1,.2,x,.06,3.43,metal);}
for(let x=-4.2;x<4.4;x+=.6){for(const y of [2.95,3.35]){const pin=new T.Mesh(new T.CircleGeometry(.017,10),seal);pin.position.set(x,y,3.18);group.add(pin)}}
for(const x of [-2.6,0,2.6]){slab(1.5,.065,.15,x,3.12,-1.05,glow);const lamp=new T.PointLight(0xffe9c3,9,5,2);lamp.position.set(x,2.85,-1.05);S.add(lamp);}
 // Public counter and fitted storage. The rear wall is the building envelope, not a clinical wing.
slab(3.8,.88,.8,F.sales.x,.44,F.sales.z,dark,true);slab(F.sales.w,.085,F.sales.d,F.sales.x,.923,F.sales.z,wood,true);
for(let i=0;i<4;i++){const x=-3.13+i*.92;slab(.86,.7,.035,x,.46,F.sales.z+.422,wood);slab(.25,.035,.06,x,.69,F.sales.z+.457,metal);}
sign('ORDER DESK','CHILLED / FROZEN EQUINE BREEDING STOCK',-2,2.37,-3.815,4,.75);
for(const y of [1.24,1.81]){slab(2.4,.05,.38,-2.45,y,-3.65,wood);for(const x of [-3.48,-1.4])slab(.04,.25,.28,x,y-.13,-3.65,metal);}
// Fitted compact insulated cabinet with openable door, interior shelving and status display.
const cx=F.cold.x,cz=F.cold.z;colliders.push(rect(cx,cz,F.cold.w,F.cold.d));slab(1.25,.07,.68,cx,.035,cz,metal,true);slab(1.25,.085,.68,cx,1.7075,cz,white);slab(.065,1.63,.68,cx-.5925,.86,cz,white,true);slab(.065,1.63,.68,cx+.5925,.86,cz,white,true);slab(1.12,1.63,.06,cx,.86,cz-.31,white,true);
for(const y of [.38,.76,1.14]){slab(1.1,.028,.56,cx,y,cz,metal);for(let i=0;i<9;i++)slab(.008,.012,.52,cx-.48+i*.12,y+.02,cz,seal);}
const coldDoor=new T.Group();coldDoor.position.set(cx+.60,.045,cz+.35);S.add(coldDoor);
function doorPart(w,h,d,x,y,z,m){const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,.006),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;coldDoor.add(o);return o;}
doorPart(1.18,1.60,.065,-.60,.81,.015,white);doorPart(1.07,1.49,.018,-.60,.81,-.029,seal);doorPart(.045,.40,.085,-1.06,1.1,.085,metal);
const coldScreen=document.createElement('canvas');coldScreen.width=256;coldScreen.height=96;const cc=coldScreen.getContext('2d');const coldMap=new T.CanvasTexture(coldScreen);coldMap.colorSpace=T.SRGBColorSpace;const screen=new T.Mesh(new T.PlaneGeometry(.26,.097),M(0xffffff,.55,0,{map:coldMap}));screen.position.set(cx,1.81,cz+.355);S.add(screen);
let coldOpen=false,coldAngle=0,coldTemp=4;
function updateColdScreen(){cc.fillStyle='#111b1a';cc.fillRect(0,0,256,96);cc.fillStyle='#b8e2c4';cc.font='bold 32px monospace';cc.fillText(coldTemp.toFixed(1)+' °C',12,39);cc.font='17px monospace';cc.fillText(coldOpen?'DOOR OPEN':'DEMO / CHILLED',12,73);coldMap.needsUpdate=true;}
updateColdScreen();
sign('COLD STORAGE','STAFF ONLY',cx,2.1,-3.81,1.45,.45);
// Staff service alcove is screened from the public water and reference stations; access stays open at the center.
slab(F.partition.w,2.65,F.partition.d,F.partition.x,1.325,F.partition.z,concrete,true);
sign('STAFF AREA','STOCK / ORDER FULFILMENT',F.partition.x,2.15,F.partition.z+.076,1.7,.4);
slab(.08,2.65,.2,F.partition.x-F.partition.w/2,1.325,F.partition.z,metal);
 // Compact customer water counter, two spouts and a real trough grate.
// Wall-mounted water bar: customer faces the left wall from the central aisle.
const wx=F.water.x,wz=F.water.z;
slab(.75,.83,1.65,wx,.415,wz,concrete,true);slab(F.water.w,.08,F.water.d,wx,.87,wz,stone,true);
sign('WATER','POTABLE',wx+.378,.45,wz,1.45,.4,Math.PI/2);
slab(.35,.055,1.52,wx+.16,.935,wz,metal);
for(let i=0;i<25;i++)slab(.31,.009,.009,wx+.16,.967,wz-.72+i*.06,seal);
function pipe(points,r,mat=metal){const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));const o=new T.Mesh(new T.TubeGeometry(curve,32,r,12,false),mat);o.castShadow=true;group.add(o);return o}
const spouts=[];
for(const z of [wz-.4,wz+.4]){pipe([[wx-.18,.94,z],[wx-.18,1.2,z],[wx-.07,1.34,z],[wx+.13,1.31,z],[wx+.16,1.23,z]],.022);spouts.push({x:wx+.16,y:1.23,z,end:.967});}
 // Small frontage basin with two upward water jets.
const pools=[];const px=F.basin.x,pz=F.basin.z;
slab(2.4,.3,1.5,px,.15,pz,concrete,true);slab(2.14,.04,1.24,px,.32,pz,dark);
const ref=new Reflector(new T.PlaneGeometry(2.12,1.22),{textureWidth:384,textureHeight:384,color:0x748e83,clipBias:.003});ref.rotation.x=-Math.PI/2;ref.position.set(px,.35,pz);S.add(ref);
const pn=33,pg=new T.PlaneGeometry(2.12,1.22,pn-1,pn-1);pg.rotateX(-Math.PI/2);
const water=new T.Mesh(pg,new T.MeshPhysicalMaterial({color:0x6d9d94,roughness:.17,metalness:.16,transparent:true,opacity:.27,depthWrite:false,clearcoat:1}));water.position.set(px,.36,pz);S.add(water);
pools.push({x:px,z:pz,width:2.12,depth:1.22,n:pn,h:new Float64Array(pn*pn),v:new Float64Array(pn*pn),scratch:new Float64Array(pn*pn),mesh:water,ref});
for(const z of [pz-.69,pz+.69])slab(2.38,.14,.12,px,.39,z,stone);
for(const x of [px-1.14,px+1.14])slab(.12,.14,1.48,x,.39,pz,stone);
for(const x of [px-.55,px+.55]){pipe([[x,.32,pz],[x,.43,pz]],.025);spouts.push({x,y:.43,z:pz,end:.36,up:1.6,pool:pools[0]})}
 // Bench for waiting customers.
slab(F.bench.w,.08,F.bench.d,F.bench.x,.47,F.bench.z,wood,true);for(const x of [F.bench.x-.77,F.bench.x+.77])slab(.12,.42,.42,x,.23,F.bench.z,dark,true);
// Custom botanical geometry: individual curved leaf blades, branching vines and clustered undergrowth.
const leafGeo=new T.BufferGeometry();leafGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.055,.065,.014,-.07,.135,0,0,.22,.025,.07,.135,0,.055,.065,.014,0,.11,.04],3));leafGeo.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);leafGeo.computeVertexNormals();
const leafM=M(0xffffff,.81,0,{side:T.DoubleSide});const leaves=new T.InstancedMesh(leafGeo,leafM,15000);leaves.castShadow=true;leaves.receiveShadow=true;S.add(leaves);const temp=new T.Object3D();let count=0;
function leaf(x,y,z,s,rx,ry,rz){if(count>=15000)return;temp.position.set(x,y,z);temp.scale.setScalar(s);temp.rotation.set(rx,ry,rz);temp.updateMatrix();leaves.setMatrixAt(count,temp.matrix);leaves.setColorAt(count,new T.Color().setHSL(.19+rand()*.085,.24+rand()*.22,.16+rand()*.2));count++}
function bed(x,z,w,d){slab(w,.46,d,x,.23,z,concrete,true);slab(w-.18,.045,d-.18,x,.47,z,soil);
 for(let i=0;i<Math.floor(w*d*44);i++){let px=x+(rand()-.5)*(w-.2),pz=z+(rand()-.5)*(d-.2),h=.48+rand()*.5;leaf(px,h,pz,.7+rand()*1.5,rand()*1.8,rand()*6.28,(rand()-.5)*1.5)}}
for(const x of [-5.35,5.35])bed(x,-.1,1.15,7);
bed(-3.15,6.8,2.1,.8);bed(5.2,5.6,1.1,2.8);
for(let x=-4.2;x<=4.2;x+=.38){if(Math.abs(x)<1.05)continue;const length=.7+rand()*1.6,pts=[];for(let i=0;i<=12;i++){const t=i/12,px=x+Math.sin(t*6+length)*.11,y=3.12-length*t,z=3.24+.06*Math.cos(t*8);pts.push([px,y,z]);for(let j=0;j<3;j++)leaf(px+(rand()-.5)*.23,y+(rand()-.5)*.14,z+.03,.45+rand()*.6,rand()*2,rand()*6.28,rand()*3-1.5)}pipe(pts,.008,moss)}
leaves.count=count;leaves.instanceMatrix.needsUpdate=true;
// Real-model candidates, loaded independently from the existing clinical study.
const modelLoader=new GLTFLoader();
async function prop(name,x,z,h,y=0){loadState[name]='loading';try{const res=await fetch('https://api.polyhaven.com/files/'+name);if(!res.ok)throw Error(res.status);const json=await res.json();const url=json.gltf?.['1k']?.gltf?.url;if(!url)throw Error('missing gltf');const o=(await modelLoader.loadAsync(url)).scene;const b=new T.Box3().setFromObject(o),v=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());if(v.y<=0)throw Error('bounds');const scale=h/v.y;o.scale.setScalar(scale);o.position.set(x-c.x*scale,y-b.min.y*scale,z-c.z*scale);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});S.add(o);o.updateMatrixWorld(true);if(y===0){const bb=new T.Box3().setFromObject(o),box=[bb.min.x,bb.max.x,bb.min.z,bb.max.z];const audit=routeAudit([...colliders,box]);if(!audit.ok){S.remove(o);loadState[name]='rejected: circulation';return;}colliders.push(box);layoutAudit=audit;}loadState[name]='loaded'}catch{loadState[name]='unavailable'}}
prop('metal_stool_01',-2.1,-3.05,.68);prop('potted_plant_01',-3.9,2.25,.65);prop('industrial_wall_sconce',-3.7,-3.6,.35,2.6);
// Separate fluid-reference rig: ideal pressure-driven tube with fixed geometry.
const rx=F.reference.x,rz=F.reference.z;slab(1.65,.85,.75,rx,.425,rz,dark,true);slab(F.reference.w,.1,F.reference.d,rx,.9,rz,stone,true);
pipe([[rx-.33,1.1,rz-.2],[rx-.33,1.24,rz-.2],[rx,1.26,rz-.2],[rx+.33,1.24,rz-.2],[rx+.33,1.14,rz-.2]],.006);
slab(.78,.035,.45,rx,.978,rz-.05,metal);
sign('REFERENCE TEST','REFERENCE FLUID',rx-.828,.45,rz,.77,.4,-Math.PI/2);
const reference={x:rx+.33,y:1.14,z:rz-.2,end:1.0};spouts.push(reference);
const fluidMat=new T.MeshPhysicalMaterial({color:0x9abcc1,roughness:.075,metalness:.05,transparent:true,opacity:.73,clearcoat:1,depthWrite:false});
const drops=new T.InstancedMesh(new T.SphereGeometry(1,8,6),fluidMat,spouts.length*28);S.add(drops);
const jets=[];for(const s of spouts){const g=new T.CylinderGeometry(1,1,1,12);const o=new T.Mesh(g,fluidMat);o.position.set(s.x,(s.y+s.end)/2,s.z);o.scale.set(.009,s.y-s.end,.009);S.add(o);jets.push(o)}
let pump=true,mu=1,rate=0,refVolume=0,remaining=100,refRunning=true,steps=0,pressure=1200,waveClock=0;const gravity=9.81;
const flow=()=>tubeFlow(mu,pressure).rate;
function updateFluid(){mu=10**Number($('mu').value);pressure=Number($('pressure').value);const f=tubeFlow(mu,pressure),jet=referenceJet(mu,f.rate);rate=f.rate;$('muOut').value=mu.toFixed(1)+' mPa·s';$('pressureOut').value=pressure+' Pa';$('flowOut').textContent='Ideal flow '+rate.toFixed(3)+' mL/s · Reynolds '+f.reynolds.toFixed(0)+' · '+(f.reynolds<2300?'laminar range':'outside laminar range')+' · We '+jet.weber.toPrecision(2)+' · Oh '+jet.ohnesorge.toPrecision(2);}
$('mu').oninput=$('pressure').oninput=updateFluid;
$('refRun').onclick=()=>{refRunning=!refRunning;$('refRun').textContent=refRunning?'Pause transfer':'Resume transfer'};
$('resetFlow').onclick=()=>{$('mu').value='0';$('pressure').value='1200';refVolume=0;remaining=100;refRunning=true;$('refRun').textContent='Pause transfer';updateFluid()};
updateFluid();$('pump').onclick=()=>{pump=!pump;$('pump').textContent='Water: '+(pump?'on':'off')};
// Make the accumulated volume visible as actual changing liquid heights in two sight glasses.
const vessel=new T.MeshPhysicalMaterial({color:0xd3eeea,roughness:.1,transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide});
const levels=[],vesselRadius=.019,vesselHeight=cylinderVolumeHeight(100,vesselRadius),vesselBase=1.0;
for(const x of [rx-.33,rx+.33]){const body=new T.Mesh(new T.CylinderGeometry(vesselRadius+.0015,vesselRadius+.0015,vesselHeight+.014,40,1,true),vessel);body.position.set(x,vesselBase+(vesselHeight+.014)/2,rz-.2);S.add(body);const level=new T.Mesh(new T.CylinderGeometry(vesselRadius,vesselRadius,1,40),fluidMat);level.position.set(x,vesselBase,rz-.2);S.add(level);levels.push(level);slab(.065,.014,.065,x,vesselBase-.007,rz-.2,metal);for(let i=1;i<=5;i++){const tick=new T.Mesh(new T.BoxGeometry(i===5?.012:.008,.0007,.0008),white);tick.position.set(x+.011,vesselBase+vesselHeight*i/5,rz-.179);S.add(tick);}}
function tankLevels(){[remaining,refVolume].forEach((v,i)=>{const h=cylinderVolumeHeight(v,vesselRadius);levels[i].scale.y=Math.max(.0001,h);levels[i].position.y=vesselBase+h/2;levels[i].visible=h>0;});}
tankLevels();
// Batch repeated architectural meshes (same geometry and material) without altering collision data.
const bins=new Map(),cachedGeometry=new Set(geoCache.values());for(const o of [...group.children]){if(!o.isMesh||!o.geometry||o.material.transparent||!cachedGeometry.has(o.geometry))continue;const k=o.geometry.uuid+'/'+o.material.uuid;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o);}
let batchSavings=0;for(const items of bins.values()){if(items.length<4)continue;const first=items[0],batch=new T.InstancedMesh(first.geometry,first.material,items.length);batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;items.forEach((o,i)=>{o.updateMatrix();batch.setMatrixAt(i,o.matrix);group.remove(o);});batch.instanceMatrix.needsUpdate=true;group.add(batch);batchSavings+=items.length-1;}
const control=new PointerLockControls(camera,R.domElement);$('walk').onclick=()=>{$('walk').blur();try{control.lock()}catch{}};control.addEventListener('lock',()=>{$('walk').textContent='Esc to release'});control.addEventListener('unlock',()=>{$('walk').textContent='Enter / mouse look'});
function nearestStation(){let best=null,dist=1.15;for(const name of ['reception','water','reference','stock']){const [x,z]=PLAN.stations[name],d=Math.hypot(camera.position.x-x,camera.position.z-z);if(d<dist){best=name;dist=d;}}return best;}
function useStation(){const name=nearestStation();if(name==='reception')$('orders').click();else if(name==='reference')$('fluid').click();else if(name==='water')$('pump').click();else if(name==='stock'){if(camera.position.x>cx-.9&&camera.position.z>cz+.25&&camera.position.z<cz+1.65)return;coldOpen=!coldOpen;updateColdScreen();}}
$('interact').onclick=useStation;
const keys=new Set();window.addEventListener('keydown',e=>{if(e.target?.matches?.('input,textarea,select'))return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft'].includes(e.code)){keys.add(e.code);e.preventDefault()}if(e.code==='Escape'){panel.style.display=reception.style.display='none';}if(e.code==='KeyE'&&!e.repeat)useStation();});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());
let audio=null,noiseGain=null,stepGain=null,footTimer=0,soundOn=false;
$('sound').onclick=async()=>{soundOn=!soundOn;$('sound').textContent=soundOn?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',String(soundOn));if(soundOn){if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();const b=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),a=b.getChannelData(0);let v=0;for(let i=0;i<a.length;i++){v=.95*v+.05*(Math.random()*2-1);a[i]=v;}const source=audio.createBufferSource();source.buffer=b;source.loop=true;const filter=audio.createBiquadFilter();filter.type='bandpass';filter.frequency.value=1100;filter.Q.value=.4;noiseGain=audio.createGain();noiseGain.gain.value=0;source.connect(filter).connect(noiseGain).connect(audio.destination);source.start();}await audio.resume();}else if(noiseGain)noiseGain.gain.setTargetAtTime(0,audio.currentTime,.1);};
function footstep(){if(!audio||!soundOn)return;const b=audio.createBuffer(1,Math.floor(audio.sampleRate*.11),audio.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.exp(-i/(a.length*.16));const source=audio.createBufferSource();source.buffer=b;const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=480;const g=audio.createGain();g.gain.value=.12;source.connect(f).connect(g).connect(audio.destination);source.start();}
let drag=null;R.domElement.addEventListener('pointerdown',e=>{if(!control.isLocked){drag=[e.clientX,e.clientY];R.domElement.setPointerCapture(e.pointerId)}});R.domElement.addEventListener('pointermove',e=>{if(!drag||control.isLocked)return;const q=new T.Euler().setFromQuaternion(camera.quaternion,'YXZ');q.y-=(e.clientX-drag[0])*.004;q.x=T.MathUtils.clamp(q.x-(e.clientY-drag[1])*.004,-1.45,1.45);camera.quaternion.setFromEuler(q);drag=[e.clientX,e.clientY]});R.domElement.addEventListener('pointerup',()=>drag=null);R.domElement.addEventListener('pointercancel',()=>drag=null);
const nav=document.createElement('div');nav.style.cssText='position:absolute;bottom:65px;left:12px;display:none;grid-template-columns:repeat(3,44px);gap:4px;z-index:2;touch-action:none';nav.innerHTML='<span></span><button data-key="KeyW">↑</button><span></span><button data-key="KeyA">←</button><button data-key="KeyS">↓</button><button data-key="KeyD">→</button>';view.append(nav);if(matchMedia('(pointer:coarse)').matches)nav.style.display='grid';for(const b of nav.querySelectorAll('button')){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(b.dataset.key)}
let layoutAudit=routeAudit(colliders);const doorBounds=new T.Box3();let doorObstacle=null;function free(x,z){return walkable(x,z,colliders)&&(!doorObstacle||walkable(x,z,[doorObstacle]));}
const dir=new T.Vector3(),right=new T.Vector3(),delta=new T.Vector3(),upAxis=new T.Vector3(0,1,0);let simTime=0,last=performance.now();
new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;if(w&&h){R.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}}).observe(view);
function frame(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;simTime+=dt;steps++;coldAngle+=( (coldOpen?Math.PI*.52:0)-coldAngle)*(1-Math.exp(-dt*8));coldDoor.rotation.y=coldAngle;coldDoor.updateMatrixWorld(true);doorBounds.setFromObject(coldDoor);doorObstacle=[doorBounds.min.x,doorBounds.max.x,doorBounds.min.z,doorBounds.max.z];coldTemp+=( (coldOpen?20:4)-coldTemp)*(1-Math.exp(-dt/(coldOpen?65:120)));if(steps%20===1)updateColdScreen();
 camera.getWorldDirection(dir);dir.y=0;dir.normalize();right.crossVectors(dir,upAxis);delta.set(0,0,0);if(keys.has('KeyW')||keys.has('ArrowUp'))delta.add(dir);if(keys.has('KeyS')||keys.has('ArrowDown'))delta.sub(dir);if(keys.has('KeyD')||keys.has('ArrowRight'))delta.add(right);if(keys.has('KeyA')||keys.has('ArrowLeft'))delta.sub(right);if(delta.lengthSq()&&panel.style.display==='none'&&reception.style.display==='none'){delta.normalize().multiplyScalar(dt*(keys.has('ShiftLeft')?4.5:2.65));const ox=camera.position.x,oz=camera.position.z;if(free(ox+delta.x,oz))camera.position.x+=delta.x;if(free(camera.position.x,oz+delta.z))camera.position.z+=delta.z;footTimer+=Math.hypot(camera.position.x-ox,camera.position.z-oz);if(footTimer>.9){footTimer=0;footstep();}}
 if(audio&&noiseGain&&soundOn){const d=Math.min(Math.hypot(camera.position.x-px,camera.position.z-pz),Math.hypot(camera.position.x-wx,camera.position.z-wz));noiseGain.gain.setTargetAtTime(pump?.12/(1+d*.18):0,audio.currentTime,.15);}
 let index=0;for(let j=0;j<spouts.length;j++){const s=spouts[j],isRef=s===reference,on=isRef?(refRunning&&remaining>0&&rate>0):pump,relative=isRef?Math.min(1,rate/flowAtWater):1;const up=s.up||0,end=isRef?1+cylinderVolumeHeight(refVolume,.019):s.end,duration=ballisticFlight(s.y-end,up,gravity);jets[j].position.y=(s.y+end)/2;jets[j].scale.y=s.y-end;jets[j].visible=on&&relative>.035&&!s.pool;jets[j].scale.x=jets[j].scale.z=(isRef?.004:.010)*Math.sqrt(relative);for(let i=0;i<28;i++){const cadence=(isRef?Math.max(.06,relative):1)*2,phase=(simTime*cadence+i/28)%1,t=phase*duration;if(on&&s.pool&&phase<dt*cadence)impactGrid(s.pool.v,s.pool.n,s.x-s.pool.x+Math.sin(i*11.3)*.075,s.z-s.pool.z,s.pool.width,s.pool.depth,-.00032);temp.position.set(s.x+Math.sin(i*11.3)*(s.pool?.075:.004)*phase,s.y+up*t-.5*gravity*t*t,s.z+Math.cos(i*13.2)*.004);const scale=on&&(!isRef||relative>.003)?(isRef?.004:.011)*Math.max(.35,Math.sqrt(relative)):0;temp.scale.set(scale,scale*(1+2*phase),scale);temp.rotation.set(0,0,0);temp.updateMatrix();drops.setMatrixAt(index++,temp.matrix)}}
 if(refRunning&&remaining>0){const tank=advanceTank(remaining,100,rate,dt);remaining=tank.remaining;refVolume=tank.received;}
 tankLevels();drops.instanceMatrix.needsUpdate=true;
 waveClock+=dt;while(waveClock>=1/120){waveClock-=1/120;for(const p of pools)waveStep(p.h,p.v,p.n,p.width/(p.n-1),1/120,.55,2.4,p.depth/(p.n-1),p.scratch);}
 for(const p of pools){const a=p.mesh.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,p.h[i]);a.needsUpdate=true;p.mesh.geometry.computeVertexNormals();}
 if(steps%15===0)$('tankOut').textContent='Supply '+remaining.toFixed(1)+' mL · collected '+refVolume.toFixed(1)+' mL';
 if(steps%20===1){const station=nearestStation();$('interact').disabled=!station;$('interact').textContent=station?'Use '+station:'Use / E';const n=Object.values(loadState).filter(x=>x==='loaded').length,failed=Object.values(loadState).filter(x=>x==='unavailable'||x.startsWith('rejected')).length;$('status').textContent='WASD / drag or mouse lock · E near counter, cold cabinet or reference station · '+n+' assets loaded, '+failed+' unavailable · reference volume '+refVolume.toFixed(1)+' mL';}
 R.render(S,camera)}
const flowAtWater=tubeFlow(1,1200).rate;
window.__equineEstablishment=()=>({project:'equine-cooperative',version:'0.4.0-dev',ready:steps>0,x:camera.position.x,z:camera.position.z,mu,pressure,rate,refVolume,remaining,refRunning,pump,batchSavings,inventory:{...inventory},reservations:{...reservations},stockPersistent,coldOpen,coldTemp,vesselHeight,poolPeak:Math.max(...pools[0].h.map(Math.abs)),layout:layoutAudit,station:nearestStation(),soundOn,assets:{...loadState},steps,leafCount:count});
R.setAnimationLoop(frame);
