'use strict';
// A shelf points at one live stack. Moving the display never moves inventory.
const fairgrounds=(()=>{
 const data=farm.townFair??={shelf:[null,null,null],sold:0,earned:0,wins:0};
 const veg=[0,1,2,3,5,6,8,10,11,16];
 // Extra care is optional and never delays normal growth or consumes a drink.
 function grow(){
  const crops=farm.beds.map((b,i)=>({b,i})).filter(({b})=>b&&veg.includes(b.id)&&!ready(b));
  if(!crops.length)return note('Plant a vegetable in a garden plot to start a giant.');
  for(const {b,i} of crops){
   const done=b.nursed===farm.day,full=b.sizeCare>=2;
   option(seeds[b.id].icon,'Plot '+(i+1)+' · '+seeds[b.id].name,full?'Ready to grow into a giant':done?'Cared for today':!b.wet?'Water this plot first':'Tend today · '+(b.sizeCare||0)+' / 2 days',()=>{
    if(b.nursed===farm.day||!b.wet||ready(b)||farm.beds[i]!==b)return;
    estate.saveChange(()=>{b.nursed=farm.day;b.sizeCare=(b.sizeCare||0)+1});drawBed(i);garden();if(!canSave)note(estate.retry())
   },full||done||!b.wet)
  }
 }
 function garden(){
  dialog('Grow a giant','sprout','dayBook');
  note('Water your garden vegetable, then give it extra care here on two different days before it ripens. Pick it by hand and keep it in your bag for the fair.');
  option('exit','Back to my day','',()=>guidebook.planner());grow()
 }
 function record(b,g){
  if(!(b.sizeCare>=2))return;
  const name=soilCare.stacks(b.id)[g][2];
  (data.giants??={})[name]=(data.giants[name]||0)+1
 }
 function remaining(item){
  if(!data.giants?.[item.name])return 0;
  return data.giants[item.name]=Math.min(data.giants[item.name],item.bin[item.key]||0)
 }
 function reconcile(){
  if(!data.giants)return;
  for(const id of veg)for(const [bin,key,name] of soilCare.stacks(id))remaining({bin,key,name})
 }
 const kind=['Tractor pull','Precision plowing','Giant vegetables','Livestock judging'];
 let round=null;
 function build(){
  for(const show of [false,true]){
   const x=show?22.92:19.48,z=show?8.32:-16.04,g=group(scene,x,0,z),hue=show?0x2d8893:0xd75640;
   for(const dx of [-1.35,1.35]){
    box(g,0x88502e,dx,1,0,.13,2,.13);
    tube(g,0xffcc57,dx,2.4,0,.032,.05,.95);
    box(g,hue,dx+.24,2.75,0,.47,.27,.05);
    gem(g,0xffd574,dx+.23,2.755,.03,.18,.19,.07)
   }
   for(let i=-4;i<=4;i++){
    const c=i%2?hue:0xffedbf;
    box(g,c,i*.364,2.19,0,.369,.109,1.98).rotation.x=.16;
    box(g,c,i*.364,1.94,.967,.369,.25,.08);
    oval(g,c,i*.364,1.83,.968,.363,.18,.087)
   }
   box(g,0x985430,0,.44,.12,2.71,.82,1.03);
   for(let j=-5;j<=5;j++)box(g,j%2?0xd39049:0xe6a156,j*.24,.46,.648,.228,.75,.05);
   box(g,hue,0,.84,.14,2.98,.14,1.23);
   for(let i=-1;i<=1;i++){
    const dx=i*.84;
    if(show){
     const h=i?1.06:1.2;
     box(g,0x643e2a,dx,.5*(h+.87),.17,.55,h-.85,.52);
     const c=i<0?0xc3d6df:i?0xdf8143:0xffc62e;
     tube(g,c,dx,h+.205,.15,.22,.067,.3);
     tube(g,c,dx,h+.055,.15,.046,.165,.12);
     for(const side of [-1,1])rod(g,c,[dx+side*.2,h+.32,.15],[dx+side*.31,h+.47,.15],.029)
    }else{
     box(g,0xaf6738,dx,1,.18,.74,.2,.77);
     for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)gem(g,[0xb5c547,0xe64c32,0xffb23b][i+1],dx+j*.221,1.132+.085*(!k&&!j),.18+k*.2,.231,.24,.22,1)
    }
   }
   bake(g);block(x,z,2.9,1.42);
   spot(show?'showTent':'stall',x,z+1.4,1.66,1.4).placeName=show?'County fair':'Farmers’ market'
  }
 }
 function links(){
  option('basket','My market stall','Arrange your goods and serve customers',()=>goTo('stall'));
  option('star','County fair','Four competitions and a championship',()=>goTo('showTent'))
 }
 function stock(){
  const list=[],special=new Set();
  seeds.forEach((s,id)=>soilCare.stacks(id).forEach(([bin,key,name],g)=>{
   if(g)special.add(name);
   if(bin[key])list.push({id,g,bin,key,name,art:s.icon,code:'s'+id+'-'+g,price:silos.price(id,g)})
  }));
  for(const k of produce){
   const t=animalTypes[k],p=farm.pals[k];
   if(p.count)list.push({bin:p,key:'count',name:ranch.kind(k).goods,art:t.product,code:k,price:t.price+3})
  }
  for(const k of packed())if(!special.has(k))list.push({bin:farm.crate,key:k,name:k,art:extras[k].icon,code:'p'+k,price:silos.packedPrice(k)});
  return list
 }
 const tag=(item,rate)=>Math.max(1,Math.round(item.price*rate/100));
 function head(title,msg){
  dialog(title,'basket','dayBook');if(msg)note(msg)
 }
 function arrange(i){
  head('Stock shelf '+(i+1),'Choose one product from your bag. You keep it until a customer pays.');
  option('exit','Back to stall','Leave shelf alone',market);
  if(data.shelf[i])option('chest','Clear shelf','Keep everything in the bag',()=>{data.shelf[i]=null;saveFarm();market()});
  for(const item of stock())option(item.art,item.name+' × '+item.bin[item.key],'Town price · '+item.price+' coins',()=>{
   head('Price for '+item.name,'Which price should we ask today?');
   [100,125,160].forEach((rate,j)=>option(item.art,tag(item,rate)+' coins',['Town price · easy sale','Special · popular with fans','Premium · favourite shoppers only'][j],()=>{
    data.shelf=data.shelf.map(v=>v?.code===item.code?null:v);
    data.shelf[i]={code:item.code,rate};saveFarm();market()
   }));
   option('exit','Choose another product','',()=>arrange(i))
  })
 }
 function market(msg=''){
  if(data.day!==farm.day){data.day=farm.day;data.customer=0;data.today=0}
  const list=stock(),n=data.customer,who=(farm.day+n*2)%villagers.length;
  const fav=who%5,crowd=7;
  const category=x=>x.id!=null?x.id%2:x.code[0]!=='p'?2:extras[x.key]?.icon==='fish'?3:4;
  const tastes=['carrots','tomatoes','animal products','fish','specialty goods'];
  const best=x=>category(x)===fav||fav===3&&/fish|trout|salmon|bass|tuna|shark|perch|cod|carp/i.test(x.name+' '+x.art);
  const accepts=(x,rate)=>rate<=100||best(x)&&rate<=(n%2?125:160)||rate<=125&&(who+n)%3===0;
  head('My market stall',msg);
  note('Today · '+data.today+' coins   /   All time · '+data.sold+' sales · '+data.earned+' coins');
  if(n>=crowd)note('Sold out of visits! A new line of customers arrives tomorrow.');
  else{
   const favs=list.filter(best).map(x=>x.name);
   const buyer=document.createElement('div');buyer.className='fairGuest';content.append(buyer);
   buyer.innerHTML=icon(portraitKey(who))+'<span></span>';
   buyer.lastChild.textContent=villagers[who].name+' · '+(n+1)+' of '+crowd+'\nI’ll pay extra for '+(favs.slice(0,2).join(' or ')||tastes[fav])+'.';
  }
  const tray=document.createElement('div');tray.className='displayTray';content.append(tray);
  data.shelf.forEach((v,i)=>{
   const item=list.find(x=>x.code===v?.code),b=document.createElement('button');tray.append(b);b.onclick=()=>arrange(i);
   b.innerHTML=icon(item?.art||'basket')+'<span></span>';
   b.lastChild.textContent=item?item.name+' × '+item.bin[item.key]+'\n'+tag(item,v.rate)+' coins':v?'Restock':'+ Shelf '+(i+1);
   if(!item||n>=crowd)return;
   const ok=accepts(item,v.rate),price=tag(item,v.rate);
   const risk=item.id!=null&&farm.deliveries.active.some(t=>t.forward&&t.crop===item.id);
   const sell=()=>{
    if(!ok||data.day!==farm.day||n!==data.customer||item.bin[item.key]<1||data.shelf[i]!==v)return market('Please check the shelf again.');
    item.bin[item.key]--;farm.coins+=price;data.customer++;data.today+=price;data.earned+=price;data.sold++;
    saveFarm();
    if(!canSave){
     item.bin[item.key]++;farm.coins-=price;data.customer--;data.today-=price;data.earned-=price;data.sold--;
     return market('No storage space. You kept your product.')
    }
    guidebook.event('sell');saveFarm();market('✓ '+villagers[who].name+' bought '+item.name+' · +'+price+' coins')
   };
   option(item.art,(ok?'Sell 1 ':'Pass on ')+item.name,ok?price+' coins'+(risk?' · Also on order':''):'Too expensive · tap the shelf to reprice',()=>{
    if(!risk)return sell();
    head('Save for delivery?','You have a contract for this crop. This sale uses one from your bag.');
    option('orders','Keep it','Return to the stall',market);option('coin','Sell it anyway',price+' coins',sell)
   },!ok)
  });
  note('Tap a shelf to change the goods or the price. Prices follow the town market.');
  if(n<crowd)option('talk','Next customer','Let this visitor pass without buying',()=>{data.customer++;saveFarm();market()})
 }
 function season(){
  const s=Math.floor((farm.day-1)/7);
  if(data.season!==s){data.season=s;data.scores=[null,null,null,null];data.claimed=false}
 }
 function score(index,points,caption,enter){
  let first;
  const ok=estate.saveChange(()=>{
   if(enter&&!enter())return false;
   season();points=Math.min(100,Math.round(points));first=data.scores[index]==null;
   data.scores[index]=Math.max(points,data.scores[index]||0);
   if(first)farm.coins+=12;
   return true
  });
  if(!ok)return panelPage(canSave?'Choose another entry':estate.retry());
  panelPage(caption+' · '+points+'/100'+(first?' · +12 coins':''))
 }
 function panelPage(msg=''){
  round=null;season();dialog('County fair','star','dayBook');
  const total=data.scores.reduce((s,n)=>s+n,0),all=data.scores.every(n=>n!=null);
  if(msg)note(msg);
  note(seasons[seasonIndex()]+' Cup · '+total+' / 400 · '+data.wins+' cups won');
  note('Score 260 in four events this season to win the cup. First entries earn 12 coins each. Your best scores count.');
  if(data.claimed)note('🏆 Champion! A new cup opens next season.');
  else if(all&&total>=260){
   const cup=option('star','Claim the county cup','100 coins and a permanent win',()=>{
    if(!cup.isConnected||data.claimed)return;
    const won=estate.saveChange(()=>{data.claimed=true;data.wins++;farm.coins+=100;return true});
    panelPage(won?'County cup · +100 coins!':estate.retry())
   });
   cup.classList.add('goGreen')
  }
  kind.forEach((name,i)=>option(['tractor','sprout','basket','cow'][i],name,data.scores[i]==null?'Enter event':'Best · '+data.scores[i]+' / 100 · Try again',()=>i<2?start(i):i===2?weigh():judge()));
  option('star','Farm show','Enter the seasonal exhibition',()=>estate.show())
 }
 function back(){option('exit','Back to county fair','',panelPage)}
 function weigh(){
  dialog(kind[2],'basket','dayBook');
  note('Enter one vegetable from your bag. Quality and growing time add weight. Giants from My day get a 16 kg bonus. Each entry uses one vegetable.');
  const choices=stock().filter(x=>veg.includes(x.id)||seedKeepers.rareStock(x.name));
  if(choices.some(x=>seedKeepers.rareStock(x.name)))note('Rare samples get an extra 12 kg. You keep the ordinary crop.');
  if(!choices.length)note('Harvest something to enter!');back();
  for(const x of choices){
   const rare=seedKeepers.rareStock(x.name),id=rare?.id??x.id,giant=remaining(x)>0;
   const s=seeds[id],kg=Math.min(50,12+(rare?12:giant?16:0)+4*s.days+7*(x.g||0)+(s.season===seasonIndex()?4:0)+(farm.day+id*3)%5);
   option(x.art,(giant?'Giant ':'')+x.name+' · '+kg+' kg','Enter one · '+kg*2+' points'+(farm.deliveries.active.some(t=>t.forward&&t.crop===x.id)?' · Also on order':''),()=>{
    score(2,kg*2,x.name+' weighed '+kg+' kg',()=>{
     if(!(x.bin[x.key]>=1)||giant&&!remaining(x))return false;
     if(giant)data.giants[x.name]--;
     x.bin[x.key]--;seedKeepers.remember(x.name,kg);return true
    })
   })
  }
 }
 function judge(){
  dialog(kind[3],'cow','dayBook');note('Bring an adult. Full troughs, a good meal, daily petting and a strong friendship help you win.');back();
  for(const id of ranch.adults()){
   const p=farm.pals[id],points=Math.min(100,35+Math.min(30,p.bond*4)+ranch.grade(id)*14+(p.petted===farm.day?7:0));
   option(ranch.breed(id),p.name+' · '+ranch.quality(id),'Show to the judges · '+points+' points',()=>score(3,points,p.name+' on parade'))
  }
 }
 function start(i){
  const plow=i===1;
  dialog(kind[i],'tractor','dayBook fairPlay');
  note(plow?'Line up the plow with each furrow. Steer left or right, then cut. The tractor drifts after every row.':'Tap Pull when the needle is in green. A stronger tractor pulls farther. Five pulls to reach 100 m.');
  const tier=farm.machinery.tractor?farm.machinery.tractorTier||1:0;
  note(!tier?'Borrowing the county tractor':('Driving your '+['','Rowan','Spruce','Cedar'][tier]));
  const track=document.createElement('div');track.className='fairTrack';content.append(track);
  track.innerHTML='<div></div><i></i><b></b>';
  const lane=track.firstChild,needle=track.children[1],mark=track.lastChild;
  const status=document.createElement('strong');content.append(status);
  let turn=0,points=0,pos=50,target=plow?25:68;
  const r=round={time:0,track,step};
  function step(dt=0){
   if(!plow){r.time+=dt*play.timing;pos=50+47*Math.sin(r.time*(2.6+turn*.26)-1.5)}
   needle.style.left=pos+'%';lane.style.left=target+'%';lane.style.width=[32,23,15][play.mode()]+'%';
   mark.style.width=points+'%'
  }
  const controls=document.createElement('div');controls.className='sysRow';content.append(controls);
  const button=(txt,fn)=>{const b=document.createElement('button');b.textContent=txt;b.onclick=fn;controls.append(b);return b};
  function report(s=''){step();status.textContent=(plow?'Row ':'Pull ')+(turn+1)+'/5 · '+points+(plow?' points':' m')+s}
  if(plow)for(const dir of [-1,1])button(dir<0?'◀ Left':'Right ▶',()=>{pos=clamp(pos+dir*5,5,95);step()});
  button(plow?'Cut row':'Pull!',()=>{
   if(r!==round)return;
   const diff=Math.abs(pos-target),gain=Math.max(1,Math.min(20,Math.round(20+Math.max(0,tier-1)-(plow?Math.max(0,diff-[7,4,2][play.mode()])*.9:Math.max(0,diff-[16,11.5,7.5][play.mode()])*.42))));
   points+=gain;turn++;
   if(turn===5)return score(i,points,plow?'Five furrows cut':'Pulled '+points+' metres');
   target=(plow?[25,40,55,70,85]:[68,38,79,27,54])[turn];
   if(plow)pos=clamp(pos+[-15,25,-10,-20][turn-1],5,95);
   report(' · +'+gain)
  }).className='goGreen';
  report();back()
 }
 function tick(dt){
  if(!round)return;
  if(!round.track.isConnected||!panel.open){round=null;return}
  round.step(dt)
 }
 return {build,market,panelPage,tick,links,garden,record,reconcile,vegetable:id=>veg.includes(id)}
})();
