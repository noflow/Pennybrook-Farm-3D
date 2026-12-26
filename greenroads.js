'use strict';
// Districts share one world clock and inventory. A road portal changes scale
// only at the threshold between the home lane and the full-size machinery yard.
const greenroads=(()=>{
 const kit=farm.machinery,d=farm.roads??={names:{},views:{},plans:[],parcels:{},office:1};
 const X=-9.37,Z=10,edge=88.48,road=-22.7,down=new Set();
 const busy=a=>!!(a&&(a.job||a.utility||a.trip||a.unloading||a.transfer||a.operator));
 let current='',held=null,crossing=null,tractor=null,driving=false,flashTimer,homeGate,arch;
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
  districts.divide(root,new Set([...Object.values(structures).flatMap(o=>o.nodes),...clouds,homeGate]));
  stream(true)
 }
 function stream(init=false){
  if(room||voyage)return;
  const name=districts.focus(pos,init).name;
  // Keep the gateway from obstructing the camera after crossing it.
  const dz=camera.position.z-pos.z;
  const gateX=dz>0?mix(pos.x,camera.position.x,clamp((Z-pos.z)/dz,0,1)):pos.x;
  arch.visible=!(pos.z<Z&&camera.position.z>Z&&Math.abs(gateX-X)<2.65+Math.min(4.3,(camera.position.z-Z)*camera.aspect*.52));
  if(Math.abs(pos.x-X)<9&&pos.z>2&&pos.z<15)machinery.prepare();
  if(driving&&riding)onFoot();
  if(init){current=name;chip.hidden=true}else announce(name)
 }
 function lane(g){
  const post=0x885133,trim=0xffe7af;
  box(g,0xc89865,0,.015,1,3.52,.041,9.6);
  for(const s of [-1,1]){
   box(g,0xdcb988,s*.76,.041,1,.53,.019,9.6);
   box(g,post,s*1.73,1.74,0,.21,3.48,.22);
   for(let y of [.25,2.49,3.57])box(g,trim,s*1.73,y,0,.27,.15,.27);
   for(let i=-1;i<=1;i+=2){
    const x=s*1.87;
    box(g,post,x,.51,i*2.05,.14,1.02,.14);
    box(g,trim,x,1.03,i*2.05,.17,.1,.17);
    for(const y of [.37,.81])rod(g,0xffce85,[x,y,i*2.05],[s*1.73,y,0],.065,5)
   }
   box(g,0x32625b,s*1.73,3.75,0,.34,.16,.34);
   gem(g,0xffc343,s*1.73,3.9,0,.29,.3,.29);
   for(let j=0;j<14;j++)box(g,0xe5c38e,s*(1.16+.37*Math.sin(j*7)),.045,-3+j*.53,.08,.019,.1)
  }
  box(g,post,0,3.14,0,3.65,.85,.23);
  box(g,0x225956,0,3.6,0,3.94,.16,.46)
 }
 function build(){
  homeGate=group(scene,X,0,Z);arch=group(homeGate);
  const t=group(arch);lane(t);bake(t,false);
  const gravel=group(homeGate);box(gravel,0xc89865,0,.014,1,3.52,.038,9.6);
  for(const s of [-1,1])box(gravel,0xdcb988,s*.76,.039,1,.53,.016,9.6);bake(gravel,false);
  board(arch,'HOME FARM',0,3.15,0,3.37,.72,0x217468,'FARMSTEAD',.34);
  for(const s of [-1,1])block(X+s*1.81,Z,.21,4.12);
  fieldDesk.names();
  arch.add(windowToFields)
 }
 // Broad Acres has a different world scale. Project the other scene onto
 // the inside of the gate, using the four edges as the camera frustum.
 // On a phone this costs one small render only while facing the opening.
 const doorTarget=new T.WebGLRenderTarget(384,320);
 const doorLens=new T.PerspectiveCamera(),eye=V(),ray=V();
 function portal(){
  const plane=new T.Mesh(new T.PlaneGeometry(3.32,2.7),new T.MeshBasicMaterial({map:doorTarget.texture,side:T.FrontSide,toneMapped:false,fog:false}));
  plane.position.set(0,1.35,.012);plane.visible=false;
  // Look through the back of the gate with the texture facing the walker.
  plane.geometry.scale(-1,1,1);
  return plane
 }
 const windowToFields=portal(),windowToHome=portal();
 let nextDraw=0,prior=null;
 function preview(a){
  const back=!!a,plane=back?windowToHome:windowToFields;
  plane.visible=false;
  if(!plane.parent||(!back&&(room||voyage||Math.abs(pos.x-X)>11||pos.z<Z-18||pos.z>Z+.1)))return;
  if(back&&(a.p.x<edge-28||Math.abs(a.p.z-road)>23))return;
  const target=back?scene:machinery.preview?.scene;
  if(!target)return;
  const lens=back?a.camera:camera,anchor=plane.parent;
  anchor.updateWorldMatrix(true,false);
  anchor.worldToLocal(eye.copy(lens.position));
  if(eye.z>=-.09||Math.abs(eye.x)>-eye.z*1.96+1.65)return;
  const point=ray.setFromMatrixPosition(anchor.matrixWorld);
  point.y=back?3.05:1.35;
  point.project(lens);
  if(point.z>1||point.z< -1||Math.abs(point.x)>1.56||Math.abs(point.y)>1.62)return;
  plane.visible=true;
  const now=performance.now();
  if(prior===target&&now<nextDraw)return;
  prior=target;nextDraw=now+(eye.z< -9?108:48);
  const scale=back?1:2.25,n=-eye.z*scale;
  if(back){
   doorLens.position.set(X-eye.x,eye.y,Z-eye.z);
   doorLens.rotation.set(0,0,0)
  }else{
   doorLens.position.set(edge-eye.z*scale,eye.y*scale,road-eye.x*scale);
   doorLens.rotation.set(0,pi/2,0);
   const [key,fill]=machinery.preview.previewLights;
   key.position.set(-15,27,9);key.color.copy(sun.color);key.intensity=sun.intensity*.84;
   fill.intensity=ambient.intensity;fill.color.copy(ambient.color);
   target.fog.color.copy(scene.fog.color);target.fog.near=n+17;target.fog.far=n+68;target.background=target.fog.color;
   machinery.preview.mill.rotation.z=-clock*.48*horizon.wind(farm.day)
  }
  doorLens.near=n;doorLens.far=n+95;
  doorLens.projectionMatrix.makePerspective((eye.x-1.66)*scale,(eye.x+1.66)*scale,(2.7-eye.y)*scale,-eye.y*scale,n,n+95);
  doorLens.projectionMatrixInverse.copy(doorLens.projectionMatrix).invert();
  const previous=renderer.getRenderTarget(),map=surface.contactMap.value;
  const shadow=renderer.shadowMap.needsUpdate;
  windowToFields.visible=windowToHome.visible=false;
  try{
   if(!back)surface.contactMap.value=null;
   renderer.shadowMap.needsUpdate=false;
   renderer.setRenderTarget(doorTarget);renderer.render(target,doorLens)
  }finally{
   renderer.setRenderTarget(previous);renderer.shadowMap.needsUpdate=shadow;
   surface.contactMap.value=map;plane.visible=true
  }
 }
 function fade(from,cam){
  if(quietMotion.matches)return;
  const el=document.createElement('canvas'),src=renderer.domElement;
  el.width=Math.min(1080,src.width);el.height=Math.round(src.height*el.width/src.width);
  el.className='roadFade';renderer.render(from,cam);
  el.getContext('2d').drawImage(src,0,0,el.width,el.height);document.body.append(el);
  requestAnimationFrame(()=>{const tween=el.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.025)'}],{duration:245,easing:'ease-out',fill:'forwards'});tween.onfinish=()=>el.remove()});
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
 function cross(old){
  if((route.length&&!destination?.gate)||Math.abs(pos.x-X)>1.54||old.z>=Z||pos.z<Z||lift>.1)return false;
  crossing={yaw:yaw-pi/2,angle:heading-pi/2,offset:pos.x-X,drive:driving};
  fade(scene,camera);parkHome(true);dismount();machinery.enter('gate');return true
 }
 function toGate(){
  if(machinery.active)return returnLane();
  closePanel();if(voyage)endVoyage();if(room)leaveRoom();
  if(pos.z>=Z){travel({x:X,z:Z-1,gateApproach:true},true);return}
  travel({x:X,z:Z+.72,gate:true},true)
 }
 function returnLane(next){
  const a=machinery.zone;if(!a||busy(a))return;
  closePanel();a.ops.trip([...a.ops.toYard(a),V(79,0,road),V(edge+.4,0,road)],'Home Farm',()=>{a.view.yaw=-pi/2;home(true,next)})
 }
 function parkHome(remove=false){
  if(driving){driving=false;resetPuppy();sound.motor(null)}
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
  const {x,z,angle}=d.valley;tractor.position.set(x,ground(x,z)+.02,z);tractor.rotation.y=angle
 }
 function driveHome(dt){
  if(!driving)return;
  for(const child of tractor.children)if(child.userData.roadWheel)child.rotation.x+=moveSpeed*dt/child.userData.roadWheel;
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
  a.road={root:m?.root,model:m,keys,prevX:0};
  const g=group(a.scene,edge,0,road);g.rotation.y=pi/2;g.scale.setScalar(2.25);
  lane(g);county.batch(a,g,farmstead.scenery);
  g.add(windowToHome);
  const name=county.sign(a,edge,road,'HOME FARM','#215f57',7.2);name.rotation.y=pi/2;
  name.position.y=3.03;
  boxRoad(a);fieldDesk.yard(a);
  if(m&&!kit.parked&&d.park&&(dest==='gate'||!a.driving||dest==='resume')){
   const q=d.park;m.root.position.set(q.x,.04,q.z);m.root.rotation.y=q.yaw;
   if(dest==='resume'){a.p.set(q.x,0,q.z);a.yaw=q.yaw}
  }
  if(dest==='gate'){
   a.site=null;a.driving=!!(m&&!kit.parked&&p?.drive);
   a.p.set(edge-2.9,0,road+clamp(p?.offset||0,-1.3,1.3));a.yaw=p?.angle??-pi/2;
   a.view.yaw=p?.yaw??pi/2;a.view.orbit=true;a.road.entry=true;
   handoff(keys)
  }
  a.road.prevX=a.p.x;
  cameraMode(a,true);announce(a.p.z>193?'Countryside':'Broad Acres')
 }
 function boxRoad(a){
  const g=group(a.scene);
  box(g,0xc39864,80,.022,road,15,.044,7.9);
  for(const s of [-1,1])box(g,0xe0b681,80,.058,road+s*1.67,15,.026,1);
  county.batch(a,g)
 }
 function unmount(a){windowToHome.removeFromParent();checkpoint();a.road=null}
 function home(via=false,next){
  const a=machinery.zone;if(!a||a.transfer||a.unloading||a.trip)return;
  if(a.operator||a.utility){closePanel();machinery.leave();warp(X,Z-1.4,pi,0);saveFarm();return}
  if(a.job)a.ops.finish(true);
  const drive=via===true&&a.driving,angle=a.yaw+pi/2,viewAngle=a.view.yaw+pi/2;
  const offset=clamp(a.p.z-road,-1.12,1.12);
  closePanel();fade(a.scene,a.camera);machinery.leave();
  warp(X+(via?offset:0),Z-1.4,via?angle:pi,via?viewAngle:0);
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
  if(!busy(a)&&r.prevX<edge&&a.p.x>=edge&&Math.abs(a.p.z-road)<3.33){home(true);return true}
  r.prevX=a.p.x;
  announce(a.p.z>193?'Countryside':a.p.z>80?'South Plains':'Broad Acres');
  cameraMode(a);fieldDesk.shutters(a,dt);
  return false
 }
 function links(){
  if(machinery.active)option('home','Take the home road','Leave by the east gate',()=>returnLane());
  else option('tractor','Farmstead gate','Follow the gravel lane to Broad Acres',toGate);
  option('atlas','Field map','Crops, jobs and farm office',fieldDesk.open)
 }
 function routes(){
  dialog('Farm roads','atlas','roadBook');
  simpleUI.returnTo(()=>machinery.active?$('#driveMenu').click():simpleUI.menu());
  const a=machinery.zone;
  if(!a){links();option('sprout','Farm hub','Drivers, drone, dog and workshops',()=>croft.hub());if(tractor&&!room&&!driving)option('tractor','Drive tractor','Return to the driver’s seat',()=>{closePanel();ride()})}
  else{
   option('home','Return home','Park here and go back on foot',()=>home());
   option('tractor','Take the home road','Through the east gate with your vehicle',()=>returnLane());
   for(const [id,label,art] of [['shed','Equipment shed','tractor'],['barn','Sunny Barn','barn'],['silo','Grain silos','wheat']])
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
 return {d,build,preview,bakeDistricts,divide,stream,carry,cross,checkpoint,mount,unmount,step,home,toGate,busy,routes,links,zone,assist,remember,guides,turn,ride,onFoot,showMachine,driveHome,
  get driving(){return driving},get tractor(){return tractor},get reverse(){return d.reverse!==false},get region(){return current}}
})();
