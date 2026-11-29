// Explicit language identification: Transformers.js 3.8.1 otherwise defaults null language to English.
import {pipeline,env,Tensor} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
import {rankLanguages} from './language-core.mjs?v=0.3.0';
env.allowLocalModels=false;env.useBrowserCache=true;env.backends.onnx.wasm.numThreads=1;
let transcriber,langMap,startId;
self.onmessage=async({data:m})=>{try{
 if(m.type==='load'){
  transcriber=await pipeline('automatic-speech-recognition','Xenova/whisper-tiny',{device:'wasm',dtype:'q8',progress_callback:p=>{if(p.status==='progress')self.postMessage({type:'progress',progress:p.progress});}});
  const config=transcriber.model.generation_config;
  langMap=config?.lang_to_id;startId=config?.decoder_start_token_id??transcriber.model.config.decoder_start_token_id;
  if(!langMap||!Number.isInteger(startId))throw Error('Multilingual language-token map missing');
  self.postMessage({type:'ready'});
 }
 if(m.type==='transcribe'&&transcriber){
  const {input_features}=await transcriber.processor(m.samples);
  const decoder_input_ids=new Tensor('int64',BigInt64Array.of(BigInt(startId)),[1,1]);
  const output=await transcriber.model({input_features,decoder_input_ids});
  const logits=output.logits.data;
  const detected=rankLanguages(logits,langMap);
  // Independent language decision for every clip; no prior-language forcing or translation.
  const generated=await transcriber.model.generate({input_features,language:detected.language,task:'transcribe',return_timestamps:false,max_new_tokens:96});
  const text=transcriber.tokenizer.batch_decode(generated,{skip_special_tokens:true})[0]||'';
  self.postMessage({type:'result',text,...detected});
 }
}catch(e){self.postMessage({type:'error',message:String(e.message||e)});}};
