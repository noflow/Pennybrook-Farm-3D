'use strict';
// All expansion data is additive. No old farm or inventory keys change meaning.
const waters=(()=>{
 const d=farm.waters=Object.assign({step:0,parts:0,fish:[],feed:0,food:0,flow:0,tank:0,medals:{},reservoir:0,festival:0,history:[],credit:0},farm.waters);
 const {K,page,row,btn,el}=croft,{pay}=estate,h=horizon.h,M=machinery;
 const jobs=[
 ['Skid steer','Lift rocks and stumps',[[-8,7],[2,1],[10,5],[-9,-5]]],
 ['Excavator','Scoop out the spring pond',[[-10,-4],[-8,-6],[-6,-4]]],
 ['Dump trailer','Carry soil to the building pad',[[-6,-2],[8,-6],[-6,-2],[10,-4]]],
 ['Bulldozer','Level the greenhouse pad',[[7,-6],[10,-6],[10,-3],[7,-3]]],
 ['Excavator','Drain the pasture',[[-3,-4],[0,-4],[3,-4]]],
 ['Dump trailer','Lay a gravel road',[[0,8],[0,5],[0,2],[0,-1]]],
 ['Skid steer','Set the bridge in place',[[0,-2],[0,-5]]]
 ];
 const breeds=['Trout','Bass','Carp','Arctic char'],season=()=>seasonIndex(),fest=[
 ['Blossom days','Flower garden','Meet the calves','Tulip trail'],
 ['Berry days','Pick strawberries','Farm tour','Berry kitchen'],
 ['Harvest days','Pumpkin patch','Corn maze','Hayride'],
 ['Snow days','Christmas tree farm','Sleigh ride','Winter wreaths']
 ];
 let returnTo;
 function hub(back){
  returnTo=back||(()=>steward.map());
  page('Harvest & Waters','sprout',returnTo);
  option('barn','Farm hub','Tools, fields and farm management',()=>croft.hub());
  option('build','Brookside works',d.step===7?'Pond & bridge complete':d.lot?jobs[d.step][1]:'Buy land and build a pond',()=>works());
  option('drop','Water supply',h.water+' units · Pumps and orchard lines',()=>irrigation());
  option('cow','Livestock centre','Feed mixer, dairy and bloodlines',()=>stock());
  option('sun',fest[season()][0],'Welcome visitors to the farm',()=>visits());
  option('tractor','Copper Tools','Walk the lot · Try, restore or buy',()=>dealer());
  option('seaRod','Angling club','Tackle and weekly cup',()=>angling.club());
  option('fish','Fish farm','Hatchery & aquaponics',()=>pond())
 }
 const home=()=>hub(returnTo);
 function head(title,ic,msg){page(title,ic,home,msg);note(farm.coins+' coins · Day '+farm.day)}
 function enter(k,i){valleyWorks.start(k,i)}
 function works(msg=''){
  head('Brookside works','build',msg);
  if(!d.lot)return pay('build','Buy Brookside meadow',90,'A riverside plot with free loan machines',()=>{d.lot=true},works);
  const job=jobs[d.step];
  if(job){
   option('tractor',job[0]+(d.parts?' · Resume':' · Start'),job[1]+' · '+d.parts+' / '+job[2].length,()=>enter('land'));
   const bar=el(content,'wbMeter');
   el(bar,'','Job '+(d.step+1)+' of '+jobs.length+' · '+(job[2].length-d.parts)+' stops left','strong');
   const meter=el(bar,'','','progress');meter.max=jobs.length;meter.value=d.step+d.parts/job[2].length;meter.setAttribute('aria-label','Brookside progress');
   const reward=d.step===1?'Unlock the fish pond':d.step===3?'Unlock the greenhouse':d.step===4?'Increase pond capacity':d.step===6?'Earn 75 coins and 4 rations':'Next · '+jobs[d.step+1][1];
   el(bar,'',reward,'span');
   note('Tap Go here to drive to the next stop. Auto finishes this job. Each stop saves and tools are free to borrow.');
  }else option('atlas','Visit Brookside','Walk to the bridge, pond or greenhouse pad',()=>enter('land'));
  if(d.step>=2)option('fish','Spring pond','Manage fish, pumps and filters',()=>pond());
  if(job)option('atlas','Work plan','See all seven jobs',()=>{page('Work plan','atlas',()=>works());jobs.forEach(([unit,name],i)=>note((i<d.step?'✓ ':i===d.step?'▶ ':'')+(i+1)+'. '+name+' · '+unit))})
 }
 function build(){
  if(++d.parts===jobs[d.step][2].length){
   d.parts=0;d.step++;horizon.add(8);
   if(d.step===2)d.reservoir=100;
   if(d.step===5)d.reservoir+=25;
   if(d.step===7){farm.coins+=75;d.food+=4}
   saveFarm();return true
  }
  saveFarm();return false
 }
 const drip=()=>d.dripDay===farm.day?2:0;
 function irrigation(msg=''){
  head('Water supply','drop',msg);
  option('drop','Water network · '+h.water+' / '+horizon.capacity(),'Storage, river pump, underground pipes & pivots',()=>horizon.water());
  if(horizon.capacity()||d.drip){
   const risk=outlook().find(o=>o.miss.length);
   option('sun','3-day water forecast',risk?'Water runs low · '+dateOf(risk.day):'Preview pumps and field use',()=>waterPlan())
  }
  if(!d.roof)pay('barn','Fit barn gutters',55,'Collect 35 extra units on rainy mornings',()=>{d.roof=true},irrigation);
  else note('Roof runoff · +35 on rainy days');
  if(h.pump){
   note('Daily pump · Up to 30 units before irrigation. The river runs low during droughts.');
   const r=row();r.classList.add('wbRow');
   sources.forEach((name,i)=>btn(r,name,()=>{d.flow=i;saveFarm();irrigation()},d.flow===i,i===2&&d.step<2))
  }
  if(d.step>=2)note('Spring pond · '+d.reservoir+' / '+(d.step>=5?125:100)+' · 20 kept for fish');
  else option('build','Unlock pond supply','Excavate Brookside meadow',()=>works());
  if(!d.drip)pay('apple','Install drip lines',75,'Use 3 units per morning · +2 fruit per row',()=>{d.drip=true},m=>{M.repaint();irrigation(m)},farm.steward.grove?'':'Buy South Orchard first');
  else option('apple',d.dry?'Resume drip':'Pause drip',drip()?'Watered · +2 per row today':'Needs 3 stored units at dawn',()=>{d.dry=!d.dry;saveFarm();irrigation()})
 }
 // Projection and play use the same pump, orchard and field costs in dawn order.
 function intake(day,water,pond,flow){
  const rain=rains(day),dry=estate.drought(day),cap=horizon.capacity();
  if(d.step>=2)pond=Math.min(d.step>=5?125:100,pond+(rain?55:dry?0:d.step>=5?21:11));
  if(d.roof&&rain)water=Math.min(cap,water+35);
  const pumped=h.pump&&flow?Math.max(0,Math.min(30,cap-water,flow===2?pond-20:dry?0:30)):0;
  water+=pumped;if(flow===2)pond-=pumped;
  const orchard=!!(d.drip&&!d.dry&&water>=3);
  if(orchard)water-=3;
  return {water,pond,pumped,orchard}
 }
 function supply(){
  if(d.pumped===farm.day)return;d.pumped=farm.day;
  const day=intake(farm.day,h.water,d.reservoir,d.flow);
  h.water=day.water;d.reservoir=day.pond;
  if(day.orchard)d.dripDay=farm.day
 }
 function outlook(source=d.flow,count=3){
  let water=h.water,pond=d.reservoir;
  const fields=M.ownedFields();
  return Array.from({length:count},(_,i)=>{
   const day=farm.day+i+1,s=intake(day,water,pond,source),miss=[],irrigated=[];
   water=horizon.collected(day,s.water);pond=s.pond;
   if(d.drip&&!d.dry&&!s.orchard)miss.push('South Orchard');
   let used=s.orchard?3:0;
   for(const f of fields){
    const cost=horizon.drawFor(f,day);
    if(cost>water)miss.push(f.name);
    else{water-=cost;used+=cost;if(cost)irrigated.push(f.index)}
   }
   return {day,water,pond,pumped:s.pumped,used,miss,irrigated}
  })
 }
 const sources=['Off','River','Pond'];
 function waterPlan(source=d.flow,back=()=>irrigation(),msg=''){
  page('Water forecast','drop',back,msg);
  const days=outlook(source),short=days.filter(o=>o.miss.length);
  const card=el(content,'wbMeter');
  el(card,'',h.water+' / '+horizon.capacity()+' stored now','strong');
  el(card,'',short.length?'Check '+dateOf(short[0].day)+' · '+short[0].miss[0]:'Water covers the next 3 mornings','span');
  if(h.pump){
   note('Try a pump source. Active now · '+sources[d.flow]);
   const buttons=row();buttons.classList.add('wbRow');
   sources.forEach((s,i)=>btn(buttons,s,()=>waterPlan(i,back),source===i,i===2&&d.step<2));
   if(source!==d.flow)pay('drop',source?'Use '+sources[source].toLowerCase()+' pump':'Turn pump off',0,'Start tomorrow morning',()=>{
    d.flow=source;return 'Pump set · '+sources[source]
   },m=>waterPlan(d.flow,back,m))
  }
  days.forEach(({day,water,pond,used,pumped,miss})=>{
   const info=el(content,'wbMeter');info.style.marginTop='9px';
   if(miss.length)info.style.background='#87492c';
   el(info,'',dateOf(day)+' · '+estate.climate(day),'strong');
   el(info,'','Pumped '+pumped+' · Used '+used+' · '+water+' left','span');
   if(source===2)el(info,'','Spring pond · '+pond+' left','span');
   if(miss.length)el(info,'','Short of water · '+miss.join(', '),'strong')
  });
  note('Counts open field pipes and orchard drip lines. Rain waters the fields for free. The pump leaves 20 in the pond for fish.');
  option('drop','Water network','Fill storage or change field valves',()=>horizon.water())
 }
 function checklist(){
  if(!d.drip&&!Object.keys(h.pipes).length)return;
  const today=outlook()[0];
  if(today.miss.length)option('drop','Water needed tomorrow',today.miss[0]+(today.miss.length>1?' and '+(today.miss.length-1)+' more':'')+' · Check pump',()=>waterPlan(d.flow,()=>guidebook.planner()))
 }
 const barns=[['milk','Dairy parlour',165],['egg','Poultry house',100],['wool','Shearing shed',130]];
 const bonus=id=>{
  const unit=ranch.kind(id).unit;
  return (d['unit'+unit]&&farm.feed===farm.day&&ranch.watered()?1:0)+(farm.pals[id]?.parents?.some(i=>d.medals[i])?1:0)
 };
 const fresh=()=>farm.pals.cow.count+ranch.substitutes('Milk');
 function fill(){
  const n=Math.min(48-d.tank,fresh());if(n>0){ranch.useFood('Milk',n);d.tank+=n}return n
 }
 function serve(){
  if(!d.feed||estate.d.served===farm.day)return;
  d.feed--;d.run=0;estate.d.served=farm.day;farm.ranch.meal=farm.feed=farm.ranch.water=d.served=farm.day;estate.milk()
 }
 function stock(msg=''){
  head('Livestock centre','cow',msg);
  const stalls=barns.filter(([id])=>d['unit'+id]);
  if(stalls.length){
   const ready=d.served!==farm.day&&estate.d.served!==farm.day&&d.feed>0;
   option('tractor',ready?'Drive feed mixer':'Visit the barns',d.feed+' loads · '+(ready?'Fill each trough':d.served===farm.day||estate.d.served===farm.day?'Fed today':'Stock a load first'),()=>enter('feed'));
   const r=row();btn(r,'Feed',()=>feed());btn(r,'Show ring',()=>ring());
   if(d.unitmilk)btn(r,'Milk tank',()=>tank())
  }
  for(const [id,name,cost] of barns)if(!d['unit'+id])pay(id,'Build '+name,cost,'+1 '+id+' per collection when fed and watered',()=>{d['unit'+id]=true;d.run=0},stock);
  option('pawPrint','Herd book','Buy, breed or care for animals',()=>ranch.book('care'))
 }
 function feed(msg=''){
  page('Mixer shed','hay',()=>stock(),msg);note(d.feed+' loads · One feeds and waters the whole herd.');
  pay('corn','Mix 3 loads',0,'2 corn + 1 wheat',()=>{soilCare.use(2,2);soilCare.use(7,1);d.feed+=3},feed,soilCare.count(2)<2||!soilCare.count(7)?'Need 2 corn and 1 wheat':'');
  pay('hay','Buy 3 loads',18,'Fresh mixed ration',()=>{d.feed+=3},feed);
  if(!d.robot)pay('build','Install auto feeder',155,'Serve one load each morning',()=>{d.robot=true},feed);
  else option('hay',d.manual?'Turn on':'Turn off','Automatic feeding',()=>{d.manual=!d.manual;saveFarm();feed()})
 }
 function tank(msg=''){
  page('Cold milk tank','milk',()=>stock(),msg);
  if(!d.cool)return pay('milk','Install cooling tank',120,'Hold 48 milk for scheduled pickup',()=>{d.cool=true},tank);
  note(d.tank+' / 48 chilled · '+fresh()+' available · Tankers pay 20 per unit.');
  pay('milk','Chill milk',0,'Move up to '+Math.min(fresh(),48-d.tank)+' to the tank',()=>{fill()},tank,!fresh()?'Collect milk first':d.tank===48?'Tank full':'');
  option('milk',d.fill?'Pause auto fill':'Enable auto fill','Chill available milk at dawn',()=>{d.fill=!d.fill;saveFarm();tank()});
  note('Tanker · '+(d.pick?'Next day '+d.next:'Off')+(d.bill?' · Last pickup +'+d.bill:''));
  const r=row();['Off','Daily','Every 2 days'].forEach((s,i)=>btn(r,s,()=>{d.pick=i;d.next=farm.day+i;saveFarm();tank()},(d.pick||0)===i))
 }
 function ring(msg=''){
  page('Show ring','star',()=>stock(),msg);note('Raise bond to 6, then feed and water your adult. Champions earn 50 coins and their offspring give one extra product.');
  const list=ranch.adults();
  if(!list.length)note('Raise an animal first.');
  for(const id of list){
   const p=farm.pals[id],n=p.name||ranch.kind(id).name;
   pay('heart',n,0,'Enter for a ribbon · Bond '+p.bond,()=>{d.medals[id]=farm.day;farm.coins+=50;return n+' won a blue ribbon!'},ring,d.medals[id]?'★ Champion':p.bond<6?'Bond '+p.bond+' / 6':farm.feed!==farm.day||!ranch.watered()?'Feed and water first':'')
  }
 }
 // Each row follows the three stops in fest. Saved progress counts guests, not button positions.
 const wishes=[
  [['flower','I want to pick a bouquet for Grandma.'],['cow','Where can I meet a baby cow?'],['boot','I want to follow a path lined with tulips.']],
  [['berry','Where can I fill a basket with ripe fruit?'],['wagon','Can I ride around the farm?'],['home','I want to stir a pot of strawberry jam.']],
  [['pumpkin','I need a big orange pumpkin to carve.'],['corn','Can I get lost between tall rows of corn?'],['hay','Where can I ride on a wagon full of hay?']],
  [['tree','I want to decorate a Christmas tree.'],['snow','I want to glide through the snow.'],['flower','Can I make a ring of pine branches for my door?']]
 ];
 const guests=['Gus','Bea','Finn'],ribbonNames=['Blossom','Berry','Harvest','Snow'];
 const visitorLimit=()=>({2:9,4:6,7:4})[d.fee||4];
 const guided=()=>d.festival===farm.day?d.guided||0:0;
 const canGuide=()=>d.festival===farm.day&&d.seen===3&&guided()<3&&d.visitors>guided();
 function request(step=guided()){
  const stop=(farm.day+step*2)%3;
  return {step,stop,day:farm.day,name:guests[step],place:fest[season()][stop+1]}
 }
 // A walk and a correct answer both complete the same saved visitor request.
 function helpGuest(guest){
  if(!canGuide()||guest.day!==farm.day||guest.step!==guided())return visits();
  const n=season(),step=guided();
  d.guided=step+1;
  let earned=false,message=guest.name+' waves. “Thanks for showing me the way!”';
  if(d.guided===3){
   const ribbons=d.hostRibbons??={};
   if(!ribbons[n]){
    ribbons[n]=farm.day;earned=true;horizon.add(10);
    message=ribbonNames[n]+' ribbon earned · +10 XP! '+(Object.keys(ribbons).length===4?'You have all four ribbons!':'All three guests found their stops.')
   }else message='All three guests found their stops! You already have the '+ribbonNames[n]+' ribbon.'
  }
  saveFarm();
  if(!canSave){
   d.guided=step;
   if(earned){delete d.hostRibbons[n];h.xp-=10}
   return directions('Could not save. Free some space and try again.')
  }
  directions(message)
 }
 function directions(msg='',miss=-1){
  if(!canGuide())return visits(msg);
  const guest=request(),{day,step,name:who,stop:answer}=guest,n=season();
  page('Guide visitors','boot',()=>visits(),msg);
  el(content,'cfNotice',who+' asks “'+wishes[n][answer][1]+'”');
  note('Guest '+(step+1)+' of 3 · Lead the way or pick the matching stop. You can try again for free.');
  const walk=option('boot','Walk with '+who,'Follow the gold marker together · Auto available',()=>{
   if(walk.isConnected&&day===farm.day&&canGuide()&&step===guided())enter('fest',{escort:guest})
  });
  walk.classList.add('hostWalk');
  wishes[n].forEach(([ic],i)=>{
   const button=option(ic,fest[n][i+1],'',()=>{
    if(!button.isConnected||day!==farm.day||!canGuide()||step!==guided())return;
    if(i!==answer)return directions('Try one of the other two stops!',i);
    helpGuest(guest)
   },i===miss)
  });
  option('exit','Back to the gates','Continue later today',()=>visits())
 }
 const rideName=()=>['Flower cart','Farm tour','Hayride','Sleigh ride'][season()];
 function passengers(){
  const day=farm.day,n=season(),ride=rideName();
  page(ride,n===3?'snow':'wagon',()=>visits());
  note(d.hostRibbons?.[n]?'Invite a guest. Finish a full lap for a souvenir picture!':'Invite a guest. Guide all three visitors to earn a ribbon and unlock ride pictures.');
  guests.slice(0,d.visitors).forEach((name,i)=>{
   const b=option(i<guided()?'heart':'boot','Ride with '+name,i<guided()?'You helped at '+request(i).place:'Visiting today',()=>{
    if(b.isConnected&&day===farm.day&&d.seen===3&&i<d.visitors)enter('fest',{passenger:i})
   })
  });
  option('exit','Back to the gates','',()=>visits())
 }
 function ribbons(refresh=visits,parent=content){
  const board=el(parent,'hostBoard');
  ribbonNames.forEach((name,n)=>{
   const day=d.hostRibbons?.[n],worn=farm.look.hostRibbon===n;
   const tile=el(board,'hostAward'+(day?' earned':''),'',day?'button':'div');
   tile.style.setProperty('--sash',['#bf4269','#227b61','#b55617','#3a69ae'][n]);
   const badge=el(tile,'hostBadge');badge.innerHTML=icon(['flower','berry','pumpkin','snow'][n]);
   el(tile,'',name,'strong');el(tile,'',day?'Won day '+day:seasons[n],'small');
   if(!day)return;
   el(tile,'',worn?'Take off':'Wear','b');
   tile.setAttribute('aria-pressed',String(worn));
   tile.setAttribute('aria-label',(worn?'Take off ':'Wear ')+name+' ribbon, won on day '+day);
   tile.onclick=()=>{
    if(!tile.isConnected||!d.hostRibbons?.[n])return;
    const old=farm.look.hostRibbon;
    if(worn)delete farm.look.hostRibbon;else farm.look.hostRibbon=n;
    saveFarm();
    if(!canSave){
     if(old==null)delete farm.look.hostRibbon;else farm.look.hostRibbon=old;
     return refresh('No change made. Free device storage to save.')
    }
    changeLook();dirty=true;refresh(worn?'Ribbon put away.':'Wearing the '+name+' ribbon!')
   }
  })
 }
 function visits(msg=''){
  const n=season(),f=fest[n];head(f[0],'sun',msg);
  const day=d.festival===farm.day,fee=d.fee||4,done=day&&d.seen===3;
  const showPrize=done&&guided()===3&&d.hostRibbons?.[n]===farm.day;
  if(showPrize)ribbons();
  if(canGuide())option('boot','Guide visitors',guided()+' / 3 helped · '+ribbonNames[n]+' ribbon',()=>directions());
  const open=option('boot',day?'Visit the grounds':'Open the gates',f.slice(1).join(' · '),()=>{
   if(!open.isConnected||day!==(d.festival===farm.day))return;
   if(!day&&!estate.saveChange(()=>{
    Object.assign(d,{festival:farm.day,visitors:0,seen:0,maze:0,gate:0,guided:0});
    return true
   }))return visits(estate.retry());
   enter('fest')
  });
  if(done)option(n===3?'snow':n===0?'flower':'wagon',n===0?'Flower cart':'Ride again',n===0?'Invite a friend for a ride':rideName()+' · Pick a guest',passengers,!d.visitors);
  picnicTent.link();
  ribbonRides.link(()=>visits());
  wreaths.link(()=>visits());
  note(day?d.visitors+' / '+visitorLimit()+' visitors · +'+d.gate+' coins · '+d.seen+' / 3 activities':'Choose admission before opening. Expect '+visitorLimit()+' visitors · Up to '+fee*visitorLimit()+' coins.');
  if(!day){
   const r=row();[2,4,7].forEach(i=>btn(r,i+' coins',()=>{
    if(!r.isConnected||d.festival===farm.day)return;
    visits(estate.saveChange(()=>{d.fee=i;return true})?'':estate.retry())
   },fee===i))
  }
  note(done&&!canGuide()&&guided()<3?'Visit the grounds to welcome more guests.':guided()===3?'All three guests helped today!':'Finish all three stops for a gift. Guide three visitors the same day to win a ribbon.');
  if(!showPrize)ribbons()
 }
 function present(){
  const i=season(),item=[0,4,5,7][i];farm.goods[item]=(farm.goods[item]||0)+3;horizon.add(10);return 'Tour complete · +3 '+seeds[item].name
 }
 const models=[null,['Rowan',180,78,1],['Spruce',390,140,1.3],['Cedar',720,215,1.6]];
 const tier=()=>K.tractor?K.tractorTier||1:0;
 function dealer(msg=''){
  page('Copper Tools','tractor',room?.id==='tools'?()=>M.showroom():home,msg);
  option('tractor','Walk the lot','Inspect a tractor up close or drive a lap',()=>enter('lot'));
  const r=row();btn(r,'Used & auction',()=>auction());if(tier())btn(r,'Customize',()=>paint());
  for(let i=1;i<=3;i++){
   const [name,c,hp,fuel]=models[i];
   option('tractor',name+' · '+hp+' hp',fuel+'× fuel · '+(i*3)+' rows with matching tools · '+(i===tier()?'Owned':c+' coins'),()=>inspect(i))
  }
 }
 function equip(i){K.tractor=true;K.tractorTier=i;K.parked=false;estate.d.wear=0;estate.d.dirt=0;estate.d.fuel=100}
 function update(fn){return msg=>{M.repaint();fn(msg)}}
 function inspect(i,msg=''){
  const [name,price,hp]=models[i];
  page(name+' · '+hp+' hp','tractor',()=>dealer(),msg);
  option('tractor','Test drive','Try the handling between four flags',()=>enter('test',i));
  if(tier()>=i)return note(tier()===i?'Already in your fleet':'You already own a larger tractor.');
  const credit=tier()?Math.floor(models[tier()][1]*.6):0;
  pay('coin','Buy '+name,price-credit,'Trade credit '+credit+' · Attachments sold separately',()=>{equip(i)},update(dealer),M.zone?.job||M.zone?.trip?'Finish driving first':horizon.lock(i>=3?4:i>=2?3:1))
 }
 function auction(msg=''){
  page('Used machinery','build',()=>dealer(),msg);
  if(d.project){
   const {i,part}=d.project;
   note('Workshop · '+models[i][0]+' · '+part+' / 3');
   return pay('build',['Repair gearbox','Rebuild engine','Refinish cab'][part],12,'Restore this tractor',()=>{
    if(++d.project.part===3){
     if(tier()<i) equip(i);else farm.coins+=Math.floor(models[i][1]*.48);
     d.project=null;return 'Restoration complete!'
    }
   },update(auction),M.zone?.job||M.zone?.trip?'Finish driving first':'')
  }
  const i=Math.min(3,tier()+1),[name,c]=models[i];
  const need=horizon.lock(i>=3?4:i>=2?3:1);if(need)return note(need);
  if(tier()===3)return note('You own the largest tractor. Customize your Cedar in the showroom.');
  const raise=Math.max(10,Math.ceil(c*.04));
  const bid=Math.floor(.41*c)+raise*(d.bidDay===farm.day?d.bid:0);
  const reserve=Math.floor(c*(.44+brushSeed(farm.day*47)()*.16));
  note(name+' · Restoration takes 3 repairs at 12 coins each.');
  pay('tractor','Used '+name,Math.floor(c*.65),'Skip bidding · Restore in the workshop',()=>{d.project={i,part:0}},auction);
  pay('coin','Bid',bid,'Daily auction · Pay only when you win',()=>{
   if(bid>=reserve){d.project={i,part:0};d.bid=0}
   else{farm.coins+=bid;d.bid=d.bidDay===farm.day?d.bid+1:1;d.bidDay=farm.day}
   return d.project?'You won!':'A neighbour bid higher. Raise by '+raise+'?'
  },auction)
 }
 function paint(msg=''){
  page('Custom shop','build',()=>dealer(),msg);
  const r=row();
  for(const [name,c] of [['Berry',0xc53545],['Mint',0x16987e],['Sky',0x327ac1],['Gold',0xf2a82f]])btn(r,name,()=>{K.paint=c;saveFarm();M.repaint();paint(name+' fitted')},K.paint===c);
  for(const [key,title] of [['flash','Roof beacon'],['trim','Gold trim']])option('tractor',(K[key]?'Remove ':'Fit ')+title,'Included',()=>{K[key]=!K[key];saveFarm();M.repaint();paint()});
  option('tractor','Wheel upgrades','Flotation tyres and service',()=>steward.shop());
  option('tractor','See your tractor','Walk the lot',()=>enter('lot'))
 }
 // Feeding by hand replaces one automatic ration. Growth still happens at dawn.
 const crops=[[0,3,4],[3,3,5],[1,2,5],[4,2,6],[6,2,6]];
 const growing=()=>crops.find(([id])=>id===d.crop)||crops[0];
 const cropNames={0:'carrots',3:'radishes',1:'tomatoes',4:'strawberries',6:'cabbages'};
 const handFed=()=>d.handDay===farm.day;
 const canScatter=()=>(d.step>=2||!!h.pond)&&d.fish.length>0&&d.food>0&&!handFed();
 function scatter(){
  if(!canScatter())return false;
  d.food--;d.handDay=farm.day;saveFarm();
  if(!canSave){d.food++;delete d.handDay;return false}
  return true
 }
 function pond(msg=''){
  head('Fish farm','fish',msg);
  if(d.step<2)return option('build','Dig a spring pond','Buy Brookside and complete two jobs',()=>works());
  const n=d.fish.length,cap=d.air?8:4,adults=d.fish.filter(f=>f.age===3).length;
  option('fish','Visit the pond',n+' / '+cap+' fish · '+(!n?'Start with eggs':handFed()?'Fed for tonight':!d.food?'Out of feed':d.food+' rations · Tap the water'),()=>enter('pond'));
  const r=row();r.classList.add('wbRow');
  btn(r,'Stock',()=>eggs());btn(r,'Supplies',()=>supplies());btn(r,'Sell'+(adults?' ('+adults+')':''),()=>sell());
  if(!valleyWorks.active&&!classic.active&&!voyage)option('duck','Duckling patrol','Row out to guide the ducklings home',pondClub.ducks);
  const lunch=order();
  option('bistro','Willow Bistro',lunch.served?'Delivered · See tomorrow’s menu':(lunch.ready?'Ready · ':'')+lunch.name,()=>special());
  if(n&&!d.food&&!handFed())option('wheat','Get fish feed','Growth pauses when feed runs out',()=>supplies());
  if(d.step>=4){
   if(!d.house)pay('build','Aquaponic greenhouse',135,'Grow five crops using pond nutrients',()=>{d.house=true},pond);
   else{
    const [id,qty,cost]=growing();
    option(seeds[id].icon,'Greenhouse · '+seeds[id].name,d.credit+' stored · '+qty+' for '+cost+' nutrients',()=>greenhouse())
   }
  }else note('Level Brookside to unlock the greenhouse.');
  if(!n)return note('Tap Stock to hatch eggs. A single ration feeds the whole pond each night.');
  const ages=['Egg','Fry','Juvenile','Adult'],list=el(content,'wbStock');
  for(const f of d.fish){
   const cell=el(list,'wbFish'+(f.gold?' wbGold':''));
   const img=el(cell,'','','img');img.alt='';img.src=shoal.uri(fishArt[f.type],false);
   const copy=el(cell,'');el(copy,'',(f.gold?'★ ':'')+breeds[f.type],'strong');
   el(copy,'',ages[f.age]+(f.age===3?' · Ready':' · '+(3-f.age)+' more '+(f.age===2?'night':'nights')),'small')
  }
  note(handFed()?'Fed by hand · One extra nutrient at dawn.':d.handOnly?'Hand feeding is on. Tap the water each day.':'Feed by hand for an extra nutrient. Otherwise one ration is used automatically at dawn.');
  if(d.last)note('Last night · '+d.last)
 }
 function greenhouse(msg=''){
  if(!d.house)return pond();
  page('Greenhouse','sprout',()=>pond(),msg);
  const [id,qty,cost]=growing(),income=d.fish.length&&(handFed()||!d.handOnly&&d.food)?(d.filter?4:2)+Number(handFed()):0;
  const block=el(content,'wbMeter');
  el(block,'',d.credit+' stored · +'+income+' tonight','strong');
  const meter=el(block,'','', 'progress');meter.max=cost;meter.value=Math.min(cost,d.credit);meter.setAttribute('aria-label','Nutrients stored');
  const gap=Math.max(0,cost-d.credit-income);
  el(block,'',gap?'Need '+gap+' more for '+cropNames[id]:'Tomorrow · +'+qty+' '+cropNames[id],'span');
  if(d.lastCrop)note('Last harvest · '+d.lastCrop);
  note('Choose one crop. Fish supply nutrients overnight. Unused nutrients carry over.');
  const grid=el(content,'wbStock');
  for(const [i,n,c] of crops){
   const b=btn(grid,'',()=>{if(d.crop===i)return;d.crop=i;saveFarm();greenhouse()},id===i);
   b.classList.add('wbSeed');b.innerHTML=icon(seeds[i].icon);
   el(b,'',seeds[i].name,'strong');el(b,'',n+' for '+c+' nutrients','small')
  }
  option('drop','Pond supplies','Feed, aerator and biofilter',()=>supplies())
 }
 function eggs(msg=''){
  page('Hatchery','fish',()=>pond(),msg);
  const full=d.fish.length>=(d.air?8:4);
  breeds.forEach((name,type)=>{
   const pair=d.fish.filter(f=>f.age===3&&f.type===type);
   pay('fish','Stock '+name,9+type*2,'One egg · Three fed nights',()=>{d.fish.push({age:0,type})},eggs,full?'Pond full':'');
   if(pair.length>=2)pay('heart','Breed '+name,0,'Keep both parents · Chance of gold',()=>{
    const gold=Math.random()<(pair.some(f=>f.gold)?.34:.09);
    d.fish.push({age:0,type,gold});d.spawn=farm.day;return gold?'A golden egg!':'Egg laid'
   },eggs,full?'Pond full':d.spawn===farm.day?'One clutch per day':'')
  })
 }
 function supplies(msg=''){
  page('Pond supplies','drop',()=>pond(),msg);note(d.food+' rations · '+d.credit+' nutrients');
  option('fish',d.handOnly?'Feeding · By hand':'Feeding · Auto',d.handOnly?'Tap to restore automatic feeding':'Tap to feed by hand only',()=>{d.handOnly=!d.handOnly;saveFarm();supplies()});
  pay('coin','Buy 5 rations',15,'Five nights',()=>{d.food+=5},supplies);
  pay('wheat','Mill 4 rations',0,'1 wheat',()=>{soilCare.use(7,1);d.food+=4},supplies,soilCare.count(7)?'':'Need wheat');
  if(!d.air)pay('build','Aerator',100,'Increase pond capacity to 8',()=>{d.air=true},supplies);
  if(!d.filter)pay('drop','Biofilter',80,'Double nutrients from feed',()=>{d.filter=true},supplies)
 }
 // Use the same Bistro slot for a fish-only sale or a packed lunch.
 const menus=[
  ['Trout & carrot soup',0],['Bass with radish slaw',3],
  ['Carp & tomato stew',1],['Char & cabbage rolls',6]
 ];
 const fishArt=['trout','bass','carp','sockeye'];
 const marketPrice=f=>(25+f.type*5)*(f.gold?3:1);
 const stamps=()=>menus.map((_,i)=>!!d.specials?.[i]);
 function order(day=farm.day){
  const type=day%4,[name,crop]=menus[type];
  const fish=d.fish.find(f=>f.type===type&&f.age===3&&!f.gold);
  const reward=marketPrice({type})+24+seeds[crop].price*2+18;
  return {day,type,crop,fish,reward,name,ready:!!fish&&farm.goods[crop]>=2,served:d.table===day}
 }
 function special(msg=''){
  const o=order(),next=order(farm.day+1),list=stamps(),n=list.filter(Boolean).length;
  page('Willow Bistro','bistro',()=>pond(),msg);
  const card=el(content,'wbMeter');
  el(card,'','Today · '+o.name,'strong');
  el(card,'',o.served?'Order delivered!':o.reward+' coins + 2 reputation','span');
  if(!o.served){
   const grid=el(content,'wbStock');
   const fish=el(grid,'wbFish'),img=el(fish,'','','img');
   img.alt='';img.src=shoal.uri(fishArt[o.type]);
   el(fish,'',(o.fish?'✓ ':'')+'1 adult '+breeds[o.type],'strong');
   const veg=el(grid,'wbFish');veg.innerHTML=icon(seeds[o.crop].icon);
   const count=farm.goods[o.crop];
   el(veg,'',(count>=2?'✓ ':'')+Math.min(count,2)+' / 2 '+cropNames[o.crop],'strong');
   if(o.ready)option('basket','Pack lunch','Match the pictures to fill the order',()=>packing(o));
   else{
    if(!o.fish)option('fish','Find '+breeds[o.type],'Hatch an egg and feed for three nights',()=>eggs());
    if(count<2){
     if(d.house)option(seeds[o.crop].icon,'Grow '+cropNames[o.crop],'Choose a greenhouse crop',()=>greenhouse());
     else note('Grow '+cropNames[o.crop]+' in the garden or build a greenhouse.')
    }
   }
   note('One order per day. Lunch uses regular produce and keeps gold fish and graded crops safe.')
  }
  const stamp=el(content,'wbStamp');
  el(stamp,'',n===4?'★ All four flags fly at Brookside!':'Brookside flags · '+n+' / 4','strong');
  const row=el(stamp,'wbFlags');
  list.forEach((earned,i)=>el(row,earned?'earned':'',(earned?'✓ ':'')+breeds[i],'span'));
  el(stamp,'','Each new lunch recipe earns a flag.','small');
  note('Tomorrow · '+next.name);
  if(!o.served)option('coin','Fish buyers','Sell fish on their own instead',()=>sell())
 }
 function packing(o){
  page('Pack lunch','basket',()=>special());
  const tray=el(content,'wbMeter');
  el(tray,'',o.name,'strong');
  const hint=el(tray,'','Tap '+breeds[o.type]+' first.','span');
  hint.setAttribute('role','status');
  const places=el(content,'wbTray');
  const set=[o.type,-1-o.crop,-1-o.crop],slots=set.map(t=>{
   const slot=el(places,'');
   if(t>=0){const img=el(slot,'','','img');img.alt=breeds[t];img.src=shoal.uri(fishArt[t])}
   else slot.innerHTML=icon(seeds[-1-t].icon);
   return slot
  });
  const grid=el(content,'wbStock');
  let j=0;
  const label=t=>t>=0?breeds[t]:seeds[-1-t].name;
  function put(t){
   if(o.day!==farm.day||d.table===farm.day)return special();
   if(j===3)return;
   if(set[j]!==t){hint.textContent='Try '+label(set[j])+' next.';return}
   slots[j].className='packed';slots[j].textContent='✓';j++;
   if(j<3){hint.textContent='Add '+label(set[j])+'.';return}
   hint.textContent='Packed! Ready to deliver.';
   grid.remove();
   pay('bistro','Deliver lunch',0,o.reward+' coins + 2 reputation',()=>{
    const now=order();
    if(now.served||now.day!==o.day||!now.ready)return 'Check today’s order again.';
    d.fish.splice(d.fish.indexOf(now.fish),1);farm.goods[o.crop]-=2;
    farm.coins+=o.reward;farm.deliveries.rep+=2;d.table=farm.day;
    const fresh=!d.specials?.[o.type];(d.specials??={})[o.type]=true;
    return '+'+o.reward+' coins · +2 reputation'+(fresh?' · New flag!':'')
   },special)
  }
  const choices=[o.type,(o.type+1)%4,-1-o.crop,-1-menus[(o.type+1)%4][1]];
  for(let i=0;i<4;i++){
   const t=choices[(i+o.type)%4],b=btn(grid,'',()=>put(t));
   b.classList.add('wbSeed');
   if(t>=0){const img=el(b,'','','img');img.alt='';img.src=shoal.uri(fishArt[t])}
   else b.innerHTML=icon(seeds[-1-t].icon);
   el(b,'',label(t),'strong')
  }
  note('You keep your ingredients until you tap Deliver lunch.')
 }
 function sell(msg=''){
  page('Fish buyers','coin',()=>pond(),msg);
  const wanted=farm.day%4;
  if(d.table!==farm.day)option('bistro','Pack a lunch','Add two crops for more coins and reputation',()=>special());
  note((d.table===farm.day?'Bistro order delivered.':'Bistro special · '+breeds[wanted]+' · One order a day.')+' Market buys any adult. Gold pays triple.');
  const adults=d.fish.filter(f=>f.age===3);
  if(!adults.length)note('No adults yet.');
  for(const f of adults){
   const base=marketPrice(f);
   for(const b of f.type===wanted&&d.table!==farm.day?[true,false]:[false]){
    const price=b?base+24:base;
    pay('fish',(b?'Bistro':'Market')+' · '+(f.gold?'Gold ':'')+breeds[f.type],0,'Sell for '+price,()=>{
     d.fish.splice(d.fish.indexOf(f),1);farm.coins+=price;if(b)d.table=farm.day;return '+'+price+' coins'
    },sell)
   }
  }
 }
 function dawn(){
  if(d.day===farm.day)return;d.day=farm.day;
  d.run=0;
  if(d.robot&&!d.manual&&d.feed>0&&farm.feed!==farm.day)serve();
  if(d.cool&&d.fill)fill();
  if(d.pick&&d.next<=farm.day){
   const payment=d.tank*20;if(payment)d.bill=payment;farm.coins+=payment;d.tank=0;d.next=farm.day+d.pick
  }
  if(d.fish.length){
   const manual=d.handDay===farm.day-1;
   if(manual||d.food>0&&!d.handOnly){
    if(!manual)d.food--;
    d.fish.forEach(f=>f.age=Math.min(3,f.age+1));
    const gained=d.step>=2?(d.filter?4:2)+Number(manual):0;
    d.credit+=gained;d.last=(manual?'Hand fed':'Auto fed')+(gained?' · +'+gained+' nutrients':' · Fish growing')
   }else d.last='Growth paused · '+(d.food?'Feed by hand':'Add feed')
  }
  const [id,qty,cost]=growing();
  if(d.house&&d.credit>=cost){
   d.credit-=cost;farm.goods[id]=(farm.goods[id]||0)+qty;d.grown=(d.grown||0)+qty;
   d.lastCrop=qty+' '+cropNames[id]+' on day '+farm.day
  }
  angling.settle()
 }
 return {d,hub,home,outlook,waterPlan,checklist,growing,greenhouse,handFed,canScatter,scatter,works,stock,feed,irrigation,drip,bonus,visits,rideName,ribbons,visitorLimit,canGuide,request,helpGuest,directions,dealer,inspect,pond,dawn,supply,jobs,build,barns,serve,fest,present,models,breeds,marketPrice}
})();
