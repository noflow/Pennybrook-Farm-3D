'use strict';
// Follow distance is in world units, independent of phone frame rate or
// the number of turns in the trail. A single step may cross several bends.
let puppySpeed=0,puppyPorch;
function porchPoint(){
 for(const [dx,dz] of [[1.48,3.39],[-1.48,3.39],[.81,3.8],[-.81,3.8],[0,3.91]]){
  const x=homeSite.x+dx,z=homeSite.z+dz;
  if(canWalk(x,z))return {x,z}
 }
 return doors.home
}
function resetPuppy(){
 const stay=petCentre.stay();
 dog.root.visible=pawShade.visible=!(room&&stay);
 puppySpeed=0;crumbs.length=0;
 puppyPorch=null;
 let {x,z}=pos;
 if(stay&&!room){
  puppyPorch=porchPoint();x=puppyPorch.x;z=puppyPorch.z;
  puppyPorch={x,z,hx:homeSite.x,hz:homeSite.z}
 }else if(!stay){
  const [dx,dz]=[[1.32,.28],[-1.32,.28],[0,1.31],[0,-1.31],[0,0]].find(([u,v])=>clearPath(pos,{x:x+u,z:z+v}))||[0,0];
  x+=dx;z+=dz
 }
 dogPos.set(x,ground(x,z),z);dog.root.rotation.y=-.15;
 pawShade.position.copy(dogPos);pawShade.position.y+=.026
}
function followTrail(dt){
 const stay=petCentre.stay(),goal=stay?puppyPorch:pos;
 if(!stay&&lift>0&&!canWalk(pos.x,pos.z))return 0;
 const last=crumbs.at(-1)||dogPos;
 if(dist(goal,last)>.001){
  if(!clearPath(last,goal)){
   // The farmer can jump low fences. Find a walking route around them.
   const detour=walkingLeg(last,goal,.12);
   if(!detour.length||dist(detour.at(-1),goal)>.3){resetPuppy();return 0}
   crumbs.push(...detour)
  }else if(crumbs.length&&dist(last,goal)<.4){
   const prev=crumbs.at(-2)||dogPos;
   if(dist(prev,last)+dist(last,goal)-dist(prev,goal)<.003&&clearPath(prev,goal))crumbs.pop()
  }
  crumbs.push({x:goal.x,z:goal.z})
 }
 let len=0,from=dogPos;
 for(const q of crumbs){len+=dist(q,from);from=q}
 const gap=len-(stay?0:riding?2.14:1.26);
 const desired=clamp(gap*6.3,0,riding?12.7:8.85);
 puppySpeed=mix(puppySpeed,desired,1-Math.exp(-dt*12));
 let budget=Math.min(Math.max(0,gap),dt*puppySpeed);
 const startX=dogPos.x,startZ=dogPos.z;
 while(crumbs.length&&budget>.00001){
  const q=crumbs[0],d=dist(q,dogPos),u=d?Math.min(1,budget/d):1;
  dogPos.x=mix(dogPos.x,q.x,u);dogPos.z=mix(dogPos.z,q.z,u);
  budget-=d*u;if(u===1)crumbs.shift()
 }
 const step=Math.hypot(dogPos.x-startX,dogPos.z-startZ);
 if(step>.08*dt)dog.root.rotation.y=nearAngle(dog.root.rotation.y,Math.atan2(dogPos.x-startX,dogPos.z-startZ),1-Math.exp(-dt*14));
 else if(dist(pos,dogPos)>.48&&dist(pos,dogPos)<4)dog.root.rotation.y=nearAngle(dog.root.rotation.y,Math.atan2(pos.x-dogPos.x,pos.z-dogPos.z),1-Math.exp(-dt*5));
 return step/dt
}
function walkPuppy(dt){
 if(!dog.root.visible)return;
 if(petCentre.stay()&&!puppyPorch){resetPuppy();return}
 if(puppyPorch&&(puppyPorch.hx!==homeSite.x||puppyPorch.hz!==homeSite.z||!canWalk(puppyPorch.x,puppyPorch.z)))resetPuppy();
 const speed=fetchGame?moveFetch(dt):followTrail(dt);
 const floor=ground(dogPos.x,dogPos.z);
 dogPos.y=stepHeight(dogPos,dogPos.y,floor,1-Math.exp(-dt*18));
 pawShade.position.set(dogPos.x,floor+.026,dogPos.z);
 if(!room&&!fetchGame&&!petCentre.active()&&!petCentre.stay()&&!riding){
  const pal=activePeople.find(n=>!n.s.away&&dist(n.s,dogPos)<2.7);
  if(pal&&speed<.34){
   dog.root.rotation.y=nearAngle(dog.root.rotation.y,Math.atan2(pal.s.x-dogPos.x,pal.s.z-dogPos.z),1-Math.exp(-dt*10));
   petUntil=clock+.35
  }
 }
 dog.animate(clock,speed,clock<petUntil);
 petSchool.perform(speed)
}
