'use strict';
// Town paths use the same clock as crops and bedtime. Rejoining a save
// partway through a walk gives the same position, even from inside a shop.
const townStops={
 cafe:[19.54,2.43,'Garden café',.66],patio:[20.7,2.43,'Garden café',-.61],
 fair:[22.08,6.97,'Seasonal fair',.65],booth:[24.18,7.61,'Seasonal fair',-1.11],
 blooms:[24.76,-30.58,'Clover Hill',-1.52],pond:[27.24,23.58,'Minnow Pond',1.64],
 bridge:[20.1,-3.95,'Bridge path',-1.56],gate:[22.7,-4.94,'Square gate',-1.9],
 daisies:[23.17,-10.36,'North garden',-1.62],bench:[23.05,1.72,'South bench',-1.57],
 lilies:[24.46,3.78,'South garden',.22],pots:[25.04,-11.34,'Seed planters',3.14],
 stall:[27.15,-9.22,'Seed stalls',1.78],barrels:[27.06,2.72,'Tool stalls',1.64],
 market:[28.55,-5.4,'Market steps',.55],lane:[28.57,-2.35,'Market lane',2.25],
 water:[25.78,-6.44,'North fountain',0],coins:[25.8,-1.32,'South fountain',3.14],
 steps:[23.44,-3.04,'Fountain steps',1.85],
 seeds:[33.91,-13.55,'Clover Seeds',1.57],produce:[33.91,-3.9,'Harvest Market',1.57],tools:[33.91,5.75,'Copper Tools',1.57],
 nw:[23.55,-6.42],ne:[28.38,-6.42],sw:[23.55,-1.38],se:[28.38,-1.38]
};
// Each entry is a departure, the next stop, and what the neighbour does there.
const dayPlans=[
 [[420,'cottage0','Making breakfast'],[441,'gate','Looking for Clover'],[484,'pots','Planting bulbs'],[505,'blooms','Tending the flower beds'],[602,'pots','Collecting bulbs'],[634,'bench','Painting flower pots'],[679,'gate','Looking for Clover'],[721,'daisies','Lunch with Clover'],[790,'gate','Spotting dragonflies'],[844,'daisies','Counting butterflies'],[880,'pots','Collecting petals'],[938,'gate','Greeting travellers'],[1002,'bench','Braiding daisy chains'],[1059,'water','Filling a flower jar'],[1118,'lilies','Checking the lilies'],[1167,'pots','Bringing home seeds'],[1201,'blooms','Tucking Clover in'],[1230,'cottage0','Pressing flowers']],
 [[420,'cottage1','Sketching a boat'],[445,'lilies','Floating paper boats'],[480,'lilies','Drawing a river map'],[500,'pond','Feeding the fish'],[610,'lilies','Packing fishing nets'],[657,'coins','Tying fishing knots'],[694,'bridge','Looking for trout'],[755,'water','Skimming pebbles'],[846,'lane','Packing a picnic'],[875,'market','Sketching bird tracks'],[917,'bridge','Watching the river'],[972,'barrels','Collecting nails'],[1023,'lilies','Carving a toy boat'],[1070,'bench','Writing to Grandpa'],[1101,'bridge','Sweeping the path'],[1150,'lilies','Sailing a toy boat'],[1190,'pond','Checking the fish lanterns'],[1230,'cottage1','Painting a sailboat']],
 [[420,'cottage2','Sorting seed trays'],[450,'seeds','Selling seeds'],[629,'water','Filling the can'],[667,'daisies','Counting new shoots'],[699,'seeds','Packing seed bags'],[915,'lilies','Checking the soil'],[967,'seeds','Helping gardeners'],[1124,'stall','Counting the trays'],[1140,'seeds','Closing the shop'],[1157,'cottage2','Planning the garden']],
 [[420,'cottage3','Baking berry muffins'],[441,'produce','Buying produce'],[710,'lane','Packing lunch'],[738,'bench','Sharing a picnic'],[815,'produce','Sorting deliveries'],[1005,'coins','Feeding the birds'],[1043,'produce','Wrapping orders'],[1155,'produce','Stacking baskets'],[1175,'cottage3','Making berry jam']],
 [[420,'cottage4','Winding the clocks'],[454,'tools','Making farm tools'],[593,'barrels','Checking toolbox hinges'],[632,'tools','Making watering cans'],[795,'bridge','Mending the rail'],[855,'tools','Making farm tools'],[1081,'lane','Delivering a kettle'],[1120,'tools','Polishing tools'],[1160,'cottage4','Carving a wooden star']]
];
for(const f of friendFarms)townStops[f.house]=[f.x,f.z-1.39*f.dir,f.name+' cottage',f.dir===1?0:pi];
function cottageWalk(f,other){
 const north=f.id===0||f.id===2,z=north?-21.4:13.4;
 if(other==='blooms'||other==='pond')return [];
 const path=[[f.x,f.z+f.dir*2]];
 if(f.id===4)path.push([61,3.7],[49,3.7]);
 if(f.id>=2){
  if(f.id!==4)path.push([61,z]);
  path.push([49,z],[26,z])
 }
 path.push([26,north?-19:11]);
 if(f.id===0&&other==='gate')path.push([25,-11.36],[23.52,-9.25]);
 if(f.id===3)path.push([28.56,3.84]);
 return path
}
let townTracks;
function compilePlans(plans){
 townTracks=plans.map((plan,id)=>plan.map(([at,key,activity],i)=>{
 const [x,z,label,face]=townStops[key],inside=key===shops[id-2]?.id;
 const from=plan[Math.max(0,i-1)][1],start=townStops[from];
 const path=[start];
 // Use the two promenades and cross only to the north or south of the fountain.
 const side=p=>p[0]<26?'w':'e',row=p=>p[1]<-5.8?'n':p[1]>-2?'s':'';
 const a=start,b=townStops[key],west=side(a),east=side(b),r=row(a),s=row(b);
 const excursion=[from,key].find(k=>k==='blooms'||k==='pond');
 const visit=cottageAt(from)||cottageAt(key);
 if(from==='myFarm'||key==='myFarm'){
  const lane=[[20.1,-3.9],[10,-3.9],[6,-3.9],[4,-4.24],[-5.24,-4.28]];
  path.push(...(from==='myFarm'?lane.reverse():lane))
 }else if(visit&&from!==key){
  const outward=from===visit.house,way=cottageWalk(visit,outward?key:from);
  path.push(...(outward?way:way.reverse()))
 }else if(excursion){
  const route=excursion==='blooms'?[[26,-19],[26,-27.85]]:[[26,11],[26,20.85]];
  path.push(...(from===excursion?route.reverse():route))
 }else if(from!==key&&!(r&&s===r)){
  if(west!==east){
   const cross=r||s||(a[1]+b[1]<-7.8?'n':'s');
   path.push(townStops[cross+west],townStops[cross+east]);
   if(s&&s!==cross)path.push(townStops[s+east])
  }else{
   if(r)path.push(townStops[r+west]);
   if(s)path.push(townStops[s+east])
  }
 }
 path.push(b);
 // Schedules run even indoors. Check each street against the outdoor
 // collision grid, including shop corners and player-built fences.
 if(districts.ready)for(let j=path.length-1;j>0;j--){
  const [x0,z0]=path[j-1],[x1,z1]=path[j];
  const a={x:x0,z:z0},b={x:x1,z:z1};
  if(!clearPath(a,b,valleyWalkable)){
   const detour=walkingLeg(a,b,.26,true,valleyWalkable);
   path.splice(j,0,...detour.map(p=>[p.x,p.z]))
  }
 }
 const legs=[];let time=at;
 for(let j=1;j<path.length;j++){
  const [x0,z0]=path[j-1],[x1,z1]=path[j],length=Math.hypot(x1-x0,z1-z0);
  if(length<.001)continue;
  const duration=length*3/(from==='myFarm'||key==='myFarm'||at===690&&key==='gate'?2.12:1.64+.085*id);
  legs.push({x0,z0,x1,z1,turn:Math.atan2(x1-x0,z1-z0),start:time,end:time+duration});time+=duration
 }
 const until=plan[i+1]?.[0]??1320;
 if(time>until&&until>at){
  const rate=(until-at)/(time-at);
  for(const leg of legs){
   leg.start=at+(leg.start-at)*rate;
   leg.end=at+(leg.end-at)*rate
  }
  time=until
 }
 return {at,arrive:time,key,label,activity,face,x,z,inside,home:!!cottageAt(key),legs}
}));
}
let temporaryStop;
function routine(id,minutes=farm.minutes){
 if(temporaryStop&&minutes===farm.minutes){
  const stop=temporaryStop(id);
  if(stop)return stop
 }
 const plan=townTracks[id];
 let i=plan.length-1;
 while(i>0&&minutes<plan[i].at)i--;
 const stop=plan[i],leg=stop.legs.find(l=>l.end>minutes);
 if(!leg)return stop.key==='myFarm'?helperPose(stop,minutes):stop;
 const t=clamp((minutes-leg.start)/(leg.end-leg.start),0,1);
 return {...stop,inside:false,home:false,walking:true,speed:3*Math.hypot(leg.x1-leg.x0,leg.z1-leg.z0)/(leg.end-leg.start),face:leg.turn,x:mix(leg.x0,leg.x1,t),z:mix(leg.z0,leg.z1,t)}
}
function nowAt(id){
 const r=routine(id);
 if(r.job)return r.label+' · '+r.activity;
 return r.walking?'Walking to '+r.label:r.label+' · '+r.activity
}
// A personal item on the free hand keeps the other arm available to wave.
function carryItem(hand,id){
 const g=group(hand,-.046,-.243,.046);
 if(id===0){
  for(const s of [-1,0,1]){
   rod(g,0x518137,[0,-.16,0],[s*.156,.235,s*.036],.019);
   daisy(g,s*.156,s===0?.31:.24,s*.036,.11,[0xff9dbb,cream,0xffc240][s+1])
  }
  box(g,0x9961d0,0,.043,0,.15,.076,.075)
 }else if(id===1){
  box(g,0x549fae,0,.06,.05,.26,.1,.59);
  for(const s of [-1,1])box(g,cream,0,.102,.337*s+.05,.25,.098,.187).rotation.x=-s*.57;
  tube(g,timber,0,.319,0,.017,.017,.44);
  for(let j=0;j<6;j++)box(g,j<2?0xff765a:cream,0,.176+j*.053,.12-.017*j,.053,.06,.234-j*.036)
 }else if(id===2){
  pot(g,0,-.14,.095,.464)
 }else if(id===3){
  tube(g,0xc27934,0,-.223,0,.234,.192,.252);
  for(const h of [-.122,-.238,-.334])ring(g,0xffc770,0,h,0,.223+h*.087,.018).rotation.x=pi/2;
  ring(g,timber,0,-.137,0,.185,.018).rotation.y=pi/2;
  for(const s of [-1,1])for(const a of [-1,1])oval(g,a===s?0xf24c40:0xffc635,s*.087,-.095,a*.083,.16)
 }else{
  rod(g,honey,[0,-.2,0],[0,.34,0],.043);
  box(g,0x506984,0,.336,0,.173,.173,.437);
  box(g,0xa1bbca,0,.336,.168,.186,.184,.112)
 }
 return bake(g,false)
}
function syncPeople(dt=0){
 for(const npc of activePeople){
  const {a,s,shade,angle}=npc,id=s.index,r=routine(id),keeper=s.kind==='keeper';
  const host=s.kind==='host';
  s.away=host?!r.home:keeper?!r.inside:r.inside||r.home;
  a.root.visible=shade.visible=!s.away;
  if(s.away){a.greeted=false;if(active===s)active=null;continue}
  if(!keeper&&!host){
   s.x=r.x;s.z=r.z;
   const y=ground(s.x,s.z);
   a.root.position.set(s.x,y,s.z);shade.position.set(s.x,y+.018,s.z)
  }
  const t=clock+id*1.67,near=dist(pos,s)<3.3;
  if(near&&!a.greeted)a.hello=clock;
  a.greeted=near;
  const pair=townChat(id),speaking=pair&&pair.speaker===id;
  const wave=r.job?0:pair?(speaking?.53+.28*Math.sin(clock*4):0):near?Math.sin(pi*clamp((clock-a.hello)/1.58,0,1)):0;
  const face=pair||r.job?r.face:near&&(!r.walking||destination===s)?Math.atan2(pos.x-a.root.position.x,pos.z-a.root.position.z):
   r.walking?r.face:(keeper||host?angle:r.face)+.22*Math.sin(.73*t);
  a.root.rotation.y=dt?nearAngle(a.root.rotation.y,face,1-Math.exp(-dt*8)):face;
  const busy=!near&&!r.walking&&/Tending|Planting|Checking|Mending|Picking|Collecting|Filling|Counting|Sorting|Carving|Polishing/.test(r.activity);
  const reach=keeper?(busy?.41+.39*Math.sin(t*3.3):0):
   (id===3?.21:.43)+(busy?.18*Math.sin(t*2.9):0);
  a.animate(dt,t,r.walking?(r.speed||1.64+.085*id):0,false,{wave,reach,kneel:busy&&!keeper?reach*.58:0,...r.pose});
  const shopping=['market','lane','stall','fair','booth'].includes(r.key)&&!keeper&&!host;
  if(shopping&&!npc.basket){
   const bag=group(a.leftHand,-.06,-.316,.05);
   box(bag,0xbb733b,0,0,0,.34,.33,.38);
   for(let s of [-1,1]){
    box(bag,cream,s*.077,.188,0,.04,.21,.06);
    oval(bag,s<0?0xe95132:0x81ab33,s*.072,.154,.08,.129)
   }
   npc.basket=bake(bag,false)
  }
  if(npc.basket)npc.basket.visible=shopping;
  if(npc.prop)npc.prop.visible=!r.job&&!shopping;
  if(pair&&!speaking)a.head.rotation.x+=.08*Math.sin(t*4);
  if(npc.prop)npc.prop.rotation.x=-a.body.rotation.x-a.leftHand.parent.rotation.x-a.leftHand.rotation.x+.04*Math.sin(t*3.2);
  a.head.rotation.z=.046*Math.sin(1.75*t)
 }
}
function neighbourRoom(id){
 const r=routine(id);
 return r.home?friendFarms[id].house:r.inside?shops[id-2].id:null
}
function visitNeighbour(id){
 if(doorMotion)return;
 closePanel();
 const where=neighbourRoom(id);
 if(room&&room.id===where){
  return travel({...room.people[0].s,visitId:id},true)
 }
 if(room)leaveRoom();
 if(where)return travel({...doors[where],homeTask:{friend:id}},true);
 travel(exterior.people[id].s,true)
}
let followCheck=0,trackedPoint=null;
function followNeighbour(){
 const s=destination;
 if(!s)return;
 const id=s.homeTask?.friend??s.visitId;
 if((id!=null&&neighbourRoom(id)!==(s.visitId!=null?room?.id:s.kind))||((s.kind==='friend'||s.kind==='host')&&s.away))return visitNeighbour(id??s.index);
 if(s.kind!=='friend')return;
 if(nearby(s)&&dist(s,pos)<=1.36)return arrive();
 if(clock>=followCheck&&(!trackedPoint||dist(s,trackedPoint)>.68))travel(s,true)
}
