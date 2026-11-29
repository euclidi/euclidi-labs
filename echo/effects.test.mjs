import {EFFECTS,formation,launch,motion} from './effect-core.mjs';
function suite(E,formation,launch,motion){
 let count=0;const check=(v,m)=>{if(!v)throw Error(m);count++},ids=E.slice(2).map(e=>e.id);
 check(E.length===11&&new Set(E.map(e=>e.id)).size===11,"count");
 for(const id of ids)for(const [w,h] of [[360,740],[740,360],[1440,900]]){let p=formation(id,17,90,w,h,1);check(Number.isFinite(p.x+p.y+p.rot)&&p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h,id+" layout");let g=launch(id,p,17,90,w,h);for(let i=0;i<120;i++)g=motion(id,g,1/60,w,h);check(Number.isFinite(g.x+g.y+g.vx+g.vy)&&g.age>1.9,id+" motion");}
 check(new Set(ids.map(id=>JSON.stringify(formation(id,9,22,360,740,1)))).size===9,"formations");
 check(new Set(ids.map(id=>{let g=launch(id,{x:180,y:320,rot:0,size:16},9,22,360,740);for(let i=0;i<60;i++)g=motion(id,g,1/60,360,740);return g.x.toFixed(2)+','+g.y.toFixed(2)})).size===9,"trajectories");
 let g=launch('gravity',{x:180,y:600,size:16},0,1,360,740);for(let i=0;i<240;i++)g=motion('gravity',g,1/60,360,740);check(g.y<=740-70-16*.4+1e-6&&g.bounces>0,"floor bounce");
 g=launch('fireworks',{x:180,y:320,size:16},0,1,360,740);for(let i=0;i<25;i++)g=motion('fireworks',g,1/60,360,740);check(g.y<270,"rocket ascent");return count;
}
console.log(suite(EFFECTS,formation,launch,motion)+' deterministic checks passed');
