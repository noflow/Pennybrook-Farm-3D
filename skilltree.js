'use strict';
// Progress is read from durable farm records. Only digs, bar output and
// completed animal chores needed new lifetime counters.
const skillTree=(()=>{
 const {page,shelf}=valleyBook;
 const count=v=>Object.values(v||{}).filter(Boolean).length;
 const sum=v=>Object.values(v||{}).reduce((s,n)=>s+(Number.isSafeInteger(n)&&n>0?n:0),0);
 const visits=()=>new Set([...Object.keys(farm.rambles.visits||{}),...farm.discoveries.map(i=>'trail'+i)]).size+
  count(farm.sightings)+leafTrail.count()+Number(!!farm.leafTrail?.chest)+Number(!!farm.leafTrail?.fox);
 const dug=()=>Math.max(sum(mining.cleared),mining.digs||0);
 const tended=()=>Math.max(Object.keys(farm.barnBest||{}).length,farm.ranch.tasks||0);
 const built=()=>sum(craft.made)+craft.pickaxe+craft.axe+(craft.barsMade||0);
 const table={
  grow:['sprout','Farming','harvested plots',()=>farm.harvest,[5,16,45],[
   ['Deep can','One more pour per refill.','can'],
   ['Seed saver','Your first regular field harvest each day returns a seed.','wheat'],
   ['Harvest star','An extra crop on your first regular field harvest each day.','basket']
  ],'Harvest ripe plants by hand or with machinery. One plot counts once, even if you picked a giant.'],
  fish:['fish','Fishing','fish caught',()=>sum(farm.catches),[4,11,28],[
   ['Long day','One more catch each day.','sun'],
   ['Cool reel','The line cools faster when you let go.','drop'],
   ['Pond keeper','Your first catch of the day also packs two fish rations.','fish']
  ],'Land a fish anywhere. Lessons and fish you raise at the pond are for practice.'],
  mine:['pickaxe','Mining','rocks or deposits',dug,[4,12,30],[
   ['Stone pocket','An extra stone on the first rock or mine deposit each day.','rock'],
   ['Ore scout','Your first mine deposit each day also gives copper ore.','copper'],
   ['Crystal eye','One extra quartz with your first mine deposit each day.','quartz']
  ],'Buy the pickaxe in town. Break rocks outside or work deposits inside Starfall Mine.'],
  cook:['cookpot','Cooking','dishes cooked',()=>sum(farm.cooked),[3,8,16],[
   ['Lunch box','Keep five harvest bonuses from meals instead of three.','supper'],
   ['Veggie basket','A fresh carrot after the first dish you cook each day.','carrot'],
   ['Share a plate','An extra serving of your first recipe each day.','cookpot']
  ],'Finish a dish at the farmhouse stove. Bonus portions never count as extra practice.'],
  care:['cow','Animal care','barn chores',tended,[4,14,40],[
   ['Vet partner','A paid vet visit costs 10 coins.','heart'],
   ['Breakfast club','First barn chore each day gives one portion of grain mix.','corn'],
   ['Herd friend','Each daily product chore earns an extra half heart.','pawPrint']
  ],'Collect products from grown animals. Milking stations count. Practice games do not.'],
  trail:['compass','Exploration','places and finds',visits,[4,10,20],[
   ['Flower scout','One extra wildflower on the first bunch you pick each day.','flower'],
   ['Berry basket','One extra wild berry or mushroom on your first forage each day.','berryWild'],
   ['Trail guide','First forage of the day brings a wildflower, or a berry if you picked flowers.','compass']
  ],'Visit new stops, spot wildlife, discover tiny friends and follow the treasure map. Each discovery counts once.'],
  build:['build','Crafting','crafts and bars',built,[3,9,22],[
   ['Save offcuts','Keep one wood on the first workbench project that uses two or more wood each day.','wood'],
   ['Wide furnace','Smelt up to seven bars at a time.','furnace'],
   ['Master smith','New furnace jobs take nine farm minutes per bar instead of twelve.','copperBar']
  ],'Use the workbench or furnace. Count each tool upgrade, finished object and completed bar.']
 };
 const keys=Object.keys(table);
 const levels=[5,10,20];
 const stage=k=>{
  const row=table[k],value=row[3](),[a,b,c]=row[4];
  const level=value<a?1+Math.floor(4*value/a):value<b?5+Math.floor(5*(value-a)/(b-a)):value<c?10+Math.floor(10*(value-b)/(c-b)):20;
  const done=levels.filter((_,i)=>trained(k,i)).length;
  return {value,level,done,next:levels[done],ready:level>=levels[done]}
 };
 const available=()=>openBeds()>0&&!voyage;
 const pending=()=>keys.filter(k=>stage(k).ready).length;
 const points=()=>keys.reduce((n,k)=>n+stage(k).done,0);
 const label=()=>pending()?pending()+' ready to learn':points()+' / 21 skills learned';
 function book(msg=''){
  if(!available())return;
  page('Skill trees','star',()=>shelf('keepsakes'),msg);
  note('Pick a skill at level 5. Learn the other at 10, then your specialty at 20. All free.');
  note('Farm level '+(1+Math.floor(farm.skillXP/100))+' · '+farm.skillXP%100+' / 100 XP · '+points()+(points()===1?' skill learned.':' skills learned.'));
  for(const k of keys){
   const [art,name,unit]=table[k],s=stage(k);
   const b=option(art,name+' · Level '+s.level,s.done===3?'★ Mastered':s.ready?'Choose a skill!':s.value+' '+unit+' · Next at '+table[k][4][s.done],()=>branch(k));
   if(s.ready)b.classList.add('skillReady')
  }
 }
 function branch(k,msg=''){
  const [art,name,unit,,goals,branches,hint]=table[k],s=stage(k);
  page(name+' · Level '+s.level,art,()=>book(),msg);
  note(hint);
  const n=goals[s.done]||goals[2];
  const bar=wardrobeElement(content,'skillMeter');
  const meter=wardrobeElement(bar,'','','progress');meter.max=n;meter.value=Math.min(n,s.value);
  meter.setAttribute('aria-label',name+' progress in '+unit);
  wardrobeElement(bar,'',s.value+' '+unit+(s.done===3?' · Mastered':s.ready?' · Ready!':' · Need '+(n-s.value)+' more'));
  const tree=wardrobeElement(content,'skillTree');
  for(const [i,[title,help,ic]] of branches.entries()){
   const done=trained(k,i),need=i===2?20:s.done?10:5;
   const open=!done&&s.ready&&(i<2?s.done<2:s.done===2);
   const b=wardrobeElement(tree,'','','button');b.disabled=!open;
   b.classList.add(done?'skillOn':open?'skillPick':'skillLocked');
   b.innerHTML=icon(ic)+'<b>'+(done?'✓ Learned':open?'Choose':'Level '+need)+'</b><strong>'+title+'</strong><small>'+help+'</small>';
   b.onclick=()=>{if(b.isConnected&&open)ask(k,i)}
  }
  if(s.ready)note(s.done===0?'Choose either skill now. The other stays here for level 10.':s.done===1?'Pick up your second skill!':'Choose your specialty!');
  if(k==='trail')lostVale.link();
  option('star','All skill trees',label(),()=>book())
 }
 function allowed(k,i){
  const s=stage(k);
  return s.ready&&!trained(k,i)&&(i===2?s.done===2:s.done<2)
 }
 function ask(k,i){
  if(!allowed(k,i))return branch(k);
  const [title,help,art]=table[k][5][i];
  page(title,art,()=>branch(k));
  note(help);
  if(!stage(k).done)note('Learn the other skill at level 10. Both stay on your farm.');
  const b=option('star','Learn '+title,'Free · No XP spent',()=>{
   if(!b.isConnected||!allowed(k,i))return;
   const ok=estate.saveChange(()=>{
    const book=farm.skillTree??={};(book[k]??={})[i]=farm.day;return true
   });
   branch(k,ok?'✓ '+title+' learned!':estate.retry())
  });
  option('exit','Choose later','Keep your progress',()=>branch(k))
 }

 function daily(k,i,fn){
  if(!trained(k,i))return false;
  const days=farm.skillTree.days??={},id=k+i;
  if(days[id]===farm.day)return false;
  days[id]=farm.day;fn?.();return true
 }
 function extra(b){
  return Number(!!b&&!b.heirloom&&trained('grow',2)&&farm.skillTree.days?.grow2!==farm.day)
 }
 function harvest(b){
  if(b.heirloom)return 0;
  daily('grow',1,()=>{farm.stock[b.id]++});
  return Number(daily('grow',2))
 }
 function gather(s,tool){
  const gains=[],extra=k=>{
   craft.bag[k]=owned(k)+1;
   gains.push('+1 '+resources[k][0].toLowerCase())
  };
  if(tool==='pickaxe'||s.level!=null){
   mining.digs=dug()+1;
   daily('mine',0,()=>extra('rock'));
   if(s.level!=null){
    daily('mine',1,()=>extra('copper'));
    daily('mine',2,()=>extra('quartz'))
   }
  }
  if(s.mat==='flower')daily('trail',0,()=>extra(s.mat));
  if(s.mat==='mushroom'||s.mat==='berryWild')daily('trail',1,()=>extra(s.mat));
  if(['mushroom','berryWild','flower'].includes(s.mat))daily('trail',2,()=>extra(s.mat==='flower'?'berryWild':'flower'));
  return gains.length?' · '+gains.join(' · '):''
 }
 function cooked(d){
  daily('cook',1,()=>{farm.goods[0]++});
  return daily('cook',2,()=>pack(d.name))
 }
 function product(){
  farm.ranch.tasks=tended()+1;
  return daily('care',1,()=>{farm.ranch.grain++})
 }
 function offcut(cost){
  if(cost.wood>=2)return daily('build',0,()=>{craft.bag.wood=owned('wood')+1})
 }
 function go(){
  if(available())option('star','Skill trees',label(),()=>book())
 }
 valleyBook.add('keepsakes','star','Skill trees',label,()=>book(),available,()=>!!pending());
 const canShare=()=>trained('cook',2)&&farm.skillTree.days?.cook2!==farm.day;
 return {book,stage,extra,harvest,gather,cooked,canShare,product,offcut,go}
})();
