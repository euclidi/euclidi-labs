// Simply supported square Kirchhoff–Love steel plate. Exact constant-force
// time propagation of each retained linear mode; PCM samples held for 1/fs.
// Point-force coupling, specified material and damping; not measured hardware.
export const SPEC={length:.32,thickness:.001,young:2e11,density:7800,poisson:.3,damping:.018,force:1,sourceX:.43,sourceY:.39,order:12};
export class DrivenPlate{
 constructor(rate,channels=1,spec=SPEC){
  this.rate=rate;this.channels=channels;this.spec=spec;this.frames=0;this.modes=[];this.energy=0;this.sum=0;
  const {length:L,thickness:h,young:E,density:rho,poisson:nu,damping:z,sourceX:x,sourceY:y,order,force}=spec;
  const D=E*h**3/(12*(1-nu**2)),mass=rho*h*L*L/4,dt=1/rate;
  for(let n=1;n<=order;n++)for(let m=1;m<=order;m++){
   const w=Math.sqrt(D/(rho*h))*Math.PI**2*(n*n+m*m)/(L*L);
   if(w/(2*Math.PI)>=rate*.45)continue;
   const wd=w*Math.sqrt(1-z*z),a=Math.exp(-z*w*dt),c=Math.cos(wd*dt),s=Math.sin(wd*dt);
   const A=a*(c+z*w*s/wd),B=a*s/wd,C=-a*w*w*s/wd,F=a*(c-z*w*s/wd);
   const k=force*Math.sin(n*Math.PI*x)*Math.sin(m*Math.PI*y)/(mass*w*w);
   this.modes.push({n,m,hz:w/(2*Math.PI),w,A,B,C,F,U:(1-A)*k,V:-C*k,q:0,v:0,r:0,u:0,qq:0,vv:0,rr:0,uu:0});
  }
  this.smooth=1-Math.exp(-1/(rate*.045));this.velHistory=[];this.nextSnapshot=0;
 }
 feed(l,r){
  const stereo=!!r&&this.channels===2,ms=this.modes,a=this.smooth;
  for(let i=0;i<l.length;i++){
   const x=Number.isFinite(l[i])?l[i]:0,y=stereo&&Number.isFinite(r[i])?r[i]:x;
   this.energy+=a*((x*x+y*y)*.5-this.energy);
   for(const m of ms){
    let q=m.A*m.q+m.B*m.v+m.U*x,v=m.C*m.q+m.F*m.v+m.V*x;
    m.q=q;m.v=v;
    if(stereo){q=m.A*m.r+m.B*m.u+m.U*y;v=m.C*m.r+m.F*m.u+m.V*y;m.r=q;m.u=v;}else{m.r=m.q;m.u=m.v;}
    m.qq+=a*(m.q*m.q-m.qq);m.vv+=a*(m.v*m.v-m.vv);m.rr+=a*(m.r*m.r-m.rr);m.uu+=a*(m.u*m.u-m.uu);
   }
   const frame=this.frames+i;if(frame>=this.nextSnapshot){const left=Float32Array.from(ms,m=>m.v),right=stereo?Float32Array.from(ms,m=>m.u):left;this.velHistory.push({left,right});if(this.velHistory.length>24)this.velHistory.shift();this.nextSnapshot=frame+67+(Math.floor(frame/67)%7)*13;}
  }
  this.frames+=l.length;
 }
 snapshot(){
  // Independent virtual L/R drives; power averaging avoids antiphase cancellation.
  const modes=this.modes.map(m=>({n:m.n,m:m.m,hz:m.hz,q:m.q,r:m.r,velocity:Math.sqrt((m.vv+m.uu)*.5),rms:Math.sqrt((m.qq+m.rr)*.5)}));
  return {frames:this.frames,inputRms:Math.sqrt(this.energy),modes,velHistory:this.velHistory,maxHz:Math.max(...modes.map(m=>m.hz)),displacementRms:Math.hypot(...modes.map(m=>m.rms))*.5};
 }
}
export function plateField(state,N=65){
 const height=new Float32Array(N*N),energy=new Float32Array(N*N);
 if(!state)return {N,height,energy,max:0};
 const ms=state.modes,scale=state.displacementRms||0;
 const sx=Array.from({length:SPEC.order+1},(_,n)=>Float32Array.from({length:N},(_,i)=>Math.sin(n*Math.PI*i/(N-1))));
 let max=0;const order=SPEC.order,side=order+1;
 const coeff=new Float64Array(side*side),row=new Float64Array(side*N);
 const evaluate=(values,target,weight,square)=>{coeff.fill(0);row.fill(0);for(let k=0;k<ms.length;k++)coeff[ms[k].n*side+ms[k].m]=values[k];for(let j=0;j<N;j++)for(let n=1;n<=order;n++){let s=0;for(let m=1;m<=order;m++)s+=coeff[n*side+m]*sx[m][j];row[j*side+n]=s;}for(let j=0;j<N;j++)for(let i=0;i<N;i++){let q=0;for(let n=1;n<=order;n++)q+=row[j*side+n]*sx[n][i];target[j*N+i]+=weight*(square?q*q:q);}};
 evaluate(ms.map(m=>m.q),height,1,false);
 const history=state.velHistory||[];
 for(const h of history){const weight=.5/history.length;evaluate(h.left,energy,weight,true);evaluate(h.right,energy,weight,true);}
 for(const e of energy)max=Math.max(max,e);
 return {N,height,energy,max,scale,maxHz:state.maxHz};
}
