'use strict';
// A pin stores a choice, never a copied route or a second set of quest counters.
const life=(()=>{
 const read=()=>farm.life||{},data=()=>farm.life??={};
 const {page}=valleyBook;
 const change=(fn,next,retry=menu)=>{
  const ok=estate.saveChange(()=>fn(data())!==false);
  if(ok){ownWorld.sync();next()}else retry(canSave?'That changed. Try again.':estate.retry())
 };
 const route=k=>()=>goTo(k);
 const tasks=[
  ['carrot','Water a carrot','Grandma','Put a carrot in the brown soil. Then give it one drink.',()=>chapter()>0||farm.beds.some(b=>b?.id===0&&b.wet)],
  ['build','Mend the fence','Gus','Can you fit all three boards? I left them by the house.',()=>chapter()>1],
  ['heart','Meet Finn','Rosie','Look for my friend Finn. He knows every bend in the river.',()=>!!farm.friends[1]],
  ['basket','Sell a crop','Rosie','Bring a ripe carrot to my counter. I’ll buy it for soup.',()=>chapter()>2],
  ['fish','Find Willow Bend','Finn','Follow the water to the free fishing rod. Look for lily pads!',()=>!!farm.rambles.visits.fish],
  ['town','Visit the square','Hazel','Walk over the bridge. Can you find the fountain?',()=>!!farm.rambles.visits.square],
  ['tent','Find Pine camp','Mina','Follow our lanterns into the trees. An owl lives there.',()=>!!ownWorld.get().visits?.pine]
 ];
 const earned=i=>!!read().stickers?.[i];
 const count=()=>tasks.filter((_,i)=>earned(i)).length;
 const available=i=>i<farm.day&&i>=0&&i<tasks.length;
 const suggested=()=>tasks.findIndex((q,i)=>available(i)&&!earned(i));
 function invite(i=suggested()){
  if(!openBeds()||i<0||!available(i)||earned(i))return;
  const [art,title,who,line,done]=tasks[i],ready=done();
  option(art,ready?'Get sticker · '+title:who+' · '+title,ready?'One seed for your garden':line,()=>lesson(i)).classList.add('lifeInvite')
 }
 function lesson(i,msg=''){
  const [art,title,who,line,done]=tasks[i];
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
   option('compass','Pin quest','Show a hint while you walk',()=>pin('week'+i))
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
 function pin(id){
  change(d=>{d.pin=id},()=>{
   freeWalk.clear();closePanel();
   tell(id==='off'?'Pin hidden':'Quest pinned · You lead the way','compass')
  },pins)
 }
 // Quest records are descriptions and coordinates only. They never invoke
 // the task button or a reward callback, including on the last step.
 function chosen(){
  const key=read().pin;
  if(key==='off')return;
  if(!openBeds())return ['sprout','Dig three beds','0/3',growing.patch(),'Walk to the sprout. Tap Dig to make three beds.'];
  if(/^friend[0-4]$/.test(key)){
   const id=Number(key.at(-1)),q=storyOf(id);
   if(farm.friends[id]?.quest&&q){
    const o=objective(id);
    return [portraitKey(id),o.ready?'See '+villagers[id].name:q[0],o.progress.split('  ').at(-1),
     o.ready?freeWalk.person(id):null,o.ready?'Talk to '+who(id)+' in person.':o.hint]
   }
  }
  if(key==='forest'&&read().pages!==7)return ['orders','Missing pages',pageCount()+'/3',ownWorld.find(nextPage()),'Look for Grandma’s clues.'];
  if(key==='friends'&&Object.keys(farm.friends).length<5){
   const i=villagers.findIndex((_,i)=>!farm.friends[i]);
   return ['heart','Meet '+villagers[i].name,Object.keys(farm.friends).length+'/5',freeWalk.person(i),nowAt(i)]
  }
  if(!key&&chapter()===9)return;
  const [a,t,spot]=goal(),i=key?.startsWith?.('week')?+key.slice(4):!key&&t==='Play or sleep'?suggested():-1;
  if(available(i)&&!earned(i)){
   const [ic,title,,,done]=tasks[i];
   const places=[freeWalk.garden,growing.fenceSpot,()=>freeWalk.person(1),()=>doors.produce,()=>freeWalk.spot('fish'),()=>townCentre,()=>ownWorld.find('pine')];
   return done()?['star','Sticker ready',count()+'/7',null,'Tap the clock, then My first week to collect it.']:
    [ic,title,count()+'/7',places[i](),tasks[i][3]]
  }
  if(chapter()===9)return [a,t,'',spot,'Find the spot and tap when you get there.'];
  const progress=chapter()===1?(horizon.h.rails||0)+'/3':chapter()===0?farm.beds.filter(b=>b?.wet).length+'/3':'Ch. '+(chapter()+1);
  return [a,t,progress,growing.target(),growing.task()[3]]
 }
 function direction(){
  const q=chosen();
  if(q?.[3])return {art:q[0],name:q[1],s:q[3]}
 }
 const chip=document.createElement('button');chip.id='lifePin';chip.hidden=true;$('#hud').append(chip);
 chip.onclick=()=>{if(!work&&!doorMotion&&!panel.open)pins()};
 let nextPaint=0;
 function hud(){
  const hide=!simpleUI.on||!!(work||voyage||doorMotion||greenroads.driving||studio||interiorEdit||panel.open);
  if(hide){chip.hidden=true;return}
  const dir=freeWalk.heading();
  if(!chip.hidden&&clock<nextPaint){
   if(dir&&chip.firstElementChild?.matches('i'))chip.firstElementChild.style.transform='rotate('+dir.angle+'rad)';
   return
  }
  nextPaint=clock+.16;
  const q=!room&&chosen();
  chip.hidden=!dir&&!q;
  if(chip.hidden)return;
  const name=dir?.name||q[1],detail=dir?(dir.near?'Here':dir.distance+' m'):q[2];
  const title=name+' '+detail;
  if(chip.title!==title){
   chip.title=title;
   chip.innerHTML=(dir&&!dir.near?'<i aria-hidden="true">↑</i>':icon(dir?'star':q[0]))+'<span></span><b></b>';
   chip.querySelector('span').textContent=name;chip.querySelector('b').textContent=detail;
   chip.setAttribute('aria-label','Quest log · '+title)
  }
  if(dir&&chip.firstElementChild.matches('i'))chip.firstElementChild.style.transform='rotate('+dir.angle+'rad)'
 }
 function today(msg='',details=false){
  if(littleMenu.active()&&!details)return littleMenu.day(msg);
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
  page('Quest log','orders',menu);
  const q=chosen(),pinHere=freeWalk.marker;
  if(pinHere)option('exit','Clear map pin',pinHere.name,()=>{freeWalk.clear();pins()});
  if(q){
   const card=document.createElement('section');
   card.className='questHint';
   card.innerHTML=icon(q[0])+'<strong></strong><b></b><span></span>';
   card.querySelector('strong').textContent=q[1];
   card.querySelector('b').textContent=q[2]||'';
   card.querySelector('span').textContent=q[4]||'Walk there, then tap to help.';
   content.append(card)
  }
  if(!openBeds()){
   if(q)option('exit','Hide pin','Explore on your own',()=>pin('off'));
   else option('sprout','Dig three beds','Show the garden pin',()=>pin('farm'));
   return
  }
  note('Tap a quest to pin it. You do the walking!')
  const pick=(k,a,name,sub)=>option(a,(read().pin===k?'✓ ':'')+name,sub,()=>pin(k));
  for(const [id,v] of villagers.entries())if(farm.friends[id]?.quest&&storyOf(id))
   pick('friend'+id,portraitKey(id),storyOf(id)[0],v.name+' · '+objective(id).progress);
  pick('farm','sprout',goal()[1],'Farm story');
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
  if(q)option(q[0],q[1],(q[2]?q[2]+' · ':'')+'Read quest log',pins ).classList.add('rootsAction');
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
 return {direction,canUndo,full,pins,pin,moved,restoreRoom,data,read,change,menu,today,week,invite,hud,priority,reconsider,bought,refund,undo,seedGroup,seedTabs,pageCount,nextPage,build:()=>brook.build(),tick:dt=>brook.tick(dt)}
})();
