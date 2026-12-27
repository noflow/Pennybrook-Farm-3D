'use strict';
const homelands=(()=>{
 const {head,pay,d}=estate,h=horizon.h,kit=h.feed??={day:0,mixes:0};
 const types=[['Dairy','milk',7,'Wheat'],['Layer','egg',2,'Corn'],['Fleece','wool',12,'Grain'],['Forager','truffle',1,'Tomato']];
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
  note('Young animals inherit a parent’s markings. Each new arrival has a 12% chance of a golden coat. They reach adulthood after three nights.');
  option('heart','Choose parents','Pair related breeds from different families',()=>ranch.book('family'));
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
 function mixer(msg='',friend){
  const again=m=>mixer(m,friend);
  head('Feed mixer','corn',farm.hay.loft+' hay · '+d.silage+' silage',msg);
  if(friend)option(ranch.breed(friend),'Back to '+farm.pals[friend].name,'Care check',()=>farmlife.visit(friend));
  if(kit.day===farm.day){
   note(kit.name+' served! Everyone has food and water. Mix again tomorrow.');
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
  option('drop','Free hay & water','Fill feeders and troughs without a mixer',()=>ranch.book('care'));
  option('cow','Make silage','Ferment corn or mix standard meals',()=>estate.livestock());
  option('exit','Dairy & feed','',()=>barn())
 }
 function blend([name,unit,id],back){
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
  let chosen='';
  for(const base of ['hay','silage']){
   const b=document.createElement('button');
   b.innerHTML=icon(base==='hay'?'hay':'corn')+'<span>'+base+' × '+stock(base)+'</span>';
   b.disabled=!stock(base);b.setAttribute('aria-pressed','false');bases.append(b);
   b.onclick=()=>{
    chosen=base;
    for(const el of bases.children)el.setAttribute('aria-pressed',String(el===b));
    update()
   }
  }
  const preview=document.createElement('div');preview.className='mixPreview';preview.setAttribute('role','status');content.append(preview);
  const missing=()=>day!==farm.day||kit.day===farm.day?'Check today’s menu again':!d.mixer?'Buy the mixer first':!soilCare.count(id)?'Harvest '+crop.name.toLowerCase()+' first':!d.silage&&!farm.hay.loft?'Bring hay or make silage':!chosen||!stock(chosen)?'Tap hay or silage':'';
  const stir=pay('corn','Mix & serve',0,'Feeds and waters the whole herd',()=>{
   if(missing()||ingredient()!==item||!soilCare.use(id))return 'Check your ingredients again.';
   if(chosen==='silage')d.silage--;else farm.hay.loft--;
   kit.day=farm.feed=farm.ranch.meal=farm.ranch.water=day;kit.unit=unit;kit.name=name;kit.mixes=(kit.mixes||0)+1;
   const n=estate.milk();horizon.add(3);
   return 'Mixed 1 '+chosen+' and 1 '+item+(n?' · '+n+' milk collected':'')
  },back);
  function update(){
   const reason=missing();stir.disabled=!!reason;
   preview.textContent=reason||'1 '+chosen+' + 1 '+item+' → '+name+' blend'
  }
  update();
  option('exit','Back to recipes','Keep all ingredients',()=>back())
 }
 function parlour(msg=''){
  head('Milking station','milk',(farm.feed===farm.day?'Fed':'Hungry')+' · '+(ranch.watered()?'Watered':'Needs water'),msg);
  if(!d.milkhouse)pay('barn','Build milking parlour',350,'Auto milk fed and watered cows and goats',()=>{d.milkhouse=true;const n=estate.milk();return 'Built · '+n+' milk collected'},parlour);
  else pay('milk','Run milking line',0,'Collect from all ready animals once daily',()=>{const n=estate.milk();return n?n+' milk collected':'All done · Finish any open hand milking first'},parlour,!ranch.watered()||farm.feed!==farm.day?'Feed and water the herd first':'');
  option('corn','Feed mixer','Prepare a custom diet',()=>mixer());
  option('drop','Care for herd','Water trough and feed',()=>ranch.book('care'));
  for(const id of ranch.adults())if(ranch.kind(id).unit==='milk'){
   const p=farm.pals[id];option('milk',p.name,(p.collected===farm.day?'Collected':'Milk by hand · '+ranch.yieldFor(id)+' base yield'),()=>ranch.animal(id))
  }
  option('exit','Dairy & feed','',()=>barn())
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
  bake(g,false);bake(m,false);
  return t=>{light.visible=!!d.milkhouse&&ranch.watered()&&farm.feed===farm.day;if(d.mixer&&!quietMotion.matches)m.rotation.y=t*2.9}
 }
 function tap(x,y){
  for(const side of [-1,1]){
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
 return {barn,mixer,recipeLink,enter,night,dawn,coat,feedBonus,tap,mount,tick,station}
})();
