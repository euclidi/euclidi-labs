import {rad,inside,elevation,index,display} from './model.mjs';
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function buildWorld(plan){
 const a=plan.objects,ix=index(a),levels=plan.levels,base=f=>levels.find(l=>l.id===f)?.height??f*10,visible=display(a,{allFloors:true,ceiling:true}),rooms=visible.filter(o=>o.shape==='room'),openings=visible.filter(o=>['door','window'].includes(o.shape)),solids=[],surfaces=[],portals=[],props=[];
 const box=(o,x,y,z,w,d,h,rot,kind,collision=true)=>{if(w<.001||d<.001||h<.001)return;let q={id:o.id,name:o.name,floor:o.floor,x,y,z,w,d,h,rot,kind};surfaces.push(q);if(collision)solids.push(q);return q};
 for(const o of rooms){
  const z=base(o.floor)+elevation(a,o,ix),t=rad(o.rot),c=Math.cos(t),s=Math.sin(t),point=(u,v)=>({x:o.x+u*c-v*s,y:o.y+u*s+v*c});
  box(o,o.x,o.y,z-.18,o.w,o.d,.18,o.rot,'floor',false);
  if(o.h<1)continue;
  box(o,o.x,o.y,z+o.h,o.w,o.d,.18,o.rot,'ceiling',false);
  for(const [vertical,sign] of [[false,-1],[false,1],[true,-1],[true,1]]){
   const len=vertical?o.d:o.w,side=vertical?o.w:o.d,normal=sign*side/2,rotation=o.rot+(vertical?90:0);
   const edge=(u,offset=0)=>vertical?point(normal+offset,u):point(u,normal+offset);
   let holes=[];
   for(const p of openings){if(p.floor!==o.floor)continue;let dx=p.x-o.x,dy=p.y-o.y,u=dx*c+dy*s,v=-dx*s+dy*c,along=vertical?v:u,perp=vertical?u:v;
    if(Math.abs(perp-normal)>.28||Math.abs(Math.sin(rad(p.rot-rotation)))>.2)continue;
    let low=clamp(along-p.w/2,-len/2,len/2),high=clamp(along+p.w/2,-len/2,len/2),bottom=clamp(elevation(a,p,ix),0,o.h),top=clamp(bottom+p.h,0,o.h);
    if(high-low>.02&&top>bottom)holes.push({low,high,bottom,top,p});
   }
   const cuts=[...new Set([-len/2,len/2,...holes.flatMap(h=>[h.low,h.high])])].sort((a,b)=>a-b);
   for(let j=1;j<cuts.length;j++){let lo=cuts[j-1],hi=cuts[j],mid=(lo+hi)/2,q=edge(mid,-sign*.055),blocked=holes.filter(h=>mid>h.low-.001&&mid<h.high+.001).sort((a,b)=>a.bottom-b.bottom);let k=0;for(let h of blocked){if(h.bottom>k)box(o,q.x,q.y,z+k,hi-lo,.11,h.bottom-k,rotation,'wall');k=Math.max(k,h.top)}if(k<o.h)box(o,q.x,q.y,z+k,hi-lo,.11,o.h-k,rotation,'wall')}
  }
 }
 for(const o of openings){let z=base(o.floor)+elevation(a,o,ix);if(o.shape==='window'){box(o,o.x,o.y,z,o.w,.065,o.h,o.rot,o.key==='Two-way mirror'?'mirror':'glass',true)}else{let q={...o,z,w:o.w,d:.10,h:o.h,kind:'door',open:true};portals.push(q);}}
 for(const o of visible){if(['room','door','window'].includes(o.shape))continue;let z=base(o.floor)+elevation(a,o,ix);let q={...o,z};props.push(q);
  if(o.shape==='wall'&&o.mount==='floor')box(o,o.x,o.y,z,o.w,o.d,o.h,o.rot,'partition',true);
  else if(o.mount==='floor'&&!['rug','stairs','spiral','elevator'].includes(o.shape)&&o.h>.35&&o.w>.25&&o.d>.25&&o.link===undefined)solids.push({...q,kind:'furniture'});
 }
 const solidsByFloor=new Map();for(let s of solids){if(!solidsByFloor.has(s.floor))solidsByFloor.set(s.floor,[]);solidsByFloor.get(s.floor).push(s)}return {rooms,surfaces,solids,solidsByFloor,portals,props,levels,base};
}
export function blocked(world,x,y,floor,eye=5.5,r=.65,closed=[]){
 const z=world.base(floor),p={x,y};
 return [...(world.solidsByFloor.get(floor)||[]),...closed].some(o=>o.floor===floor&&o.z<z+eye+.3&&o.z+o.h>z+.12&&inside(p,o,r));
}
export function walkable(world,x,y,floor,eye=5.5,r=.65,closed=[]){
 const rooms=world.rooms.filter(o=>o.floor===floor);
 if(floor!==world.levels[0]?.id&&rooms.length&&!rooms.some(o=>inside({x,y},o,.04)))return false;
 return !blocked(world,x,y,floor,eye,r,closed);
}
export function spawn(world,floor,near=null,eye=5.5,closed=[]){
 let rooms=world.rooms.filter(o=>o.floor===floor),orig=(near&&(!rooms.length||rooms.some(o=>inside(near,o))))?near:rooms.find(o=>/observation|entry|lobby|living|corridor/i.test(o.name))||rooms[0]||{x:0,y:0},candidates=[{x:orig.x,y:orig.y}];
 for(let r of [1,2,3,4,6,8,12,18,26])for(let i=0;i<24;i++){let a=i*Math.PI/12;candidates.push({x:orig.x+Math.cos(a)*r,y:orig.y+Math.sin(a)*r})}
 for(let o of rooms)candidates.push({x:o.x,y:o.y});
 return candidates.find(p=>(!rooms.length||rooms.some(o=>inside(p,o,-.15)))&&walkable(world,p.x,p.y,floor,eye,.65,closed))||candidates.find(p=>walkable(world,p.x,p.y,floor,eye,.65,closed))||{x:orig.x,y:orig.y};
}
export function gait(distance,time,speed,settings){let phase=distance*Math.PI/Math.max(.35,settings.stride),weight=clamp(speed/Math.max(.1,settings.speed),0,1),bob=settings.bob*weight;return {height:Math.cos(phase*2)*bob+Math.sin(time*1.45)*settings.breath,side:Math.sin(phase)*settings.sway*weight,roll:Math.sin(phase)*settings.sway*.035*weight}}
