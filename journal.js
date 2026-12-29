// The journal reads the actual farm. No second inventory or quest save.
const valleyBook=(()=>{
 const groups={trails:['compass','Adventures'],town:['town','Town life'],farm:['sprout','My farm'],friends:['heart','Friends & pets'],keepsakes:['diamond','Collections']};
 const entries=[];
 const add=(group,art,title,description,open,ready=()=>true,suggest=()=>false)=>entries.push({group,art,title,description,open,ready,suggest});
 function page(title,art,back,msg){
  dialog(title,art,'picturePage vbPage');
  if(back)simpleUI.returnTo(back);
  if(msg)note(msg)
 }
 const menu=()=>chapter()<9?growing.menu():simpleUI.on?simpleUI.menu():bagPanel();
 const get=t=>typeof t==='function'?t():t;
 function shelf(id){
  const [art,name]=groups[id];
  page(name,art,open);
  for(const e of entries)if(e.group===id&&e.ready())option(e.art,e.title,get(e.description),e.open);
  littleMenu.tidy()
 }
 // Existing adventures use the same live progress and routes everywhere.
 const inland=()=>openBeds()>0&&!voyage;
 add('trails','atlas','Trail passport',()=>adventures.stampHint(),()=>adventures.show('trails','',open),inland);
 add('trails','fish','Fishing quests',()=>adventures.fishHint(),()=>adventures.show('fishing','',open),()=>!!openBeds(),()=>adventures.readyFish());
 add('friends','heart','Meet neighbours',()=>adventures.friendsHint(),()=>adventures.show('friends','',open),inland);
 add('keepsakes','seaRod','Fish journal',()=>fishCount(),()=>{fishBook();simpleUI.returnTo(open)},()=>!!openBeds());
 // Titles identify journal activities. Ignore old or duplicate selections.
 function favourites(){
  const keys=Array.isArray(farm.favouriteCards)?farm.favouriteCards:[];
  return [0,1].map(i=>i&&keys[0]===keys[i]?null:entries.find(e=>e.title===keys[i])||null)
 }
 function choices(msg=''){
  page('Choose cards','star',open,msg);
  note('Your farm goal always comes first. Keep two favourite cards or let the journal surprise you.');
  favourites().forEach((e,i)=>{
   const title='Card '+(i+1)+' · '+(e?.title||'Surprise me');
   option(e?.art||'star',title,e?e.ready()?'Change this favourite':'Away for now · Change card':'A daily suggestion',()=>pick(i))
  });
  option('orders','Show my journal','See my cards',open)
 }
 function pick(i,group){
  const kept=favourites(),other=kept[1-i];
  const again=()=>pick(i);
  const set=e=>{
   if(!panel.open)return;
   if(!inland()||e&&!e.ready())return open();
   const swap=e&&other===e;
   const saved=estate.saveChange(()=>{
    if(swap)kept[1-i]=kept[i];
    kept[i]=e;
    farm.favouriteCards=kept.map(c=>c?.title||null);
    return true
   });
   choices(saved?swap?'Cards swapped!':(e?.title||'A new suggestion each day')+' · Saved!':estate.retry())
  };
  page('Choose card '+(i+1),'star',group?again:()=>choices());
  if(!group){
   option('sun','Surprise me','Let the journal pick each day',()=>set(null));
   const tile=simpleUI.grid();
   for(const [key,[art,title]] of Object.entries(groups))if(entries.some(e=>e.group===key&&e.ready()))tile(art,title,()=>pick(i,key))
  }else{
   note(groups[group][1]+' · Pick one card.');
   for(const e of entries)if(e.group===group&&e.ready()){
    option(e.art,e.title,other===e?'Swap cards':get(e.description),()=>set(e)).setAttribute('aria-pressed',String(kept[i]===e))
   }
  }
 }
 function open(){
  page('My journal','orders',menu);
  const [art,name,spot]=goal(),free=entries.filter(e=>e.ready());
  const kept=favourites().map(e=>free.includes(e)?e:null);
  const others=free.filter(e=>!kept.includes(e)),todo=others.filter(e=>e.suggest());
  const offset=todo.length?farm.day%todo.length:0;
  const prompts=[...todo.slice(offset),...todo.slice(0,offset),...others.filter(e=>!todo.includes(e))];
  note(openBeds()?'What sounds fun today? Pick any card.':'Your first job is to make a garden.');
  option(art,name,chapter()<9?'Farm path · Chapter '+(1+chapter()):'My day',()=>{
   closePanel();if(chapter()<9)growing.next();else if(spot)travel(spot,true);else guidebook.planner()
  }).classList.add('vbCard');
  if(openBeds())for(const saved of kept){
   const e=saved||prompts.shift();
   if(!e)continue;
   const b=option(e.art,e.title,get(e.description),e.open);
   b.classList.add('vbCard');
   if(saved){
    b.classList.add('vbFavourite');
    b.querySelector('span').prepend('★ ')
   }
  }
  const tile=simpleUI.grid();
  if(inland())tile('star','Choose cards',()=>choices());
  if(inland())tile('sun','Living Valley',()=>living.book());
  if(inland())tile('compass','My valley',()=>ownWorld.menu());
  if(inland())tile('boot','What should I do?',ownWorld.ideas);
  for(const [id,[ic,title]] of Object.entries(groups))if(free.some(e=>e.group===id))tile(ic,title,()=>shelf(id));
  tile('bag','Picture bag',()=>bag('All',open));
  if(openBeds())tile('atlas','My pins',()=>pins());
  tile('orders',chapter()<9?'Farm path':'My day',()=>chapter()<9?growing.path():guidebook.planner());
  undoLinks(open);littleMenu.tidy()
 }
 function list(){
  const rows=[];
  function item(id,art,name,count,kind,hint,price=0){
   if(count>0)rows.push({id,art,name,count,kind,hint,price})
  }
  seeds.forEach((s,i)=>{
   item('s'+i,s.icon,s.name+' seed',farm.stock[i],'Seeds',husbandry.nights(i)+' nights to grow');
   item('c'+i,s.icon,s.name,farm.goods[i],'Harvest','Harvest Market',silos.price(i))
  });
  for(const p of seedKeepers.packets()){
   item('h'+p.id,p.icon,p.name+' seed',seedKeepers.packet(p.id),'Seeds',husbandry.nights(p.id)+' watered nights. Pick by hand for a rare sample.')
  }
  for(const k of produce)item('a'+k,animalTypes[k].product,k==='cow'?'Milk':k==='hen'?'Egg':'Wool',farm.pals[k].count,'Harvest','From the barn',animalTypes[k].price+3);
  for(const k of packed())item('p'+k,extras[k].icon,k,farm.crate[k],'Harvest','Harvest Market',silos.packedPrice(k));
  for(const [k,[name,where]] of Object.entries(resources))item('r'+k,k,name,owned(k),'Materials',where);
  const order=Array.isArray(farm.bagOrder)?farm.bagOrder:[];
  const rank=id=>order.includes(id)?order.indexOf(id):order.length;
  return rows.sort((a,b)=>rank(a.id)-rank(b.id))
 }
 function bag(kind='All',back=menu,msg=''){
  const favourites=ownWorld.get().favourites||[];
  const inPocket=it=>kind==='All'||(kind==='Stars'?favourites.includes(it.id):it.kind===kind);
  const rows=list(),shown=rows.filter(inPocket);
  page('Picture bag','bag',back,msg);
  note(farm.coins+' coins · '+farm.water+'/'+capacity()+' pours'+(silos.basket()?' · Harvest value '+silos.basket():''));
  const parent=document.createElement('div');
  parent.className='vbTabs';content.append(parent);
  for(const choice of ['All','Seeds','Harvest','Materials','Stars']){
   if(choice==='Stars'?!favourites.length:choice!=='All'&&!rows.some(it=>it.kind===choice)&&choice!==kind)continue;
   const b=document.createElement('button');b.textContent=choice;b.setAttribute('aria-pressed',choice===kind);
   b.onclick=()=>bag(choice===kind?'All':choice,back);parent.append(b)
  }
  const again=msg=>bag(kind,back,msg);
  if(shown.length&&!littleMenu.active())note(shown.length===1?'Tap the picture to learn more.':'Tap a picture to learn more. Tap or drag ≡ to move it.');
  else if(!shown.length)note('This pocket is empty.');
  const grid=document.createElement('div');grid.className='vbGrid';content.append(grid);
  function move(it,to){
   // Only shuffle the visible pictures. Keep the other pockets in their slots.
   const sorted=shown.map(r=>r.id);
   sorted.splice(shown.indexOf(it),1);
   sorted.splice(to,0,it.id);
   let next=0;
   const order=rows.map(r=>inPocket(r)?sorted[next++]:r.id);
   const ok=estate.saveChange(()=>{farm.bagOrder=order;return true});
   again(ok?it.name+' moved.':estate.retry())
  }
  for(const [idx,it] of shown.entries()){
   const card=document.createElement('div');card.className='vbItem';card.dataset.vb=it.id;
   grid.append(card);
   const b=document.createElement('button');
   b.innerHTML=icon(it.art)+'<span>'+it.name+'</span><strong>× '+it.count+'</strong>';
   if(it.id.startsWith('h')){
    card.classList.add('vbRare');
    b.querySelector('strong').textContent='★ Rare × '+it.count
   }
   b.onclick=()=>detail(it,idx);
   card.append(b);
   if(shown.length===1)continue;
   const grip=document.createElement('button');grip.textContent='≡';grip.className='vbGrip';grip.setAttribute('aria-label','Move '+it.name);
   card.append(grip);
   let drag;
   grip.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};grip.setPointerCapture(e.pointerId)
   };
   grip.onpointermove=e=>{
    if(e.pointerId!==drag?.id||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6&&!drag.moving)return;
    drag.moving=true;card.classList.add('vbMoving');
    drag.target?.classList.remove('vbDrop');
    drag.target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.vbItem');
    drag.target?.classList.add('vbDrop')
   };
   grip.onpointerup=grip.onpointercancel=grip.onlostpointercapture=e=>{
    if(drag?.id!==e.pointerId)return;
    const {moving,target}=drag;drag=null;
    target?.classList.remove('vbDrop');card.classList.remove('vbMoving');
    if(e.type!=='pointerup')return;
    if(moving&&target&&target!==card)move(it,shown.findIndex(r=>r.id===target.dataset.vb));
    else if(moving)again()
   };
   grip.onclick=()=>{if(grip.isConnected)detail(it,idx)}
  }
  function detail(it,idx){
   page(it.name,it.art,()=>again());
   note(it.count+' in bag · '+it.hint+(it.price?' · '+it.price+' coins each · '+it.price*it.count+' for all':''));
   if(it.kind==='Seeds'&&!voyage){
    if(openBeds())seedKeepers.findBed();
    if(!openBeds()||farm.beds.slice(0,openBeds()).some(b=>!b))option('sprout','Choose a bed','Go to your garden',()=>growing.garden());
    if(it.id.startsWith('h'))option('star','Seed keepers','Grandma’s seed box and the Giant club',()=>seedKeepers.book())
   }
   if(it.price&&growing.allowed(doors.produce))option('basket','Visit Harvest Market','Choose what to sell',()=>chapter()<9?growing.market():goTo('produce'));
   if(it.kind==='Materials')option('compass','Find more',it.hint,()=>openValleyMap());
   const starred=favourites.includes(it.id);
   option('star',starred?'Remove favourite':'Star this item','Keep in the Stars pocket',()=>ownWorld.change(d=>{
    d.favourites=starred?favourites.filter(id=>id!==it.id):[...favourites,it.id]
   },()=>bag(starred&&kind==='Stars'?'All':kind,back),again));
   if(idx>0)option('bag','Move to front','Keep this picture first',()=>move(it,0));
   if(idx+1<shown.length)option('bag','Move right','After '+shown[idx+1].name,()=>move(it,idx+1));
   if(idx>0)option('bag','Move left','Before '+shown[idx-1].name,()=>move(it,idx-1))
  }
  if(littleMenu.active()){
   panel.classList.add('pbBag');
   parent.hidden=kind==='All'&&parent.children.length<=2;
   littleMenu.pages([...grid.children],6)
  }else undoLinks(()=>again())
 }
 // One current planting and one current market receipt. Never replay across loads.
 let sale,seed;
 function sold(moves,coins,markers=[]){
  sale={day:farm.day,moves,coins,markers}
 }
 function snapshot(i){
  return [farm.soil.plots,farm.machinery.plowed,farm.country.straw,farm.country.stubble].map(bin=>bin&&bin[i]!=null?JSON.parse(JSON.stringify(bin[i])):null)
 }
 function planted(i,id,before){
  seed={day:farm.day,i,id,before,bed:farm.beds[i],check:JSON.stringify([farm.beds[i],snapshot(i)])}
 }
 const intact=t=>t&&t===seed&&t.day===farm.day&&t.bed===farm.beds[t.i]&&
  JSON.stringify([t.bed,snapshot(t.i)])===t.check;
 function restoreSeed(t){
    if(!intact(t))return false;
    const i=t.i;
    [farm.soil.plots,farm.machinery.plowed,farm.country.straw,farm.country.stubble].forEach((bin,n)=>{
     if(!bin)return;
     if(t.before[n]===null)delete bin[i];else bin[i]=t.before[n]
    });
    farm.beds[i]=null;if(t.bed.heirloom)seedKeepers.seedsBack(t.id);else farm.stock[t.id]++;return true
 }
 function undoNow(i,bed){
  const t=seed;
  if(!intact(t)||t.i!==i||t.bed!==bed)return tell('This plot changed.','sprout');
  if(!estate.saveChange(()=>restoreSeed(t))){
   if(!canSave&&t===seed)t.bed=farm.beds[t.i];
   return tell(estate.retry(),'bag')
  }
  seed=null;
  if(work?.type==='plant'&&work.s===plots[i])work=null;
  drawBed(i);tell('Your seed is back!','bag')
 }
 function undoLinks(back,only=''){
  if(!only)life.refund(back);
  const s=sale,t=seed;
  function confirm(title,art,msg,apply){
   page(title,art,back,msg);
   const ok=option(art,'Yes, undo',title,()=>{
    if(!ok.isConnected)return;
    const worked=estate.saveChange(apply);
    if(worked){
     if(art==='sprout'){seed=null;drawBed(t.i)}else sale=null;
     back();tell(art==='sprout'?'Your seed is back!':'Your items are back!',art)
    }else{
     // Rollback can recreate a bed object. Keep the same receipt retryable.
     if(!canSave&&t===seed&&t&&art==='sprout')t.bed=farm.beds[t.i];
     back();note(canSave?'That has changed since your last action.':estate.retry())}
   });
   option('exit','Keep it','Make no changes',back)
  }
  if(only!=='sale'&&intact(t)){
   const msg='Return 1 '+seedKeepers.name(t.bed)+' seed from plot '+(t.i+1)+' to your bag.';
   option('sprout','Undo planting',msg,()=>confirm('Undo planting?','sprout',msg,()=>restoreSeed(t)))
  }
  if(only!=='seed'&&s&&s.day===farm.day){
   const msg='Pay back '+s.coins+' coins for '+s.moves.reduce((v,m)=>v-m[2],0)+' sold. Your farm progress stays.';
   return option('basket','Undo last sale',msg,()=>confirm('Undo sale?','basket',msg,()=>{
    if(s!==sale||farm.day!==s.day||farm.coins<s.coins)return false;
    farm.coins-=s.coins;
    for(const [obj,k,n] of s.moves)obj[k]=(obj[k]||0)-n;
    for(const [name,n] of s.markers)farm.townFair.giants[name]=(farm.townFair.giants[name]||0)+n;
    return true
   }),farm.coins<s.coins)
  }
 }
 const badges=[['fish','Fishing spot'],['flower','Flowers'],['pickaxe','Rock hunt'],['wood','Wood pile'],['diamond','Secret place'],['heart','Favourite']];
 const marked=()=>Array.isArray(farm.myPins)?farm.myPins.slice(0,badges.length).map(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.abs(p.x)<130&&Math.abs(p.z)<100?{x:p.x,z:p.z}:null):[];
 function marks(){
  return !openBeds()?[]:marked().flatMap((p,i)=>{
   if(!p)return [];
   const [art,name]=badges[i];
   function go(){
    closePanel();
    if(!valleyWalkable(p.x,p.z))return tell('This spot is blocked. Move the pin.','atlas');
    if(room)leaveRoom();
    travel({...p,routeTitle:name,routeArt:art},true);
    if(dist(route.at(-1)||pos,p)>.5){stopMoving();tell('The path is blocked. Try a nearby trail.','boot')}
   }
   return [{...p,name,art,key:'mine-'+i,group:'My pins',rank:0,mine:true,go}]
  })
 }
 function pins(msg=''){
  page('My pins','atlas',open,msg||'Pick a picture for a place you want to remember.');
  const rows=marks();
  badges.forEach(([ic,name],i)=>{
   const there=rows.find(m=>m.key==='mine-'+i);
   option(ic,name,there?districts.at(there.x,there.z).name+' · Walk or move':'Add to your map',()=>choose(i))
  });
  option('atlas','View my map','Look under Places',()=>openValleyMap('all','places'))
 }
 function choose(i,msg=''){
  const [ic,name]=badges[i],there=marks().find(m=>m.key==='mine-'+i);
  page(name,ic,()=>pins(),msg);
  if(there)option(ic,'Walk to '+name,districts.at(there.x,there.z).name,there.go);
  option('boot',there?'Move pin here':'Mark where I am',room?'Outside this door':'Keep this spot',()=>place(i,room?doors[room.id]:pos));
  option('atlas','Pick on map','Tap a path or grass',()=>{closePanel();openValleyMap('all','places',i)});
  if(there)option('exit','Remove pin','Only this pin',()=>place(i,null))
 }
 function place(i,p){
  if(!Number.isInteger(i)||!badges[i]||!openBeds())return;
  if(p&&!valleyWalkable(p.x,p.z))return choose(i,'That spot is blocked. Try a path.');
  const saved=estate.saveChange(()=>{
   const arr=marked();arr[i]=p?{x:p.x,z:p.z}:null;farm.myPins=arr;return true
  });
  pins(!saved?estate.retry():badges[i][1]+(p?' saved!':' removed.'))
 }
 const hasUndo=()=>intact(seed)||sale?.day===farm.day;
 return {hasUndo,undoNow,open,page,add,shelf,bag,marks,pins,place,snapshot,planted,sold,undoLinks}
})();
