'use strict';
const offers={stall:['basket','My stall'],showTent:['star','Fair'],pasture:['barn','Farmstead'],farmVisit:['home','Visit'],helpFarm:['heart','Help'],fields:['sprout','Fields'],tree:['apple','Tree'],fish:['fish','Fish'],orchard:['apple','Trees'],festival:['star','Fair'],water:['can','Refill'],trail:['compass','Explore'],home:['home','Enter'],barn:['barn','Enter'],
 seeds:['sprout','Enter'],produce:['basket','Enter'],tools:['can','Enter'],bed:['moon','Sleep'],
 stove:['cookpot','Cook'],chest:['chest','Store'],dining:['supper','Eat'],wardrobe:['hat','Dress'],exit:['exit','Exit'],feed:['heart','Feed']};
function townOffer(s){
 if(chapter()===3&&s.kind==='barn'||s.kind==='mill'&&!growing.hasMill())return ['build','Build'];
 if(chapter()<9&&s.kind==='keeper')return [roomType(room.id).icon,room.id==='produce'?(chapter()===4&&!ranch.owns('hen')?'Animals':'Sell'):'Shop'];
 if(s.kind==='picnic')return s.index===2?['atlas','Photo']:['basket','Pack'];
 if(s.kind==='spool')return ['spool','Solve'];
 if(s.delivery)return [deliveries.placesInfo.find(p=>p.id===s.kind).icon,'Orders'];
 if(s.kind==='mill')return ['mill',husbandry.millReady()?'Collect':'Mill'];
 if(s.kind==='aquarium')return ['aquarium','Enter'];
 if(s.kind==='donate')return ['aquarium','Donate'];
 if(s.kind==='exhibit')return ['fish','Watch'];
 if(s.kind==='derby')return ['raceFlag','Race'];
 if(s.kind==='pier')return fleet.owned?['skiff','Pier']:['fish','Fish'];
 if(s.kind==='beach')return ['shell','Beach'];
 if(s.kind==='shell')return ['shell','Collect'];
 if(s.kind==='stable')return ['stable','Stable'];
 if(s.kind==='hive')return hiveReady(s.anchor)?['honeyJar','Honey']:['bee','Check'];
 if(s.kind==='trail')return outingOffer(s.index);
 if(s.face)return ['home','Enter'];
 if(s.kind==='host')return ['talk',farm.friends[s.index]?'Talk':'Meet'];
 if(s.kind==='jobTable')return ['heart','Chores'];
 if(s.kind==='helpFarm'&&farm.friends[s.index]?.helpDay===farm.day)return ['heart','Visit'];
 const maker=gatherOffer(s);if(maker)return maker;
 if(s.kind==='friend'||s.kind==='keeper'){
  if(!s.away&&!farm.friends[s.index])return ['talk','Meet'];
  if(s.kind==='keeper')return [roomType(room.id).icon,room.id==='produce'?'Sell':'Shop'];
  return [storyReady(s.index)?'storyStar':'talk','Talk']
 }
 if(s.kind==='tree')return !farm.orchard[s.index]?['sprout','Plant']:farm.orchard[s.index].age>=4?['apple','Tree']:['apple','Check'];
 if(s.kind==='feed')return ['heart','Care'];
 if(s.livestock)return s.away?['barn','Barn']:[s.kind,'Visit'];
 return offers[s.kind]||['compass','Guide']
}
const who=i=>farm.friends[i]?villagers[i].name:'New neighbour';
const stockText=()=>seeds.map((s,i)=>availableSeed(i)?farm.stock[i]+' '+s.name.toLowerCase():'').filter(Boolean).join('  ·  ');
function goTo(kind){
 if(voyage)return tell('Dock first to explore on foot','skiff');
 if(typeof kind==='number')return visitNeighbour(kind);
 closePanel();
 if(room?.id==='aquarium'&&kind==='aquarium')return aquarium.goDesk();
 if(room?.id==='mine'&&kind==='mine')return minePanel();
 if(room?.id==='workshop'&&kind==='workshop')return travel(benchSpot,true);
 if(kind==='home'&&room?.id==='home'&&room.section!=='home')return familyHome.move('home');
 if(room?.id===kind)return travel(places.find(s=>s.kind===(roomType(kind)?'keeper':kind==='home'?'bed':'feed')),true);
 if(room){
  const out=kind==='farm'?{x:farmX,z:4.95}:kind==='square'?townCentre:kind==='garden'?freeWalk.garden():
   kind.startsWith?.('trail')?landmarks[Number(kind.slice(5))].place:doors[kind]||freeWalk.spot(kind);
  return freeWalk.mark(out)
 }
 if(kind.startsWith?.('trail'))return travel(landmarks[Number(kind.slice(5))].place,true);
 if(kind==='square')return travel(townCentre,true);
 if(kind==='farm')return travel({x:farmX,z:4.95},true);
 if(kind==='garden')return travel(plots[Math.max(0,farm.beds.indexOf(null))],true);
 travel(places.find(s=>s.kind===kind),true)
}
function travelHud(){
 const name=room?'Find exit':inTown()||inWilds()?'Farm':'Town';
 updateText('#town',icon(room?'exit':name==='Farm'?'home':'town')+name);
 $('#town').setAttribute('aria-label',name);
 if(room?.id==='workshop'){
  const j=craft.firing;
  updateText('#kilnHud',icon('furnace')+(j?Math.max(0,Math.ceil(j.until-smithTime()))+' min':'Furnace'))
 }
 const underground=room?.id==='mine';
 if(underground){
  const n=mining.level;
  updateText('#mineLift',icon('mineLift')+'Lift · '+(n+1)+icon('next'));
  $('#mineLift').classList.toggle('unlocked',nextFloorReady(n+1))
 }
 const heading=underground?mineFloors[mining.level].name:room?roomTitle(room.id):districts.current?.name||areaName();
 $('#where').hidden=!heading;
 if(heading)updateText('#where',heading)
}
$('#town').onclick=()=>{if(room)freeWalk.mark(places.find(p=>p.kind==='exit'),'Exit');else openValleyMap(inTown()||inWilds()?'farm':'town')};
// Jump on contact so the other thumb can keep steering.
$('#jump').onpointerdown=e=>{if(e.button===0){e.preventDefault();jump()}};
$('#jump').onclick=e=>{if(e.detail===0)jump()};
function townPanel(){
 if(chapter()<9)return adventures.open()?adventures.show():growing.map();
 dialog('Town guide','town');
 note('Pick a place for directions. You’ve met '+Object.keys(farm.friends).length+' of 5 neighbours.');
 fairgrounds.links();workers.link();
 deliveries.townLinks();
 aquarium.link();
 ranch.link();
 const counters=shops.map(d=>option(d.icon,d.title,(farm.friends[d.keeper]?who(d.keeper)+'  ·  ':'')+({seeds:'Buy seeds',produce:'Sell harvests, farm goods and fish',tools:'Tractors, combines, trailers and tools'})[d.id],()=>goTo(d.id)));
 boatLink();
 option('raceFlag','Pennybrook Derby','Race your horse in town',()=>goTo('derby'));
 friendsLink();friendFarmLink();
 option('star','Village calendar','Festivals, birthdays and requests',villagePanel);
 option('home','Walk home','Follow the path across the bridge',()=>goTo('farm'));
 littleMenu.shelf([...counters,'home'])
}
function seedPanel(i){
 if(chapter()<5)return growing.seed(i);
 husbandry.seedChoices(i)
}
// The full bag and the picture menu share the same live chore and stock data.
const bagSections={
 farm(){
  option('sprout','Crop fields',machinery.plotCount()+' plots  ·  '+(husbandry.gift()?'Free seed pack waiting':husbandry.millStatus()),fieldPanel);
  option('sprout','Walk to the garden',farm.harvest+' crops harvested',()=>goTo('garden'));
  soilCare.link();
  estate.link();
  option('barn','Farmstead',farm.machinery.parked?'Tractor parked  ·  Barn and pastures':'Sunny Barn, pastures and farm garage',()=>machinery.visit('barn'));
  workers.link();
  horizon.link();
 },
 animals(){
  option('dog','My animals',farm.pals.dog.name+' and friends  ·  '+ranch.choreText()+' done',()=>carePanel(true));
  option('cow','My herd',ranch.space()+' · Care & nursery',()=>ranch.book());
  option('barn','Visit the barn',farm.feed===farm.day?'Milk, eggs and wool':'Feed the animals',()=>goTo('barn'));
  ranch.link();
  stableLink();apiaryLink();
 },
 build(){
  option('home','My farmhouse','Kitchen, meals and furniture'+(farm.fullHarvests?'  ·  '+farm.fullHarvests+' bonus harvests':''),cottageMenu);
  option('build','Design farm','Move buildings, lay paths and decorate',openStudio);
  option('axe','Gather & craft',craft.built?'Materials, tools and recipes':'Build a workshop  ·  '+owned('wood')+'/6 wood  ·  '+owned('rock')+'/4 stone',()=>craftBook());
  option('home','Farm projects','Upgrade your house and barn or expand your land',projectPanel);
 },
 town(){
  fairgrounds.links();
  option('town','Town guide','Shops and neighbours  ·  '+Object.keys(farm.friends).length+' of 5 met',townPanel);
  friendsLink();
  option('basket','Harvest Market','Walk to town  ·  '+(treasures.some(k=>owned(k))?'Sell harvest and minerals':'Sell for '+silos.basket()+' coins'),()=>goTo('produce'));
  deliveries.link();
  silos.marketLink();
 },
 travel(){
  option('atlas','Valley map','Walk to a place or find a neighbour',openValleyMap);
  option('compass','Explore the valley',foundCount()+' of '+landmarks.length+' landmarks  ·  Wildlife and farms',trailPanel);
  option('fish','Willow Bend','Fish at the pier  ·  '+catchLimit()+' catches left',()=>goTo('fish'));
  if(aquarium.ready().length)aquarium.link();
  option('sun','Calendar','Weather, festivals and birthdays',almanac);
  shoreLink();boatLink();
 },
 bag(){
  option('bag','Picture bag','Sort your things and undo mistakes',()=>valleyBook.bag('All',bagPanel));
  if(!simpleUI.on)option('orders','My journal','Pick an adventure',()=>valleyBook.open());
  const inBag=seeds.map((s,i)=>availableSeed(i)&&farm.stock[i]?farm.stock[i]+' '+s.name.toLowerCase():'').filter(Boolean);
  const rare=seedKeepers.packets().map(p=>seedKeepers.packet(p.id)+' ★ '+p.name);
  note('Seeds  ·  '+(simpleUI.on?inBag.concat(rare).join('  ·  ')||'No seeds left. Visit town for more.':[stockText(),...rare].filter(Boolean).join('  ·  ')));
  note('Harvest  ·  '+(items()||'Your basket is empty.'));
  note(farm.coins+' coins  ·  '+['Small can','Large can','Irrigation'][farm.level]+(farm.boots?'  ·  Trail boots':''))
  option('cheese','Farm production',production.status(),production.open);
 }
};
function bagPanel(){
 if(chapter()<9)return growing.menu();
 if(simpleUI.on)return simpleUI.inventory();
 dialog('Farm bag','bag');
 for(const section of ['bag','farm','animals','build','town','travel'])bagSections[section]()
}

function openShop(id){
 if(id===2)return supplyPanel();
 if(id===3)return marketPanel();
 if(id===4)return toolsPanel()
}
function seedOffer(i,bulk,back,preview=false){
 const s=seeds[i],gift=i===0&&farm.coins===0&&!farm.stock.some(Boolean),qty=gift?1:bulk,cost=gift?0:s.cost*qty;
 const title=(preview?(gift?'Take ':'Buy '):'')+s.name+(qty>1?' × '+qty:'')+'  ·  '+(gift?'Gift':cost+' coin'+(cost===1?'':'s'));
 const row=option(s.icon,title,farm.stock[i]+' in bag  ·  '+husbandry.nights(i)+' nights  ·  '+silos.price(i)+' coins today'+(trading.active(i)?' · Signed':''),()=>{
  if(!row.isConnected||farm.coins<cost||gift&&(farm.coins||farm.stock.some(Boolean)))return;
  estate.saveChange(()=>{farm.coins-=cost;farm.stock[i]+=qty});
  if(!canSave)return back(estate.retry());
  const left=farm.stock[i];
  life.bought(s.name+' × '+qty,cost,()=>farm.stock[i]===left,()=>{farm.stock[i]-=qty});
  back('+'+qty+' '+s.name.toLowerCase()+(qty===1?' seed':' seeds'))
 },farm.coins<cost);
 return row
}
function supplyPanel(status='',bulk=1,group=0){
 if(chapter()<2)return growing.later();
 dialog('Clover Seeds','sprout');
 note(counterName(2)+'  ·  '+farm.coins+' coins'+(status?'  ·  '+status:''));
 marketDay.shelfLink();
 const undo=life.refund(msg=>supplyPanel(msg,bulk,group)),packets=[];
 if(chapter()===9)deliveries.customerLinks('seeds');
 else adventures.meetLink(2);
 if(chapter()>=8)textiles.counter();
 if(chapter()===9){
  option('sprout','Planting calendar','Seasons, weather and expected harvest',estate.calendar);
  option('quotes','Crop prices & contracts',trading.headline(),()=>silos.board())
 }
 if(chapter()>=5)soilCare.buyLink(bulk);
 else option('sprout','Seed preview','See each plant grow before you buy',()=>growing.seedCalendar(null,0,true));
 if(chapter()<9)option('home','Walk home','Return to your garden',()=>goTo('farm'));
 if(plots.length>6||farm.machinery.tractor){
  const sizes=[...new Set([1,6,12,...machinery.ownedFields().map(f=>f.count)])].sort((a,b)=>a-b);
  const next=sizes[(sizes.indexOf(bulk)+1)%sizes.length];
  option('sprout','Buying '+bulk+' at a time',next===1?'Tap for single seeds':'Tap for packs of '+next,()=>supplyPanel('',next,group))
 }
 const tabs=simpleUI.on&&chapter()>=5;
 if(tabs&&!littleMenu.active())life.seedTabs(bulk,group);
 seeds.forEach((s,i)=>{
  if(tabs&&life.seedGroup(i)!==group)return;
  if(!seedForSale(i)||chapter()<5&&i>=3)return;
  if(i>=16&&horizon.lock(2)){packets.push(option(s.icon,s.name,horizon.lock(2),()=>horizon.career()));return}
  packets.push(seedOffer(i,bulk,msg=>supplyPanel(msg,bulk,group)))
 });
 if(chapter()<9)return littleMenu.seedShop(bulk,group,undo,packets);
 option('wheat','Crop guide','All 21 crops and when to buy them',()=>husbandry.guide());
 counterLink(2);
 option('home','Walk home','Return to the farm',()=>goTo('farm'));
 littleMenu.seedShop(bulk,group,undo,packets)
}
function marketPanel(status=''){
 if(!growing.allowed(doors.produce))return growing.later();
 if(room?.id!=='produce')return goTo('produce');
 dialog('Harvest Market','basket');
 const livestock=ranch.link();
 const bonus=3,total=silos.basket();
 note(counterName(3)+'  ·  '+farm.coins+' coins'+(status?'  ·  '+status:''));
 if(chapter()===9){
  silos.marketLink();
  deliveries.customerLinks('produce');
  husbandry.marketLink();
  counterLink(3);
  if(aquarium.ready().length)aquarium.link()
 }else{
  if(adventures.aquariumOpen()&&aquarium.ready().length)aquarium.link();
  adventures.meetLink(3);
  if(status&&chapter()===3)option('barn','Next · Sunny Barn','See what you need to build it',()=>growing.path());
  option('home','Walk home','Return to the garden',()=>goTo('farm'))
 }
 const undo=valleyBook.undoLinks(()=>marketPanel(),'sale');
 const sellNow=option('coin',total?'Sell all in bag  ·  '+total+' coins':'Your basket is empty',total?items():'Bring crops, farm goods, animal products or fish.',()=>silos.sellBag(),!total);
 if(total)guidebook.mark(sellNow,'sell');
 const stones=treasures.reduce((n,k)=>n+owned(k),0);
 if(chapter()>=7)option('diamond','Mineral counter',stones?stones+' to sell  ·  Kept separate from your harvest':'Buyers for gemstones, silver and platinum',()=>mineralCounter());
 for(const id of produce){
  const p=farm.pals[id],type=animalTypes[id],price=type.price+bonus;
  if(p.count)option(type.product,id==='cow'?'Sell 1 jug of milk':id==='hen'?'Sell 1 egg':'Sell 1 fleece',price+' coins  ·  '+p.count+' in bag',()=>{
   silos.sellBag(p,'count',price)
  })
 }
 for(const name of packed()){
  const {icon}=extras[name],price=silos.packedPrice(name);
  option(icon,'Sell 1 '+name,price+' coins  ·  '+farm.crate[name]+' in bag',()=>{
   silos.sellBag(farm.crate,name,price)
  })
 }
 seeds.forEach((s,i)=>{if(farm.goods[i])option(s.icon,'Sell 1 '+s.name.toLowerCase(),silos.price(i)+' coins  ·  '+farm.goods[i]+' in bag',()=>silos.sellBag(farm.goods,i,silos.price(i)))});
 const leave=option('exit','Back to the square','',()=>{closePanel();leaveRoom()});
 littleMenu.shelf([undo,sellNow,livestock,'home',leave])
}
function bootsOffer(){
 if(farm.boots)return note('Trail boots equipped. Tap the boot as you walk to run faster.');
 estate.pay('boot','Trail boots',35,'Run faster and jump higher. Tap the boot while you walk.',()=>{
  farm.boots=true;return 'Boots equipped! Tap the boot as you walk to run faster.'
 },msg=>{
  if(canSave)life.bought('Trail boots',35,()=>farm.boots&&room?.id==='tools',()=>{farm.boots=false});
  toolsPanel(msg)
 })
}
function wateringOffer(){
 const cost=farm.level?150:60;
 if(farm.level<2)estate.pay('can',farm.level?'Irrigation':'Large watering can',cost,farm.level?'Automatic watering. Check dry plots in droughts.':'Holds '+(capacity()+5)+' pours per refill.',()=>{
  farm.level++;farm.water=capacity();
  if(farm.level===2)for(const b of machinery.allCrops())if(dry(b))b.wet=true;
  return 'Upgrade installed!'
 },msg=>{
  if(canSave&&farm.level===2)plots.forEach((s,i)=>drawBed(i));
  toolsPanel(msg)
 });
 else note('Irrigation installed. All plots water themselves.');
}
function toolsPanel(status=''){
 if(chapter()<8)return adventures.counter(status);
 dialog('Copper Tools','can');
 note(counterName(4)+'  ·  '+farm.coins+' coins'+(status?'  ·  '+status:''));
 life.refund(toolsPanel);
 if(chapter()===9)deliveries.customerLinks('tools');
 else adventures.meetLink(4);
 machinery.shopLink();
 if(chapter()<9&&adventures.boatsOpen())boatLink();
 if(chapter()===9){
  machinery.tradeLink();
  machinery.wideLink();
  option('tractor','Country equipment','Used machinery, rentals and financing',()=>farmworks.dealer());
  option('tractor','Farm services','Sprayer, pivot, snowplow and garage',estate.office);
  boatLink();
  option('horse',myHorse()?'Your horse':'Horses  ·  '+horsePrice+' coins',myHorse()?horseName()+'  ·  Your stable':'Meet Maple, Pepper and Sunny',horseShop)
 }
 wateringOffer();
 bootsOffer();
 if(chapter()===9)counterLink(4);
 gearOption();option('axe','Axe and pickaxe','Upgrade at the workshop',()=>craftBook('tools'));
 farmSign.link();
 valleyRail.link(()=>toolsPanel());
 if(chapter()===9)option('apple','Farm projects','Buildings, upgrades, fields and fruit trees',projectPanel);
 option('exit','Back to the square','',()=>{closePanel();leaveRoom()})
}
