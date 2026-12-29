'use strict';
// Extra hand-dug beds have stable slots, independent of the tractor's field IDs.
const smallholding=(()=>{
 const read=()=>life.read().lawn||{},data=()=>life.data().lawn??={};
 const beds=()=>read().beds||{},plots=[],herd=[],{page}=living;
 const varieties=['Poppy','Daisy','Sunrise lily'],colour=[0xf45556,0xfffac9,0xfa9f39];
 const change=(fn,next,retry=book)=>life.change(()=>fn(data()),next,retry);
 const area=(x,z)=>z>=7.7&&z<18.5&&x>=-22&&x<6?(x< -12?'West field':'Home lawn'):'';
 const ripe=b=>b.age>=(b.flower!=null?2:seeds[b.seed]?.days||99);
 const allowed=(x,z)=>chapter()>0&&area(x,z)&&canWalk(x,z)&&!room&&!voyage&&!lift&&!riding&&!greenroads.driving&&
  !faraway.hauling()&&!cycleClub.on()&&(x>=-12||read().field)&&!(x< -18.7&&z>11.5&&z<15)&&!exterior.places.some(s=>s.kind!=='friend'&&!s.animalWalk&&(!s.id?.startsWith('moth')||ownWorld.enabled(s))&&(!s.id?.startsWith('lawn')||beds()[+s.id.slice(4)])&&dist({x,z},s)<1.52)&&
  !Object.values(beds()).some(b=>dist(b,{x,z})<1.52)&&Math.abs(x+5.25)>1.4&&
  !farm.yard.items.some(p=>dist(p,{x,z})<2)&&![-13,-2].some((a,i)=>Math.abs(x-a)<2&&Math.abs(z-[13,10][i])<1.8);
 // Offer an empty patch only after every nearby object has had priority.
 const patch={kind:'valleyStop',local:true,hoe:true,title:'Hoe here',art:'sprout',r:.56,h:.15};
 function suggest(){
  if(room||work||moveSpeed>.21||destination||!area(pos.x,pos.z))return null;
  const x=Math.round(pos.x*2)/2,z=Math.round(pos.z*2)/2;
  if(!allowed(x,z)||Object.keys(beds()).length>=12)return null;
  patch.x=x;patch.z=z;return patch
 }
 function book(msg=''){
  page('My little fields','sprout',porchClub.menu,msg);
  if(!chapter())return option('drop','Water your first carrot','Then you can make more beds on the lawn',()=>growing.next());
  const x=Math.round(pos.x*2)/2,z=Math.round(pos.z*2)/2;
  const id=plots.findIndex((_,i)=>!beds()[i]),valid=allowed(x,z);
  option('sprout','Hoe here',id<0?'All 12 beds in use':valid?'Make a bed where you stand':'Stand on open grass south of the garden',()=>dig(x,z,id),!valid||id<0);
  option('boot','Walk to open grass','Move anywhere on the lawn, then choose Hoe here',()=>{
   closePanel();
   if(room)return freeWalk.mark({x:-8,z:10},'Home lawn','sprout');
   if(faraway.hauling())return faraway.shed();
   for(let z=10;z<=18;z+=2)for(const x of [-8,-10,-2,1,3,5,-13,-15,-17])
    if(allowed(x,z))return travel({x,z},true);
   tell('Walk on foot to a clear spot south of the garden.','boot')
  });
  option('flower','Flower bench','Mix colours and tie bouquets',flowers);
  option('orders','Buy land',farm.coins+' coins · fields, orchard and pasture',land);
  for(const [i,b] of Object.entries(beds()))option(b.flower!=null?'flower':b.seed!=null?seeds[b.seed].icon:'sprout',
   name(b)+' · '+(+i+1),status(b),()=>nearby(plots[i])&&!room?bed(+i):ownWorld.go('lawn'+i));
  note('Rain gives each plant a drink. Water by hand on dry days.')
 }
 function dig(x,z,i){
  if(!allowed(x,z)||beds()[i])return book('Find clear grass a few steps away.');
  change(d=>{(d.beds??={})[i]={x,z,age:0}},()=>{
   closePanel();perform({x:x+.2,z:z+.35},'hoe');tell('New bed! Tap Plant here.','sprout')
  })
 }
 const name=b=>b.flower!=null?varieties[b.flower]:b.seed!=null?seeds[b.seed].name:'Empty bed';
 const status=b=>ripe(b)?'Ready to pick':b.seed==null&&b.flower==null?'Plant here':b.wet?'Watered · '+b.age+' nights':'Needs water';
 function bed(i,msg=''){
  const b=beds()[i],spot=plots[i];
  if(!b||room||!nearby(spot))return book();
  const back=m=>bed(i,m),act=(fn,kind,word)=>change(d=>fn(d,d.beds[i]),()=>{
   closePanel();perform(spot,kind);
   if(kind==='harvest'&&ripe(b)){work.cropId=b.seed??-1;daylight.carry('basket',4)}
   tell(word,'sprout')
  },back);
  page(name(b),'sprout',book,msg||status(b));
  if(b.seed==null&&b.flower==null){
   const set=(k,j)=>act((d,p)=>{
    if(k==='seed'){if(!farm.stock[j])return false;farm.stock[j]--;guidebook.event('plant')}
    if(k==='flower'&&j===2){if(!d.bulbs)return false;d.bulbs--}
    p[k]=j;p.wet=rains(farm.day);p.sown=farm.day
   },'plant','Planted!');
   const tile=simpleUI.grid();
   varieties.forEach((name,j)=>{if(j<2||read().bulbs)tile('flower',name,()=>set('flower',j),j===2?read().bulbs+' bulbs':'Free')});
   seeds.forEach((s,j)=>{if(farm.stock[j])tile(s.icon,s.name,()=>set('seed',j),farm.stock[j]+' seeds')});
   option('boot','Smooth the soil','Return this empty bed to grass',()=>change(d=>{delete d.beds[i]},book));
  }else if(ripe(b))option('basket','Pick '+name(b),'Put it in your bag',()=>act((d,p)=>{
   if(p.flower!=null){const f=d.flowers??=[0,0,0];f[p.flower]++;d.bloomed=(d.bloomed||0)|(1<<p.flower)}
   else{farm.goods[p.seed]++;farm.agriculture.picked[p.seed]=(farm.agriculture.picked[p.seed]||0)+1;farm.harvest++;guidebook.event('pick')}
   d.beds[i]={x:p.x,z:p.z,age:0}
  },'harvest','Picked '+name(b)+'!'));
  else if(!b.wet){
   if(farm.water)option('can','Water','Use one pour',()=>act((d,p)=>{if(!farm.water)return false;farm.water--;p.wet=true},'water','Watered!'));
   else option('drop','Refill at the river','Then come back here',()=>goTo('water'))
  }else note('Let it grow overnight.');
  if(b.sown===farm.day)option('sprout','Undo planting','Return '+name(b)+' and keep the bed',()=>act((d,p)=>{
   if(p.sown!==farm.day)return false;
   if(p.seed!=null)farm.stock[p.seed]++;
   if(p.flower===2)d.bulbs=(d.bulbs||0)+1;
   d.beds[i]={x:p.x,z:p.z,age:0}
  },'harvest','Ready to plant again!'));
 }
 function flowers(msg=''){
  const f=read().flowers||[0,0,0];
  page('Flower bench','flower',book,msg);
  note(varieties.map((n,i)=>n+' × '+f[i]).join(' · '));
  option('sprout','Cross two flowers','One poppy + one daisy makes two Sunrise lily bulbs',()=>change(d=>{
   d.flowers[0]--;d.flowers[1]--;d.bulbs=(d.bulbs||0)+2
  },()=>flowers('Plant the new bulbs in a bed!'),flowers),!f[0]||!f[1]);
  option('flower','Tie a bouquet','One of each flower',()=>change(d=>{
   d.flowers=d.flowers.map(n=>n-1);d.bunches=(d.bunches||0)+1
  },()=>flowers('A bouquet for the table!'),flowers),!f.every(Boolean));
  if(read().bunches)option('coin','Sell a bouquet',read().bunches+' tied · 21 coins each',()=>change(d=>{d.bunches--;farm.coins+=21},flowers,flowers));
  option('boot','Find a garden bed','Poppies and daisies are free to plant',book)
 }
 function land(msg=''){
  page('Next door','orders',book,msg);
  note(farm.coins+' coins');
  for(const [k,title,price,hint,x,z] of [
   ['field','West field',32,'Dig west of the lawn',-17,11],
   ['meadow','Clover pasture',45,'A bigger grazing area for the herd',2,6.4],
   ['pear','Apple row',55,'Pick two apples every third day',-21,14]
  ]){
   if(read()[k])option('boot',title,'Show on map',()=>{closePanel();travel({x,z},true)});
   else option('coin',title+' · '+price,hint,()=>{
    page(title,'orders',land);
    option('coin','Buy for '+price+' coins',hint,()=>change(d=>{
     if(d[k]||farm.coins<price)return false;farm.coins-=price;d[k]=farm.day
    },()=>land('Welcome to '+title+'!'),land))
   },farm.coins<price)
  }
 }
 function apples(){
  const wait=Math.max(0,(read().apples||read().pear)+3-farm.day);
  page('Apple row','apple',land);
  option('apple',wait?'Grow for '+wait+' more nights':'Pick two apples','For pies and jam',()=>change(d=>{
   pack('Apple',2);d.apples=farm.day
  },()=>{closePanel();daylight.carry('fruit');tell('+2 apples','apple')}),!!wait)
 }
 function dawn(){
  for(const b of Object.values(beds())){
   if(b.wet&&!ripe(b))b.age++;
   b.wet=rains(farm.day)&&(b.seed!=null||b.flower!=null)
  }
 }
 function supplies(msg=''){
  page('Barn jobs','barn',porchClub.menu,msg);
  if(chapter()<4)return option('barn','Build Sunny Barn','Follow the farm path',()=>growing.path());
  if(read().bundle)option('boot','Take '+read().bundle+' to the feeder','Walk across to the trough',()=>ownWorld.go('hayDrop'));
  else option('corn','Hay and water','Walk to the supply rack',()=>ownWorld.go('hayStack'));
  if(ranch.ids().includes('hen'))option('hen','Help '+farm.pals.hen.name+' home','Carry her to the straw nest',rescue);
  option('heart','Sweep a stall','Collect compost for your garden',()=>clean());
  option('curry','Horse care','Brush and feed your horse at the stable',()=>myHorse()?goTo('stable'):stablePanel());
  option('cow','Pasture friends','Choose a pair for ball games',()=>barnClub.book());
  option('barn','My herd',ranch.choreText(),()=>ranch.book())
 }
 function stack(){
  page('Supply rack','barn',supplies);
  for(const k of ['hay','water'])option(k==='hay'?'corn':'drop','Carry '+k,'Bring it to the blue trough',()=>change(d=>{d.bundle=k},()=>{
   closePanel();daylight.carry(k==='hay'?'hay':'bucket',60);tell('Walk to the blue trough','drop')
  },supplies));
  if(read().bundle)option('boot','Walk to the feeder','',()=>ownWorld.go('hayDrop'))
 }
 function trough(){
  const k=read().bundle;
  page('Grazing time','drop',supplies);
  if(!k)return option('boot','Pick up supplies','Carry hay or water over here',()=>ownWorld.go('hayStack'));
  option(k==='hay'?'corn':'drop','Pour in '+k,'For the whole herd',()=>{
   const result=ranch.fillSupply(k==='water');
   if(!canSave)return supplies(estate.retry());
   change(d=>{delete d.bundle},()=>{daylight.carry('bucket',0);supplies(result||'Already full!')},supplies)
  })
 }
 function rescue(){
  let hen;
  living.trail({title:farm.pals.hen.name+'’s nest',art:'hen',back:supplies,
   steps:[[-3,2,'Cuddle '+farm.pals.hen.name,'Walk softly to the big nest.'],[3,-2,'Set her down','She likes the soft straw.'],[3,-2,'Goodnight',farm.pals.hen.name+' tucks her head under her wing.']],
   build(a){
    hen=herdArt.make('hen',a.scene);hen.root.scale.setScalar(.83);
    a.object(0,0,g=>{
     living.cabin(group(g,3,0,-4.61),0xb94632,0x673931);
     for(let i=0;i<24;i++){
      const t=i*tau/24,x=Math.cos(t),z=Math.sin(t);
      oval(g,i%3?0xe2a639:0xffda61,3+x*.66,.18,-2+z*.59,.39,.241,.394)
     }
     for(let j=-3;j<4;j++)living.flower(g,-4.53,j,cream);
     for(const x of [-1,1])daylight.boxLoad(group(g,x,.23,-3.5),'hay')
    })
   },
   draw(a){
    if(a.n===1){
     a.farmer.body.add(hen.root);hen.root.position.set(.024,.086,.526);hen.root.rotation.y=pi*.45;
     a.mountPose=()=>({carry:1});
     a.dispose=()=>hen.root.removeFromParent()
    }else{
     a.scene.add(hen.root);hen.root.position.set(a.n?3:-3,.12,a.n?-2:2);
     hen.root.rotation.y=a.n?-.75:.75;a.mountPose=()=>({})
    }
   },
   update(a,t){herdArt.animate(hen,t,t*4,0,a.n>=2?.93:.21)}
  })
 }
 function clean(){
  const done=read().swept===farm.day,straw=[];
  living.trail({title:'Clean the stalls',art:'barn',back:supplies,
   steps:[[-3,0,'Rake straw','One more stall!'],[3,0,'Sweep','To the compost bin!'],[0,-3,'Empty fork',done?'Clean again!':'+1 compost']],
   build(a){
    for(const x of [-3,3]){
     a.object(x,-1,g=>{for(let j=0;j<4;j++)box(g,timber,0,.22+j*.34,-.6,3,.24,.15)});
     straw.push(a.object(x,0,g=>{for(let j=0;j<20;j++)box(g,honey,Math.cos(j),.11,.51*Math.sin(j*2),.41,.055,.069).rotation.y=j}))
    }
    a.object(0,-3,g=>box(g,0x647836,0,.57,0,1.5,1.14,.91))
   },draw(a){straw.forEach((s,i)=>s.visible=i>=a.n)},
   record(_,n){if(n===3&&read().swept!==farm.day){data().swept=farm.day;farm.soil.compost++}}
  })
 }
 function build(){
  for(let i=0;i<12;i++){
   const s=ownWorld.point('lawn'+i,'Plant here','sprout',-200,0,()=>bed(i),()=>!!beds()[i]);
   s.local=true;s.r=1.26;s.h=.58;plots.push(s);
   ownWorld.layer(0,0,()=>beds()[i]?JSON.stringify(beds()[i]):'',g=>{
    const b=beds()[i];s.x=g.position.x=b.x;s.z=g.position.z=b.z;
    s.title=status(b).split(' · ')[0];s.art=ripe(b)?'basket':s.title==='Needs water'?'can':'sprout';
    box(g,b.wet?0x663b25:0x924323,0,.05,0,1.35,.105,1.36);
    for(let n=-2;n<=2;n++)oval(g,b.wet?0x825237:0xb66135,0,.121,n*.236,1.22,.111,.236);
    if(b.seed!=null)crop(g,b.seed,b.age);
    else if(b.flower!=null){
     if(ripe(b))for(let j=-1;j<=1;j++)living.flower(g,j*.33,.24*Math.cos(j*3),colour[b.flower],.72+.13*j);
     else gem(g,0x6caa32,0,.22,0,.251,.31+b.age*.34,.21)
    }else box(g,cream,0,.198,0,.52,.05,.12)
   })
  }
  ownWorld.point('hayStack','Supply rack','barn',-3.4,-5.4,stack,()=>chapter()>=4);
  ownWorld.point('hayDrop','Feeder','drop',2.1,-1.86,trough,()=>chapter()>=4);
  ownWorld.layer(-3.4,-5.4,()=>chapter()>=4,g=>{
   for(const x of [-.354,.354])for(let j=0;j<2;j++)daylight.boxLoad(group(g,x,.185+.35*j,0),'hay');
   daylight.boxLoad(group(g,0,.86,0),'bucket')
  });
  ownWorld.layer(2.1,-1.86,()=>chapter()>=4?1+Number(ranch.watered()):0,(g,k)=>{
   box(g,0x32768c,0,.26,0,1.87,.51,.83);box(g,k===2?0x68e7ff:0x304353,0,.527,0,1.67,.04,.67)
  });
  ownWorld.point('appleRow','Apple row','apple',-21,14,apples,()=>read().pear);
  ownWorld.layer(-21,13,()=>read().pear?1+Number(farm.day>=(read().apples||read().pear)+3):0,(g,k)=>{
   for(const x of [-1.21,1.21]){
    tube(g,timber,x,.86,0,.121,.17,1.75);gem(g,0x51873f,x,1.91,0,2.12,1.85,1.95,1);
    if(k===2)for(let j=0;j<7;j++)oval(g,0xef3332,x+.71*Math.cos(j),1.89+.43*Math.sin(j),.61,.262)
   }
  });
  ownWorld.layer(-16,17.98,()=>!!read().field,g=>{for(let j=-4;j<5;j++)living.flower(g,j,0,colour[(j+6)%3])});
  ownWorld.layer(2,6.4,()=>!!read().meadow,g=>{for(let i=0;i<24;i++)gem(g,0x619f37,2.8*Math.sin(i),.168,Math.cos(i*3),.23,.43,.14)});
  for(let j=0;j<5;j++){
   const a={};herd.push(a);
   a.s=ownWorld.point('roam'+j,'Say hello','heart',0,0,()=>ranch.animal(a.id),()=>a.rig?.root.visible&&ranch.ids().includes(a.id));
   Object.assign(a.s,{local:true,animalWalk:true,r:1.89})
  }
 }
 // Give each animal its own place to emerge, graze and drink. Look for
 // nearby open ground if the farmer has moved the barn or put up a fence.
 const exits=[[0,0],[-1.47,1.68],[1.85,.58],[.43,2.24],[3.4,1.96]];
 const drinks=[[-2.05,.12],[-1.11,1.52],[1.09,1.52],[0,-1.69],[2.12,.1]];
 function openSpot(x,z){
  if(canWalk(x,z))return {x,z};
  for(let n=1;n<=5;n++)for(let i=0;i<10;i++){
   const u=x+n*.61*Math.sin(tau*i/10),v=z+n*.61*Math.cos(tau*i/10);
   if(canWalk(u,v))return {x:u,z:v}
  }
  return {x:barnSite.x,z:barnSite.z+3.5}
 }
 function yardGate(j){
  return openSpot(barnSite.x+exits[j][0],barnSite.z+3.5+exits[j][1])
 }
 function pastureStop(j,turn,drink){
  if(drink)return openSpot(2.1+drinks[j][0],-1.86+drinks[j][1]);
  const grazing=read().meadow,angle=[3.51,2.11,.44,4.79,5.86][j]+.312*Math.sin(turn+farm.day);
  const r=grazing?3.12:2.53;
  return openSpot((grazing?1.52:.85)+r*Math.cos(angle),(grazing?4.85:.41)+1.69*Math.sin(angle))
 }
 // Individual invitations last for a stroll around the player's own yard.
 // Shelter, meals and bedtime take precedence over following a friend.
 let check=-1,cat,strolling=null;
 const shelter=()=>forecast(farm.day)>=2||rains(farm.day)&&farm.minutes>=660;
 const yard=()=>!room&&!riding&&!greenroads.driving&&!voyage&&pos.x<7&&pos.x>-28&&pos.z>-17&&pos.z<18;
 function visit(id){
  const a=herd.find(o=>o.id===id&&o.rig?.root.visible);
  if(!a||!yard()||dist(a.s,pos)>3.9||shelter())return;
  if(a.drink||a.rest)return note(a.rest?'A little nap. Come back after 2:05 for a walk!':'Time for a drink. Come play in a few minutes!');
  const p=farm.pals[id],invited=strolling?.id===id;
  option('boot',invited?'Back to grazing':'Walk with '+p.name,invited?'Let your friend roam again':'Stay in the yard · Back for meals and bedtime',()=>{
   closePanel();check=0;
   strolling=invited?null:{id,until:clock+60,day:farm.day};
   tell(invited?'Back to the grass!':'Take a little walk together.','heart')
  });
  option('ball','Play chase','Catch the rolling ball together',()=>{
   closePanel();check=0;strolling=null;
   const b=a.ball??=group(world);
   if(!b.children.length){
    oval(b,0xe44930,0,0,0,.44);ring(b,cream,0,0,0,.221,.031);
    for(const k of [-1,1])oval(b,honey,0,k*.167,0,.18);
    bake(b,false)
   }
   const centre=a.rig.root.position;
   const space=[0,1,2,3,4,5,6,7].map(j=>({x:centre.x+2.92*Math.cos(j*.7854),z:centre.z+2.92*Math.sin(j*.7854)}))
    .find(q=>canWalk(q.x,q.z)&&clearPath(centre,q)&&clearPath(pos,q));
   if(!space)return tell('Try again on open grass.','ball');
   a.game={from:pos.clone(),to:space,start:clock};perform(space,'throw');tell('Catch it, '+p.name+'!','ball')
  })
 }
 function chase(a,t){
  const game=a.game,b=a.ball;
  if(!game)return;
  const v=(clock-game.start-.18)/.84;
  if(!a.rig?.root.visible||shelter()||v>9||room){
   a.game=null;b.visible=false;a.goal='';return
  }
  const f=quietMotion.matches?1:clamp(v,0,1),x=mix(game.from.x,game.to.x,f),z=mix(game.from.z,game.to.z,f);
  b.visible=v>=0;
  b.position.set(x,ground(x,z)+.231+(1-f)*(.82+3.27*f),z);b.rotation.x=f*8;
  if(v>1&&dist(a.rig.root.position,game.to)<.71){
   celebrate(a.s,1.81,'heart');petUntil=t+.33;
   const p=farm.pals[a.id];
   if(p.playDay!==farm.day)estate.saveChange(()=>{p.playDay=farm.day;p.bond=Math.min(10,(p.bond||0)+1)});
   a.bounce=clock;a.game=null;b.visible=false;a.goal='';
   tell(p.name+' caught it!','ball')
  }
 }
 function tick(dt){
  if(petCentre.pet('marmalade')){
   if(!cat){cat=petCentre.model('marmalade');cat.root.scale.setScalar(.69)}
   const home=room?.id==='home'&&room.interior;
   const show=home||!room&&!petCentre.active().includes('marmalade')&&dist(pos,{x:farmX,z:2})<25;
   cat.root.visible=!!show;
   if(show){
    const p=home?room.root:world;
    if(cat.root.parent!==p)p.add(cat.root);
    const bed=farm.cottage.pieces.find(b=>b.type==='bed');
    const t=quietMotion.matches?0:clock,u=Math.cos(.94*t);
    const target=home&&bed?bed:butterfly.position;
    cat.root.position.set(target.x+u*1.53,home&&bed?.12+.56*clamp((.92-Math.abs(u))*7,0,1):.08,target.z+.54*Math.sin(t*.94));
    cat.root.rotation.y=-t*.94;cat.animate(t,1.24,!home&&Math.abs(u)<.24)
   }
  }
  if(strolling&&(!yard()||clock>strolling.until||strolling.day!==farm.day||shelter()))strolling=null;
  if(room){for(const a of herd)if(a.game)chase(a,clock);return}
  const t=quietMotion.matches?0:clock;
  if(clock>check){
   check=clock+.62;
   const ids=[...new Set([...(ownWorld.get().pair||[]),...ranch.ids()])].filter(id=>ranch.ids().includes(id));
   for(const [j,a] of herd.entries()){
    const id=ids[j];
    if(a.id!==id){
     if(a.ball)a.ball.visible=false;
     a.game=null;a.rig?.root.removeFromParent();a.id=id;a.rig=null;
     if(!id)continue;
     const rig=a.rig=herdArt.make(ranch.breed(id),world,id);
     a.s.title='Say hello';a.s.art=ranch.breed(id);
     const gate=yardGate(j);
     rig.root.position.set(gate.x,ground(gate.x,gate.z),gate.z);
     contact(rig.root,0,0,rig.bird?1.18:2.27,rig.bird?1.19:2.51,.069);
     a.path=[];a.goal='';a.stride=rig.offset
    }
    if(!id)continue;
    const p=a.rig.root.position,minute=farm.minutes;
    const home=shelter()||minute>1110+j*3||minute<420+j*3;
    a.rest=!home&&minute>775&&minute<845;
    a.drink=!home&&minute>610&&minute<658;
    const turn=Math.floor((minute+j*4)/65);
    if(home||a.drink||a.rest){
     if(strolling?.id===id)strolling=null;
     if(a.game){a.game=null;a.ball.visible=false}
    }
    const alongside=strolling?.id===id&&yard()&&dist(p,pos)<18;
    const buddy=alongside?openSpot(pos.x+1.64*Math.cos(heading),pos.z-1.64*Math.sin(heading)):null;
    const goal=a.game?'play/'+a.game.start:buddy?'walk/'+Math.round(buddy.x*2)+'/'+Math.round(buddy.z*2):home?'barn/'+barnSite.x+'/'+barnSite.z:a.drink?'water':farm.day+'/'+turn+'/'+!!read().meadow;
    if(goal!==a.goal){
     const q=a.game?.to||buddy||(home?yardGate(j):pastureStop(j,turn,a.drink));
     a.goal=goal;a.path=clearPath(p,q)?[q]:walkingLeg(p,q,.24,true)
    }
    a.rig.root.visible=minute<1140&&minute>=420+j*3&&(!home||a.path.length>0)&&dist(pos,p)<39
   }
  }
  for(const a of herd){
   if(!a.rig)continue;
   if(a.game)chase(a,clock);
   const r=a.rig.root,p=r.position,q=a.path[0],moving=q&&!a.rest&&destination!==a.s;
   if(a.lastHop){p.y-=a.lastHop;a.lastHop=0}
   const size=.89*herdArt.size(a.id);
   if(moving){
    const d=dist(p,q),v=Math.min(1,dt*(a.rig.bird?1.51:1.28)/Math.max(.001,d));
    let x=mix(p.x,q.x,v),z=mix(p.z,q.z,v);
    // Give a passing animal room. Step around it, keeping the path intact.
    if(d>1.14&&r.visible)for(const b of herd){
     if(b===a||!b.rig?.root.visible)continue;
     const other=b.rig.root.position,dx=x-other.x,dz=z-other.z,gap=Math.hypot(dx,dz);
     const space=(a.rig.bird?.44:.84)+(b.rig.bird?.44:.84);
     if(gap>=space||gap<.001)continue;
     const slide=Math.min(1.24*dt,(space-gap)*.49)/gap;
     const u=x+slide*(dx+.51*dz),w=z+slide*(dz-.51*dx);
     if(canWalk(u,w)){x=u;z=w}
    }
    if(canWalk(x,z)){
     const dx=x-p.x,dz=z-p.z;
     a.stride+=Math.hypot(dx,dz)*(a.rig.bird?9.5:5.07);
     if(dx*dx+dz*dz>.00001)r.rotation.y=nearAngle(r.rotation.y,Math.atan2(dx,dz),Math.min(1,dt*6));
     p.set(x,ground(x,z),z)
    }else{a.path=[];a.goal=''}
    if(v===1)a.path.shift()
   }
   a.s.x=p.x;a.s.z=p.z;
   if(!r.visible)continue;
   const nature=steward.nature(a.id);
   const looking=!moving&&!a.drink&&!a.rest&&dist(p,pos)<(nature==='Curious'?3.92:nature==='Shy'?1.27:2.35);
   if(!quietMotion.matches){
    const v=clock-(a.bounce??-1);
    const hop=v<.62?Math.sin(pi*v/.62)*.32:nature==='Playful'&&looking?.153*Math.max(0,Math.sin(3*clock))**5:0;
    p.y+=hop;a.lastHop=hop
   }
   if(!moving&&(looking||a.drink)){
    const angle=a.drink?Math.atan2(2.1-p.x,-1.86-p.z):Math.atan2(pos.x-p.x,pos.z-p.z);
    r.rotation.y=nearAngle(r.rotation.y,angle,Math.min(1,dt*3.24))
   }
   r.scale.set(size,a.rest?.63*size:size,size);
   const meal=moving||looking?0:a.drink?1:.43+.43*Math.sin(t*2.1+a.rig.offset);
   herdArt.animate(a.rig,t,a.stride,moving&&t?.7:0,meal)
  }
 }
 return {book,suggest,land,flowers,supplies,build,tick,dawn,beds,visit,shelter}
})();