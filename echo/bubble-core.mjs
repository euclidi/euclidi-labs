function bubbleRadius(length,w,h){const max=Math.max(32,Math.min(156,w*.39,h*.30));return Math.min(max,Math.max(38,34+Math.sqrt(Math.max(0,length))*8.1));}
function releaseAt(quietTime,resultTime,final){return Math.max(quietTime+(final?850:1800),resultTime+130);}
function drift(b,dt){const t=b.age+dt;return {...b,age:t,x:b.x+(b.vx+Math.sin(t*2.1+b.seed)*9)*dt,y:b.y-b.vy*dt};}
function scatter(g,dt){return {...g,age:g.age+dt,x:g.x+g.vx*dt,y:g.y+g.vy*dt,vx:g.vx*Math.exp(-1.2*dt),vy:g.vy+85*dt,angle:g.angle+g.spin*dt};}
export {bubbleRadius,releaseAt,drift,scatter};
