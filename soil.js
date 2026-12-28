'use strict';
// Each strip shares its permanent plot IDs with Broad Acres.
const soilCare=(()=>{
 const data=farm.soil??={plots:{},compost:2,manure:0,fertilizer:0,swept:0,batch:null,gold:0};
 const names=['Regular','Silver','Gold'],prices=[0,4,9];
 const graded=(id,g)=>names[g]+' '+seeds[id].name;
 const artwork=(id,g)=>g?'soilGrade'+id+'_'+g:seeds[id].icon;
 const bed=i=>machinery.plantAt(i);
 const groups=()=>machinery.ownedFields();
 const allIds=()=>groups().flatMap(f=>f.ids);
 const state=i=>data.plots[i]??={n:50,weed:false};
 const level=n=>n>=85?2:n>=60?1:0;
 const tier=i=>level(state(i).n);
 const gradeAt=(n,weed)=>Math.max(0,level(n)-Number(!!weed));
 const grade=i=>gradeAt(state(i).n,state(i).weed);
 const quality=i=>names[gradeAt(data.plots[i]?.n??50,data.plots[i]?.weed)];
 const weeds=i=>state(i).weed;
 const fertile=i=>state(i).n>=85;
 const canFeed=i=>bed(i)!==undefined&&!ready(bed(i))&&!fertile(i);
 const kind=k=>k==='compost'?'Compost':'Fertilizer';
 const stock=k=>data[k];
 const binReady=()=>data.batch&&data.batch.day<=farm.day;
 const sweepCount=()=>farm.feed===farm.day&&data.swept!==farm.day?ranch.adults().length:0;
 const cropGrade=(id,g)=>g?graded(id,g):seeds[id].name;
 // Keep regular crops in their original slots. The market already handles
 // individual crate stacks, and the pantry keeps their names during transfer.
 function stacks(id,stored=false){
  const bin=stored?farm.pantry:farm.crate;
  return [0,1,2].map(g=>[g||stored?bin:farm.goods,g||stored?cropGrade(id,g):id,cropGrade(id,g)])
 }
 function count(id,stored=false){
  return stacks(id,stored).reduce((n,[b,k])=>n+(b[k]||0),0)
 }
 function use(id,n=1,stored=false,move=false){
  if(n>count(id,stored))return false;
  for(const [b,k,key] of stacks(id,stored)){
   if(!n)break;
   const take=Math.min(b[k]||0,n);if(!take)continue;
   b[k]-=take;n-=take;
   if(move){
    const dest=stored?(key===seeds[id].name?farm.goods:farm.crate):farm.pantry;
    const slot=dest===farm.goods?id:key;
    dest[slot]=(dest[slot]||0)+take
   }
  }
  return true
 }
 for(let id=0;id<seeds.length;id++)for(let g of [1,2]){
  const coin=g===1?'#b7def4':'#ffcb3e';
  art[artwork(id,g)]='<g transform="scale(.86)">'+art[seeds[id].icon]+'</g><path fill="'+coin+'" stroke-width="1.5" d="m23 13 3 5 6 1-4 5 1 6-6-3-5 3 1-6-4-5 6-1Z"/>';
  extras[graded(id,g)]={icon:artwork(id,g),price:seeds[id].price+prices[g]}
 }
 const sameFamily=(last,id)=>last!=null&&husbandry.family[last]===husbandry.family[id];
 const planted=(n,last,id)=>Math.min(100,n+(last!=null&&!sameFamily(last,id)?15:0));
 const picked=(n,last,id)=>clamp(n-(sameFamily(last,id)?25:15)+([8,12].includes(id)?15:0),0,100);
 // Preview without creating plot state, applying mulch or consuming seeds.
 function preview(i,id){
  const s=data.plots[i],before=s?.n??50,n=planted(before+(s?farmworks.strawGain(i):0),s?.last,id);
  const g=gradeAt(n,s?.weed);
  return {before,n,after:picked(n,s?.last,id),grade:g,quality:names[g],rotate:Number(husbandry.bonus(i,id))}
 }
 function sow(i,id){
  const s=state(i);s.cleared=false;s.n=planted(s.n,s.last,id)
 }
 function harvest(i,id,amount,fleet){
  const s=state(i),g=grade(i);
  s.n=picked(s.n,s.last,id);
  s.last=id;s.weed=false;s.cleared=false;
  const loaded=fleet?fleet.store(id,g,amount):0;
  const carry=amount-loaded;
  if(carry){
   if(g)pack(graded(id,g),carry);else farm.goods[id]+=carry
  }
  if(g===2)data.gold+=amount;
  return {loaded,quality:names[g],art:artwork(id,g)}
 }
 function overnight(){
  for(const i of allIds()){
   const s=state(i),b=bed(i);
   if(!b){
    const before=tier(i);
    if(s.n<65)s.n=Math.min(65,s.n+5);
    if(tier(i)!==before&&plotsAtHome(i))drawBed(i);
    continue
   }
   // No reroll on reload. A cleared bed stays clear until harvest.
   if(!s.cleared&&!ready(b)&&(farm.day*7+i*5+b.id*3+5)%17===0)s.weed=true
  }
 }
 function feed(i,k){
  if(!['compost','fertilizer'].includes(k)||!canFeed(i)||!(data[k]>0))return false;
  data[k]--;state(i).n=Math.min(100,state(i).n+40);return true
 }
 const moisture=b=>!b?(wetDay(farm.day)?'Moist':'Dry'):ready(b)?'Ripe':b.wet?'Watered':'Dry';
 function decorate(p,i,long=false){
  const x=long?.72:.467,z=long?1.86:.492;
  if(weeds(i))for(const side of [-1,1]){
   const w=group(p,side*x,.18,z*side);w.scale.setScalar(long?1.52:1);
   for(let l=0;l<7;l++){
    const sprig=group(w);sprig.rotation.y=l*tau/7;
    const leaf=gem(sprig,l%2?0x86ab21:0x4e8428,0,.096,.101,.086,.327,.094);
    leaf.rotation.x=.86
   }
   rod(w,0x528133,[0,0,0],[0,.337,0],.016,5);
   for(let j=0;j<5;j++)gem(w,0xc687fc,.063*Math.sin(j*tau/5),.342,.063*Math.cos(j*tau/5),.095,.083,.096);
   oval(w,0xffd83e,0,.379,0,.083)
  }
  if(state(i).n>=60){
   const g=fertile(i)?0xffc339:0xc9e4f0;
   for(let j=0;j<6;j++)gem(p,g,Math.sin(j*7+.7)*x,.201,Math.cos(j*4)*z,.067,.047,.062);
   const a=group(p,-x,.17,z);if(long)a.scale.setScalar(1.55);
   tube(a,0x935930,0,.137,0,.02,.027,.272,5);
   box(a,0x804d2e,0,.281,0,.247,.171,.05);
   box(a,g,0,.287,0,.214,.133,.061);
   for(let d of [-1,1])gem(a,0x287849,d*.029,.288,.036,.067,.104,.025).rotation.z=-d*.65
  }
 }
 Object.assign(art,{
  earth:'<path fill="#ae6a40" d="M2 17h28l-4 12H6Z"/><path fill="#94bb45" d="M2 17q6-6 14-2 6-4 14 2l-1 3H3Z"/><path fill="#67bb54" d="M15 13Q5 15 5 5q12 0 10 8m1-3Q16 1 27 2q-1 10-11 8"/><path d="M16 17V9"/><path stroke="#efb879" d="M7 23h4m6 2h5"/>',
  compost:'<path fill="#60382a" d="M3 14Q4 4 12 7q5-7 10 1 7-1 7 6"/><path fill="#60ac45" d="M14 10Q8 2 3 4q2 9 11 6M17 9q1-8 11-7-2 9-11 7"/><path fill="#df9852" d="M3 12h26l-2 17H5Z"/><path d="M4 18h24M5 24h22"/><path fill="#ffe6a4" d="M6 11h3v19H6zm17 0h3v19h-3z"/>',
  manure:'<path fill="#9b5938" d="M5 26q-5-4 1-8-1-6 6-6 1-7 8-7-1 4 4 7 5 2 3 7 6 6-1 8H5Z"/><path stroke="#efac58" d="m10 21 3 1m6-7 2 2m-1 5 3-1"/><path stroke="#47813c" d="m8 13-4-6m19 5 5-6"/>',
  fertilizer:'<path fill="#ffcb55" d="M9 3h14l-3 6q9 6 8 18-11 5-24 0Q4 15 12 9Z"/><path fill="#26867b" d="m6 15 20-1 2 10H4Z"/><path d="M10 9h12"/><path stroke="#f8ffc9" d="M15 22q0-6 6-5-1 5-6 4l-3-3"/>',
  weed:'<path fill="#83bd43" d="M15 23Q5 22 3 12q9 0 12 11m2-2q2-10 12-9-2 11-12 9"/><path d="M16 9v15m-5 5 5-6 5 6m-5-6v7"/><path fill="#c496fb" d="M11 8q-4-6 4-5 5-5 6 2 6 7-3 6-6 5-7-3Z"/><circle cx="16" cy="7" r="2.8" fill="#ffe853"/>',
  spreader:'<path fill="#34979e" d="M3 5h26l-6 14H9Z"/><path fill="#ffbf45" d="M2 4h28v5H2ZM12 18h8v4h-8z"/><path d="M4 22h24"/><path stroke="#956332" stroke-width="3" d="m6 26-2 2m12-2v3m10-3 2 2"/>'
 });
 function elm(parent,tag,cls,html){
  const e=document.createElement(tag);e.className=cls;e.innerHTML=html;parent.append(e);return e
 }
 function btn(parent,cls,html,fn,locked=false){
  const b=elm(parent,'button',cls,html);b.disabled=locked;
  b.onclick=()=>{if(b.isConnected&&!b.disabled&&panel.open)fn()};return b
 }
 const hint=message=>elm(content,'div','scHint',message).setAttribute('role','status');
 function commit(change,done){
  const before=JSON.stringify(data),coins=farm.coins;
  change();saveFarm();
  if(!canSave){
   Object.assign(data,JSON.parse(before));farm.coins=coins;
   hint('Couldn’t save that change. Try again when storage is available.');return
  }
  done()
 }
 function openSeeds(){
  if(machinery.active)machinery.leave();
  goTo('seeds')
 }
 const canSweep=()=>sweepCount()+' to collect';
 const binText=()=>data.batch?binReady()?data.batch.qty+' compost ready!':'Ready '+dateOf(data.batch.day):
  data.manure?data.manure+' manure to mix':sweepCount()?canSweep()+' from the barn':data.swept===farm.day?'Stalls clean today':'Feed the herd for manure';
 const compostLink=()=>option('compost','Compost bin',binText()+' · '+data.compost+' compost in store',()=>bin());
 function buyLink(bulk){
  option('fertilizer','Buy fertilizer','3 coins per plot · '+data.fertilizer+' in store',()=>{
   if(room?.id!=='seeds')return openSeeds();
   dialog('Fertilizer','fertilizer','farmBook soilBook');
   note('One portion adds 40 nutrients to a plot. Use it before harvest, by hand or with the spreader.');
   for(const n of [...new Set([1,6,12,24,...groups().map(f=>f.count)])].sort((a,b)=>a-b))option('fertilizer',n+(n===1?' portion':' portions')+' · '+n*3+' coins',farm.coins+' coins in your bag',()=>{
    if(room?.id!=='seeds'||farm.coins<n*3)return;
    commit(()=>{farm.coins-=n*3;data.fertilizer+=n},()=>supplyPanel('Bought '+n+' fertilizer · '+data.fertilizer+' in store',bulk))
   },farm.coins<n*3);
   option('earth','Soil health','Use supplies on your plots',()=>book());
   option('sprout','Back to seeds','',()=>supplyPanel('',bulk))
  })
 }
 function bin(msg=''){
  dialog('Compost bin','compost','farmBook soilBook');
  const j=data.batch,ready=binReady(),available=sweepCount();
  const label=ready?'Ready to spread':j?'Breaking down':'Sunny Barn';
  const desc=ready?j.qty+' compost waiting for you':j?'Sleep once to finish your batch.':'Turn manure into plant food overnight.';
  elm(content,'div','scHeap'+(ready?' done':j?' working':''),icon('compost')+'<div><b>'+label+'</b><small>'+desc+'</small></div>');
  if(msg)hint(msg);
  elm(content,'div','scStocks',icon('manure')+'<strong>'+data.manure+' manure</strong>'+icon('compost')+'<strong>'+data.compost+' compost</strong>');
  if(ready)btn(content,'grainBtn gold','Collect '+j.qty+' compost',()=>commit(()=>{data.compost+=j.qty;data.batch=null},()=>bin('Compost collected! Feed your plots in Soil health.')));
  if(available)btn(content,'grainBtn',icon('manure')+'Collect '+available+' manure',()=>commit(()=>{data.manure+=available;data.swept=farm.day},()=>bin('Clean stalls! You can collect again after feeding tomorrow.')));
  else if(farm.feed!==farm.day&&data.swept!==farm.day)option('cow','Feed the herd','Fill the feeders, then return to the bin',()=>ranch.book('care'));
  else note('The stalls are clean. Feed the herd again tomorrow.');
  const qty=Math.min(data.manure,12);
  if(!j&&qty)btn(content,'grainBtn',icon('compost')+'Start batch · '+qty+' manure',()=>commit(()=>{
   data.manure-=qty;data.batch={qty,day:farm.day+1}
  },()=>bin('Mixing '+qty+' portions. Check back after bedtime.')));
  if(j&&!ready)note(j.qty+' manure → '+j.qty+' compost · Ready '+dateOf(j.day)+' at 7 AM');
  note('Each fed adult gives one scoop a day. The bin takes up to 12 scoops per night. One scoop makes one portion.');
  option('earth','Soil health','Feed a plot or pull weeds',()=>book());
  if(!machinery.active)option('barn','Visit Sunny Barn','Find the wooden bin by the barn',()=>machinery.visit('barn'))
 }
 function fieldFor(i){return groups().find(f=>f.ids.includes(i))}
 const summary=()=>{
  const list=allIds(),w=list.filter(weeds).length;
  return (w?w+' weedy · ':'')+(binReady()?data.batch.qty+' compost ready':data.compost+' compost · '+data.fertilizer+' fertilizer')
 };
 function link(){option('earth','Soil health',summary(),()=>book()).classList.add('acresLink')}
 function seedLink(i){
  const s=state(i);
  option('earth','Inspect soil · '+s.n+'/100',names[grade(i)]+' soil · '+(fertile(i)?'Rich and ready':'Add compost or fertilizer'),()=>inspect(i,true))
 }
 function meter(n){return '<i class="scBar"><i style="width:'+n+'%"></i></i>'}
 const flag=i=>weeds(i)?'Weeds':names[grade(i)];
 function book(f=groups()[0],msg='',lane=0){
  dialog('Soil health','earth','farmBook soilBook');
  const fs=groups(),ids=f.ids,av=Math.round(ids.reduce((n,i)=>n+state(i).n,0)/ids.length);
  const row=elm(content,'div','scHead',icon('earth')+'<div><strong>'+f.name+'</strong><small>Average nutrients · '+av+'/100</small>'+meter(av)+'</div>');
  option('drop','Field care',estate.condition(f),()=>estate.crops(f));
  btn(row,'scInfo','?',()=>guide(f)).setAttribute('aria-label','Soil guide');
  if(fs.length>1){
   const nav=elm(content,'div','scTabs','');
   for(const t of fs)btn(nav,t===f?'chosen':'',t.name,()=>book(t)).setAttribute('aria-pressed',String(t===f))
  }
  if(msg)hint(msg);
  elm(content,'div','scStocks',icon('compost')+'<strong>'+data.compost+' compost</strong>'+icon('fertilizer')+'<strong>'+data.fertilizer+' fertilizer</strong>');
  const passes=elm(content,'div','scTabs scPasses','');
  for(let l=0;l<f.passes;l++)btn(passes,l===lane?'chosen':'','Strip '+(l+1),()=>book(f,'',l)).setAttribute('aria-pressed',String(l===lane));
  const grid=elm(content,'div','scGrid','');
  for(const i of machinery.strip(f,lane).reverse()){
   const b=bed(i),s=state(i),name=b?seeds[b.id].name:machinery.tilled(i)?'Plowed':'Empty';
   const tile=btn(grid,'scTile g'+grade(i)+(weeds(i)?' scWeeds':''),'<span><b>#'+(i+1)+'</b>'+icon(weeds(i)?'weed':b?artwork(b.id,grade(i)):'earth')+'</span><strong>'+name+'</strong><small>'+moisture(b)+' · '+s.n+'</small>'+meter(s.n)+'<em>'+flag(i)+'</em>',()=>inspect(i));
   tile.dataset.soil=i;tile.setAttribute('aria-label','Inspect plot '+(i+1)+', '+name+', '+moisture(b)+', '+s.n+' nutrients, '+flag(i))
  }
  note('Tap a plot to inspect it. Silver starts at 60. Gold starts at 85 and gives one extra crop.');
  compostLink();
  option('fertilizer','Clover Seeds','Buy fertilizer · 3 coins per portion',openSeeds);
  option('earth','Soil guide','Nutrients, rotation, weeds and quality',()=>guide(f));
  if(machinery.active)option('tractor','Return to Broad Acres','',closePanel);
  else option('sprout','Crop fields','Plant, water and harvest',()=>fieldPanel())
 }
 function inspect(i,seed=false,msg=''){
  const s=state(i),b=bed(i),g=grade(i),f=fieldFor(i);
  const name=b?seedKeepers.name(b):machinery.tilled(i)?'Plowed soil':'Empty soil';
  dialog('Plot '+(i+1),'earth','farmBook soilBook');
  const back=()=>book(f,'',machinery.laneOf(i)),again=m=>{if(plotsAtHome(i))drawBed(i);machinery.soilChanged(i);inspect(i,seed,m)};
  elm(content,'div','scHead',icon(b?artwork(b.id,g):'earth')+'<div><strong>'+name+'</strong><small>'+f.name+' · '+moisture(b)+(b&&!ready(b)?' · '+b.age+'/'+husbandry.nights(b.id,!!b.early)+' nights':'')+'</small></div>');
  if(msg)hint(msg);
  if(b&&!ready(b)){
   const left=husbandry.nights(b.id,!!b.early)-b.age;
   note(left+' watered '+(left===1?'night':'nights')+' to harvest'+(husbandry.bonus(i,b.id)?' · Rotation +1':''))
  }
  if(plotsAtHome(i))seedKeepers.care(i,again);
  if(b)option('sprout','See growth','Turn the plant and preview harvest',()=>{
   const home=()=>inspect(i,seed);
   dialog(name,seeds[b.id].icon,'farmBook seedStudy');simpleUI.returnTo(home);
   cropView.attach(b.id,b);
   const left=husbandry.nights(b.id,!!b.early)-b.age;
   note(ready(b)?'Ripe · Ready to pick!':left+' watered '+(left===1?'night':'nights')+' left · '+(b.stress?'Treat '+b.stress+' first.':b.wet?'Watered today.':'Water today to keep growing.'));
   btn(content,'grainBtn','Back to plot '+(i+1),home)
  });
  const gradeText=b?silos.price(b.id,g)+' coins today':g?'+'+prices[g]+' coins each':'Base price';
  elm(content,'div','scCard g'+g,'<strong>Nutrients <b>'+s.n+' / 100</b></strong>'+meter(s.n)+'<strong>'+names[g]+' <b>'+gradeText+'</b></strong><small>'+(g===2?'Extra crop at harvest!':s.weed?'Clear the weeds for your best yield.':s.n<60?'Reach 60 for silver, 85 for gold.':'Reach 85 for an extra crop.')+'</small>');
  if(s.weed)btn(content,'grainBtn gold',icon('weed')+'Pull weeds',()=>commit(()=>clear(i),()=>again('All clear! This plot will stay weed-free until harvest.')));
  if(b&&ready(b))note('Ready to pick. Feed the soil after harvesting.');
  else if(fertile(i))note('This plot has enough nutrients for gold.');
  else for(const k of ['compost','fertilizer']){
   const n=stock(k);
   if(n)option(k,'Use '+kind(k).toLowerCase()+' · '+n+' left','1 portion · '+s.n+' → '+Math.min(100,s.n+40)+' nutrients',()=>{
    if(!canFeed(i)||!stock(k))return;
    commit(()=>feed(i,k),()=>again(kind(k)+' added!'))
   })
  }
  if(!b&&s.last!=null)note('Last crop · '+seeds[s.last].name+'. Choose a different family for 15 extra nutrients.');
  if(!machinery.active&&plotsAtHome(i)){
   const label=!b?'Choose a seed':ready(b)?'Harvest':'Water';
   if(!s.weed&&(!b||dry(b)||ready(b)))btn(content,'grainBtn',label,()=>{
    if(seed&&!b)return seedPanel(i);
    closePanel();if(voyage)endVoyage();if(room)leaveRoom();travel(plots[i],true)
   })
  }
  btn(content,'scBack',icon('earth')+'All plots',back);
  compostLink();
  option('fertilizer','Clover Seeds','Buy fertilizer · 3 coins per portion',openSeeds);
  option('earth','Soil guide','How to grow gold crops',()=>guide(f))
 }
 function guide(f){
  dialog('Soil guide','earth','farmBook soilBook');
  for(const [pic,title,txt] of [
   ['earth','A healthy harvest','Water and sleep to grow. At 60 nutrients silver crops sell for 4 extra coins each. At 85 gold crops earn 9 extra coins each and you pick one more. You always get at least one crop.'],
   ['sprout','Give soil a rest','A harvest uses 15 nutrients, or 25 if you repeat the same family. Peas put 15 back. Empty plots regain 5 each night up to 65.'],
   ['wheat','Switch families','Plant a different family for 15 nutrients. Try carrots, peas, then wheat. You still get the extra crop for rotating all three.'],
   ['compost','Feed your soil','Feed the herd and collect manure at the compost bin. Start a batch, sleep and collect. Compost and shop fertilizer add 40 per portion to bare or growing plots below 85.'],
   ['weed','Watch for purple weeds','Weeds lower the grade by one step. Pull them for free, even on a ripe crop. They never kill plants.'],
   ['spreader','Cover a field','Buy the spreader at Copper Tools. Choose compost or fertilizer in Broad Acres. It skips rich and ripe plots.'],
   ['orders','Gold orders','Grow a gold crop to unlock special orders. On day 3 of each season, look for a chef’s request worth 20 extra coins and 2 extra reputation.']
  ])elm(content,'div','scHelp',icon(pic)+'<div><strong>'+title+'</strong><small>'+txt+'</small></div>');
  btn(content,'scBack','Back to soil health',()=>book(f))
 }
 const plotsAtHome=i=>i<farm.beds.length;
 function clear(i){const s=state(i);s.weed=false;s.cleared=true}
 function pull(i){
  clear(i);saveFarm();
  drawBed(i);perform(plots[i],'plant');celebrate(plots[i],.83,'weed');
  tell('Weeds pulled! · '+names[grade(i)]+' crop · Tap again to '+(ready(bed(i))?'harvest':dry(bed(i))?'water':'inspect'),'weed')
 }
 function premium(){return data.gold>0}
 return {prices,tier,grade,quality,preview,sow,harvest,overnight,canFeed,feed,stock,kind,bin,binReady,weeds,pull,decorate,book,inspect,seedLink,link,compostLink,buyLink,summary,stacks,count,use,premium}
})();
