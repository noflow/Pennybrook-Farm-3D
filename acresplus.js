'use strict';
// Farmstead movement, seasonal scenery and machinery. Distances are in world units.
const acresPlus=(()=>{
 const mountains=new T.MeshLambertMaterial({vertexColors:true,fog:false});
 const kit=farm.machinery,weather=farm.valleyWeather??={day:0,rain:0};
 function dawn(){
  if(weather.day===farm.day)return;
  const yesterday=farm.day>1&&rains(farm.day-1);
  weather.rain=clamp((yesterday?.32:0)+(forecast(farm.day)===2?.86:rains(farm.day)?.57:estate.drought(farm.day)?-.42:0),0,1);
  weather.day=farm.day
 }
 dawn();
 const lit=()=>kit.headlamps??(farm.minutes>=1080||farm.minutes<375||rains(farm.day));
 const road={gearbox:{m:{}},distanceDriven:0};
 function roadStep(dx,dz,dt){
  road.yaw=heading;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const [u,v]=steer(road,dt,dx*c+dz*s,dz*c-dx*s,false,false,6);
  heading=road.yaw;return [dt*u,dt*v]
 }
 function river(){
  if(!env.flow.water)return;
  const water=env.flow.water,delta=estate.drought(farm.day)?-.26:weather.rain*.154;
  if(water.userData.level===delta)return;
  water.userData.level=delta;
  const attr=water.geometry.attributes.position;
  for(let i=0;i<attr.count;i++){
   const z=attr.getZ(i);
   attr.setX(i,riverX(z)+(i%2?1:-1)*(1.72+delta+.06*Math.sin(z*2.6)))
  }
  attr.needsUpdate=true;water.position.y=delta*.024;riverWidth.value=1.72+delta;
  waterMat.color.setHex(delta<0?0x6aafb9:delta>.1?0x58a2b1:0x86d9ef)
 }
 // Steering in cab mode uses wheelbase and tyre angle. Outside, the stick
 // asks for a heading. Short taps and release braking remain precise.
 function steer(a,dt,dx,dz,cab,backing,top){
  const b=a.gearbox,m=b.m,heavy=m.usingCombine||a.tow||kit.tractorTier===3;
  const base=heavy?2.89:2.04,limit=heavy?.55:.65;
  const terrain=grip(a),traction=b.grip?1:1-.35*terrain;
  const input=Math.min(1,cab?Math.abs(dz):Math.hypot(dx,dz));
  const demand=input<.065?0:top*input,prev=b.velocity||0;
  const brake=demand<prev||b.backward!==backing;
  const rate=(brake?18:heavy?4.7:6.9)*traction;
  const next=prev+clamp((b.backward!==backing&&prev>.15?0:demand)-prev,-rate*dt,rate*dt);
  if(prev<=.15)b.backward=backing;
  b.velocity=b.stuck?0:next;
  const sign=b.backward?-1:1;
  let want=0;
  if(cab)want=-dx*limit;
  else if(input>.065){
   const delta=Math.atan2(dx,dz)-a.yaw;
   want=clamp(Math.atan2(Math.sin(delta),Math.cos(delta))*1.45,-limit,limit)
  }
  b.steer=mix(b.steer||0,want,1-Math.exp(-dt*10));
  const assist=!cab&&input>.065?Math.max(0,1-b.velocity/4)*1.8:0;
  a.yaw+=sign*(b.velocity/base+assist)*Math.tan(b.steer)*traction*dt;
  if(!cab&&input>.065&&Math.cos(a.yaw-Math.atan2(dx,dz))<.4)b.velocity=Math.min(b.velocity,1.25);
  const travel=b.velocity*sign;
  return [Math.sin(a.yaw)*travel,Math.cos(a.yaw)*travel]
 }
 function suspension(a,hub,speed,dt){
  hub.userData.springY??=hub.position.y;
  const t=a.distanceDriven||0;
  const motion=quietMotion.matches?0:Math.min(1,speed*.35);
  const rise=Math.sin(t*2.7+hub.position.z*2.1+hub.position.x)*motion*(.021+.048*grip(a));
  hub.position.y=mix(hub.position.y,hub.userData.springY+rise,1-Math.exp(-dt*13))
 }
 function grip(a){
  if(a===road)return 0;
  const p=a.p,w=weather.rain*(farm.steward?.tyres?.47:1);
  if(!w)return 0;
  const f=machinery.ownedFields().find(f=>p.z>=f.north&&p.z<=f.south&&Math.abs(p.x-f.x)<f.half);
  if(f)return south.drained(f.first)?0:w;
  for(const q of a.ruts||[])if(Math.abs(q.x-p.x)<q.rx&&Math.abs(q.z-p.z)<q.rz)return w;
  return 0
 }
 // Lightweight infill supplements the hand-modelled foreground plants.
 function crop(p,b,i){
  if(!b||!b.age)return false;
  const id=b.id,progress=Math.min(1,b.age/seeds[id].days),ripe=ready(b);
  const rand=brushSeed(845+13*(i%3)),low=horizon.h.quality===0;
  if(id===2){
   const count=low?4:6;
   for(let j=0;j<count;j++)for(let side of [-1,1]){
    const x=side*.456+.11*(rand()-.5),z=(j+.5)*4.6/count-2.3,h=(2.49+rand()*.42)*progress;
    const green=ripe?0x739330:0x4f932f;
    tube(p,green,x,.14+h/2,z,.028,.049,h,5);
    for(let v=0;v<(low?3:5);v++){
     const s=v%2?1:-1,leaf=box(p,v%2?green:0x91bc39,x+s*.202*progress,.14+h*(.27+v*.124),z,.61*progress,.046,.16*progress,s*.74);
     leaf.rotation.y=j*.82+side
    }
    if(progress>=.6){
     tube(p,0xe5b649,x,.22+h,z,.015,.037,.26,4);
     for(let s of [-1,1])box(p,ripe?0xffc547:0xb5cf54,x+s*.09,.14+h*.62,z,.129,.394,.15,s*-.34);
     if(ripe)box(p,0xffe39d,x+.147,.35+h*.62,z,.056,.126,.056,-.26)
    }
   }
   return true
  }
  if(![7,13,14].includes(id)&&progress>.42&&!ripe&&[1,4,5,8,9,10,12,15,20].includes(id)){
   for(let j=0;j<6;j++){
    const x=(j%2?1:-1)*.37,z=-1.5+Math.floor(j/2)*1.5,y=.59+rand()*.44;
    box(p,0x54883e,x,y/2,z,.024,y,.024);
    for(let v=0;v<4;v++)gem(p,id===4?0xfff6e3:0xffc132,x+.07*Math.cos(v*pi/2),y,z+.07*Math.sin(v*pi/2),.082,.051,.079)
   }
  }
  return false
 }
 function scenery(a,g,season){
  const random=brushSeed(8182),winter=season===3;
  const rail=0xb9844e,light=0xf4db9c;
  // Keep the distant ridgelines readable beyond the normal detail fog.
  const ridge=group(a.scene);
  for(let i=0;i<26;i++){
   const side=i%2?-1:1,x=19+side*(104+random()*11),z=-64+Math.floor(i/2)*20;
   const h=24+random()*26;
   tube(ridge,i%3?0x839eae:0x90b2af,x,h*.42,z,1,22,h,7);
   tube(ridge,winter?0xf3fcff:0xd0e4e9,x,h*.811,z,.72,6.52,h*.25,7);
   oval(g,winter?0xc9dfde:0x709a65,x-side*15,-1,z,30,10+random()*9,27,11)
  }
  bake(ridge,false,mountains);
  a.ridge=ridge;
  for(const dir of [-1,1]){
   const x=dir===1?89:-50;
   for(let j=0;j<85;j++){
    const z=j*2.14-14,X=x+Math.sin(z*.094)*.64;
    if(j%2===0){
     box(g,rail,X,.68,z,.19,1.35,.2);box(g,light,X,1.36,z,.23,.12,.23);
     for(let y of [.48,1.08])box(g,light,X,y,z+2.14,.107,.135,4.45).rotation.y=.059*Math.cos(z*.094)
    }
    box(g,0x956342,X-dir*1.1,.026,z,1.49,.09,2.17);
    box(g,winter?0xcde7ea:weather.rain?0x57a9b4:0xa98853,X-dir*1.1,.079,z,1.08,.029,2.18);
    if(!winter)for(let k=0;k<3;k++){
     const at=X+random()*.64,top=.28+random()*.39;
     box(g,0x629833,at,top/2,z+k*.34,.05,top,.051);
     gem(g,[0xffeeaa,0xffb728,0xf5949b][j%3],at,top,z+k*.34,.23,.14,.23)
    }
   }
  }
  // Winding gravel headland path.
  for(let j=0;j<62;j++){
   const x=-37+j*1.87,z=85.6+2.6*Math.sin(j*.194);
   for(const side of [-1,1])oval(g,0xdbc495,x,.028,z+.71*side,3.72,.11,2.28,9);
   for(let k=0;k<3;k++)gem(g,k?0xb59468:0xd3b87b,x+random(),.06,z+random()*2-.9,.27,.05,.16)
  }

 }
 function mount(a){
  valleyWorks.mount(a);
  const g=group(a.scene),r=brushSeed(6734),mist=weather.rain,ice=estate.d.snow;
  a.ruts=[];
  for(let i=0;i<35;i++){
   const x=r()*114-33,z=[-22.8,12.4,47,83,124][i%5]+(r()-.5)*2.2;
   if(mist){
    const rx=1.32+mist*r()*2.92,rz=.78+r()*.91;
    a.ruts.push({x,z,rx,rz});
    oval(g,0x936444,x,.052,z,rx*2,.064,rz*2,10);
    oval(g,0x80babc,x,.091,z,rx*1.63,.053,rz*1.45,10);
    oval(g,0xc1dfda,x,.123,z-.19,rx*.78,.014,.11)
   }else if(ice)oval(g,0xeafafa,x,.074,z+3,4,ice*.27,1.73);
   else if(estate.drought(farm.day))for(let j=0;j<4;j++)box(g,0xaf793f,x+.39*j,.078,z+Math.sin(j)*.18,.51,.03,.059).rotation.y=.38*Math.cos(j)
  }
  if(g.children.length)county.batch(a,g);
  const rain=rains(farm.day),snow=forecast(farm.day)===3;
  if(!quietMotion.matches&&(rain||snow)){
   const count=horizon.h.quality?270:95,geo=new T.BufferGeometry();
   const buffer=new Float32Array(count*3);
   for(let j=0;j<count*3;j+=3){buffer[j]=r()*42-21;buffer[j+1]=r()*17;buffer[j+2]=r()*42-21}
   geo.setAttribute('position',new T.BufferAttribute(buffer,3));
   const drops=a.precip=new T.Points(geo,new T.PointsMaterial({size:snow?.144:.089,color:snow?0xffffff:0xc2eaff,transparent:true,opacity:snow?.93:.72,depthWrite:false}));
   drops.userData.snow=snow;a.scene.add(drops)
  }
 }
 function tick(a,dt,speed){
  valleyWorks.field(a,dt);
  a.distanceDriven=(a.distanceDriven||0)+speed*dt;
  const p=a.precip;if(!p)return;
  p.position.set(a.p.x,0,a.p.z);
  const attr=p.geometry.attributes.position,snow=p.userData.snow;
  for(let i=0;i<attr.count;i++){
   let y=attr.getY(i)-dt*(snow?1.43:13.2);
   attr.setY(i,y<0?y+17:y);
   const x=attr.getX(i)+dt*(snow?Math.sin(a.time+i):1.6);
   attr.setX(i,x>21?x-42:x< -21?x+42:x)
  }
  attr.needsUpdate=true
 }
 function clear(a){
  valleyWorks.clear(a);
  if(a.precip){a.precip.geometry.dispose();a.precip.material.dispose()}
 }
 return {dawn,lit,road,roadStep,river,grip,steer,suspension,crop,scenery,mount,tick,clear,weather}
})();
