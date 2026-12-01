import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const DB='equine-facility-local-v1', STORE='references', KEY='reference-glb';
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>req.result.createObjectStore(STORE);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function access(mode,fn){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,mode),r=fn(tx.objectStore(STORE));let value;r.onsuccess=()=>value=r.result;tx.oncomplete=()=>{db.close();resolve(value)};tx.onerror=tx.onabort=()=>{db.close();reject(tx.error||r.error)}})}
export function validateGLB(buffer){
 if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<20||buffer.byteLength>64*1024*1024)throw Error('Choose a self-contained GLB under 64 MB.');
 const d=new DataView(buffer);if(d.getUint32(0,true)!==0x46546c67||d.getUint32(4,true)!==2||d.getUint32(8,true)!==buffer.byteLength)throw Error('Invalid GLB v2 header.');
 const n=d.getUint32(12,true);if(d.getUint32(16,true)!==0x4e4f534a||n>buffer.byteLength-20)throw Error('Missing GLB JSON.');
 const j=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,n)));
 if(!(j.meshes?.length))throw Error('File contains no geometry.');
 if([...j.buffers||[],...j.images||[]].some(x=>x.uri&&!x.uri.startsWith('data:')))throw Error('External resources are not allowed; export embedded textures.');
 return {meshes:j.meshes.length,images:j.images?.length||0};
}
export function setupReference({parent,register,remove,refresh,focus,onState}){
 const input=document.getElementById('referenceFile'),status=document.getElementById('referenceStatus'),clear=document.getElementById('clearReference'),inspect=document.getElementById('inspectReference');
 const loader=new GLTFLoader();let active=null,seq=0,state={loaded:false,meshes:0,images:0,persisted:false};
 function publish(msg){status.textContent=msg;inspect.disabled=!active;clear.disabled=!active;onState({...state})}
 function drop(){if(active){remove('private-reference');parent.remove(active);active.traverse(o=>{if(o.isMesh){o.geometry?.dispose();for(const m of [].concat(o.material||[])){m.dispose?.()}}});active=null}state={loaded:false,meshes:0,images:0,persisted:false};refresh()}
 async function load(buffer,persist,token){
  const meta=validateGLB(buffer);const gltf=await loader.parseAsync(buffer,'');if(token!==seq)return;
  const root=gltf.scene;root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(root),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());const longest=Math.max(size.x,size.y,size.z);
  if(!Number.isFinite(longest)||longest<=0)throw Error('Model bounds are invalid.');
  const holder=new T.Group(),fit=.62/longest;root.scale.multiplyScalar(fit);root.position.sub(new T.Vector3(center.x,b.min.y,center.z).multiplyScalar(fit));holder.add(root);
  holder.position.set(-6.65,.97,-.51);
  drop();parent.add(holder);active=holder;register('private-reference','Private anatomical reference','Source materials',holder,{source:'Locally selected GLB; display scale only',validation:'Anatomy and dimensions not clinically validated',referenceOnly:true});refresh();
  state={loaded:true,...meta,persisted:false};
  if(persist){try{await access('readwrite',s=>s.put(buffer,KEY));if(token===seq)state.persisted=true}catch{if(token===seq)state.persisted=false}}else state.persisted=true;
  if(token===seq)publish('Loaded '+meta.meshes+' mesh(es), '+meta.images+' embedded image(s). '+(state.persisted?'Saved on this browser.':'Session only: browser storage unavailable.'));
 }
 input.onchange=async()=>{const file=input.files?.[0];if(!file)return;const token=++seq;publish('Reading private reference…');try{await load(await file.arrayBuffer(),true,token)}catch(e){if(token===seq)publish('Not loaded: '+e.message)}finally{input.value=''}};
 inspect.onclick=()=>{if(active)focus('private-reference')};
 clear.onclick=async()=>{++seq;drop();try{await access('readwrite',s=>s.delete(KEY));publish('Private reference removed from this browser.')}catch(e){publish('Removed from view; stored reference could not be deleted.')}};
 (async()=>{const token=seq;try{const buffer=await access('readonly',s=>s.get(KEY));if(buffer&&token===seq)await load(buffer,false,token);else if(token===seq)publish('No private reference selected.')}catch(e){if(token===seq)publish('No stored reference available.')}})();
}
