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
 if(!adventures.rodReady()||chapter()<8&&room?.id!=='tools')return;
 estate.pay('fish',rodNames[farm.rod+1],price,(farm.rod?'Reel in legends and keep up to ':'Wider catch zone and ')+(5+farm.rod+Number(trained('fish',0)))+' fish a day',()=>{
  farm.rod++;return '✓ '+rodNames[farm.rod]+' equipped!'
 },toolsPanel)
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
function catchLimit(){return 4+farm.rod+Number(trained('fish',0))-(farm.reelDay===farm.day?farm.casts:0)}
function fishPool(day=farm.day,minute=farm.minutes){
 const s=seasonIndex(day),w=forecast(day);
 const ids=[0,s+1,s+1];
 if(minute<600)ids.push(5,5);
 if(minute>=1080)ids.push(6,6);
 if(w)ids.push([0,7,9,8][w],[0,7,9,8][w]);
 if(farm.rod===2&&(w||minute>=1080||minute<600))ids.push(10+s,10+s);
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
 skillTree.go();
 option('heart',farm.gentle?'Gentle pace  ✓':'Standard pace',farm.gentle?'Switch to regular timing':'Try slower timing and longer egg reveals',()=>{
  farm.gentle=!farm.gentle;saveFarm();
  if(voyage||['Willow Bend','Lily Lake','Pearl Pier'].includes($('#title').textContent))fishPanel();else carePanel(room?.id!=='barn')
 })
}
function fishCount(){
 return classic.ids.filter(id=>farm.catches[classic.fish[id].name]).length+' of '+classic.ids.length+' species caught'
}
// Keep the journal light. Only the selected portrait needs live joints.
function watchFish(id,scrollTop=0,album=null){
 const f=classic.fish[id],ocean=!!f.ocean,n=farm.catches[f.name]||0,best=farm.fishBest[id];
 const ids=album?.ids||classic.ids.filter(k=>!!classic.fish[k].ocean===ocean),i=ids.indexOf(id);
 dialog(album?'Trophy album':'Fish journal','fish','watchFish');
 const frame=document.createElement('div');
 frame.className='fishTank'+(f.legend?' legend':f.rare?' rare':'');
 frame.innerHTML='<div class="fishIndex">'+(ocean?'Ocean':'Freshwater')+'  ·  '+(i+1)+' / '+ids.length+'</div>'+
  '<img alt="'+f.name+'" src="'+shoal.uri(id,!quietMotion.matches)+'">'+
  '<strong>'+(f.legend?'★ ':f.rare?'Rare · ':'')+f.name+'</strong>';
 content.append(frame);
 const nav=document.createElement('div');
 nav.className='fishBrowse';
 const action=(label,html,fn)=>{
  const b=document.createElement('button');b.setAttribute('aria-label',label);b.innerHTML=html;b.onclick=fn;nav.append(b);return b
 };
 function step(dir){
  watchFish(ids[(i+dir+ids.length)%ids.length],scrollTop,album);
  $('.fishBrowse').children[dir>0?2:0].focus({preventScroll:true})
 }
 action('Previous fish','‹',()=>step(-1));
 function back(){
  if(album)return album.back(id);
  fishBook(ocean);panel.scrollTop=scrollTop;
  const row=$('.fishCards').children[i];
  row.focus({preventScroll:true});
  const box=row.getBoundingClientRect();
  if(box.top<$('#title').getBoundingClientRect().bottom||box.bottom>panel.getBoundingClientRect().bottom)row.scrollIntoView({block:'center'})
 }
 simpleUI.returnTo(back);
 action(album?'Back to album':'Back to fish journal',album?'Back to album':'Back to journal',back);
 action('Next fish','›',()=>step(1));
 content.append(nav);
 note((f.spot==null?'':classic.spots[f.spot]+' · ')+f.where);
 note(n?n+' caught'+(best?' · Best '+best+' cm':''):'Undiscovered · Catch one to fill in your journal.');
 option('compass','Find this fish',waters.d.targetFish===id?'Your pinned fish':'Next bite and fishing spot',()=>angling.plan(id,()=>watchFish(id,scrollTop,album)));
 if(best){fishFrames.link(id,()=>watchFish(id,scrollTop,album));angling.bestNote(id)}
 if(id==='meg')note('Star rod '+(farm.rod===2?'✓':'needed')+' · Ocean species '+Math.min(3,seaCount())+'/3. Let go during all three pulls.')
}
function fishBook(ocean=!!voyage||onOceanPier()){
 dialog('Fish journal','fish');
 adventures.fishLink();
 angling.tripLink(()=>fishBook(ocean));
 note(fishCount()+'  ·  '+dateOf(farm.day)+'  ·  '+formatTime());
 option(ocean?'fish':'seaRod',ocean?'Freshwater fish':'Ocean fish  ·  '+seaCount()+' / '+Object.keys(oceanFish).length,ocean?'View the river and lake journal':'Pearl Pier  ·  Includes the Megalodon',()=>fishBook(!ocean));
 if(ocean){
  if(voyage)option('skiff','Ocean chart','Choose an island or fishing ground',seaChart);
  else option('seaRod',onOceanPier()?'Fish from Pearl Pier':'Walk to Pearl Pier','Shell Beach  ·  South of Honey Meadow',()=>onOceanPier()?fishPanel():goTo('pier'));
  note('Take a fishing boat from Pearl Pier to the three offshore grounds. Try Midnight Rift after 6 PM for the Starlight squid.');
  note('Green casts improve your chances of rare fish. The Megalodon needs the Star rod and three different ocean catches. Try The Trench after 7 PM.')
 }else if(voyage)option('skiff','Ocean chart','Back to your trip',seaChart);
 else option('fish','Walk to Willow Bend','Downstream from the water landing',()=>goTo('fish'));
 note('Legends need a green cast. Each legend can be caught once a year. Copper Tools sells rod upgrades.');
 if(!voyage&&adventures.aquariumOpen())aquarium.link();
 note('Tap a fish to see it up close.');
 const list=document.createElement('div');list.className='fishCards';
 for(const id of classic.ids){
  const f=classic.fish[id],n=farm.catches[f.name]||0,best=farm.fishBest[id];
  if(!!f.ocean!==ocean)continue;
  const here=f.spot==null?'':classic.spots[f.spot]+' · ';
  const active=catchLimit()>0&&(f.spot==null||f.spot<6||fleet.owned&&(f.legend||waters.d.sonar))&&
   (f.spot==null?[0,1,2]:[f.spot]).some(i=>classic.canHook(id,i));
  const row=document.createElement('button');row.onclick=()=>watchFish(id,panel.scrollTop);
  row.innerHTML='<img alt="" src="'+valleyArt[id][2]+'"><span><b>'+(f.legend?'★ ':f.rare?'Rare · ':'')+f.name+'</b><small>'+here+f.where+'</small><small>'+(n?n+' caught'+(best?' · Best '+best+' cm':''):'Undiscovered')+(aquarium.displayed(id)?' · On display':aquarium.available(id)?' · Ready to donate':'')+(active?' · Biting now':'')+'</small></span>';
  if(!n)row.className='unknown';list.append(row)
 }
 content.append(list)
}
function canFishSpot(n){
 if(voyage)return !voyage.isle&&waterAt(pos)?.spot===n;
 return freeWalk.water()&&n>=0&&n<6&&onOceanPier()===(n>=3)
}
function fishingPlace(){return voyage?waterAt(pos)?.name||'Pearl Sound':onOceanPier()?'Pearl Pier':!room&&dist(pos,landmarks[3])<4?'Lily Lake':'Willow Bend'}
function fishPanel(msg=''){
 if(voyage&&(voyage.isle||!waterAt(pos)))return seaChart();
 if(!voyage&&!freeWalk.water())return freeWalk.mark(freeWalk.spot('fish'),'Willow Bend','fish');
 dialog(fishingPlace(),'fish');
 const remaining=catchLimit(),ocean=onOceanPier(),bank=voyage&&waterAt(pos);
 const quick=!!(littleMenu.active()&&!ocean&&!classic.line),spots=[];
 if(quick)note(remaining?'Tap a fish to cast · '+remaining+' catches left':'All done! Come back tomorrow for more fish.');
 if(typeof msg==='string'&&msg)note(msg);
 if(ocean&&adventures.boatsOpen())boatLink();
 if(ocean&&!voyage){
  beaconStory.link();
  option('moon','After dark','Lantern crabs and sunset at Pearl Pier',()=>beaconStory.nightBook())
 }
 if(voyage||ocean&&(fleet.owned||!adventures.boatsOpen()))adventures.seaLink();
 adventures.fishLink(fishPanel);
 if(fishingPlace()==='Lily Lake')adventures.reportLink(1);
 option('fish','Bite forecast',fishingPlace()+' · Now, later and tomorrow',()=>angling.outlook(fishPanel));
 if(chapter()>=7||fleet.owned)option('seaRod','Tackle & weekly cup','Fishing gear, records and camera',()=>angling.club(fishPanel));
 if(!quick)note(rodNames[farm.rod]+'  ·  '+dateOf(farm.day)+'  ·  '+skies[forecast(farm.day)]+'  ·  '+formatTime());
 if(!quick)note(remaining?remaining+' catches left. Cast in green. Tap Hook at the bite. '+(play.prefs.tapReel?'Tap to reel and tap again before red!':'Hold to reel and let go before red!'):'That’s your catch for today. Come back tomorrow!');
 if(!voyage&&!classic.line)option('talk','Finn’s fishing lesson','Practise for free. No bait or daily catches used.',classic.practiceCast);
 if(classic.line){
  const spot=classic.line.spot;
  if(!canFishSpot(spot)){
   if(spot>=6&&voyage)option('skiff','Sail to '+classic.spots[spot],'Resume your line there',()=>setCourse(banks[spot-6]));
   else if(spot>=6&&ocean)option('skiff','Resume at '+classic.spots[spot],'Launch and sail to your line',()=>{launchBoat();setCourse(banks[spot-6])});
   else if(voyage&&spot>=3)option('skiff','Return to Pearl Pier','Resume your cast on the dock',()=>{endVoyage();fishPanel()});
   else option('compass',spot>=3?'Go to Pearl Pier':'Go to Willow Bend','Your other line is still out',()=>goTo(spot>=3?'pier':'fish'))
  }
  else option('fish','Resume at '+classic.spots[classic.line.spot],'Pick up where you left off',()=>classic.startLake(classic.line.spot));
  const line=classic.line;
  function releaseLine(){
   if(classic.line!==line)return;
   const ok=estate.saveChange(()=>{farm.line=null;return true});
   fishPanel(ok?'Fish released. You still have '+catchLimit()+' catches.':estate.retry())
  }
  const hooked=line.stage==='fight';
  option('exit','Let this fish go',hooked?'Check before releasing your fish':'Choose another spot without using a catch',()=>{
   if(!hooked)return releaseLine();
   croft.page('Release this fish?','fish',fishPanel);
   note(classic.spots[spot]+' · '+(line.progress>=100?'This fish is ready. Resume your line to retry saving it.':'You’ve hooked a fish!'));
   option('fish','Keep my line','Come back to finish this catch',()=>fishPanel());
   option('exit','Release my fish','Let it swim away. Bait stays used.',releaseLine)
  })
 }else if(remaining)classic.spots.forEach((spot,i)=>{
  if(!canFishSpot(i))return;
  const id=classic.legend(i);
  const button=option('fish',spot,id?'★ '+classic.fish[id].name+' · Cast in green!':bank?bank.fish:['Look beside the lily pads','Cast beyond the shallows','Try the shady bank','Clownfish, tangs and rare parrotfish','Snapper, mackerel and rare swordfish','Tuna, mahi-mahi and rare hammerheads'][i],()=>classic.startLake(i));
  const img=document.createElement('img');img.alt='';img.className='lakeThumb';img.src=valleyArt[id||bank?.art||['koi','trout','bass','clown','sword','hammer'][i]][2];
  button.firstChild.replaceWith(img);spots.push(button)
 });
 if(ocean&&chapter()>=8)note('Megalodon  ·  The Trench, 7–10 PM. Star rod '+(farm.rod===2?'✓':'needed')+'  ·  Ocean species '+Math.min(3,seaCount())+'/3. Cast in green and release during its powerful pulls.');
 if(bank){
  note(bank.spot===8?'Watch for the Starlight squid from 6 to 10 PM. Cast in green!':'Your daily catch limit is shared with Pearl Pier and freshwater fishing.');
  option('skiff','Ocean chart','Sail to another fishing ground or island',seaChart)
 }
 option('basket','Fish journal',fishCount(),fishBook);
 if(chapter()<9&&!voyage){
  if(adventures.aquariumOpen())aquarium.link();
  if(silos.basket())option('coin','Harvest Market','Sell catches in town',growing.market);
  option('compass','Explore','Find your next stamp',()=>adventures.show())
 }
 if(!voyage&&(chapter()>=8||adventures.rodReady()))option('can','Visit Copper Tools',farm.rod===2?'Your Star rod is equipped':'Upgrade to the '+rodNames[farm.rod+1],()=>goTo('tools'));
 const tap=!!play.prefs.tapReel;
 estate.pay('fish',tap?'Tap reeling · On':'Tap reeling · Off',0,tap?'Switch back to holding the button':'Tap once to reel, once to stop',()=>{
  play.prefs.tapReel=!tap;
  return tap?'Hold to reel. Release before red!':'Tap to reel. Tap again before red!'
 },fishPanel).setAttribute('aria-pressed',String(tap));
 skillNote();
 if(quick)littleMenu.shelf([...spots,'talk'])
}
