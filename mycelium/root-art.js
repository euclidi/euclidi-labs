// Rasterize a coherent botanical root illustration once per host. No tube
// meshes, constant-width coarse-root strokes or centered specular stripes.
function paintRootPlates(roots,scale=2.5){
 const plates=Array.from({length:3},()=>{const c=document.createElement("canvas");c.width=Math.round(1000*scale);c.height=Math.round(500*scale);return c;});
 let seed=19507;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const mix=(a,b,t)=>a+(b-a)*t;
 function color(a){return "rgb("+a.map(Math.round).join(",")+")"}
 function curve(p,t){
   const k=Math.min(p.pts.length-2,Math.floor(t*(p.pts.length-1))),f=t*(p.pts.length-1)-k;
   const a=p.pts[Math.max(0,k-1)],b=p.pts[k],c=p.pts[k+1],d=p.pts[Math.min(p.pts.length-1,k+2)];
   function cr(i){return .5*((2*b[i])+(-a[i]+c[i])*f+(2*a[i]-5*b[i]+4*c[i]-d[i])*f*f+(-a[i]+3*b[i]-3*c[i]+d[i])*f*f*f)}
   return [cr(0),cr(1),Math.max(.035,mix(p.widths[k],p.widths[k+1],f))];
 }
 for(let host=0;host<3;host++){
   const g=plates[host].getContext("2d");g.scale(scale,scale);
   const list=roots.filter(p=>p.host===host).sort((a,b)=>b.depth-a.depth);
   for(const p of list){
     const woody=p.w>1.15, tone=rng(),N=Math.max(12,p.pts.length*3);
     const base=woody?[109+tone*30,83+tone*24,55+tone*18]:[145+tone*55,119+tone*43,82+tone*31];
     const samples=Array.from({length:N+1},(_,i)=>curve(p,i/N));
     const sides=samples.map((s,i)=>{
       const a=samples[Math.max(0,i-1)],b=samples[Math.min(N,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;
       const n=[-dy/l,dx/l],w=s[2]*.5,rough=woody?.15:.08;
       return {s,n,L:[s[0]+n[0]*w*(1+(rng()-.5)*rough),s[1]+n[1]*w*(1+(rng()-.5)*rough)],R:[s[0]-n[0]*w*(1+(rng()-.5)*rough),s[1]-n[1]*w*(1+(rng()-.5)*rough)]}
     });
     g.beginPath();g.moveTo(...sides[0].L);for(const a of sides)g.lineTo(...a.L);for(let i=N;i>=0;i--)g.lineTo(...sides[i].R);g.closePath();
     g.fillStyle=color(base);g.fill();
     if(!woody)continue;
     g.save();g.clip();
     // Short overlapping surface patches follow grain, not a single cylindrical
     // highlight. Draw weathered bark colors as low-contrast irregular flecks.
     for(let i=1;i<N;i++){
       const a=sides[i],b=sides[i+1],w=a.s[2]*.5;
       for(let j=0;j<3;j++){
         const u=(rng()-.5)*1.8,v=u+(rng()-.5)*.25;
         const shade=(rng()-.5)*48;
         g.strokeStyle=color(base.map((c,k)=>c+shade*(k===2?.72:1)));
         g.lineWidth=Math.max(.12,w*(.12+rng()*.30));g.lineCap="butt";
         g.beginPath();g.moveTo(a.s[0]+a.n[0]*w*u,a.s[1]+a.n[1]*w*u);
         g.lineTo(b.s[0]+b.n[0]*b.s[2]*.5*v,b.s[1]+b.n[1]*b.s[2]*.5*v);g.stroke();
       }
       if(rng()<.3&&w>1.2){
         g.strokeStyle="rgba(44,34,25,.38)";g.lineWidth=.25+ rng()*.28;g.beginPath();
         g.moveTo(a.s[0]+a.n[0]*w*.8,a.s[1]+a.n[1]*w*.8);
         g.lineTo(a.s[0]-a.n[0]*w*.4,a.s[1]-a.n[1]*w*.4);g.stroke();
       }
     }
     g.restore();
   }
 }
 return plates;
}
