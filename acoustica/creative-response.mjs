const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export class MotionResponse{
 constructor(){this.reset()}
 reset(){this.frame=null;this.ref=.035;this.lowRef=.022;this.slow=0;this.level=0;this.bass=0;this.hit=0;this.pending=0;this.texture=0;this.bands=Array(8).fill(0);this.raw=0}
 feed(f){
  if(!f||!Number.isFinite(f.frame)||!(f.rate>0)||this.frame!==null&&f.frame<=this.frame)return;
  let dt=this.frame===null?.005:clamp((f.frame-this.frame)/f.rate,.001,.1);this.frame=f.frame;
  let a=f.bands.map(x=>Number.isFinite(x)?Math.max(0,x):0),r=Math.max(0,f.rms||0),low=Math.hypot(...a.slice(0,3)),high=Math.hypot(...a.slice(3));
  this.ref=Math.max(.015,r,this.ref*Math.exp(-dt/2.8));this.lowRef=Math.max(.008,low,this.lowRef*Math.exp(-dt/2.8));
  let map=(x,ref)=>x>1e-9?clamp(.72*Math.pow(x/(ref+1e-6),.7)+.28*Math.sqrt(x/.2)):0;
  let follow=(p,x,attack,release)=>p+(x-p)*(1-Math.exp(-dt/(x>p?attack:release)));
  this.raw=r;this.level=follow(this.level,map(r,this.ref),.007,.055);let bass=map(low,this.lowRef);
  this.bass=follow(this.bass,bass,.007,.035);this.slow=follow(this.slow,bass,.19,.22);
  let onset=clamp(Math.max(0,bass-this.slow)*2.3+(f.impact||0)/(this.ref+.008)*1.8);
  this.hit=Math.max(this.hit*Math.exp(-dt/.085),onset);this.pending=Math.max(this.pending,onset);
  this.texture=follow(this.texture,map(high,this.ref),.008,.055);
  for(let i=0;i<8;i++)this.bands[i]=follow(this.bands[i],map(a[i]||0,this.ref),.008,.055);
 }
 sample(live,mode='Adaptive'){
  if(!live){this.pending=0;return {level:0,bass:0,hit:0,texture:0,bands:Array(8).fill(0),rawLevel:0}}
  let hit=Math.max(this.hit,this.pending);this.pending=0;let bands=this.bands.slice();
  if(mode==='Quiet detail')bands=bands.map(x=>Math.pow(x,.5));
  if(mode==='Bass')for(let i=3;i<8;i++)bands[i]*=.16;
  if(mode==='Fine detail')for(let i=0;i<3;i++)bands[i]*=.16;
  return {level:this.level,bass:this.bass*(mode==='Fine detail'?.18:1),hit,texture:this.texture*(mode==='Bass'?.18:1),bands,rawLevel:this.raw};
 }
}
// Fixed illustrative square-plate mode family. Absolute mode frequencies are not calibrated.
export const MODES=[[1,2],[1,3],[2,3],[1,4],[2,4],[3,4],[2,5],[3,5],[4,5],[3,6],[4,6],[5,6],[4,7],[5,7],[6,7],[5,8],[6,8],[7,8],[6,9],[7,9]].map(([n,m])=>({n,m,hz:12*(n*n+m*m)}));
export class PlateTracker{
 constructor(){this.reset()}
 reset(){this.mode=null;this.candidate=null;this.since=0;this.last=-1;this.hz=0;this.switches=0}
 observe(peak,frame,rate){
  if(!peak||!(peak.hz>0)||!(rate>0)||!Number.isFinite(frame))return this.mode;
  let t=frame/rate;if(t<=this.last)return this.mode;if(t-this.last>.35)this.candidate=null;this.last=t;this.hz=peak.hz;
  let dist=m=>Math.abs(Math.log2(peak.hz/m.hz)),best=MODES.reduce((a,b)=>dist(a)<=dist(b)?a:b);
  if(this.mode&&dist(this.mode)<=dist(best)+.065)best=this.mode;
  if(best===this.mode){this.candidate=null;return this.mode}
  if(best!==this.candidate){this.candidate=best;this.since=t;return this.mode}
  if(t-this.since>=(this.mode?.52:.18)){this.mode=best;this.candidate=null;this.switches++}return this.mode
 }
}
export function plateGradient(n,m,u,v){
 let a=Math.sin(n*Math.PI*u),b=Math.sin(m*Math.PI*v),c=Math.sin(m*Math.PI*u),d=Math.sin(n*Math.PI*v),z=a*b-c*d;
 return [-z*(n*Math.cos(n*Math.PI*u)*b-m*Math.cos(m*Math.PI*u)*d)*Math.PI/2.6,-z*(m*a*Math.cos(m*Math.PI*v)-n*c*Math.cos(n*Math.PI*v))*Math.PI/2.6]
}
