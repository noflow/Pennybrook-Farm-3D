'use strict';
// The first slot stays on the original localStorage key. Other slots never
// write to that key, including during pagehide and visibility changes.
const horizon=(()=>{
 const {head,pay}=estate;
 const state=farm.horizon??={xp:0,last:farm.harvest,awards:[],visited:[],mail:0,quality:1,water:0,pipes:{},cover:{},routes:0,event:0};
 const h=state;
 const ranks=['New farmer','Grower','Rancher','Landowner','Farm director','Agricultural tycoon'];
 const unlocks=['Restore the family farm','Specialty seeds & orchard rows','Heavy machinery & greenhouse','Top equipment & processing plants','Export brand & factory teams','Gold tractor trim & golden farmer trophy'];
 const thresholds=[0,24,80,180,390,750];
 const rank=()=>thresholds.filter(x=>h.xp>=x).length;
 const lock=n=>farm.journeyMode==='career'&&rank()<n?'Reach level '+n+' · '+ranks[n-1]:'';
 const sandbox=()=>farm.journeyMode==='sandbox';
 function add(n){if(n>0)h.xp+=n}
 function record(){
  add(Math.max(0,farm.harvest-h.last)*4);h.last=farm.harvest;
  h.peak=Math.max(h.peak||0,farm.coins)
 }
 const settingsLink=()=>option('build','Display & saves','Easy taps, graphics and farm slots',()=>settings());
 const link=()=>option('compass','County guide',ranks[rank()-1]+' · '+h.xp+' XP · '+outlook(farm.day),()=>guide()).classList.add('hzLink');
 const back=()=>option('exit',chapter()<9?'Farm menu':'County guide','',()=>guide());
 const iconBox=(id,name,sub,fn)=>[id,name,sub,fn];
 function guide(msg=''){
  if(chapter()<9)return growing.menu(msg);
  record();head('County guide','compass',ranks[rank()-1]+' · '+h.xp+' XP · '+outlook(farm.day),msg);
  const entries=[
   iconBox('atlas','County roads','Drive, walk & use GPS',()=>county.map()),
   iconBox('star','Career',h.awards.length+' trophies · Level '+rank(),()=>career()),
   iconBox('town','Town life','Mail, café & events',()=>county.town()),
   iconBox('tractor','Machine controls','Hitch, lights & hydraulics',()=>motor.panel()),
   iconBox(weatherIcon(farm.day),'Forecast',outlook(farm.day+1)+' tomorrow',()=>weather()),
   iconBox('drop','Water network',h.water+' / '+capacity()+' stored',()=>water()),
   iconBox('apple','Fruit farms','Grow, pick & press',()=>industry.orchard()),
   iconBox('milk','Dairy & feed','Mix rations & breed',()=>homelands.barn()),
   iconBox('build','Industry','Factories & brands',()=>industry.page()),
   iconBox('wagon','Freight & timber','Rail, port & forestry',()=>county.freight()),
   iconBox('hat','Display & saves','Quality & save slots',()=>settings()),
   iconBox('barn','Farm office','Fields, staff & land',estate.office)
  ];
  const grid=document.createElement('div');grid.className='eoTiles hzGrid';content.append(grid);
  for(const row of entries)grid.append(option(...row))
 }
 const goals=()=>[
  ['First harvest',farm.harvest,1,15],['Friend of the valley',Object.keys(farm.friends).length,3,40],
  ['Up with the sun',farm.day,8,50],['Field expert',farm.harvest,100,100],['Tree tender',h.fruit||0,20,85],
  ['County explorer',h.visited.length,5,95],['Family farm',ranch.ids().length,5,125],
  ['Road crew',h.routes,5,150],['Made in Pennybrook',h.batches||0,8,210],
  ['Golden farmer',rank(),6,500],['Millionaire',Number(!!farmworks.d.million),1,2500]
 ];
 function career(msg=''){
  if(chapter()<9)return growing.path(msg);
  record();const r=rank();
  head('Farm career','star','Level '+r+' · '+ranks[r-1]+' · '+h.xp+' XP',msg);
  option('star','Farm legacy','Valuation, regional titles and trophies',()=>steward.legacy());
  farmSign.link();
  memoryQuilt.link();
  valleyRail.link(()=>career());
  if(!h.fixed&&farm.journeyMode==='career')option('build','Repair the old fence','Grandma left the farm to you. Fit three missing rails for 12 XP.',()=>repair());
  if(r<6){
   meter(h.xp-thresholds[r-1],thresholds[r]-thresholds[r-1],ranks[r]+' in '+(thresholds[r]-h.xp)+' XP');
   note('Next unlock · '+unlocks[r])
  }
  note('Gain 4 XP per harvest, 5 per morning and 10 per county delivery. '+(farm.journeyMode==='career'?'Each level opens new work.':'All career gates are open on this farm.'));
  for(const [i,[name,n,goal,coins]] of goals().entries()){
   const done=h.awards.includes(i);
   pay('star',(done?'★ ':n>=goal?'Claim ':'')+name,0,Math.min(goal,n)+' / '+goal+' · '+coins+' coins',()=>{
    h.awards.push(i);farm.coins+=coins;add(6);return name+' trophy · +'+coins+' coins'
   },career,done?'In your trophy case':n<goal?Math.floor(n)+' / '+goal+' · '+coins+' coins':'')
  }
  ranks.forEach((n,i)=>note((r>i?'★ ':'')+n+' · '+thresholds[i]+' XP · '+unlocks[i]));back()
 }
 function repair(){
  if(chapter()<9)return chapter()===1?growing.fence():growing.path();
  head('A letter from Grandma','home','Welcome to Pennybrook');
  note('The little farm is yours now. I left seeds in your bag, and Biscuit is waiting by the path. The fence blew down last winter. Could you help me put it right?');
  const n=h.rails||0;
  if(!h.fixed)option('build','Fit rail '+(n+1)+' of 3','Use the boards beside the cottage',()=>{
   h.rails=n+1;if(h.rails===3){h.fixed=true;add(12);farm.coins+=10}
   saveFarm();if(h.fixed){county.repair();career('Fence restored! +12 XP and 10 coins')}else repair()
  });
  option('talk','Learn with Grandma','Plant your first crop and save for a tractor',guidebook.start);
  option('sprout','Start farming',easyTap.on||simpleUI.on?'Tap Nearby to pick a plot. You can finish the fence in Career.':'Tap a garden plot to plant. You can finish the fence in Career.',closePanel);
  settingsLink()
 }
 function welcome(){
  if(chapter()<9)return growing.welcome();
  if(farm.journeyMode==='career'&&!h.intro&&farm.day===1&&!room&&!panel.open){
   h.intro=true;saveFarm();repair()
  }
 }
 function meter(n,cap,label){
  const bar=document.createElement('div');bar.className='hzMeter';
  const s=document.createElement('strong');s.textContent=label;
  const m=document.createElement('progress');m.max=cap||1;m.value=n;
  bar.append(s,m);content.append(bar)
 }
 function settings(msg=''){
  head('Display & saves','hat','Farm '+(activeSlot+1)+' · '+farm.journeyMode+' · '+(canSave?'Saves on this device':'Saving paused'),msg);
  option('menu','System',play.names[play.mode()]+' · Change difficulty',play.open);
  option('bag','Backups & transfer','Save a file or import a farm',()=>play.backups());
  simpleUI.setting(settings);easyTap.setting(settings);
  farmworks.tabs(['Battery','Balanced','Detail'].map((s,i)=>[s,()=>{
   if(!estate.saveChange(()=>{h.quality=i;return true}))return settings(estate.retry());
   quality();resize();dirty=true;settings('Display updated')
  },i===h.quality]));
  note('Battery draws fewer details and keeps your own shadow. Detail sharpens textures and mirrors nearby trees, animals and the bridge in the water.');
  option('hat','Change outfit','Hats, overalls and hair',()=>{if(machinery.active)machinery.leave();dressPanel()});
  option('build','Farm slots','Start small in an empty slot and keep this farm',()=>slots());
  if(sandbox())option('coin','Refill sandbox supplies','Add 50,000 coins and 200 of each seed',()=>{
   farm.coins+=50000;farm.stock=farm.stock.map(n=>n+200);saveFarm();settings('Restocked')
  });
  back()
 }
 function slots(msg=''){
  head('Farm slots','home','Four independent local saves',msg);
  for(let i=0;i<4;i++){
   let data;
   try{
    const raw=localStorage.getItem(slotName(i));data=JSON.parse(raw);
    if(raw!==null&&!readableFarm(data))throw Error()
   }catch{note('Slot '+(i+1)+' unavailable');continue}
   const current=i===activeSlot;
   if(current)data=farm;
   const step=data?.beginning?.step;
   const name=data?.beginning?.v===1&&Number.isInteger(step)&&step>=0&&step<9?'Chapter '+(step+1):data?.journeyMode||'classic';
   const sign=farmSign.name(data);
   option('home','Farm '+(i+1)+(current?' · Playing':''),data?(sign?sign+' · ':'')+name+' · Day '+data.day+' · '+data.coins+' coins':'Empty · Choose career or sandbox',()=>{
    if(data)return switchTo(i);
    head('Farm '+(i+1),'sprout','New farm');
    option('sprout','Start small','Grow a new career from three carrot beds',()=>switchTo(i,'career'));
    option('tractor','Start sandbox','50,000 coins, machinery and unrestricted unlocks',()=>switchTo(i,'sandbox'));
    option('exit','Back to slots','',()=>slots())
   },current)
  }
  back()
 }
 function switchTo(i,mode){
  if(i===activeSlot)return;
  saveFarm();if(!canSave)return slots('Unable to save here. Your farm is still open.');
  try{
   const key=slotName(i),existing=localStorage.getItem(key);
   if(mode){
    if(existing!==null)return slots('That slot has been used. Choose another.');
    const s=mode==='career'?smallFarm():freshStart();s.journeyMode=mode;
    if(mode==='sandbox'){
     s.coins=50000;s.stock=seeds.map(()=>200);s.level=2;s.beds=Array(24).fill(null);
     s.machinery={tractor:true,tractorTier:3,header:true,headerTier:3,plow:true,drill:true,spreader:true,mower:true,baler:true,trailer:true,wagon:3,seed:0,field:0,tool:'plow',plowed:{},long:Array(24).fill(null),extensions:{plow:3,drill:3,header:3},widths:{plow:3,drill:3,header:3}}
    }
    localStorage.setItem(key,JSON.stringify(s))
   }else if(!existing||!readableFarm(JSON.parse(existing)))return slots('Could not open that slot.');
   localStorage.setItem(rootSlot+'.active',String(i));location.reload()
  }catch{slots('Could not switch farms. Check device storage.')}
 }
 const pixelRatio=()=>Math.min(devicePixelRatio,[1,1.5,2][h.quality],Math.sqrt([850000,1650000,2900000][h.quality]/(innerWidth*innerHeight)));
 function quality(){
  surface.detailLevel.value=h.quality;
  renderer.shadowMap.enabled=h.quality>0;renderer.shadowMap.needsUpdate=true;
  paintMap.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),[1,3,8][h.quality]);paintMap.needsUpdate=true
 }
 const leaves=paintMaterial(new T.MeshLambertMaterial({vertexColors:true}),'fieldLeaves');
 const hazard=day=>{
  const s=seasonIndex(day),i=(day-1)%7;
  if(estate.drought(day))return 'Drought';
  if(s===3&&i===1||s===0&&i===0&&day>1)return 'Frost';
  if(forecast(day)===2)return s===1?'Hail':s===2?'Flood':'Storm';
  return ''
 };
 const wind=day=>forecast(day)===2?2.7:day%7===4?1.91:1;
 const outlook=day=>hazard(day)||(wind(day)>1&&!forecast(day)?'Windy':skies[forecast(day)]);
 const shield=i=>h.cover[i]>=farm.day;
 const capacity=()=>Number(!!h.pond)*100+Number(!!h.reservoir)*250+Number(!!h.barrel)*40;
 const cost=f=>Math.max(1,Math.ceil(f.count/6));
 const flow=i=>!h.pipes[i]||h.pipes[i].day===farm.day;
 const wet=(i,day)=>{
  if(rains(day))return true;
  const f=machinery.ownedFields().find(f=>f.ids.includes(i));
  if(f&&h.pipes[f.index])return h.pipes[f.index].day===day;
  return estate.wet(i,day)&&(!estate.drought(day)||!!estate.d.pivots[f?.index]||south.water(i))
 };
 function water(f=farmworks.field(),msg=''){
  const w=h.pipes[f.index],again=m=>water(f,m);
  head('Water network','drop',h.water+' / '+capacity()+' units · '+outlook(farm.day),msg);
  meter(h.water,capacity(),'Water in storage');
  option('drop','Pump & orchard','Choose a source, roof drains and drip lines',()=>waters.irrigation());
  note('Piped fields draw water each dry morning. Unpiped fields keep their usual watering system. In a drought the basic sprinklers need help.');
  for(const [id,name,price,info] of [['barrel','Rain collectors',45,'Store 40 units · Catch 25 in rain'],['pond','Farm pond',145,'Store 100 units · Refill from springs'],['reservoir','Reservoir',310,'Store 250 units · More drought cover'],['pump','Electric pump',105,'Supply underground pipes']]){
   if(!h[id])pay('build','Build '+name,price,info,()=>{h[id]=true;if(id!=='pump')h.water=Math.min(capacity(),h.water+20)},m=>{machinery.repaint();again(m)})
  }
  if(h.pump&&capacity())pay('drop','Pump from river',5,'Fill 45 units',()=>{h.water=Math.min(capacity(),h.water+45)},again,h.water>=capacity()?'Full':estate.drought(farm.day)?'River too low today':'');
  farmworks.choice(f,t=>water(t));
  if(!w)pay('build','Lay pipes to '+f.name,55,cost(f)+' units per dry day · Includes a rotating sprinkler',()=>{
   h.pipes[f.index]={day:0};estate.d.pivots[f.index]=true;irrigate(f,farm.day);estate.refresh(f)
  },again,!h.pump||!capacity()?'Build a pump and water storage first':'');
  else{
   note(f.name+' · '+(flow(f.index)?'Flowing':w.paused?'Valve closed':'Dry')+' · '+cost(f)+' units per day');
   option('drop',w.paused?'Open valve':'Close valve','Choose which fields to supply tomorrow',()=>{
    w.paused=!w.paused;if(!w.paused)irrigate(f,farm.day);saveFarm();estate.refresh(f);again()
   });
   if(!flow(f.index)&&!w.paused)pay('drop','Water now',0,'Use stored water',()=>{irrigate(f,farm.day);estate.refresh(f)},again,h.water<cost(f)?'Fill the reservoir first':'')
  }
  option('sun','Forecast','Protect fields against bad weather',()=>weather(f));back()
 }
 function collected(day,water){
  return Math.min(capacity(),water+(rains(day)?(h.barrel?25:0)+(h.pond?40:0)+(h.reservoir?65:0):h.pond&&!estate.drought(day)?8:0))
 }
 function drawFor(f,day){
  const p=h.pipes[f.index];
  return !p||p.paused||p.day===day||!h.pump||rains(day)?0:cost(f)
 }
 function irrigate(f,day){
  const p=h.pipes[f.index];if(!p||p.paused||p.day===day||!h.pump)return;
  const amount=drawFor(f,day);
  if(h.water<amount)return;
  h.water-=amount;
  p.day=day;
  for(const i of f.ids){const b=machinery.plantAt(i);if(b&&!ready(b)){b.wet=true;if(b.stress==='Wilt')delete b.stress}}
 }
 function weather(f=farmworks.field(),msg=''){
  head('Weather station','sun',f.name+' · '+outlook(farm.day),msg);
  const grid=document.createElement('div');grid.className='hzForecast';content.append(grid);
  for(let j=0;j<7;j++){
   const day=farm.day+j,item=document.createElement('div'),risk=hazard(day);
   item.className=risk?'hzRisk':'';
   item.innerHTML='<b>'+dateOf(day)+'</b>'+icon(weatherIcon(day))+'<span>'+outlook(day)+'</span>';grid.append(item)
  }
  note('Wind spins the mill faster. Floods, hail and frost can pause growth. Drought dries out basic sprinklers. Snow slows machines until plowed. No plants are lost.');
  farmworks.choice(f,t=>weather(t));
  pay('build','Protect '+f.name,24,'Seven days of flood barriers, frost cloth and hail netting',()=>{h.cover[f.index]=farm.day+6},m=>weather(f,m),shield(f.index)?'Protected through '+dateOf(h.cover[f.index]):'');
  option('sprout','Field care','Repair stressed plots for free by hand',()=>estate.crops(f));
  option('drop','Water network','Drought planning & pumps',()=>water(f));
  option('tractor','Garage','Snowplow, pressure washer and repairs',()=>estate.garage());back()
 }
 function warning(){
  if(hazard(farm.day))note(outlook(farm.day)+' tonight · Check the weather station before sleeping.');
  if(Object.keys(h.pipes).length)note(h.water+' water stored · Piped fields draw water at sunrise.')
 }
 function night(){
  const event=hazard(farm.day);
  if(play.pressure&&['Frost','Flood','Hail'].includes(event))for(const f of machinery.ownedFields()){
   if(shield(f.index)||event==='Flood'&&south.drained(f.first))continue;
   for(const i of f.ids){
    const b=machinery.plantAt(i);if(!b||b.stress||ready(b)||(i+farm.day)%(play.mode()===2?2:3)||b.strain==='hardy'&&event==='Frost')continue;
    b.stress=event==='Frost'?'Frost':event==='Flood'?'Flooded':'Hail damage'
   }
  }
  industry.night();homelands.night()
 }
 function dawn(){
  add(5);h.water=collected(farm.day,h.water);
  for(const f of machinery.ownedFields())irrigate(f,farm.day);
  for(let i=0;i<farm.beds.length;i++)if(farm.beds[i])drawBed(i);
  industry.dawn();homelands.dawn();county.dawn()
 }
 return {h,capacity,drawFor,collected,rank,lock,add,record,guide,link,settingsLink,settings,slots,career,repair,welcome,quality,pixelRatio,leaves,hazard,outlook,shield,flow,water,wind,weather,wet,warning,night,dawn,back,meter,sandbox}
})();
