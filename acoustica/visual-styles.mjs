export const layouts=['Original','Mirror','Fourfold','Kaleidoscope','Triptych','Mosaic','Orbit','Wide cinema'];
export const finishes=['Original','Neon bloom','Thermal','Chrome','Glass','CRT','Pixel','Ink','Hologram','Soft focus','High contrast','Prismatic','Duotone'];
export const colors=['Original','Rainbow','Fire','Ice','Cyberpunk','Aurora','Sunset','Pastel','Forest','Ocean','Gold','Monochrome','Vaporwave','Ultraviolet','Candy','Electric blue','Custom'];
export const motions=['Natural','Flow','Burst','Still','Punchy','Drift','Surge','Glitch'];
export const bars=['Original','Classic columns','Capsules','LED segments','Hairline strips','Mirror columns','Center out','Peak dots','Radial spokes','Circular capsules','Perspective towers','Spectrum tunnel','Split stereo','Floating islands','Stacked cells','Mountain profile','Bass pillars'];
export const isBar=id=>[60,61,62,63,64,65,66,40,41,46,47,49].includes(id);
export const defaults={layout:0,finish:0,color:0,bar:0,form:0,motion:'Natural'};
export const packs=[
 ['Original',0,0,0,0,'Natural'],['Rainbow club',0,1,1,1,'Punchy'],['Heatwave',0,2,2,3,'Surge'],['Neon arcade',0,1,4,4,'Burst'],['Liquid chrome',0,3,0,2,'Flow'],['Crystal glass',0,4,3,2,'Flow'],['Retro terminal',0,5,11,3,'Natural'],['Pixel arcade',0,6,12,14,'Punchy'],['Midnight ink',0,7,11,7,'Drift'],['Holographic',0,8,13,10,'Natural'],['Dreamscape',0,9,7,9,'Drift'],['Acid mirror',3,11,1,11,'Surge'],['Solar cinema',7,10,6,15,'Punchy'],['Oceanic',0,9,9,8,'Flow'],['Electric storm',1,1,15,16,'Burst'],['Vaporwave',2,5,12,5,'Glitch'],['Golden hour',0,3,10,6,'Drift'],['Candy pop',5,4,14,14,'Punchy'],['Aurora veil',4,8,5,9,'Flow'],['Dark forest',0,7,8,13,'Natural'],['Prism mosaic',5,11,1,12,'Surge'],['Blue steel',6,3,3,10,'Natural'],['Contrast',0,10,11,4,'Punchy'],['Spectrum orbit',6,1,1,8,'Natural']
].map(([name,layout,finish,color,bar,motion])=>({name,layout,finish,color,bar,motion}));
export function normalizeStyle(s={}){const idx=(v,a)=>Number.isInteger(v)&&v>=0&&v<a.length?v:0;return {layout:idx(s.layout,layouts),finish:idx(s.finish,finishes),color:idx(s.color,colors),bar:idx(s.bar,bars),form:idx(s.form,fieldForms),motion:motions.includes(s.motion)?s.motion:'Natural'};}
export function applyPack(config,index,id){Object.assign(config,normalizeStyle(packs[index]||packs[0]));if(!isBar(id))config.bar=0;const forms=formOptions(id);config.form=forms&&index>0?Math.min(forms.length-1,([0,0,5,3,2,3,1,5,4,7,2,6,4,7,3,1,2,5,7,1,6,4,3,8][index]||0)):0;return config;}
export function signature(config,id){const s=normalizeStyle(config);return [s.layout,s.finish,s.color,isBar(id)?s.bar:0,formOptions(id)?s.form:0,s.motion].join(':');}

export const waveForms=['Original','Twin trace','Filled ribbon','Oscillating dots','Circular trace','Spiral trace','Stacked traces','Stereo orbit','Segmented trace'];
export const pointForms=['Original','Stardust','Beads','Diamond sparks','Streaks','Grid clusters','Twisted body','Orbit rings','Hollow shell'];
export const fieldForms=['Original','Wide field','Vertical field','Folded field','Rotating field','Ripple lens','Elastic field','Drifting field','Depth tunnel'];
export const objectForms=['Original','Overhead','Oblique','Close study','Wide view'];
export function formOptions(id){if([42,43,44,67,68].includes(id))return waveForms;if(id===7||id>=10&&id<20)return pointForms;if(id===0||id>=50&&id<60&&id!==58)return objectForms;if(!isBar(id)&&id!==45&&id!==48&&id!==69)return fieldForms;return null;}
