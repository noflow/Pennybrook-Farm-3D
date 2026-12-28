'use strict';
const guidebook=(()=>{
 const p=play.prefs;
 const done=p.learned??={};
 const tip=document.createElement('button');
 tip.id='lessonTip';tip.hidden=true;$('#hud').append(tip);
 const plot=i=>{closePanel();if(room)leaveRoom();travel(plots[i],true)};
 const market=()=>{
  closePanel();if(room?.id==='produce')return marketPanel();
  if(room)leaveRoom();travel({...doors.produce,homeTask:{lesson:true}},true)
 };
 const steps=[['plant','Plant a seed','sprout'],['water','Water a crop','can'],['pick','Pick a ripe crop','basket'],['sell','Sell at the market','coin'],['tractor','Buy your tractor','tractor']];
 const enabled=()=>chapter()===9&&(p.guide??(play.mode()===0&&farm.beginning?.step!==9));
 function progress(){
  if(farm.machinery.tractor)done.tractor=true;
  if(farm.beds.some(Boolean))done.plant=true;
  if(farm.beds.some(b=>b&&(b.age||b.wet)))done.water=true;
  if(farm.harvest)done.pick=true;
  if(done.pick&&farm.harvest){done.plant=true;done.water=true}
 }
 function event(id){done[id]=true}
 function next(){
  progress();
  const fruit=farm.beds.findIndex(ready),dryId=farm.beds.findIndex(dry),empty=farm.beds.indexOf(null);
  const care=farm.beds.findIndex((b,i)=>b&&(b.stress||soilCare.weeds(i)));
  if(done.pick&&!done.sell&&silos.basket())return ['sell','Sell your harvest','I’ll take you to Harvest Market. Choose what to sell.',market];
  if(done.sell&&farm.machinery.tractor)return ['finish','You did it!','Your tractor is at Broad Acres. Get a plow for 25 coins to work your first field.',()=>{p.graduated=true;p.guide=false;saveFarm();machinery.visit()}];
  if(done.sell&&farm.coins>=180)return ['tractor','Buy the Rowan tractor','You saved 180 coins! Choose the Rowan at Copper Tools, then confirm.',machinery.dealer];
  if(fruit!==-1&&!soilCare.weeds(fruit))return ['pick','Pick your '+seeds[farm.beds[fruit].id].name,'Your crop is ready. Let’s put it in your bag.',()=>plot(fruit)];
  if(care!==-1)return ['care','Help plot '+(care+1),'Pull weeds or tend your plant so it can grow.',()=>plot(care)];
  if(dryId!==-1)return farm.water?['water','Water plot '+(dryId+1),'Give each dry plant one drink every day.',()=>plot(dryId)]:['water','Fill your can','Walk to the river and wait for the scoop.',()=>goTo('water')];
  if(done.pick&&silos.basket())return ['sell','Sell your harvest','Keep saving for the tractor. You have '+farm.coins+' of 180 coins.',market];
  if(farm.beds.some(Boolean))return ['sleep','Sleep to grow crops','Your plants have water. You can plant more or go to bed. Check them again tomorrow.',()=>homeTrip('bed')];
  if(!farm.stock.some((n,i)=>n&&availableSeed(i))&&!husbandry.gift())return ['plant','Visit Clover Seeds','Buy seeds for your next harvest.',()=>goTo('seeds')];
  return ['plant','Plant a seed',done.sell?'Grow and sell more crops. You have '+farm.coins+' of 180 coins.':'Choose a seed. A carrot grows in three watered nights.',()=>plot(Math.max(0,empty))]
 }
 function mark(el,key){
  if(enabled()&&!el.disabled&&next()[0]===key){
   el.classList.add('lessonPick');
   if(key!=='plant')requestAnimationFrame(()=>{if(el.isConnected)el.scrollIntoView({block:'nearest'})})
  }
 }
 function start(){p.guide=true;saveFarm();lesson()}
 function lesson(){
  if(chapter()<9)return growing.path();
  const [id,title,msg,go]=next();
  dialog('Grandma’s lessons','talk','dayBook');
  note(msg);
  const b=option(steps.find(s=>s[0]===id)?.[2]||'star',title,'Tap here to go',()=>{p.guide=true;saveFarm();closePanel();go()});b.classList.add('lessonPick');
  const list=document.createElement('div');list.className='stepList';content.append(list);
  for(const [k,name,ic] of steps){
   const row=document.createElement('div');row.innerHTML=icon(ic)+name+'<b>'+(done[k]?'✓':'○')+'</b>';row.classList.toggle('completed',!!done[k]);list.append(row)
  }
  if(enabled())option('exit','Hide lesson hints','Continue later from My day',()=>{p.guide=false;saveFarm();closePanel()});
  else option('talk','Show hints','Highlight the next step',()=>{p.guide=true;saveFarm();closePanel()});
  option('orders','My day','Check your other chores',planner)
 }
 let last=-1,shown='';
 function hide(){tip.hidden=true}
 function update(){
  if(!enabled()||route.length||work||voyage||doorMotion||studio||moveSpeed>.3||panel.open)return hide();
  if(!tip.hidden&&clock-last<.4)return;
  const [key,title]=next();last=clock;
  if(key==='finish'&&p.graduated)return hide();
  if(shown!==title){tip.innerHTML=icon('talk')+'<span>'+title+'</span>'+icon('next');shown=title}
  tip.hidden=false
 }
 tip.onclick=()=>{const [key,,,go]=next();if(key==='finish'){p.graduated=true;lesson()}else go()};
 function links(){
  option('orders','My day','Your chores, deliveries and lessons',planner);
  option('menu','System','Difficulty, controls and backups',play.open)
 }
 function morning(news,expired){
  if(chapter()<9)return growing.morning(news,p.plan!==false);
  if(p.plan!==false)planner([news,expired?expired+' expired orders · packed goods returned':''].filter(Boolean).join(' · '))
 }
 function planner(msg=''){
  if(chapter()<9)return growing.day(msg);
  dialog('My day','orders','dayBook');
  if(simpleUI.on)simpleUI.returnTo(simpleUI.menu);
  note(dateOf(farm.day)+' · '+estate.climate(farm.day)+' · '+farm.coins+' coins');
  if(msg)note(msg);
  if(farm.beginning?.step===9)option('star','Farm scrapbook','Nine stickers from your first farm',growing.scrapbook);
  if(memoryQuilt.ready())memoryQuilt.link();
  villagePost.link(()=>planner(),true);
  skyWatch.entry(()=>planner());
  valleyRail.link(()=>planner());
  if(farmSign.name())farmSign.link();
  if(enabled()&&!p.graduated)option('talk','Grandma · '+next()[1],'See my next lesson',lesson).classList.add('lessonPick');
  fieldDesk.today();waters.checklist();angling.pinned(()=>planner());let chores=0;
  for(const [name,ic,test] of [['Tend','heart',(b,i)=>b&&(b.stress||soilCare.weeds(i))],['Harvest','basket',ready],['Water','can',dry]]){
   const pending=machinery.ownedFields().map(f=>[f,f.ids.filter(i=>test(machinery.plantAt(i),i))]).filter(x=>x[1].length);
   if(!pending.length)continue;
   const [f,ids]=pending[0],i=ids[0],count=pending.reduce((n,x)=>n+x[1].length,0);chores++;
   const refill=name==='Water'&&!farm.water;
   option(ic,name+' · '+count+(count===1?' plot':' plots'),refill?'Refill at the river':f.name+(pending.length>1?' and '+(pending.length-1)+' more fields':''),()=>{
    if(refill)return goTo('water');
    if(name==='Tend'&&machinery.plantAt(i).stress)return estate.crops(f);
    if(i<farm.beds.length)return plot(i);
    if(name==='Tend')return soilCare.inspect(i);
    if(name!=='Harvest')return estate.crops(f);
    machinery.goField(f)
   })
  }
  const feed=farm.feed!==farm.day,water=!ranch.watered(),animals=ranch.adults().filter(id=>farm.pals[id].collected!==farm.day);
  if(feed||water||animals.length){
   chores++;option('cow',feed&&water?'Feed and water animals':feed?'Feed animals':water?'Fill water troughs':'Collect animal products',ranch.choreText()+' · Sunny Barn',()=>goTo('barn'))
  }
  const friends=ranch.ids(),needs=friends.filter(id=>!farmlife.healthy(id));
  if(needs.length){
   chores++;
   const first=needs[0];
   option('heart','Help '+farm.pals[first].name,farmlife.tip(first)+(needs.length>1?' · '+(needs.length-1)+' more need care':''),()=>farmlife.visit(first))
  }
  if(husbandry.millReady()){chores++;option('mill','Collect farm goods','Visit the windmill',()=>goTo('mill'))}
  if(!chores)note('✓ Crops and animals are all caught up!');
  if(farm.deliveries.active.length)deliveries.plan();else note('✓ No deliveries due.');
  if(farm.beds.some(Boolean))option('sprout','Grow a giant','Give a vegetable extra care for the fair',fairgrounds.garden);
  if(farm.day%7===0)option('star','Last day of the county cup','Walk to the fair in town',()=>goTo('showTent'));
  if(!enabled()||p.graduated)option('talk','Grandma’s lessons','Pick up where you left off',lesson);
  option('moon','Go to bed','Walk to your farmhouse bed',()=>homeTrip('bed'))
 }
 return {start,lesson,update,event,hide,links,planner,mark,morning}
})();
