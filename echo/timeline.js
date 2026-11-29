/* ECHO English streaming presentation and recognition-result ledger. */
function createTimeline(){
 const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('en',{granularity:'grapheme'}):null;
 const split=s=>segmenter?Array.from(segmenter.segment(s),x=>x.segment):Array.from(s);
 let shown=[],target=[],phase='listen',due=Infinity,next=0,arrival=0,deadline=0;
 const snapshot=()=>({shown:shown.join(''),target:target.join(''),phase,due});
 function set(text,now){const incoming=split(text);if(text===target.join(''))return false;
  if(phase!=='write'||shown.length===target.length)arrival=now;
  target=incoming;phase='write';due=Infinity;deadline=Math.min(now+96,arrival+128);next=Math.min(next,now);return true;}
 function speak(now){if(phase==='erase'){target=shown.slice();phase='listen';}due=Infinity;next=Math.min(next,now);}
 function quiet(now){if(phase!=='erase')due=now+3000;}
 function clear(){shown=[];target=[];phase='listen';due=Infinity;next=arrival=deadline=0;}
 function step(now){if(now<next)return null;let prefix=0;while(prefix<shown.length&&prefix<target.length&&shown[prefix]===target[prefix])prefix++;
  if(phase==='erase'){if(!shown.length){phase='listen';due=Infinity;return null;}const removed=shown.pop();target=shown.slice();next=now+Math.max(32,58-Math.min(26,shown.length*.24));return{kind:'erase',value:shown.join(''),glyph:removed};}
  if(prefix<shown.length){
   let suffix=0;while(suffix<shown.length-prefix&&suffix<target.length-prefix&&shown[shown.length-1-suffix]===target[target.length-1-suffix])suffix++;
   const end=suffix?target.length:Math.min(target.length,shown.length);
   shown=target.slice(0,end);next=now+12;
   return{kind:'correct',value:shown.join(''),start:prefix,end:suffix?end-suffix:end};
  }
  if(shown.length<target.length){
   const remaining=target.length-shown.length,frames=Math.max(1,Math.ceil((deadline-now)/16));
   const n=Math.min(remaining,Math.max(1,Math.ceil(remaining/frames)));
   const glyph=target.slice(shown.length,shown.length+n).join('');shown.push(...target.slice(shown.length,shown.length+n));next=now+12;
   return{kind:'type',value:shown.join(''),glyph};
  }
  if(now>=due&&shown.length){phase='erase';next=now;return step(now);}
  phase='listen';return null;
 }
 return {set,speak,quiet,clear,step,snapshot};
}
function createLedger(){
 let entries=[],floor=0,count=0;
 function accept(results,index){const n=results.length;if(n<=floor)return null;entries.length=n;
  for(let i=Math.max(floor,index);i<n;i++){const r=results[i];entries[i]=r?.[0]?.transcript||'';}
  count=Math.max(count,n);
  return entries.slice(floor).filter(Boolean).map(s=>s.trim()).filter(Boolean).join(' ');
 }
 function discard(){floor=count;entries=[];}
 function reset(){entries=[];floor=count=0;}
 return{accept,discard,reset};
}
