'use strict';
const farmlife=(()=>{
 const {d,back,work,tabs,choice}=farmworks,{head,pay}=estate;
 const names=['Clover','Brook','Hill'];
 d.care??={};
 function care(id){
  const p=d.care[id]??={};
  p.food??=85;p.clean??=88;p.health??=100;
  return p
 }
 const healthy=id=>{const p=care(id);return p.health>=50&&p.food>=30&&p.clean>=30};
 const bonus=id=>Number(healthy(id)&&care(id).clean>=90&&d.bedding===farm.day);
 const pastureSide=pen=>[-.47,0,.47][d.paddock];
 const graze=()=>seasonIndex()!==3&&d.yards[d.paddock]>=ranch.ids().length*3;
 const winter=()=>seasonIndex()===3;
 function night(){
  const n=ranch.ids().length,grazing=graze()&&farm.croft?.shelter!==farm.day,fed=farm.feed===farm.day;
  if(grazing)d.yards[d.paddock]=Math.max(0,d.yards[d.paddock]-n*3);
  for(let i=0;i<3;i++)if(i!==d.paddock&&!winter())d.yards[i]=Math.min(100,d.yards[i]+(rains(farm.day)?24:17));
  for(const id of ranch.ids()){
   const p=care(id);
   p.food=clamp(p.food+(fed||grazing?19:-22),0,100);
   p.clean=Math.max(0,p.clean-(d.bedding===farm.day||farm.croft?.shelter===farm.day?3:12));
   p.health=clamp(p.health+(p.food<30||p.clean<30||!ranch.watered()?-11:6),15,100)
  }
  if(fed||grazing)d.slurry+=Math.ceil(n/3);
  for(const b of d.green)if(b&&b.age<seeds[b.id].days)b.age=Math.min(seeds[b.id].days,b.age+1+Number(south.powered()&&south.water(360)&&farm.day%2===0));
  if(d.vines&&d.vines.age<6)d.vines.age++
 }
 function dawn(){
  if(winter()&&d.winterFeed&&farm.hay.loft&&!(estate.d.autoFeed&&estate.d.feed&&estate.d.milkhouse)){
   farm.hay.loft--;farm.hay.served=farm.day;farm.feed=farm.ranch.water=farm.day
  }
 }
 function herd(msg=''){
  head('Animal health','heart',ranch.space()+' · '+farm.hay.loft+' hay · '+d.strawStock+' straw',msg);
  option('milk','Dairy & feed','Feed mixer, milking station and nursery',()=>homelands.barn());
  option('cow','Daily care','Troughs, free hay and nursery',()=>ranch.book('care'));
  option('pawPrint','Working dog','Herd, practise or bring animals indoors',()=>farmPlay.dogMenu());
  option('hay','Rotate pasture',names[d.paddock]+' · '+d.yards[d.paddock]+'% grass · '+(winter()?'Winter rest':graze()?'Grazing':'Needs rest'),()=>pasture());
  option('star','Breed championships',d.awards.length+' wins · Show one adult per breed per season',()=>contest());
  option('wagon','Milk collections','Arrange a pickup or drive your own truck',()=>farmroutes.dairy());
  option('manure','Manure & slurry',farm.soil.manure+' manure · '+d.slurry+' slurry',()=>spread());
  if(d.bedding!==farm.day)pay('hay','Lay fresh bedding',0,'Use 1 straw · Clean every stall and collect manure',()=>{
   d.strawStock--;d.bedding=farm.day;farm.soil.manure+=ranch.ids().length;
   for(const id of ranch.ids())care(id).clean=100
  },herd,!d.strawStock?'Bale grain straw first':'');
  else note('Clean bedding · Healthy animals give one extra item today.');
  note('Hungry or dirty animals give regular quality. They can always recover.');
  for(const id of ranch.ids()){
   const p=care(id);
   option(ranch.breed(id),farm.pals[id].name+' · '+(healthy(id)?'Well':'Needs care'),'Food '+p.food+' · Clean '+p.clean+' · Health '+p.health,()=>visit(id))
  }
  back()
 }
 function tip(id){
  const p=care(id);
  if(p.food<30)return 'Hungry · Feed by hand';
  if(p.clean<30)return 'Time for a wash';
  if(p.health<50)return 'Needs a health check';
  if(farm.feed!==farm.day)return 'Fill the herd feeders';
  if(!ranch.watered())return 'Fill the troughs';
  if(farm.pals[id].petted!==farm.day)return 'Ready for a cuddle';
  return 'Fed, watered and loved'
 }
 // Derive rounds from today's ordinary care actions, including those done in the pasture.
 const settled=id=>farm.feed===farm.day&&ranch.watered()&&healthy(id)&&farm.pals[id].petted===farm.day;
 const progress=ids=>ids.filter(settled).length+' of '+ids.length+' settled';
 const urgentFirst=(a,b)=>Number(healthy(a))-Number(healthy(b))||Number(settled(a))-Number(settled(b));
 const reactions={cow:'leans in for a scratch!',sheep:'gives a soft baa!',goat:'bounces with joy!',hen:'clucks softly!',duck:'flaps both wings!',pig:'wiggles a happy snout!'};
 const stalls={cow:'Left stall',sheep:'Middle stall',hen:'Right stall'};
 function roundLink(){
  option('heart','Care rounds',progress(ranch.ids())+' · Tap a stall sign in Sunny Barn',()=>rounds())
 }
 function rounds(first,msg=''){
  const pens=ranch.pens(),ids=ranch.ids();
  dialog('Care rounds','heart','farmBook careRounds');
  if(msg)note(msg);
  note(progress(ids)+' · '+(ids.every(settled)?'Everyone is well, fed, watered and loved!':'Feed, water and cuddle each friend. Help anyone who needs a wash or a vet.'));
  if(farm.feed!==farm.day||!ranch.watered()){
   option('corn','Feed mixer','Choose a breakfast bonus before collecting',()=>homelands.mixer());
   ranch.supplies(m=>rounds(first,m),true)
  }
  for(const pen of Object.keys(stalls).sort((a,b)=>Number(b===first)-Number(a===first))){
   const group=pens[pen];
   const heading=document.createElement('h2');heading.className='stallLabel';
   heading.textContent=stalls[pen]+' · '+progress(group);content.append(heading);
   for(const id of group.sort(urgentFirst)){
    const pal=farm.pals[id];
    option(ranch.breed(id),pal.name+' · '+(ranch.adult(id)?ranch.kind(id).name:ranch.kind(id).young),settled(id)?'✓ Settled · '+ranch.mood(id):tip(id),()=>visit(id))
   }
  }
  option('barn','My herd',ranch.choreText(),()=>ranch.book())
 }
 function visit(id,msg=''){
  const p=care(id),again=m=>visit(id,m),pal=farm.pals[id],pen=ranch.yard(id);
  dialog(pal.name,ranch.breed(id),'farmBook careRounds');simpleUI.returnTo(()=>rounds(pen));
  const status=document.createElement('div');status.className='careReply';status.setAttribute('role','status');
  const nights=pal.grown-farm.day;
  const goods=!ranch.adult(id)?'Growing · '+nights+(nights===1?' night':' nights')+' left':pal.collected===farm.day?'Collected today':
   farm.feed!==farm.day?'Fill feeders to start chores':ranch.yieldFor(id)+' × '+ranch.quality(id)+' '+ranch.kind(id).goods+' · +1 for ★★★';
  const mood=ranch.mood(id);
  status.innerHTML=icon(ranch.breed(id))+'<div><strong>'+mood+' · '+pal.bond/2+'/5 ♥</strong><small>'+goods+'</small></div>';
  if(msg){const reply=document.createElement('b');reply.textContent=msg;status.append(reply)}
  content.append(status);
  const stats=document.createElement('div');stats.className='careStats';content.append(stats);
  for(const [k,label,c] of [['food','Fullness','#ca8f30'],['clean','Cleanliness','#238fa4'],['health','Health','#338550']]){
   const e=document.createElement('div');e.className='fwStat';e.innerHTML=label+'<b>'+p[k]+'%</b><div><i style="width:'+p[k]+'%;background:'+c+'"></i></div>';stats.append(e)
  }
  note(tip(id)+' · '+progress(ranch.ids()));
  const seed=['hen','duck','pig'].includes(ranch.kind(id).family);
  const feed=()=>option(seed?'wheat':'hay','Feed together',p.food===100?'Already full · Play for fun':'Free '+(seed?'grain':'hay')+' · Fills just this belly',()=>{
   const day=farm.day;
   grooming.open(id,()=>{
    if(farm.day!==day||farm.pals[id]!==pal)return;
    const food=p.food;
    if(food===100)return 'Already full · Just for fun!';
    p.food=100;saveFarm();
    if(!canSave){p.food=food;return}
    return '100% full'+(farm.feed!==day?' · Herd feeders still empty':!ranch.watered()?' · Fill the troughs':' · Yummy!')
   },again,true)
  });
  if(p.food<30)feed();
  option('heart','Brush together',p.clean===100&&pal.petted===farm.day?'Play again for fun':'Three strokes · Wash and cuddle for free',()=>{
   const day=farm.day;
   grooming.open(id,()=>{
    if(day!==farm.day||farm.pals[id]!==pal)return;
    const {bond,petted}=pal,clean=p.clean;
    if(clean===100&&petted===day)return 'Already sparkling clean!';
    p.clean=100;ranch.cuddle(id);saveFarm();
    if(!canSave){p.clean=clean;Object.assign(pal,{bond,petted});return}
    return '100% clean'+(pal.bond>bond?' · +½ heart':' · Cuddled today')
   },again)
  });
  const hay=()=>pay(seed?'wheat':'hay','Quick feed',0,'Give '+pal.name+' a free helping now',()=>{p.food=100;return pal.name+' munches the last bite!'},again);
  const wash=()=>pay('drop','Brush and wash',0,'Clean this animal',()=>{p.clean=100;return pal.name+' is squeaky clean!'},again);
  const vet=()=>pay('heart','Call the vet',15,'Restore full health now',()=>{p.health=100;return pal.name+' feels better!'},again);
  if(p.food<30)hay();
  if(p.clean<30)wash();
  if(p.health<50){vet();note('Clean, fed and watered friends can also heal overnight for free.')}
  if(pal.petted!==farm.day)pay('heart','Cuddle '+pal.name,0,pal.bond<10?'Daily care · +½ heart':'A hug for your friend',()=>{
   ranch.cuddle(id);return pal.name+' '+reactions[ranch.kind(id).family]
  },again);
  if(p.food>=30&&p.food<100)feed();
  const next=ranch.ids().filter(k=>k!==id&&!settled(k)).sort(urgentFirst)[0];
  if(settled(id)&&next)option(ranch.breed(next),'Next · '+farm.pals[next].name,tip(next),()=>visit(next));
  barnBuddies.link(id,()=>visit(id));
  homelands.recipeLink(id);
  ranch.supplies(again,true);
  option('heart','Visit '+pal.name,ranch.adult(id)?'Pet and collect produce':'Visit this little one',()=>ranch.animal(id));
  roundLink();
  if(p.food>=30&&p.food<100)hay();
  if(p.food===100)feed();
  if(p.clean>=30&&p.clean<100)wash();
  if(p.health>=50&&p.health<100)vet();
  option('cow','Animal health',ranch.kind(id).name+' · '+(pal.traits||[]).join(' + '),()=>herd())
 }
 function pasture(msg=''){
  head('Rotational grazing','hay','One active paddock per pasture · '+farm.hay.loft+' winter bales',msg);
  note('Each animal eats 3% grass per day. Rested paddocks regrow 17% daily or 24% in rain. The grass rests all winter.');
  names.forEach((name,k)=>option('hay',name+' · '+d.yards[k]+'% grass',d.paddock===k?'Selected':'Move herd here',()=>{
   d.paddock=k;saveFarm();machinery.repaint();pasture('Moved to '+name)
  },k===d.paddock));
  option('snow','Winter feeding · '+(d.winterFeed?'On':'Off'),'One loft bale feeds and waters the herd daily. Save 7 for winter. Free hay remains available.',()=>{
   d.winterFeed=!d.winterFeed;saveFarm();pasture()
  });
  option('hay','Forage yard','Make more hay and silage',()=>farmworks.forage());
  option('cow','Animal health','',()=>herd())
 }
 function spread(f=farmworks.field()){
  head('Organic fertiliser','manure',farm.soil.manure+' manure · '+d.slurry+' slurry');
  choice(f,t=>spread(t));
  note('Each scoop covers up to six plots. Fed animals produce slurry overnight. Clean stalls and straw bedding supply manure.');
  for(const id of ['dry','liquid']){
   const liquid=id==='liquid',n=liquid?d.slurry:farm.soil.manure;
   work(id,()=>farmroutes.start(id,f),liquid?'Apply slurry':'Spread manure',liquid?'+25 nutrients and water':'+35 nutrients',!n?'No supplies':'')
  }
  option('manure','Clean stalls','Collect manure from fed animals',()=>soilCare.bin());
  option('cow','Animal health','',()=>herd())
 }
 function contest(msg=''){
  head('Breed championships','star',seasons[seasonIndex()]+' show · '+d.awards.length+' ribbons',msg);
  note('Each breed gets one entry this season. A full belly, cleanliness, health and friendship help. Winning earns 90 coins.');
  for(const id of ranch.adults()){
   const p=care(id),pal=farm.pals[id],breed=ranch.breed(id),key=Math.floor((farm.day-1)/7)+'-'+breed;
   const score=Math.round((p.health+p.food+p.clean)/4)+pal.bond*2+new Set(pal.traits).size*3;
   const rival=80+(breed.length*7+seasonIndex()*5)%14;
   pay(breed,pal.name+' · '+ranch.kind(id).name,0,'Your score '+score+' · Rival '+rival,()=>{
    const won=score>rival;
    (d.shows??={})[key]=score;
    if(won){farm.coins+=90;d.awards.push({day:farm.day,name:pal.name,breed,score})}
    return pal.name+' scored '+score+' against '+rival+(won?' · Champion! +90 coins':' · Try again next season')
   },contest,d.shows?.[key]?'Entered · '+d.shows[key]+' points':'')
  }
  for(const r of d.awards.slice(-4))note('★ '+r.name+' · '+r.score+' points · '+dateOf(r.day));
  option('heart','Animal health','',()=>herd())
 }
 function growing(f=farmworks.field(),msg=''){
  head('Specialty crops','grapes',f.name+' · '+(d.variety||'standard')+' seeds',msg);
  option('sprout','Seed varieties','Affects your next new plantings, including seed drill passes',()=>varieties(f));
  option('sun','Greenhouse',d.sites.glass?'Grow six crops year-round':'Build a greenhouse on the South Plains',()=>glass());
  option('grapes','Vineyard',d.sites.vines?'Manage trellises and harvest grapes':'Plant a permanent vineyard',()=>vineyard());
  option('sprout','Crop calendar','All 21 crop types · Seasonal seed sales',estate.calendar);
  choice(f,t=>growing(t));
  for(const [id,crop,title] of [['potato',10,'Lift potatoes'],['beet',16,'Lift sugar beets'],['forage',2,'Chop corn'],['vine',20,'Pick grapes']]){
   const n=f.ids.filter(i=>{const b=machinery.plantAt(i);return ready(b)&&b.id===crop}).length;
   work(id,()=>farmroutes.start(id,f),title,n+' ripe · '+(id==='forage'?'Make silage instead of grain':'One extra item per plot'),!n?'No ripe '+seeds[crop].name.toLowerCase()+' here':id==='forage'&&!farm.machinery.trailer?'Needs a hay trailer':'')
  }
  for(const [id,name,qty,price] of [[18,'Cotton roll',3,205],[19,'Cane syrup',3,190],[16,'Beet sugar',3,155],[17,'Rice sack',4,185]]){
   pay(seeds[id].icon,'Pack '+name,0,qty+' '+seeds[id].name+' → '+price+' coins in town',()=>{soilCare.use(id,qty);pack(name)},m=>growing(f,m),soilCare.count(id)<qty?'Needs '+qty+' '+seeds[id].name.toLowerCase():'')
  }
  back()
 }
 Object.assign(extras,{'Cotton roll':{icon:'cotton',price:202},'Cane syrup':{icon:'cane',price:187},'Beet sugar':{icon:'beets',price:152},'Rice sack':{icon:'rice',price:182}});
 function varieties(f){
  head('Seed varieties','sprout','Current selection · '+(d.variety||'standard'));
  for(const [id,price,title] of [['standard',0,'Regular yield'],['hardy',90,'Resists aphids and leaf spot'],['abundant',160,'One extra crop per plot']]){
   const cost=d[id]?0:price;
   pay('sprout','Choose '+id,cost,title+(cost?' · Permanent unlock':''),()=>{d[id]=true;d.variety=id},m=>growing(f,m))
  }
  note('Existing crops retain the variety used when you planted them.');back()
 }
 function glass(msg=''){
  if(!d.sites.glass)return south.plan(10,'Choose Greenhouse in the building planner.','glass');
  const cap=south.powered()?10:6;
  head('Greenhouse','sun',d.green.filter(Boolean).length+' / '+cap+' beds · Daily automatic watering',msg);
  note('Saved seeds work all year. Extra beds need electricity. Water and power together add a second growth stage on alternate nights.');
  d.green.forEach((b,i)=>{
   if(!b)return;
   const s=seeds[b.id],qty=1+farmworks.extra(b);
   pay(s.icon,s.name+' · '+(ready(b)?'Pick '+qty:b.age+' / '+s.days+' nights'),0,'Collect into your bag',()=>{
    farm.goods[b.id]+=qty;farm.harvest++;farm.agriculture.picked[b.id]=(farm.agriculture.picked[b.id]||0)+1;d.green[i]=null
   },glass,ready(b)?'':'Growing')
  });
  if(d.green.filter(Boolean).length<cap)seeds.forEach((s,i)=>{
   if(farm.stock[i])pay(s.icon,'Plant '+s.name,0,farm.stock[i]+' seeds · '+s.days+' stages',()=>{
    farm.stock[i]--;const next=d.green.indexOf(null);d.green[next<0?d.green.length:next]={id:i,age:0,strain:d.variety}
   },glass)
  });
  option('build','South Plains','Utilities and buildings',()=>south.plan());back()
 }
 function vineyard(msg=''){
  if(!d.sites.vines)return south.plan(10,'Choose Vineyard in the building planner.','vines');
  head('Vineyard','grapes','Perennial grape trellises · '+(d.vines?d.vines.age+' / 6 stages':'Empty'),msg);
  if(!d.vines)pay('grapes','Plant vines',0,'Use 3 grape seeds. Regrows after picking.',()=>{farm.stock[20]-=3;d.vines={age:0}},vineyard,farm.stock[20]<3?'Needs three grape seeds from spring':'');
  else if(d.vines.age<6)note('Vines are growing · '+(6-d.vines.age)+' nights to harvest');
  else{
   pay('grapes','Hand pick',0,'Collect 6 grapes and keep the vines',()=>{farm.goods[20]+=6;d.vines.age=2},vineyard);
   work('vine',()=>farmroutes.start('vineyard',farmworks.field()),'Drive vine picker','Harvest up to 12 grapes along the trellises')
  }
  back()
 }
 function crop(root,id,age,ripe,leaf,bloom){
  const green=0x549335;
  for(let j=-1;j<=1;j++){
   const g=group(root,j*.388,.17,Math.sin(j*4)*.169);
   const h=age*(id===19?.26:id===16?.087:.172);
   if(id===16){
    if(age>=2)oval(g,0xfbeac7,0,.028,0,.22+age*.046,.132+age*.049,.27+age*.034);
    for(let k=0;k<5;k++)leaf(g,0,.11,0,k*1.256,h+.097,green,1.01,1)
   }else if(id===17){
    for(let k=0;k<5;k++){
     const x=(k-2)*.068;
     rod(g,ripe?0xc49928:green,[0,0,0],[x,h,0],.017,5);
     if(age>=3)for(let n=0;n<4;n++)gem(g,ripe?0xffd975:0x91bb4a,x+n*.024,h-.012*n,0,.056,.1,.074)
    }
   }else{
    rod(g,id===20?0x9c6338:green,[0,0,0],[0,h,0],id===19?.072:.027,6);
    for(let k=0;k<4;k++){
     const y=h*(.44+k*.17);leaf(g,0,y,0,k*2.3,.16+h*.2,green,.83,id===19?.42:.86);
     if(id===19)tube(g,0xa7ce54,0,y,0,.081,.081,.037,6);
     if(age<3)continue;
     if(id===18)oval(g,ripe?0xfff9e8:0xeaba66,Math.sin(k)*.118,y,.114,.22,.211,.19);
     if(id===20)for(let n=0;n<3;n++)gem(g,ripe?0x7640a8:0x94be52,Math.sin(k)*.146+n*.037,y-.08*n,.133,.13,.145,.128)
    }
    if(id===20)box(g,0x734434,0,h*.84,0,.432,.04,.043)
   }
  }
 }
 return {crop,bonus,healthy,fullness:id=>care(id).food,tip,settled,roundLink,rounds,visit,pastureSide,night,dawn,herd,growing,glass,vineyard,spread,contest}
})();
