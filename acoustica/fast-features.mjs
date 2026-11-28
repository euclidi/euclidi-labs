export class FastFeatures {
  constructor(rate) {
    this.rate=rate;this.hop=Math.max(64,Math.round(rate*.005));this.expected=null;
    this.filters=[35,90,220,550,1400,3500,8500,15000].filter(f=>f<rate*.46).map(f=>{
      const w=2*Math.PI*f/rate,a=Math.sin(w)/1.8,d=1+a;
      return {b:a/d,a1:-2*Math.cos(w)/d,a2:(1-a)/d,l1:0,l2:0,r1:0,r2:0,p:0};
    });
    this.attack=1-Math.exp(-1/(rate*.003));this.release=1-Math.exp(-1/(rate*.024));
    this.fast=0;this.slow=0;this.slowA=1-Math.exp(-1/(rate*.065));this.i=0;this.sum=0;this.peak=0;this.hit=0;
  }
  feed(l,r,frame,emit){
    if(this.expected!==null&&this.expected!==frame){Object.assign(this,new FastFeatures(this.rate));}
    this.expected=frame+l.length;
    for(let i=0;i<l.length;i++){
      const x=Number.isFinite(l[i])?l[i]:0,y=r?(Number.isFinite(r[i])?r[i]:0):x,e=(x*x+y*y)*.5;
      this.fast+=(e-this.fast)*(e>this.fast?this.attack:this.release);
      this.slow+=(e-this.slow)*this.slowA;
      this.hit=Math.max(this.hit,Math.max(0,Math.sqrt(this.fast)-Math.sqrt(this.slow)*1.35));
      this.sum+=e;this.peak=Math.max(this.peak,Math.abs(x),Math.abs(y));
      for(const f of this.filters){
        const a=f.b*x+f.l1,b=f.b*y+f.r1;
        f.l1=-f.a1*a+f.l2;f.l2=-f.b*x-f.a2*a;
        f.r1=-f.a1*b+f.r2;f.r2=-f.b*y-f.a2*b;
        const p=(a*a+b*b)*.5;f.p+=(p-f.p)*(p>f.p?this.attack:this.release);
      }
      if(++this.i>=this.hop){
        emit({frame:frame+i+1,rate:this.rate,rms:Math.sqrt(this.sum/this.i),peak:this.peak,impact:this.hit,bands:Array.from({length:8},(_,j)=>Math.sqrt(this.filters[j]?.p||0))});
        this.i=this.sum=this.peak=this.hit=0;
      }
    }
  }
}
