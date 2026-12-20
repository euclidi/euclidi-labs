import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {loadBody,poses,controls,defaults} from '../../humanoit/src/body/index.js'
const $=s=>document.querySelector(s),msg=$('#load'),pose=$('#pose')
async function init(){
const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.002,30),orbit=new OrbitControls(cam,canvas)
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
orbit.minDistance=.075;orbit.maxDistance=8
scene.add(new T.HemisphereLight(0xfff9ee,0xb4bfdc,1.25))
for(const [x,y,z,p] of [[-3,5,3,2.3],[2,2,-3,2]]){let l=new T.DirectionalLight(0xffffff,p);l.position.set(x,y,z);scene.add(l)}
let done=0
const data=Array(15)
async function fetchPart(i){
const r=await fetch('./rig/part'+String(i).padStart(2,'0'))
if(!r.ok)throw Error('Rig part '+i+' unavailable')
data[i]=await r.arrayBuffer()
msg.textContent='Loading rig · '+(++done)+' / 15'
}
for(let i=0;i<15;i+=5)await Promise.all([0,1,2,3,4].map(j=>fetchPart(i+j)))
msg.textContent='Preparing joints…'
const rig=await loadBody({bytes:new Blob(data)});data.length=0
let geom=new T.BufferGeometry(),mat=new T.MeshStandardMaterial({color:0xd4b49a,roughness:.7,side:T.DoubleSide}),mesh=new T.Mesh(geom,mat)
scene.add(mesh)
let view='right',values={...defaults},delta=new Float32Array(130),m,frame=0
const bodyGeometry=geom
bodyGeometry.setIndex(new T.BufferAttribute(rig.indices,1))
const feet={}
for(const side of ['right','left']){
 const rows=[],edges=[],idx=[],g=new T.BufferGeometry(),map=new Map()
 function vertex(a,b=a){
   const key=a+':'+b
   if(!map.has(key)){
    map.set(key,rows.length)
    rows.push([3*a,3*b,a===b?0:(.156-rig.anchor[3*a+1])/(rig.anchor[3*b+1]-rig.anchor[3*a+1])])
   }
   return map.get(key)
 }
 for(let i=0;i<rig.indices.length;i+=3){
   if((rig.anchor[3*rig.indices[i]]<0)!==(side==='right'))continue
   let poly=[],enter,exit
   for(let j=0;j<3;j++){
     const a=rig.indices[i+j],b=rig.indices[i+(j+1)%3],u=rig.anchor[3*a+1]<.156,v=rig.anchor[3*b+1]<.156
     if(u)poly.push(vertex(a))
     if(u!==v)poly.push(u?(exit=vertex(a,b)):(enter=vertex(b,a)))
   }
   for(let j=2;j<poly.length;j++)idx.push(poly[0],poly[j-1],poly[j])
   if(enter!==undefined)edges.push([enter,exit])
 }
 const center=rows.length+edges.length*2
 edges.forEach((_,i)=>idx.push(center,rows.length+2*i,rows.length+2*i+1))
 g.setIndex(idx)
 for(let name of ['position','normal'])g.setAttribute(name,new T.BufferAttribute(new Float32Array((center+1)*3),3))
 feet[side]=()=>{
   for(const [name,arr] of [['position',m.positions],['normal',m.normals]]){
     const attr=g.attributes[name],dest=attr.array
     rows.forEach(([a,b,t],i)=>{for(let k=0;k<3;k++)dest[3*i+k]=arr[a+k]*(1-t)+arr[b+k]*t})
     let sum=new T.Vector3()
     edges.forEach(([a,b],i)=>{
       for(const [j,id] of [a,b].entries()){
         const v=new T.Vector3().fromBufferAttribute(attr,id)
         sum.add(v);v.toArray(dest,3*(rows.length+2*i+j))
       }
     })
     sum.multiplyScalar(1/(edges.length*2)).toArray(dest,3*center)
     attr.needsUpdate=true
   }
   const p=g.attributes.position,n=g.attributes.normal,mid=new T.Vector3().fromBufferAttribute(p,center),normal=new T.Vector3()
   for(let i=rows.length;i<center;i+=2)normal.add(new T.Vector3().fromBufferAttribute(p,i).sub(mid).cross(new T.Vector3().fromBufferAttribute(p,i+1).sub(mid)))
   normal.normalize()
   for(let i=rows.length;i<=center;i++)n.setXYZ(i,normal.x,normal.y,normal.z)
   g.computeBoundingSphere();return g
 }
}
function surface(){mesh.geometry=geom=view==='body'?bodyGeometry:feet[view]()}
function render(){renderer.render(scene,cam)}
function target(){
if(view==='body')return new T.Vector3(0,values.height/200,0)
const i=view==='right'?60:12
return new T.Vector3().fromArray(m.joints,i).lerp(new T.Vector3().fromArray(m.joints,i+12),.43)
}
function fit(){
cam.aspect=canvas.clientWidth/canvas.clientHeight;cam.updateProjectionMatrix();renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
orbit.target.copy(target())
const dist=view==='body'?values.height*.023/Math.min(1,cam.aspect*1.15):.67/Math.min(1,cam.aspect)
cam.position.set(view==='right'?1:-1,.68,1.25)
if(view==='body')cam.position.set(.18,.06,1)
cam.position.setLength(dist).add(orbit.target);orbit.update();render()
}
function update(preview=false){
cancelAnimationFrame(frame)
const old=m&&target()
m=rig.evaluate(values,pose.value,{poseDeltas:delta,posePreview:preview?{}:undefined})
for(const [name,arr] of [['position',m.positions],['normal',m.normals]]){
if(!bodyGeometry.attributes[name])bodyGeometry.setAttribute(name,new T.BufferAttribute(arr,3))
bodyGeometry.attributes[name].needsUpdate=true
}
bodyGeometry.computeBoundingSphere();surface()
if(old){let shift=target().sub(old);cam.position.add(shift);orbit.target.add(shift)}
render()
}
function choose(v){
view=v;surface()
for(const b of ['right','left','body'])$('#'+b).classList.toggle('on',v===b)
panel();fit()
}
function panel(){
const root=$('section');root.replaceChildren()
const groups={}
function slider(group,key,title,min,max,val,set,units=''){
if(!groups[group]){
const d=document.createElement('details');d.open=!root.children.length;d.innerHTML='<summary>'+group+'</summary>';root.append(d);groups[group]=d
}
let label=document.createElement('label'),input=document.createElement('input'),out=document.createElement('output')
label.append(title,out,input);groups[group].append(label)
Object.assign(input,{type:'range',min,max,value:val,id:key})
function read(){out.textContent=units==='cm'?Math.floor(input.value/2.54/12)+'′ '+(input.value/2.54%12).toFixed(1)+'″':input.value+units}
read();input.oninput=()=>{read();set(+input.value);cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>update(true))}
input.onchange=()=>update()
}
function bend(i,title,group){
const c=rig.rigControls[i]
if(c.locked)return
slider(group,'joint'+i,title,Math.max(-180,Math.ceil(c.min*180/Math.PI)),Math.min(180,Math.floor(c.max*180/Math.PI)),Math.round(delta[i]*180/Math.PI),v=>delta[i]=v*Math.PI/180,'°')
}
function shape(c,g=c.group){slider(g,c.id,c.label,c.min,c.max,values[c.id],v=>values[c.id]=v,c.id==='height'?'cm':'')}
const foot=['footLength','footWidth','arch','ankles']
if(view!=='body'){
const group=view+' foot',i=view==='right'?55:64
bend(i,'Ankle bend',group);bend(i+1,'Ankle roll',group);bend(i+3,'Toe bend',group)
for(const key of foot)shape(controls.find(c=>c.id===key),group)
let note=document.createElement('small');note.style='position:static;display:block;transform:none;margin:12px 0';note.textContent='Shape edits affect both feet.';groups[group].append(note)
}
for(const c of controls)if(view==='body'||!foot.includes(c.id))shape(c)
for(let i=6;i<122;i++){
const c=rig.rigControls[i]
if(view!=='body'&&[55,56,58,64,65,67].includes(i))continue
bend(i,c.name.replace(/^[rl]_/,'').replaceAll('_',' '),'Pose · '+c.group)
}
}
for(let [k,v] of Object.entries(poses))pose.add(new Option(v,k))
pose.onchange=()=>{delta.fill(0);update();choose(view)}
for(const b of ['right','left','body'])$('#'+b).onclick=()=>choose(b)
$('#wire').onclick=e=>{mat.wireframe=!mat.wireframe;e.target.classList.toggle('on',mat.wireframe);render()}
$('#reset').onclick=()=>{values={...defaults};delta.fill(0);pose.value='a';update();choose(view)}
$('#save').onclick=async()=>{
const g=new T.BufferGeometry(),ids=geom.index.array,map=new Map()
for(let i of ids)if(!map.has(i))map.set(i,map.size)
for(let name of ['position','normal']){
const a=geom.attributes[name].array,arr=new Float32Array(map.size*3)
for(let [i,k] of map)arr.set(a.subarray(i*3,i*3+3),3*k)
g.setAttribute(name,new T.BufferAttribute(arr,3))
}
g.setIndex(Array.from(ids,i=>map.get(i)));g.center()
const obj=new T.Mesh(g,mat.clone());obj.material.wireframe=false;obj.name='Momentum-'+view
const bytes=await new GLTFExporter().parseAsync(obj,{binary:true})
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes]));a.download=obj.name+'.glb';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
}
orbit.addEventListener('change',render)
update();choose(view);new ResizeObserver(fit).observe($('main'));msg.hidden=true
window.momentumState=()=>({view,triangles:geom.index.count/3,arch:values.arch,bend:delta[55],height:values.height,pose:pose.value})
}
init().catch(e=>{console.error(e);msg.textContent=e.message+' · Reload to retry'})
