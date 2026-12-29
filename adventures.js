'use strict';
// Independent of the crop calendar. The six woodland stamps still belong
// to the original trail journal, including stamps earned on older farms.
const adventures=(()=>{
 const book=farm.rambles??={};
 const visits=book.visits??={};
 const log=book.fish??={};
 const claims=book.claims??={};
 const open=()=>openBeds()>0;
 const gear={axe:[5,'wood','Chop trees for wood'],pickaxe:[7,'rock','Break rocks for stone']};
 // Only new farms have a shopping list. Basic tools have tier zero in
 // pre-existing saves. Never interpret that tier as a missing purchase.
 const has=k=>!gear[k]||!farm.beginning?.kit||farm.journeyMode!=='career'||craft[k]>0||!!farm.beginning.kit[k];
 const cost=()=>Object.keys(gear).reduce((n,k)=>has(k)?n:n+gear[k][0],0);
 const tools=()=>room?.id==='tools'?toolsPanel():goTo('tools');
 const pending=k=>resources[k][2]&&!has(resources[k][2]);
 function toolTask(k){
  const id=resources[k][2];
  return [id,'Buy your '+id,tools,'Copper Tools · '+gear[id][0]+' coins. '+gear[id][2]+'.']
 }
 function needTool(id){
  dialog('Your first '+id,id,'picturePage rootsPage');
  note(gear[id][2]+'. Buy one from Gus and keep it forever.');
  option(id,'Walk to Copper Tools',gear[id][0]+' coins · You have '+farm.coins,tools).classList.add('rootsAction');
  if(farm.coins<gear[id][0])earningLink();
  option('compass','Explore','Find places, go fishing or meet friends',()=>show())
 }
 // Free practice at the counter. A wrong guess can be retried, even if
 // the player is out of coins. Pay only once, with the last correct answer.
 const workbench=[
  ['can','The carrots look thirsty.','Water them with the watering can.'],
  ['axe','The barn needs wood.','An axe cuts wood from trees.'],
  ['fish','A trout just jumped!','Take your rod to the river.'],
  ['pickaxe','We need stone for the workshop.','A pickaxe breaks rocks into stone.']
 ];
 function lesson(i=0,feedback=''){
  if(room?.id!=='tools'||book.lesson)return counter();
  const [tool,clue]=workbench[i];
  dialog('Gus’s challenge','workshop','picturePage rootsPage rambleBook');
  simpleUI.returnTo(counter);
  banner('workshop','Job '+(i+1)+' / 4',clue+' Which tool would you use?');
  if(feedback)notice(feedback);
  const tile=simpleUI.grid();
  for(const [id,label] of [['axe','Axe'],['pickaxe','Pickaxe'],['can','Watering can'],['fish','Rod']]){
   const b=tile(id,label,()=>{
    if(!b.isConnected||book.lesson||room?.id!=='tools')return;
    if(tool!==id)return lesson(i,'Try again. '+workbench[i][2]);
    if(i+1<workbench.length)return lesson(i+1,'✓ '+workbench[i][2]);
    dialog('All four right!','star','picturePage rootsPage');
    notice('✓ '+workbench[i][2]);
    estate.pay('coin','Collect 4 coins',0,'Return to Copper Tools',()=>{
     book.lesson=farm.day;farm.coins+=4;return '✓ Challenge complete · +4 coins'
    },counter)
   })
  }
 }
 function earningLink(){
  option('fish','Earn coins with a rod','Catch a fish for free. Sell it at Harvest Market.',()=>trip('fish'));
  option('shell','Find a shell','Pick up a shell at the beach to sell in town.',()=>trip('beach'));
  option('basket','Harvest Market',silos.basket()?'Sell bag items for up to '+silos.basket()+' coins':'Rosie buys fish, crops and shells',growing.market)
 }
 function gearOffer(id,back=counter){
  if(has(id))return;
  const [price,,use]=gear[id];
   estate.pay(id,'Buy '+id,price,use+' · Yours to keep',()=>{
    farm.beginning.kit[id]=true;
    return '✓ '+kitName(id)+' in your bag! It works automatically.'
   },msg=>{
    if(canSave)life.bought(kitName(id),price,()=>room?.id==='tools'&&farm.beginning.kit[id]&&!craft[id],()=>{delete farm.beginning.kit[id]});
    growing.invalidate();back(msg)
   })
 }
 function counter(message=''){
  if(!open())return growing.later('tools');
  if(room?.id!=='tools')return goTo('tools');
  dialog('Copper Tools','axe','picturePage rootsPage');
  note(counterName(4)+' · '+farm.coins+' coins');
  if(message)notice(message);
  life.refund(counter);
  for(const id of Object.keys(gear))if(!has(id))gearOffer(id);
  if(farm.coins<cost())earningLink();
  if(!cost()&&(total()>=5||farm.boots))bootsOffer();
  if(rodReady())gearOption();
  if(boatsOpen())boatLink();
  for(const [id,[,mat,use]] of Object.entries(gear))if(has(id)){
   option(id,kitName(id)+' ✓',use+' · Walk to one',()=>findMaterial(mat))
  }
  if(!cost())note('Pick your first orchard fruit later to open the tractor showroom and more upgrades.');
  if(!book.lesson)option('star','Gus’s tool challenge','Match four jobs to tools · Earn 4 coins',()=>lesson());
  meetLink(4);
  if(!cost())farmSign.link();
  option('compass','Explore','Find another adventure',()=>show());
  option('home','Walk home','Back to the garden',()=>goTo('farm'))
 }
 // Each clue offers a guided walk. Free exploration also works, even
 // out of order. An actual arrival earns a pin and a free return ride.
 const stops=[
  ['fish','Willow Bend','fish','Find the red bobber by the river. Your first rod is waiting!'],
  ['square','Town square','town','Cross the bridge and look for the fountain.'],
  ['trail2','Honey Meadow','bee','Follow the south path until you see tall sunflowers.','fish'],
  ['beach','Shell Beach','shell','Follow the bees south, down to the sand.','trail2'],
  ['pier','Pearl Pier','seaRod','Walk to the end of the long wooden dock.','beach'],
  ['woods','Cedar Woods','wood','Go west and look for the tall trees and boulders.','square'],
  ['trail1','Pine Hollow','tent','Look for a little campsite among the pines.','woods'],
  ['trail0','Fern Falls','frog','Follow the sound of splashing north of the farm.','fish'],
  ['trail3','Lily Lake','fish','Finn saw two ducks on the far side of the woods.','trail0',1],
  ['trail5','Sunpetal Glen','windFlower','Hazel left seeds in a red cupboard far to the west.','trail2',2],
  ['trail4','Firefly Grove','glowCap','Pip spotted giant mushrooms beyond the campsite.','trail1',0]
 ];
 const byKey=new Map(stops.map(row=>[row[0],row]));
 const seen=key=>key.startsWith('trail')?farm.discoveries.includes(Number(key.slice(5))):!!visits[key];
 const total=()=>stops.filter(([key])=>seen(key)).length;
 const ready=([key,,,,before,pal])=>!seen(key)&&(!before||seen(before))&&(pal==null||farm.friends[pal]);
 function point(key){
  if(key==='square')return townCentre;
  if(key==='beach')return beachStop;
  if(key==='pier')return pierStop;
  if(key.startsWith('trail'))return landmarks[Number(key.slice(5))].place;
  return exterior.places.find(s=>s.kind===key)
 }
 function discover(key){
  if(!canSave||!open()||room||voyage||!byKey.has(key)||seen(key)||key.startsWith('trail'))return;
  const place=point(key);
  if(!place||dist(pos,place)>(place.r||2.2))return;
  visits[key]=farm.day;saveFarm();
  if(!canSave){delete visits[key];return}
  const [,name,art]=byKey.get(key);
  celebrate(place,1.9,'star');tell(name+' · Ride unlocked!',art)
 }
 // Check only the five non-journal stops, at walking speed. Walking
 // past a stop doesn't open a window or redirect the player.
 const outside=['fish','square','woods','beach','pier'];
 let nextCheck=0;
 function nearbyStops(){
  if(!open()||clock<nextCheck||voyage||room||!canSave)return;
  nextCheck=clock+.15;
  for(const key of outside){
   if(visits[key])continue;
   const target=point(key);
   if(target&&dist(pos,target)<1.45)discover(key)
  }
 }
 function walkTo(key){
  if(!open())return growing.later('fish');
  goTo(key);
  if(destination&&byKey.has(key))tell('Walking to '+byKey.get(key)[1],byKey.get(key)[2])
 }
 function trip(key){
  if(!open())return growing.later('fish');
  if(key!=='farm'&&!seen(key))return walkTo(key);
  ride(key)
 }
 function ride(key){
  const home=key==='farm';
  if(!open()||!home&&(!byKey.has(key)||!seen(key))||doorMotion||requiredSleep||machinery.active||classic.active||studio||interiorEdit)return;
  const target=home?{x:farmX,z:4.95}:point(key);
  // A moved building or decoration can cover a former drop-off.
  if(!target||!valleyWalkable(target.x,target.z))return walkTo(key);
  closePanel();if(voyage)endVoyage();if(room)leaveRoom();
  const view=key==='square'?-pi/2:key==='fish'?-pi/2:key==='pier'||key==='beach'?pi:0;
  warp(target.x,target.z,view+pi,view);syncPeople();saveFarm();
  if(home){tell('Home again!','home');return}
  travel(target,true)
 }
 function woods(){
  dialog('Cedar Woods','wood','picturePage rootsPage');
  note('Choose something to gather. Tap Strike as the marks line up for a stronger swing.');
  for(const k of ['wood','rock','berryWild','flower']){
   if(pending(k)){
    const [id,name,go,detail]=toolTask(k);option(id,name,detail,go)
   }else option(k,'Find '+resources[k][0].toLowerCase(),owned(k)+' in your bag',()=>findMaterial(k))
  }
  link()
 }
 function atSquare(){
  if(chapter()===9||!open())return;
  dialog('Town square','town','picturePage rootsPage');
  note('Follow a friend or visit a shop. Counters stay open while the neighbours are out.');
  if(fairDay())festivalLink();
  option('axe','Copper Tools',cost()?'Buy your first tools':'Your tool kit',tools);
  valleyMuseum.link();
  townClub.link();
  option('talk','Meet the neighbours',met()+' of 5 met',()=>littleMenu.active()?littleMenu.friends(atSquare):show('friends'));
  option('basket','Harvest Market','Sell crops, fish and shells',growing.market);
  if(aquariumOpen())aquarium.link();
  if(chapter()>=2)option('sprout','Clover Seeds','Get more seeds',()=>goTo('seeds'));
  option('compass','Explore','See your next clue',()=>show());
  option('home','Ride home','Back to the garden',()=>ride('farm'));
  littleMenu.shelf([fairDay()&&'star','sprout','basket','talk','axe','home'])
 }
 // Finn's notebook counts landed fish, never a cast, a missed bite, a
 // preview, a fish in inventory, or the act of reopening an old line.
 const size=v=>Object.keys(v||{}).length;
 const quests=[
  ['first','First splash','Land your first fish.',1,3,'fish'],
  ['green','Right on target','Land two fish after casting in green.',2,3,'fish'],
  ['clean','Steady hands','Land a fish without a slip. Let go before the line turns red.',1,3,'fish'],
  ['river','River scout','Land one fish in each freshwater spot.',3,4,'fish'],
  ['salt','From the dock','Catch a sea fish at Pearl Pier.',1,3,'pier'],
  ['types','Rosie’s rainbow','Catch five different kinds of fish.',5,4,'fish'],
  ['lake','Duck pond detective','Catch a fish at Lily Lake, west of Fern Falls.',1,4,'trail3'],
  ['stars','Golden hook','Land a three-star fish. Aim green and hook quickly!',1,4,'fish'],
  ['evening','Sunset watch','Cast after 6 pm and bring in your catch.',1,4,'fish'],
  ['coast','Reef to trench','Fish all three spots at Pearl Pier.',3,5,'pier'],
  ['best','Beat your best','Catch a longer fish of a kind you caught before.',1,5,'fish'],
  ['days','Fishing buddies','Land fish on four different days. Any days count!',4,5,'fish']
 ];
 function progress(k){
  if(k==='types'||k==='river'||k==='coast')return size(log[k]);
  return log[k]||0
 }
 const completed=([k,,,n])=>progress(k)>=n;
 const claimable=q=>!claims[q[0]]&&completed(q);
 const wins=()=>quests.filter(q=>claims[q[0]]).length;
 const rodTarget=()=>6*(farm.rod+1);
 const rodReady=()=>farm.rod<2&&(chapter()>=8||wins()>=rodTarget());
 function caught(f,stars,record,previous){
  const before=quests.filter(completed).length;
  const offshore=f.spot>=6&&f.spot<=8;
  const newFlag=offshore&&!pennants[f.spot-6]&&flagEarned(f.spot-6);
  if(newFlag)showPennants();
  log.first=1;
  if(f.good)log.green=Math.min(2,(log.green||0)+1);
  if(!f.slips)log.clean=1;
  if(f.spot<3)(log.river??={})[f.spot]=true;
  if(f.spot>=3&&f.spot<6){
   log.salt=1;(log.coast??={})[f.spot]=true
  }
  (log.types??={})[f.id]=true;
  if(f.spot<3&&f.bankName==='Lily Lake')log.lake=1;
  if(stars===3)log.stars=1;
  if(f.dusk)log.evening=1;
  if(record&&previous>0)log.best=1;
  if(log.lastDay!==farm.day){
   log.days=Math.min(4,(log.days||0)+1);log.lastDay=farm.day
  }
  const count=quests.filter(completed).length-before;
  return count?count===1?'Quest ready! Tap Done':count+' quests ready! Tap Done':newFlag?'New boat flag! Tap Done':''
 }
 function fishHint(){
  const n=quests.filter(claimable).length;
  if(n)return n+' ready · Pick up your rewards';
  const q=quests.find(q=>!claims[q[0]]);
  return q?q[1]+' · '+progress(q[0])+'/'+q[3]:'All twelve complete!'
 }
 function fishLink(back){
  const btn=option('star','Fishing quests',fishHint(),()=>show('fishing','',back));
  if(quests.some(claimable))btn.classList.add('rootsAction')
 }
 function fishing(back){
  const done=wins(),n=quests.filter(claimable).length;
  banner('seaRod',done+' / '+quests.length+' claimed',done===quests.length?'Your logbook is full!':'Finn’s logbook · No time limit. Each catch can help several quests.');
  const refresh=msg=>show('fishing',msg,back);
  if(n)for(const [key,name,,,coins] of quests.filter(claimable)){
   estate.pay('star','Claim · '+name,0,'+'+coins+' coins · Keep your fish',()=>{
    claims[key]=farm.day;farm.coins+=coins;return '✓ '+name+' · +'+coins+' coins'
   },refresh).classList.add('rootsAction')
  }
  printGoal('float',done,6,refresh);
  printGoal('marlin',done,12,refresh);
  moonPool.link(()=>refresh());
  angling.tripLink(()=>refresh());
  if(!voyage&&farm.rod<2&&chapter()<8){
   const next=rodNames[farm.rod+1];
   if(rodReady())option('fish',next+' at Copper Tools','Walk to town · '+(farm.rod?145:65)+' coins',tools);
   else if(done)node(content,'div','ramblePrize',next+' in store after '+rodTarget()+' quests')
  }
  if(!voyage&&aquariumOpen())aquarium.link();
  seaLink();
  if(back&&back!==valleyBook.open)option('fish','Back to fishing','Continue at '+fishingPlace(),back);
  if(!catchLimit())note('Today’s catches are full. Sleep to fish again.');
  let pending=0,more;
  for(const [key,name,detail,target,,where] of quests){
   if(claims[key]||progress(key)>=target)continue;
   const spots=key==='river'?[0,1,2]:key==='coast'?[3,4,5]:[];
   const missing=spots.filter(i=>!log[key]?.[i]).map(i=>classic.spots[i]);
   const help=missing.length?' Try '+missing.join(', ')+'.':'';
   if(pending++===3){
    more=node(content,'details','rambleMore');
    node(more,'summary','','More fishing quests · '+(quests.length-done-n-3))
   }
   const row=option(byKey.get(where)[2],name+' · '+progress(key)+'/'+target,detail+help+' → '+byKey.get(where)[1],()=>trip(where));
   if(more)more.append(row)
  }
  fishFrames.link(null,()=>show('fishing','',back));
  option('basket','Fish journal',fishCount(),()=>fishBook());
  if(done)note('✓ '+quests.filter(([k])=>claims[k]).map(q=>q[1]).join(' · '))
 }
 const met=()=>villagers.filter((v,id)=>farm.friends[id]).length;
 // The neighbour pins are earned by playing the actual outings. A
 // completed activity still counts after sleep, selling or changing rooms.
 const pins=book.pins??={};
 const history=Object.values(farm.catches).some(n=>n>0)||Object.values(farm.aquarium).some(n=>n>0);
 const aquariumOpen=()=>chapter()===9||open()&&(!!log.first||history);
 const choresOpen=id=>chapter()===9||!!(open()&&farm.friends[id]&&pins[id]);
 function jobLink(id){
  if(chapter()===9||!choresOpen(id))return;
  const yard=friendFarms[id],job=dailyJob(yard),done=farm.friends[id].helpDay===farm.day;
  option(yard.icon,done?yard.name+' ✓':'Help at '+yard.name,done?'New job tomorrow':job.name+' · '+job.prize,()=>farmBoard(id))
 }
 // Finn's short route to the island shop. Catches and chests already
 // persist, so older skippers can hoist their colours right away.
 const boatsOpen=()=>chapter()===9||fleet.owned||!!(pins[1]&&log.salt);
 function seaLink(){
  if(fleet.owned){
   const n=isles.filter((_,i)=>flagEarned(i)).length;
   option('skiff','Island flags',n+' / 3 earned · '+(voyage?'Choose your next stop':'Sail from Pearl Pier'),islandQuests)
  }else if(chapter()<9&&(pins[1]||farm.friends[1]||log.salt)){
   option('skiff',boatsOpen()?'Boat shop open':'Finn’s sailing quest',boatsOpen()?'The Sandpiper · '+boatPrice+' coins':(Number(!!pins[1])+Number(!!log.salt))+' / 2 · Unlock the boat shop early',islandQuests)
  }
 }
 function islandQuests(){
  dialog(fleet.owned?'Island flags':'Finn’s sailing quest','skiff','picturePage rootsPage rambleBook');
  simpleUI.returnTo(voyage?seaChart:()=>show('fishing'));
  if(!fleet.owned){
   banner(portraitKey(1),'Finn',boatsOpen()?'You’re ready for the islands! Gus has a boat for you to buy.':'Fish at the lake and then try the sea. I’ll put in a good word at Copper Tools!');
   if(pins[1])note('✓ Lake explorer pin');
   else if(!farm.friends[1]||log.lake)meetLink(1);
   else option('fish','Fish at Lily Lake','Tell Finn about your catch to earn his pin',()=>trip('trail3'));
   if(log.salt)note('✓ Caught a fish off the dock');
   else option('seaRod','Fish at Pearl Pier','Land any one fish from the dock',()=>trip('pier'));
   if(boatsOpen())option('skiff','Visit Copper Tools',boatPrice+' coins for a boat · You have '+farm.coins,tools).classList.add('rootsAction');
   else note('Earn the Lake explorer pin and land a fish at Pearl Pier to buy the Sandpiper early. You can also wait for Big wheels.');
   option('fish','Back to fishing quests','Keep saving for your boat',()=>show('fishing'));
   return
  }
  const n=isles.filter((_,i)=>flagEarned(i)).length;
  banner('skiff',n+' / 3 flying',n===3?'All three flags are flying on your boat!':'Pair a sea catch with an island chest. Fly a flag on your boat for every pair. Either order works!');
  const sail=target=>{
   if(!voyage){
    if(!onOceanPier())return goTo('pier');
    launchBoat()
   }
   if(!voyage)return;
   if(voyage.isle===target){
    closePanel();const chest=target.sites.find(s=>s.chest&&siteReady(s));
    if(chest)seekFind(chest);
    else tell('You already found this chest!','isle')
   }else if(!voyage.isle&&waterAt(pos)===target)fishPanel();
   else setCourse(target)
  };
  if(!voyage&&!onOceanPier())option('skiff','Go to Pearl Pier','Tap Island flags at the end of the dock',()=>trip('pier')).classList.add('rootsAction');
  for(const [i,land] of isles.entries()){
   const bank=banks[i],found=fleet.visits.includes(land.name),fished=bankCatch(i);
   const label=['Palm flag','Star flag','Moon flag'][i];
   const onLand=voyage?.isle===land;
   const route=voyage||onOceanPier();
   const detail=(fished?'✓ ':'')+bank.name+' fish · '+(found?'✓ ':'')+land.name+' chest';
   if(!route||found&&fished){
    note((found&&fished?'✓ ':'')+label+' · '+detail);continue
   }
   const next=found||!fished&&!onLand&&catchLimit()>0?bank:land;
   option(land.key,label+' · '+(next===bank?'Fish at '+bank.name:onLand?'Find the chest':'Land on '+land.name),detail,()=>sail(next))
  }
  if(!catchLimit())note('No catches left today. Hunt for treasure or return to sleep.');
  if(voyage){
   option('atlas','Ocean chart','Pick an island or fishing spot',seaChart);
   option('skiff','Return to Pearl Pier','Dock now and keep your finds',endVoyage)
  }else if(onOceanPier())boatLink()
 }
 const outings=[
  ['trail1','pawPrint','Little tracker','Match all three tracks at Pine Hollow. I wonder who visited our tent.','You can tell a rabbit from a deer just by their footprints!'],
  ['trail3','fish','Lake explorer','Land a fish at Lily Lake for my nature diary. The ducks will watch!','I’ll draw your catch next to the two ducks.'],
  ['trail2','bee','Honey helper','Fill a jar at Honey Meadow. Leave the busy bees to their work.','You gave the bees plenty of room. What a sweet reward!'],
  ['beach','shell','Shell seeker','Find one seashell on Shell Beach. Can you hear the waves inside?','I heard a gull too! Keep the shell for your collection.'],
  ['trail0','frog','Frog guide','Hop to the three fireflies at Fern Falls and get the frog home.','The pool is sparkling again. That little frog owes you a big croak!']
 ];
 function helped(id){
  return !![farm.tracks?.day,log.lake,farm.apiary?.meadow,book.shell||farm.shore.found.length,farm.frogDay][id]
 }
 const pinCount=()=>outings.filter((_,i)=>pins[i]).length;
 const canReport=id=>farm.friends[id]&&!pins[id]&&helped(id);
 const backTo=id=>()=>visitNeighbour(id);
 function reportLink(id){
  if(canReport(id))option(portraitKey(id),'Tell '+who(id),'Earn the '+outings[id][2]+' pin',backTo(id))
 }
 function pinOffer(id){
  if(!open()||pins[id]||!farm.friends[id])return;
  const [key,art,name,ask,reply]=outings[id];
  if(!helped(id)){
   option(art,name,ask+' → '+byKey.get(key)[1],()=>trip(key));return
  }
  const person=(room?room.people:exterior.people)?.find(p=>p.s.index===id&&!p.s.away)?.s;
  if(!person||!nearby(person))return reportLink(id);
  const f=farm.friends[id];
  estate.pay(art,'Earn '+name,0,'Keep your finds · A backpack pin'+(f.hearts<5?' and ½ heart':''),()=>{
   pins[id]=farm.day;f.hearts=Math.min(5,f.hearts+.5);
   return reply
  },msg=>{
   if(!canSave){
    friendshipPanel(id,who(id));notice(msg);pinOffer(id);return
   }
   picnic.sync();changeLook();dirty=true;
   dialog(name,art,'picturePage rootsPage rambleBook');
   banner(art,pinCount()+' / 5 trail pins','“'+msg+'” — '+who(id));
   if(pinCount()===5){
    notice('You helped everyone in Pennybrook! Pip has a picnic invitation for you.');
    picnic.link()
   }
   if(chapter()<9)notice('You can now help at '+friendFarms[id].name+' once a day!');
   jobLink(id);
   if(id===1)seaLink();
   option('bag','See my backpack','Turn your farmer around',()=>dressPanel(2));
   option('heart','My neighbours','Find the next outing',()=>show('friends'));
   option('talk','Back to '+who(id),'',()=>conversation(id))
  }).classList.add('rootsAction')
 }
 function pinShelf(){
  const row=node(content,'div','ramblePins');
  for(const [id,[key,art,name,ask]] of outings.entries()){
   const got=pins[id],met=!!farm.friends[id],person=villagers[id].name;
   const action=got?'Pin earned':!met?'Meet '+person:helped(id)?'Tell '+person:byKey.get(key)[1];
   const b=node(row,'button','');
   b.dataset.got=got?'yes':'no';
   b.setAttribute('aria-label',name+' · '+action);
   b.innerHTML=icon(art);node(b,'span','',got?'✓':person);
   b.onclick=()=>{
    dialog(name,art,'picturePage rootsPage rambleBook');
    simpleUI.returnTo(()=>show('friends'));
    banner(portraitKey(id),person,got?'You earned this pin on day '+got+'!':ask);
    if(!met||canReport(id))meetLink(id);
    else if(!got)option(art,'Go to '+byKey.get(key)[1],seen(key)?'Ride back':'Follow the trail',()=>trip(key));
    if(got)jobLink(id);
    if(got)option('bag','See my backpack','Check your pins',()=>dressPanel(2));
    option('heart','My neighbours','All five outings',()=>show('friends'))
   }
  }
 }
 function wardrobe(refresh){
  const n=pinCount();if(!n)return;
  const hide=book.display!==false;
  estate.pay('bag',hide?'Hide trail pins':'Wear trail pins',0,n+' of 5 earned · On the back of your bag',()=>{
   book.display=!hide;return hide?'Pins tucked away':'Showing your trail pins!'
  },msg=>{
   if(canSave){changeLook();dirty=true}
   refresh(msg)
  })
 }
 function visitSign(id){
  if(choresOpen(id))return farmBoard(id);
  const f=friendFarms[id];
  dialog(f.name,f.icon,'picturePage rootsPage');
  meetLink(id);option('compass','Explore','Choose another outing',()=>show('friends'))
 }
 function meetLink(id){
  const v=villagers[id],f=farm.friends[id];
  const ready=canReport(id);
  const status=ready?'Pin ready':!f?neighbourStories[id].role:chapter()>=3?storySummary(id):f.hearts+' ♥';
  return option(portraitKey(id),(ready?'Tell ':f?'Find ':'Meet ')+v.name,nowAt(id)+' · '+status,backTo(id))
 }
 function festivalLink(){
  if(fairDay())option('star',fairName()+(farm.fair===farm.day?' ✓':''),farm.fair===farm.day?'See your village ribbons':'Play the lantern game at the fountain today',()=>farm.fair===farm.day?villagePanel():goTo('festival'))
 }
 function today(){
  if(!open())return;
  if(fairDay())festivalLink();
  const i=birthdays.findIndex((_,k)=>birthday(k));
  if(i!==-1&&farm.friends[i]?.birthday!==farm.day)option(portraitKey(i),villagers[i].name+'’s birthday','Go say happy birthday today',backTo(i))
 }
 function friends(back){
  const count=met();
  banner('talk',count+' / 5 neighbours',count===5?'Everyone knows you! Visit your friends for a chat.':'Say hello in person. A friend can be at home, at work or out walking.');
  today();
  printGoal('hearts',count,5,msg=>show('friends',msg,back));
  picnic.link();
  const order=i=>canReport(i)?0:!farm.friends[i]?1:2;
  if(count){
   node(content,'div','ramblePrize','Trail pins · '+pinCount()+' / 5 · Tap for a clue');
   pinShelf();
   if(chapter()<9&&pinCount())note('Tap a pin you’ve earned to help at that farm.')
  }
  for(const i of [1,4,0,2,3].sort((a,b)=>order(a)-order(b)))meetLink(i);
  ranger.link();
  option('star','Village calendar',fairDay()?fairName()+' today!':fairName()+' in '+(7-farm.day%7)+' days · Birthdays',villagePanel);
  if(chapter()<3)note('After your first crop sale, visit again to help with their stories.');
  option('atlas','Find them on the map','See where they are now',()=>openValleyMap('all','people'))
 }
 function hello(id){
  const f=farm.friends[id],q=storyOf(id);
  pinOffer(id);
  jobLink(id);
  if(pins[id]&&met()<5)meetLink([1,4,0,2,3].find(i=>!farm.friends[i]));
  if(id>=2&&growing.allowed(doors[shops[id-2].id])){
   const shop=shops[id-2];
   option(shop.icon,shop.title,room?.id===shop.id?'Visit the counter':'Walk to the shop',()=>room?.id===shop.id?openShop(id):goTo(shop.id))
  }
  option('talk','Small talk','Pick a question or share a story',()=>startChat(id));
  if(chapter()>=5)weeklyRequest(id);
  if(chapter()>=3&&q){
   const item=q[2];
   if(chapter()<7&&['iron','copper','cooking','Tomato omelette'].includes(item))note('Build your workshop for '+q[0]+'.');
   else option(storyReady(id)?'storyStar':'star',q[0],storySummary(id)+' · Quest '+(f.chapter+1)+' of 3',()=>questPage(id,true))
  }
  if(id===0)ranger.link();
  if(id===4)farmSign.link();
  if(id===1){fishLink();seaLink()}
  option('heart','My neighbours',met()+' of 5 met · Visit someone else',()=>show('friends'));
  option('exit','See you later','',closePanel)
 }
 function node(parent,tag,style,value){
  const el=document.createElement(tag);el.className=style;
  if(value!=null)el.textContent=value;
  parent.append(el);return el
 }
 function notice(text){node(content,'div','rootsWin',text).setAttribute('role','status')}
 function banner(art,title,text){
  const strip=node(content,'div','rambleScene');
  node(strip,'i','').innerHTML=icon(art);
  const copy=node(strip,'div','');
  node(copy,'strong','',title);node(copy,'span','',text)
 }
 function printGoal(key,n,target,refresh){
  const d=textiles.design(key);
  if(textiles.owned(d))option('hat',d.name+' ✓','Try your new print',()=>textiles.preview(d,0,'',undefined,refresh,refresh));
  else if(n>=target)estate.pay('spool','Collect '+d.name,0,'A new print for your outfit',()=>{
   textiles.learn(d);return '✓ '+d.name+' added to My prints!'
  },refresh).classList.add('rootsAction');
  else node(content,'div','ramblePrize',d.name+' print · '+n+' / '+target)
 }
 function clue([key,name,art,detail]){
  option(art,'Find '+name,detail,()=>walkTo(key)).classList.add('rootsAction')
 }
 function trails(){
  const n=total(),next=stops.find(ready);
  banner('compass',n+' / '+stops.length+' stamps',n?'Tap a stamp to ride back for free.':'Follow a clue or explore on foot. Find a place to earn a ride back.');
  if(next)clue(next);
  else if(n<stops.length)meetLink(stops.find(([k])=>!seen(k))[5]);
  if(!seen('fish')||!seen('square')){
   const key=next?.[0]==='fish'?'square':'fish';
   if(!seen(key))clue(byKey.get(key))
  }
  if(cost())option('axe','Copper Tools',Object.keys(gear).filter(k=>!has(k)).map(k=>'Buy '+k+' for '+gear[k][0]).join(' · ')+' · '+farm.coins+' coins left',tools);
  if(n||room||dist(pos,{x:farmX,z:4.95})>5){
   const grid=node(content,'div','rambleGrid');
   const stamp=(key,name,art)=>{
    const b=node(grid,'button','');
    b.setAttribute('aria-label','Ride to '+name);b.innerHTML=icon(art);node(b,'span','',name);
    b.onclick=()=>ride(key)
   };
   stamp('farm','Home','home');
   for(const [key,name,art] of stops)if(seen(key))stamp(key,name,art)
  }
  cloudbell.link();
  printGoal('peak',n,stops.length,msg=>show('trails',msg));
  if(!cost()){
   const boots=farm.boots?'Trail boots equipped':n>=5||chapter()>=8?'Trail boots · 35 coins':'Trail boots at 5 stamps · '+n+'/5';
   option('axe','Copper Tools',boots,tools)
  }
  for(const row of stops)if(row!==next&&ready(row)&&row[0]!=='square'&&row[0]!=='fish')clue(row);
  for(const [key,name,,,before,id] of stops)if(id!=null&&!seen(key)&&seen(before)&&!farm.friends[id]){
   option(portraitKey(id),'Ask '+villagers[id].name,'Get a clue for '+name,()=>visitNeighbour(id))
  }
  option('atlas','Valley map','Choose Places, Friends or Trails for free rides',()=>openValleyMap());
  if(chapter()<9)option('boot','Walk to…','Your garden, shops and farm projects',growing.map)
 }
 function show(tab='trails',msg='',back){
  if(!open())return growing.path();
  if(voyage){
   dialog('Fishing quests','fish','picturePage rootsPage rambleBook');
   simpleUI.returnTo(back||seaChart);
   if(msg)notice(msg);
   option('atlas','Ocean chart','Stay at sea or choose a shore quest to dock',seaChart);
   return fishing(back)
  }
  dialog('Explore','compass','picturePage rootsPage rambleBook');
  simpleUI.returnTo(back||growing.menu);
  const tabs=node(content,'div','rambleTabs');
  for(const [key,label] of [['trails','Trails'],['fishing','Fishing'],['friends','Friends']]){
   const b=node(tabs,'button','',label);
   b.setAttribute('aria-pressed',String(tab===key));
   b.onclick=()=>{show(key,'',back);content.querySelector('.rambleTabs [aria-pressed=true]')?.focus({preventScroll:true})}
  }
  if(msg)notice(msg);
  if(tab==='friends')friends(back);
  else if(tab==='fishing')fishing(back);
  else trails()
 }
 function link(){
  if(!open())return;
  option('compass',chapter()===9?'Trail book':'Explore',quests.some(claimable)?fishHint():!seen('fish')?'Your free rod is at Willow Bend':total()+' stamps · '+met()+' friends · Fishing quests',()=>show())
 }
 // One small mesh for the next few turns. Sample the walkable route once
 // when it changes. The marks stay planted in the world as the farmer moves.
 let ribbon,walked,marks,segment,lastFirst=-1,percent=0,remaining=0;
 // Rotating the camera releases autoYaw, but the walk can still be stopped.
 const guiding=()=>!!(walked===route&&destination&&route.length&&!room&&!voyage&&!greenroads.driving&&!doorMotion);
 function stopTrip(){
  if(!guiding())return false;
  stopMoving();routeMarks();tell('Stopped here','boot');return true
 }
 const arrowsOn=()=>farm.ownWorld?.steps||(book.arrows??simpleUI.on);
 function arrowSetting(refresh){
  const on=arrowsOn();
  estate.pay('boot',on?'Trail arrows · On':'Trail arrows · Off',0,'Show the next turns on guided outdoor walks',()=>{
   if(on&&farm.ownWorld)farm.ownWorld.steps=false;
   book.arrows=!on;return on?'Trail arrows hidden':'Trail arrows on'
  },refresh).setAttribute('aria-pressed',String(on))
 }
 function buildRibbon(){
  const g=new T.BufferGeometry(),colors=[],triangles=[];
  for(let i=0;i<8;i++)for(const ink of [0x155750,0xffef97]){
   const c=new T.Color(ink),n=colors.length/3;
   for(let j=0;j<6;j++)colors.push(c.r,c.g,c.b);
   for(const p of [0,1,2,0,2,3,0,3,4,0,4,5])triangles.push(n+p)
  }
  g.setIndex(triangles);
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(colors.length),3).setUsage(T.DynamicDrawUsage));
  ribbon=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  ribbon.frustumCulled=false;ribbon.name='Trail arrows';world.add(ribbon)
 }
 const sole=[[0,.48],[.199,.35],[.169,-.04],[0,-.41],[-.16,-.265],[-.209,.32]];
 const arrowShape=[[0,.465],[.454,-.098],[.366,-.39],[0,-.033],[-.366,-.39],[-.454,-.098]];
 function routeMarks(){
  if(!destination||room||voyage||greenroads.driving||!route.length||!followRoute&&walked!==route){
   if(ribbon)ribbon.visible=false;
   walked=null;return
  }
  if(walked!==route){
   walked=route;marks=[];segment=[];lastFirst=-1;
   let a=pos,length=0,at=1.75;
   for(const b of route){
    const d=dist(a,b);
    if(d>.001){
     const x=(b.x-a.x)/d,z=(b.z-a.z)/d;
     for(;at<length+d;at+=1.85){
      const u=a.x+x*(at-length),v=a.z+z*(at-length);
      marks.push({x:u,z:v,y:ground(u,v)+.083,dx:x,dz:z,at})
     }
    }
    length+=d;segment.push(length);a=b
   }
   if(marks.length&&length-marks[marks.length-1].at<.96)marks.pop()
  }
  const here=segment[segment.length-route.length]-dist(pos,route[0]);
  remaining=Math.max(0,segment.at(-1)-here);
  percent=clamp(Math.round(100*here/Math.max(.001,segment.at(-1))),0,100);
  if(!arrowsOn()||!marks.length){if(ribbon)ribbon.visible=false;return}
  if(!ribbon)buildRibbon();
  let first=0;
  while(first<marks.length&&marks[first].at<here+.94)first++;
  ribbon.visible=first<marks.length;
  if(!ribbon.visible||first===lastFirst)return;
  lastFirst=first;
  const g=ribbon.geometry,p=g.attributes.position;
  let n=0;
  for(let i=first;i<Math.min(marks.length,first+8);i++){
   const {x,y,z,dx,dz}=marks[i];
   for(const k of [1,.72]){
    for(const [u,v] of farm.ownWorld?.steps?sole:arrowShape){
     const side=farm.ownWorld?.steps?(i%2?.21:-.21):0;
     p.setXYZ(n++,x+side*dz+k*(u*dz+v*dx),y+(k<1?.009:0),z-side*dx+k*(v*dz-u*dx))
    }
   }
  }
  p.needsUpdate=true;g.setDrawRange(0,n*2)
 }
 function shellFound(){book.shell??=farm.day}
 // Both the stamp book and the map use the same discovery and ride rules.
 function travelPins(){
  if(!open()||voyage)return [];
  const rows=[];
  function add(key,name,art,place,rideBack){
   if(!place)return;
   rows.push({key:'stamp-'+key,name,art,x:place.x,z:place.z,rank:0,
    action:rideBack?'Ride to ':'Find ',group:rideBack?'Free rides':'Follow a clue',
    detail:rideBack?'Free ride':'Walk to find it',go:()=>trip(key)})
  }
  add('farm','Home','home',{x:farmX,z:4.95},true);
  for(const row of stops){
   const [key,name,art]=row,found=seen(key);
   if(found||ready(row))add(key,name,art,point(key),found)
  }
  return rows
 }
 function onMap(key){
  if(picnic.onMap(key))return true;
  if(!open()||!byKey.has(key))return null;
  return key==='fish'||key==='square'||seen(key)
 }
 const milestones=()=>({pins:pinCount(),fishing:wins(),stamps:total()});
 const stampHint=()=>total()+' / '+stops.length+' stamps · Free rides';
 const friendsHint=()=>met()+' / '+villagers.length+' met · '+pinCount()+' trail pins';
 const readyFish=()=>quests.some(claimable);
 return {gearOffer,bootsReady:()=>!cost()&&total()>=5,fishHint,stampHint,friendsHint,readyFish,milestones,open,show,link,today,boatsOpen,seaLink,islandQuests,aquariumOpen,choresOpen,routeMarks,guiding,stopTrip,get progress(){return percent},get remaining(){return remaining},arrowsOn,arrowSetting,wardrobe,visitSign,pinOffer,shellFound,reportLink,fishLink,caught,discover,nearbyStops,atSquare,woods,has,pending,toolTask,counter,needTool,meetLink,hello,onMap,trip,travelPins,rodReady,printGoal}
})();
