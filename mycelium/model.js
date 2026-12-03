function buildNetwork(seed=217,env={moisture:65,minerals:40,sun:80,disturbance:"none",association:"ecto"}) {
 let z=seed>>>0;const rand=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296);
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 const hosts=[{x:150,y:72,name:"Douglas-fir A",type:"ecto"},{x:485,y:72,name:"Douglas-fir B",type:"ecto"},{x:824,y:72,name:"Grass",type:"am"}];
 const roots=[],edges=[],nodes=[],sources=[];
 // Roots use a continuous, tapered hierarchy, with shallow woody laterals and
 // fine absorbing branches. The scale is illustrative, not an excavation survey.
 function root(x,y,a,len,w,depth,host,parent=-1,attach=0){
   const pts=[[x,y]], widths=[w];const id=roots.length;
   const steps=Math.max(6,Math.ceil(len/6)), bend=(rand()-.5)*.34;
   const terminal=depth===0;
   for(let i=1;i<=steps;i++){
     const t=i/steps;
     a+=(rand()-.5)*(.32+(terminal?.30:0))+bend/steps;
     if(host!==2&&depth>=2&&y>160&&Math.sin(a)>.45)a+=(Math.cos(a)>=0?-1:1)*.045;
     x=clamp(x+Math.cos(a)*len/steps,9,991);
     y=clamp(y+Math.sin(a)*len/steps,73,486);
     pts.push([x,y]);
     widths.push(Math.max(.055,w*Math.pow(1-t,.82)*(1+.12*Math.sin(t*18+id))+.065*(1-t)));
   }
   roots.push({pts,widths,w,host,parent,attach,depth});
   if(depth>0){
     const count=depth>=3?3+Math.floor(rand()*3):2+Math.floor(rand()*4);
     for(let k=0;k<count;k++){
       const t=.17+.69*(k+rand()*.68)/count;
       const j=Math.max(1,Math.min(steps-2,Math.round(t*steps)));
       const p=pts[j],q=pts[j+1],dir=Math.atan2(q[1]-p[1],q[0]-p[0]);
       const angle=dir+(k%2===0?1:-1)*(.38+rand()*.98);
       const childWidth=Math.max(.13,widths[j]*(.26+rand()*.28));
       const childLen=len*(depth>=3?.30+rand()*.43:.30+rand()*.52);
       root(p[0],p[1],angle,childLen,childWidth,depth-1,host,id,j);
     }
   }else if(rand()<.56)sources.push({x,y,host});
 }
 hosts.forEach((h,i)=>{
   if(i===2){for(let j=0;j<13;j++)root(h.x+(rand()-.5)*17,h.y,.28+j*2.55/12+(rand()-.5)*.3,48+rand()*83,.75+rand()*.65,3,i);}
   else{
     const directions=[.14,.38,.73,1.34,2.13,2.68,2.99];
     directions.forEach((a,j)=>root(h.x+(rand()-.5)*7,h.y,a+(rand()-.5)*.23,(j===3?110:150)+rand()*76,j===3?5+rand()*2:4+rand()*3.6,4,i));
   }
 });
 const compatible=hosts.map((h,i)=>h.type===env.association?i:-1).filter(i=>i>=0);
 const wet=env.moisture/100,light=env.sun/100,minerals=env.minerals/100;
 const stress=env.disturbance==="drought"?.38:env.disturbance==="flood"?.52:env.disturbance==="compaction"?.58:1;
 const vigor=clamp((.18+.65*(1-Math.abs(wet-.65)))*(.2+.8*light)*(1-.32*minerals)*stress,.035,1);
 const selected=compatible.flatMap(host=>{const pool=sources.filter(s=>s.host===host);const count=Math.min(28,pool.length);return Array.from({length:count},(_,i)=>pool[Math.floor((i+.5)*pool.length/count)]);});
 const tips=[];
 function add(x,y,parent,host,birth,a){const n={x,y,parent,host,birth,a};const id=nodes.push(n)-1;if(parent>=0)edges.push({a:parent,b:id,birth,host});return id;}
 for(const s of selected){const id=add(s.x,s.y,-1,s.host,0,rand()*Math.PI*2);tips.push(id)}
 for(let day=1;day<=120;day++){
   const count=Math.min(tips.length,Math.max(1,Math.floor(5+vigor*27)));
   for(let k=0;k<count;k++){if(nodes.length>=6500)break;const ti=Math.floor(rand()*tips.length),id=tips[ti],n=nodes[id];if(!n)continue;
     const a=n.a+(rand()-.5)*1.04,step=4+rand()*7+vigor*8,x=n.x+Math.cos(a)*step,y=n.y+Math.sin(a)*step;
     if(x<12||x>988||y<78||y>488||(env.disturbance==="compaction"&&x>430&&x<570&&y>230)){tips.splice(ti,1);continue}
     const next=add(x,y,id,n.host,day,a);tips[ti]=next;
     if(rand()<.16*vigor&&tips.length<155)tips.push(next);
     if(rand()<.025)tips.splice(ti,1);
   }
   if(!tips.length)break;
 }
 // Connection requires physically proximate compatible hyphae; use a spatial grid.
 const grid=new Map(),bridges=[];for(let i=0;i<nodes.length;i++){const n=nodes[i],gx=Math.floor(n.x/12),gy=Math.floor(n.y/12);let hit=-1;
 for(let dx=-1;dx<=1&&hit<0;dx++)for(let dy=-1;dy<=1&&hit<0;dy++)for(const j of grid.get((gx+dx)+":"+(gy+dy))||[]){const q=nodes[j];if(q.host!==n.host&&Math.hypot(q.x-n.x,q.y-n.y)<8){hit=j;break}}
 if(hit>=0&&bridges.length<90){const q=nodes[hit];bridges.push({a:hit,b:i,birth:Math.max(q.birth,n.birth),host:-1})}const key=gx+":"+gy;if(!grid.has(key))grid.set(key,[]);grid.get(key).push(i);}
 return {hosts,roots,nodes,edges,bridges,vigor,compatible};
}
if(typeof module!=='undefined')module.exports=buildNetwork;
