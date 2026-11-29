// Euclidi Motion Core v0.1.0 — rest-relative quaternion pose sampling; engine-neutral.
function normalize(q){const n=Math.hypot(...q);if(q.length!==4||!Number.isFinite(n)||n<1e-10)throw Error("Invalid quaternion");return q.map(x=>x/n);}

function slerp(a,b,t){a=normalize(a);b=normalize(b);t=Math.max(0,Math.min(1,t));let d=a.reduce((s,x,i)=>s+x*b[i],0);if(d<0){b=b.map(x=>-x);d=-d;}if(d>.9995)return normalize(a.map((x,i)=>x+(b[i]-x)*t));const angle=Math.acos(Math.min(1,d)),s=Math.sin(angle);return normalize(a.map((x,i)=>(x*Math.sin((1-t)*angle)+b[i]*Math.sin(t*angle))/s));}

function multiply(a,b){const [x,y,z,w]=a,[X,Y,Z,W]=b;return normalize([w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z]);}

function axisAngle(axis,radians){const n=Math.hypot(...axis);if(axis.length!==3||!Number.isFinite(n)||n<1e-10||!Number.isFinite(radians))throw Error("Invalid axis/angle");return [...axis.map(x=>x/n*Math.sin(radians/2)),Math.cos(radians/2)];}

function blend(a,b,w,mask=null){const out={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k]||[0,0,0,1],y=b[k]||[0,0,0,1];out[k]=slerp(x,y,w*(mask?mask[k]??0:1));}return out;}

function additive(base,delta,w,mask=null){const out={...base};for(const k of Object.keys(delta))out[k]=multiply(base[k]||[0,0,0,1],slerp([0,0,0,1],delta[k],w*(mask?mask[k]??0:1)));return out;}

function makeClip(keys,{loop=false,events=[]}={}){if(keys.length<2||keys[0].time!==0||keys.some((k,i)=>!Number.isFinite(k.time)||(i&&k.time<=keys[i-1].time)))throw Error("Keys must start at zero and strictly increase");const duration=keys.at(-1).time;const frames=keys.map(k=>({time:k.time,ease:k.ease||"linear",pose:Object.fromEntries(Object.entries(k.pose).map(([b,q])=>[b,normalize(q)]))}));if(frames.some(k=>!["linear","smooth","hold"].includes(k.ease)))throw Error("Unknown ease");if(events.some(e=>!Number.isFinite(e.time)||e.time<0||e.time>duration||typeof e.name!=="string"))throw Error("Invalid event");return {keys:frames,duration,loop,events:[...events].sort((a,b)=>a.time-b.time)};}

function sample(clip,time){if(!Number.isFinite(time))throw Error("Invalid time");const t=clip.loop?((time%clip.duration)+clip.duration)%clip.duration:Math.max(0,Math.min(clip.duration,time));const keys=clip.keys;let i=1;while(i<keys.length-1&&keys[i].time<t)i++;const a=keys[i-1],b=keys[i];let u=(t-a.time)/(b.time-a.time);if(a.ease==="smooth")u=u*u*(3-2*u);else if(a.ease==="hold")u=u===1?1:0;return blend(a.pose,b.pose,u);}

function eventsBetween(clip,from,to){if(!Number.isFinite(from)||!Number.isFinite(to)||to<from)throw Error("Invalid event interval");if(!clip.loop)return clip.events.filter(e=>e.time>from&&e.time<=to);const out=[];for(let cycle=Math.floor(from/clip.duration);cycle<=Math.floor(to/clip.duration);cycle++)for(const e of clip.events){const time=cycle*clip.duration+e.time;if(time>from&&time<=to)out.push({...e,time});}return out.sort((a,b)=>a.time-b.time);}

function applyPose(pose,bindings){for(const [id,b] of Object.entries(bindings)){const q=multiply(b.rest,pose[id]||[0,0,0,1]);b.set(q);}}

function handPose(side,curls,axes){const out={};for(const finger of ["thumb","index","middle","ring","little"]){const curl=curls[finger]||[0,0,0];for(let j=0;j<3;j++){const id=side+"."+finger+"."+j;if(axes[id])out[id]=axisAngle(axes[id],curl[j]||0);}}return out;}

function transition(a,b,elapsed,duration,mask=null){if(!Number.isFinite(elapsed)||!Number.isFinite(duration)||duration<0)throw Error("Invalid transition");const t=duration===0?1:Math.max(0,Math.min(1,elapsed/duration));return blend(a,b,t*t*(3-2*t),mask);}

function runTests(){let count=0;const ok=(v,n)=>{if(!v)throw Error(n);count++;};const I=[0,0,0,1],Q=axisAngle([1,0,0],Math.PI/2),near=(a,b)=>Math.abs(a-b)<1e-8;
ok(near(Math.hypot(...Q),1),"unit");ok(near(slerp(I,Q,.5)[0],Math.sin(Math.PI/8)),"midpoint");ok(near(slerp(Q,Q.map(x=>-x),.5)[0],Q[0]),"antipodal");
const clip=makeClip([{time:0,pose:{arm:I}},{time:1,pose:{arm:Q}},{time:2,pose:{arm:I}}],{loop:true,events:[{time:1,name:"contact"}]});
ok(near(sample(clip,.5).arm[0],Math.sin(Math.PI/8)),"sample");ok(near(sample(clip,2.5).arm[0],sample(clip,.5).arm[0]),"loop");ok(eventsBetween(clip,.9,3.1).length===2,"loop events");ok(eventsBetween(clip,1,1.1).length===0,"no duplicate event");ok(near(blend({arm:I},{arm:Q},1,{}).arm[0],0),"mask");ok(near(additive({arm:Q},{arm:Q},1).arm[0],1),"additive");let q;applyPose({arm:Q},{arm:{rest:Q,set:v=>q=v}});ok(near(q[0],1),"rest composition");applyPose({}, {arm:{rest:Q,set:v=>q=v}});ok(near(q[0],Q[0]),"rest reset");ok(near(transition({arm:I},{arm:Q},.5,1).arm[0],Math.sin(Math.PI/8)),"transition");ok(Object.keys(handPose("R",{index:[1,.5,.2]},{"R.index.0":[1,0,0],"R.index.1":[1,0,0]})).length===2,"finger mapping");let threw=false;try{makeClip([{time:0,pose:{}},{time:0,pose:{}}]);}catch{threw=true;}ok(threw,"invalid clip");return count;}
export {normalize,slerp,multiply,axisAngle,blend,additive,makeClip,sample,eventsBetween,applyPose,handPose,transition,runTests};
