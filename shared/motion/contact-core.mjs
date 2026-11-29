// Euclidi Motion v0.3: explicit semantic basis retargeting and contact anchors.
function qnorm(q){const n=Math.hypot(...q);if(q.length!==4||!Number.isFinite(n)||n<1e-9)throw Error("Invalid basis");return q.map(x=>x/n);}

function qmul(a,b){const [x,y,z,w]=a,[X,Y,Z,W]=b;return qnorm([w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z]);}

function qinv(q){q=qnorm(q);return [-q[0],-q[1],-q[2],q[3]];}

function retargetDeltas(source,sourceMap,targetMap){const out={},missing=[];for(const [id,s] of Object.entries(sourceMap)){if(!source[s.node])continue;const t=targetMap[id];if(!t){missing.push(id);continue;}if(out[t.node])throw Error("Duplicate destination "+t.node);if(!s.basis||!t.basis)throw Error("Explicit calibrated bases required: "+id);const x=qmul(qnorm(t.basis),qinv(s.basis));out[t.node]=qmul(qmul(x,qnorm(source[s.node])),qinv(x));}return {pose:out,missing};}

function point(v){if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite))throw Error("Invalid contact point");return [...v];}

function contactTarget(previous,requested,locked,dt,{engage=18,release=12}={}){if(!Number.isFinite(dt)||dt<0||!Number.isFinite(engage)||engage<0||!Number.isFinite(release)||release<0)throw Error("Invalid contact timing");requested=point(requested);const old=previous||{active:false,anchor:requested,weight:0};const anchor=locked?(old.active?point(old.anchor):requested):point(old.anchor);const weight=(locked?1:0)+(old.weight-(locked?1:0))*Math.exp(-dt*(locked?engage:release));return {active:!!locked,anchor,weight,target:requested.map((x,i)=>x+(anchor[i]-x)*weight)};}

function transformAnchor(local,worldMatrix){local=point(local);if(worldMatrix.length!==16||!worldMatrix.every(Number.isFinite))throw Error("Invalid affine matrix");const [x,y,z]=local,m=worldMatrix;return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]];}

function runContactTests(){let n=0;const ok=(v,s)=>{if(!v)throw Error(s);n++},near=(a,b)=>Math.abs(a-b)<1e-7;let c=contactTarget(null,[1,2,3],true,1);ok(c.weight>.99,"engage");c=contactTarget(c,[2,2,3],true,1);ok(c.anchor[0]===1,"lock stays");ok(near(c.target[0],1),"drift suppressed");c=contactTarget(c,[2,2,3],false,1);ok(c.weight<.001,"release");ok(Math.abs(c.target[0]-2)<.001,"release target");c=contactTarget(c,[4,2,3],true,.1);ok(c.anchor[0]===4,"relock");ok(transformAnchor([1,2,3],[1,0,0,0,0,1,0,0,0,0,1,0,5,6,7,1]).join()==="6,8,10","prop anchor");const I=[0,0,0,1],Z=[0,0,Math.SQRT1_2,Math.SQRT1_2],X=[Math.SQRT1_2,0,0,Math.SQRT1_2];const src={a:{node:"A",basis:I}},dst={a:{node:"B",basis:Z}};const r=retargetDeltas({A:X},src,dst);ok(near(Math.abs(r.pose.B[1]),Math.SQRT1_2),"basis conjugation");ok(near(r.pose.B[0],0),"axis remap");ok(retargetDeltas({A:X},src,{}).missing[0]==="a","missing target");ok(near(retargetDeltas({A:X},src,src).pose.A[0],X[0]),"identity remap");let bad=false;try{retargetDeltas({A:X},src,{a:{node:"B"}})}catch{bad=true}ok(bad,"missing basis rejected");return n;}
export {retargetDeltas,contactTarget,transformAnchor,runContactTests};
