import {DrivenPlate,plateField} from './driven-plate.mjs';
let solver=null,gen=null,expected=null,last=0,gaps=0;
self.onmessage=({data:m})=>{
 if(m.type==='reset'){solver=null;gen=null;expected=null;last=0;gaps=0;return;}
 if(m.type!=='pcm')return;
 if(!solver||gen!==m.gen||solver.rate!==m.rate||solver.channels!==m.channels){solver=new DrivenPlate(m.rate,m.channels);gen=m.gen;expected=m.frame;last=0;gaps=0;}
 if(m.frame!==expected){gaps+=Math.max(0,m.frame-expected);solver=new DrivenPlate(m.rate,m.channels);last=0;}
 solver.feed(m.l,m.r);expected=m.frame+m.l.length;
 if(solver.frames-last>=m.rate/30){last=solver.frames;const s=solver.snapshot(),field=plateField(s,33);self.postMessage({type:'field',gen,frame:expected,gaps,frames:s.frames,inputRms:s.inputRms,displacementRms:s.displacementRms,modeCount:s.modes.length,...field},[field.height.buffer,field.energy.buffer]);}
 else self.postMessage({type:'ack',gen});
};
