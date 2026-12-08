import {buildWorld,walkable,spawn,gait,clamp} from './playworld.mjs';
import {readPads,choosePad,defaultMap,validMap,input} from '../observation-lab/controller.mjs';
let active=null;
export async function launchPlaytest(plan,floor,near,onExit){
 if(active)return;
 const host=document.getElementById('playtest'),$=id=>host.querySelector('#pt'+id);
 host.hidden=false;$('status').textContent='Building perspective scene…';
 const token={cancel:false};active=token;
 $('back').onclick=()=>{token.cancel=true;active=null;host.hidden=true;onExit()};
 let T;
 try{T=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js')}catch(e){if(!token.cancel)$('status').textContent='3D engine failed to load. Return to editor and retry.';return}
 if(token.cancel)return;
 let renderer;
 try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){$('status').textContent='WebGL unavailable on this browser. Return to editor.';return}
 const world=buildWorld(plan),scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.06,3000),canvas=renderer.domElement,root=$('view');
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;scene.background=new T.Color(0x121416);scene.fog=new T.FogExp2(0x121416,.003);
 root.prepend(canvas);canvas.tabIndex=0;canvas.style.touchAction='none';
 const hemi=new T.HemisphereLight(0xe8e8e8,0x71716e,2.1),sun=new T.DirectionalLight(0xffffff,2.2);sun.position.set(-40,80,-55);scene.add(hemi,sun);
 const group=new T.Group();scene.add(group);const geometries=new Map(),materials=new Map(),sprites=new Map(),ceilings=[],doorMeshes=new Map(),objectsByFloor=new Map();
 function material(c,rough=.85){let k=c+':'+rough;if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({color:c,roughness:rough}));return materials.get(k)}
 const unit=new T.BoxGeometry(1,1,1);geometries.set('box',unit);
 function put(p,x,y,z,w,d,h,rot,mat,parent=group){let o=new T.Mesh(unit,mat);o.scale.set(w,h,d);o.position.set(x,z+h/2,y);o.rotation.y=-rot*Math.PI/180;parent.add(o);return o}
 function reg(o,f){if(!objectsByFloor.has(f))objectsByFloor.set(f,[]);objectsByFloor.get(f).push(o)}
 const wallMat=material(0xb9bcb8),floorMat=material(0x737973),roofMat=material(0x9b9d99),glassMat=new T.MeshStandardMaterial({color:0xa6c9d1,transparent:true,opacity:.23,roughness:.12,depthWrite:false}),mirrorMat=material(0x777e80,.13);
 materials.set('glass',glassMat);
 for(const s of world.surfaces){let mat=s.kind==='wall'||s.kind==='partition'?wallMat:s.kind==='floor'?floorMat:s.kind==='ceiling'?roofMat:s.kind==='mirror'?mirrorMat:glassMat;
 const m=put(s,s.x,s.y,s.z,s.w,s.d,s.h,s.rot,mat);reg(m,s.floor);if(s.kind==='ceiling')ceilings.push(m)}
 for(const d of world.portals){let o=put(d,d.x,d.y,d.z,d.w,d.d,d.h,d.rot,material(0x8a8072));o.visible=false;doorMeshes.set(d.id,o);reg(o,d.floor); // open by default for circulation
  let frame=material(0x555956);const a=d.rot*Math.PI/180;
  for(let k of [-1,1])put(d,d.x+k*(d.w/2+.05)*Math.cos(a),d.y+k*(d.w/2+.05)*Math.sin(a),d.z,.1,.23,d.h+.1,d.rot,frame);
 }
 function iconTexture(o){let k=o.icon||'#';if(!sprites.has(k)){let c=document.createElement('canvas');c.width=c.height=128;let g=c.getContext('2d');g.font='90px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(k,64,67);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;sprites.set(k,t)}return sprites.get(k)}
 const spriteMats=new Map();
 function glyph(o,parent){const key=o.icon||'#';let mat=spriteMats.get(key);if(!mat){mat=new T.SpriteMaterial({map:iconTexture(o),transparent:true,depthWrite:false});spriteMats.set(key,mat)}const s=new T.Sprite(mat);const size=Math.max(.15,Math.min(2.2,Math.max(o.w,o.d,o.h)*.75));s.scale.set(size,size,1);s.position.set(o.x,o.z+Math.max(.09,o.h/2),o.y);parent.add(s);return s}
 function furniture(o){let g=new T.Group();g.position.set(o.x,o.z,o.y);g.rotation.y=-o.rot*Math.PI/180;group.add(g);reg(g,o.floor);let c=material(0x8d9691),wood=material(0x9b8e79),dark=material(0x474d4a),cloth=material(0x687a73);
 const p=(x,y,z,w,d,h,m=c)=>put(o,x,y,z,w,d,h,0,m,g);
 if(o.shape==='rug'){p(0,0,0,o.w,o.d,.025,cloth)}
 else if(o.key==='Desk'||o.accept==='surface'&&o.shape==='box'){p(0,0,o.h-.10,o.w,o.d,.10,wood);for(let x of [-1,1])for(let y of [-1,1])p(x*(o.w/2-.15),y*(o.d/2-.15),0,.12,.12,Math.max(.1,o.h-.1),dark)}
 else if(o.shape==='chair'){let seat=Math.min(o.h*.46,1.65);p(0,0,seat,o.w*.78,o.d*.75,.20,cloth);p(0,o.d*.38,seat+.18,o.w*.78,.19,Math.max(.25,o.h-seat-.18),cloth);p(0,0,0,.18,.18,seat,dark);p(0,0,.10,o.w*.82,.18,.12,dark);p(0,0,.10,.18,o.d*.82,.12,dark)}
 else if(o.shape==='bed'){p(0,0,.18,o.w,o.d,o.h*.62,wood);p(0,0,o.h*.62+.18,o.w*.98,o.d*.98,Math.max(.1,o.h*.38-.18),material(0xd0d1c8));p(0,-o.d/2+.10,0,o.w,.20,o.h+ .65,wood)}
 else if(o.shape==='sofa'){p(0,0,.15,o.w,o.d,o.h*.46,cloth);p(0,-o.d*.39,.15,o.w,.22,o.h-.15,cloth);for(let s of [-1,1])p(s*(o.w/2-.13),0,.2,.26,o.d,o.h*.65,cloth)}
 else if(o.shape==='tank'){p(0,0,0,o.w,o.d,.09,dark);p(0,0,.09,o.w,o.d,Math.max(.02,o.h-.09),glassMat)}
 else if(o.shape==='stairs'||o.shape==='spiral'&&o.link!==undefined){for(let i=0;i<8;i++){let z=i*o.h/8;p(0,-o.d/2+(i+.5)*o.d/8,0,o.w,o.d/8,z+.12,wood)}}
 else if(o.shape==='elevator'){p(0,0,0,o.w,o.d,.10,dark);p(0,-o.d/2+.06,0,o.w,.12,o.h,c);for(let s of [-1,1])p(s*(o.w/2-.06),0,0,.12,o.d,o.h,c)}
 else if(o.mount==='ceiling'){p(0,0,0,o.w,o.d,o.h,material(0xe8e9de));}
 else p(0,0,0,o.w,o.d,o.h,o.accept==='inside'?wood:c);
 return g}
 for(const o of world.props){if(o.shape==='wall'&&o.mount==='floor')continue;if(o.shape==='icon'){reg(glyph(o,group),o.floor)}else if(o.key==='Spiral LED'){let pts=[];for(let i=0;i<100;i++){let t=i/99,a=t*Math.PI*6;pts.push(new T.Vector3(o.x+Math.cos(a)*o.w*.46*t,o.z+.05,o.y+Math.sin(a)*o.d*.46*t))}let geo=new T.BufferGeometry().setFromPoints(pts);geometries.set('spiral'+o.id,geo);let m=new T.LineBasicMaterial({color:0xf9f8ed});materials.set('spiral'+o.id,m);reg(new T.Line(geo,m),o.floor);group.add(objectsByFloor.get(o.floor).at(-1))}else furniture(o)}
 const grid=new T.GridHelper(500,100,0x3b3b3b,0x222222);grid.position.y=world.base(world.levels[0]?.id??0)-.2;scene.add(grid);
 let settings={eye:5.5,speed:4.8,fly:18,bob:.055,stride:2.1,sway:.045,breath:.012,accel:7,fov:65,sense:1,head:true};
 try{let saved=JSON.parse(localStorage.getItem('blueprint-playtest-settings')||'null');if(saved)for(let k of Object.keys(settings))if(typeof saved[k]===typeof settings[k])settings[k]=saved[k]}catch{}
 const fields=[['eye','Eye height','ft',2.5,7,.1],['speed','Walking speed','ft/s',1,12,.2],['fly','Flight speed','ft/s',3,65,1],['bob','Head bob','ft',0,.25,.005],['stride','Step length','ft',.5,4,.1],['sway','Lateral sway','ft',0,.2,.005],['breath','Breathing','ft',0,.06,.002],['accel','Acceleration','',1,15,.5],['fov','Field of view','°',45,100,1],['sense','Look sensitivity','×',.3,2.5,.1]];
 $('fields').replaceChildren(...fields.map(([k,label,unit,min,max,step])=>{let l=document.createElement('label'),t=document.createElement('span'),i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.step=step;settings[k]=clamp(settings[k],min,max);i.value=settings[k];const show=()=>t.textContent=label+' · '+Number(settings[k].toFixed(3))+' '+unit;show();i.oninput=()=>{settings[k]=+i.value;show();camera.fov=settings.fov;camera.updateProjectionMatrix();save()};l.append(t,i);return l}));
 function save(){try{localStorage.setItem('blueprint-playtest-settings',JSON.stringify(settings))}catch{}}
 $('head').checked=settings.head;$('head').onchange=()=>{settings.head=$('head').checked;save()};
 let mode='walk',currentFloor=world.levels.some(l=>l.id===floor)?floor:world.levels[0]?.id??0,body=new T.Vector3(),velocity=new T.Vector3(),yaw=0,pitch=0,distance=0,time=0,keys=new Set(),closed=new Map(),previous=[],map=defaultMap(),padId='',lookDrag=null,joystick=null,touchMove=[0,0],touchUp=0,frame=0,raf=0,last=performance.now(),disposed=false,resizeObserver;
 const closedList=()=>[...closed.values()];
 function place(f,p=null){currentFloor=f;let q=spawn(world,f,p,settings.eye,closedList());body.set(q.x,world.base(f),q.y);velocity.set(0,0,0);yaw=0;pitch=0;distance=0;$('level').value=String(f)}
 function modeUI(){$('walk').classList.toggle('active',mode==='walk');$('fly').classList.toggle('active',mode==='fly');$('vertical').hidden=mode==='walk';$('hint').textContent=mode==='walk'?'WASD / stick · drag look · E / A interact':'WASD / stick · Q/E or bumpers: descend/ascend';for(let m of ceilings)m.visible=mode==='walk'||$('roof').checked;}
 function changeMode(m){if(mode===m)return;if(m==='fly'){body.y+=settings.eye;mode=m}else{let sorted=world.levels.slice().sort((a,b)=>Math.abs(a.height+settings.eye-body.y)-Math.abs(b.height+settings.eye-body.y));mode=m;place(sorted[0]?.id??currentFloor,{x:body.x,y:body.z})}velocity.set(0,0,0);modeUI()}
 $('level').replaceChildren(...world.levels.map(l=>new Option(l.name,l.id)));$('level').onchange=()=>{let flying=mode==='fly';place(+$('level').value);if(flying)body.y+=settings.eye};
 $('walk').onclick=()=>changeMode('walk');$('fly').onclick=()=>changeMode('fly');$('reset').onclick=()=>{place(currentFloor,near);if(mode==='fly')body.y+=settings.eye};$('roof').onchange=modeUI;
 $('gear').onclick=()=>{$('settings').hidden=!$('settings').hidden;document.exitPointerLock?.();keys.clear();touchMove=[0,0]};
 function interact(){let nearest=[...world.portals,...world.props.filter(o=>o.link!==undefined)].filter(o=>o.floor===currentFloor&&Math.hypot(o.x-body.x,o.y-body.z)<5).sort((a,b)=>Math.hypot(a.x-body.x,a.y-body.z)-Math.hypot(b.x-body.x,b.y-body.z))[0];if(!nearest)return;
 if(nearest.link!==undefined&&world.levels.some(l=>l.id===nearest.link)){let next=world.props.find(o=>o.floor===nearest.link&&o.link===currentFloor);place(nearest.link,next||nearest);if(mode==='fly')body.y+=settings.eye;return}
 const mesh=doorMeshes.get(nearest.id);if(!mesh)return;if(closed.has(nearest.id)){closed.delete(nearest.id);mesh.visible=false}else if(Math.hypot(nearest.x-body.x,nearest.y-body.z)>1.2){closed.set(nearest.id,nearest);mesh.visible=true}}
 $('interact').onclick=interact;$('exitSettings').onclick=()=>{$('settings').hidden=true};$('fullscreen').onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await host.requestFullscreen?.()}catch{}};
 const listeners=[];function listen(t,k,fn,opt){t.addEventListener(k,fn,opt);listeners.push(()=>t.removeEventListener(k,fn,opt))}
 function keydown(e){if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)||!$('settings').hidden)return;const k=e.key.toLowerCase();if(['w','a','s','d','q','e','r','f','v',' ','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();keys.add(k);if(!e.repeat&&k==='v')changeMode(mode==='walk'?'fly':'walk');if(!e.repeat&&k==='e'&&mode==='walk')interact();if(!e.repeat&&k==='r')$('reset').click()}
 listen(window,'keydown',keydown);listen(window,'keyup',e=>keys.delete(e.key.toLowerCase()));listen(window,'blur',()=>{keys.clear();touchMove=[0,0];touchUp=0});
 listen(canvas,'pointerdown',e=>{if(e.pointerType==='mouse'){canvas.requestPointerLock?.();return}canvas.setPointerCapture(e.pointerId);lookDrag={id:e.pointerId,x:e.clientX,y:e.clientY}});
 listen(canvas,'pointermove',e=>{if(lookDrag?.id!==e.pointerId)return;look(e.clientX-lookDrag.x,e.clientY-lookDrag.y);lookDrag.x=e.clientX;lookDrag.y=e.clientY});
 for(let k of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,k,()=>lookDrag=null);
 function look(dx,dy){yaw-=dx*.0025*settings.sense;pitch=clamp(pitch-dy*.0025*settings.sense,-1.52,1.52)}
 listen(document,'mousemove',e=>{if(document.pointerLockElement===canvas)look(e.movementX,e.movementY)});
 let joy=$('joy'),nub=$('nub');function updateJoy(e){let r=joy.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.38),y=(e.clientY-r.top-r.height/2)/(r.height*.38),n=Math.max(1,Math.hypot(x,y));touchMove=[x/n,y/n];nub.style.transform='translate('+touchMove[0]*r.width*.29+'px,'+touchMove[1]*r.height*.29+'px)'}
 listen(joy,'pointerdown',e=>{e.preventDefault();joystick=e.pointerId;joy.setPointerCapture(e.pointerId);updateJoy(e)});listen(joy,'pointermove',e=>{if(e.pointerId===joystick)updateJoy(e)});for(let k of ['pointerup','pointercancel','lostpointercapture'])listen(joy,k,()=>{joystick=null;touchMove=[0,0];nub.style.transform='none'});
 for(const [id,v] of [['up',1],['down',-1]]){let el=$(id);listen(el,'pointerdown',e=>{el.setPointerCapture(e.pointerId);touchUp=v});for(let k of ['pointerup','pointercancel','lostpointercapture'])listen(el,k,()=>touchUp=0)}
 function padMap(p){let m=defaultMap();try{let s=JSON.parse(localStorage.getItem('observation-pad:'+p.id));if(validMap(s,p))m=s}catch{}return m}
 const axisFields=$('axes');function axisUI(p){axisFields.replaceChildren(...['Move X','Move Y','Look X','Look Y'].map((name,i)=>{let l=document.createElement('label');l.textContent=name;let s=document.createElement('select');s.replaceChildren(...Array.from({length:p.axes.length},(_,j)=>new Option(j,j)));s.value=map.axes[i];s.onchange=()=>{let n=+s.value,other=map.axes.indexOf(n);if(other>=0&&other!==i)map.axes[other]=map.axes[i];map.axes[i]=n;try{localStorage.setItem('observation-pad:'+p.id,JSON.stringify(map))}catch{}axisUI(p)};let inv=document.createElement('input');inv.type='checkbox';inv.checked=map.signs[i]<0;inv.title='Invert axis';inv.onchange=()=>{map.signs[i]=inv.checked?-1:1;try{localStorage.setItem('observation-pad:'+p.id,JSON.stringify(map))}catch{}};l.append(s,inv);return l}))}
 function resize(){let r=root.getBoundingClientRect();renderer.setSize(Math.max(1,r.width),Math.max(1,r.height));camera.aspect=Math.max(1,r.width)/Math.max(1,r.height);camera.fov=settings.fov;camera.updateProjectionMatrix()}resizeObserver=new ResizeObserver(resize);resizeObserver.observe(root);resize();
 place(currentFloor,near);modeUI();
 function tick(now){if(disposed)return;raf=requestAnimationFrame(tick);let dt=clamp((now-last)/1000,.001,.05);last=now;if(document.hidden)return;time+=dt;
 let p=choosePad(readPads()),q=input(p,map);if(p&&p.id!==padId){padId=p.id;map=padMap(p);axisUI(p);q=input(p,map);previous=[]}else if(!p&&padId){padId='';axisFields.replaceChildren();previous=[]}
 $('pad').textContent=p?(p.id+' · '+(p.mapping||'raw')+' · '+p.axes.length+' axes'):'No browser-visible controller. Press a button to wake it.';
 let f=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'))-touchMove[1],s=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))+touchMove[0],u=touchUp+Number(keys.has('e')||keys.has(' '))-Number(keys.has('q'));
 if(p){s+=q.move[0];f-=q.move[1];if($('settings').hidden){yaw-=q.look[0]*2.2*settings.sense*dt;pitch=clamp(pitch-q.look[1]*1.8*settings.sense*dt,-1.52,1.52);if(q.buttons[0]&&!previous[0])interact();if(q.buttons[2]&&!previous[2])changeMode(mode==='walk'?'fly':'walk');if(q.buttons[3]&&!previous[3])$('reset').click()}u+=Number(p.buttons[5]?.pressed)-Number(p.buttons[4]?.pressed);previous=q.buttons.slice()}
 if(!$('settings').hidden){f=s=u=0}
 const n=Math.max(1,Math.hypot(f,s,mode==='fly'?u:0)),speed=(mode==='fly'?settings.fly:settings.speed)*(keys.has('shift')?1.65:1),cp=mode==='fly'?Math.cos(pitch):1,sp=mode==='fly'?Math.sin(pitch):0;
 let target=new T.Vector3((-Math.sin(yaw)*f*cp+Math.cos(yaw)*s)*speed/n,mode==='fly'?(u+sp*f)*speed/n:0,(-Math.cos(yaw)*f*cp-Math.sin(yaw)*s)*speed/n);velocity.lerp(target,1-Math.exp(-settings.accel*dt));
 if(mode==='fly')body.addScaledVector(velocity,dt);
 else{let dx=velocity.x*dt,dz=velocity.z*dt,oldX=body.x,oldZ=body.z;let steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.2));for(let i=0;i<steps;i++){if(walkable(world,body.x+dx/steps,body.z,currentFloor,settings.eye,.65,closedList()))body.x+=dx/steps;else velocity.x=0;if(walkable(world,body.x,body.z+dz/steps,currentFloor,settings.eye,.65,closedList()))body.z+=dz/steps;else velocity.z=0}distance+=Math.hypot(body.x-oldX,body.z-oldZ);body.y=world.base(currentFloor)}
 let g=mode==='walk'&&settings.head?gait(distance,time,Math.hypot(velocity.x,velocity.z),settings):{height:0,side:0,roll:0};camera.position.set(body.x+Math.cos(yaw)*g.side,body.y+(mode==='walk'?settings.eye:0)+g.height,body.z-Math.sin(yaw)*g.side);camera.rotation.set(pitch,yaw,g.roll,'YXZ');
 const room=world.rooms.find(o=>o.floor===currentFloor&&Math.abs(body.x-o.x)<o.w/2&&Math.abs(body.z-o.y)<o.d/2);$('status').textContent=(mode==='walk'?'FIRST PERSON':'SPECTATOR')+' · '+(world.levels.find(l=>l.id===currentFloor)?.name||'Level')+' · '+(mode==='walk'?(room?.name||'Exterior')+' · '+settings.eye.toFixed(1)+' ft eye':camera.position.y.toFixed(1)+' ft altitude');
 renderer.render(scene,camera);frame++;
 }
 function cleanup(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);resizeObserver.disconnect();listeners.forEach(fn=>fn());if(document.pointerLockElement===canvas)document.exitPointerLock?.();if(document.fullscreenElement===host)document.exitFullscreen?.();for(let g of geometries.values())g.dispose();for(let m of materials.values())m.dispose();for(let t of sprites.values())t.dispose();for(let m of spriteMats.values())m.dispose();renderer.dispose();canvas.remove();active=null;host.hidden=true;delete window.playtestState;onExit()}
 $('back').onclick=cleanup;
 if(new URLSearchParams(location.search).has('test'))window.playtestState=()=>({mode,floor:currentFloor,body:body.toArray(),eye:settings.eye,frames:frame,rooms:world.rooms.length,walls:world.surfaces.filter(s=>s.kind==='wall').length,props:world.props.length,pad:padId,settings:{...settings}});
 raf=requestAnimationFrame(tick);
}
