export const pairs={1:[16,48],2:[22,42],3:[28,36],5:[38,26],"-1":[20,44]};
export const ratio=g=>g===0?0:g===4?1:(g<0?-1:1)*34/30*pairs[g][1]/pairs[g][0];
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const TAU=2*Math.PI;
export class Drive {
 constructor(){this.e=850*TAU/60;this.i=this.e;this.w=0;this.a=0;this.ia=0;this.oa=0;this.gear=0;this.target=0;this.shift=0;this.running=true;this.slip=0;this.message='Neutral';this.torque=0;this.time=0}
 select(g){if(![-1,0,1,2,3,4,5].includes(g))return;if(g===0){this.gear=0;this.target=0;this.shift=0;return}if(g===this.gear)return;if(g<0&&Math.abs(this.w)>.8){this.message='Reverse lockout';return}this.target=g;this.shift=.18;this.gear=0;}
 step(dt,u){const {throttle=0,clutch=0,brake=0}=u;const r=ratio(this.gear)*3.9, idle=850*TAU/60, rpm=this.e*60/TAU;
 if(this.shift>0){let desired=this.w*ratio(this.target)*3.9;let err=this.i-desired;let sync=clamp(err*2,-30,30);this.i-=sync*dt/.09;this.shift=Math.max(0,this.shift-dt);if(!this.shift){if(Math.abs(this.i-desired)<18&&clutch>.65){this.gear=this.target;this.i=desired;this.message='Engaged'}else if(clutch>.65){this.shift=.04;this.message='Synchronizing'}else{this.target=0;this.message='Shift rejected: depress clutch'}}}
 const input=r?this.w*r:this.i;const delta=this.e-input;const cap=260*Math.pow(1-clamp(clutch,0,1),1.7);const inertia=.23;const other=r? (1450*.31*.31+6)/(r*r):.09;
 const ct=clamp(delta/(dt*(1/inertia+1/other)),-cap,cap);const curve=155*Math.max(.12,1-Math.pow((rpm-3600)/4900,2));const governor=rpm>6600?0:1;
 const combustion=this.running?governor*(curve*throttle+clamp((idle-this.e)*2.7,0,35)):0;const loss=this.e>0?8+.055*this.e:0;
 this.e=clamp(this.e+(combustion-loss-ct)*dt/inertia,0,7600*TAU/60);
 if(this.running&&this.e<450*TAU/60){this.running=false;this.message='Stalled — ignition to restart'}
 if(r){const J=1450*.31*.31+6;const drive=ct*r*.94;const resistance=(Math.abs(this.w)>.015?Math.sign(this.w)*(9+1.2*Math.abs(this.w)+.045*this.w*this.w):0);const braking=clamp(this.w*J/dt+drive-resistance,-brake*2200,brake*2200);this.w+=(drive-resistance-braking)*dt/J;this.i=this.w*r}else{this.i+=(ct-.15*this.i)*dt/.09;const J=1450*.31*.31+6;const drag=clamp(this.w*J/dt,-(9+brake*2200),9+brake*2200);this.w-=drag*dt/J}
 this.slip=delta;this.torque=ct;this.a=(this.a+this.e*dt)%(4*Math.PI);this.ia=(this.ia+this.i*dt)%TAU;this.oa=(this.oa+this.w*3.9*dt)%TAU;this.time+=dt;
 }
 ignition(){this.running=!this.running;if(this.running)this.e=850*TAU/60}
}
export function piston(a,r=.43,l=1.48){return r*Math.cos(a)+Math.sqrt(l*l-r*r*Math.sin(a)**2)}
