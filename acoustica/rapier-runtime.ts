
import RAPIER from '@dimforge/rapier3d-compat';
import type {RigidBody,World} from '@dimforge/rapier3d-compat';
type BodyConfig={x:number;y:number;r:number;homeX:number;homeY:number};
type Feature={bands:number[];level:number;hit:number;bass?:number};
type Pose={x:number;y:number;z:number;qx:number;qy:number;qz:number;qw:number};
const zero={x:0,y:0,z:0};
const stepSize=1/120;
export class RigidScene{
 private world:World;
 private bodies:RigidBody[]=[];
 private acc=0;
 private time=0;
 private mode:number;
 private config:BodyConfig[];
 constructor(id:number,config:BodyConfig[]){
  this.mode=id;this.config=config;
  this.world=new RAPIER.World({x:0,y:id===50||id===56?-9.81:id===52?-3.2:id===59?1.2:0,z:0});
  this.world.timestep=stepSize;
  const wall=(x:number,y:number,hx:number,hy:number)=>{
   this.world.createCollider(RAPIER.ColliderDesc.cuboid(hx,hy,.7).setTranslation(x,y,0).setRestitution(.64).setFriction(.42));
  };
  wall(0,-1.48,1.5,.055);wall(0,1.48,1.5,.055);wall(-1.48,0,.055,1.5);wall(1.48,0,.055,1.5);
  for(let i=0;i<config.length;i++){
   const c=config[i],l=.76+i%4*.13;
   const fixed=id===54&&[0,5,30,35].includes(i);
   const desc=(fixed?RAPIER.RigidBodyDesc.fixed():RAPIER.RigidBodyDesc.dynamic()).setTranslation(c.x,id===50?.96-l:c.y,0);
   if(!fixed){desc.setLinearDamping(id===54?.6:id===50?.14:.2).setAngularDamping(.16).setCcdEnabled(true);}
   const body=this.world.createRigidBody(desc);body.setEnabledTranslations(true,true,false,true);body.setEnabledRotations(false,false,true,true);
   const collider=id===56?RAPIER.ColliderDesc.cuboid(c.r*.325,.175,.06):RAPIER.ColliderDesc.ball(c.r);
   this.world.createCollider(collider.setDensity(3).setRestitution(id===56?.04:.71).setFriction(id===56?.72:.28),body);
   this.bodies.push(body);
   if(id===50){
    const anchor=this.world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(c.homeX,.96,0));
    this.world.createImpulseJoint(RAPIER.JointData.spherical(zero,{x:0,y:l,z:0}),anchor,body,true);
   }
  }
  if(id===54){
   for(let i=0;i<this.bodies.length;i++){
    for(const j of [i%6<5?i+1:-1,i+6<this.bodies.length?i+6:-1]){
     if(j>=0)this.world.createImpulseJoint(RAPIER.JointData.spring(.46,9,.6,zero,zero),this.bodies[i],this.bodies[j],true);
    }
   }
  }
 }
 step(dt:number,f:Feature,tx:number,ty:number,pressed:boolean):Pose[]{
  this.acc=Math.min(.055,this.acc+Math.max(0,Math.min(dt,.05)));
  while(this.acc>=stepSize){
   this.acc-=stepSize;this.time+=stepSize;
   for(let i=0;i<this.bodies.length;i++){
    const body=this.bodies[i],p=body.translation(),mass=body.mass(),dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy)+.025;
    if(!body.isDynamic())continue;
    body.resetForces(false);
    let ax=0,ay=0;
    if(this.mode===50){ax=Math.sin(this.time*(5+i*.45))*(f.bands[i%8]+(f.bass||0)*.4)*24;if(pressed&&d<.45)ax+=dx>0?18:-18;}
    else if(this.mode===51||this.mode===53){const gx=(pressed?tx:0)-p.x,gy=(pressed?ty:0)-p.y,dist=Math.hypot(gx,gy)+.14,k=this.mode===53&&i%2?-1:1;ax=gx*k*1.6/(dist*dist);ay=gy*k*1.6/(dist*dist);}
    else if(this.mode===54){ay=Math.sin(this.time*7+i*.43)*f.bands[i%8]*12;if(pressed&&d<.6){ax-=dx/d*(.6-d)*30;ay-=dy/d*(.6-d)*30;}}
    else if(this.mode===56){if((pressed&&d<.22)||(i===0&&f.hit>.36))body.applyImpulse({x:mass*.07,y:0,z:0},true);if(pressed&&d<.22)body.applyTorqueImpulse({x:0,y:0,z:-mass*.07},true);}
    else {ax=Math.sin(i*14+this.time*28)*(f.hit*14+(f.bass||0)*4);ay=f.hit*20+(f.bass||0)*5;if(pressed&&d<.65){ax-=dx/d*(.65-d)*35;ay-=dy/d*(.65-d)*35;}}
    body.addForce({x:mass*ax,y:mass*ay,z:0},true);
   }
   this.world.step();
  }
  return this.bodies.map(b=>{const p=b.translation(),q=b.rotation();return{x:p.x,y:p.y,z:p.z,qx:q.x,qy:q.y,qz:q.z,qw:q.w};});
 }
 dispose(){this.world.free();}
}
export async function initializeRapier(){await RAPIER.init();return RigidScene;}
