import {EFFECTS,formation,launch,motion,clamp} from './effect-core.mjs?v=0.7.0';
export function createEffects(stage,onSound){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),seg=typeof Intl.Segmenter==='function'?new Intl.Segmenter('en',{granularity:'grapheme'}):null,split=s=>seg?Array.from(seg.segment(s),x=>x.segment):Array.from(s);
 let id='terminal',active=false,current=[],groups=[],raf=0,last=0,time=0,pointer=null,links=[],core=null;
 const sz=()=>({w:stage.clientWidth||innerWidth,h:stage.clientHeight||innerHeight}),mk=name=>{const el=document.createElement('span');el.className=name;stage.append(el);return el;};
 function clearLinks(){for(const l of links)l.remove();links=[];core?.remove();core=null;}
 function reset(){clearLinks();stage.replaceChildren();current=[];groups=[];pointer=null;}
 function glyph(ch,i){const el=mk('echo-glyph');el.textContent=ch;el.hidden=!ch.trim();const {w,h}=sz();return {el,ch,x:w*.5,y:h*.54,rot:0,scale:.4,size:16,index:i,age:0};}
 function style(p,alpha=1){p.el.style.transform='translate3d('+p.x.toFixed(2)+'px,'+p.y.toFixed(2)+'px,0) translate(-50%,-50%) rotate('+p.rot.toFixed(3)+'rad) scale('+p.scale.toFixed(3)+')';p.el.style.fontSize=p.size+'px';p.el.style.opacity=String(clamp(alpha,0,1));}
 function draw(text){if(!active)return;const chars=split(text).slice(-240);for(let i=0;i<chars.length;i++){if(!current[i])current[i]=glyph(chars[i],i);else if(current[i].ch!==chars[i]){current[i].ch=chars[i];current[i].el.textContent=chars[i];current[i].el.hidden=!chars[i].trim();}}while(current.length>chars.length)current.pop().el.remove();if(!chars.length)clearLinks();}
 function release(text){if(!active||!text.trim())return false;draw(text);const {w,h}=sz(),n=current.length;
 const glyphs=current.map((g,i)=>({...launch(id,g,i,n,w,h),el:g.el,ch:g.ch}));current=[];clearLinks();groups.push({glyphs,age:0,sounded:false});if(id!=='fireworks')onSound?.(id);while(groups.length>7)for(const g of groups.shift().glyphs)g.el.remove();return true;}
 function decorate(w,h){
 const e=EFFECTS.find(x=>x.id===id),ink=document.documentElement.dataset.theme==='light'?e.light:e.dark;stage.style.setProperty('--effect-ink',ink);if(!current.length){if(links.length||core)clearLinks();return;}
 if(['orbit','magnet','bloom','fireworks'].includes(id)){if(!core){core=mk('echo-core');core.dataset.kind=id;}core.style.left=w*.5+'px';core.style.top=h*.49+'px';core.style.width=core.style.height=(id==='fireworks'?12:Math.min(w,h)*.12)+'px';}
 const linked=['constellation','ribbon','tide'].includes(id),n=linked?Math.min(current.length-1,96):0;while(links.length<n)links.push(mk('echo-link'));while(links.length>n)links.pop().remove();
 for(let i=0;i<n;i++){const a=current[i],b=current[i+1],dx=b.x-a.x,dy=b.y-a.y,l=links[i];l.style.width=Math.hypot(dx,dy)+'px';l.style.transform='translate3d('+a.x+'px,'+a.y+'px,0) rotate('+Math.atan2(dy,dx)+'rad)';l.style.opacity=id==='ribbon'?'.42':'.2';}
 }
 function tick(stamp){if(!active)return;const dt=last?clamp((stamp-last)/1000,0,.05):0;last=stamp;time+=dt;const {w,h}=sz(),rm=reduced.matches;
 for(let i=0;i<current.length;i++){const g=current[i],p=formation(id,i,current.length,w,h,rm?0:time);let x=p.x,y=p.y;if(pointer&&id==='magnet'&&!rm){const dx=x-pointer.x,dy=y-pointer.y,r=Math.max(14,Math.hypot(dx,dy)),force=Math.max(0,1-r/140)*78;x+=dx/r*force;y+=dy/r*force;}const k=rm?1:1-Math.exp(-14*dt);g.x+=(x-g.x)*k;g.y+=(y-g.y)*k;g.rot+=(p.rot-g.rot)*k;g.scale+=(p.scale-g.scale)*k;g.size=p.size;g.age+=dt;style(g,Math.min(1,.45+g.age*8));}
 decorate(w,h);for(let j=groups.length-1;j>=0;j--){const group=groups[j];group.age+=dt;if(id==='fireworks'&&!group.sounded&&group.age>=.55){group.sounded=true;onSound?.(id);}for(let i=group.glyphs.length-1;i>=0;i--){const g=group.glyphs[i];Object.assign(g,motion(id,g,rm?dt*.35:dt,w,h));const life=rm?Math.min(g.life,1):g.life;if(group.age>=life||g.x<-100||g.x>w+100||g.y<-100||g.y>h+100){g.el.remove();group.glyphs.splice(i,1);continue;}style(g,Math.min(1,(life-group.age)/(id==='snow'?1.6:.85)));}if(!group.glyphs.length)groups.splice(j,1);}
 raf=requestAnimationFrame(tick);}
 function point(e){const r=stage.getBoundingClientRect();pointer={x:e.clientX-r.left,y:e.clientY-r.top};}
 function tap(e){if(!active)return;point(e);for(const group of groups)for(const g of group.glyphs){const dx=g.x-pointer.x,dy=g.y-pointer.y,d=Math.max(12,Math.hypot(dx,dy));if(d<160){g.vx+=dx/d*(160-d)*2;g.vy+=dy/d*(160-d)*2;}}for(const g of current){const dx=g.x-pointer.x,dy=g.y-pointer.y,d=Math.max(12,Math.hypot(dx,dy));if(d<130){g.x+=dx/d*(130-d)*.5;g.y+=dy/d*(130-d)*.5;}}}
 stage.addEventListener('pointermove',point);stage.addEventListener('pointerdown',tap);stage.addEventListener('pointerleave',()=>pointer=null);
 function show(value){cancelAnimationFrame(raf);reset();id=value;active=EFFECTS.slice(2).some(x=>x.id===id);stage.hidden=!active;stage.dataset.effect=id;last=time=0;if(active)raf=requestAnimationFrame(tick);}
 return {draw,release,show,reset};
}
