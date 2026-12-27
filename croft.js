'use strict';
// Keep permanent plot addresses. Maps, machines and hand work use the same stock.
const croft=(()=>{
 const d=farm.croft=Object.assign({credits:{},bins:{},hopper:{},cross:{},marks:{},years:{},stamps:{},lab:{},ops:[],skill:{},crewLog:[],plots:{},made:{},rounds:{},dog:0,stream:{},scanned:{}},farm.croft||{});
 const K=farm.machinery,F=machinery.ownedFields,B=machinery.plantAt,S=machinery.sections;
 const field=()=>machinery.currentField()||F()[0];
 const el=(p,c,t='',tag='div')=>{const e=document.createElement(tag);e.className=c;e.textContent=t;p.append(e);return e};
 function btn(p,label,fn,active=false,off=false){
  const b=el(p,'rdBtn',label,'button');b.disabled=off;b.onclick=()=>{if(b.isConnected&&!b.disabled)fn()};if(active)b.setAttribute('aria-pressed','true');return b
 }
 function page(title,ic,back=hub,info=''){
  const a=machinery.zone;if(a&&!greenroads.busy(a))a.ops.halt();
  dialog(title,ic,'roadBook croft');simpleUI.returnTo(back);
  if(info)el(content,'cfNotice',info).setAttribute('role','status')
 }
 const row=()=>el(content,'rdButtons');
 const safe=fn=>()=>{if(!greenroads.busy(machinery.zone))fn()};
 function pay(ic,name,cost,info,fn,off=false){
  const enough=farm.coins>=cost;
  const button=option(ic,name+(cost?' · '+cost+' coins':''),enough?info:'Need '+(cost-farm.coins)+' more coins · '+info,()=>{
   if(!button.isConnected||farm.coins<cost)return;
   farm.coins-=cost;fn();saveFarm()
  },off||!enough);return button
 }
 function hub(){
  page('Farm hub','barn',machinery.active?()=>fieldDesk.office():greenroads.routes);
  const f=field();
  const g=el(content,'cfTiles');
  const tile=(ic,name,sub,fn)=>{
   const t=el(g,'cfTile','','button');t.innerHTML=icon(ic);
   el(t,'',name,'strong');el(t,'',sub,'small');t.onclick=safe(fn)
  };
  tile('atlas','Farm map','Live view',()=>steward.map());
  tile('apple','Orchards','Trees & vines',()=>steward.orchard());
  tile('star','Legacy','Valuation & cups',()=>steward.legacy());
  tile('compass','Scout fields','Drone & soil',()=>farmPlay.scout(f));
  tile('workers','Machine crew',d.ops.length?d.ops.length+' on duty':'Hire drivers',()=>farmTeam.menu(f));
  tile('drill','Seed shed','Fill & breed',()=>seedList());
  tile('silo','Grain yard',d.dryer?'Dryer & bins':'Test moisture',()=>grain());
  tile('atlas','Shape land','South Plains',()=>design());
  tile('pawPrint','Herding',safeName(farm.pals.dog.name)+' & the herd',()=>farmPlay.dogMenu());
  tile('orders','Local jobs','Work for friends',()=>farmPlay.offers());
  tile('mill','Workshops','Six businesses',()=>mills());
  note('Tap the score to pause an activity or × to leave it.')
 }
 const draftTile=(lot,k)=>lot.field.includes(k)?lot.zones?.[k]||'A':lot.paths?.[k]||lot.cover[k];
 const labels={A:'Field A',B:'Field B',C:'Field C',road:'Road',turn:'Turn',grass:'Grass',tree:'Tree',rock:'Rock',stump:'Stump'};
 function design(id=10,msg=''){
  const f=S[id],lot=farm.country.lots[id];
  page('Shape land','atlas',hub,msg);
  const r=row();r.classList.add('cfThree');
  for(const n of [10,11,12])btn(r,S[n].name,()=>design(n),id===n);
  if(!lot){
   const cost=350+150*(id-10);
   note('Draw fields with your finger. Each square holds three plots. Fields of the same letter can be worked together across South Plains.');
   pay('earth','Buy '+f.name,cost,'20 squares · Up to 60 plots',()=>{farm.country.lots[id]={field:[],cover:Array.from({length:20},(_,i)=>['grass','tree','rock','grass','stump'][(i+id)%5])};machinery.repaint();design(id,'Land purchased. Pick a brush to get started.')});
   return option('build','Visit land office','Buildings and drainage',()=>south.plan(id))
  }
  const old=Array.from({length:20},(_,k)=>draftTile(lot,k)),draft=[...old];
  const busy=k=>[0,1,2].some(n=>{const i=f.first+k*3+n;return B(i)||farm.country.straw[i]})||Object.values(farm.country.loose).some(b=>b.field===f.name)||d.ops.some(o=>o.field===id||o.ids?.some(i=>i>=f.first&&i<f.first+60));
  const paints=['A','B','C','road','turn','grass'];
  let rails=lot.rails!==false;
  const brushes=el(content,'cfBrush'),grid=el(content,'cfLand'),bill=el(content,'cfNotice');
  const actions=row();let brush='A',pointer=null,prev=-1;
  const buttons=[],undo=[];
  const cost=()=>draft.reduce((s,t,i)=>s+(t===old[i]?0:(['tree','stump','rock'].includes(old[i])?2:0)+(t==='road'?4:t==='turn'?3:paints.slice(0,3).includes(t)&&!lot.field.includes(i)?9:0)),0);
  function paint(k){
   if(k<0||prev===k)return;prev=k;
   if(lot.field.includes(k)&&(!['A','B','C'].includes(brush)||d.ops.some(o=>o.ids?.some(i=>i>=f.first&&i<f.first+60)))&&busy(k)){bill.textContent='Collect crops, straw and bales and finish crew jobs first.';return}
   if(draft[k]!==brush){undo.push([k,draft[k]]);draft[k]=brush;refresh()}
  }
  function pick(e){const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-land]');if(b&&grid.contains(b))paint(+b.dataset.land)}
  for(const t of paints){
   const select=()=>{brush=t;refresh()};
   const b=btn(brushes,labels[t],select);
   b.onpointerup=e=>{if(e.pointerType==='touch')select()}
  }
  for(let z=3;z>=0;z--)for(let x=0;x<5;x++){
   const k=x*4+z,b=btn(grid,'',()=>{prev=-1;paint(k)});buttons[k]=b;b.dataset.land=k
  }
  grid.onpointerdown=e=>{if(pointer!=null)return;e.preventDefault();pointer=e.pointerId;prev=-1;grid.setPointerCapture(pointer);pick(e)};
  grid.onpointermove=e=>{if(e.pointerId===pointer)pick(e)};
  grid.onlostpointercapture=grid.onpointerup=grid.onpointercancel=()=>{pointer=null;prev=-1};
  const borders=row();
  const fences=btn(borders,'',()=>{rails=!rails;refresh()});
  btn(borders,'Join as A',()=>{
   if(d.ops.some(o=>o.field===id||o.ids?.some(i=>i>=f.first&&i<f.first+60))){bill.textContent='Finish crew jobs before joining fields.';return}
   const prev=draft.slice();
   draft.forEach((t,k)=>{if(t==='B'||t==='C')draft[k]='A'});
   undo.push([-1,prev]);refresh()
  });
  const reset=btn(actions,'Undo',()=>{if(undo.length){const [k,v]=undo.pop();if(k===-1)draft.splice(0,20,...v);else draft[k]=v;refresh()}});
  const commit=btn(actions,'Apply',()=>{
   if(farm.coins<cost()||draft.some((v,k)=>lot.field.includes(k)&&!['A','B','C'].includes(v)&&busy(k)))return;
   const before=JSON.stringify(lot),money=farm.coins,plowed={...K.plowed};
   farm.coins-=cost();lot.rails=rails;lot.paths={};lot.zones={};lot.field=[];
   draft.forEach((t,k)=>{
    if(['A','B','C'].includes(t)){lot.field.push(k);lot.zones[k]=t;lot.cover[k]='grass'}
    else{
     if(t==='road'||t==='turn'){lot.paths[k]=t;lot.cover[k]='grass'}else lot.cover[k]=t;
     for(let j=0;j<3;j++)delete K.plowed[f.first+k*3+j]
    }
   });
   machinery.surveySouth();saveFarm();
   if(!canSave){farm.country.lots[id]=JSON.parse(before);K.plowed=plowed;farm.coins=money;machinery.surveySouth();return design(id,'Could not save. Your land is unchanged.')}
   machinery.repaint();design(id,'New boundaries saved · '+f.count+' plots')
  });
  function refresh(){
   Array.from(brushes.children).forEach((b,n)=>b.setAttribute('aria-pressed',brush===paints[n]));
   draft.forEach((v,k)=>{const b=buttons[k];b.textContent=v.length===1?v:labels[v];b.dataset.state=v;b.setAttribute('aria-label','Square '+(k+1)+' · '+labels[v])});
   fences.textContent=rails?'Remove fences':'Add fences';
   reset.disabled=!undo.length;commit.disabled=cost()>farm.coins||rails===(lot.rails!==false)&&!draft.some((t,k)=>t!==old[k]);
   commit.textContent='Apply · '+cost()+' coins';
   bill.textContent=draft.filter(t=>t.length===1).length*3+' plots · '+farm.coins+' coins available'
  }
  refresh();note('Drag across squares or tap one. Clearing a tree, stump or rock costs 2 coins. A new field square costs 9, a road 4 and a turning pad 3. Grass removes an empty section. Fences mark different letters. Join as A keeps every crop and removes shared boundaries. Tap Apply to save.');
  option('tractor','Work across fields','Join matching letters or split planting by colour',()=>farmTeam.blocks(id));
  option('build','Buildings and drainage','South Plains land office',()=>south.plan(id))
 }
 const section=i=>{const n=Math.floor((i-360)/60)+10;return farm.country.lots[n]?.zones?.[Math.floor((i-360)%60/3)]||'A'};
 const sale=(id)=>id<3||id===7||id===seasonIndex()+3||seeds[id].season===seasonIndex();
 const total=id=>(farm.stock[id]||0)+(d.hopper[id]||0)+(d.tender?d.bins[id]||0:0);
 const cap=()=>K.tractorTier>1?36:18;
 const handLoad=()=>!!d.manual&&play.mode()>0&&!d.tender;
 function loadPlan(id){
  const loaded=d.hopper[id]||0,total=loaded+(farm.stock[id]||0)+(d.bins[id]||0);
  const ready=handLoad()?Math.min(total,Math.max(loaded,cap())):total;
  return {total,ready}
 }
 function fill(id){
  for(const bag of [farm.stock,d.bins]){
   const n=Math.min(cap()-(d.hopper[id]||0),bag[id]||0);
   if(n>0){bag[id]-=n;d.hopper[id]=(d.hopper[id]||0)+n}
  }
 }
 function feedDrill(id){
  if(!d.hopper[id]&&!handLoad())fill(id);
  if(!d.hopper[id])return false;
  d.hopper[id]--;return true
 }
 const supply=id=>handLoad()?d.hopper[id]||0:total(id)+(d.tender?0:d.bins[id]||0);
 function seedList(msg=''){
  page('Seed shed','sprout',hub,msg);
  const manual=!!d.manual&&play.mode()>0;
  note(farm.coins+' coins · '+cap()+' seeds per drill cartridge. '+(d.tender?'Your tender refills from storage.':'Fill a cartridge or use automatic loading.'));
  option('drill',manual?'Switch to auto fill':'Switch to hand filling',!play.mode()?'Little Farmer fills automatically':manual?'Load from bag and storage':'Stop when the cartridge is empty',()=>{d.manual=!manual;saveFarm();seedList()},!play.mode());
  if(!d.tender)pay('wagon','Buy mobile seed tender',110,'Refill in the field while you plant',()=>{d.tender=true;seedList('Tender ready. It will refill empty cartridges.')});
  for(const [id,s] of seeds.entries()){
   if(sale(id)||total(id)||d.bins[id]||soilCare.count(id))option(s.icon,s.name,'Bag '+farm.stock[id]+' · Stored '+(d.bins[id]||0)+' · Drill '+(d.hopper[id]||0),()=>seed(id))
  }
 }
 function seed(id,msg=''){
  const s=seeds[id],bin=d.bins[id]||0,h=d.hopper[id]||0;
  page(s.name,s.icon,()=>seedList(),msg);
  note('Bag '+farm.stock[id]+' · Seed bin '+bin+' · Drill '+h+'/'+cap()+' · '+farm.coins+' coins');
  const again=txt=>{saveFarm();machinery.refreshEstate();seed(id,txt)};
  option('drill','Fill drill','From bag first, then bin',()=>{fill(id);K.seed=id;again('Cartridge loaded.')},!bin&&!farm.stock[id]||h>=cap());
  if(h)option('basket','Empty drill','Return '+h+' seeds to bag',()=>{farm.stock[id]+=h;d.hopper[id]=0;again('Seeds returned.')});
  if(sale(id))pay(s.icon,'Buy a sack of 24',Math.ceil(s.cost*20),'Delivered to your seed bin',()=>{d.bins[id]=bin+24;again('Sack delivered.')});
  if(bin)option('basket','Take from bin','Move up to 24 seeds to your bag',()=>{let n=Math.min(bin,24);farm.stock[id]+=n;d.bins[id]-=n;again('Ready for hand planting.')});
  if(farm.stock[id])option('silo','Store seeds','Move all loose seeds to the bin',()=>{d.bins[id]=bin+farm.stock[id];farm.stock[id]=0;again('Seeds stored.')});
  option('sprout','Save seeds','Trade one harvested '+s.name.toLowerCase()+' for four seeds',()=>{if(soilCare.use(id)){farm.stock[id]+=4;again('Four seeds saved!')}},!soilCare.count(id));
  const t=d.cross[id]||0;
  note('Breeding · '+['Original','Early','Early & prolific'][t]+' · '+(s.days-Number(t>0))+' watered nights for new plants.');
  if(t<2)pay('heart',t?'Breed a prolific line':'Breed an early line',t?65:25,'Uses two harvested crops and four loose seeds. '+(t?'One more crop per plant.':'Ripens one night sooner.'),()=>{
   soilCare.use(id,2);farm.stock[id]-=4;d.cross[id]=t+1;again('New seed line unlocked for future plantings!')
  },farm.stock[id]<4||soilCare.count(id)<2);
  option('tractor','Plan planting',field().name,()=>fieldDesk.schedule(field(),id,farm.day,'drill'))
 }
 // A dryer batch owns its grain until the conveyor deposits it. Full silos
 // leave the remainder in the dryer, never in two inventories at once.
 function grain(msg=''){
  page('Grain yard','silo',hub,msg);
  note(silos.summary()+' · '+farm.coins+' coins. Moisture is tested when grain enters the dryer. A dry load earns a quality bonus.');
  option('silo','Silo bins','View each crop and grade or arrange a sale',()=>silos.open());
  if(!d.dryer)pay('build','Build drying tower',95,'Dry up to 24 units overnight',()=>{d.dryer=true;machinery.repaint();grain('Dryer built beside the elevator.')});
  if(d.dryer&&!d.belt)pay('build','Add powered conveyor',75,'Send dry grain to a free silo in the morning',()=>{d.belt=true;machinery.repaint();grain('Automatic delivery is on.')});
  if(d.batch){
   const b=d.batch;
   note(b.n+' × '+b.name+' · '+(b.day<=farm.day?'Dry · 12% moisture':'Drying from '+b.wet+'% · Ready day '+b.day));
   option('wheat','Unload to silo',silos.free()?'Preserves grade · +4 coins per dry unit':'Silos full',()=>{const n=unload();saveFarm();grain(n+' stored · +'+4*n+' coins')},b.day>farm.day||!silos.free());
   if(b.day<=farm.day)option('basket','Take dry grain','Back to your bag without a premium',()=>{
    const [bag,key]=soilCare.stacks(b.id)[b.g];bag[key]=(bag[key]||0)+b.n;delete d.batch;saveFarm();grain('Dry grain collected.')
   });return
  }
  let num=0;
  for(const id of silos.grain)for(const [g,[bag,key,name]] of soilCare.stacks(id).entries()){
   for(const [source,from,k] of [['Trailer',K.grain,name],['Bag',bag,key],['Tank',estate.d.tank,name]]){
    if(!(from?.[k]>0))continue;
    num++;
    // Premiums are limited to new harvests plus the initial stock for a legacy save.
    // A sale or transfer cannot create more credits by recirculating a dry batch.
    const available=d.credits[name]??((bag[key]||0)+(K.grain?.[name]||0)+(estate.d.tank?.[name]||0)+(farm.silos.grain[name]||0)+(farm.pantry?.[name]||0)+d.ops.reduce((q,o)=>q+(o.cargo?.[name]||0),0));
    const n=Math.min(24,from[k],available),wet=d.stream[id]??(rains(farm.day)?25:16);
    if(!n){note(name+' in '+source.toLowerCase()+' · Already dry');continue}
    option(seeds[id].icon,name+' × '+n,source+' · '+wet+'% moisture · '+(d.dryer?'Start drying':'Test only'),()=>{
     page('Moisture test','wheat',()=>grain());
     note(name+' from '+source.toLowerCase()+' · '+wet+'% moisture. The dryer brings it to 12% overnight.');
     option('silo','Dry '+n+' units',d.dryer?'Move to dryer now':'Build the tower first',()=>{
      if(d.batch||from[k]<n)return;
      d.credits[name]=available-n;from[k]-=n;d.batch={id,g,name,n,wet,day:farm.day+1};saveFarm();machinery.refreshEstate();grain('Drying until tomorrow.')
     },!d.dryer)
    })
   }
  }
  if(!num)note('Harvest grain into your bag, tank or trailer to test a sample.')
 }
 function unload(){
  const b=d.batch;if(!b||b.day>farm.day)return 0;
  const n=Math.min(b.n,silos.free());if(!n)return 0;
  farm.silos.grain[b.name]=(farm.silos.grain[b.name]||0)+n;
  b.n-=n;farm.coins+=n*4;if(!b.n)delete d.batch;machinery.refreshSilos();return n
 }
 const lines=[
  ['Maple grove','apple',45,'Tap maple trees','Gather sap','Boil syrup','Maple syrup',31,2,'Use a tap and bucket on the trees, then boil the sap.'],
  ['Flower garden','sunflower',30,'Sow flowers','Cut flowers','Tie bouquets','Spring bouquet',24,2,'Pick the blooms and tie them with ribbon.'],
  ['Mushroom shed','earth',55,'Plant spores','Pick mushrooms','Pack baskets','Mushroom basket',39,2,'Mist your shelves every day so the mushrooms keep growing.'],
  ['Rice paddy','rice',75,'Plant rice','Drain and reap','Mill rice','Milled rice',64,3,'Plant two rice seeds. Flood the paddy again after each night.'],
  ['Sugar house','beets',80,'Wash sugar beets','Slice beets','Boil sugar','Beet sugar',117,1,'Bring two sugar beets from your harvest. Wash, slice and boil them.'],
  ['Plant nursery','sprout',50,'Sow tree seeds','Lift seedlings','Pot saplings','Young fruit tree',45,3,'Water your seedlings, then pot them for market.']
 ];
 for(const [,ic,,,,,name,price] of lines)extras[name]={price,icon:ic};
 const readyLine=(i,l)=>l?.stage===2?'Process now':l?.stage===1?(l.age>=lines[i][8]?'Gather now':l.care===farm.day?'Growing':'Needs care'):l?'Start batch':'Build for '+lines[i][2]+' coins';
 const cares=['Empty sap buckets','Water flowers','Mist to 90%','Flood paddy','Run washer','Water seedlings'];
 function mills(msg=''){
  page('Workshops','mill',hub,msg);
  note('South Plains · '+farm.coins+' coins. Sell finished goods in town or call the truck for pickup.');
  const stock=lines.filter(x=>farm.crate[x[6]]>0);
  if(d.pickup)note('Truck on the way · '+d.pickup.units+' packed · '+d.pickup.price+' coins on delivery. Close the menu to let it drive.');
  else if(stock.length){
   const items=stock.map(x=>[x[6],farm.crate[x[6]]]),units=items.reduce((s,[,n])=>s+n,0);
   const price=items.reduce((s,[k,n])=>s+n*(silos.packedPrice(k)-2),0);
   option('wagon','Call pickup truck',units+' workshop goods · '+price+' coins',()=>{
    page('Market pickup','wagon',()=>mills());
    for(const [k,n] of items)note(n+' × '+k);
    note('Market price minus 2 coins per item. Keep playing for 15 seconds or sleep to receive your payment.');
    option('wagon','Send all for '+price+' coins','Workshop goods only',()=>{
     if(d.pickup||items.some(([k,n])=>farm.crate[k]<n))return;
     for(const [k,n] of items)farm.crate[k]-=n;
     d.pickup={units,price,elapsed:0};saveFarm();mills('Order packed for the truck.')
    })
   })
  }
  lines.forEach(([name,ic],i)=>option(ic,name,readyLine(i,d.lab[i])+' · '+(farm.crate[lines[i][6]]||0)+' in bag',()=>mill(i)));
  option('town','Harvest Market','Sell your finished goods in town',()=>{if(machinery.active)machinery.leave();goShop()})
 }
 function goShop(){closePanel();if(voyage)endVoyage();if(room)leaveRoom();goTo('produce')}
 function mill(i,msg=''){
  const [name,ic,cost,start,pick,finish,item,value,nights,hint]=lines[i],l=d.lab[i];
  page(name,ic,()=>mills(),msg);note(hint+' '+item+' sells for '+(value+3)+' coins at Harvest Market.');
  const again=t=>{saveFarm();mill(i,t)};
  if(!l)return pay('build','Build '+name,cost,'Includes equipment · '+farm.coins+' coins available',()=>{
   d.lab[i]={stage:0};machinery.repaint();again('Workshop open!')
  });
  if(!l.stage){
   const have=i===3?farm.stock[17]:i===4?soilCare.count(16):2;
   pay(ic,start,[0,3,4,0,0,5][i],(i===3?'2 rice seeds · ':i===4?'2 sugar beets · ':'')+nights+' night'+(nights===1?'':'s')+' · Includes first care',()=>{
    if(i===3)farm.stock[17]-=2;if(i===4)soilCare.use(16,2);
    Object.assign(l,{stage:1,age:0,care:farm.day});again('Started. Come back tomorrow.')
   },have<2);
   if(have<2)option('sprout',i===4?'Grow sugar beets':'Find rice seeds',i===4?'Autumn crop':'Spring crop',()=>seed(i===4?16:17))
  }else if(l.stage===1){
   note(l.age+' / '+nights+' nights · '+readyLine(i,l));
   if(l.age>=nights)option(ic,pick,'Bring the harvest to the workbench',()=>{l.stage=2;again('Ready to finish!')});
   else option('drop',cares[i],l.care===farm.day?'Done today':'Prepare for another night of growth',()=>{l.care=farm.day;again('Ready for tonight.')},l.care===farm.day)
  }else option('mill',finish,'Add '+item+' to your bag',()=>{if(l.stage!==2)return;pack(item);d.made[i]=(d.made[i]||0)+1;l.stage=0;horizon.add(3);again('Made '+item+'!')});
  note('Made '+(d.made[i]||0)+' · In bag '+(farm.crate[item]||0));
  option('boot','Visit workshop','Follow the South Plains service road',()=>{
   if(greenroads.busy(machinery.zone))return;
   closePanel();if(!machinery.active){if(voyage)endVoyage();if(room)leaveRoom();machinery.enter('gate')}
   const a=machinery.zone,x=site(i);
   const path=a.p.z>193?county.route(a.p,V(10,0,166)):south.exit(a.p);
   const approach=a.p.z>=150?[V(10,0,166)]:[V(path.at(-1).x,0,124),V(10,0,124),V(10,0,166)];
   if(a.p.z>=150&&a.p.z<=193)path.splice(1);
   a.ops.trip([...a.ops.routeLane(a),...path,...approach,V(x,0,166)],name,()=>mill(i))
  })
 }
 const site=i=>-40+22*i;
 function record(i,id,amount,quality){
  if(silos.grain.includes(id)){
   const name=soilCare.stacks(id)[['Regular','Silver','Gold'].indexOf(quality)]?.[2];
   if(name&&d.credits[name]!=null)d.credits[name]+=amount
  }
  const f=F().find(f=>f.ids.includes(i));if(!f)return;
  const year=Math.floor((farm.day-1)/7),data=d.years[f.index]??={};
  const line=data[year]??={qty:0,n:0,plots:{}};
  line.qty+=amount;line.n++;line.plots[i]=(line.plots[i]||0)+amount;
  for(const k of Object.keys(data))if(+k<year-7)delete data[k];
  if(silos.grain.includes(id))d.stream[id]=14+(rains(farm.day)?10:farm.day>1&&rains(farm.day-1)?5:0)+(i+farm.day)%4
 }
 function payDelivery(a){
  if(!d.pickup)return;
  const {price}=d.pickup;delete d.pickup;farm.coins+=price;
  if(a)a.ops.notice('Truck delivery · +'+price+' coins',4);
  else if(a===null)tell('Truck delivery · +'+price+' coins','wagon')
 }
 function dawn(){
  payDelivery();
  for(const [i,l] of Object.entries(d.lab)){
   if(l.stage===1&&(l.care===farm.day-1||rains(farm.day)&&[1,3,5].includes(+i)))l.age=Math.min(lines[i][8],l.age+1)
  }
  if(d.belt)unload();
  for(const k of Object.keys(d.marks))if(--d.marks[k]<=0)delete d.marks[k];
 }
 function worldTick(dt,a){
  farmTeam.tick(dt,a);
  if(a)yards.tick(a,dt);
  if(d.pickup&&(d.pickup.elapsed+=dt)>=15){payDelivery(a);saveFarm()}
 }
 return {d,K,F,B,S,field,page,btn,row,pay,el,hub,design,section,seedList,seed,loadPlan,fill,feedDrill,supply,grain,lines,mills,mill,site,record,dawn,worldTick}
})();
