export const PARTS=['head','body','rightArm','leftArm','rightLeg','leftLeg'];
export function boxes(slim=false){const a=slim?3:4;return [
['head',0,0,8,8,8,32,0],['body',16,16,8,12,4,16,32],
['rightArm',40,16,a,12,4,40,32],['leftArm',32,48,a,12,4,48,48],
['rightLeg',0,16,4,12,4,0,32],['leftLeg',16,48,4,12,4,0,48]]}
export function faces(x,y,w,h,d){return [[x+d,y,w,d],[x+d+w,y,w,d],[x,y+d,d,h],[x+d,y+d,w,h],[x+d+w,y+d,d,h],[x+2*d+w,y+d,w,h]]}
export function cells(slim=false){let out=[];for(const [part,x,y,w,h,d,ox,oy] of boxes(slim)){for(const [layer,u,v] of [['base',x,y],['outer',ox,oy]])faces(u,v,w,h,d).forEach((r,i)=>out.push({part,layer,face:i,r}))}return out}
export function regionAt(x,y,slim){return cells(slim).find(({r:[a,b,w,h]})=>x>=a&&y>=b&&x<a+w&&y<b+h)}
export function mirror(x,y,slim){const q=regionAt(x,y,slim);if(!q)return null;const pair={rightArm:'leftArm',leftArm:'rightArm',rightLeg:'leftLeg',leftLeg:'rightLeg'}[q.part];if(!pair)return null;const t=cells(slim).find(k=>k.part===pair&&k.layer===q.layer&&k.face===({2:4,4:2}[q.face]??q.face));if(!t)return null;return [t.r[0]+t.r[2]-1-(x-q.r[0]),t.r[1]+y-q.r[1]]}
export function line(x0,y0,x1,y1){let out=[],dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,e=dx+dy;for(;;){out.push([x0,y0]);if(x0===x1&&y0===y1)break;let k=2*e;if(k>=dy){e+=dy;x0+=sx}if(k<=dx){e+=dx;y0+=sy}}return out}
export function flood(data,w,h,x,y,allowed=()=>true){const start=(y*w+x)*4,ref=Array.from(data.slice(start,start+4)),seen=new Uint8Array(w*h),queue=[[x,y]],out=[];while(queue.length){let [a,b]=queue.pop();if(a<0||b<0||a>=w||b>=h)continue;let i=b*w+a;if(seen[i])continue;seen[i]=1;if(!allowed(a,b)||ref.some((v,k)=>data[i*4+k]!==v))continue;out.push([a,b]);queue.push([a+1,b],[a-1,b],[a,b+1],[a,b-1])}return out}
export const neutral=()=>Object.fromEntries(PARTS.map(p=>[p,[0,0,0]]));
export function interpolate(keys,t,mode){if(!keys.length)return neutral();let a=keys[0],b=keys.at(-1);for(let i=0;i<keys.length-1;i++)if(t>=keys[i].t&&t<=keys[i+1].t){a=keys[i];b=keys[i+1];break}if(t<=a.t)return a.pose;if(t>=b.t)return b.pose;let u=(t-a.t)/(b.t-a.t);if(mode==='Stepped')u=0;if(mode==='Smooth')u=u*u*(3-2*u);return Object.fromEntries(PARTS.map(p=>[p,a.pose[p].map((v,i)=>v+(b.pose[p][i]-v)*u)]))}

export function selectionBounds(a,b){let x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]);return {x,y,w:Math.abs(a[0]-b[0])+1,h:Math.abs(a[1]-b[1])+1}}
export function transformPixels(data,w,h,kind){let rw=kind==='rotate'?h:w,rh=kind==='rotate'?w:h,out=new Uint8ClampedArray(rw*rh*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let a=x,b=y;if(kind==='flipH')a=w-1-x;if(kind==='flipV')b=h-1-y;if(kind==='rotate'){a=h-1-y;b=x}out.set(data.subarray((y*w+x)*4,(y*w+x)*4+4),(b*rw+a)*4)}return {data:out,w:rw,h:rh}}
