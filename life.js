'use strict';
// A pin stores a choice, never a copied route or a second set of quest counters.
const life=(()=>{
 const read=()=>farm.life||{},data=()=>farm.life??={};
 const {page}=valleyBook;
 const change=(fn,next,retry=menu)=>{
  const ok=estate.saveChange(()=>fn(data())!==false);
  if(ok){ownWorld.sync();next()}else retry(canSave?'That changed. Try again.':estate.retry())
 };
 const stop=id=>()=>ownWorld.go(id);
 const speak=i=>()=>visitNeighbour(i);
 const route=k=>()=>goTo(k);
 const tasks=[
  ['carrot','Water a carrot','Grandma','Put a carrot in the brown soil. Then give it one drink.',()=>chapter()>0||farm.beds.some(b=>b?.id===0&&b.wet),()=>growing.next()],
  ['build','Mend the fence','Gus','Can you fit all three boards? I left them by the house.',()=>chapter()>1,()=>chapter()===1?growing.fence():growing.next()],
  ['heart','Meet Finn','Rosie','Look for my friend Finn. He knows every bend in the river.',()=>!!farm.friends[1],speak(1)],
  ['basket','Sell a crop','Rosie','Bring a ripe carrot to my counter. I’ll buy it for soup.',()=>chapter()>2,()=>chapter()===2?growing.next():growing.path()],
  ['fish','Find Willow Bend','Finn','Follow the water to the free fishing rod. Look for lily pads!',()=>!!farm.rambles.visits.fish,route('fish')],
  ['town','Visit the square','Hazel','Walk over the bridge. Can you find the fountain?',()=>!!farm.rambles.visits.square,route('square')],
  ['tent','Find Pine camp','Mina','Follow our lanterns into the trees. An owl lives there.',()=>!!ownWorld.get().visits?.pine,stop('pine')]
 ];
 const earned=i=>!!read().stickers?.[i];
 const count=()=>tasks.filter((_,i)=>earned(i)).length;
 const available=i=>i<farm.day&&i>=0&&i<tasks.length;
 const suggested=()=>tasks.findIndex((q,i)=>available(i)&&!earned(i));
 function invite(i=suggested()){
  if(!openBeds()||i<0||!available(i)||earned(i))return;
  const [art,title,who,line,done,go]=tasks[i],ready=done();
  option(art,ready?'Get sticker · '+title:who+' · '+title,ready?'One seed for your garden':line,()=>lesson(i)).classList.add('lifeInvite')
 }
 function lesson(i,msg=''){
  const [art,title,who,line,done,go]=tasks[i];
  page(title,art,week,msg);
  note(who+' says “'+line+'”');
  if(earned(i))note('★ Sticker in your book!');
  else if(done())option('star','Keep my sticker','Get a carrot seed',()=>change(d=>{
   if(!done()||earned(i)||!available(i))return false;
   (d.stickers??={})[i]=farm.day;farm.stock[0]++;
   if(d.pin==='week'+i)delete d.pin
  },()=>week('★ '+title+'! You earned a carrot seed.'),week));
  else{
   if(i===1&&!chapter())note('Water a carrot and sleep first.');
   if(i===3&&chapter()<2)note('Finish the fence first.');
   option('boot','Show me how','Pin this job and start',()=>pin('week'+i,go))
  }
  option('orders','Sticker book',count()+' of 7',week)
 }
 function week(msg=''){
  page('My first week','star',today,msg);
  note(count()===7?'All seven! Grandma saved your first week in her book.':'One new invitation each morning. Finish any time.');
  const tile=simpleUI.grid();
  tasks.forEach(([a,t,w],i)=>{
   const b=tile(a,available(i)?t:'Day '+(i+1),()=>lesson(i),earned(i)?'★ Done':available(i)?w:'Tomorrow or later');
   b.disabled=!available(i)
  });littleMenu.tidy(Math.floor(Math.max(0,suggested())/4))
 }
 function pin(id,go){
  change(d=>{d.pin=id},()=>{closePanel();go?.()},today)
 }
 function chosen(){
  let key=read().pin;
  if(key==='off')return;
  if(typeof key==='string'&&/^friend[0-4]$/.test(key)){
   const id=Number(key.at(-1));
   if(farm.friends[id]?.quest&&storyOf(id)){
    const o=objective(id),q=storyOf(id);
    return [portraitKey(id),o.ready?'See '+villagers[id].name:q[0],o.progress.split('  ').at(-1),o.ready?speak(id):()=>questPage(id,false)]
   }
  }
  if(typeof key==='string'&&key.startsWith('week')){
   const i=+key.slice(4);
   if(available(i)&&!earned(i)){
    const [ic,t,w,l,done,go]=tasks[i];
    return [ic,done()?'Get sticker':t,count()+'/7',()=>done()?lesson(i):go()]
   }
  }
  if(key==='forest'&&read().pages!==7)return ['orders','Missing pages',pageCount()+'/3',stop(nextPage())];
  if(key==='friends'&&Object.keys(farm.friends).length<5)return ['heart','Meet friends',Object.keys(farm.friends).length+'/5',speak(villagers.findIndex((_,i)=>!farm.friends[i]))];
  if(!key&&chapter()===9)return;
  const [a,t,spot]=goal();
  if(chapter()===9)return [a,t,'',()=>spot?travel(spot,true):guidebook.planner()];
  const i=suggested();
  if(!key&&i>=0&&t==='Play or sleep')return [tasks[i][0],tasks[i][4]()?'Get sticker':tasks[i][1],count()+'/7',()=>lesson(i)];
  const progress=chapter()===1?(horizon.h.rails||0)+'/3':chapter()===0?farm.beds.filter(b=>b?.wet).length+'/3':'Ch. '+(chapter()+1);
  return [a,t,progress,()=>growing.next()]
 }
 const chip=document.createElement('button');chip.id='lifePin';chip.hidden=true;$('#hud').append(chip);
 chip.onclick=()=>{if(!work&&!doorMotion&&!panel.open&&!destination)chosen()?.[3]()};
 let nextPaint=0;
 function hud(){
  const hide=!simpleUI.on||!openBeds()||!!(room||work||voyage||doorMotion||destination||greenroads.driving||studio||interiorEdit||panel.open);
  if(hide){chip.hidden=true;return}
  if(!chip.hidden&&clock<nextPaint)return;
  nextPaint=clock+.3;
  const q=chosen();chip.hidden=!q;
  if(!q)return;
  const title=q[1]+' '+q[2];
  if(chip.title!==title){
   chip.title=title;chip.innerHTML=icon(q[0])+'<span></span><b></b>';
   chip.querySelector('span').textContent=q[1];chip.querySelector('b').textContent=q[2];
   chip.setAttribute('aria-label','Follow '+title)
  }
 }
 function today(msg='',details=false){
  if(littleMenu.active()&&!details)return littleMenu.day(msg,chosen());
  page('Play or sleep','sun',menu,msg);
  invite();
  option('orders','The Pennybrook Post','Read today’s paper',()=>porchClub.paper());
  option('moon','Bedtime','Walk home and grow your watered plants',()=>homeTrip('bed'));
  option('star','My first week',count()+' of 7 stickers',week);
  option('compass','Choose a quest','Pin one job or hide the pin',pins);
  option('fish','Try fishing','Free rod at Willow Bend',route('fish'));
  option('heart','Visit a friend','Walk together in town',()=>adventures.show('friends'));
  if(littleMenu.active()){simpleUI.returnTo(today);littleMenu.tidy()}
 }
 function pins(){
  page('Choose a quest','compass',today);
  const pick=(k,a,name,sub)=>option(a,(read().pin===k?'✓ ':'')+name,sub,()=>pin(k));
  for(const [id,v] of villagers.entries())if(farm.friends[id]?.quest&&storyOf(id))
   pick('friend'+id,portraitKey(id),storyOf(id)[0],v.name+' · '+objective(id).progress);
  pick('farm','sprout',goal()[1],'Follow the farm path');
  const i=suggested();if(i>=0)pick('week'+i,tasks[i][0],tasks[i][1],count()+'/7 first week stickers');
  if(Object.keys(farm.friends).length<5)pick('friends','heart','Meet all five friends',Object.keys(farm.friends).length+'/5 met');
  if(read().pages!==7)pick('forest','orders','Grandma’s missing pages',pageCount()+'/3 found');
  pick('off','exit','Hide pin','Keep playing at your own pace');littleMenu.tidy()
 }
 const pageCount=()=>[1,2,4].filter(n=>read().pages&n).length;
 const nextPage=()=>['forest','deep','islet'].find((_,i)=>!(read().pages&(1<<i)))||'forest';
 const full=()=>chapter()<9?growing.menu('',true):simpleUI.menu(true);
 function menu(msg=''){
  if(littleMenu.active())return littleMenu.menu(msg);
  if(!openBeds())return full();
  if(voyage)return simpleUI.menu(true);
  page('Farm menu','bag',null,msg);
  const q=chosen();
  if(q)option(q[0],q[1],(q[2]?q[2]+' · ':'')+'Follow this quest',()=>{closePanel();q[3]()} ).classList.add('rootsAction');
  const tile=simpleUI.grid();
  tile('sprout','Garden',()=>growing.garden(),farm.beds.filter(dry).length+' dry');
  tile('sun','My day',today,'Play or sleep');
  tile('compass','Explore',()=>brook.outings(),'Walk there');
  tile('bag','My bag',()=>valleyBook.bag('All',menu));
  tile('orders','Village life',()=>porchClub.menu(),'News & play');
  tile('orders','Journal',valleyBook.open);
  tile('heart','Friends',()=>adventures.show('friends'));
  tile('moon','Bedtime',()=>homeTrip('bed'));
  tile('star','My quests',pins);
  tile('home','My home',()=>seasonsBook.home());
  tile('build','All tools',full,'Build & more');
  tile('menu','System',simpleUI.settings);
  tile('boot','Undo',undo,'My last change');
  if(chapter()>=4)tile('hen','Animals',()=>goTo('barn'));
  if(room)tile('atlas','Map',openValleyMap)
 }
 function priority(s){
  if(!simpleUI.on)return 0;
  if(s.kind==='plot'){
   const b=farm.beds[s.index];
   return !b?seedKeepers.any()?-.12:.66:b.stress||dry(b)||ready(b)||soilCare.weeds(s.index)?-.72:1.22
  }
  return s.livestock||s.kind==='valleyStop'||s.kind==='friend'?-.19:0
 }
 let reconsiderAt=0;
 function reconsider(s){
  if(!simpleUI.on||clock<reconsiderAt)return false;
  reconsiderAt=clock+.24;
  return s.kind==='plot'||s.kind==='friend'||s.kind==='valleyStop'||s.kind==='gather'
 }
 let receipt;
 function bought(title,price,valid,apply){
  if(canSave&&price>0)receipt={title,price,valid,apply,day:farm.day}
 }
 const usable=r=>r&&r===receipt&&r.day===farm.day&&r.valid();
 function refund(back){
  const r=receipt;if(!usable(r))return;
  return option('coin','Undo · '+r.title,'Get '+r.price+' coins back',()=>{
   if(!usable(r))return back('That item has changed.');
   change(()=>{r.apply();farm.coins+=r.price},()=>{receipt=null;back('Returned! Your coins are back.')},back)
  })
 }
 let lastMove;
 function moved(key,before){
  const after=JSON.stringify(farm[key]);
  if(after!==JSON.stringify(before))lastMove={key,before,after,day:farm.day}
 }
 const canMoveBack=m=>m&&m.day===farm.day&&m.after===JSON.stringify(farm[m.key]);
 const canUndo=()=>valleyBook.hasUndo()||usable(receipt)||canMoveBack(lastMove);
 function undo(msg=''){
  page('Undo','boot',menu,msg);
  valleyBook.undoLinks(undo);
  const m=lastMove;
  if(canMoveBack(m)){
   const yard=m.key==='yard';
   option('build',yard?'Undo farm move':'Undo furniture move',yard?'Preview in the designer, then save.':'Preview in the farmhouse, then save.',()=>{
    if(yard){
     openStudio();if(!studio)return;
     remember(layoutClone(studio.layout));studio.layout=layoutClone(m.before);planYard();fitSquares();hintYard('Previous layout. Save to keep it.')
    }else{
     if(!room?.interior)return homeTrip('restoreRoom');
     restoreRoom()
    }
   })
  }
  if(!content.querySelector('.choice'))note('You’re all caught up. Return a new seed or tool here before using it. Use Undo while moving furniture or buildings.');
  note('Keep this game open. Receipts last until bedtime.')
 }
 function restoreRoom(){
  if(!room?.interior||lastMove?.key!=='cottage'||lastMove.day!==farm.day||lastMove.after!==JSON.stringify(farm.cottage))return;
  editCottage();if(!interiorEdit)return;
  interiorEdit.history.push(copyRoom(interiorEdit.draft));interiorEdit.draft=copyRoom(lastMove.before);refreshLayout(true);roomHint('Previous room. Save to keep it.')
 }
 function seedGroup(i){return [[0,1,2,3,6,8,10,11,16],[4,5,20],[7,12,13,14,15,17],[9,18,19]].findIndex(g=>g.includes(i))}
 function seedTabs(bulk,group){
  const tile=simpleUI.grid();
  [['carrot','Garden'],['berry','Fruit'],['wheat','Grain'],['sunflower','Flowers & fibre']].forEach(([a,t],j)=>{
   if(!seeds.some((_,i)=>seedForSale(i)&&seedGroup(i)===j))return;
   tile(a,(j===group?'✓ ':'')+t,()=>supplyPanel('',bulk,j))
  })
 }
 return {canUndo,full,pins,pin,moved,restoreRoom,data,read,change,menu,today,week,invite,hud,priority,reconsider,bought,refund,undo,seedGroup,seedTabs,pageCount,nextPage,build:()=>brook.build(),tick:dt=>brook.tick(dt)}
})();
