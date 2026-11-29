// Matched arcade reference games. Shared deterministic rules, distinct rendering APIs.
export function core(mode,seed=123456){
 const W=23,H=19, key=(x,y)=>y*W+x, dirs=[[1,0],[0,1],[-1,0],[0,-1]];
 let rng=seed>>>0;const rand=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296};
 const walls=new Set(), pellets=new Set(), powers=new Set(), s={mode,W,H,score:0,level:1,lives:3,tick:0,phase:'ready',direction:0,wanted:0,snake:[],ghosts:[],walls,pellets,powers,food:null,power:0};
 const same=(a,b)=>a.x===b.x&&a.y===b.y;const at=(x,y)=>({x,y});
 function food(){const available=[];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!s.snake.some(p=>p.x===x&&p.y===y))available.push(at(x,y));s.food=available.length?available[Math.floor(rand()*available.length)]:null;if(!s.food)s.phase='won'}
 function actors(){s.player=at(11,13);s.direction=2;s.wanted=2;s.ghosts=[at(9,9),at(11,9),at(13,9),at(11,7)].map((p,i)=>({...p,home:{...p},i,dir:i}));s.power=0;}
 function maze(){walls.clear();pellets.clear();powers.clear();for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x===0||x===W-1||y===0||y===H-1)walls.add(key(x,y));
 for(const [x,y,w,h] of [[2,2,4,2],[8,2,3,2],[12,2,3,2],[17,2,4,2],[2,6,2,5],[6,5,3,2],[14,5,3,2],[19,6,2,5],[6,9,2,3],[15,9,2,3],[9,10,5,1],[2,13,4,2],[7,14,3,2],[13,14,3,2],[17,13,4,2],[10,5,3,1],[10,16,3,1]])for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)walls.add(key(i,j));
 walls.delete(key(0,9));walls.delete(key(W-1,9));for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(!walls.has(key(x,y)))pellets.add(key(x,y));for(const [x,y] of [[1,1],[21,1],[1,17],[21,17]]){pellets.delete(key(x,y));powers.add(key(x,y))}actors();pellets.delete(key(s.player.x,s.player.y));}
 function reset(){s.score=0;s.level=1;s.lives=3;s.tick=0;s.phase='ready';rng=seed>>>0;walls.clear();pellets.clear();powers.clear();s.power=0;if(mode==='snake'){s.direction=s.wanted=0;s.snake=[at(11,9),at(10,9),at(9,9),at(8,9)];food()}else maze()}
 function next(p,d){let x=p.x+dirs[d][0],y=p.y+dirs[d][1];if(mode!=='snake'&&y===9){if(x<0)x=W-1;if(x>=W)x=0}return at(x,y)}
 function valid(p){return p.x>=0&&p.x<W&&p.y>=0&&p.y<H&&!walls.has(key(p.x,p.y))}
 function distance(start,target){const q=[start],visited=new Set([key(start.x,start.y)]);for(let i=0;i<q.length;i++){const p=q[i];if(same(p,target))return p.n||0;for(let d=0;d<4;d++){const n=next(p,d),k=key(n.x,n.y);if(valid(n)&&!visited.has(k)){visited.add(k);q.push({...n,n:(p.n||0)+1})}}}return 10000}
 function input(d){if(s.phase==='lost'||s.phase==='won'){reset()}if(!Number.isInteger(d)||d<0||d>3)return;if(s.phase==='ready')s.phase='play';if(mode==='snake'&&d===(s.direction+2)%4)return;s.wanted=d}
 function collide(){for(const g of s.ghosts){if(!same(g,s.player))continue;if(s.power){s.score+=200;Object.assign(g,g.home);continue}s.lives--;if(!s.lives)s.phase='lost';else{actors();s.phase='ready'}return true}return false}
 function step(){if(s.phase!=='play')return;s.tick++;
 if(mode==='snake'){s.direction=s.wanted;const n=next(s.snake[0],s.direction),eat=s.food&&same(n,s.food);if(n.x<1||n.x>=W-1||n.y<1||n.y>=H-1||(eat?s.snake:s.snake.slice(0,-1)).some(p=>same(n,p))){s.phase='lost';return}s.snake.unshift(n);if(eat){s.score+=10;s.level=1+Math.floor(s.score/50);food()}else s.snake.pop();return}
 if(valid(next(s.player,s.wanted)))s.direction=s.wanted;const n=next(s.player,s.direction);if(valid(n))s.player=n;const k=key(s.player.x,s.player.y);if(pellets.delete(k))s.score+=10;if(powers.delete(k)){s.score+=50;s.power=40}if(!pellets.size&&!powers.size){s.level++;maze();s.phase='ready';return}if(collide())return;
 if(s.tick%2===0)for(const g of s.ghosts){let options=dirs.map((_,d)=>({d,p:next(g,d)})).filter(o=>valid(o.p));if(options.length>1)options=options.filter(o=>o.d!==(g.dir+2)%4);let target=g.i===0?s.player:g.i===1?next(s.player,s.direction):g.i===2?at(1,17):at(21,1);if(!valid(target))target=s.player;for(const o of options)o.cost=distance(o.p,target);options.sort((a,b)=>(s.power?b.cost-a.cost:a.cost-b.cost)||a.d-b.d);if(options.length){g.dir=options[0].d;Object.assign(g,options[0].p)}}if(s.power)s.power--;collide()
 }
 reset();return {s,reset,input,step,distance,valid,key};
}
export function scene(s,rect,t){
 const C=16;const r=(x,y,w,h,c)=>rect(x,y,w,h,c);r(0,0,s.W*C,s.H*C,'#111b22');
 const tile=(x,y,c)=>r(x*C,y*C,C,C,c);
 if(s.mode==='snake'){for(let y=1;y<s.H-1;y++)for(let x=1;x<s.W-1;x++)tile(x,y,(x+y)%2?'#354537':'#394b3b');for(let x=0;x<s.W;x++){tile(x,0,'#70816a');tile(x,s.H-1,'#70816a')}for(let y=0;y<s.H;y++){tile(0,y,'#70816a');tile(s.W-1,y,'#70816a')}
 if(s.food){const x=s.food.x*C,y=s.food.y*C;r(x+5,y+3,6,2,'#9cb768');r(x+3,y+6,10,8,'#b64c42');r(x+2,y+8,12,4,'#d86e53');r(x+4,y+7,3,2,'#f2ac79');r(x+8,y+2,2,5,'#8e623b')}
 for(let i=s.snake.length-1;i>=0;i--){const p=s.snake[i],x=p.x*C,y=p.y*C;r(x+1,y+1,14,14,'#1d3428');r(x+2,y+2,12,12,i?'#8ba65a':'#b0cb70');r(x+3,y+3,10,3,'#c1d88a');r(x+3,y+10,10,3,'#557c43');if(i){r(x+5,y+6,6,4,'#73964d');const n=s.snake[i-1];r(x+7+(n.x-p.x)*7,y+7+(n.y-p.y)*7,2,2,'#8ba65a')}else{const d=s.direction;for(const side of [-1,1]){const ex=x+7+[4,0,-4,0][d]+(d%2?side*4:0),ey=y+7+[0,4,0,-4][d]+(d%2?0:side*4);r(ex,ey,3,3,'#f0e7a3');r(ex+1,ey+1,1,2,'#182a23')}}}
 }else{r(0,0,s.W*C,s.H*C,'#080b17');for(const k of s.walls){const x=k%s.W,y=Math.floor(k/s.W),a=x*C,b=y*C;tile(x,y,'#152c68');r(a+1,b+1,14,14,'#263f8c');r(a+2,b+2,12,12,'#18284e');if(!s.walls.has(k-1))r(a,b,2,16,'#6e9bd8');if(!s.walls.has(k+1))r(a+14,b,2,16,'#6e9bd8');if(!s.walls.has(k-s.W))r(a,b,16,2,'#6e9bd8');if(!s.walls.has(k+s.W))r(a,b+14,16,2,'#6e9bd8')}
 for(const k of s.pellets)r(k%s.W*C+7,Math.floor(k/s.W)*C+7,2,2,'#edc8a5');for(const k of s.powers){const a=k%s.W*C,b=Math.floor(k/s.W)*C;const z=Math.floor(t/250)%2?2:0;r(a+4+z,b+4,8-2*z,8,'#ffdfaa');r(a+4,b+4+z,8,8-2*z,'#ffdfaa')}
 const p=s.player,x=p.x*C,y=p.y*C;for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++)if(i*i+j*j<=42){const a=Math.atan2(j,i),dir=[0,Math.PI/2,Math.PI,-Math.PI/2][s.direction],angle=Math.atan2(Math.sin(a-dir),Math.cos(a-dir));if(Math.abs(angle)>(Math.floor(t/100)%3===0?.12:.62)||i===0&&j===0)r(x+7+i,y+7+j,1,1,'#ffcf49')}
 const colors=['#dc5264','#7ec9df','#de9fcb','#d7a04d'];for(const g of s.ghosts){const a=g.x*C,b=g.y*C,col=s.power?'#5267cf':colors[g.i];r(a+4,b+1,8,2,col);r(a+2,b+3,12,10,col);for(let i=0;i<3;i++)r(a+2+i*4,b+12,3,3,col);for(let i=0;i<2;i++){r(a+4+i*5,b+5,4,5,'#ecf2e9');r(a+5+i*5+[1,0,-1,0][g.dir],b+6+[0,1,0,-1][g.dir],2,3,'#19334f')}}
 }
}
function renderer(host,engine,W,H){
 if(engine==='dom'){const grid=document.createElement('div');grid.style.cssText='position:relative;width:100%;aspect-ratio:'+W+'/'+H+';overflow:hidden;background:#101820';host.append(grid);let cache=[],n=0;return {begin(){n=0},rect(x,y,w,h,c){let e=cache[n];if(!e){e=document.createElement('i');e.style.position='absolute';grid.append(e);cache.push(e)}n++;const style=[x/W*100,y/H*100,w/W*100,h/H*100,c].join(',');if(e.dataset.paint!==style){e.dataset.paint=style;e.style.left=x/W*100+'%';e.style.top=y/H*100+'%';e.style.width=w/W*100+'%';e.style.height=h/H*100+'%';e.style.background=c}e.hidden=false},end(){for(let i=n;i<cache.length;i++)cache[i].hidden=true},dispose(){grid.remove()}}}
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;canvas.style.cssText='display:block;width:100%;height:auto;image-rendering:pixelated;aspect-ratio:'+W+'/'+H;host.append(canvas);
 if(engine==='canvas2d'){const c=canvas.getContext('2d',{alpha:false});if(!c)throw Error('Canvas 2D unavailable');return {begin(){},rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)},end(){},dispose(){canvas.remove()}}}
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false});if(!gl)throw Error('WebGL 2 unavailable on this device');
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 const vs=shader(gl.VERTEX_SHADER,'#version 300 es\nin vec2 position;in vec3 color;out vec3 v;void main(){gl_Position=vec4(position,0.,1.);v=color;}'),fs=shader(gl.FRAGMENT_SHADER,'#version 300 es\nprecision mediump float;in vec3 v;out vec4 outColor;void main(){outColor=vec4(v,1.);}'),p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const [name,size,offset] of [['position',2,0],['color',3,8]]){const loc=gl.getAttribLocation(p,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,20,offset)}let data=[];const colors=new Map();return {begin(){data=[]},rect(x,y,w,h,c){let rgb=colors.get(c);if(!rgb){rgb=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);colors.set(c,rgb)}const a=x/W*2-1,b=1-y/H*2,d=(x+w)/W*2-1,e=1-(y+h)/H*2;for(const v of [[a,b],[a,e],[d,e],[a,b],[d,e],[d,b]])data.push(...v,...rgb)},end(){gl.viewport(0,0,W,H);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,data.length/5)},dispose(){gl.deleteBuffer(b);gl.deleteProgram(p);gl.deleteShader(vs);gl.deleteShader(fs);canvas.remove()}}
}

const arcadeDeps=new Map();
function script(url,globalName){
 if(window[globalName])return Promise.resolve(window[globalName]);
 if(!arcadeDeps.has(url))arcadeDeps.set(url,new Promise((resolve,reject)=>{
  const s=document.createElement('script');s.src=url;
  s.onload=()=>window[globalName]?resolve(window[globalName]):reject(Error(globalName+' missing after load'));
  s.onerror=()=>{s.remove();reject(Error('Dependency unavailable: '+globalName))};document.head.append(s);
 }).catch(e=>{arcadeDeps.delete(url);throw e}));
 return arcadeDeps.get(url);
}
async function libraryRenderer(host,engine,W,H){
 if(engine==='pixi'){
  const P=await import('https://esm.sh/pixi.js@8.6.6');
  const app=new P.Application();
  await app.init({width:W,height:H,antialias:false,resolution:1,autoStart:false,background:0x101820,preference:'webgl'});
  app.canvas.style.cssText='display:block;width:100%;height:auto;image-rendering:pixelated;aspect-ratio:'+W+'/'+H;
  host.append(app.canvas);
  const graphics=new P.Graphics();app.stage.addChild(graphics);
  return {begin(){graphics.clear()},rect(x,y,w,h,c){graphics.rect(x,y,w,h).fill(c)},end(){app.render()},dispose(){app.destroy(true,{children:true})}};
 }
 if(engine==='phaser'){
  const P=await script('https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js','Phaser');
  let game,graphics;
  await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{game?.destroy(true);reject(Error('Phaser startup timed out'))},10000);
   try{game=new P.Game({type:P.AUTO,parent:host,width:W,height:H,pixelArt:true,antialias:false,transparent:false,backgroundColor:'#101820',banner:false,audio:{noAudio:true},input:{keyboard:false,mouse:false,touch:false,gamepad:false},scene:{create(){graphics=this.add.graphics();clearTimeout(timer);resolve()}}})}catch(e){clearTimeout(timer);reject(e)}
  });
  game.canvas.style.cssText='display:block;width:100%;height:auto;image-rendering:pixelated;aspect-ratio:'+W+'/'+H;
  return {begin(){graphics.clear()},rect(x,y,w,h,c){graphics.fillStyle(parseInt(c.slice(1),16),1);graphics.fillRect(x,y,w,h)},end(){},dispose(){game.destroy(true)}};
 }
 throw Error('Unknown library renderer: '+engine);
}
export const arcadeStyles=['Original pixel','1-bit','LCD','Amber phosphor','16-bit dusk'];
export function styleColor(c,style){
 if(style==='Original pixel')return c;
 const [r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),l=.2126*r+.7152*g+.0722*b;
 if(style==='1-bit')return l>=105?'#ecebd8':'#161b1a';
 if(style==='LCD')return ['#253529','#526546','#87996a','#c9d6a0'][Math.min(3,Math.floor(l/64))];
 if(style==='Amber phosphor')return ['#20180d','#65421a','#b4772d','#ffd78b'][Math.min(3,Math.floor(l/64))];
 if(style==='16-bit dusk'){const v=[Math.min(255,r*.86+18),Math.min(255,g*.79+19),Math.min(255,b*.95+35)].map(x=>Math.round(x/17)*17);return '#'+v.map(x=>Math.min(255,x).toString(16).padStart(2,'0')).join('')}
 return c;
}

export async function mount(host,{mode,engine}){
 const game=engine==='c-wasm'?await (await import('./snake-wasm.mjs')).wasmSnake():core(mode),s=game.s, shell=document.createElement('section');shell.tabIndex=0;shell.setAttribute('aria-label',mode+' arcade controls');shell.style.cssText='width:min(100%,520px);max-height:100%;overflow:auto;box-sizing:border-box;padding:8px;display:flex;flex-direction:column;gap:6px;font:12px monospace;color:#f1e7cc;outline-offset:-2px';host.append(shell);
 const top=document.createElement('div');top.style.cssText='display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;letter-spacing:.08em';shell.append(top);
 const board=document.createElement('div');board.style.cssText='width:100%;max-width:min(100%, max(180px, calc(100dvh - 195px)));margin:auto;border:1px solid #626b6d;box-sizing:border-box;touch-action:none;flex-shrink:0';shell.append(board);const paint=['pixi','phaser'].includes(engine)?await libraryRenderer(board,engine,s.W*16,s.H*16):renderer(board,engine==='c-wasm'?'canvas2d':engine,s.W*16,s.H*16);
 const bottom=document.createElement('div');bottom.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap';shell.append(bottom);let style='Original pixel';const styleSelect=document.createElement('select');styleSelect.setAttribute('aria-label','Arcade visual treatment');for(const label of arcadeStyles)styleSelect.add(new Option(label,label));styleSelect.onchange=()=>{style=styleSelect.value};bottom.append(styleSelect);const msg=document.createElement('span');msg.setAttribute('aria-live','polite');bottom.append(msg);const controls=document.createElement('div');controls.style.cssText='display:flex;gap:3px;flex-wrap:wrap';bottom.append(controls);
 function button(label,fn){const b=document.createElement('button');b.textContent=label;b.style.cssText='min-width:36px;min-height:38px;padding:4px 7px;touch-action:manipulation';b.onclick=()=>{fn();shell.focus({preventScroll:true})};controls.append(b);return b}
 for(const [d,label] of [[2,'←'],[3,'↑'],[1,'↓'],[0,'→']])button(label,()=>game.input(d));button('Restart',()=>game.reset());
 const map={ArrowRight:0,d:0,ArrowDown:1,s:1,ArrowLeft:2,a:2,ArrowUp:3,w:3};function onKey(e){if(Object.hasOwn(map,e.key)){e.preventDefault();game.input(map[e.key])}else if(e.key==='Enter'){e.preventDefault();game.input(s.direction)}}shell.addEventListener('keydown',onKey);let start=null;board.onpointerdown=e=>{start=[e.clientX,e.clientY];board.setPointerCapture(e.pointerId);shell.focus({preventScroll:true})};board.onpointerup=e=>{if(!start)return;const x=e.clientX-start[0],y=e.clientY-start[1];start=null;if(Math.max(Math.abs(x),Math.abs(y))>10)game.input(Math.abs(x)>Math.abs(y)?x>0?0:2:y>0?1:3);else if(s.phase!=='play')game.input(s.direction)};board.onpointercancel=()=>start=null;
 let paused=false,raf,last=performance.now(),acc=0,frames=0,ms=0,fps=0,windowStart=last,prevHud='',prevMsg='';function frame(now){const dt=Math.min(100,now-last);last=now;if(!paused){acc+=dt;const step=mode==='snake'?Math.max(65,180-(s.level-1)*12):125;while(acc>=step){game.step();acc-=step}}const a=performance.now();paint.begin();scene(s,(x,y,w,h,c)=>paint.rect(x,y,w,h,styleColor(c,style)),now);paint.end();ms=performance.now()-a;frames++;if(now-windowStart>=1000){fps=frames*1000/(now-windowStart);frames=0;windowStart=now}const hud='SCORE '+String(s.score).padStart(5,'0')+'  /  LEVEL '+s.level+(mode==='snake'?'  /  LENGTH '+s.snake.length:'  /  LIVES '+s.lives);if(hud!==prevHud){top.textContent=hud;prevHud=hud}const message=paused?'PAUSED':s.phase==='ready'?'Press direction to start':s.phase==='lost'?'GAME OVER — restart':s.phase==='won'?'BOARD CLEARED':'Arrows / WASD / swipe';if(message!==prevMsg){msg.textContent=message;prevMsg=message}raf=requestAnimationFrame(frame)}raf=requestAnimationFrame(frame);
 return {help:engine==='c-wasm'?'Independent C/WASM game logic · Canvas 2D · select pane for keyboard':'Shared deterministic JS rules · genuine '+engine+' renderer · select pane for keyboard',pause(v){paused=v;acc=0},metrics(){return {renderer:engine,style,frameRate:Math.round(fps),cpuDrawMs:+ms.toFixed(2),score:s.score,tick:s.tick,phase:s.phase,seed:123456}},dispose(){cancelAnimationFrame(raf);paint.dispose();shell.remove()}}
}
