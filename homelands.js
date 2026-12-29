'use strict';
const homelands=(()=>{
 const {head,pay,d}=estate,h=horizon.h,kit=h.feed??={day:0,mixes:0};
 const types=[
  ['Dairy','milk',7,'cow','Look for golden stalks that a mill turns into flour.'],
  ['Layer','egg',2,'hen','Look for kernels growing on a cob.'],
  ['Fleece','wool',12,'sheep','Find green beans that grow in fuzzy pods.'],
  ['Forager','truffle',1,'pig','Find a juicy red fruit that grows on a vine.']
 ];
 const coats=['Classic','Chestnut','Midnight','Golden'];
 function coat(id,parents){
  const p=farm.pals[id],source=parents?.[Math.floor(Math.random()*2)];
  p.coat=source?(Math.random()<.12?3:farm.pals[source].coat||0):Math.floor(Math.random()*3)
 }
 const feedBonus=id=>Number(kit.day===farm.day&&kit.unit===ranch.kind(id).unit);
 function enter(){
  if(machinery.active){const a=machinery.zone;if(a.job||a.trip||a.utility)return;machinery.leave();farm.fromAcres=true}
  closePanel();if(voyage)endVoyage();if(room?.id!=='barn'){if(room)leaveRoom();enterRoom('barn')}
 }
 function barn(msg=''){
  head('Dairy & feed','milk',ranch.space()+' · '+d.silage+' silage · '+farm.hay.loft+' hay',msg);
  if(room?.id!=='barn')option('barn','Enter Sunny Barn','Tap the green mixer or the blue milking station',enter);
  option('milk','Milking station',d.milkhouse?'Automatic · '+(ranch.watered()?'Water ready':'Needs water'):'Use by hand or build the parlour',()=>parlour());
  option('corn','Feed mixer',kit.day===farm.day?kit.name+' ration today':'Choose a diet for the herd',()=>mixer());
  option('heart','Nursery & genetics',farm.ranch.pairs.length+' families expecting · '+(kit.births||0)+' births recorded',()=>nursery());
  option('wagon','Livestock auction','Bid on stock and bring animals home',()=>estate.auction());
  option('cow','Ranch office','Buy equipment · Silage · Automated feed',()=>estate.livestock());
  option('barn','My herd','Names, chores and care',()=>ranch.book());
  horizon.back()
 }
 function nursery(){
  head('Nursery & genetics','heart',ranch.space());
  note('Babies inherit one trait from each parent. Regular births have a 12% chance of a golden coat, plus any inherited gold. Grow up in three nights or two with Early.');
  option('heart','Choose parents','Choose unrelated adults with one heart each',()=>ranch.book('family'));
  for(const pair of farm.ranch.pairs)note(pair.parents.map(k=>farm.pals[k].name).join(' + ')+' · '+(pair.due-farm.day)+' nights to go');
  for(const id of ranch.ids()){
   const p=farm.pals[id],young=!ranch.adult(id);
   option(ranch.breed(id),p.name,coats[p.coat||0]+' · '+(young?'Grown in '+(p.grown-farm.day)+' nights':ranch.waiting(id)?'Expecting':ranch.kind(id).name)+' · '+(p.traits||[]).join(', '),()=>ranch.animal(id))
  }
  option('exit','Dairy & feed','',()=>barn())
 }
 // The preview is local to the open panel. Only the final stir spends ingredients.
 const readyFor=unit=>ranch.adults().filter(id=>ranch.kind(id).unit===unit&&farm.pals[id].collected!==farm.day);
 function recipeLink(id){
  const recipe=types.find(r=>r[1]===ranch.kind(id).unit);
  const benefit=readyFor(recipe[1]).includes(id);
  const text=kit.day===farm.day?kit.name+' served'+(benefit&&feedBonus(id)?' · +1 '+kit.unit:''):
   benefit?recipe[0]+' blend · '+seeds[recipe[2]].name+' for +1 '+recipe[1]:'See who can get a bonus today';
  option('corn','Feed mixer',text,()=>mixer('',id))
 }
 // A practice round never writes to the farm. The same recipe drives the real mixer.
 function matchFood(back,friend){
  const queue=[...types],first=friend?queue.findIndex(r=>r[1]===ranch.kind(friend).unit):farm.day%queue.length;
  queue.push(...queue.splice(0,first));
  let turn=0;
  function draw(){
   const recipe=queue[turn],[name,unit,id,breed,hint]=recipe;
   const pal=(friend&&ranch.kind(friend).unit===unit?friend:null)||readyFor(unit)[0];
   dialog('Breakfast match','hay','farmBook matchFood');simpleUI.returnTo(back);
   const card=document.createElement('div');card.className='mealFriend';
   const who=pal?farm.pals[pal].name:breed[0].toUpperCase()+breed.slice(1);
   const product=u=>u==='egg'||u==='truffle'?u+'s':u;
   card.innerHTML=icon(pal?ranch.breed(pal):breed)+'<div><small>Recipe '+(turn+1)+' of 4 · '+who+'</small><strong>Which crop boosts '+product(unit)+'?</strong></div>';
   content.append(card);
   const reply=document.createElement('p');reply.setAttribute('role','status');reply.textContent=hint;content.append(reply);
   const choices=document.createElement('div');choices.className='mealChoices';content.append(choices);
   const crops=[...types];
   for(let j=3;j>0;j--){
    const other=Math.floor(Math.random()*(j+1));[crops[j],crops[other]]=[crops[other],crops[j]]
   }
   for(const [,other,k] of crops){
    const b=document.createElement('button');b.innerHTML=icon(seeds[k].icon)+seeds[k].name;choices.append(b);
    b.onclick=()=>{
     if(!b.isConnected||b.disabled)return;
     if(k!==id){
      b.disabled=true;reply.textContent=seeds[k].name+(k===12?' boost ':' boosts ')+product(other)+'. '+hint;return
     }
     for(const el of choices.children)el.disabled=true;
     b.classList.add('match');b.append(' ✓');
     reply.textContent=seeds[id].name+(id===12?' make':' makes')+' the '+name+' blend!'+(turn===3?' All four matched!':'');
     footer.remove();exit.remove();
     const next=option(turn===3?'star':'next',turn===3?'Play again':'Next friend','Practice is free',()=>{
      turn=(turn+1)%4;draw()
     });
     if(kit.day!==farm.day&&d.mixer)option('corn','Preview '+name+' blend','Check who gets a bonus',()=>blend(recipe,back));
     content.append(exit);next.focus({preventScroll:true});next.scrollIntoView({block:'nearest'})
    }
   }
   const footer=document.createElement('p');footer.textContent='Practice only. Keep all your crops.';content.append(footer);
   const exit=option('exit','Back to mixer','',back)
  }
  draw()
 }
 function mixer(msg='',friend){
  const again=m=>mixer(m,friend);
  head('Feed mixer','corn',farm.hay.loft+' hay · '+d.silage+' silage',msg);
  if(friend)option(ranch.breed(friend),'Back to '+farm.pals[friend].name,'Care check',()=>farmlife.visit(friend));
  option('hay','Breakfast match','Learn all four recipes for free',()=>matchFood(()=>again(),friend));
  if(kit.day===farm.day){
   note(kit.name+' served! The feeders and troughs are full. Mix again tomorrow.');
   breakfastCart.link();
   farmlife.roundLink();
   for(const id of ranch.adults().filter(id=>feedBonus(id))){
    const done=farm.pals[id].collected===farm.day;
    option(ranch.breed(id),farm.pals[id].name,done?'Collected today':'+1 '+kit.unit+' waiting · '+ranch.mood(id),()=>ranch.animal(id))
   }
  }else{
   if(!d.mixer)pay('build','Buy feed mixer',120,'Mix custom rations with your own crops',()=>{d.mixer=true},again);
   note('Pick a recipe to see who gets an extra treat. One blend feeds and waters everyone for the day.');
   const preferred=friend&&ranch.adult(friend)&&farm.pals[friend].collected!==farm.day?ranch.kind(friend).unit:null;
   const recipes=preferred?[...types].sort((a,b)=>Number(b[1]===preferred)-Number(a[1]===preferred)):types;
   for(const recipe of recipes){
    const [name,unit,id]=recipe,n=readyFor(unit).length;
    option(seeds[id].icon,name+' blend',seeds[id].name+' × '+soilCare.count(id)+' in bag · '+(n?'+'+n+' '+unit+' today':'No extra '+unit+' today'),()=>blend(recipe,again))
   }
  }
  if(kit.day!==farm.day)breakfastCart.link();
  option('drop','Free hay & water','Fill feeders and troughs without a mixer',()=>ranch.book('care'));
  option('cow','Make silage','Ferment corn or mix standard meals',()=>estate.livestock());
  option('exit','Dairy & feed','',()=>barn())
 }
 function blend(recipe,back,baseReady='',mixed=false){
  const [name,unit,id]=recipe;
  const day=farm.day,crop=seeds[id],friends=readyFor(unit);
  dialog(name+' blend',crop.icon,'farmBook mixBook');
  note(friends.length?'One extra '+unit+' each for '+friends.map(k=>farm.pals[k].name).join(', ')+'.':'No extra '+unit+' today. Only grown animals with unfinished chores give a bonus.');
  if(d.milkhouse&&readyFor('milk').some(k=>!farm.rounds?.[k]))note('The parlour will milk ready animals right away.');
  // Follow the same regular, silver, gold order as soilCare.use.
  const ingredient=()=>soilCare.stacks(id).find(([bag,key])=>bag[key]>0)?.[2];
  const item=ingredient();
  note('Choose one base to go with 1 '+(item||crop.name)+' ('+soilCare.count(id)+' in your bag).');
  if(item&&item!==crop.name)note('This uses your '+item+'. Regular crops give the same bonus.');
  simpleUI.returnTo(()=>back());
  const bases=document.createElement('div');bases.className='mixBases';bases.setAttribute('role','group');bases.setAttribute('aria-label','Feed base');content.append(bases);
  const stock=base=>base==='hay'?farm.hay.loft:d.silage;
  let chosen=baseReady,prepared=mixed;
  for(const base of ['hay','silage']){
   const b=document.createElement('button');
   b.innerHTML=icon(base==='hay'?'hay':'corn')+'<span>'+base+' × '+stock(base)+'</span>';
   b.disabled=!stock(base);b.setAttribute('aria-pressed',String(base===chosen));bases.append(b);
   b.onclick=()=>{
    if(chosen!==base)prepared=false;
    chosen=base;
    for(const el of bases.children)el.setAttribute('aria-pressed',String(el===b));
    update()
   }
  }
  const preview=document.createElement('div');preview.className='mixPreview';preview.setAttribute('role','status');content.append(preview);
  const missing=()=>day!==farm.day||kit.day===farm.day?'Check today’s menu again':!d.mixer?'Buy the mixer first':!soilCare.count(id)?'Harvest '+crop.name.toLowerCase()+' first':!d.silage&&!farm.hay.loft?'Bring hay or make silage':!chosen||!stock(chosen)?'Tap hay or silage':'';
  const manual=option('hay','Mix by hand','Try the mixer before serving',()=>{
   if(!manual.isConnected||missing())return;
   handMix(recipe,chosen,item,done=>blend(recipe,back,chosen,done))
  });
  const stir=pay('corn','Mix & serve',0,'Feeds and waters the whole herd',()=>{
   if(missing()||ingredient()!==item||!soilCare.use(id))return 'Check your ingredients again.';
   if(chosen==='silage')d.silage--;else farm.hay.loft--;
   kit.day=farm.feed=farm.ranch.meal=farm.ranch.water=day;kit.unit=unit;kit.name=name;kit.mixes=(kit.mixes||0)+1;
   const n=estate.milk(false);horizon.add(3);
   return 'Mixed 1 '+chosen+' and 1 '+item+(n?' · '+n+' milk collected':'')+(friends.length?' · '+farm.pals[friends[0]].name+' loves it!':'')
  },back);
  function update(){
   const reason=missing();stir.disabled=!!reason;
   manual.hidden=!!reason||prepared;
   preview.textContent=reason||(prepared?'Ready! ':'')+'1 '+chosen+' + 1 '+item+' → '+name+' blend'
  }
  update();
  option('exit','Back to recipes','Keep all ingredients',()=>back())
 }
 // One shared tabletop. All steps are a preview until the normal recipe confirmation.
 let mill,session;
 function mixingTable(){
  const {scene}=valleyWorks.world(),cam=new T.OrthographicCamera(-2,2,2,-2,.1,45);
  const table=group(scene),paddle=group(scene),food=group(scene),mixes={};
  const random=brushSeed(1409);
  for(let i=-12;i<=12;i++){
   box(table,[0xdda166,0xe4af74,0xeab176][(i+12)%3],0,-.14,i*.63,23,.27,.621);
   for(const x of [-2.56,2.56])tube(table,0xa16d41,x,0,i*.63,.038,.038,.012,7)
  }
  box(table,0x5a9497,0,.023,0,3.95,.05,3.75);
  for(const x of [-1.79,1.79]){
   box(table,0xfff5ce,x,.056,0,.074,.02,3.74);
   for(let i=-7;i<=7;i++)box(table,cream,x*.93,.056,i*.25,.04,.018,.127)
  }
  tube(table,0x194c41,0,.139,0,1.22,1.03,.18,36);
  tube(table,0x218575,0,.56,0,1.43,1.1,.82,40);
  tube(table,0x614630,0,.982,0,1.39,1.39,.03,40);
  ring(table,0xffdda2,0,1,0,1.4,.073).rotation.x=pi/2;
  for(let j=0;j<10;j++){
   const a=tau*j/10;
   oval(table,0xffcf6c,Math.sin(a)*1.35,.83,Math.cos(a)*1.35,.095)
  }
  for(let j=0;j<85;j++){
   const a=tau*random(),r=2.17+random()*1.86;
   box(table,j%3?0xf9dc70:0x99511e,r*Math.sin(a),.044,r*Math.cos(a),.05,.046,.17).rotation.y=a
  }
  tube(paddle,0x774127,0,1.31,0,.098,.13,.52,12);
  box(paddle,0x437475,.46,1.46,0,1.22,.134,.17);
  tube(paddle,0xf35333,1,1.65,0,.147,.131,.43,14);
  tube(paddle,0xffb332,1,1.875,0,.148,.145,.05,14);
  box(paddle,0xefc483,-.63,1.235,0,.93,.29,.13);
  for(const node of [paddle,table])bake(node,false);
  for(const code of ['hay','silage',7,2,12,1]){
   const base=typeof code==='string',pile=group(food);
   const color={hay:0xefbb39,silage:0x93a343,7:0xffefa1,2:0xffc224,12:0x65c14b,1:0xea4e31}[code];
   if(base)tube(pile,color,0,1.05,0,1.31,1.31,.092,42);
   for(let i=0;i<(base?99:32);i++){
    const a=i*2.4,r=Math.sqrt((i+.55)/(base?99:32))*1.18,x=Math.sin(a)*r,z=Math.cos(a)*r;
    if(base)box(pile,i%4?color:0xd59840,x,1.111+random()*.05,z,.095,.09,.25).rotation.y=a;
    else{
     oval(pile,color,x,1.2,z,.18,.17,code===1?.18:.29,8).rotation.y=a;
     if(code===1)oval(pile,0x429242,x,1.286,z,.071,.042,.094,6)
    }
   }
   mixes[code]=bake(pile,false)
  }
  cam.position.set(0,8.3,6.8);cam.lookAt(0,.81,0);cam.updateMatrixWorld();
  return {scene,cam,food,mixes,paddle}
 }
 function handMix([name,unit,id],base,item,exit){
  mill??=mixingTable();
  dialog('Mix by hand','corn','brushing mixing');simpleUI.returnTo(()=>exit(false));
  const {el}=croft,pad=el(content,'brushPad mixPad'),card=el(content,'brushCard'),text=el(card,'brushText');
  el(text,'',name+' blend','strong');text.setAttribute('role','status');
  const hint=el(text,''),action=el(card,'brushAct','','button');
  const a=session={pad,id,base,i:0,t:0,angle:0,paint:1,update:true};
  const labels=['Add base','Add crop','Stir 1 / 3','Stir 2 / 3','Stir 3 / 3','Review'];
  const describe=()=>{
   hint.textContent=a.i<2?'Add 1 '+(a.i?item:base)+'. Nothing spent yet.':a.i<5?'Turn the handle or tap Stir.':'Ready! Check the recipe before serving.';
   action.textContent=labels[a.i];a.update=true
  };
  function step(){
   if(session!==a||!pad.isConnected||play.paused)return;
   if(a.i===5)return exit(true);
   a.i++;a.t=0;describe()
  }
  action.onclick=step;describe();action.focus({preventScroll:true});
  let drag;
  pad.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary||a.i<2||a.i>=5)return;
   const b=pad.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
   e.preventDefault();pad.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x,y,angle:Math.atan2(e.clientY-y,e.clientX-x),travel:0}
  };
  pad.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId||a.i>=5)return;
   const x=e.clientX-drag.x,y=e.clientY-drag.y;
   if(Math.hypot(x,y)<23)return;
   const next=Math.atan2(y,x),change=next-drag.angle;
   drag.travel+=Math.atan2(Math.sin(change),Math.cos(change));drag.angle=next;
   if(Math.abs(drag.travel)>=tau/3){drag.travel=0;step()}
  };
  pad.onlostpointercapture=()=>{drag=null}
 }
 function mixTick(dt){
  const a=session;if(!a)return false;
  if(!panel.open||!a.pad.isConnected){session=null;dirty=true;return false}
  const {scene,cam,paddle,food,mixes}=mill,calm=quietMotion.matches;
  const goal=Math.max(0,a.i-2)*tau/3;
  a.paint+=dt;a.t+=dt;
  if(!a.update&&a.w===innerWidth&&a.h===innerHeight&&a.calm===calm&&(a.sleep||a.paint<1/30))return true;
  if(a.update||a.w!==innerWidth||a.h!==innerHeight||a.calm!==calm){
   a.w=innerWidth;a.h=innerHeight;a.update=false;a.calm=calm;
   const b=a.pad.getBoundingClientRect(),scale=Math.max(1,Math.min(b.width/3.72,b.height/3.65));
   const x=b.left+b.width/2,y=b.top+b.height/2;
   Object.assign(cam,{left:-x/scale,right:(a.w-x)/scale,top:y/scale,bottom:(y-a.h)/scale});cam.updateProjectionMatrix();
   for(const g of Object.values(mixes))g.visible=false;
   mixes[a.base].visible=a.i>=1;mixes[a.id].visible=a.i>=2
  }
  a.angle=calm?goal:Math.min(goal,a.angle+a.paint*4.87);a.paint=0;
  const rise=calm?0:.88*Math.pow(Math.max(0,1-a.t/.45),2);
  mixes[a.base].position.y=a.i===1?rise:0;mixes[a.id].position.y=a.i===2?rise:0;
  paddle.visible=a.i>=2;paddle.rotation.y=-a.angle;
  food.rotation.y=-a.angle*.79;mixes[a.id].rotation.y=-a.angle*.38;
  a.sleep=a.angle===goal&&!rise;
  valleyWorks.draw(scene,cam);return true
 }
 function parlour(msg=''){
  head('Milking station','milk',(farm.feed===farm.day?'Fed':'Hungry')+' · '+(ranch.watered()?'Watered':'Needs water'),msg);
  if(!d.milkhouse)pay('barn','Build milking parlour',350,'Auto milk fed and watered cows and goats',()=>{d.milkhouse=true;const n=estate.milk(false);return 'Built · '+n+' milk collected'},parlour);
  else pay('milk','Run milking line',0,'Collect from all ready animals once daily',()=>{const n=estate.milk(false);return n?n+' milk collected':'All done · Finish any open hand milking first'},parlour,!ranch.watered()||farm.feed!==farm.day?'Feed and water the herd first':'');
  option('corn','Feed mixer','Prepare a custom diet',()=>mixer());
  option('drop','Care for herd','Water trough and feed',()=>ranch.book('care'));
  for(const id of ranch.adults())if(ranch.kind(id).unit==='milk'){
   const p=farm.pals[id];option('milk',p.name,(p.collected===farm.day?'Collected':'Milk by hand · '+ranch.yieldFor(id)+' base yield'),()=>ranch.animal(id))
  }
  option('exit','Dairy & feed','',()=>barn())
 }
 // Partial strokes are temporary. Only a full trough changes the farm.
 const pump={x:2.6,z:.1,day:0,strokes:0,start:-1};
 function pumpWater(){
  stopMoving();
  if(ranch.watered())return chapter()<7?carePanel():farmlife.rounds();
  if(pump.day!==farm.day){pump.day=farm.day;pump.strokes=0}
  pump.start=clock;pump.strokes++;
  if(pump.strokes<3){
   const hint=pump.strokes===2&&d.milkhouse&&farm.feed===farm.day?'One more tap starts the parlour!':'Tap the pump again!';
   return tell(pump.strokes+' / 3 · '+hint,'drop')
  }
  pump.strokes=0;
  const result=ranch.fillSupply(true);
  if(!canSave){pump.strokes=2;return tell(estate.retry(),'drop')}
  celebrate(pump,1.55,'drop');tell(chapter()===4&&ranch.owns('hen')?farm.pals.hen.name+' has fresh water!':result,'drop')
 }
 function buildPump(g,root){
  const x=pump.x,iron=0x204a66,blue=0x1977af,brass=0xffc45e;
  const lever=group(root,x,1.57,-.64),water=group(root,x,0,pump.z),stream=group(root,x,1.05,pump.z);
  box(g,iron,x,.14,-.64,.82,.28,.59);
  tube(g,blue,x,.86,-.64,.185,.223,1.34,10);
  for(const y of [.36,1.39])tube(g,brass,x,y,-.64,.242,.242,.09,10);
  box(g,blue,x,1.24,-.31,.28,.24,.93);
  tube(g,brass,x,1.11,pump.z,.132,.159,.20,10);
  tube(g,iron,x,1.57,-.64,.15,.15,.49,10).rotation.x=pi/2;
  box(lever,iron,.38,0,0,1.07,.101,.121);
  box(lever,0xe74735,.82,0,0,.41,.198,.23);
  box(g,iron,x,.11,pump.z,1.04,.2,.72);
  for(const s of [-1,1]){
   box(g,blue,x+s*.51,.31,pump.z,.12,.53,.88);
   box(g,blue,x,.31,pump.z+s*.39,1.11,.53,.12);
   box(g,0xddeee8,x,.57,pump.z+s*.39,1.15,.065,.13)
  }
  box(water,0x4acbe9,0,0,0,.91,.034,.66);
  oval(water,0xd5f6ff,-.17,.021,.14,.38,.011,.084,7);
  tube(stream,0x83e4fa,0,-.5,0,.062,.079,1,7);
  for(const part of [lever,water,stream])bake(part,false);
  return t=>{
   const n=ranch.watered()?3:pump.day===farm.day?pump.strokes:0;
   const age=t-pump.start,stroke=!quietMotion.matches&&age>=0&&age<.6?Math.sin(pi*age/.6):0;
   lever.rotation.z=.42-.88*stroke;
   water.visible=n>0;water.position.y=.24+n*.102;
   stream.visible=stroke>.1;stream.scale.y=1.05-water.position.y
  }
 }
 function station(root){
  const g=group(root),m=group(root,-4.17,1.02,2.85),light=group(root,4.17,1.67,2.85);
  for(const side of [-1,1]){
   const x=side*4.17,col=side===1?0x387ba7:0x3a8e64;
   box(g,col,x,.47,2.85,1.43,.86,1.13);
   tube(g,0xf1dbc1,x,.93,2.85,.64,.6,.16,12);
   box(g,0x283f44,x,.45,3.439,.89,.42,.08);
   for(let s of [-1,1])box(g,s<0?0xe7ad52:0x50e2be,x+.19*s,.45,3.49,.21,.12,.06)
  }
  tube(g,0x91b6bf,4.17,1.29,2.85,.51,.58,.61,14);
  tube(g,0x1b5353,4.17,1.61,2.85,.31,.53,.13,12);gem(light,0x8dff94,0,.03,0,.31,.18,.31);
  for(let k=0;k<5;k++)box(m,k%2?0xdeb637:0xaf8b28,.36*Math.cos(k*1.26),.05,.36*Math.sin(k*1.26),.27,.23,.28).rotation.y=k;
  const pumpTick=buildPump(g,root),cartTick=breakfastCart.park(root);
  bake(g,false);bake(m,false);
  return t=>{pumpTick(t);cartTick(t);light.visible=!!d.milkhouse&&ranch.watered()&&farm.feed===farm.day;if(d.mixer&&!quietMotion.matches)m.rotation.y=t*2.9}
 }
 function tap(x,y){
  const top=project(pump.x,1.65,-.64),base=project(pump.x,.24,pump.z);
  const w=Math.abs(base.y-top.y);
  if((top.visible||base.visible)&&Math.abs(x-base.x)<Math.max(24,w*.52)&&Math.abs(y-(base.y+top.y)/2)<Math.max(24,w*.68))return pumpWater(),true;
  if(breakfastCart.tap(x,y))return true;
  if(chapter()<6)return false;
  for(const side of [-1,1]){
   if(side>0&&chapter()<7)continue;
   const p=project(side*4.17,.93,2.85),q=project(side*4.17,0,2.85);
   if(p.visible&&Math.hypot(p.x-x,p.y-y)<Math.max(26,Math.abs(p.y-q.y)*1.14)){side>0?parlour():mixer();return true}
  }
  return false
 }
 function mount(a){
  const g=group(a.scene,-17,0,-26.55);
  box(g,0x376348,0,.85,0,3,.48,1.85);
  tube(g,0x76a46a,0,1.61,0,1.24,.76,1.37,10);
  for(const s of [-1,1])tube(g,0x2a3640,s*1.28,.56,0,.56,.56,.39,12).rotation.z=pi/2;
  county.batch(a,g);a.county.mixer=g;a.county.hits.push({g,fn:()=>mixer()})
 }
 function tick(a){a.county.mixer.visible=!!d.mixer}
 function night(){kit.due=farm.ranch.pairs.filter(p=>p.due===farm.day+1).length}
 function dawn(){kit.births=(kit.births||0)+(kit.due||0);kit.due=0}
 return {barn,mixer,mixTick,recipeLink,enter,night,dawn,coat,feedBonus,tap,mount,tick,station}
})();
