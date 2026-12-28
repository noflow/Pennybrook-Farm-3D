'use strict';
// Only animate a few bees near the player, even on large farms.
const hiveBees=group(scene);
function apiaryMotion(t){
 let used=0;
 if(farm.minutes<1140)for(const s of hiveSpots){
  if(dist(s.anchor,pos)>10||!hiveReady(s.anchor))continue;
  for(let j=0;j<2;j++){
   const n=used++,a=t*(1.81+.17*j)+2.76*n;
   if(!hiveBees.children[n])hiveBees.add(bees[0].clone());
   const bee=hiveBees.children[n];
   bee.visible=true;
   bee.position.set(s.anchor.x+Math.cos(a)*.72,1.41+.316*Math.sin(a*1.43),s.anchor.z+.65*Math.sin(a));
   bee.rotation.y=-a-pi/2;bee.rotation.z=.143*Math.sin(a*4)
  }
  if(used>=12)break
 }
 for(let i=used;i<hiveBees.children.length;i++)hiveBees.children[i].visible=false
}
function visitHive(s){
 closePanel();if(room)leaveRoom();travel(s,true)
}
function apiaryLink(){
 const ready=hiveSpots.filter(s=>hiveReady(s.anchor)),unlocked=farm.discoveries.includes(2);
 option('bee','Beehives',!unlocked?'Find Honey Meadow to unlock farm hives':hiveSpots.length?ready.length+' of '+hiveSpots.length+' ready to harvest':'Place your first hive in Design',()=>{
  dialog('Beehives','bee','kit outing');
  if(hiveSpots.length)fieldBanner('honeyJar',ready.length+' ready to harvest',foodCount('Honey')+' jars in your bag',true);
  const blocked=farm.yard.items.filter(it=>it.type==='bee').length-hiveSpots.length;
  if(blocked)option('build','Clear a path','Blocked hives  ·  '+blocked+'  ·  Leave a square beside each hive',openStudio);
  if(ready.length)option('honeyJar','Visit a full hive','Walk over to collect honey',()=>visitHive(ready[0]));
  option('compass','Honey Meadow',outingHint(2),()=>goTo('trail2'));
  if(unlocked)option('build','Place a farm hive','Design  ·  Decor  ·  Beehive',()=>designNew('bee'));
  note('Visit Honey Meadow for wildflower honey. Each farm hive makes one jar overnight. Give the bees space on at least one side.')
 })
}
function hivePanel(s){
 heading=Math.atan2(s.anchor.x-pos.x,s.anchor.z-pos.z);
 dialog('Farm beehive','bee','kit outing');
 const ready=hiveReady(s.anchor);
 fieldBanner(ready?'honeyJar':'hiveWorker',ready?'Golden combs!':'Bees at work',ready?'Ready to harvest':'Check again tomorrow',true);
 honeyLink(s.anchor);
 const next=hiveSpots.find(h=>s!==h&&hiveReady(h.anchor));
 if(next)option('bee','Visit another full hive','Walk to the next harvest',()=>visitHive(next));
 option('compass','Honey Meadow',outingHint(2),()=>goTo('trail2'))
}
function honeyLink(it){
 const done=!hiveReady(it);
 option('honeyJar',done?'Making honey':'Collect honey',done?'Ready after you sleep':'Gather drops and fill a jar',()=>startHoney(it),done);
 if(farm.apiary.jars)note('Collected '+farm.apiary.jars+' jars so far  ·  '+foodCount('Honey')+' in your bag')
}
function startHoney(it){
 if(!hiveReady(it))return;
 dialog('Honey harvest','hiveWorker','kit outing');
 const board=document.createElement('div'),progress=document.createElement('div'),hint=document.createElement('p');
 progress.className='fieldProgress amberProgress';
 progress.innerHTML=icon('drip')+'<b>0 / 6</b><div><i></i></div>';
 board.className='waxFrame';hint.className='fieldHint';hint.setAttribute('aria-live','polite');
 const instructions='Tap or swipe across six golden drops. Watch the moving bees!';
 hint.textContent=instructions;
 content.append(progress,board,hint);
 const cells=[],deck=shuffledDeck([...Array(9).fill('gold'),...Array(9).fill('young')]);
 let count=0,drag=null;
 function paint(b){
  const type=b.busy?'worker':b.kind;
  b.className='waxCell '+type;
  b.setAttribute('aria-label',({worker:'Busy bee',gold:'Golden drop',young:'Unripe honey',emptied:'Collected'})[type]);
  b.innerHTML='<span>'+(type==='emptied'?'✓':type==='young'?'':icon(type==='worker'?'hiveWorker':'drip'))+'</span>';
  b.disabled=type==='emptied'
 }
 function take(b){
  if(!b||b.disabled||!board.isConnected||!panel.open)return;
  if(b.busy||b.kind==='young'){
   hint.textContent=b.busy?'Wait for that bee to fly away.':'That cell is still pale. Look for golden drops!';
   b.classList.add('wobble');return
  }
  count++;b.kind='emptied';paint(b);
  progress.querySelector('b').textContent=count+' / 6';progress.querySelector('i').style.width=100*count/6+'%';
  hint.textContent=instructions;
  if(count===6)pourHoney(it)
 }
 for(const size of [5,4,5,4]){
  const row=document.createElement('div');row.className='waxRow';board.append(row);
  for(let i=0;i<size;i++){
   const b=document.createElement('button');b.kind=deck.pop();cells.push(b);paint(b);row.append(b);
   b.onclick=e=>{if(!e.detail)take(b)}
  }
 }
 // The workers leave at least three ripe drops exposed, even on the last pick.
 function buzz(){
  if(!board.isConnected||!panel.open)return;
  for(const b of cells)if(b.busy){b.busy=false;paint(b)}
  const gold=shuffledDeck(cells.filter(b=>b.kind==='gold')),pale=shuffledDeck(cells.filter(b=>b.kind==='young'));
  for(const b of [gold[0],pale[0],pale[1]]){b.busy=true;paint(b)}
  if(!quietMotion.matches)setTimeout(buzz,1960)
 }
 buzz();
 board.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag=e.pointerId;board.setPointerCapture(drag);take(e.target.closest('.waxCell'))
 };
 board.onpointermove=e=>{
  if(drag===e.pointerId)take(document.elementFromPoint(e.clientX,e.clientY)?.closest('.waxCell'))
 };
 board.onlostpointercapture=()=>drag=null
}
// A fresh pour is free. Widen the target and slow down after a spill.
function pourHoney(it){
 dialog('Fill the jar','honeyJar','kit outing');
 const scene=document.createElement('div'),hint=document.createElement('p');
 scene.className='jarGame';hint.className='fieldHint';hint.setAttribute('aria-live','polite');
 scene.innerHTML='<div class="honeyStream"></div><div class="honeyGlass"><div class="jarLevel"></div><div class="sweetSpot"><b>✓</b></div><i></i>'+icon('hiveWorker')+'</div>';
 const level=scene.querySelector('.jarLevel'),target=scene.querySelector('.sweetSpot');
 hint.textContent='Start pouring, then tap Stop when the honey reaches the green band.';
 content.append(scene,hint);
 const action=document.createElement('button');action.className='pourButton';action.textContent='Start pouring';content.append(action);
 let pouring=false,amount=0,last=0,misses=0,low=.64,frameId;
 function pause(){
  cancelAnimationFrame(frameId);pouring=false;scene.classList.remove('flowing')
 }
 function miss(msg){
  pause();misses++;low=Math.max(.37,.64-.085*misses);
  target.style.bottom=low*100+'%';target.style.height=(.92-low)*100+'%';
  hint.textContent=msg+' Try again. You keep all six drops!';
  action.textContent='Pour again'
 }
 function fill(now){
  if(!panel.open||!scene.isConnected||!pouring)return;
  if(!document.hidden)amount+=Math.min(85,now-last)/(3050+Math.min(3,misses)*750);
  last=now;level.style.height=Math.min(100,amount*100)+'%';
  if(amount>=1)return miss('Oops, too full!');
  frameId=requestAnimationFrame(fill)
 }
 action.onclick=()=>{
  if(!scene.isConnected||!panel.open||!hiveReady(it))return;
  if(!pouring){
   amount=0;level.style.height='0%';last=performance.now();pouring=true;
   scene.classList.add('flowing');action.textContent='Stop';
   hint.textContent='Tap Stop inside the green band with the check mark.';
   frameId=requestAnimationFrame(fill);return
  }
  if(amount<low||amount>.92)return miss(amount<low?'A little more!':'A little less!');
  pause();action.disabled=true;finishHoney(it)
 };
 action.focus({preventScroll:true})
}
function finishHoney(it){
 const wild=it==='meadow';
 if(!hiveReady(it)||!wild&&!farm.yard.items.includes(it))return;
 if(wild)farm.apiary.meadow=farm.day;else it.readyDay=farm.day+1;
 farm.apiary.jars++;pack('Honey');saveFarm();
 dialog('Sweet success!','honeyJar','kit outing');
 fieldBanner('honeyJar','One jar of honey',wild?'Honey Meadow':'Farm beehive',true);
 note('Sell your honey for 18 coins at Harvest Market or roast a carrot with it in your kitchen.');
 const next=hiveSpots.find(s=>hiveReady(s.anchor));
 if(next)option('bee','Another hive is ready','Walk to it',()=>visitHive(next));
 if(wild)adventures.reportLink(2);
 if(wild&&chapter()===9)option('build','Place a farm hive','Design  ·  Decor  ·  Beehive',()=>designNew('bee'));
 option('bag','Keep exploring','More honey after you sleep',closePanel)
}
