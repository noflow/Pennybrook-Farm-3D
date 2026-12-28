'use strict';
// Each level has five dependable seams and one daily find. Keep the six
// original ore IDs so an older save cannot collect the same seam twice.
const minerals={
 copper:  {name:'Copper',tier:0,color:0xff8747},
 quartz:  {name:'Quartz',tier:0,color:0xffc5d6,price:3,gem:true},
 iron:    {name:'Iron',tier:1,color:0xaecee2},
 silver:  {name:'Silver',tier:0,color:0xe9f9ff,price:5},
 amethyst:{name:'Amethyst',tier:1,color:0xbb72ff,price:8,gem:true},
 gold:    {name:'Gold',tier:2,color:0xffbd20},
 ruby:    {name:'Ruby',tier:2,color:0xff355d,price:12,gem:true},
 emerald: {name:'Emerald',tier:2,color:0x1be391,price:15,gem:true},
 platinum:{name:'Platinum',tier:3,color:0x93b1ff,price:11},
 sapphire:{name:'Sapphire',tier:3,color:0x348eff,price:18,gem:true},
 diamond: {name:'Diamond',tier:3,color:0x81faff,price:25,gem:true},
 starstone:{name:'Starstone',tier:3,color:0xff80eb,price:42,gem:true}
};
const mineFloors=[
 {name:'Copper Cross',tier:0,seams:['copper','copper','iron','iron','quartz'],daily:['copper','quartz','quartz'],
  rock:0x714d46,ground:0x865e51,tint:0xffb063,sky:0x2e1e30},
 {name:'Moss Hollow',tier:0,seams:['quartz','copper','quartz','silver','iron'],daily:['quartz','iron','copper'],
  rock:0x36645b,ground:0x526058,tint:0x8ff083,sky:0x112d32},
 {name:'Violet Grotto',tier:1,seams:['iron','silver','iron','amethyst','silver'],daily:['amethyst','silver','amethyst'],
  rock:0x635085,ground:0x655279,tint:0xd898ff,sky:0x201837},
 {name:'Ember Vault',tier:2,seams:['gold','ruby','gold','silver','emerald'],daily:['gold','ruby','emerald'],
  rock:0x663849,ground:0x734453,tint:0xff7547,sky:0x311829},
 {name:'Frostfall',tier:3,seams:['sapphire','platinum','gold','emerald','platinum'],daily:['platinum','sapphire','emerald'],
  rock:0x315985,ground:0x496888,tint:0x56d9ff,sky:0x122040},
 {name:'Starfall Heart',tier:3,seams:['diamond','sapphire','platinum','emerald','sapphire'],daily:['diamond','starstone','sapphire'],
  rock:0x3a3578,ground:0x4d477c,tint:0xff8bec,sky:0x130e32}
];
const firstMineVisit=!craft.mining;
const mining=craft.mining??={level:0,deepest:0,cleared:[],found:{}};
const isFloor=n=>Number.isInteger(n)&&!!mineFloors[n];
if(!isFloor(mining.deepest))mining.deepest=0;
while(mining.deepest>0&&craft.pickaxe<mineFloors[mining.deepest].tier)mining.deepest--;
if(!isFloor(mining.level)||mining.level>mining.deepest||farm.room!=='mine')mining.level=0;
mining.cleared??=[];mining.found??={};
const mineKeys=Object.keys(minerals),treasures=mineKeys.filter(k=>minerals[k].price);
const knownMinerals=()=>mineKeys.filter(k=>mining.found[k]).length;
const mineNeeds=2;
// Credit the day's work when loading a farm from the original one-room mine.
if(firstMineVisit){
 const old=['copper0','copper1','iron0','iron1','gold0','gold1'].filter(key=>picked({key}));
 for(const key of old)mining.found[key.slice(0,-1)]=true;
 if(old.length)mining.cleared[0]=Math.min(mineNeeds,old.length)
}
function veinKey(level,i){
 const old=[['copper0','copper1','iron0','iron1'],[],[],['gold0',null,'gold1']];
 return old[level]?.[i]||'seam:'+level+':'+i
}
function strata(level){
 const {seams,daily}=mineFloors[level];
 return [...seams,daily[(farm.day+level)%daily.length]]
}
function floorsFor(k){
 const result=[];
 mineFloors.forEach((f,n)=>{if(f.seams.includes(k)||f.daily.includes(k))result.push(n)});
 return result
}
function seamsAt(n,k){
 return strata(n).map((mat,i)=>({key:veinKey(n,i),mat})).filter(s=>(!k||s.mat===k)&&!picked(s))
}
function nextFloorReady(n){
 return n===mining.deepest+1&&isFloor(n)&&craft.pickaxe>=mineFloors[n].tier&&(mining.cleared[n-1]||0)>=mineNeeds
}
function floorOpen(n){return isFloor(n)&&(n<=mining.deepest||nextFloorReady(n))}
function mineHint(n){
 if(n>mining.deepest+1)return 'Reach level '+n+' first';
 const missing=mineNeeds-(mining.cleared[n-1]||0);
 if(missing>0)return 'Mine '+missing+' more '+(missing===1?'seam':'seams')+' on level '+n;
 return 'Make '+(mineFloors[n].tier===2?'an ':'a ')+ranks[mineFloors[n].tier].toLowerCase()+' pickaxe'
}
function mineProgress(s){
 const n=s.level,first=!mining.found[s.mat],before=nextFloorReady(n+1);
 mining.found[s.mat]=true;
 mining.cleared[n]=Math.min(mineNeeds,(mining.cleared[n]||0)+1);
 if(!before&&nextFloorReady(n+1))return '  ·  Level '+(n+2)+' open!';
 if(first)return knownMinerals()===mineKeys.length?'  ·  Collection complete!':'  ·  New discovery!';
 if(n===mining.deepest&&mineFloors[n+1]&&!floorOpen(n+1))return '  ·  '+mineHint(n+1);
 return '  ·  '+owned(s.mat)+' in bag'
}
art.mineLift='<rect x="4" y="3" width="24" height="26" rx="4" fill="#92542f"/><rect x="7" y="6" width="18" height="20" rx="2" fill="#28415c"/><path stroke="#ffdb75" stroke-width="3" d="m11 13 5-5 5 5m-10 6 5 5 5-5"/>';
art.mineLock='<path stroke="#603d2c" stroke-width="4" d="M9 15V9a7 7 0 0114 0v6"/><rect x="4" y="13" width="24" height="16" fill="#ffc854" rx="4"/><path stroke-width="4" d="M16 19v4"/>';
art.starstone='<path fill="#ff83e5" d="M16 2l4.4 9.1L30 12.5l-7 6.8 1.7 10-8.7-4.7-8.7 4.7 1.7-10-7-6.8 9.6-1.4Z"/><path fill="#fff6c7" stroke="none" d="m16 8 2.1 6.1 5.8.7-4.9 3 1 5-4-3.3-4 3.3 1-5-4.9-3 5.8-.7Z"/>';
for(const [k,m] of Object.entries(minerals)){
 const c='#'+m.color.toString(16).padStart(6,'0');
 if(!art[k])art[k]=m.gem?
  '<path fill="'+c+'" d="M2 13 9 5h14l7 8-14 16Z"/><path stroke-width="1.5" d="M3 13h26M16 28l-6-15 6-8 6 8Z"/><path stroke="white" d="M7 11l3-3h3"/>':
  '<path fill="'+c+'" d="m2 18 5-9 9 1 5-5 8 8 1 10-8 5H9Z"/><path stroke="#fff" d="m8 14 4-1m7-1 3-2 3 4"/><path d="M4 21l10 2 6-6 9 3"/>';
 if(owned(k)>0)mining.found[k]=true;
 resources[k]=[m.name,'Starfall Mine  ·  Level '+(floorsFor(k)[0]+1),'pickaxe',m.tier]
}
// Lift travel switches the active collision map, seams, pins and lighting together.
function rideLift(n){
 if(room?.id!=='mine'||!floorOpen(n)||requiredSleep)return;
 closePanel();if(n===mining.level)return;
 const down=n>mining.level;
 mining.level=n;mining.deepest=Math.max(mining.deepest,n);
 selectRoom('mine');warp(0,1.82,pi,0);mineClose=0;
 hero.animate(0,clock,0,false,{});light();view(1);markers();refresh(active,clock);saveFarm();
 if(!quietMotion.matches)canvas.animate([{filter:'brightness(.23)',transform:'scale(1.09) translateY('+(down?4:-4)+'%)'},{filter:'brightness(1)',transform:'none'}],{duration:390,easing:'ease-out'});
 tell('Level '+(n+1)+'  ·  '+mineFloors[n].name,'mineLift')
}
function visitLevel(n){
 if(!floorOpen(n))return;
 if(room?.id==='mine')return rideLift(n);
 closePanel();
 if(room)leaveRoom();
 travel({...doors.mine,homeTask:{mineLevel:n}},true)
}
function mineDestination(k){
 const here=room?.id==='mine'?mining.level:-1;
 const possible=floorsFor(k).filter(n=>floorOpen(n)&&seamsAt(n,k).length);
 return possible.includes(here)?here:possible[0]
}
function findMineral(k){
 if(needsPick(k))return recipePage('pickaxe');
 const n=mineDestination(k);
 if(n===undefined)return mineralPage(k);
 if(room?.id!=='mine')return visitLevel(n);
 if(n!==mining.level)rideLift(n);
 const s=nextResource(k);
 if(s){closePanel();travel(s,true)}
}
function mineralPage(k,back=false){
 const m=minerals[k],levels=floorsFor(k),n=mineDestination(k),first=levels[0];
 dialog(m.name,k,'kit');
 note((mining.found[k]?'Discovered':'Still to find')+'  ·  '+owned(k)+' in bag  ·  '+(m.price?m.price+' coins each':'Crafting ore'));
 note((levels.length===1?'Level ':'Levels ')+levels.map(i=>i+1).join(', ')+'  ·  '+ranks[m.tier]+' pickaxe or better');
 if(needsPick(k)){
  option('pickaxe','Upgrade pickaxe','See the workbench recipe',()=>recipePage('pickaxe'))
 }else if(n!=null){
  const outside=room?.id!=='mine';
  option('mine',outside?'Enter Starfall Mine':'Find '+m.name.toLowerCase(),'Level '+(n+1)+'  ·  '+mineFloors[n].name+'  ·  '+seamsAt(n,k).length+' left',()=>findMineral(k))
 }else if(!floorOpen(first))note(mineHint(first)+'.');
 else if(k==='starstone'){
  const wait=[1,2,3].find(d=>(farm.day+d+5)%3===1);
  note('The pink starstone will sparkle on level 6 on day '+(farm.day+wait)+'.')
 }else note('All available seams are empty. Sleep to refresh them.');
 if(smelting[k])option('furnace','Smelt '+m.name.toLowerCase(),'Make '+m.name.toLowerCase()+' bars in your workshop',()=>furnacePage(k));
 if(m.price&&owned(k))option('coin','Mineral counter',room?.id==='produce'?'Sell one at a time':'Walk to Harvest Market',()=>room?.id==='produce'?mineralCounter():goTo('produce'));
 option('mineLift',room?.id==='mine'?'Mine lift':'Starfall Mine','See levels and today’s finds',minePanel);
 option('bag','Materials','Your tools and supplies',()=>craftBook());
 if(back)option('build','Projects','See your recipes',()=>craftBook('plans'))
}
function minePanel(){
 const here=room?.id==='mine'?mining.level:-1;
 dialog(here<0?'Starfall Mine':'Mine lift','mineLift','minePanel');
 const banner=document.createElement('div');banner.className='caveBanner';
 banner.innerHTML=icon('pickaxe')+'<span>'+kitName('pickaxe')+'<small>Day '+farm.day+' · Seams refill overnight</small></span><b>'+knownMinerals()+' / '+mineKeys.length+icon('diamond')+'</b>';
 content.append(banner);
 if(here<0)option('mine','Enter Starfall Mine','Walk to the mountain north of West Orchard',()=>goTo('mine'));
 if(here>=0)option('fish','Underground lake','Follow the tunnel to the glowing fish',()=>brook.journal(1));
 const next=mining.deepest+1;
 if(next<mineFloors.length){
  if(nextFloorReady(next))note('Level '+(next+1)+' is ready! '+(here<0?'Tap its name to travel.':'Tap its name to go down.'));
  else if(craft.pickaxe<mineFloors[next].tier&&(mining.cleared[next-1]||0)>=mineNeeds)
   option('pickaxe',mineHint(next),'Open level '+(next+1)+' with a workshop upgrade',()=>recipePage('pickaxe'));
  else note(mineHint(next)+' to open level '+(next+1)+'.')
 }else note('Deepest level reached! '+(strata(5).includes('starstone')?'It’s a starstone day.':'Starstone appears every third day.'));
 const stops=document.createElement('div');stops.className='liftStops';content.append(stops);
 for(const [n,f] of mineFloors.entries()){
  const row=document.createElement('button'),open=floorOpen(n),current=n===here;
  const kinds=[...new Set(strata(n))],left=seamsAt(n).length;
  const label=current?'Here':!open?mineHint(n):here<0?'Open':n>here?'Down':'Up';
  row.style.setProperty('--stone','#'+f.tint.toString(16).padStart(6,'0'));
  row.className=current?'current':open?'open':'sealed';
  row.innerHTML='<b>'+(n+1)+'</b><span>'+f.name+'<small>'+(open?left+(left===1?' seam left  ·  ':' seams left  ·  ')+ranks[f.tier]+' pickaxe':label)+'</small></span><i>'+kinds.map(icon).join('')+'</i>'+(open&&here>=0?'<em>'+label+'</em>':open?'':icon('mineLock'));
  row.setAttribute('aria-label','Level '+(n+1)+' '+f.name+' · '+label+' · '+kinds.map(k=>minerals[k].name).join(', '));
  row.disabled=current||!open;
  row.onclick=()=>visitLevel(n);stops.append(row)
 }
 crystalCart.link();
 option('diamond','Mineral collection',knownMinerals()+' of '+mineKeys.length+' discovered  ·  Tap a stone to find it',mineralBook);
 if(here>=0)option('exit','Back to the surface','Return to the mountain trail',()=>{closePanel();leaveRoom()})
}
function mineralBook(){
 dialog('Mineral collection','diamond','kit');
 note(knownMinerals()+' of '+mineKeys.length+' found  ·  Tap a stone for its location.');
 const cards=document.createElement('div');cards.className='supplies specimens';content.append(cards);
 for(const k of mineKeys){
  const card=document.createElement('button');
  card.className=mining.found[k]?'found':'unseen';
  card.innerHTML=icon(k)+'<b>'+minerals[k].name+'</b><strong>'+(mining.found[k]?owned(k):'?')+'</strong>';
  card.onclick=()=>mineralPage(k);cards.append(card)
 }
 option('mineLift',room?.id==='mine'?'Mine lift':'Starfall Mine','See all six levels',minePanel);
 option('coin','Mineral counter','Sell treasures separately at Harvest Market',()=>room?.id==='produce'?mineralCounter():goTo('produce'))
}
function mineralCounter(status=''){
 if(room?.id!=='produce')return goTo('produce');
 dialog('Mineral counter','diamond','kit');
 note(farm.coins+' coins'+(status?'  ·  '+status:'  ·  Sell one at a time. Your collection keeps every discovery.'));
 const stock=treasures.filter(k=>owned(k));
 if(!stock.length)note('Bring gems, silver or platinum from Starfall Mine. Smelt the other ores into bars at the workshop.');
 for(const k of stock){
  const {name,price}=minerals[k];
  option(k,'Sell 1 '+name.toLowerCase(),price+' coins  ·  '+owned(k)+' in bag',()=>{
   if(room?.id!=='produce'||!owned(k))return;
   craft.bag[k]--;farm.coins+=price;saveFarm();mineralCounter('Sold '+name.toLowerCase()+' for '+price+' coins')
  })
 }
 option('diamond','Mineral collection','View every find',mineralBook);
 option('basket','Harvest Market','Sell your harvest',()=>marketPanel())
}
$('#mineLift').onclick=minePanel;
