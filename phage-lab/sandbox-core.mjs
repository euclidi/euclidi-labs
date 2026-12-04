// Reduced-order interactive rigid body. Scene units = nm; demo seconds are not biological seconds.
export const DT=1/120, BOUNDS=[265,220,265], COM=[0,100,0];
export const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i]), mul=(a,s)=>a.map(x=>x*s), dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0), cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], len=a=>Math.hypot(...a), unit=a=>mul(a,1/(len(a)||1));
const limit=(a,m)=>len(a)>m?mul(unit(a),m):a;
export function rotate(q,v){let u=q.slice(0,3),t=mul(cross(u,v),2);return add(add(v,mul(t,q[3])),cross(u,t))}
function advanceQ(q,w,dt){let u=q.slice(0,3),v=add(mul(w,q[3]),cross(w,u));let a=[...add(u,mul(v,dt/2)),q[3]-dot(w,u)*dt/2],n=Math.hypot(...a);return a.map(x=>x/n)}
export function makeBody(seed=9123){return {p:[0,0,0],v:[0,0,0],q:[0,0,0,1],w:[0,0,0],seed:seed>>>0,goal:[0,0,0],clock:0,next:0,contacts:0,grab:null,lastImpulse:0}}
function rng(b){b.seed=(Math.imul(b.seed,1664525)+1013904223)>>>0;return (b.seed+.5)/4294967296}
function normal(b){return Math.sqrt(-2*Math.log(rng(b)))*Math.cos(2*Math.PI*rng(b))}
const I=6500; // isotropic, illustrative inertia per unit mass
export function impulse(b,j,local=[0,0,0]){b.v=limit(add(b.v,j),420);b.w=limit(add(b.w,mul(cross(rotate(b.q,local),j),1/I)),5);b.lastImpulse=len(j)}
export function grab(b,local,target){b.grab={local:[...local],target:[...target]}}
export function release(b){b.grab=null}
export function step(b,dt,proxies,opt={}){b.clock+=dt;const mode=opt.mode||'diffusion',drag=opt.drag??1.5,noise=opt.noise??22;let force=[0,0,0],torque=[0,0,0];if(b.grab){let r=rotate(b.q,b.grab.local),p=add(b.p,r),vel=add(b.v,cross(b.w,r));force=limit(sub(mul(sub(b.grab.target,p),65),mul(vel,13)),2600);torque=cross(r,force)}else{if(mode==='wander'){if(b.clock>=b.next){b.goal=[(rng(b)*2-1)*105,(rng(b)*2-1)*65,(rng(b)*2-1)*105];b.next=b.clock+2+rng(b)*3}force=limit(mul(sub(b.goal,b.p),1.8),85)}if(mode!=='still'){b.v=add(b.v,mul([normal(b),normal(b),normal(b)],noise*Math.sqrt(dt)));b.w=add(b.w,mul([normal(b),normal(b),normal(b)],noise*.003*Math.sqrt(dt)))}}
if(opt.gravity)force[1]-=90;b.v=limit(mul(add(b.v,mul(force,dt)),Math.exp(-drag*dt)),420);b.w=limit(mul(add(b.w,mul(torque,dt/I)),Math.exp(-1.8*drag*dt)),5);b.p=add(b.p,mul(b.v,dt));b.q=advanceQ(b.q,b.w,dt);
b.contacts=0;for(let pass=0;pass<3;pass++){for(let axis=0;axis<3;axis++)for(let side of [-1,1]){let hit=null,depth=0;for(let s of proxies){let r=rotate(b.q,s.p),d=side*(b.p[axis]+r[axis])+s.r-BOUNDS[axis];if(d>depth){depth=d;hit=r}}if(!hit)continue;b.contacts++;b.p[axis]-=side*depth;let n=[0,0,0];n[axis]=-side;let arm=hit;let speed=dot(add(b.v,cross(b.w,arm)),n);if(speed<0){let rn=cross(arm,n),j=-(1+(opt.bounce??.38))*speed/(1+dot(rn,rn)/I);impulse(b,mul(n,j),rotate([-b.q[0],-b.q[1],-b.q[2],b.q[3]],arm));let tangent=sub(add(b.v,cross(b.w,arm)),mul(n,dot(add(b.v,cross(b.w,arm)),n)));let friction=limit(mul(tangent,-.16),j*.3);impulse(b,friction,rotate([-b.q[0],-b.q[1],-b.q[2],b.q[3]],arm))}}}
return b}
