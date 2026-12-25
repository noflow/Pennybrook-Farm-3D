'use strict';
Object.assign(art,{
 fish:'<path fill="#5ed0cd" d="M9 15Q18 1 31 15 21 32 9 18l-7 6V8Z"/><path fill="#48a2c0" d="m13 10 6-7 5 6M12 16l7 5-5 1Z"/><circle cx="24" cy="14" r="1.5" fill="#34384d"/>',
 apple:'<path fill="#e85836" d="M16 10C-1 2 0 31 14 29l3-1C30 34 35 1 16 10Z"/><path fill="#75c351" d="M16 9 14 2m2 7q0-7 10-7-2 9-10 7Z"/><path d="M9 14 7 18" stroke="white"/>'
});
const fishTypes=[
 ['Silver minnow',6],['Rainbow trout',12],['Bluegill',9],['Copper carp',14],['Ice perch',16],
 ['Sunrise dace',11],['Moonfin',16],['Rain loach',17],['Snow char',20],['Thunder pike',22],
 ['Crown koi',46],['Sunscale',48],['Ember sturgeon',51],['Frost monarch',55]
];
const rodNames=['Willow rod','Maple rod','Star rod'];
const extras={};
for(const [name,price] of fishTypes)extras[name]={price,icon:'fish'};
farm.crate??={};farm.catches??={};farm.rod??=0;farm.casts??=0;farm.reelDay??=0;
const packed=()=>Object.keys(extras).filter(n=>farm.crate[n]>0);
const extraCount=()=>packed().reduce((n,key)=>n+farm.crate[key],0);
const extraValue=()=>packed().reduce((n,key)=>n+farm.crate[key]*extras[key].price,0);
function pack(name,n=1){farm.crate[name]=(farm.crate[name]||0)+n}
function gearOption(){
 if(farm.rod>=2)return note('Star rod equipped. Watch for legendary fish!');
 const price=farm.rod?145:65;
 option('fish',rodNames[farm.rod+1]+'  ·  '+price+' coins',farm.rod?'Reel in legends and keep up to 6 fish a day':'Wider catch zone and 5 fish a day',()=>{
  if(farm.coins<price||farm.rod===2)return;
  farm.coins-=price;farm.rod++;saveFarm();toolsPanel('New rod equipped!')
 },farm.coins<price)
}
function fishingPier(){
 const x=riverX(4.56)-2.66,z=4.56;
 const p=group(scene,x,0,z);
 for(let j=-3;j<=3;j++)box(p,j%2?honey:0xe4a860,.488,.057,.238*j,2.319,.121,.226);
 for(let j of [-1,1])tube(p,timber,1.44,.214,.753*j,.078,.086,.43);
 const pole=group(p,0,.096,-.575);
 tube(pole,0x558d98,0,.267,0,.259,.18,.51);tube(pole,cream,0,.531,0,.277,.26,.046);
 rod(pole,timber,[0,.27,0],[.827,2.3,0],.046,7,.017);
 rod(pole,white,[.827,2.3,0],[.827,1.19,0],.013);
 oval(pole,0xff482f,.827,1.19,0,.162,.216,.166);
 bake(p);
 spot('fish',x-.289,z,1.66,1.18)
}
function catchLimit(){return 4+farm.rod-(farm.reelDay===farm.day?farm.casts:0)}
function fishPool(){
 const s=seasonIndex(),w=forecast(farm.day);
 const ids=[0,s+1,s+1];
 if(farm.minutes<600)ids.push(5,5);
 if(farm.minutes>=1080)ids.push(6,6);
 if(w)ids.push([0,7,9,8][w],[0,7,9,8][w]);
 if(farm.rod===2&&(w||farm.minutes>=1080||farm.minutes<600))ids.push(10+s,10+s);
 return ids
}
function earnSkill(xp){
 const before=Math.floor(farm.skillXP/100);
 farm.skillXP+=xp;
 const leveled=Math.floor(farm.skillXP/100)>before;
 if(leveled)farm.coins+=10;
 return leveled
}
function skillNote(){
 const xp=farm.skillXP;
 note('Farm skills  ·  Level '+(1+Math.floor(xp/100))+'  ·  '+xp%100+'/100 XP  ·  10 coins per level');
 option('heart',farm.gentle?'Gentle pace  ✓':'Standard pace',farm.gentle?'Switch to regular timing':'Try slower timing and longer egg reveals',()=>{
  farm.gentle=!farm.gentle;saveFarm();
  if(['Willow Bend','Lily Lake','Pearl Pier'].includes($('#title').textContent))fishPanel();else carePanel(room?.id!=='barn')
 })
}
function fishCount(){
 return classic.ids.filter(id=>farm.catches[classic.fish[id].name]).length+' of '+classic.ids.length+' species caught'
}
function fishBook(ocean=onOceanPier()){
 dialog('Fish journal','fish');
 note(fishCount()+'  ·  '+dateOf(farm.day)+'  ·  '+formatTime());
 option(ocean?'fish':'seaRod',ocean?'Freshwater fish':'Ocean fish  ·  '+seaCount()+' / 12',ocean?'View the river and lake journal':'Pearl Pier  ·  Includes the Megalodon',()=>fishBook(!ocean));
 if(ocean){
  option('seaRod',onOceanPier()?'Fish from Pearl Pier':'Walk to Pearl Pier','Shell Beach  ·  South of Honey Meadow',()=>onOceanPier()?fishPanel():goTo('pier'));
  note('Green casts improve your chances of rare fish. The Megalodon needs the Star rod and three different ocean catches. Try The Trench after 7 PM.')
 }else option('fish','Walk to Willow Bend','Downstream from the water landing',()=>goTo('fish'));
 note('Legends need a green cast. Each legend can be caught once a year. Copper Tools sells rod upgrades.');
 const list=document.createElement('div');list.className='fishCards';
 for(const id of classic.ids){
  const f=classic.fish[id],n=farm.catches[f.name]||0,best=farm.fishBest[id];
  if(!!f.ocean!==ocean)continue;
  const here=f.spot==null?'':classic.spots[f.spot]+' · ';
  const active=classic.spots.some((_,i)=>classic.available(id,i));
  const row=document.createElement('article');
  row.innerHTML='<img alt="" style="'+(n&&f.tint?'filter:'+f.tint:'')+'" src="'+valleyArt[id][2]+'"><div><b>'+(f.legend?'★ ':f.rare?'Rare · ':'')+f.name+'</b><small>'+here+f.where+'</small><small>'+(n?n+' caught'+(best?' · Best '+best+' cm':''):'Undiscovered')+(active?' · Biting now':'')+'</small></div>';
  if(!n)row.className='unknown';list.append(row)
 }
 content.append(list)
}
function fishingPlace(){return onOceanPier()?'Pearl Pier':!room&&dist(pos,landmarks[3])<4?'Lily Lake':'Willow Bend'}
function fishPanel(){
 dialog(fishingPlace(),'fish');
 const remaining=catchLimit(),ocean=onOceanPier();
 note(rodNames[farm.rod]+'  ·  '+dateOf(farm.day)+'  ·  '+skies[forecast(farm.day)]+'  ·  '+formatTime());
 note(remaining?remaining+' catches left. Cast in green, hook at the bite, then reel in short bursts. Release before the line turns red!':'That’s your catch for today. Come back tomorrow!');
 if(classic.line){
  const atSea=classic.line.spot>=3;
  if(ocean!==atSea)option('compass',atSea?'Go to Pearl Pier':'Go to Willow Bend','Your other line is still out',()=>goTo(atSea?'pier':'fish'));
  else option('fish','Resume at '+classic.spots[classic.line.spot],'Pick up where you left off',()=>classic.startLake(classic.line.spot));
  option('exit','Let this fish go','Choose another spot without using a catch',()=>{farm.line=null;saveFarm();fishPanel()})
 }else if(remaining)classic.spots.forEach((spot,i)=>{
  if(ocean!==(i>=3))return;
  const id=classic.legend(i);
  const button=option('fish',spot,id?'★ '+classic.fish[id].name+' · Cast in green!':['Look beside the lily pads','Cast beyond the shallows','Try the shady bank','Clownfish, tangs and rare parrotfish','Snapper, mackerel and rare swordfish','Tuna, mahi-mahi and rare hammerheads'][i],()=>classic.startLake(i));
  const img=document.createElement('img');img.alt='';img.className='lakeThumb';img.src=valleyArt[id||['koi','trout','bass','clown','sword','hammer'][i]][2];
  if(id&&classic.fish[id].tint)img.style.filter=classic.fish[id].tint;
  button.firstChild.replaceWith(img)
 });
 if(ocean)note('Megalodon  ·  The Trench, 7–10 PM. Star rod '+(farm.rod===2?'✓':'needed')+'  ·  Ocean species '+Math.min(3,seaCount())+'/3. Cast in green and release during its powerful pulls.');
 option('basket','Fish journal',fishCount(),fishBook);
 option('can','Visit Copper Tools','Upgrade your rod in town',()=>goTo('tools'));
 skillNote()
}
