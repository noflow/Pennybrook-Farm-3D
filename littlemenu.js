'use strict';
// Four big possibilities at a time. Navigation never invents copies of
// transactions, inventories, map pins or quests. The game still owns those.
const littleMenu=(()=>{
 Object.assign(art,{
  turnBack:'<path fill="#5ebbaa" d="M13 4L2 14l11 10v-6c8-1 13 2 16 10 1-12-5-19-16-18Z"/>',
  playSwing:'<path d="M3 29L8 5l5 24M19 29l5-24 5 24" fill="none" stroke-width="3"/><path fill="#ffbf43" d="M4 3H28V7H4Z"/><path d="M12 8v12M21 8v12"/><rect fill="#4abee1" x="9" y="19" width="15" height="5" rx="2"/>',
  clues:'<path d="M2 8L12 4L21 7L30 3V25L21 29L12 25L2 29Z" fill="#ffe9a1"/><path d="M3 11l9-4 8 3-4 4-6-2-7 4Z" fill="#92bf55" stroke="none"/><path d="M6 22Q9 15 16 19T24 14" stroke-dasharray="2 3"/><path d="M20 9l7 6M20 15l7-6" stroke="#c24628" stroke-width="3"/>'
 });
 const active=()=>simpleUI.on&&!voyage;
 const el=(parent,tag,cls,words)=>{
  const e=document.createElement(tag);e.className=cls;
  if(words!=null)e.textContent=words;
  parent.append(e);return e
 };
 function button(p,cls,art,label,fn){
  const b=el(p,'button',cls);b.type='button';
  if(art)b.innerHTML=icon(art);
  if(art==='next')b.classList.add('pbArrow');
  el(b,'span','pbLabel',label);
  b.onclick=()=>{if(b.isConnected&&!b.disabled)fn()};
  return b
 }
 const resetFocus=e=>{e?.focus({preventScroll:true})};
 const page=(name,art,back,msg)=>{
  valleyBook.page(name,art,back,msg);
  panel.classList.add('pbPage')
 };
 function links(actions){
  actions=actions.filter(Boolean);
  if(!actions.length)return;
  const nav=el(content,'div','pbLinks');
  for(const [ic,name,fn] of actions)button(nav,'pbLink',ic,name,fn)
 }
 function four(title,art,back,choices,actions=[],msg=''){
  page(title,art,back,msg);
  const frames=el(content,'div','pbCards');
  choices.forEach(([ic,label,fn,scene])=>{
   const b=button(frames,'pbCard',scene?null:ic,label,fn);
   if(scene){b.classList.add('pbSceneCard');b.insertAdjacentHTML('afterbegin',pictureBook.scene(scene))}
  });
  links(actions);
  resetFocus(frames.firstElementChild)
 }
 // Keep Back predictable when opening an existing destination from a new hub.
 function open(fn,back){
  const old=content.firstElementChild;
  fn();
  if(panel.open&&old!==content.firstElementChild&&!requiredSleep&&!panel.matches('.atlas,.ftVisit,.brushing'))simpleUI.returnTo(back)
 }
 function welcome(){
  page('From Grandma','home');
  panel.classList.add('pbWelcome');
  const intro=el(content,'div','pbLetter');
  intro.insertAdjacentHTML('beforeend',pictureBook.scene('garden'));
  const copy=el(intro,'div','pbWords');
  el(copy,'strong','','Welcome to the farm!');
  el(copy,'p','','Use the stick or arrow keys to walk to the little sprout. Tap Dig when you get there!');
  el(copy,'b','','Love, Grandma');
  const start=button(content,'pbStart','boot','Start exploring',freeWalk.begin);
  links([['boot','Learn to walk',()=>firstWalk.intro(welcome)],['menu','Help',()=>open(growing.help,welcome)]]);
  resetFocus(start)
 }
 function menu(msg=''){
  four('Farm menu','bag',null,[
   ['sprout','My farm',()=>openBeds()?growing.garden():welcome(),'garden'],
   ['compass','Map',()=>openValleyMap(),'explore'],
   ['bag','My bag',()=>valleyBook.bag('All',menu),'bag'],
   ['orders','Quest log',()=>life.pins(),'day']
  ],[life.canUndo()?['turnBack','Undo',()=>life.undo()]:['sun','My day',()=>life.today()],['next','More',more]],msg)
 }
 function more(){
  four('More to do','star',menu,[
   chapter()>=4?['hen','Animals',()=>goTo('barn')]:['pawPrint','Pets',()=>open(()=>petCentre.visit()?petCentre.kennel():petPanel('dog'),more)],
   ['home','My home',()=>open(()=>seasonsBook.home(),more)],
   ['town','Village life',()=>open(()=>porchClub.menu(),more)],
   ['orders','Journal',()=>open(()=>valleyBook.open(),more)]
  ],[['build','All tools',()=>open(()=>life.full(),more)],['menu','Settings',()=>open(simpleUI.settings,more)]])
 }
 function explore(){
  four('Explore','compass',menu,[
   ['town','Go to town',()=>goTo('square')],
   ['fish','Fishing',()=>goTo('fish')],
   ['playSwing','Playground',()=>ownWorld.go('playpark')],
   ['clues','Grandma’s map',()=>open(secrets.book,explore)]
  ],[['atlas','Map',openValleyMap],['next','More places',()=>open(()=>brook.outings(),explore)]])
 }
 function day(msg){
  four('My day','sun',menu,[
   ['orders','Quest log',()=>life.pins()],['star','My first week',()=>life.week()],
   ['heart','Friends',friends],['moon','Bedtime',()=>goTo('home')]
  ],[['sun','Calendar',()=>open(almanac,()=>life.today())],['next','More',()=>life.today('',true)]],msg)
 }
 function friends(back=()=>life.today()){
  page('Friends','heart',back);
  for(const id of [1,4,0,2,3])adventures.meetLink(id);
  option('atlas','Map','See where everyone is',()=>openValleyMap('all','people'));
  option('star','Friendship book','Pins and village events',()=>adventures.show('friends','',()=>friends(back)));
  tidy()
 }
 function seedShop(bulk,group,undo,packets){
  if(!active())return;
  const choices=undo?[undo,...packets]:[...packets];
  if(chapter()>=5){
   // Keep the four groups out of the way until a child asks to switch.
   const choose=option('sprout','Other seeds','Fruit, grain and more',()=>{
    page('Seed groups','sprout',()=>supplyPanel('',bulk,group));
    life.seedTabs(bulk,group);
    tidy()
   });
   choices.splice(3,0,choose)
  }
  shelf(choices)
 }
 // Move existing actions to the top, preserving their costs, availability
 // and click handlers. Additional tips follow the actions they describe.
 function shelf(priority=[],foldNotes=false){
  if(!active()||content.querySelector('.pbTurn'))return;
  const rows=[...content.querySelectorAll(':scope > .choice')];
  if(!rows.length)return;
  const selected=new Set();
  for(const key of priority){
   if(!key)continue;
   for(const row of rows)if(row===key||row.dataset.glyph===key)selected.add(row)
  }
  const ordered=[...new Set([...selected,...rows])];
  rows[0].before(...ordered);
  panel.classList.add('pbShelf');
  const tips=foldNotes?[...content.querySelectorAll(':scope > p')].slice(1):[];
  const short=panel.classList.contains('friends')&&innerHeight<730;
  pages(ordered,short?2:4,0,n=>tips.forEach(t=>t.hidden=n===0))
 }
 // A short shelf keeps real buttons, disabled states and callbacks intact.
 // Only navigation hubs opt in. Never split a bill or a confirmation.
 function pages(items,limit=4,first=0,onPage){
  if(!active()||items.length<=limit)return;
  const count=Math.ceil(items.length/limit);
  let n=Math.min(Math.max(0,first),count-1);
  const parent=content,nav=el(parent,'div','pbTurn');
  const prev=button(nav,'pbPrev','next','Back',()=>move(n-1));
  prev.setAttribute('aria-label','Previous page');
  const meter=el(nav,'span','pbMeter');meter.setAttribute('aria-live','polite');
  const next=button(nav,'pbNext','next','Next',()=>move(n+1));
  next.setAttribute('aria-label','Next page');
  function paint(){
   items.forEach((item,i)=>item.hidden=Math.floor(i/limit)!==n);
   prev.disabled=n===0;next.disabled=n===count-1;
   meter.textContent=(n+1)+' / '+count;
   onPage?.(n);
   for(const g of content.querySelectorAll(':scope > .pictureGrid'))g.hidden=![...g.children].some(x=>!x.hidden)
  }
  function move(to){
   if(to<0||to>=count)return;
   n=to;paint();panel.scrollTop=content.scrollTop=0;
   resetFocus(items[n*limit].matches('button')?items[n*limit]:items[n*limit].querySelector('button'))
  }
  paint()
 }
 function tidy(first=0,limit=4){
  if(!active())return;
  const items=[...content.querySelectorAll(':scope > .choice:not([hidden]),:scope > .pictureGrid > button:not([hidden])')];
  if(!items.length)return;
  panel.classList.add('pbShelf');
  pages(items,limit,first)
 }
 // Garden beds stay in their original spatial order. Each picture is an
 // actual bed in the world, with a pin that points to the right crop.
 function beds(rows,tools,first=0){
  if(!active()||!openBeds())return false;
  const size=6,total=Math.ceil(openBeds()/size);
  page('Garden','sprout',menu);
  panel.classList.add('pbBeds');
  let field=Math.max(0,Math.min(first,total-1));
  const label=el(content,'div','pbPlotInfo');
  el(content,'small','walkLegend','Tap a plot to mark it. Work beside the soil.')
  const grid=el(content,'div','pbPlots');
  for(const [i,[ic,word,fn,name]] of rows.entries()){
   const b=button(grid,'rootsBed pbPlot',ic,word,fn);
   el(b,'small','',name);
   b.setAttribute('aria-label','Plot '+(i+1)+' · '+name+' · '+word);
   b.dataset.task=word
  }
  function update(k){
   field=k;
   label.textContent=(total>1?fields[k].name+' · ':'')+(farm.level===2?'Auto water':farm.water+' / '+capacity()+' water')
  }
  update(field);
  const buttons=Array.from(grid.children);
  pages(buttons,size,field,update);
  links([farm.water<capacity()&&farm.level!==2?['can','Refill',()=>goTo('water')]:life.canUndo()&&['turnBack','Undo',()=>open(()=>life.undo(),()=>growing.garden(null,field))],
   ['build','Garden jobs',()=>tools(field)]]);
  resetFocus(buttons[field*size]);return true
 }
 function seed(i,direct){
  if(!active()||!openBeds()||farm.beds[i])return false;
  const ids=seeds.flatMap((s,k)=>farm.stock[k]>0&&(chapter()<5||availableSeed(k))?[k]:[]);
  const rare=seedKeepers.packets();
  if(!ids.length&&!rare.length)return false;
  if(direct&&ids.length===1&&!rare.length){plant(i,ids[0]);return true}
  const again=()=>seed(i,false);
  page('Pick a seed','sprout',()=>growing.garden(null,Math.floor(i/6)));
  const list=el(content,'div','pbCards pbSeeds');
  function choice(id,name,art,n,special=false){
   const b=button(list,'pbCard',art,'Plant '+name,()=>plant(i,id,special));
   el(b,'small','',(special?'★ Rare · ':'')+n+' left'+(husbandry.bonus(i,id)?' · +1':''));
   if(!special)b.dataset.seed=id
  }
  for(const k of ids)choice(k,seeds[k].name,seeds[k].icon,farm.stock[k]);
  for(const p of rare)choice(p.id,p.name,p.icon,seedKeepers.packet(p.id),true);
  const cards=[...list.children];
  pages(cards,4);guidebook.mark(cards[0],'plant');
  const actions=[['sprout','Seed guide',()=>open(()=>seedPanel(i),again)]];
  if(chapter()>=2)actions.push(['town','Seed shop',()=>goTo('seeds')]);
  links(actions);resetFocus(cards[0]);return true
 }
 function planted(i){
  const bed=farm.beds[i];
  tell(seedKeepers.name(bed)+' planted!',seeds[bed.id].icon);
  const b=button(messageBox,'pbUndo','turnBack','Undo',()=>{
   if(!panel.open&&messageBox.classList.contains('show'))valleyBook.undoNow(i,bed)
  });
  b.setAttribute('aria-label','Undo planting in plot '+(i+1));
  clearTimeout(toastId);
  toastId=setTimeout(()=>{b.remove();messageBox.classList.remove('show')},5500)
 }
 function nearby(rows,byGarden){
  page('Nearby','boot');
  if(byGarden)for(const p of plots.slice(0,openBeds()).filter(nearby)){
   const [ic,label]=offer(p);
   option(ic,label+' · Plot '+(p.index+1),'',()=>{closePanel();freeWalk.request(p,true)})
  }
  rows();tidy()
 }
 function village(msg,entries){
  const groups=[
   ['town','In town',['Morning paper','Town square','Tea room']],
   ['heart','Friends',['Our friends','Pets','Family visits','Sticker book']],
   ['compass','Adventures',['Grandma’s map','Adventures','Cart rides','Camp together']],
   ['home','At home',['Hoe here','Barn jobs','My rooms','Garden stars']]
  ];
  const find=name=>Math.max(0,groups.findIndex(([, ,names])=>names.includes(name)));
  const hub=()=>porchClub.menu();
  function show(i){
   page(groups[i][1],groups[i][0],hub);
   const grid=el(content,'div','pictureGrid');
   for(const b of entries)if(find(b.querySelector('.tileName').textContent)===i)grid.append(b);
   tidy();resetFocus(grid.firstElementChild)
  }
  four('Village life','town',more,groups.map(([ic,label],i)=>[ic,label,()=>show(i)]),[],msg)
 }
 return {friends,seed,planted,active,welcome,menu,more,explore,day,pages,tidy,shelf,seedShop,beds,nearby,village}
})();
