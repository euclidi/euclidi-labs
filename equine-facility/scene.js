import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const $=id=>document.getElementById(id), view=$('view');
const S=new T.Scene();S.background=new T.Color(0x272b2c);
const camera=new T.PerspectiveCamera(41,1,.035,100);
const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
view.prepend(renderer.domElement);
const pmrem=new T.PMREMGenerator(renderer);const env=new RoomEnvironment();S.environment=pmrem.fromScene(env,.05).texture;env.dispose();pmrem.dispose();S.environmentIntensity=.72;
S.add(new T.HemisphereLight(0xeaf3fa,0x747876,1.45));const sun=new T.DirectionalLight(0xfffbf3,2.65);sun.position.set(-9,19,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:60});sun.shadow.normalBias=.018;S.add(sun);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=1;controls.maxDistance=65;controls.maxPolarAngle=Math.PI/2-.015;
const registry=new Map(),walls=new T.Group(),structure=new T.Group(),high=new T.Group(),fixtures=new T.Group();S.add(walls,structure,high,fixtures);high.visible=false;
function texture(rgb,variation,repeat){const cv=document.createElement('canvas');cv.width=cv.height=256;const ctx=cv.getContext('2d'),im=ctx.createImageData(256,256);let seed=81;for(let i=0;i<65536;i++){seed=(seed*16807)%2147483647;let n=(seed/2147483647-.5)*variation;for(let k=0;k<3;k++)im.data[4*i+k]=Math.max(0,Math.min(255,rgb[k]+n));im.data[4*i+3]=255}ctx.putImageData(im,0,0);const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(...repeat);map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return map}
const M=(c,r=.65,m=0,extra={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...extra});
const rubber=M(0xffffff,.91,0,{map:texture([48,51,52],9,[15,15])}),resin=M(0xffffff,.76,0,{map:texture([62,65,65],7,[10,28])}),wall=M(0xdedfd8,.68),trim=M(0x4a5051,.43,.48),steel=M(0xc1c9ca,.34,.78),padding=M(0x333a36,.59,0,{map:texture([205,205,205],12,[3,3])}),base=M(0x292d2e,.84),doorMat=M(0xb4bcb9,.48,.2);
function box(w,h,d,x,y,z,m,p=structure){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function register(id,label,material,root,details={}){const meshes=[];root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.userData.assetId=id;o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();for(const m of [].concat(o.material)){if('roughness' in m)m.userData.dryRoughness=m.roughness}meshes.push(o)}});registry.set(id,{id,label,material,root,meshes,wet:0,...details});return root}
box(19.3,.38,17,-.0,-.23,0,base);
register('arena-floor','Collection arena flooring','Non-slip rubber',box(12.192,.12,12.192,3.35,-.06,0,rubber),{dryFriction:'Not calibrated'});
register('service-floor','Service wing flooring','Sealed resin',box(6.8,.12,16.6,-6.15,-.06,0,resin));
function wallX(a,b,z,full=2.85,low=.78){box(b-a,low,.16,(a+b)/2,low/2,z,wall,walls);box(b-a,full-low,.16,(a+b)/2,(full+low)/2,z,wall,high);box(b-a,.12,.19,(a+b)/2,.06,z,trim,walls)}
function wallZ(a,b,x,full=2.85,low=.78){box(.16,low,b-a,x,low/2,(a+b)/2,wall,walls);box(.16,full-low,b-a,x,(full+low)/2,(a+b)/2,wall,high);box(.19,.12,b-a,x,.06,(a+b)/2,trim,walls)}
const a=-2.746,b=9.446,z0=-6.096,z1=6.096;
wallX(a,b,z0,5.25,1.8);wallX(a,1.65,z1,5.25);wallX(4.95,b,z1,5.25);
wallZ(z0,-1.65,b,5.25);wallZ(1.65,z1,b,5.25);
wallZ(-8.3,8.3,-9.55,2.85,1.0);wallX(-9.55,-2.746,-8.3,2.85,1.6);wallX(-9.55,-6.1,8.3);wallX(-4.95,-2.746,8.3);
const rooms=[['wash',-6.9],['lab',-4.15],['prep',-1.4],['brief',1.4],['locker',4.15],['bath',6.9]];
for(const z of [-5.5,-2.8,0,2.8,5.5])wallX(-9.55,-4.2,z,2.85,.85);
function gaps(x,min,max,openings,h){let s=min;for(const [lo,hi] of openings){if(lo>s)wallZ(s,lo,x,h);s=hi}if(s<max)wallZ(s,max,x,h)}
gaps(-4.2,-8.3,8.3,rooms.map(r=>[r[1]-.5,r[1]+.5]),2.85);
gaps(a,-8.3,8.3,[[-4.6,-3.5],[-1.9,-.8],[3.4,4.5]],5.25);
function gate(x,z,w,h,angle,id){const g=new T.Group();g.position.set(x,0,z);g.rotation.y=angle;fixtures.add(g);for(const s of [-1,1])box(.10,h,.21,s*(w/2+.06),h/2,0,trim,g);box(w+.21,.13,.21,0,h+.065,0,trim,g);const leaf=new T.Group();g.add(leaf);box(w/2,.025,.03,w*.75,h+.16,.12,steel,g);for(let k=0;k<14;k++)box(w/2-.04,.18,.045,w*.75,.1+k*.19,.12,doorMat,leaf);const root=register(id,'Sliding door assembly','Coated steel',g,{open:true,leaf,travel:w/2});return root}
gate(3.3,z1,3.3,3.8,0,'entry');gate(b,0,3.3,3.8,Math.PI/2,'exit');
for(const z of [-4.8,-1.6,1.6,4.8]){box(12.1,.18,.15,3.35,5.12,z,trim,high);for(const x of [.5,6.2]){box(1.4,.08,.24,x,4.99,z,wall,high);box(1.33,.015,.20,x,4.943,z,new T.MeshStandardMaterial({color:0xffffff,emissive:0xe5f6ff,emissiveIntensity:2}),high)}}
const floorGround=new T.Mesh(new T.PlaneGeometry(100,100),base);floorGround.rotation.x=-Math.PI/2;floorGround.position.y=-.44;floorGround.receiveShadow=true;S.add(floorGround);
// Custom padded shell uses a continuous, non-cylindrical loft; separate hardware remains independently authored.
const phantom=new T.Group();phantom.position.set(3.35,0,-.5);fixtures.add(phantom);
const sections=[[-1.04,1.42,.002,.002],[-1.01,1.42,.20,.18],[-.91,1.43,.34,.27],[-.72,1.45,.40,.31],[-.4,1.46,.39,.32],[-.1,1.47,.36,.31],[.22,1.46,.36,.30],[.52,1.44,.39,.29],[.74,1.40,.36,.25],[.88,1.38,.24,.17],[.96,1.37,.002,.002]];
const smooth=new T.CatmullRomCurve3(sections.map(([z,cy,rx,ry])=>new T.Vector3(z,rx,ry)));const centers=sections.map(s=>s[1]);const pos=[],uv=[],idx=[],n=80,m=112;
for(let i=0;i<=m;i++){const t=i/m,v=smooth.getPoint(t),f=t*(centers.length-1),j=Math.min(centers.length-2,Math.floor(f)),cy=T.MathUtils.lerp(centers[j],centers[j+1],f-j);for(let q=0;q<=n;q++){const angle=q/n*Math.PI*2;pos.push(Math.max(.001,v.y)*Math.cos(angle),cy+Math.max(.001,v.z)*Math.sin(angle),v.x);uv.push(q/n,t)}}
for(let i=0;i<m;i++)for(let j=0;j<n;j++){const p=i*(n+1)+j,q=p+n+1;idx.push(p,p+1,q,p+1,q+1,q)}
const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();padding.side=T.DoubleSide;const shell=new T.Mesh(geo,padding);phantom.add(shell);
for(const side of [-1,1]){const curve=new T.CatmullRomCurve3(sections.map(([z,cy,rx,ry])=>new T.Vector3(side*rx*.87,cy-ry*.50,z)));phantom.add(new T.Mesh(new T.TubeGeometry(curve,100,.004,8,false),trim))}
for(const z of [-.65,.53]){box(.76,.055,.60,0,.027,z,steel,phantom);box(.23,.75,.26,0,.43,z,trim,phantom);box(.18,.38,.19,0,.99,z,steel,phantom);for(const x of [-.29,.29])for(const zz of [-.22,.22]){const bolt=new T.Mesh(new T.CylinderGeometry(.027,.027,.025,6),steel);bolt.position.set(x,.065,z+zz);phantom.add(bolt)}const pin=new T.Mesh(new T.CylinderGeometry(.018,.018,.32,20),steel);pin.rotation.z=Math.PI/2;pin.position.set(0,.99,z);phantom.add(pin)}box(.44,.12,1.48,0,1.15,-.06,trim,phantom);
register('phantom','Adjustable padded phantom (custom development geometry)','Vinyl / steel',phantom,{validation:'Not manufacturer validated'});
const loader=new GLTFLoader(),cache=new Map(),loads={};let selected=null;
const assets=[
{id:'wash-rack',model:'steel_frame_shelves_01',label:'Equipment shelving',material:'Steel / shelf panels',x:-8.7,z:-7.1,height:1.85,rot:Math.PI/2},
{id:'wash-cart',model:'industrial_storage_cart',label:'Service cart',material:'Coated metal',x:-5.6,z:-6.9,height:.95},
{id:'lab-desk',model:'metal_office_desk',label:'Laboratory workbench candidate',material:'Painted metal',x:-6.8,z:-4.85,height:.85},
{id:'lab-microscope',model:'industrial_microscope',label:'Microscope candidate',material:'Metal / optical glass',x:-7.1,z:-4.85,y:.86,height:.42},
{id:'prep-rack',model:'steel_frame_shelves_01',label:'Clean supply shelf',material:'Steel / shelf panels',x:-8.6,z:-1.7,height:1.85,rot:Math.PI/2},
{id:'brief-desk',model:'metal_office_desk',label:'Briefing desk',material:'Painted metal',x:-6.8,z:1.15,height:.78},
{id:'brief-stool',model:'metal_stool_01',label:'Staff stool',material:'Metal / upholstery',x:-6.7,z:2.15,height:.75},
{id:'locker-shelf',model:'steel_frame_shelves_02',label:'Staff supply shelving',material:'Steel / shelf panels',x:-8.6,z:4.2,height:1.85,rot:Math.PI/2},
{id:'bath-plunger',model:'plunger',label:'Janitorial plunger',material:'Rubber / wood',x:-8.5,z:7.6,height:.5}];
function report(){const done=Object.values(loads).filter(x=>x==='loaded').length;$('loadlist').textContent=assets.map(a=>a.label+': '+(loads[a.id]||'pending')).join('\n');$('status').textContent='Facility / '+done+' of '+assets.length+' external asset instances loaded · click to inspect';}
async function model(name){if(!cache.has(name))cache.set(name,(async()=>{let url;try{const res=await fetch('https://api.polyhaven.com/files/'+encodeURIComponent(name));if(!res.ok)throw Error(res.status);const j=await res.json();url=j.gltf?.['1k']?.gltf?.url;if(!url)throw Error('No 1k glTF')}catch{url='https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/'+name+'/'+name+'_1k.gltf'}return (await loader.loadAsync(url)).scene})());return cache.get(name)}
async function place(a){loads[a.id]='loading';report();try{const original=await model(a.model);const o=original.clone(true);o.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(o),size=bb.getSize(new T.Vector3());if(!size.y||!Number.isFinite(size.y))throw Error('Invalid bounds');const factor=a.height/size.y;const g=new T.Group();g.position.set(a.x,a.y||0,a.z);g.rotation.y=a.rot||0;g.add(o);o.scale.multiplyScalar(factor);const center=bb.getCenter(new T.Vector3());o.position.sub(new T.Vector3(center.x,bb.min.y,center.z).multiplyScalar(factor));fixtures.add(g);register(a.id,a.label,a.material,g,{source:'Poly Haven / '+a.model});loads[a.id]='loaded'}catch(e){loads[a.id]='unavailable';console.warn('Asset unavailable',a.model,e.message)}report()}
for(const a of assets)place(a);
const presets={overview:[-.2,.2,0,22,24,27],arena:[3.35,.7,0,13,13,18],wash:[-6.8,.8,-6.9,1,5,-1],lab:[-6.8,.8,-4.15,1,5,1],prep:[-6.8,.8,-1.4,1,5,4],brief:[-6.8,.8,1.4,1,5,7],locker:[-6.8,.8,4.15,1,5,10],bath:[-6.8,.8,6.9,1,5,13]};
function focus(k){const p=presets[k]||presets.overview;controls.target.set(...p.slice(0,3));camera.position.set(...p.slice(3));controls.update()}
function select(id){selected=registry.get(id)||null;$('selected').textContent=selected?.label||'Select a surface or object';$('properties').textContent=selected?selected.material+(selected.source?' · '+selected.source:'')+(selected.validation?' · '+selected.validation:''):'';$('wet').disabled=$('dry').disabled=!selected;$('wet').value=selected?selected.wet*100:0;$('wetvalue').value=$('wet').value+'%'}
function setWet(v){if(!selected)return;selected.wet=T.MathUtils.clamp(v,0,1);for(const mesh of selected.meshes)for(const m of [].concat(mesh.material))if('roughness' in m)m.roughness=T.MathUtils.lerp(m.userData.dryRoughness,.16,selected.wet);$('wet').value=selected.wet*100;$('wetvalue').value=Math.round(selected.wet*100)+'%'}
$('wet').oninput=e=>setWet(Number(e.target.value)/100);$('dry').onclick=()=>setWet(0);
const ray=new T.Raycaster();let start=null;renderer.domElement.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]});renderer.domElement.addEventListener('pointerup',e=>{if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return;const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),camera);const hits=ray.intersectObjects([fixtures,structure,walls,high],true);const hit=hits.find(h=>h.object.userData.assetId&&h.object.visible);select(hit?.object.userData.assetId)});
$('room').onchange=e=>focus(e.target.value);$('overview').onclick=()=>{focus('overview');$('room').value='overview'};$('plan').onclick=()=>{controls.target.set(0,0,0);camera.position.set(0,31,.001);controls.update()};$('walls').onclick=()=>{high.visible=!high.visible;$('walls').setAttribute('aria-pressed',String(high.visible))};
new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}).observe(view);
focus('overview');report();renderer.setAnimationLoop(()=>{controls.update();renderer.render(S,camera)});
window.__equineReadOnly=()=>({assets:{...loads},objects:registry.size,selected:selected?.id||null,wet:selected?.wet||0,walls:high.visible,room:$('room').value});