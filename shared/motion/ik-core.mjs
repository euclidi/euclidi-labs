// Euclidi Motion Core v0.2.0 — engine-neutral geometry; no renderer dependency.
function vadd(a,b){return a.map((x,i)=>x+b[i]);}

function vsub(a,b){return a.map((x,i)=>x-b[i]);}

function vmul(a,s){return a.map(x=>x*s);}

function dot(a,b){return a.reduce((s,x,i)=>s+x*b[i],0);}

function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}

function unit(a){const n=Math.hypot(...a);if(!Number.isFinite(n)||n<1e-9)throw Error("Degenerate vector");return vmul(a,1/n);}

function quatBetween(a,b){a=unit(a);b=unit(b);const d=Math.max(-1,Math.min(1,dot(a,b)));if(d<-0.999999){const axis=unit(cross(a,Math.abs(a[0])<.8?[1,0,0]:[0,1,0]));return [...axis,0];}const q=[...cross(a,b),1+d];return vmul(q,1/Math.hypot(...q));}

function solveTwoBone(root,mid,end,target,pole){for(const p of [root,mid,end,target,pole])if(!Array.isArray(p)||p.length!==3||p.some(x=>!Number.isFinite(x)))throw Error("Invalid IK coordinate");const a=Math.hypot(...vsub(mid,root)),b=Math.hypot(...vsub(end,mid));if(Math.min(a,b)<1e-7)throw Error("Degenerate chain");const delta=vsub(target,root),raw=Math.hypot(...delta);const dir=raw>1e-8?unit(delta):unit(vsub(mid,root));const eps=Math.min(a,b)*1e-5;const distance=Math.max(Math.abs(a-b)+eps,Math.min(a+b-eps,raw));const p=vsub(pole,root);let side=vsub(p,vmul(dir,dot(p,dir)));if(Math.hypot(...side)<1e-7){const q=vsub(mid,root);side=vsub(q,vmul(dir,dot(q,dir)));}if(Math.hypot(...side)<1e-7)side=cross(dir,Math.abs(dir[0])<.8?[1,0,0]:[0,1,0]);side=unit(side);const along=(a*a-b*b+distance*distance)/(2*distance),height=Math.sqrt(Math.max(0,a*a-along*along));const knee=vadd(root,vadd(vmul(dir,along),vmul(side,height))),tip=vadd(root,vmul(dir,distance));return {mid:knee,end:tip,targetError:Math.hypot(...vsub(tip,target)),reachable:Math.abs(raw-distance)<eps*2};}

function remapPose(pose,mapping,compose){const out={};for(const [semantic,q] of Object.entries(pose)){const b=mapping[semantic];if(!b)continue;if(out[b.node])throw Error("Duplicate target node "+b.node);out[b.node]=compose(b,q);}return out;}

function runIKTests(){let n=0;const ok=(v,s)=>{if(!v)throw Error(s);n++},near=(a,b)=>Math.abs(a-b)<1e-7,L=(a,b)=>Math.hypot(...vsub(a,b));const root=[0,0,0],mid=[1,0,0],end=[2,0,0],pole=[0,1,0];for(const target of [[1,1,0],[1,0,0],[0,0,0],[5,0,0],[-1,0,0]]){const r=solveTwoBone(root,mid,end,target,pole);ok(near(L(root,r.mid),1),"upper length");ok(near(L(r.mid,r.end),1),"lower length");ok(r.end.every(Number.isFinite),"finite");}ok(solveTwoBone(root,mid,end,[1,1,0],pole).targetError<1e-6,"reach");ok(!solveTwoBone(root,mid,end,[5,0,0],pole).reachable,"clamp");ok(near(Math.hypot(...quatBetween([1,0,0],[-1,0,0])),1),"opposite");ok(near(quatBetween([1,0,0],[1,0,0])[3],1),"same");ok(near(quatBetween([1,0,0],[0,1,0])[2],Math.SQRT1_2),"quarter turn");ok(Object.keys(remapPose({arm:[0,0,0,1],leg:[0,0,0,1]},{arm:{node:"A"}},(b,q)=>q)).join()==="A","unmapped");let thrown=false;try{solveTwoBone(root,root,end,end,pole)}catch{thrown=true}ok(thrown,"degenerate");return n;}
export {quatBetween,solveTwoBone,remapPose,runIKTests};
