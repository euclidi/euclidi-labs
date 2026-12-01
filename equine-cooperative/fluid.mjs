export function tubeFlow(mu,pressure=1200,radius=.0008,length=.1,density=998){if(![mu,pressure,radius,length,density].every(Number.isFinite)||mu<=0||pressure<0||radius<=0||length<=0||density<=0)throw new RangeError('Invalid fluid parameters');const viscosity=mu/1000,q=Math.PI*radius**4*pressure/(8*viscosity*length),velocity=q/(Math.PI*radius**2);return {rate:q*1e6,velocity,reynolds:density*velocity*2*radius/viscosity};}

export function advanceTank(volume,capacity,rate,dt){const transfer=Math.min(Math.max(0,volume),Math.max(0,rate)*Math.max(0,dt));return {remaining:Math.max(0,volume-transfer),received:Math.min(capacity,Math.max(0,capacity-volume)+transfer),transfer};}

export function waveStep(h,v,n,dx,dt,c,damping,dz=dx,scratch=new Float64Array(v.length)){if(![dx,dz,dt,c,damping].every(Number.isFinite)||dx<=0||dz<=0||dt<0||c<0||damping<0||n<3||h.length!==n*n||v.length!==h.length||scratch.length!==h.length||scratch===h||scratch===v)throw new RangeError('Invalid wave grid');if(dt*c*Math.hypot(1/dx,1/dz)>1)throw new RangeError('Unstable wave timestep');const decay=Math.exp(-damping*dt),ix=1/(dx*dx),iz=1/(dz*dz);scratch.fill(0);for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){const i=y*n+x;scratch[i]=(v[i]+dt*c*c*((h[i-1]+h[i+1]-2*h[i])*ix+(h[i-n]+h[i+n]-2*h[i])*iz))*decay;}for(let i=0;i<h.length;i++){v[i]=scratch[i];h[i]+=v[i]*dt;}}

export function ballisticFlight(height,up=0,g=9.81){if(![height,up,g].every(Number.isFinite)||height<0||g<=0)throw new RangeError('Invalid trajectory');return (up+Math.sqrt(up*up+2*g*height))/g;}

export function impactGrid(v,n,x,z,width,depth,impulse){if(![x,z,width,depth,impulse].every(Number.isFinite)||width<=0||depth<=0||v.length!==n*n)return false;const u=(x/width+.5)*(n-1),w=(z/depth+.5)*(n-1);if(u<1||u>n-2||w<1||w>n-2)return false;const a=Math.floor(u),b=Math.floor(w),fx=u-a,fz=w-b;for(const [i,j,k] of [[a,b,(1-fx)*(1-fz)],[a+1,b,fx*(1-fz)],[a,b+1,(1-fx)*fz],[a+1,b+1,fx*fz]])v[j*n+i]+=impulse*k;return true;}

export function cylinderVolumeHeight(milliliters,radius){if(!Number.isFinite(milliliters)||milliliters<0||!Number.isFinite(radius)||radius<=0)throw new RangeError('Invalid vessel volume');return milliliters*1e-6/(Math.PI*radius*radius);}

export function referenceJet(mu,rate,density=998,radius=.0008,sigma=.072){if(![mu,rate,density,radius,sigma].every(Number.isFinite)||mu<=0||rate<0||density<=0||radius<=0||sigma<=0)throw new RangeError('Invalid jet');const velocity=rate*1e-6/(Math.PI*radius*radius);return {velocity,weber:density*velocity*velocity*2*radius/sigma,ohnesorge:mu*.001/Math.sqrt(density*sigma*2*radius)};}
