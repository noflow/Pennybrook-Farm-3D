'use strict';
// Delivery tickets have a fixed quote. Only loose goods can be sold or cooked.
// A packed stack records the original grade so a return can put it back exactly.
const deliveries=(()=>{
 const book=farm.deliveries??={day:0,rep:0,completed:0,earned:0,offers:[],active:[],history:[]};
 const ranks=[
  [0,'New supplier',2,0],[10,'Trusted supplier',3,5],
  [25,'Town favourite',4,10],[50,'Valley star',5,20]
 ];
 const rank=()=>ranks.filter(([n])=>book.rep>=n).at(-1);
 const placesInfo=[
  {id:'orderBoard',name:'Delivery board',icon:'orders',x:18.58,z:-1.47,dir:-1,paint:0x247864},
  {id:'cafe',name:'Clover Café',icon:'cafe',x:29.7,z:-16.8,dir:1,paint:0xb94943},
  {id:'bistro',name:'Willow Bistro',icon:'bistro',x:30.1,z:9.1,dir:-1,paint:0x216f73}
 ];
 const customers=[...villagers.map((v,i)=>({id:'pal'+i,name:v.name,icon:portraitKey(i),type:'Neighbour',pal:i})),
  ...placesInfo.slice(1).map(v=>({...v,type:'Restaurant'})),
  ...shops.map(v=>({id:v.id,name:v.title,icon:v.icon,type:'Shop'}))];
 const customer=t=>customers.find(c=>c.id===t.to);
 const isPal=c=>c.pal!=null;
 const levels=['Neighbour','Restaurant','Shop'];
 const palettes=['berry','amber','teal'];
 const recipes=[
  [
   ['Clover’s breakfast','I’m making breakfast for the garden club. Could you bring the eggs?',{Egg:2},2],
   ['A day on the river','I’m packing lunch for a long afternoon by the water.',{Cheese:1},3],
   ['Seedling trays','I tuck wool around the youngest plants to keep them warm.',{Wool:1},2],
   ['Fresh bread','I’m baking a loaf for my friends. Could you bring some flour?',{Flour:1},6],
   ['A scarf for winter','I want to knit a scarf for my next trip to the mine.',{Yarn:1},3],
   ['Garden picnic','We need a few crunchy carrots for the picnic basket.',{Carrot:2},4],
   ['Berry toast','I’m sharing toast with the neighbours. Any flavour of preserves will do.',{Preserves:1},3],
   ['Morning rounds','I’ll pour a cup of milk for the early risers.',{Milk:1},2],
   ['Golden biscuits','I promised to bake a tray of biscuits for the village.',{Butter:1},3],
   ['Workshop lunch','Could you bring a tomato to go with my sandwich?',{Tomato:1},5]
  ],[
   ['Toast for two','We need fresh butter for the breakfast rush.',{Butter:1},3],
   ['Cheese board','A table by the window wants to try local cheese.',{Cheese:1},3],
   ['Jam tarts','We can use any flavour of preserves for today’s tarts.',{Preserves:2},3],
   ['Soup and bread','Could you bake some fresh bread for our soup special?',{'Country loaf':1},6],
   ['Pancake morning','Our pancake special starts with local flour and eggs.',{Flour:1,Egg:2},6],
   ['Garden salad','We’re putting a fresh tomato salad on the menu.',{Tomato:2},5],
   ['Farmhouse omelette','We’re making omelettes with a little melted cheese.',{Cheese:1,Egg:2},4],
   ['Corn chowder','We need corn and milk for the supper crowd.',{Corn:1,Milk:1},6],
   ['Afternoon tea','Can you bring butter and preserves for our scones?',{Butter:1,Preserves:1},4],
   ['Sunset supper','We need carrots and butter for our supper special.',{Carrot:2,Butter:1},4]
  ],[
   ['Handmade mittens','Our next window display needs some yarn.',{Yarn:1},3],
   ['Breakfast shelf','We’re stocking a shelf with local eggs.',{Egg:3},2],
   ['Seed exchange','The growers’ club needs wheat for a milling demonstration.',{Wheat:2},5],
   ['Tool wraps','We wrap our delicate tools in soft wool.',{Wool:2},3],
   ['Orchard shelf','Bring jars of preserves for the shelf. Mixing flavours is fine.',{Preserves:2},4],
   ['Market garden','We want to show customers what they can grow from seed.',{Carrot:2,Tomato:1},5],
   ['Crew picnic','We need something for our repair crew’s picnic.',{Cheese:1,Butter:1},4],
   ['Dairy delivery','We’re putting together a dairy box for the market.',{Milk:1,Butter:1},3],
   ['Baking lesson','We’re showing our gardeners how to turn wheat into flour.',{Flour:2},6]
  ]
 ];
 const shopCycle=['tools','produce','seeds'];
 // Pick specials at posting time. They keep their original crop and quote
 // if the player delivers in a different season or changes their herd.
 function special(type,i){
  const weekday=i%7;
  if(type===2&&(weekday===1||weekday===4)){
   const crop=seeds[weekday===1?seasonCrop():8+seasonIndex()];
   return [seasons[seasonIndex()]+' showcase','We’re showcasing the local harvest. Get seeds at Clover Seeds before the season changes.',{[crop.name]:2},crop.days+1]
  }
  if(type===2&&weekday===3&&farm.orchard.some(Boolean))
   return ['Fruit baskets','Help fill our baskets. Any mix of fruit from the orchard is welcome.',{'Orchard fruit':2},6];
  if(type===1){
   if(weekday===2&&soilCare.premium()){
    const crop=seeds[[0,1,2,7][seasonIndex()]];
    return ['Gold '+crop.name.toLowerCase()+' special','Our chef wants the very best! Reach 85 nutrients and pull any weeds before you pick.',{['Gold '+crop.name]:2},crop.days+2]
   }
   if(i%8===5&&ranch.ids().some(id=>ranch.breed(id)==='pig'&&ranch.adult(id)))
    return ['Truffle supper','Our chef wants to finish a new pasta dish with shaved truffles.',{Truffle:1},3];
   if(i%9===6)return ['Honey cakes','Our new cakes need a little sweetness. Try the hives at Honey Meadow.',{Honey:1,Egg:2},3];
   if(seasonIndex()===1&&weekday===(soilCare.premium()?3:2))return ['Summer dressing','We’re whisking up a dressing with oil from the windmill.',{'Sunflower oil':1},7]
  }
 }
 function make(type){
  const day=farm.day,i=day-1,menu=recipes[type],index=i%menu.length;
  const [title,story,needs,nights]=special(type,i)||menu[index];
  const to=type===0?'pal'+i%5:type===1?(i%2?'bistro':'cafe'):shopCycle[i%3];
  const bigger=book.rep>=25&&type!==0;
  const lines=Object.entries(needs).map(([key,n],j)=>({key,n:n+(bigger&&!j?1:0)}));
  // Quote at least the best eligible grade, including the market's three coins.
  const value=lines.reduce((sum,l)=>sum+l.n*Math.max(...sources(l.key).map(x=>x.price)),0);
  const premium=lines.some(l=>l.key.startsWith('Gold '));
  const pay=value+6+type*2+rank()[3]+(premium?20:0);
  return {id:day+'-'+type,to,type,title,story,lines,posted:day,due:day+nights,pay,
   bonus:Math.ceil(pay/4),rep:[2,4,3][type]+(bigger?1:0)+(premium?2:0),premium:rank()[3],box:[]}
 }
 const base={Milk:'cow',Wool:'sheep',Egg:'hen'};
 function sources(key){
  const crop=seeds.findIndex(s=>s.name===key);
  if(crop>=0)return soilCare.stacks(crop).map(([bin,slot,name])=>({
   key:name,bin,slot,price:(bin===farm.goods?seeds[crop]:extras[name]).price+3
  }));
  const names=key==='Orchard fruit'?orchardKinds.map(f=>f[0]):
   key==='Truffle'?['Truffle','Silver Truffle','Gold Truffle']:
   key==='Preserves'?Object.keys(extras).filter(k=>k.endsWith(' preserves')):
   key==='Egg'?['Egg','Duck egg','Silver Egg','Silver Duck egg','Gold Egg','Gold Duck egg']:
   key==='Milk'||key==='Wool'?production.stacks(key).map(s=>s[2]):[key];
  return names.map(name=>Object.hasOwn(base,name)?
   {key:name,bin:farm.pals[base[name]],slot:'count',price:animalTypes[base[name]].price+3}:
   {key:name,bin:farm.crate,slot:name,price:extras[name].price+3}).sort((a,b)=>a.price-b.price)
 }
 function itemArt(key){
  return key==='Orchard fruit'?'apple':key==='Preserves'?'preserves':key==='Wool'?'wool':foodBins[key]?.icon||extras[key]?.icon
 }
 // A forward sale uses a delivery slot. Only the regular quote is locked.
 // The grade bonus follows the exact stacks chosen at packing or handover.
 const slots=()=>Math.max(0,rank()[2]-book.active.length);
 function sign(id,n){
  if(!slots()||!seeds[id]||!Number.isInteger(n)||n<1||n>trading.supply(id).limit||trading.active(id))return trading.offers();
  const seed=seeds[id],unit=silos.price(id);
  const t={id:'harvest-'+farm.day+'-'+id,to:'produce',type:2,forward:true,crop:id,unit,
   title:seed.name+' contract',posted:farm.day,due:farm.day+seed.days+2,
   pay:unit*n,bonus:0,rep:n>=12?5:n>=6?4:3,lines:[{key:seed.name,n}],box:[]};
  if(commit(t,()=>book.active.push(t)))detail(t,'Signed! Your price is locked. Bring the crop to Harvest Market from tomorrow.')
 }
 function availableSources(t,key){
  const bag=sources(key);
  if(!t.forward||!silos.grain.includes(t.crop))return bag;
  // Use the lowest grade first, drawing from the bag before the silo on ties.
  return bag.flatMap(p=>[p,{...p,bin:farm.silos.grain,slot:p.key,silo:true}])
 }
 const canHandOver=t=>!t.forward||farm.day>t.posted;
 function qualityPay(t,rows){
  const bonus=Object.fromEntries(soilCare.stacks(t.crop).map((p,i)=>[p[2],soilCare.prices[i]]));
  return [...t.box,...rows[0].take].reduce((sum,p)=>sum+bonus[p.key]*p.n,0)
 }
 function tally(t){
  return t.lines.map(({key,n})=>{
   const stored=t.box.filter(p=>p.for===key).reduce((sum,p)=>sum+p.n,0);
   const take=[];let left=n-stored;
   for(const src of availableSources(t,key)){
    const qty=Math.min(left,src.bin[src.slot]||0);
    if(qty>0){take.push({...src,n:qty,for:key});left-=qty}
    if(!left)break
   }
   return {key,n,stored,take,left}
  })
 }
 const ready=t=>canHandOver(t)&&tally(t).every(l=>!l.left);
 const early=t=>farm.day<t.due;
 const reward=(t,rows)=>t.pay+(t.forward?qualityPay(t,rows):early(t)?t.bonus:0);
 const inTime=t=>farm.day<=t.due;
 function restore(t){
  for(const p of t.box){
   const src=sources(p.for).find(s=>s.key===p.key);
   src.bin[src.slot]=(src.bin[src.slot]||0)+p.n
  }
  t.box=[]
 }
 function record(t,outcome,paid=0){
  book.history.unshift({id:t.id,to:t.to,title:t.title,day:farm.day,outcome,paid,bonus:paid>t.pay?t.bonus:0,rep:paid?t.rep:0});
  book.history.length=Math.min(12,book.history.length)
 }
 function refresh(){
  if(book.day===farm.day)return;
  const expired=book.active.filter(t=>!inTime(t));
  for(const t of expired){restore(t);record(t,'Expired')}
  book.active=book.active.filter(inTime);
  book.day=farm.day;book.offers=levels.map((_,i)=>make(i));
  return expired.length
 }
 refresh();
 const fee=t=>t.lines.map(l=>l.n+' × '+l.key).join(' + ');
 const when=t=>t.due===farm.day?'Due today':t.due===farm.day+1?'Due tomorrow':'Due '+dateOf(t.due);
 const due=()=>book.active.filter(t=>farm.day===t.due).length;
 const badge=()=>book.active.some(t=>inTime(t)&&(farm.day===t.due||ready(t)));
 const status=()=>due()?due()+' due today · Check before bed':book.active.length?
  book.active.length+' active · '+book.active.filter(ready).length+' ready':book.offers.length+' new orders · '+rank()[1];
 // Roll back the affected stacks and ticket together if a device cannot save.
 function commit(t,change){
  const copy=JSON.stringify(book),coins=farm.coins,friend=farm.friends[customer(t).pal],hearts=friend?.hearts;
  const bins=t.lines.flatMap(l=>availableSources(t,l.key)).map(({bin,slot})=>[bin,slot,bin[slot]]);
  change();saveFarm();
  if(canSave){if(t.forward)machinery.refreshSilos();return true}
  Object.assign(book,JSON.parse(copy));farm.coins=coins;if(friend)friend.hearts=hearts;
  for(const [bin,slot,n] of bins)if(n===undefined)delete bin[slot];else bin[slot]=n;
  updateQuestBadge();if(machinery.active)machinery.leave();boardPage('active','Couldn’t save. Your goods and tickets are unchanged.');return false
 }
 function accept(t){
  if(!book.offers.includes(t)||book.active.length>=rank()[2]||t.posted!==farm.day)return;
  if(commit(t,()=>{
   book.offers.splice(book.offers.indexOf(t),1);book.active.push(t)
  }))detail(t,'Accepted! Bring everything by bedtime on '+dateOf(t.due)+'.')
 }
 function packBox(t){
  if(!book.active.includes(t)||!inTime(t))return;
  const take=tally(t).flatMap(l=>l.take);
  if(!take.length)return;
  if(commit(t,()=>{
   for(const {key,bin,slot,n,for:target} of take){
    bin[slot]-=n;t.box.push({key,n,for:target})
   }
  }))detail(t,'Packed! Your parcel is safe from Sell all.')
 }
 function cancel(t){
  if(!book.active.includes(t))return;
  if(commit(t,()=>{
   restore(t);book.active.splice(book.active.indexOf(t),1);record(t,'Cancelled')
  })){
   if(machinery.active)machinery.leave();
   boardPage('active','Cancelled. Any packed goods are back in your bag.')
  }
 }
 function atCustomer(t){
  if(t.forward)return room?.id==='produce'&&!machinery.active;
  const c=customer(t);
  if(isPal(c))return !!farm.friends[c.pal]&&activePeople.some(a=>a.s.index===c.pal&&!a.s.away&&nearby(a.s));
  if(c.type==='Restaurant')return !room&&nearby(c.stop);
  return room?.id===c.id&&room.people.some(a=>a.s.kind==='keeper'&&nearby(a.s))
 }
 function deliver(t){
  if(!book.active.includes(t)||!inTime(t)||!canHandOver(t)||!atCustomer(t))return boardPage('active');
  const rows=tally(t);if(rows.some(l=>l.left))return detail(t);
  const paid=reward(t,rows),before=rank(),f=farm.friends[customer(t).pal],gain=f&&f.hearts<5;
  if(!commit(t,()=>{
   for(const {bin,slot,n} of rows.flatMap(l=>l.take))bin[slot]-=n;
   book.active.splice(book.active.indexOf(t),1);
   farm.coins+=paid;book.rep+=t.rep;book.completed++;book.earned+=paid;
   if(gain)f.hearts=Math.min(5,f.hearts+.5);
   record(t,'Delivered',paid)
  }))return;
  receipt(t,paid,gain,before!==rank())
 }
 function walkTo(t){
  const c=customer(t);
  closePanel();if(machinery.active)machinery.leave();if(voyage)endVoyage();
  if(isPal(c))return visitNeighbour(c.pal);
  if(room?.id===c.id)return toCounter(t.id);
  if(room)leaveRoom();
  if(c.type==='Restaurant')return travel({...c.stop,ticket:t.id},true);
  travel({...doors[c.id],homeTask:{ticket:t.id}},true)
 }
 function toCounter(id){
  const counter=room?.people.find(a=>a.s.kind==='keeper');
  if(counter)travel({...counter.s,ticket:id},true)
 }
 function arrival(id){
  const t=book.active.find(o=>o.id===id);
  if(t)return detail(t)
  boardPage('active')
 }
 Object.assign(art,{
  orders:'<rect x="4" y="4" width="24" height="26" rx="4" fill="#db984d"/><rect x="7" y="7" width="18" height="20" rx="2" fill="#fff7cf"/><path fill="#6eb1a0" d="M11 8V4l3-2h4l3 2v4Z"/><path stroke="#258164" d="m10 14 2 2 3-4m-5 10 2 2 3-4"/><path d="M18 14h4m-4 8h4"/>',
  parcel:'<path fill="#ecad56" d="m3 9 13-6 13 6v15l-13 6-13-6Z"/><path fill="#ffde95" d="m3 9 13 6 13-6-13-6Z"/><path d="M16 15v15"/><path fill="#2d9781" d="m10 6 13 6v9l-4 2v-9L6 8Z"/>',
  cafe:'<path fill="#fff6db" d="M23 13h4q5 0 3 5t-8 4M3 12h21v5q0 11-10 11T3 17Z"/><path stroke="#d95649" stroke-width="3" d="M3 29h23M5 16h17"/><path stroke="#965635" d="M9 9Q6 6 9 3m6 6q-3-3 0-7m5 7q-2-3 0-5"/>',
  bistro:'<path stroke-width="3" d="m3 16 26-1"/><path fill="#429f92" d="M3 16h26q-1 12-13 12T3 16Z"/><path d="M11 29h10M8 11l-4-7m21 8 4-9" stroke-width="3"/><path stroke="#f4ae27" stroke-width="3" d="M13 11q-3-3 0-7m6 7q-3-3 0-7"/>',
  ribbonRep:'<path fill="#dd544a" d="m9 17-3 13 6-3 3 4 2-13 3 13 3-4 5 3-5-14Z"/><circle cx="16" cy="12" r="11" fill="#ffbe3f"/><path fill="#fff3aa" d="m16 5 2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z" stroke-width="1.4"/>'
 });
 function el(parent,tag,cls,html){
  const e=document.createElement(tag);e.className=cls;e.innerHTML=html;parent.append(e);return e
 }
 function btn(parent,cls,html,fn){
  const b=el(parent,'button',cls,html);
  b.onclick=()=>{if(b.isConnected&&panel.open&&!b.disabled)fn()};return b
 }
 const hint=msg=>el(content,'div','dlHint',msg).setAttribute('role','status');
 function stats(){
  const [start,title,cap,more]=rank(),next=ranks[ranks.indexOf(rank())+1];
  const pct=next?100*(book.rep-start)/(next[0]-start):100;
  const box=btn(content,'dlRank',icon('ribbonRep')+'<span><b>'+title+'</b><small>'+book.rep+' reputation'+(next?' · '+(next[0]-book.rep)+' to next rank':' · Top rank')+'</small><i><u style="width:'+pct+'%"></u></i></span><strong>'+book.active.length+' / '+cap+'<small>Active</small></strong>'+icon('next'),rankPage);
  box.setAttribute('aria-label',title+', '+book.rep+' reputation. See rewards')
 }
 function rankPage(){
  dialog('Reputation','ribbonRep','farmBook delivery');
  el(content,'div','dlBanner',icon('parcel')+'<div><b>'+book.completed+' deliveries · '+book.earned+' coins</b><small>'+book.rep+' reputation earned</small></div>');
  for(const [n,title,capacity,premium] of ranks){
   const earned=n<=book.rep;
   el(content,'div','dlTier'+(earned?' earned':''),icon(earned?'star':'ribbonRep')+'<div><b>'+title+'</b><small>'+capacity+' active orders'+(premium?' · +'+premium+' coins per new order':'')+(n===25?'<br>Bigger shop and restaurant orders':'')+'</small></div><strong>'+n+' rep</strong>')
  }
  note('New prices start on the next morning’s board. Your accepted orders keep the price you agreed to.');
  note('Harvest contracts lock the daily crop price and pay grade bonuses. Rank and early bonuses apply to regular orders only.');
  note('Finish a regular order before the due date for 25% extra, rounded up. You can deliver on the due date until bedtime. Late or cancelled orders return packed items and cost no reputation.');
  btn(content,'dlBack','Back to deliveries',()=>boardPage())
 }
 function boardPage(tab=book.active.length?'active':'new',message=''){
  dialog('Deliveries','orders','farmBook delivery');
  stats();
  const tabs=el(content,'div','dlTabs','');
  for(const [key,text] of [['new','New · '+book.offers.length],['active','Active · '+book.active.length],['past','History']]){
   const b=btn(tabs,'',text,()=>boardPage(key));b.dataset.tab=key;b.setAttribute('aria-pressed',String(tab===key))
  }
  if(message)hint(message);
  if(tab==='past'){
   if(!book.history.length)note('Your last 12 deliveries, missed orders and cancellations will appear here.');
   for(const t of book.history){
    const c=customer(t);
    el(content,'div','dlTier'+(t.paid?' earned':''),icon(c.icon)+'<div><b>'+c.name+'</b><small>'+t.title+' · '+dateOf(t.day)+'</small></div><strong>'+(t.paid?'+'+t.paid+' coins<small>+'+t.rep+' rep'+(t.bonus?' · Early':'')+'</small>':t.outcome)+'</strong>')
   }
   return
  }
  const incoming=tab==='new';
  if(incoming||!book.active.length)option('quotes','Harvest contracts','Lock a crop price before planting or picking',trading.offers).classList.add('acresLink');
  const list=incoming?book.offers:book.active.slice().sort((a,b)=>a.due-b.due);
  if(incoming&&list.length)note('Accept before bed. New orders arrive each morning.');
  if(!list.length){
   note(incoming?'You’ve seen all of today’s offers. Check again tomorrow.':'No active orders. Choose a new one when you’re ready.');
   if(!incoming&&book.offers.length)btn(content,'grainBtn','Browse new orders',()=>boardPage('new'))
  }
  for(const t of list)ticket(t);
  if(incoming&&book.active.length>=rank()[2])note('All slots are full. Finish or cancel a delivery to make room.');
  if(!incoming&&list.length)note('Pack available goods to keep them safe from Sell all. Bring the order to the customer by bedtime on the due date.');
  btn(content,'dlBack',icon('ribbonRep')+'Reputation rewards',rankPage)
 }
 function ticket(t){
  const c=customer(t),packed=t.box.length&&tally(t).every(l=>l.n===l.stored);
  const info=t.forward?'Locked · '+t.unit+' each':book.offers.includes(t)?c.type:packed?'Packed':ready(t)?'Ready to deliver':t.box.length?'Partly packed':'Gather goods';
  const b=btn(content,'dlTicket '+palettes[t.type],
   '<div class="dlRow"><span class="dlAvatar">'+icon(c.icon)+'</span><div><strong>'+c.name+'</strong><small>'+info+'</small></div><b class="dlTime'+(early(t)?'':' today')+'">'+when(t)+'</b></div>'+
   '<div class="dlGoods">'+t.lines.map(l=>'<span>'+icon(itemArt(l.key))+l.n+' × '+l.key+'</span>').join('')+'</div>'+
   '<div class="dlPay">'+icon('coin')+'<strong>'+(t.forward?reward(t,tally(t)):t.pay)+' coins</strong>'+(t.forward?(ready(t)?'<b>Ready</b>':''):early(t)?'<b>+'+t.bonus+' early</b>':'')+'<span>+'+t.rep+' rep</span>'+icon('next')+'</div>',()=>detail(t));
  b.dataset.ticket=t.id
 }
 function signedDetail(t,message){
  const id=t.crop,seed=seeds[id],rows=tally(t),row=rows[0],available=row.take;
  const now=silos.price(id),quality=qualityPay(t,rows),gap=(t.unit-now)*row.n;
  const supply=trading.supply(id),here=atCustomer(t),can=!row.left&&canHandOver(t);
  dialog(t.title,seed.icon,'farmBook delivery ecTicket');
  el(content,'div','dlBanner teal',icon('basket')+'<div><b>Harvest Market · '+t.unit+' each</b><small>'+when(t)+' by bedtime · +'+t.rep+' rep</small></div>');
  if(message)hint(message);
  el(content,'div','dlIngredient'+(row.left?'':' enough'),icon(seed.icon)+'<span><b>'+seed.name+'</b><small>'+row.stored+' packed · '+(row.n-row.left-row.stored)+' available</small></span><strong>'+(row.n-row.left)+' / '+row.n+'</strong>');
  el(content,'div','dlBreakdown','<div>Locked on '+dateOf(t.posted)+'<b>'+row.n+' × '+t.unit+' = '+t.pay+'</b></div>'+
   '<div>Today’s market<b>'+row.n+' × '+now+' = '+row.n*now+'</b></div>'+
   '<div>Grade bonus so far<b>+'+quality+' coins</b></div>'+
   '<div>'+(can?'Deliver today':'Contract total so far')+'<b>'+(t.pay+quality)+' coins</b></div>');
  if(gap)note((gap>0?'Your contract':'Today’s market')+' pays '+Math.abs(gap)+' more coin'+(Math.abs(gap)===1?'':'s')+' for the same crops.');
  if(!canHandOver(t))note('Delivery opens tomorrow. You can pack goods today.');
  const list=parts=>parts.map(p=>p.n+' × '+p.key).join(' + ');
  if(t.box.length)note('Packed · '+list(t.box));
  for(const silo of [false,true]){
   const group=available.filter(p=>!!p.silo===silo);
   if(group.length)note((silo?'From silos · ':'From bag · ')+list(group))
  }
  if(here&&can)btn(content,'grainBtn gold',icon('parcel')+'Hand over for '+(t.pay+quality)+' coins',()=>deliver(t));
  if(!here&&can)btn(content,'grainBtn',icon('town')+'Walk to Harvest Market',()=>walkTo(t));
  if(available.length)btn(content,'dlBack',icon('parcel')+'Pack available goods',()=>packBox(t));
  if(row.left){
   const time=t.due-farm.day,days=husbandry.nights(id),planted=supply.crop.filter(b=>husbandry.remaining(b)<=time).length;
   const need=Math.max(0,row.left-planted-supply.loaded);
   const guide=need?(time<days?'New seeds will not ripen in time. Check your pantry or harvest extra from rich soil.':
    need>supply.seed&&!seedForSale(id)?'Seeds are out of season. Check your pantry or try growing extra on rich soil.':
    'Plant '+need+' more by '+dateOf(t.due-days)+' and water for '+days+' nights.'):(supply.loaded?'Unload your trailer and pick any remaining crops.':'Water daily, clear weeds and pick when ready.');
   note(row.left+' still needed · '+planted+' planted in time'+(supply.loaded?' · '+supply.loaded+' on trailer':'')+'. '+guide);
   option('sprout','Crop fields',supply.seed+' seeds in your bag',()=>{if(machinery.active)machinery.leave();fieldPanel()});
   if(need>supply.seed&&seedForSale(id)&&time>=days)option('sprout','Clover Seeds','Buy '+seed.name.toLowerCase()+' seeds for '+seed.cost+' each',()=>{if(machinery.active)machinery.leave();goTo('seeds')})
  }
  if(t.box.length)btn(content,'dlBack','Unpack to bag',()=>{if(book.active.includes(t)&&commit(t,()=>restore(t)))detail(t,'Unpacked. Your price is still locked.')});
  btn(content,'dlBack','Harvest contracts',trading.offers);
  btn(content,'dlBack','All deliveries',()=>{if(machinery.active)machinery.leave();boardPage('active')});
  btn(content,'dlCancel','Cancel contract',()=>confirmCancel(t))
 }
 function detail(t,message=''){
  const incoming=book.offers.includes(t);
  if(!incoming&&!book.active.includes(t))return boardPage();
  if(t.forward)return signedDetail(t,message);
  const c=customer(t),rows=tally(t),here=atCustomer(t),can=ready(t),available=rows.flatMap(l=>l.take);
  dialog(c.name,c.icon,'farmBook delivery');
  el(content,'div','dlBanner '+palettes[t.type],icon(c.icon)+'<div><b>'+t.title+'</b><small>'+c.type+' · '+when(t)+' by bedtime</small></div>');
  if(message)hint(message);
  note('“'+t.story+'”');
  if(t.lines.some(l=>l.key.startsWith('Gold ')))hint('Gold order · Includes 20 extra coins and 2 extra reputation!');
  for(const l of rows)el(content,'div','dlIngredient'+(l.left?'':' enough'),icon(itemArt(l.key))+'<span><b>'+l.key+'</b><small>'+l.stored+' packed · '+(l.n-l.left-l.stored)+' available</small></span><strong>'+(l.n-l.left)+' / '+l.n+'</strong>');
  const extras=t.premium?' (includes '+t.premium+' rank bonus)':'';
  el(content,'div','dlBreakdown','<div>Payment'+extras+'<b>'+t.pay+' coins</b></div>'+
   '<div>'+(early(t)?'Before '+dateOf(t.due)+'<b>+'+t.bonus+' early bonus</b>':'Last day<b>By 10 PM</b>')+'</div>'+
   '<div>Deliver today<b>'+reward(t)+' coins · +'+t.rep+' rep</b></div>');
  if(isPal(c))note('Hand it to '+c.name+' for up to ½ friendship heart.');
  if(incoming){
   const full=book.active.length>=rank()[2];
   btn(content,'grainBtn',full?'All delivery slots full':'Accept order',()=>accept(t)).disabled=full
  }else{
   if(t.box.length||available.length){
    const show=parts=>parts.map(p=>p.n+' × '+p.key).join(' + ');
    if(t.box.length)note('Packed · '+show(t.box));
    if(available.length)note('From your bag · '+show(available))
   }
   if(!can)sourceLink(rows.find(l=>l.left).key);
   if(here&&can)btn(content,'grainBtn gold',icon('parcel')+'Hand over for '+reward(t)+' coins',()=>deliver(t));
   if(!here){
    const text=isPal(c)?(farm.friends[c.pal]?'Find ':'Meet ')+c.name:'Walk to '+c.name;
    btn(content,can?'grainBtn':'dlBack',icon(c.icon)+text,()=>walkTo(t))
   }
   if(available.length)btn(content,'dlBack',icon('parcel')+'Pack available goods',()=>packBox(t));
   if(t.box.length)btn(content,'dlBack','Unpack to bag',()=>{if(book.active.includes(t)&&commit(t,()=>restore(t)))detail(t,'Unpacked. Your order is still active.')});
   btn(content,'dlCancel','Cancel order',()=>confirmCancel(t))
  }
  btn(content,'dlBack','All deliveries',()=>boardPage(incoming?'new':'active'))
 }
 function confirmCancel(t){
  dialog(t.forward?'Cancel contract?':'Cancel order?',customer(t).icon,'farmBook delivery');
  note(customer(t).name+' · '+fee(t)+'. Packed goods go back to your bag. '+(t.forward?'You’ll lose this locked price.':'This offer won’t come back today.'));
  btn(content,'grainBtn',t.forward?'Keep contract':'Keep order',()=>detail(t));
  btn(content,'dlBack',t.forward?'Yes, cancel contract':'Yes, cancel order',()=>cancel(t))
 }
 function sourceLink(key){
  if(key.startsWith('Gold '))return option('earth','Soil health','Grow with 85 nutrients and no weeds',()=>soilCare.book());
  if(key==='Orchard fruit')return option('apple','West Orchard','Mix any fruit from your trees',()=>goTo('orchard'));
  if(key==='Honey')return option('honeyJar','Honey Meadow','Collect honey here or at a farm hive',()=>goTo('trail2'));
  if(key==='Truffle')return option('pig','Truffle hunt','Look for truffles with a pig',()=>ranch.book());
  if(Object.hasOwn(base,key))return option('cow','Visit my herd','Collect '+key.toLowerCase()+' of any grade',()=>ranch.book());
  if(seeds.some(s=>s.name===key))return option('sprout','Crop fields','Grow '+key.toLowerCase()+' or take it from the pantry',fieldPanel);
  if(key==='Country loaf')return option('cookpot','Farm kitchen','Bake a country loaf with flour',()=>homeTrip('stove'));
  option('mill','Farm production',key==='Preserves'?'Any flavour of preserves works':'Make '+key.toLowerCase()+' at the windmill',production.open)
 }
 function receipt(t,paid,gain,up){
  const c=customer(t);
  dialog('Delivered!',c.icon,'farmBook delivery');
  el(content,'div','dlReceipt',icon('ribbonRep')+'<strong>+'+paid+' coins</strong><span>'+c.name+' · '+t.title+'</span><b>+'+t.rep+' reputation'+(gain?' · +½ heart':'')+'</b>');
  note('Payment '+t.pay+' coins'+(t.forward?(paid>t.pay?' + '+(paid-t.pay)+' grade bonus':''):early(t)?' + '+t.bonus+' early bonus':'')+' · '+farm.coins+' coins in your bag');
  if(up)hint('New rank! '+rank()[1]+' · '+rank()[2]+' active orders. New regular orders pay '+rank()[3]+' extra coins from tomorrow.');
  stats();btn(content,'grainBtn','All deliveries',()=>boardPage());
  btn(content,'dlBack','Keep exploring',closePanel)
 }
 function link(){option('orders','Deliveries',status(),()=>boardPage()).classList.add('acresLink')}
 function customerLinks(id){
  for(const t of [...book.active,...book.offers].filter(o=>o.to===id)){
   const offer=book.offers.includes(t),action=offer?'New order':ready(t)?'Deliver':'Order';
   option('parcel',action+' · '+t.title,fee(t)+' · '+when(t),()=>detail(t)).classList.add('acresLink')
  }
 }
 function visit(id){
  if(id==='orderBoard')return boardPage();
  const c=customers.find(c=>c.id===id);
  dialog(c.name,c.icon,'farmBook delivery');
  note(id==='cafe'?'Fresh pastries and tea by the north gate.':'Soup and supper by the south gate.');
  if(![...book.active,...book.offers].some(t=>t.to===id))note('We’re all stocked up for today. Try the delivery board for more orders.');
  customerLinks(id);link()
 }
 // Keep the counters to the sides of the north and south farm gates.
 function build(){
  for(const p of placesInfo){
   const {x,z,dir,id,paint}=p,desk=id==='orderBoard';
   const root=group(scene,x,desk?0:.061,z),g=group(root);
   root.rotation.y=dir===1?0:pi;
   const oak=0xa25c32,trim=0xffedbd,deep=0x6f4129;
   if(desk){
    for(const s of [-1,1]){
     box(g,oak,s*.839,1.1,0,.165,2.2,.234);
     box(g,deep,s*.839,.238,0,.22,.477,.27)
    }
    box(g,deep,0,1.35,0,1.884,1.217,.195);
    box(g,0xdca959,0,1.35,.089,1.65,1.04,.114);
    for(const s of [-1,0,1]){
     const paper=group(g,.51*s,1.339+s*.07,.171);paper.rotation.z=-s*.107;
     box(paper,s<0?0xffffd2:s?0xffdec2:0xe3f9ed,0,0,0,.441,.662,.037);
     oval(paper,paint,0,.248,.033,.097);
     for(let i=0;i<3;i++)box(paper,0xb88756,-.026,.104-.106*i,.023,.241,.034,.02);
     oval(paper,0xcf4c39,.106,-.214,.03,.132,.132,.036)
    }
    box(g,paint,0,2.387,0,2.24,.155,.816,-.012);
    box(g,trim,0,2.439,0,2.317,.071,.889)
   }else{
    const cafe=id==='cafe';
    for(let s of [-1,1]){
     box(g,oak,s*1.063,1.228,0,.127,2.46,.157);
     box(g,deep,s*1.063,.346,0,.178,.691,.213);
     tube(g,0xffcc5d,s*.82,1.93,.207,.073,.157,.227,7);
     rod(g,deep,[s*.82,2.338,.207],[s*.82,2.01,.207],.022)
    }
    box(g,paint,0,.51,0,2.242,.964,.782);
    for(let i=-5;i<=5;i++)box(g,trim,.181*i,.47,.39,.022,.762,.037);
    for(let y of [.122,.85])box(g,oak,0,y,.41,2.195,.105,.088);
    box(g,0xffdf98,0,1,0,2.478,.154,1.09);
    box(g,deep,0,2.28,-.15,2.3,.113,.298);
    awning(g,2.59,2.414,.09,paint);
    for(let j=0;j<3;j++){
     const x=-.819+j*.57;
     if(cafe){
      tube(g,0xfff1bf,x,1.1,.15,.266,.257,.056);
      for(let k=0;k<3;k++){
       const X=x+(k===2?0:k?.119:-.119);
       tube(g,0xad5b35,X,k===2?1.38:1.2,.15,.121,.091,.151,8);
       oval(g,j===0?0xffb443:j===1?0xe76161:trim,X,k===2?1.49:1.301,.15,.266,.183,.262);
       oval(g,0xc53440,X,k===2?1.58:1.39,.15,.069)
      }
     }else{
      tube(g,deep,x,1.189,.13,.239,.139,.217,12);
      tube(g,j===1?0xe65430:0xffb33a,x,1.293,.13,.218,.217,.02,12);
      for(let i=-1;i<=1;i++)oval(g,0x76ac4a,x+.09*i,1.32,.117+.043*i,.095,.064,.092);
      rod(g,trim,[x+.052,1.308,.109],[x+.232,1.538,.112],.031)
     }
    }
    pot(g,.885,1.08,0,.53)
   }
   bake(g,false);
   board(root,desk?'ORDERS':p.name.toUpperCase(),0,desk?2.112:2.767,desk?.169:.023,desk?1.69:2.18,desk?.424:.522,paint);
   block(x,z,desk?1.94:2.42,desk?.36:.95);
   hideable(root,x,z,desk?2.25:2.58,desk?.71:1.19,desk?2.45:3.19);
   const stop=p.stop=spot(id,x,z+dir*(desk?.832:1.183),1.546,desk?2.76:3.49);
   Object.assign(stop,{model:root,placeName:p.name,anchor:{x,z},delivery:true});
   if(!desk)customers.find(c=>c.id===id).stop=stop
  }
 }
 function tap(x,y){
  if(room||!inTown())return false;
  for(const p of placesInfo){
   const s=p.stop;if(!s.model.visible||dist(pos,s)>11||pinObscured(s))continue;
   const a=project(p.x,s.h,p.z),b=project(p.x,.25,p.z);
   if(a.visible&&Math.abs(x-a.x)<Math.max(20,Math.abs(b.y-a.y)*.39)&&y>a.y-14&&y<b.y+6){
    travel(s,true);return true
   }
  }
  return false
 }
 function townLinks(){
  for(const p of placesInfo)option(p.icon,p.name,p.id==='orderBoard'?status():'Restaurant · '+(p.dir===1?'North':'South')+' gate',()=>goTo(p.id))
 }
 function bedtime(){
  if(due())note('Due tonight · '+book.active.filter(t=>t.due===farm.day).map(t=>customer(t).name).join(', ')+'. Sleeping ends these orders and returns packed goods.')
 }
 function plan(){
  for(const t of book.active.slice().sort((a,b)=>a.due-b.due)){
   const c=customer(t);
   option(c.icon,t.title,when(t)+' · '+(ready(t)?'Deliver to '+c.name:'See missing items'),()=>ready(t)&&!atCustomer(t)?walkTo(t):detail(t))
  }
 }
 return {plan,sign,slots,link,customerLinks,boardPage,build,tap,visit,townLinks,placesInfo,arrival,toCounter,refresh,bedtime,badge,due}
})();
