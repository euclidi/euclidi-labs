import {makeResampler} from './literal-core.mjs?v=0.5.0';
export async function startLiteral(audio,callbacks){
 let stream=null,worker=null,source=null,node=null,gain=null,closed=false,ready=false,busy=false,finals=[],latest=null;
 let id=0,clip=[],length=0,silence=0,voiced=0,pre=[],noise=.004,nextPartial=9600,active=false,lastWasActive=false,gap=0;
 const close=()=>{if(closed)return;closed=true;worker?.terminate();stream?.getTracks().forEach(t=>t.stop());try{source?.disconnect();node?.disconnect();gain?.disconnect();}catch{}};
 const fail=message=>{if(closed)return;close();callbacks.error(message);};
 const pack=()=>{const x=new Float32Array(length);let p=0;for(const a of clip){x.set(a,p);p+=a.length;}return x;};
 const dispatch=()=>{if(closed||!ready||busy)return;const m=finals.shift()||latest;if(!m)return;if(m===latest)latest=null;busy=true;worker.postMessage(m,[m.samples.buffer]);};
 const finish=()=>{if(length&&voiced>=2400){if(latest?.id===id)latest=null;finals.push({type:'infer',id,final:true,samples:pack()});if(finals.length>5){fail('literal processing too slow — try words mode');return;}}
 else callbacks.result(id,'',true);
 clip=[];length=silence=voiced=0;nextPartial=9600;active=false;dispatch();};
 const setup=async()=>{
  if(!navigator.mediaDevices?.getUserMedia||!audio||!window.Worker)throw Error('literal mode unavailable');
  const acquired=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:false,autoGainControl:false}});
  if(closed){acquired.getTracks().forEach(t=>t.stop());return;}stream=acquired;
  worker=new Worker('./literal-worker.js?v=0.5.0',{type:'module'});
  worker.onmessage=({data:m})=>{if(closed)return;if(m.type==='ready'){ready=true;callbacks.ready();}else if(m.type==='progress')callbacks.progress(m.progress);else if(m.type==='result'){busy=false;callbacks.result(m.id,m.text,m.final);dispatch();}else if(m.type==='error')fail('literal model unavailable — tap to retry or switch to words');};
  worker.onerror=()=>fail('literal model unavailable — tap to retry or switch to words');
  worker.postMessage({type:'load'});
  source=audio.createMediaStreamSource(stream);node=audio.createScriptProcessor(1024,1,1);gain=audio.createGain();gain.gain.value=0;source.connect(node);node.connect(gain);gain.connect(audio.destination);
  const resample=makeResampler(audio.sampleRate);
  node.onaudioprocess=e=>{if(closed||!ready)return;
   const raw=e.inputBuffer.getChannelData(0);callbacks.audio?.(raw,audio.sampleRate);const a=resample(raw);let sum=0;for(const v of a)sum+=v*v;const rms=Math.sqrt(sum/Math.max(1,a.length));
   const sound=rms>Math.max(.006,noise*3.2);if(!active&&!sound)noise=noise*.98+rms*.02;
   if(!active){if(!sound){pre.push(a);if(pre.length>Math.ceil(audio.sampleRate/1024*.16))pre.shift();if(lastWasActive){gap+=a.length;if(gap>=4800){lastWasActive=false;gap=0;callbacks.quiet();}}return;}gap=0;id++;active=true;clip=pre;pre=[];length=clip.reduce((n,b)=>n+b.length,0);if(!lastWasActive)callbacks.speech();lastWasActive=true;callbacks.begin(id);}
   clip.push(a);length+=a.length;if(sound){voiced+=a.length;silence=0;}else silence+=a.length;
   if(silence>=4800){finish();lastWasActive=false;callbacks.quiet();return;}
   if(length>=64000){finish();return;}
   if(length>=nextPartial&&voiced>=2400){nextPartial=length+9600;latest={type:'infer',id,final:false,samples:pack()};dispatch();}
  };
 };
 // Return cancellation immediately, including while browser permission is pending.
 setup().catch(()=>fail('literal microphone unavailable — tap to retry or switch to words'));
 return close;
}
