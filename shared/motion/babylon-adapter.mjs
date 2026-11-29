// Babylon linked-transform adapter for Euclidi Motion Core. No Babylon import: caller supplies namespace.
import {quatBetween,solveTwoBone} from './ik-core.mjs';
import {multiply,axisAngle} from './motion-core.mjs';
export function bindLinkedBones(B, skeletons) {
 const entries=new Map(),duplicates=new Set();
 for(const skeleton of skeletons)for(const bone of skeleton.bones){
  const node=bone.getTransformNode?.();if(!node)continue;
  if(entries.has(bone.name)&&entries.get(bone.name).node!==node){duplicates.add(bone.name);continue;}
  if(!node.rotationQuaternion)node.rotationQuaternion=B.Quaternion.FromEulerVector(node.rotation);
  const q=node.rotationQuaternion.clone();
  entries.set(bone.name,{node,rest:[q.x,q.y,q.z,q.w],set:v=>node.rotationQuaternion.copyFromFloats(...v)});
 }
 for(const name of duplicates)entries.delete(name);
 return {bindings:Object.fromEntries(entries),duplicates:[...duplicates]};
}
export function calibratedPose(angles,calibration){
 const pose={};
 for(const [semantic,values] of Object.entries(angles)){
  const binding=calibration[semantic];if(!binding)continue;
  if(pose[binding.node])throw Error('Duplicate calibrated target');
  let q=[0,0,0,1];for(let i=0;i<values.length;i++){if(!values[i])continue;if(!binding.axes[i])throw Error('Missing calibrated axis: '+semantic);q=multiply(q,axisAngle(binding.axes[i],values[i]));}
  pose[binding.node]=q;
 }return pose;
}
export function solveLinkedChain(B,root,mid,end,target,pole){
 if(mid.parent!==root||end.parent!==mid)throw Error('Choose three directly linked transform nodes');
 const pos=n=>{n.computeWorldMatrix(true);const p=n.getAbsolutePosition();return [p.x,p.y,p.z];};
 const subtract=(a,b)=>a.map((x,i)=>x-b[i]);
 function rotate(n,from,to){
  const q=B.Quaternion.FromArray(quatBetween(from,to));
  const parentRotation=B.Quaternion.Identity();
  if(n.parent){const scale=B.Vector3.One();n.parent.computeWorldMatrix(true).decompose(scale,parentRotation);if(Math.max(Math.abs(scale.x-scale.y),Math.abs(scale.x-scale.z))>1e-4||scale.x<=0)throw Error('IK requires positive uniform parent scale');}
  const inverse=parentRotation.clone().invert();
  n.rotationQuaternion.copyFrom(inverse.multiply(q).multiply(parentRotation).multiply(n.rotationQuaternion).normalize());
  n.computeWorldMatrix(true);
 }
 const a=pos(root),b=pos(mid),c=pos(end),solved=solveTwoBone(a,b,c,target,pole);
 rotate(root,subtract(b,a),subtract(solved.mid,a));
 const actualMid=pos(mid),actualEnd=pos(end);
 rotate(mid,subtract(actualEnd,actualMid),subtract(solved.end,actualMid));
 const p=pos(end);
 return {...solved,actualError:Math.hypot(...subtract(p,target)),actualEnd:p};
}
