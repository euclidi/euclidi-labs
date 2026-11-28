// Genuine Phaser runtime, with procedural pixel sprites and separately scoped game rules.
export const modes=['melee','racing','stealth','farming','fishing','construction','puzzle','climbing','inventory','crafting'];
let lib;const load=()=>lib??=new Promise((resolve,reject)=>{if(window.Phaser){resolve(window.Phaser);return}const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/phaser@3.90.0/dist/phaser.min.js';s.onload=()=>resolve(window.Phaser);s.onerror=()=>{lib=null;s.remove();reject(Error('Phaser dependency unavailable'))};document.head.append(s)});
export async function mount(host,{mode}){
 if(!modes.includes(mode))throw Error('Unsupported gameplay experiment');
 const P=await load(),W=640,H=384, input={left:false,right:false,up:false,down:false,action:false},touch=document.createElement('div');
 touch.style.cssText='position:absolute;bottom:6px;left:6px;right:6px;display:flex;justify-content:space-between;pointer-events:none;z-index:5';host.append(touch);
 const dpad=document.createElement('div');dpad.style.cssText='display:grid;grid-template-columns:repeat(3,38px);gap:2px;pointer-events:auto';touch.append(dpad);
 const mk=(name,label,parent)=>{const b=document.createElement('button');b.textContent=label;b.style.cssText='min-height:36px;padding:3px;touch-action:none;opacity:.85';b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);input[name]=true};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>input[name]=false;parent.append(b);return b};
 dpad.append(document.createElement('span'));mk('up','↑',dpad);dpad.append(document.createElement('span'));mk('left','←',dpad);mk('down','↓',dpad);mk('right','→',dpad);const ab=mk('action','ACTION',touch);ab.style.pointerEvents='auto';ab.style.alignSelf='end';
 let stage,game,info={},paused=false;
 const colors={grass:0x536f53,grass2:0x5d795a,soil:0x77563f,stone:0x9a9b90,water:0x477d92,wood:0x997050};
 class Exhibit extends P.Scene{
 create(){
  stage=this;this.g=this.add.graphics();this.ui=this.add.text(12,10,'',{fontFamily:'monospace',fontSize:12,color:'#f5f1da',backgroundColor:'#20282d',padding:{x:6,y:5}}).setDepth(99);
  this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,E');this.p={x:100,y:180,dir:1,faceY:0,hp:5};this.lastAction=false;this.clock=0;this.score=0;this.msg='';this.map=[];this.items=[];this.guards=[];this.cool=0;this.fish={state:'ready',timer:0};this.race={angle:0,speed:0,laps:0,checkpoint:0,elapsed:0};
  if(mode==='melee'){this.guards=Array.from({length:3},(_,i)=>({x:410+i*55,y:110+i*85,hp:3,cool:0}));this.msg='Approach and strike · avoid contact'}
  if(mode==='racing'){this.p.x=320;this.p.y=295;this.msg='Follow the oval counterclockwise · up throttle, down brake'}
  if(mode==='stealth'){this.guards=[{x:320,y:100,a:0},{x:460,y:245,a:Math.PI}];this.items=[{x:570,y:190}];this.msg='Avoid vision cones; retrieve the document and return'}
  if(mode==='farming'){this.map=Array.from({length:30},(_,i)=>({x:180+i%6*48,y:88+Math.floor(i/6)*48,state:0,t:0}));this.msg='Action: plant, water, harvest'}
  if(mode==='fishing'){this.p.x=210;this.msg='Cast from shore; reel when BITE appears'}
  if(mode==='construction'){this.msg='Action places / removes a timber block'}
  if(mode==='puzzle'){this.p.x=112;this.p.y=112;this.items=[{x:208,y:176},{x:304,y:240},{x:400,y:144}];this.map=[{x:464,y:176},{x:464,y:208},{x:464,y:240}];this.msg='Push all three crates onto brass plates'}
  if(mode==='climbing'){this.p.x=90;this.p.y=302;this.map=[{x:45,y:320,w:180},{x:180,y:245,w:145},{x:300,y:165,w:145},{x:430,y:85,w:160}];this.msg='Jump near ledges, then hold up to climb';this.p.vy=0;this.p.ground=true}
  if(mode==='inventory'||mode==='crafting'){this.items=Array.from({length:12},(_,i)=>({x:150+i%4*105,y:95+Math.floor(i/4)*90,type:['wood','stone','fiber'][i%3]}));this.bag={wood:0,stone:0,fiber:0,tools:0};this.msg=mode==='crafting'?'Collect material; action at workbench crafts tools':'Action near supplies picks up; action elsewhere drops'}
  this.input.on('pointerdown',p=>{if(p.y<320&&mode==='construction'){const x=Math.round(p.x/32)*32,y=Math.round(p.y/32)*32;this.place(x,y)}})
 }
 place(x,y){if(x<48||x>592||y<48||y>320)return;const i=this.map.findIndex(o=>o.x===x&&o.y===y);if(i<0)this.map.push({x,y});else this.map.splice(i,1)}
 dir(){const k=this.keys;return {x:Number(input.right||k.D.isDown||k.RIGHT.isDown)-Number(input.left||k.A.isDown||k.LEFT.isDown),y:Number(input.down||k.S.isDown||k.DOWN.isDown)-Number(input.up||k.W.isDown||k.UP.isDown)}}
 act(){const k=this.keys,a=input.action||k.SPACE.isDown||k.E.isDown,edge=a&&!this.lastAction;this.lastAction=a;return edge}
 player(g,x,y,dir=1,tint=0xe6b883){g.fillStyle(0x243234,.35);g.fillEllipse(x,y+10,25,10);g.fillStyle(0x303e48);g.fillRect(x-7,y-2,6,13);g.fillRect(x+2,y-2,6,13);g.fillStyle(tint);g.fillRect(x-9,y-13,18,15);g.fillStyle(0xe5bc91);g.fillRect(x-6,y-23,12,11);g.fillStyle(0x433d33);g.fillRect(x-7,y-24,14,4);g.fillStyle(0x282e32);g.fillRect(x+dir*3,y-19,2,2)}
 draw(){
 const g=this.g;g.clear();g.fillStyle(0x50674f);g.fillRect(0,0,W,H);
 for(let x=0;x<W;x+=32)for(let y=0;y<H;y+=32){g.fillStyle((x/32+y/32)%2?colors.grass:colors.grass2);g.fillRect(x,y,32,32);g.fillStyle(0x839178,.22);g.fillRect(x+4+(y%7),y+9,2,3);g.fillRect(x+20,y+24,2,3)}
 if(mode==='racing'){g.fillStyle(0x343b3c);g.fillEllipse(320,192,530,300);g.fillStyle(0x9b987e);g.fillEllipse(320,192,400,174);g.lineStyle(2,0xe4d4aa,.9);g.strokeEllipse(320,192,466,238);g.fillStyle(0xe6e1cd);for(let i=0;i<6;i++)g.fillRect(316+(i%2)*6,265+i*9,6,9);for(let i=0;i<8;i++){g.fillStyle(i%2?0xd2c2a9:0xa24e43);g.fillRect(60+i*7,192,6,8)}let a=this.race.angle,x=this.p.x,y=this.p.y;g.fillStyle(0x1b2429,.5);g.fillEllipse(x,y+4,31,17);const corners=[[-15,-8],[15,-8],[15,8],[-15,8]].map(([u,v])=>({x:x+u*Math.cos(a)-v*Math.sin(a),y:y+u*Math.sin(a)+v*Math.cos(a)}));g.fillStyle(0xc35a43);g.fillPoints(corners,true);g.fillStyle(0xa7cbd2);g.fillCircle(x+Math.cos(a)*3,y+Math.sin(a)*3,5);return}
 if(mode==='fishing'){g.fillStyle(0xc0a67a);g.fillRect(230,0,34,H);g.fillStyle(colors.water);g.fillRect(264,0,376,H);g.lineStyle(1,0xa7ccd0,.45);for(let i=0;i<35;i++){let x=280+(i*73)%340,y=(i*29+this.clock*12)%H;g.lineBetween(x,y,x+14+Math.sin(i)*6,y)}if(this.fish.state!=='ready'){g.lineStyle(1,0xd9e2cc);g.lineBetween(this.p.x+10,this.p.y-13,350,this.p.y);g.fillStyle(this.fish.state==='bite'?0xffcf69:0xbb513f);g.fillCircle(350,this.p.y,5)}}
 if(mode==='farming')for(const o of this.map){g.fillStyle(0x423b32);g.fillRoundedRect(o.x-20,o.y-20,40,40,3);g.fillStyle(o.state===2?0x554b43:colors.soil);g.fillRect(o.x-17,o.y-17,34,34);for(let i=0;i<3;i++){g.lineStyle(1,0xa08060,.45);g.lineBetween(o.x-15,o.y-12+i*12,o.x+15,o.y-12+i*12)}if(o.state){g.fillStyle(o.state===3?0xd4b66a:0x80a15a);g.fillRect(o.x-2,o.y-10,4,20);g.fillEllipse(o.x-6,o.y-5,10,5);g.fillEllipse(o.x+6,o.y-9,10,5)}}
 if(mode==='stealth'){g.fillStyle(0x353c3b);g.fillRect(250,40,20,120);g.fillRect(375,225,20,115);for(const q of this.guards){g.fillStyle(0xd1b063,.22);g.beginPath();g.moveTo(q.x,q.y);g.arc(q.x,q.y,125,q.a-.5,q.a+.5);g.closePath();g.fillPath()}}
 if(mode==='construction'||mode==='puzzle'){for(const o of this.map){g.fillStyle(mode==='puzzle'?0xb3a56b:0x725238);g.fillRect(o.x-15,o.y-15,30,30);g.lineStyle(2,0xd0a878);g.strokeRect(o.x-13,o.y-13,26,26)}}
 if(mode==='climbing'){g.fillStyle(0x6b7474);for(const o of this.map){g.fillRect(o.x,o.y,o.w,14);g.fillStyle(0xc3c2a8);g.fillRect(o.x,o.y,o.w,4);g.fillStyle(0x6b7474)}}
 if(mode==='crafting'){g.fillStyle(0x584539);g.fillRect(505,145,80,55);g.fillStyle(0xbe9b69);g.fillRect(505,145,80,10)}
 for(const o of this.items){g.fillStyle(o.type==='stone'?0xb8b7ae:o.type==='fiber'?0xb7c18a:0xb98d5e);g.fillRect(o.x-11,o.y-9,22,18);g.lineStyle(1,0x5e5143);g.strokeRect(o.x-11,o.y-9,22,18)}
 for(const q of this.guards){if(q.hp===0)continue;this.player(g,q.x,q.y,-1,0xa45e51);if(q.hp){g.fillStyle(0x593d3b);g.fillRect(q.x-10,q.y-30,20,3);g.fillStyle(0xc8aa7a);g.fillRect(q.x-10,q.y-30,q.hp/3*20,3)}}
 this.player(g,this.p.x,this.p.y,this.p.dir);if(mode==='melee'&&this.cool>.23){g.lineStyle(5,0xe2d9bd);g.lineBetween(this.p.x,this.p.y-10,this.p.x+this.p.dir*35,this.p.y+4)}
 }
 update(time,delta){
 const dt=Math.min(delta/1000,.05),p=this.p,d=this.dir(),act=this.act();this.clock+=dt;this.cool=Math.max(0,this.cool-dt);if(d.x)p.dir=Math.sign(d.x);
 if(mode==='racing'){const r=this.race;r.elapsed+=dt;r.speed=P.Math.Clamp(r.speed+(d.y<0?140:d.y>0?-210:-45)*dt,0,155);r.angle+=d.x*2.3*dt*(.3+r.speed/155);p.x+=Math.cos(r.angle)*r.speed*dt;p.y+=Math.sin(r.angle)*r.speed*dt;const x=p.x-320,y=p.y-192,outer=x*x/(265*265)+y*y/(150*150),inner=x*x/(200*200)+y*y/(87*87);if(outer>1||inner<1){r.speed*=.93}p.x=P.Math.Clamp(p.x,25,615);p.y=P.Math.Clamp(p.y,28,350);if(x>170&&Math.abs(y)<90&&r.checkpoint===0)r.checkpoint=1;if(y<-75&&r.checkpoint===1)r.checkpoint=2;if(x<-170&&r.checkpoint===2)r.checkpoint=3;if(y>75&&r.checkpoint===3){r.laps++;r.checkpoint=0}this.info='Laps '+r.laps+' / speed '+Math.round(r.speed)+' / '+r.elapsed.toFixed(1)+'s'}
 else if(mode==='climbing'){p.x=P.Math.Clamp(p.x+d.x*125*dt,18,620);if(act&&p.ground){p.vy=-245;p.ground=false}p.vy+=510*dt;const old=p.y;p.y+=p.vy*dt;p.ground=false;for(const l of this.map){if(p.x>l.x-8&&p.x<l.x+l.w+8){if(old<=l.y&&p.y>=l.y&&p.vy>=0){p.y=l.y;p.vy=0;p.ground=true}if(d.y<0&&p.y>l.y&&p.y-l.y<35){p.y=l.y;p.vy=0;p.ground=true}}}if(p.y>350){p.y=320;p.x=90;p.vy=0}this.score=Math.max(this.score,Math.round(320-p.y))}
 else{
 let nx=P.Math.Clamp(p.x+d.x*115*dt,22,618),ny=P.Math.Clamp(p.y+d.y*115*dt,36,345);
 if(mode==='fishing')nx=Math.min(nx,225);
 if(mode==='puzzle'){for(const o of this.items){if(Math.hypot(nx-o.x,ny-o.y)<24){const ox=o.x+d.x*95*dt,oy=o.y+d.y*95*dt;if(ox>32&&ox<608&&oy>40&&oy<345&&!this.items.some(b=>b!==o&&Math.hypot(b.x-ox,b.y-oy)<28)){o.x=ox;o.y=oy}else{nx=p.x;ny=p.y}}}}
 if(mode==='stealth'&&((nx>235&&nx<280&&ny<170)||(nx>360&&nx<405&&ny>213))){nx=p.x;ny=p.y}
 p.x=nx;p.y=ny;
 if(mode==='melee'){if(act&&!this.cool){this.cool=.42;for(const q of this.guards){if(q.hp>0&&Math.hypot(q.x-p.x,q.y-p.y)<52&&Math.sign(q.x-p.x)===p.dir){q.hp--;q.x+=p.dir*20;if(!q.hp)this.score++}}}for(const q of this.guards){if(!q.hp)continue;const dx=p.x-q.x,dy=p.y-q.y,l=Math.hypot(dx,dy);q.cool-=dt;if(l>26){q.x+=dx/l*32*dt;q.y+=dy/l*32*dt}else if(q.cool<=0){q.cool=1.2;p.hp=Math.max(0,p.hp-1)}}if(!p.hp){this.msg='Defeated — reset to retry';p.x=70;p.y=70;this.guards.forEach(q=>q.cool=9999)}this.info='Health '+p.hp+' / defeated '+this.score+'/3'}
 if(mode==='stealth'){for(const q of this.guards){q.a+=dt*.75;const a=Math.atan2(p.y-q.y,p.x-q.x),err=Math.atan2(Math.sin(a-q.a),Math.cos(a-q.a));if(Math.hypot(p.x-q.x,p.y-q.y)<125&&Math.abs(err)<.5){p.x=100;p.y=180;this.msg='Detected — returned to entrance'}}if(this.items.length&&Math.hypot(p.x-570,p.y-190)<24){this.items=[];this.msg='Document secured. Return to entrance'}if(!this.items.length&&p.x<105)this.score=1}
 if(mode==='farming'){for(const o of this.map){if(o.state===2&&(o.t+=dt)>5)o.state=3;if(act&&Math.hypot(o.x-p.x,o.y-p.y)<29){if(o.state===3){this.score++;o.state=0;o.t=0}else if(o.state<2)o.state++}}this.info='Harvested '+this.score}
 if(mode==='fishing'){const f=this.fish;if(f.state==='waiting'&&(f.timer-=dt)<=0){f.state='bite';f.timer=1.3}if(f.state==='bite'&&(f.timer-=dt)<=0){f.state='ready';this.msg='Fish escaped'}if(act){if(f.state==='ready'){f.state='waiting';f.timer=1.6+Math.random()*3;this.msg='Waiting for a bite'}else if(f.state==='bite'){this.score++;f.state='ready';this.msg='Caught a fish'}else{f.state='ready';this.msg='Too early'}}this.info='Catch '+this.score+' / '+f.state.toUpperCase()}
 if(mode==='construction'&&act)this.place(Math.round((p.x+p.dir*32)/32)*32,Math.round(p.y/32)*32);
 if(mode==='puzzle')this.score=this.map.filter(o=>this.items.some(i=>Math.hypot(i.x-o.x,i.y-o.y)<13)).length;
 if(mode==='inventory'||mode==='crafting'){if(act){const i=this.items.findIndex(o=>Math.hypot(o.x-p.x,o.y-p.y)<27);if(i>=0){const o=this.items.splice(i,1)[0];this.bag[o.type]++}else if(mode==='crafting'&&Math.hypot(p.x-545,p.y-170)<55&&this.bag.wood>=1&&this.bag.stone>=1&&this.bag.fiber>=1){this.bag.wood--;this.bag.stone--;this.bag.fiber--;this.bag.tools++;this.msg='Tool crafted'}else if(mode==='inventory'){const type=['wood','stone','fiber'].find(k=>this.bag[k]>0);if(type){this.bag[type]--;this.items.push({x:p.x+p.dir*30,y:p.y,type})}}}this.info=Object.entries(this.bag).map(([k,v])=>k+' '+v).join(' · ')}
 }
 this.draw();this.ui.setText(this.msg+'\n'+(this.info||('Progress '+this.score)));info={fps:Math.round(game?.loop.actualFps||0),progress:this.score,mode};
 }
 }
 game=new P.Game({type:P.AUTO,parent:host,width:W,height:H,pixelArt:true,backgroundColor:'#334239',scale:{mode:P.Scale.FIT,autoCenter:P.Scale.CENTER_BOTH},scene:Exhibit});
 return{help:'Phaser 3 · arrows/WASD, Space/E or touch pad · isolated procedural game rules',metrics:()=>info,pause(v){paused=v;if(v)game.scene.pause();else game.scene.resume()},dispose(){touch.remove();game.destroy(true)}};
}
