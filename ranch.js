'use strict';
// Keep the first three save keys and their pantry stacks intact. Other animals
// have permanent IDs so names, chore progress and family links are independent.
const ranch=(()=>{
 const data=farm.ranch??={ids:[],next:1,pairs:[],grain:0,water:0,meal:0};
 const kinds={
  cow:   {name:'Holstein',family:'cow',cost:100,young:'calf',goods:'Milk',unit:'milk',yard:'cow',names:['Daisy','Fern','Clover']},
  jersey:{name:'Jersey',family:'cow',cost:125,young:'calf',goods:'Jersey milk',unit:'milk',yard:'cow',names:['Maple','Toffee','Bramble']},
  hen:   {name:'Hen',family:'hen',cost:35,young:'chick',goods:'Egg',unit:'egg',yard:'hen',names:['Dot','Marigold','Ginger']},
  sheep: {name:'Sheep',family:'sheep',cost:80,young:'lamb',goods:'Wool',unit:'wool',yard:'sheep',names:['Willow','Puff','Basil']},
  goat:  {name:'Goat',family:'goat',cost:85,young:'kid',goods:'Goat milk',unit:'milk',yard:'sheep',names:['Pip','Juniper','Pepper']},
  duck:  {name:'Duck',family:'duck',cost:45,young:'duckling',goods:'Duck egg',unit:'egg',yard:'hen',names:['Pebble','Sunny','Sprout']},
  pig:   {name:'Pig',family:'pig',cost:95,young:'piglet',goods:'Truffle',unit:'truffle',yard:'cow',names:['Peaches','Pickle','Chestnut']}
 };
 const prices={Milk:14,'Jersey milk':18,Egg:4,Wool:16,'Goat milk':16,'Duck egg':7,Truffle:22};
 const base={Milk:'cow',Egg:'hen',Wool:'sheep'};
 const gradeNames=['','Silver ','Gold '];
 const goodsFor={Milk:[],Egg:[]};
 for(const k of Object.values(kinds)){
  for(let i=0;i<3;i++){
   const name=gradeNames[i]+k.goods,price=prices[k.goods]+[0,3,7][i];
   if(!i&&base[name])continue;
   extras[name]={price,icon:k.unit};
   if(k.unit!=='milk'&&k.unit!=='egg')continue;
   goodsFor[k.unit==='milk'?'Milk':'Egg'].push(name)
  }
 }
 for(const list of Object.values(goodsFor))list.sort((a,b)=>extras[a].price-extras[b].price);
 function substitutes(key,bin=farm.crate){return (goodsFor[key]||[]).reduce((n,name)=>n+(bin[name]||0),0)}
 // Use plain goods first, then the lowest-value alternative for cooking and requests.
 function useFood(key,n,pantry=false,transfer=false){
  const source=pantry?farm.pantry:farm.crate,dest=pantry?farm.crate:farm.pantry;
  // Graded goods keep their identity in either bin.
  const p=pals[base[key]],used=Math.min(n,pantry?(source[key]||0):p.count);
  if(pantry){source[key]=(source[key]||0)-used;if(transfer)p.count+=used}
  else{p.count-=used;if(transfer)dest[key]=(dest[key]||0)+used}
  n-=used;
  for(const name of goodsFor[key]){
   if(!n)break;
   const take=Math.min(n,source[name]||0);
   if(take){
    source[name]-=take;n-=take;
    if(transfer)dest[name]=(dest[name]||0)+take
   }
  }
 }
 // The three original IDs double as inventory bins. Their existence is not
 // evidence of ownership. Migrate pre-market saves once, at their saved chapter.
 const pals=farm.pals;
 if(!Array.isArray(data.residents))data.residents=chapter()<4?[]:chapter()===4?['hen']:produce.slice();
 const owns=id=>chapter()>=4&&(produce.includes(id)?data.residents.includes(id):data.ids.includes(id));
 const ids=()=>chapter()<4?[]:[...produce.filter(owns),...data.ids];
 const breed=id=>pals[id].breed||id,kind=id=>kinds[breed(id)];
 const adult=id=>!pals[id].grown||pals[id].grown<=farm.day;
 const capacity=()=>chapter()<4?0:Math.min(15,[0,6,10,15][farm.barnTier]+(farm.country?.sites?.barn?3:0));
 const free=()=>Math.max(0,capacity()-ids().length-data.pairs.length-Number(!!farm.estate?.cargo));
 // Keep the last stall open for the first egg lesson.
 const roomFor=type=>free()>0&&(type==='hen'||chapter()!==4||owns('hen')||free()>1);
 const watered=()=>data.water===farm.day,fed=()=>farm.feed===farm.day;
 const rich=()=>data.meal===farm.day,done=id=>pals[id].collected===farm.day;
 const adults=()=>ids().filter(adult);
 const waiting=id=>data.pairs.find(p=>p.parents.includes(id));
 const count=()=>adults().filter(done).length;
 const choreText=()=>count()+' / '+adults().length+' chores';
 const description=id=>familyAlbum.display(id)||kind(id).name+(adult(id)?'':' · '+kind(id).young);
 const label=id=>adult(id)?kind(id).name:kind(id).young;
 const mood=id=>farmlife.fullness(id)<30?'Hungry':!fed()?(farmlife.fullness(id)===100?'Full belly':'Breakfast time'):!watered()?'Thirsty':!farmlife.healthy(id)?'Needs care':grade(id)===2?'Delighted':grade(id)===1?'Happy':'Content';
 const grade=id=>{
  if(!fed()||!watered()||!farmlife.healthy(id))return 0;
  const love=pals[id].petted===farm.day;
  return love&&(rich()||pals[id].bond>=6||pals[id].traits?.includes('Silky'))?2:love||rich()||pals[id].bond>=2?1:0
 };
 const quality=id=>['Regular','Silver','Gold'][grade(id)];
 const yieldFor=id=>waters.bonus(id)+(kind(id).family==='hen'?3:kind(id).family==='duck'?2:1)+farmlife.bonus(id)+estate.yieldBonus(id)+(farm.barnTier>=2?1:0)+(haymaking.served()&&watered()?1:0)+(pals[id].bond>=(kind(id).family==='cow'?10:6)?1:0);
 const areaName={cow:'Clover pasture',sheep:'Cloud pasture',hen:'Hen run'};
 // Spread particularly large flocks into spare paddocks, keeping the original residents in place.
 function pens(){
  const groups={cow:[],sheep:[],hen:[]};
  for(const id of ids()){
   let k=kind(id).yard;
   if(groups[k].length>=5)k=['cow','sheep','hen'].sort((a,b)=>groups[a].length-groups[b].length)[0];
   groups[k].push(id)
  }
  return groups
 }
 function yard(id){return Object.entries(pens()).find(([,group])=>group.includes(id))?.[0]}
 function suggested(type){
  if(produce.includes(type)&&!owns(type))return pals[type].name;
  const names=[...kinds[type].names,'Mochi','Poppy','Dune','Fig','Birch','Pea','Button','Cosmo','June','Rain','Bear','Penny','Blue','Misty','Mango','Cherry'];
  return names.find(n=>!ids().some(i=>pals[i].name===n))
 }
 function arrive(type,parents=null,choice=''){
  if(!parents&&produce.includes(type)&&!owns(type)){
   data.residents.push(type);pals[type].joined=farm.day;
   estate.inherit(type,null);steward.nature(type);return type
  }
  const id='pal'+data.next++,name=suggested(type);
  pals[id]={name,breed:type,bond:0,petted:0,collected:0,joined:farm.day};
  if(parents)Object.assign(pals[id],{parents,ancestors:[...new Set(parents.flatMap(i=>[i,...(pals[i].ancestors||[])]))],born:farm.day,grown:farm.day+3});
  data.ids.push(id);estate.inherit(id,parents);steward.nature(id);homelands.coat(id,parents);familyAlbum.welcome(id,parents,choice);return id
 }
 function morning(){
  const news=[];
  for(const id of data.ids)if(pals[id].grown===farm.day)news.push(pals[id].name+' grew up!');
  data.pairs=data.pairs.filter(pair=>{
   if(pair.due>farm.day)return true;
   const id=arrive(pair.type,pair.parents,pair.heritage);
   news.push('Meet '+pals[id].name+', your new '+(familyAlbum.display(id)||kind(id).young)+'!');return false
  });
  data.news=news;
  return news.join(' ')
 }
 function give(id,stars,save=true){
  if(!owns(id)||!fed()||!adult(id)||done(id))return;
  if(save)return estate.saveChange(()=>give(id,stars,false));
  const p=pals[id],bonus=stars===3?1:0,amount=yieldFor(id)+bonus;
  if(!Number.isSafeInteger(amount)||amount<1)return false;
  const item=kind(id).unit,name=gradeNames[grade(id)]+kind(id).goods;
  if(base[name])pals[base[name]].count+=amount;
  else pack(name,amount);
  const grain=skillTree.product();
  p.collected=farm.day;p.bond=Math.min(10,p.bond+1+Number(trained('care',2)));
  farm.barnBest[id]=Math.max(farm.barnBest[id]||0,stars);
  const xp=5+stars*2,leveled=earnSkill(xp);
  if(farm.rounds)delete farm.rounds[id];
  return {item,name,stars,amount,bonus,xp,leveled,grain}
 }
 function space(){
  return ids().length+' / '+capacity()+' animals'+(data.pairs.length?' · '+data.pairs.length+' on the way':'')
 }
 function atCounter(){
  return room?.id==='produce'&&places.some(s=>s.kind==='keeper'&&nearby(s))
 }
 function link(){
  if(chapter()<4)return;
  return option('cow','Livestock market',chapter()===4&&!owns('hen')?'Buy a hen · 35 coins':space()+' · Harvest Market',visit)
 }
 function visit(){
  if(machinery.active)machinery.leave();
  closePanel();
  if(chapter()<4)return goTo('barn');
  if(atCounter())return market();
  goTo('produce')
 }
 function title(name,ic){dialog(name,ic,'petPage ranchBook')}
 function banner(iconId,heading,sub){
  const el=document.createElement('div');el.className='herdBanner';
  el.innerHTML=icon(iconId)+'<span>'+heading+'<small>'+sub+'</small></span>';content.append(el)
 }
 function projects(){if(machinery.active)machinery.leave();projectPanel()}
 function full(){
  if(farm.barnTier<3)option('build','Expand Sunny Barn','Farm projects · '+(farm.barnTier===1?'10':'15')+' spaces after the upgrade',projects);
  else note('Your barn is full. Open My herd in town to find a new home for a grown animal.')
 }
 function market(more=false){
  if(chapter()<4||!atCounter())return visit();
  title('Livestock market','cow');
  banner('coin',farm.coins+' coins',space());
  if(chapter()>=9&&more===true)option('wagon','Livestock auction','Bid and bring animals home',estate.auction);
  if(!free())full();
  const grid=document.createElement('div');grid.className='herdGrid';content.append(grid);
  const others=more===true&&chapter()>=5;
  for(const type of others?['duck','goat','pig','jersey']:['hen','cow','sheep']){
   const k=kinds[type],b=document.createElement('button');
   b.innerHTML=icon(type)+'<span>'+k.name+'<small>'+k.goods+'</small></span><b>'+k.cost+' coins</b>';
   b.dataset.animal=type;b.onclick=()=>offer(type);grid.append(b)
  }
  if(chapter()>=5)option('next',others?'Hen, cow and sheep':'More animals',others?'Back to the first three':'Ducks, goats, pigs and Jerseys',()=>market(!others));
  if(ids().length)option('heart','My herd',choreText(),()=>book());
  option('basket','Harvest Market','Sell goods at the counter',()=>marketPanel())
 }
 function nameInput(name){
  const el=document.createElement('input');el.type='text';el.maxLength=14;el.value=name;el.placeholder=name;
  el.autocomplete='off';el.setAttribute('aria-label','Animal name');content.append(el);return el
 }
 function offer(type){
  const k=kinds[type];title(k.name,type);
  herdArt.preview(type);
  note(k.goods+' · '+(prices[k.goods]+3)+' coins each at regular quality. Grown and ready for the farm.');
  const input=nameInput(suggested(type));
  const can=roomFor(type)&&farm.coins>=k.cost;
  const buy=option('coin','Buy for '+k.cost+' coins',!free()?'Barn full':!roomFor(type)?'The last spot is for your first hen':farm.coins<k.cost?'You need '+(k.cost-farm.coins)+' more coins':farm.coins+' coins in your bag',()=>{
   if(!buy.isConnected||!roomFor(type)||farm.coins<k.cost||!atCounter())return;
   const id=estate.saveChange(()=>{
    const added=arrive(type);pals[added].name=safeName(input.value)||pals[added].name;
    farm.coins-=k.cost;return added
   });
   if(!canSave){note(estate.retry());return}
   title('Welcome, '+pals[id].name+'!',type);
   banner(type,description(id),space());
   option('barn','Find '+pals[id].name,'Sunny Barn · Back on your farm',()=>goTo('barn'));
   option('cow','Livestock market',farm.coins+' coins left',market);
   option('basket','Sell goods','Harvest Market',()=>marketPanel())
  },!can);
  if(!free())full();
  option('exit','Back to market','See all animals',market)
 }
 function find(id){
  if(farm.minutes>=1140){
   if(machinery.active)machinery.leave();
   if(room?.id==='barn')return animal(id);
   return goTo('barn')
  }
  if(machinery.active)return machinery.journey(yard(id));
  machinery.visit(yard(id))
 }
 function summary(id){
  if(!adult(id))return kind(id).young+' · Adult in '+nights(pals[id].grown);
  if(waiting(id))return 'Baby in '+nights(waiting(id).due);
  return done(id)?'Done today':!fed()?'Needs breakfast':quality(id)+' '+kind(id).goods.toLowerCase()
 }
 const nights=due=>(due-farm.day)+(due-farm.day===1?' night':' nights');
 function book(tab='herd',msg=''){
  title('My herd','barn');
  banner('barn',space(),choreText()+' · Day '+farm.day);
  const tabs=document.createElement('div');tabs.className='herdTabs';
  for(const [key,caption] of [['herd','Animals'],['care','Care'],['family','Nursery']]){
   const b=document.createElement('button');b.textContent=caption;b.setAttribute('aria-pressed',String(tab===key));
   b.onclick=()=>book(key);tabs.append(b)
  }
  content.append(tabs);
  option('milk','Dairy & feed','Rations, dairy station and new arrivals',()=>homelands.barn());
  option('heart','Animal health','Individual care, pasture rotation and shows',()=>farmlife.herd());
  option('cow','Ranch office','Traits, feed, dairy and livestock auctions',estate.livestock);
  if(msg)note(msg);
  if(tab==='care')return care();
  if(tab==='family')return nursery();
  if(data.news?.length)note(data.news.join(' '));
  const needs=!fed()||!watered();
  if(haymaking.served())note(watered()?'Meadow hay · +1 item on each remaining chore today.':'Fill the troughs for your meadow hay bonus!');
  option(needs?'drop':'wheat',needs?'Feed & water':'Daily care',(!fed()?'Fill feeders':rich()?'Grain served':'Fed')+' · '+(watered()?'Troughs full':'Fill troughs'),()=>book('care'));
  for(const id of ids()){
   const p=pals[id];
   option(breed(id),p.name+' · '+(p.bond/2)+' ♥',description(id)+' · '+summary(id),()=>animal(id))
  }
  link();
  if(farm.barnTier<3)option('build','Expand the barn','Unlock more spaces',projects)
 }
 function cuddle(id){
  const p=pals[id];
  if(p.petted===farm.day)return;
  p.petted=farm.day;p.bond=Math.min(10,p.bond+1)
 }
 // The pump, animal cards and herd book all trigger the same parlour check.
 function fillSupply(water){
  if(water?watered():fed())return '';
  const milk=estate.saveChange(()=>{
   if(water)data.water=farm.day;else farm.feed=farm.day;
   return estate.milk(false)
  });
  if(!canSave)return estate.retry();
  return (water?'Fresh water for everyone!':'Breakfast is ready for the whole herd!')+(milk?' · '+milk+' milk collected':'')
 }
 function supplies(again,onlyMissing=false){
  if(estate.d.milkhouse&&(!fed()||!watered())&&adults().some(id=>kind(id).unit==='milk'&&!done(id)&&!farm.rounds?.[id]))
   note('The parlour collects milk as soon as food and water are ready. Cuddle your dairy animals first for better quality.');
  const fill=water=>{const result=fillSupply(water);if(result)again(result)};
  if(!onlyMissing||!fed())option('corn',fed()?'Feeders full':'Fill the feeders',farm.barnTier===3?'Grand barn · Automatic':'Free hay for the whole herd',()=>fill(false),fed());
  if(!onlyMissing||!watered())option('drop',watered()?'Troughs full':'Fill water troughs','Use the pasture pump · Free for the whole herd',()=>fill(true),watered())
 }
 function care(){
  farmlife.roundLink();
  supplies(msg=>book('care',msg));
  option('corn','Feed mixer','Choose a blend for extra produce',()=>homelands.mixer());
  soilCare.compostLink();
  haymaking.feed(msg=>book('care',msg));
  option('wheat',rich()?'Grain served':'Serve grain mix',data.grain+' portions · One feeds the whole herd today',()=>{
   if(rich()||!data.grain)return;
   estate.saveChange(()=>{data.grain--;data.meal=farm.day;farm.feed=farm.day;estate.milk(false)});
   book('care',canSave?'Grain served. Fill the troughs and pet an animal for gold goods.':estate.retry())
  },rich()||!data.grain);
  note('Water and pet for silver goods. Add grain or reach three hearts for gold. Care for them before collecting.');
  for(const i of [7,2]){
   const n=i===7?3:5;
   option(seeds[i].icon,'Mix '+n+' portions of feed','Use 1 '+seeds[i].name.toLowerCase()+' · '+soilCare.count(i)+' harvested',()=>{
    if(!soilCare.count(i))return;
    estate.saveChange(()=>{if(soilCare.use(i))data.grain+=n});
    book('care',canSave?'Mixed '+n+' portions. Serve one to your herd.':estate.retry())
   },!soilCare.count(i))
  }
  option('mower','Hay meadows',haymaking.summary()+' · Mow, bale and haul',machinery.hayMenu);
  note('Grow wheat or corn from Clover Seeds. Missed a day? No worries, your animals stay safe.')
 }
 function readyParent(id){
  return adult(id)&&pals[id].bond>=2&&!waiting(id)
 }
 function related(a,b){
  const aa=[a,...(pals[a].ancestors||[])],bb=[b,...(pals[b].ancestors||[])];
  return aa.some(i=>bb.includes(i))
 }
 function matches(a,b){return a!==b&&kind(a).family===kind(b).family&&!related(a,b)&&readyParent(a)&&readyParent(b)}
 function nursery(){
  if(chapter()>=7&&!voyage)option('heart','Family album','Rare breeds, traits and family cards',()=>familyAlbum.album());
  for(const pair of data.pairs)banner(pair.type,'A '+kinds[pair.type].young+' in '+nights(pair.due),pair.parents.map(id=>pals[id].name).join(' + '));
  for(const id of data.ids)if(!adult(id))option(breed(id),pals[id].name+' · '+kind(id).young,'Grown in '+nights(pals[id].grown),()=>animal(id));
  note('Pair two unrelated adults of the same species with one heart each. A baby arrives in two nights and grows up in two or three more.');
  if(!free())return full();
  const all=ids();let any=false;
  for(const [i,a] of all.entries())for(const b of all.slice(i+1)){
   if(!matches(a,b))continue;
   any=true;
   option(breed(a),pals[a].name+' + '+pals[b].name,'Raise a '+kind(a).young+' · One space',()=>{
    title('Grow your herd',breed(a));
    banner(breed(a),pals[a].name+' + '+pals[b].name,'A '+kind(a).young+' in two nights');
    note('This reserves one space in Sunny Barn. The parents can keep doing their daily chores.');
    function reserve(heritage){
     if(!ids().includes(a)||!ids().includes(b)||!free()||!matches(a,b)||heritage&&!familyAlbum.eligible(a,b))return;
     estate.saveChange(()=>{
      for(const id of [a,b])estate.inherit(id,pals[id].parents);
      return data.pairs.push({type:breed(Math.random()<.5?a:b),parents:[a,b],due:farm.day+2,heritage})
     });
     book('family',canSave?'A new arrival is on the way!':estate.retry())
    }
    familyAlbum.plan(a,b,reserve);
    option('heart','Start breeding','Regular pairing · One space · Free',()=>reserve(''));
    option('exit','Back','',()=>book('family'))
   })
  }
  if(!any){
   note('No pairs ready yet. Grow friendship by petting and finishing daily chores.');
   for(const i of all.filter(adult))option(breed(i),pals[i].name+' · '+kind(i).name,waiting(i)?'Expecting':pals[i].bond>=2?'Ready for a partner':'Needs '+(2-pals[i].bond)/2+' more ♥',()=>animal(i))
  }
  link()
 }
 function relocate(id){
  const p=pals[id];
  title('A new home',breed(id));banner(breed(id),p.name,'Move to a nearby farm');
  note('This frees one barn space. '+p.name+' will leave your herd for good. You keep the goods you collected. No coins change hands.');
  option('heart','Keep '+p.name,'Back to animal care',()=>animal(id));
  option('home','Confirm permanent move','Cannot be undone',()=>{
   if(!data.ids.includes(id)||waiting(id)||!adult(id)||hasYoung(id))return;
   estate.saveChange(()=>{
    data.ids.splice(data.ids.indexOf(id),1);
    familyAlbum.remember(id);
    delete pals[id];delete farm.barnBest[id];if(farm.rounds)delete farm.rounds[id]
   });
   book('herd',canSave?p.name+' has moved to a new farm.':estate.retry())
  })
 }
 const hasYoung=id=>data.ids.some(i=>!adult(i)&&pals[i].parents.includes(id));
 function rename(id){
  const p=pals[id];
  title('Choose a name',breed(id));note('Up to 14 letters. Keep personal details private.');
  const el=nameInput(p.name);
  const btn=option('heart','Save name','',()=>{
   const next=safeName(el.value);if(!next)return;
   estate.saveChange(()=>{p.name=next});animal(id,canSave?'Hello, '+next+'!':estate.retry())
  });
  el.oninput=()=>btn.disabled=!safeName(el.value);
  el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();btn.click()}};
  option('exit','Cancel','',()=>animal(id));el.focus();el.select()
 }
 function animal(id,message=''){
  if(!owns(id))return visit();
  if(produce.includes(id))return petPanel(id,message);
  const k=kind(id),p=pals[id],type=breed(id);
  title(p.name,type);bondBar(p);
  if(p.traits)note(p.traits.join(' · '));steward.palLink(id);
  if(message)note(message);
  banner(type,description(id)+' · '+mood(id),summary(id));
  smallholding.visit(id);homemade.taste(id,m=>animal(id,m));
  barnBuddies.link(id,()=>animal(id));
  checkup(id);familyAlbum.link(id,()=>animal(id));
  const parents=p.parents?.map(i=>pals[i]?.name).filter(Boolean);
  if(parents?.length)note('Family · '+parents.join(' + '));
  if(!fed())option('corn','Fill the feeders','Free hay for the whole herd',()=>animal(id,fillSupply(false)));
  if(adult(id)&&fed()&&!done(id)){
   const action={milk:'Milk '+p.name,wool:'Shear '+p.name,egg:'Gather eggs',truffle:'Hunt for truffles'}[k.unit];
   option(k.unit,action,yieldFor(id)+' × '+quality(id).toLowerCase()+' '+k.goods.toLowerCase()+' · Three stars earn one extra',()=>play(id,false))
  }
  if(!adult(id))note('Little ones grow while you sleep. Give them a cuddle today!');
  option('heart',k.unit==='milk'?'Brush '+p.name:'Pet '+p.name,p.petted===farm.day?'Again for fun':'Daily care · +½ heart',()=>{
   if(p.petted!==farm.day){
    estate.saveChange(()=>cuddle(id));
    if(!canSave)return animal(id,estate.retry())
   }
   if(machinery.active){closePanel();return machinery.pet(id)}
   animal(id,p.name+' is happy!')
  });
  careLink(id);
  if(adult(id))option(type,'Practice','Play for fun · No goods or XP',()=>play(id,true));
  option('hat','Change name',p.name,()=>rename(id));
  if(farm.minutes<1140)option('barn','Visit '+p.name,areaName[yard(id)],()=>find(id));
  option('cow','My herd',space(),()=>book());
  if(adult(id)&&!waiting(id)&&!hasYoung(id)&&!machinery.active&&room?.id!=='barn')option('home','Find a new home','Free a barn space',()=>relocate(id));
  littleMenu.shelf(['corn',k.unit,'heart',type])
 }
 function checkup(id){
  const extra=adult(id)&&!done(id)&&homelands.feedBonus(id)?' · +1 '+kind(id).unit:'';
  option('heart','Care check',farmlife.tip(id)+extra,()=>farmlife.visit(id))
 }
 function careLink(id){
  option('drop','Feed & water',(!watered()?'Fill troughs':rich()?'Troughs full · Grain served':'Troughs full · Mix grain')+(done(id)||!adult(id)?'':' · '+quality(id)+' goods'),()=>book('care'))
 }
 function play(id,practice){
  if(!adult(id)||!practice&&(!fed()||done(id)))return;
  const k=kind(id);
  if(k.family==='pig')return hunt(id,practice);
  classic.startBarn({milk:'cow',egg:'hen',wool:'sheep'}[k.unit],practice,id)
 }
 // Snout trails. Each turn narrows the search to neighbouring patches.
 function trailPrize(dug){return dug.length<=3?3:dug.length<=5?2:1}
 function hunt(id,trial){
  title('Truffle trail','pig');
  if(!trial&&farm.choreDay!==farm.day){farm.choreDay=farm.day;farm.rounds={}}
  const fresh=()=>({target:Math.floor(Math.random()*12),dug:[]});
  let t=trial?fresh():((farm.rounds??={})[id]??=fresh());
  // Older saves can already contain the winning dig after a failed write.
  let ended=t.dug.includes(t.target),paid=false;
  const rows=['top','middle','bottom'];
  const x=n=>n%4,y=n=>Math.floor(n/4);
  banner('pig',pals[id].name+' is sniffing…','Start on the '+rows[y(t.target)]+' row. '+(trial?'Practice':'Find it in 3 digs for a bonus!'));
  const clue=document.createElement('p');clue.className='snoutClue';content.append(clue);
  clue.setAttribute('role','status');
  const grid=document.createElement('div');grid.className='snoutGrid';content.append(grid);
  const cells=[];
  function redraw(){
   const last=t.dug.at(-1);
   const next=last==null?'Tap a patch of grass.':(x(last)===x(t.target)?'Same column':x(last)<x(t.target)?'Go right →':'← Go left')+' · '+(y(last)===y(t.target)?'Same row':y(last)<y(t.target)?'Go down ↓':'Go up ↑');
   const n=t.dug.length;
   clue.textContent=ended?'Found it!':next+' · '+(n<3?3-n+' bonus '+(n===2?'try':'tries')+' left':'Keep sniffing!');
   cells.forEach((b,i)=>{
    const dug=t.dug.includes(i),here=i===last;
    b.disabled=dug||ended;
    b.innerHTML=icon(dug?i===t.target?'truffle':'pawPrint':'sprout');
    b.setAttribute('aria-label',rows[y(i)]+' patch '+(x(i)+1)+(dug?i===t.target?' · Truffle':here?' · Last dig':' · Dug':''));
    b.classList.toggle('dug',dug);b.classList.toggle('lastDig',here);
    b.classList.toggle('sniff',last==null&&y(i)===y(t.target))
   })
  }
  function collect(){
   if(!ended||paid||!retry.isConnected)return;
   if(!trial&&farm.rounds?.[id]!==t)return animal(id);
   const stars=trailPrize(t.dug);
   const prize=trial?null:give(id,stars);
   if(!trial&&!prize){
    t=farm.rounds?.[id];
    if(!t)return animal(id);
    retry.hidden=false;clue.textContent=estate.retry();
    retry.focus();return
   }
   paid=true;retry.hidden=true;clue.textContent='Found it in '+t.dug.length+(t.dug.length===1?' dig!':' digs!');
   back.querySelector('span').textContent='★'.repeat(stars)+(prize?'  +'+prize.amount+' '+prize.name+' · +'+prize.xp+' XP':'  Practice complete');
   back.focus()
  }
  for(let i=0;i<12;i++){
   const b=document.createElement('button');b.type='button';
   cells.push(b);grid.append(b);
   b.onclick=()=>{
    if(ended||t.dug.includes(i)||!b.isConnected)return;
    t.dug.push(i);ended=i===t.target;redraw();
    if(ended)return collect();
    if(!trial){
     saveFarm();
     if(!canSave)clue.textContent+=' · Saving paused'
    }
   }
  }
  const retry=option('truffle','Retry save','Collect your truffle without another dig',collect);
  retry.hidden=!ended;
  const back=option('pig','Back to '+pals[id].name,trial?'Practice only':'Continue this trail later',()=>animal(id));
  redraw()
 }
 function pen(id){
  const group=pens()[id];if(!group.length)return market();
  if(group.length===1)return animal(group[0]);
  title(areaName[id],id);
  for(const i of group)option(breed(i),pals[i].name+' · '+label(i),summary(i),()=>animal(i));
  option('drop','Feed & water',watered()?'Troughs full':'Fill troughs',()=>book('care'));
  option('barn','My herd',space(),()=>book())
 }
 return {owns,ids,breed,kind,adult,trailPrize,cuddle,fillSupply,supplies,pens,yard,grade,yieldFor,morning,link,market,visit,book,animal,pen,
  arrive,free,waiting,hasYoung,checkup,careLink,watered,mood,choreText,space,give,substitutes,useFood,adults,quality}
})();
