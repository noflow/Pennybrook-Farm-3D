'use strict';
// The barn lane links two maps sharing a single clock, inventory and steering input.
const greenroads=(()=>{
 const kit=farm.machinery,d=farm.roads??={names:{},views:{},plans:[],parcels:{},office:1};
 const X=5.55,Z=-11.35,edge=-39,road=25.6,down=new Set();
 const busy=a=>!!(a&&(a.job||a.utility||a.trip||a.unloading||a.transfer||a.operator));
 let current='',held=null,crossing=null,tractor=null,driving=false,flashTimer,homeGate;
 const chip=document.createElement('div');
 chip.hidden=true;chip.id='roadName';chip.setAttribute('role','status');document.body.append(chip);
 function announce(name){
  if(current===name)return;
  current=name;chip.textContent=name;chip.hidden=false;
  clearTimeout(flashTimer);flashTimer=setTimeout(()=>chip.hidden=true,1850)
 }
 const zone=(x,z)=>districts.at(x,z).name;
 const bakeDistricts=layer=>districts.bakeRoads(layer);
 function divide(root){
  districts.divide(root,new Set([...Object.values(structures).flatMap(o=>o.nodes),homeGate]));
  stream(true)
 }
 function stream(init=false){
  if(room||voyage)return;
  const name=districts.focus(pos,init).name;
  if(Math.abs(pos.x-X)<10&&Math.abs(pos.z-Z)<10)machinery.prepare();
  if(driving&&riding)onFoot();
  if(init){current=name;chip.hidden=true}else announce(name)
 }
 // The same stretch of road occupies both scenes, facing opposite local axes.
 function lane(g){
  box(g,0xc29a68,0,.018,0,3.08,.044,11.6);
  for(const s of [-1,1]){
   box(g,0xe0bb84,s*.74,.043,0,.47,.014,11.6);
   for(let i=0;i<5;i++){
    const z=-4+i*2;
    box(g,0x885335,s*1.72,.455,z,.13,.91,.13);
    box(g,0xffe9bc,s*1.72,.94,z,.17,.085,.17);
    if(i<4)for(let y of [.31,.68])box(g,0xe5c590,s*1.72,y,z+1,.08,.13,2.05);
    for(let j=0;j<3;j++){
     const x=s*(1.9+.19*Math.cos(i+j)),k=z+j*.53-.6;
     gem(g,[0x577d39,0x779a40,0x93ae47][j],x,.22,k,.49,.41+.14*Math.sin(i*j),.53);
     gem(g,i%2?0xffca47:0xfff3d4,x-s*.31,.51,k,.084,.079,.084)
    }
   }
   for(let i=0;i<33;i++)gem(g,i%3?0xd1ac77:0xab865b,s*(1.28+.21*Math.sin(i*6.8)),.049,i*.34-5.4,.055,.012,.04)
  }
  for(const s of [-1,1]){
   // Taller foliage frames the crossing without a structure over the road.
   for(let i=-3;i<=3;i++){
    const h=1.12+.55*Math.cos(i*.8),z=i*1.06;
    gem(g,i%2?0x508341:0x71a343,s*2.17,h*.5,z,.81,h,.99);
    gem(g,0x90b741,s*2.07,h*.82,z-.13,.65,h*.52,.83);
    if(i%2){
     const x=s*1.91;
     box(g,0x457742,x,.63,z,.044,1.28,.044);
     for(let j=0;j<7;j++)gem(g,0xffbc22,x+.118*Math.cos(j*.898),1.29+.118*Math.sin(j*.898),z,.089,.092,.052);
     gem(g,0x81482a,x,1.29,z,.093,.098,.079)
    }
   }
   box(g,0x774b2a,s*1.79,.59,-s*4.74,.14,1.18,.14);
   box(g,0xffd378,s*1.79,1.48,-s*4.74,1.83,.08,.27)
  }
 }
 function markersFor(g){
  board(g,'FIELDS ↑',-1.79,1.15,4.74,1.76,.56,0x226556,'',.236);
  const back=group(g,1.79,0,-4.74);back.rotation.y=pi;
  board(back,'HOME ↑',0,1.15,0,1.76,.56,0x226556,'',.236)
 }
 function build(){
  homeGate=group(scene,X,0,Z);
  const g=group(homeGate);lane(g);bake(g,false);markersFor(homeGate);
  for(const s of [-1,1]){
   block(X+s*1.72,Z,.17,8.05);blockers.at(-1).ready=()=>chapter()===9
  }
  farmLayers.push({layer:homeGate,ready:()=>chapter()===9});
  fieldDesk.names()
 }
 function fade(from,cam){
  if(quietMotion.matches)return;
  const el=document.createElement('canvas'),src=renderer.domElement;
  el.width=Math.min(1080,src.width);el.height=Math.round(src.height*el.width/src.width);
  el.className='roadFade';renderer.render(from,cam);
  el.getContext('2d').drawImage(src,0,0,el.width,el.height);document.body.append(el);
  requestAnimationFrame(()=>{const tween=el.animate([{opacity:1},{opacity:0}],{duration:380,easing:'ease-out',fill:'forwards'});tween.onfinish=()=>el.remove()});
  setTimeout(()=>el.remove(),1250)
 }
 // A captured pointer can outlive the stick which originally received it.
 document.addEventListener('pointerdown',e=>{
  const pad=e.target.closest?.('#stick,#acStick');if(pad)held={id:e.pointerId,r:pad.getBoundingClientRect(),x:e.clientX,y:e.clientY}
 },true);
 document.addEventListener('pointermove',e=>{if(held?.id===e.pointerId){held.x=e.clientX;held.y=e.clientY}},true);
 for(const event of ['pointerup','pointercancel'])document.addEventListener(event,e=>{if(held?.id===e.pointerId)held=null},true);
 addEventListener('keydown',e=>{if(!panel.open&&/^(w|a|s|d|arrow(up|down|left|right))$/i.test(e.key))down.add(e.key.toLowerCase())});
 addEventListener('keyup',e=>down.delete(e.key.toLowerCase()));
 addEventListener('blur',()=>{held=null;down.clear()});
 function handoff(keys){
  for(const key of down)keys.add(key);
  if(held)held.carry=true
 }
 function carry(){
  if(!held?.carry)return null;
  const {r}=held,x=held.x-r.left-r.width/2,z=held.y-r.top-r.height/2,m=Math.max(r.width*.36,Math.hypot(x,z));
  return {x:x/m,z:z/m}
 }
 function enter(trip){
  if(chapter()<9)return growing.later('acres');
  crossing={yaw:yaw+pi,angle:heading+pi,offset:X-pos.x,drive:driving,range:viewLength||zoom,tilt:viewTilt||pitch,fov:camera.fov};
  fade(scene,camera);parkHome(true);dismount();
  if(['haul','load','meadow'].includes(trip)){machinery.enter(trip);return}
  machinery.enter('gate');
  if(['shed','barn','silo','hen','cow','sheep'].includes(trip))machinery.journey(trip);
  else if(typeof trip==='string'&&/^parcel[0-5]$/.test(trip))machinery.survey(machinery.sections[+trip.at(-1)]);
  else if(trip==='visitField'||trip==='fields'){
   const a=machinery.zone;a.ops.target(a.field)
  }
 }
 function cross(old){
  if((route.length&&!destination?.gate)||Math.abs(pos.x-X)>1.6||old.z<=Z||pos.z>Z||lift>.1)return false;
  if(chapter()<9)return false
  enter(destination?.trip);return true
 }
 function along(trip){travel({x:X,z:Z-.65,gate:true,trip},true)}
 function toGate(dest){
  if(chapter()<9)return growing.later('acres');
  if(machinery.active)return returnLane();
  closePanel();if(voyage)endVoyage();if(room)leaveRoom();
  const trip=typeof dest==='string'?dest:null;
  if(Math.abs(pos.x-X)<1.1&&pos.z>Z+2.25&&pos.z<Z+5.8)return along(trip);
  travel({x:X,z:Z+5.1,gateApproach:true,trip},true)
 }
 function returnLane(next){
  const a=machinery.zone;if(!a||busy(a))return;
  closePanel();a.view.orbit=false;
  a.ops.trip([...a.ops.toYard(a),V(road,0,-25.7),V(road,0,edge-.24)],'Home Farm',()=>{a.view.yaw=0;home(true,next)})
 }
 function parkHome(remove=false){
  if(driving){acresPlus.road.gearbox.velocity=0;driving=false;resetPuppy();sound.motor(null)}
  if(remove&&tractor){tractor.removeFromParent();tractor=null;delete d.valley}
 }
 function onFoot(){
  if(!driving)return;
  parkHome();d.valley={x:pos.x,z:pos.z,angle:heading};
  for(const side of [1,-1]){const x=pos.x+side*1.39*Math.cos(heading),z=pos.z-side*1.39*Math.sin(heading);if(canWalk(x,z)&&clearPath(pos,{x,z})){pos.set(x,ground(x,z),z);break}}
  saveFarm()
 }
 function showMachine(){
  if(!d.valley||!kit.tractor||kit.parked)return;
  tractor?.removeFromParent();
  tractor=machinery.roadModel();tractor.visible=true;world.add(tractor);
  const lamps=tractor.lamps=group(tractor);lamps.visible=acresPlus.lit();
  for(let s of [-1,1])gem(lamps,0xfff7b2,s*.45,1.5,1.81,.31,.21,.14);
  const beam=new T.SpotLight(0xffe6a3,42,12,.57,.72,1.3);
  lamps.add(beam,beam.target);beam.position.set(0,1.5,1.88);beam.target.position.set(0,.08,8);
  const {x,z,angle}=d.valley;tractor.position.set(x,ground(x,z)+.02,z);tractor.rotation.y=angle
 }
 function driveHome(dt){
  if(!driving)return;
  for(const child of tractor.children)if(child.userData.roadWheel){
   child.rotation.order='YXZ';child.rotation.x+=moveSpeed*dt/child.userData.roadWheel;
   if(child.position.z>0)child.rotation.y=acresPlus.road.gearbox.steer||0;
   acresPlus.suspension(acresPlus.road,child,moveSpeed,dt)
  }
  acresPlus.road.distanceDriven+=moveSpeed*dt;
  tractor.lamps.visible=acresPlus.lit();
  tractor.position.copy(pos);tractor.position.y+=.02;tractor.rotation.y=heading;
  d.valley={x:pos.x,z:pos.z,angle:heading};
  hero.root.position.set(pos.x-.27*Math.sin(heading),pos.y,pos.z-.27*Math.cos(heading));
  hero.animate(dt,clock,moveSpeed,false,{riding:true,saddleY:.83,saddleLean:.05});
  dog.root.visible=pawShade.visible=false;sound.motor(moveSpeed,false);

 }
 function ride(){
  if(!tractor||room||machinery.active)return;
  stopMoving();dismount();pos.copy(tractor.position);pos.y=ground(pos.x,pos.z);
  driving=true;heading=tractor.rotation.y;autoYaw=heading-pi;pitch=.47;zoom=8.8
 }
 function checkpoint(){
  const a=machinery.zone;if(!a?.road)return;
  const m=a.road.root;
  if(kit.tractor&&!kit.parked&&m&&!a.trip?.parking&&!a.trip?.exiting){
   const p=a.driving?a.p:m.position;
   d.park={x:p.x,z:p.z,yaw:a.driving?a.yaw:m.rotation.y}
  }else if(kit.parked)delete d.park;
  if(a.job&&!a.job.hay)remember(a,a.job,true);
  saveCamera(a)
 }
 function remember(a,j,unfinished){
  if(j.hay)return;
  if(unfinished)d.resume={field:a.field.index,id:j.id,zone:j.zone,seed:j.seed,manual:j.manual,day:farm.day};
  else if(d.resume?.field===a.field.index&&d.resume?.id===j.id)delete d.resume
 }
 function mount(a,m,dest,keys){
  const p=crossing;crossing=null;
  parkHome(true);
  a.road={root:m?.root,model:m,keys,prevZ:0};
  const g=group(a.scene,road,0,edge);g.rotation.y=pi;
  const verge=group(g);lane(verge);county.batch(a,verge);markersFor(g);
  g.traverse(o=>{if(o.material?.map&&o.material!==solid)a.fieldMaterials.push(o.material)});
  const track=group(a.scene);
  box(track,0xc29a68,road,.018,-28.1,3.08,.044,10.26);
  for(const s of [-1,1])box(track,0xe0bb84,road+s*.74,.043,-28.1,.47,.014,10.26);
  // Flowering margins lead the eye to the first crop block.
  for(let s of [-1,1]){
   for(let i=0;i<14;i++){
    const x=road+s*(2.56+i*.63),z=-17.4+Math.sin(i*1.1)*.38;
    const winter=seasonIndex()===3;
    gem(track,winter?0xe5f2eb:i%2?0x638e3c:0x99b449,x,.24,z,.89,.65+.31*Math.cos(i),.87);
    if(!winter)for(let j=0;j<3;j++){
     const h=.79+.21*Math.sin(i*3+j);
     box(track,0x4b8d43,x+j*.15,h/2,z-.24,.056,h,.056);
     gem(track,i%2?0xffce4b:0xffefd2,x+j*.15,h,z-.24,.17,.15,.13)
    }
   }
   for(let i=0;i<3;i++){
    const x=road+s*(7+i*2.4),z=-53.8+Math.sin(i*2);
    box(track,0x874628,x,1.16,z,.42,2.32,.42);
    for(let j=0;j<3;j++)tube(track,seasonIndex()===3&&j===2?0xe2f4ff:[0x2f7453,0x489454,0x87b64c][j],x,2.17+j*1.12,z,.08,1.71-.32*j,2.93,9)
   }
  }
  county.batch(a,track,farmstead.scenery);
  fieldDesk.yard(a);
  if(m&&!kit.parked&&d.park&&(dest==='gate'||!a.driving||dest==='resume')){
   const q=d.park;
   if(q.z< -35.54&&Math.abs(q.x-road)>1.72){q.x=14;q.z=-33.5}
   m.root.position.set(q.x,.04,q.z);m.root.rotation.y=q.yaw;
   if(dest==='resume'){a.p.set(q.x,0,q.z);a.yaw=q.yaw}
  }
  if(dest==='gate'){
   a.site=null;a.driving=!!(m&&!kit.parked&&p?.drive);
   a.p.set(road+clamp(p?.offset||0,-1.42,1.42),0,edge+.14);a.yaw=p?.angle??0;
   a.view.yaw=Math.atan2(Math.sin(p?.yaw??pi),Math.cos(p?.yaw??pi));a.view.orbit=true;a.road.entry=p;
   handoff(keys)
  }
  a.road.prevZ=a.p.z;
  cameraMode(a,true);announce(a.p.z>193?'Countryside':'Broad Acres')
 }
 function unmount(a){checkpoint();a.road=null}
 function home(via=false,next){
  const a=machinery.zone;if(!a||a.transfer||a.unloading||a.trip)return;
  if(a.operator||a.utility){closePanel();machinery.leave();warp(X,Z+1.4,0,pi);saveFarm();return}
  if(a.job)a.ops.finish(true);
  const drive=via===true&&a.driving,angle=a.yaw-pi,viewAngle=a.view.yaw-pi;
  const offset=clamp(road-a.p.x,-1.41,1.41);
  closePanel();fade(a.scene,a.camera);machinery.leave();
  warp(X+(via?offset:0),Z+(via?.19:4.4),via?angle:0,via?viewAngle:pi);
  if(via){viewTilt=(a.view.angle||23)*pi/180;viewLength=a.view.distance||zoom}
  if(drive){
   d.valley={x:pos.x,z:pos.z,angle:heading};showMachine();driving=!!tractor;pitch=.44
  }
  if(via)handoff(keys);
  light();view(.02);stream();if(driving)driveHome(.016);
  renderer.render(scene,camera);markers();refresh(active,clock);saveFarm();
  if(typeof next==='function'){onFoot();next()}
 }
 function step(a,dt){
  const r=a.road;if(!r)return false;
  if(!busy(a)&&r.prevZ>edge&&a.p.z<=edge&&Math.abs(a.p.x-road)<1.63){home(true);return true}
  r.prevZ=a.p.z;
  if(!busy(a)&&!a.driving&&Math.abs(a.p.x-14)<3.28&&a.p.z< -37.3){garage.enter(a);return true}
  announce(a.p.z>193?'Countryside':a.p.z>80?'South Plains':'Broad Acres');
  cameraMode(a);fieldDesk.shutters(a,dt);
  return false
 }
 function links(){
  if(machinery.active)option('home','Take the home road','Follow the lane beside the garage',()=>returnLane());
  else option('tractor','Farmstead lane','Follow the gravel lane to Broad Acres',toGate);
  option('atlas','Field map','Crops, jobs and farm office',fieldDesk.open)
 }
 function routes(){
  if(chapter()<9)return growing.later('acres');
  dialog('Farm roads','atlas','roadBook');
  simpleUI.returnTo(()=>machinery.active?$('#driveMenu').click():simpleUI.menu());
  const a=machinery.zone;
  if(!a){links();option('sprout','Farm hub','Drivers, drone, dog and workshops',()=>croft.hub());if(tractor&&!room&&!driving)option('tractor','Drive tractor','Return to the driver’s seat',()=>{closePanel();ride()})}
  else{
   option('home','Return home','Park here and go back on foot',()=>home());
   option('tractor','Take the home road','Follow the lane on foot or by tractor',()=>returnLane());
   for(const [id,label,art] of [['shed','Farm garage','tractor'],['barn','Sunny Barn','barn'],['silo','Grain silos','wheat']])
    option(art,label,'Follow the yard road',()=>{closePanel();machinery.journey(id)});
   option('atlas','County roads','Fields, freight and the harbour',()=>county.map())
  }
  for(const [id,title,ic] of [['farm','Home Farm','home'],['square','Pennybrook Town','town'],['trail0','Wilderness','pawPrint'],['beach','Shell Coast','shell']])
   option(ic,title,'Follow the path',()=>{const go=()=>{closePanel();goTo(id)};if(a)returnLane(go);else go()});
  if(!a)option('atlas','Countryside','South Plains and county roads',()=>county.map())
 }
 function saveCamera(a){
  const v=a.view;if(!a.road?.mode)return;
  d.views[a.road.mode]={mode:v.mode,zoom:v.zoom,tilt:v.tilt,custom:!!v.custom}
 }
 function cameraMode(a,first=false){
  const r=a.road,v=a.view,key=!a.driving?'walk':kit.tool==='header'?'harvest':'tractor';
  if(!first&&key===r.mode)return;
  if(!first)saveCamera(a);
  r.mode=key;const pref=d.views[key]||{mode:0,zoom:1,tilt:0,custom:false};
  Object.assign(v,pref);a.ops.viewLabel()
 }
 function assist(){
  const a=machinery.zone;if(!a)return;
  dialog('Drive help','tractor','roadBook');
  const toggle=(k,label,sub,def=false)=>option('compass',label+' · '+((d[k]??def)?'On':'Off'),sub,()=>{d[k]=!(d[k]??def);saveFarm();assist()});
  if(a.job?.manual&&a.job.working)option('tractor',a.cruise?'Stop cruise':'Start cruise','Hold speed along this pass. Steer to take over.',()=>{closePanel();a.cruise=!a.cruise});
  toggle('turn','Auto turn','Line up for the next unfinished pass in Manual.');
  toggle('lines','Guide lines','Green working width, blue next pass, red missed spots and amber reverse tracks.',true);
  toggle('reverse','Reverse camera','Look towards the trailer while backing up.',true);
  option('acresCamera','Overhead view','See the full width of your tool',()=>{closePanel();a.ops.setCab(false);Object.assign(a.view,{mode:4,custom:false,tilt:0,zoom:1,orbit:false});a.ops.viewLabel();saveFarm()});
  option('build','Machine controls','Hitch, hydraulics and gears',()=>motor.panel());
  if(!a.job)note('Start a Manual pass to use cruise control.')
 }
 function guides(a){
  const r=a.road;if(!r)return;
  const j=a.job,v=a.view;
  if(!r.bars){
   const bars=r.bars=group(a.scene);
   r.strips=[0x91fc78,0x91fc78,0x51d8ff,0xffbc31,0xffbc31,0xff5946,0xff5946,0xff5946,0xff5946].map(c=>box(bars,c,0,0,0,.1,.1,1))
  }
  r.bars.visible=d.lines!==false&&a.driving;
  if(!r.bars.visible)return;
  for(const b of r.strips)b.visible=false;
  function mark(i,x,z,h,L,yaw,w=.13){
   const b=r.strips[i];b.visible=true;b.position.set(x,h,z);b.scale.set(w,.066,L);b.rotation.y=yaw
  }
  const s=Math.sin(a.yaw),c=Math.cos(a.yaw);
  if(a.backing||a.gearbox.reverse){
   for(const side of [-1,1])mark(side<0?3:4,a.p.x+c*side*1.52-s*6,a.p.z-s*side*1.52-c*6,.27,10,a.yaw,.18)
  }
  if(!j?.manual||!j.working)return;
  const f=a.field,o=a.ops,w=o.passWidth(f,j.lane,j.span)*3,along=o.toolReach(j.id)+2;
  for(const side of [-1,1])mark(side<0?0:1,a.p.x+c*side*w+s*along,a.p.z-s*side*w+c*along,.29,6,a.yaw);
  const next=o.pendingLanes(j).filter(l=>l!==j.lane).sort((l,k)=>Math.abs(j.lane-l)-Math.abs(j.lane-k))[0];
  if(next!==undefined)mark(2,o.passX(f,next,j.span),(f.north+f.south)/2,.27,f.south-f.north,0,.22);
  let n=5;
  for(const i of j.ids){
   if(j.hit.has(i)||o.passOf(i,j.span)!==j.lane)continue;
   const p=a.cells[i].position;
   if((p.z-a.p.z)*c<o.toolReach(j.id)-.9){mark(n++,p.x,p.z,.35,1.5,pi/2,.25);if(n===9)break}
  }
 }
 function turn(a){
  const resume=a.cruise;a.ops.halt();
  if(!d.turn||!a.ops.pendingLanes(a.job).length)return false;
  a.ops.nextPass();a.cruise=resume;return true
 }
 return {d,build,along,enter,bakeDistricts,divide,stream,carry,cross,checkpoint,mount,unmount,step,home,toGate,busy,routes,links,zone,assist,remember,guides,turn,ride,onFoot,showMachine,driveHome,
  get driving(){return driving},get tractor(){return tractor},get reverse(){return d.reverse!==false},get region(){return current}}
})();
