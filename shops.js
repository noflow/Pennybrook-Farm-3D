'use strict';
const offers={water:['can','Refill'],market:['coin','Sell'],home:['home','Enter'],barn:['barn','Enter'],
 seeds:['sprout','Enter'],produce:['basket','Enter'],tools:['can','Enter'],bed:['moon','Sleep'],
 wardrobe:['hat','Dress'],exit:['exit','Exit'],feed:['heart','Feed']};
function townOffer(s){
 if(s.kind==='friend'||s.kind==='keeper'){
  if(!farm.friends[s.index])return ['talk','Meet'];
  if(s.kind==='keeper')return [roomType(room.id).icon,room.id==='produce'?'Sell':'Shop'];
  return ['talk','Talk']
 }
 if(s.kind==='feed')return ['heart','Care'];
 if(s.livestock)return s.away?['barn','Barn']:[s.kind,'Visit'];
 return offers[s.kind]||['compass','Guide']
}
const who=i=>farm.friends[i]?villagers[i].name:'New neighbour';
const stockText=()=>seeds.map((s,i)=>farm.stock[i]+' '+s.name.toLowerCase()).join('  ·  ');
const countGoods=()=>farm.goods.reduce((a,b)=>a+b,0)+farm.pals.cow.count+farm.pals.hen.count;
function goTo(kind){
 closePanel();
 if(room?.id===kind)return travel(places.find(s=>s.kind===(roomType(kind)?'keeper':kind==='home'?'bed':'feed')),true);
 if(room)leaveRoom();
 if(kind==='square')return travel(townCentre,true);
 if(kind==='farm')return travel({x:farmX,z:4.95},true);
 if(kind==='garden')return travel(plots[Math.max(0,farm.beds.indexOf(null))],true);
 travel(typeof kind==='number'?places.find(s=>s.kind==='friend'&&s.index===kind):places.find(s=>s.kind===kind),true)
}
function travelHud(){
 const name=room?'Exit':inTown()?'Farm':'Town';
 updateText('#town',icon(room?'exit':inTown()?'home':'town')+name);
 $('#town').setAttribute('aria-label',name);
 const heading=room?roomTitle(room.id):inTown()?'Pennybrook Square':'';
 $('#where').hidden=!heading;
 if(heading)updateText('#where',heading)
}
$('#town').onclick=()=>{if(room)leaveRoom();else goTo(inTown()?'farm':'square')};
// Jump on contact so the other thumb can keep steering.
$('#jump').onpointerdown=e=>{if(e.button===0){e.preventDefault();jump()}};
$('#jump').onclick=e=>{if(e.detail===0)jump()};
function townPanel(){
 dialog('Town guide','town');
 note('Pick a place to walk there. You’ve met '+Object.keys(farm.friends).length+' of 5 neighbours.');
 for(const d of shops)option(d.icon,d.title,(farm.friends[d.keeper]?who(d.keeper)+'  ·  ':'')+({seeds:'Buy seeds',produce:'Sell crops, milk and eggs',tools:'Upgrade gear and buy boots'})[d.id],()=>goTo(d.id));
 for(const i of [0,1]){
  const f=farm.friends[i],name=who(i);
  option(f?.gifted?'heart':'talk',name,f?(f.gifted?'Visit your friend':'Bring 1 '+seeds[i].name.toLowerCase()):i?'Beside the east bench':'By the flower beds',()=>goTo(i))
 }
 option('home','Walk home','Follow the path across the bridge',()=>goTo('farm'))
}
function seedPanel(i){
 dialog('Choose a seed','sprout');
 seeds.forEach(({icon,name,days},id)=>option(icon,name+'  × '+farm.stock[id],days+' watered nights',()=>plant(i,id),!farm.stock[id]));
 option('town','Walk to Clover Seeds','Buy more seeds in town',()=>goTo('seeds'))
}
function bagPanel(){
 dialog('Farm bag','bag');
 note('Seeds  ·  '+stockText());
 note('Harvest  ·  '+(items()||'Your basket is empty.'));
 option('town','Town guide','Shops and neighbours  ·  '+Object.keys(farm.friends).length+' of 5 met',townPanel);
 option('basket','Harvest Market','Walk to town  ·  Sell for '+(value()+countGoods()*3)+' coins',()=>goTo('produce'));
 option('sprout','Walk to the garden',farm.harvest+' crops harvested',()=>goTo('garden'));
 option('barn','Visit the barn',farm.feed===farm.day?'Milking and egg gathering':'Feed the cow and hen',()=>goTo('barn'));
 option('dog','My animals',farm.pals.dog.name+' and friends  ·  '+careCount()+' of 2 chores done',()=>carePanel(true));
 note(farm.coins+' coins  ·  '+['Small can','Large can','Irrigation'][farm.level]+(farm.boots?'  ·  Trail boots':''))
}
function talk(id){
 const v=villagers[id],first=!farm.friends[id],shop=id>=2;
 if(first){farm.friends[id]={day:farm.day,gifted:false};saveFarm()}
 const f=farm.friends[id];
 if(shop&&!first)return openShop(id);
 dialog(first?'Meet '+v.name:v.name,'talk');
 note(f.gifted?v.again:v.line);
 if(shop){
  const d=shops[id-2];option(d.icon,'Visit '+d.title,'Browse the counter',()=>openShop(id));return
 }
 if(!f.gifted){
  const item=seeds[v.gift],has=farm.goods[v.gift]>0;
  option(item.icon,'Give 1 '+item.name.toLowerCase(),has?'A thank-you gift awaits!':'Grow one on your farm',()=>{
   if(f.gifted||farm.goods[v.gift]<1)return;
   farm.goods[v.gift]--;f.gifted=true;farm.coins+=18;farm.stock[2]+=2;saveFarm();
   dialog(v.name,'heart');note('Thank you! Here are 18 coins and two corn seeds for your garden.');
   option('heart','See you soon!','',closePanel)
  },!has)
 }
 option('heart','See you later','Met on day '+f.day,closePanel)
}
function openShop(id){
 if(id===2)return supplyPanel();
 if(id===3)return marketPanel(true);
 if(id===4)return toolsPanel()
}
function supplyPanel(status=''){
 dialog('Clover Seeds','sprout');
 note('Hazel  ·  '+farm.coins+' coins'+(status?'  ·  '+status:''));
 seeds.forEach((s,i)=>{
  const free=i===0&&farm.coins===0&&!farm.stock.some(Boolean),cost=free?0:s.cost;
  option(s.icon,s.name+'  ·  '+(free?'Gift':cost+' coin'+(cost===1?'':'s')),farm.stock[i]+' in bag  ·  '+s.days+' watered nights',()=>{
   if(farm.coins<cost)return;
   farm.coins-=cost;farm.stock[i]++;saveFarm();supplyPanel('+1 '+s.name.toLowerCase()+' seed')
  },farm.coins<cost)
 });
 option('home','Walk home','Return to the farm',()=>goTo('farm'))
}
function marketPanel(town=false,status=''){
 dialog(town?'Harvest Market':'Farm stand','basket');
 const bonus=town?3:0,total=value()+countGoods()*bonus;
 note((town?'Rosie  ·  ':'')+farm.coins+' coins'+(status?'  ·  '+status:''));
 function sell(i){
  const amount=i<0?value()+countGoods()*bonus:seeds[i].price+bonus;
  if(!amount||(i>=0&&!farm.goods[i]))return;
  if(i<0){farm.goods.fill(0);for(const id of produce)farm.pals[id].count=0}
  else farm.goods[i]--;
  farm.coins+=amount;saveFarm();marketPanel(town,'Earned '+amount+' coins')
 }
 option('coin',total?'Sell all  ·  '+total+' coins':'Your basket is empty',total?items():'Bring ripe crops, milk or eggs to sell.',()=>sell(-1),!total);
 for(const id of produce){
  const p=farm.pals[id],type=animalTypes[id],price=type.price+bonus;
  if(p.count)option(type.product,id==='cow'?'Sell 1 jug of milk':'Sell 1 egg',price+' coins  ·  '+p.count+' in bag',()=>{
   if(!p.count)return;
   p.count--;farm.coins+=price;saveFarm();marketPanel(town,'Earned '+price+' coins')
  })
 }
 if(town){
  seeds.forEach((s,i)=>{if(farm.goods[i])option(s.icon,'Sell 1 '+s.name.toLowerCase(),(s.price+bonus)+' coins  ·  '+farm.goods[i]+' in bag',()=>sell(i))});
  note('Prices include a 3 coin town bonus for every crop, jug of milk or egg.');
  option('exit','Back to the square','',()=>{closePanel();leaveRoom()})
 }else{
  option('town','Walk to Harvest Market','Earn 3 extra coins per item in town',()=>goTo('produce'));
  option('can','Walk to Copper Tools','Buy equipment in town',()=>goTo('tools'))
 }
}
function toolsPanel(status=''){
 dialog('Copper Tools','can');
 note('Gus  ·  '+farm.coins+' coins'+(status?'  ·  '+status:''));
 const cost=farm.level?150:60;
 if(farm.level<2)option('can',(farm.level?'Irrigation':'Large watering can')+'  ·  '+cost+' coins',farm.level?'Water all plots automatically, every day.':'Holds eight pours per refill.',()=>{
  if(farm.coins<cost||farm.level===2)return;
  farm.coins-=cost;farm.level++;farm.water=capacity();
  if(farm.level===2)plots.forEach((s,i)=>{if(dry(farm.beds[i]))farm.beds[i].wet=true;drawBed(i)});
  saveFarm();toolsPanel('Upgrade installed!')
 },farm.coins<cost);
 else note('Irrigation installed. All plots water themselves.');
 if(!farm.boots)option('boot','Trail boots  ·  35 coins','Run faster and jump higher.',()=>{
  if(farm.boots||farm.coins<35)return;
  farm.boots=true;farm.coins-=35;saveFarm();toolsPanel('Boots equipped!')
 },farm.coins<35);
 else note('Trail boots equipped.');
 option('exit','Back to the square','',()=>{closePanel();leaveRoom()})
}
