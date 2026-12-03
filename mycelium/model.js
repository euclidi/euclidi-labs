function buildNetwork(seed=217,env={moisture:65,minerals:40,sun:80,disturbance:"none",association:"ecto"}) {
 let z=seed>>>0;const rand=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296);
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 const hosts=[{x:150,y:72,name:"Douglas-fir A",type:"ecto"},{x:485,y:72,name:"Douglas-fir B",type:"ecto"},{x:824,y:72,name:"Grass",type:"am"}];
 const roots=[],edges=[],nodes=[],sources=[];
 function root(x,y,a,len,w,depth,host){const pts=[[x,y]];for(let i=0;i<8;i++){a+=(rand()-.5)*.37;x=clamp(x+Math.cos(a)*len/8,14,986);y=clamp(y+Math.sin(a)*len/8,75,481);pts.push([x,y]);}roots.push({pts,w,host});if(depth>0){for(let k=0;k<3;k++){const at=pts[2+k*2],ang=a+(k%2?1:-1)*(.45+rand()*.9);root(at[0],at[1],ang,len*(.45+rand()*.18),w*.53,depth-1,host)}}else if(rand()<.44)sources.push({x,y,host});}
 hosts.forEach((h,i)=>{for(let j=0;j<(i===2?7:5);j++)root(h.x+(rand()-.5)*18,h.y,.38+j*(2.38/(i===2?6:4)),i===2?75+rand()*44:123+rand()*78,i===2?3.2:9+rand()*5,3,i)});
 const compatible=hosts.map((h,i)=>h.type===env.association?i:-1).filter(i=>i>=0);
 const wet=env.moisture/100,light=env.sun/100,minerals=env.minerals/100;
 const stress=env.disturbance==="drought"?.38:env.disturbance==="flood"?.52:env.disturbance==="compaction"?.58:1;
 const vigor=clamp((.18+.65*(1-Math.abs(wet-.65)))*(.2+.8*light)*(1-.32*minerals)*stress,.035,1);
 const selected=sources.filter(s=>compatible.includes(s.host)).filter((s,i)=>i%3===0).slice(0,55);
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
