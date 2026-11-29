export function clock(step=1/60){let acc=0,ticks=0;return {advance(dt,rate,paused,fn){if(paused)return 0;acc+=Math.min(.1,Math.max(0,dt))*rate;let n=0;while(acc+1e-9>=step&&n<24){fn(step);acc-=step;ticks++;n++}return n},reset(){acc=0;ticks=0},get ticks(){return ticks}}}
export function roomBounds(width,depth,height){return [[0,-.15,0,width,.3,depth],[0,height/2,-depth/2,width,height,.3],[0,height/2,depth/2,width,height,.3],[-width/2,height/2,0,.3,height,depth],[width/2,height/2,0,.3,height,depth],[0,height+.15,0,width,.3,depth]]}
export function clampNumber(v,min,max,fallback){v=Number(v);return Number.isFinite(v)?Math.max(min,Math.min(max,v)):fallback}

export function walkingDelta(x,z,yaw,distance){const length=Math.hypot(x,z);if(length>1){x/=length;z/=length}return {x:(x*Math.cos(yaw)-z*Math.sin(yaw))*distance,z:(-x*Math.sin(yaw)-z*Math.cos(yaw))*distance}}
export function clampWalk(p,w,d,r=.34){return {x:Math.max(-w/2+r,Math.min(w/2-r,p.x)),z:Math.max(-d/2+r,Math.min(d/2-r,p.z))}}

export const smooth=(current,target,dt,tau)=>current+(target-current)*(1-Math.exp(-Math.max(0,dt)/Math.max(.001,tau)));
export const stick=(x,y,r)=>{const n=Math.hypot(x,y),m=Math.min(1,n/r);return n>0?[x/n*m,y/n*m]:[0,0]};
export const cornerShade=(dist,extent)=>{const t=Math.max(0,Math.min(1,dist/extent));return .80+.20*t*t*(3-2*t)};

export const buttonMap=(v,defaults,max=31)=>{const a=String(v).split(",").map(x=>x.trim());if(a.length!==defaults.length||a.some(x=>!/^\d+$/.test(x)||Number(x)>max)||new Set(a.map(Number)).size!==a.length)return [...defaults];return a.map(Number)};
