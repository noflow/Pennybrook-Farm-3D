'use strict';
const rootSlot='pennybrook.3d.farm.v1',slotName=i=>i?rootSlot+'.'+i:rootSlot;
let slotAccessible=true;
const activeSlot=(()=>{try{const id=+localStorage.getItem(rootSlot+'.active');return [1,2,3].includes(id)?id:0}catch{slotAccessible=false;return 0}})();
const saveKey=slotName(activeSlot);
const seeds=[
 {name:'Carrot',icon:'carrot',days:3,price:12,cost:1},
 {name:'Tomato',icon:'tomato',days:4,price:21,cost:3},
 {name:'Corn',icon:'corn',days:5,price:32,cost:5},
 {name:'Radish',icon:'radish',days:3,price:16,cost:2},
 {name:'Strawberry',icon:'berry',days:4,price:26,cost:4},
 {name:'Pumpkin',icon:'pumpkin',days:5,price:39,cost:6},
 {name:'Cabbage',icon:'cabbage',days:4,price:25,cost:3},
 // Keep existing crop indices stable in saves, quests and pantry stacks.
 {name:'Wheat',icon:'wheat',days:4,price:17,cost:2},
 {name:'Peas',icon:'peas',days:4,price:23,cost:3,season:0},
 {name:'Sunflower',icon:'sunflower',days:5,price:29,cost:5,season:1},
 {name:'Potato',icon:'potato',days:5,price:33,cost:5,season:2},
 {name:'Leek',icon:'leek',days:4,price:24,cost:3,season:3},
 {name:'Soybeans',icon:'soy',days:5,price:31,cost:4,season:1},
 {name:'Barley',icon:'barley',days:4,price:24,cost:3,season:2},
 {name:'Oats',icon:'oats',days:4,price:22,cost:3,season:0},
 {name:'Canola',icon:'canola',days:5,price:34,cost:5,season:0},
 {name:'Sugar beet',icon:'beets',days:5,price:40,cost:6,season:2},
 {name:'Rice',icon:'rice',days:5,price:37,cost:5,season:0},
 {name:'Cotton',icon:'cotton',days:6,price:53,cost:8,season:1},
 {name:'Sugarcane',icon:'cane',days:6,price:49,cost:7,season:1},
 {name:'Grapes',icon:'grapes',days:6,price:57,cost:9,season:0}
];
function freshStart(){
 return {journeyMode:'career',day:1,minutes:420,coins:15,water:3,level:0,feed:0,goods:[0,0,0],harvest:0,
  stock:[5,2,1],friends:{},boots:false,room:null,
  beds:Array(6).fill(null),look:{skin:0,shirt:0,hair:0,style:0},layout:3,x:farmX,z:5.65,angle:pi,yaw:0}
}
// Only a brand-new career opts in. Older saves are merged with freshStart()
// when read, so a missing chapter must never put an existing farm back at day one.
function smallFarm(){
 return {...freshStart(),stock:[3,0,0],beginning:{v:1,step:0,seen:0,garden:false,dates:{},kit:{}}}
}
// Keep the exact bytes we opened. A different slot value can be a newer
// session in another tab, a restored backup or a cleared browser profile.
let canSave=true,openedSave,saveIssue='';
function slotReady(){
 if(openedSave===undefined||saveIssue==='invalid'||saveIssue==='changed')return false;
 try{
  if(localStorage.getItem(saveKey)===openedSave)return true;
  saveIssue='changed'
 }catch{saveIssue='storage'}
 return false
}
function readableFarm(data){
 return Array.isArray(data?.beds)&&[6,12,18,24].includes(data.beds.length)&&
  data.beds.every(b=>b===null||Number.isInteger(b.id)&&seeds[b.id]&&Number.isFinite(b.age)&&b.age>=0)&&
  Array.isArray(data.goods)&&data.goods.length>=3&&Array.isArray(data.stock)&&data.look&&
  typeof data.look==='object'&&Number.isInteger(data.day)&&data.day>0
}
function readFarm(){
 try{if(slotAccessible)openedSave=localStorage.getItem(saveKey)}catch{}
 if(openedSave===null)return smallFarm();
 canSave=false;
 if(openedSave===undefined){saveIssue='storage';return freshStart()}
 saveIssue='invalid';
 try{
  const data=JSON.parse(openedSave);
  if(readableFarm(data)){
   // Move pre-pasture farm saves once. Keep interiors, town and the river in place.
   if(!data.layout&&!data.room&&data.x<7.3){
    data.x+=farmX;if(data.z< -1.16)data.z-=3
   }
   // Relocate the old orchard visitor to the new entrance. Bed and tree indices stay stable.
   if(data.layout!==3&&!data.room&&data.x<-9&&data.z>6.55){
    data.x=-16.84;data.z=1.1;data.angle=-pi/2;data.yaw=pi/2
   }
   saveIssue='';canSave=true;return {...freshStart(),journeyMode:'classic',...data,layout:3}
  }
 }catch{}
 return freshStart()
}
const farm=readFarm(),plots=[];
function chapter(){
 const b=farm.beginning;
 return farm.journeyMode==='career'&&b?.v===1&&Number.isInteger(b.step)&&b.step>=0&&b.step<9?b.step:9
}
// Only an untouched first garden is bare. Never bury a crop from a save.
if(chapter()===0){
 const begun=farm.harvest>0||farm.beds.some(Boolean);
 farm.beginning.garden=begun||farm.beginning.garden===true
}
function openBeds(){return chapter()===0&&!farm.beginning.garden?0:chapter()<2?3:farm.beds.length}
for(let i=3;i<seeds.length;i++){farm.stock[i]??=0;farm.goods[i]??=0}
if(rains(farm.day))for(const b of farm.beds)if(b&&b.age<seeds[b.id].days)b.wet=true;
farm.look.cap??=0;farm.look.denim??=0;
const animalTypes={
 cow:{name:'Buttercup',kind:'Cow',product:'milk',price:14},
 hen:{name:'Poppy',kind:'Hen',product:'egg',price:4},
 sheep:{name:'Cloud',kind:'Sheep',product:'wool',price:16},
 dog:{name:'Biscuit',kind:'Puppy'}
};
function safeName(n){
 return String(n||'').replace(/[^a-zA-ZÀ-ÖØ-öø-ÿ '’-]/g,'').trim().replace(/ +/g,' ').slice(0,14)
}
for(const [id,type] of Object.entries(animalTypes)){
 const p=(farm.pals??={})[id]??={};
 p.name=safeName(p.name)||type.name;
 for(const key of ['bond','petted','played','collected','count'])if(!Number.isSafeInteger(p[key])||p[key]<0)p[key]=0
}
const produce=['cow','hen','sheep'];
function trained(k,i){return !!farm.skillTree?.[k]?.[i]}
const capacity=()=>(farm.level?8:3)+(farm.craft?.made?.flask?2:0)+Number(trained('grow',0));
const ready=b=>b&&b.age>=seeds[b.id].days;
const dry=b=>b&&!ready(b)&&!b.wet;
const value=()=>extraValue()+farm.goods.reduce((n,count,i)=>n+seeds[i].price*count,0)+produce.reduce((v,id)=>v+farm.pals[id].count*animalTypes[id].price,0);
// A double-sided leaf with a folded midrib. The tip arches back down on corn.
function leafBlade(type,pigment){
 return geo('blade'+type+'/'+pigment,()=>{
  const pts=[],idx=[];
  const outline=[
   [[.32,.082,.125],[.51,.147,.234],[.74,.237,.185],[.91,.288,.143]],
   [[.29,.155,.102],[.52,.298,.253],[.75,.439,.179],[.91,.469,.108]],
   [[.25,.108,.115],[.49,.278,.17],[.73,.48,.148],[.9,.55,.084]],
   [[.34,.172,.231],[.67,.39,.307],[.90,.50,.176]]
  ][type];
  const tip=[.28,.394,.383,.517][type];
  for(let side of [1,-1]){
   let start=pts.length/3;
   pts.push(0,0,0);
   for(let [u,v,w] of outline){
    pts.push(u,v,-w*side,u,v+w*.34,0,u,v,w*side)
   }
   const tipIndex=pts.length/3;
   pts.push(1,tip,0);
   for(let lane=0;lane<2;lane++){
    let a=start+1+lane;idx.push(start,a+1,a);
    for(let j=1;j<outline.length;j++,a+=3)idx.push(a,a+1,a+3,a+3,a+1,a+4);
    idx.push(a,a+1,tipIndex)
   }
  }
  // The central vein catches warm sun. Darker roots sit against the soil.
  if(pigment==null)return geometry(pts,idx);
  const color=new T.Color(pigment),rgb=[];
  for(let j=0;j<pts.length;j+=3){
   const x=pts[j],spine=pts[j+2]===0,under=j>=pts.length/2;
   const light=(.49+.53*x+(spine?.29:0))*(under?.83:1);
   rgb.push(color.r*light+(spine?.033:0),color.g*light,color.b*(light+.16))
  }
  return geometry(pts,idx,rgb)
 })
}
function crop(o,id,age,hue){
 const mature=age>=seeds[id].days;
 if(!age){
  for(let i=-1;i<=1;i++)for(let s of [-1,1])
   oval(o,0xffda7d,s*.29,.183,i*.34,.115,.075,.085,7);
  return
 }
 if(id>=7)return husbandry.drawCrop(o,id,age);
 const leafy=(p,r,y,n,tilt=.88)=>{
  for(let i=0;i<n;i++){
   const leaf=group(p,0,y,0);leaf.rotation.y=i*tau/n+y*9;
   const kind=age===1?3:id>2?1:id;
   const green=[[0x479431,0x79bb32,0x378e43],[0x337637,0x5caf3e,0x27844d],[0x449438,0x74b737,0x4da740],[0x69c735,0x309947]][kind];
   const length=r*(1+.135*Math.sin(i*7+y*23));
   const blade=shape(leaf,leafBlade(kind,green[i%green.length]),white,0,0,0,length,length,length);
   blade.rotation.z=1.332-tilt+.19*Math.sin(i*4+y*8);
   if(kind===0){
    for(let s of [-1,1]){
     const branch=shape(blade,leafBlade(0,i%2?0x4da333:0x77be38),white,.34,.103,0,.497,.5,.43);
     branch.rotation.y=s*.55;branch.rotation.z=-.14
    }
   }
  }
 };
 for(let x of [-.28,.28])for(let z of [-.29,.29]){
  const p=group(o,x,.165,z);p.rotation.y=x*6+z*3;
  oval(p,0x5b3525,0,.013,0,.224,.011,.167);
  if(age===1){
   rod(p,0x619b31,[0,.007,0],[.012,.077,0],.018,5,.012);
   leafy(p,.228,.057,2);continue
  }
  if(id>2){seasonalCrop(p,id,age,mature,leafy,hue);continue}
  if(id===0){
   if(mature){tube(p,hue||0xfe701d,0,.069,0,.146,.063,.251,9);oval(p,hue||0xff8726,0,.193,0,.294,.122,.291)}
   if(!mature)oval(p,0xf8a33c,0,.042,0,.148,.117,.142);
   leafy(p,mature?.51:.375,mature?.19:.068,6,.54);
  }else if(id===1){
   const h=age===2?.41:.76;
   rod(p,0x317139,[0,0,0],[0,h,0],.034);
   for(let y=.14;y<h+.04;y+=.224)leafy(p,.325,y,5,1.23);
   if(age===2)for(let i=0;i<5;i++)gem(p,0xffdd39,.065*Math.cos(i*tau/5),h+.045,.065*Math.sin(i*tau/5),.082,.089,.083);
   if(age>2)for(let i=0;i<3;i++){
    let a=tau*i/3,h=.33+.133*i;
    const q=group(p,Math.cos(a)*.226,h,Math.sin(a)*.226);
    q.rotation.y=-a;
    if(mature){
     oval(q,hue||0xf13621,0,0,0,.295,.275,.29);
     oval(q,0xffb276,.117,.081,.01,.039,.046,.033,6);
     leafy(q,.101,.126,5,1.67)
    }else if(!i){oval(q,0x9fc938,0,0,0,.192,.169,.173);leafy(q,.093,.085,4,1.73)}else{
     for(let j=0;j<5;j++)gem(q,0xffe95e,0,.065*Math.sin(j*tau/5),.065*Math.cos(j*tau/5),.07,.083,.079);
     oval(q,0xff9d23,.03,0,0,.061,.062,.061,6)
    }
   }
  }else{
   const h=.345*(age-1);
   rod(p,0x84a830,[0,0,0],[0,h,0],.035);
   for(let i=0;i<age;i++)leafy(p,.395,i*h/age,2,.9);
   if(age>=4)for(let s of [-1,1]){
    const cob=group(p,.12*s,h*.61,0);cob.rotation.z=-s*.414;
    oval(cob,mature?0xffbd22:0xaec837,0,0,0,.189,.454,.19);
    leafy(cob,mature?.235:.29,-.193,3,mature?.52:.416);
    if(mature)for(let j=0;j<4;j++)for(let k=0;k<8;k++){
     const a=k*pi*.25,rad=j===3?.065:.084;
     gem(cob,j%2?0xffda39:0xffcc27,Math.sin(a)*rad,-.047+j*.064,Math.cos(a)*rad,.069,.071,.071)
    }
   }
   if(mature)for(let k=-1;k<=1;k++)rod(p,0xedba43,[0,h,0],[k*.08,h+.19,0],.014)
  }
 }
}
function drawBed(i){
 const b=farm.beds[i],s=plots[i],p=s.art;
 p.visible=i<openBeds();
 p.children[0]?.geometry.dispose();p.clear();
 const wet=b?.wet,tilled=!b&&machinery.tilled(i);
 const ripe=ready(b),thirst=dry(b),heir=b?.heirloom&&seedKeepers.item(b);
 const rim=ripe?0xffc34c:thirst?0x66c7eb:tilled?0xa36741:0xd0955f;
 box(p,0x643d2a,0,.06,0,1.433,.134,1.437);
 box(p,wet?0x583827:tilled?0x77462e:0xa85934,0,.112,0,1.356,.077,1.364);
 for(let j=-2;j<=2;j++){
  const c=wet?0x70442e:tilled?0x8e4e30:0xb76139;
  const ridge=oval(p,c,0,.134,j*.257,1.334,tilled?.128:.082,.268,8);
  if(tilled)ridge.rotation.y=pi/2;
  if(tilled)ridge.position.set(j*.257,.134,0);
  for(let k=0;k<3;k++){
   const x=Math.sin(k*5+j*13+i)*.536,z=j*.254+Math.cos(k*7+i)*.044;
   gem(p,wet?0x4c3024:k%2?0x854129:0xd58a56,x,.179,z,.067,.052,.078)
  }
 }
 for(const side of [-1,1]){
  softBox(p,0x985934,side*.674,.124,0,.087,.156,1.422,.021);
  softBox(p,0x9d5e36,0,.123,side*.683,1.432,.156,.089,.019);
  box(p,rim,side*.674,.211,0,.084,.027,1.401);
  box(p,rim,0,.211,side*.683,1.409,.027,.085);
  for(const j of [-1,1]){
   softBox(p,0xad6c3f,side*.666,.148,j*.675,.125,.176,.126,.017);
   tube(p,ripe||thirst?rim:0xffd290,side*.666,.242,j*.675,.046,.049,.018,7)
  }
 }
 if(!b){
  tube(p,0x643c28,0,.203,0,.333,.361,.049,16);
  tube(p,0x1c8068,0,.238,0,.298,.319,.047,16);
  for(let dir of [0,1])softBox(p,0xfff1bd,0,.27,0,dir?.425:.111,.048,dir?.111:.425,.016)
 }else if(b.sizeCare&&b.age){
  const giant=group(p);giant.scale.setScalar(1+.119*b.sizeCare);crop(giant,b.id,b.age,heir?.hue);
  gem(p,0xffc239,.53,.42,.52,.21,.29,.12)
 }else crop(p,b.id,b.age,heir?.hue);
 if(heir){
  rod(p,0x78423b,[-.52,.16,-.53],[-.52,.88,-.53],.024);
  gem(p,heir.hue,-.52,.84,-.53,.273,.334,.251);
  gem(p,white,-.52,.912,-.404,.088)
 }
 if(ripe&&soilCare.grade(i)){
  const grade=soilCare.grade(i),c=grade===2?0xffb320:0xc2def4;
  for(let j=0;j<grade;j++)gem(p,c,-.55+j*.23,.416,.582,.209,.301,.135);
  for(let j=0;j<grade;j++)gem(p,white,-.57+j*.23,.471,.629,.063,.069,.044)
 }
 if(b?.stress)estate.warning(p,b.stress);
 soilCare.decorate(p,i);
 if(farm.gardenSpray)underGlass.marker(p,i);
 if(b&&husbandry.bonus(i,b.id))husbandry.rotationFlag(p);
 if(farm.level===2){
  tube(p,0x3b6c74,.57,.279,.55,.05,.05,.31);
  tube(p,0xffc343,.57,.454,.55,.108,.058,.065)
 }
 bake(p,false);if(b)p.children[0].material=horizon.leaves;
 s.h=!b?.age? .32 : .52+(b.id===2?.33*b.age:b.id===9?.286*b.age:b.age*.159)
}
function makeGarden(){
 buildFields()
}
function goal(){
 if(room?.id==='aquarium')return aquarium.heading();
 if(chapter()<9)return growing.goal();
 const neighbour=cottageAt(room?.id)||localFarm();
 if(neighbour&&!work&&(room||dist(pos,neighbour)<11)){
  const f=farm.friends[neighbour.id],job=dailyJob(neighbour);
  if(f&&f.helpDay!==farm.day)return [job.icon,job.name,{kind:'jobGuide',index:neighbour.id}];
  return room?['heart','Chore table',neighbour.desk]:['home',neighbour.name,neighbour.post]
 }
 if(cottageAt(room?.id))return ['heart','Chore table',neighbour.desk];
 if(!room){
  if(!work){
   for(let i=0;i<landmarks.length;i++)if(dist(landmarks[i],pos)<5.5)return [...outingOffer(i),landmarks[i].place];
   const critter=inWilds()&&watchableAnimal();
   if(critter)return ['pawPrint','Spot '+wildName(critter.id).toLowerCase(),{kind:'sighting',animal:critter}]
  }
  if(pos.z>32){
   if(pos.z>46)return ['fish','Ocean fishing',pierStop];
   const shell=nextShell();
   return shell?['shell','Find a shell',shell]:['fish','Ocean fishing',pierStop]
  }
  const hive=nearestHive();
  if(hive&&dist(hive,pos)<2.1&&hiveReady(hive.anchor))return ['honeyJar','Collect honey',hive];
  const v=farm.visit;
  if(v.id!=null&&!v.job&&visitingNow(v.id)&&dist(pos,exterior.people[v.id].s)<8)return ['heart',who(v.id)+' is visiting',exterior.people[v.id].s]
 }
 if(room?.id==='home'&&!room.interior)return ['home','House rooms',places.find(s=>s.kind==='hall')];
 const target=gatherGoal();if(target)return target;
 if(room){
  let kind=room.id==='home'?'bed':room.id==='barn'?'feed':'keeper';
  const s=places.find(o=>o.kind===kind);
  const [id]=offer(s);
  return [id,kind==='keeper'?(s.away||farm.friends[s.index]?roomTitle(room.id):'Meet shopkeeper'):kind==='feed'?'Animal care':'Sleep until morning',s]
 }
 if(inTown()&&fairDay()&&farm.fair!==farm.day)return ['star',fairName(),places.find(s=>s.kind==='festival')];
 if(inTown())return ['town','Town guide',{kind:'guide'}];
 const find=kind=>places.find(s=>s.kind===kind);
 let n=farm.beds.findIndex(ready);
 if(n!==-1&&soilCare.weeds(n))return ['weed','Pull weeds',plots[n]];
 if(n!==-1)return ['basket','Harvest '+seeds[farm.beds[n].id].name.toLowerCase(),plots[n]];
 n=farm.beds.findIndex(b=>b?.stress);
 if(n!==-1)return ['heart','Field care · '+farm.beds[n].stress,plots[n]];
 n=farm.beds.findIndex(dry);
 if(n!==-1&&soilCare.weeds(n))return ['weed','Pull weeds',plots[n]];
 if(n!==-1)return !farm.water?['drop','Refill at the river',find('water')]:['can','Water '+seeds[farm.beds[n].id].name.toLowerCase(),plots[n]];
 n=farm.beds.findIndex((b,i)=>b&&soilCare.weeds(i));
 if(n!==-1)return ['weed','Pull weeds',plots[n]];
 if(value())return ['basket','Harvest Market',doors.produce];
 if(farm.beds.some(Boolean))return ['moon','Sleep to grow crops',find('home')];
 return seedKeepers.any()?['sprout','Plant a seed',plots[0]]:['sprout','Visit seed shop',doors.seeds];
}
function morning(){
 play.snapshot();
 tickVisit(true);
 farmTeam.dawn();const wages=workers.finishDay();
 horizon.night();farmworks.night();estate.overnight();farmworks.protect();
 soilCare.overnight();
 for(let i=0;i<plots.length;i++){
  let b=farm.beds[i];if(!b)continue
  if(!ready(b)&&b.wet&&!b.stress)b.age+=b.early&&b.age===seeds[b.id].days-2?2:1;
  b.wet=horizon.wet(i,farm.day+1)&&!ready(b);drawBed(i)
 }
 machinery.morning();
 farm.line=null;farm.fishTime=0;farm.rounds={};delete farm.bedWalk;
 farm.day++;smallholding.dawn();porchClub.dawn();homemade.dawn();seasonsBook.dawn();patchwork.dawn();oldBranch.dawn();const expired=deliveries.refresh(),news=ranch.morning();farmworks.dawn();croft.dawn();waters.supply();horizon.dawn();underGlass.dawn();estate.dawn();acresPlus.dawn();steward.dawn();waters.dawn();husbandry.refreshMill();refreshShore();farm.minutes=420;planToday();morningPerks();refreshGather();advanceOrchard();decorateSquare();
 closePanel();if(room)selectRoom(null);warp(homeSite.x+.07,homeSite.z+3.9,0,pi);syncPeople();const campNews=faraway.wake();
 const bars=finishSmelt(true);saveFarm();villagePost.sync();
 guidebook.morning(campNews||news,expired);
 if(farm.day>1&&farm.day%28===1)seasonsBook.review();
 if(campNews)return tell(campNews,'heart');
 if(chapter()<5)return tell(dateOf(farm.day)+' · '+estate.climate(farm.day)+(farm.beds.some(ready)?' · Harvest time!':''),weatherIcon(farm.day));
 if(expired)return tell((news?news+' · ':'')+expired+(expired===1?' order expired':' orders expired')+' · Packed goods returned','parcel');
 if(news)return tell(news+wages,'heart');
 tell(dateOf(farm.day)+'  ·  '+estate.climate(farm.day)+wages+trading.morning()+(bars?'  ·  +'+bars:'')+(farm.houseTier>1?'  ·  +'+(farm.houseTier===3?3:1)+(farm.houseTier===3?' seeds':' seed'):'')+(soilCare.binReady()?'  ·  Compost ready!':'')+(husbandry.millReady()?'  ·  Farm goods ready!':farm.beds.some(ready)?'  ·  Harvest time!':''),weatherIcon(farm.day))
}
function plant(i,id,heirloom=false){
 if(!freeWalk.checkBed(i))return;
 const seed=seeds[id];
 if(i>=openBeds())return growing.later('plot');
 if(farm.beds[i]||!heirloom&&!(farm.stock[id]>0))return;
 const before=valleyBook.snapshot(i);
 const planted=estate.saveChange(()=>{
  if(!(heirloom?seedKeepers.sow(i,id):machinery.sow(i,id)))return false;
  guidebook.event('plant');return true
 });
 if(!canSave){closePanel();return tell(estate.retry(),'bag')}
 if(!planted)return;
 valleyBook.planted(i,id,before);
 closePanel();perform(plots[i],'plant');drawBed(i);
 if(littleMenu.active())return littleMenu.planted(i);
 tell(seedKeepers.name(farm.beds[i])+' planted  ·  '+husbandry.nights(id)+' nights'+(husbandry.bonus(i,id)?'  ·  +1 at harvest':''),seed.icon)
}
function workBed(s,direct=false){
 if(room||!nearby(s))return freeWalk.mark(s);
 const i=s.index,b=farm.beds[i];
 if(i>=openBeds())return growing.later();
 if(!b){if(!littleMenu.seed(i,direct))seedPanel(i);return}
 if(b.stress)return chapter()<9?growing.bed(i):estate.crops(machinery.ownedFields().find(f=>f.ids.includes(i)),'',i);
 if(soilCare.weeds(i))return soilCare.pull(i);
 const seed=seeds[b.id];
 if(ready(b)){
  const result=estate.saveChange(()=>husbandry.collect(i,true));
  if(!canSave)return tell(estate.retry(),'bag');
  perform(s,'harvest');work.cropId=b.id;daylight.carry('basket',4);
  const {amount,meal,extra,quality,art,sample}=result;
  if(quality!=='Regular'||b.sizeCare>=2)celebrate(s,.82,art);
  else celebrate(s,.69,seed.icon);
  tell((sample?'+'+sample+' · ':'')+(b.sizeCare>=2?'Giant for the fair! · ':'')+'+'+amount+' '+(quality==='Regular'?'':quality+' ')+seed.name+(extra?' · Rotation +1':'')+(meal?' · Meal +1':'')+(result.star?' · Star +1':'')+(result.seedBack?' · Seed +1':''),art)
 }else if(!b.wet){
  if(!farm.water){if(helpingHands.active()||ownWorld.get().tools||simpleUI.on&&chapter()<5)helpingHands.refill(i);else riverPanel(i);return}
  perform(s,'water');
  estate.saveChange(()=>{farm.water--;b.wet=true;guidebook.event('water')});
  if(!canSave){work=null;return tell(estate.retry(),'bag')}
  tell(chapter()===0&&!farm.beds.some(dry)?farm.beds.filter(Boolean).length<3?'Watered! Plant another or tap Menu.':'Watered! Time to explore.':'Watered for today','drop')
 }else return chapter()<5?growing.bed(i):soilCare.inspect(i);
 drawBed(i)
}
function chore(s,direct=false){
 if(s.insideStop)return s.show();
 if(s.checkout!=null)return porchClub.checkout(s.checkout);
 if(s.kind==='keeper'&&room?.id==='seeds'&&marketDay.count()&&s.visitId==null&&!s.ticket)return marketDay.bill();
 if(s.kind==='valleyStop')return ownWorld.visit(s);
 if(!growing.allowed(s))return growing.later(s.kind);
 if(chapter()===4&&room?.id==='barn'&&(s.kind==='feed'||s.kind==='hen')){
  if(!ranch.owns('hen'))return growing.barn();
  return growing.hen()
 }
 if(chapter()<9&&s.kind==='fields')return growing.garden();
 if(chapter()<9&&s.kind==='site')return growing.workshop();
 if(chapter()<9&&s.kind==='orchard')return growing.orchard();
 if(s.fixture)return familyHome.action(s.kind);
 if(s.kind==='donate'||s.kind==='exhibit')return aquarium.interact(s);
 if(s.kind==='stable')return stablePanel();
 if(s.kind==='stall')return fairgrounds.market();
 if(s.kind==='showTent')return fairgrounds.panelPage();
 if(s.kind==='derby')return derbyPanel();
 if(s.kind==='beach')return beachPanel();
 if(s.kind==='shell')return takeShell(s);
 if(s.kind==='pier'){dismount();heading=0;autoYaw=pi;pitch=.23;return fishPanel()}
 dismount();
 if(s.kind==='farmVisit')return chapter()<9?adventures.visitSign(s.index):farmBoard(s.index);
 if(s.kind==='spool')return textiles.riddle(s);
 if(s.kind==='picnic')return picnic.visit(s.index);
 if(s.kind==='helpFarm'||s.kind==='jobTable')return farmBoard(s.index,s);
 if(s.kind==='host')return s.away?visitNeighbour(s.index):talk(s.index,true);
 if(s.kind==='mineLift')return minePanel();
 if(s.kind==='site')return sitePlan();
 if(s.kind==='gather')return startGather(s);
 if(s.kind==='furnace')return furnacePage(s.ore,s.recipe);
 if(s.kind==='benchSpot')return s.recipe?recipePage(s.recipe):craftBook('plans');
 if(s.kind==='woods'){
  if(chapter()<9)return adventures.woods();
  autoYaw=pi;pitch=.403;
  tell('Tap a mature tree or a rock to gather.','axe');return
 }
 if(s.kind==='plot')workBed(s,direct);
 if(doors[s.kind])return openDoor(s.kind,s.homeTask);
 if(s.kind==='exit')return leaveRoom(true);
 if(s.kind==='bed')return s.sewing?memoryQuilt.sew():sleepPanel();
 if(s.kind==='stove')return kitchenPanel();
 if(s.kind==='chest')return pantryPanel();
 if(s.kind==='dining')return mealsPanel();
 if(s.kind==='wardrobe')return dressPanel();
 if(s.kind==='keeper'&&chapter()<9){
  if(s.visitId!=null)return s.away?visitNeighbour(s.index):talk(s.index,true);
  return openShop(s.index)
 }
 if(s.kind==='keeper'&&s.ticket)return deliveries.arrival(s.ticket);
 if(s.kind==='friend'&&highStreet.customer(s.index))return;
 if(s.kind==='friend'||s.kind==='keeper')return s.away&&s.kind==='keeper'?openShop(s.index):talk(s.index,s.visitId!=null);
 if(s.kind==='hive')return hivePanel(s);
 if(s.kind==='trail')return visitLandmark(s.index);
 if(s.kind==='water'){
  if(farm.water===capacity()){tell('Your can is full','can');return}
  perform(s,'refill');if(s.fillFor)work.fillFor=s.fillFor
 }
 if(s.delivery)return s.ticket?deliveries.arrival(s.ticket):deliveries.visit(s.kind);
 if(s.kind==='fish')return fishPanel();
 if(s.kind==='orchard'){autoYaw=pi/2;pitch=.45;return orchardPanel()}
 if(s.kind==='tree')return s.quickPick&&fruitReady(farm.orchard[s.index])?pickFruit(s.index,true):visitTree(s.index);
 if(s.kind==='pasture')return machinery.visit('barn');
 if(s.kind==='fields')return s.tractorTrip?machinery.enter(s.tractorTrip):fieldPanel();
 if(s.kind==='mill')return growing.mill();
 if(s.kind==='festival')return festivalPanel();
 if(s.kind==='feed')return carePanel();
 if(s.livestock){
  if(s.away)return goTo('barn');
  if(room?.id==='barn')return s.resident?ranch.animal(s.resident):ranch.pen(s.kind);
  return petPanel(s.kind)
 }
}
