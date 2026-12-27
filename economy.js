'use strict';
// The trading calendar uses game days only. History, reloads and the morning
// bulletin all use the same event boundaries and the same rounded amounts.
const trading=(()=>{
 const favourites=[
  [0,3,8,14,17], [1,4,9,15,20], [2,5,10,12,16], [7,6,11,13,18,19]
 ];
 const reasons=[
  'The picnic baskets at Clover Café need fresh spring vegetables.',
  'The beach cafés are serving summer salads and berry tarts.',
  'The harvest fair is stocking up for its big supper.',
  'Willow Bistro is making winter soups and fresh bread.'
 ];
 const causes=[
  'A late frost slowed the valley’s first seedlings.',
  'Hot weather cut the harvest on nearby farms.',
  'Heavy rain delayed the autumn delivery carts.',
  'Snow has slowed the wagons on the mountain road.'
 ];
 const crowds=[
  'Visitors are stocking up for the spring picnic.',
  'A crowd just arrived for the beach races.',
  'Fair visitors are filling their baskets.',
  'The winter lantern festival is drawing a crowd.'
 ];
 const names=a=>a.map(i=>seeds[i].name).join(' · ');
 const regular=id=>seeds[id].price+3;
 const signed=n=>n>0?'+'+n:String(n);
 function event(day){
  const week=Math.floor((day-1)/7),start=week*7+1,season=seasonIndex(day);
  const early=start+(week+Math.floor(week/3))%2;
  const late=start+3+(week*2+1+Math.floor(week/4))%3;
  if(day>=early&&day<=early+1){
   // Every year the affected crop changes, including year-round staples.
   const pool=[...favourites[season],0,1,2,7].filter((id,i,a)=>a.indexOf(id)===i);
   const id=pool[(Math.floor(week/4)+season%3)%pool.length];
   return {kind:'shortage',id,first:early,last:early+1,percent:40,
    title:seeds[id].name+' shortage',icon:seeds[id].icon,story:causes[season]}
  }
  if(day>=late&&day<=late+1)return {kind:'boom',first:late,last:late+1,percent:25,
   title:'Market boom',icon:'coin',story:crowds[season]};
  return null
 }
 function quote(id,day=farm.day){
  const season=seasonIndex(day),base=regular(id);
  const pct=favourites[season].includes(id)?18:favourites[(season+3)%4].includes(id)?-10:0;
  const trend=Math.sin(day*(.71+.093*(id%5))+id*2.37)*.12+Math.cos(day*1.71+id*3.4)*.045;
  const news=event(day),applies=news&&(news.kind==='boom'||news.id===id);
  const daily=Math.round(base*trend),demand=Math.sign(pct)*Math.round(base*Math.abs(pct)/100);
  const extra=applies?Math.round(base*news.percent/100):0;
  return {base,daily,demand,extra,price:base+daily+demand+extra}
 }
 function headline(day=farm.day){
  const e=event(day);
  return e?e.title+' · +'+e.percent+'% '+(e.last===day?'today only':'through '+dateOf(e.last)):seasons[seasonIndex(day)]+' favourites · '+names(favourites[seasonIndex(day)])
 }
 function morning(){
  const e=event(farm.day);
  return e&&e.first===farm.day?' · '+e.title+' +'+e.percent+'%':''
 }
 function el(parent,tag,cls,html=''){
  const node=document.createElement(tag);node.className=cls;node.innerHTML=html;parent.append(node);return node
 }
 function button(parent,cls,label,act,disabled=false){
  const b=el(parent,'button',cls,label);b.disabled=disabled;
  b.onclick=()=>{if(panel.open&&b.isConnected&&!b.disabled)act()};return b
 }
 function bulletin(){
  const day=farm.day,e=event(day),s=seasonIndex(day);
  const box=button(content,'ecNews ecSeason'+s,'',calendar);
  el(box,'div','ecTitle','<b>'+seasons[s]+' favourites</b><span>+18%</span>');
  el(box,'div','ecPicks',favourites[s].map(i=>'<span>'+icon(seeds[i].icon)+seeds[i].name+'</span>').join(''));
  el(box,'div','ecAlert'+(e?' '+e.kind:''),icon(e?e.icon:'quotes')+
   '<span><b>'+(e?e.title+' · +'+e.percent+'%':'Market calendar')+'</b><small>'+
   (e?(e.kind==='boom'?'All crops':'One crop')+(e.last===day?' · Ends tonight':' · Ends tomorrow'):'Plan next season’s crops')+'</small></span>'+icon('next'))
 }
 function calendar(){
  const s=seasonIndex();
  dialog('Market calendar','quotes','farmBook siBook');
  const e=event(farm.day);
  if(e)el(content,'div','ecStory '+e.kind,'<b>'+icon(e.icon)+headline()+'</b>'+e.story+' '+(e.kind==='boom'?'All 12 field crops earn extra coins.':'The market pays extra for this crop. Your plants are safe.'));
  else note('Watch for shortages on one crop and booms on all field crops. Each lasts two days.');
  note('This season’s favourites earn 18% extra. Last season’s favourites earn 10% less. Each change uses the usual price, rounded to whole coins.');
  for(let j=0;j<4;j++){
   const k=(s+j)%4;
   const row=el(content,'div','ecSeason ecSeason'+k,'<div class="ecTitle"><b>'+seasons[k]+'</b><span>'+(j===0?'Now':j===1?'Next season':'+18%')+'</span></div><div class="ecPicks">'+favourites[k].map(i=>'<span>'+icon(seeds[i].icon)+seeds[i].name+'</span>').join('')+'</div>');
   el(row,'small','',reasons[k])
  }
  note('Prices also move a little each morning. Tap a crop in Prices to see what changed or sign a contract.');
  button(content,'siConfirm','Check crop prices',()=>silos.board())
 }
 function priceInfo(id){
  const q=quote(id),e=event(farm.day),s=seasonIndex();
  const parts=[['Usual price',q.base],['Daily change',signed(q.daily)]];
  if(q.demand)parts.push([seasons[s]+' demand',signed(q.demand)]);
  if(q.extra)parts.push([e.title,signed(q.extra)]);
  const rate=el(content,'div','ecRates',parts.map(([k,v])=>'<div><b>'+v+'</b><small>'+k+'</small></div>').join(''));
  rate.setAttribute('aria-label','How today’s price is calculated');
  if(q.extra)el(content,'div','ecReason',e.story+' Extra pay ends '+(e.last===farm.day?'tonight.':'tomorrow night.'));
  const t=active(id);
  if(t)contractLink(t);
  else if(eligible(id))option('orders',deliveries.slots()?'Sign a harvest contract':'Harvest contracts',deliveries.slots()?'Lock in '+q.price+' coins each before harvest':'All delivery slots full',()=>offer(id)).classList.add('acresLink');
  else note('No seeds or crops on hand. Visit Clover Seeds in '+seasons[seeds[id].season??id-3]+' to start a contract.')
 }
 const active=id=>farm.deliveries.active.find(t=>t.forward&&t.crop===id);
 const planted=id=>machinery.allCrops().filter(b=>b&&b.id===id);
 const plotsOwned=()=>machinery.plotCount();
 function supply(id){
  const crop=planted(id),bag=soilCare.count(id);
  const sum=bin=>soilCare.stacks(id).reduce((n,[,,k])=>n+(bin?.[k]||0),0);
  const stored=sum(farm.silos.grain),loaded=sum(farm.machinery.grain)+sum(farm.estate?.tank),seed=farm.stock[id];
  const enough=bag+stored+loaded+crop.length+seed;
  return {crop,bag,stored,loaded,seed,limit:seedForSale(id)?plotsOwned():Math.min(plotsOwned(),enough)}
 }
 const eligible=id=>supply(id).limit>0;
 function contractLink(t){
  option(seeds[t.crop].icon,t.title,t.unit+' each · '+t.lines[0].n+' needed · '+(t.due===farm.day?'Due today':'Due '+dateOf(t.due)),()=>deliveries.arrival(t.id)).classList.add('acresLink')
 }
 function offers(){
  silos.top('contracts');
  const current=farm.deliveries.active.filter(t=>t.forward);
  if(current.length){
   el(content,'div','ecHeading','Signed with Harvest Market');
   for(const t of current)contractLink(t)
  }
  const free=deliveries.slots();
  if(!free){
   note('All delivery slots are full. Finish a delivery or cancel one to sign another contract.');
   return button(content,'siConfirm','My deliveries',()=>allOrders())
  }
  el(content,'div','ecHeading','Lock in today’s price <span>'+free+' slot'+(free===1?'':'s')+' free</span>');
  note('Choose a crop, even before planting. Get paid at Harvest Market from tomorrow. The price stays fixed if the market rises or falls.');
  const grid=el(content,'div','ecOptions','');
  for(const id of seeds.map((_,i)=>i).filter(i=>!active(i)&&eligible(i)).sort((a,b)=>quote(b).extra-quote(a).extra||quote(b).demand-quote(a).demand||a-b)){
   const seed=seeds[id],q=quote(id),s=supply(id),diff=q.price-q.base;
   const label=s.crop.length?s.crop.length+' planted':s.seed?s.seed+' seeds':seedForSale(id)?'Seeds in town':'In stock';
   const row=button(grid,'ecOption',icon(seed.icon)+'<span><b>'+seed.name+'</b><small>'+label+'</small></span><strong>'+q.price+'<small>'+signed(diff)+'</small></strong>',()=>offer(id));
   row.dataset.crop=id;row.lastChild.lastChild.className=diff>0?'up':diff<0?'down':'even'
  }
  note('Coins per crop and change from usual. Includes crops you can buy seeds for, grow or supply from your farm.');
  button(content,'dlBack','All deliveries',allOrders)
 }
 function allOrders(){
  if(machinery.active)machinery.leave();
  deliveries.boardPage()
 }
 function offer(id){
  if(active(id))return deliveries.arrival(active(id).id);
  if(!eligible(id)||!deliveries.slots())return offers();
  const day=farm.day,s=supply(id),seed=seeds[id],unit=quote(id).price;
  const due=day+seed.days+2;
  dialog('Harvest contract','orders','farmBook siBook');
  el(content,'div','ecDeal',icon(seed.icon)+'<div><b>'+seed.name+'</b><small>Harvest Market · '+unit+' coins each</small></div>'+icon('basket'));
  const diff=unit-regular(id);
  el(content,'div','ecDates','<div><small>Today’s price</small><b>'+(diff?Math.abs(diff)+(diff>0?' above':' below')+' usual':'Usual price')+'</b></div><div><small>Deliver by bedtime</small><b>'+dateOf(due)+' · '+(due-day)+' days</b></div>');
  const picker=el(content,'div','siPick','');
  let n=Math.min(s.limit,s.crop.length||Math.min(3,s.seed||1));
  const minus=button(picker,'','−',()=>update(n-1)),qty=el(picker,'strong',''),plus=button(picker,'','+',()=>update(n+1));
  minus.setAttribute('aria-label','One less');plus.setAttribute('aria-label','One more');
  const quick=el(content,'div','siActions siAmounts','');
  for(const x of [...new Set([1,3,6,12,s.limit].filter(x=>x<=s.limit))])button(quick,'',String(x),()=>update(x));
  const plan=el(content,'div','ecPlan','');
  const recap=el(content,'div','ecRecap','');
  const sign=button(content,'siConfirm','',()=>{
   if(day!==farm.day||unit!==quote(id).price||active(id)||n>supply(id).limit)return offers();
   deliveries.sign(id,n)
  });
  function update(x){
   n=clamp(x,1,s.limit);qty.textContent=n+' × '+seed.name;minus.disabled=n<=1;plus.disabled=n===s.limit;
   const needed=Math.max(0,n-s.crop.length-s.bag-s.stored-s.loaded);
   const missing=Math.max(0,needed-s.seed);
   const loose=s.bag+s.stored,toPick=Math.max(0,n-loose-s.loaded);
   const nights=s.crop.map(husbandry.remaining).sort((a,b)=>a-b);
   const wait=Math.max(needed?husbandry.nights(id):0,nights[Math.min(toPick,nights.length)-1]||0);
   const shopping=missing?'Buy '+missing+' seed'+(missing===1?'':'s')+' for '+missing*seed.cost+' coins today. ':'';
   const growing=needed?'Plant '+needed+' more. '+shopping:'';
   const harvest=toPick?(wait?'Water for '+wait+' more night'+(wait===1?'':'s')+' to pick on '+dateOf(day+wait)+'.':'Your crop is ready to pick.'):'You have enough for this contract.';
   plan.innerHTML='<b>'+s.crop.length+' planted · '+s.seed+' seed'+(s.seed===1?'':'s')+' · '+loose+' in bag or silos</b>'+
    (s.loaded&&n>loose?'<small>Unload your machines for '+s.loaded+' more.</small>':'')+
    '<small>'+growing+harvest+'</small>';
   recap.innerHTML='<span>'+n+' × '+unit+' coins</span><b>'+n*unit+' coins</b>';
   sign.textContent='Sign for '+n*unit+' coins'
  }
  update(n);
  note('Get paid on delivery from tomorrow, even if prices rise or fall. Silver adds 4 coins each and gold adds 9. No early bonus.');
  button(content,'dlBack','Back to contracts',offers)
 }
 return {quote,headline,event,morning,calendar,bulletin,priceInfo,offers,supply,active}
})();
