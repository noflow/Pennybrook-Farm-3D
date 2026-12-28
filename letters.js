'use strict';
// A letter waits forever. Visits and chores use the game's existing history,
// so a player can explore first, or arrive here with a much older save.
const villagePost=(()=>{
 const letters=[
  ['The day the wind blew','Grandma','sprout',
   'My first garden was three little beds, just like yours. I made a pinwheel to keep the crows away. The very first gust scattered all six blades across the valley!',
   'Plant a seed and water it. Rain counts too.','What will you grow for us?','Crunchy carrots','Sweet corn',0xf58b36,0xffd039,
   'I’ll bring the picnic basket. I saved this first blade in my seed tin.'],
  ['Muddy paw prints','Pip','pawPrint',
   'I followed tiny tracks right into Grandma’s kitchen. There was a puppy asleep on a paper blade, with one paw in the butter dish!',
   'Pet your puppy.','What did the pup dream of?','A red ball','A pink cloud',0xe6403e,0xff8cb1,
   'I drew it in my notebook. Look for my paw print on the paper!'],
  ['The paper boat','Finn','fish',
   'A folded boat floated up beside my fishing line. When I opened it, there was Grandma’s little star in the corner. It was a pinwheel blade!',
   'Land any fish. Your first rod is free.','Where should I sail next?','The blue lake','The green river',0x3f86ed,0x20b9b5,
   'I’ll mark it on my chart. This time I’ll make my boat from a leaf.'],
  ['A bumblebee bed','Hazel','bee',
   'A very sleepy bee had curled up in a paper flower near the sunflowers. After she woke up, I found the crease where the blade used to fold.',
   'Visit Honey Meadow.','What should I plant for the bees?','Violets','Sunflowers',0xab73dc,0xffbb27,
   'I’ve saved you a spot in the front row for when the first bee lands.'],
  ['The shore orchestra','Rosie','shell',
   'A crab used this blade as a little tent. I traded it a shell. Now every wave makes the pebbles click like a hundred tiny spoons.',
   'Find a shell at Shell Beach.','What sound will you add?','A coral bell','A pearl drum',0xff7156,0xffebbb,
   'The crab is already dancing. I’ll keep a seat for you by the water.'],
  ['The last blade','Gus','axe',
   'I was fixing my old toolbox when something fluttered under the lid. The last blade! I’ve cut a cedar peg so we can put them all back together.',
   'Own an axe and a pickaxe from Copper Tools.','Which finish for the peg?','Mint paint','Cherry red',0x58cd7a,0xb72b4a,
   'Perfect. I’ll tie that blade to the peg and leave both in your mailbox.'],
  ['A welcome in the wind','Grandma','star',
   'Do you know what happened after the pinwheel blew away? Five new friends came to my door, each carrying a piece of it. That’s how I first met our neighbours.',
   'Reply to the six notes and sell your first crop.']
 ];
 const due=()=>Math.min(7,Math.max(1,Math.floor(farm.day)||1));
 const sender=i=>letters[i][1],badge=i=>i>0&&i<6?portraitKey(i-1):letters[i][2];
 const answer=i=>{
  const a=farm.windPost?.answers;
  return Array.isArray(a)&&(a[i]===0||a[i]===1)?a[i]:-1
 };
 const count=()=>letters.slice(0,6).filter((_,i)=>answer(i)>=0).length;
 const finished=()=>count()===6&&Number.isInteger(farm.windPost?.day)&&farm.windPost.day>0;
 const has=i=>i===6?finished():answer(i)>=0;
 const met=i=>i===0||i===6||!!farm.friends[i-1];
 function helped(i){
  switch(i){
   case 0:return chapter()>0||farm.beds.some(b=>b&&(b.wet||b.age>0));
   case 1:return farm.pals.dog.petted>0;
   case 2:return adventures.aquariumOpen()&&(!!farm.rambles?.fish?.first||Object.values(farm.fishBest||{}).some(n=>n>0)||Object.values(farm.catches).some(n=>n>0)||Object.values(farm.aquarium).some(n=>n>0));
   case 3:return farm.discoveries.includes(2);
   case 4:return !!(farm.rambles?.shell||farm.shore.found.length);
   case 5:return adventures.has('axe')&&adventures.has('pickaxe');
   case 6:return chapter()>=3
  }
 }
 const first=()=>letters.findIndex((l,i)=>!has(i));
 function next(){
  const ready=letters.findIndex((l,i)=>i<due()&&!has(i)&&met(i)&&helped(i)&&(i<6||count()===6));
  return ready>=0?ready:Math.min(due()-1,first()<0?6:first())
 }
 function state(){
  if(!farm.windPost||typeof farm.windPost!=='object'||Array.isArray(farm.windPost))farm.windPost={};
  const s=farm.windPost;
  if(!Array.isArray(s.answers))s.answers=[];
  return s
 }
 const paint=(i,a=answer(i))=>letters[i][8+Math.max(a,0)];
 const color=n=>'#'+n.toString(16).padStart(6,'0');
 function pinwheel(parent,active=-1){
  const el=wardrobeElement,card=el(parent,'postWheel');
  const spin=el(card,'postFlower');
  spin.setAttribute('role','img');spin.setAttribute('aria-label',count()+' of 6 pinwheel blades');
  for(let i=0;i<6;i++){
   const petal=el(spin,'','', 'i');
   petal.style.setProperty('--blade',has(i)?color(paint(i)):i===active?'#fff8cc':'#abc9b7');
   petal.style.transform='rotate('+i*60+'deg)'
  }
  const info=el(card,'');
  el(info,'',finished()?'Welcome home!':count()+' / 6 blades','strong');
  el(info,'',finished()?'Made on day '+farm.windPost.day:due()<7?'Another letter tomorrow':'All seven letters delivered','small')
 }
 function link(back,always=false){
  if(!openBeds()||voyage||!always&&finished())return;
  const today=due(),i=farm.day<=7&&!has(today-1)?today-1:next();
  const sub=finished()?'Revisit the story':first()>=today?'Next letter tomorrow':sender(i)+' · '+letters[i][0];
  option('orders','Farm letters',sub,()=>letter(i,back))
 }
 const memories=[
  ['A red ball rolled past my tent today. I knew just who to look for!','I saw a pink cloud shaped like a sleeping puppy this morning!'],
  ['I took my leaf boat out on the lake. Two ducks followed it all the way back.','My leaf boat raced a trout down the river. The trout won!'],
  ['A bumblebee landed in our violets! It had pollen on both knees.','The first sunflower is taller than my watering can!'],
  ['I heard your coral bell ringing in the waves this morning.','I think the crab is practising on our pearl drum.'],
  ['The mint paint is dry. Even the handle on my hammer has a splash of green.','I got cherry paint on my nose. Rosie thought I’d eaten her pie!']
 ];
 function memory(id){
  const i=id+1,a=answer(i);
  const when=farm.windPost?.dates?.[i];
  if(a>=0&&memories[id]&&Number.isInteger(when)&&(farm.day===when||farm.day===when+1))return memories[id][a]
 }
 function hello(id){
  const i=id+1;
  if(!openBeds()||i>=due()||has(i))return;
  option(letters[i][2],sender(i)+'’s letter',helped(i)?'Choose a reply':letters[i][4],()=>letter(i,()=>conversation(id)))
 }
 function needed(i,back){
  if(!met(i)){
   option(badge(i),'Meet '+sender(i),nowAt(i-1),()=>visitNeighbour(i-1)).classList.add('rootsAction');
   return true
  }
  if(i===6&&count()<6){
   const k=next();
   option(badge(k),'Read '+sender(k)+'’s letter','Find another blade',()=>letter(k,back)).classList.add('rootsAction');
   return true
  }
  if(helped(i))return false;
  const [label,go]=[
   ['To the garden',growing.next],['See my puppy',()=>petPanel('dog')],['Go fishing',()=>adventures.trip('fish')],
   ['Find the sunflowers',()=>adventures.trip('trail2')],['Visit Shell Beach',()=>adventures.trip('beach')],
   ['Go to Copper Tools',()=>goTo('tools')],['Follow the farm path',growing.next]
  ][i];
  option(letters[i][2],label,letters[i][4],go).classList.add('rootsAction');
  return true
 }
 function paper(i){
  const el=wardrobeElement,sheet=el(content,'storyPaper'),stamp=el(sheet,'storyStamp');
  stamp.innerHTML=icon(badge(i));el(sheet,'','Letter '+(i+1)+'  ·  '+sender(i),'small');
  el(sheet,'',letters[i][0],'strong');el(sheet,'',letters[i][3],'p')
 }
 function tabs(i,back){
  const row=wardrobeElement(content,'postDays');
  for(let k=0;k<due();k++){
   const b=wardrobeElement(row,'','','button');b.innerHTML=icon(badge(k));
   wardrobeElement(b,'',has(k)?'✓ '+sender(k):sender(k),'span');
   b.setAttribute('aria-label','Letter '+(k+1)+' from '+sender(k)+(has(k)?' · answered':''));
   b.setAttribute('aria-pressed',String(k===i));
   b.onclick=()=>letter(k,back)
  }
 }
 function letter(i=next(),back=()=>guidebook.planner(),msg=''){
  if(!openBeds()||i>=due())return;
  dialog('Farm letters','orders','picturePage rootsPage windLetters');
  simpleUI.returnTo(back);
  if(msg)wardrobeElement(content,'rootsWin',msg).setAttribute('role','status');
  paper(i);
  const l=letters[i],refresh=msg=>{sync();letter(i,back,msg)};
  if(has(i)){
   const line=i===6?'The pinwheel is spinning by the cottage. Now it tells everyone there’s a friend here.':'“'+l[6+answer(i)]+'” · '+l[10];
   wardrobeElement(content,'postAnswer',line);
   if(!finished()&&first()<due()){
    const k=next();
    option(badge(k),'Next letter',sender(k)+' · '+letters[k][0],()=>letter(k,back)).classList.add('rootsAction')
   }else if(finished()){
    if(i===6)homecoming.link(()=>letter(i,back));
    option('home','See the pinwheel','Beside the farmhouse',visitBox)
   }
  }else if(!needed(i,back)){
   if(i===6)option('star','Make the pinwheel','Put your six colours together at the mailbox',visitBox).classList.add('rootsAction');
   else{
    wardrobeElement(content,'postQuestion',l[5],'strong');
    for(let a=0;a<=1;a++){
     const b=estate.pay(l[2],l[6+a],0,'Reply and keep this blade',()=>{
      if(has(i)||!met(i)||!helped(i))return 'Check your letter again.';
      const post=state();post.answers[i]=a;
      if(!Array.isArray(post.dates))post.dates=[];
      post.dates[i]=farm.day;
      return 'Letter sent! '+sender(i)+' wrote back.';
     },refresh);
     b.style.setProperty('--blade',color(paint(i,a)));b.classList.add('postPick')
    }
   }
  }
  pinwheel(content,i);
  if(due()>1)tabs(i,back);
  if(!finished())note('No rush. Past adventures count. Tap the clock → Farm letters to come back.')
 }
 const place=()=>({x:homeSite.x+2.65,z:homeSite.z+3.32});
 function visitBox(){
  closePanel();if(room)leaveRoom();
  const p=place();travel({x:p.x,z:p.z+.92,visitMailbox:true},true)
 }
 function atBox(){
  if(room||voyage||dist(pos,place())>2.5)return letter(6,undefined,'Come closer to the mailbox.');
  if(finished()){tell('Welcome to '+(farmSign.name()||'your')+' farm!','star');return}
  if(due()<7||count()<6||!helped(6))return letter();
  const order=[0,3,1,4,2,5],collected=[];
  function build(msg=''){
   const k=order[collected.length];
   dialog('Wind it up','star','picturePage rootsPage windLetters');
   simpleUI.returnTo(()=>letter(6));
   if(msg)wardrobeElement(content,'rootsWin',msg).setAttribute('role','status');
   pinwheel(content);
   if(k==null){
    estate.pay('star','Put it up',0,'Same six colours as your letters',()=>{
     if(finished()||dist(pos,place())>2.5)return 'Visit the mailbox again.';
     state().day=farm.day;return 'Your pinwheel is ready!'
    },message=>{
     if(!canSave)return build(message);
     sync();celebrate(place(),2,'star');letter(6,undefined,message)
    }).classList.add('rootsAction');
    return
   }
   const text='Blade '+(collected.length+1)+' of 6 · Find '+sender(k)+'’s picture.';
   wardrobeElement(content,'postQuestion',text,'strong').setAttribute('role','status');
   const grid=wardrobeElement(content,'postPuzzle');
   for(const n of [3,5,4,0,2,1]){
    const b=wardrobeElement(grid,'','','button');b.innerHTML=icon(badge(n));
    b.style.setProperty('--blade',color(paint(n)));
    wardrobeElement(b,'',sender(n),'span');b.disabled=collected.includes(n);
    b.onclick=()=>{
     if(!b.isConnected||b.disabled)return;
     if(k!==n)return build('Try '+sender(k)+'. You keep every piece.');
     collected.push(n);build('✓ '+letters[n][6+answer(n)]+' · '+collected.length+'/6')
    }
   }
  }
  build()
 }
 let boxRoot,flag,spinner;
 function make(){
  boxRoot=group(world);boxRoot.name='Cottage mailbox';
  const body=group(boxRoot),wood=0x88442c,teal=0x156467,cream=0xffe4a6;
  box(body,wood,0,.61,0,.235,1.22,.225);
  box(body,0xad6036,0,.17,0,.32,.33,.32);
  box(body,wood,0,1,0,.88,.12,.62);
  box(body,teal,0,1.29,0,.79,.53,.58);
  for(const s of [-1,1])box(body,0xc34732,s*.232,1.65,0,.56,.117,.82,-s*.44);
  box(body,cream,0,1.29,.303,.65,.38,.036);
  box(body,wood,0,1.37,.327,.47,.076,.035);
  gem(body,0xd64731,0,1.19,.34,.152,.14,.039);
  for(const s of [-1,1]){
   oval(body,0x287139,s*.18,.13,.03,.39,.29,.43);
   oval(body,0xffd056,s*.21,.29,.12,.17,.15,.17)
  }
  bake(body);
  flag=group(boxRoot,.47,1.24,0);
  box(flag,0xffd561,0,.39,0,.082,.84,.078);
  box(flag,0xe84337,.14,.73,0,.35,.25,.077);
  bake(flag)
 }
 function sync(){
  if(!boxRoot){
   if(!openBeds())return;
   make()
  }
  boxRoot.position.set(homeSite.x+2.65,0,homeSite.z+3.32);
  flag.visible=!finished()&&first()<due();
  if(finished()&&!spinner){
   const stick=group(boxRoot);
   rod(stick,0x85432e,[0,1.7,0],[0,2.67,0],.055);
   bake(stick);
   spinner=group(boxRoot,0,2.54,.146);spinner.name='Welcome pinwheel';
   for(let i=0;i<6;i++){
    const blade=group(spinner);blade.rotation.z=-i*tau/6;
    const vane=box(blade,paint(i),.062,.34,0,.284,.566,.064,-.22);
    vane.rotation.y=.32;
    box(blade,0xffedbd,.105,.497,.049,.193,.048,.041,-.22)
   }
   oval(spinner,0xffc545,0,0,.065,.235,.235,.17);bake(spinner)
  }
  dirty=true
 }
 function tick(){
  if(!boxRoot)return;
  if(boxRoot.position.x!==homeSite.x+2.65||boxRoot.position.z!==homeSite.z+3.32)sync();
  if(spinner&&!quietMotion.matches)spinner.rotation.z=-clock*1.44
 }
 function tap(x,y,hit){
  if(!boxRoot||room||dist(pos,boxRoot.position)>14)return false;
  const {x:a,z:b}=boxRoot.position,p=project(a,1.29,b+.3);
  if(!hit(a,spinner?1.89:1.26,b,1,spinner?2.37:1.29,.67)&&(!p.visible||Math.hypot(x-p.x,y-p.y)>24))return false;
  letter(farm.day<=7&&!has(due()-1)?due()-1:next());return true
 }
 return {link,hello,memory,letter,sync,tap,tick,atBox,paint,answer,finished}
})();
