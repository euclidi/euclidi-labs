
import {scenes,collections,palettes} from './creative-catalog.mjs';
import {FastFeatures} from './fast-features.mjs';
const $=id=>document.getElementById(id),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),rnd=i=>{const r=Math.sin(i*127.1+91.7)*43758.5453;return r-Math.floor(r)};
export function mountCreative(){
 const root=document.createElement('section');root.id='creativeExperience';root.hidden=true;root.setAttribute('aria-label','Acoustica creative studio');
 root.innerHTML='<canvas id="ce-gl" class="stage" aria-label="Audio reactive visual world"></canvas><canvas id="ce-overlay" class="stage" style="display:none" aria-label="Audio signal art"></canvas><div class="ce-top"><div class="ce-brand">ACOUSTICA</div><button id="ce-input" aria-label="Choose audio input"><i class="ce-source-dot"></i><span id="ce-source-label">Connect sound</span></button></div><div class="ce-status" id="ce-status" role="status"></div><div class="ce-name" id="ce-name"><small id="ce-collection"></small><strong id="ce-scene-title"></strong><p id="ce-desc"></p></div><aside class="ce-panel" id="ce-panel" hidden></aside><nav class="ce-dock" id="ce-dock" aria-label="Creative controls"><button class="ce-icon" id="ce-prev" aria-label="Previous scene">‹</button><button id="ce-explore" data-primary>Explore</button><button id="ce-style">Style</button><button id="ce-discover">Discover</button><button id="ce-science">Instruments</button><button class="ce-icon" id="ce-next" aria-label="Next scene">›</button><button class="ce-icon" id="ce-hide" aria-label="Hide controls">−</button></nav><button id="ce-reveal" class="ce-reveal" hidden aria-label="Show controls">···</button><div class="ce-open" id="ce-opening"><canvas id="ce-opening-canvas"></canvas><span>EXPERIENCE SOUND · CLICK TO SKIP</span></div><div class="ce-fail" id="ce-fail" hidden><div><p id="ce-fail-text">Loading studio…</p><button id="ce-fail-back">Open laboratory</button></div></div>';
 document.body.append(root);
 const btn=document.createElement('button');btn.id='creativeHome';btn.textContent='Creative studio';$('listenHome').before(btn);
 const panel=$('ce-panel'),dock=$('ce-dock'),gl=$('ce-gl'),overlay=$('ce-overlay'),intro=$('ce-opening'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let engine=null,loading=null,opened=false,current=0,collection=0,panelType='',hidden=false,first=true,openingRun=0,latest=null,lastAt=0,hit=0,hitAt=0,native=null,nativeGen=-1,lastFrame=0,lastGen=-1,rawL=new Float32Array(1024),rawR=null,prevPointer=null,dragDistance=0,resizePending=true,frameAvg=16,renderFrames=0,quality=1;
 let favorites=new Set();try{favorites=new Set(JSON.parse(localStorage.getItem('acoustica-favorites-v3')||'[]').filter(id=>Number.isInteger(id)&&id>=0&&id<60));}catch{}
 const config={palette:0,motion:'Natural',response:'Adaptive'};
 function saveFavorites(){try{localStorage.setItem('acoustica-favorites-v3',JSON.stringify([...favorites]));}catch{}}
 function init(){if(engine||loading)return loading;$('ce-fail-text').textContent='Loading studio…';$('ce-fail').hidden=false;loading=import('./creative-renderer.js').then(({CreativeRenderer})=>{engine=new CreativeRenderer(gl,overlay);engine.reset(current);engine.palette=palettes[config.palette].slice(1);engine.setWave(rawL,rawR);resizePending=true;$('ce-fail').hidden=true;return engine;}).catch(e=>{$('ce-fail-text').textContent='Creative rendering unavailable: '+e.message;$('ce-fail').hidden=false;loading=null;});return loading;}
 function open(){opened=true;root.hidden=false;document.body.dataset.creative='open';document.documentElement.style.overflow='hidden';if(first){first=false;opening();}init();resizePending=true;}
 function close(){opened=false;root.hidden=true;delete document.body.dataset.creative;document.documentElement.style.overflow='';openingRun++;intro.hidden=true;setPanel('');}
 function showLab(view){close();if(view==='instruments')$('instrumentHome').click();else if(view==='legacy')$('studioHome').click();else $('listenHome').click();}
 function setScene(id){current=(id+scenes.length)%scenes.length;const s=scenes[current];collection=s.collection;engine?.reset(current);$('ce-collection').textContent=collections[s.collection][0]+' / '+String(current+1).padStart(2,'0');$('ce-scene-title').textContent=s.name;$('ce-desc').textContent=s.description;setPanel('');}
 function toggleFavorite(){if(favorites.has(current))favorites.delete(current);else favorites.add(current);saveFavorites();buildPanel();}
 function mk(text,fn,pressed){let b=document.createElement('button');b.textContent=text;if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));b.onclick=fn;return b;}
 function setPanel(kind){panelType=kind;panel.hidden=!kind;buildPanel();}
 function thumbnail(id,canvas){
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height,cx=w/2,cy=h/2,r=Math.min(w,h)*.35,s=scenes[id],c=s.collection,k=id%10;g.fillStyle='#000';g.fillRect(0,0,w,h);g.strokeStyle='#c5d0d4';g.fillStyle='#c5d0d4';g.lineWidth=.7;
  if(id===0||id===55){g.fillStyle='#202122';g.fillRect(cx-r,cy-r,r*2,r*2);for(let i=0;i<1000;i++){let u=rnd(i*2),v=rnd(i*2+1),f=Math.sin(3*Math.PI*u)*Math.sin(5*Math.PI*v)-Math.sin(5*Math.PI*u)*Math.sin(3*Math.PI*v);if(id===55||Math.abs(f)<.11){g.fillStyle='#b4a38b';g.fillRect(cx-r+u*r*2,cy-r+v*r*2,.8,.8);}}}
  else if(c===1||id===7){for(let i=0;i<780;i++){let a=rnd(i*3)*Math.PI*2,b=rnd(i*3+1)*2-1,z=rnd(i*3+2),x,y;if(k===0||k===6||k===7||k===9){x=rnd(i*3)*2-1;y=b;if(i%4===0)x=i%2?1:-1;else if(i%4===1)y=i%2?1:-1;if(k===6){x=Math.round(x*5)/5;y=Math.round(y*5)/5;}}else{x=Math.cos(a)*Math.sqrt(1-b*b);y=b;if(k===8){x=Math.cos(a+z*5)*z;y=Math.sin(a+z*5)*z*.6;}if(k===4){x*=.4;y=b;}if(k===2){x*=z;y*=z;}}g.globalAlpha=.3+z*.7;g.fillRect(cx+x*r,cy+y*r,1,1);}g.globalAlpha=1;}
  else if(c===2){const grad=g.createRadialGradient(cx-r*.4,cy-r*.4,0,cx,cy,r*1.2);grad.addColorStop(0,'#fff');grad.addColorStop(.27,'#87939b');grad.addColorStop(.42,'#141719');grad.addColorStop(.66,'#b0b5b8');grad.addColorStop(1,'#101214');g.beginPath();for(let i=0;i<=120;i++){let a=i/120*Math.PI*2,b=r*(.84+.12*Math.sin(a*(3+k))+(k===1?.18*Math.pow(.5+.5*Math.sin(a*17),5):0));let x=cx+Math.cos(a)*b,y=cy+Math.sin(a)*b;i?g.lineTo(x,y):g.moveTo(x,y);}g.fillStyle=grad;g.fill();}
  else if(c===5&&id!==58){for(let i=0;i<9;i++){let x=cx+(i-4)*r*.21,y=cy-r*.4+Math.sin(i*.8+k)*r*.35;if(k===0||k===4||k===7){g.beginPath();g.moveTo(x,cy-r*.9);g.lineTo(x,y);g.stroke();}g.beginPath();if(k===6)g.rect(x-2,y,4,15);else g.arc(x,y,3+rnd(i)*3,0,Math.PI*2);g.fill();}}
  else if(c===4&&(k===0||k===6||k===9)){for(let i=0;i<8;i++){let b=r*(.25+.6*rnd(i+3));g.fillRect(cx-r+i*r/4,cy+r*.6-b,r*.2,b);}}
  else if(c===4&&(k===2||k===3||k===4)){g.beginPath();for(let i=0;i<=160;i++){let x=cx-r*1.4+i/160*r*2.8,y=cy+Math.sin(i*.15)*Math.sin(i*.042)*r*.55;i?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}
  else if(c===4&&k===8){g.font='10px system-ui';g.textAlign='center';g.fillText('ACOUSTICA',cx,cy);}
  else if(c===3&&[1,6,9].includes(k)){for(let j=0;j<10;j++){g.beginPath();for(let i=0;i<=60;i++){let x=cx-r*1.5+i/60*r*3,y=cy+(j-5)*r*.13-Math.sin(i*.13+j*.6)*r*.22;i?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}}
  else{for(let j=1;j<=13;j++){g.globalAlpha=.15+j*.05;g.beginPath();let sides=c===3?3+k%5:70;for(let i=0;i<=sides;i++){let a=i/sides*Math.PI*2,rr=r*j/13*(1+.10*Math.sin(a*(k+2)+j*.3));let x=cx+Math.cos(a)*rr,y=cy+Math.sin(a)*rr;i?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}g.globalAlpha=1;}
 }
 function buildPanel(){
  panel.replaceChildren();if(!panelType)return;const head=document.createElement('div');head.className='ce-head';const title=document.createElement('h2');title.textContent={explore:'Explore',style:'Make it yours',input:'Connect sound',science:'Inside the sound'}[panelType];head.append(title,mk('×',()=>setPanel('')));panel.append(head);
  if(panelType==='explore'){
   const cats=document.createElement('div');cats.className='ce-categories';collections.forEach((c,i)=>cats.append(mk(c[0],()=>{collection=i;buildPanel();},collection===i)));cats.append(mk('Favorites',()=>{collection=6;buildPanel();},collection===6));panel.append(cats);
   const grid=document.createElement('div');grid.className='ce-grid';const list=collection===6?scenes.filter(s=>favorites.has(s.id)):scenes.filter(s=>s.collection===collection);for(const s of list){const b=mk('',()=>setScene(s.id),s.id===current),c=document.createElement('canvas');c.width=180;c.height=112;thumbnail(s.id,c);const span=document.createElement('span');span.textContent=s.name+(favorites.has(s.id)?' · ★':'');b.append(c,span);grid.append(b);}panel.append(grid);if(!list.length){let p=document.createElement('p');p.textContent='Save a favorite from the Style panel.';panel.append(p);}
  }else if(panelType==='style'){
   const group=(name,items,fn,value)=>{const d=document.createElement('div');d.className='ce-optiongroup';const h=document.createElement('h3');h.textContent=name;d.append(h);const row=document.createElement('div');row.className='ce-options';items.forEach((x,i)=>row.append(mk(x,()=>{fn(x,i);buildPanel();},value===x)));d.append(row);panel.append(d);};
   if(scenes[current].kind!=='plate'&&scenes[current].kind!=='mechanics')group('Material / color',palettes.map(x=>x[0]),(_,i)=>{config.palette=i;if(engine)engine.palette=palettes[i].slice(1);},palettes[config.palette][0]);
   if(scenes[current].kind==='points'||scenes[current].kind==='field')group('Movement',['Natural','Flow','Burst','Still'],x=>config.motion=x,config.motion);
   group('Listen for',['Adaptive','Bass','Fine detail','Quiet detail'],x=>config.response=x,config.response);
   const row=document.createElement('div');row.className='ce-options';row.append(mk(favorites.has(current)?'Remove favorite':'Save favorite',toggleFavorite),mk('Reset scene',()=>{engine?.reset(current);config.palette=0;config.motion='Natural';config.response='Adaptive';if(engine)engine.palette=palettes[0].slice(1);buildPanel();}),mk('Full screen',()=>{if(document.fullscreenElement)document.exitFullscreen?.();else root.requestFullscreen?.().catch(()=>{});}),mk('Save image',()=>{if(!engine)return;const c=engine.id>=40&&engine.id<50?overlay:gl;const a=document.createElement('a');a.download='acoustica-'+scenes[current].name.toLowerCase().replaceAll(' ','-')+'.png';a.href=c.toDataURL('image/png');a.click();}));panel.append(row);
   const p=document.createElement('p');p.textContent='Styles change the artwork only. The original signal and scientific measurements are preserved.';panel.append(p);
  }else if(panelType==='input'){
   const list=document.createElement('div');list.className='ce-source-list';
   for(const [v,name,detail] of [['system','Computer audio','Share system or tab audio in Chrome / Edge'],['native','Windows playback','Use the local Windows helper'],['mic','Microphone','Use your current input device'],['file','Audio file','Choose a local track'],['generator','Reference tone','A controlled test signal'],['phone','Remote phone','Pair a phone in the laboratory']]){
    if(v==='system'&&$('source').querySelector('[value=system]').disabled)continue;
    const b=mk(name,()=>{const source=$('source');source.value=v;source.dispatchEvent(new Event('change'));if(v==='native'||v==='phone'){showLab('listen');if(v==='native')$('start').click();return;}setPanel('');$('start').click();});const small=document.createElement('small');small.textContent=detail;b.append(small);list.append(b);
   }list.append(mk('Stop audio',()=>{$('stop').click();setPanel('');}),mk('Input setup and devices',()=>showLab('listen')));panel.append(list);
  }else{
   const p=document.createElement('p');p.textContent='Open the unchanged measurement workspace for exact spectrum, waveform, stereo, calibration, recording and six physical experiments. Creative worlds are artistic models, not certified instruments.';panel.append(p);const list=document.createElement('div');list.className='ce-source-list';list.append(mk('Scientific instruments',()=>showLab('instruments')),mk('Acoustic experiments and source setup',()=>showLab('listen')),mk('Original 23 visualizers',()=>showLab('legacy')));panel.append(list);
  }
 }
 function opening(){
  if(reduced.matches){intro.hidden=true;return;}intro.hidden=false;const canvas=$('ce-opening-canvas'),g=canvas.getContext('2d'),w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight),d=Math.min(devicePixelRatio||1,1.5);canvas.width=w*d;canvas.height=h*d;g.setTransform(d,0,0,d,0,0);
  const size=Math.min(w*.11,88),off=document.createElement('canvas');off.width=w;off.height=h;const og=off.getContext('2d');og.font='300 '+size+'px system-ui';og.textAlign='center';og.textBaseline='middle';og.fillStyle='white';og.fillText('A C O U S T I C A',w/2,h*.45, w*.9);const im=og.getImageData(0,0,w,h).data,pts=[];for(let y=Math.floor(h*.32);y<h*.58;y+=2)for(let x=0;x<w;x+=2)if(im[(y*w+x)*4+3]>130){let a=rnd(x*13+y*7)*Math.PI*2,k=30+rnd(x+y*3)*Math.min(w,h)*.65;pts.push([x,y,Math.cos(a)*k,Math.sin(a)*k]);}
  const start=performance.now(),token=++openingRun;
  function step(now){if(token!==openingRun||!opened)return;let t=(now-start)/1000,u=clamp((t-.55)/1.35);g.fillStyle='#000';g.fillRect(0,0,w,h);if(t<.55){g.font='300 '+size+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#eee';g.fillText('A C O U S T I C A',w/2,h*.45,w*.9);}else{g.fillStyle='rgba(230,235,240,'+(1-u)+')';for(const [x,y,vx,vy] of pts)g.fillRect(x+vx*u*u,y+vy*u*u,1.5,1.5);}
   intro.style.opacity=String(1-clamp((t-1.45)/.45));if(t<1.92)requestAnimationFrame(step);else intro.hidden=true;
  }requestAnimationFrame(step);
 }
 intro.onclick=()=>{openingRun++;intro.hidden=true;};
 btn.onclick=open;$('ce-prev').onclick=()=>setScene(current-1);$('ce-next').onclick=()=>setScene(current+1);$('ce-explore').onclick=()=>{if(panelType==='explore')setPanel('');else{collection=scenes[current].collection;setPanel('explore');}};$('ce-style').onclick=()=>setPanel(panelType==='style'?'':'style');$('ce-discover').onclick=()=>setScene(current+1+Math.floor(Math.random()*(scenes.length-1)));$('ce-science').onclick=()=>setPanel(panelType==='science'?'':'science');$('ce-input').onclick=()=>setPanel(panelType==='input'?'':'input');$('ce-fail-back').onclick=()=>showLab('listen');
 function hideControls(v){hidden=v;dock.hidden=v;$('ce-name').hidden=v;$('ce-reveal').hidden=!v;$('ce-input').hidden=v;root.querySelector('.ce-brand').style.opacity=v?'0':'1';if(v)setPanel('');}
 $('ce-hide').onclick=()=>hideControls(true);$('ce-reveal').onclick=()=>hideControls(false);
 function point(e){let r=root.getBoundingClientRect(),s=Math.min(r.width,r.height)*.5;return [(e.clientX-r.left-r.width*.5)/s,(r.height*.5-(e.clientY-r.top))/s];}
 let pointers=new Map(),pinch=0;
 function dist(){let a=[...pointers.values()];return a.length===2?Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]):0;}
 for(const cv of [gl,overlay]){
  cv.addEventListener('pointerdown',e=>{if(hidden){hideControls(false);return;}cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);pinch=dist();prevPointer=[e.clientX,e.clientY];dragDistance=0;if(engine)engine.touch(...point(e),true);});
  cv.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,[e.clientX,e.clientY]);if(!engine)return;const dd=dist();if(dd&&pinch){engine.zoom=clamp(engine.zoom*dd/pinch,.55,1.8);pinch=dd;return;}if(prevPointer){let dx=e.clientX-prevPointer[0],dy=e.clientY-prevPointer[1];dragDistance+=Math.hypot(dx,dy);if(scenes[current].kind==='points'){engine.yaw+=dx*.009;engine.pitch=clamp(engine.pitch+dy*.009,-1.4,1.4);}prevPointer=[e.clientX,e.clientY];}engine.touch(...point(e),true);});
  const up=e=>{pointers.delete(e.pointerId);pinch=dist();if(!pointers.size){prevPointer=null;engine?.touch(...point(e),false);}};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('wheel',e=>{e.preventDefault();if(engine)engine.zoom=clamp(engine.zoom*Math.exp(-e.deltaY*.001),.55,1.8);},{passive:false});
 }
 document.addEventListener('keydown',e=>{if(!opened||e.target.matches('input,textarea,select'))return;if(e.key==='Escape'){if(panelType)setPanel('');else hideControls(!hidden);}if(e.key==='ArrowRight')setScene(current+1);if(e.key==='ArrowLeft')setScene(current-1);});
 new ResizeObserver(()=>resizePending=true).observe(root);
 function receive(f,gen){if(gen!==lastGen){latest=null;hit=0;lastGen=gen;}latest=f;lastAt=performance.now();const v=clamp(Math.pow(Math.max(0,f.impact)*3,.65));if(v>hit){hit=v;hitAt=lastAt;}}
 function reset(){latest=null;lastAt=0;hit=0;lastGen=-1;native=null;nativeGen=-1;rawL.fill(0);rawR=null;engine?.setWave(rawL,null);}
 function feed(m,rate,isNative){if(!rate)return;rawL=m.samples.slice(-1024);rawR=m.channels===2&&m.right?m.right.slice(-1024):null;if(engine)engine.setWave(rawL,rawR);if(isNative){if(!native||nativeGen!==m.gen||native.rate!==rate){native=new FastFeatures(rate);nativeGen=m.gen;}native.feed(m.samples,m.right,m.frame,f=>receive(f,m.gen));}}
 function frame(now){
  requestAnimationFrame(frame);if(!opened||!engine||document.hidden){lastFrame=now;return;}
  const dt=clamp((now-lastFrame)/1000,.001,.05);lastFrame=now;frameAvg=frameAvg*.97+dt*1000*.03;renderFrames++;
  if(renderFrames%180===0){let q=quality;if(frameAvg>24)q=Math.max(.55,q-.15);else if(frameAvg<17)q=Math.min(1,q+.08);if(q!==quality){quality=q;engine.resolutionScale=q;engine.width=0;resizePending=true;}}
  if(resizePending){resizePending=false;engine.resize(Math.max(1,root.clientWidth),Math.max(1,root.clientHeight),devicePixelRatio||1);}
  const live=now-lastAt<350&&!!latest,raw=live?latest:null;
  hit*=Math.exp(-dt*15);if(!live)hit=0;const expo=config.response==='Quiet detail'?.34:.68,scale=v=>v>0?clamp(Math.pow(v*1.55,expo)):0;const bands=Array.from({length:8},(_,i)=>scale(raw?.bands[i]||0));if(config.response==='Bass')for(let i=2;i<8;i++)bands[i]*=.12;if(config.response==='Fine detail')for(let i=0;i<4;i++)bands[i]*=.12;
  const f={level:scale(raw?.rms||0),hit:reduced.matches?0:hit,bands,response:config.response};if(config.motion==='Burst'&&!reduced.matches)f.hit=clamp(f.hit*1.65);if(reduced.matches||config.motion==='Still')f.hit=0;
  try{engine.render(dt,f,config);}catch(e){$('ce-fail-text').textContent='Rendering error: '+e.message;$('ce-fail').hidden=false;engine.dispose();engine=null;return;}
  if(renderFrames%12===0){root.dataset.live=live?'yes':'no';$('ce-source-label').textContent=live?'Sound connected':'Connect sound';const state=$('state').textContent;$('ce-status').textContent=/ERROR|REQUIRED|REQUESTING|TIMEOUT|NO AUDIO/i.test(state)?state:live?'':state==='STANDBY'?'':state;}
 }
 setScene(0);requestAnimationFrame(frame);
 window.addEventListener('pagehide',()=>engine?.dispose());
 const api={open,close,feed,receive,reset,scenes,get current(){return current},get latest(){return latest},get quality(){return quality},get renderFrames(){return renderFrames},get ready(){return !!engine},get visible(){return opened},setScene};window.__acousticaCreative=api;return api;
}
