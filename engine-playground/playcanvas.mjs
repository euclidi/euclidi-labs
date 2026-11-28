// Independent PlayCanvas renderer, not Three.js emulation.
export const modes=['materials','lighting'];
export async function mount(host,{mode}){
 if(!modes.includes(mode))throw Error('Unsupported PlayCanvas exhibit');
 const pc=await import('https://esm.sh/playcanvas@2.24.3');
 const c=document.createElement('canvas');c.style.cssText='width:100%;height:100%;touch-action:none';host.append(c);
 let app,resize,disposed=false;const materials=[],listeners=[];const on=(target,event,fn,opts)=>{target.addEventListener(event,fn,opts);listeners.push(()=>target.removeEventListener(event,fn,opts))};
 try{
 app=new pc.Application(c,{graphicsDeviceOptions:{antialias:true,alpha:false}});app.setCanvasFillMode(pc.FILLMODE_NONE);app.setCanvasResolution(pc.RESOLUTION_FIXED);app.scene.ambientLight=new pc.Color(.3,.33,.38);
 const entity=(name,type,pos,scale,material)=>{const e=new pc.Entity(name);e.addComponent('render',{type,material});e.setPosition(...pos);e.setLocalScale(...scale);app.root.addChild(e);return e};
 function material(rgb,metalness=0,gloss=.3){const m=new pc.StandardMaterial();m.diffuse=new pc.Color(...rgb);m.useMetalness=true;m.metalness=metalness;m.gloss=gloss;m.update();materials.push(m);return m}
 const floor=material([.63,.59,.51],0,.15),wall=material([.52,.5,.46]),trim=material([.78,.72,.62]);
 entity('ground','box',[0,-.2,0],[20,.4,18],floor);
 for(let i=-4;i<=4;i++){entity('masonry','box',[i*2.2,1,-6],[2.15,2,.55],wall);entity('coping','box',[i*2.2,2.1,-6],[2.2,.2,.7],trim);if(i%2===0)entity('pilaster','box',[i*2.2,1.35,-5.65],[.32,2.7,.45],trim)}
 const camera=new pc.Entity('camera');camera.addComponent('camera',{clearColor:new pc.Color(.53,.6,.64),fov:47,nearClip:.1,farClip:100});app.root.addChild(camera);
 const sun=new pc.Entity('sun');sun.addComponent('light',{type:'directional',color:new pc.Color(1,.88,.72),intensity:2,castShadows:true,shadowDistance:40,shadowResolution:1024});sun.setEulerAngles(45,30,0);app.root.addChild(sun);
 let fixture=null,dead=false;
 if(mode==='materials'){
 const assetUrl=new URL('../assets/resource-library/gltf-render-fixtures/MetalRoughSpheres/glTF-Binary/MetalRoughSpheres.glb',location.href).href;
 fixture=await new Promise((resolve,reject)=>app.assets.loadFromUrl(assetUrl,'container',(err,asset)=>err?reject(Error(String(err))):resolve(asset)));
 const root=fixture.resource.instantiateRenderEntity();app.root.addChild(root);const nodes=root.findComponents('render'),bounds=new pc.BoundingBox();let first=true;
 for(const node of nodes)for(const mi of node.meshInstances){if(first){bounds.copy(mi.aabb);first=false}else bounds.add(mi.aabb)}
 if(!first){const size=bounds.halfExtents,scale=2.5/Math.max(size.x,size.y,size.z,.1);root.setLocalScale(scale,scale,scale);root.setPosition(-bounds.center.x*scale,2.6-bounds.center.y*scale,-bounds.center.z*scale)}
 }else{
 const palette=[[.62,.35,.22],[.36,.52,.66],[.71,.65,.48],[.43,.5,.32],[.65,.69,.72]];
 for(let i=0;i<5;i++)entity('material sphere '+i,'sphere',[i*1.9-3.8,.75,0],[1.5,1.5,1.5],material(palette[i],i/4,1-(.12+i*.17)));
 }
 let yaw=.67,pitch=.47,distance=14,t=0,paused=false,last=0,avg=0,down=null;
 function cameraUpdate(){let y=Math.sin(pitch)*distance+1.5,h=Math.cos(pitch)*distance;camera.setPosition(Math.sin(yaw)*h,y,Math.cos(yaw)*h);camera.lookAt(0,1.5,0)}
 cameraUpdate();on(c,'pointerdown',e=>{down={x:e.clientX,y:e.clientY};c.setPointerCapture(e.pointerId)});on(c,'pointermove',e=>{if(!down)return;yaw-=(e.clientX-down.x)*.007;pitch=Math.max(.08,Math.min(1.35,pitch+(e.clientY-down.y)*.006));down={x:e.clientX,y:e.clientY};cameraUpdate()});on(c,'pointerup',()=>down=null);on(c,'pointercancel',()=>down=null);on(c,'wheel',e=>{e.preventDefault();distance=Math.max(4,Math.min(30,distance+e.deltaY*.015));cameraUpdate()},{passive:false});
 resize=new ResizeObserver(()=>{app.resizeCanvas(Math.max(1,host.clientWidth),Math.max(1,host.clientHeight))});resize.observe(host);
 app.on('update',dt=>{avg=avg*.94+dt*1000*.06;if(!paused&&mode==='lighting'){t+=dt;sun.setEulerAngles(45+Math.sin(t)*22,t*25,0);sun.light.intensity=2+Math.sin(t)*.5}});app.start();
 return{help:'PlayCanvas 2.24.3 · drag to orbit, wheel zoom · '+(mode==='materials'?'shared Khronos glTF material fixture':'animated directional light'),pause:v=>paused=v,metrics:()=>({frameMs:+avg.toFixed(1),entities:app.root.children.length}),dispose(){if(disposed)return;disposed=true;resize.disconnect();listeners.forEach(f=>f());app.destroy();materials.forEach(m=>m.destroy());c.remove()}};
 }catch(e){resize?.disconnect();listeners.forEach(f=>f());app?.destroy();materials.forEach(m=>m.destroy());c.remove();throw e}
}
