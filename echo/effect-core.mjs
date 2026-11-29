const EFFECTS=[{"id":"terminal","name":"Terminal","desc":"Type, linger, erase.","dark":"#dedede","light":"#242424"},{"id":"bubbles","name":"Bubbles","desc":"Inflate, float, pop.","dark":"#b4d3df","light":"#406e82"},{"id":"gravity","name":"Gravity","desc":"Build a tower of letters, then drop it.","dark":"#e1c7a2","light":"#775328"},{"id":"orbit","name":"Orbit","desc":"Speech becomes rings of satellites.","dark":"#b4c6eb","light":"#475f9a"},{"id":"fireworks","name":"Fireworks","desc":"Charge a phrase, launch and explode.","dark":"#ffd5a0","light":"#a05b18"},{"id":"tide","name":"Tide","desc":"Words flow on a rolling wave.","dark":"#a5dcd4","light":"#256f70"},{"id":"constellation","name":"Constellation","desc":"Connect letters into a star map.","dark":"#d7d6fa","light":"#5d5796"},{"id":"snow","name":"Snow","desc":"Letters drift down and melt.","dark":"#d8ecf5","light":"#527a98"},{"id":"magnet","name":"Magnet","desc":"Disturb a field of floating letters.","dark":"#c2dfb4","light":"#467437"},{"id":"ribbon","name":"Ribbon","desc":"Weave speech into a winding strand.","dark":"#ecc4d8","light":"#964e78"},{"id":"bloom","name":"Bloom","desc":"Grow a spiral of typographic petals.","dark":"#e6c6ed","light":"#86508f"}];
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function hash(n){const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)}
function formation(id,i,n,w,h,t){
 const cx=w*.5,cy=h*.49,m=Math.min(w,h),s=clamp(m*.044,12,22),span=Math.min(w*.78,460),cols=Math.max(4,Math.floor(span/(s*.76))),row=Math.floor(i/cols),col=i%cols,rows=Math.ceil(n/cols),u=n>1?i/(n-1):.5,lane=(col-(Math.min(cols,n-row*cols)-1)/2)*s*.76,ry=(row-(rows-1)/2)*s*1.3;
 let x=cx+lane,y=cy+ry,rot=0,scale=1;
 switch(id){
 case 'gravity':{const c=Math.max(3,Math.min(12,Math.ceil(Math.sqrt(n)*1.2))),r=Math.floor(i/c),k=i%c;x=cx+(k-(Math.min(c,n-r*c)-1)/2)*s*1.18;y=h*.72-r*s*1.17;rot=Math.sin(i*7.7)*.045;break}
 case 'orbit':{const ring=Math.floor(i/24),k=i%24,total=Math.min(24,n-ring*24),a=-Math.PI/2+k/Math.max(1,total)*Math.PI*2+t*(ring%2?-1:1)*.38,r=Math.min(m*.38,Math.max(s*1.9,total*s*.72/(2*Math.PI))+ring*s*.9);x=cx+Math.cos(a)*r;y=cy+Math.sin(a)*r*.84;rot=a+Math.PI/2;break}
 case 'fireworks':{const c=Math.max(3,Math.min(9,Math.ceil(Math.sqrt(n)))),r=Math.floor(i/c),k=i%c;x=cx+(k-(Math.min(c,n-r*c)-1)/2)*s*.8;y=cy+(r-Math.ceil(n/c)*.5)*s*.93;scale=.9+Math.sin(t*6+i*.31)*.09;break}
 case 'tide':y+=Math.sin(col*.49-t*3.2+row*.8)*s*1.5;rot=Math.cos(col*.49-t*3.2+row*.8)*.26;break;
 case 'constellation':{const a=i*2.399963+.12*Math.sin(t*.45),r=Math.sqrt((i+.6)/Math.max(1,n))*Math.min(m*.34,Math.max(35,Math.sqrt(n)*s*1.05));x=cx+Math.cos(a)*r;y=cy+Math.sin(a)*r*.82;scale=.8+hash(i+9)*.3;break}
 case 'snow':x+=Math.sin(t*1.4+i)*2.5;y=h*.3+row*s*1.1+Math.cos(t*1.8+i)*4;rot=Math.sin(t+i)*.15;break;
 case 'magnet':{const a=(i%2?1:-1)*(Math.PI*.5+u*Math.PI)+t*.18,r=Math.min(m*.33,32+Math.sqrt(i)*s*.65);x=cx+Math.cos(a)*r;y=cy+Math.sin(a)*r;rot=a+Math.PI/2;break}
 case 'ribbon':{const a=u*Math.PI*4-t*.75,r=Math.min(m*.30,Math.max(24,Math.sqrt(n)*s*.75));x=cx+Math.sin(a)*r;y=cy+(u-.5)*Math.min(h*.54,Math.max(s*2,n*s*.7));rot=Math.atan2(Math.cos(a)*r*4*Math.PI,Math.min(h*.54,Math.max(s*2,n*s*.7)))*-.55;break}
 case 'bloom':{const a=i*2.399963+t*.23,r=Math.min(m*.34,Math.sqrt(i+1)*s*.76);x=cx+Math.cos(a)*r;y=cy+Math.sin(a)*r;rot=a+Math.PI/2;scale=.8+u*.3;break}
 }
 return {x:clamp(x,s,w-s),y:clamp(y,Math.min(72,h*.2),Math.max(h*.2,h-70)),rot,scale,size:s};
}
function launch(id,g,i,n,w,h){
 const a=Math.atan2(g.y-h*.49,g.x-w*.5),r=hash(i+17),speed=55+hash(i+3)*140;
 let vx=Math.cos(a)*speed,vy=Math.sin(a)*speed,life=3,spin=(r-.5)*3;
 switch(id){
 case 'gravity':vx=(r-.5)*70;vy=-20-r*38;life=5;spin*=1.7;break;
 case 'orbit':vx=-Math.sin(a)*speed;vy=Math.cos(a)*speed;life=3.2;break;
 case 'fireworks':vx=Math.cos(i*2.399963)*speed*1.6;vy=Math.sin(i*2.399963)*speed*1.6;life=2.5;break;
 case 'tide':vx=70+r*95;vy=Math.sin(i*.5)*40;life=3;spin*=.25;break;
 case 'constellation':vx=Math.cos(a)*16;vy=Math.sin(a)*16;life=3.6;spin=0;break;
 case 'snow':vx=(r-.5)*18;vy=15+r*27;life=5.4;spin*=.25;break;
 case 'magnet':vx=Math.cos(a)*speed*1.5;vy=Math.sin(a)*speed*1.5;life=2.7;break;
 case 'ribbon':vx=40+70*r;vy=-30-r*45;life=3.5;spin*=.5;break;
 case 'bloom':vx=Math.cos(a)*speed*.6;vy=Math.sin(a)*speed*.6;life=4;spin*=.65;break;
 }
 return {x:g.x,y:g.y,ox:g.x,oy:g.y,vx,vy,age:0,life,spin,rot:g.rot||0,scale:g.scale||1,size:g.size||16,seed:r,index:i,n,bounces:0};
}
function motion(id,p,dt,w,h){
 const a=p.age+dt;let {x,y,vx,vy,rot,scale,bounces}=p;const floor=h-70-p.size*.4;
 switch(id){
 case 'gravity':vy+=310*dt;vx*=Math.exp(-.8*dt);break;
 case 'orbit':vx+=(w*.5-x)*.55*dt;vy+=(h*.49-y)*.55*dt;vx*=Math.exp(-.15*dt);vy*=Math.exp(-.15*dt);break;
 case 'fireworks':if(a<.55)return {...p,x:p.ox+(w*.5-p.ox)*a/.55*.6,y:p.oy-a*150,age:a,rot:0,scale:.82};if(p.age<.55){x=w*.5+(p.ox-w*.5)*.4;y=p.oy-82.5;}vy+=85*dt;vx*=Math.exp(-.85*dt);vy*=Math.exp(-.45*dt);break;
 case 'tide':vy+=Math.sin(a*4+p.index*.42)*130*dt;vy*=Math.exp(-1.3*dt);break;
 case 'constellation':vx*=Math.exp(-.25*dt);vy*=Math.exp(-.25*dt);scale=1+.09*Math.sin(a*3+p.index);break;
 case 'snow':vx+=Math.sin(a*2+p.seed*12)*12*dt;vx*=Math.exp(-.7*dt);vy=Math.min(48,vy+8*dt);break;
 case 'magnet':{const dx=x-w*.5,dy=y-h*.49,r=Math.max(20,Math.hypot(dx,dy));vx+=dx/r*75*dt;vy+=dy/r*75*dt;vx*=Math.exp(-.8*dt);vy*=Math.exp(-.8*dt);break}
 case 'ribbon':vy+=Math.sin(a*4-p.index*.25)*110*dt;vx*=Math.exp(-.18*dt);vy*=Math.exp(-.4*dt);break;
 case 'bloom':vy+=24*dt;vx*=Math.exp(-.6*dt);vy*=Math.exp(-.3*dt);scale=1+.2*Math.sin(Math.min(1,a)*Math.PI);break;
 }
 x+=vx*dt;y+=vy*dt;rot+=p.spin*dt;
 if(id==='gravity'||id==='snow'){if(x<p.size*.5){x=p.size*.5;vx=Math.abs(vx)*.4}if(x>w-p.size*.5){x=w-p.size*.5;vx=-Math.abs(vx)*.4}if(y>floor){y=floor;vy=id==='gravity'&&Math.abs(vy)>22?-Math.abs(vy)*.34:0;vx*=.55;bounces++;if(!vy)rot*=Math.exp(-5*dt)}}
 return {...p,x,y,vx,vy,rot,scale,age:a,bounces};
}
export {EFFECTS,formation,launch,motion,clamp,hash};
