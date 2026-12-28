'use strict';
// Grain is stored by the same crop and quality names as trailer cargo.
// The market reads the bag and silos separately. Contracts keep their own quotes.
const silos=(()=>{
 const data=farm.silos??={level:1,grain:{}};
 const grain=[7,2,9,12,13,14,15,17],sizes=[48,120,240],costs=[240,480];
 const units=i=>sizes[i]-(sizes[i-1]||0);
 const extraSpace=()=>farm.country?.sites.silo?80:0;
 const capacity=()=>sizes[data.level-1]+extraSpace();
 const used=()=>Object.values(data.grain).reduce((n,v)=>n+v,0);
 const free=()=>capacity()-used();
 const summary=()=>used()+' / '+capacity()+' stored';
 const all=grain.concat(seeds.map((s,i)=>i).filter(i=>!grain.includes(i)));
 const levels=['Regular','Silver','Gold'];
 const premium=soilCare.prices;
 const usual=id=>seeds[id].price+3;
 function price(id,g=0,day=farm.day){
  return trading.quote(id,day).price+premium[g]
 }
 const graded=new Map();
 for(const id of all)soilCare.stacks(id).forEach(([, ,key],g)=>{if(g)graded.set(key,[id,g])});
 function packedPrice(key){
  const crop=graded.get(key);
  return crop?price(...crop):extras[key].price+3
 }
 const hasCrop=()=>farm.goods.some(n=>n>0)||packed().some(k=>graded.has(k));
 function basket(){
  const crops=farm.goods.reduce((sum,n,id)=>sum+n*price(id),0);
  const other=packed().reduce((sum,k)=>sum+farm.crate[k]*packedPrice(k),0);
  return produce.reduce((sum,k)=>sum+farm.pals[k].count*(animalTypes[k].price+3),crops+other)
 }
 function lots(id){
  return soilCare.stacks(id).map(([bin,key,name],g)=>({
   id,g,bin,key,name,bag:bin[key]||0,stock:data.grain[name]||0,unit:price(id,g)
  }))
 }
 const stored=()=>grain.flatMap(lots).filter(x=>x.stock);
 const worth=()=>stored().reduce((sum,x)=>sum+x.stock*x.unit,0);
 const byCrop=id=>lots(id).reduce((sum,x)=>sum+x.stock,0);
 const failed='Couldn’t save. Your coins and items are unchanged.';
 function commit(changes,coins=0){
  // Check and save the whole transfer together, including the hauling bonus.
  if(farm.coins+coins<0||changes.some(([obj,k,n])=>(obj[k]||0)+n<0))return false;
  const old=changes.map(([obj,k])=>[obj,k,obj[k]]);
  for(const [obj,k,n] of changes)obj[k]=(obj[k]||0)+n;
  farm.coins+=coins;saveFarm();
  if(canSave)return true;
  for(const [obj,k,v] of old)if(v===undefined)delete obj[k];else obj[k]=v;
  farm.coins-=coins;return false
 }
 // Count what's left after selling one whole inventory. Packed lots have
 // already been removed from the bag and silos and are safe either way.
 function atRisk(silo){
  return farm.deliveries.active.filter(t=>{
   if(!t.forward)return false;
   const bag=soilCare.count(t.crop),stock=byCrop(t.crop);
   const packed=t.box.reduce((n,p)=>n+p.n,0);
   return (silo?stock:bag)>0&&packed+(silo?bag:stock)<t.lines[0].n
  })
 }
 function warn(tickets){
  el(content,'div','ecStory shortage','This sale would leave you short for a harvest contract. Pack your crops first to keep them.');
  for(const t of tickets)option(seeds[t.crop].icon,t.title,'Review before selling · Due '+dateOf(t.due),()=>deliveries.arrival(t.id))
 }
 function sellBag(bin,key,amount,confirmed=false){
  if(!inTown())return;
  const moves=[];
  if(bin){
   if(!(bin[key]>0))return;
   moves.push([bin,key,-1])
  }else{
   amount=basket();
   const risk=atRisk(false);
   if(risk.length&&!confirmed){
    dialog('Sell your bag?','basket','farmBook siBook');
    warn(risk);
    option('exit','Keep my harvest','Go back to Harvest Market',()=>marketPanel());
    const ok=btn(content,'siConfirm','Sell anyway for '+amount+' coins',()=>{
     if(ok.isConnected&&amount===basket())sellBag(null,null,null,true)
    });
    return
   }
   farm.goods.forEach((n,i)=>{if(n)moves.push([farm.goods,i,-n])});
   for(const k of packed())moves.push([farm.crate,k,-farm.crate[k]]);
   for(const id of produce){
    const item=farm.pals[id];if(item.count)moves.push([item,'count',-item.count])
   }
  }
  if(!amount)return;
  // Save the first sale and the barn invitation in the same transaction.
  const first=chapter()===2&&farm.harvest>0&&moves.some(([store,k])=>store===farm.goods||store===farm.crate&&graded.has(k));
  if(first)farm.beginning.sold=true;
  // Reconciliation drops giant markers along with their sold vegetables.
  // Record only the markers removed so later harvests survive an undo.
  const original={...farm.townFair.giants};
  const paid=commit(moves,amount);
  const markers=Object.entries(original).map(([name,n])=>[name,n-(farm.townFair.giants?.[name]||0)]).filter(([,n])=>n>0);
  if(!paid&&markers.length)Object.assign(farm.townFair.giants,original);
  if(first&&!paid)delete farm.beginning.sold;
  if(paid){valleyBook.sold(moves,amount,markers);guidebook.event('sell');saveFarm()}
  marketPanel(paid?'Earned '+amount+' coins':failed)
 }
 function receive(stacks){
  let space=free(),n=0;
  const moves=[];
  for(const item of stacks){
   const amount=Math.min(space,item.n);
   if(!amount)continue;
   moves.push([farm.machinery.grain,item.name,-amount],[data.grain,item.name,amount]);
   n+=amount;space-=amount
  }
  if(!n)return 'Silos full · Grain kept on trailer';
  if(!commit(moves,n*3))return 'Save unavailable · Load kept on trailer';
  const left=stacks.reduce((sum,x)=>sum+x.n,0)-n;
  return n+' stored · +'+n*3+' coins'+(left?' · '+left+' still loaded':'')
 }
 Object.assign(art,{
  silo:'<path fill="#78afa9" d="M4 10h23v19H4z"/><path fill="#f7f4ce" d="M6 11h6v17H6z"/><path stroke="#52857e" d="M5 15h21M5 22h21"/><path fill="#ee7141" d="M2 10 15 2l14 8Z"/><path fill="#ffd75e" d="M10 29v-9h9v9z"/><path d="M24 8v22m5-22v22m-5-18h5m-5 5h5m-5 5h5m-5 5h5" stroke-width="1.6"/>',
  quotes:'<path d="M3 5h26v20H3z" fill="#177467"/><path d="m7 19 6-6 5 3 7-7m-5 0h5v5" fill="none" stroke="#ffde76" stroke-width="2.8"/><path d="M2 25h28M6 26v4m20-4v4" stroke-width="3"/>'
 });
 const inTown=()=>room?.id==='produce'&&!machinery.active;
 const signed=n=>n>0?'+'+n:String(n);
 const mood=n=>n>0?'up':n<0?'down':'even';
 const change=id=>price(id)-usual(id);
 function el(parent,tag,cls,html){
  const o=document.createElement(tag);o.className=cls;o.innerHTML=html;parent.append(o);return o
 }
 function btn(parent,cls,label,action,disabled=false){
  const b=el(parent,'button',cls,label);b.disabled=disabled;b.onclick=action;return b
 }
 function top(page,msg=''){
  const storage=page==='storage',deals=page==='contracts';
  dialog(storage?'Grain silos':deals?'Harvest contracts':'Crop prices',storage?'silo':deals?'orders':'quotes','farmBook siBook');
  const tabs=el(content,'div','siTabs','');
  btn(tabs,storage?'selected':'',icon('silo')+' Storage',()=>open());
  btn(tabs,page==='prices'?'selected':'',icon('quotes')+' Prices',()=>board());
  btn(tabs,deals?'selected':'',icon('orders')+' Contracts',trading.offers);
  if(msg)el(content,'div','siMessage',msg)
 }
 function marketLink(){
  option('quotes','Crop prices & silos',trading.headline(),()=>board()).classList.add('acresLink')
 }
 function farmLink(){
  option('silo','Grain silos',summary()+' · Check today’s prices',()=>open())
 }
 function visitMarket(){
  if(inTown())return board();
  closePanel();if(machinery.active)machinery.leave();
  if(voyage)endVoyage();if(room)leaveRoom();
  travel({...doors.produce,homeTask:{grainMarket:true}},true)
 }
 function returnLink(){
  if(inTown())option('basket','Harvest Market','Sell items from your bag',()=>marketPanel());
  else option('town','Walk to Harvest Market','Sell from the silos or your bag in town',visitMarket)
 }
 function open(msg=''){
  top('storage',msg);
  const n=used(),cap=capacity();
  el(content,'div','siSummary','<div>'+icon('silo')+'<span><strong>'+n+' / '+cap+' stored</strong><small>'+data.level+(data.level===1?' silo':' silos')+' · '+free()+' free</small></span><span><strong>'+worth()+'</strong><small>coins today</small></span></div><div class="siMeter"><i style="width:'+100*n/cap+'%"></i></div>');
  option('silo','Grain yard','Test moisture or send grain to the dryer',()=>croft.grain());
  if(!n)note('Store grain from your bag or unload a trailer in Broad Acres. Stored grain keeps its grade and stays safe when you sell your bag.');
  if(machinery.active)machinery.siloLink();
  else if(farm.machinery.wagon&&Object.values(farm.machinery.grain||{}).some(n=>n>0))option('wagon','Go to loaded trailer','Choose where to deliver your grain',()=>machinery.visit('load'));
  const rows=el(content,'div','siRows','');
  for(const id of grain){
   const a=byCrop(id),b=soilCare.count(id);
   btn(rows,'siRow',icon(seeds[id].icon)+'<span>'+seeds[id].name+'<small>'+b+' in bag · '+a+' stored</small></span><span>'+price(id)+' coins<small>regular</small></span>'+icon('next'),()=>detail(id,'storage'))
  }
  if(inTown()&&n)option('coin','Sell all stored grain','Review '+n+' grain · '+worth()+' coins',reviewAll).classList.add('acresLink');
  returnLink();
  if(data.level<3)option('build','Build silo '+(data.level+1)+' · '+costs[data.level-1]+' coins','Increase total storage to '+(sizes[data.level]+extraSpace())+' grain',upgrade);
  if(!machinery.active)option('tractor','Visit grain silos','Walk to the west end of Broad Acres',()=>machinery.visit('silo'));
  else if(!machinery.atSilo())option('tractor','Visit grain silos','Go to the west end of the farmstead',()=>machinery.journey('silo'));
  else option('sprout','Back to fields','Return to your selected field',machinery.backToField)
 }
 function upgrade(){
  const level=data.level,cost=costs[level-1];
  if(!cost)return;
  dialog('Build silo '+(level+1),'silo','farmBook siBook');
  note('Add '+(sizes[level]-sizes[level-1])+' spaces at Broad Acres. The new total will be '+(sizes[level]+extraSpace())+'. All your grain stays in storage.');
  option('coin','Build for '+cost+' coins',farm.coins+' coins in your bag',()=>{
   if(level!==data.level||farm.coins<cost)return;
   if(!commit([[data,'level',1]],-cost))return open(failed);
   machinery.refreshSilos();open('Silo '+data.level+' is ready! You can store '+capacity()+' grain.')
  },farm.coins<cost);
  option('exit','Back to storage','',()=>open())
 }
 function board(msg=''){
  top('prices',msg);
  el(content,'div','siDate','<b>'+dateOf(farm.day)+' · Day '+farm.day+'</b><b>'+farm.coins+' coins</b>');
  trading.bulletin();
  if(used()&&inTown())option('coin','Sell all stored grain','Review '+used()+' grain · '+worth()+' coins',reviewAll).classList.add('acresLink');
  else if(!inTown())option('town','Walk to Harvest Market',used()?'Stored grain worth '+worth()+' coins':'Sell crops from your bag or silos',visitMarket);
  const grid=el(content,'div','siRows','<div class="siLabels"><span>Crop</span><span>Today</span><span>vs usual</span></div>');
  for(const id of all){
   const n=byCrop(id),b=soilCare.count(id),delta=change(id);
   const caption=[trading.active(id)&&'Signed',n&&n+' stored',b&&b+' in bag'].filter(Boolean).join(' · ');
   btn(grid,'siRow siQuote',icon(seeds[id].icon)+'<span>'+seeds[id].name+(caption?'<small>'+caption+'</small>':'')+'</span><b>'+price(id)+'</b><b class="'+mood(delta)+'">'+(delta?signed(delta):'Same')+'</b>'+icon('next'),()=>detail(id,'prices'))
  }
  note('Prices change each morning. Tap a crop to see its history and sign a contract. Silver adds 4 coins and gold adds 9.');
  if(inTown())returnLink()
 }
 function chart(id){
  const day=farm.day,days=Array.from({length:Math.min(7,day)},(_,i)=>day-Math.min(7,day)+1+i);
  const today=price(id),delta=change(id),yesterday=day>1?price(id,0,day-1):today,base=usual(id);
  const up=delta>0?' above ':delta<0?' below ':'';
  const line=delta?Math.abs(delta)+up+'usual':'Usual price';
  const graph=el(content,'div','siChart','<div><b>'+today+' coins today</b><span class="'+mood(delta)+'">'+line+'</span></div>');
  const bars=el(graph,'div','siBars','');
  for(const d of days){
   const p=price(id,0,d),height=Math.round(42*p/base);
   const bar=el(bars,'div',d===day?'today':'','<b>'+p+'</b><i style="height:'+height+'%"></i><small>'+(d===day?'Today':d)+'</small>');
   bar.setAttribute('aria-label','Day '+d+', '+p+' coins')
  }
  el(graph,'div','siFoot','<span>Usual price · '+base+'</span><span>'+(day>1?signed(today-yesterday)+' since yesterday':'Day 1')+'</span>')
 }
 function detail(id,page='prices',msg=''){
  const seed=seeds[id],canStore=grain.includes(id);
  dialog(seed.name,seed.icon,'farmBook siBook');
  if(msg)el(content,'div','siMessage',msg);
  chart(id);
  trading.priceInfo(id);
  const n=byCrop(id),delta=n*change(id);
  if(n)note('Your '+n+' stored '+seed.name.toLowerCase()+' would bring '+lots(id).reduce((sum,x)=>sum+x.stock*x.unit,0)+' coins today'+(delta?' · '+Math.abs(delta)+(delta>0?' more':' less')+' than usual.':'.'));
  const rows=el(content,'div','siRows','');
  for(const x of lots(id)){
   const line=el(rows,'div','siLot','<div>'+icon(x.g?extras[x.name].icon:seed.icon)+'<span>'+levels[x.g]+' · '+x.unit+' coins<small>'+x.bag+' in bag'+(canStore?' · '+x.stock+' stored':'')+'</small></span></div>');
   const actions=el(line,'div','siActions','');
   const action=(mode,label,disabled=false)=>btn(actions,mode==='sell'||mode==='bagSale'?'siSell':'',label,()=>select(id,page,x.g,mode),disabled);
   if(canStore&&x.bag)action('deposit',free()?'Store':'Full',!free());
   if(x.stock)action('take','Take out');
   if(inTown()&&x.stock)action('sell','Sell stored');
   if(inTown()&&x.bag)action('bagSale','Sell bag')
  }
  if(!inTown())returnLink();
  else if(n)note('Choose a grade and how much to sell. The rest stays where it is.');
  option('exit',page==='storage'?'Back to storage':'All crop prices','',()=>page==='storage'?open():board())
 }
 function select(id,page,g,mode){
  const x=lots(id)[g],deposit=mode==='deposit',sale=mode==='sell'||mode==='bagSale';
  const fromBag=deposit||mode==='bagSale';
  const limit=Math.min(fromBag?x.bag:x.stock,deposit?free():Infinity);
  if(!limit||sale&&!inTown())return;
  const verb=deposit?'Store':sale?'Sell':'Take out';
  let n=limit;
  dialog(x.name,g?extras[x.name].icon:seeds[id].icon,'farmBook siBook');
  note((fromBag?x.bag+' available in bag':x.stock+' available in silos')+' · '+(sale?x.unit+' coins each':deposit?free()+' free spaces':'Move to your bag'));
  const picker=el(content,'div','siPick','');
  const update=v=>{n=clamp(v,1,limit);refresh()};
  const minus=btn(picker,'','−',()=>update(n-1));minus.setAttribute('aria-label','One less');
  const number=el(picker,'strong','','');
  const plus=btn(picker,'','+',()=>update(n+1));plus.setAttribute('aria-label','One more');
  const options=el(content,'div','siActions siAmounts','');
  for(const qty of [...new Set([1,5,10,Math.ceil(limit/2),limit].filter(v=>v<=limit))].sort((a,b)=>a-b)){
   btn(options,'',qty===limit?'All':String(qty),()=>update(qty))
  }
  const ok=btn(content,'siConfirm','',()=>{
   if(!ok.isConnected||sale&&!inTown())return;
   const now=lots(id)[g];
   if(n>(fromBag?now.bag:now.stock)||deposit&&n>free()||sale&&x.unit!==now.unit)return detail(id,page,'The amount or price changed. Check your total again.');
   const moves=[];
   if(fromBag||!sale)moves.push([now.bin,now.key,fromBag?-n:n]);
   if(!fromBag||deposit)moves.push([data.grain,x.name,deposit?n:-n]);
   if(!commit(moves,sale?n*x.unit:0))return detail(id,page,failed);
   if(!sale)machinery.refreshSilos();
   detail(id,page,sale?'Sold '+n+' for '+n*x.unit+' coins · '+farm.coins+' coins now':n+' '+x.name+(deposit?' stored':' moved to your bag'))
  });
  function refresh(){
   number.textContent=n;minus.disabled=n===1;plus.disabled=n===limit;
   ok.textContent=verb+' '+n+(sale?' for '+n*x.unit+' coins':deposit?' in silos':' to bag')
  }
  refresh();option('exit','Cancel','',()=>detail(id,page))
 }
 function reviewAll(){
  if(!inTown()||!used())return;
  const amount=used(),total=worth();
  dialog('Bulk sale','silo','farmBook siBook');
  note('Sell all the grain in your silos at today’s prices. Your bag and trailer stay untouched.');
  const risk=atRisk(true);if(risk.length)warn(risk);
  const bill=el(content,'div','fleetBill','');
  for(const x of stored()){
   el(bill,'span','',x.name+' × '+x.stock);el(bill,'b','',x.stock*x.unit+' coins')
  }
  el(bill,'strong','','Total');el(bill,'strong','',total+' coins');
  const ok=btn(content,'siConfirm',(risk.length?'Sell anyway · ':'Sell ')+amount+' for '+total+' coins',()=>{
   if(!ok.isConnected||!inTown()||amount!==used()||total!==worth())return;
   if(!commit(stored().map(x=>[data.grain,x.name,-x.stock]),total))return open(failed);
   board('Sold '+amount+' stored grain for '+total+' coins!')
  });
  option('exit','Keep my grain','',()=>open())
 }
 return {grain,top,hasCrop,sellBag,units,used,capacity,free,summary,price,packedPrice,basket,open,board,receive,marketLink,farmLink}
})();
