function fftPower(input, window, rate){
 const N=input.length,re=new Float64Array(N),im=new Float64Array(N);
 let w2=0,w1=0;
 for(let i=0;i<N;i++){const w=window[i];re[i]=input[i]*w;w2+=w*w;w1+=w;}
 for(let i=1,j=0;i<N;i++){let b=N>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){const q=re[i];re[i]=re[j];re[j]=q;}}
 for(let len=2;len<=N;len*=2){const a=-2*Math.PI/len,cr=Math.cos(a),ci=Math.sin(a);for(let k=0;k<N;k+=len){let wr=1,wi=0;for(let j=0;j<len/2;j++){const p=k+j,q=p+len/2,tr=wr*re[q]-wi*im[q],ti=wr*im[q]+wi*re[q];re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;const z=wr*cr-wi*ci;wi=wr*ci+wi*cr;wr=z;}}}
 const power=new Float64Array(N/2+1),amplitude=new Float64Array(N/2+1);
 for(let k=0;k<power.length;k++){let mag=re[k]**2+im[k]**2,one=k===0||k===N/2?1:2;power[k]=one*mag/(N*w2);amplitude[k]=one*Math.sqrt(mag)/w1;}
 return {power,amplitude,df:rate/N};
}
function hann(n){return Float64Array.from({length:n},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(n-1)));}
function bandEnergy(spec,lo,hi){let a=0,df=spec.df;for(let k=Math.max(1,Math.floor(lo/df-.5));k<=Math.min(spec.power.length-1,Math.ceil(hi/df+.5));k++){let weight=Math.max(0,Math.min(hi,(k+.5)*df)-Math.max(lo,(k-.5)*df))/df;a+=spec.power[k]*weight;}return a;}
function analyzeStereo(l,r,w,rate){let a=fftPower(l,w,rate);if(r){let b=fftPower(r,w,rate);for(let i=0;i<a.power.length;i++){a.power[i]=(a.power[i]+b.power[i])/2;a.amplitude[i]=Math.hypot(a.amplitude[i],b.amplitude[i])*Math.SQRT1_2;}}return a;}
const SHORT=4096,LONG=65536,ws=hann(SHORT),wl=hann(LONG),L=new Float64Array(LONG),R=new Float64Array(LONG);
let ptr=0,count=0,last=0,lastLong=0,rate=48000,gen=-1,prevFrame=null,channels=1,long=null,prev=null,fluxAvg=0,beatAt=-Infinity,drop=0;
const db=p=>p>0?10*Math.log10(p):-Infinity;
function reset(m){ptr=count=last=lastLong=drop=0;prevFrame=null;long=prev=null;fluxAvg=0;beatAt=-Infinity;gen=m.gen;rate=m.rate||48000;L.fill(0);R.fill(0);}
function recent(buf,n){const a=new Float64Array(n);for(let i=0;i<n;i++)a[i]=buf[(ptr-n+i+LONG)%LONG];return a;}
onmessage=({data:m})=>{
 if(m.type==='reset'){reset(m);return;}
 if(m.type!=='samples')return;
 if(m.gen!==gen||m.rate!==rate||m.channels!==channels){reset(m);channels=m.channels;}
 if(prevFrame!==null&&m.frame!==prevFrame){const gap=Math.max(0,m.frame-prevFrame),old=drop;reset(m);drop=old+gap;}
 prevFrame=m.frame+m.l.length;let eL=0,eR=0,peakL=0,peakR=0,clip=0;
 for(let i=0;i<m.l.length;i++){let l=m.l[i],r=channels===2?m.r[i]:l;L[ptr]=l;R[ptr]=r;ptr=(ptr+1)%LONG;count++;eL+=l*l;eR+=r*r;peakL=Math.max(peakL,Math.abs(l));peakR=Math.max(peakR,Math.abs(r));if(Math.abs(l)>=.999||channels===2&&Math.abs(r)>=.999)clip++;}
 const rmsL=db(eL/m.l.length),rmsR=db(eR/m.l.length),rms=db((eL+eR)/(2*m.l.length));
 if(count<SHORT||count-last<Math.max(1024,rate/40)){postMessage({type:'level',gen,rms,rmsL,rmsR,peakL:db(peakL**2),peakR:db(peakR**2),clip,channels,rate,drop,count});return;}
 last=count;const a=recent(L,SHORT),b=channels===2?recent(R,SHORT):null,fast=analyzeStereo(a,b,ws,rate);
 if(count>=LONG&&(!long||count-lastLong>=rate/8)){long=analyzeStereo(recent(L,LONG),channels===2?recent(R,LONG):null,wl,rate);lastLong=count;}
 let bands=new Float32Array(96),edges=new Float32Array(97),top=Math.min(20000,rate/2);
 for(let j=0;j<=96;j++)edges[j]=20*Math.pow(top/20,j/96);
 for(let j=0;j<96;j++){let lo=edges[j],hi=edges[j+1],p=long&&hi<=300?bandEnergy(long,lo,hi):long&&lo<300?bandEnergy(long,lo,300)+bandEnergy(fast,300,hi):bandEnergy(fast,lo,hi);bands[j]=db(p);}
 let groups=new Float32Array(7),limits=[20,60,250,500,2000,4000,6000,20000];
 for(let j=0;j<7;j++){let lo=limits[j],hi=Math.min(top,limits[j+1]);groups[j]=hi<=lo?-Infinity:db(long&&hi<=300?bandEnergy(long,lo,hi):long&&lo<300?bandEnergy(long,lo,300)+bandEnergy(fast,300,hi):bandEnergy(fast,lo,hi));}
 let flux=0;if(prev){for(let j=0;j<bands.length;j++){let x=Math.max(0,Math.pow(10,bands[j]/20)),y=Math.pow(10,prev[j]/20);flux+=Math.max(0,x-y);}}prev=bands.slice();const beat=flux>Math.max(1e-7,fluxAvg*2.6)&&count-beatAt>rate*.16;if(beat)beatAt=count;fluxAvg=.94*fluxAvg+.06*flux;
 let ll=0,rr=0,lr=0;for(let j=0;j<a.length;j++){let x=a[j],y=b?b[j]:x;ll+=x*x;rr+=y*y;lr+=x*y;}
 let f=0,max=0;const spec=long||fast;for(let k=1;k<spec.amplitude.length&&k*spec.df<=top;k++)if(k*spec.df>=20&&spec.amplitude[k]>max){max=spec.amplitude[k];f=k*spec.df;}
 const wave=Float32Array.from(a),right=b?Float32Array.from(b):null,spectrum=Float32Array.from(fast.amplitude,x=>db(x*x)),bass=long?Float32Array.from(long.amplitude.subarray(0,Math.ceil(300/long.df)+1),x=>db(x*x)):null;
 postMessage({type:'analysis',gen,rate,channels,drop,count,frame:m.frame+m.l.length,rms,rmsL,rmsR,peakL:db(peakL**2),peakR:db(peakR**2),clip,bands,edges,groups,wave,right,spectrum,bass,df:fast.df,bassDf:long?.df||0,dominant:max>0?f:0,corr:b&&ll*rr>0?lr/Math.sqrt(ll*rr):null,beat,flux},[bands.buffer,edges.buffer,groups.buffer,wave.buffer,...(right?[right.buffer]:[]),spectrum.buffer,...(bass?[bass.buffer]:[])]);
};
