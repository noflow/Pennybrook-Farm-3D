'use strict';
// +Z faces the town on the north side, -Z on the south side.
const friendFarms=[
 ['Clover Hill',26,-23,1,-13.4,'plush',0xaf475e,0xed8075],
 ['Minnow Pond',26,15.9,-1,6.1,'sailboat',0x207785,0x3aaeb2],
 ['Sunseed',51,-23,1,-13.4,'sprout',0x30755b,0x75ac58],
 ['Berrybank',51,15.9,-1,6.1,'berryWild',0x934774,0xd47090],
 ['Oak Forge',51,-5.6,1,4,'workshop',0x395882,0x658eb0]
].map(([name,x,z,dir,gate,icon,paint,accent],id)=>({name,x,z,dir,gate,icon,paint,accent,id,house:'cottage'+id}));
const cottageAt=id=>friendFarms.find(f=>f.house===id);
function farmZone(p){
 if(p.x<riverX(p.z))return 'valley';
 if(p.x<17)return 'square';
 if(p.x<37.5)return p.z< -13.4?'hill':p.z>6.1?'pond':'square';
 return p.z< -13.4?'seed':p.z>6.1?'berry':'forge'
}
const farmZones=['hill','pond','seed','berry','forge'];
const localFarm=()=>!room&&pos.x>17?friendFarms[farmZones.indexOf(farmZone(pos))]:null;
function insideFarmGates(x,z){
 if(z< -30.54||z>23.42)return false;
 if(x>37.5)return true;
 return Math.abs(x-26)<1.21||Math.abs(z+13.4)>.39&&Math.abs(z-6.1)>.39
}
function viewFarm(f){autoYaw=f.dir===1?0:pi;pitch=camera.aspect<.81?.598:.382;zoom=camera.aspect<.81?11:7.899}
function farmArrival(f){
 viewFarm(f);heading=autoYaw+pi;
 tell(f.name+'  ·  Tap the sign or front door',f.icon)
}
function visitFarm(f){
 if(doorMotion||requiredSleep)return;
 closePanel();if(room)leaveRoom();
 travel({x:f.x,z:f.z+f.dir*3.49,visitFarm:f},true)
}
function friendFarmLink(){
 option('heart','Friends’ farms','Five farms, cottages and daily chores',()=>friendBook('farms'))
}
function farmLink(f){
 const friend=farm.friends[f.id],done=friend?.helpDay===farm.day;
 option(f.icon,f.name,(friend?who(f.id)+'  ·  ':'')+(done?'Helped today':dailyJob(f).name),()=>visitFarm(f))
}
function farmDirectory(){
 const map=document.createElement('div');map.className='farmMap';
 const pins=[[42,16],[42,84],[80,16],[80,84],[80,50]];
 const stops=[['Home','home',13,50,()=>goTo('farm')],['Town','town',42,50,()=>goTo('square')],...friendFarms.map(f=>[f.name,f.icon,...pins[f.id],()=>visitFarm(f)])];
 map.innerHTML='<svg viewBox="0 0 360 218" preserveAspectRatio="none" aria-hidden="true"><rect width="360" height="218" fill="#acda80"/><path d="M0 9Q138 7 198 77T360 15V0H0ZM0 168Q100 125 178 201T360 180V218H0Z" fill="#8ac876"/><path stroke="#62c4d3" stroke-width="20" d="M79 -12Q54 62 88 104T87 226" fill="none"/><path d="M42 109H151M151 35V183H288M151 35H288M151 61H218V154H151M218 109H288" stroke="#ffdf9f" stroke-width="9" fill="none" stroke-linejoin="round"/><path stroke="#91583b" stroke-width="20" d="M68 109H110"/><path stroke="#e3a753" stroke-dasharray="6 2" stroke-width="15" d="M68 109H110"/><g fill="#498c59" stroke="#6aac5b" stroke-width="3"><circle cx="26" cy="25" r="14"/><circle cx="54" cy="30" r="16"/><circle cx="35" cy="43" r="11"/><circle cx="34" cy="179" r="15"/><circle cx="15" cy="159" r="12"/><circle cx="325" cy="147" r="15"/><circle cx="342" cy="138" r="12"/></g><ellipse cx="147" cy="175" rx="29" ry="18" fill="#47b9dc"/></svg>';
 const current=cottageAt(room?.id)||localFarm();
 const here=current?2+current.id:room?roomType(room.id)?1:room.id==='mine'?-1:0:inTown()?1:!inWilds()?0:-1;
 stops.forEach(([name,art,x,y,go],i)=>{
  const pin=document.createElement('button');pin.innerHTML=icon(art)+name;
  pin.style.left=x+'%';pin.style.top=y+'%';pin.onclick=go;
  if(i===here)pin.setAttribute('aria-current','location');
  map.append(pin)
 });
 content.append(map);
 note('Tap a farm to walk there. Meet the owner, then help once a day. The job changes after sleep.');
 for(const f of friendFarms)farmLink(f);
 option('compass','Explore the valley','Woodland trails, workshop and mine',trailPanel)
}
function tapFriendFarm(x,y){
 const f=localFarm();if(!f)return false;
 const door=project(f.x,1.14,f.z-2.44*f.dir);
 if(door.visible&&Math.hypot(door.x-x,door.y-y)<Math.max(21,innerHeight*.052)&&!pinObscured(f.door)){
  travel(f.door,true);return true
 }
 for(const s of [f.post,f.help,f.extra]){
  const a=project(s.anchor.x,s.h,s.anchor.z),b=project(s.anchor.x,.08,s.anchor.z);
  if(a.visible&&Math.hypot(a.x-x,Math.min(Math.abs(b.y-y),Math.abs(a.y-y)))<Math.max(23,innerHeight*.063)&&!pinObscured(s)){
   travel(s,true);return true
  }
 }
 const p=rayToGround(x,y,.4);
 if(p)for(const s of [f.help,f.extra])if(dist(p,s.anchor)<1.84){travel(s,true);return true}
 return false
}
