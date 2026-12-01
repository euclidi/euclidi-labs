import * as T from 'three';
import {setupReference} from './private-reference.js?v=0.3.1';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {furnish} from './fixtures.js?v=0.3.0';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
if(document.body.dataset.project!=='equine-facility')throw Error('Wrong project: clinical renderer requires its own entrypoint');
const $=id=>document.getElementById(id), view=$('view');
const S=new T.Scene();S.background=new T.Color(0x272b2c);
const camera=new T.PerspectiveCamera(41,1,.035,100);
const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.96;
view.prepend(renderer.domElement);
const pmrem=new T.PMREMGenerator(renderer);const env=new RoomEnvironment();S.environment=pmrem.fromScene(env,.05).texture;env.dispose();pmrem.dispose();S.environmentIntensity=.59;
S.add(new T.HemisphereLight(0xe9eff0,0x777b78,1.10));const sun=new T.DirectionalLight(0xfff8ec,1.75);sun.position.set(-9,19,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:60});sun.shadow.normalBias=.018;S.add(sun);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=1;controls.maxDistance=65;controls.maxPolarAngle=Math.PI/2-.015;
const registry=new Map(),walls=new T.Group(),structure=new T.Group(),high=new T.Group(),fixtures=new T.Group();S.add(walls,structure,high,fixtures);high.visible=false;const doors=[];
function texture(rgb,variation,repeat){const cv=document.createElement('canvas');cv.width=cv.height=256;const ctx=cv.getContext('2d'),im=ctx.createImageData(256,256);let seed=81;for(let i=0;i<65536;i++){seed=(seed*16807)%2147483647;let n=(seed/2147483647-.5)*variation;for(let k=0;k<3;k++)im.data[4*i+k]=Math.max(0,Math.min(255,rgb[k]+n));im.data[4*i+3]=255}ctx.putImageData(im,0,0);const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(...repeat);map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return map}
const M=(c,r=.65,m=0,extra={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...extra});
const rubber=M(0xffffff,.91,0,{map:texture([48,51,52],9,[15,15])}),resin=M(0xffffff,.76,0,{map:texture([62,65,65],7,[10,28])}),wall=M(0xc5c9c5,.73),trim=M(0x4a5051,.43,.48),steel=M(0xc1c9ca,.34,.78),padding=M(0x333a36,.59,0,{map:texture([205,205,205],12,[3,3])}),base=M(0x292d2e,.84),doorMat=M(0xb4bcb9,.48,.2);
// Coherent procedural microstructure: tileable height and derived normal maps, no fake photographs.
function surface(kind,repeat){
const N=256,h=new Float32Array(N*N);let s=kind==='steel'?49:91;
const rnd=()=>{s=s*16807%2147483647;return s/2147483647};
for(let y=0;y<N;y++){let line=rnd();for(let x=0;x<N;x++){let r=rnd();h[y*N+x]=kind==='steel'?line*.82+r*.18:kind==='rubber'?r*.7+Math.sin(x*.57)*Math.sin(y*.61)*.15+.15:r*.65+.15*Math.sin(x*.21+y*.15)+.18}}
const cv=document.createElement('canvas');cv.width=cv.height=N;let c=cv.getContext('2d'),d=c.createImageData(N,N);
for(let y=0;y<N;y++)for(let x=0;x<N;x++){let i=(y*N+x)*4,dx=(h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N])*.6,dy=(h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x])*.6,len=Math.hypot(dx,dy,1);d.data[i]=128-127*dx/len;d.data[i+1]=128-127*dy/len;d.data[i+2]=128+127/len;d.data[i+3]=255}c.putImageData(d,0,0);const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repeat);t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
}
rubber.normalMap=surface('rubber',[14,14]);rubber.normalScale.set(.28,.28);resin.normalMap=surface('resin',[10,28]);resin.normalScale.set(.12,.12);steel.normalMap=surface('steel',[4,4]);steel.normalScale.set(.17,.17);padding.normalMap=surface('rubber',[3,3]);padding.normalScale.set(.12,.12);wall.normalMap=surface('resin',[3,3]);wall.normalScale.set(.06,.06);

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
// Fabricated doorway components, with independent animated leaves.
function frame(g,w,h,d){for(const side of [-1,1])box(.065,h,d,side*(w/2+.0325),h/2,0,trim,g);box(w+.13,.075,d,0,h+.0375,0,trim,g)}
function gate(x,z,w,h,angle,id,dir){
 const g=new T.Group();g.position.set(x,0,z);g.rotation.y=angle;fixtures.add(g);frame(g,w,h,.25);
 box(w*2+.22,.11,.19,dir*w/2,h+.16,.18,trim,g);
 for(const xx of [-w/2,w/2,dir*1.45*w])box(.075,.21,.16,xx,h+.035,.17,steel,g);
 const leaf=new T.Group();g.add(leaf);leaf.position.x=dir*w;const ph=h-.085;
 box(w-.045,ph,.105,0,ph/2+.05,.17,doorMat,leaf);
 for(const side of [-1,1])box(.05,ph,.14,side*(w/2-.055),ph/2+.05,.17,trim,leaf);
 for(const yy of [.09,h-.08])box(w-.06,.065,.15,0,yy,.17,trim,leaf);
 for(const xx of [-w*.32,w*.32]){box(.06,.13,.11,xx,h+.025,.17,steel,leaf);const roller=new T.Mesh(new T.CylinderGeometry(.043,.043,.045,24),steel);roller.rotation.x=Math.PI/2;roller.position.set(xx,h+.12,.18);leaf.add(roller)}
 box(.045,.40,.10,-dir*(w/2-.16),1.16,.26,steel,leaf);
 const door={id,leaf,open:true,value:1,target:1,travel:dir*w,kind:'slide'};doors.push(door);register(id,id==='entry'?'Horse entry sliding door':'Horse exit sliding door','Coated steel',g,{door});
}
gate(3.3,z1,3.3,4.1,0,'entry',-1);gate(b,0,3.3,4.1,Math.PI/2,'exit',1);
function swing(x,z,angle,id,label,w=1,h=2.12){
 const g=new T.Group();g.position.set(x,0,z);g.rotation.y=angle;fixtures.add(g);frame(g,w,h,.18);
 const leaf=new T.Group();leaf.position.x=-w/2+.025;g.add(leaf);const lw=w-.055;
 box(lw,h-.055,.052,lw/2,h/2,0,doorMat,leaf);box(lw-.06,.27,.008,lw/2,.19,.034,steel,leaf);box(.025,.04,.095,lw-.10,1.04,.059,steel,leaf);
 for(const y of [.24,1.06,1.89]){const hinge=new T.Mesh(new T.CylinderGeometry(.017,.017,.085,20),steel);hinge.position.set(0,y,0);leaf.add(hinge)}
 const door={id,leaf,kind:'swing',open:true,value:1,target:1,travel:-Math.PI*.48};leaf.rotation.y=door.travel;doors.push(door);register(id,label,'Coated steel',g,{door});
}
for(const [name,z] of rooms)swing(-4.2,z,Math.PI/2,'door-'+name,'Service room door · '+name);
swing(-5.525,8.3,0,'staff-entry','Staff entrance',1.12);
for(const [i,z] of [-4.05,-1.35,3.95].entries())swing(-2.746,z,Math.PI/2,'arena-access-'+i,'Staff access door '+(i+1),1.08);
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
const items=furnish({parent:fixtures,register,materials:{steel,trim,wall}});let selected=null;
function report(){$('loadlist').textContent=items.join('\n');$('status').textContent='Clinical facility · '+registry.size+' independently inspectable objects';}
const presets={overview:[-.15,.5,0,19,20,23],arena:[3.35,.7,0,13,13,18],wash:[-6.8,.8,-6.9,1,5,-1],lab:[-6.8,.8,-4.15,1,5,1],prep:[-6.8,.8,-1.4,1,5,4],brief:[-6.8,.8,1.4,1,5,7],locker:[-6.8,.8,4.15,1,5,10],bath:[-6.8,.8,6.9,1,5,13]};
function focus(k){const p=presets[k]||presets.overview;controls.target.set(...p.slice(0,3));camera.position.set(...p.slice(3));if(k==='overview'&&view.clientWidth/view.clientHeight<.9)camera.position.sub(controls.target).multiplyScalar(1.35).add(controls.target);controls.update()}
function select(id){selected=registry.get(id)||null;$('focusObject').disabled=!selected;$('operateDoor').disabled=!selected?.door;$('operateDoor').textContent=selected?.door?(selected.door.open?'Close door':'Open door'):'Operate door';$('objectList').value=selected?.id||'';$('selected').textContent=selected?.label||'Select a surface or object';$('properties').textContent=selected?selected.material+(selected.source?' · '+selected.source:'')+(selected.validation?' · '+selected.validation:''):'';$('wet').disabled=$('dry').disabled=!selected||!!selected.referenceOnly;$('wet').value=selected?selected.wet*100:0;$('wetvalue').value=$('wet').value+'%'}
function refreshObjects(){const el=$('objectList');el.replaceChildren(new Option('Select object…',''),...[...registry.values()].map(o=>new Option(o.label,o.id)));el.value=selected?.id||'';report()}refreshObjects();$('objectList').onchange=e=>select(e.target.value);
function setWet(v){if(!selected||selected.referenceOnly)return;selected.wet=T.MathUtils.clamp(v,0,1);for(const mesh of selected.meshes)for(const m of [].concat(mesh.material))if('roughness' in m)m.roughness=T.MathUtils.lerp(m.userData.dryRoughness,.16,selected.wet);$('wet').value=selected.wet*100;$('wetvalue').value=Math.round(selected.wet*100)+'%'}
$('wet').oninput=e=>setWet(Number(e.target.value)/100);$('dry').onclick=()=>setWet(0);
$('focusObject').onclick=()=>{if(!selected)return;const b=new T.Box3().setFromObject(selected.root),size=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),dist=Math.max(1.4,Math.max(size.x,size.y,size.z)*1.8);const dir=camera.position.clone().sub(controls.target).normalize();controls.target.copy(c);camera.position.copy(c).addScaledVector(dir,dist);controls.update()};
$('operateDoor').onclick=()=>{const d=selected?.door;if(!d)return;d.open=!d.open;d.target=d.open?1:0;$('operateDoor').textContent=d.open?'Close door':'Open door'};
const ray=new T.Raycaster();let start=null;renderer.domElement.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY]});renderer.domElement.addEventListener('pointerup',e=>{if(!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return;const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),camera);const hits=ray.intersectObjects([fixtures,structure,walls,high],true);const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true};const hit=hits.find(h=>visible(h.object));select(hit?.object.userData.assetId)});
$('room').onchange=e=>focus(e.target.value);$('overview').onclick=()=>{focus('overview');$('room').value='overview'};$('plan').onclick=()=>{controls.target.set(0,0,0);camera.position.set(0,31,.001);controls.update()};$('walls').onclick=()=>{high.visible=!high.visible;$('walls').setAttribute('aria-pressed',String(high.visible))};
new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;renderer.setSize(w,h);camera.aspect=w/Math.max(1,h);camera.fov=w/h<.9?55:41;camera.updateProjectionMatrix()}).observe(view);
focus('overview');report();let last=performance.now();renderer.setAnimationLoop(now=>{const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;for(const d of doors){const delta=d.target-d.value;d.value+=Math.sign(delta)*Math.min(Math.abs(delta),dt*1.25);if(d.kind==='slide')d.leaf.position.x=d.travel*d.value;else d.leaf.rotation.y=d.travel*d.value}controls.update();renderer.render(S,camera)});
let referenceState={loaded:false,meshes:0,images:0,persisted:false};setupReference({parent:fixtures,register,remove:id=>{if(selected?.id===id)select(null);registry.delete(id)},refresh:refreshObjects,focus:id=>{select(id);$('focusObject').click()},onState:v=>referenceState=v});
window.__equineReadOnly=()=>({version:'0.3.1-dev',reference:{...referenceState},fixtures:items.length,objects:registry.size,doors:doors.map(d=>({id:d.id,open:d.open,fraction:d.value})),selected:selected?.id||null,wet:selected?.wet||0,walls:high.visible,room:$('room').value});