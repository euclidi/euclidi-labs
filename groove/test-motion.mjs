import assert from 'node:assert/strict';import {autoMap,nameMap,semantic,studyAt,wrap,needed} from './motion.mjs';
assert.equal(semantic('mixamorig:LeftUpLeg'),'leftUpperLeg');assert.equal(semantic('thigh_r'),'rightUpperLeg');assert.equal(semantic('calf_l'),'leftLowerLeg');assert.equal(semantic('pelvis'),'hips');assert.equal(semantic('Bone.001'),null);
assert.deepEqual(autoMap(['hips','pelvis']).ambiguous,['hips']);assert.equal(autoMap(['hips','pelvis']).slots.hips,undefined);
const a=['mixamorig:Hips','mixamorig:LeftUpLeg','mixamorig:LeftLeg','mixamorig:LeftFoot','mixamorig:RightUpLeg','mixamorig:RightLeg','mixamorig:RightFoot'];
const b=['pelvis','thigh_l','calf_l','foot_l','thigh_r','calf_r','foot_r'];assert.equal(nameMap(a,b).size,needed.length);assert.equal(nameMap(a,b).get(a[0]),'pelvis');
assert.equal(wrap(-.5,2),1.5);assert.equal(wrap(4,2),0);
for(const s of ['classic','side','low','standing','slow','exaggerated']){for(let t=0;t<2;t+=.01){const p=studyAt(t,120,s);assert.ok(Object.values(p).every(Number.isFinite));assert.ok(p.crouch>=0&&p.crouch<.4);}const x=studyAt(0,120,s),y=studyAt(2,120,s);for(const k in x)assert.ok(Math.abs(x[k]-y[k])<1e-9);}
console.log('PASS: semantic aliases, ambiguity, mapping, wrap, six finite periodic studies');