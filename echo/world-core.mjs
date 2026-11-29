const WORLDS=[{"id":"terminal","name":"Terminal","desc":"The original disappearing words.","dark":"#dedede","light":"#242424"},{"id":"bubbles","name":"Living Bubbles","desc":"Inflate, collide, merge and rupture.","dark":"#b9d8e5","light":"#486d82"},{"id":"terrarium","name":"Terrarium","desc":"Cultivate a miniature forest.","dark":"#b7d3a0","light":"#526c38"},{"id":"liquid","name":"Liquid Language","desc":"Pour, stir and pool liquid speech.","dark":"#b5cbd9","light":"#506b7f"},{"id":"frost","name":"Frost","desc":"Grow ice crystals; crack them with sound.","dark":"#c4e8fa","light":"#557eaa"},{"id":"sea","name":"Deep Sea","desc":"Nurture pulsing, feeding jellyfish.","dark":"#91d4d0","light":"#317b81"},{"id":"machine","name":"Contraption","desc":"Feed a kinetic marble apparatus.","dark":"#e2bd81","light":"#87591f"},{"id":"ink","name":"Ink","desc":"Paint a living cloud of pigment.","dark":"#e1a8c7","light":"#914775"},{"id":"storm","name":"Electrical Storm","desc":"Charge a network of electrical arcs.","dark":"#c0c6ff","light":"#5057a7"},{"id":"paper","name":"Paper World","desc":"Fold phrases into a flock of paper birds.","dark":"#e8d9bc","light":"#8a7354"},{"id":"culture","name":"Culture","desc":"Grow, feed and divide microscopic cells.","dark":"#b6e29c","light":"#42752d"}];
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function acoustic(samples,rate){
 let energy=0,mean=0;for(const v of samples)mean+=v;mean/=Math.max(1,samples.length);
 for(const v of samples)energy+=(v-mean)**2;
 const rms=Math.sqrt(energy/Math.max(1,samples.length)),level=clamp((rms-.005)*9,0,1);
 if(rms<.009)return{rms,level,pitch:0,confidence:0};
 let best=0,lag=0,prev=0,peak=0,peakLag=0;
 const lo=Math.max(2,Math.floor(rate/500)),hi=Math.min(Math.floor(rate/70),Math.floor(samples.length/2));
 for(let d=lo;d<=hi;d++){
  let xy=0,xx=0,yy=0;for(let i=0;i<samples.length-d;i+=3){const a=samples[i]-mean,b=samples[i+d]-mean;xy+=a*b;xx+=a*a;yy+=b*b;}
  const c=xy/Math.sqrt(xx*yy+1e-12);
  if(c>best){best=c;lag=d;}
  if(prev>peak&&prev>.72&&c<prev){peak=prev;peakLag=d-1;if(peak>.86)break;}
  prev=c;
 }
 if(peakLag){lag=peakLag;best=peak}
 return {rms,level,pitch:best>.58&&lag?rate/lag:0,confidence:clamp(best,0,1)};
}
function createWorld(id,w=400,h=700,seed=17){
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const rand=(a,b)=>a+(b-a)*rng(), pick=s=>s[Math.floor(rng()*s.length)]||'·';
 let bodies=[],dust=[],branches=[],links=[],text='',lastText='',time=0,clock=0,pulse=0,level=0,pitch=0,beat=0,prev=0,charge=0,pointer=null,serial=0,active=null,events=[],speak=false;
 const min=()=>Math.min(w,h),floor=()=>h*.81;
 const cap={bubbles:16,terrarium:20,liquid:240,frost:28,sea:18,machine:65,ink:280,storm:18,paper:24,culture:48}[id]||20;
 const push=b=>{b.id=++serial;b.age=0;bodies.push(b);if(bodies.length>cap)bodies.shift();return b};
 const p=(x,y,r,extra={})=>push({x,y,r,vx:0,vy:0,phase:rand(0,6.28),...extra});
 const fx=(x,y,n=12,letters='',hue=190)=>{for(let i=0;i<n;i++){const a=rand(0,6.28),s=rand(20,150);dust.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rand(.5,2.3),age:0,r:rand(.6,2.6),ch:letters?pick(Array.from(letters).filter(x=>x.trim())):'',hue,rot:rand(-3,3),spin:rand(-4,4)})}if(dust.length>450)dust.splice(0,dust.length-450)};
 const sound=kind=>{events.push(kind);if(events.length>16)events.shift()};
 const hue=()=>pitch?clamp(190+(pitch-160)*.46,35,310):rand(155,240);
 const newBubble=(x=w*.5,y=h*.57,words='')=>p(x,y,19,{target:26,words,live:true,life:10,hue:hue(),vx:rand(-8,8),vy:0});
 function pop(b){if(!b||!bodies.includes(b))return;const glyphs=Array.from(b.words||'').filter(ch=>ch.trim()).slice(0,180);fx(b.x,b.y,22,'',b.hue);for(let i=0;i<glyphs.length;i++){fx(b.x+(i%14-6.5)*Math.min(9,b.r/8),b.y+(Math.floor(i/14)-Math.floor(glyphs.length/28))*10,1,glyphs[i],b.hue);}bodies=bodies.filter(x=>x!==b);if(active===b)active=null;sound('pop')}
 function plant(x,words){const b=p(x,floor(),rand(8,17),{height:3,target:rand(75,150)+Math.min(80,words.length*2),words,seed:rng(),hue:rand(80,145),growth:0});return b}
 function fluid(x,y,words,n){for(let i=0;i<n;i++)p(x+rand(-22,22),y+rand(-12,12),rand(5,10),{vx:rand(-45,45),vy:rand(-15,45),hue:hue(),ch:pick(words||' '),life:20})}
 function ice(x,y,words){return p(x,y,1,{target:Math.min(min()*.32,32+words.length*4),words,seed:rng(),hue:rand(185,220),broken:false})}
 function jelly(x,y,words){return p(x,y,rand(18,36),{words,hue:hue(),vx:rand(-20,20),vy:rand(-16,12),food:0,life:38})}
 function marble(words){return p(w*.16,h*.24,clamp(7+words.length*.18,8,17),{words,hue:rand(28,52),vx:rand(15,40),vy:0,rail:0,life:18})}
 function ink(x,y,words,n){for(let i=0;i<n;i++)p(x+rand(-8,8),y+rand(-8,8),rand(4,17),{vx:rand(-17,17),vy:rand(-19,5),hue:hue()+rand(-30,30),life:rand(4,10),ch:i%11===0?pick(words):''})}
 function electrode(x,y,words){return p(x,y,rand(11,23),{words,charge:.25,hue:rand(205,255),vx:rand(-12,12),vy:rand(-10,10),life:24})}
 function bird(words){return p(w*.5+rand(-35,35),h*.62,rand(17,30),{words,hue:rand(27,52),vx:rand(-50,50),vy:rand(-45,-12),life:32})}
 function cell(x,y,words,gen=0){return p(x,y,rand(11,23),{words,hue:rand(75,180),vx:rand(-14,14),vy:rand(-14,14),food:.3,gen,life:40})}
 function resize(W,H){if(W===w&&H===h)return;for(const b of [...bodies,...dust]){b.x*=W/w;b.y*=H/h}w=W;h=H}
 function input(value){text=String(value||'');if(text===lastText)return;const delta=Math.max(0,text.length-lastText.length);lastText=text;if(!text.trim())return;
 if(id==='bubbles'){if(!active||!bodies.includes(active))active=newBubble();active.words=text;active.target=clamp(25+Math.sqrt(text.length)*7+level*14,28,min()*.34)}
 if(delta&&id==='terrarium'){if(!active||!bodies.includes(active))active=plant(w*.5,text);active.words=text;active.target=clamp(60+text.length*2.5,60,h*.42)}
 if(delta&&id==='liquid')fluid(w*.5,h*.31,text.slice(-delta),Math.min(14,delta*2));
 if(delta&&id==='frost'){if(!active||!bodies.includes(active))active=ice(w*.5,h*.45,text);active.words=text;active.target=clamp(25+text.length*3,25,min()*.36)}
 if(delta&&id==='ink')ink(w*.5,h*.49,text.slice(-delta),Math.min(22,delta*3));
 }
 function release(value){const words=String(value||text).trim();if(!words)return false;
 switch(id){
 case 'bubbles':if(!active)active=newBubble(w*.5,h*.57,words);active.words=words;active.live=false;active.vy=-rand(18,36);active=null;break;
 case 'terrarium':if(!active)active=plant(rand(w*.12,w*.88),words);active.words=words;active.x=clamp(active.x+rand(-w*.25,w*.25),w*.12,w*.88);active.target=Math.min(h*.46,active.target+20);active=null;break;
 case 'liquid':fluid(w*.5,h*.32,words,Math.min(40,8+words.length));break;
 case 'frost':if(!active)active=ice(rand(w*.15,w*.85),rand(h*.23,h*.65),words);active.words=words;active=null;break;
 case 'sea':jelly(w*.5,h*.58,words);fx(w*.5,h*.58,Math.min(40,words.length),words,185);break;
 case 'machine':for(const word of words.split(/\s+/).slice(0,12))marble(word);break;
 case 'ink':ink(w*.5,h*.48,words,Math.min(72,18+words.length*2));break;
 case 'storm':electrode(rand(w*.18,w*.82),rand(h*.25,h*.70),words);charge=clamp(charge+.25,0,1.5);break;
 case 'paper':bird(words);break;
 case 'culture':cell(w*.5+rand(-30,30),h*.52+rand(-20,20),words);fx(w*.5,h*.52,Math.min(30,words.length),words,110);break;
 }
 text=lastText='';sound('release');return true;
 }
 function touch(x,y,kind='down'){pointer={x,y,life:.5};if(kind!=='down')return;
 switch(id){
 case 'bubbles':{const b=[...bodies].reverse().find(b=>Math.hypot(b.x-x,b.y-y)<b.r+12);if(b)pop(b);break}
 case 'terrarium':{const b=bodies.find(b=>Math.abs(b.x-x)<24);if(b){b.target+=20;fx(b.x,b.y-b.height,16,'',100)}else plant(x,'');break}
 case 'frost':for(const b of [...bodies])if(Math.hypot(b.x-x,b.y-y)<b.r+45){fx(b.x,b.y,40,b.words,b.hue);bodies=bodies.filter(z=>z!==b);if(active===b)active=null;sound('crack')}break;
 case 'storm':electrode(x,y,'');charge=1;break;
 case 'culture':fx(x,y,20,'',100);for(const b of bodies)if(Math.hypot(b.x-x,b.y-y)<100)b.food+=.25;break;
 default:for(const b of bodies){const dx=b.x-x,dy=b.y-y,d=Math.max(5,Math.hypot(dx,dy));if(d<130){b.vx+=dx/d*(130-d)*2;b.vy+=dy/d*(130-d)*2}}sound('touch');break;
 }}
 function step(dt,signal={}){
 dt=clamp(dt,0,.05);time+=dt;level+=(clamp(signal.level||0,0,1)-level)*(1-Math.exp(-12*dt));pitch=signal.pitch||0;speak=!!signal.speaking||level>.08;beat=Math.max(0,beat-dt*2);if(level-prev>.055)beat=1;prev=level;pulse+=dt*(1+level*3);clock+=dt;
 if(pointer){pointer.life-=dt;if(pointer.life<=0)pointer=null}
 if(speak&&clock>.13){clock=0;
  if(id==='bubbles'&&!active&&level>.10)active=newBubble();
  if(id==='bubbles'&&active){active.target=clamp(active.target+level*3,28,min()*.35);if(level>.78&&active.r>48){pop(active);active=null}}
  if(id==='terrarium'&&!active&&level>.10)active=plant(w*.5,'');
  if(id==='terrarium')for(const b of bodies)b.target=Math.min(h*.47,b.target+level*1.4);
  if(id==='liquid'&&level>.08)fluid(w*.5,h*.31,'',Math.ceil(level*5));
  if(id==='frost'){if(!active&&level>.08&&level<.65)active=ice(w*.5,h*.45,'');if(level>.65){for(const b of [...bodies])if(rng()<level*.25){fx(b.x,b.y,22,b.words,b.hue);bodies=bodies.filter(z=>z!==b);if(active===b)active=null;sound('crack')}}else if(active)active.target=Math.min(min()*.36,active.target+2)}
  if(id==='sea'||id==='culture')fx(w*.5,h*.46,Math.ceil(level*4),text,hue());
  if(id==='machine'&&beat>.5&&level>.15)marble('');
  if(id==='ink'&&level>.06)ink(w*.5+Math.sin(time)*16,h*.48,'',Math.ceil(level*7));
  if(id==='storm')charge=clamp(charge+level*.16,0,1.5);
 }
 if(!speak&&active&&!text.trim()){if(id==='bubbles'){active.live=false;active.vy=-24;}active=null;}
 charge=Math.max(0,charge-dt*.065);
 for(const b of bodies){
  b.age+=dt;const a=b.phase+time;let move=true;
  switch(id){
  case 'bubbles':b.r+=(b.target-b.r)*(1-Math.exp(-5*dt));if(b.live){b.vx+=(w*.5-b.x)*dt*2;b.vy+=(h*.57-b.y)*dt*2;b.vx*=Math.exp(-3*dt);b.vy*=Math.exp(-3*dt)}else{b.vy-=dt*(5+level*9);b.vx+=Math.sin(a*1.8)*dt*9}break;
  case 'terrarium':b.height+=(b.target-b.height)*dt*(.19+level*.65);b.growth=clamp(b.height/b.target,0,1);move=false;break;
  case 'liquid':b.vy+=dt*230;b.vx*=Math.exp(-.7*dt);break;
  case 'frost':b.r+=(b.target-b.r)*dt*(.3+Math.max(0,.4-level));move=false;break;
  case 'sea':b.vx+=Math.sin(a*.57)*dt*12;b.vy+=Math.cos(a*1.1)*dt*10-dt*level*7;b.vx*=Math.exp(-.65*dt);b.vy*=Math.exp(-.65*dt);break;
  case 'machine':b.vy+=dt*245;b.vx*=Math.exp(-.12*dt);break;
  case 'ink':b.vx+=Math.sin(b.y*.026+time*.6)*dt*20;b.vy+=Math.cos(b.x*.021-time*.7)*dt*15-dt*3;b.vx*=Math.exp(-.15*dt);b.vy*=Math.exp(-.15*dt);b.r+=dt*(1.2+level*1.3);break;
  case 'storm':b.charge=clamp(b.charge+level*dt*.8-dt*.04,0,1);b.vx+=Math.sin(a)*dt*6;b.vy+=Math.cos(a)*dt*5;break;
  case 'paper':b.vx+=Math.cos(a*.65)*dt*15;b.vy+=Math.sin(a*1.4)*dt*9-dt*3;b.vx*=Math.exp(-.18*dt);b.vy*=Math.exp(-.28*dt);break;
  case 'culture':b.food+=dt*(.018+level*.07);b.r=clamp(b.r+dt*b.food*.45,10,30);b.vx+=Math.sin(a)*dt*8;b.vy+=Math.cos(a*.91)*dt*8;b.vx*=Math.exp(-.45*dt);b.vy*=Math.exp(-.45*dt);break;
  }
  if(pointer&&['liquid','ink','sea','paper','culture'].includes(id)){const dx=b.x-pointer.x,dy=b.y-pointer.y,d=Math.max(12,Math.hypot(dx,dy));if(d<115){b.vx+=dx/d*(115-d)*dt*3;b.vy+=dy/d*(115-d)*dt*3}}
  if(move){b.x+=b.vx*dt;b.y+=b.vy*dt}
  if(id==='machine'){const rails=[{x1:.12,x2:.8,y1:.29,y2:.42},{x1:.19,x2:.86,y1:.60,y2:.47},{x1:.12,x2:.8,y1:.65,y2:.77}];for(const r of rails){const xx=b.x/w;if(xx<r.x1||xx>r.x2)continue;const yy=h*(r.y1+(r.y2-r.y1)*(xx-r.x1)/(r.x2-r.x1));if(b.vy>0&&b.y+b.r>=yy&&b.y+b.r-b.vy*dt<=yy+4){b.y=yy-b.r;b.vy*=-.32;b.vx+=Math.sign(r.y2-r.y1)*35;fx(b.x,b.y,3,'',40);if(Math.abs(b.vy)>28)sound('tick')}}}
  if(['liquid','machine','culture','sea','storm','paper'].includes(id)){const r=b.r,top=h*.13,bot=floor();if(b.x<r){b.x=r;b.vx=Math.abs(b.vx)*.65}if(b.x>w-r){b.x=w-r;b.vx=-Math.abs(b.vx)*.65}if(b.y<top+r){b.y=top+r;b.vy=Math.abs(b.vy)*.7}if(b.y>bot-r){b.y=bot-r;b.vy=-Math.abs(b.vy)*(id==='liquid'?.14:.55);b.vx*=.85}}
  if(id==='bubbles'){if(b.x<b.r||b.x>w-b.r){b.x=clamp(b.x,b.r,w-b.r);b.vx*=-.65}}
 }
 // Pair interactions: spatially local cohesion/repulsion, bubble merging, flocking, resource competition.
 const pairLimit=id==='liquid'?bodies.length:Math.min(bodies.length,65);
 for(let i=0;i<pairLimit;i++)for(let j=i+1;j<pairLimit;j++){const a=bodies[i],b=bodies[j];if(!a||!b)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.max(.01,Math.hypot(dx,dy)),sum=a.r+b.r;if(d>sum*2.2)continue;const nx=dx/d,ny=dy/d;
  if(id==='bubbles'&&!a.live&&!b.live&&d<sum*.68&&Math.abs(a.vy-b.vy)<35){a.target=Math.min(min()*.37,Math.hypot(a.target,b.target));a.r=Math.min(min()*.37,Math.hypot(a.r,b.r));a.words=(a.words+' '+b.words).slice(0,180);b.dead=true;continue}
  if(['bubbles','liquid','culture','machine'].includes(id)&&d<sum){const k=(sum-d)*(id==='liquid'?.20:.42);a.x-=nx*k;a.y-=ny*k;b.x+=nx*k;b.y+=ny*k;const f=k*dt*28;a.vx-=nx*f;a.vy-=ny*f;b.vx+=nx*f;b.vy+=ny*f}
  if(id==='liquid'&&d>=sum&&d<sum*1.45){const f=(d-sum)*dt*.7;a.vx+=nx*f;a.vy+=ny*f;b.vx-=nx*f;b.vy-=ny*f}
  if(id==='paper'){const f=dt*.045;a.vx+=(b.vx-a.vx)*f;b.vx+=(a.vx-b.vx)*f;a.vy+=(b.vy-a.vy)*f;b.vy+=(a.vy-b.vy)*f}
  if(id==='culture'&&d<sum*1.3){a.food=Math.max(0,a.food-dt*.012);b.food=Math.max(0,b.food-dt*.012)}
 }
 if(id==='culture')for(const b of [...bodies])if(b.food>1.05&&b.r>19&&bodies.length<cap){b.food=.35;b.r*=.76;const child=cell(b.x+b.r,b.y,b.words,b.gen+1);child.r=b.r;child.hue=(b.hue+rand(-19,19)+360)%360;sound('divide')}
 if(id==='sea'||id==='culture')for(const b of bodies)for(const d of dust){if(d.age>=d.life)continue;if(Math.hypot(b.x-d.x,b.y-d.y)<b.r*.8){d.age=d.life;if(id==='sea'){b.food++;b.r=Math.min(49,b.r+.3)}else b.food+=.08}}
 if(id==='bubbles')for(const b of [...bodies])if(!b.live&&(b.y<b.r+65||b.age>10))pop(b);
 for(const d of dust){d.age+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=dt*(id==='sea'||id==='culture'?4:45);d.vx*=Math.exp(-.7*dt);d.rot+=d.spin*dt}
 dust=dust.filter(d=>d.age<d.life);
 bodies=bodies.filter(b=>!b.dead&&(!b.life||b.age<b.life));if(active&&!bodies.includes(active))active=null;
 }
 function snapshot(){return {id,w,h,bodies,dust,level,pitch,beat,charge,time,pulse,text,events:events.splice(0),pointer}}
 return {input,release,step,touch,resize,snapshot};
}
export {WORLDS,clamp,acoustic,createWorld};
