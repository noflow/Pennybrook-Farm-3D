'use strict';
// Keep the world and the picture menu on the same game actions and save slot.
const simpleUI=(()=>{
 const hud=$('#hud'),bag=$('#bag'),wallet=$('#wallet'),acres=$('#acres');
 const on=()=>!!farm.play?.kids||(horizon.h.simpleScreen??true);
 const create=(tag,cls,parent)=>{
  const el=document.createElement(tag);el.className=cls;parent.append(el);return el
 };
 const control=(parent,id,label,html,fn)=>{
  const b=create('button','quickControl',parent);b.id=id;b.setAttribute('aria-label',label);
  b.innerHTML=html;b.onclick=fn;return b
 };
 const back=$('#panelBack');
 back.innerHTML=icon('next');
 function returnTo(fn){
  back.hidden=false;back.onclick=()=>{closePanel();fn()}
 }
 function apply(){
  const simple=on();
  document.documentElement.classList.toggle('simple',simple);
  if(simple)hud.querySelector('.left').insertBefore(wallet,$('#can'));
  else hud.querySelector('.right').insertBefore(wallet,bag);
  bag.innerHTML=icon('bag')+(simple?'<span id="farmMenuLabel">Menu</span>':'');
  bag.title=simple?'Farm menu':'Backpack';
  if(simple)bag.setAttribute('aria-labelledby','farmMenuLabel');
  else{bag.removeAttribute('aria-labelledby');bag.setAttribute('aria-label','Backpack')}
  if(machinery.active)tractor(machinery.zone)
 }
 function setting(redraw){
  const row=option('menu','Simple screen  ·  '+(on()?'On':'Off'),on()?'Show the full set of buttons':'Show fewer buttons as you play',()=>{
   horizon.h.simpleScreen=!on();apply();saveFarm();redraw()
  });
  row.setAttribute('aria-pressed',String(on()))
 }
 const groups={
  bag:['bag','My bag'],farm:['sprout','Farm'],animals:['cow','Animals'],build:['build','Build'],
  town:['basket','Town'],travel:['atlas','Explore']
 };
 function grid(){
  const g=create('div','pictureGrid',content);
  return (artId,label,fn,note='')=>{
   const b=create('button','pictureTile',g);
   b.innerHTML=icon(artId);create('span','tileName',b).textContent=label;
   if(note)create('small','tileNote',b).textContent=note;
   b.onclick=()=>fn();return b
  }
 }
 function section(key){
  const [symbol,title]=groups[key];
  dialog(title,symbol,'picturePage');returnTo(menu);
  if(key==='farm')option('sprout','Harvest & Waters','Work yards, farm visits and fishing',()=>waters.hub(()=>section('farm')));
  if(key==='farm')option('atlas','Farm map','Fields, animals, orchard and legacy',()=>steward.map());
  if(key==='bag'){
   option('can','Watering can',farm.level===2?'Irrigation is on':farm.water+' of '+capacity()+' pours left',riverPanel)
  }
  if(key==='build'&&room?.interior)option('sofa','Furnish','Move furniture in your home',use('#furnish'));
  if(key==='travel')adventures.link();
  if(key==='travel')option('home','Walk home','Return to the farm path',()=>goTo('farm'));
  bagSections[key]();
  linkBack(()=>section(key));littleMenu.tidy()
 }
 // Ordinary submenus can go back one step without reopening the entire menu.
 function linkBack(previous){
  for(const row of content.querySelectorAll('button.choice')){
   const launch=row.onclick;
   if(!launch)continue;
   row.onclick=()=>{
    launch.call(row);
    if(panel.open&&!panel.className&&!requiredSleep&&!row.isConnected&&on())returnTo(previous)
   }
  }
 }
 function use(selector){
  return ()=>{const button=$(selector);if(button&&!button.disabled){closePanel();button.click()}}
 }
 function menu(more=false){
  if(more!==true&&on()&&!voyage)return life.menu();
  if(chapter()<9)return growing.menu('',more===true);
  dialog('Farm menu','bag','picturePage');
  const [symbol,label,spot]=goal();
  if(spot)option(symbol,label,'Next task',()=>{closePanel();travel(spot,true)}).classList.add('taskRow');
  const tile=grid();
  tile('orders','Journal',()=>valleyBook.open());
  for(const [key,[ic,name]] of Object.entries(groups)){
   const b=tile(ic,name,()=>section(key));
   if(key==='town'&&bag.classList.contains('hasQuest'))b.classList.add('questDot')
  }
  tile('hat','Outfit',()=>{dressPanel();returnTo(menu)});
  tile('compass','Camera',use('#center'));
  tile('menu','System',settings);
  if(!room){
   tile(inTown()||inWilds()?'home':'town',inTown()||inWilds()?'Go home':'Go to town',use('#town'));
   if(myHorse())tile(farm.horse,riding?'Hop off':'Ride',use('#ride'))
  }else if(room.id==='home')tile('home','Rooms',familyHome.menu);
  else tile('atlas','Map',openValleyMap);
  tile('tractor','Farmstead',greenroads.toGate);
  tile('orders','My day',()=>guidebook.planner());
  if(room||!myHorse())tile('boot',running?'Walk':'Run',use('#run'));
  littleMenu.tidy()
 }
 function settings(){
  dialog('System','menu','picturePage');if(on())returnTo(menu);
  option('menu','Difficulty & controls',play.names[play.mode()]+' · Speed, controls and backups',play.open);
  if(chapter()<9)option('sprout','Farm path','See how your farm grows',()=>growing.path());
  else option('talk','Grandma’s lessons','Five steps to your first tractor',guidebook.lesson);
  option('boot','Kids & controls','Buttons, walking, camera and reading',helpingHands.settings);
  firstWalk.link(settings);
  if(!helpingHands.active()){setting(settings);easyTap.setting(settings)}
  adventures.arrowSetting(settings);
  option(sound.label()==='Off'?'mute':'speaker','Sounds',sound.label(),sound.show);
  option('bag','Backups & transfer','Last seven nights and cloud folders',()=>play.backups());
  option('hat','Display & saves','Graphics and farm slots',()=>horizon.settings());
  if(chapter()===9)option('sprout','Start small','Choose an empty slot for a new three-bed career',()=>horizon.slots());
  option('compass','How to play','Tips, controls and help',helpPanel);
  option('home','Back to the path','Return to your farm if you get stuck',()=>{
   closePanel();if(room)selectRoom(null);warp(farmX,5.65,pi,0);saveFarm()
  });
  linkBack(settings);littleMenu.tidy()
 }
 function nearbyLinks(){
  if(room?.interior&&chapter()>=7)option('sofa','Furnish','Move furniture',use('#furnish'));
  if(room?.id==='mine')option('mineLift','Mine lift','Change floors',use('#mineLift'));
  if(!room&&myHorse())option(farm.horse,riding?'Hop off':'Ride','',use('#ride'))
 }
 // A steady action button names the next step when no closer object needs it.
 let movingUntil=-1;
 function refresh(s,striking,id,name,type,task,next,guiding){
  const moving=moveSpeed>.18||joyId!==-1||!!route.length;
  if(moving)movingUntil=clock+1.4;
  hud.classList.toggle('isInside',!!room);
  hud.classList.toggle('moving',clock<movingUntil||running||riding);
  hud.classList.toggle('nearWater',!room&&farm.level!==2&&
   (s?.kind==='water'||s?.kind==='plot'&&!!farm.beds[s.index]||work?.type==='water'||work?.type==='refill'||
    next?.kind==='water'||next?.kind==='plot'&&dry(farm.beds[next.index])&&dist(pos,next)<8));
  hud.classList.toggle('horseHere',!!riding||!!stableStop&&dist(pos,stableStop)<5);
  if(guiding)return;
  const action=striking?'Strike':s?(s.kind==='plot'&&farm.beds[s.index]?.stress?'Care':name):task;
  updateText('#action',icon(s||striking?id:type)+'<span>'+action+'</span>');
 }
 function showPin(s,d,focus){
  if(work||route.length||moveSpeed>1.1)return false;
  return s===focus||s===active||d<(room?6:5.4)
 }
 function trimPins(visible,focus){
  const max=innerWidth<600||innerHeight<500?1:2;
  if(visible.length>max){
   const score=p=>p.s===focus?-2:p.s===active?-1:p.d;
   visible.sort((a,b)=>score(a)-score(b))
  }
  visible.forEach(({s},i)=>{if(s.pin.hidden!==(i>=max))s.pin.hidden=i>=max})
 }
 // Broad Acres reuses the live controls, including their disabled and hidden states.
 const openKit=control($('#acBar'),'pickKit','Choose tools',icon('plow')+'Tools',()=>machineMenu(true));
 $('#acBar').insertBefore(openKit,$('#acNext'));
 control($('.acNav'),'driveMenu','Driving menu',icon('menu')+'Menu',()=>machineMenu(false));
 const change=control($('#acSide'),'driveStyle','Switch between manual and auto', '',()=>{
  const manual=$('#acManual').getAttribute('aria-pressed')==='true';
  $(manual?'#acAuto':'#acManual').click()
 });
 function tractor(a){
  if(!a||!on())return;
  const busy=!!(a.trip||a.job||a.unloading||a.transfer);
  acres.classList.toggle('driving',!!a.driving);
  acres.classList.toggle('manualPass',!!a.job?.manual);
  acres.classList.toggle('hasLoad',!!(a.tow||a.operator||harvest.count()||a.gearbox?.fleet?.count()));
  openKit.hidden=$('#acTools').hidden||!!(a.utility||a.operator)||busy;
  change.hidden=$('#acMode').hidden||!!(a.utility||a.operator)||busy&&!a.job;
  const auto=$('#acAuto').getAttribute('aria-pressed')==='true';
  updateText('#driveStyle',icon(auto?'compass':'cabWheel')+(auto?'Auto':'Manual'));
  change.setAttribute('aria-label',auto?'Auto · tap for manual driving':'Manual · tap for auto driving')
 }
 function machineMenu(tools){
  const a=machinery.zone;if(!a)return;
  if(!a.job&&!a.trip&&!a.utility&&!a.operator)a.ops.halt();
  dialog(tools?'Choose tools':'Broad Acres',tools?'build':'tractor','picturePage');
  const tile=grid();
  function add(selector,ic,name,sub){
   const b=$(selector);
   if(!b||b.hidden||b.disabled)return;
   return tile(ic,name||b.textContent.trim(),use(selector),sub)
  }
  if(tools){
   returnTo(()=>machineMenu(false));
   for(const b of $('#acTools').children){
    if(b.hidden||b.disabled)continue;
    const tool=b.dataset.combine?'combine':b.id.slice(2),title=b.querySelector('span').textContent;
    const selected=b.getAttribute('aria-pressed')==='true';
    const item=add('#'+b.id,tool,title,b.classList.contains('unowned')?'Shop':selected?'Attached':'');
    item.setAttribute('aria-pressed',String(selected))
   }
   add('#acWidth','build','Width',$('#acWidth').textContent);
   add('#hzDrive button:nth-child(3)','build');
   add('#hzDrive button:nth-child(2)','tractor','Machine controls');
   return
  }
  tile('menu','System',play.open);
  if(!greenroads.busy(a)){
   tile('atlas','Farm map',()=>steward.map());
   tile('orders','Farm office',()=>fieldDesk.office());
   tile('boot','Routes',greenroads.routes)
  }
  if(a.driving)tile('compass','Drive help',greenroads.assist);
  if(a.job&&!a.job.hay)tile('home','Save & leave',()=>greenroads.home());
  add('#acYard','barn','Farmstead');
  add('#hzDrive button:first-child','atlas','GPS');
  add('#acRide',a.driving?'boot':'tractor');
  if(!openKit.hidden)tile('build','Tools',()=>machineMenu(true));
  add('#hzDrive button:nth-child(2)','tractor','Machine controls',a.gearbox?.label);
  add('#hzDrive button:nth-child(3)','build');
  add('#acWater','drop');add('#acGrain','wagon');add('#acHaul','trailer');
  add('#acView','acresCamera','Camera',$('#acView').textContent);
  add('#acCab','cabWheel');add('#acGuide','compass','Driving tips');
  add('#acBack','home','Return home')
 }
 apply();
 return {get on(){return on()},apply,returnTo,menu,settings,grid,inventory:()=>section('bag'),setting,refresh,showPin,trimPins,nearbyLinks,tractor}
})();
