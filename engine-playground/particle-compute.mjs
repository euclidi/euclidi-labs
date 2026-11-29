// Matched CPU / GPU particle workloads. Original analytic exhibit; no external art.
export function seedParticles(n,seed=123456){
 let r=seed>>>0;const random=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296};
 const a=new Float32Array(n*4);for(let i=0;i<n;i++){a[i*4]=random()*1.8-.9;a[i*4+1]=random()*1.6-.8;a[i*4+2]=(random()-.5)*.25;a[i*4+3]=(random()-.5)*.25}return a
}
export function cpuStep(a,dt,px,py){
 for(let i=0;i<a.length;i+=4){let x=a[i],y=a[i+1],vx=a[i+2],vy=a[i+3],dx=px-x,dy=py-y,d=Math.sqrt(dx*dx+dy*dy+.025),drag=Math.exp(-.85*dt);
 vx=(vx+dt*(.32*dx/d-.22*dy/d))*drag;vy=(vy+dt*(.32*dy/d+.22*dx/d))*drag;x+=vx*dt;y+=vy*dt;
 if(x>1||x< -1){x=Math.max(-1,Math.min(1,x));vx*=-.75}if(y>1||y< -1){y=Math.max(-1,Math.min(1,y));vy*=-.75}a[i]=x;a[i+1]=y;a[i+2]=vx;a[i+3]=vy}
}
const updateVS='#version 300 es\nprecision highp float;layout(location=0) in vec4 state;uniform float dt;uniform vec2 attract;out vec4 nextState;void main(){vec2 p=state.xy,v=state.zw,d=attract-p;float l=sqrt(dot(d,d)+.025);v=(v+dt*(.32*d+.22*vec2(-d.y,d.x))/l)*exp(-.85*dt);p+=v*dt;if(abs(p.x)>1.){p.x=clamp(p.x,-1.,1.);v.x*=-.75;}if(abs(p.y)>1.){p.y=clamp(p.y,-1.,1.);v.y*=-.75;}nextState=vec4(p,v);gl_Position=vec4(0.,0.,0.,1.);}';
const nullFS='#version 300 es\nprecision mediump float;out vec4 color;void main(){color=vec4(0.);}';
const drawVS='#version 300 es\nprecision highp float;layout(location=0) in vec4 state;uniform float pointSize;out mediump float energy;void main(){gl_Position=vec4(state.xy,0.,1.);gl_PointSize=pointSize;energy=clamp(length(state.zw)*2.,0.,1.);}';
const drawFS='#version 300 es\nprecision mediump float;in mediump float energy;out vec4 color;void main(){float d=length(gl_PointCoord-.5)*2.;float a=1.-smoothstep(.25,1.,d);vec3 c=mix(vec3(.30,.60,.72),vec3(1.,.71,.35),energy);color=vec4(c,a*.62);}';
export function makeGPU(gl,initial){
 const shaders=[],programs=[],buffers=[],vaos=[];
 function shader(type,source){const s=gl.createShader(type);shaders.push(s);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 function program(v,f,feedback){const p=gl.createProgram();programs.push(p);gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f));if(feedback)gl.transformFeedbackVaryings(p,['nextState'],gl.INTERLEAVED_ATTRIBS);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
 const up=program(updateVS,nullFS,true),draw=program(drawVS,drawFS,false),dtLoc=gl.getUniformLocation(up,'dt'),atLoc=gl.getUniformLocation(up,'attract'),sizeLoc=gl.getUniformLocation(draw,'pointSize');
 for(let i=0;i<2;i++){const b=gl.createBuffer();buffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,initial,gl.DYNAMIC_COPY);const vao=gl.createVertexArray();vaos.push(vao);gl.bindVertexArray(vao);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0)}
 gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);let current=0;const n=initial.length/4;
 return {step(dt,x,y){const next=1-current;gl.useProgram(up);gl.uniform1f(dtLoc,dt);gl.uniform2f(atLoc,x,y);gl.bindVertexArray(vaos[current]);gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,buffers[next]);gl.enable(gl.RASTERIZER_DISCARD);gl.beginTransformFeedback(gl.POINTS);gl.drawArrays(gl.POINTS,0,n);gl.endTransformFeedback();gl.disable(gl.RASTERIZER_DISCARD);gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,null);gl.bindVertexArray(null);current=next},
 draw(size){gl.viewport(0,0,gl.canvas.width,gl.canvas.height);gl.clearColor(.036,.055,.067,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(draw);gl.uniform1f(sizeLoc,size);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.bindVertexArray(vaos[current]);gl.drawArrays(gl.POINTS,0,n);gl.bindVertexArray(null);gl.disable(gl.BLEND)},
 read(){const a=new Float32Array(initial.length);gl.bindBuffer(gl.ARRAY_BUFFER,buffers[current]);gl.getBufferSubData(gl.ARRAY_BUFFER,0,a);gl.bindBuffer(gl.ARRAY_BUFFER,null);return a},
 dispose(){for(const x of vaos)gl.deleteVertexArray(x);for(const x of buffers)gl.deleteBuffer(x);for(const x of programs)gl.deleteProgram(x);for(const x of shaders)gl.deleteShader(x)}}
}
export async function mount(host,{engine,count=40}){
 const gpu=engine==='webgl2',n=Math.max(1000,Math.min(15000,Math.round(count)*100)),initial=seedParticles(n),a=initial.slice();
 const wrap=document.createElement('section');wrap.style.cssText='width:100%;height:100%;min-height:0;display:flex;flex-direction:column;padding:8px;gap:6px;box-sizing:border-box';host.append(wrap);
 const canvas=document.createElement('canvas');canvas.style.cssText='flex:1;min-height:0;width:100%;height:100%;object-fit:contain;touch-action:none';wrap.append(canvas);
 const caption=document.createElement('div');caption.style.cssText='font:12px monospace;color:#b8c8ca;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap';caption.textContent=(gpu?'GPU TRANSFORM FEEDBACK':'CPU ARRAY + CANVAS 2D')+' / '+n.toLocaleString()+' particles';wrap.append(caption);
 const reset=document.createElement('button');reset.textContent='Center field';caption.append(reset);let px=0,py=0,drag=false,paused=false,frame=0,acc=0,last=performance.now(),raf=0,fps=0,steps=0,elapsed=0,frames=0,t0=last,cost=0;
 reset.onclick=()=>{px=py=0};const move=e=>{const b=canvas.getBoundingClientRect();px=Math.max(-1,Math.min(1,2*(e.clientX-b.left)/b.width-1));py=Math.max(-1,Math.min(1,1-2*(e.clientY-b.top)/b.height))};
 canvas.onpointerdown=e=>{drag=true;canvas.setPointerCapture(e.pointerId);move(e)};canvas.onpointermove=e=>{if(drag||e.pointerType==='mouse')move(e)};canvas.onpointerup=canvas.onpointercancel=()=>drag=false;
 const gl=gpu?canvas.getContext('webgl2',{alpha:false,antialias:false}):null;if(gpu&&!gl)throw Error('WebGL 2 transform feedback unavailable');const ctx=gpu?null:canvas.getContext('2d',{alpha:false});if(!gpu&&!ctx)throw Error('Canvas 2D unavailable');const simulation=gpu?makeGPU(gl,initial):null;
 function resize(){const b=canvas.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=Math.max(1,Math.floor(b.width*d)),h=Math.max(1,Math.floor(b.height*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}}
 const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
 function loop(now){const dt=Math.min(.10,(now-last)/1000);last=now;const begin=performance.now();if(!paused){acc+=dt;while(acc>=1/60){if(gpu)simulation.step(1/60,px,py);else cpuStep(a,1/60,px,py);acc-=1/60;steps++;elapsed+=1/60}}
 if(gpu)simulation.draw(Math.max(1.5,Math.min(3,canvas.width/350)));else{const w=canvas.width,h=canvas.height;ctx.fillStyle='#091011';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='lighter';for(let i=0;i<a.length;i+=4){const e=Math.min(1,Math.hypot(a[i+2],a[i+3])*2);ctx.fillStyle=e>.5?'rgba(255,181,89,.55)':'rgba(76,153,184,.55)';ctx.fillRect((a[i]+1)*w/2,(1-a[i+1])*h/2,2,2)}ctx.globalCompositeOperation='source-over'}
 cost=performance.now()-begin;frames++;if(now-t0>=1000){fps=Math.round(frames*1000/(now-t0));t0=now;frames=0}raf=requestAnimationFrame(loop)}raf=requestAnimationFrame(loop);
 return {help:'Move pointer or drag field · fixed 60 Hz state updates · matched seeded workload',pause(v){paused=v;acc=0},metrics(){return {backend:gpu?'WebGL2 transform feedback':'CPU Float32Array / Canvas2D',particles:n,steps,simulationSeconds:+elapsed.toFixed(2),fps,cpuSubmissionMs:+cost.toFixed(2),gpuTiming:'not measured'}},dispose(){cancelAnimationFrame(raf);ro.disconnect();simulation?.dispose();wrap.remove()}}
}
