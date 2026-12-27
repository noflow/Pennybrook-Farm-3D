'use strict';
// Broad Acres scenery and the mobile jobs that use the same steering as field tools.
const fieldwork=(()=>{
 const d=estate.d,kit=farm.machinery,ink=0x253e48,cream=0xffefcd,steel=0x95afbd,amber=0xffb632,teal=0x198783;
 const batched=(a,g)=>{bake(g,false);a.batched.push(g);return g};
 const mud=()=>rains(farm.day)||farm.day>1&&rains(farm.day-1);
 const on=(p,f)=>Math.abs(p.x-f.x)<f.half&&p.z>=f.north&&p.z<=f.south;
 const plot=(a,p)=>machinery.ownedFields().find(f=>on(p,f));
 function power(a){
  const i=nearCell(a);
  const snow=d.snow&&i!=null&&!d.cleared.includes(i)&&a.utility!=='snow';
  return (i!=null&&farm.croft?.marks[i]&&play.mode()? .86:1)*south.traction(a.p)*(!d.fuel ? .32 : 1)*(1-.003*d.wear)*(1-.0016*d.dirt)*(1-.26*acresPlus.grip(a))*(snow?1-.11*d.snow:1)
 }
 function nearCell(a){
  const f=plot(a,a.p);
  return f?.ids.find(i=>{const p=a.cells[i].position;return Math.abs(p.x-a.p.x)<=1&&Math.abs(p.z-a.p.z)<=2.4})
 }
 function farmsteadModel(a,n,factory){
  const x=n===8?-39:63,g=group(a.scene,x,0,factory?72:58),color=n===8?0xab4533:0x29778b;
  box(g,color,0,2,0,10,4,6);
  for(const s of [-1,1]){
   box(g,ink,0,4.83,s*1.8,11,.31,4.11).rotation.x=s*.47;
   for(const side of [-1,1]){
    box(g,cream,side*4.95,2,s*3,.28,4,.23);
    box(g,cream,side*3.29,2.26,s*3.05,1.63,1.55,.09);
    box(g,0x80c2d2,side*3.29,2.26,s*3.1,1.35,1.26,.08)
   }
   box(g,cream,0,1.65,s*3.02,3.21,3.3,.13);
   box(g,0x64443a,0,1.52,s*3.1,2.85,3,.13);
   box(g,amber,0,3.61,s*3.08,.73,.32,.12);
   if(factory){
    tube(g,steel,7*s,2.9,0,1.42,1.42,5.8,14);
    tube(g,teal,7*s,6.2,0,.25,1.55,1,14);
    for(let j=0;j<4;j++)tube(g,cream,7*s,j+1,0,1.46,1.46,.1,14)
   }
  }
  if(!factory){
   if(n===9){
    for(let s of [-1,1])for(let t of [-1,1])rod(g,ink,[7+s,0,t],[7+s*.6,5,t*.6],.16);
    tube(g,0x5096c0,7,6,0,1.65,1.65,2.77,12);tube(g,cream,7,7.65,0,.1,1.8,.7,12)
   }else{
    box(g,amber,0,1,5,1.45,2,.92);box(g,ink,0,1.56,5.49,1.15,.51,.1)
   }
  }
  batched(a,g);
  g.children[0].material=farmstead.scenery;
  a.holdings.push({x,z:g.position.z,half:factory?8.5:5.3,mesh:g.children[0]});
  return g
 }
 function buildingHit(a,ray){
  return a.holdings.some(h=>ray.intersectObject(h.mesh,false).length)
 }
 function blocked(a,x,z){
  if(south.blocked(a,x,z))return true;
  if(z<52||!a.holdings.length)return false;
  const margin=a.driving?1.4:.47;
  return a.holdings.some(b=>Math.abs(x-b.x)<b.half+margin&&Math.abs(z-b.z)<3.2+margin)
 }
 function pivot(a,f){
  const r=Math.min(f.half,(f.south-f.north)/2),m=group(a.scene,f.x,0,(f.south+f.north)/2);
  const g=group(m);
  rod(g,steel,[0,0,0],[0,3.94,0],.109);
  tube(g,teal,0,.41,0,.23,.41,.82,8);
  rod(g,teal,[0,3.71,0],[r,3.71,0],.091);
  for(let i=1;i<=r;i++){
   rod(g,steel,[i-1,3.82,0],[i,3.82,0],.04);
   rod(g,steel,[i-1,3.82,0],[i-.5,3.33,0],.039);
   rod(g,steel,[i,3.82,0],[i-.5,3.33,0],.039);
   box(g,0x3372b2,i-.5,3.29,0,.16,.12,.16)
  }
  batched(a,g);
  for(let i=0;i<9;i++)gem(m,0x8fddff,.3+r*((i+.2)/10),0,0,.093,.28,.093);
  return m
 }
 function equipment(a,m){
  const g=a.gear=group(m.root),wash=group(a.scene,38,0,-25);
  box(wash,0x64767a,0,.017,0,6.9,.05,6.2);
  for(const s of [-1,1]){
   box(wash,teal,s*3,2.3,0,.38,4.6,.38);
   for(let j=-2;j<=2;j++)box(wash,amber,s*3,.35,j,.29,.67,.29)
  }
  box(wash,teal,0,4.65,0,6.31,.44,.46);box(wash,cream,0,4.63,.25,2.36,.18,.08);
  batched(a,wash);
  const lights=a.lights=group(g);
  for(const s of [-1,1])box(lights,0xfff3a0,s*.63,2.98,-.02,.32,.228,.36);
  tube(lights,amber,.74,3.16,-.75,.13,.185,.31,8);
  const dirt=a.dirt=group(g);
  for(let j=0;j<18;j++)gem(dirt,0x835335,(-1)**j*.91,.57+(j*7%6)*.127,-1.32+(j%9)*.32,.36,.34,.39);
  batched(a,dirt);
  a.clods=[1,2,3].map(n=>{
   const g=group(dirt.parent),r=brushSeed(732+n);
   for(let j=0;j<22;j++)gem(g,n===3?0x573827:0x94653d,(-1)**j*(.93+.2*r()),.31+n*.26+r()*.27,r()*3.31-1.66,.21+r()*.22,.08+r()*.17,.23);
   batched(a,g);return g
  });
  const spray=a.spray=group(g,0,0,-2.62);
  rod(spray,ink,[0,.48,1.46],[0,.72,0],.14);
  rod(spray,cream,[-1.05,1.21,0],[1.05,1.21,0],.72,12);
  for(const s of [-1,1]){
   rod(spray,teal,[s*.68,1.21,0],[s*.86,1.21,0],.74,12);
   rod(spray,teal,[0,1.4,-.61],[s*3.01,1.4,-.61],.122);
   rod(spray,steel,[0,1.75,-.61],[s*2.9,1.4,-.61],.069)
  }
  for(let i=-5;i<=5;i++)box(spray,amber,i*.55,1.24,-.61,.17,.23,.21);
  batched(a,spray);
  const snow=a.blade=group(g,0,0,2.51);
  box(snow,amber,0,.62,0,5.96,1.15,.27).rotation.x=-.23;
  box(snow,ink,0,.116,.15,6,.18,.31);
  for(const s of [-1,1]){
   rod(snow,ink,[0,.52,-1.36],[s*1.42,.64,-.15],.115);
   box(snow,0xe7462e,s*2.95,.73,.12,.14,1.42,.44)
  }
  batched(a,snow);
  const stock=a.stock=group(g,0,0,-4.68);
  rod(stock,ink,[0,.56,3.29],[0,.71,1.72],.13);
  box(stock,steel,0,.78,0,2.73,.27,4.22);
  for(const s of [-1,1]){
   for(const z of [-.65,.58])rod(stock,ink,[s*1.05,.54,z],[s*1.57,.54,z],.536,12);
   for(let i=0;i<4;i++){
    box(stock,teal,s*1.3,1.824,-2.04+i*1.36,.11,2.1,.15);
    box(stock,cream,s*1.29,1.11+i*.46,0,.12,.23,4.13)
   }
   box(stock,teal,0,1.58,s*2.07,2.67,1.53,.13)
  }
  box(stock,cream,0,2.92,0,2.83,.2,4.4);
  oval(stock,0x996043,0,1.63,0,1.68,1.51,2.32);
  batched(a,stock);
  a.drops=Array.from({length:24},()=>gem(g,0xaee8ff,0,0,0,.117,.22,.122));
  a.gps=group(a.scene);
  for(let j=-18;j<=18;j++)box(a.gps,j%3?0x24f8de:cream,0,.23,j*.55,.117,.057,.38);
  batched(a,a.gps)
 }
 function mount(a,m){
  a.features={};a.holdings=[];a.snow={};a.trackAt=0;a.distance=0;
  if(kit.tractor)equipment(a,m);
  if(d.snow)for(const f of machinery.ownedFields())for(const i of f.ids){
   if(d.cleared.includes(i))continue;
   const p=a.cells[i].position;a.snow[i]=box(a.scene,0xe2f3ff,p.x,.127+.0325*d.snow,p.z,1.985,.065*d.snow,4.75)
  }
  // Instanced tyre marks keep draw calls constant even at the track limit.
  const t=a.traces=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:mud()?0x583d31:d.snow?0x9eb3c2:0x866043,transparent:true,opacity:mud()?.78:.46,depthWrite:false}),1280);
  t.count=0;t.frustumCulled=false;a.scene.add(t);d.tracks.forEach(mark=>trace(a,mark))
 }
 function trace(a,mark){
  const [x,y,z,yaw,day,width=.93]=mark,t=a.traces,b=new T.Object3D();
  for(const side of [-1,1])for(const half of [-1,1]){
   const offset=side*width+half*.093;
   b.position.set(x+offset*Math.cos(yaw),y,z-offset*Math.sin(yaw));b.rotation.y=yaw+half*.37;
   b.scale.set(.19,.017,.54);b.updateMatrix();t.setMatrixAt(a.trackAt,b.matrix);
   a.trackAt=(a.trackAt+1)%1280;t.count=Math.min(t.count+1,1280)
  }
  t.instanceMatrix.needsUpdate=true
 }
 function clear(a){
  a.gear?.removeFromParent();a.traces.dispose?.();a.traces.geometry.dispose();a.traces.material.dispose()
 }
 function sync(a,m){
  for(const f of machinery.ownedFields()){
   const id=f.index;
   if(d.pivots[id])a.features['p'+id]??=pivot(a,f);
   if(d.works[id])a.features['h'+id]??=farmsteadModel(a,id,false);
   if(d.plants[id])a.features['f'+id]??=farmsteadModel(a,id,true)
  }
  if(a.p.z<81&&blocked(a,a.p.x,a.p.z))a.p.z=a.p.z<66?51.6:80.8;
  if(!a.gear)return;
  a.gear.visible=!m.usingCombine;
  a.lights.visible=!!kit.lights&&!kit.dark;
  a.spray.visible=a.utility==='spray';a.blade.visible=a.utility==='snow';a.stock.visible=a.utility==='stock';
  if(a.utility){
   for(const n of ['Mode','Ride','Haul','Tools','Water','Grain'])$('#ac'+n).hidden=true;
   if(a.utility==='wash')$('#acStick').hidden=true;
   if(!a.trip){
    $('#acRun').classList.remove('idle');$('#acRun').textContent=({wash:'Washing…',snow:'Auto plow',spray:'Auto spray',stock:'Deliver'})[a.utility];
    $('#acMap small').textContent=({wash:'Wash station',snow:'Snowplow',spray:'Sprayer',stock:'Livestock trailer'})[a.utility]+' · Tap to unhitch'
   }
  }
 }
 function end(a,msg){
  a.ops.halt();a.utility=null;a.ops.paint();saveFarm();a.ops.notice(msg,4)
 }
 function action(a){
  if(a.utility==='country')return farmroutes.action(a);
  const f=a.serviceField,kind=a.utility;
  if(kind==='wash')return;
  if(kind==='stock')return a.ops.trip([V(10,0,a.p.z),V(10,0,-24),V(-11,0,-24)],'Sunny Barn',()=>unload(a));
  const path=[];
  for(let l=0;l<f.passes;l++){
   const x=f.start+l*6;
   const near=f.south+4.2,far=f.north-4.2;
   path.push(V(x,0,l%2?far:near),V(x,0,l%2?near:far))
  }
  a.ops.trip(path,kind==='snow'?'Plowing snow':'Spraying',()=>end(a,kind==='snow'?'Snow cleared · '+f.name:'Treated '+a.sprayed+' plots'))
 }
 function unload(a){
  const msg=estate.deliver();a.utility=null;
  machinery.repaint();estate.livestock(msg)
 }
 function tick(a,m,dt,speed){
  for(const k of Object.keys(a.features))if(k[0]==='p'){
   const pivot=a.features[k],flow=horizon.flow(+k.slice(1));if(flow)pivot.rotation.y=a.time*.22;
   for(let i=1;i<pivot.children.length;i++){
    const drop=pivot.children[i];drop.visible=flow&&!quietMotion.matches;
    drop.position.y=3.27-3.21*((a.time*1.1+i*.33)%1)
   }
  }
  if(!a.gear)return;
  const p=a.p,j=a.job,t=a.time,u=a.utility;
  a.gps.visible=!!(j?.manual&&!j.hay&&d.gps&&j.working);
  if(a.gps.visible){
   const f=a.field;a.gps.position.set(a.ops.passX(f,j.lane,j.span),0,(f.south+f.north)/2);a.gps.scale.z=(f.south-f.north+.8)/20
  }
  a.clods.forEach((g,i)=>g.visible=d.dirt>23+i*27);a.dirt.visible=d.dirt>7;a.dirt.scale.y=.53+d.dirt*.006;
  if(a.lights.visible)a.lights.children[2].scale.y=.82+.14*Math.sin(t*6);
  for(let i=0;i<a.drops.length;i++){
   const drop=a.drops[i];drop.visible=!quietMotion.matches&&(u==='wash'||u==='spray');
   if(!drop.visible)continue;
   const k=(t*2+i*.713)%1;
   if(u==='wash')drop.position.set((i%2?1:-1)*(3-k*2.3),3.7-3*k,Math.cos(i*4+t)*1.6);
   else drop.position.set((i%12-5.5)*.5,1.3-1.25*k,-3.25-k*.65)
  }
  if(!a.driving)return;
  if(u==='wash'&&t-a.washStart>2.6){d.dirt=0;return end(a,'All clean!')}
  if(u==='stock'&&!a.trip&&Math.hypot(p.x+11,p.z+24)<3)return unload(a);
  if(speed<.01)return;
  if(!a.lowFuel&&d.fuel<12){a.lowFuel=true;a.ops.notice('Low fuel · Visit the Garage in Farm office',5)}
  if(d.fuel>=12)a.lowFuel=false;
  consume(dt*speed*(a.gearbox?.m?.usingCombine?1+.3*((kit.headerTier||1)-1):1+.3*((kit.tractorTier||1)-1)));
  a.distance+=dt*speed;
  if(a.distance>.78){
   a.distance=0;
   const mark=[p.x,plot(a,p) ? .208 : p.z>206 ? (p.z>269&&p.z<279?.201:.11) : .067,p.z,a.yaw].map(v=>+v.toFixed(3));
   mark.push(farm.day,a.gearbox?.m?.usingCombine?1.45:.87+.066*(farm.machinery.tractorTier||1));
   if(mud()&&a.driving)yards.track(a,nearCell(a));
   trace(a,mark);d.tracks.push(mark);if(d.tracks.length>320)d.tracks.shift()
  }
  if(u!=='snow'&&u!=='spray')return;
  const offset=u==='snow'?2.51:-3.22;
  for(const i of a.serviceField.ids){
   const cell=a.cells[i].position,dx=cell.x-p.x,dz=cell.z-p.z;
   if(Math.abs(dx*Math.cos(a.yaw)-dz*Math.sin(a.yaw))>2.98||Math.abs(dx*Math.sin(a.yaw)+dz*Math.cos(a.yaw)-offset)>1.4)continue;
   if(u==='snow'&&a.snow[i]){
    a.snow[i].visible=false;delete a.snow[i];d.cleared.push(i)
   }else if(u==='spray'){
    const b=machinery.plantAt(i);
    if(['Aphids','Leaf spot'].includes(b?.stress)){delete b.stress;a.sprayed++;a.ops.redraw(i);if(i<24)drawBed(i)}
   }
  }
 }
 function consume(distance){
  distance*=play.costs;
  d.fuel=Math.max(0,d.fuel-distance*.079);d.wear=Math.min(100,d.wear+distance*(farmworks.d.sites.shed?.018:.024));
  d.dirt=Math.min(100,d.dirt+distance*(mud()?.27:.072))
 }
 return {sync,mount,clear,action,power,tick,consume,buildingHit,blocked}
})();
