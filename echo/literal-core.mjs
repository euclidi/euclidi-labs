/* English Gruut phoneme vocabulary, pinned source: onnx-community/wav2vec2-ljspeech-gruut-ONNX@263beb019ab71cb258a97a35b0e10db9a4ddb670. Apache-2.0. */
const phones=["|","aɪ","aʊ","b","d","d͡ʒ","eɪ","f","h","i","j","k","l","m","n","oʊ","p","s","t","t͡ʃ","u","v","w","z","æ","ð","ŋ","ɑ","ɔ","ɔɪ","ə","ɚ","ɛ","ɡ","ɪ","ɹ","ʃ","ʊ","ʌ","ʒ","θ","[UNK]","[PAD]","[BOS]","[EOS]"];
const spelling={"aɪ":"ai","aʊ":"ow","b":"b","d":"d","d͡ʒ":"j","eɪ":"ay","f":"f","h":"h","i":"ee","j":"y","k":"k","l":"l","m":"m","n":"n","oʊ":"o","p":"p","s":"s","t":"t","t͡ʃ":"ch","u":"oo","v":"v","w":"w","z":"z","æ":"a","ð":"th","ŋ":"ng","ɑ":"ah","ɔ":"aw","ɔɪ":"oy","ə":"uh","ɚ":"er","ɛ":"eh","ɡ":"g","ɪ":"ih","ɹ":"r","ʃ":"sh","ʊ":"oo","ʌ":"uh","ʒ":"zh","θ":"th","|":" "};
const vowelRepeat={"aɪ":"i","aʊ":"w","eɪ":"y","i":"e","oʊ":"o","u":"o","æ":"a","ɑ":"a","ɔ":"w","ɔɪ":"y","ə":"h","ɚ":"r","ɛ":"e","ɪ":"i","ʊ":"o","ʌ":"u","m":"m","n":"n","s":"s","z":"z","f":"f","v":"v"};
function phoneEvents(logits,steps,width){
 if(width!==phones.length||logits.length!==steps*width)throw Error('Unexpected phoneme model output dimensions');
 const events=[];let prev=-1;
 for(let i=0;i<steps;i++){let best=0;for(let j=1;j<width;j++)if(logits[i*width+j]>logits[i*width+best])best=j;
  if(best===prev){if(events.length&&events.at(-1).id===best)events.at(-1).end=i+1;}
  else if(best<41){events.push({id:best,start:i,end:i+1});}
  prev=best;
 }
 return events;
}
function renderPhones(events,samples,step=320){
 if(!events.length||!samples.length)return '';
 // Estimate voiced boundaries from the original waveform, not total padded clip duration.
 const bin=160,levels=[];let peak=0;
 for(let i=0;i<samples.length;i+=bin){let sum=0;const end=Math.min(i+bin,samples.length);for(let j=i;j<end;j++)sum+=samples[j]*samples[j];const rms=Math.sqrt(sum/(end-i));levels.push(rms);peak=Math.max(peak,rms);}
 const threshold=Math.max(.004,peak*.14),active=levels.map(x=>x>=threshold);
 const first=active.indexOf(true),last=active.lastIndexOf(true);if(first<0)return '';
 const voicedStart=first*bin/16000,voicedEnd=(last+1)*bin/16000;
 const centers=events.map(e=>(e.start+e.end)*.5*step/16000+.0125);
 let text='';
 for(let i=0;i<events.length;i++){
  const phone=phones[events[i].id],part=spelling[phone];if(part===undefined)continue;
  if(phone==='|'){if(text&&!text.endsWith(' '))text+=' ';continue;}
  const left=Math.max(voicedStart,i?(centers[i-1]+centers[i])/2:voicedStart);
  const right=Math.min(voicedEnd,i+1<events.length?(centers[i]+centers[i+1])/2:voicedEnd);
  let voiced=0;for(let k=Math.max(0,Math.floor(left*100));k<Math.min(active.length,Math.ceil(right*100));k++)if(active[k])voiced+=.01;
  const duration=Math.max(0,right-left),held=vowelRepeat[phone];
  const extra=held&&duration>.38&&voiced>=duration*.72?Math.min(24,Math.max(0,Math.round((voiced-.24)/.105))):0;
  // For digraphs such as "oo" expand the vowel, not the final letter of a diphthong spelling.
  if(extra&&phone==='ɑ')text+='a'.repeat(extra+1)+'h';
  else if(extra&&phone==='ə')text+='u'.repeat(extra+1)+'h';
  else if(extra&&phone==='ɛ')text+='e'.repeat(extra+1)+'h';
  else if(extra&&phone==='ɪ')text+='i'.repeat(extra+1)+'h';
  else text+=part+(extra?held.repeat(extra):'');
 }
 return text.trim();
}
function makeResampler(rate,target=16000){
 let total=0,phase=0,weight=0;
 return samples=>{const out=[];for(const s of samples){let remain=target;while(remain>0){const take=Math.min(rate-phase,remain);total+=s*take;weight+=take;phase+=take;remain-=take;if(phase>=rate){out.push(total/weight);phase=total=weight=0;}}}return Float32Array.from(out);};
}
export {phoneEvents,renderPhones,makeResampler};
