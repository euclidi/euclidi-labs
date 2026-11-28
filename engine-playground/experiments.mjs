import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
export const modes=['reflection','water','cloth','rope','soft','buoyancy','constraints','buildings','dungeon','vegetation','pathfinding','lod'];
export async function mount(host,{mode,count=40}){
 if(!modes.includes(mode))throw Error('Unknown experiment');
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.1,100),renderer=new T.WebGLRenderer({antialias:true});
 scene.background=new T.Color(0xa2b1b8);scene.fog=new T.Fog(0xa2b1b8,24,65);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;
 host.append(renderer.domElement);camera.position.set(10,8,13);
 const orbit=new OrbitControls(camera,renderer.domElement);orbit.target.set(0,2,0);orbit.enableDamping=true;orbit.maxDistance=45;
 const sky=new T.HemisphereLight(0xffffff,0x7c6c50,2);scene.add(sky);const light=new T.DirectionalLight(0xffe5c0,3);light.position.set(-5,12,7);light.castShadow=true;light.shadow.mapSize.set(1024,1024);Object.assign(light.shadow.camera,{left:-12,right:12,top:12,bottom:-12});scene.add(light);
 const mat=(c,r=.8,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const stone=mat(0xb1a89a),wood=mat(0x795b40),steel=mat(0x85939a,.28,.7),green=mat(0x50734d);
 const texture=new T.TextureLoader().load('../assets/resource-library/kenney-prototype-textures/PNG/Light/texture_01.png');texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(8,8);
 const floorMat=mat(0xb6aea0);floorMat.map=texture;
 const mesh=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o};
 const box=(x,y,z,w,h,d,m=stone)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z);
 const floor=box(0,-.17,0,22,.3,22,floorMat);
 const observer=new ResizeObserver(()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()});observer.observe(host);
 const controls=document.createElement('div');controls.style.cssText='position:absolute;bottom:8px;left:8px;display:flex;gap:6px;flex-wrap:wrap;max-width:95%';host.append(controls);
 const button=(label,fn)=>{let b=document.createElement('button');b.textContent=label;b.onclick=fn;controls.append(b);return b};
 let update=()=>{},extra=()=>({}),help='Drag to orbit · pinch to zoom',t=0,frame,last=0,avg=0,paused=false,dead=false,reflector;
 function seeded(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
 let random=seeded(1846);
 function courtyard(){for(let i=-4;i<=4;i++){box(i*2.2,1,-7,2.15,2,.5);box(i*2.2,2.1,-7,2.2,.18,.7);if(i%2===0){box(i*2.2,1.5,-6.6,.35,3,.5);box(i*2.2,3.05,-6.6,.65,.2,.7)}}}
 if(mode==='reflection'){
 courtyard();reflector=new Reflector(new T.PlaneGeometry(10,6),{textureWidth:768,textureHeight:512,color:0xa5b4bd});reflector.rotation.x=-Math.PI/2;reflector.position.y=.035;scene.add(reflector);
 const spheres=[];for(let i=0;i<5;i++)spheres.push(mesh(new T.SphereGeometry(.65,36,24),mat([0xb96b42,0x76a6c4,0x748455][i%3],.25,.45),0,1,0));
 update=()=>spheres.forEach((o,i)=>o.position.set(Math.cos(t*.7+i*1.256)*3,1+Math.sin(t+i)*.35,Math.sin(t*.7+i*1.256)*2));
 help+=' · live planar reflected render target';button('Reflection',()=>reflector.visible=!reflector.visible);
 }else if(mode==='water'||mode==='buoyancy'){
 courtyard();const surface=new T.PlaneGeometry(14,10,88,64);surface.rotateX(-Math.PI/2);
 const water=mesh(surface,new T.MeshPhysicalMaterial({color:0x3c8294,roughness:.19,metalness:.24,transparent:true,opacity:.87,clearcoat:1}),0,.36,0);
 for(let x of [-7,7])box(x,.35,0,.35,.8,10.4);for(let z of [-5,5])box(0,.35,z,14.2,.8,.35);
 let amplitude=.19;const height=(x,z)=>.36+amplitude*(Math.sin(x*.9+t*1.9)+.6*Math.sin(z*1.25-t*1.4+x*.3));
 const floats=[];if(mode==='buoyancy')for(let i=0;i<8;i++){const density=.3+i*.12;const o=box(-5+i*1.4,1,0,.85,.62,.8,mat(new T.Color().setHSL(.09+i*.018,.53,.45)));floats.push({o,v:0,density})}
 button('Calm / waves',()=>amplitude=amplitude>.1?.055:.27);
 update=dt=>{const p=surface.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i))-.36);p.needsUpdate=true;surface.computeVertexNormals();for(const f of floats){let o=f.o;let depth=T.MathUtils.clamp((height(o.position.x,o.position.z)-o.position.y+.31)/.62,0,1);f.v+=(9.81*(depth/f.density-1)-f.v*2.6)*dt;o.position.y+=f.v*dt;o.position.y=Math.max(.16,o.position.y);o.rotation.z=.16*Math.cos(o.position.x*.9+t*1.9);o.rotation.x=.08*Math.cos(t*1.4)}};
 extra=()=>({waveAmplitude:amplitude,buoyantBodies:floats.length});help+=' · analytic wave surface'+(mode==='buoyancy'?' · simplified hydrostatic force and drag':' · not fluid dynamics');
 }else if(['cloth','rope','soft','constraints'].includes(mode)){
 const cloth=mode==='cloth',soft=mode==='soft',rope=mode==='rope',mechanical=mode==='constraints',n=cloth?17:soft?36:mechanical?7:Math.max(9,Math.min(36,Math.floor(count/2))),rows=cloth?12:1;
 const particles=[],links=[];let wind=2,gravity=9.81;
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){let a=i/n*Math.PI*2;let p=soft?new T.Vector3(Math.cos(a)*1.6,3+Math.sin(a)*1.6,0):mechanical?new T.Vector3(i*.55-2,4.9-i*.35,0):new T.Vector3((i-(n-1)/2)*(cloth?.25:.23),5-j*.25-(cloth?0:Math.sin(i/(n-1)*Math.PI)*2),0);particles.push({p,old:p.clone(),pin:!soft&&(cloth?j===0&&(i===0||i===n-1):mechanical?i===0:i===0||i===n-1)})}
 const link=(a,b)=>links.push({a,b,len:particles[a].p.distanceTo(particles[b].p)});
 if(soft){for(let i=0;i<n;i++){link(i,(i+1)%n);link(i,(i+5)%n);link(i,(i+Math.floor(n/2))%n)}}else for(let j=0;j<rows;j++)for(let i=0;i<n;i++){let a=j*n+i;if(i+1<n)link(a,a+1);if(j+1<rows){link(a,a+n);if(i+1<n){link(a,a+n+1);link(a+1,a+n)}}}
 const geom=new T.BufferGeometry(),pos=new Float32Array(particles.length*3);geom.setAttribute('position',new T.BufferAttribute(pos,3));
 const indices=[];if(cloth){for(let j=0;j<rows-1;j++)for(let i=0;i<n-1;i++){let k=j*n+i;indices.push(k,k+n,k+1,k+1,k+n,k+n+1)}}else if(soft){for(let i=1;i<n-1;i++)indices.push(0,i,i+1)}
 if(indices.length){geom.setIndex(indices);mesh(geom,new T.MeshStandardMaterial({color:cloth?0x934c38:0x4d8d89,side:T.DoubleSide,roughness:.8}))}
 const lineGeom=new T.BufferGeometry(),linePos=new Float32Array(links.length*6);lineGeom.setAttribute('position',new T.BufferAttribute(linePos,3));scene.add(new T.LineSegments(lineGeom,new T.LineBasicMaterial({color:cloth?0xd6a18a:0x52483b,transparent:true,opacity:cloth?.25:.85})));
 const beads=particles.map((p,i)=>mesh(new T.SphereGeometry(cloth?.035:.105,10,8),p.pin?steel:wood));const bars=mechanical?links.map(l=>mesh(new T.CylinderGeometry(.075,.075,l.len,10),steel)):[];
 if(!soft){for(const p of particles.filter(p=>p.pin)){box(p.p.x,2.5,0,.17,5,.17,steel);box(p.p.x,5,0,.38,.25,.38,steel)}}
 let acc=0;const step=1/120;
 update=dt=>{acc+=Math.min(.05,dt);while(acc>=step){acc-=step;for(const q of particles){if(q.pin)continue;const vel=q.p.clone().sub(q.old).multiplyScalar(.992);q.old.copy(q.p);q.p.add(vel);q.p.y-=gravity*step*step;q.p.z+=wind*Math.sin(t*2+q.p.x)*step*step}for(let k=0;k<8;k++){for(const l of links){let a=particles[l.a],b=particles[l.b],d=b.p.clone().sub(a.p),len=d.length();if(len<1e-6)continue;let wa=a.pin?0:1,wb=b.pin?0:1;if(!wa&&!wb)continue;d.multiplyScalar((len-l.len)/len/(wa+wb));if(wa)a.p.add(d);if(wb)b.p.sub(d)}for(const q of particles)if(!q.pin)q.p.y=Math.max(.12,q.p.y)}}particles.forEach((q,i)=>{q.p.toArray(pos,i*3);beads[i].position.copy(q.p)});links.forEach((l,i)=>{particles[l.a].p.toArray(linePos,i*6);particles[l.b].p.toArray(linePos,i*6+3)});if(mechanical)links.forEach((l,i)=>{let a=particles[l.a].p,b=particles[l.b].p;bars[i].position.copy(a).add(b).multiplyScalar(.5);bars[i].quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize())});geom.attributes.position.needsUpdate=true;if(indices.length)geom.computeVertexNormals();lineGeom.attributes.position.needsUpdate=true;geom.computeBoundingSphere();lineGeom.computeBoundingSphere()};
 button('Impulse',()=>particles.forEach((p,i)=>{if(!p.pin){p.old.z-=.08*Math.sin(i*.25);p.old.y-=.09}}));button('Wind',()=>wind=wind===2?18:2);button('Gravity',()=>gravity=gravity?0:9.81);
 extra=()=>({nodes:particles.length,constraints:links.length,solver:'custom Verlet/PBD',substepHz:120});help+=' · custom position constraints, not Rapier soft-body physics'+(soft?' · planar membrane':'');
 }else if(mode==='buildings'||mode==='dungeon'||mode==='vegetation'||mode==='lod'){
 const generated=[];let seed=1846;const remember=o=>{generated.push(o);return o};
 function clear(){for(const o of generated){scene.remove(o);o.geometry.dispose();if(![stone,wood,steel,green,floorMat].includes(o.material))o.material.dispose();}generated.length=0}
 function generate(){clear();random=seeded(seed);if(mode==='buildings'){for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++){if(x===0||z===0)continue;let h=1.2+random()*4,c=mat(new T.Color().setHSL(.08+random()*.08,.15,.38+random()*.22));remember(box(x*2.5,h/2,z*2.7,1.8,h,1.9,c));remember(box(x*2.5,h+.08,z*2.7,2,.16,2.1,wood));for(let y=.6;y<h-.3;y+=.75)for(let dx of [-.46,.46])remember(box(x*2.5+dx,y,z*2.7+.96,.34,.45,.04,steel))}}else if(mode==='dungeon'){const cells=new Set(['0,0']);let x=0,z=0;for(let i=0;i<65;i++){let d=Math.floor(random()*4);x=T.MathUtils.clamp(x+[1,-1,0,0][d],-5,5);z=T.MathUtils.clamp(z+[0,0,1,-1][d],-5,5);cells.add(x+','+z)}for(const c of cells){let [x,z]=c.split(',').map(Number);remember(box(x*1.7,.04,z*1.7,1.65,.12,1.65,wood));for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(!cells.has((x+dx)+','+(z+dz)))remember(box(x*1.7+dx*.83,.85,z*1.7+dz*.83,dx?.15:1.7,1.7,dz?.15:1.7,stone))}}else {for(let i=0;i<Math.min(count*2,120);i++){const x=(random()-.5)*19,z=(random()-.5)*19,h=1.2+random()*2;remember(box(x,h*.25,z,.16,h*.5,.16,wood));let o=mesh(new T.ConeGeometry(.35+h*.28,h,mode==='lod'?6:10),green,x,h*.83,z);remember(o);if(mode==='lod'){o.userData.lod=true;o.userData.high=new T.ConeGeometry(.35+h*.28,h,24);o.userData.low=new T.ConeGeometry(.35+h*.28,h,5);o.userData.base=o.geometry}}}
 }
 generate();if(mode!=='lod')button('Regenerate',()=>{seed++;generate()});
 if(mode==='lod')update=()=>{for(const o of generated)if(o.userData.lod)o.geometry=camera.position.distanceTo(o.position)<10?o.userData.high:o.userData.low};
 extra=()=>({objects:generated.length,seed});help+=' · '+(mode==='lod'?'distance-selected geometry detail':'seeded procedural geometry');
 }else if(mode==='pathfinding'){
 const N=13,blocked=new Set(),key=(x,z)=>x+','+z,tiles=[];const goal=[12,12];let start=[0,0],route=[],cursor=0;
 for(let x=0;x<N;x++)for(let z=0;z<N;z++){const wall=random()<.19&&x!==0&&z!==12;if(wall)blocked.add(key(x,z));const o=box(x-6,.06,z-6,.94,.12,.94,mat(wall?0x6b5143:0x9ba59b));if(wall)o.scale.y=7;tiles.push({x,z,o})}
 const agent=mesh(new T.SphereGeometry(.32,24,16),mat(0xe2a54d),-6,.55,-6),target=box(6,.16,6,.75,.28,.75,green);
 function plan(){const open=[start],came=new Map(),cost=new Map([[key(...start),0]]);while(open.length){open.sort((a,b)=>(cost.get(key(...a))+Math.abs(a[0]-12)+Math.abs(a[1]-12))-(cost.get(key(...b))+Math.abs(b[0]-12)+Math.abs(b[1]-12)));const a=open.shift(),k=key(...a);if(k===key(...goal)){route=[a];while(came.has(key(...route[0])))route.unshift(came.get(key(...route[0])));break}for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){let b=[a[0]+dx,a[1]+dz],q=key(...b),v=cost.get(k)+1;if(b.some(n=>n<0||n>=N)||blocked.has(q)||v>=(cost.get(q)??Infinity))continue;cost.set(q,v);came.set(q,a);open.push(b)}}for(const {x,z,o} of tiles)if(!blocked.has(key(x,z)))o.material.color.set(route.some(a=>a[0]===x&&a[1]===z)?0x718c67:0x9ba59b);cursor=0;agent.position.set(start[0]-6,.55,start[1]-6)}
 plan();button('Run again',plan);update=dt=>{if(cursor>=route.length)return;let [x,z]=route[cursor],p=new T.Vector3(x-6,.55,z-6),d=p.sub(agent.position);if(d.length()<.08)cursor++;else agent.position.addScaledVector(d.normalize(),dt*2.4)};extra=()=>({algorithm:'A* Manhattan',routeSteps:route.length,obstacles:blocked.size});help+=' · path highlighted; agent follows computed route';
 }
 function tick(now){if(dead)return;frame=requestAnimationFrame(tick);const elapsed=last?now-last:16;last=now;avg=avg*.93+elapsed*.07;const dt=Math.min(.05,elapsed/1000);if(!paused){t+=dt;update(dt)}orbit.update();renderer.render(scene,camera)}frame=requestAnimationFrame(tick);
 return {help,pause:v=>paused=v,metrics:()=>({frameMs:+avg.toFixed(1),triangles:renderer.info.render.triangles,drawCalls:renderer.info.render.calls,...extra()}),dispose(){dead=true;cancelAnimationFrame(frame);observer.disconnect();orbit.dispose();reflector?.dispose();const geoms=new Set(),mats=new Set();scene.traverse(o=>{if(o.geometry)geoms.add(o.geometry);if(o.userData?.high)geoms.add(o.userData.high);if(o.userData?.low)geoms.add(o.userData.low);if(o.userData?.base)geoms.add(o.userData.base);for(const m of [].concat(o.material||[]))mats.add(m)});geoms.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());texture.dispose();renderer.dispose();renderer.domElement.remove();controls.remove()}};
}
