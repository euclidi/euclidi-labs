import * as T from './vendor/three.module.min.js';
import {MUSIC_FRAGMENT} from './music-shader.mjs';
// Plate motion is calculated from the raw PCM in a dedicated solver worker.
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const fract=x=>x-Math.floor(x),rnd=i=>fract(Math.sin(i*127.1+91.73)*43758.5453);
const quadVertex='void main(){gl_Position=vec4(position.xy,0.,1.);}';
const FIELD="\nprecision highp float;\nuniform vec2 uResolution,uTouch;\nuniform float uTime,uMode,uHit,uLevel,uPress,uAge,uZoom,uBass,uTexture;\nuniform float uBands[8];\nuniform vec3 uColor;\n#define PI 3.14159265359\nfloat sstep(float a,float b,float v){return a<b?smoothstep(a,b,v):1.-smoothstep(b,a,v);}\nfloat hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}\nfloat noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}\nfloat fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=mat2(.8,.6,-.6,.8)*p*2.07;a*=.5;}return s;}\nfloat line(float x,float w){return exp(-abs(x)/max(w,.0001));}\nfloat wave(float x){return sin(x)*.5+.5;}\nfloat band(float i){int n=int(clamp(i,0.,7.));return uBands[n];}\nfloat ring(vec2 p,float r){return line(length(p)-r,.008);}\nfloat poly(vec2 p,float sides){float a=atan(p.y,p.x),k=2.*PI/sides;return cos(floor(.5+a/k)*k-a)*length(p);}\nfloat metalSDF(vec3 p,float kind){\n float a=atan(p.y,p.x),r=length(p.xy),t=uTime;\n float wob= .10*sin(a*5.+t*1.2)*uBands[2]+.21*sin(a*3.-t*3.)*uBass+.11*sin(a*11.+t*2.)*uHit;\n if(kind==21.)wob+=.22*pow(wave(a*17.+sin(t)),7.)*(.3+uBands[0]);\n if(kind==24.)p.z+=.18*sin(p.x*8.+t*3.)*sin(p.y*7.-t)*uLevel;\n if(kind==25.)return (max(max(abs(p.x)*.82+abs(p.y)*.34,abs(p.y)*.86+abs(p.z)*.35),abs(p.z)*.9+abs(p.x)*.4)-.58)-.1*uHit;\n if(kind==27.)wob+=.13*sin(a*3.+t*.8);\n return length(vec3(p.xy,p.z*1.28))-.59-wob-.15*uHit-.10*uBass;\n}\nvec3 studio(vec3 d){float a=pow(max(0.,dot(d,normalize(vec3(-.7,.6,1.)))),16.);float b=pow(max(0.,dot(d,normalize(vec3(.6,.25,-.8)))),40.);float strip=exp(-abs(d.y-.31)*16.)*step(-.1,d.x);return vec3(.026)+a*vec3(1.,.96,.9)*1.6+b*vec3(.6,.8,1.)+strip*.52;}\nvec3 metal(vec2 p,float kind){\n vec3 ro=vec3(0,0,2.8),rd=normalize(vec3(p,-2.4));float d=0.;vec3 q;bool hit=false;\n for(int i=0;i<62;i++){q=ro+rd*d;float s=metalSDF(q,kind);if(abs(s)<.002){hit=true;break;}d+=max(.002,s*.7);if(d>6.)break;}\n if(!hit)return vec3(0);\n vec2 e=vec2(.002,0.);vec3 n=normalize(vec3(metalSDF(q+e.xyy,kind)-metalSDF(q-e.xyy,kind),metalSDF(q+e.yxy,kind)-metalSDF(q-e.yxy,kind),metalSDF(q+e.yyx,kind)-metalSDF(q-e.yyx,kind)));\n vec3 refl=reflect(rd,n);float fres=pow(1.-max(0.,dot(n,-rd)),4.);vec3 env=studio(refl),base=uColor*(.065+.12*max(0.,dot(n,normalize(vec3(-1,2,3)))));if(kind==27.)base+=uColor*.26*pow(1.-abs(sin(length(q.xy)*13.+q.z*8.+uTime)),4.);\n return env*(.7+.3*fres)*mix(vec3(1.),uColor,.35)+base;\n}\nvoid main(){\n vec2 p=(gl_FragCoord.xy-uResolution*.5)/min(uResolution.x,uResolution.y)*2./uZoom;\n vec2 touch=uTouch/uZoom;float t=uTime,b=uBass,mid=uBands[3],hi=uBands[6],hit=uHit,id=uMode,r=length(p),a=atan(p.y,p.x),v=0.,cut=1.;vec3 c=vec3(0);\n if(id==1.){float z=sin(r*23.-t*7.)*(.1+.9*b)+sin(a*6.)*sin(r*14.)*mid;v=(.12+.6*line(z,.065)+.17*wave(r*23.-t*7.))*sstep(.94,.86,r);c=uColor*v;}\n else if(id==2.||id==4.||id==9.||id==58.){\n vec2 q=p;float z=0.;float d=length(q-touch)-uAge*.48;\n if(id==4.)z=(sin(length(q-vec2(-.37,0.))*28.-t*6.)+sin(length(q-vec2(.37,0.))*28.-t*6.))*(.06+1.3*b);\n else{z=sin(r*34.-t*8.)*b+sin(r*17.-t*3.)*mid;}\n z+=sin(d*42.)*exp(-d*d*34.-uAge*.7)*uPress;\n if(id==9.||id==58.){float wall=step(abs(p.x),.018)*step(abs(p.y),.52)*step(.12,abs(p.y));z*=1.-wall;c+=uColor*wall*.38;cut=sstep(1.1,.99,max(abs(p.x),abs(p.y)));}\n else cut=sstep(.91,.89,r);\n v=(.08+abs(z)*.37+line(z,.028)*.08)*cut;c+=uColor*v;\n }else if(id==3.){float z=sin((p.x+1.)*PI*4.)*cos(t*9.)*b;v=line(p.y-z*.42,.013)+.25*line(p.y+z*.42,.018);v+=.11*line(sin((p.x+1.)*PI*4.),.07)*sstep(.7,.08,abs(p.y));c=uColor*v*step(abs(p.x),.95);}\n else if(id==5.){float j=floor((p.y+.7)*7.),y=fract((p.y+.7)*7.)-.5;float f=band(j),z=sin((p.x+.85)*PI*floor(j*.7+2.))*sin(t*(3.+j))*f*.39;v=line(y-z,.025)*step(abs(p.x),.85)*step(0.,j)*step(j,9.);c=uColor*v;}\n else if(id==6.){float z=r/(1.+b*.38+hit*.18);v=line(z-.84,.008)+.3*line(z-.71,.008)+.2*line(z-.34,.008)+.7*line(z-.22-.08*b,.013);v+=sstep(.66,.2,z)*(.23+.1*mid);v*=step(z,.88);c=uColor*v;}\n else if(id==8.){float x=p.x,y=p.y+.65,k=floor((x+.92)*22.),xx=fract((x+.92)*22.)-.5,fh=.05+(.85*b+.25*hit+.18*mid)*pow(wave(k*.45),2.);float f=exp(-abs(xx)*(5.+y*14.))*sstep(fh,fh*.35,y)*step(0.,y)*step(abs(x),.92);c=vec3(1.,.39,.08)*f+vec3(.08,.37,1.)*f*exp(-y*16.);c+=uColor*.32*line(y,.016)*step(abs(x),.93);}\n else if(id==20.||id==21.||id==24.||id==25.||id==27.)c=metal(p,id);\n else if(id==22.){vec2 q=p+vec2(fbm(p*3.+t*.15),fbm(p*3.-t*.13))*.6;float z=fbm(q*(6.+3.*b)+vec2(0,t*.18));v=pow(wave(z*32.+mid*3.),7.)*sstep(1.1,.2,r);c=uColor*v*.55;}\n else if(id==23.){float f=fbm(p*(3.+2.*b)+vec2(t*.13,hit*.5)+fbm(p*2.-t*.11));v=pow(max(0.,f-.25),2.)*2.3*sstep(1.1,.2,r);c=uColor*v*(.45+uLevel);}\n else if(id==26.){float z=abs(sin(a*8.+sin(r*9.-t*2.)*(.5+hi)));v=line(z,.08)*exp(-r*1.7)*(.3+.7*hit)+.6*exp(-r*24.);c=mix(uColor,vec3(1.),exp(-r*6.))*v;}\n else if(id==28.){vec2 q=p*(8.-3.5*b+3.*hit);vec2 i=floor(q);float best=10.,next=10.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),j=i+o;vec2 d=o-fract(q)+.5+.28*sin(vec2(hash(j),hash(j+7.))*6.28+t*.6);float k=dot(d,d);if(k<best){next=best;best=k;}else next=min(next,k);}v=exp(-abs(next-best)*12.)*sstep(1.1,.3,r);c=uColor*v*.8;}\n else if(id==29.){vec2 q=p-touch*.4*uPress;float rr=length(q),ang=atan(q.y,q.x);v=pow(wave(ang*5.+log(rr+.04)*(12.+5.*b)-t*(1.+b)-hit*4.),9.)*sstep(1.1,.2,rr);c=uColor*v;}\n else if(id==30.){float rr=poly(p,6.);float z=log(rr+.025)*8.+t*.95+b*3.+hit*2.;v=pow(wave(z),16.)*(.25+.75*b)*sstep(.035,.13,rr);c=uColor*v;}\n else if(id==31.||id==36.){for(int j=0;j<24;j++){float z=float(j)/24.,x=p.x/(.45+z*.8),y=p.y+z*1.5-.66;float h=sin(x*(3.+z*7.)+z*9.+t*.4)*(.03+.62*band(mod(float(j),8.))+.22*b)+sin(x*17.+z*5.)*.035;float l=line(y-h,.009);if(id==36.)l+=.22*sstep(.03,0.,y-h)*sstep(-.13,0.,y-h);c+=uColor*l*(.11+z*.26)*step(abs(x),1.4);}}\n else if(id==32.){float q=fbm(vec2(a*3.,log(r+.1)*4.+t*.3));v=pow(wave(log(r+.04)*14.+q*4.+t+b*4.+hit*3.),8.)*sstep(.02,.16,r)*(.3+.4*b);c=vec3(.10,.42,.63)*v;}\n else if(id==33.){float q=abs(p.x);float z=abs(q-.42*sqrt(max(0.,1.-pow(p.y+.22,2.))));v=line(z,.014)+.5*line(mod(q+.1,.22)-.11,.009)*step(abs(p.y),.85)+.5*line(poly(p-vec2(0,.1),8.)-.7,.012);c=uColor*v*(.65+.35*mid);}\n else if(id==34.){for(int i=1;i<11;i++){float f=float(i),ang=t*.12+f*.22,cs=cos(ang),sn=sin(ang);vec2 q=mat2(cs,-sn,sn,cs)*p;v+=line(poly(q,3.+mod(f,5.))-(f*.08*(1.+.38*b)+.06*hit),.005)*.45;}c=uColor*v;}\n else if(id==35.){c=uColor*exp(-r*15.)*.8;for(int i=1;i<8;i++){float f=float(i),rr=f*.105*(1.+.25*b);vec2 q=vec2(cos(t/(.4+f*.3)+f),sin(t/(.4+f*.3)+f)*.55)*rr;v+=ring(vec2(p.x,p.y/.55),rr)*.22+exp(-length(p-q)*90.)*(.9+band(f));}c+=uColor*v;}\n else if(id==37.){vec2 q=abs(fract(p*2.4+.5)-.5);v=line(poly(q,4.)-.21-.12*b-.04*hit,.008)*.65+line(q.x-q.y,.006)*.21;c=uColor*v*sstep(1.35,.1,r);}\n else if(id==38.){vec2 z=p*(1.6-.5*b),c0=vec2(-.72+.14*mid,.19+.12*hit);float n=0.;for(int i=0;i<48;i++){z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+c0;if(dot(z,z)>16.)break;n+=1.;}v=n>=48.?0.:pow(n/48.,.6)*(.4+.6*wave(n*.7+b));c=uColor*v;}\n else if(id==39.){float x=floor((p.x+1.)*17.),q=fract((p.x+1.)*17.),h=.2+hash(vec2(x,3.))*.55+band(mod(x,8.))*.62+b*.18,y=p.y+.68;float building=step(y,h)*step(0.,y)*step(.10,q)*step(q,.92);float windows=step(.48,fract(y*32.))*step(.52,fract(q*3.));c=uColor*building*(.10+.45*windows*hash(vec2(x,floor(y*32.))))+uColor*.2*line(y,.01);}\n c*=1.-.48*sstep(.9,1.8,r);gl_FragColor=vec4(max(vec3(0),c),1.);\n}";
const POINT_VERTEX="\nattribute vec3 seed;\nuniform float uTime,uMode,uHit,uLevel,uZoom,uPress,uYaw,uPitch,uMotion,uSize,uBass,uTexture;\nuniform vec2 uTouch;\nuniform float uBands[8];\nuniform float uSpectrum[96];\nvarying float vShade;\n#define PI 3.14159265359\nvoid main(){float a=seed.x*6.283185,b=seed.y*2.-1.,z=seed.z,rad=sqrt(max(0.,1.-b*b)),t=uTime,kind=uMode;\n vec3 p=vec3(seed.x*2.-1.,b,seed.z*2.-1.);\n if(kind==10.||kind==17.||kind==19.||kind==16.){float face=mod(floor(z*127.),6.);if(face<2.)p.x=face<1.?-1.:1.;else if(face<4.)p.y=face<3.?-1.:1.;else p.z=face<5.?-1.:1.;if(kind==16.)p=floor(p*7.+.5)/7.;if(kind==17.)p*=1.+uHit*z*1.2;if(kind==19.)p+=vec3(sin(a*3.),cos(a*7.),sin(z*29.))*uHit*.65;}\n else if(kind==11.)p=vec3(cos(a)*rad,b,sin(a)*rad);\n else if(kind==12.)p=vec3(cos(a)*rad,b,sin(a)*rad)*(pow(z,.38)*(1.-uHit*.70)*(1.-uBass*.45)+.04);\n else if(kind==13.)p=vec3(fract(seed.x+t*.06*(.4+z)+uBass*.24)*2.-1.,b*.44+sin(a*3.+t)*.16,seed.z*2.-1.);\n else if(kind==14.)p=vec3(b*.55+sin(a)*.15,1.-2.*fract(z+t*.15*(.7+uLevel)+uBass*.30),cos(a)*.4);\n else if(kind==15.)p=vec3(cos(a+t*(.25+z))*rad,b*.7+sin(a*3.+t)*(.18+.32*uBass),sin(a+t*(.25+z))*rad)*(.4+z*.55);\n else if(kind==18.){float r=pow(z,.6);a+=floor(seed.y*5.)*1.256+r*(4.+uBass*3.)+t*.2/(r+.35);p=vec3(cos(a)*r,b*.1,sin(a)*r);}\n else if(kind==7.)p=vec3(cos(a)*rad*.4,b*.13+sin(seed.z*45.+t*4.)*.06,sin(a)*rad*.4);\n float band=uBands[int(clamp(floor(seed.x*8.),0.,7.))];float detail=uSpectrum[int(clamp(floor(seed.x*96.),0.,95.))];float pulse=uBass*.24+uHit*.14;float ripple=uBass*.27*sin(p.y*7.-t*9.);p*=1.+pulse+ripple+uHit*(uMotion==2.?z*.50:z*.16);p+=vec3(sin(a*20.+t*21.),cos(z*43.-t*17.),sin(b*42.+t*13.))*(band*.16+detail*.06+uTexture*.07);\n float ca=cos(uYaw),sa=sin(uYaw),cb=cos(uPitch),sb=sin(uPitch);vec3 q=vec3(p.x*ca+p.z*sa,p.y,-p.x*sa+p.z*ca);q=vec3(q.x,q.y*cb-q.z*sb,q.y*sb+q.z*cb);\n vec2 d=q.xy-uTouch;float dd=length(d);q.xy+=normalize(d+vec2(.00001))*exp(-dd*dd*10.)*uPress*.25;\n gl_Position=projectionMatrix*modelViewMatrix*vec4(q*uZoom,1.);gl_PointSize=clamp(uSize*(.7+z*.6)*3.8/gl_Position.w,1.,5.);vShade=clamp(.62+q.z*.16+z*.28+uHit*.12,.1,1.);\n}";
const POINT_FRAGMENT="precision mediump float;uniform vec3 uColor;varying float vShade;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;gl_FragColor=vec4(uColor*vShade,1.);}";

function makeUniforms(){return {uTime:{value:0},uMode:{value:0},uResolution:{value:new T.Vector2(1,1)},uTouch:{value:new T.Vector2(0,0)},uAge:{value:100},uPress:{value:0},uHit:{value:0},uLevel:{value:0},uBass:{value:0},uTexture:{value:0},uBands:{value:new Float32Array(8)},uSpectrum:{value:new Float32Array(96)},uColor:{value:new T.Color(.8,.85,.9)},uZoom:{value:1},uYaw:{value:.55},uPitch:{value:.36},uMotion:{value:0},uSize:{value:2}}}
export class CreativeRenderer{
 constructor(canvas,overlay){
  this.canvas=canvas;this.overlay=overlay;this.g=overlay.getContext('2d');this.id=0;this.u=makeUniforms();this.history=[];this.lastHistory=0;this.waveL=new Float32Array(1024);this.zeroWave=new Float32Array(1024);this.waveR=null;this.width=1;this.height=1;this.dpr=1;this.modeTime=0;this.touchAge=100;this.press=0;this.yaw=.55;this.pitch=.36;this.zoom=1;this.motion=0;this.palette=[.79,.85,.88];this.bodies=[];this.grains=[];this.RigidScene=null;this.rigid=null;this.rapierStatus='not loaded';this.lastFrame=0;this.n=3;this.m=5;this.resolutionScale=1;this.frameAvg=16;
  this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});this.renderer.setClearColor(0x000000);this.renderer.outputColorSpace=T.SRGBColorSpace;
  this.fieldScene=new T.Scene();this.ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
  this.fieldMat=new T.ShaderMaterial({vertexShader:quadVertex,fragmentShader:FIELD,uniforms:this.u,depthTest:false,depthWrite:false});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),this.fieldMat);quad.frustumCulled=false;this.fieldScene.add(quad);
  this.audioData=new Uint8Array(128*4);this.audioTexture=new T.DataTexture(this.audioData,128,1,T.RGBAFormat,T.UnsignedByteType);this.audioTexture.minFilter=T.LinearFilter;this.audioTexture.magFilter=T.LinearFilter;this.audioTexture.needsUpdate=true;this.u.uAudio={value:this.audioTexture};this.historyData=new Uint8Array(128*96*4);this.historyTexture=new T.DataTexture(this.historyData,128,96,T.RGBAFormat,T.UnsignedByteType);this.historyTexture.minFilter=T.LinearFilter;this.historyTexture.magFilter=T.LinearFilter;this.historyTexture.needsUpdate=true;this.u.uHistory={value:this.historyTexture};this.lastWaterfall=-1;this.u.uTheme={value:0};this.musicScene=new T.Scene();this.musicMat=new T.ShaderMaterial({vertexShader:quadVertex,fragmentShader:MUSIC_FRAGMENT,uniforms:this.u,depthTest:false,depthWrite:false});const musicQuad=new T.Mesh(new T.PlaneGeometry(2,2),this.musicMat);musicQuad.frustumCulled=false;this.musicScene.add(musicQuad);
  this.pointScene=new T.Scene();this.camera=new T.PerspectiveCamera(39,1,.1,100);this.camera.position.set(0,0,5.7);
  const count=42000,seed=new Float32Array(count*3);
  for(let i=0;i<count*3;i++)seed[i]=rnd(i+7);
  this.pointGeo=new T.BufferGeometry();this.pointGeo.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3));this.pointGeo.setAttribute('seed',new T.BufferAttribute(seed,3));
  this.pointMat=new T.ShaderMaterial({vertexShader:POINT_VERTEX,fragmentShader:POINT_FRAGMENT,uniforms:this.u});
  this.pointMesh=new T.Points(this.pointGeo,this.pointMat);this.pointMesh.frustumCulled=false;this.pointScene.add(this.pointMesh);
  this.objectScene=new T.Scene();this.objectScene.add(new T.HemisphereLight(0xe9f1ff,0x222222,2));const key=new T.DirectionalLight(0xfff4df,3.2);key.position.set(-3,5,5);this.objectScene.add(key);const rim=new T.DirectionalLight(0x93b7de,2.4);rim.position.set(4,1,-4);this.objectScene.add(rim);
  this.objCamera=new T.PerspectiveCamera(42,1,.1,100);this.objCamera.position.set(0,0,6);
  this.group=new T.Group();this.objectScene.add(this.group);
  const pm=new T.PMREMGenerator(this.renderer),env=new T.Scene();for(const [x,y,z,s] of [[-3,4,3,4],[4,1,-2,3],[0,-3,1,2]]){const mesh=new T.Mesh(new T.PlaneGeometry(s,s*.55),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}));mesh.position.set(x,y,z);mesh.lookAt(0,0,0);env.add(mesh);}
  const rt=pm.fromScene(env,.03);this.envTarget=rt;this.objectScene.environment=rt.texture;pm.dispose();env.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});
  this.reset(0);
 }
 resize(w,h,d=1){
  if(w===this.width&&h===this.height&&d===this.dpr)return;
  this.width=w;this.height=h;this.dpr=d;this.renderer.setPixelRatio(Math.min(d,1.75)*this.resolutionScale);this.renderer.setSize(w,h,false);this.overlay.width=Math.max(1,Math.round(w*Math.min(d,2)));this.overlay.height=Math.max(1,Math.round(h*Math.min(d,2)));this.g.setTransform(this.overlay.width/w,0,0,this.overlay.height/h,0,0);this.camera.aspect=this.objCamera.aspect=w/h;this.camera.updateProjectionMatrix();this.objCamera.updateProjectionMatrix();this.renderer.getDrawingBufferSize(this.u.uResolution.value);this.u.uSize.value=2.1*Math.min(d,1.75)*this.resolutionScale;
 }
 async loadRapier(){try{const m=await import('./vendor/rapier-runtime.mjs');this.RigidScene=await m.initializeRapier();this.rapierStatus='Rapier WASM';if([50,51,52,53,54,56,59].includes(this.id))this.reset(this.id);}catch(e){this.rapierStatus='Custom approximation (Rapier unavailable)';}}
 clearObjects(){this.rigid?.dispose();this.rigid=null;for(const child of [...this.group.children]){this.group.remove(child);child.traverse(o=>{o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose();});}this.bodies=[];this.grains=[];}
 reset(id){
  this.id=id;this.modeTime=0;this.history=[];if(this.historyData){this.historyData.fill(0);this.historyTexture.needsUpdate=true;}this.lastWaterfall=-1;this.lastHistory=0;this.touchAge=100;this.press=0;this.clearObjects();this.zoom=1;this.yaw=.55;this.pitch=.36;this.n=0;this.m=0;this.plateGrid=null;this.plateEnergy=0;
  if(id===0||id===55)this.buildPlate(id===55);
  else if(id>=50&&id<=59&&id!==58)this.buildMechanics(id);
 }
 material(color,metalness=.65,roughness=.29){return new T.MeshStandardMaterial({color,metalness,roughness});}
 buildPlate(sandbox){
  const base=new T.Mesh(new T.BoxGeometry(2.72,2.72,.10),this.material(0x292b2d,.84,.37));base.position.z=-.08;this.group.add(base);
  const face=new T.Mesh(sandbox?new T.BoxGeometry(2.65,2.65,.018):new T.PlaneGeometry(2.65,2.65,64,64),this.material(sandbox?0x4b4336:0x343b40,.72,.36));face.position.z=-.009;this.group.add(face);this.plateFace=face;
  const geo=new T.BufferGeometry(),count=14000,pos=new Float32Array(count*3),color=new Float32Array(count*3);
  for(let i=0;i<count;i++){let x=(rnd(i*3+1)*2-1)*1.3,y=(rnd(i*3+2)*2-1)*1.3,z=rnd(i*3+3);this.grains.push({x,y,vx:0,vy:0,z});pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=.008+z*.012;color.set([.55+z*.4,.49+z*.37,.38+z*.31],i*3);}
  geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(color,3));this.sand=new T.Points(geo,new T.PointsMaterial({size:.013,vertexColors:true,sizeAttenuation:true}));this.group.add(this.sand);
 }
 buildMechanics(id){
  const count=id===50?9:id===56?16:id===57?7:id===54?36:22;
  const floor=new T.Mesh(new T.BoxGeometry(3.2,.055,.65),this.material(0x34373a,.8,.36));floor.position.y=-1.43;this.group.add(floor);
  for(let i=0;i<count;i++){
   const size=id===56?.105:id===54?.055:.085+rnd(i*4)*.075;
   const mesh=new T.Mesh(id===56?new T.BoxGeometry(size*.65,.35,.12):new T.SphereGeometry(size,20,14),this.material(new T.Color().setHSL(.55+rnd(i)*.08,.14,.48+rnd(i+2)*.25),.82,.24));
   let x=(rnd(i*5)*2-1)*1.27,y=(rnd(i*5+1)*2-1)*1.1;
   if(id===50){x=(i-(count-1)/2)*.29;y=.9;}
   if(id===56){x=(i-(count-1)/2)*.17;y=-1.23;}
   if(id===54){x=(i%6-2.5)*.46;y=(Math.floor(i/6)-2.5)*.46;}
   mesh.position.set(x,y,0);this.group.add(mesh);let body={mesh,x,y,homeX:x,homeY:y,vx:0,vy:0,r:size,angle:0,av:0,fall:false};
   if(id===50||id===54||id===57){const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),new T.LineBasicMaterial({color:0xaeb9c2,transparent:true,opacity:.65}));this.group.add(line);body.line=line;}
   this.bodies.push(body);
  }
  if(this.RigidScene&&[50,51,52,53,54,56,59].includes(id))this.rigid=new this.RigidScene(id,this.bodies.map(b=>({x:b.x,y:b.y,r:b.r,homeX:b.homeX,homeY:b.homeY})));
 }
 touch(x,y,pressed){this.u.uTouch.value.set(x,y);if(pressed){this.touchAge=0;this.press=1;}else if(!pressed){this.press=0;}}
 setWave(l,r){this.waveL=l.slice(-1024);this.waveR=r?r.slice(-1024):null;}
 plateStep(dt,f){
  const id=this.id,arr=this.sand.geometry.attributes.position.array,tx=this.u.uTouch.value.x*2,ty=this.u.uTouch.value.y*2,field=f.plateField;
  const N=field?.N||65,energy=field?.energy,height=field?.height,peak=field?.max||0;
  // Explicit visual magnification: spatial shape from physical displacement, fixed gain.
  const gain=4200,active=peak>1e-20;
  const read=(grid,x,y)=>{
   if(!grid)return 0;
   const xx=clamp((x/1.325+1)*.5)*(N-1),yy=clamp((y/1.325+1)*.5)*(N-1),i=Math.min(N-2,Math.floor(xx)),j=Math.min(N-2,Math.floor(yy)),u=xx-i,v=yy-j,k=j*N+i;
   return (grid[k]*(1-u)+grid[k+1]*u)*(1-v)+(grid[k+N]*(1-u)+grid[k+N+1]*u)*v;
  };
  if(id===0){
   const pos=this.plateFace.geometry.attributes.position;
   for(let i=0;i<pos.count;i++){let x=pos.getX(i),y=pos.getY(i);pos.setZ(i,clamp(read(height,x,y)*gain,-.20,.20));}
   pos.needsUpdate=true;this.plateFace.geometry.computeVertexNormals();
  }
  let damp=Math.exp(-dt*5);
  for(let i=0;i<this.grains.length;i++){
   let p=this.grains[i];
   if(id===0&&active){
    // Granular transport remains a stated phenomenological model, not contact-resolved DEM.
    const eps=.045,e=read(energy,p.x,p.y),g=1/(peak+1e-30),dx=(read(energy,p.x+eps,p.y)-read(energy,p.x-eps,p.y))*g/(eps*2),dy=(read(energy,p.x,p.y+eps)-read(energy,p.x,p.y-eps))*g/(eps*2);
    const drive=clamp(Math.sqrt(peak)*18,0,1);
    p.vx-=dx*dt*drive*3;p.vy-=dy*dt*drive*3;
    // Agitation proportional to local computed vibration; deterministic grain diffusion.
    const shake=Math.sqrt(Math.max(0,e*g))*drive*3;
    p.vx+=Math.sin(i*12.9898+this.modeTime*47)*shake*dt;p.vy+=Math.cos(i*78.233+this.modeTime*53)*shake*dt;
   }
   if(this.press){let dx=p.x-tx,dy=p.y-ty,dist=Math.hypot(dx,dy)+.01;if(dist<.42){let q=(.42-dist)*dt*40;p.vx+=dx/dist*q;p.vy+=dy/dist*q;}}
   if(id===55&&f.rawLevel>0){p.vx+=Math.sin(i*3+this.modeTime*22)*(f.hit*22+f.bass*4)*dt;p.vy+=Math.cos(i*7+this.modeTime*20)*(f.hit*22+f.bass*4)*dt;}
   p.vx*=damp;p.vy*=damp;p.x=clamp(p.x+p.vx*dt,-1.3,1.3);p.y=clamp(p.y+p.vy*dt,-1.3,1.3);
   arr[i*3]=p.x;arr[i*3+1]=p.y;arr[i*3+2]=.012+p.z*.01+(id===0?clamp(read(height,p.x,p.y)*gain,-.20,.20):0);
  }this.sand.geometry.attributes.position.needsUpdate=true;
 }
 mechanicsStep(dt,f){
  const id=this.id,t=this.modeTime,tx=this.u.uTouch.value.x*2,ty=this.u.uTouch.value.y*2,bs=this.bodies;
  if(this.rigid){const poses=this.rigid.step(dt,f,tx,ty,this.press>0);poses.forEach((p,i)=>{const b=bs[i];b.x=p.x;b.y=p.y;b.mesh.position.set(p.x,p.y,p.z);b.mesh.quaternion.set(p.qx,p.qy,p.qz,p.qw);});for(let i=0;i<bs.length;i++){const b=bs[i];if(id===50)this.link(b,b.homeX,.96);else if(id===54&&i>0&&i%6!==0)this.link(b,bs[i-1].x,bs[i-1].y);}return;}
  for(let i=0;i<bs.length;i++){let b=bs[i],x=b.x,y=b.y;
   if(id===50){let l=.76+(i%4)*.13;b.av+=(-7*Math.sin(b.angle)/l+(f.bands[i%8]+f.bass*.4)*Math.sin(t*8+i)*12)*dt;b.av*=Math.exp(-dt*.14);if(this.press&&Math.hypot(x-tx,y-ty)<.4)b.av+=(tx>x?-1:1)*dt*18;b.angle+=b.av*dt;b.x=b.homeX+Math.sin(b.angle)*l;b.y=.96-Math.cos(b.angle)*l;this.link(b,b.homeX,.96);continue;}
   if(id===56){if((this.press&&Math.hypot(x-tx,y-ty)<.25)||(i===0&&f.hit>.45)||(i>0&&bs[i-1].angle>.85))b.fall=true;if(b.fall)b.angle=Math.min(1.46,b.angle+dt*3.2);b.mesh.rotation.z=-b.angle;continue;}
   if(id===57){let a=t*(.7+f.bands[0]*2)+i*TAU/bs.length;b.x=Math.cos(a)*(.45+i*.09);b.y=Math.sin(a)*(.45+i*.09);this.link(b,0,0);continue;}
   let ax=0,ay=id===59?1.2:-.8;
   if(id===54){ax=(b.homeX-x)*22;ay=(b.homeY-y)*22+Math.sin(t*6+i*.4)*f.bands[i%8]*4;if(i>0&&i%6!==0)this.link(b,bs[i-1].x,bs[i-1].y);}
   else if(id===51||id===53){let gx=this.press?tx:0,gy=this.press?ty:0,dx=gx-x,dy=gy-y,k=id===53&&i%2?-1:1,d=Math.hypot(dx,dy)+.16;ax=dx*k*.7/(d*d);ay=dy*k*.7/(d*d);}
   if(this.press&&id!==51&&id!==53){let dx=x-tx,dy=y-ty,d=Math.hypot(dx,dy)+.03;if(d<.65){ax+=dx/d*(.65-d)*22;ay+=dy/d*(.65-d)*22;}}
   b.vx+=(ax+Math.sin(i*15+t*30)*(f.hit*12+f.bass*3))*dt;b.vy+=(ay+f.hit*15+f.bass*4)*dt;b.vx*=Math.exp(-dt*(id===54?2.4:.22));b.vy*=Math.exp(-dt*(id===54?2.4:.22));b.x+=b.vx*dt;b.y+=b.vy*dt;
   const wall=1.4-b.r;if(Math.abs(b.x)>wall){b.x=clamp(b.x,-wall,wall);b.vx*=-.8;}if(Math.abs(b.y)>wall){b.y=clamp(b.y,-wall,wall);b.vy*=-.76;}
  }
  if([51,52,53,59].includes(id))for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){let a=bs[i],b=bs[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.0001,s=a.r+b.r;if(d<s){let nx=dx/d,ny=dy/d,k=(s-d)*.5;a.x-=nx*k;a.y-=ny*k;b.x+=nx*k;b.y+=ny*k;let rv=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(rv<0){let p=-rv*.85;a.vx-=nx*p;a.vy-=ny*p;b.vx+=nx*p;b.vy+=ny*p;}}}
  for(const b of bs)b.mesh.position.set(b.x,b.y,0);
 }
 link(b,x,y){if(!b.line)return;const a=b.line.geometry.attributes.position;a.setXYZ(0,x,y,0);a.setXYZ(1,b.x,b.y,0);a.needsUpdate=true;b.line.geometry.computeBoundingSphere();}
 drawSignal(f,dt){
  const g=this.g,w=this.width,h=this.height,cx=w/2,cy=h/2,r=Math.min(w,h)*.36,kind=this.id,colors=this.palette.map(x=>Math.round(x*255)),ink='rgb('+colors.join(',')+')',bands=f.spectrum||f.bands;
  g.fillStyle='#000';g.fillRect(0,0,w,h);g.lineWidth=1.2;g.strokeStyle=ink;g.fillStyle=ink;
  const wave=f.level>0?this.waveL:this.zeroWave,right=f.level>0?this.waveR:null,step=(fn,n=wave.length)=>{g.beginPath();for(let i=0;i<n;i++){let [x,y]=fn(i);i?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();};
  if(kind===40||kind===46||kind===49){let n=kind===40?bands.length:Math.min(32,bands.length),barw=Math.min(w*.82,850)/n,x0=cx-barw*n/2;for(let i=0;i<n;i++){let j0=Math.floor(i*bands.length/n),j1=Math.floor((i+1)*bands.length/n),v=Math.max(...bands.slice(j0,j1)),bh=v*r*1.9;if(kind===49){for(let j=0;j<Math.floor(v*18);j++)g.fillRect(x0+i*barw+3,cy+r-j*r*.095,Math.max(1,barw-2),r*.068);}else if(kind===46){g.fillStyle=ink;g.fillRect(x0+i*barw+3,cy+r-bh,barw*.68,bh);g.fillStyle='#fff';g.globalAlpha=.35;g.fillRect(x0+i*barw+3,cy+r-bh,barw*.68,2);g.globalAlpha=1;}else g.fillRect(x0+i*barw+3,cy+r-bh,Math.max(1,barw-2),bh);}}
  else if(kind===41||kind===47){let n=kind===41?96:192;for(let i=0;i<n;i++){let a=i/n*TAU,b=bands[Math.floor(i/n*bands.length)],a0=r*.43+(kind===47?.1*r*Math.sin(a*12):0),a1=a0+b*r*(kind===47?.8:.65);g.beginPath();g.moveTo(cx+Math.cos(a)*a0,cy+Math.sin(a)*a0);g.lineTo(cx+Math.cos(a)*a1,cy+Math.sin(a)*a1);g.stroke();}}
  else if(kind===42||kind===43){let peak=Math.max(.025,...wave.map(Math.abs)),amp=r*Math.min(f.response==='Quiet detail'?30:12,(.24+.86*f.level)/peak),width=Math.min(w*.88,900);step(i=>[cx-width/2+i/(wave.length-1)*width,cy-wave[i]*amp]);if(kind===43)step(i=>[cx-width/2+i/(wave.length-1)*width,cy+wave[i]*amp]);}
  else if(kind===44){step(i=>[cx+wave[i]*r,cy-(right?.[i]??wave[i])*r]);}
  else if(kind===45){if(this.modeTime-this.lastHistory>=.04){this.history.push(bands.slice());if(this.history.length>200)this.history.shift();this.lastHistory=this.modeTime;}let ww=Math.min(w*.86,900),hh=r*1.6,x0=cx-ww/2,y0=cy+hh/2;for(let i=0;i<this.history.length;i++)for(let j=0;j<this.history[i].length;j++){let q=this.history[i][j],nn=this.history[i].length;g.fillStyle='rgb('+colors.map(v=>Math.round(v*q)).join(',')+')';g.fillRect(x0+(200-this.history.length+i)*ww/200,y0-(j+1)*hh/nn,ww/200+1,hh/nn+1);}}
  else if(kind===48){let sz=Math.min(w*.10,80)*(1+f.hit*.30+f.bass*.35);g.font='300 '+sz+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('ACOUSTICA',cx,cy);g.textAlign='left';}
 }
 render(dt,f,config){
  this.modeTime+=dt;this.touchAge+=dt;
  let u=this.u;u.uMode.value=this.id;u.uTime.value=this.modeTime*(config.motion==='Still'?0:config.motion==='Flow'?.55:1);u.uLevel.value=f.level;u.uBass.value=f.bass||0;u.uTexture.value=f.texture||0;u.uHit.value=f.hit;u.uBands.value.set(f.bands);u.uSpectrum.value.set(f.spectrum||new Float32Array(96));u.uColor.value.setRGB(...this.palette);u.uAge.value=this.touchAge;u.uPress.value=Math.max(this.press,Math.exp(-this.touchAge*1.8));u.uZoom.value=this.zoom;u.uYaw.value=this.yaw+(config.motion==='Still'?0:this.modeTime*.10);u.uPitch.value=this.pitch;u.uMotion.value=config.motion==='Burst'?2:0;
  this.overlay.style.display=this.id>=40&&this.id<50?'block':'none';
  this.canvas.style.display=this.id>=40&&this.id<50?'none':'block';
  if(this.id>=40&&this.id<50){this.drawSignal(f,dt);return;}
  if(this.id>=60){const sp=f.spectrum||f.bands,wl=f.level>0?this.waveL:this.zeroWave,wr=f.level>0?(this.waveR||wl):this.zeroWave;for(let i=0;i<128;i++){this.audioData[i*4]=Math.round(clamp(sp[Math.floor(i*sp.length/128)]||0)*255);this.audioData[i*4+1]=Math.round((clamp(wl[Math.floor(i*wl.length/128)]||0,-1,1)*.5+.5)*255);this.audioData[i*4+2]=Math.round((clamp(wr[Math.floor(i*wr.length/128)]||0,-1,1)*.5+.5)*255);this.audioData[i*4+3]=255;}this.audioTexture.needsUpdate=true;if(this.id===69&&(this.lastWaterfall<0||this.modeTime-this.lastWaterfall>=.035)){this.lastWaterfall=this.modeTime;this.historyData.copyWithin(0,128*4);this.historyData.set(this.audioData,(96-1)*128*4);this.historyTexture.needsUpdate=true;}this.u.uTheme.value=config.theme||0;this.renderer.render(this.musicScene,this.ortho);return;}
  if(this.id===0||this.id===55){this.plateStep(dt,f);this.objCamera.position.set(Math.sin(this.yaw)*.36,Math.sin(this.pitch)*.45,5.35/this.zoom);this.objCamera.lookAt(0,0,0);this.renderer.render(this.objectScene,this.objCamera);}
  else if(this.id>=50&&this.id!==58){this.mechanicsStep(dt,f);this.objCamera.position.set(0,0,5.7/this.zoom);this.objCamera.lookAt(0,0,0);this.renderer.render(this.objectScene,this.objCamera);}
  else if(this.id===7||this.id>=10&&this.id<20){this.camera.position.z=6.3;this.renderer.render(this.pointScene,this.camera);}
  else this.renderer.render(this.fieldScene,this.ortho);
 }
 dispose(){this.clearObjects();this.pointGeo.dispose();this.pointMat.dispose();this.fieldMat.dispose();this.musicMat.dispose();this.audioTexture.dispose();this.historyTexture.dispose();this.musicScene.traverse(o=>o.geometry?.dispose());this.fieldScene.traverse(o=>o.geometry?.dispose());this.envTarget.dispose();this.renderer.dispose();}
}
