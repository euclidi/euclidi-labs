import {bubbleRadius,drift,scatter} from './bubble-core.mjs?v=0.6.0';
export function createBubbles(stage,onPop){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const seg=typeof Intl.Segmenter==='function'?new Intl.Segmenter('en',{granularity:'grapheme'}):null;
 const split=s=>seg?Array.from(seg.segment(s),x=>x.segment):Array.from(s);
 let current=null,flights=[],particles=[],last=0,raf=0,visible=false,serial=0;
 const make=(cls)=>{const el=document.createElement('div');el.className=cls;return el;};
 const size=()=>({w:stage.clientWidth||innerWidth,h:stage.clientHeight||innerHeight});
 function shell(){const el=make('speech-bubble');const words=make('bubble-words');el.append(words);stage.append(el);return {el,words,text:'',r:38,target:38,x:0,y:0,age:0,seed:++serial*1.73};}
 function write(b,text){if(b.text===text)return;b.text=text;b.words.replaceChildren();for(const ch of split(text)){const el=document.createElement('span');el.className='bubble-letter';el.textContent=ch;b.words.append(el);}const {w,h}=size();b.target=bubbleRadius(split(text).length,w,h);b.words.style.fontSize=Math.max(9,Math.min(15,b.target*1.25/Math.sqrt(Math.max(1,split(text).length))))+'px';}
 function place(b){b.el.style.width=b.el.style.height=2*b.r+'px';b.el.style.transform='translate3d('+ (b.x-b.r)+'px,'+(b.y-b.r)+'px,0)';}
 function draw(text){if(!visible)return;if(!text){if(current){current.el.remove();current=null;}return;}if(!current){current=shell();const {w,h}=size();current.x=w*.5;current.y=h*.55;current.r=38;place(current);}write(current,text);}
 function burst(b){const idx=flights.indexOf(b);if(idx!==-1)flights.splice(idx,1);const origin=stage.getBoundingClientRect();
  for(const el of b.words.children){const ch=el.textContent;if(!ch.trim())continue;const q=el.getBoundingClientRect();if(!q.width||!q.height)continue;const x=q.left+q.width/2-origin.left,y=q.top+q.height/2-origin.top;const angle=Math.atan2(y-b.y,x-b.x)+(Math.random()-.5)*1.4,speed=36+Math.random()*125;const p=make('bubble-particle');p.textContent=ch;p.style.fontSize=getComputedStyle(el).fontSize;stage.append(p);particles.push({el:p,x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-24,age:0,life:reduced.matches?.35:1.25+Math.random()*.85,angle:0,spin:(Math.random()-.5)*5});}
  const ring=make('bubble-ring');ring.style.left=b.x+'px';ring.style.top=b.y+'px';ring.style.width=ring.style.height=2*b.r+'px';stage.append(ring);ring.addEventListener('animationend',()=>ring.remove(),{once:true});b.el.remove();onPop?.();while(particles.length>1200)particles.shift().el.remove();}
 function release(text){if(!visible||!text.trim())return false;draw(text);const b=current;if(!b)return false;current=null;b.r=b.target;place(b);b.age=0;b.vx=(Math.random()-.5)*26;b.vy=46+Math.random()*24;b.life=reduced.matches?.55:2.1+Math.random()*1.3;b.el.classList.add('floating');b.el.setAttribute('role','button');b.el.setAttribute('aria-label','Pop speech bubble');b.el.tabIndex=0;b.el.addEventListener('click',()=>{if(flights.includes(b))burst(b);});b.el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(flights.includes(b))burst(b);}});flights.push(b);while(flights.length>8)burst(flights[0]);return true;}
 function tick(time){if(!visible)return;const dt=last?Math.min(.05,Math.max(0,(time-last)/1000)):0;last=time;const {w,h}=size();
  if(current){current.x=w*.5;current.y=h*.55;current.target=bubbleRadius(split(current.text).length,w,h);current.r+=(current.target-current.r)*(reduced.matches?1:1-Math.exp(-11*dt));place(current);}
  for(const b of [...flights]){Object.assign(b,drift(b,dt));b.x=Math.max(b.r,Math.min(w-b.r,b.x));place(b);if(b.age>=b.life||b.y-b.r<12)burst(b);}
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];Object.assign(p,scatter(p,dt));if(p.age>=p.life){p.el.remove();particles.splice(i,1);continue;}p.el.style.transform='translate3d('+p.x+'px,'+p.y+'px,0) translate(-50%,-50%) rotate('+p.angle+'rad)';p.el.style.opacity=String(Math.min(1,(p.life-p.age)/.5));}
  raf=requestAnimationFrame(tick);
 }
 function reset(){current=null;flights=[];particles=[];stage.replaceChildren();}
 function show(on){if(on===visible)return;visible=on;stage.hidden=!on;cancelAnimationFrame(raf);last=0;reset();if(on)raf=requestAnimationFrame(tick);}
 return {draw,release,show,reset};
}
