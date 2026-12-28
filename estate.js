'use strict';
// Keep permanent improvements, field history and daily operations in the farm save.
const estate=(()=>{
 const d=farm.estate??={fuel:100,wear:0,dirt:0,tracks:[],snow:0,weatherDay:0,pivots:{},works:{},plants:{},badges:[],tank:{},gps:true,silage:0,feed:0};
 const kit=farm.machinery;
 const fields=()=>machinery.ownedFields();
 const selected=()=>machinery.currentField()||fields()[0];
 const wet=(i,day)=>wetDay(day)||south.water(i)||fields().some(f=>d.pivots[f.index]&&f.ids.includes(i));
 const drought=day=>seasonIndex(day)===1&&((day-1)%7>=4);
 const climate=day=>drought(day)?'Drought':skies[forecast(day)];
 const plants=f=>f.ids.map(machinery.plantAt).filter(Boolean);
 const problems=f=>plants(f).filter(b=>b.stress);
 function overnight(){
  if(d.milkhouse&&farm.feed===farm.day&&ranch.watered())milk();
  for(const f of fields()){
   const risk=(farm.day*3+f.index*7)%11;
   for(const i of f.ids){
    const b=machinery.plantAt(i);
    if(!b||ready(b))continue;
    if(horizon.wet(i,farm.day))b.wet=true;
    if(b.wet&&b.stress==='Wilt')delete b.stress;
    if(!play.pressure)continue;
    if(!b.stress&&!b.wet&&drought(farm.day)&&(!d.pivots[f.index]||!horizon.flow(f.index)))b.stress='Wilt';
    if(!b.stress&&b.age>0&&((i+farm.day)%play.pressure===0)){
     if(forecast(farm.day)===2&&!horizon.shield(f.index))b.stress='Storm damage';
     else if((risk===1||risk===2)&&(!d.pivots[f.index]||(i+farm.day)%8===0))b.stress=risk===1?'Aphids':'Leaf spot'
    }
   }
  }
 }
 function weather(){
  if(d.weatherDay===farm.day)return;
  d.weatherDay=farm.day;
  d.tracks=rains(farm.day)?[]:d.tracks.filter(m=>farm.day-m[4]<3);
  d.snow=forecast(farm.day)===3?Math.min(3,d.snow+1):Math.max(0,d.snow-(seasonIndex()===3?1:3));
  d.cleared=[]
 }
 function dawn(){
  weather();if(d.ferment&&d.ferment<=farm.day){d.silage+=3;d.ferment=0}
  if(d.milkhouse)milk();
  if(d.dispatch?.day<farm.day)d.dispatch=null
 }
 weather();
 const moisture=f=>{
  const live=plants(f).filter(b=>!ready(b));
  return live.length?Math.round(live.filter(b=>b.wet).length*100/live.length):horizon.wet(f.ids[0],farm.day)?100:0
 };
 const condition=f=>moisture(f)+'% watered · '+(problems(f).length?problems(f).length+' need care':'Healthy')+(d.pivots[f.index]?' · Pivot':'');
 function warning(g,type){
  const c=type==='Aphids'?0xf08c2c:type==='Leaf spot'?0xc84d72:0xf7b72c;
  rod(g,0x61422e,[.49,.16,.44],[.49,1.02,.44],.023);
  box(g,c,.49,.983,.44,.281,.28,.065).rotation.z=.78;
  box(g,0xfff7da,.49,1.027,.48,.045,.128,.023);
  box(g,0xfff7da,.49,.91,.48,.05,.05,.023)
 }
 const status=()=>fields().reduce((n,f)=>n+problems(f).length,0);
 function bedtime(){
  const n=status();
  if(n)note(n+(n===1?' stressed plot':' stressed plots')+' · Visit Field care to help.');
  if(drought(farm.day+1))note('Dry weather tomorrow. Check water reserves.')
 }
 function banner(iconId,name,detail){
  const e=document.createElement('div');e.className='eoHero';
  e.innerHTML=icon(iconId)+'<div><strong>'+name+'</strong><small>'+detail+'</small></div><b>'+farm.coins+' coins</b>';
  content.append(e)
 }
 function head(name,id,detail,msg=''){
  dialog(name,id,'farmBook eoPage');banner(id,dateOf(farm.day)+' · '+climate(farm.day),detail);
  if(msg)note(msg)
 }
 const back=()=>option('exit','Farm office','',office);
 // Use the same rollback for shopping and work done by hand. Callers
 // change inventory here, then update the 3D scene after a successful save.
 function saveChange(act){
  const before=JSON.stringify(farm),result=act();saveFarm();
  if(canSave)return result;
  // Restore in place so modules holding inventory or field references stay connected.
  const restore=(a,b)=>{
   for(const k of Object.keys(a))if(!(k in b))delete a[k];
   for(const k of Object.keys(b)){
    if(b[k]&&typeof b[k]==='object'&&a[k]&&typeof a[k]==='object')restore(a[k],b[k]);
    else a[k]=b[k]
   }
   if(Array.isArray(a))a.length=b.length
  };
  restore(farm,JSON.parse(before))
 }
 function retry(){
  return saveIssue==='changed'?'No change made. Reopen your newer farm in Backups & transfer.':'No change made. Free device storage to save.'
 }
 function pay(id,title,price,detail,act,refresh,need=''){
  const row=option(id,title+(price?' · '+price+' coins':''),need||(farm.coins<price?'Save '+(price-farm.coins)+' more coins':detail),()=>{
   if(!row.isConnected||farm.coins<price||need)return;
   const msg=saveChange(()=>{farm.coins-=price;return act()});
   if(!canSave)return refresh(retry());
   machinery.refreshEstate();refresh(msg||title+' ready')
  },!!need||farm.coins<price);
  return row
 }
 const link=()=>option('barn','Farm office',status()?status()+' plots need care · Open daily report':'Machinery, fields, livestock and land',office).classList.add('acresLink');
 function office(){
  if(chapter()<9)return growing.menu();
  head('Farm office','barn',machinery.plotCount()+' plots · '+ranch.space());
  const a=selected(),n=status();
  if(d.snow)note('Snow · '+d.snow+' layers. Fit a snowplow in the Garage for better traction.');
  else if(rains(farm.day)||farm.day>1&&rains(farm.day-1))note('Muddy fields · Reduced traction and more dirt on your machines.');
  if(d.dirt>=70||d.fuel<=15||d.wear>=70)note('Service recommended · Check the Garage.');
  horizon.link();
  option('sprout','Farm hub','Drivers, new workshops and field tools',()=>croft.hub());
  const tiles=[
   ['combine','Harvest crew',harvest.status(),harvesting],
   ['drop','Field care',n?n+' need care':a.name+' · '+moisture(a)+'% watered',()=>crops(a)],
   ['tractor','Garage',Math.ceil(d.fuel)+'% fuel · '+Math.floor(d.wear)+'% wear',garage],
   ['cow','Ranch office',d.feed+' feed · '+d.silage+' silage',livestock],
   ['build','Land & factories',(Object.keys(d.works).length+Object.keys(d.plants).length)+' new buildings',business],
   ['sun','Crop calendar',climate(farm.day+1)+' tomorrow',calendar],
   ['workers','Staff',Object.keys(farm.crew.roster).length+' hired · Manage shifts',()=>workers.board()],
   ['star','Farm show',d.badges.length+' ribbons won',show],
   ...farmworks.tiles()
  ];
  const grid=document.createElement('div');grid.className='eoTiles';content.append(grid);
  for(const [id,name,sub,go] of tiles)grid.append(option(id,name,sub,go));
  if(machinery.active)option('sprout','Back to Broad Acres','Close the office',closePanel);
  else option('tractor','Enter Broad Acres','Drive or walk the fields',()=>machinery.visit())
 }
 function harvesting(){
  if(machinery.active)return machinery.harvestDesk();
  head('Harvest crew','combine',harvest.status());
  note('Select a ripe field in Broad Acres. You can drive the combine or hire a driver while you tow the grain cart.');
  option('tractor','Enter Broad Acres','Tap the green field name to choose a field',()=>machinery.visit());
  option('wagon','Machinery & trade-ins','Grain carts, semi-trucks and combines',()=>{closePanel();machinery.tradeIn()});back()
 }
 function calendar(){
  head('Crop calendar','sprout','Seeds in stock can be planted year-round');
  const table=document.createElement('div');table.className='eoForecast';content.append(table);
  for(let i=0;i<7;i++){
   const day=farm.day+i;
   table.innerHTML+='<span>'+icon(weatherIcon(day))+'<b>'+dateOf(day)+'</b>'+climate(day)+'</span>'
  }
  note('Tap a crop to compare seven planting days. Harvest dates assume daily water and healthy plants.');
  for(let j=-1;j<4;j++){
   const names=seeds.map((s,i)=>[s,i]).filter(([s,i])=>(i<3||i===7?-1:i<7?i-3:s.season)===j);
   note(j===-1?'Sold all year':seasons[j]+' seeds'+(j===seasonIndex()?' · In season':''));
   for(const [s,i] of names){
    const days=husbandry.nights(i);
    option(s.icon,s.name+' · '+days+' nights','Plant today → '+dateOf(farm.day+days)+' · '+farm.stock[i]+' in bag',()=>sowPlan(i,selected().ids,calendar))
   }
  }
  back()
 }
 // Count only growing nights, including planting day. Dawn fills pipes after orchard use.
 function sowWeek(id,ids){
  const f=fields().find(f=>f.ids.includes(ids[0])),days=husbandry.nights(id);
  const mornings=waters.outlook(waters.d.flow,days+5);
  const run=Array.from({length:days+6},(_,i)=>{
   const day=farm.day+i,pipe=mornings[i-1]?.irrigated.includes(f.index);
   const dry=pipe?0:ids.filter(k=>!horizon.wet(k,day)).length;
   const water=dry?dry<ids.length?'Water dry plots':'Water by hand':rains(day)?'Rain helps':'Irrigated';
   return {day,dry,water}
  });
  return Array.from({length:7},(_,i)=>{
   const day=farm.day+i,nights=run.slice(i,i+days);
   return {day,nights,pick:day+days,hand:nights.filter(n=>n.dry).length}
  })
 }
 function sowPlan(id,ids,exit,day=farm.day,choose){
  const {el,btn}=croft,s=seeds[id],f=fields().find(f=>f.ids.includes(ids[0]));
  const week=sowWeek(id,ids),plan=week[day-farm.day],best=week.reduce((a,b)=>a.hand<=b.hand?a:b);
  const again=t=>sowPlan(id,ids,exit,t,choose);
  dialog('Watering plan','drop','farmBook eoPage');simpleUI.returnTo(exit);
  const card=el(content,'eoPlan');
  card.setAttribute('role','status');
  el(card,'',s.name+' · '+f.name,'strong');
  el(card,'','Plant '+(day===farm.day?'today':dateOf(day))+' → Pick '+dateOf(plan.pick),'b');
  el(card,'',plan.hand?'Hand water '+plan.hand+' of '+plan.nights.length+' days':'No hand watering expected');
  const offer=sellsOn(id,day)&&!(id>=16&&horizon.lock(2));
  const own=croft.loadPlan(id).total;
  el(card,'',own+(own===1?' seed':' seeds')+' owned · '+(offer?'Shop · '+s.cost+(s.cost===1?' coin':' coins')+' each':'Stored seeds only'));
  if(day!==best.day&&best.hand<plan.hand)option('can','Try '+dateOf(best.day),'Save '+(plan.hand-best.hand)+' watering '+(plan.hand-best.hand===1?'day':'days'),()=>again(best.day));
  if(choose)option('drill','Use '+dateOf(day),'Review this date in Crop planner',()=>choose(day));
  for(const n of plan.nights){
   const row=el(content,'eoNight'+(n.dry?' dry':''));
   el(row,'',dateOf(n.day),'b');el(row,'',horizon.outlook(n.day));el(row,'',n.water,'strong')
  }
  note('Compare planting days · Pick a date to preview it.');
  const grid=el(content,'eoWeek');
  for(const p of week){
   const b=btn(grid,'',()=>again(p.day),p.day===day);
   el(b,'',p.day===farm.day?'Today':dateOf(p.day),'b');
   el(b,'','Pick '+dateOf(p.pick));el(b,'',p.hand?'Water '+p.hand+(p.hand===1?' day':' days'):'No hand watering','strong')
  }
  if(exit===calendar&&fields().length>1){
   note('Try a different field');
   const tabs=el(content,'eoTabs');
   for(const k of fields())btn(tabs,k.name,()=>sowPlan(id,k.ids,exit,day),k===f)
  }
  note(husbandry.family[id]+' · '+silos.price(id,0,plan.pick)+' coins per regular crop on harvest day. Plan assumes healthy plants and the same pump settings.');
  if(horizon.h.pipes[f.index])option('drop','Check the pump','See the next three mornings',()=>waters.waterPlan(waters.d.flow,()=>again(day)));
  option('exit','Back','Keep my seeds',exit)
 }
 function crops(f=selected(),msg='',plot=-1){
  head('Field care','drop',f.name+' · '+condition(f),msg);
  option('drop','Water network','Ponds, pumps, pipes and weather protection',()=>horizon.water(f));
  option('sprout','Specialty crops','Varieties, harvesters, vines and glasshouses',()=>farmlife.growing(f));
  const tabs=document.createElement('div');tabs.className='eoTabs';content.append(tabs);
  for(const k of fields()){
   const b=document.createElement('button');b.textContent=k.name;b.setAttribute('aria-pressed',String(k===f));b.onclick=()=>crops(k);tabs.append(b)
  }
  const live=plants(f),focus=f.ids.includes(plot)?machinery.plantAt(plot):null;
  const bad=problems(f),thirsty=live.filter(dry);
  if(focus){
   // Approaching one damaged plant should treat and water that plant first.
   for(const list of [bad,thirsty]){
    const at=list.indexOf(focus);
    if(at>0)list.unshift(...list.splice(at,1))
   }
  }
  const again=m=>{if(canSave)refresh(f);crops(f,m,plot)};
  const stress=[...new Set(bad.map(b=>b.stress))];
  note(live.length+' planted · '+thirsty.length+' dry · '+live.filter(ready).length+' ripe');
  if(bad.length){
   note(stress.join(' · ')+' · Stressed plants pause until treated. No crops are lost.');
   const target=bad[0],id=f.ids.find(i=>machinery.plantAt(i)===target);
   pay('heart','Tend one plot by hand',0,'Plot '+(id+1)+' · '+target.stress+' · Free',()=>{
    delete target.stress;return 'Recovered plot '+(id+1)
   },again)
  }
  if(thirsty.length)pay('can','Water with your can',0,'Water up to '+Math.min(farm.water,thirsty.length)+' dry plots'+(thirsty[0]===focus?' · Plot '+(plot+1)+' first':''),()=>{
   for(const b of thirsty){if(!farm.water)break;b.wet=true;farm.water--;if(b.stress==='Wilt')delete b.stress}
   return 'Watered · '+farm.water+' pours left'
  },again,!farm.water?'Refill at the river':'');
  if(!d.sprayer)pay('drop','Buy boom sprayer',115,'A tractor attachment for pests and leaf spot',()=>{d.sprayer=true},again,!kit.tractor?'Buy a tractor first':'');
  else if(bad.some(b=>['Aphids','Leaf spot'].includes(b.stress)))option('drop','Spray this field','Drive the sprayer over the affected plots',()=>machinery.special(f,'spray'));
  const weatherDamage=bad.filter(b=>['Storm damage','Hail damage','Frost','Flooded'].includes(b.stress));
  if(weatherDamage.length)pay('build','Repair weather damage',5,'Tend all weather-damaged plants',()=>{
   for(const b of weatherDamage)delete b.stress
  },again);
  if(!d.pivots[f.index])pay('drop','Build centre pivot',f.size===6?105:160,'Daily watering and fewer outbreaks',()=>{
   d.pivots[f.index]=true;for(const b of thirsty){b.wet=true;if(b.stress==='Wilt')delete b.stress}
  },again);
  else note(horizon.flow(f.index)?'Centre pivot installed · Automatic watering and fewer outbreaks.':'Pivot dry · Check the water network.');
  option('earth','Soil health','Inspect individual plots',()=>soilCare.book(f));
  option('sprout','Planting calendar','Seven-day outlook',calendar);back()
 }
 function refresh(f){
  for(const i of f.ids){if(i<24)drawBed(i);machinery.soilChanged(i)}
 }
 function garage(msg=''){
  head('Garage','tractor','Fleet · '+Math.ceil(d.fuel)+'% fuel · '+Math.floor(d.dirt)+'% dirt · '+Math.floor(d.wear)+'% wear',msg);
  if(!kit.tractor){option('tractor','Copper Tools','Buy your first tractor',()=>machinery.tradeIn());return back()}
  note('Mud slows machines. Dirt and heavy wear slow them further. Empty tanks still allow a slow drive home.');
  if(d.fuel<5)pay('drop','Emergency fuel',0,'A free top-up to 12%',()=>{d.fuel=12},garage);
  if(d.fuel<100)pay('drop','Refuel',Math.ceil((100-d.fuel)*(d.works[8] ? .16 : .25)),'Fill all machines',()=>{d.fuel=100},garage);
  if(d.wear>0)pay('build','Repair fleet',Math.ceil(d.wear*.45),'Restore working speed',()=>{d.wear=0},garage);
  option('drop','Pressure wash station','Wash your tractor for free in Broad Acres',()=>machinery.special(selected(),'wash'));
  option('sprout','GPS steering · '+(d.gps?'On':'Off'),'Guidance and gentle steering on manual passes',()=>{d.gps=!d.gps;saveFarm();garage()});
  if(!d.plow)pay('plow','Buy snowplow',85,'Clear snow to restore traction',()=>{d.plow=true},garage);
  else option('plow','Fit snowplow','Drive to clear snow · '+d.snow+' layers today',()=>machinery.special(selected(),'snow'));
  if(!kit.lights)pay('sun','Fit roof lights',45,'Amber beacon and work lamps',()=>{kit.lights=true},garage);
  else option('sun','Work lamps · '+(kit.dark?'Off':'On'),'Toggle roof lights and beacon',()=>{kit.dark=!kit.dark;saveFarm();garage()});
  note('Tractor paint · free to change');
  const colors=document.createElement('div');colors.className='eoTabs';content.append(colors);
  for(const [n,c] of Object.entries({Original:0,Cherry:0xd93644,Lagoon:0x0da39d,Plum:0x9454ba,Honey:0xef9a13,Sky:0x3689df})){
   const b=document.createElement('button');b.textContent=n;
   b.style.borderBottom='5px solid #'+c.toString(16).padStart(6,'0');
   b.setAttribute('aria-pressed',String((kit.paint||0)===c));colors.append(b);
   b.onclick=()=>{kit.paint=c;saveFarm();machinery.repaint();garage(n+' paint applied')}
  }
  option('wagon','Machinery & trade-ins','Upgrade the fleet at Copper Tools',()=>machinery.tradeIn());back()
 }
 const traits=['Friendly','Productive','Early','Silky'];
 const traitSeed=id=>[...id].reduce((n,c)=>n+c.charCodeAt(0),0);
 function firstTraits(id){
  const seed=traitSeed(id);
  return [traits[seed%4],traits[(seed+1+farm.day%2)%4]]
 }
 function inherit(id,parents){
  const p=farm.pals[id];
  if(p.traits)return;
  // An older save may contain a parent that moved away.
  if(parents?.some(x=>!farm.pals[x]?.traits))parents=null;
  const seed=traitSeed(id);
  p.traits=parents?.length===2?parents.map((x,i)=>farm.pals[x].traits[(seed+farm.day+i)%2]):firstTraits(id);
  if(p.born&&p.grown>farm.day&&p.traits.includes('Early'))p.grown--;
  if(p.traits.includes('Friendly'))p.bond=Math.min(10,p.bond+1)
 }
 // Seed the founding animals even before their chapters open in this session.
 for(const id of new Set([...produce,...ranch.ids()]))inherit(id,farm.pals[id].parents);
 function yieldBonus(id){
  return homelands.feedBonus(id)+Number(d.served===farm.day)+Number(!!farm.pals[id].traits?.includes('Productive')&&farm.pals[id].bond>=4)
 }
 function serve(){
  if(!d.feed||d.served===farm.day)return;
  d.feed--;d.served=farm.feed=farm.ranch.water=farm.ranch.meal=farm.day
 }
 // When another save covers the whole meal, defer individual milk saves.
 function milk(saveEach=true){
  if(!d.milkhouse)return 0;
  if(d.autoFeed&&d.lastMealCheck!==farm.day){d.lastMealCheck=farm.day;serve()}
  if(farm.feed!==farm.day||!ranch.watered())return 0;
  let n=0;
  for(const id of ranch.adults())if(ranch.kind(id).unit==='milk'&&!farm.rounds?.[id])n+=ranch.give(id,1,saveEach)?.amount||0;
  return n
 }
 function livestock(msg=''){
  if(d.milkhouse&&farm.feed===farm.day&&ranch.watered())milk();
  head('Ranch office','cow',ranch.space()+' · '+d.silage+' silage · '+d.feed+' mixed meals',msg);
  option('milk','Dairy & feed','Mix rations, breed animals and milk the herd',()=>homelands.barn());
  option('heart','Animal health','Grazing, bedding, vet visits and championships',()=>farmlife.herd());
  option('wagon','Livestock auction',d.cargo?'Bring your animal home':'New animal every day',auction);
  option('heart','Breeding & genetics','Choose parents and see inherited traits',genetics);
  option('cow','Herd care','Feed and water animals',()=>ranch.book('care'));
  if(!d.milkhouse)pay('barn','Build milking parlour',350,'Collect milk after feeding and watering cows and goats',()=>{d.milkhouse=true;milk(false)},livestock);
  else{
   option('cow','Automatic milking · '+(d.autoFeed?'Daily feed on':'Daily feed off'),'Toggle morning mixed meal and water. Fed and watered animals are milked automatically.',()=>{
    const n=saveChange(()=>{d.autoFeed=!d.autoFeed;d.lastMealCheck=0;return milk(false)});
    livestock(!canSave?retry():n?n+' milk collected':'Parlour settings saved')
   });
   note('Finish any milking game already in progress. Fresh milk goes to your bag.')
  }
  if(d.ferment)note('Fermenting · 3 silage ready tomorrow');
  else pay('corn','Make silage',0,'Ferment 2 corn overnight for 3 silage',()=>{soilCare.use(2,2);d.ferment=farm.day+1},livestock,soilCare.count(2)<2?'Needs 2 corn':'');
  if(!d.mixer)pay('build','Buy feed mixer',120,'Blend silage and grain into rich meals',()=>{d.mixer=true},livestock);
  else for(const id of [12,14])pay(seeds[id].icon,'Mix with '+seeds[id].name.toLowerCase(),0,'1 silage + 1 grain → 2 herd meals',()=>{
   soilCare.use(id);d.silage--;d.feed+=2
  },livestock,!d.silage||!soilCare.count(id)?'Needs silage and '+seeds[id].name.toLowerCase():'');
  if(d.feed&&d.served!==farm.day)pay('oats','Serve mixed meal',0,'Feed and water everyone · +1 yield today',()=>{serve();milk(false)},livestock);
  if(d.served===farm.day)note('Mixed meal served · +1 yield today');
  back()
 }
 function genetics(){
  head('Breeding & genetics','heart','Young animals inherit one trait from each parent.');
  option('heart','Open nursery','Choose two unrelated adults with one friendship heart each',()=>ranch.book('family'));
  note('Friendly starts with half a heart. Early grows up one day sooner. Productive gives +1 yield at two hearts. Silky improves quality with daily care.');
  for(const id of ranch.ids())option(ranch.breed(id),farm.pals[id].name+' · '+ranch.kind(id).name,(farm.pals[id].traits||firstTraits(id)).join(' + '),()=>ranch.animal(id));
  option('cow','Ranch office','',livestock)
 }
 const lots=[['hen','Hen',35],['jersey','Jersey',125],['pig','Pig',95],['goat','Goat',85],['duck','Duck',45],['cow','Holstein',100],['sheep','Sheep',80]];
 function auction(msg=''){
  const [id,name,value]=lots[(farm.day-1)%lots.length];
  head('Livestock auction','wagon',ranch.space()+' · One lot per day',msg);
  if(d.cargo)option('wagon','Bring home your '+lots.find(t=>t[0]===d.cargo)[1],'Transport to Sunny Barn in Broad Acres',()=>machinery.special(selected(),'stock'));
  else if(d.auctionDay===farm.day)note('Today’s auction is over. Come back tomorrow!');
  else{
   if(!d.trailer)pay('wagon','Buy livestock trailer',145,'Bring auction animals home',()=>{d.trailer=true},auction,!kit.tractor?'Buy a tractor first':'');
   if(d.bidDay!==farm.day){d.bidDay=farm.day;d.bid=Math.floor(value*.53)}
   const cap=Math.floor(value*(.61+(farm.day*23%38)/100));
   note('Today · '+name+' · '+steward.temper(id+farm.day)+' · Market price '+value+' · Willow Ranch bids '+d.bid);
   const step=5;
   for(const n of [step,step*3]){
    const price=d.bid+n;
    const need=!d.trailer?'Buy a livestock trailer':!ranch.free()?'No barn space':farm.coins<price?'Save more coins':'';
    option(id,'Bid '+price+' coins',need||'Only pay if you win',()=>{
     if(price<=cap){d.bid=price+step;saveFarm();return auction('Willow Ranch raised its bid!')}
     payWinner(price)
    },!!need)
   }
   function payWinner(price){
    head('Going once…',id,name+' · '+price+' coins');
    pay('coin','Win the auction',price,'Reserve a stall and load your trailer',()=>{d.auctionDay=farm.day;d.cargo=id;d.cargoMood=steward.temper(id+farm.day)},auction);
    option('exit','Back to auction','',auction)
   }
  }
  option('cow','Ranch office','',livestock);back()
 }
 function deliver(){
  if(!d.cargo)return;
  const type=d.cargo;d.cargo=null;
  const id=ranch.arrive(type);if(d.cargoMood)farm.pals[id].nature=d.cargoMood;delete d.cargoMood;saveFarm();return farm.pals[id].name+' is home at Sunny Barn!'
 }
 const factories=[
  {id:8,name:'Willow oil press',items:[[12,'Soy oil',62],[15,'Canola oil',68]]},
  {id:9,name:'Alder grain mill',items:[[13,'Barley malt',51],[14,'Rolled oats',47]]}
 ];
 for(const f of factories)for(const [id,name,price] of f.items)extras[name]={icon:seeds[id].icon,price:price-3};
 function business(msg=''){
  head('Land & factories','build',machinery.plotCount()+' / 648 plots · '+Object.keys(d.works).length+' satellite farmsteads',msg);
  option('build','South Plains','Clear land and place buildings',()=>south.plan());
  for(const fac of factories){
   const id=fac.id,f=machinery.sections[id],flag=kit.deeds?.[id];
   if(!flag){
    pay('sprout','Buy '+f.name,f.price,'Neighbouring land · 36 plots, expandable to 60',()=>{
     (kit.deeds??={})[id]=true;kit.field=id
    },m=>{machinery.repaint();business(m)},!kit.tractor?'Buy a tractor first':'');
    continue
   }
   option('sprout',f.name+' · '+f.count+' plots','Go to the south fields · '+condition(f),()=>machinery.goField(f));
   if(!d.works[id]){
    pay('barn','Build '+f.name+' farmstead',345,id===8?'Fuel depot · Lower refuelling cost · Unlock the oil press':'Water tower · Automatic irrigation here · Unlock the grain mill',()=>{
     d.works[id]=true;
     if(id===9){d.pivots[id]=true;for(const b of plants(f))if(dry(b))b.wet=true;refresh(f)}
    },business);continue
   }
   if(!d.plants[id])pay('build','Build '+fac.name,420,'Process '+fac.items.map(([i])=>seeds[i].name).join(' or '),()=>{d.plants[id]={}},business);
   else{
    const job=d.plants[id];
    if(job.due)pay(seeds[job.crop].icon,'Collect 3 × '+job.name,0,'Sell at Harvest Market',()=>{pack(job.name,3);d.plants[id]={}},business,job.due>farm.day?fac.name+' · Ready tomorrow':'');
    else for(const [i,name,price] of fac.items)pay(seeds[i].icon,'Produce '+name,0,fac.name+' · 4 '+seeds[i].name+' → 3 packs by morning · '+price+' coins each in town',()=>{
     soilCare.use(i,4);d.plants[id]={crop:i,name,due:farm.day+1}
    },business,soilCare.count(i)<4?'Needs 4 '+seeds[i].name.toLowerCase():'')
   }
  }
  option('workers','Manage employees','Set daily tasks and wages',()=>workers.board());back()
 }
 function show(msg=''){
  const season=Math.floor((farm.day-1)/7),rival=57+season*7%21;
  head('Farm show','star',seasons[seasonIndex()]+' exhibition · '+d.badges.length+' ribbons',msg);
  note('Willow Ranch · '+rival+' points   /   Pine Farm · '+(rival-11)+' points');
  if(d.lastShow===season)note(d.result+' · Next exhibition opens next season.');
  else{
   note('One entry this season. Beat Willow Ranch to win 100 coins. Runners-up earn 20. Enter one crop or show an animal.');
   function entry(id,name,score,act){
    pay(id,name+' · '+score+' points',0,score>rival?'Likely champion':'Earn a participation prize',()=>{
     act();d.lastShow=season;
     const win=score>rival;
     if(win)d.badges.push({season,name,score});
     farm.coins+=win?100:20;
     d.result=name+' · '+score+' points · '+(win?'Champion! +100 coins':'Good effort! +20 coins')
    },show)
   }
   for(const id of ranch.adults()){
    const p=farm.pals[id];
    entry(ranch.breed(id),p.name,35+p.bond*4+ranch.grade(id)*10+new Set(p.traits).size*3,()=>{})
   }
   seeds.forEach((s,id)=>{
    const stacks=soilCare.stacks(id),g=[2,1,0].find(x=>stacks[x][0][stacks[x][1]]>0);
    if(g==null)return;
    const [bin,key,name]=stacks[g];entry(s.icon,name,33+s.days*4+g*18+Number(s.season===seasonIndex())*5,()=>bin[key]--)
   })
  }
  for(const r of d.badges.slice(-5).reverse())note('★ '+seasons[r.season%4]+' · '+r.name+' · '+r.score);
  back()
 }
 return {show,d,link,office,harvesting,livestock,auction,garage,business,condition,crops,wet,drought,climate,bedtime,calendar,sowPlan,warning,overnight,dawn,inherit,firstTraits,yieldBonus,milk,deliver,head,pay,saveChange,retry,refresh}
})();
