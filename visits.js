'use strict';
const friendFarms=[
 {name:'Clover Hill',id:0,x:26,z:-23,dir:1,gate:-13.4,icon:'plush',job:'Water the flowers',prize:'2 wildflowers',story:'Clover gets the run of this garden. Could you water the daisies with my little can? I’ve left it by the bed.'},
 {name:'Minnow Pond',id:1,x:26,z:15.9,dir:-1,gate:6.1,icon:'sailboat',job:'Feed the fish',prize:'2 wood',story:'The little goldfish come right up to the dock at feeding time. There’s a scoop of food in the blue bucket.'}
];
const localFarm=()=>!room&&pos.x>17?(pos.z< -13.4?friendFarms[0]:pos.z>6.1?friendFarms[1]:null):null;
function insideFarmGates(x,z){
 return Math.abs(x-26)<1.21||Math.abs(z+13.4)>.39&&Math.abs(z-6.1)>.39
}
function viewFarm(f){autoYaw=f.dir===1?0:pi;pitch=camera.aspect<.81?.598:.382;zoom=camera.aspect<.81?11:7.899}
function farmArrival(f){
 viewFarm(f);heading=autoYaw+pi;
 tell(f.name+'  ·  Tap the farm sign to help',f.icon)
}
function visitFarm(f){
 if(doorMotion||requiredSleep)return;
 closePanel();if(room)leaveRoom();
 travel({x:f.x,z:f.z+f.dir*3.49,visitFarm:f},true)
}
function friendFarmLink(){
 option('heart','Friends’ farms','Clover Hill and Minnow Pond  ·  View map',()=>friendBook('farms'))
}
function farmLink(f){
 const friend=farm.friends[f.id],dir=f.id?'South':'North';
 option(f.icon,f.name,(friend?who(f.id)+'  ·  ':'')+dir+' of town  ·  '+(friend?.helpDay===farm.day?'Helped today':'Walk there'),()=>visitFarm(f))
}
function farmDirectory(){
 // A small illustrated map doubles as a touch travel menu.
 const map=document.createElement('div');map.className='farmMap';
 const stops=[['Home','home',17,50,()=>goTo('farm')],['Town','town',72,50,()=>goTo('square')],['Clover Hill','plush',72,16,()=>visitFarm(friendFarms[0])],['Minnow Pond','sailboat',72,84,()=>visitFarm(friendFarms[1])]];
 map.innerHTML='<svg viewBox="0 0 360 218" preserveAspectRatio="none" aria-hidden="true"><rect width="360" height="218" fill="#afda86"/><path d="M0 9Q138 7 198 77T360 15V0H0ZM0 168Q100 125 178 201T360 180V218H0Z" fill="#8fcc77"/><path stroke="#62c4d3" stroke-width="27" d="M166 -12Q123 62 149 104T144 226" fill="none"/><path stroke="#d3f3e2" stroke-width="2" d="M173 -12Q132 62 158 104T153 226" fill="none"/><path d="M60 109H260M260 29V183" fill="none" stroke="#f8d891" stroke-width="10"/><path stroke="#91583b" stroke-width="20" d="M127 109H173"/><path stroke="#e3a753" stroke-dasharray="6 2" stroke-width="15" d="M128 109H174"/><g fill="#498c59" stroke="#6aac5b" stroke-width="3"><circle cx="26" cy="25" r="14"/><circle cx="54" cy="30" r="16"/><circle cx="35" cy="43" r="11"/><circle cx="325" cy="80" r="15"/><circle cx="342" cy="97" r="12"/><circle cx="101" cy="174" r="18"/><circle cx="78" cy="186" r="12"/></g><ellipse cx="217" cy="177" rx="29" ry="18" fill="#47b9dc"/><path fill="none" stroke="#b2ecff" stroke-width="3" d="M199 173h19m-12 8h24"/></svg>';
 const here=localFarm()?2+localFarm().id:room?roomType(room.id)?1:-1:inTown()?1:!inWilds()?0:-1;
 stops.forEach(([name,art,x,y,go],i)=>{
  const pin=document.createElement('button');pin.innerHTML=icon(art)+name;
  pin.style.left=x+'%';pin.style.top=y+'%';pin.onclick=go;
  if(i===here)pin.setAttribute('aria-current','location');
  map.append(pin)
 });
 content.append(map);
 note('Tap a place to walk there. Meet the owner, then help once a day for a gift and up to ½ heart.');
 for(const f of friendFarms)farmLink(f);
 option('compass','Explore the valley','Woodland trails, workshop and mine',trailPanel)
}
function farmBoard(id,atBed=false){
 const f=friendFarms[id],friend=farm.friends[id],done=friend?.helpDay===farm.day;
 dialog(f.name,f.icon,'kit friends');
 if(!friend){
  note('Say hello to the '+neighbourStories[id].role.toLowerCase()+' before helping here.');
  findFriendButton(id)
 }else{
  note(who(id)+'  ·  '+friend.hearts+' / 5 hearts  ·  '+nowAt(id));
  if(done)note(id?'“Look at all those happy fish! Thanks for feeding them. See you tomorrow!”':'“The flowers look lovely! Clover and I will see you tomorrow.”');
  else{
   note('“'+f.story+'”');
   const here=atBed&&nearby(f.help);
   option(id?'fish':'can',here?f.job:id?'Walk to the pond':'Walk to the flowers',f.prize+(friend.hearts<5?'  ·  +½ heart':'')+'  ·  Supplies provided',()=>{
    if(!panel.open||room||friend.helpDay===farm.day)return;
    closePanel();
    if(!here||!nearby(f.help))return travel(f.help,true);
    // Use the farmer’s existing watering or throwing motion with the host’s supplies.
    perform(f.help.anchor,id?'throw':'water');work.help=id;work.startFill=1;
    viewFarm(f);autoYaw+=(id?-.579:-.623);zoom=6.03;pitch=.565;aim(f.help.anchor)
   })
  }
  findFriendButton(id)
 }
 option('heart','Friends’ farms','Open the map',()=>friendBook('farms'));
 option('home','Walk home','Return across the bridge',()=>goTo('farm'))
}
function finishFarmHelp(id){
 const f=friendFarms[id],friend=farm.friends[id],key=id?'wood':'flower';
 if(!friend||room||!nearby(f.help)||friend.helpDay===farm.day)return;
 friend.helpDay=farm.day;
 const before=friend.hearts;friend.hearts=Math.min(5,before+.5);
 craft.bag[key]=owned(key)+2;
 f.thanks=clock;
 active=null;celebrate(f.help.anchor,1.433,key);
 tell(who(id)+' thanks you!  +'+f.prize+(before<5?'  ·  +½ heart':''),key);
 saveFarm()
}
function tapFriendFarm(x,y){
 const f=localFarm();if(!f)return false;
 const groundPoint=rayToGround(x,y,f.id?.22:.51);
 if(groundPoint&&(f.id?Math.hypot(groundPoint.x-31.263,groundPoint.z-16.834)<2.395:Math.abs(groundPoint.x-20.91)<1.87&&Math.abs(groundPoint.z+23.915)<1.634)){
  travel(f.help,true);return true
 }
 const door=project(f.x,1.14,f.z-2.44*f.dir);
 if(door.visible&&Math.hypot(door.x-x,door.y-y)<Math.max(21,innerHeight*.052)){
  travel(f.post,true);return true
 }
 for(const s of [f.post,f.help]){
  const a=project(s.anchor.x,s.h,s.anchor.z),b=project(s.anchor.x,.08,s.anchor.z);
  if(a.visible&&Math.hypot(a.x-x,Math.min(Math.abs(b.y-y),Math.abs(a.y-y)))<Math.max(23,innerHeight*.063)&&!pinObscured(s)){
   travel(s,true);return true
  }
 }
 return false
}
