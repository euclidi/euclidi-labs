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

function peakOf(s,min,max){let a=s.amplitude,k=-1,p=0;for(let i=Math.max(1,Math.ceil(min/s.df));i<=Math.min(a.length-2,Math.floor(max/s.df));i++){if(a[i]>p&&a[i]>=a[i-1]&&a[i]>=a[i+1]){k=i;p=a[i]}}if(k<0||p<1e-9)return null;let l=Math.log(Math.max(a[k-1],1e-20)),c=Math.log(p),r=Math.log(Math.max(a[k+1],1e-20)),d=l-2*c+r,x=d<0?Math.max(-.5,Math.min(.5,.5*(l-r)/d)):0;return {hz:(k+x)*s.df,amp:Math.exp(c-.25*(l-r)*x)}}
let lane='fast',gen=-1,rate=48000,channels=1,capacity=4096,L=new Float64Array(capacity),R=new Float64Array(capacity),ptr=0,count=0,last=0,expected=null,windows=new Map(),drop=0;
const db=p=>p>0?10*Math.log10(p):-Infinity;
function reset(m){lane=m.lane;capacity=lane==='precision'?65536:4096;gen=m.gen;rate=m.rate;channels=m.channels;L=new Float64Array(capacity);R=new Float64Array(capacity);ptr=count=last=drop=0;expected=null;windows=new Map();}
function recent(buffer,n){const a=new Float64Array(n);for(let i=0;i<n;i++)a[i]=buffer[(ptr-n+i+capacity)%capacity];return a;}
function spectrum(n){if(!windows.has(n))windows.set(n,hann(n));return analyzeStereo(recent(L,n),channels===2?recent(R,n):null,windows.get(n),rate);}
onmessage=({data:m})=>{
 if(m.type==='reset'){reset(m);return;}if(m.type!=='samples')return;
 if(m.gen!==gen||m.rate!==rate||m.channels!==channels||m.lane!==lane)reset(m);
 if(expected!==null&&m.frame!==expected){let missing=drop+Math.max(0,m.frame-expected);reset(m);drop=missing;}
 expected=m.frame+m.l.length;
 for(let i=0;i<m.l.length;i++){L[ptr]=m.l[i];R[ptr]=channels===2?m.r[i]:m.l[i];ptr=(ptr+1)%capacity;count++;}
 const minimum=lane==='precision'?65536:1024,hop=Math.round(rate*(lane==='precision'?.125:.020));
 if(count<minimum||count-last<hop){postMessage({type:'ack',gen,lane});return;}
 last=count;const precise=lane==='precision',a=spectrum(precise?65536:count>=4096?4096:1024),b=!precise&&count>=4096?spectrum(1024):null,top=Math.min(20000,rate/2);
 const bands=new Float32Array(96),edges=new Float32Array(97);
 for(let i=0;i<=96;i++)edges[i]=20*Math.pow(top/20,i/96);
 for(let i=0;i<96;i++){let lo=edges[i],hi=edges[i+1],p=0;if(!precise||lo<300){hi=precise?Math.min(300,hi):hi;if(hi>lo)p=b&&lo>=2500?bandEnergy(b,lo,hi):b&&hi>2500?bandEnergy(a,lo,2500)+bandEnergy(b,2500,hi):bandEnergy(a,lo,hi);}bands[i]=db(p);}
 const narrow=precise?Float32Array.from(a.amplitude.subarray(0,Math.ceil(300/a.df)+1),x=>db(x*x)):null;
 const peak=peakOf(a,precise?24:Math.max(24,a.df),precise?300:Math.min(15000,rate/2));
 postMessage({type:'spectrum',gen,lane,rate,frame:expected,peak,window:precise?65536:count>=4096?4096:1024,df:a.df,drop,bands,edges,narrow},[bands.buffer,edges.buffer,...(narrow?[narrow.buffer]:[])]);
};
