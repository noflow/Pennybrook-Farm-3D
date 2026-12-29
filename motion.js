'use strict';
// Rigid trim is batched with the building. Each moving leaf has its own local hinge.
const hinges={},pendants=[];
const easeInto=(a,b,t)=>{const k=clamp((t-a)/(b-a),0,1);return k*k*(3-2*k)};
const span=(u,a,b,c,d)=>easeInto(a,b,u)*(1-easeInto(c,d,u));
function entryTrim(g,z,w,h,paint){
 box(g,0x36232b,0,h/2,z,w,h,.021);
 // Warm recess behind the moving panels, with a glimpse of a timber floor.
 for(let j=0;j<5;j++)box(g,[0xf4bc71,0xc38950,0x87563b,0x633a31,0x462837][j],0,.14+j*.115,z+.016,w-.03,.116,.015);
 const wide=w>2;
 // A little light from the room at the end of the hall.
 for(let s of [-1,1]){
  const x=wide?s*.681:s*.237;
  box(g,0x674035,x,h*.622,z+.018,.385,.592,.013);
  for(let j of [-1,1]){
   box(g,0xc38354,x+j*.081,h*.622,z+.029,.135,.483,.006);
   box(g,0x92503c,x,h*.622+j*.079,z+.035,.326,.025,.005)
  }
  box(g,honey,x,h*.622-.291,z+.03,.409,.039,.019);
  box(g,paint,s*(w*.5+.055),h-.17,z+.068,.139,.316,.132);
  box(g,0xffc24b,s*(w*.5+.055),h-.15,z+.146,.076,.076,.024,pi/4)
 }
}
function hangDoors(parent,id,z,paint,light){
 const barn=id==='barn',home=id==='home',w=barn?1.289:home?1.248:1.45;
 const h=barn?2.536:home?2.136:2.414,mid=barn?1.328:home?1.205:1.266;
 const leaves=hinges[id]=[];
 for(let side of barn?[-1,1]:[-1]){
  const pivot=group(parent,side*w*(barn?1:.5),0,z),g=group(pivot,-side*w*.5,0,0);
  box(g,barn?light:paint,0,mid,0,w-.008,h,.099);
  if(barn||home){
   for(let j=-2;j<=2;j++)box(g,j%2?paint:light,j*w/5,mid,.051,w/5-.019,h-.04,.038);
   if(barn){
    for(let k of [-1,1]){
     box(g,white,0,mid,.093,.109,2.695,.058,.438*k);
     box(g,cream,k*(w/2-.042),mid,.101,.081,h,.072);
     box(g,cream,0,mid+k*1.199,.103,w,.11,.071)
    }
   }else{
    ring(g,0xfab141,0,1.69,.117,.326,.062);
    oval(g,0x305978,0,1.69,.105,.634,.634,.04);
    for(let j=0;j<2;j++)box(g,cream,0,1.69,.152,.59,.047,.044,pi/2*j);
    box(g,0xf2a839,0,.843,.084,.429,.143,.061);
    box(g,0x643726,0,.858,.122,.361,.042,.016)
   }
  }else{
   box(g,cream,0,1.741,.059,1.112,1.093,.034);
   for(let s of [-1,1]){
    box(g,light,s*.297,.568,.063,.5,.804,.038);
    for(let k of [-1,1])box(g,k*s<0?0x94d5e4:0x71bade,s*.265,1.741+k*.26,.081,.451,.444,.024);
    box(g,0xd6f2dc,s*.268,1.95,.104,.042,.373,.012,-.7)
   }
  }
  for(let y of [.51,2.103]){
   const x=side*(w/2-.129);
   box(g,ink,x,y,.145,.339,.093,.05);
   for(let k of [-1,1])oval(g,honey,x+k*.108,y,.179,.042,.042,.028,6);
   tube(g,0x664437,side*w/2,y,.118,.05,.05,.214,8)
  }
  for(let j=-2;j<=2;j++)box(g,j%2?paint:light,j*w*.195,mid,-.052,w*.182,h-.054,.029);
  for(let y of [.423,1.992])box(g,barn?timber:paint,0,y,-.087,w-.073,.124,.056);
  const grip=-side*(w*.5-.168),y=barn?1.248:1.045;
  oval(g,0xd6953c,grip,y,-.119,.126);
  box(g,ink,grip,y,.111,.13,.27,.049);
  oval(g,0xffbf41,grip,y,.195,.162,.162,.148);
  if(barn)ring(g,0x604334,grip,y-.091,.229,.095,.019);
  if(home||barn||id==='workshop')exteriorPaint.bakePart(id,pivot,false,1,'pivot');
  else bake(pivot,false);
  if(home)housePaint(pivot);
  leaves.push({pivot,side})
 }
 if(roomType(id))shopPendant(parent,id,paint)
}
function shopDetails(p,i,paint,light){
 for(const s of [-1,1]){
  for(let side of [-1,1]){
   const g=group(p,2.877*s,1.642,1.648*side);g.rotation.y=s*pi/2;
   windowBox(g,0,0,0,.731,1.203,false);
   box(g,paint,0,-.698,.086,1.066,.156,.333);
  }
  for(let n=0;n<4;n++)box(p,n%2?light:cream,s*2.764,.231+n*.478,2.186,.304,.174,.241);
  for(let j=0;j<3;j++)box(p,timber,s*(.654+j*.792),2.796,2.406,.095,.124,.706);
  if(i!==1){
   const x=s*1.929;
   box(p,cream,x,3.512,2.204,.478,.445,.103,pi/4);
   box(p,paint,x,3.512,2.274,.299,.303,.069,pi/4);
   oval(p,0xffbe3b,x,3.512,2.324,.168)
  }
 }
 if(i===1)for(let j=0;j<12;j++){
  const a=j*pi/6;
  box(p,timber,.51*Math.sin(a),6.15+.51*Math.cos(a),1.014,.049,j%3?.073:.127,.033,-a)
 }
}
function shopPendant(parent,id,paint){
 const g=group(parent,2.46,2.761,3.032);
 rod(g,ink,[0,0,-.76],[0,0,.014],.039);
 rod(g,ink,[0,-.34,-.756],[0,0,-.286],.024);
 bake(g,false);
 const sign=group(g);
 for(let s of [-1,1])rod(sign,timber,[s*.112,0,0],[s*.112,-.294,0],.019);
 oval(sign,paint,0,-.558,0,.764,.765,.136,16);
 ring(sign,0xffc855,0,-.558,.04,.352,.032);
 if(id==='produce')apple(sign,0xff5a32,0,-.575,.107);
 else if(id==='seeds'){
  rod(sign,cream,[0,-.774,.09],[0,-.435,.09],.024);
  for(let s of [-1,1])oval(sign,0xb8ea54,s*.099,-.487,.101,.29,.153,.07).rotation.z=s*.68
 }else{
  rod(sign,honey,[-.11,-.745,.111],[.083,-.376,.111],.045);
  box(sign,white,.079,-.423,.107,.325,.134,.104,-.457)
 }
 bake(sign,false);pendants.push(sign)
}
function hearthDetails(root){
 const flames=group(root,0,.122,-3.2);
 for(let i=-1;i<=1;i++)gem(flames,i?0xff9b24:0xffdf56,i*.131,.181,.01,.249,i?.42:.605,.304,1);
 bake(flames,false);
 const hands=[0,1].map(i=>{
  const hand=group(root,0,2.27,-3.161+.01*i);
  box(hand,ink,0,i?.157:.103,0,.041,i?.309:.204,.043);
  return hand
 });
 for(let j=0;j<12;j++){
  const a=j*pi/6;
  box(flames.parent,honey,.337*Math.sin(a),2.27+.337*Math.cos(a),-3.175,.039,.053,.032,-a)
 }
 oval(root,honey,0,2.27,-3.106,.085);
 return t=>{
  hands[0].rotation.z=-farm.minutes*pi/360;
  hands[1].rotation.z=-farm.minutes*pi/30;
  flames.visible=familyHome.h.fire;
  flames.scale.y=1+.13*Math.sin(t*7)+.098*Math.cos(t*11);
  flames.rotation.z=.09*Math.sin(t*5)
 }
}

let doorMotion=null,closingDoor=null,landedAt=-2;
function swingDoor(id,k){
 for(const {pivot,side} of hinges[id])pivot.rotation.y=side*k*(id==='barn'?1.45:1.48)
}
function openDoor(id,homeTask){
 if(doorMotion||room||panel.open)return;
 if(!growing.allowed(homeTask?.friend!=null?{...doors[id],homeTask}:doors[id]))return growing.later(id);
 if(chapter()===3&&id==='barn')return growing.raise();
 dismount();
 if(closingDoor){swingDoor(closingDoor.id,0);closingDoor=null}
 stopMoving();work=null;lift=rise=0;active=null;
 const shop=!!roomType(id),d=doors[id],barn=id==='barn';
 const dir=d.face||1;
 const origin=pos.clone(),target=V(d.x,0,d.z);
 if(shop)target.x+=.644;else target.z-=(barn?.424:d.face?1.04:.731)*dir;
 const start=target.clone();
 if(shop){start.x-=1.336;start.z+=.477}
 else{start.z+=(barn?1.15:1.227)*dir;start.x+=(barn?0:.456)*dir}
 const waiting=start.clone();
 if(shop)waiting.x-=1.08;else waiting.z+=1.06*dir;
 doorMotion={id,dir,homeTask,shop,origin,start,target,waiting,dogStart:dogPos.clone(),turn:heading,elapsed:0,approach:clamp(dist(pos,start)/4,.13,.53)};
 if(!quietMotion.matches){autoYaw=shop?-1.02:dir<0?pi+.63:.63;pitch=.295}
 $('#hud').inert=true;$('#markers').hidden=true;
 targetRing.visible=drops.visible=false;reward=null;gesture.hidden=true
}
function stepThrough(dt){
 const m=doorMotion,{id,dir,shop,start,origin,target,turn,approach}=m;
 m.elapsed+=dt*(quietMotion.matches?2.7:1);
 const t=m.elapsed-approach,near=easeInto(0,approach,m.elapsed);
 const k=easeInto(.055,.671,t),step=easeInto(.469,.996,t);
 if(!m.heard&&t>0){m.heard=true;sound.play('door')}
 swingDoor(id,k);
 const before=pos.clone();
 if(!petCentre.stay()&&dist(m.dogStart,target)<2.1){
  dogPos.copy(m.dogStart).lerp(m.waiting,easeInto(0,.64,m.elapsed));
  dogPos.y=ground(dogPos.x,dogPos.z);pawShade.position.copy(dogPos);pawShade.position.y+=.026;
  dog.root.rotation.y=nearAngle(dog.root.rotation.y,shop?pi/2:dir>0?pi:0,1-Math.exp(-dt*9))
 }
 dog.animate(clock,dist(m.dogStart,target)<2.1&&m.elapsed<.57?2.65:0,false);
 // Lean in for the latch, step clear of the arc, then cross the sill.
 const hand=span(t,-approach,.043,.065,.48);
 pos.copy(origin).lerp(start,near).lerp(target,step);
 if(shop){pos.x+=.64*hand;pos.z-=.3*hand}
 else{pos.z-=(id==='barn'?.46:.54)*hand*dir;pos.x-=.278*hand*dir*(id==='barn'?0:1)}
 pos.y=id==='home'?.143*near+.132*step:shop?.062:0;
 heading=nearAngle(turn,shop?pi/2:dir>0?pi:0,near);
 hero.root.position.copy(pos);hero.root.rotation.y=heading;
 hero.animate(dt,clock,Math.min(3.3,dist(pos,before)/dt),false,{reach:span(t,-.147,.139,.386,.649)});
 footShade.position.copy(pos);footShade.position.y+=.028;
 // Continue through the threshold without a blank frame between scenes.
 if(t>=1){
  swingDoor(id,0);doorMotion=null;enterRoom(id,m.homeTask?.mineLevel);
  if(id==='mine'&&m.homeTask?.tracks)crystalCart.list();
  if(chapter()===4&&id==='barn')growing.henTrip();
  if(chapter()<9&&id==='seeds'&&m.homeTask?.friend==null)supplyPanel();
  if(chapter()<9&&id==='produce'&&!m.homeTask?.lesson&&m.homeTask?.friend==null)marketPanel();
  if(chapter()<9&&id==='tools'&&!m.homeTask?.tractor&&m.homeTask?.friend==null)toolsPanel();
  $('#hud').inert=false;$('#markers').hidden=false;
  if(m.homeTask?.ticket)deliveries.toCounter(m.homeTask.ticket);
  if(id==='barn'&&m.homeTask?.animal){
   const stall=places.find(s=>s.kind===m.homeTask.animal&&s.livestock);
   if(stall)travel({...stall,resident:m.homeTask.animal},true)
  }
  if(m.id==='tools'&&m.homeTask?.tractor)machinery.showroom();
  if(m.id==='produce'&&m.homeTask?.lesson)marketPanel();
  if(m.id==='produce'&&m.homeTask?.ranch)ranch.market();
  if(m.id==='produce'&&m.homeTask?.production)production.counter();
  if(m.id==='produce'&&m.homeTask?.grainMarket)silos.board();
   if(m.id==='workshop'&&m.homeTask)toStation(m.homeTask);
  if(m.id==='home'&&m.homeTask)beginHomeTask(m.homeTask);
  if(chapter()<9&&id==='aquarium')aquarium.goDesk();
  if(chapter()<9&&cottageAt(id)&&m.homeTask?.friend==null&&m.homeTask?.job==null)adventures.visitSign(cottageAt(id).id);
  if(m.homeTask?.job!=null)walkToJob(friendFarms[m.homeTask.job]);
   if(m.homeTask?.friend!=null)visitNeighbour(m.homeTask.friend);
  if(!m.homeTask&&!panel.open&&!destination&&room?.id===id&&!quietMotion.matches&&
    (id==='home'||id==='barn'||shop||cottageAt(id))&&canWalk(0,3.62)&&clearPath({x:0,z:3.62},{x:0,z:2.25})){
   warp(0,3.62,pi,0);travel({x:0,z:2.25})
  }
 }
}
function animateBuildings(dt){
 if(!quietMotion.matches)pendants.forEach((o,i)=>o.rotation.x=.115*Math.sin(clock*1.807+i)+.043*Math.cos(clock*3.44));
 if(!closingDoor)return;
 const {id}=closingDoor,t=closingDoor.elapsed+=dt;
 swingDoor(id,1-easeInto(.07,.714,t));
 if(t>.714)closingDoor=null
}
