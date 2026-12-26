'use strict';
const yards=(()=>{
 const {d,K}=croft;
 const gold=0xf6b635,dark=0x253746,teal=0x208273,light=0xffedc0,red=0xd24b36;
 const batch=(g)=>{bake(g,false);g.children[0].userData.croft=true;return g};
 function rig(scene,tool,colour){
  const root=group(scene),g=group(root),wheels=[],harvester=tool==='header',cart=tool==='wagon',truck=tool==='truck';
  const paint=colour||teal;
  box(g,dark,0,.64,0,1.72,.46,3.44);
  box(g,paint,0,1.27,.86,1.51,.89,1.99);
  box(g,dark,0,1.18,1.89,1.26,.49,.12);
  for(const s of [-1,1]){
   box(g,light,s*.56,1.53,1.9,.31,.24,.16);
   for(const z of [-1.28,.25])box(g,dark,s*.84,2.11,z,.11,1.8,.11);
   box(g,paint,s*.92,1.72,-.96,.69,.12,1.57);
   for(const z of [1.16,-1.07,...(cart||truck?[-4.1,-5.43]:[])]){
    const r=z>0?.51:z< -2?.55:.8,x=s*(z< -2?1.12:1.04);
    const hub=group(root,x,r,z);
    rod(hub,0x252634,[-.28,0,0],[.28,0,0],r,14);
    rod(hub,gold,[-.31,0,0],[.31,0,0],r*.58,14);
    for(let j=0;j<10;j++){
     const theta=j*tau/10;
     box(hub,0x394146,0,r*Math.cos(theta),r*Math.sin(theta),.57,.09,.17).rotation.x=theta
    }
    wheels.push(batch(hub))
   }
  }
  box(g,paint,0,3.03,-.47,2.15,.28,2.24);tube(g,gold,.62,3.34,-.5,.16,.17,.32);
  for(const s of [-1,1]){
   box(g,light,s*.72,2.93,-1.61,.34,.16,.13);
   box(g,0xf05330,s*.93,1.71,-1.77,.37,.21,.17)
  }
  oval(g,0x246790,0,1.87,-.48,1,1,.7);oval(g,0xe59f72,0,2.43,-.42,.61,.64,.6);oval(g,paint,0,2.7,-.35,.71,.31,.83);
  for(const side of [-1,1])gem(g,dark,.13*side,2.46,-.13,.068);
  let rotor,load;
  if(harvester){
   box(g,paint,0,1.88,-1.88,2.22,1.84,1.71);
   box(g,dark,0,.95,-2.78,2.31,.19,.21);
   box(g,dark,0,2.14,-2.76,1.88,.63,.09);
   for(let i=0;i<4;i++)box(g,0x708692,0,1.93+i*.14,-2.84,1.82,.045,.1);
   box(g,0xff731f,0,1.43,-2.81,.68,.46,.09);
   for(const s of [-1,1]){
    box(g,0xe03833,s*.87,1.36,-2.81,.29,.23,.17);
    box(g,light,s*.81,2.69,-2.82,.36,.16,.14);
    box(g,dark,s*1.065,2.83,-2.14,.09,.26,1.29)
   }
   for(let j=0;j<3;j++)oval(g,gold,.52*(j-1),2.8,-2.1,.92,.37,1.06);
   for(let z of [-2.67,-1.54])box(g,dark,0,2.89,z,2.17,.17,.09);
   rod(g,0x546776,[-1.17,2.41,-1],[-1.48,2.66,-3.15],.145);
   rod(g,dark,[-1.48,2.66,-3.15],[-1.48,2.43,-3.42],.17);
   box(g,gold,0,.41,2.73,5.73,.22,1.52);
   rotor=group(root,0,1.09,2.95);rod(rotor,dark,[-2.84,0,0],[2.84,0,0],.137);
   for(let j=0;j<6;j++){
    const slat=group(rotor);slat.rotation.x=j*pi/3;
    box(slat,paint,0,.65,0,5.66,.12,.11);
    for(const x of [-2.64,0,2.64])box(slat,dark,x,.31,0,.1,.64,.1)
   }
   batch(rotor)
  }else if(cart||truck){
   box(g,dark,0,.84,-3.54,1,.25,5.19);box(g,paint,0,1.03,-4.83,2.57,.24,4.7);
   for(const s of [-1,1]){
    box(g,paint,1.24*s,1.63,-4.83,.13,1.26,4.7);
    box(g,paint,0,1.63,-4.83+2.28*s,2.57,1.26,.14);
    for(let j=0;j<4;j++)box(g,light,1.33*s,1.62,-6.6+j*1.18,.078,1.21,.1)
   }
   load=group(root,0,1.11,-4.83);
   box(load,gold,0,.51,0,2.35,1,4.36);
   for(let j=0;j<3;j++)oval(load,0xffcd64,0,.96,j*1.32,2.36,.79,1.99);
   batch(load)
  }else{
   box(g,dark,0,.64,-2.21,.25,.23,2);box(g,paint,0,.63,-3,4.62,.28,.46);
   if(tool==='drill'||tool==='baler')box(g,tool==='baler'?gold:teal,0,1.14,-3.13,3.6,.83,1.51);
   for(let j=-4;j<=4;j++)box(g,tool==='drill'?gold:0x69747c,j*.52,.36,-3.23,.16,.64,.65,.28);
   if(tool==='tractor')box(g,gold,0,.54,2,3.44,.85,.21)
  }
  batch(g);return {root,wheels,rotor,load}
 }
 function spin(m,dt,speed){
  for(const wheel of m.wheels)wheel.rotation.x+=dt*speed/.64;
  if(m.rotor)m.rotor.rotation.x-=dt*speed*2
 }
 function disposeRig(m){
  m.root.removeFromParent();m.root.traverse(t=>{if(t.userData.croft)t.geometry.dispose()})
 }
 function removeDriver(a,i){
  const m=a.life?.crew[i];if(!m)return;
  disposeRig(m);m.flow?.removeFromParent();delete a.life.crew[i]
 }
 function driver(a,o,colour,dt){
  if(!a.life)return;
  const m=a.life.crew[o.who]??=rig(a.scene,o.tool,colour);
  const p=m.root.position,delta=Math.hypot(o.x-p.x,o.z-p.z);
  p.set(o.x,.18,o.z);m.root.rotation.y=o.yaw;
  spin(m,dt,Math.min(12,delta/dt));
  if(m.load){
   const q=Object.values(o.cargo).reduce((v,n)=>v+n,0);
   m.load.visible=!!q;m.load.scale.y=q/24;
   const v=farmTeam.current(o.buddy);
   if(!m.flow){
    m.flow=group(a.scene);m.pipe=tube(m.flow,0xf5ba32,0,0,0,.15,.15,1);
    m.grain=Array.from({length:9},(_,i)=>gem(m.flow,i%2?gold:light,0,0,0,.16,.2,.16))
   }
   m.flow.visible=!!v&&!o.drop&&Math.abs(o.x-v.x)<6.4&&Math.abs(o.z-v.z)<4;
   if(m.flow.visible){
    const from=V(v.x,2.97,v.z),to=V(o.x-4.8*Math.sin(o.yaw),3.82,o.z-4.8*Math.cos(o.yaw));
    m.pipe.position.copy(from).lerp(to,.5);const diff=to.clone().sub(from);
    m.pipe.scale.y=diff.length();m.pipe.quaternion.setFromUnitVectors(up,diff.normalize());
    for(const [j,p] of m.grain.entries()){
     p.visible=o.spill>0;p.position.set(to.x+.12*Math.cos(j),to.y-2.6*((a.time*2+j/9)%1),to.z+.12*Math.sin(j))
    }
    o.spill=Math.max(0,(o.spill||0)-dt)
   }
  }
 }
 function terrain(g,i,wet,rows){
  const b=machinery.plantAt(i);
  if(b&&!b.age)for(let k=-1;k<=1;k++)for(let z=-2;z<=2;z++){
   gem(g,0xffdf91,k*.637,.215,z*.888,.098,.056,.145);
   gem(g,0x673925,k*.637+.08,.207,z*.888+.095,.145,.09,.13)
  }
  if(wet&&!south.drained(i)&&i%3!==1){
   for(const k of [-1,1]){
    const z=k*(.45+.21*(i%3));
    oval(g,0x543626,k*.34,.191,z,.49,.016,1.96);
    oval(g,0x7198a4,k*.34,.198,z,.34,.014,1.72);
    oval(g,0xc4dde0,k*.34,.203,z+.13,.071,.012,.52)
   }
  }
  if(d.marks[i])for(const s of [-1,1]){
   box(g,0x553829,s*.56,.196,0,.29,.03,4.76);
   for(let j=-5;j<=5;j++)box(g,0x79462b,s*.56,.216,j*.416,.33,.038,.085).rotation.y=.29*s
  }
 }
 function track(a,i){
  if(i==null||south.drained(i)||a.job?.id==='plow'||a.lastRut===i)return;
  a.lastRut=i;
  if(!d.marks[i]){d.marks[i]=3;a.ops.redraw(i)}
 }
 function roads(g,f,lot){
  for(let k=0;k<20;k++){
   const x=f.start+6*Math.floor(k/4),z=f.south-2.4-4.8*(k%4),path=lot.paths?.[k];
   if(path){
    box(g,path==='turn'?0xd2b481:0xb59774,x,.05,z,5.99,.09,4.79);
    if(path==='turn')ring(g,light,x,.123,z,1.43,.098).rotation.x=pi/2;
    else for(const s of [-1,1])box(g,0xe3d4b1,x+s*1.2,.102,z,.49,.024,4.74)
   }
   if(lot.field.includes(k)){
    const c={A:teal,B:gold,C:0x9174d3}[lot.zones?.[k]||'A'];
    for(const s of [-1,1])box(g,c,x+s*2.95,.202,z,.068,.087,4.78)
   }
  }
 }
 function workshops(a){
  const g=group(a.scene);
  for(let i=0;i<6;i++){
   const l=d.lab[i];if(!l)continue;
   const x=croft.site(i),z=177,t=[red,0xe38983,0x665078,teal,0xcc8434,0x287250][i];
   const house=group(g,x,0,z);
   box(house,t,0,2,0,9,4,6);
   for(const s of [-1,1]){
    box(house,0x3e5060,2.42*s,4.83,0,5.39,.32,6.83,-s*.37);
    box(house,light,4.33*s,2,-3,.24,4.2,.3);
    box(house,light,2.93*s,2,-3,1.89,1.95,.24);
    box(house,0x8cd6dc,2.93*s,2,-3.17,1.6,1.62,.14)
   }
   box(house,0x803e26,0,1.42,-3,2.33,2.84,.29);
   tube(house,0xa65b37,3.1,5.34,.42,.53,.53,3);
   county.sign(a,x,171.6,croft.lines[i][0],['#923f23','#993e62','#5f457a','#145e67','#895832','#216a43'][i],7.4);
   if(i===3)box(house,0x509eaa,0,.061,-6.6,13,.09,4.6);
   for(const s of [-1,1])for(let j=0;j<3;j++){
    const p=group(house,s*(4.7+.96*j),0,-5.5);
    if(i===0||i===5){
     const scale=i===5?.59:1;
     tube(p,0x7e482a,0,1,0,.18,.24,2);gem(p,i===5?0x5aaf53:0xd35529,0,2.6,0,1.79,2.54,1.89,1);
     if(i===0)tube(p,0xc0d4ce,.2,.79,-.1,.25,.21,.45);
     p.scale.setScalar(scale)
    }else for(let k=-2;k<=2;k++){
     const z=k*.65;
     rod(p,i===4?0xa7752e:0x528f33,[0,.06,z],[.1,.87,z],.052);
     if(i===2)oval(p,0xb05637,0,.84,z,.67,.44,.63);
     if(i===1)for(let v=0;v<5;v++)gem(p,j%2?gold:0xff86af,.12*Math.cos(v*1.257),.91+.12*Math.sin(v*1.257),z,.18)
    }
   }
   a.life.shops.push({x,z,i})
  }
  county.batch(a,g)
 }
 function hit(a,ray){
  if(!a.life)return false;
  if(a.p.z>142)for(const {x,z,i} of a.life.shops){
   if(ray.ray.intersectsBox(new T.Box3().setFromCenterAndSize(V(x,2,z-2),V(13,7,12)))){a.ops.halt();croft.mill(i);return true}
  }
  for(const [i,m] of Object.entries(a.life.crew))if(ray.intersectObject(m.root,true).length){
   const o=farmTeam.current(+i);if(o){a.ops.halt();farmTeam.watch(o);return true}
  }
  return false
 }
 function mount(a){
  const l=a.life={crew:{},shops:[],wings:[],bees:[],lamps:[],bags:[],kernels:[]},scene=a.scene;
  workshops(a);
  const g=group(scene),color=seasonIndex()===2?0xe5852a:0xff8fa8;
  for(const s of [-1,1]){
   const door=group(scene,-11,0,-46);l.wings.push([door,s]);
   for(let j=0;j<6;j++)box(door,red,s*(.27+j*.51),2,6.095,.46,3.95,.073);
   for(const y of [.16,3.89])box(door,light,s*1.55,y,6.18,3.04,.151,.12);
   for(const x of [.06,3.02])box(door,light,s*x,2,6.16,.15,4.03,.14);
   for(const side of [-1,1])rod(door,light,[s*.15,2+side*1.8,6.225],[s*2.93,2-side*1.8,6.225],.081,6);
   county.batch(a,door)
  }
  l.truck=rig(scene,'truck',0x268a80);l.truck.load.visible=false;l.truck.root.rotation.y=-pi/2;
  l.truck.root.scale.setScalar(.83);
  for(let j=0;j<4;j++){
   const pile=group(scene,54.8,.11,-35-j*1.17);l.bags.push(pile);
   for(let k=-1;k<=1;k++){
    box(pile,0xa56638,k*.59,.08,0,.55,.16,1.21);
    oval(pile,0xffecaf,k*.57,.44,0,.68,.81,1.14);
    oval(pile,teal,k*.57,.47,0,.73,.29,1.19)
   }
   county.batch(a,pile)
  }
  for(let n=0;n<3;n++){
   const x=1.5+n*1.44;
   for(let j=0;j<5;j++)box(g,0xc18a47,x,.17+j*.34,-42,1.27,.32,2.17);
   for(let s of [-1,1])box(g,0xdca358,x+s*.55,.87,-40.87,.14,1.76,.16)
  }
  if(seasonIndex()!==3)for(let i=0;i<54;i++){
   const x=59+i*.49,z=-28.6+.24*Math.sin(i*3);
   if(Math.abs(x-62)<1.7||Math.abs(x-72)<1.7)continue;
   box(g,0x468343,x,.32,z,.07,.62,.07);
   for(let j=0;j<4;j++)gem(g,i%2?color:light,x+Math.cos(j*pi/2)*.14,.64,z+Math.sin(j*pi/2)*.14,.23,.14,.24);
   gem(g,gold,x,.71,z,.21);
   if(i%9===0){
    const bee=group(scene);l.bees.push([bee,x]);
    oval(bee,dark,0,0,0,.23,.24,.36);oval(bee,gold,0,0,.04,.25,.26,.17);
    for(const s of [-1,1])oval(bee,light,.14*s,.12,-.04,.23,.081,.32);
    county.batch(a,bee)
   }
  }
  for(const x of [-15,4,18,32,50,62,72]){
   const z=x===-15?-38:x>55?-29:-36;
   tube(g,dark,x,2.1,z,.078,.152,4.2);
   tube(g,teal,x,4.55,z,.12,.61,.39);
   l.lamps.push(oval(scene,light,x,4.15,z,.71,.85,.71))
  }
  if(d.dryer){
   tube(g,0xc78242,-36,3.4,-42,2.19,2.24,6.8,20);
   for(let j=0;j<7;j++)tube(g,0xffd487,-36,.51+j,-42,2.26,2.26,.12,20);
   tube(g,teal,-36,7.42,-42,.38,2.5,1.34,16);
   if(d.belt)rod(g,0x617581,[-36,7.83,-42],[-42,9.1,-35],.4,10)
  }
  l.screw=group(scene,-45.1,3.74,-30.3);
  for(let j=-6;j<=6;j++)tube(l.screw,j%2?gold:teal,0,j*.48,0,.37,.37,.12).rotation.x=.46;
  county.batch(a,l.screw);
  for(let i=0;i<12;i++)l.kernels.push(gem(scene,i%2?gold:light,-45,0,-30,.145,.19,.15));
  county.batch(a,g);
  const m=a.road.model;
  if(m){
   const t=l.tender=group(scene);
   box(t,teal,0,.91,0,2.2,.29,2.41);tube(t,light,0,1.95,0,1.12,.66,2.1);
   tube(t,teal,0,3,0,1.16,1.16,.23);rod(t,dark,[0,.83,.81],[0,.84,2.77],.09);
   for(const s of [-1,1])rod(t,dark,[.91*s,.59,0],[1.32*s,.59,0],.56,12);
   county.batch(a,t);
   if(m.combine){
    const c=l.caddy=group(scene);
    box(c,teal,0,.76,0,1.83,.28,6.45);rod(c,dark,[0,.68,2],[0,.63,4.65],.094);
    for(const s of [-1,1])for(const z of [-1.79,1.83])rod(c,dark,[.83*s,.49,z],[1.19*s,.49,z],.49,12);
    county.batch(a,c);
    l.spare=m.combine.lift.clone();l.spare.position.set(-2.98,.82,0);l.spare.rotation.y=pi/2;c.add(l.spare)
   }
  }
 }
 function tick(a,dt){
  const l=a.life;if(!l)return;const t=a.time,p=a.p,m=a.road.model;
  for(const [door,s] of l.wings)door.position.x=mix(door.position.x,-11+(p.z< -29&&Math.abs(p.x+11)<5?3.13*s:0),1-Math.exp(-5*dt));
  const night=farm.minutes>=1050||farm.minutes<380;
  for(const lamp of l.lamps)lamp.material=night?flatLamp:mat(light);
  for(const [bee,x] of l.bees){
   bee.visible=!night&&!rains(farm.day)&&p.x>35&&p.z<0;
   const u=quietMotion.matches?0:t;
   bee.position.set(x+Math.sin(u+x)*1.23,1.09+.28*Math.sin(4*u+x),-28.6+Math.cos(2*u+x)*.49);bee.rotation.y=u*2
  }
  const moving=!quietMotion.matches&&(d.batch||a.unloading?.grain||silos.used());
  if(moving)l.screw.rotation.y+=dt*5;
  for(const [i,k] of l.kernels.entries()){
   k.visible=!!moving;k.position.y=1.8+((t*.57+i/12)%1)*6.9;k.position.x=-45.74+.13*Math.sin(i*13)
  }
  const orders=d.pickup||farm.deliveries.active.length||farm.country.freight.length||d.batch;
  if(d.pickup)l.truckStop=t-d.pickup.elapsed;
  const tt=(t-(l.truckStop||0))%(orders?38:60);
  l.truck.root.visible=tt<27&&p.z<25;
  l.truck.root.position.set(tt<11?99-tt*10:tt<15?-11:-11-10*(tt-15),.065,-20.1);
  l.truck.load.visible=(!!orders||l.truckStop!=null&&t-l.truckStop<27)&&tt>=13;
  if(l.truck.root.visible)spin(l.truck,dt,tt<11||tt>15?10:0);
  const units=Object.values(d.bins).reduce((s,n)=>s+n,0);
  for(const [i,b] of l.bags.entries())b.visible=i*24<units;
  if(!m)return;
  const pos=m.root.position,yaw=m.root.rotation.y;
  const trailer=(v,gap)=>{v.position.set(pos.x-Math.sin(yaw)*gap,.13,pos.z-Math.cos(yaw)*gap);v.rotation.y=yaw};
  l.tender.visible=!!(d.tender&&K.tool==='drill'&&!a.tow&&!a.utility&&!K.parked);
  if(l.tender.visible)trailer(l.tender,5.73);
  if(l.caddy){
   l.caddy.visible=!!(m.usingCombine&&K.tool==='header'&&a.gearbox.folded&&!a.operator&&!a.job&&!a.tow);
   m.combine.lift.visible=!l.caddy.visible;
   if(l.caddy.visible){trailer(l.caddy,6.73);l.spare.visible=true}
  }
 }
 function clear(a){
  const l=a.life;if(!l)return;
  for(const i in l.crew)removeDriver(a,i);
  disposeRig(l.truck);if(l.caddy)a.road.model.combine.lift.visible=true
 }
 return {mount,clear,tick,rig,spin,disposeRig,terrain,track,roads,driver,removeDriver,hit}
})();
