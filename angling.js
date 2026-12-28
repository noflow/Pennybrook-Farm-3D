'use strict';
const angling=(()=>{
 const d=waters.d,W=valleyWorks,{page,el,btn,row}=croft,{pay}=estate;
 const week=()=>Math.floor((farm.day-1)/7);
 const bait=['Plain','Worm','Dough','Spinner'];
 let back,view,photo;
 function club(fn){
  back=fn||waters.home;
  page('Angling club','fish',back);
  pinned(again);
  option('fish','Bite forecast','Check local waters and plan tomorrow',()=>outlook(again));
  option('seaRod','Tackle box',rodNames[farm.rod]+' · '+bait[d.bait||0],()=>gear());
  option('star','Weekly cup',d.contest?.week===week()?'Entered · '+d.contest.cm+' cm':'Compete with three neighbours',()=>cup());
  option('fish','Trophy album',measured().length+' / '+classic.ids.length+' personal bests',()=>shelf());
  option('atlas',d.flat?'View · Illustrated':'View · 3D','Tap to switch fishing views',()=>{d.flat=!d.flat;saveFarm();again()});
  if(!d.flat&&seasonIndex()===3)note('Winter · Ice fishing is open at the lake. Your float lands in an ice hole.');
  if(d.sonar){
   if(voyage&&!voyage.isle){
    const spot=waterAt(pos)?.spot;
    if(spot!=null)note('Fish finder · '+classic.ids.filter(id=>classic.canHook(id,spot)).map(classic.fishName).join(' · '))
    else note('Sail to a fishing ground for a reading.')
   }else note('Your fish finder works offshore.')
  }
 }
 const again=()=>club(back);
 function gear(msg=''){
  page('Tackle box','seaRod',again,msg);
  note(farm.coins+' coins · '+rodNames[farm.rod]+' · Changes apply on your next cast.');
  if(farm.rod<2)pay('seaRod',rodNames[farm.rod+1],farm.rod?145:65,'Better aim and more catches',()=>{farm.rod++},gear);
  for(const [key,name,c,help] of [['reel','Fast reel',78,'Reel in faster'],['hook','Circle hook',48,'More time for a perfect hook'],['line','Braided line',68,'Slower tension rise'],['lure','Spinner lure',56,'Reusable · Wider green zone'],['sonar','Boat fish finder',120,'See which fish are active offshore']])
   if(!d[key])pay(key==='sonar'?'skiff':'seaRod',name,c,help,()=>{d[key]=true;if(key==='lure')d.bait=3},gear);
  note(['Equipped',...['reel','hook','line','sonar'].filter(k=>d[k]),bait[d.bait||0]].join(' · '));
  const r=row();r.classList.add('wyBaits');bait.forEach((s,i)=>btn(r,s+(i===1||i===2?' '+(d['bait'+i]||0):''),()=>{d.bait=i;saveFarm();gear()},i===(d.bait||0),i===3?!d.lure:!!i&&!d['bait'+i]));
  pay('fish','Buy 6 worms',9,'Quicker bites and easier hooks',()=>{d.bait1=(d.bait1||0)+6;d.bait=1},gear);
  pay('wheat','Craft 8 dough balls',0,'1 corn + 1 wheat · Better aim and quicker bites',()=>{soilCare.use(2,1);soilCare.use(7,1);d.bait2=(d.bait2||0)+8;d.bait=2},gear,soilCare.count(2)&&soilCare.count(7)?'':'Need 1 wheat and 1 corn')
 }
 const aimBonus=()=>d.bait===3?.056:d.bait===2?.035:0;
 function cast(f,aim){
  f.aim=aim;f.hook=(d.hook?.75:0)+(d.bait===1?.48:0);f.drag=d.line?.82:1;f.reel=d.reel?3.2:0;
  if(d.bait===1||d.bait===2){
   f.at=Math.max(f.castTime+1.16,f.at-(d.bait===1?.64:.33));
   if(--d['bait'+d.bait]<=0)d.bait=0
  }
 }
 const rivals=t=>{
  const r=brushSeed(t+528);return ['Finn','Bea','Gus'].map((name,i)=>({name,score:32+Math.floor(r()*35)+10*i}))
 };
 function record(id,cm,stars,best,spot,previous){
  // Only keep separate lengths for species that can travel between spots.
  let spotBest=false;
  if(classic.fish[id].spot==null){
   const lengths=((d.spotLengths??={})[id]??={}),old=d.bestTrips?.[id]?.spot;
   if(old!=null&&previous)lengths[old]=Math.max(previous,lengths[old]||0);
   if(cm>(lengths[spot]||0)){lengths[spot]=cm;spotBest=true}
  }
  if(best)(d.bestTrips??={})[id]={spot,day:farm.day,minute:Math.floor(farm.minutes),stars};
  const c=d.contest,profile=classic.fish[id],score=Math.round(100*(cm-profile.min)/Math.max(1,profile.range))+stars*4;
  if(c?.week===week()&&(!c.id||score>c.score))Object.assign(c,{id,cm,score})
  return spotBest
 }
 function settle(){
  const c=d.contest;if(!c||c.week>=week())return;
  if(c.id){
   const place=1+rivals(c.week).filter(r=>r.score>c.score).length,prize=[0,125,70,38,18][place];
   farm.coins+=prize;d.history.unshift({...c,place,prize});d.history.length=Math.min(12,d.history.length)
  }
  d.contest=null
 }
 function cup(msg=''){
  page('Weekly cup','star',again,msg);
  note('Best catch for its species wins. Longer fish score more, plus 4 per star. Prizes up to 125 coins arrive on day '+(week()*7+8)+'.');
  const c=d.contest,list=rivals(week());
  if(!c)pay('fish','Join free',0,'Your next catches count automatically',()=>{d.contest={week:week(),score:0,cm:0}},cup);
  else list.push({name:c.id?'You · '+classic.fishName(c.id)+' '+c.cm+' cm':'You',score:c.score});
  list.sort((a,b)=>b.score-a.score).forEach((e,i)=>note((i+1)+'. '+e.name+' · '+e.score+' points'));
  option('star','Past results','Trophies and records',()=>shelf('Cup'))
 }
 const measured=()=>classic.ids.filter(id=>farm.fishBest[id]>0).sort((a,b)=>farm.fishBest[b]-farm.fishBest[a]);
 const clockText=m=>(Math.floor(m/60)%12||12)+':'+String(Math.floor(m%60)).padStart(2,'0')+(m>=720?' PM':' AM');
 const localBest=(id,i)=>d.bestTrips?.[id]?.spot===i?farm.fishBest[id]:d.spotLengths?.[id]?.[i];
 // Shared species can be chased at one particular casting spot. A missing
 // preference still means any water, including on farms with an older pin.
 const habitats=id=>classic.fish[id].spot!=null?[]:id==='goldfish'?[0,2]:[0,1,2];
 const homeSpot=id=>id===d.targetFish&&habitats(id).includes(d.targetSpot)?d.targetSpot:null;
 const marked=(id,i)=>id===d.targetFish&&(homeSpot(id)==null||homeSpot(id)===i);
 function lengthGoal(id,cm){
  const f=classic.fish[id],top=f.min+f.range+3;
  return cm>=top?'Top length reached!':'Try for '+(cm+1)+' cm'
 }
 function ruler(id){
  const f=classic.fish[id],best=farm.fishBest[id],spots=habitats(id);
  if(!best)return;
  const board=el(content,'recordRuler');
  el(board,'','Personal best · '+best+' cm','strong');
  el(board,'',lengthGoal(id,best),'small');
  const scale=Math.max(best,f.min+f.range+3);
  function measure(name,cm){
   const line=el(board,'measureLine');
   el(line,'',name);el(line,'',cm?cm+' cm':'—','b');
   const track=el(line,'measureScale');
   track.setAttribute('aria-hidden','true');
   if(cm)el(track,'','','i').style.width=Math.min(100,100*cm/scale)+'%'
  }
  if(!spots.length)measure('Best',best);
  else{
   for(const spot of spots)measure(classic.spots[spot],localBest(id,spot));
   if(spots.some(i=>!localBest(id,i)))el(board,'','— No length recorded here yet.','small')
  }
 }
 function bestNote(id){
  const trip=d.bestTrips?.[id];
  ruler(id);
  if(!trip)return;
  el(content,'tripNote',classic.spots[trip.spot]+' · '+dateOf(trip.day)+' · Year '+(1+Math.floor((trip.day-1)/28))+' · '+clockText(trip.minute)+' · '+skies[forecast(trip.day)]+' · '+trip.stars+(trip.stars===1?' star':' stars'))
 }
 function shelf(tab='All',focus,exit=again){
  page('Trophy album','fish',exit);
  const list=measured(),r=row();
  for(const key of ['All','Freshwater','Ocean','Cup'])btn(r,key,()=>shelf(key,null,exit),key===tab);
  if(tab==='Cup'){
   if(!d.history.length)note('Enter the weekly cup and land a fish. Results arrive next season.');
   for(const e of d.history)note('Week '+(e.week+1)+' · #'+e.place+' · '+classic.fishName(e.id)+' '+e.cm+' cm · +'+e.prize+' coins');
   option('star','Weekly cup','View this week’s scores',()=>cup());return
  }
  const ids=list.filter(id=>tab==='All'||!!classic.fish[id].ocean===(tab==='Ocean'));
  note(list.length+' / '+classic.ids.length+' species measured · Longest first');
  if(tab!=='Ocean')moonPool.trophy(()=>shelf(tab,focus,exit));
  if(!ids.length)note('Land a fish to add its portrait here.');
  const grid=el(content,'catchGrid');
  for(const id of ids){
   const f=classic.fish[id],trip=d.bestTrips?.[id],card=el(grid,'catchCard','','button');
   const img=el(card,'','','img');img.src=valleyArt[id][2];img.alt='';
   el(card,'',f.name,'strong');el(card,'',farm.fishBest[id]+' cm'+(trip?' · '+'★'.repeat(trip.stars):''),'b');
   el(card,'',trip?classic.spots[trip.spot]+' · Day '+trip.day:'Personal best','small');
   card.onclick=()=>watchFish(id,0,{ids,back:k=>shelf(tab,k,exit)});
   if(focus===id){card.focus({preventScroll:true});card.scrollIntoView({block:'center'})}
  }
 }
 // Try the current minute, then each change of hour through the same date next year.
 // No trial casts, time advances, bait use or changes to the random sequence.
 function nextBite(id,preferred=homeSpot(id)){
  const f=classic.fish[id],spots=f.spot!=null?[f.spot]:preferred==null?habitats(id):[preferred];
  if(id==='meg'&&(farm.rod<2||seaCount()<3))return {hint:'Bring the Star rod and catch 3 ocean species. You have '+Math.min(3,seaCount())+' of 3.'};
  if(f.local>=10&&farm.rod<2)return {hint:'Get the Star rod from the Tackle box or Copper Tools.'};
  if(f.spot>=6&&!fleet.owned)return {hint:adventures.boatsOpen()?'Get a fishing boat at Copper Tools. Launch at Pearl Pier.':'Earn Finn’s Lake explorer pin and catch a fish from Pearl Pier.'};
  if(f.spot>=6&&!f.legend&&!d.sonar)return {hint:'Fit a boat fish finder in the Tackle box to see this bite.'};
  if(!f.ocean&&!f.legend){
   const due=classic.available('starfish',0);
   if(due&&id!=='starfish')return {hint:'Starfin is next! Land it in freshwater first. Avoid green if a legend is here.'};
   if(!due&&id==='starfish'){
    const count=Object.values(farm.catches).reduce((s,n)=>s+n,0),n=4-farm.rod-count%(5-farm.rod);
    return {hint:'Catch '+n+' more fish with this rod to bring Starfin to freshwater.'}
   }
  }
  for(let day=farm.day+Number(catchLimit()<=0);day<=farm.day+28;day++){
   for(let start=day===farm.day?farm.minutes:420;start<1320;start=(Math.floor(start/60)+1)*60){
    for(const spot of spots){
     if(!classic.canHook(id,spot,day,start))continue;
     const green=!!f.legend,avoid=!green&&!!classic.legend(spot,day,start);
     let end=(Math.floor(start/60)+1)*60;
     while(end<1320&&classic.canHook(id,spot,day,end)&&(green||!!classic.legend(spot,day,end)===avoid))end+=60;
     return {spot,day,start,end,hint:green?'Aim for green to hook this legend.':avoid?'Cast outside green. A legend gets green casts.':id==='starfish'?'Starfin gets the next freshwater bite!':f.rare?'Aim for green to help this rare fish bite.':'Try a cast here. Other fish may bite too.'}
    }
   }
  }
  return {hint:'New local fish get first pick. Catch a new fish here and check again.'}
 }
 const timing=t=>t.day===farm.day&&t.start===farm.minutes?'Now until '+clockText(t.end):clockText(t.start)+' – '+clockText(t.end);
 function pinned(exit){
  const id=d.targetFish;
  if(!classic.ids.includes(id))return;
  const t=nextBite(id);
  const date=t.day===farm.day?'Today':t.day&&dateOf(t.day)+(Math.floor((t.day-1)/28)>Math.floor((farm.day-1)/28)?' next year':'');
  const spot=homeSpot(id);
  option('compass','Pinned · '+classic.fishName(id),t.day?classic.spots[t.spot]+' · '+date+' · '+timing(t):(spot!=null?classic.spots[spot]+' · ':'')+t.hint,()=>plan(id,exit))
 }
 function plan(id,exit,msg='',preferred=homeSpot(id)){
  const f=classic.fish[id],places=habitats(id);
  if(!places.includes(preferred))preferred=null;
  const t=nextBite(id,preferred),pin=d.targetFish===id&&preferred===homeSpot(id);
  page('Find this fish','fish',exit,msg);
  const card=el(content,'fishPlan'),img=el(card,'','','img');
  img.src=valleyArt[id][2];img.alt='';
  el(card,'',(f.legend?'★ ':'')+f.name,'strong');
  const spot=t.spot??preferred??f.spot;
  if(spot!=null)el(card,'',(spot<3?'Willow Bend or Lily Lake':spot<6?'Pearl Pier':'By boat')+' · '+classic.spots[spot]);
  if(t.day){
   const when=t.day===farm.day?'Today':t.day===farm.day+1?'Tomorrow':dateOf(t.day)+' · Year '+(1+Math.floor((t.day-1)/28));
   el(card,'',when+' · '+skies[forecast(t.day)]);
   el(card,'',timing(t),'b')
  }
  el(card,'',t.hint);
  if(places.length){
   const buttons=el(content,'fishPlaces');
   buttons.setAttribute('role','group');buttons.setAttribute('aria-label','Choose a fishing spot');
   for(const i of [null,...places]){
    const cm=i==null?farm.fishBest[id]:localBest(id,i);
    const b=btn(buttons,i==null?'Any spot':classic.spots[i],()=>plan(id,exit,'',i),preferred===i);
    el(b,'',cm?'Best '+cm+' cm':'No record','small')
   }
  }
  const cm=preferred==null?farm.fishBest[id]:localBest(id,preferred);
  if(cm)el(card,'',(preferred==null?'Best':'Here')+' · '+cm+' cm · '+lengthGoal(id,cm),'b');
  if(classic.line)note('Finish your line at '+classic.spots[classic.line.spot]+'. Check again after each catch.');
  if(catchLimit()<=0)note('All done for today. Your next trip starts tomorrow.');
  if(f.legend&&farm.legendYears[id]===1+Math.floor((farm.day-1)/28))note('Already caught this year! Legends return next year.');
  const label=preferred==null?'Pin this fish':'Pin at '+classic.spots[preferred];
  pay('compass',pin?'Unpin fish':label,0,pin?'Remove from your forecast':'Follow in My day and Bite forecast',()=>{
   delete d.targetSpot;
   if(pin)delete d.targetFish;
   else{d.targetFish=id;if(preferred!=null)d.targetSpot=preferred}
   return pin?'Pin removed.':f.name+' pinned!'
  },s=>plan(id,exit,s,preferred));
  if(!voyage){
   if(f.spot>=6&&!adventures.boatsOpen())option('skiff','Finn’s sailing quest','Fishing boats open with Finn or after Big wheels.',adventures.islandQuests);
   else if(f.spot>=6&&!fleet.owned)option('skiff','Walk to Copper Tools','Fishing boats',()=>goTo('tools'));
   else if(f.ocean&&!onOceanPier())option('skiff','Walk to Pearl Pier','Shell Beach',()=>goTo('pier'));
   if(!f.ocean){
    option('fish','Walk to Willow Bend','Freshwater fishing',()=>goTo('fish'));
    option('lilyBowl','Walk to Lily Lake','The same spots at the woodland pier',()=>goTo('trail3'))
   }
  }else if(f.spot>=6&&!voyage.isle&&waterAt(pos)?.spot!==spot)option('skiff','Sail to '+classic.spots[spot],'Set a course',()=>setCourse(banks[spot-6]));
  note('Uses your current rod and catches. A new catch can change the plan.')
 }
 // Species change on whole hours. Show the first legend window left before bedtime.
 function legendWindow(spot,day,minute){
  for(let start=minute;start<1320;start=(Math.floor(start/60)+1)*60){
   const id=classic.legend(spot,day,start);
   if(!id)continue;
   let end=(Math.floor(start/60)+1)*60;
   while(end<1320&&classic.legend(spot,day,end)===id)end+=60;
   return {id,start,end}
  }
 }
 // Planning from the club never grants remote casting. Boat grounds keep their sonar upgrade.
 // The trip board reads the same pools as a cast. Sailing and casting still
 // start only at the water. No preview samples the random catch.
 const routes=['River & lake','Pearl Pier','By boat'];
 function times(place,when,select){
  const day=farm.day+Number(when===2),later=Math.max(1080,(Math.floor(farm.minutes/60)+1)*60);
  const minute=[farm.minutes,later,420][when],left=catchLimit(),line=classic.line;
  const r=row();r.classList.add('biteTimes');
  btn(r,'Now',()=>select(0),!when);
  if(later<1320)btn(r,clockText(later),()=>select(1),when===1);
  btn(r,'Tomorrow',()=>select(2),when===2);
  el(content,'tripNote',place+' · '+dateOf(day)+' · '+clockText(minute)+' · '+skies[forecast(day)]);
  return {day,minute,left,line}
 }
 function choices(group){
  const start=group*3;
  return group===2&&!fleet.owned?[]:[start,start+1,start+2]
 }
 function travelButtons(box,group){
  if(voyage||!openBeds())return;
  const r=group?box:el(box,'fishPlaces');
  for(const [key,name] of group?[['pier','Pearl Pier']]:[['fish','Willow Bend'],['trail3','Lily Lake']]){
   btn(r,(group===2?'Go to boat at ':'Go to ')+name,()=>adventures.trip(key))
  }
  if(group===2)el(box,'','Launch your boat at the pier and choose a fishing ground.')
 }
 function trips(exit,when=0){
  if(voyage||!openBeds())return exit();
  page('Fishing trips','compass',exit);
  const again=()=>trips(exit,when);
  const {day,minute,left,line}=times(rodNames[farm.rod],when,n=>trips(exit,n));
  if(line)note('Your line is at '+classic.spots[line.spot]+'. Finish it before casting again.');
  if(!left&&when!==2)note('All done today. Tap Tomorrow to plan your next trip.');
  if(when)note('A peek ahead. Travel takes you there today.');
  pinned(again);
  for(const [group,name] of routes.entries()){
   const spots=choices(group);
   if(!spots.length)continue;
   const box=el(content,'biteCard'),hidden=group===2&&!d.sonar;
   el(box,'',name,'strong');
   const log=farm.rambles.fish,key=group?'coast':'river';
   const goal=group<2&&spots.find(i=>!log[key]?.[i]);
   const bites=[];
   for(const spot of spots){
    const star=classic.legend(spot,day,minute);
    const ids=hidden?[]:classic.bitePool(spot,day,minute);
    if(star)ids.unshift(star);
    for(const id of ids){
     const fresh=!farm.catches[classic.fishName(id)],pin=marked(id,spot);
     const score=32*pin+16*(id===star)+8*fresh+4*(spot===goal)+2*!!classic.fish[id].rare;
     bites.push({id,spot,fresh,pin,score})
    }
   }
   const top=bites.sort((a,b)=>b.score-a.score)[0];
   if(top){
    const {id,spot,fresh,pin}=top,cm=localBest(id,spot);
    const b=el(box,'biteFish'+(pin?' wanted':''),'','button');
    b.type='button';b.onclick=()=>plan(id,again,'',spot);
    const img=el(b,'','','img');img.src=valleyArt[id][2];img.alt='';
    el(b,'',(classic.fish[id].legend?'★ ':'')+classic.fishName(id),'span');
    el(b,'',pin?'Pinned':fresh?'New':cm?cm+' cm':'Caught','b');
    el(b,'',classic.spots[spot]+(pin&&cm?' · '+cm+' cm':''),'small')
   }
   if(hidden)el(box,'','Fit a fish finder to see regular bites at sea.');
   else{
    const unique=new Set(bites.filter(b=>b.fresh).map(b=>b.id));
    el(box,'',unique.size?unique.size+' kind'+(unique.size===1?'':'s')+' to discover':'You’ve caught every kind biting here.')
   }
   if(group<2&&goal!=null)el(box,'',(group?'Reef to trench':'River scout')+' · Try '+classic.spots[goal]+'.');
   else if(!group&&!log.lake)el(box,'','Duck pond detective · Fish at Lily Lake.');
   btn(box,['River & lake forecast','Pier forecast','Boat forecast'][group],()=>outlook(again,when,'',group));
   travelButtons(box,group)
  }
 }
 function tripLink(exit){
  if(!voyage&&openBeds())option('compass','Plan a fishing trip','Compare bites at the river, lake and sea',()=>trips(exit,catchLimit()>0?0:2))
 }
 function outlook(exit,when=0,focus='',group=null){
  const preview=group!==null;
  if(preview&&(voyage||!openBeds()||!choices(group).length))return exit();
  const again=()=>outlook(exit,when,'',group);
  const shore=onOceanPier(),bank=voyage&&!voyage.isle?waterAt(pos):null;
  const spots=preview?choices(group):classic.spots.map((_,i)=>i).filter(canFishSpot);
  const place=preview?routes[group]:voyage?(bank?.name||'Pearl Sound'):shore?'Pearl Pier':exit===fishPanel?fishingPlace():'Freshwater';
  page('Bite forecast','fish',exit);
  pinned(again);
  if(!spots.length){note('Sail to a fishing ground to check the bite.');option('skiff','Ocean chart','Find the fishing grounds',seaChart);return}
  const {day,minute,left,line}=times(place,when,n=>outlook(exit,n,'',group));
  if(preview)travelButtons(content,group);
  if(!voyage&&spots[0]===0)moonPool.link(again,day,minute);
  if(!when&&line)note('Line out at '+classic.spots[line.spot]+'. The forecast is for your next cast.');
  if(!left&&when!==2)note('Daily limit reached. You can fish again tomorrow.');
  if(when)note('Preview with your current rod and catches. Fishing now can change the next bite.');
  note('Tap a fish to see its next bite or pin it for later.');
  function details(b,id,spot){
   const key=spot+'-'+id;
   b.type='button';
   b.onclick=()=>plan(id,()=>outlook(exit,when,key,group),'',spot);
   if(key===focus)requestAnimationFrame(()=>{
    if(b.isConnected){b.focus({preventScroll:true});b.scrollIntoView({block:'center'})}
   })
  }
  for(const spot of spots){
   const legend=legendWindow(spot,day,minute),pool=classic.bitePool(spot,day,minute);
   const box=el(content,'biteCard');
   el(box,'',classic.spots[spot],'strong');
   if(legend){
    const timing=legend.start===minute?'Until '+clockText(legend.end):clockText(legend.start)+' – '+clockText(legend.end);
    const b=el(box,'biteGold',(legend.id===d.targetFish?'Pinned · ':'')+'★ '+classic.fishName(legend.id)+' · '+timing+' · Cast in green','button');
    details(b,legend.id,spot)
   }
   if(spot>=6&&!d.sonar)el(box,'','Fit a boat fish finder to see the other species here.');
   else for(const id of pool){
    const f=classic.fish[id],best=farm.fishBest[id],pin=marked(id,spot),line=el(box,'biteFish'+(pin?' wanted':''),'','button');
    details(line,id,spot);
    const img=el(line,'','','img');img.src=valleyArt[id][2];img.alt='';
    el(line,'',f.name+(f.rare?' · Rare':''),'span');
    el(line,'',best?best+' cm':farm.catches[f.name]?'Caught':'New','b');
    const cm=localBest(id,spot);
    if(pin||cm&&cm!==best)el(line,'',[pin?'Pinned':'',cm?'Here · '+cm+' cm':''].filter(Boolean).join(' · '),'small')
   }
   if(spot===5&&!legend&&(farm.rod<2||seaCount()<3))el(box,'','Megalodon needs the Star rod and 3 ocean species ('+Math.min(3,seaCount())+'/3).');
   if(!preview&&exit===fishPanel&&!when&&!line&&left>0)btn(box,'Cast at '+classic.spots[spot],()=>{
    if(!classic.line&&catchLimit()>0&&canFishSpot(spot))classic.startLake(spot)
   })
  }
  note('Lengths are your personal bests. Green casts hook active legends first.'+(spots[0]<3?' New local fish get priority in freshwater.':' Green casts also improve your chances of rare fish.'));
  const n=measured().length;
  option('fish','Trophy album',n+' personal best'+(n===1?'':'s'),()=>{
   if(preview)back=again;else if(exit===fishPanel)back=fishPanel;
   shelf('All',null,again)
  })
 }
 // A flexible spine, tail and paired fins keep the silhouette legible from above.
 const shapes=new Map();
 // These silhouettes also swim in the aquarium's camera dives. Keep the
 // same hinge as the fishing line rig so tails remain connected on a jump.
 function reefModel(id,body,tail){
  const paper=0xfff4d9,teal=0x62ffea,ink=0x131e32;
  function eye(x,y,z,r){
   for(const s of [-1,1]){
    oval(body,paper,x,y,z*s,r,r,r*.424,12);
    oval(body,ink,x-r*.065,y,(z+r*.137)*s,r*.83,r*.839,r*.245,12);
    oval(body,0xffffff,x-r*.218,y+r*.182,(z+r*.242)*s,r*.222,r*.22,r*.076)
   }
  }
  function fin(parent,c,points){
   // Duplicate the back faces so each side of a fine fin catches the light.
   const xyz=points.flat(),faces=[],n=points.length;
   for(let i=2;i<n;i++)faces.push(0,i-1,i,n,n+i,n+i-1);
   shape(parent,geometry([...xyz,...xyz],faces),c,0,0,0)
  }
  function ribbon(parent,c,profile){
   const a=[],tri=[],sides=12;
   for(const [j,[x,y,ry,rz]] of profile.entries()){
    for(let i=0;i<sides;i++){
     const q=tau*i/sides;
     a.push(x,y+ry*Math.cos(q),rz*Math.sin(q));
     if(!j)continue;
     const p=(j-1)*sides+i,b=(j-1)*sides+(i+1)%sides;
     tri.push(p,b,p+sides,b,b+sides,p+sides)
    }
   }
   shape(parent,geometry(a,tri),c,0,0,0)
  }
  if(id==='sunRay'){
   const coral=0xe95638,orange=0xff9931;
   oval(body,coral,-.073,0,0,1.433,.327,.968,18);
   oval(body,0xffd991,-.082,-.062,0,1.363,.247,.925);
   for(const s of [-1,1]){
    const wing=(x,y,z)=>[x,y,z*s];
    fin(body,orange,[wing(-.552,.018,.312),wing(.021,.119,1.094),wing(.385,.334,1.338),wing(.269,.004,.683),wing(.516,0,.28)]);
    fin(body,coral,[wing(-.54,.039,.338),wing(.016,.137,1.08),wing(.256,.049,.583),wing(.34,.025,.316)]);
    for(let j=0;j<4;j++)oval(body,0xffd056,-.243+j*.116,.112,(.527+j*.064)*s,.063,.063,.067);
    const flap=oval(body,0xff8240,-.711,.025,.244*s,.486,.159,.134);
    flap.rotation.y=s*.46;flap.rotation.z=-.194
   }
   eye(-.587,.055,.307,.132);
   fin(body,coral,[[.34,.068,0],[.526,.311,0],[.552,.018,0]]);
   rod(tail,coral,[-.198,0,0],[.597,-.051,0],.069,8,.013);
   rod(tail,orange,[.59,-.051,0],[.851,.031,0],.014,7,.003)
  }else if(id==='starlight'){
   const purple=0x803eee,ice=0xbbfdff;
   ribbon(body,purple,[[-.949,0,.006,.006],[-.61,0,.237,.18],[-.273,0,.334,.21],[.048,0,.214,.18],[.106,0,.064,.073]]);
   for(const s of [-1,1]){
    oval(body,0xb96aff,-.581,.15*s,0,.777,.265,.184,11).rotation.z=s*.494;
    for(let j=0;j<4;j++)oval(body,j%2?ice:teal,-.636+j*.138,.103*Math.sin(j*2),s*(.167+j*.014),.064)
   }
   oval(body,0xb16afa,.213,0,0,.543,.481,.447,15);
   eye(.167,.013,.207,.26);
   for(let j=0;j<8;j++){
    const c=j%2?teal:0x7eacff;
    const v=(j-3.5)/3.5,z=.13*Math.sin(j*1.09),end=.417+.168*Math.sin(j*5);
    const y=v*.237;
    rod(body,c,[.29,.112*v,0],[.596,y,z],.063,7,.047);
    rod(tail,c,[-.015,y,z],[end*.61,y*1.62+.07*Math.sin(j),z*1.25],.049,7,.036);
    rod(tail,c,[end*.61,y*1.62+.07*Math.sin(j),z*1.25],[end,y*1.44,z],.036,7,.024);
    oval(tail,ice,end,y*1.44,z,.071)
   }
  }else if(id==='oarfish'){
   const silver=0xbadcf1,red=0xe64344;
   ribbon(body,silver,[[-.98,0,.01,.01],[-.878,0,.124,.076],[-.681,.028,.173,.128],[-.248,.028,.169,.097],[.337,-.091,.127,.069],[.624,-.079,.086,.039]]);
   ribbon(tail,silver,[[-.057,-.09,.097,.05],[.278,-.018,.072,.042],[.684,.079,.011,.011]]);
   eye(-.78,.04,.094,.13);
   for(let i=0;i<3;i++){
    const q=[-.972+.127*i,.374+.071*Math.sin(i),.003];
    rod(body,red,[-.673+i*.087,.128,0],q,.014);
    oval(body,red,...q,.05,.13,.037)
   }
   fin(body,red,[[-.808,.141,0],[-.557,.263,0],[.331,.104,0],[.593,.011,0],[-.074,.086,0]]);
   fin(tail,red,[[0,-.053,0],[.019,.049,0],[.683,.096,0]]);
   for(const s of [-1,1]){
    for(let j=0;j<7;j++)oval(body,0x436391,-.572+j*.147,.066-j*.014,s*(.122-j*.007),.051);
    fin(body,red,[[-.623,-.057,.083*s],[-.475,-.087,.113*s],[-.296,-.415,.188*s]])
   }
  }else if(id==='hammer'){
   const skin=0x647f98;
   ribbon(body,skin,[[-.84,0,.038,.093],[-.55,.014,.161,.176],[-.094,0,.221,.193],[.515,-.034,.096,.085],[.665,0,.072,.046]]);
   oval(body,skin,-.665,.017,0,.377,.202,1.321,14);
   oval(body,paper,-.223,-.093,0,1.18,.235,.346);
   eye(-.68,.039,.623,.101);
   for(const s of [-1,1])fin(body,skin,[[-.356,.024,.084*s],[-.011,-.158,.761*s],[.039,-.043,.092*s]]);
   fin(body,skin,[[-.272,.168,0],[.118,.593,0],[.086,.184,0],[.224,.136,0]]);
   fin(tail,skin,[[-.117,.016,0],[.573,.459,0],[.275,.013,0],[.437,-.251,0]])
  }else return false;
  return true
 }
 function model(id,gold=false){
  const key=id+gold;
  if(!shapes.has(key)){
   const body=group(null),tail=group(null),mega=id==='meg',idx=Math.max(0,classic.ids.indexOf(id)),r=brushSeed(idx*37+1807);
   const {palette:[dark,back,side,pale,tip],motion}=shoal.profile(id)||shoal.profile('sockeye');
   if(!reefModel(id,body,tail)){
    const color=gold?0xf6ae24:mega?0x38566b:back;
    const eel=['wolfEel','river7'].includes(id),round=['anglerfish','goldfish','clown','tang','bloom'].includes(id);
    const h=mega?.58:eel?.245:round?.78:.36+r()*.23,w=mega?.49:eel?.17:.28+r()*.15;
    if(['sword','marlin','sail'].includes(id))rod(body,dark,[-.56,.01,0],[-1.38,0,0],.066,6,.005);
    if(id==='anglerfish'){rod(body,tip,[-.24,.15,0],[-.56,.61,0],.024);oval(body,tip,-.59,.59,0,.174)}
    if(id==='sail'||id==='rockfish')for(let j=0;j<7;j++)tube(body,tip,-.26+j*.117,h*.61,0,.01,.106,.67-j*.042,4).rotation.z=-.35;
    if(id==='clown')for(let j=0;j<3;j++)oval(body,0xfff4d7,-.38+j*.425,0,0,.18,h*(j===1?1.04:.91),w*(j===1?1.04:.92));
    oval(body,color,0,0,0,1.59,h,w,16);
    oval(body,pale,0,-h*.205,0,1.46,h*.61,w*.93);
    for(const s of [-1,1]){
     oval(body,0xf4f0df,-.52,h*.073,s*w*.366,.112,.112,.05);
     oval(body,0x172e41,-.533,h*.073,s*w*.409,.069,.069,.033);
     if(id==='catfish')rod(body,dark,[-.67,-.064,s*.071],[-.92,-.21,s*.39],.019);
     oval(body,gold?color:side,-.05,-.03,s*w*.65,.45,.059,mega?.74:.38).rotation.y=-s*.78;
     if(!mega)for(let j=0;j<3+idx%4;j++)oval(body,idx%2?tip:side,j*.114-.23,h*.26,s*w*.334,.065,.088,.056)
    }
    if(mega){
     oval(body,0x462334,-.65,-.083,0,.34,.146,.343);
     for(let j=0;j<8;j++)tube(body,0xfff9e7,-.804+Math.abs(j-3.5)*.017,-.068,.033*(j-3.5),.024,0,.061,5)
    }
    tube(body,color,.12,h*.58,0,.012,.197,mega?.54:.31,4).rotation.z=-.44;
    for(let s of [-1,1])oval(tail,gold||mega?color:tip,.31,s*.133,0,.59,s>0&&mega?.26:.19,.086).rotation.z=s*.84;
    oval(tail,color,.056,0,0,.43,.21,.16);
   }
   bake(body,false);bake(tail,false);shapes.set(key,{body,tail,motion})
  }
  const root=group(null),m=shapes.get(key),tail=m.tail.clone();tail.position.x=.59;root.add(m.body.clone(),tail);return {root,tail,motion:m.motion}
 }
 function start(spot){
  document.body.classList.add('wyFish');
  const sea=spot>=3,ice=!sea&&seasonIndex()===3,boat=spot>=6;
  const v=view={...W.world(ice),sea,ice,boat,school:[],rings:[],rod:[],line:[],drops:[],person:W.person(),time:0};
  const {scene,person}=v,g=v.g=group(scene),r=brushSeed(677+spot);
  if(farm.minutes>1060||farm.minutes<462){
   scene.background.set(0x385386);scene.fog.color.copy(scene.background);
   scene.children[1].color.set(0x9eadff);scene.children[1].intensity=1.1;
   oval(g,0xfff4cf,7,7,29,2.7)
  }
  const water=v.water=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshPhongMaterial({color:sea?0x1476a0:0x36a6aa,transparent:true,opacity:.51,depthWrite:false,shininess:51}));
  water.rotation.x=-pi/2;scene.add(water);
  box(g,sea?0x10456a:0x196b72,0,-2.58,0,122,.24,122);
  for(let i=0;i<154;i++){
   const x=38*r()-19,z=r()*32-3;
   if(!ice)oval(g,sea?0x65c8dc:0x8ce4dc,x,.011,z,.41+r()*1.13,.013,.029+r()*.048);
   if(!sea&&Math.abs(x)>5&&z<12){
    if(!ice)oval(g,0x6aab56,x,.034,z,.57,.012,.46);
    if(i%6===0)tube(g,0x8caf53,x,.43,z,.033,.066,1.4)
   }
  }
  for(let i=0;i<30;i++){
   const x=r()*64-32,z=sea?34+r()*10:16+r()*4;
   gem(g,sea?0x46838f:ice?0xb9d3de:0x578768,x,-.61,z,9,3+r()*8,7,1);
   if(!sea)W.pine(g,x,z-3,1.1+r(),ice)
  }
  if(ice){
   box(g,0xddf4f5,0,.014,14,82,.19,14);
   box(g,0xd5eff7,0,.014,-3,82,.19,12);
   for(const s of [-1,1])box(g,0xddf4f5,s*21.9,.014,5,40,.19,5);
   for(let j=0;j<20;j++)gem(g,0xc8ecff,Math.cos(j*pi/10)*2.49,.041,5+2.35*Math.sin(j*pi/10),1.28,.32,.93)
  }else if(boat){
   oval(g,0x974535,0,.16,-.7,3.71,1.1,5.25);
   oval(g,0xf7cb77,0,.41,-.7,3.83,.59,5.36);
   oval(g,0x5c828a,0,.59,-.7,3.58,.43,4.93);
   for(const s of [-1,1])box(g,0xffd89a,0,.81,s*.87-.88,3.28,.13,.47)
  }else{
   for(let j=-8;j<3;j++)box(g,j%2?0xbc774a:0xd39657,0,.32,j*.44,4.7,.27,.427);
   for(const s of [-1,1]){
    tube(g,0x7e492f,s*2.11,.25,.61,.18,.23,1.63);
    tube(g,0xffcd86,s*2.11,1.07,.61,.19,.19,.098)
   }
  }
  bake(g,false);
  person.root.position.y=boat?.89:ice?.11:.46;person.can.visible=false;scene.add(person.root);
  for(let j=0;j<6;j++){
   const m=model(['trout','goldfish','bass'][j%3]);v.school.push(m);scene.add(m.root);m.root.scale.setScalar(.31+.24*r())
  }
  for(let i=0;i<9;i++)v.rod.push(tube(scene,i===0?0xab6335:i%3===2?0xf1b735:0x213042,0,0,0,.018,.018,1));
  for(let i=0;i<12;i++)v.line.push(tube(scene,0xffffff,0,0,0,.011,.011,1,5));
  const float=v.float=group(scene);
  oval(float,0xfffce9,0,0,0,.29,.41,.29);
  oval(float,0xfb4432,0,.086,0,.3,.32,.3);
  tube(float,0x3c3024,0,.27,0,.026,.028,.43);
  oval(float,0xffed45,0,.46,0,.11);
  const reel=v.reel=group(scene);
  tube(reel,0xffba33,0,0,0,.127,.127,.133).rotation.z=pi/2;
  box(reel,0x192f44,.093,.09,0,.05,.233,.035);
  box(reel,0xab653c,.169,.185,0,.126,.052,.063);
  for(let j=0;j<3;j++){const o=ring(scene,0xe5fff5,0,.032,0,1,.016);o.rotation.x=-pi/2;v.rings.push(o)}
  for(let j=0;j<16;j++)v.drops.push(oval(scene,0xe1faff,0,0,0,.075,.14,.07));
  v.shadow=group(scene);oval(v.shadow,0x123f56,0,0,0,9,.066,2.41,22);
  for(const s of [-1,1]){
   oval(v.shadow,0x123f56,-1,0,s*.92,1.17,.065,3.21).rotation.y=-s*.41;
   oval(v.shadow,0x123f56,4.19,0,s*.69,2.01,.046,.81).rotation.y=-s*.82
  }
 }
 function segment(o,a,b,w){
  const e=b.clone().sub(a);o.position.copy(a).lerp(b,.5);o.scale.set(w,e.length()+.006,w);o.quaternion.setFromUnitVectors(up,e.normalize())
 }
 function stop(){
  if(!view)return;
  view.g.children[0]?.geometry.dispose();view.water.material.dispose();view.water.geometry.dispose();
  view.scene.clear();view=null;photo=null;dirty=true;document.body.classList.remove('wyFish')
 }
 function portrait(v){
  if(photo)return;
  const {person,scene,cam,catcher}=v;
  [...v.line,...v.rod,...v.rings,...v.drops,v.float,v.shadow,v.reel].forEach(o=>o.visible=false);
  const y=person.root.position.y;
  person.root.rotation.y=0;person.animate(.08,0,0,false,{portrait:true});
  for(const {a,s,elbow} of person.arms){a.rotation.set(-1.02,0,s*.21);elbow.rotation.x=-.72}
  person.can.visible=false;
  const fish=catcher.root;
  fish.position.set(0,y+1.04,.55);fish.rotation.set(0,0,-.09);fish.scale.setScalar(v.id==='meg'?1.37:.85);
  cam.aspect=1.93;cam.fov=36;cam.updateProjectionMatrix();
  cam.position.set(0,y+1.62,3.14);cam.lookAt(0,y+1.29,0);W.draw(scene,cam);
  const pic=document.createElement('canvas');pic.width=612;pic.height=318;
  pic.getContext('2d').drawImage(canvas,0,0,612,318);photo=pic.toDataURL('image/jpeg',.88);
  cam.aspect=innerWidth/innerHeight;cam.fov=52;cam.updateProjectionMatrix();cam.position.set(4,6.1,-5);cam.lookAt(0,1,3);W.draw(scene,cam)
 }
 function render({stage,f,spot,prize,t,elapsed,pull,held,calm,aim}){
  const v=view;if(!v)return;
  // Keep the SVG meter responsive. Slow only the separate 3D scene,
  // and draw immediately when input, bite stage or orientation changes.
  if(horizon.h.quality===0&&!prize){
   if(v.frameStage===stage&&v.frameHeld===held&&v.frameW===innerWidth&&v.frameH===innerHeight&&t-v.time<1/30-.0005)return;
   v.frameStage=stage;v.frameHeld=held;v.frameW=innerWidth;v.frameH=innerHeight
  }
  const {person,scene,cam,ice}=v,id=f?.id||prize?.id;
  if(id&&v.id!==id){
   if(v.catcher)scene.remove(v.catcher.root);
   v.id=id;v.catcher=model(id);scene.add(v.catcher.root)
  }
  if(prize)return portrait(v);
  const fight=stage==='fight',bite=stage==='bite',mega=id==='meg',age=f?elapsed-(f.castTime??f.at-3.45):0;
  const dt=clamp(t-v.time,0,.09);v.time=t;
  const progress=fight?f.progress/100:0,cast=clamp(age/.72,0,1),jump=fight&&!calm?Math.pow(Math.max(0,Math.cos(f.time*2.38)),4):0;
  const wind=f&&!calm?Math.sin(pi*clamp(age/.44,0,1)):0;
  const bend=fight?(pull?.91:.56)+f.tension*.004:bite?.4:.14;
  person.animate(dt,t,0,false,{});person.can.visible=false;person.root.rotation.y=-.16;
  for(const {a,elbow,s} of person.arms){
   a.rotation.set(-1.11-wind*.81+(s<0?.15:0),0,-s*.4);
   elbow.rotation.x=-.46+(held?.26*Math.sin(t*14):0)
  }
  const from=person.arms[1].elbow.localToWorld(V(.043,-.246,.042));
  const tip=from.clone();
  for(let j=0;j<9;j++){
   const angle=.59+wind*1.25+(fight?.53:0)-bend*j/9;
   const to=tip.clone().add(V(.023,.369*Math.sin(angle),.369*Math.cos(angle)));
   segment(v.rod[j],tip,to,.043-.0034*j);
   if(j===0){v.reel.position.copy(to);v.reel.position.y-=.11;if(held)v.reel.rotation.x+=dt*14}
   tip.copy(to)
  }
  const reach=ice?5:7.2-progress*3.15;
  const offset=((f?.aim??aim)-.5)*(ice?2:4);
  const goal=V(offset+(fight?Math.sin(t*2.41)*(ice?.54:1.12):0),bite?-.22:.116+.058*Math.sin(5*t),reach);
  const bob=f?tip.clone().lerp(goal,cast):tip.clone().add(V(0,-.86,.13));
  if(f&&cast<1)bob.y+=Math.sin(cast*pi)*1.38;
  v.float.position.copy(bob);v.float.rotation.z=.12*Math.sin(t*6);v.float.visible=!fight;
  let end=bob;
  v.shadow.visible=mega;
  if(f){
   const m=v.catcher,scale=mega?4.43:classic.fish[id].legend?1.13:.73;
   const chase=clamp(1-age/Math.max(.1,f.at-f.castTime),0,1);
   m.root.position.set(goal.x+(mega?12:4)*chase,(-.38+(fight?jump*1.6:0))*scale,reach+(ice?1:3)*chase);
   m.root.rotation.set(0,Math.sin(t*2)*.43,-jump*.54);m.root.scale.setScalar(scale);
   m.tail.rotation.y=Math.sin(t*tau*(fight?1.7:1)/m.motion[0])*m.motion[1]*.037;
   if(fight)end=m.root.localToWorld(V(-.69,0,0));
   if(mega){
    v.shadow.position.set(8*Math.sin(age*.94-1.1),-.098,1.85+2*Math.cos(age));v.shadow.rotation.y=.38;v.shadow.visible=!fight||jump<.04;
    if(!fight)m.root.position.z=reach*cast
   }
  }
  let cur=tip;
  for(let j=0;j<v.line.length;j++){
   const u=(j+1)/v.line.length,b=tip.clone().lerp(end,u);
   b.y-=Math.sin(pi*u)*(fight?.043:.22);segment(v.line[j],cur,b,.012);cur=b
  }
  v.school.forEach(({root,tail},i)=>{
   root.visible=!ice&&!mega;
   root.position.set(Math.cos(i+t*.51)*(3+i),-.21-i*.071,6+Math.sin(i+t*.51)*3);
   root.rotation.y=pi/2-t*.51-i;tail.rotation.y=Math.sin(t*7+i)*.6
  });
  v.rings.forEach((o,i)=>{
   const q=(t*.68+i/3)%1;o.position.set(goal.x,.043,reach);o.scale.setScalar(.18+q*(mega?3.3:.94));
   o.visible=cast>=1&&q<.91
  });
  v.drops.forEach((o,i)=>{
   const q=(t*2+i/16)%1;o.visible=!calm&&(jump>.04||bite||cast===1&&age<1.03);
   o.position.set(goal.x+q*Math.sin(i*14)*1.26,.12+Math.sin(q*pi)*(mega?1.8:.63),reach+q*Math.cos(i*14)*1.27)
  });
  cam.aspect=innerWidth/innerHeight;
  const wide=cam.aspect>1.1,zoom=mega&&!calm?1.35:1;
  cam.fov=wide?51:58;cam.updateProjectionMatrix();
  cam.position.set((wide?4.41:2.61)*zoom,(wide?4.62:5.41)*zoom,-(wide?4.9:5.36)*zoom);
  cam.lookAt(0,wide?.39:.73,wide?2.45:3.3);
  W.draw(scene,cam)
 }
 return {get enabled(){return !d.flat},get photo(){return photo},start,stop,render,club,tripLink,outlook,plan,pinned,bestNote,record,settle,aimBonus,cast,model,segment}
})();
