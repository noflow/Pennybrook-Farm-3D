'use strict';
// Touch preferences belong to the current farm. Mouse movement stays precise.
const easyTap=(()=>{
 const coarse=matchMedia('(any-pointer: coarse)');
 const preference=()=>horizon.h.easyTap??(navigator.maxTouchPoints>0||coarse.matches);
 let enabled;
 const hud=$('#hud'),acres=$('#acres'),shortcut=$('#nearbyList');
 shortcut.innerHTML=icon('boot')+'Nearby';
 function apply(){
  enabled=!!farm.play?.kids||preference();
  document.documentElement.classList.toggle('bigTap',enabled);
  shortcut.hidden=true
 }
 apply();
 function setting(redraw){
  const row=option('boot','Easy taps  ·  '+(enabled?'On':'Off'),
   enabled?'Bigger buttons. Small finger slips still count.':'Tap for bigger buttons and easier aiming.',()=>{
    horizon.h.easyTap=enabled=!enabled;apply();saveFarm();redraw()
   });
  row.setAttribute('aria-pressed',String(enabled))
 }
 const assisted=e=>enabled&&e.pointerType==='touch';
 const slop=(e,normal)=>assisted(e)?16:normal;
 // Keep moving pins out of the control areas, including the safe-area insets.
 // Track layout changes here instead of measuring every pin on every frame.
 const controls=[...hud.querySelectorAll('header,#goal,#nearbyList,#stick,#ride,#jump,#action,#run,#travelStrip,#center,#design,#mineLift,#kilnHud,#furnish')];
 let bounds=[];
 function remeasure(){bounds=controls.map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height)}
 const observer=new ResizeObserver(remeasure);
 controls.forEach(el=>observer.observe(el));observer.observe(hud);
 const blocked=({x,y})=>bounds.some(r=>x>r.left-28&&x<r.right+28&&y>r.top-28&&y<r.bottom+28);

 // Record the available interactions before the marker overlap filter hides any.
 // Opening a dialog pauses the world, so each row keeps its original target.
 let choices=[],garden=false;
 function begin(){
  choices.length=0;
  garden=(enabled||simpleUI.on)&&!room&&plots.slice(0,openBeds()).some(nearby)
 }
 function include(s,d){
  if(s.kind==='plot'||s.kind==='fields'||s.away||s.model&&!s.model.visible)return;
  if(d<=s.r&&nearby(s))choices.push(s)
 }
 function end(){
  if((enabled||simpleUI.on)&&room){
   for(const s of places){
    if(!growing.allowed(s))continue;
    if(s.kind==='exit'||s.kind==='mineLift'||s.kind==='host'&&s.away||s.livestock&&s.away)continue;
    if(s.kind==='jobTable'&&farm.friends[s.index]?.helpDay===farm.day)continue;
    if(s.kind==='gather'&&(picked(s)||!s.root.visible||work?.type==='gather'))continue;
    if(nearby(s))choices.push(s)
   }
  }
  const hide=!(enabled||simpleUI.on)||!!voyage||(!garden&&!choices.length);
  if(shortcut.hidden!==hide)shortcut.hidden=hide
 }
 const names={home:'Farmhouse',barn:'Sunny Barn',water:'River landing',fish:'Willow Bend',orchard:'Orchard',
  site:'Building site',mine:'Mine',woods:'Woods',stable:'Stable',workshop:'Workshop',festival:'Fair',hive:'Beehive',
  stove:'Stove',bed:'Bed',wardrobe:'Wardrobe',dining:'Dining table',feed:'Animal care',keeper:'Shop counter',
  benchSpot:'Workbench',furnace:'Furnace',donate:'Donation desk',jobTable:'Chore table'};
 function rows(){
  const seen=new Set();
  for(const s of choices.slice().sort((a,b)=>dist(pos,a)-dist(pos,b))){
   if(!nearby(s))continue;
   const [id,label]=offer(s);
   const title=s.livestock?farm.pals[s.kind].name+' · '+s.kind:
    s.kind==='friend'||s.kind==='host'?who(s.index):s.kind==='tree'?'Tree '+(s.index+1):
    s.kind==='gather'?resources[s.mat][0]:names[s.kind]||s.placeName||roomType(s.kind)?.title||label;
   // One entry for a group of identical resources, always the closest.
   const key=s.kind==='friend'?'person'+s.index:label+title;
   if(seen.has(key))continue;
   seen.add(key);
   const button=option(id,'','',()=>{closePanel();freeWalk.request(s,true)});
   const name=button.querySelector('span');name.textContent=title;
   if(s.kind==='furnace'&&craft.firing){
    const hint=document.createElement('small');hint.textContent=$('#kilnHud').textContent+' left';name.append(hint)
   }else if(label!==title){
    const hint=document.createElement('small');hint.textContent=label;name.append(hint)
   }
  }
  if(simpleUI.on)simpleUI.nearbyLinks();
  if(garden&&chapter()===9)option('sprout','All crop fields','Fields, machinery and soil care',()=>fieldPanel());
  option('atlas','Valley map','Find more places',openValleyMap)
 }
 shortcut.onclick=()=>{
  if(littleMenu.active())return littleMenu.nearby(rows,garden);
  if(chapter()<9&&garden)return growing.garden(rows);
  if(garden)fieldPanel('',null,rows);
  else{dialog('Nearby','boot');rows()}
 };

 // A second thumb can press a button while the first is steering. Pair releases
 // by touch ID and consume the delayed compatibility click only on game controls.
 // The fixed Close button also accepts a tap during momentum scrolling.
 // A touch immediately after a drag sometimes loses the native click.
 // Limit this rule to the two fixed adventure controls, never scrolling lists.
 const sceneControls=$('#content');
 for(const root of [hud,acres,$('#close'),sceneControls]){
  const presses=new Map();
  root.addEventListener('touchstart',e=>{
   const b=e.target.closest('button');
   if(!b||b.id==='jump'||b.disabled||root!==hud&&!enabled&&!simpleUI.on)return;
   if(root===sceneControls&&!b.matches('.ridgeAct,.ridgeAim'))return;
   for(const t of e.changedTouches)presses.set(t.identifier,{b,x:t.clientX,y:t.clientY,drag:false})
  },{passive:true});
  root.addEventListener('touchmove',e=>{
   for(const t of e.changedTouches){
    const p=presses.get(t.identifier);
    if(p&&Math.hypot(t.clientX-p.x,t.clientY-p.y)>24)p.drag=true
   }
  },{passive:true});
  root.addEventListener('touchcancel',e=>{
   for(const t of e.changedTouches)presses.delete(t.identifier)
  },{passive:true});
  root.addEventListener('touchend',e=>{
   for(const t of e.changedTouches){
    const p=presses.get(t.identifier);presses.delete(t.identifier);
    if(!p||!e.cancelable)continue;
    e.preventDefault();
    const b=p.b,r=b.getBoundingClientRect();
    if(b.disabled||!r.width||!r.height)continue;
    if(root===sceneControls?!panel.open:(panel.open&&b.id!=='close')||(b.id==='close'&&requiredSleep))continue;
    const inside=t.clientX>=r.left-8&&t.clientX<=r.right+8&&t.clientY>=r.top-8&&t.clientY<=r.bottom+8;
    if(enabled||simpleUI.on?(!p.drag&&(inside||Math.hypot(t.clientX-p.x,t.clientY-p.y)<=16)):inside)b.click()
   }
  },{passive:false})
 }
 // Only surfaces that already resolve touch gestures via pointerup use this.
 function consumeClick(el){
  el.addEventListener('touchend',e=>{
   if(enabled&&e.cancelable&&(el!==acres||e.target===el))e.preventDefault()
  },{passive:false})
 }
 consumeClick(acres);consumeClick($('#view'));
 const ring=document.createElement('div');ring.id='touchPulse';document.body.append(ring);
 function pulse(x,y){
  if(!enabled||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  ring.style.left=x+'px';ring.style.top=y+'px';
  ring.animate?.([{opacity:1,transform:'scale(.55)'},{opacity:0,transform:'scale(1.3)'}],{duration:360,easing:'ease-out'})
 }
 return {get on(){return enabled},apply,remeasure,setting,begin,include,end,blocked,assisted,slop,pulse,consumeClick}
})();
