// Creative spectral display; not a replacement for calibrated dBFS.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export class SpectralMotion{
 constructor(){this.reset()}
 reset(){this.frame=-1;this.peak=.005;this.values=new Float32Array(96);this.flux=new Float32Array(96);this.previous=new Float32Array(96);this.centroid=0;}
 update(fast,rate){
  if(!fast||fast.frame===this.frame)return;
  const dt=this.frame<0?.021:clamp((fast.frame-this.frame)/rate,.005,.25);this.frame=fast.frame;
  let a=Float32Array.from(fast.bands,d=>Number.isFinite(d)?10**(d/20):0),peak=Math.max(...a);this.peak=Math.max(.005,peak,this.peak*Math.exp(-dt/1.5));let sum=0,weighted=0;
  for(let i=0;i<96;i++){
   let x=a[i]/this.peak, v=clamp((Math.log10(Math.max(x,.001))+3)/3),y=v<.08?0:Math.pow((v-.08)/.92,1.45);let change=Math.max(0,y-this.previous[i]);this.previous[i]=y;
   this.flux[i]=Math.max(this.flux[i]*Math.exp(-dt/.10),clamp(change*2.5));this.values[i]+=(y-this.values[i])*(1-Math.exp(-dt/(y>this.values[i]?.012:.075)));sum+=a[i];weighted+=a[i]*i/95;
  }this.centroid=sum?weighted/sum:0;
 }
 sample(live){return {spectrum:live?Array.from(this.values):Array(96).fill(0),flux:live?Array.from(this.flux):Array(96).fill(0),centroid:live?this.centroid:0};}
}
export function reflectGrain(p,bound=1.285){for(const [x,v] of [['x','vx'],['y','vy']]){if(p[x]>bound){p[x]=Math.max(-bound,2*bound-p[x]);p[v]=-Math.abs(p[v])*.45;}else if(p[x]<-bound){p[x]=Math.min(bound,-2*bound-p[x]);p[v]=Math.abs(p[v])*.45;}}}
