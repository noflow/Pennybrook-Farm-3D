'use strict';
const faraway=(()=>{
 const {page,cabin,person,meadow}=living;
 const {read,data,change}=life;
 const stops=[
  ['summit','Snowbell lodge','home',-25.6,-26.86,'Look east of Snowbell for the red chair.'],
  ['harbour','Saltwind village','fish',-31,37,'Follow the beach west from the pier.'],
  ['keep','Bramble castle','orders',-46.22,-12.51,'Take the path north of Pine camp.'],
  ['ruins','Crystal railway','diamond',-26,-24,'Look between Echo grotto and the mine.'],
  ['canopy','High oak','wood',-38,1,'Watch for a rope ladder in Pine Hollow.']
 ];
 const hint=k=>stops.find(s=>s[0]===k)?.[5]||'';
 const onMap=id=>()=>ownWorld.go(id);
 const won=k=>read().trips?.[k];
 function book(msg=''){
  page('Faraway trails','compass',porchClub.menu,msg);
  for(const [id,n,ic] of stops)option(ic,n+(won(id)?' ✓':''),hint(id),onMap(id));
  option('tent','Night away','Pack for an expedition',onMap('campYard'));
  option('star','Grandma’s clue','A different mystery every season',mystery);
  option('tractor','Deliveries','Drive a tractor or a horse cart',onMap('cartShed'))
 }
 function gate(i,msg=''){
  const [id,n,ic]=stops[i];
  page(n,ic,book,msg||hint(id));
  option(ic,won(id)?'Explore again':'Go inside',won(id)?'Badge earned':'Find the badge · 12 coins',()=>trip(i));
  if(i===1)option('basket','Harbour kitchen','Eat by the sea',()=>porchClub.dinner('',true));
  if(i===4)option('wood','Treehouse club','Visit your old oak',()=>wildPaths.oak());
  if(i===3)option('pickaxe','The mine lift','Mine carts and hidden chambers',()=>goTo('mine'));
  if(i===0)option('home','Visit Snowbell','Rescue a snow hare',onMap('snow'));
  if(i===2&&won('keep'))note('Grandma’s rubbing shows a ferry where the woods stand now. The old river once ran through the castle gate.')
 }
 function tower(g,x,z,roof){
  tube(g,0x908b91,x,1.64,z,1,1.23,3.29,9);tube(g,roof,x,4,z,.057,1.34,1.86,9);
  for(let n=0;n<3;n++)box(g,0x392d44,x,1+n*.78,z+1.04,.21,.49,.116)
 }
 function beacon(g,x,z){
  for(let n=0;n<6;n++)tube(g,n%2?0xd44534:cream,x,.476+n*.937,z,1.18-n*.101,1.281-n*.101,.94,12);
  tube(g,ink,x,5.66,z,1.05,1.05,.18);
  tube(g,0xffdc5f,x,6.18,z,.66,.66,.96);
  tube(g,ink,x,6.94,z,.053,.96,.73)
 }
 function trophy(g,x,z,c){
  tube(g,timber,x,.491,z,.17,.22,.981);
  gem(g,c,x,1.24,z,.52,.68,.45);gem(g,cream,x-.04,1.32,z+.205,.114)
 }
 function trip(i){
  const [id,title,art]=stops[i],back=()=>gate(i);
  fieldTrip.launch({title,art,back,width:7,depth:7,ice:i===0,setup(a){
   let stage=0,ride=null,up=0,shut,cart,splash=[],mount,door,clue='';
   const ice=i===0,mine=i===3,tree=i===4;
   a.view={up:6.12,away:7.7,look:1.26};
   a.labelText=()=>clue||title+' · '+(stage+1)+' / 4';
   a.clue=()=>clue||'Follow the star';
   function next(text){stage++;clue='';a.praise(text)}
   function complete(text){
    const first=!won(id);
    a.save(()=>{
     if(first){(data().trips??={})[id]=farm.day;farm.coins+=12}return true
    },()=>{clue='Badge found';a.finish(text+(first?' · +12 coins':''),back)})
   }
   function point(n,x,z,verb,fn,opts={}){
    a.point(x,z,verb,fn,{name:verb,ready:()=>n===stage,approach:{x,z:z+.91},...opts})
   }
   function travelTo(x,z,h,word){
    if(quietMotion.matches){up=h;a.p.set(x,.08,z);return next(word)}
    a.locked=a.busy=true;a.to=null;
    ride={start:a.time,p:a.p.clone(),x,z,h,was:up,word};a.praise('Hold on!')
   }
   if(!mine)meadow(a,ice);
   if(ice){
    a.object(0,0,g=>{
     cabin(group(g,-3,0,1),0x8b4f32,0xfffaf1);
     for(let j=0;j<7;j++)gem(g,0x89adbf,-7+j*2.32,0,-8,5,6+j%3,4,1);
     for(const z of [-5,3]){box(g,ink,2,2.38,z,.13,4.76,.13);box(g,ink,1.38,4.73,z,1.57,.12,.14)}
     rod(g,ink,[1,4.73,3],[1,4.73,-5],.033);
     box(g,0xc2e8fa,1,1,-5.33,12,2,4.8);
     for(const x of [-.44,2.44])gem(g,0x6187a6,x,2.56,-6,2.44,4.1,2.06);
     gem(g,0x283551,1,2.9,-6.19,2.76,3.51,1.26);
     trophy(group(g,0,2,0),3,-4.55,0x49c6de)
    });
    cart=a.object(1,3,g=>{
     box(g,0xd7443d,0,.46,0,1.31,.16,.75);box(g,0xb62f2b,0,.8,.36,1.31,.66,.13);
     for(const s of [-1,1])rod(g,ink,[s*.59,.41,0],[s*.59,2.22,0],.051)
    });
    mount=a.object(1,3,g=>box(g,ink,0,.5,0,.086,1,.086));
    point(0,-2,2.64,'Lift pass',()=>next('A chair is waiting.'));
    point(1,1,3,'Ride lift',()=>travelTo(1,-4,2,'A cave behind the lodge!'));
    point(2,3,-4.55,'Take lantern',()=>next('The wall shines blue.'));
    point(3,1,-5.9,'Find cave',()=>complete('Ice flowers!'))
   }else if(i===1){
    a.object(0,0,g=>{
     box(g,0xeac38c,0,.069,0,18,.071,16);box(g,0x4aa9cb,0,.093,-7.47,26,.1,5.8);
     for(let j=0;j<12;j++)box(g,timber,0,.17,-3-j*.26,1.93,.094,.23);
     for(const x of [-4,4])cabin(group(g,x,.11,-.66),x<0?0xeb9b6e:0x6bbbba,x<0?0x436590:0x94423a);
     beacon(g,4.1,-4.26);trophy(g,-4,1.88,0xe3b34f)
    });
    cart=a.object(0,-6.15,g=>{
     oval(g,0xac4c3e,0,.26,0,2.34,.7,.91);rod(g,timber,[0,.34,0],[0,2.41,0],.059);
     for(let j=0;j<9;j++)box(g,cream,-.057*j,2.31-j*.18,0,.131+.115*j,.17,.047)
    });
    point(0,-4,1.88,'Ask at cottage',()=>next('Take this oil to the light.'));
    point(1,4.16,1.42,'Meet the cook',()=>next('Finn is waiting at the dock.'));
    point(2,0,-4.44,'Signal Finn',()=>next('The boat is coming!'));
    point(3,4.1,-4.26,'Light beacon',()=>{const beam=new T.PointLight(0xffda65,25,12);beam.position.set(4.1,6.19,-4.26);a.scene.add(beam);complete('Safe in the harbour!')},{approach:{x:3.5,z:-3}})
   }else if(i===2){
    a.object(0,0,g=>{
     for(const x of [-4.43,4.43])tower(g,x,-3,0x564467);
     for(const s of [-1,1]){
      box(g,0x99949f,s*2.68,1.39,-2.46,3.18,2.78,.69);
      for(let j=0;j<3;j++)box(g,0x817a89,s*(1.44+j),3,-2.46,.56,.68,.74)
     }
     trophy(g,-3,2.21,honey);trophy(g,3,2.21,0x237594);
     box(g,timber,0,.59,-5.73,1.21,.94,.89);box(g,honey,0,.65,-5.73,.22,1,.96)
    });
    door=a.object(0,-2.53,g=>{box(g,timber,0,1.45,0,2.22,2.9,.38);gem(g,honey,.63,1.22,.21,.28)});
    a.object(0,1.2,g=>{gem(g,stone,0,.42,0,1.23,.91,.87);for(const s of [-1,1])gem(g,s<0?honey:0x237594,.16*s,.57,.31,.201)});
    point(0,0,1.2,'Read stone',()=>{next('Sun first, then water.');clue='Sun, then water'});
    for(const j of [0,1])for(const [colour,x] of (j?[['blue',3]]:[['gold',-3],['blue',3]]))point(1+j,x,2.21,colour==='gold'?'Sun key':'Water key',()=>{
     if((j===0)!==(colour==='gold')){stage=1;clue='Sun, then water';a.praise('Try gold first.');return}
     if(j){door.visible=false;next('A secret room!')}else{next('Now find water.');clue='Water key'}
    },{name:colour+' key'});
    a.blocked=p=>p.z< -2.12&&(door.visible||Math.abs(p.x)>1&&p.z> -3);
    point(3,0,-5.4,'Open chest',()=>complete('Grandma’s old river map!'))
   }else if(mine){
    a.scene.background.setHex(0x322e50);
    a.object(0,0,g=>{
     box(g,0x554960,0,-.48,0,32,1,32);
     for(let j=0;j<25;j++){
      const x=(j%2?1:-1)*(6.38+Math.cos(j)),z=j*.61-7;
      gem(g,0x423853,x,1,z,2.62,4.79,3.13);
      gem(g,j%3?0x9f71ff:0x44cfe4,x*.795,.91,z,.729,1.28+j%3,.796)
     }
     for(const x of [-.49,.49])box(g,0xaba6aa,x,.157,0,.088,.113,9);
     for(let j=0;j<15;j++)box(g,timber,0,.074,-4+j*.59,1.64,.08,.17);
     for(const x of [-3,3])tube(g,stone,x,1.64,-5,.48,.58,3.28,8);
     box(g,stone,0,3.56,-5,7,.66,1.66);trophy(g,3,-2,0xb76fff);
     box(g,0x56bfe2,-3.37,2,-4.3,1.42,4,.34)
    });
    for(let j=0;j<9;j++)splash.push(oval(a.scene,0xadfaff,-3.37+.58*Math.cos(j*7),2,-4.09,.156,.49,.128));
    cart=a.object(0,3,g=>{box(g,0x907377,0,.54,0,1.41,.76,1.64);for(const s of [-1,1])for(const j of [-1,1])oval(g,ink,.63*s,.271,.54*j,.226,.46,.46)});
    point(0,0,3,'Start cart',()=>travelTo(0,-2.77,0,'A waterfall underground!'));
    point(1,-3,-4,'Search spray',()=>next('A purple stone.'));
    point(2,3,-2,'Fit crystal',()=>next('The old arch glows.'));
    point(3,0,-5,'Read ruins',()=>complete('The miners carved a star.'))
   }else{
    a.object(0,0,g=>{
     for(const x of [-4,4]){
      tube(g,timber,x,2,0,.64,.79,4.1);
      gem(g,0x578633,x,5.19,-1.86,5.06,4.08,4.52,1)
     }
     for(let j=0;j<20;j++)box(g,honey,-4.75+.5*j,2.94,1,.464,.15,1.5);
     for(const z of [.21,1.8])rod(g,timber,[-4.74,3.62,z],[4.74,3.62,z],.048);
     for(const x of [-4.373,-3.627])box(g,timber,x,1.52,1.84,.091,3,.095);
     for(let j=0;j<9;j++)box(g,honey,-4,.26+.34*j,1.84,.821,.094,.087);
     const h=group(g,4,3,-.61);h.scale.setScalar(.59);cabin(h);
     tube(g,0xbf782d,0,3.18,.53,.431,.234,.315);
     for(let j=-1;j<2;j++)oval(g,0xb6e9ff,j*.187,3.384,.53,.224,.253,.195)
    });
    point(0,-4,2,'Climb ladder',()=>travelTo(-4,1,3,'Up in the leaves!'));
    point(1,0,.52,'Look at nest',()=>next('Three blue eggs.'));
    point(2,4,.87,'Knock twice',()=>next('A hidden treehouse!'),{approach:{x:3.74,z:1.12}});
    point(3,4,.88,'Read the wall',()=>complete('Mina and Ollie were here!'));
    a.blocked=p=>up>0&&(Math.abs(p.z-1)>.83||Math.abs(p.x)>4.87)
   }
   a.mountPose=()=>ride&&!tree?{seated:true}:ride?{reach:1}:null;
   a.step=()=>{
    if(!ride)return;
    const u=Math.min(1,(a.time-ride.start)/2.68),f=u*u*(3-2*u);
    a.p.set(mix(ride.p.x,ride.x,f),0,mix(ride.p.z,ride.z,f));up=mix(ride.was,ride.h,f);
    if(u===1){const word=ride.word;ride=null;a.locked=a.busy=false;next(word)}
   };
   a.animate=t=>{
    if((ice||mine)&&stage<2)cart.position.set(ice?1:0,up,ride?a.p.z:stage&&mine?-2.77:3);
    if(ice){
     if(stage>1)cart.position.set(1,2,-4);
     mount.position.set(1,up+2.22,cart.position.z);mount.scale.y=Math.max(.12,2.52-up)
    }
    if(i===1){cart.position.y=.07*Math.sin(t*2.9);cart.position.x=1.5*Math.sin(t*.65)}
    for(const [k,p] of splash.entries())p.position.y=4-((k*.46+t*3)%4);
    a.farmer.root.position.y=up+(ride&&mine?.55:.097);
    a.shadow.position.y=up+.069;a.mark.position.y=up+.14;
    if(up>0)for(const pt of a.items)pt.badgeHeight=up+1.35
   };
   a.placeCamera=(cam,c,portrait)=>{cam.position.set(c.x,up+(portrait?7.74:6.21),c.z+7.83);cam.lookAt(c.x,up+1.32,c.z-.87)}
  }})
 }
 function camp(msg=''){
  page('Woodland camp','tent',book,msg);
  const kit=read().pack||0;
  const names=['Tent','Lantern','Marshmallows'];
  for(const [j,n] of names.entries())option(['tent','sun','basket'][j],n,kit&1<<j?'Packed ✓':'Put in your backpack',()=>change(d=>{d.pack=kit|1<<j},camp,camp),!!(kit&1<<j));
  if(kit!==7)return;
  const ids=villagers.map((v,i)=>i).filter(i=>farm.friends[i]);
  if(!ids.length)option('talk','Meet a friend','Take a walk together first',()=>visitNeighbour(1));
  for(const id of ids)option(portraitKey(id),'Invite '+living.name(id),'Pitch a tent together',()=>overnight(id))
 }
 function overnight(id){
  let tent,roast;
  living.trail({title:'Camp with '+living.name(id),art:'tent',back:camp,
   steps:[[-3,1,'Pitch tent','Can you see the stars?'],[0,0,'Toast marshmallow','Crispy outside, soft inside!'],[3,-1,'Tell a story',[
    'Clover once dug a tunnel to my porch.','A silver fish once towed my boat home.','A seed slept for a hundred summers.','Grandma made a pie as big as a bed.','My first cart had square wheels!'
   ][id]],[-3,1,'Zip up tent','All tucked in.']],
   build(a){
    townLife.dusk(a);person(a,id,2,-.83);a.dog();
    tent=a.object(-3,1,g=>makeOrnament(g,'tent',0,0));
    roast=a.object(0,0,g=>{rod(g,timber,[0,1.25,0],[0,.45,1.42],.036);oval(g,white,0,1.23,0,.33,.37,.31)});
    a.object(3,-1,g=>trophy(g,0,0,0xeed562))
   },
   draw(a){tent.visible=a.n>=1;roast.visible=a.n===1},
   update(a,t){a.people[0].rig.root.userData.wave=a.n===2?.84:0;roast.rotation.y=.31*Math.sin(t*2)},
   record(_,n){if(n===4){data().camp=farm.day;data().guest=id}},
   finish:()=>{
    page('Under the stars','moon',camp);
    option('moon','Sleep at camp','End this day and wake up with a story',()=>{
     if(chapter()===0)return growing.path();
     if(!estate.saveChange(()=>{data().sleeping=farm.day;data().pack=0;return true}))return camp(estate.retry());
     morning()
    },chapter()===0);
    option('home','Play a little longer','Stay on this day',closePanel)
   }
  })
 }
 function wake(){
  if(read().sleeping!==farm.day-1)return;
  const i=read().guest;
  if(farm.friends[i])farm.friends[i].hearts=Math.min(5,(farm.friends[i].hearts||0)+.5);
  farm.stock[0]++;delete data().sleeping;
  if(canWalk(-10,9.95))warp(-10,9.95,pi,0);
  return living.name(i)+' left a carrot seed by the tent!'
 }
 const mysteries=[
  ['A nest of petals','canopy','The birds have hidden Grandma’s brooch.','Pink petals show the way.'],
  ['The salt bell','harbour','Find the bell the tide stole.','A shell is ringing!'],
  ['Pumpkin ghosts','keep','Why is the old hall glowing?','Foxes are sleeping beside the lanterns.'],
  ['Ice mail','summit','Who left a mitten at the lodge?','Mina’s letter was in the thumb!']
 ];
 function mystery(){
  const j=seasonIndex(),[n,id,line,end]=mysteries[j];
  page(n,'star',book,line);
  if(read().mystery?.[j]===Math.ceil(farm.day/28))return note(end+' ✓');
  if(!won(id))return option('compass','First, find the badge',hint(id),onMap(id));
  option('star','Solve the mystery','Follow the tracks',()=>living.trail({
   title:n,art:'star',ice:j===3,back:mystery,
   steps:[[3,2,'Study tracks','They go into the woods.'],[-3,-1,'Ask Pip','Look under the star!'],[1,-3,'Lift the star',end]],
   build(a){
    person(a,0,-3,-1);a.object(1,-3,g=>trophy(g,0,0,0xffcd27));
    a.object(3,2,g=>{for(let k=0;k<11;k++)oval(g,0x81624c,-.48*k,.105,-.224*k+.096*(k%2),.22,.036,.31)})
   },record(_,n){if(n===3){(data().mystery??={})[j]=Math.ceil(farm.day/28);farm.coins+=15}}
  }))
 }
 let rig,vehicle,cargo,horse,passenger,chick,trailer,gateLeaf;
 const hauling=()=>read().load;
 function shed(msg=''){
  const load=hauling();
  page('Cart shed','tractor',book,msg);
  if(load){
   note(load.name+' · '+(load.horse?'Horse cart':'Tractor and trailer')+' · 12 coins for delivery');
   option('boot','Take me to the blue flag','Use the stick to drive yourself',onMap('unload'));
   option('home','Cancel and unpack','Put everything back',()=>unload(true));
   return
  }
  const draft=!!read().borrow;
  option('tractor',draft?'Borrow a tractor':'Borrow a horse cart','Switch vehicle for free',()=>change(d=>{d.borrow=!draft},shed));
  if(read().haul===farm.day)note('Delivery finished! More work tomorrow.');
  const accept=(name,type,i)=>change(d=>{
   if(d.load||d.haul===farm.day)return false;
   if(type==='logs'){if(!owned('wood'))return false;craft.bag.wood--}
   if(type==='basket'){if(!farm.goods[i])return false;farm.goods[i]--}
   d.load={type,name,i,horse:draft};return true
  },()=>{closePanel();tell('Blue flag at Finn’s farm · Tap Cart rides for a guide.','tractor')},shed);
  if(read().haul!==farm.day){
   const i=farm.goods.findIndex(v=>v>0);
   if(i>=0)option(seeds[i].icon,'Load '+seeds[i].name,'Deliver one crop to Finn',()=>accept(seeds[i].name,'basket',i));
   if(owned('wood'))option('wood','Load one log','Deliver wood to Finn',()=>accept('Log','logs',0));
   if(ranch.ids().includes('hen'))option('hen','A hen’s day out','Give '+farm.pals.hen.name+' a ride. She’ll come back.',()=>accept('Hen','hen',0));
   option('heart','Ride with Pip','Drop a passenger at Finn’s farm',()=>accept('Pip','guest',0))
  }
  option('home',read().shut?'Open gate':'Close gate','Swing the gate at the shed',()=>change(d=>{d.shut=!d.shut},shed))
 }
 function deliver(){
  if(!hauling())return book();
  page('The blue flag','tractor',shed);
  option('basket','Unload '+hauling().name,'Collect 12 coins',()=>unload(false))
 }
 function unload(cancel){
  change(d=>{
   const a=d.load;if(!a)return false;
   if(cancel){
    if(a.type==='basket')farm.goods[a.i]++;
    if(a.type==='logs')craft.bag.wood=owned('wood')+1
   }else{
    d.haul=farm.day;farm.coins+=12+(a.type==='basket'?silos.price(a.i):0)
   }
   delete d.load
  },()=>{closePanel();if(rig)rig.visible=false;tell(cancel?'All unpacked':'Delivery complete!','tractor')},shed)
 }
 function makeRig(){
  rig=group(world);vehicle=machinery.roadModel();rig.add(vehicle);
  horse=makeHorse(mounts[1],rig);
  trailer=group(rig,0,0,-2.93);
  const wood=group(trailer);
  box(wood,timber,0,.61,0,1.45,.172,1.72);
  for(const s of [-1,1]){
   box(wood,0xc68a39,s*.719,.906,0,.095,.52,1.72);
   rod(wood,ink,[s*.66,.414,0],[s*.89,.414,0],.412,12);
   rod(wood,cream,[s*.881,.414,0],[s*.896,.414,0],.239,11);
   rod(wood,timber,[s*.55,.516,.23],[s*.44,.81,2.19],.048)
  }
  bake(wood,false);
  cargo={};
  for(const k of ['logs','basket']){
   const g=cargo[k]=group(trailer,0,.892,0);daylight.boxLoad(g,k);g.scale.setScalar(1.56);bake(g,false)
  }
  passenger=farmer({...villagers[0],npc:true});trailer.add(passenger.root);passenger.root.position.y=.73;cargo.guest=passenger.root;
  chick=herdArt.make('hen',trailer);chick.root.position.y=.698;cargo.hen=chick.root
 }
 function tick(dt){
  if(gateLeaf)gateLeaf.visible=!!openBeds();
  if(gateLeaf)gateLeaf.rotation.y=nearAngle(gateLeaf.rotation.y,read().shut?0:-1.47,quietMotion.matches?1:Math.min(1,dt*6));
  const load=hauling(),active=load&&!room&&!work&&!doorMotion&&!greenroads.driving&&!cycleClub.on()&&!riding&&!lift;
  if(!active){if(rig)rig.visible=false;return}
  if(!rig)makeRig();
  rig.visible=true;rig.position.copy(pos);rig.rotation.y=heading;
  vehicle.visible=!load.horse;horse.root.visible=horse.shade.visible=load.horse;
  for(const k in cargo)cargo[k].visible=k===load.type;
  const t=quietMotion.matches?0:clock;
  const bob=load.horse?animateMount(horse,dt,t,Math.min(1,moveSpeed/4),0,false,true):0;
  for(const w of vehicle.children)if(w.userData.roadWheel)w.rotation.x+=moveSpeed*dt/w.userData.roadWheel;
  if(load.type==='guest')passenger.animate(dt,t,0,false,{seated:true,wave:t?Math.max(0,Math.sin(t*2))**6:0});
  if(load.type==='hen')herdArt.animate(chick,t,t*3,0,.27);
  hero.animate(0,t,moveSpeed,false,{riding:true,saddleY:load.horse?1.72+bob:.88,saddleLean:.074});
  if(!load.horse){hero.root.position.x-=.27*Math.sin(heading);hero.root.position.z-=.27*Math.cos(heading)}
 }
 function build(){
  stops.forEach(([id,n,ic,x,z],i)=>{
   ownWorld.point(id,n,ic,x,z,()=>gate(i));
   ownWorld.layer(x,z,()=>!!openBeds(),g=>{
    const m=group(g,0,0,-.96);m.scale.setScalar(.43);
    if(i===1)beacon(m,0,0);
    else if(i===2)tower(m,0,0,0x534c75);
    else if(i===3)for(const j of [-1,0,1])gem(m,0x835cba,j*.86,1,0,1,j?2.62:4,1);
    else if(i===4){tube(m,timber,0,1.58,0,.35,.48,3.16);cabin(group(m,0,2.93,0))}
    else cabin(m,0xac4435,0xefefef);
    trophy(g,.96,0,0xffd54b)
   })
  });
  const tent=ownWorld.point('campYard','Woodland camp','tent',-39.8,-4.7,camp);
  tent.root=ownWorld.layer(-39.8,-4.7,()=>!!openBeds(),g=>makeOrnament(g,'tent',0,0),[1.42,1.96,1.5]);
  const garage=ownWorld.point('cartShed','Cart shed','tractor',3.5,-11.6,shed);
  garage.root=ownWorld.layer(3.5,-11.6,()=>!!openBeds(),g=>{
   box(g,timber,0,1.92,-.91,2.85,.2,1.87);
   for(const s of [-1,1])box(g,timber,1.25*s,.944,-.81,.157,1.89,.172);
   daylight.boxLoad(group(g,.524,.19,-1.14),'logs')
  },[2.85,1.87,2.04,0,-.91]);
  gateLeaf=group(world,2.25,0,-12.41);gateLeaf.visible=!!openBeds();
  for(const y of [.38,.82])box(gateLeaf,honey,1.19,y,0,2.39,.14,.097);
  box(gateLeaf,cream,1.25,.61,0,2.31,.089,.09,.19);bake(gateLeaf,false);
  ownWorld.point('unload','Blue flag','tractor',26,17.25,deliver,hauling);
  ownWorld.layer(26,17.25,hauling,g=>{
   tube(g,timber,0,1.29,0,.07,.07,2.58);box(g,0x3b90e1,.55,2.36,0,1.08,.68,.07)
  })
 }
 return {book,build,hint,wake,mystery,tick,shed,camp,gate,trip,hauling}
})();