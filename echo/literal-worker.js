// Direct CTC phoneme inference; no tokenizer, word decoder or dictionary.
import {AutoModelForCTC,AutoFeatureExtractor,env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
import {phoneEvents,renderPhones} from './literal-core.mjs?v=0.5.0';
env.allowLocalModels=false;env.useBrowserCache=true;env.backends.onnx.wasm.numThreads=1;
const id='onnx-community/wav2vec2-ljspeech-gruut-ONNX',revision='263beb019ab71cb258a97a35b0e10db9a4ddb670';
let model,extractor;
self.onmessage=async({data:m})=>{try{
 if(m.type==='load'){
  const progress_callback=p=>{if(p.status==='progress')self.postMessage({type:'progress',progress:p.progress});};
  [model,extractor]=await Promise.all([AutoModelForCTC.from_pretrained(id,{revision,device:'wasm',dtype:'q4',progress_callback}),AutoFeatureExtractor.from_pretrained(id,{revision})]);
  self.postMessage({type:'ready'});return;
 }
 if(m.type==='infer'&&model){
  const input=await extractor(m.samples);
  const result=await model({input_values:input.input_values});
  const logits=result.logits,[batch,steps,width]=logits.dims;
  if(batch!==1)throw Error('Unexpected batch');
  const text=renderPhones(phoneEvents(logits.data,steps,width),m.samples);
  self.postMessage({type:'result',id:m.id,final:m.final,text});
 }
}catch(e){self.postMessage({type:'error',message:String(e.message||e)});}};
