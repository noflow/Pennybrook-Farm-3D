'use strict';
// Props stay attached to their own room. Routes use the normal collision grid,
// so the same doorway works with a finger, a stick or a keyboard.
const marketDay=(()=>{
 let arrival=-1,lounge=null,armed=true;
 const doorsByRoom={
  home:['den','bath'],den:['guest','cellar'],loft:['attic','bunk'],
  guest:['den','bath'],bath:['home','den'],bunk:['loft','guest'],attic:['loft','cellar'],
  cellar:['den','home'],library:['loft','den']
 };
 const short={home:'Kitchen',den:'Lounge',loft:'Bedroom',bath:'Bath',guest:'Guest room',cellar:'Cellar',bunk:'Bunks',attic:'Attic'};
 function threshold(root,g,id,k){
  if(id==='seeds'){
   // An open register and two racks of seed packets face the aisle.
   for(const dir of [-1,1]){
    for(let i=0;i<5;i++){
     const rack=group(g,dir*3.15,1.11,.415*i-.58);
     rack.rotation.y=-dir*pi/2;
     box(rack,0xf5deb0,0,0,0,.347,.451,.051);
     const color=[0xf39325,0xbf4445,0xf7c547,0x8f68bb,0xf04651][i];
     box(rack,color,0,.153,.031,.306,.075,.021);
     oval(rack,color,0,-.038,.034,.147,.17,.036);
     gem(rack,0x63a742,-.044,.059,.039,.09,.114,.05)
    }
    board(root,dir<0?'SEEDS':'GROW',dir*3.92,2.52,-.53,1.63,.49,0x247868).rotation.y=-dir*.43
   }
   return
  }
  if(id==='tools'||id==='produce'){
   for(const dir of [-1,1]){
    const rack=group(g,dir*3.15,1.07,.266);
    rack.rotation.y=-dir*pi/2;
    if(id==='produce'){
     for(let j=-1;j<=1;j++){
      box(rack,0xb36a35,.71*j,0,0,.66,.15,.48);
      for(const x of [-.14,.14]){
       oval(rack,dir>0?cream:[0xe34f32,0xe68c28,0x91c833][j+1],.71*j+x,.236,0,.29,.314,.32);
       if(dir<0)gem(rack,0x639430,.71*j+x,.411,0,.18,.114,.082)
      }
     }
    }else if(dir<0){
     for(const x of [-.55,.55]){
      rod(rack,timber,[x-.1,.01,0],[x+.12,1.02,0],.069);
      if(x<0)box(rack,0x596782,x-.07,.94,0,.44,.316,.126);
      else for(const s of [-1,1])rod(rack,0x677587,[x+.12,1,0],[x+.12+.46*s,.86,0],.113,7,.048)
     }
    }else{
     tube(rack,0x44aaa8,-.39,.31,0,.33,.31,.56);
     rod(rack,0x217385,[-.62,.21,0],[-1.04,.53,0],.092);
     ring(rack,0x288c84,-.35,.61,0,.235,.056);
     for(const j of [0,1]){
      box(rack,0x985534,.47+j*.34,.281,0,.28,.56,.31);
      box(rack,0xab673d,.47+j*.34,.118,.136,.31,.235,.49)
     }
    }
   }
   return
  }
  if(id!=='home'||!doorsByRoom[k])return;
  for(const [j,to] of doorsByRoom[k].entries()){
   const side=j?1:-1,x=side*2.26,z=3.49;
   const gate=group(root,x,0,z),paint=j?0x496397:0x25776b;
   box(gate,paint,0,.099,0,1.49,.033,1);
   for(const side of [-1,1]){
    box(gate,cream,side*.691,.122,0,.042,.019,.94);
    rod(gate,0xffdf86,[side*.251,.132,-.155],[0,.132,.101],.046)
   }
   bake(gate,false);
   const sign=board(root,short[to],x,.533,z+.19,1.49,.412,paint);sign.rotation.x=-.57;
   const p=spot('passage',x,z,.97,.52);
   Object.assign(p,{insideStop:true,art:'home',gate,sign,title:short[to],passage:to,show:()=>cross(to)})
  }
 }
 function cross(to){
  if(room?.id!=='home'||chapter()<7||!homeWings.enabled(to))return;
  armed=false;familyHome.move(to);arrival=clock
 }
 function entered(){
  lounge=null;armed=false;arrival=clock;
  if(room)for(const p of places)if(p.passage)p.gate.visible=p.sign.visible=chapter()>=7;
  if(room?.id!=='seeds')empty();
  if(room?.id==='home'&&chapter()>=7&&doorsByRoom[room.section])
   tell('Step onto a coloured mat to change rooms.','home')
 }
 function approach(){
  if(quietMotion.matches||arrival<0||clock<arrival)return 1;
  return .847+.153*easeInto(0,.55,clock-arrival)
 }
 function tick(){
  if(room?.id!=='home'||chapter()<7||destination||work||doorMotion||panel.open)return;
  if(pos.z<2.94)armed=true;
  if(!armed||moveSpeed<.06)return;
  const s=places.find(o=>o.passage&&dist(o,pos)<.53);
  if(s)cross(s.passage);
  else if(room.section==='den'&&Math.abs(pos.x-3.46)<.93&&pos.z<1.84)cross('loft')
 }
 function sit(){
  closePanel();stopMoving();
  lounge={room,x:-3.766,z:.16};
  tell('Move to stand up.','sofa')
 }
 function pose(p){
  if(lounge){
   if(room!==lounge.room||work||destination||lift||moveSpeed>.04||panel.open)lounge=null;
   else{
    hero.root.position.set(lounge.x,.19,lounge.z);
    hero.root.rotation.y=pi/2;p.seated=true;
    footShade.position.set(lounge.x,.105,lounge.z)
   }
  }
  if(bag){
   bag.visible=room?.id==='seeds'&&basket.size>0;
   if(bag.visible){
    if(bag.parent!==hero.body)hero.body.add(bag);
    bag.rotation.x=-hero.body.rotation.x;
    p.carry=1
   }
  }
 }
 // The basket is a quote. Money and stock change together at the till.
 const basket=new Map();
 let bag,packets=[];
 const count=()=>Array.from(basket.values()).reduce((a,b)=>a+b,0);
 const total=()=>Array.from(basket).reduce((a,[i,n])=>a+seeds[i].cost*n,0);
 const available=i=>seedForSale(i)&&(chapter()>=5||i<3)&&(i<16||!horizon.lock(2));
 function empty(){
  basket.clear();if(bag)bag.visible=false
 }
 function wicker(parent,x,y,z){
  const g=group(parent,x,y,z);
  tube(g,0xb26a31,0,0,0,.368,.292,.334,14);
  for(let j=0;j<4;j++)ring(g,j===3?0xffcd77:0xd98d3f,0,-.107+.092*j,0,.311+j*.021,.03);
  for(let j=0;j<11;j++){
   const a=j*tau/11;
   rod(g,0xf1b661,[.29*Math.sin(a),-.146,.29*Math.cos(a)],[.37*Math.sin(a),.181,.37*Math.cos(a)],.016,5)
  }
  tube(g,0x6f391d,0,.17,0,.332,.338,.024);
  return bake(g,false)
 }
 function display(){
  if(!bag){
   bag=wicker(hero.body,0,.22,.511);
   for(let i=0;i<6;i++){
    const b=group(bag,(i%3-1)*.177,.273,.157*Math.floor(i/3)-.075);
    box(b,cream,0,0,0,.153,.254,.04);
    box(b,[0xe65631,0x55974c,0xffb927][i%3],0,0,.028,.114,.147,.017);
    b.rotation.z=(1-i%3)*.18;bake(b,false);packets.push(b)
   }
  }
  bag.visible=!!count();packets.forEach((m,i)=>m.visible=i<count())
 }
 function toTill(){
  closePanel();
  const cashier=places.find(s=>s.kind==='keeper');
  if(room?.id==='seeds'&&cashier)travel({...cashier,insideStop:true,show:()=>bill()},true)
 }
 const coins=n=>n+' coin'+(n===1?'':'s');
 const qty=n=>n+' packet'+(n===1?'':'s');
 function stockRoom(id,side){
  const till=fn=>{
   const s=places.find(s=>s.kind==='keeper');
   if(!s)return;
   closePanel();travel({...s,insideStop:true,show:fn},true)
  };
  if(id==='produce'){
   const total=silos.basket();
   note(side<0?'Today a carrot brings '+coins(silos.price(0))+'.':'Animal goods, kitchen dishes and fruit are welcome.');
   if(total)option('basket','Take your bag to the till','Check the sale · '+coins(total),()=>till(()=>{
    dialog('At the till','basket');note(counterName(3)+' · '+items());
    option('coin','Sell all in bag · '+coins(total),'Check your bag before selling',()=>{if(total===silos.basket())silos.sellBag();else marketPanel()});
    option('exit','Keep my harvest','Nothing will be sold',closePanel)
   }));
   return
  }
  const tool=(ic,label,price,description,fn)=>{
   option(ic,label+' · '+coins(price),description+' · Take to the till',()=>till(()=>{
    dialog('At the till',ic);note(counterName(4)+' · '+coins(farm.coins));
    fn();option('boot','Back to the shop','Keep looking',closePanel)
   }))
  };
  if(side<0){
   for(const [ic,label,cost,use] of [['axe','Axe',5,'Gather wood'],['pickaxe','Pickaxe',7,'Break stone']]){
    if(adventures.has(ic))note('✓ '+label+' in your bag');
    else tool(ic,label,cost,use,()=>adventures.gearOffer(ic))
   }
  }else{
   if(chapter()>=8&&farm.level<2)tool('can',farm.level?'Irrigation':'Large watering can',farm.level?150:60,'Water more crops',wateringOffer);
   if(farm.boots)note('✓ Your boots are equipped.');
   else if(chapter()>=8||adventures.bootsReady())tool('boot','Trail boots',35,'Run faster and jump higher',bootsOffer);
   else note('Collect 5 stamps and both tools to buy trail boots.')
  }
 }
 function shelfLink(side=-1){
  if(room?.id!=='seeds')return;
  option('basket',count()?'My basket · '+count():'Fill a basket','Pick several packets and pay together',()=>browse(side));
  if(count())option('coin','Take to till',coins(total()),toTill)
 }
 function row(i,n){
  const s=seeds[i],p=document.createElement('div');
  p.className='marketRow';
  p.innerHTML=icon(s.icon)+'<span>'+s.name+'<small>'+s.cost+' each · '+s.days+' nights</small></span>';
  content.append(p);
  for(let d of [-1,0,1]){
   const a=document.createElement(d?'button':'strong');p.append(a);
   a.textContent=d<0?'−':d>0?'+':String(n);
   if(!d)continue;
   a.setAttribute('aria-label',(d<0?'Remove ':'Add ')+s.name);
   a.disabled=d<0?!n:count()>=24;
   a.onclick=()=>{
    if(!a.isConnected)return;
    if(n+d)basket.set(i,n+d);else basket.delete(i);
    const scroll=content.scrollTop;display();browse(aisle);content.scrollTop=scroll
   }
  }
 }
 let aisle=-1;
 function browse(side){
  if(room?.id!=='seeds')return;
  aisle=side;
  dialog('Seed basket','basket','marketWindow');
  const a=seeds.map((_,i)=>i).filter(available);
  note(qty(count())+' · '+coins(total())+' · You have '+farm.coins);
  if(count())option('coin','Take to till',total()>farm.coins?'Remove some packets before paying':'Walk over to pay',toTill);
  option('boot','Other shelf','Carry the basket across the shop',()=>{
   closePanel();travel({...places.find(s=>s.insideStop&&s.kind==='browse'&&Math.sign(s.x)===-side),show:()=>browse(-side)},true)
  });
  for(const i of a.filter((_,j)=>j%2===Number(side>0)))row(i,basket.get(i)||0);
  if(count())option('basket','Empty basket','No coins spent',()=>{empty();browse(side)})
 }
 function bill(msg=''){
  if(room?.id!=='seeds')return;
  dialog('At the till','coin','marketWindow');
  const n=count(),cost=total(),lines=Array.from(basket);
  note(msg||counterName(2)+' · '+farm.coins+' coins');
  if(n){
   for(const [i,m] of lines)note(m+' × '+seeds[i].name+' · '+coins(m*seeds[i].cost));
   const invalid=()=>lines.some(([i,m])=>!available(i)||basket.get(i)!==m)||count()!==n;
   const b=option('coin','Pay '+coins(cost),cost<=farm.coins?qty(n)+' · '+coins(farm.coins-cost)+' left':'Need '+coins(cost-farm.coins)+' more',()=>{
    if(!b.isConnected||room?.id!=='seeds'||invalid()||cost>farm.coins)return;
    if(!estate.saveChange(()=>{
     for(const [i,m] of lines)farm.stock[i]+=m;
     farm.coins-=cost;return true
    }))return bill(estate.retry());
    const after=lines.map(([i])=>farm.stock[i]);
    life.bought('Seed basket',cost,()=>lines.every(([i],j)=>farm.stock[i]===after[j]),()=>{
     for(const [i,m] of lines)farm.stock[i]-=m
    });
    empty();bill('Packed '+qty(n)+' · '+coins(farm.coins)+' left')
   },invalid()||cost>farm.coins);
   for(const [i,m] of lines)option(seeds[i].icon,'Remove one '+seeds[i].name,m+' in basket',()=>{
    if(m===1)basket.delete(i);else basket.set(i,m-1);
    display();bill()
   })
  }else life.refund(m=>bill(m));
  option('basket','Back to shelves','Choose more seeds',()=>browse(aisle));
  option('exit','Finish shopping','Leave any unpaid seeds here',()=>{empty();closePanel()})
 }
 function touch(x,y){
  if(!room||!roomType(room.id))return false;
  const p=rayToGround(x,y,.98);
  if(!p||Math.abs(p.x)<2.96||Math.abs(p.x)>4.82||Math.abs(p.z-.26)>1.5)return false;
  const s=places.find(s=>s.kind==='browse'&&s.x*p.x>0);
  if(!s)return false;
  travel(s,true);return true
 }
 return {stockRoom,seated:()=>!!lounge,threshold,cross,entered,tick,sit,pose,approach,touch,shelfLink,browse,count,bill,wicker}
})();
