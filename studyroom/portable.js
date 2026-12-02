"use strict";
(()=>{
const magic="STUDYROOM-PACK-1\n",enc=new TextEncoder(),dec=new TextDecoder(),maxBytes=512*1024*1024,maxHeader=8*1024*1024;
let busy=false;
const say=t=>$("message").textContent=t;
function assert(ok,msg){if(!ok)throw Error(msg)}
function integer(n,lo,hi){return Number.isInteger(n)&&n>=lo&&n<=hi}
function safeMeta(m,layers,files){
 assert(m&&integer(m.w,64,4096)&&integer(m.h,64,4096),"Invalid artwork size");
 assert(Array.isArray(layers)&&integer(layers.length,1,8)&&integer(m.active,0,layers.length-1),"Invalid layers");
 assert(Array.isArray(m.refs)&&m.refs.length<=8&&Array.isArray(files)&&files.length===m.refs.length,"Invalid reference panels");
 assert(["0","1","2","4","5","6","8","custom"].includes(String(m.layout)),"Invalid layout");
 assert(m.customDesk&&integer(m.customDesk.count,1,8)&&integer(m.customDesk.cols,1,4)&&integer(m.customDesk.primary,1,2),"Invalid custom layout");
 assert(["study","slideshow","trace","paper","compare"].includes(m.practice),"Invalid practice mode");
 assert(m.settings&&typeof m.settings==="object","Invalid workspace settings");
 for(const [i,r] of m.refs.entries()){assert(r&&Array.isArray(files[i])&&integer(r.i,0,Math.max(0,files[i].length-1)),"Invalid reference index");assert([r.zoom,r.panX,r.panY,r.span,r.rows,r.interval].every(Number.isFinite),"Invalid reference view");assert(r.zoom>=1&&r.zoom<=5&&integer(r.span,1,2)&&integer(r.rows,1,3)&&r.interval>=0&&r.interval<=180,"Invalid reference settings")}
 for(const l of layers){assert(l&&typeof l.name==="string"&&typeof l.visible==="boolean"&&Number.isFinite(l.opacity)&&l.opacity>=0&&l.opacity<=1,"Invalid layer metadata")}
 // Restrict settings keys to actual supported controls; untrusted packages cannot target arbitrary IDs.
 const allowed=["minutes","visual","fps","quality","bitrate","traceX","traceY","traceScale","traceAngle","traceOpacity","pressureCurve","color","size","smooth","opacity"];
 m.settings=Object.fromEntries(Object.entries(m.settings).filter(([k,v])=>allowed.includes(k)&&typeof v==="string"));
 m.width=typeof m.width==="string"&&/^\d+(\.\d+)?%$/.test(m.width)?m.width:"";
 m.tracePanel=Math.max(0,Math.min(Math.max(0,m.refs.length-1),Number(m.tracePanel)||0));m.lightPanel=Math.max(0,Math.min(Math.max(0,m.refs.length-1),Number(m.lightPanel)||0));
 if(m.view){m.view={angle:Math.max(-180,Math.min(180,Number(m.view.angle)||0)),mirror:!!m.view.mirror,panX:Math.max(-10000,Math.min(10000,Number(m.view.panX)||0)),panY:Math.max(-10000,Math.min(10000,Number(m.view.panY)||0)),grid:["none","thirds","grid","symmetry"].includes(m.view.grid)?m.view.grid:"none",zoom:Math.max(.25,Math.min(2,Number(m.view.zoom)||1))}}
}
function pack(p){const blobs=[],add=b=>{assert(b instanceof Blob,"Missing file");blobs.push(b);return {bytes:b.size,type:b.type}};
 const layers=p.layers.map(({blob,...l})=>({...l,...add(blob)}));
 const files=p.files.map(row=>row.map(b=>({name:b.name,modified:b.lastModified,...add(b)})));
 const header=enc.encode(JSON.stringify({meta:p.meta,layers,files,at:p.at}));assert(header.length<=maxHeader,"Workspace index too large");
 const prefix=new Uint8Array(enc.encode(magic).length+4);prefix.set(enc.encode(magic));new DataView(prefix.buffer).setUint32(prefix.length-4,header.length,true);
 assert(prefix.length+header.length+blobs.reduce((n,b)=>n+b.size,0)<=maxBytes,"Workspace exceeds the 512 MiB portable file limit");
 return new Blob([prefix,header,...blobs],{type:"application/octet-stream"});
}
async function unpack(file){assert(file.size<=maxBytes,"Workspace exceeds the 512 MiB portable file limit");const n=enc.encode(magic).length;assert(file.size>=n+4,"Truncated workspace");
 const prefix=new Uint8Array(await file.slice(0,n+4).arrayBuffer());assert(dec.decode(prefix.slice(0,n))===magic,"Not a Studyroom workspace");
 const len=new DataView(prefix.buffer).getUint32(n,true);assert(len>0&&len<=maxHeader&&n+4+len<=file.size,"Invalid workspace index");
 const p=JSON.parse(await file.slice(n+4,n+4+len).text());safeMeta(p.meta,p.layers,p.files);let offset=n+4+len;
 function take(d,layer=false){assert(d&&integer(d.bytes,1,maxBytes)&&offset+d.bytes<=file.size,"Truncated asset");const type=layer?"image/png":String(d.type||"");assert(layer||/^image\/(png|jpeg|webp|gif|bmp|avif|x-ms-bmp)$/i.test(type)||!type&&/\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(d.name),"Unsupported reference type");const b=file.slice(offset,offset+d.bytes,type);offset+=d.bytes;return b}
 const layers=p.layers.map(({bytes,type,...l})=>({...l,blob:take({bytes,type},true)}));
 const files=p.files.map(row=>row.map(d=>new File([take(d)],String(d.name).slice(0,512),{type:d.type,lastModified:Number(d.modified)||0})));
 assert(offset===file.size,"Unexpected trailing data");
 return {meta:p.meta,layers,files,at:Number(p.at)||Date.now()};
}
const dbPromise=new Promise((res,rej)=>{const q=indexedDB.open("studyroom-named-v1",1);q.onupgradeneeded=()=>q.result.createObjectStore("sessions",{keyPath:"name"});q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});dbPromise.catch(()=>{});
async function transaction(mode,action){const db=await dbPromise;return new Promise((res,rej)=>{const tx=db.transaction("sessions",mode),r=action(tx.objectStore("sessions"));tx.oncomplete=()=>res(r?.result);tx.onabort=tx.onerror=()=>rej(tx.error||Error("Storage error"))})}
async function list(){return transaction("readonly",s=>s.getAll())}
async function render(){const root=$("namedList");root.replaceChildren();try{const rows=(await list()).sort((a,b)=>b.at-a.at);for(const r of rows){const item=document.createElement("div");item.className="named-row";const label=document.createElement("span");label.textContent=r.name+" · "+new Date(r.at).toLocaleString();const open=document.createElement("button");open.textContent="Open";open.onclick=async()=>{if(busy)return;busy=true;try{if(await window.studyroomSession.apply(r.workspace))$("namedDialog").close()}catch(e){$("namedStatus").textContent=e.message}finally{busy=false}};const del=document.createElement("button");del.textContent="Delete";del.onclick=async()=>{if(!confirm("Delete named session "+r.name+"?"))return;await transaction("readwrite",s=>s.delete(r.name));render()};item.append(label,open,del);root.append(item)}if(!rows.length)root.textContent="No named sessions yet."}catch{$("namedStatus").textContent="Named storage unavailable"}}
$("workSessions").onclick=()=>{$("workbenchDialog").close();$("namedDialog").showModal();render()};$("namedClose").onclick=()=>$("namedDialog").close();
$("namedSave").onclick=async()=>{if(busy)return;busy=true;try{const name=$("namedTitle").value.trim().slice(0,80);assert(name,"Enter a session name");const rows=await list(),exists=rows.some(r=>r.name===name);if(exists&&!confirm("Replace named session "+name+"?"))return;assert(exists||rows.length<20,"20 named sessions maximum; export or delete one first");const workspace=await window.studyroomSession.capture();await transaction("readwrite",s=>s.put({name,workspace,at:Date.now()}));$("namedStatus").textContent="Saved "+name;render()}catch(e){$("namedStatus").textContent=e.message}finally{busy=false}};
$("portableSave").onclick=async()=>{if(busy)return;busy=true;try{const p=await window.studyroomSession.capture();download(pack(p),"studyroom-workspace.studyroompack");$("workbenchDialog").close();say("Complete workspace exported")}catch(e){say(e.message);$("workbenchDialog").close()}finally{busy=false}};
$("portableOpen").onclick=()=>{$("workbenchDialog").close();$("portableFile").click()};
$("portableFile").onchange=async()=>{if(busy)return;const file=$("portableFile").files[0];if(!file)return;busy=true;try{const p=await unpack(file);if(await window.studyroomSession.apply(p))say("Complete workspace opened")}catch(e){say("Workspace not opened: "+e.message)}finally{busy=false;$("portableFile").value=""}};
})();