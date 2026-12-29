'use strict';
// A career grows through the ordinary work of playing. Never infer progress
// from a wallet balance, the date alone or a player opening a menu.
const growing=(()=>{
 const chapters=[
  ['carrot','First sprouts','Water a seed and sleep.','Grandma’s fence'],
  ['build','Mend the fence','Put three rails back beside the cottage.','Six beds and five more seeds'],
  ['basket','First basket','Pick a crop and sell it at Harvest Market.','Plans for Sunny Barn'],
  ['barn','Raise Sunny Barn','Find 3 wood and 2 stone. Build on the grass near home.','Livestock market'],
  ['hen','Your first eggs','Buy a hen at Harvest Market for 35 coins. Feed her, add water and gather eggs.','More animals'],
  ['sprout','Cottage field','Harvest two kinds of crops and save 45 coins for six new beds.','More land and a workshop project'],
  ['workshop','Your workshop','Collect 6 wood and 4 stone to build your workshop.','Mining, home crafts and orchard land'],
  ['apple','Put down roots','Buy West Orchard for 85 coins and pick your first fruit.','Windmill plans and the tractor showroom'],
  ['tractor','Big wheels','Build a windmill, then buy the Rowan tractor.','Broad Acres and the full farm menu']
 ];
 const timber={wood:3,rock:2},millCost={wood:4,rock:2},link={kind:'farmPath'};
 const sleep=()=>homeTrip('bed');
 const stamp=()=>farm.beginning;
 const hasMill=()=>chapter()===9||!!stamp()?.mill;
 const hasOrchard=()=>!!farm.land||farm.orchard.some(Boolean);
 const varieties=()=>Object.keys(farm.agriculture.picked).length;
 const label=k=>resources[k][0].toLowerCase();
 const fenceSpot=()=>({x:homeSite.x-2.53,z:homeSite.z+4.13,fixFence:true});
 function record(n){
  const b=stamp();
  const complete=n===0?farm.beds.some(v=>v?.age>0)||farm.harvest>0:
   n===1?horizon.h.fixed:n===2?b.sold:n===3?b.barn:
   n===4?ranch.owns('hen')&&farm.pals.hen.collected>0:n===5?farm.beds.length>=12:
   n===6?craft.built:n===7?farm.land&&farm.orchard.some(a=>a?.rest>0||a?.cut):farm.machinery.tractor;
  if(complete){
   (b.dates??={})[n]=farm.day;
   b.step=n+1
  }
 }
 function rollback(n){
  const b=stamp();b.step=n;delete b.dates[n];invalidate()
 }
 // Run only after the save succeeds. A full or stale slot must not reveal
 // new buildings, plots or chapters after a rolled-back transaction.
 function reveal(previous){
  const n=chapter();
  if(previous===1){for(const p of plots)p.art.visible=p.index<openBeds();county.repair()}
  if(previous===5)addPlots();
  if(previous===6)updateLot();
  if(previous===8)machinery.prepare();
  syncSite();
  if([1,3,5,6,8].includes(previous))gardenShade();
  active=null;dirty=true;renderer.shadowMap.needsUpdate=true;
  tell('Opened · '+chapters[previous][3],chapters[previous][0])
 }
 const foraging=new Set(['wood','rock','berryWild','flower','mushroom']);
 function allowed(s){
  if(s?.livestock)return chapter()>=4&&!!ranch.pens()[s.kind]?.length;
  if(s?.kind==='picnic')return picnic.available(s.index);
  const n=chapter();
  if(s?.passage)return n>=7&&homeWings.enabled(s.passage);
  if(s?.insideStop)return true;
  if(s?.kind==='valleyStop')return ownWorld.enabled(s);
  if(n===9||!s?.kind)return true;
  if(s.fixture)return s.kind==='schoolBook'||n>=7;
  if(s.homeTask?.friend!=null&&openBeds()){
   const id=s.homeTask.friend;
   if(friendFarms[id]?.house===s.kind||shops[id-2]?.id===s.kind)return true
  }
  switch(s.kind){
   case 'home':case 'bed':case 'wardrobe':case 'water':case 'exit':case 'fields':return true;
   case 'plot':return s.index<openBeds();
   case 'fish':case 'pier':case 'beach':case 'shell':case 'trail':case 'sighting':
   case 'friend':case 'host':case 'woods':case 'tools':case 'produce':
   case 'farmVisit':case 'cottage0':case 'cottage1':case 'cottage2':case 'cottage3':case 'cottage4':return openBeds()>0;
   case 'seeds':return n>=2;
   case 'festival':return openBeds()>0&&fairDay();
   case 'aquarium':case 'exhibit':case 'donate':return adventures.aquariumOpen();
   case 'helpFarm':case 'jobTable':case 'jobGuide':return adventures.choresOpen(s.index);
   case 'keeper':return openBeds()>0&&(room?.id!=='seeds'||n>=2||s.visitId===2);
   case 'gather':return n>=7||openBeds()>0&&foraging.has(s.mat);
   case 'barn':return n>=3;
   case 'feed':case 'hen':return n>=4;
   case 'cow':case 'sheep':return n>=5;
   case 'site':return n>=6;
   case 'hall':case 'stove':case 'dining':case 'chest':case 'mine':case 'mineLift':
   case 'workshop':case 'furnace':case 'benchSpot':case 'orchard':return n>=7;
   case 'tree':return n>=7&&farm.land;
   case 'spool':case 'mill':return n>=8;
   default:return false
  }
 }
 let hidden=[];
 const pending=[];
 function build(){
  // Store future obstacles off the live walking grid. The original records
  // still belong to their movable buildings when the player builds them.
  const list=exterior.blockers;
  for(let i=list.length-1;i>=0;i--){
   const b=list[i];
   const ready=b.building==='barn'?()=>chapter()>=4:b.building==='mill'?hasMill:b.ready;
   if(typeof ready==='function'&&!ready()){
    pending.push({b,ready});list.splice(i,1)
   }
  }
  syncSite();indexObstacles()
 }
 function syncSite(){
  const n=chapter();
  document.body.classList.toggle('smallFarm',n<9);
  for(let i=pending.length-1;i>=0;i--){
   if(!pending[i].ready())continue;
   exterior.blockers.push(pending[i].b);pending.splice(i,1)
  }
  for(const [node,was] of hidden)node.visible=was;
  hidden=[];
  for(const [name,visible] of [['barn',n>=4],['mill',hasMill()]]){
   if(!visible)for(const node of structures[name].nodes)hidden.push([node,node.visible])
  }
  for(const {layer,ready} of farmLayers)layer.visible=ready();
  orchardSign.model.visible=hasOrchard();
  for(const {g} of grove)g.visible=hasOrchard();
  scenery()
 }
 function scenery(){
  // Night lights and camera cutaways can change root visibility every frame.
  for(let j=0;j<hidden.length;j++)hidden[j][0].visible=false;
  if(dugAt!==null){
   const age=clock-dugAt;
   for(let j=0;j<3;j++)plots[j].art.scale.y=Math.max(.01,easeInto(j*.14,.38+j*.14,age));
   if(age>=.66)dugAt=null
  }
 }
 function go(s){
  closePanel();travel(s,true)
 }
 function market(){
  if(room?.id==='produce')return marketPanel();
  go({...doors.produce,homeTask:{lesson:true}})
 }
 function restock(){
  if(room?.id==='seeds')return supplyPanel();
  go(doors.seeds)
 }
 const bedAt=i=>Object.assign(()=>go(plots[i]),{spot:plots[i]});
 const patch=()=>({x:plots[0].x-.79,z:plots[0].z+1.1,digGarden:true});
 let dugAt=null;
 function dig(){
  if(openBeds())return;
  if(room||dist(pos,patch())>1.5)return day('Try the grass by the cottage again.');
  stamp().garden=true;saveFarm();
  if(!canSave){
   stamp().garden=false;invalidate();
   return menu('No changes saved. Check your device storage or another open tab.')
  }
  for(const p of plots)p.art.visible=p.index<openBeds();
  dugAt=quietMotion.matches?null:clock;
  villagePost.sync();syncSite();gardenShade();active=plots[0];perform(active,'hoe');
  if(helpingHands.firstRow(active)){
   // See the farmer's face behind the row, with the first bed on the left.
   pitch=.59;zoom=8.8;
   if(quietMotion.matches){yaw=3.04;autoYaw=null;gardenFocus=1;viewTilt=viewLength=null}
   else autoYaw=3.04
  }else if(!quietMotion.matches){pitch=.6;autoYaw=-.48;zoom=8.8}
  celebrate(active,.6,'sprout');tell(littleMenu.active()?'Stand by a + and tap to plant!':'Three beds ready! Tap Plant.','sprout')
 }
 const material=k=>Object.assign(()=>{
  if(adventures.pending(k))return adventures.toolTask(k)[2]();
  if(!nextResource(k))return day('The woods need a rest. Try again tomorrow.');
  findMaterial(k)
 },{get spot(){return nextResource(k)}});
 function harvestTask(n){
  const i=farm.beds.findIndex(b=>b?.stress);
  if(i!==-1)return ['heart','Tend plot '+(i+1),bedAt(i),'Help the plant recover for free.'];
  const w=farm.beds.findIndex((b,k)=>b&&soilCare.weeds(k));
  if(w!==-1)return ['weed','Weed plot '+(w+1),bedAt(w),'Pull out weeds by hand.'];
  const r=farm.beds.findIndex(ready);
  if(r!==-1)return ['basket','Pick plot '+(r+1),bedAt(r),'Your '+seeds[farm.beds[r].id].name.toLowerCase()+' is ready!'];
  if(n>=2&&farm.harvest&&(n===2?silos.hasCrop():silos.basket()>0))return ['basket','Sell in town',market,'Walk to Harvest Market.'];
  const d=farm.beds.findIndex(dry);
  if(d!==-1)return farm.water?['can','Water plot '+(d+1),bedAt(d),'One pour today, then it grows overnight.']:
   ['drop','Refill the can',()=>goTo('water'),'Walk to the river landing.'];
  const empty=farm.beds.indexOf(null),different=i=>!farm.agriculture.picked[i];
  if(n===5&&varieties()<2&&empty!==-1&&!farm.beds.some(b=>b&&different(b.id))){
   const newSeed=farm.stock.findIndex((q,i)=>q&&different(i));
   if(newSeed>=0)return ['sprout','Try '+seeds[newSeed].name.toLowerCase(),bedAt(empty),'Pick a second kind of crop to open more land.'];
   const special=seedKeepers.packets().find(p=>different(p.id));
   if(special)return ['sprout','Try '+special.name,bedAt(empty),'You have a rare seed for a second crop.'];
   if(seeds.some((s,i)=>different(i)&&seedForSale(i)&&farm.coins>=s.cost))return ['sprout','Find new seeds',restock,'Try a crop you haven’t picked yet.']
  }
  if(n===7&&farm.land&&farm.orchard.some(Boolean)){
   const left=Math.min(...farm.orchard.filter(Boolean).map(a=>4-a.age));
   return ['moon','Grow fruit',sleep,'First fruit in '+left+(left===1?' night.':' nights.')+' Sleep or tend your farm.']
  }
  if(n===0&&empty>=0&&empty<openBeds()&&farm.stock[0]>0)
   return ['sprout','Plant plot '+(empty+1),bedAt(empty),'Walk to a + and tap it. Water one carrot today.'];
  if(n>=5&&empty!==-1&&farm.beds.filter(Boolean).length<3&&seedKeepers.any())
   return ['sprout','Plant plot '+(empty+1),bedAt(empty),'Grow a few crops together to save up faster.'];
  if(n<=2&&farm.beds.some(Boolean)&&farm.day<=7&&!farm.beds.some(dry))
   return ['compass','Play or sleep',()=>life.today(),'Your plants are happy. Pick a little adventure or head home.'];
  if(farm.beds.some(Boolean))return ['moon','Go to bed',sleep,'Sleep to grow your watered crops.'];
  if(n>=2&&!seedKeepers.any())return ['sprout','Buy seeds',restock,'Carrots cost just one coin.'];
  return ['sprout','Plant a seed',bedAt(0),'Walk to the first empty bed.']
 }
 function buildTask(cost,home){
  for(const k of ['wood','rock'])if(adventures.pending(k))return adventures.toolTask(k);
  for(const k of ['wood','rock'])if(owned(k)<cost[k])
   return [resources[k][2],'Find '+label(k),material(k),owned(k)+' of '+cost[k]+' · Walk to the closest one.'];
  return home?['barn','Build the barn',()=>go(doors.barn),'Meet beside the farmhouse.']:
   ['workshop','Build workshop',()=>go(buildLot),'Bring your supplies to the building lot.']
 }
 function task(){
  const n=chapter();
  if(!openBeds())return ['sprout','Dig three beds',()=>go(patch()),'Walk out and dig your first garden for free.'];
  if(n===1)return ['build','Fix the fence',fence,(horizon.h.rails||0)+' of 3 rails fitted by the farmhouse.'];
  if(n===3)return buildTask(timber,true);
  if(n===4&&!ranch.owns('hen'))return ['hen','Buy a hen',ranch.visit,'Walk to Harvest Market. Tap the counter, then Livestock market. A hen costs 35 coins.'];
  if(n===4)return ['hen',farm.feed!==farm.day?'Feed '+farm.pals.hen.name:!ranch.watered()?'Bring water':'Gather eggs',henTrip,'Visit '+farm.pals.hen.name+' in Sunny Barn.'];
  if(n===6)return buildTask(workshopCost,false);
  if(n===5&&varieties()>=2&&farm.coins>=fields[1].price)return ['sprout','Add six beds',expand,'Open Cottage field for 45 coins.'];
  if(n===7&&farm.land){
   if(!farm.orchard.some(Boolean)&&farm.coins>=18)return ['apple','Plant a fruit tree',()=>goTo('orchard'),'Choose a sapling for 18 coins.'];
   const i=farm.orchard.findIndex(fruitReady);
   if(i!==-1)return ['apple','Pick fruit',()=>go(grove[i].s),'Walk to your first ripe tree.']
  }
  if(n===7&&!farm.land&&farm.coins>=85)return ['apple','Start orchard',()=>goTo('orchard'),'Walk to West Orchard.'];
  if(n===8&&!hasMill()){
   for(const k of ['wood','rock'])if(owned(k)<millCost[k])
    return [resources[k][2],'Find '+label(k),material(k),owned(k)+' of '+millCost[k]+' · For your windmill.'];
   return ['mill','Build windmill',()=>goTo('mill'),'Take your supplies to the hill above home.']
  }
  if(n===8&&farm.coins>=180)return ['tractor','Buy a tractor',machinery.dealer,'Visit Copper Tools.'];
  return harvestTask(n)
 }
 // Goal text is requested by markers and the HUD every frame. Recompute on
 // a game save, never scan crop lots or look up sale prices while walking.
 let currentGoal;
 function invalidate(){currentGoal=null}
 function target(){
  if(!openBeds())return patch();
  const [art,,fn]=task();
  if(fn.spot)return fn.spot;
  if(fn===fence)return fenceSpot();
  if(fn===market||fn===ranch.visit)return doors.produce;
  if(fn===restock)return doors.seeds;
  if(fn===sleep)return doors.home;
  if(fn===expand){
   const f=fields[farm.beds.length/6];return f&&{x:f.x,z:f.z+2.35,fieldSite:true}
  }
  if(art==='drop')return freeWalk.spot('water');
  if(art==='hen'||art==='barn')return doors.barn;
  if(art==='workshop')return buildLot;
  if(art==='mill')return freeWalk.spot('mill');
  if(art==='apple')return orchardSign;
  if(art==='tractor'||art==='axe'||art==='pickaxe')return doors.tools
 }
 function goal(){
  if(!currentGoal){
   const t=task();
   currentGoal=[t[0],t[1],link]
  }
  return currentGoal
 }
 function next(){if(chapter()<9)task()[2]()}
 const hints={
  plot:'Mend the fence to open this row.',barn:'Sell your first crop to start the barn.',
  produce:'Dig three beds to open the market.',seeds:'Fix the fence to open Clover Seeds.',
  stove:'Build your workshop to start cooking.',chest:'Build the workshop to open your pantry.',
  hall:'Build a workshop to open more rooms.',dining:'Build the workshop to start cooking.',
  aquarium:'Catch a fish to open the aquarium.',helpFarm:'Earn this neighbour’s trail pin to help here.',
  jobTable:'Check Explore → Friends to earn this trail pin.',
  fish:'Dig three beds to go fishing.',mine:'Build a workshop to explore the mine.',
  tools:'Dig three beds to visit Copper Tools.',orchard:'Build a workshop to start your orchard.',
  site:'Open Cottage field to build here.',acres:'Buy your tractor to open Broad Acres.',
  mill:'Pick your first fruit to get windmill plans.',gather:'Dig three beds to start exploring.'
 };
 function later(kind){
  if(chapter()===9)return;
  const t=task();tell(hints[kind]||'Keep building! Next · '+t[1],t[0])
 }

 // The same illustrated page sits behind My day, the letter and the path.
 // Only the current goal is a button. The next reward stays visible.
 function el(parent,tag,cls,txt){
  const node=document.createElement(tag);node.className=cls;
  if(txt!=null)node.textContent=txt;parent.append(node);return node
 }
 function page(title,ic,back=menu){
  dialog(title,ic,'picturePage rootsPage');
  if(back)simpleUI.returnTo(back)
 }
 function card(){
  const n=chapter(),[ic,title,detail,prize]=chapters[n];
  const box=el(content,'section','rootsCard');
  const sky=el(box,'div','rootsSky');
  sky.setAttribute('aria-hidden','true');
  sky.innerHTML='<svg viewBox="0 0 400 84" preserveAspectRatio="none"><circle fill="#ffdf78" cx="320" cy="25" r="18"/><path fill="#fff8da" d="M26 23q0-9 11-8c7-18 27-13 28 0q16-1 16 8zM220 20q1-6 10-6c5-10 18-8 20 0q10 0 10 6z"/><path fill="#97bf71" d="M0 31Q70 17 190 54Q345 17 400 31V84H0Z"/><path fill="#548759" d="M0 48Q102 31 251 56Q369 36 400 48V84H0Z"/><path fill="#ffe2a0" d="M170 84Q150 60 249 51Q185 66 218 84Z"/></svg>';
  for(const name of ['home',n>=4?'barn':'sprout',ic]){
   const item=el(sky,'i','');item.innerHTML=icon(name)
  }
  const body=el(box,'div','rootsBody');
  el(body,'small','', 'Chapter '+(n+1)+' of '+chapters.length);
  el(body,'strong','',title);
  el(body,'span','',!openBeds()?'Dig three beds, then plant and water a carrot.':n===7&&farm.land?'Your sapling grows on its own. Pick the fruit when it ripens.':detail);
  if(n===5)el(body,'span','',Math.min(2,varieties())+'/2 crops · '+farm.coins+'/45 coins');
  if(n===8&&!hasMill())el(body,'span','',Math.min(4,owned('wood'))+'/4 wood · '+Math.min(2,owned('rock'))+'/2 stone');
  else if(n===8||n===7&&!farm.land)el(body,'span','',farm.coins+' of '+(n===8?180:85)+' coins saved');
  el(body,'b','','Opens · '+prize)
 }
 function button(t=task()){
  return option(t[0],t[1],t[3],t[2]).classList.add('rootsAction')
 }
 function welcome(){
  if(room||panel.open||horizon.h.intro)return;
  horizon.h.intro=true;saveFarm();
  if(littleMenu.active())return littleMenu.welcome();
  page('From Grandma','home',null);card();
  note('I started this farm with three carrot seeds. Now they’re yours! After watering, tap the clock for a mystery. Love, Grandma');
  button();
  firstWalk.link(menu);
  option('menu','How to play','Walking, planting and controls',help)
 }
 function menu(msg='',more=false){
  if(!more&&simpleUI.on&&!voyage)return life.menu(msg);
  if(chapter()===9)return simpleUI.menu();
  const n=chapter();
  page('Farm menu','bag',null);
  if(msg)note(msg);
  button();
  const tile=simpleUI.grid();
  tile('sprout','Garden',()=>garden());
  tile('orders','Farm path',()=>path(),'Ch. '+(n+1));
  tile('orders','Journal',()=>valleyBook.open());
  tile('moon','Bedtime',sleep);
  tile('bag','My bag',bag);
  if(openBeds())tile('compass','Explore',()=>adventures.show(),'Fish & friends');
  if(room)tile('atlas','Map',()=>openValleyMap());
  else if(n>=2)tile('atlas','Places',map);
  if(n>=3)tile(n>=6?'build':'axe',n>=6?'Build':'Gather',gather);
  if(n>=4)tile('barn','Animals',n===4?henTrip:()=>carePanel(true));
  tile('hat','Outfit',()=>{dressPanel();simpleUI.returnTo(menu)});
  tile('menu','System',simpleUI.settings);littleMenu.tidy()
 }
 function path(msg=''){
  if(chapter()===9)return scrapbook();
  page('Farm path','orders');
  if(msg)note(msg);
  card();button();life.invite();
  villagePost.link(()=>path(),true);
  adventures.link();
  const n=chapter();
  if(n||picnic.won())option('star','Farm scrapbook',n+' of 9 stickers earned',scrapbook);
  if(n>=2)farmSign.link();
  option('orders','My day','Garden and animal chores',()=>day())
 }
 const keepsakes=[
  ['carrot','A sprout poked through the soil.'],
  ['build','Three rails straightened and six beds ready!'],
  ['basket','Your first sale at Harvest Market.'],
  ['barn','You built Sunny Barn. Buy animals in town.'],
  ['egg','Your first eggs! Save up for a cow or sheep.'],
  ['sprout','Two kinds of crops earned you room to grow.'],
  ['workshop','You turned timber and stone into a workshop.'],
  ['apple','Your orchard gave its first fruit.'],
  ['tractor','Your Rowan rolled into Broad Acres.']
 ];
 function scrapbook(){
  const n=chapter();
  page('Farm scrapbook','star',n===9?simpleUI.menu:()=>path());
  const grid=el(content,'div','rootsStickers');
  const story=el(content,'div','rootsWin');
  story.setAttribute('aria-live','polite');
  function select(i){
   const date=stamp()?.dates?.[i];
   story.textContent=(date?'Day '+date+' · ':'')+keepsakes[i][1];
   [...grid.children].forEach((node,j)=>node.setAttribute('aria-pressed',i===j))
  }
  for(let i=0;i<n;i++){
   const sticker=el(grid,'button','');
   sticker.innerHTML=icon(keepsakes[i][0]);
   el(sticker,'span','',chapters[i][1]);
   sticker.onclick=()=>select(i)
  }
  if(n)select(n-1);
  else{grid.remove();story.remove()}
  memoryQuilt.link();
  villagePost.link(scrapbook,true);
  if(n===9)homecoming.link(scrapbook);
  picnic.link(scrapbook);
  if(n<9)option(chapters[n][0],'Next sticker',chapters[n][1],()=>path());
  else note('Nine stickers! You built this farm from three little beds.')
 }
 function morning(news,show){
  if(show||stamp().seen!==chapter())day(news)
 }
 function day(msg=''){
  const n=chapter();
  page('My day','sun');
  if(msg)note(msg);
  if(stamp().seen!==n&&n>0){
   el(content,'div','rootsWin','✓ '+chapters[n-1][1]+' · '+chapters[n-1][3]+' now open!');
   stamp().seen=n;saveFarm()
  }
  note((farmSign.name()?farmSign.name()+' Farm · ':'')+dateOf(farm.day)+' · '+estate.climate(farm.day)+' · '+farm.coins+' coins');
  if(!littleMenu.active())card();
  button();
  villagePost.link(()=>day(),true);
  const p=farm.beds.filter(ready).length,d=farm.beds.filter(dry).length;
  option('sprout','Garden',p+' ripe · '+d+' dry · '+openBeds()+' plots',()=>garden());
  adventures.link();
  adventures.today();
  skyWatch.entry(()=>day());
  if(waters.d.targetFish)angling.pinned(()=>day());
  if(n>=5)option('hen','Animal care',ranch.choreText()+' done',()=>carePanel(true));
  if(n===7&&farm.land)option('sprout','While the tree grows','Plant vegetables to save for your first tractor',()=>garden());
  option('moon','Bedtime','Walk to the cottage',sleep);
  option('orders','Farm path','See what opens next',()=>path());
  option('sun',play.prefs.plan===false?'Show mornings':'Quiet mornings',play.prefs.plan===false?'Show this page after sleep':'Only show new chapters',()=>{
   play.prefs.plan=play.prefs.plan===false;saveFarm();day()
  });
  littleMenu.tidy(0,innerHeight<366?2:4)
 }
 function map(){
  const n=chapter();
  page('Walk to…','atlas');
  adventures.link();
  option('home','Back to the garden','Walk to the front beds',()=>goTo('farm'));
  if(n>=2)option('sprout','Clover Seeds','Buy seeds',restock);
  if(allowed(doors.produce))option('basket','Harvest Market','Basket worth '+silos.basket()+' coins',market);
  if(n>=8)option('mill',hasMill()?'Windmill':'Windmill site',hasMill()?'Make goods from your harvest':'Bring 4 wood and 2 stone',()=>goTo('mill'));
  if(openBeds())option('axe','Copper Tools',n>=8?'Watering cans and your first tractor':'Axe and pickaxe',()=>goTo('tools'));
  option('drop','River landing','Refill your watering can',()=>goTo('water'));
  if(n>=3)option('barn',n===3?'Barn site':'Sunny Barn',n===3?'Bring wood and stone':'Visit your animals',n===4?henTrip:()=>goTo('barn'));
  if(openBeds())option('fish','Willow Bend','Go fishing',()=>goTo('fish'));
  if(adventures.aquariumOpen())aquarium.link();
  if(n>=6)option('workshop',n===6?'Building lot':'Workshop','South of your garden',workshopTrip);
  if(n>=7){
   option('mine','Starfall Mine','Look for ore',()=>goTo('mine'));
   option('apple','West Orchard','Grow fruit trees',()=>goTo('orchard'))
  }
  option('atlas','Valley map','Pick a place or a path',()=>openValleyMap())
 }
 function help(){
  page('How to play','talk');
  button();firstWalk.link(help);
  note('Move with the stick. Drag to look around. Use two fingers to zoom. Nearby shows things you can reach.');
  note('Tap a bed to plant. Tap the sprout to water it each day. Rain helps! Tap the bed again to check it or pick the crop.');
  note('Tap the task at the top to follow it. The clock shows your day. The little map helps you get around.');
  if(openBeds()){
   note('Open Map for directions. Use the stick or arrow keys to walk. Tap the boot to run.');
   adventures.link()
  }
  note('On a keyboard, move with WASD or arrows. E acts, Space jumps, B opens your bag and M shows places.');
  option('menu','System','Difficulty, controls and saves',simpleUI.settings)
 }
 function bag(){
  page('My bag','bag');
  option('bag','Picture bag','Sort your things and undo mistakes',()=>valleyBook.bag('All',bag));
  note(farm.coins+' coins · '+farm.water+' of '+capacity()+' pours');
  const rare=seedKeepers.packets().map(p=>seedKeepers.packet(p.id)+' × ★ '+p.name);
  const seedsInBag=farm.stock.map((q,i)=>q?q+' × '+seeds[i].name:'').filter(Boolean).concat(rare).join(' · ');
  option('sprout','Seeds',seedsInBag||'No seeds left',()=>garden());
  if(chapter()>=2)option('sprout','Buy seeds','Walk to Clover Seeds',restock);
  if(allowed(doors.produce))option('basket','Harvest Market',items()||'Your basket is empty',market);
  if(chapter()>=3||openBeds()&&(owned('wood')||owned('rock')||farm.beginning?.kit?.axe||farm.beginning?.kit?.pickaxe))option('wood','Materials',owned('wood')+' wood · '+owned('rock')+' stone',gather);
  if(openBeds()){
   option('axe','Tool kit',['axe','pickaxe'].map(k=>adventures.has(k)?kitName(k):'Buy '+k).join(' · '),()=>goTo('tools'));
   option('fish','Fish journal',fishCount(),fishBook);
   adventures.fishLink()
  }
  option('orders','My day','What needs care today?',()=>day())
 }
 function bedLabel(i){
  const b=farm.beds[i];
  if(!b)return 'Plant';
  if(b.stress)return 'Tend';
  if(soilCare.weeds(i))return 'Weed';
  if(ready(b))return 'Pick';
  return dry(b)?'Water':'Wet ✓'
 }
 function garden(rows,field=0,jobs=false){
  const small=littleMenu.active()&&openBeds()>0;
  if(small&&!jobs){
   const tiles=plots.slice(0,openBeds()).map((p,i)=>{
    const b=farm.beds[i],word=bedLabel(i);
    const ic=!b?'sprout':word==='Water'?'can':word==='Tend'?'heart':word==='Weed'?'weed':seeds[b.id].icon;
    return [ic,word,bedAt(i),b?seedKeepers.name(b):'Plot '+(i+1)]
   });
   return littleMenu.beds(tiles,k=>garden(rows,k,true),field)
  }
  page(small?'Garden jobs':'Garden','sprout',small?()=>garden(rows,field):menu);
  const n=chapter();
  if(!openBeds()){
   note('Your first garden is free. Dig the beds, then tap a bed to plant a carrot.');
   button();return
  }
  if(n>=1)option('flower','Hoe a bed here','Extra crops and flowers on the south lawn',()=>smallholding.book());
  const rare=seedKeepers.packets().reduce((n,p)=>n+seedKeepers.packet(p.id),0);
  const total=farm.stock.reduce((a,b)=>a+b,rare);
  if(!small)note(openBeds()+' beds · '+farm.water+'/'+capacity()+' pours · '+total+(total===1?' seed':' seeds')+(rare?' · ★ '+rare+' rare':''));
  for(let first=0;!small&&first<openBeds();first+=6){
   if(openBeds()>6)el(content,'strong','rootsField',fields[first/6].name);
   const grid=el(content,'div','rootsBeds');
   for(let i=first;i<Math.min(openBeds(),first+6);i++){
    const b=farm.beds[i],s=b?seeds[b.id]:null,action=bedLabel(i);
    const tile=el(grid,'button','rootsBed');
    tile.setAttribute('aria-label','Plot '+(i+1)+(s?' · '+seedKeepers.name(b):'')+' · '+action);
    tile.innerHTML=icon(!b?'sprout':action==='Water'?'can':action==='Tend'?'heart':action==='Weed'?'weed':s.icon);
    el(tile,'small','',s?(b.heirloom?'★ ':'')+s.name:'Plot '+(i+1));
    el(tile,'b','',action);tile.onclick=bedAt(i)
   }
  }
  gardenRounds.link(()=>garden());
  pickingDays.link(()=>garden());
  valleyBook.undoLinks(()=>garden(),'seed');
  if(n<2)note('Fix the old fence to open the next row.');
  if(n>=5&&farm.beds.length<24)option('sprout','More land',fields[farm.beds.length/6].name,()=>expand());
  if(n>=7)option('apple','West Orchard',farm.land?'Visit your fruit trees':'Land and one apple sapling',()=>goTo('orchard'));
  if(n>=5)option('earth','Soil care','Check nutrients and crops',()=>soilCare.book());
  if(n>=2)option('sprout','Buy seeds','Clover Seeds',restock);
  if(farm.water<capacity())option('drop','Refill the can','Walk to the river',()=>goTo('water'));
  button();
  if(typeof rows==='function')rows();
  if(small)littleMenu.tidy()
 }
 function bed(i){
  const b=farm.beds[i],seed=seeds[b.id];
  page(seedKeepers.name(b)+' · Plot '+(i+1),seed.icon,()=>garden());
  if(b.stress){
   estate.pay('heart','Tend by hand',0,'Help your crop recover from '+b.stress.toLowerCase(),()=>{
    delete b.stress;return 'All better!'
   },msg=>{drawBed(i);day(msg)});return
  }
  const nights=husbandry.remaining(b);
  el(content,'div','rootsWin','✓ Watered today · '+nights+' more '+(nights===1?'night':'nights'));
  option(seed.icon,'See growth','Your crop today and when to water',()=>seedCalendar(i,b.id));
  seedKeepers.care(i,m=>{bed(i);note(m)});
  note('Crops grow while you sleep. Rain also waters the garden.');
  button();option('sprout','Other beds','Plant or water another crop',()=>garden())
 }
 // A short calendar for the first garden. Use the same models, weather,
 // age and water checks as a real plot. Only the labelled actions spend.
 function seedCalendar(i=null,id=0,shop=false,message=''){
  const b=i==null?null:farm.beds[i],s=seeds[id];
  const back=shop?()=>supplyPanel():b?()=>bed(i):()=>seed(i);
  const choose=k=>seedCalendar(i,k,shop);
  const now=b?b.age:0,left=b?husbandry.remaining(b):husbandry.nights(id);
  const pick=farm.day+left;
  page(shop?'Seed preview':b?seedKeepers.name(b)+' · Plot '+(i+1):'See it grow',s.icon,back);
  panel.classList.add('seedPeek');
  if(message)el(content,'div','rootsWin',message);
  if(!b){
   const list=shop?[0,1,2]:farm.stock.flatMap((q,k)=>q>0?[k]:[]);
   if(list.length>1){
    const tabs=el(content,'div','seedTry');
    for(const k of list){
     const t=el(tabs,'button','');
     t.innerHTML=icon(seeds[k].icon);el(t,'span','',seeds[k].name);
     t.setAttribute('aria-pressed',String(k===id));t.onclick=()=>choose(k)
    }
   }else el(content,'strong','',s.name+' · '+left+' watered nights')
  }
  const cells=[];
  const setAge=cropView.attach(id,b,day=>{
   for(const [age,t] of cells)t.setAttribute('aria-pressed',String(day===age))
  });
  const strip=el(content,'div','seedDays');
  for(let j=0;j<=left;j++){
   const d=farm.day+j;
   const ready=d===pick;
   const wet=j===0&&b?b.wet:i==null?wetDay(d):horizon.wet(i,d);
   const action=ready?'Pick':wet?rains(d)?'Rain':'Wet':'Water';
   const t=el(strip,'button','');
   el(t,'small','',j===0?'Today':dateOf(d));
   const art=el(t,'i','');art.innerHTML=icon(ready?s.icon:action==='Rain'?weatherIcon(d):wet?'drop':'can');
   el(t,'strong','',action);
   t.setAttribute('aria-label',(j===0?'Today':dateOf(d))+' · '+action+' · Show growth');
   t.onclick=()=>setAge(now+j);cells.push([now+j,t])
  }
  setAge(now);
  if(shop){
   seedOffer(id,1,msg=>seedCalendar(null,id,true,msg),true);
   option('town','All seeds',farm.coins+' coins left · Back to Clover Seeds',back)
  }else if(!b&&farm.stock[id]){
   option(s.icon,'Plant '+s.name.toLowerCase(),'Plot '+(i+1)+' · '+farm.stock[id]+' left',()=>plant(i,id)).classList.add('rootsAction')
  }else option('sprout','See my garden','Back to the plots',()=>garden());
  note('Tap a day to see the plant. Water each day to pick on '+dateOf(pick)+'. Rain counts too! Dry days or pests can slow it down.')
 }
 function seed(i){
  if(!openBeds())return garden();
  page('Plant · Plot '+(i+1),'sprout',()=>garden());
  const choices=farm.stock.map((q,k)=>q>0?k:-1).filter(k=>k!==-1);
  for(const k of choices){
   const s=seeds[k];
   option(s.icon,'Plant '+s.name.toLowerCase(),farm.stock[k]+' left · '+husbandry.nights(k)+' watered nights',()=>plant(i,k))
  }
  seedKeepers.choose(i);
  if(choices.length)option('sprout','See it grow','Preview your seeds and watering days',()=>seedCalendar(i,choices[0]));
  if(!choices.length&&chapter()<2)estate.pay('carrot','A seed from Grandma',0,'One carrot to get growing',()=>{farm.stock[0]++},()=>seed(i));
  if(chapter()>=2)option('sprout','Buy seeds',farm.coins+' coins · Clover Seeds',restock)
 }

 function fence(arrived=false,msg=''){
  if(chapter()!==1)return path();
  const stop=fenceSpot();
  if(room||dist(pos,stop)>1.65){
   if(arrived===true)return day('Walk a little closer to the fence beside the cottage.');
   return go(stop)
  }
  autoYaw=0;pitch=.45;
  page('Grandma’s fence','build');
  if(msg)note(msg);
  const h=horizon.h,r=h.rails||0;
  const rails=el(content,'div','rootsFence');
  for(let j=2;j>=0;j--)el(rails,'span',j<r?'fitted':'');
  note('Last winter the wind knocked down three rails. I saved the boards beside the cottage.');
  estate.pay('build','Fit rail '+(r+1)+' of 3',0,'Use a board from Grandma’s pile',()=>{
   h.rails=r+1;
   if(h.rails<3)return 'Click! A snug fit.';
   h.fixed=true;farm.coins+=10;horizon.add(12);
   farm.stock[0]+=2;farm.stock[1]+=2;farm.stock[2]++;
   return 'Six beds! Grandma left 2 carrot, 2 tomato and 1 corn seed, plus 10 coins and 12 XP.'
  },message=>{
   county.repair();dirty=true;
   if(chapter()===1)fence(true,message);else celebrateChapter(message)
  })
 }
 function celebrateChapter(msg){
  const n=chapter();
  if(n===9)return finish();
  page(chapters[n-1][1],'star');
  el(content,'div','rootsWin','✓ '+msg);
  option('compass','Look around','See what you built',lookAround);
  option(chapters[n][0],'Next · '+chapters[n][1],chapters[n][2],()=>path())
 }
 function materials(cost){
  for(const k of ['wood','rock']){
   const left=owned(k),enough=left>=cost[k];
   if(adventures.pending(k)){button(adventures.toolTask(k));continue}
   option(resources[k][2],(enough?'✓ ':'Find ')+label(k),left+' of '+cost[k]+' in your bag',material(k),enough)
  }
 }
 function gather(){
  page(chapter()>=6?'Build':'Gather',chapter()>=6?'build':'axe');
  if(chapter()>=7){
   option('workshop','Workshop','Visit your workbench and furnace',workshopTrip);
   option('home','House rooms','Kitchen, living room, loft and more',familyHome.menu);
   option('build','Gather & craft','Materials, recipes and tools',()=>craftBook())
  }
  note('Tap a tree or a rock to gather. Tap Strike when the bar lines up for a stronger hit.');
  if(chapter()===8&&!hasMill()){
   materials(millCost);option('mill','Windmill site','See your plans',()=>goTo('mill'))
  }else if(chapter()===3||chapter()===6)materials(chapter()===3?timber:workshopCost);
  else for(const k of ['wood','rock'])option(resources[k][2],'Find '+label(k),owned(k)+' in your bag',material(k));
  if(chapter()===3)option('barn','Barn site','Visit the grassy clearing',()=>go(doors.barn));
  if(chapter()===6)option('workshop','Workshop site','Visit the building lot',workshopTrip)
 }
 function project(kind,msg='',done=false){
  const barn=kind==='barn',mill=kind==='mill';
  const cost=barn?timber:mill?millCost:workshopCost;
  const site=barn?doors.barn:mill?exterior.places.find(s=>s.kind==='mill'):buildLot;
  const title=barn?'Raise Sunny Barn':mill?'Build windmill':'Build workshop';
  const here=!room&&nearby(site);
  page(title,kind);
  if(msg)note(msg);
  if(barn&&['wood','rock'].some(adventures.pending)){materials(cost);return}
  if(canMake(cost)&&here){
   raising.link(kind,site,cost,()=>project(kind),()=>project(kind,'',true));
   homeDays.site(kind,title,()=>project(kind),()=>project(kind,'',true));
   const finish=estate.pay('build',title,0,'Use '+cost.wood+' wood and '+cost.rock+' stone',()=>{
    if(!paySupplies(cost))return;
    // Keep the player outside the new walls even when arriving from behind.
    warp(site.x,site.z,pi,0);
    if(barn)stamp().barn=true;
    else if(mill)stamp().mill=true;
    else craft.built=true;
    return barn?'Sunny Barn is ready! Buy a hen for 35 coins at Harvest Market.':mill?'Your sails are turning! Bring wheat for flour or milk for butter.':'The furnace and workbench are ready. Look for ore at Starfall Mine.'
   },text=>{
    if(!canSave){invalidate();return project(kind,text)}
    if(mill){
     syncSite();gardenShade();husbandry.positionMill();dirty=true;
     page('Windmill ready','mill');
     el(content,'div','rootsWin',text);
     option('compass','Look around','See your new windmill',()=>{closePanel();pitch=.26;zoom=14.8;autoYaw=-.32;viewLength=null;tell('Windmill built!','mill')});
     option('mill','Use the mill','Make farm goods',()=>husbandry.millPanel());
     option('tractor','Next · Big wheels','Save 180 coins for your tractor',()=>path())
    }else celebrateChapter(text);
    celebrate(site,1.8,'star')
   });
   if(done)return finish.click()
  }else if(canMake(cost))option('boot','Walk to the site','Take your supplies along',()=>go(site));
  else note('Find supplies around the farm. Bring them back to this spot to build.');
  materials(cost)
 }
 function lookAround(){
  closePanel();if(!room){pitch=.43;zoom=8.8;autoYaw=0}
 }
 const raise=()=>project('barn'),workshop=()=>chapter()===6?project('workshop'):workshopTrip();
 const mill=()=>hasMill()?husbandry.millPanel():project('mill');
 function henTrip(){
  if(!ranch.owns('hen'))return ranch.visit();
  if(room?.id!=='barn')return go(doors.barn);
  const henSpot=places.find(s=>s.kind==='hen');
  if(!henSpot||nearby(henSpot))return hen();
  closePanel();travel(henSpot,true)
 }
 function hen(msg=''){
  if(chapter()!==4)return carePanel();
  if(!ranch.owns('hen'))return barn();
  if(room?.id!=='barn')return henTrip();
  const fed=farm.feed===farm.day,water=ranch.watered();
  const name=farm.pals.hen.name;
  page(name+'’s breakfast','hen');
  if(msg)el(content,'div','rootsWin',msg);
  note(!fed?'Cluck! '+name+' pecks at her empty bowl.':!water?name+' fluffs her feathers. She needs a drink.':name+' is full and happy. Look in her nest!');
  if(!fed||!water){
   const pour=fed;
   option(pour?'drop':'corn',pour?'Fill the trough':'Feed '+name,pour?'Fresh water from the barn pump':'A free scoop from the barn',()=>{
    ranch.fillSupply(pour);
    if(!canSave)return hen(estate.retry());
    sound.play('hen');celebrate(places.find(s=>s.kind==='hen').anchor,1.32,'heart');
    hen(pour?'✓ Fresh water!':'✓ Breakfast served!')
   })
  }else option('egg','Gather eggs','Play the nest game',()=>startChore('hen'))
  barnBuddies.link('hen',()=>hen());
  if(fed&&!water)option('drop','Try the hand pump','Close this page and tap the blue pump three times',closePanel)
 }
 function friends(){
  page('First eggs','hen');
  el(content,'div','rootsWin','✓ You helped '+farm.pals.hen.name+'!');
  note('A cow costs 100 coins and a sheep costs 80 at Harvest Market. Choose who to bring home next.');
  option('cow','Sunny Barn','Check on your animals',()=>barn());
  option('sprout','Next · Cottage field','Grow a second kind of crop to expand',()=>path())
 }
 function barn(){
  page('Sunny Barn','barn');
  const inside=room?.id==='barn',fed=farm.feed===farm.day,wet=ranch.watered();
  if(!ranch.ids().length){
   note('Your barn is empty. Walk to Harvest Market in town and tap the counter to buy an animal.');
   ranch.link();return
  }
  ranch.link();
  note((fed?'✓ Fed':'Needs food')+' · '+(wet?'✓ Watered':'Needs water')+' · '+ranch.choreText()+' done');
  if(!inside)option('barn','Walk to Sunny Barn','Check on your animals',()=>go(doors.barn));
  else if(!fed||!wet)option(fed?'drop':'corn',fed?'Fill the troughs':'Fill the feeders',fed?'Free fresh water':'Free hay for your animals',()=>{
   ranch.fillSupply(fed);barn();if(!canSave)note(estate.retry())
  });
  for(const id of ranch.ids()){
   if(!produce.includes(id)){option(ranch.breed(id),farm.pals[id].name,'My herd',()=>ranch.book());continue}
   const p=farm.pals[id],job=id==='hen'?'Gather eggs':id==='cow'?'Milk':'Shear';
   option(id,p.name,p.collected===farm.day?'✓ Done today':!fed?'Breakfast first':job,()=>{
    if(!inside)return go({...doors.barn,homeTask:{animal:id}});
    closePanel();travel(places.find(s=>s.kind===id),true)
   })
  }
  if(inside&&chapter()>=6)option('corn','Feed mixer','Try a breakfast recipe',()=>homelands.mixer());
  if(chapter()>=7)option('heart','Herd care','Health and nursery',()=>ranch.book());
  littleMenu.tidy()
 }
 function expand(msg='',arrived=false,done=false){
  const j=farm.beds.length/6,f=fields[j];
  if(chapter()<5||!f)return garden();
  if(chapter()===5&&varieties()<2)return path('First, pick two different kinds of crops. Your earlier harvest counts!');
  const spot={x:f.x,z:f.z+2.35,fieldSite:true};
  if(room||dist(pos,spot)>1.55){
   if(arrived)return garden();
   return go(spot)
  }
  pitch=.64;autoYaw=0;zoom=8.9;
  page(f.name,'sprout',()=>garden());
  if(msg)note(msg);
  note('Turn this grass into six garden beds. You have '+farm.coins+' coins.');
  if(farm.coins>=f.price)homeDays.site('field'+j,f.name,()=>expand(),()=>expand('',true,true));
  const finish=estate.pay('coin','Add 6 plots',f.price,'Grow up to '+(farm.beds.length+6)+' crops',()=>{
   farm.beds.push(...Array(6).fill(null))
  },text=>{
   if(!canSave)return expand(text);
   if(plots.length<farm.beds.length){addPlots();syncSite();gardenShade();dirty=true}
   celebrate(f,.67,'sprout');
   if(j===1)celebrateChapter('Your garden now has 12 beds. The workshop site is ready!');
   else{
    page(f.name,'sprout');
    el(content,'div','rootsWin','✓ Six more beds! You have '+openBeds()+' now.');
    option('compass','Look around','See your new field',lookAround);
    option('sprout','Plant a seed','Choose a bed',()=>garden())
   }
  });
  if(done)return finish.click();
  if(farm.coins<f.price)button()
 }
 function orchard(msg=''){
  if(farm.land)return orchardPanel(msg);
  page('West Orchard','apple');
  if(msg)note(msg);
  note('You have '+farm.coins+' coins. Fruit trees take four nights to grow and give fruit every two days.');
  estate.pay('coin','Buy land',85,'Three spaces and an apple sapling',()=>{
   farm.land=true;farm.orchard[0]={age:0,id:0,rest:0}
  },text=>{
   if(!canSave)return orchard(text);
   refreshOrchard();syncSite();gardenShade();dirty=true;
   page('West Orchard','apple');
   el(content,'div','rootsWin','✓ The gate is up and your apple tree is planted!');
   note('Come back in four mornings to pick your first fruit.');
   option('compass','Look around','See the orchard and your first tree',()=>{
    closePanel();pitch=.57;zoom=10.9;autoYaw=pi/2;celebrate(grove[0],1.14,'apple')
   });
   option('orders','Farm path','What to do while the apple grows',()=>path())
  });
  if(farm.coins<85)button()
 }
 function finish(){
  page('A farm of your own','star',null);
  el(content,'div','rootsWin','✓ All nine chapters complete!');
  note('From three carrot beds to your own tractor! The Rowan is waiting at Broad Acres. The full farm menu is yours to explore.');
  option('tractor','Visit Broad Acres','Walk to your tractor',()=>greenroads.toGate());
  option('bag','Open farm menu','Host visitors, enter fairs and more',simpleUI.menu);
  option('plow','Shop for attachments','A plow costs 25 coins',()=>machinery.showroom());
  memoryQuilt.link();
  option('star','Farm scrapbook','See your nine stickers',scrapbook)
 }
 return {target,patch,fenceSpot,task,hasMill,hasOrchard,mill,dig,expand,syncSite,record,reveal,rollback,invalidate,allowed,build,scenery,goal,next,later,welcome,menu,path,scrapbook,day,morning,map,market,help,bag,garden,bed,seed,seedCalendar,fence,raise,workshop,gather,henTrip,hen,barn,friends,orchard,finish}
})();
