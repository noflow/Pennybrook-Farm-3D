'use strict';
// Heirlooms share a crop family, not a new index. One keepsake fruit also
// goes in the bag when picked by hand. Never send it to a grain trailer.
const seedKeepers=(()=>{
 const {page,shelf}=valleyBook;
 const log=()=>farm.heirlooms||{};
 const data=()=>farm.heirlooms??={};
 const plants=[
  [0,'Moon carrot',0xb687ec,24,()=>chapter()>=2,'Fix the garden fence'],
  [1,'Honeydrop tomato',0xffc438,34,()=>!!log().picked?.[0],'Pick a Moon carrot by hand'],
  [5,'Star pumpkin',0x7fccdf,49,()=>log().giants||Object.values(farm.townFair?.giants||{}).some(n=>n>0),'Grow and pick a giant'],
  [3,'Pearl radish',0xffeba0,38,()=>farm.beaconBook?.garden,'Restore the island garden'],
  [6,'Crown cabbage',0xbe7bd5,56,()=>farm.lostVale?.orchard,'Find the Lost Valley orchard']
 ].map(([id,name,hue,price,earned,clue])=>({id,name,hue,price,earned,clue,icon:seeds[id].icon}));
 // Keep late discoveries hidden until there is a route to reach them.
 const unlocked=p=>chapter()>=2&&(p.earned()||log().packed?.[p.id]);
 const visible=()=>plants.filter(p=>p.id!==6||farm.lostVale?.orchard);
 for(const {name,icon,price} of plants)extras[name]={icon,price};
 const item=b=>b?.heirloom?plants.find(p=>p.id===b.id):null;
 const name=b=>item(b)?.name||seeds[b.id].name;
 const packet=id=>log().pouch?.[id]||0;
 const packets=()=>chapter()>=2&&log().pouch?visible().filter(p=>packet(p.id)>0):[];
 const any=()=>farm.stock.some(Boolean)||!!packets().length;
 const eligible=p=>unlocked(p)&&!packet(p.id)&&log().packed?.[p.id]!==Math.ceil(farm.day/7);
 const giantDay=b=>b?.wet&&!ready(b)&&b.nursed!==farm.day&&!(b.sizeCare>=2)&&fairgrounds.vegetable(b.id);
 const count=()=>visible().filter(p=>log().picked?.[p.id]).length;
 function collect(b,manual){
  const p=item(b),giant=b.sizeCare>=2;
  if(giant)data().giants=(log().giants||0)+1; // lifetime count, even after selling
  if(!p||!manual)return '';
  pack(p.name);
  const d=data();(d.picked??={})[b.id]=(d.picked[b.id]||0)+1;
  if(giant)(d.stars??={})[b.id]=true;
  return p.name
 }
 function seedsBack(id){
  const d=data();(d.pouch??={})[id]=packet(id)+1
 }
 function inGarden(i){
  return i>=0&&i<openBeds()&&!farm.beds[i]&&!room&&!voyage&&dist(pos,plots[i])<3.6
 }
 function sow(i,id){
  if(!inGarden(i)||!packet(id)||chapter()<2)return false;
  // The standard sow operation applies rotation, varieties and irrigation.
  farm.stock[id]++;
  if(!machinery.sow(i,id)){farm.stock[id]--;return false}
  farm.beds[i].heirloom=true;
  data().pouch[id]--;return true
 }
 function choose(i){
  if(chapter()<2||!inGarden(i))return;
  for(const p of visible())if(packet(p.id))option(p.icon,'Plant '+p.name,'Rare seed · '+husbandry.nights(p.id)+' watered nights',()=>plant(i,p.id,true))
 }
 function walk(i){
  if(voyage)return;
  closePanel();if(room)leaveRoom();travel(plots[i],true)
 }
 function findBed(){
  if(voyage||machinery.active||greenroads.driving||requiredSleep||!openBeds())return;
  const i=farm.beds.slice(0,openBeds()).findIndex(b=>!b);
  if(i>=0)option('sprout','Find an empty plot','Walk to plot '+(i+1)+' and choose a seed',()=>walk(i));
  else option('basket','Check my crops','All beds are planted',()=>growing.garden())
 }
 function care(i,again){
  const b=farm.beds[i];
  if(chapter()<2||!b||!fairgrounds.vegetable(b.id)||ready(b))return;
  const full=b.sizeCare>=2,today=b.nursed===farm.day;
  const take=option('heart',full?'Giant in training ✓ · Plot '+(i+1):today?'Tended today ✓ · Plot '+(i+1):'Grow a giant · Plot '+(i+1),
   name(b)+' · '+(full?'Pick when ripe':!b.wet?'Water it first':(b.sizeCare||0)+' / 2 care days'),()=>{
    if(!take.isConnected||farm.beds[i]!==b||!giantDay(b))return;
    const ok=estate.saveChange(()=>{b.nursed=farm.day;b.sizeCare=(b.sizeCare||0)+1;return true});
    if(ok){drawBed(i);celebrate(plots[i],.91,'heart')}
    again(ok?b.sizeCare===2?'Giant! Pick it when it ripens.':'Great care! Come back tomorrow.':estate.retry())
   },!giantDay(b))
 }
 function book(msg=''){
  page('Seed keepers','sprout',()=>shelf('farm'),msg);
  note('Grandma’s seed box · '+count()+' / '+visible().length+' rare harvests · '+(log().giants||0)+' giants');
  note('Take one packet of each unlocked seed per season. Plant in an empty garden bed. Pick by hand for a rare sample to sell or show.');
  if(packets().length)findBed();
  option('heart','Giant club','Two extra care days · Any garden vegetable',()=>club());
  for(const p of visible()){
   const id=p.id,howMany=log().picked?.[id]||0;
   const text=packet(id)?'Seed ready · '+packet(id):!unlocked(p)?p.clue:eligible(p)?'Collect your seed':'More next season';
   const take=option(p.icon,p.name+(log().stars?.[id]?' ★':howMany?' ✓':''),text+(howMany?' · Picked '+howMany:''),()=>{
    if(!take.isConnected||!eligible(p))return;
    const ok=estate.saveChange(()=>{
     (data().packed??={})[id]=Math.ceil(farm.day/7);seedsBack(id);return true
    });
    book(ok?p.name+' seed tucked away!':estate.retry())
   },!eligible(p))
  }
 }
 function club(msg=''){
  page('Giant club','heart',()=>book(),msg);
  note('Water a vegetable and tend it here on two days. The golden marker means it’s growing into a giant. Pick it by hand to enter the county fair.');
  let n=0;
  farm.beds.forEach((b,i)=>{
   if(!b||i>=openBeds()||!fairgrounds.vegetable(b.id))return;
   n++;
   if(ready(b)||!b.wet)option(seeds[b.id].icon,(ready(b)?'Pick ':'Water ')+name(b),'Walk to plot '+(i+1),()=>walk(i));
   else care(i,club)
  });
  if(!n)option('sprout','Plant a vegetable','Try carrots, tomatoes or pumpkins',()=>goTo('garden'));
  if(log().champion)note('Heaviest entry · '+log().champion.name+' · '+log().champion.kg+' kg');
  if(chapter()>=9)option('star','County fair','Take a vegetable to town',()=>goTo('showTent'))
 }
 function rareStock(name){return plants.find(p=>p.name===name)}
 function remember(name,kg){
  if(kg>(log().champion?.kg||0))data().champion={name,kg}
 }
 valleyBook.add('farm','sprout','Seed keepers',()=>count()+' rare crops · Giant club',()=>book(),()=>chapter()>=2&&!voyage,()=>visible().some(eligible));
 return {item,name,collect,choose,sow,seedsBack,care,book,club,rareStock,remember,packets,packet,any,findBed}
})();
