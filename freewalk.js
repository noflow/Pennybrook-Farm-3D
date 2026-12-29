'use strict';
// A waypoint only contains directions. It is never handed to the movement
// controller. The only way to use a world object is a fresh, local input.
const freeWalk=(()=>{
 let marker=null,held=false,guide=null,next=0,legs=[],origin=null,wasRoom=null;
 const valid=s=>s&&Number.isFinite(s.x)&&Number.isFinite(s.z);
 const spot=kind=>exterior.places.find(p=>p.kind===kind);
 const inside=kind=>places.find(p=>p.kind===kind);
 const garden=()=>openBeds()?plots[0]:growing.patch();
 const person=i=>neighbourRoom(i)?doors[neighbourRoom(i)]:exterior.people[i]?.s;
 const label=s=>s.routeTitle||s.title||(s.kind==='keeper'?'Counter':'')||
  (s.kind==='plot'?'Plot '+(s.index+1):s.digGarden?'Garden':s.fixFence?'Fence':s.fieldSite?'Field':
   s.visitMailbox?'Mailbox':s.gateSign?'Farm sign':s.townDesk||s===townCentre?'Town square':
   s.fetchStop?'Fetch':s.watch?'Lookout':s.postcard?'Photo spot':s.meetGran?'Grandma':
   s.kind==='friend'?villagers[s.index]?.name:null)||
  ({fish:'Willow Bend',pier:'Pearl Pier',water:'River landing',home:'Farmhouse',bed:'Bed',
   seeds:'Clover Seeds',produce:'Harvest Market',tools:'Copper Tools',barn:'Sunny Barn',
   workshop:'Workshop',mine:'Mine',fields:'Fields',beach:'Beach',orchard:'Orchard',gather:'Gather',
   exit:'Exit',site:'Building lot',mill:'Windmill',tree:'Fruit tree',hive:'Hive'})[s.kind]||'Map pin';
 function clear(){
  marker=guide=origin=null;legs=[];next=0;flag.hidden=true
 }
 function begin(){
  closePanel();clear();helpUntil=clock+9;
  if(!room&&!openBeds()){
   const p=growing.patch();
   yaw=Math.atan2(pos.x-p.x,pos.z-p.z)-.58;
   pitch=.59;autoYaw=null;viewTilt=viewLength=null
  }
 }
 function mark(s,name,art){
  if(!valid(s)||requiredSleep||doorMotion)return;
  if(voyage)return tell('Dock first to explore on foot','skiff');
  if(panel.open)closePanel();
  clear();
  marker={s,name:name||label(s),art:art||s.routeArt||'compass',
   room:room&&(places.includes(s)||s.insideStop||places.some(p=>p.kind&&p.kind===s.kind&&p.x===s.x&&p.z===s.z))?room:null};
  tell(room&&!marker.room?'Step outside to see your pin':marker.name+' · Walk there','compass')
 }
 function touch(fn){
  const previous=held;held=true;
  try{return fn()}finally{held=previous}
 }
 const special=s=>s&&(s.digGarden||s.fixFence||s.fieldSite||s.gateSign||s.visitMailbox||s.meetGran||
  s.watch||s.postcard||s.fetchStop||s.townDesk||s.visitFarm||s.gate||s===townCentre);
 function within(s){
  if(!valid(s)||voyage)return false;
  if(s.kind)return nearby(s);
  const radius=s.digGarden?1.5:s.fixFence?1.65:s.fieldSite?1.55:s.gate ? .89 : s.visitFarm ? .7 : s===townCentre?2.1:1.25;
  return !room&&dist(pos,s)<=radius&&clearPath(pos,s)
 }
 function feature(){
  if(room||voyage||greenroads.driving||work)return;
  if(!openBeds())return growing.patch();
  if(chapter()===1&&within(growing.fenceSpot()))return growing.fenceSpot();
  if(special(marker?.s)&&within(marker.s))return marker.s;
  if(chapter()>=5&&fields[farm.beds.length/6]){
   const f=fields[farm.beds.length/6];
   if(Math.hypot(pos.x-f.x,pos.z-f.z-2.35)<1.56)return {x:f.x,z:f.z+2.35,fieldSite:true}
  }
  if(within(townCentre))return townCentre
 }
 function local(){
  const p=feature();return p&&within(p)?p:null
 }
 function action(p){
  return p.digGarden?['sprout','Dig']:p.fixFence?['build','Fix fence']:p.fieldSite?['sprout','Expand']:
   p===townCentre?['town','Square']:['star','Check']
 }
 function request(s,direct){
  if(!s||panel.open||doorMotion||requiredSleep)return;
  if(s.kind==='farmPath'||s.kind==='jobGuide'||s.kind==='guide')return life.pins();
  if(s.kind==='sighting')return tell('Look for tracks in the woods','pawPrint');
  if(!growing.allowed(s))return growing.later(s.kind);
  if(!direct&&!held)return mark(s);
  // Take one interaction per input, including when that interaction offers
  // another destination (for example an empty can sends you to the river).
  const before=held;held=false;
  try{
   if(!within(s)){
    if(!room&&valid(s)&&s.kind)mark(s);
    return tell('Walk closer, then tap again','boot')
   }
   if(!s.kind&&!special(s))return;
   if(s.kind==='plot'&&(room||!plots[s.index]?.art.visible)||room&&doors[s.kind])return;
   if(greenroads.driving)return greenroads.onFoot();
   if(work?.type==='gather'&&(work.s===s||s.kind==='tree'&&work.s.orchardIndex===s.index))return bonusStrike();
   if(work?.type==='refill'&&s.kind==='water')return;
   if(s.kind==='mill'&&s.blocked)return husbandry.blockedMill();
   if(marker&&dist(marker.s,s)<.9){
    // Carry a shelf selection to the matching counter, never buy it here.
    const ticket=marker.s;
    if(room&&room===marker.room&&s.kind==='keeper'&&ticket.kind===s.kind&&
       (ticket.checkout!=null||ticket.insideStop||ticket.ticket))s=ticket;
    if(ticket.roundStop&&!room&&ticket.roundStop.target===s&&ticket.roundStop.q===farm.bedWalk&&
       (!ticket.roundStop.refill||!farm.water))s=ticket;
    clear()
   }
   stopMoving();work=null;helpUntil=0;
   arrive(s,!!direct)
  }finally{held=before}
 }
 function selectMap(it){
  if(!it)return;
  if(it.key==='fields'&&!openBeds())return mark(growing.patch(),'Garden site','sprout');
  if(it.key==='fence')return mark(growing.fenceSpot(),'Fence','build');
  if(it.key==='square'||it.key==='stamp-square')return mark(townCentre,'Town square','town');
  const key=it.key.replace(/^stamp-/,'');
  const found=key.startsWith('valley-')?ownWorld.find(key.slice(7)):doors[key]||spot(key);
  const target=it.person?person(Number(it.key.slice(3))):found&&dist(found,it)<.1?found:{x:it.x,z:it.z};
  mark(target,it.name,it.art)
 }
 const flag=document.createElement('button');
 flag.id='walkFlag';flag.hidden=true;$('#markers').append(flag);
 flag.onclick=()=>{
  const p=local();
  if(p&&guide&&dist(p,guide.s)<.35)return request(p,true);
  if(guide&&places.includes(guide.s))return request(guide.s,true);
  tell('Walk closer and tap the object','boot')
 };
 // The route for drawing footprints is advisory only. It cannot move the
 // character and never stores actions to perform on arrival.
 function refresh(){
  if(clock<next&&room===wasRoom)return;
  next=clock+.22;wasRoom=room;
  if(marker?.room&&room!==marker.room)clear();
  const prior=guide?.s;
  if(room)guide=marker?.room?marker:marker?{s:inside('exit'),name:'Go outside',art:'exit'}:null;
  else guide=marker||life.direction();
  if(!valid(guide?.s)||voyage||greenroads.driving){
   guide=null;legs=[];origin=null;return
  }
  const s=guide.s;
  if(within(s)||dist(pos,s)<.5){legs=[];origin=null;return}
  if(!origin||!prior||dist(prior,s)>.45||dist(origin,pos)>1.65||dist(origin.end,s)>1.25){
   origin={x:pos.x,z:pos.z,end:{x:s.x,z:s.z}};
   legs=findPath(s,Math.min(1.25,(s.r||1)*.75))
  }
 }
 function draw(){
  refresh();
  const s=guide?.s;
  if(!s||room||work||doorMotion||voyage||greenroads.driving||dist(pos,s)>18){flag.hidden=true;return}
  const p=project(s.x,uplands.height(s.x,s.z)+(s.digGarden ? .74 : s.kind==='plot' ? .79 : 1.65),s.z);
  if(!p.visible||p.x<37||p.x>innerWidth-37||p.y<76||p.y>innerHeight-60){flag.hidden=true;return}
  flag.hidden=false;
  const ready=within(s),ic=s.digGarden?'sprout':s.fixFence?'build':'star';
  if(flag.dataset.ic!==ic){flag.innerHTML=icon(ic);flag.dataset.ic=ic}
  flag.classList.toggle('inReach',ready);
  flag.style.transform='translate('+Math.round(p.x)+'px,'+Math.round(p.y)+'px) translate(-50%,-100%)';
  flag.setAttribute('aria-label',(ready?'Here · ':'Walk to ')+guide.name);
  flag.style.pointerEvents=special(s)||places.includes(s)?'auto':'none'
 }
 function priority(s){
  if(guide?.s===s||marker?.s===s)return 4;
  if(marker&&marker.room===room&&marker.s.kind===s.kind&&dist(marker.s,s)<.1)return 4;
  return ['water','fish','pier'].includes(s.kind) ? .55 : 0
 }
 function heading(){
  refresh();
  if(!guide)return;
  const s=guide.s,p=legs.find(t=>dist(t,pos)>.8)||s;
  return {name:guide.name,distance:Math.ceil(dist(s,pos)),near:within(s)||dist(pos,s)<.65,
   angle:Math.atan2(p.x-pos.x,pos.z-p.z)+yaw}
 }
 function checkBed(i){
  const s=plots[i];
  if(!room&&s&&i<openBeds()&&within(s))return true;
  if(s)mark(s);
  tell('Stand beside the soil to plant','sprout');return false
 }
 function water(){
  if(room)return false;
  return voyage?!!waterAt(pos):[spot('fish'),pierStop,landmarks[3]?.place].some(s=>s&&within(s))
 }
 return {priority,begin,clear,mark,selectMap,request,touch,local,action,draw,heading,within,spot,garden,person,water,checkBed,
  get marker(){return marker},get legs(){refresh();return legs}}
})();
