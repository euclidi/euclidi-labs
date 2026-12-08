import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {defaultMap,readPads,choosePad,validMap,input,learnAxis} from './controller.mjs';
const $=x=>document.getElementById(x), C=T.MathUtils.clamp, damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const scene=new T.Scene(), cam=new T.PerspectiveCamera(62,innerWidth/innerHeight,.045,45), renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;document.body.prepend(renderer.domElement);
const m=(color,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
const plaster=m(0xc4c5c3), floor=m(0xb4b5b3), dark=m(0x343a38), steel=m(0x939795,.5,.3), fabric=m(0x515b55), desktop=m(0xb0b4ad), wood=m(0x847b66), rubber=m(0x202322), cabinet=m(0x89928a);
function texture(carpet){let c=document.createElement('canvas');c.width=c.height=128;let g=c.getContext('2d'),im=g.createImageData(128,128),seed=42;for(let i=0;i<128*128;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let v=(seed/4294967296-.5)*(carpet?30:8),b=carpet?92:184;for(let k=0;k<3;k++)im.data[4*i+k]=b+v+(k===1?3:k===2?-4:0);im.data[4*i+3]=255}g.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(carpet?22:12,carpet?14:6);t.anisotropy=4;return new T.MeshStandardMaterial({map:t,roughness:1})}
const carpet=texture(true),paper=texture(false);
const G=(x=0,y=0,z=0,p=scene)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
function mesh(g,mat,x,y,z,p=scene,cast=true){const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o}
function box(w,h,d,x,y,z,mat,p=scene,cast=true){return mesh(new T.BoxGeometry(w,h,d),mat,x,y,z,p,cast)}
function rod(a,b,r,mat,p=scene,r2=r){const v=new T.Vector3(...b).sub(new T.Vector3(...a)),mid=new T.Vector3(...a).addScaledVector(v,.5),o=mesh(new T.CylinderGeometry(r2,r,v.length(),12),mat,...mid.toArray(),p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
function tube(points,r,mat,p=scene){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),Math.max(12,points.length*4),r,7,false),mat,0,0,0,p)}
function rounded(w,h,d,r,mat,x,y,z,p=scene){const s=new T.Shape(),a=w/2,b=h/2,q=Math.min(r,a*.9,b*.9),bevel=Math.min(.004,d*.15);s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.quadraticCurveTo(a,-b,a,-b+q);s.lineTo(a,b-q);s.quadraticCurveTo(a,b,a-q,b);s.lineTo(-a+q,b);s.quadraticCurveTo(-a,b,-a,b-q);s.lineTo(-a,-b+q);s.quadraticCurveTo(-a,-b,-a+q,-b);let geo=new T.ExtrudeGeometry(s,{depth:d-2*bevel,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:5});geo.translate(0,0,-d/2+bevel);return mesh(geo,mat,x,y,z,p)}
function slab(w,h,d,r,mat,x,y,z,p=scene){const o=rounded(w,d,h,r,mat,x,y,z,p);o.rotation.x=-Math.PI/2;return o}
const obs=[],lab=[],vest=[], walls=[];
function architecture(a,b,w,wallmat,floormat){let z=(a+b)/2,d=b-a;box(w,.18,d,0,-.09,z,floormat);box(w+.3,.2,d,0,3.8,z,plaster);for(let s of [-1,1])box(.2,3.7,d,s*(w/2+.1),1.85,z,wallmat)}
architecture(0,10,11,plaster,floor);architecture(-7,0,11,paper,carpet);architecture(-9.8,-7,2.8,paper,carpet);
box(11.4,3.7,.2,0,1.85,10.1,plaster);box(2.8,3.7,.2,0,1.85,-9.9,paper);
for(const s of [-1,1]){box(4.85,3.7,.22,s*3.075,1.85,-7,paper);box(.025,.10,7,s*5.48,.05,-3.5,wood)}
box(1.3,1.4,.22,0,3,-7,paper);
function partition(a,b,y,h){box(b-a,h,.25,(a+b)/2,y,0,plaster);box(b-a,h,.015,(a+b)/2,y,-.133,paper)}
partition(-5.5,4.08,.45,.9);partition(-5.5,5.5,3.43,.54);partition(-5.5,-4.42,2.03,2.26);partition(3.69,4.08,2.03,2.26);partition(5.23,5.5,1.85,3.7);partition(4.08,5.23,2.71,.9);
const gx=-.365,gw=8.11;
for(let y of [.93,3.13])box(gw+.08,.06,.29,gx,y,0,dark);
for(let x of [-4.42,3.69])box(.06,2.2,.29,x,2.03,0,dark);
// FrontSide is +Z: no transmission at all from the chamber. Observation side is a separate surface.
const mirror=new Reflector(new T.PlaneGeometry(gw-.07,2.14),{textureWidth:640,textureHeight:384,color:0xc3c7c5,clipBias:.003,multisample:0});mirror.position.set(gx,2.03,.005);mirror.material.side=T.FrontSide;scene.add(mirror);
const glass=mesh(new T.PlaneGeometry(gw-.07,2.14),new T.MeshPhysicalMaterial({color:0xdde3df,transparent:true,opacity:.055,roughness:.1,depthWrite:false}),gx,2.03,-.006,scene,false);glass.rotation.y=Math.PI;
const privacyShadowMaterial=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide});privacyShadowMaterial.shadowSide=T.DoubleSide;
const privacyShadow=mesh(new T.PlaneGeometry(gw-.07,2.14),privacyShadowMaterial,gx,2.03,0,scene,true);privacyShadow.receiveShadow=false;
const hits=[], doors=[], obstacles=[];
function pickable(g,fn,name){g.traverse(o=>{if(o.isMesh){o.userData.action=fn;o.userData.label=name;hits.push(o)}})}
function door(x,z,w,h,sign,mat){let g=G(x,0,z);box(w,h,.065,-w/2,h/2,0,mat,g);for(let y of [.25,1.15,h-.22])rod([0,y-.05,0],[0,y+.05,0],.013,steel,g);if(mat!==paper)rod([-w+.1,1.05,-.07],[-w+.23,1.05,-.07],.018,steel,g);let d={g,x,z,w,angle:0,target:0,sign};doors.push(d);pickable(g,()=>toggle(d),'Open / close door');return d}
const hidden=door(5.23,0,1.14,2.26,1,paper), rear=door(.647,-7,1.29,2.28,-1,wood);
const emissive=(c)=>new T.MeshBasicMaterial({color:c});
const whiteLED=emissive(0xf5faff),warmLED=emissive(0xffe5c5);
// The spiral's luminous strands are different arc lengths and terminate at real mounts.
for(let i=0;i<17;i++){const a=i*.47, length=.62+i*.11, pts=[];for(let j=0;j<=16;j++){let t=j/16,theta=a+t*length,r=.45+i*.16+t*.18;pts.push([Math.cos(theta)*r,3.53,5+Math.sin(theta)*r])}tube(pts,.023,whiteLED);for(const p of [pts[0],pts.at(-1)])rod([p[0],3.7,p[2]],p,.014,steel)}
// Fixture-local directional lights: neutral surface materials in both rooms.
function spot(x,y,z,tx,tz,color,intensity,angle,shadow){const l=new T.SpotLight(color,intensity,15,angle,.62,2);l.position.set(x,y,z);l.target.position.set(tx,0,tz);l.castShadow=shadow;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0002;l.shadow.normalBias=.014;l.shadow.camera.near=.12;l.shadow.camera.far=15;scene.add(l,l.target);return l}
for(let i=0;i<4;i++){let a=i*Math.PI/2;spot(Math.cos(a)*1.8,3.48,5+Math.sin(a)*1.8,Math.cos(a)*2,5+Math.sin(a)*2,0xe6f3ff,135,.88,i%2===0)}
for(let z of [-2,-5.3,-8.4]){let w=z<-7?1:4.2;box(w,.07,.45,0,3.65,z,dark);box(w-.1,.018,.37,0,3.604,z,warmLED);spot(0,3.52,z,0,z-.3,0xffd5a5,z<-7?18:42,.92,z>-7)}
scene.add(new T.HemisphereLight(0xf1f1ee,0xaaa69a,.32));
// Low-energy, directional reflected fill from the floor and ceiling, not a camera color filter.
function bounce(x,y,z,color,energy){const l=new T.PointLight(color,energy,5,2);l.position.set(x,y,z);scene.add(l)}
bounce(0,.30,5,0xe2e9e9,7);bounce(0,.30,-3.5,0xd4c9b5,2);
// Monitor off-state and desktop canvas with actual-size application text.
function screenMap(on,boot=false){let c=document.createElement('canvas');c.width=1280;c.height=720;let g=c.getContext('2d');g.fillStyle=on?'#273b37':'#080a09';g.fillRect(0,0,1280,720);if(boot){g.fillStyle='#c9d0ca';g.font='24px Arial';g.textAlign='center';g.fillText('Facility Systems',640,350);g.fillRect(570,377,140,3)}else if(on){g.fillStyle='#e7eae5';g.fillRect(150,70,970,550);g.fillStyle='#ccd4cd';g.fillRect(150,70,970,32);g.fillRect(150,102,170,518);g.fillStyle='#35463e';g.font='14px Arial';g.fillText('Facility Manager — Chamber 01',166,91);['Overview','Environment','Access control','Event log'].forEach((v,i)=>g.fillText(v,165,140+i*34));g.font='24px Arial';g.fillText('Chamber 01',345,153);g.font='14px Arial';g.fillText('No experiment running',345,178);for(let i=0;i<3;i++){g.fillStyle='#fff';g.fillRect(345+i*240,210,220,88);g.fillStyle='#45564d';g.fillText(['Occupancy','Temperature','Access'][i],360+i*240,235);g.font='23px Arial';g.fillText(['0','21.2 °C','Standby'][i],360+i*240,274);g.font='14px Arial'}g.fillStyle='#192924';g.fillRect(0,686,1280,34);g.fillStyle='#e1e8df';g.fillText('Facility Manager',20,708)}let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const off=screenMap(false),boot=screenMap(true,true),on=screenMap(true),pcs=[],chairs=[];
function monitor(p,x,primary){let g=G(x,.76,-.20,p),w=primary?.63:.565,h=primary?.38:.338,d=primary?.06:.035;slab(.30,.022,.23,.035,steel,0,.011,-.035,g);rounded(w,h,d,.014,primary?steel:dark,0,.34,0,g);rod([0,.022,-.09],[0,.31,-d/2-.035],.023,steel,g);rounded(.105,.085,.038,.009,steel,0,.31,-d/2-.013,g);rounded(w-.008,h-.008,.006,.008,dark,0,.34,d/2+.001,g);const sm=new T.MeshBasicMaterial({map:off,toneMapped:false});let display=mesh(new T.PlaneGeometry(w-.034,h-.045),sm,0,.345,d/2+.005,g,false);const led=new T.MeshBasicMaterial({color:0x1b211d});mesh(new T.SphereGeometry(.002,8,6),led,w/2-.034,.34-h/2+.012,d/2+.006,g,false);const pc={sm,led,on:false,until:0};pcs.push(pc);pickable(g,()=>power(pc),'Power computer');const sx=x+.13,sz=-.20-d/2;box(.025,.02,.025,sx,.97,sz-.015,rubber,p);return [sx,.97,sz-.03]}
// Closed upholstered shells; restored from the contoured V7–V9 chair design.
const seatFrameMat=m(0x303735,.65),trimMat=m(0x414a45,.92),armMat=m(0x313735,.82),casterMat=m(0x252a28,.7);
function cushion(p,back){
 const nu=24,nv=24,verts=[],idx=[];
 function point(u,v,k){
  const t=(u+1)/2;
  if(!back){
   const width=.218+.027*Math.sin(Math.PI*t),x=v*width,z=u*.238;
   const y=.476+.022*v*v+.012*Math.pow(Math.abs(u),4)-.012*Math.exp(-u*u*5);
   const edge=Math.min(1,Math.max(0,(1-Math.max(Math.abs(u),Math.abs(v)))*6));
   return [x,y-k*(.037+.026*edge),z];
  }
  const width=(.219+.028*Math.sin(Math.PI*t))*Math.sqrt(1-.40*Math.pow(Math.abs(u),8));
  const z=.205+.091*t-.048*Math.exp(-Math.pow(t-.28,2)*29)-.032*v*v;
  const edge=Math.min(1,Math.max(0,(1-Math.max(Math.abs(u),Math.abs(v)))*6));
  return [v*width,.545+.52*t,z+k*(.028+.024*edge)];
 }
 for(let k=0;k<2;k++)for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)verts.push(...point(i/nu*2-1,j/nv*2-1,k));
 const l=(nu+1)*(nv+1),s=nv+1;
 for(let k=0;k<2;k++)for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){let a=k*l+i*s+j,b=a+1,c=a+s,d=c+1;idx.push(...(k===0?[a,c,b,b,c,d]:[a,b,c,b,d,c]))}
 const edge=[];for(let j=0;j<=nv;j++)edge.push(j);for(let i=1;i<=nu;i++)edge.push(i*s+nv);for(let j=nv-1;j>=0;j--)edge.push(nu*s+j);for(let i=nu-1;i>0;i--)edge.push(i*s);
 for(let i=0;i<edge.length;i++){const a=edge[i],b=edge[(i+1)%edge.length];idx.push(a,b,a+l,b,b+l,a+l)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeVertexNormals();
 const mat=fabric.clone();mat.side=T.DoubleSide;const o=mesh(geo,mat,0,0,0,p);o.name=back?'contoured-lumbar-back':'contoured-seat';
 // Welt follows the closed perimeter; no disconnected trim.
 const seam=edge.map(i=>{let a=verts.slice(i*3,i*3+3),b=verts.slice((i+l)*3,(i+l)*3+3);return a.map((x,k)=>(x+b[k])/2)});seam.push(seam[0]);tube(seam,.0025,trimMat,p);
}
function screw(p,x,y,z,axis='y'){let o=mesh(new T.CylinderGeometry(.007,.007,.006,8),steel,x,y,z,p);if(axis==='z')o.rotation.x=Math.PI/2;return o}
function chair(x,z){
 const p=G(x,0,z);p.name='ergonomic-operator-chair';p.rotation.y=Math.PI;const wheels=[];
 cushion(p,false);cushion(p,true);
 // Load path: cushion -> seat pan -> tilt plate -> piston -> hub -> caster fork.
 slab(.415,.044,.38,.075,seatFrameMat,0,.426,0,p);
 slab(.30,.050,.28,.035,steel,0,.385,0,p);
 for(const a of [-.085,.085])for(const b of [-.085,.085])screw(p,a,.359,b);
 rod([0,.082,0],[0,.29,0],.041,seatFrameMat,p,.037);
 rod([0,.24,0],[0,.385,0],.023,steel,p);
 rod([0,.07,0],[0,.13,0],.062,seatFrameMat,p);
 for(let i=0;i<5;i++){
  const a=i*Math.PI*2/5,xx=Math.sin(a),zz=Math.cos(a);
  tube([[xx*.03,.108,zz*.03],[xx*.14,.093,zz*.14],[xx*.27,.069,zz*.27],[xx*.31,.063,zz*.31]],.023,seatFrameMat,p);
  rod([xx*.31,.035,zz*.31],[xx*.31,.081,zz*.31],.013,steel,p);
  const caster=G(xx*.31,.027,zz*.31,p);
  // Aligned twin-wheel casters, connected by visible axles and housings.
  rounded(.034,.047,.041,.009,casterMat,0,.012,0,caster);
  rod([-.032,0,0],[.032,0,0],.0065,steel,caster);
  for(const side of [-1,1]){
   const rotor=G(side*.022,0,0,caster);
   const w=mesh(new T.CylinderGeometry(.027,.027,.017,20),rubber,0,0,0,rotor);w.rotation.z=Math.PI/2;
   const hub=mesh(new T.CylinderGeometry(.013,.013,.018,16),casterMat,0,0,0,rotor);hub.rotation.z=Math.PI/2;
   for(let j=0;j<4;j++){const t=j*Math.PI/2;box(.003,.004,.004,side*.009,.017*Math.cos(t),.017*Math.sin(t),trimMat,rotor)}
   wheels.push(rotor);
  }
 }
 // Rear posts terminate inside the seat plate and contoured lumbar attachment.
 rounded(.30,.115,.050,.025,seatFrameMat,0,.67,.254,p);
 for(const a of [-.105,.105]){
  tube([[a,.385,.09],[a,.397,.19],[a,.47,.246],[a,.58,.263],[a,.67,.254]],.022,seatFrameMat,p);
  screw(p,a,.67,.281,'z');
 }
 rounded(.145,.28,.048,.024,seatFrameMat,0,.78,.277,p);
 for(const a of [-.035,.035])screw(p,a,.84,.304,'z');
 for(const side of [-1,1]){
  slab(.112,.026,.15,.012,steel,side*.165,.40,.035,p);
  screw(p,side*.145,.386,.005);screw(p,side*.145,.386,.065);
  tube([[side*.17,.40,.035],[side*.245,.405,.035],[side*.29,.475,.035],[side*.29,.646,.035]],.018,steel,p);
  rounded(.057,.048,.071,.01,seatFrameMat,side*.29,.645,.035,p);
  slab(.082,.043,.252,.035,armMat,side*.29,.68,.035,p);
 }
 rod([.105,.385,.01],[.23,.374,.045],.008,steel,p);
 rounded(.07,.026,.035,.01,armMat,.25,.374,.045,p);
 const o={x,z,hx:.38,hz:.42,p,wheels,target:z,home:z};chairs.push(o);obstacles.push(o);pickable(p,()=>pull(o),'Pull / return chair');return o
}
function desk(x){let p=G(x,0,-1.62);p.rotation.y=Math.PI;slab(2.32,.044,.735,.025,desktop,0,.738,.0625,p);for(const [cx,w] of [[-.94,.44],[0,1.19],[.94,.44]])slab(w,.044,.125,.008,desktop,cx,.738,-.3675,p);for(let s of [-1,1]){slab(.06,.045,.7,.014,steel,s*1.04,.024,0,p);box(.055,.70,.09,s*1.04,.375,-.04,steel,p);box(.14,.02,.2,s*1.04,.707,-.04,steel,p)}box(2.05,.10,.07,0,.66,-.30,steel,p);box(1.8,.045,.19,0,.60,-.32,dark,p);const a=monitor(p,-.35,true),b=monitor(p,.35,false);for(const [sock,gx] of [[a,-.65],[b,.65]]){const ring=mesh(new T.TorusGeometry(.034,.006,8,24),rubber,gx,.765,-.36,p);ring.rotation.x=Math.PI/2;tube([sock,[sock[0],.83,sock[2]-.04],[gx,.77,-.36],[gx,.61,-.36],[0,.62,-.32]],.004,rubber,p)}box(.35,.06,.09,0,.63,-.32,rubber,p);tube([[a[0]-.035,a[1]-.025,a[2]],[a[0]-.035,.81,a[2]-.04],[-.65,.77,-.36],[-.65,.64,-.36],[.65,.64,-.36],[.65,.77,-.36],[b[0]-.035,.81,b[2]-.04],[b[0]-.035,b[1]-.025,b[2]]],.003,rubber,p);for(const q of [a,b])box(.02,.018,.024,q[0]-.035,q[1]-.025,q[2]+.012,dark,p);tube([[.17,.63,-.32],[.95,.62,-.30],[1.04,.5,-.09],[1.04,.1,-.09],[1.04,.03,-.09]],.005,rubber,p);slab(.15,.02,.12,.01,steel,1.04,.01,-.09,p);
slab(.432,.018,.15,.012,dark,-.28,.769,.16,p);const caps=new T.InstancedMesh(new T.BoxGeometry(.024,.008,.019),rubber,84),tmp=new T.Object3D();for(let i=0;i<84;i++){tmp.position.set(-.28-.19+(i%14)*.029,.783,.104+Math.floor(i/14)*.022);tmp.updateMatrix();caps.setMatrixAt(i,tmp.matrix)}p.add(caps);slab(.19,.003,.22,.018,rubber,.14,.763,.16,p);let mo=mesh(new T.SphereGeometry(1,20,12),dark,.14,.782,.16,p);mo.scale.set(.031,.022,.059);rod([.133,.804,.143],[.147,.804,.143],.006,rubber,p);obstacles.push({x,z:-1.62,hx:1.16,hz:.43});chair(x,-2.75)}
desk(-2.45);desk(2.3);
function storage(x,z,w,h,d){let p=G(x,0,z);box(w,h,d,0,h/2,0,cabinet,p);for(let y of [.5,1.1,1.7])box(w-.07,.012,.02,0,y,d/2+.01,dark,p);obstacles.push({x,z,hx:w/2,hz:d/2})}
storage(-4.05,-6.48,2.1,2.15,.8);
const cab=G(3.47,0,-6.55), cw=2.28,ch=2.04,cd=.76;
for(let y of [.035,ch-.035])box(cw,.07,cd,0,y,0,cabinet,cab);for(let x of [-1.1,1.1])box(.08,ch-.14,cd,x,ch/2,0,cabinet,cab);box(cw-.14,ch-.14,.05,0,ch/2,-.35,cabinet,cab);for(let y of [.45,.9,1.35])box(cw-.14,.045,.67,0,y,0,desktop,cab);let slider=G(-.55,0,.37,cab),other=G(.55,0,.41,cab);for(let g of [slider,other]){rounded(1.11,1.89,.03,.01,desktop,0,1.02,0,g);box(.035,.13,.025,-.43,1.03,.025,steel,g)}let slideTarget=-.55;pickable(cab,()=>{slideTarget=slideTarget<0?.55:-.55;sfx('door')},'Slide storage');obstacles.push({x:3.47,z:-6.55,hx:1.14,hz:.41});storage(4.98,-3.75,.83,.74,1.85);
// Synthesized, event-driven environmental audio. Starts only after user gesture.
let ctx,master,amb,buzz,noise;
function audio(){if(ctx){ctx.resume().catch(()=>{});return}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{ctx=new AC()}catch{return}master=ctx.createGain();master.gain.value=+$('volume').value;master.connect(ctx.destination);noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;let src=ctx.createBufferSource();src.buffer=noise;src.loop=true;let f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=170;amb=ctx.createGain();amb.gain.value=.055;src.connect(f).connect(amb).connect(master);src.start();let b=ctx.createOscillator();b.type='triangle';b.frequency.value=120;buzz=ctx.createGain();buzz.gain.value=.012;b.connect(buzz).connect(master);b.start();$('audio').textContent='Sound enabled'}
function burst(dur,freq,vol,delay=0){if(!ctx)return;let n=ctx.createBufferSource();n.buffer=noise;let f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;let g=ctx.createGain(),t=ctx.currentTime+delay;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(f).connect(g).connect(master);n.start(t,Math.random());n.stop(t+dur+.01)}
function tone(freq,dur,vol,delay=0){if(!ctx)return;let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(master);o.start(t);o.stop(t+dur+.01)}
function sfx(type){if(type==='step')burst(.15,body.z>0?1450:330,body.z>0?.13:.09);if(type==='door'){burst(.48,480,.09);burst(.09,1300,.12,.48)}if(type==='boot'){tone(392,.18,.055);tone(523,.24,.05,.16);tone(659,.30,.04,.32)}if(type==='wheel')burst(.17,750,.045)}
function toggle(d){d.target=d.target===0?d.sign*Math.PI/2:0;sfx('door')}
function power(p){p.on=!p.on;p.sm.map=p.on?boot:off;p.sm.needsUpdate=true;p.led.color.setHex(p.on?0x9ac3a5:0x1b211d);p.until=p.on?performance.now()+900:0;if(p.on)sfx('boot')}
function pull(o){o.target=o.target===o.home?o.home-.75:o.home;sfx('wheel')}
let heldChair=null;function grab(){if(heldChair){heldChair=null;return}heldChair=chairs.find(o=>Math.hypot(o.x-body.x,o.z-body.z)<1.3)||null;if(heldChair)heldChair.target=heldChair.z;}
const body=new T.Vector3(0,0,-5.15), vel=new T.Vector2(),keys=new Set();let yaw=Math.PI,pitch=0,phase=0,breath=0,weight=0,step=0,last=performance.now(),lastWheel=0,previousButtons=[],padName='',drag=null,lookX=0,lookY=0,shadowDirty=true;
function reset(){body.set(0,0,-5.15);heldChair=null;vel.set(0,0);yaw=Math.PI;pitch=0;phase=step=weight=0}
function segmentDistance(x,z,d){let dx=-d.w*Math.cos(d.angle),dz=d.w*Math.sin(d.angle),t=C(((x-d.x)*dx+(z-d.z)*dz)/(d.w*d.w),0,1);return Math.hypot(x-d.x-t*dx,z-d.z-t*dz)}
function safe(x,z){const r=.22;if(z>10-r||z< -9.8+r||Math.abs(x)>(z< -7?1.4:5.5)-r)return false;if(Math.abs(z)<.125+r&&(x<4.08+r||x>5.23-r))return false;if(Math.abs(z+7)<.11+r&&Math.abs(x)>.65-r)return false;for(let d of doors)if(segmentDistance(x,z,d)<r+.04)return false;for(let o of obstacles)if(Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r)return false;return true}
const ray=new T.Raycaster();function interact(){ray.setFromCamera(new T.Vector2(0,0),cam);const h=ray.intersectObjects(hits,false)[0];if(h&&h.distance<2.6){h.object.userData.action();return}const d=doors.find(d=>Math.hypot(body.x-(d.x-d.w*.5),body.z-d.z)<1.5);if(d)toggle(d)}
function settings(){ $('panel').hidden=!$('panel').hidden;if(!$('panel').hidden)document.exitPointerLock?.()}
$('tools').onclick=settings;$('audio').onclick=audio;$('theme').onchange=()=>document.body.dataset.theme=$('theme').value;$('quality').onchange=()=>{renderer.setPixelRatio(Math.min(devicePixelRatio,+$('quality').value));renderer.setSize(innerWidth,innerHeight)};$('volume').oninput=()=>{if(master)master.gain.value=+$('volume').value};$('access').onclick=()=>toggle(hidden);$('rear').onclick=()=>toggle(rear);$('power').onclick=()=>{let v=!pcs.some(p=>p.on);pcs.forEach(p=>{if(p.on!==v)power(p)})};$('chair').onclick=()=>pull(chairs[0]);$('reset').onclick=reset;$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();$('action').onclick=()=>{audio();interact()};
window.addEventListener('keydown',e=>{if(e.repeat)return;const k=e.key.toLowerCase();if(['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName)&&k!=='tab')return;if(k.startsWith('arrow'))e.preventDefault();keys.add(k);audio();if(k==='e')interact();if(k==='g')grab();if(k==='tab'){e.preventDefault();settings()}});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());document.addEventListener('pointerdown',()=>audio(),{once:true});const canvas=renderer.domElement;
canvas.onpointerdown=e=>{audio();if(e.pointerType==='mouse'){canvas.requestPointerLock?.()}else{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}};
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas){lookX+=e.movementX;lookY+=e.movementY}});
canvas.onpointermove=e=>{if(drag){lookX+=e.clientX-drag[0];lookY+=e.clientY-drag[1];drag=[e.clientX,e.clientY]}};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
document.querySelectorAll('[data-key]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(b.dataset.key)});
window.addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
let selectedSlot=-1,activePad=null,activePadKey='',map=defaultMap(),learn=null,lastPadUpdate=0,padSignature='',lastInput={move:[0,0],look:[0,0],buttons:[]};
const labels=['Left stick right','Left stick down','Right stick right','Right stick down'];
function saveMap(){if(!activePad)return;try{localStorage.setItem('observation-pad:'+activePad.id,JSON.stringify(map))}catch{}}
function readMap(p){try{const saved=JSON.parse(localStorage.getItem('observation-pad:'+p.id));if(validMap(saved,p))return saved}catch{}return defaultMap()}
function numberOptions(count){return Array.from({length:Math.max(1,count)},(_,i)=>i)}
function fillSelect(el,values,value){el.replaceChildren(...values.map(i=>{const o=document.createElement('option');o.value=i;o.textContent=i;return o}));el.value=String(value)}
function syncMap(){
 const n=activePad?.axes.length||8,b=activePad?.buttons.length||16;
 for(let i=0;i<4;i++){fillSelect($('axis'+i),numberOptions(n),map.axes[i]);$('invert'+i).checked=map.signs[i]<0;fillSelect($('button'+i),numberOptions(b),map.buttons[i])}
 $('deadzone').value=map.deadzone;
}
function updateDevices(pads,p){
 const sig=pads.map(x=>x.index+':'+x.id+':'+x.mapping+':'+x.axes.length+':'+x.buttons.length).join('|');
 if(sig!==padSignature){padSignature=sig;const opt=document.createElement('option');opt.value='-1';opt.textContent='Auto / GameSir preferred';$('padSelect').replaceChildren(opt,...pads.map(x=>{const o=document.createElement('option');o.value=x.index;o.textContent=x.id||('Controller '+x.index);return o}));$('padSelect').value=String(selectedSlot)}
 const key=p?p.index+':'+p.id:'';
 if(key!==activePadKey){activePadKey=key;activePad=p;previousButtons=[];learn=null;map=p?readMap(p):defaultMap();syncMap();$('learnState').textContent=''}
 else activePad=p;
}
$('padSelect').onchange=()=>{selectedSlot=Number($('padSelect').value);activePadKey='invalid';lastPadUpdate=0};
for(let i=0;i<4;i++){
 $('axis'+i).onchange=()=>{const next=Number($('axis'+i).value);const other=map.axes.indexOf(next);if(other>=0&&other!==i)map.axes[other]=map.axes[i];map.axes[i]=next;syncMap();saveMap()};
 $('invert'+i).onchange=()=>{map.signs[i]=$('invert'+i).checked?-1:1;saveMap()};
 $('button'+i).onchange=()=>{map.buttons[i]=Number($('button'+i).value);saveMap()};
}
$('deadzone').oninput=()=>{map.deadzone=Number($('deadzone').value);saveMap()};
$('padReset').onclick=()=>{map=defaultMap();learn=null;syncMap();saveMap();$('learnState').textContent='Default mapping restored'};
$('padScan').onclick=()=>{window.focus();lastPadUpdate=0;$('learnState').textContent='Press a controller button, then move both sticks.'};
$('padLearn').onclick=()=>{if(!activePad){$('learnState').textContent='No controller exposed by browser. Press any button first.';return}learn={step:0,used:[],axes:[],signs:[],baseline:Array.from(activePad.axes),phase:'move'};$('learnState').textContent=labels[0]};
function updatePad(now){
 const pads=readPads(),p=choosePad(pads,selectedSlot);updateDevices(pads,p);
 let q=input(p,map);
 if(learn&&p){
  if(learn.phase==='return'){if(p.axes.every((v,i)=>Math.abs(v-learn.baseline[i])<.25)){learn.phase='move';$('learnState').textContent=labels[learn.step]}}
  else {const hit=learnAxis(learn.baseline,p.axes,learn.used);if(hit){learn.used.push(hit.axis);learn.axes.push(hit.axis);learn.signs.push(hit.sign);learn.step++;if(learn.step===4){map.axes=learn.axes;map.signs=learn.signs;learn=null;syncMap();saveMap();$('learnState').textContent='Sticks calibrated — mapping saved'}else{learn.phase='return';$('learnState').textContent='Release stick to center'}}}
  q={move:[0,0],look:[0,0],buttons:[false,false,false,false]};
 }
 if(now-lastPadUpdate>150){
  $('padStatus').textContent=p?(p.id||'Controller')+' • '+(p.mapping||'raw / non-standard')+' • '+p.axes.length+' axes / '+p.buttons.length+' buttons':(typeof navigator.getGamepads==='function'?'No browser-visible controller. Press a button; if still absent, open in Chrome and use native gamepad mode.':'Gamepad API unavailable in this browser.');
  $('padRaw').textContent=p?'Axes: '+p.axes.map((v,i)=>i+':'+Number(v).toFixed(2)).join(' ')+'\nPressed: '+p.buttons.map((b,i)=>b.pressed||b.value>.65?i:null).filter(v=>v!==null).join(', '):'';
  lastPadUpdate=now;
 }
 lastInput=q;return {p,q};
}
window.addEventListener('gamepadconnected',()=>{lastPadUpdate=0});window.addEventListener('gamepaddisconnected',()=>{lastPadUpdate=0});
syncMap();

function frame(now){requestAnimationFrame(frame);const dt=C((now-last)/1000,.001,.05);last=now;if(document.hidden)return;let f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown')),s=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));const {p,q}=updatePad(now);padName=p?' • GAMEPAD':'';if(p&&!learn){let [sx,sy]=q.move,[rx,ry]=q.look;if(!$('panel').hidden){sx=sy=rx=ry=0}s+=sx;f-=sy;yaw-=rx*2.2*dt;pitch-=ry*1.8*dt;for(let i=0;i<4;i++)if(q.buttons[i]&&!previousButtons[i]){audio();if(i===0&&$('panel').hidden)interact();if(i===1)settings();if(i===2&&$('panel').hidden)grab();if(i===3)reset()}previousButtons=q.buttons.slice()}else previousButtons=[];
yaw-=lookX*.0025*+$('sense').value;pitch=C(pitch-lookY*.0025*+$('sense').value,-1.44,1.44);lookX=lookY=0;let max=keys.has('shift')?2.25:1.55,n=Math.max(1,Math.hypot(f,s));let tx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*max/n,tz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*max/n;vel.x=damp(vel.x,tx,f||s?5:7,dt);vel.y=damp(vel.y,tz,f||s?5:7,dt);const ox=body.x,oz=body.z;if(safe(ox+vel.x*dt,oz))body.x+=vel.x*dt;else vel.x=0;if(safe(body.x,oz+vel.y*dt))body.z+=vel.y*dt;else vel.y=0;let dist=Math.hypot(body.x-ox,body.z-oz),speed=dist/dt;step+=dist;if(step>.65){step-=.65;sfx('step')}phase+=dist*Math.PI/.65;breath+=dt*1.4;weight=damp(weight,C(speed/.9,0,1),6,dt);let b=$('bob').checked?1:0,lat=Math.sin(phase)*.018*weight*b;cam.position.set(body.x+Math.cos(yaw)*lat,1.68+(Math.cos(phase*2)*.027*weight+Math.sin(breath)*.0035)*b,body.z-Math.sin(yaw)*lat);cam.rotation.set(pitch+Math.sin(phase*2)*.004*weight*b,yaw,Math.sin(phase)*.009*weight*b,'YXZ');
for(let d of doors){let a=damp(d.angle,d.target,6,dt);let old=d.angle;d.angle=a;if(segmentDistance(body.x,body.z,d)<.27)d.angle=old;else if(Math.abs(a-old)>.0001){d.g.rotation.y=a;shadowDirty=true}}
if(heldChair){heldChair.target=C(heldChair.target+(body.z-oz),heldChair.home-1.15,heldChair.home);if(Math.hypot(heldChair.x-body.x,heldChair.z-body.z)>2)heldChair=null;}for(let o of chairs){let z=damp(o.z,o.target,5,dt);if(Math.hypot(o.x-body.x,z-body.z)>.65&&Math.abs(z-o.z)>.001){const delta=z-o.z;o.z=z;o.p.position.z=z;for(const wheel of o.wheels)wheel.rotation.x+=delta/.027;shadowDirty=true;if(now-lastWheel>170){sfx('wheel');lastWheel=now}}}
let sx=damp(slider.position.x,slideTarget,6,dt);if(Math.abs(sx-slider.position.x)>.001){slider.position.x=sx;shadowDirty=true}
for(let p of pcs)if(p.on&&p.until&&now>=p.until){p.sm.map=on;p.sm.needsUpdate=true;p.until=0}
if(ctx&&buzz){buzz.gain.setTargetAtTime(body.z>0?.024:.006,ctx.currentTime,.2);amb.gain.setTargetAtTime(body.z>0?.035:.055,ctx.currentTime,.2)}
mirror.visible=body.z>=0;glass.visible=body.z<0;renderer.shadowMap.needsUpdate=shadowDirty;shadowDirty=false;renderer.render(scene,cam);$('room').textContent=body.z>0?'TEST CHAMBER':body.z<-7?'VESTIBULE':'OBSERVATION';ray.setFromCamera(new T.Vector2(0,0),cam);let h=ray.intersectObjects(hits,false)[0];$('hint').textContent=heldChair?'G / X · release chair':(h&&h.distance<2.6?'E / A · '+h.object.userData.label:'WASD / sticks · E / A interact')+padName}
if(new URLSearchParams(location.search).has('test'))window.labState=()=>({position:body.toArray(),powered:pcs.map(p=>p.on),doors:doors.map(d=>d.angle),chairs:chairs.map(c=>c.z),mirror:mirror.visible,frames:renderer.info.render.frame,controller:activePad?{id:activePad.id,mapping:activePad.mapping,axes:map.axes.slice(),move:lastInput.move.slice(),look:lastInput.look.slice()}:null,chairParts:chairs.map(c=>({wheels:c.wheels.length,seat:!!c.p.getObjectByName('contoured-seat'),back:!!c.p.getObjectByName('contoured-lumbar-back')}))});
reset();requestAnimationFrame(frame);
