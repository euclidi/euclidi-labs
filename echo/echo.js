import {WORLDS as EFFECTS,acoustic} from './world-core.mjs?v=0.8.1';
import {createWorlds} from './worlds.mjs?v=0.8.1';
import {releaseAt} from './bubble-core.mjs?v=0.6.0';
import {startLiteral} from './literal-capture.mjs?v=0.8.0';
'use strict';
(()=>{
 const $=id=>document.getElementById(id),prompt=$('prompt'),output=$('output'),transcript=$('transcript'),tail=$('tail'),theme=$('theme'),modeButton=$('mode'),visualButton=$('visual'),effectMenu=$('effect-menu');
 const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition, Audio=window.AudioContext||window.webkitAudioContext;
 const timeline=createTimeline(),ledger=createLedger(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let mode='words',literalClose=null,run=0,literalSegments=new Map(),literalPending=new Set(),literalQuiet=false,enabled=false,recognition=null,audio=null,frame=0,restart=0,failures=0,base='',speaking=false,tailTimer=0,lastTone=0,lastVoice=0;
 let visual='terminal',bubbleDue=Infinity,bubbleQuiet=0,lastResult=0,resultFinal=true;
 const effects=createWorlds($('motion-stage'),effectTone);
 const activeEffect=()=>effects;
 let meterStream=null,meterSource=null,analyser=null,meterBuf=null,meterEpoch=0,meterAt=0,signal={},literalMeter=new Float32Array(4096),literalCount=0;
 function readLiteral(samples,rate){if(samples.length>=literalMeter.length){literalMeter.set(samples.subarray(samples.length-literalMeter.length));literalCount=literalMeter.length;}else{literalMeter.copyWithin(0,samples.length);literalMeter.set(samples,literalMeter.length-samples.length);literalCount=Math.min(literalMeter.length,literalCount+samples.length);}if(literalCount===literalMeter.length)readSignal(literalMeter,rate);}
 function readSignal(samples,rate){const t=now();if(t-meterAt<65)return;meterAt=t;signal=acoustic(samples,rate);}
 async function startMeter(){const token=++meterEpoch;if(!audio||!navigator.mediaDevices?.getUserMedia)return;try{const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false,channelCount:1}});if(!enabled||token!==meterEpoch){stream.getTracks().forEach(t=>t.stop());return;}meterStream=stream;meterSource=audio.createMediaStreamSource(stream);analyser=audio.createAnalyser();analyser.fftSize=4096;meterBuf=new Float32Array(analyser.fftSize);meterSource.connect(analyser);}catch{signal={};}}
 function stopMeter(){meterEpoch++;meterStream?.getTracks().forEach(t=>t.stop());try{meterSource?.disconnect();analyser?.disconnect()}catch{}meterStream=meterSource=analyser=meterBuf=null;signal={};meterAt=0;literalMeter.fill(0);literalCount=0;}
 const now=()=>performance.now(),join=(a,b)=>[a.trim(),b.trim()].filter(Boolean).join(' ');
 function message(text,retry=true){prompt.replaceChildren(document.createTextNode(text+' '));const c=document.createElement('span');c.id='promptCursor';c.textContent='_';c.setAttribute('aria-hidden','true');prompt.append(c);prompt.disabled=!retry;prompt.hidden=false;output.hidden=true;}
 function ready(){prompt.hidden=true;output.hidden=false;$('preview').hidden=true;}
 function tone(){try{if(!audio||audio.state!=='running'||now()-lastTone<25)return;lastTone=now();const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(410,t);o.frequency.exponentialRampToValueAtTime(180,t+.05);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.018,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.055);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.06);o.onended=()=>{o.disconnect();g.disconnect();};}catch{}}
 function popTone(){try{if(!audio||audio.state!=='running')return;const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(780,t);o.frequency.exponentialRampToValueAtTime(190,t+.085);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.055,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+.105);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.11);o.onended=()=>{o.disconnect();g.disconnect();};}catch{}}
 function effectTone(id){try{if(!audio||audio.state!=='running')return;const cfg={bubbles:[780,190,.11,'sine'],terrarium:[420,670,.24,'sine'],liquid:[320,110,.18,'sine'],frost:[1100,350,.12,'triangle'],sea:[150,240,.35,'sine'],machine:[220,90,.11,'triangle'],ink:[330,170,.32,'sine'],storm:[860,145,.13,'sawtooth'],paper:[490,650,.20,'sine'],culture:[250,470,.17,'sine']}[id];if(!cfg)return;const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type=cfg[3];o.frequency.setValueAtTime(cfg[0],t);o.frequency.exponentialRampToValueAtTime(cfg[1],t+cfg[2]);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.024,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+cfg[2]);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+cfg[2]+.015);o.onended=()=>{o.disconnect();g.disconnect();};}catch{}}
 function paint(e){if(visual!=='terminal')activeEffect().draw(e.value);clearTimeout(tailTimer);tail.replaceChildren();transcript.textContent=e.value;
  if(!reduced.matches&&e.glyph){const node=document.createElement('span');node.textContent=e.glyph;
   if(e.kind==='type'){transcript.textContent=e.value.slice(0,-e.glyph.length);node.className='new-glyph';transcript.append(node);}
   else{node.className='fade-glyph';tail.append(node);tailTimer=setTimeout(()=>tail.replaceChildren(),55);}
  }
  if(e.kind==='erase'){base=e.value;ledger.discard();literalSegments.clear();literalPending.clear();tone();}
  output.dataset.phase=e.kind==='erase'?'erase':'write';output.scrollTop=output.scrollHeight;
 }
 function loop(time){if(!enabled)return;if(visual!=='terminal'){if(analyser&&meterBuf&&time-meterAt>=65){analyser.getFloatTimeDomainData(meterBuf);readSignal(meterBuf,audio.sampleRate)}effects.setSignal({...((time-meterAt<350)?signal:{}),speaking});}if(visual!=='terminal'&&!speaking&&time>=bubbleDue){const text=timeline.snapshot().target;if(text.trim()){activeEffect().release(text);timeline.clear();ledger.discard();literalSegments.clear();literalPending.clear();base='';transcript.textContent='';tail.replaceChildren();}bubbleDue=Infinity;}const e=timeline.step(time);if(e)paint(e);else{const phase=timeline.snapshot().phase;if(output.dataset.phase!==phase)output.dataset.phase=phase;}frame=requestAnimationFrame(loop);}
 function beginSpeech(){if(!enabled)return;bubbleDue=Infinity;if(timeline.snapshot().phase==='erase'){base=timeline.snapshot().shown;ledger.discard();}speaking=true;lastVoice=now();timeline.speak(lastVoice);}
 function quiet(){speaking=false;lastVoice=now();bubbleQuiet=lastVoice;if(visual!=='terminal')bubbleDue=releaseAt(bubbleQuiet,lastResult,resultFinal);else timeline.quiet(lastVoice);}
 function stop(text){enabled=false;bubbleDue=Infinity;bubbleQuiet=lastResult=0;resultFinal=true;effects.reset();stopMeter();run++;literalClose?.();literalClose=null;literalSegments.clear();literalPending.clear();literalQuiet=false;clearTimeout(restart);clearTimeout(tailTimer);cancelAnimationFrame(frame);const r=recognition;recognition=null;try{r?.abort();}catch{}audio?.close().catch(()=>{});audio=null;timeline.clear();ledger.reset();transcript.textContent='';tail.replaceChildren();base='';speaking=false;if(text)message(text);$('preview').hidden=visual==='terminal';}
 function native(){if(!enabled||recognition)return;const r=new Recognition();recognition=r;ledger.reset();
  r.continuous=true;r.interimResults=true;r.maxAlternatives=1;r.lang='en-US';
  r.onstart=()=>{if(recognition===r)ready();};
  r.onspeechstart=()=>{if(recognition===r){failures=0;beginSpeech();}};
  r.onspeechend=()=>{if(recognition===r)quiet();};
  r.onresult=e=>{if(recognition!==r||!enabled)return;failures=0;
   const phrase=ledger.accept(e.results,e.resultIndex);if(phrase===null)return;
   const stamp=now();lastResult=stamp;resultFinal=!!e.results[e.results.length-1]?.isFinal;const next=join(base,phrase);const changed=timeline.set(next,stamp);
   if(!speaking){if(visual!=='terminal'){if(!Number.isFinite(bubbleDue))bubbleQuiet=stamp;bubbleDue=releaseAt(bubbleQuiet,stamp,resultFinal);}else if(changed)timeline.quiet(stamp);}
  };
  r.onerror=e=>{if(recognition!==r||e.error==='aborted'||e.error==='no-speech')return;stop(({'not-allowed':'microphone denied','service-not-allowed':'speech service denied','audio-capture':'microphone unavailable','network':'speech service unavailable','language-not-supported':'English recognition unsupported'}[e.error]||'recognition failed')+' — tap to retry');};
  r.onend=()=>{if(recognition!==r)return;recognition=null;base=timeline.snapshot().target;ledger.reset();if(speaking)quiet();if(enabled){if(++failures>12){stop('speech service stopped — tap to retry');return;}restart=setTimeout(native,100);}};
  try{r.start();}catch{stop('microphone could not start — tap to retry');}
 }
 function activate(){if(enabled||(mode==='words'&&!Recognition))return;effects.reset();$('preview').hidden=true;enabled=true;failures=0;try{if(Audio){audio=new Audio();audio.resume().catch(()=>{});}}catch{}frame=requestAnimationFrame(loop);message('requesting microphone access…',false);if(mode==='words'){native();if(enabled&&visual!=='terminal')startMeter();}else literal();}
 async function literal(){
  const stamp=++run;message('loading literal sound model…',false);
  const current=()=>enabled&&run===stamp;
  const close=await startLiteral(audio,{
   ready:()=>{if(current())ready();},
   audio:(samples,rate)=>{if(current()&&visual!=='terminal')readLiteral(samples,rate);},
   progress:p=>{if(current())message('loading literal sound model'+(Number.isFinite(p)?' '+Math.round(p)+'%':'')+'…',false);},
   error:m=>{if(current())stop(m);},
   speech:()=>{if(current()){literalQuiet=false;beginSpeech();}},
   begin:id=>{if(current())literalPending.add(id);},
   result:(id,text,final)=>{if(!current()||!literalPending.has(id))return;literalSegments.set(id,text);if(final)literalPending.delete(id);
    const value=join(base,[...literalSegments].sort((a,b)=>a[0]-b[0]).map(x=>x[1]).filter(Boolean).join(' '));
    lastResult=now();resultFinal=final&&!literalPending.size;timeline.set(value,lastResult);if(literalQuiet&&!literalPending.size)quiet();},
   quiet:()=>{if(current()){literalQuiet=true;if(!literalPending.size)quiet();}}
  });if(current())literalClose=close;else close();
 }
 function setMode(value){effects.reset();mode=value;modeButton.textContent=value==='literal'?'literal sounds · switch to words':'words · try literal sounds';modeButton.setAttribute('aria-label',value==='literal'?'Switch to normal English words':'Try experimental literal phoneme recognition');try{localStorage.setItem('echo.english.mode',value);}catch{}message(value==='literal'?'tap to enable literal microphone':Recognition?'tap to enable microphone':'English speech unavailable — try literal mode',value==='literal'||!!Recognition);}
 function closeMenu(){effectMenu.hidden=true;visualButton.setAttribute('aria-expanded','false');}
 function setVisual(value){if(!EFFECTS.some(e=>e.id===value))value='terminal';visual=value;document.body.dataset.visual=value;visualButton.textContent='effect: '+EFFECTS.find(e=>e.id===value).name.toLowerCase();$('preview').hidden=value==='terminal'||enabled;visualButton.setAttribute('aria-label','Change visual effect, current '+value);try{localStorage.setItem('echo.visual',value);}catch{}bubbleDue=Infinity;effects.show(value);if(enabled&&mode==='words'){if(value==='terminal')stopMeter();else if(!meterStream)startMeter();}for(const b of effectMenu.querySelectorAll('button'))b.setAttribute('aria-current',String(b.dataset.effect===value));closeMenu();if(value!=='terminal'){activeEffect().draw(timeline.snapshot().shown);timeline.speak(now());if(enabled&&!speaking&&timeline.snapshot().target)quiet();}else if(enabled&&!speaking&&timeline.snapshot().target)quiet();}
 function openMenu(){effectMenu.hidden=false;visualButton.setAttribute('aria-expanded','true');effectMenu.querySelector('[aria-current=true]')?.focus({preventScroll:true});}
 for(const entry of EFFECTS){const b=document.createElement('button');b.type='button';b.dataset.effect=entry.id;b.setAttribute('aria-current','false');const dot=document.createElement('span');dot.className='effect-dot';dot.style.setProperty('--swatch',entry.dark);const info=document.createElement('span');info.className='effect-info';const title=document.createElement('strong');title.textContent=entry.name;const desc=document.createElement('small');desc.textContent=entry.desc;info.append(title,desc);b.append(dot,info);b.addEventListener('click',()=>{setVisual(entry.id);visualButton.focus();});effectMenu.append(b);}
 document.addEventListener('pointerdown',e=>{if(!effectMenu.hidden&&!effectMenu.contains(e.target)&&!visualButton.contains(e.target))closeMenu();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!effectMenu.hidden){closeMenu();visualButton.focus();}});
 function setTheme(value){document.documentElement.dataset.theme=value;document.querySelector('meta[name=theme-color]').content=value==='light'?'#fafafa':'#080808';theme.setAttribute('aria-label','Switch to '+(value==='light'?'dark':'light')+' mode');theme.firstElementChild.className=value==='light'?'moon':'sun';try{localStorage.setItem('echo.theme',value);}catch{}}
 let saved;try{saved=localStorage.getItem('echo.theme');}catch{}setTheme(saved==='light'?'light':'dark');theme.addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));prompt.addEventListener('click',activate);
 let initial='words';try{if(localStorage.getItem('echo.english.mode')==='literal')initial='literal';}catch{}setMode(!Recognition?'literal':initial);modeButton.addEventListener('click',()=>{if(enabled)stop();setMode(mode==='words'?'literal':'words');});
 $('preview').addEventListener('click',()=>{if(!enabled&&visual!=='terminal')effects.demo();});
 let savedVisual='terminal';try{const pref=localStorage.getItem('echo.visual');if(EFFECTS.some(e=>e.id===pref))savedVisual=pref;}catch{}setVisual(savedVisual);visualButton.addEventListener('click',()=>effectMenu.hidden?openMenu():closeMenu());
 addEventListener('pagehide',()=>stop('tap to resume microphone'));document.addEventListener('visibilitychange',()=>{if(document.hidden&&enabled)stop('tap to resume microphone');});
})();
