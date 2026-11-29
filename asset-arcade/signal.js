/* Signal Lock — original Kenney Crosshair Pack CC0 PNGs. */
const SIGNAL_ART={"dot":"iVBORw0KGgoAAAANSUhEUgAAAEAAAABABAMAAABYR2ztAAAABGdBTUEAALGPC/xhBQAAABhQTFRF/////////v7+////////////AAAA////HxJGSgAAAAd0Uk5TP2/fr+/PAAKcP6sAAAAuSURBVEjHY0gjABhGFYwqGFUwPBQwGxBQEF5KQIF6EQEFIo6jQT2qYFTBCFEAAJUkLuvrqNIkAAAAAElFTkSuQmCC","plus":"iVBORw0KGgoAAAANSUhEUgAAAEAAAABAAQMAAACQp+OdAAAABGdBTUEAALGPC/xhBQAAAAZQTFRFAAAA////pdmf3QAAAAF0Uk5TAEDm2GYAAAAZSURBVCjPY2AYSYD5AGGG/R/CDGLMGRkAAGMGCwV2O4NhAAAAAElFTkSuQmCC","brackets":"iVBORw0KGgoAAAANSUhEUgAAAEAAAABAAQMAAACQp+OdAAAABGdBTUEAALGPC/xhBQAAAAZQTFRFAAAA////pdmf3QAAAAF0Uk5TAEDm2GYAAAAdSURBVCjPY2AYvoDHgDDjjz06gxiAqYsYu4YjAACpEwbNg4cGXgAAAABJRU5ErkJggg=="};

function createSignalLock({scene,setScore,finish,sound,active}) {
 const rounds=[['plus',4],['dot',1],['brackets',7],['plus',0],['brackets',8],['dot',2],['plus',6],['brackets',3]];
 const kinds=['dot','plus','brackets'];let round=0,errors=0,time=45,selected=4,board=[],done=false;
 const make=(tag,cls,parent)=>{const x=document.createElement(tag);x.className=cls;parent.append(x);return x};
 const panel=make('div','signal-panel',scene),cue=make('div','signal-cue',panel),label=make('span','signal-label',cue),cueImg=make('img','',cue),feedback=make('span','signal-feedback',cue),grid=make('div','signal-grid',panel),foot=make('div','signal-foot',panel);
 cueImg.alt='';foot.textContent='ARROWS: SELECT / SPACE: LOCK / TAP: SELECT AND LOCK';
 const cells=Array.from({length:9},(_,i)=>{let b=make('button','signal-cell',grid),im=make('img','',b);b.type='button';im.alt='';b.addEventListener('click',()=>lock(i));return {b,im}});
 function img(kind){return 'data:image/png;base64,'+SIGNAL_ART[kind]}
 function hud(){setScore(round*150+(done&&round===rounds.length?Math.ceil(time)*5:0),'LOCKS '+round+'/8 · FAULTS '+errors+'/3 · '+Math.max(0,Math.ceil(time))+' S')}
 function draw(){cells.forEach(({b,im},i)=>{b.classList.toggle('selected',selected===i);b.setAttribute('aria-pressed',String(selected===i));b.dataset.signalSymbol=board[i];b.setAttribute('aria-label','Signal '+(i+1)+': '+board[i]);if(im.getAttribute('src')!==img(board[i]))im.src=img(board[i])});}
 function load(){let [kind,index]=rounds[round],decoys=kinds.filter(k=>k!==kind);board=Array.from({length:9},(_,i)=>i===index?kind:decoys[(i+round)%2]);label.textContent='MATCH '+kind.toUpperCase();cueImg.src=img(kind);cue.dataset.request=kind;draw();hud()}
 function end(ok,msg){done=true;hud();finish(ok,msg)}
 function lock(i){if(!active()||done)return;selected=i;let [kind]=rounds[round];if(board[i]===kind){round++;sound('coin',.18);feedback.textContent='LOCK CONFIRMED';if(round===rounds.length){end(true,'Eight signals calibrated');return}load()}else{errors++;time=Math.max(0,time-3);sound('damage',.18);feedback.textContent='FALSE LOCK −3 S';draw();hud();if(errors>=3||time<=0)end(false,'Calibration failed')}}
 load();
 return {press(k){if(k==='Space'){lock(selected);return}let x=selected%3,y=Math.floor(selected/3);if(k==='ArrowLeft')x=Math.max(0,x-1);if(k==='ArrowRight')x=Math.min(2,x+1);if(k==='ArrowUp')y=Math.max(0,y-1);if(k==='ArrowDown')y=Math.min(2,y+1);selected=y*3+x;draw()},tick(dt){if(done)return;let prev=Math.ceil(time);time=Math.max(0,time-dt);if(Math.ceil(time)!==prev)hud();if(time<=0)end(false,'Time expired')}};
}
