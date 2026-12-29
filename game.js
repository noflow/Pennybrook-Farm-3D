'use strict';
const env=landscape();buildings();
makeGarden();town();flowerBeds();fishingPier();farmProjects();fairGround();buildFarmsteads();districts.details();makerLand();buildShore();deliveries.build();raceBooth();aquarium.outside();fairgrounds.build();greenroads.build();
let hero=farmer(farm.look);
const quietMotion=matchMedia('(prefers-reduced-motion: reduce)');
const dog=petCentre.walker(),dogPos=dog.root.position,pos=V(),crumbs=[];
const footShade=contact(scene,0,0,1.62,1.3),pawShade=contact(scene,0,0,1.15,1);
const drops=group(scene);
for(let i=0;i<12;i++)oval(drops,i%2?0xa6f8fa:0x49c6eb,0,0,0,.056,.117,.057,6);
const targetRing=ring(scene,flatLamp,0,0,0,.32,.044);targetRing.rotation.x=pi/2;
const keys=new Set(),touches=new Map(),stick=$('#stick');
let yaw=0,pitch=.34,zoom=7.6,heading=pi,running=false,autoYaw=null,axisX=0,axisY=0,joyId=-1;
let route=[],destination=null,active=null,clock=0,moveSpeed=0,petUntil=0,work=null,saveIn=4;
function saveFarm(){
 greenroads.checkpoint();fairgrounds.reconcile();horizon.record();farmworks.record();
 const previous=chapter();
 if(previous<9){growing.invalidate();growing.record(previous)}
 if(voyage)recordVoyage();
 const point=voyage?pierStop:doorMotion?.origin||pos;
 Object.assign(farm,{x:point.x,z:point.z,yaw:voyage?pi:yaw,angle:voyage?0:heading});
 const savedBefore=canSave;
 canSave=false;
 if(slotReady())try{
  const raw=JSON.stringify(farm);
  localStorage.setItem(saveKey,raw);openedSave=raw;canSave=true;saveIssue=''
 }catch{saveIssue='storage'}
 if(chapter()!==previous){
  if(canSave)growing.reveal(previous);
  else growing.rollback(previous)
 }
 if(savedBefore&&!canSave)tell('Saving paused · System → Backups & transfer','bag');
 else if(!savedBefore&&canSave)tell('Farm saved again','bag');
 updateQuestBadge();saveIn=4
}
function retireFarmer(model){
 model.removeFromParent();
 // Only the baked meshes belong to this outfit. Tools share cached primitives.
 model.traverse(o=>{if(o.isMesh&&(o.material===figurePaint||o.material.userData.printed))o.geometry.dispose()})
}
function changeLook(){
 retireFarmer(hero.root);
 hero=farmer(farm.look);hero.root.position.copy(pos);hero.root.rotation.y=heading;previewLook($('#face'),true)
}
let mirrorBackdrop;
function fittingLight(){
 if(mirrorBackdrop)return mirrorBackdrop;
 const bg=document.createElement('canvas');bg.width=bg.height=256;
 const ctx=bg.getContext('2d'),light=ctx.createRadialGradient(89,81,0,120,110,180);
 light.addColorStop(0,'#fff4c7');light.addColorStop(.65,'#b9d9c4');light.addColorStop(1,'#6dac9f');
 ctx.fillStyle=light;ctx.fillRect(0,0,256,256);
 ctx.save();ctx.translate(130,238);ctx.scale(1,.15);
 const shade=ctx.createRadialGradient(0,0,0,0,0,76);
 shade.addColorStop(0,'#1c4134ac');shade.addColorStop(1,'#18584a00');
 ctx.fillStyle=shade;ctx.fillRect(-80,-80,160,160);ctx.restore();
 mirrorBackdrop=new T.CanvasTexture(bg);mirrorBackdrop.colorSpace=T.SRGBColorSpace;
 return mirrorBackdrop
}
function previewLook(thumb,badge=false,angle=-.22,sample=null,close=false){
 const subject=sample?farmer(sample):hero,model=subject.root,oldPosition=model.position.clone(),oldTurn=model.rotation.y,visible=model.visible;
 subject.animate(.3,1.56,0,false,{portrait:true});model.visible=true;
 const photo=new T.Scene(),lens=new T.PerspectiveCamera(34,thumb.width/thumb.height,.05,10);
 photo.background=badge?new T.Color(0x52bfa9):fittingLight();
 const key=new T.DirectionalLight(0xfff1d9,2.15);key.position.set(-3,5,4);
 const rim=new T.DirectionalLight(0xffe7ad,1.72);rim.position.set(4,2,-3);
 photo.add(new T.HemisphereLight(0xeefaff,0xffd6b2,1.78),key,rim,model);
 lens.position.set(0,badge?1.818:close?1.38:1.59,badge?1.985:close?2.38:4.24);lens.lookAt(0,badge?1.627:close?1.04:1.134,0);
 model.position.set(0,0,0);model.rotation.y=angle;
 const w=canvas.width,h=canvas.height,s=Math.min(w/thumb.width,h/thumb.height);
 renderer.setViewport(0,0,s*thumb.width/renderer.getPixelRatio(),s*thumb.height/renderer.getPixelRatio());
 renderer.render(photo,lens);thumb.getContext('2d').drawImage(canvas,0,h-s*thumb.height,s*thumb.width,s*thumb.height,0,0,thumb.width,thumb.height);
 renderer.setViewport(0,0,innerWidth,innerHeight);
 if(sample)retireFarmer(model);
 else{scene.add(model);model.position.copy(oldPosition);model.rotation.y=oldTurn;model.visible=visible}
 renderer.render(scene,camera)
}
let lift=0,rise=0,grounded=null,followRoute=false;
function jump(){
 if(greenroads.driving||faraway.hauling())return;
 if(doorMotion||panel.open||lift>0||rise>0)return;
 rise=riding?8.5:farm.boots?8.95:7.82;work=null;helpUntil=0
}
function canWalk(x,z,vault=false){
 if(!room)return valleyWalkable(x,z,vault);
 if(room.id==='barn')return Math.abs(x)<7.57&&z>=-6.16&&z<=3.972&&(z<=3.76||Math.abs(x)<.836)&&clearOfObjects(blockers,x,z,vault);
 if(Math.abs(x)>4.81||z< -3.61||z>3.972||z>3.763&&Math.abs(x)>.836)return false;
 return clearOfObjects(blockers,x,z,vault)
}
function valleyWalkable(x,z,vault=false){
 if(x<6&&raising.blocked(x,z))return false;
 if(x<westLimit||x>71.68||z< -38.9||z>31.9&&!coastWalkable(x,z))return false;
 if(x>=17){
  if(!insideFarmGates(x,z))return false
 }else if(x>riverX(z)&&(z< -13||z>13))return false;
 if(Math.abs(x-17)<.407&&Math.abs(z-townZ)>1.17)return false;
 if(Math.abs(x-riverX(z))<2.07&&Math.abs(z-bridgeZ)>.88&&!(Math.abs(z-2.2)<.72&&x<riverX(2.2)-.73))return false;
 return clearOfObjects(obstacleGrid?obstaclesNear(x,z):exterior.blockers,x,z,vault)
}
function clearOfObjects(objects,x,z,vault){
 for(const o of objects)if(!(vault&&o.low)&&Math.abs(x-o.x)<o.w+.29&&Math.abs(z-o.z)<o.d+.29)return false;
 return true
}
function ground(x,z){return room?.069:outdoorGround(x,z)}
// Follow continuous slopes exactly, even at a gallop. Keep easing onto a
// raised planting bed, dock or doorway where the floor changes in one step.
function stepHeight(p,from,floor,blend){
 if(!room&&floor>0&&uplands.height(p.x,p.z)>0)return floor;
 return mix(from,floor,blend)
}
function outdoorGround(x,z){
 if(z>31.9)return coastHeight(x,z);
 if(Math.abs(x+68)<1.22&&z>=-20.1&&z<=-16.5)return .216;
 if(Math.abs(x-31.263)<.765&&z>friendFarms[1].z-2.29&&z<friendFarms[1].z-.48)return .315;
 if(x>=20.85&&x<31.1&&Math.abs(z-townZ)<9.01)return .062;
 for(let p of plots)if(p.art.visible&&Math.abs(p.x-x)<.69&&Math.abs(p.z-z)<.7)return .171;
 return bridgeHeight(x,z)+uplands.height(x,z)
}
function releaseControls(){
 axisX=axisY=0;joyId=-1;$('#thumb').style.transform='';keys.clear();touches.clear();
}
function stopMoving(){
 acresPlus.road.gearbox.velocity=0;
 if(voyage)cancelCourse();
 if(work?.roundRun)delete work.roundRun;
 if(work?.fillFor)delete work.fillFor;
 releaseControls();destination=null;route=[];autoYaw=null;moveSpeed=0;followRoute=false
}
let viewTilt,viewLength,toolFocus=0,gardenFocus=0;
function warp(x,z,turn,view){
 hoofprints.clear();
 greenroads.onFoot();
 dismount();rideButton();
 chips.clear();settleResource(null);
 ripples.visible=drops.visible=false;landedAt=-2;viewTilt=viewLength=null;toolFocus=gardenFocus=0;reward=null;gesture.hidden=true;cancelFetch();
 stopMoving();work=null;lift=rise=0;grounded={x,z};active=null;heading=turn;yaw=view;pitch=.30;zoom=7.6;
 pos.set(x,ground(x,z),z);hero.root.position.copy(pos);hero.root.rotation.y=turn;
 resetPuppy();if(!room&&districts.ready)greenroads.stream(true)
}
function clearPath(a,b,walkable=canWalk){
 const n=Math.ceil(dist(a,b)/.129);
 for(let i=1;i<=n;i++)if(!walkable(mix(a.x,b.x,i/n),mix(a.z,b.z,i/n)))return false;
 return true
}

function nearby(s){return dist(pos,s)<=s.r&&clearPath(pos,s)}
function aim(s){
 if(dist(pos,s)>.08)heading=Math.atan2(s.x-pos.x,s.z-pos.z);
 hero.root.rotation.y=heading
}
// A literal tap on an empty plot can use the only seed. Following a map
// pin or a quest must never spend a seed as a side effect of walking.
let tappedBed=null;
function arrive(){
 const s=destination,direct=!!s&&s===tappedBed;
 tappedBed=null;
 destination=null;route=[];
 followRoute=false;
 if(!s?.kind){
  if(s?.townDesk)return townVisits.arrive(s.townDesk);
  if(s?.digGarden)return growing.dig();
  if(s?.fieldSite)return growing.expand('',true);
  if(s?.fixFence)return growing.fence(true);
  if(s?.gateSign)return farmSign.arrive();
  if(s?.visitMailbox)return villagePost.atBox();
  if(s?.meetGran)return homecoming.arrive(s.meetGran);
  if(s?.watch)return ranger.arrive(s.watch);
  if(s?.postcard)return postcards.arrive(s);
  if(s?.fetchStop)return fetchTrail.arrive(s.fetchStop);
  if(s?.gateApproach&&dist(pos,s)<.9){greenroads.along(s.trip);return}
  if(s?.gate&&dist(pos,s)<.9){greenroads.enter(s.trip);return}
  if(s?.visitFarm&&dist(pos,s)<.71){farmArrival(s.visitFarm);return}
  if(s===townCentre){
   autoYaw=-pi/2;pitch=.224;zoom=8.91;heading=pi*.5;
   if(dist(pos,townCentre)<2.2){
    adventures.discover('square');adventures.atSquare()
   }
   if(!panel.open&&innerWidth<841)tell('Pennybrook Square','town')
  }
  else if(s?.overview){autoYaw=s.view;pitch=.643;zoom=8.82;heading=pi+s.view}
  else if(s?.x===farmX&&s.z===4.95){autoYaw=0;pitch=.3;zoom=7.6}
  return
 }
 if((s.kind==='friend'||s.kind==='host')&&s.away)return visitNeighbour(s.index);
 if(!nearby(s)){
  // A moving neighbour can turn a corner between the last route check and arrival.
  // Only replan for a changed target, so an unreachable stop cannot recurse.
  if(s.kind==='friend'&&trackedPoint&&dist(s,trackedPoint)>.01)return travel(s,true);
  tell('Move closer to try again','boot');return
 }
 if(!room&&['fish','pier','woods','beach'].includes(s.kind))adventures.discover(s.kind);
 aim(s);active=s.roundStop?.target||(s.resident||s.sewing?places.find(o=>o.kind===s.kind):s);
 if(s.kind==='plot'){
  pitch=Math.max(pitch,.55);
  if(!helpingHands.firstRow(s)&&(Math.cos(yaw-heading)<-.58||Math.cos(yaw-heading)>.82))autoYaw=heading-pi-1.08
 }
 if(s.pourFor&&(!farm.water||!helpingHands.valid(s.pourFor)))return;
 if(s.fillFor&&!helpingHands.valid(s.fillFor))return;
 if(s.roundStop)return gardenRounds.arrive(s.roundStop);
 chore(s,direct)
}
function travel(s,guide=false,fromTap=false){
 if(doorMotion||panel.open||!s||work?.type==='refill'&&s.kind==='water')return;
 if(s.kind==='farmPath')return growing.next();
 if(!growing.allowed(s))return growing.later(s.kind);
 if(s.kind)greenroads.onFoot();
 if(s.kind==='mill'&&s.blocked)return husbandry.blockedMill();
 if(s.kind==='guide')return townPanel();
 if(s.kind==='sighting')return observeAnimal(s.animal);
 if(s.kind==='jobGuide')return walkToJob(friendFarms[s.index]);
 if(work?.type==='gather'&&(work.s===s||s.kind==='tree'&&work.s.orchardIndex===s.index))return bonusStrike();
 stopMoving();work=null;helpUntil=0;destination=s;
 tappedBed=fromTap&&s.kind==='plot'&&!farm.beds[s.index]?s:null;
 if(s.kind==='friend'){
  if(s.away)return visitNeighbour(s.index);
  trackedPoint={x:s.x,z:s.z};followCheck=clock+.32
 }
 if(s.kind&&nearby(s)&&(s.kind!=='gather'||dist(pos,s)<.29)){arrive();return}
 route=findPath(s,s.kind==='gather'?.17:s.kind==='hive'?.41:s.kind?(s.kind==='plot'?1.28:s.kind==='friend'?1.15:1.02):.24);
 if(!route.length){arrive();return}
 if(guide&&!room&&!(gardenFocus>.5&&helpingHands.firstRow(s))&&!(s.digGarden&&quietMotion.matches)){
  followRoute=true;autoYaw=Math.atan2(pos.x-s.x,pos.z-s.z);
  // A shallow camera hides the first few turns behind the farmer's hat.
  pitch=s.kind==='plot'?.52:adventures.arrowsOn()&&dist(pos,s)>6?.54:.297
 }
}
function useNearby(){
 if(helpingHands.cancel()||gardenRounds.cancel()||adventures.stopTrip())return;
 if(greenroads.driving)return greenroads.onFoot();
 if(work?.type==='gather')return bonusStrike();
 if(active&&raising.advance(active))return;
 const shopper=highStreet.readyHere(active);
 if(shopper)return highStreet.customer(shopper.id);
 if(active?.hoe)return smallholding.book();
 if(active)travel(active,false,true);else travel(goal()[2],true)
}
function centerView(){
 if(room){zoom=7.6;return}
 if(localFarm()){viewFarm(localFarm());return}
 if(inWilds()){pitch=.39;zoom=8;autoYaw=Math.atan2(pos.x-farmX,pos.z-4);return}
 if(inTown()){pitch=.224;zoom=8.91;autoYaw=-pi/2;return}
 pitch=.36;zoom=7.6;autoYaw=Math.atan2(pos.x-farmX+2.4,pos.z-2)
}
let reward=null;
const gesture=$('#gesture');
function celebrate(at,h,symbol){
 if(quietMotion.matches)return;
 gesture.innerHTML=icon(symbol);reward={at,h,start:clock}
}
function showGesture(){
 if(!reward)return;
 const {at,h,start}=reward,u=(clock-start)/1.08;
 if(u>1){gesture.hidden=true;reward=null;return}
 const a=project(at.x,(room?0:uplands.height(at.x,at.z))+h+.62*(1-(1-u)**2),at.z);
 gesture.hidden=!a.visible;
 const size=Math.min(1,u*6)*(1+.16*Math.sin(u*12)*Math.exp(-u*2));
 gesture.style.opacity=clamp((1-u)*3.5,0,1);
 gesture.style.transform='translate('+Math.round(a.x)+'px,'+Math.round(a.y)+'px) scale('+size+') rotate('+Math.sin(u*9)*7+'deg)'
}
function perform(s,type){
 dismount();
 if(type==='feed')celebrate(s,1.14,'heart');
 work={s,type,elapsed:0,origin:pos.clone(),startFill:farm.water/capacity()};aim(s);
 if(type==='refill'){
  heading=s.falls?pi:pi/2;hero.root.rotation.y=heading;
  if(!quietMotion.matches)autoYaw=s.falls?-1.08:-pi+.035
 }
 if(type==='water'){if(!helpingHands.firstRow(s))autoYaw=heading-pi-1.1;pitch=Math.max(.47,pitch)}
}
function tapWorld(x,y){
 if(voyage)return seaTap(x,y);
 if(room&&marketDay.touch(x,y))return;
 if(doorMotion)return;
 // The cloth hangs in front of the larger storefront tap target.
 if(chapter()>=8&&!room&&textiles.tapWindow(x,y))return;
 if(!room&&ownWorld.tap(x,y))return;
 if(!room&&inspections.valley(x,y))return;
 const dogHit=project(dogPos.x,dogPos.y+.55,dogPos.z);
 if(dog.root.visible&&dogHit.visible&&Math.hypot(x-dogHit.x,y-dogHit.y)<clamp(innerHeight/zoom*.47,26,76)){
  dismount();if(petCentre.active())petCentre.card(petCentre.active());else petPanel('dog');return
 }
 if(!room&&county.villageTap(x,y))return;
 if((adventures.aquariumOpen()&&aquarium.tap(x,y))||(chapter()>=8&&growing.hasMill()&&husbandry.tapMill(x,y)))return;
 if(room&&cottageAt(room.id)){
  const f=cottageAt(room.id),a=rayToGround(x,y,.96);
  if(a&&Math.abs(a.x-f.desk.x)<1.26&&Math.abs(a.z+.303)<.78)return travel(f.desk,true)
 }
 if(room?.id==='barn'&&(homelands.tap(x,y)||chapter()>=5&&herdArt.tapStall(x,y)))return;
 if(room?.id==='home'&&familyHome.tap(x,y))return;
 if(room?.id==='workshop'&&tapFurnace(x,y))return;
 if(room?.id==='mine'&&!work){
  const a=project(0,3.53,-3.2),b=project(0,.05,-3.2);
  if(Math.abs(x-a.x)<Math.max(21,Math.abs(b.y-a.y)*.4)&&y>a.y-8&&y<b.y+4)
   return travel(places.find(s=>s.kind==='mineLift'),true)
 }
 if(chapter()===9&&!room&&workers.tap(x,y))return;
 if(chapter()>=8&&!room&&textiles.tap(x,y))return;
 if(adventures.open()&&!room&&(tapCoast(x,y)||spotAnimal(x,y)||tapOuting(x,y)))return;
 if(adventures.open()&&tapGather(x,y))return;
 if(!room&&pos.x<-13&&tapTree(x,y))return;
 if(!room){
  // Tap a walker in front of the shops before checking the door behind them.
  let best=null,score=Infinity;
  for(const {s} of activePeople){
   if(s.away||!growing.allowed(s)||pinObscured(s))continue;
   const floor=room?0:uplands.height(s.x,s.z);
   const top=project(s.x,floor+1.96,s.z),foot=project(s.x,floor+.08,s.z);
   const w=Math.max(easyTap.on?29:18,Math.abs(top.y-foot.y)*.264),dx=Math.abs(top.x-x);
   const pad=easyTap.on?14:0;
   if(!top.visible||dx>w||y<top.y-6-pad||y>foot.y+4+pad)continue;
   const d=dx+.1*Math.abs(y-(top.y+foot.y)/2);
   if(d<score){best=s;score=d}
  }
  if(best)return travel(best,true);
  if(chapter()===9&&pos.x>14&&(tapFriendFarm(x,y)||deliveries.tap(x,y)))return;
  if(pos.x>14)for(const shop of shops){
   const door=doors[shop.id],a=project(door.x+.63,3.65,door.z);
   const left=project(door.x+.63,3.65,door.z-1.69);
   if(a.visible&&Math.abs(y-a.y)<Math.max(18,Math.abs(left.x-a.x)*.34)&&Math.abs(x-a.x)<Math.max(25,Math.abs(left.x-a.x))){
    travel(door,true);return
   }
  }
 }
 let animal=null,nearest=Infinity;
 for(const s of places)if(s.livestock&&!s.away){
  const a=project(s.anchor.x,s.h*.57,s.anchor.z),b=project(s.anchor.x,.03,s.anchor.z);
  const size=Math.max(easyTap.on?32:24,Math.abs(a.y-b.y)*1.03);
  const delta=Math.hypot(x-a.x,y-a.y);
  if(a.visible&&delta<size&&delta<nearest&&(room||!pinObscured(s))){nearest=delta;animal=s}
 }
 if(animal)return travel(animal,true);
 let p=rayToGround(x,y,.18);
 const tile=!room&&p&&plots.find(s=>s.art.visible&&Math.abs(s.x-p.x)<.75&&Math.abs(s.z-p.z)<.78);
 if(tile){travel(tile,!!ownWorld.get().steps,true);return}
 if(!room){
  // Keep the precise ground hit first. A miss beside a tiny plus or growing
  // plant goes to the closest visible centre, independent of planting order.
  let best=null,radius=easyTap.on?30:26;
  for(const s of plots){
   if(!s.art.visible)continue;
   if(!farm.beds[s.index]?.age&&(!easyTap.on||dist(pos,s)>13))continue;
   const a=project(s.x,s.h*.54,s.z),d=Math.hypot(a.x-x,a.y-y);
   if(a.visible&&d<radius&&!pinObscured(s)){best=s;radius=d}
  }
  if(best)return travel(best,!!ownWorld.get().steps)
 }
 for(const s of places){
  if(!growing.allowed(s))continue;
  if(s.kind==='friend'||s.kind==='host'&&s.away)continue;
  if((room?.id==='home'||room?.id==='aquarium')&&s.anchor)continue;
  if(s.kind==='valleyStop'||s.kind==='gather'||s.kind==='tree'||s.kind==='plot'||s.livestock||s.kind==='festival'&&!fairDay())continue;
  if(s.kind==='spool'||s.kind==='shell'||s.kind==='hive'||s.kind==='stable'||s.kind==='trail')continue;
  if(s.kind==='keeper'){
   const npc=activePeople.find(n=>n.s===s),v=npc.a.root.position;
   let face=project(v.x,1.43,v.z);
   if(!s.away&&face.visible&&Math.hypot(face.x-x,face.y-y)<innerHeight*.088){travel(s,true);return}
   const top=rayToGround(x,y,.86);
   if(top&&Math.abs(top.x)<2.02&&Math.abs(top.z+1.33)<1.04){travel(s,true);return}
  }
  const floor=room?0:uplands.height(s.x,s.z);
  let a=project(s.x,s.h+floor,s.z),b=project(s.x,floor,s.z);
  if(a.visible&&Math.abs(x-a.x)<Math.max(easyTap.on?29:23,Math.abs(b.y-a.y)*.63)&&y>=a.y-25&&y<=b.y+10){travel(s,true);return}
 }
 p=rayToGround(x,y);
 if(!p)return;
 if(room){
  const width=room.id==='barn'?7.48:4.7;
  p.x=clamp(p.x,-width,width);p.z=clamp(p.z,room.id==='barn'?-6.07:-3.6,3.9);travel(p);return
 }
 if(Math.abs(p.x-riverX(p.z))<1.95&&Math.abs(p.z-bridgeZ)>1.3&&p.z>0&&p.z<4.7){goTo('water');return}
 p.x=clamp(p.x,westLimit+.02,71.65);p.z=clamp(p.z,-38.88,62.24);travel(p)
}
function steer(e){
 [axisX,axisY]=helpingHands.axis(stick,$('#thumb'),e)
}
stick.onpointerdown=e=>{if(joyId!==-1)return;joyId=e.pointerId;stick.setPointerCapture(joyId);steer(e)};
stick.onpointermove=e=>{if(joyId===e.pointerId)steer(e)};
stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{
 if(joyId===e.pointerId){axisX=axisY=0;joyId=-1;$('#thumb').style.transform=''}
};
canvas.onpointerdown=e=>{
 if(doorMotion||e.button!==0)return;
 canvas.setPointerCapture(e.pointerId);
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY,X:e.clientX,Y:e.clientY,drag:false});
 if(touches.size>1)touches.forEach(t=>t.drag=true);
 else if(!room&&!voyage)inspections.wait(e,touches)
};
canvas.onpointermove=e=>{
 const a=touches.get(e.pointerId);if(!a)return;
 const x=e.clientX,y=e.clientY;
 if(Math.hypot(x-a.X,y-a.Y)>easyTap.slop(e,6))a.drag=true;
 if(a.drag||touches.size===2)helpingHands.manualView();
 if(touches.size===2){
  const b=Array.from(touches.values()).find(p=>p!==a);
  zoom=clamp(zoom*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,Math.hypot(x-b.x,y-b.y)),4.6,11)
 }else if(a.drag&&!room){
  yaw-=(x-a.x)*.0068;pitch=clamp(pitch+(y-a.y)*.005,.16,1.19);autoYaw=null;followRoute=false;helpUntil=0
 }
 a.x=x;a.y=y
};
canvas.onpointerup=e=>{
 const a=touches.get(e.pointerId);touches.delete(e.pointerId);
 if(!a||a.drag||Math.hypot(e.clientX-a.X,e.clientY-a.Y)>easyTap.slop(e,6))return;
 if(easyTap.assisted(e)){easyTap.pulse(a.X,a.Y);tapWorld(a.X,a.Y)}
 else tapWorld(e.clientX,e.clientY)
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>touches.delete(e.pointerId);
canvas.onwheel=e=>{helpingHands.manualView();zoom=clamp(zoom+e.deltaY*.008,4.6,11);e.preventDefault()};
addEventListener('keydown',e=>{
 if(machinery.active||interiorEdit||studio||classic.active||doorMotion||panel.open||e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key.toLowerCase();
 if([' ','e','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
 keys.add(k);
 if(e.repeat)return;
 if(voyage){
  if(k==='e'||k===' ')seaAction();
  if(k==='m'||k==='b'||k==='escape')seaChart();
  return
 }
 if(k===' ')jump();
 if(k==='e')useNearby();
 if(k==='b')bagPanel();
 if(k==='g')openStudio();
 if(k==='m')openValleyMap();
 if(k==='h'&&chapter()===9)toggleRide();
 if(k==='r')craftBook();
 if(k==='c')centerView();
 if(k==='escape')helpPanel()
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',()=>{stopMoving();saveFarm()});
addEventListener('pagehide',saveFarm);
document.addEventListener('visibilitychange',()=>{lastFrame=0;if(document.hidden){stopMoving();saveFarm()}});
// The scoop, pour and landing all follow simulation time, including when paused.
const ripples=group(scene),glint=new T.MeshBasicMaterial({color:0xd3feff,transparent:true,opacity:.85});
for(let i=0;i<3;i++)ring(ripples,glint,0,.066+i*.002,0,.49,.019).rotation.x=pi/2;
ripples.visible=false;
function animateFarmer(dt,fast){
 chips.tick(dt);settleResource(work?.type==='gather'?work:null);
 const type=work?.type,duration=type==='gather'?(work.tool?work.swings*1.05:.91):({water:1.48,refill:2.32,pet:1.6,throw:.54,plant:1.04,harvest:1.1})[type]||1;
 const u=work?clamp((work.elapsed+=dt)/duration,0,1):0;
 const pose={air:easeInto(0,1.15,lift),land:Math.sin(pi*clamp((clock-landedAt)/.26,0,1))};
 const scoop=type==='refill',pour=type==='water';
 if(type==='raise'){
  const phase=(u*2)%1;
  Object.assign(pose,{tool:'hammer',phase,swing:Math.sin(pi*phase)**3,grip:1,tier:0,distance:1.21})
 }else if(type==='gather')gatherMotion(work,u,pose);
 else if(scoop||pour){
  pose.hold=span(u,0,.179,.873,1);
  pose.pour=pour?span(u,.14,.367,.646,.882):0;
  pose.dip=scoop?span(u,.168,.423,.543,.775):0;
  pose.kneel=scoop?span(u,.118,.419,.553,.865):.25*pose.pour;
  pose.fill=work.help!=null?1-.4*pose.pour:scoop?mix(work.startFill,1,easeInto(.393,.615,u)):mix(work.startFill,farm.water/capacity(),easeInto(.3,.737,u));
  if(scoop){
   pos.x=mix(work.origin.x,work.s.x,easeInto(0,.19,u));pos.z=mix(work.origin.z,work.s.z,easeInto(0,.19,u));
   hero.root.position.copy(pos);
   if(u>=.554&&!work.filled){
    work.filled=true;
    estate.saveChange(()=>{farm.water=capacity()});
    if(canSave){tell('Can refilled!','can');celebrate(work.s,1.27,'drop')}
    else tell(estate.retry(),'bag')
   }
  }
  if(u>=(scoop?.339:.243)&&!work.heard){work.heard=true;sound.play('water')}
 }else if(type==='harvestFruit'){pose.throwing=span(u,0,.354,.568,.91);pose.pick=pose.throwing}
 else if(type==='throw')pose.throwing=span(u,0,.266,.293,.918);
 else if(type==='pet'){pose.pat=pose.kneel=span(u,0,.237,.779,1)}
 else if(type){
  pose.kneel=span(u,0,.36,.509,.94);
  pose.pick=type==='harvest'?span(u,.396,.696,.792,1):span(u,0,.22,.225,.451)
 }
 horseMotion(dt,pose,fast);cycleClub.move(dt,pose);daylight.pose(pose,dt);marketDay.pose(pose);
 const interest=work?.s||active;
 if(interest&&!room?.interior&&moveSpeed<.48&&dist(pos,interest)<2.7&&dist(pos,interest)>.07){
  const a=Math.atan2(interest.x-pos.x,interest.z-pos.z)-heading;
  if(Math.cos(a)>.01){
   pose.interest=work?0:.72;pose.gaze=.37*Math.sin(a)
  }
 }
 if(reward)pose.cheer=clamp((1.31-clock+reward.start)*3.2,0,1);
 hero.animate(dt,clock,moveSpeed,fast,pose);
 handWork.paint(work,u);
 drops.visible=pour&&u>.295&&u<.834||scoop&&u>.375&&u<.849;
 ripples.visible=scoop&&u>.328&&u<.91;
 if(ripples.visible){
  if(work.s.falls)ripples.position.set(work.s.x-.469,.18,work.s.z-.705);
  else ripples.position.set(work.s.x+.705,0,work.s.z-.469);
  ripples.children.forEach((o,i)=>o.scale.setScalar(.084+1.61*clamp((u-.328-.073*i)*2.48,0,1)));
  glint.opacity=.84*span(u,.325,.413,.644,.91)
 }
 if(drops.visible&&pour){
  const source=hero.can.localToWorld(V(0,.056,.51));
  drops.children.forEach((o,i)=>{
   const t=(i/12+u*3.6)%1;
   o.position.set(mix(source.x,work.s.x,t)+.18*t*Math.sin(i*7),mix(source.y,.192,t*t),mix(source.z,work.s.z,t)+.18*t*Math.cos(i*9));
   o.scale.set(.056,.135,.056).multiplyScalar(.93*span(u,.295,.379,.736,.834))
  })
 }else if(drops.visible){
  const bottom=hero.can.localToWorld(V(0,-.273,.14));
  drops.children.forEach((o,i)=>{
   const t=(u-.375-i*.005)*4.87;
   if(t<=1){
    const k=clamp(t,0,1);
    o.position.set(ripples.position.x+.54*k*Math.cos(i*7.39),.057+1.63*k*(1-k),ripples.position.z+.52*k*Math.sin(i*7.39));
    o.scale.set(.071,.115,.073).multiplyScalar(k>0?.92:0)
   }else{
    const k=(u-.57)*4.9-i*.089;
    o.position.set(bottom.x+.071*Math.cos(i*8),mix(bottom.y,.045,k*k),bottom.z+.069*Math.sin(i*4));
    o.scale.set(.049,.113,.049).multiplyScalar(k>0&&k<1?.9:0)
   }
  })
 }
 if(u>=1){
  const run=work?.roundRun,refilled=work?.fillFor,complete=work?.complete;
  if(work?.help!=null)finishFarmHelp(work.help);
  work=null;complete?.();
  if(run)gardenRounds.finish(run);
  else if(refilled)helpingHands.pour(refilled)
 }
}
function walk(dt){
 const held=(a,b)=>Number(keys.has(a)||keys.has(b));
 let x=axisX+held('d','arrowright')-held('a','arrowleft'),z=axisY+held('s','arrowdown')-held('w','arrowup');
 const link=greenroads.carry();if(link)({x,z}=link);
 const fast=running||keys.has('shift'),stride=dt*(greenroads.driving?6:cycleClub.on()?(fast?8.64:5.82)*helpingHands.pace():riding?(fast?10.7:6.65):(fast?(farm.boots?7.38:5.85):3.18)*helpingHands.pace());
 const strength=Math.hypot(x,z),old=pos.clone();
 if(strength>.1||greenroads.driving&&!route.length&&acresPlus.road.gearbox.velocity>.03){
  route=[];autoYaw=null;destination=null;work=null;helpUntil=0;
  if(greenroads.driving)[x,z]=acresPlus.roadStep(x,z,dt);
  else{
   const a=Math.atan2(x,z)+yaw;heading=nearAngle(heading,a,1-Math.exp(-dt*19));
   x=Math.sin(a)*stride*Math.min(1,strength);z=Math.cos(a)*stride*Math.min(1,strength);
  }
  const steps=Math.max(1,Math.ceil(stride/.2));
  for(let i=0;i<steps;i++){
   if(canWalk(pos.x+x/steps,pos.z,lift>1.04))pos.x+=x/steps;
   if(canWalk(pos.x,pos.z+z/steps,lift>1.04))pos.z+=z/steps
  }
 }else if(route.length){
  const target=route[0],d=dist(pos,target),a=Math.atan2(target.x-pos.x,target.z-pos.z);
  if(followRoute&&d>1.2)autoYaw=a-pi;
  heading=nearAngle(heading,a,1-Math.exp(-dt*17));
  let f=Math.min(1,stride/Math.max(.0001,d));
  pos.x=mix(pos.x,target.x,f);pos.z=mix(pos.z,target.z,f);
  if(f>=1){route.shift();if(!route.length)arrive()}
  if(machinery.active)return;
 }
 if(!room&&greenroads.cross(old))return;
 moveSpeed=dist(pos,old)/dt;
 const wasLift=lift;
 if(lift>0||rise>0){
  lift=Math.max(0,lift+rise*dt-10*dt*dt);rise-=20*dt;
  if(!lift){landedAt=clock;rise=0;if(!canWalk(pos.x,pos.z)){pos.x=grounded.x;pos.z=grounded.z}}
 }
 if(canWalk(pos.x,pos.z)){grounded.x=pos.x;grounded.z=pos.z}
 const floor=ground(pos.x,pos.z);
 pos.y=stepHeight(pos,pos.y-wasLift,floor,1-Math.exp(-dt*16))+lift;
 if(strength>.1&&lift===0&&moveSpeed<.12&&pos.z>3.79&&room&&Math.abs(pos.x)<.87&&z>0){leaveRoom(true);return}
 if(!greenroads.driving&&strength>.1&&moveSpeed<.14&&!room&&lift===0){
  for(let s of Object.values(doors)){
   if(!nearby(s))continue;
   if(roomType(s.kind)?(x>0&&Math.abs(s.z-pos.z)<.78):(z*(s.face||1)<0&&Math.abs(s.x-pos.x)<.79)){openDoor(s.kind);return}
  }
 }
 hero.root.position.copy(pos);hero.root.rotation.y=heading;
 footShade.position.set(pos.x,floor+.028,pos.z);
 animateFarmer(dt,fast);
 if(!greenroads.driving)walkPuppy(dt);else greenroads.driveHome(dt);
 hoofprints.tick(dt);
 if(moveSpeed>.01||!active||active.hoe||!nearby(active)||!work&&life.reconsider(active)){
  let best=Infinity;active=null;
  for(let s of places){
   // Most of the valley is well beyond the farmer's reach.
   if(Math.abs(pos.x-s.x)>s.r||Math.abs(pos.z-s.z)>s.r||!growing.allowed(s))continue;
   if(s.fixture&&room?.interior&&s.kind!=='hall')continue;
   if((s.kind==='friend'||s.kind==='host')&&s.away)continue;
   if(s.kind==='shell'&&!s.model.visible)continue;
   if(s.kind==='spool'&&s.away)continue;
   if(s.kind==='gather'&&picked(s))continue;
   if(s.kind==='tree'&&!treeAvailable(s.index))continue;
   if(s.kind==='festival'&&!fairDay())continue;
   const d=dist(pos,s);if(d>s.r||!nearby(s))continue;
   const score=d-.36*Math.cos(heading-Math.atan2(s.x-pos.x,s.z-pos.z));
   const assist=helpingHands.active()&&s.kind==='plot'&&(dry(farm.beds[s.index])||farm.beds[s.index]&&ready(farm.beds[s.index])) ? .29 : 0;
   const weight=score-assist+life.priority(s);
   if(weight<best){best=weight;active=s}
  }
  if(!active)active=smallholding.suggest();
 }
}
function resize(){
 const a=innerWidth/innerHeight;
 renderer.setPixelRatio(horizon.pixelRatio()*daylight.resolution());
 renderer.setSize(innerWidth,innerHeight,false);
 camera.fov=room?(a<1?56:50):(a<1?62:a>1.95?52:55);camera.aspect=a;camera.updateProjectionMatrix()
}
function view(dt){
 adventures.routeMarks();
 if(voyage)return seaView(dt);
 if(room){indoorView(dt);return}
 if(autoYaw!==null){
  yaw=nearAngle(yaw,autoYaw,1-Math.exp(-dt*5.9));
  if(Math.abs(Math.sin((yaw-autoYaw)/2))<.002)autoYaw=null
 }
 // Ease into the garden close-up and the wide view as the path meets the square.
 const follow=1-Math.exp(-dt*(touches.size?25:10));
 const swinging=work?.type==='gather'&&work.tool&&!quietMotion.matches;
 const assist=helpingHands.view(active,dt),snap=viewLength==null;
 const length=riding||faraway.hauling()?Math.max(6.4,zoom)*(camera.aspect<.75?1.32:1.18):swinging?(camera.aspect<.75?5.75:5.08):(assist?.[1]??zoom)*(camera.aspect<.75?1.15:1.08-.08*clamp((pos.x-7)/6,0,1));
 const dip=work?.type==='refill'&&!quietMotion.matches?span(work.elapsed,.05,.79,1.725,2.32):0;
 const approach=doorMotion&&!quietMotion.matches?easeInto(0,.63,doorMotion.elapsed):0;
 viewTilt=mix(viewTilt??pitch,mix(swinging?.195:assist?.[0]??pitch,.385,dip),follow);
 viewLength=mix(viewLength??length,mix(length,(camera.aspect<.75?5.8:4.65),dip*.99+approach*.396),follow);
 toolFocus=mix(toolFocus,swinging?1:0,follow);
 gardenFocus=mix(gardenFocus,assist?.[2]?1:0,follow);
 const centerX=mix(pos.x,plots[1].x,gardenFocus),centerZ=mix(pos.z,plots[1].z+.25,gardenFocus);
 const targetY=mix(pos.y-lift*.82+(riding?.69:0)+mix(mix(2.17,.75,clamp((viewTilt-.34)/.8,0,1)),.805,dip)-approach*.633-.815*toolFocus,.63,gardenFocus);
 const slope=viewTilt;
 const horizontal=viewLength*Math.cos(slope);
 camera.position.set(centerX+Math.sin(yaw)*horizontal,targetY+Math.sin(slope)*viewLength,centerZ+Math.cos(yaw)*horizontal);
  camera.position.y=Math.max(camera.position.y,uplands.height(camera.position.x,camera.position.z)+1.02);
 const offset=(work?.s?.falls?-.385:.386)*dip;
 camera.position.x+=offset;
 camera.lookAt(centerX+offset+.54*toolFocus*Math.sin(heading),targetY,centerZ+.54*toolFocus*Math.cos(heading));camera.updateMatrixWorld();sky.position.copy(camera.position);townMotion();
 backdropFocus.value.set(pos.x,pos.y+1.25,pos.z);
 fadeScenery(dt,snap);
 showUpgrades();
 targetRing.visible=!!destination;
 if(destination)targetRing.position.set(destination.x,.066+ground(destination.x,destination.z),destination.z)
}
const mineLight=new T.Color();
const moonlight=new T.Color(0x9abfff),sunset=new T.Color(0xffaf83),nightBlue=new T.Color(0x243065),dusk=new T.Color(0xdc8490),night=new T.Color(0x080f3d);
const windows=[];
const smoke=Array.from({length:5},()=>{
 const puff=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xfff8da,transparent:true,depthWrite:false}));
 scene.add(puff);return puff
});
const butterfly=group(scene);
for(let sign of [-1,1]){
 const wing=group(butterfly);
 oval(wing,0xf48b20,sign*.084,0,.036,.188,.033,.202);
 oval(wing,0xffdf3f,sign*.066,0,-.078,.126,.034,.144);bake(wing,false)
}
function breeze(t){
 const calm=quietMotion.matches;
 smoke.forEach((puff,i)=>{
  puff.visible=!calm;
  if(calm)return;
  const u=(t*.223+i*.2)%1;
  puff.position.set(homeSite.x-1.95+1.46*u*u,5.637+2.53*u,homeSite.z-.8+.16*Math.sin(u*9));
  puff.scale.setScalar(.82+u*.98);puff.material.opacity=.46*(1-u)
 });
 butterfly.visible=!calm&&farm.minutes<1090;
 if(!butterfly.visible)return;
 butterfly.position.set(farmX+3.6*Math.sin(t*.41)+.21,.63+.27*Math.cos(t*2.18),1.57+1.45*Math.cos(t*.74));
 butterfly.rotation.y=t*.52;
 butterfly.children.forEach((wing,i)=>wing.rotation.z=(i?1:-1)*(.51+.71*Math.sin(t*20)))
}
for(let [x,y,z] of streetLights.map(p=>[p.x,3.315,p.z])){
 const glow=new T.Sprite(new T.SpriteMaterial({map:soft,color:0xffb545,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 glow.position.set(x,y,z);glow.scale.set(2.9,2.7,1);scene.add(glow);windows.push(glow)
}
streetGlow();farmLanterns();
for(const side of [-1,1]){
 glowAtSite('home',side*1.79,1.71,2.55,2.9,2.7);
 glowAtSite('barn',side*1.9,1.72,2.65,2.9,2.7)
}
// Project the animated joints onto the receiving surface. No extra depth
// pass is needed for footsteps, waves and jumps, even with shadows on Low.
const jointAt=V(),floorNormal=V(),localFront=V(0,0,1);
function followSun(){
 const targets=surface.puppet.value;
 function mark(i,node,y=0,z=0){
  node.localToWorld(jointAt.set(0,y,z));
  const d=(jointAt.y-walkerShadow.y)*castLine.z;
  targets[i].set(jointAt.x+d*castLine.x,jointAt.z+d*castLine.y)
 }
 mark(0,hero.body);mark(1,hero.head,.18);
 for(let i=0;i<2;i++){
  mark(2+i,hero.legs[i].foot,-.298,.068);mark(4+i,hero.arms[i].elbow,-.213,.047)
 }
 if(dog.root.visible&&pawShade.visible){
  mark(6,dog.root,.38,-.216);mark(7,dog.root,.59,.256)
 }else{targets[6].set(1e3,1e3);targets[7].copy(targets[6])}
}
function restShade(o){
 if(room)o.rotation.set(-pi/2,0,0);
 else uplands.align(o,o.position.x,o.position.z)
}
function light(){
 surface.time.value=clock;surface.dusk.value=0;
 surface.houseLight.value=clamp((farm.minutes-998)/147,0,1);
 const shade=walkerShadow;
 restShade(footShade);restShade(pawShade);
 if(horseRig?.shade.visible)restShade(horseRig.shade);
 if(room)shadeAround(0,0);
 shade.set(pos.x,footShade.position.y,pos.z,0);
 if(!room&&!voyage&&footShade.visible&&!riding)shade.w=clamp(1-lift*.46,0,1)*(forecast(farm.day)===2?.12:forecast(farm.day)?.31:1);
 if(room?.id==='mine'){
  const f=mineFloors[mining.level];
  ambient.color.setHex(0xfff5ff).lerp(mineLight.setHex(f.tint),.23);
  ambient.groundColor.setHex(0xffddbd);ambient.intensity=1.82;
  sun.color.setHex(0xfff4df);sun.intensity=1.96;return
 }
 if(room){
  const night=clamp((farm.minutes-1000)/200,0,1);
  sun.color.setHex(0xffefd6).lerp(sunset,night);sun.intensity=1.76-.23*night;
  ambient.color.setHex(0xfff6f0).lerp(nightBlue,.54*night);
  ambient.groundColor.setHex(0xffdda8);ambient.intensity=2.148;
  room.lights(clock,farm.minutes);
  if(room.id==='home'&&!familyHome.on()){ambient.intensity=.78;sun.intensity=.61}
  return
 }
 shadeAround(pos.x,pos.z,farm.minutes);
 if(shade.w)followSun();
 textiles.refreshWindow();
 pollen.material.uniforms.scale.value=canvas.height;
 const k=clamp((farm.minutes-1000)/205,0,1),late=clamp((farm.minutes-1100)/129,0,1);
 const dawn=clamp((616-farm.minutes)/220,0,1);
 const gold=Math.sin(k*pi*.78)+.367*dawn;
 surface.dusk.value=k;
 sun.color.setHex(0xfff2db).lerp(sunset,gold).lerp(moonlight,late);sun.intensity=3.36-k*2.03-.25*dawn;
 ambient.color.setHex(0xcce1ff).lerp(dusk,gold*.144).lerp(nightBlue,late*.86);ambient.groundColor.setHex(0xf6d3ae).lerp(nightBlue,late*.9);
 ambient.intensity=1.46+.27*k;
 if(rains(farm.day)){
  const storm=forecast(farm.day)===2;
  sun.intensity*=storm?.47:.68;ambient.intensity+=storm?.23:.16;
  ambient.color.lerp(moonlight,storm?.31:.19)
 }else if(forecast(farm.day)===3){
  sun.intensity*=.78;ambient.groundColor.lerp(moonlight,.45);ambient.intensity+=.19
 }
 else{sun.color.lerp(sunset,dawn*.142);ambient.groundColor.lerp(sunset,.18*gold)}
 if(late)ambient.color.lerp(moonlight,late*.58);
 const uniforms=sky.material.uniforms;
 const orbit=clamp((farm.minutes-390)/786,0,1)*pi;
 uniforms.clockSky.value=quietMotion.matches?0:clock;
 uniforms.skyDetail.value=horizon.h.quality;
 surface.windClock.value=uniforms.clockSky.value*horizon.wind(farm.day);
 uniforms.top.value.setHex(0x237ece).lerp(dusk,.34*k+.098*dawn).lerp(night,late);
 uniforms.low.value.setHex(0xc9ebfa).lerp(sunset,k+.31*dawn).lerp(nightBlue,late);
 uniforms.orb.value.set(Math.cos(orbit),.082+.943*Math.sin(orbit),.44+.17*Math.sin(orbit)).normalize();
 if(farm.minutes>1176)uniforms.orb.value.set(.82,.068+.00128*(farm.minutes-1176),-.59).normalize();
 uniforms.clearSky.value=forecast(farm.day)?0:clamp(Math.abs(farm.minutes-1176)/29,0,1);
 uniforms.twilight.value=gold*(1-late);uniforms.moon.value=late;
 env.stars.position.copy(camera.position);
 env.stars.material.opacity=late;env.stars.visible=late>0;
 weatherFX(clock,late);scene.fog.color.copy(uniforms.low.value);
 scene.fog.density=forecast(farm.day)?.025:.016+.0037*dawn+.0026*gold;brook.mist();
 nightfall.tick(clock,late);
}
// Skip pins on the far side of a building or tree. Leave room for the door itself.
function pinObscured(s){
 const a=s.anchor||s,cam=camera.position;
 const dx=cam.x-a.x||.0001,dz=cam.z-a.z||.0001;
 for(const b of occluders){
  if(!b.o.visible||b.fade>.38||b.o===s.model||b.o===s.root)continue;
  const tx=(b.x-a.x)/dx,tz=(b.z-a.z)/dz;
  const wx=(b.w-.17)/Math.abs(dx),wz=(b.d-.17)/Math.abs(dz);
  const t=Math.max(.059,tx-wx,tz-wz);
  if(t<Math.min(.996,tx+wx,tz+wz)&&mix(s.h+.42+uplands.height(a.x,a.z),cam.y,t)<b.height+uplands.height(b.x,b.z)-.26)return true
 }
 return false
}
// Keep floating interactions out of the travel controls, including the gap
// between the compass and the folded map badge. Measure only on a resize.
const travelStrip=$('#travelStrip');
let travelBounds;
const travelSizer=new ResizeObserver(()=>{travelBounds=travelStrip.getBoundingClientRect()});
travelSizer.observe(travelStrip);travelSizer.observe($('#hud'));
function markers(){
 easyTap.begin();
 const focus=goal()[2],used=[],hive=room?null:nearestHive();
 for(let s of places){
  // Discard faraway pins before projection. Lost spools still need
  // their 3D models updated beyond the interaction radius.
  const limit=s.kind==='gather'?8:s.kind==='spool'?22:15;
  if(Math.abs(pos.x-s.x)>=limit||Math.abs(pos.z-s.z)>=limit||
    s.kind==='gather'&&chapter()<3&&adventures.pending(s.mat)||!growing.allowed(s)){
   if(s.pin&&!s.pin.hidden)s.pin.hidden=true;
   if(s.kind==='spool')s.model.visible=false;
   continue
  }
  const anchor=s.anchor||s;
  const a=project(s.badgeX??anchor.x,(room?0:uplands.height(anchor.x,anchor.z))+s.h+(s.kind==='spool'?1.08:.42)+(easyTap.on?0:.047*Math.sin(clock*2)),(s.anchor||s).z);
  const d=dist(pos,s),plot=s.kind==='plot';
  // Use the same eligibility rules for the shortcut, even behind the camera.
  const onScreen=a.visible&&a.y>innerHeight*.145&&a.y<innerHeight*.79&&d>.72;
  let visible=d<15&&(onScreen||(easyTap.on||simpleUI.on)&&!room&&(d<10||!!doors[s.kind]));
  if(marketDay.seated()&&s.kind==='sofaRest')visible=false;
  if(s.kind==='gather'){
   if(s.timber)visible=visible&&(d<4.15||s===focus||s===active);
   visible=visible&&!picked(s)&&s.root.visible&&d<(room?8:7.95);
   if(work?.type==='gather')visible=false
  }
  if(s.kind==='shell')visible=visible&&s===focus&&d<7;
  if(s.kind==='spool'){s.model.visible=!s.away&&d<22;visible=visible&&!s.away&&d<5.5}
  if(s.delivery)visible=visible&&d<6.5;
  if(s.kind==='derby')visible=visible&&d<9;
  if(s.kind==='hive')visible=visible&&s===hive&&d<6;
  if(s.kind==='mill')visible=visible&&d<10;
  if(s.kind==='fields'&&openBeds()<6)visible=false;
  if(s.kind==='stable')visible=visible&&d<10;
  if(s.kind==='mineLift'||s.kind==='exhibit'||s.kind==='donate')visible=false;
  if(s.kind==='furnace')visible=visible&&d>1.62;
  if(s.kind==='farmVisit'||s.kind==='helpFarm')visible=visible&&d<10&&work?.help!==s.index;
  if(s.kind==='helpFarm')visible=visible&&jobSpot(friendFarms[s.index])===s&&farm.friends[s.index]?.helpDay!==farm.day;
  if(s.kind==='jobTable'&&farm.friends[s.index]?.helpDay===farm.day)visible=false;
  if(s.face)visible=visible&&d<9;
  if(s.kind==='farmVisit')visible=visible&&d<6.8&&d>3.17;
  if(s.kind==='friend'||s.kind==='host')visible=visible&&!s.away&&d<8.9;
  if(s.kind==='festival')visible=visible&&fairDay();
  if(s.kind==='fish'||s.kind==='orchard'||s.kind==='fields')visible=visible&&d<9;
  if(s.kind==='tree')visible=visible&&treeAvailable(s.index)&&(s===active||d<4.9&&fruitReady(farm.orchard[s.index]));
  if(s.livestock)visible=visible&&!s.away&&(room||d<8.65);
  if(plot)visible=visible&&!!farm.beds[s.index]&&(s===focus||s===active);
  if(work?.s===s||s.kind==='tree'&&work?.s?.orchardIndex===s.index)visible=false;
  if(visible&&!room&&d>5&&s!==destination&&districts.at(s.x,s.z)!==districts.current)visible=false;
  if(s.kind==='trail'||s.kind==='woods'||s.kind==='site')visible=visible&&d<11;
  if(visible&&(easyTap.on||simpleUI.on)&&!room)easyTap.include(s,d);
  if(visible&&simpleUI.on&&!simpleUI.showPin(s,d,focus))visible=false;
  if(!onScreen||Math.abs(a.x-innerWidth*.5)<innerHeight*.093&&a.y>(simpleUI.on?innerHeight*.35:innerHeight*.457)&&a.y<innerHeight*.79)visible=false;
  if(visible&&!room&&pinObscured(s))visible=false;
  if(visible&&s.model&&!s.model.visible)visible=false;
  if(visible){
   const margin=s.livestock||s.kind==='friend'||s.kind==='host'||s.kind==='keeper'?43:easyTap.on?29:20;
   a.x=clamp(a.x,margin,innerWidth-margin);
   if(!room&&travelBounds&&a.y<travelBounds.bottom+22&&a.x>travelBounds.left-21)visible=false;
   if((easyTap.on||simpleUI.on)&&easyTap.blocked(a))visible=false;
   if(used.some(pt=>Math.hypot(pt.x-a.x,pt.y-a.y)<(easyTap.on?58:40)))visible=false
  }
  if(!s.pin){
   if(!visible)continue;
   const marker=document.createElement('button');
   marker.className='marker';inspections.bind(marker,s);$('#markers').append(marker);s.pin=marker
  }
  if(visible)used.push({...a,s,d});
  const pin=s.pin;
  if((!visible||!simpleUI.on)&&pin.hidden===visible)pin.hidden=!visible;
  if(!visible)continue;
  const [id,label]=offer(s);
  const person=!s.away&&(s.kind==='friend'||s.kind==='host'||s.kind==='keeper'),tag=person&&farm.friends[s.index]?who(s.index):s.livestock&&d<4?farm.pals[s.kind].name:'';
  if(pin.dataset.symbol!==id+tag){pin.dataset.symbol=id+tag;pin.innerHTML=icon(id)+(tag?'<span>'+tag+'</span>':'');pin.setAttribute('aria-label',person?label+' '+who(s.index):label+' '+(s.mat?resources[s.mat][0]:s.placeName||roomType(s.kind)?.title||s.kind))}
  pin.classList.toggle('focus',s===focus);
  pin.style.transform='translate('+Math.round(a.x)+'px,'+Math.round(a.y)+'px) translate(-50%,-50%)'
 }
 if(simpleUI.on)simpleUI.trimPins(used,focus);
 easyTap.end();showTownChat();
}
function update(dt){
 clock+=dt;animateBuildings(dt);sound.update(dt);
 if(doorMotion){stepThrough(dt);light();view(dt);growing.scenery();return}
 farm.minutes=Math.min(1320,farm.minutes+dt*3*play.clockRate);
 if(farm.minutes>=1320){if(voyage)endVoyage();saveFarm();sleepPanel(true);return}
 finishSmelt();tickVisit();workers.tick(dt);croft.worldTick(dt,null);
 if(voyage){guidebook.hide();sailFrame(dt);if((saveIn-=dt)<=0)saveFarm();return}
 raising.tick();highStreet.tick(dt);syncPeople(dt);followNeighbour();
 walk(dt);
 if(machinery.active)return;
  windThings[0].rotation.z=-clock*.32;acresPlus.river();
 daylight.tick(dt);smallholding.tick(dt);faraway.tick(dt);
 if(!room)sward.tick(dt);
 if(room){room.tick?.(clock);marketDay.tick()}
 else{
  life.tick(dt);ownWorld.tick(dt,!!(axisX||axisY||keys.size));greenroads.stream();county.village();villagePost.tick();townShow.tick(dt);roamWildlife(dt);westernMotion(clock);breeze(clock);trailMotion(clock);adventures.nearbyStops();apiaryMotion(clock);shoreMotion(clock);farmLife(clock);
  sprays.forEach((o,i)=>o.position.y=.776+.238*Math.abs(Math.sin(clock*5.45+i)))
 }
 light();view(dt);growing.scenery();markers();showGesture();refresh(active,clock);guidebook.update();life.hud();
 if((saveIn-=dt)<=0)saveFarm()
}
let lastFrame=0,dirty=true;
// Only the main valley draw is paced. Clock, collisions, input, HUD and
// watering/tool timers continue to tick every frame, even on 120 Hz screens.
let nextValleyDraw=0,busyUntil=0;
function paintValley(now){
 daylight.frame(now);
 if(horizon.h.quality===0){
  const active=moveSpeed>.01||work||doorMotion||destination||voyage||touches.size||
   keys.size||axisX||axisY||lift||rise||autoYaw!==null||greenroads.driving;
  const waking=active&&now>=busyUntil;
  if(active)busyUntil=now+750;
  if(!dirty&&!waking&&now+.5<nextValleyDraw)return;
  const interval=1000/(now<busyUntil?30:15);
  const lag=clamp(now-nextValleyDraw,0,interval/2);
  nextValleyDraw=now+interval-(dirty||waking?0:lag)
 }else nextValleyDraw=busyUntil=0;
 reflections.draw(now);renderer.render(scene,camera);dirty=false
}
function frame(now){
 const dt=clamp((now-(lastFrame||now-16))/1000,.001,.09);lastFrame=now;
 if(!document.hidden&&!play.paused){
  if(fieldTrip.tick(dt)||grooming.tick(dt)||barnBuddies.tick(dt)||cloudbell.tick(dt)||skyWatch.tick(dt)||breedShow.tick(dt)||valleyRail.tick(dt)||wreaths.tick(dt)||subSafari.tick(dt)||homecoming.tick(dt)||homelands.mixTick(dt)){requestAnimationFrame(frame);return}
  if(valleyWorks.active){valleyWorks.tick(dt);requestAnimationFrame(frame);return}
  if(farmPlay.active){farmPlay.tick(dt);requestAnimationFrame(frame);return}
  if(machinery.active){if(classic.active)classic.tick(dt);else machinery.tick(dt);requestAnimationFrame(frame);return}
  if(race){raceFrame(dt);requestAnimationFrame(frame);return}
  if(interiorEdit){paintInterior();requestAnimationFrame(frame);return}
  if(studio){paintStudio();requestAnimationFrame(frame);return}
  fairgrounds.tick(dt);
  if(panel.open&&room?.id==='aquarium')aquarium.animate(dt);
  if(classic.active)classic.tick(dt);
  else if(!panel.open)update(dt);
  if(!machinery.active&&!interiorEdit&&!classic.active&&(!panel.open||dirty))paintValley(now)
 }
 requestAnimationFrame(frame)
}
// Keep outdoor geometry together and swap only the room currently in use.
world=group(scene);
// Only the playable outdoor scene gets the projected player shadow.
const walkerShadow=surface.walker.value;
scene.onBeforeRender=()=>{if(world.visible&&!studio)surface.walker.value=walkerShadow};
const noWalkerShadow=new T.Vector4(0,0,0,0);
scene.onAfterRender=()=>{surface.walker.value=noWalkerShadow};
const persistent=new Set([world,sun,sun.target,ambient,hero.root,dog.root,footShade,pawShade,drops,targetRing]);
for(const o of [...scene.children])if(!persistent.has(o)&&!o.userData.debris)world.add(o);
exteriorPaint.restore();installYard();buildWildlife();county.buildVillage();horizon.quality();greenroads.divide(world);planToday();
textiles.build();growing.build();picnic.build();farmSign.update();homeDays.update();villagePost.sync();ownWorld.build();life.build();daylight.build();smallholding.build();porchClub.build();townShow.build();faraway.build();ownWorld.sync();uplands.skyline();groves.build();rainfall.build();nightfall.build();
if(doors[farm.room])selectRoom(farm.room,farm.homeSection);else selectSurface(null,blockers);
districts.migrate(farm);
const valid=canWalk(farm.x,farm.z);
warp(valid?farm.x:room?0:farmX,valid?farm.z:room?2.348:5.65,farm.angle,room?0:farm.yaw);
if(!room)sward.tick(0);
if(!room)roamWildlife(0);greenroads.showMachine();
rideButton();
syncPeople();updateQuestBadge();resize();
addEventListener('resize',()=>{resize();if(studio)studio.redraw=true;else if(interiorEdit)interiorEdit.redraw=true;else view(.001);dirty=true});
view(.016);light();growing.scenery();

if(room)renderer.shadowMap.needsUpdate=false;
renderer.render(scene,camera);
previewLook($('#face'),true);
$('#hud').hidden=false;helpingHands.apply();updateMiniMap(clock);restoreVoyage();$('#loading').hidden=true;
if(canSave)horizon.welcome();
if(!canSave)play.backups();
machinery.prepare();
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();saveFarm();$('#loading').hidden=false;$('#loadStatus').innerText='Reopening your farm…'});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
requestAnimationFrame(frame);
