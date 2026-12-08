import {radial} from '../ginput/core.mjs';
const finite=v=>Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0;
export const defaultMap=()=>({axes:[0,1,2,3],signs:[1,1,1,1],buttons:[0,1,2,3],deadzone:.15});
export function readPads(nav=navigator){try{return Array.from(nav.getGamepads?.()||nav.webkitGetGamepads?.()||[]).filter(p=>p&&p.connected!==false)}catch{return []}}
export function choosePad(pads,slot=-1){return pads.find(p=>p.index===slot)||pads.find(p=>/gamesir/i.test(p.id))||pads[0]||null}
export function validMap(m,p){return !!(m&&m.axes?.length===4&&new Set(m.axes).size===4&&m.axes.every(i=>Number.isInteger(i)&&i>=0&&i<p.axes.length)&&m.signs?.length===4&&m.signs.every(s=>s===1||s===-1)&&m.buttons?.length===4&&m.buttons.every(i=>Number.isInteger(i)&&i>=0)&&Number.isFinite(m.deadzone)&&m.deadzone>=.05&&m.deadzone<=.45)}
export function input(p,m){if(!p)return {move:[0,0],look:[0,0],buttons:[false,false,false,false]};const map=m||defaultMap(),a=map.axes.map((i,k)=>finite(p.axes[i])*map.signs[k]);return {move:radial(a[0],a[1],map.deadzone),look:radial(a[2],a[3],map.deadzone),buttons:map.buttons.map(i=>!!(p.buttons[i]?.pressed||p.buttons[i]?.value>.65))}}
export function learnAxis(baseline,axes,used){let best=-1,delta=0;for(let i=0;i<axes.length;i++){if(used.includes(i))continue;const d=finite(axes[i])-finite(baseline[i]);if(Math.abs(d)>Math.abs(delta)){best=i;delta=d}}return Math.abs(delta)>.65?{axis:best,sign:delta>0?1:-1}:null}
