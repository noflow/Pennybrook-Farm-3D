'use strict';
// Walkable landmarks are shared with the atlas, tap picking and the main action.
const brook=(()=>{
 const {read,data,change}=life,{page,trail,person,cabin,flower}=living;
 const {point,layer}=ownWorld;
 const places=[],children=[];
 const arrival=()=>farm.day%3===0||fairDay();
 const walk=id=>()=>ownWorld.go(id);
 function register(id,name,ic,x,z,open,paint,ready=()=>true){
  const s=point(id,name,ic,x,z,open,ready);
  places.push(s);
  const cover={dairy:[2.49,1.3,2.11,0,-.72],jun:[2.89,1.52,2.38,0,-.64],forest:[3.85,3.73,5.62,0,-1.7]};
  s.root=layer(x,z,()=>openBeds()&&ready()?(id==='dairy'?'stock'+homemade.shelf().map(item=>item.i).join('-')+':'+farmPride.key():id==='playpark'?1+townLife.repairs():id==='islet'?1+(read().island||0):1):0,(g,n)=>{
   const base=group(g,0,outdoorGround(x,z)-g.position.y,0);paint(base,n)
  },cover[id])
 }
 function outings(msg=''){
  page('Where shall we go?','compass',life.menu,msg);
  const tile=simpleUI.grid();
  tile('atlas','Map',openValleyMap);
  tile('compass','Faraway trails',()=>faraway.book());
  tile('town','Village life',()=>porchClub.menu());
  tile('fish','Fishing',()=>goTo('fish'));
  tile('town','Town',()=>goTo('square'));
  tile('orders','Adventures',()=>adventures.show());
  for(const s of places)if(ownWorld.enabled(s))tile(s.art,s.title,walk(s.id),room?'Walk there':Math.ceil(dist(pos,s))+' m away');
  tile('tent','Pine camp',walk('pine'));tile('horse','Ride & race',()=>chapter()>=3?rideSchool.go():growing.path(),chapter()<3?'Sell a crop':'Borrow a pony');
  tile('diamond','Echo grotto',walk('echo'));
  tile('home','My house',()=>seasonsBook.home());
  tile('star','Five years',()=>seasonsBook.story());
  tile('compass','All trails',()=>ownWorld.menu());littleMenu.tidy()
 }
 function remember(id){
  const arc=read().arcs?.[id];
  if(arc&&arc.day>=farm.day-1)return arc.stage===3?'We did it! Let’s put our adventure in the paper.':arc.day===farm.day?'Meet me tomorrow for the next part of our plan!':'Time for our adventure! Look under Village life, then Our friends.';
  if(read().chest&&read().chest>=farm.day-2)return ['That old seed tin! Grandma always tucked one under the oak.','I drew the island on that map!','Will you plant one of those seeds for me?','That shiny tin used to hold my biscuits.','I made the latch for that box.'][id];
  if(read().customerDay===farm.day&&id===3)return 'The smell from your little shop reached my kitchen!';
  if(farm.beginning?.dates?.[3]>=farm.day-1&&id===4)return ranch.owns('hen')?'Has '+farm.pals.hen.name+' tried the new nest?':'What a sturdy barn! Harvest Market sells hens for 35 coins.';
  if(farm.beginning?.dates?.[2]>=farm.day-1&&id===3)return 'Your first harvest went straight into my soup pot!';
  if(farm.day%3===0&&id===2)return 'Look behind Clover Seeds. Jun has brought seeds.';
  if(rains(farm.day)&&id===1)return 'Rain makes rings on the water. Look between the rings for fish.'
 }
 function post(g,colour){
  box(g,timber,0,.64,0,.14,1.34,.14);
  box(g,colour,0,1.22,0,.98,.65,.18);gem(g,0xffec86,0,1.22,.13,.4,.48,.13);
  for(const side of [-1,1])flower(g,.45*side,.08,colour)
 }
 function oak(g){
  tube(g,0x74422a,0,1.52,0,.44,.85,3.26);
  for(let j=0;j<6;j++){
   const a=j*2.4,x=Math.sin(a),z=Math.cos(a);
   rod(g,0x835435,[0,1.48,0],[1.4*x,3.25,1.4*z],.22);
   oval(g,[0x3d805b,0x71aa4b,0x98bb52][j%3],x,3.55+j*.18,z,2.87,2.14,2.57)
  }
  for(const k of [-1,1])gem(g,0x9affea,k*.44,.86,.61,.18,.36,.26)
 }
 function park(g,n){
  post(g,0x2a9289);
  for(const x of [-1,1])rod(g,timber,[x,0,-1.4],[x,2.24,-1.4],.075);
  box(g,0xffad38,0,2.24,-1.4,2.28,.16,.19);
  for(const x of [-.38,.38])rod(g,cream,[x,2.24,-1.4],[x,.57,-1.4],.033);
  box(g,0x22988b,0,.56,-1.4,.96,.13,.47);
  if(n>=2)makeOrnament(g,'bench',1.91,-1.43,0);
  if(n>=3)for(let j=0;j<6;j++)flower(g,1+j*.37,-.6,0xff9daf);
  if(n>=4)box(g,0xef7153,-1.76,.77,-1.24,.7,.13,2.32).rotation.x=.63;
  if(n>=5){const c=group(g,-1.82,0,.37);c.scale.setScalar(.37);cabin(c,0xfcba62)}
 }
 function build(){
  register('forest','Forgotten Forest','wood',-44,5,()=>secrets.enter(0),g=>{oak(group(g,0,0,-1.7));post(g,0x28766b)});
  register('deep','Glow lake','diamond',-30,-22,()=>secrets.enter(1),g=>{
   for(let i=-2;i<=2;i++)gem(g,i%2?0x78f6ea:0xb59af4,i*.5,.62,-.44,.6,1.6-.42*Math.abs(i),.9).rotation.z=-i*.26;
   post(g,0x50488f)
  });
  register('islet','Secret ferry','sailboat',-16,60,()=>secrets.enter(2),g=>{
   oval(g,0xb77245,0,.21,-.49,2.34,.68,1.08);box(g,cream,0,.55,-.49,1.14,.12,.78);post(g,0x317bbc)
  });
  register('playpark','Playground','star',20.25,5.42,playground,park);
  register('jun','Jun’s cart','bag',42.54,-11.42,()=>homemade.merchant(),g=>{
   const w=group(g,0,0,-.64);w.scale.setScalar(.76);townLife.awning(w);
   for(const x of [-1,1])ring(g,ink,x,.41,.02,.38,.075)
  },arrival);
  // Two stalls share the north market lane. Keep the centre and bridge open.
  register('dairy','Farm shop','basket',23.18,-15.04,()=>homemade.shop(),g=>{
   highStreet.display(g);farmPride.flag(g)
  },()=>chapter()>=3);
  register('fairlife','Village fair','star',24.24,6.35,()=>seasonsBook.fair(),g=>{post(g,0xea6955);for(const i of [-1,1])oval(g,i===1?0xffaf24:0x7ebcff,i*.38,1.76,0,.45,.57,.47)});
  register('board','Help the town','build',22.96,-6.46,()=>seasonsBook.story(),g=>post(g,0x247779));
  for(let i=0;i<2;i++){
   const rig=farmer({...farm.look,...villagers[i],name:i?'Ollie':'Mina',shirt:i?2:4,npc:true}),root=group(world);
   root.add(rig.root);root.scale.setScalar(.72);
   const bike=i?cycleClub.model(root,{colour:2}):null;
   const s=point('kid'+i,i?'Ollie':'Mina','talk',22,3,()=>invite(i),()=>farm.minutes<1130&&farm.minutes>=460);
   s.local=true;children.push({rig,bike,s,root})
  }
  weather();ownWorld.sync()
 }
 let rainbow,puddles,snow;
 function weather(){
  rainbow=group(world,12,1,-17);
  [0xff786c,0xffaa47,0xffeb74,0x76dc9b,0x6bcaf1,0xb9a0f7].forEach((c,i)=>{
   const m=new T.Mesh(new T.TorusGeometry(12-i*.35,.19,6,48,pi),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.64,depthWrite:false}));
   rainbow.add(m)
  });
  puddles=group(world);snow=group(world);
  for(let j=0;j<23;j++){
   const x=1+24*Math.sin(j*9.72),z=10*Math.cos(j*4.15);
   oval(puddles,0x8cc2d2,x,.045,z,1.6,.045,.76);
   oval(snow,0xeaf7ff,x,0,z,2.43,.8,1.58);
  }
  bake(puddles,false);bake(snow,false);
  rainbow.visible=snow.visible=puddles.visible=false
 }
 function mist(){
  if(!room&&farm.minutes<525&&(farm.day%2===0||rains(farm.day)))scene.fog.density+=.017*clamp((525-farm.minutes)/77,0,1)
 }
 function tick(dt){
  const t=clock,wet=rains(farm.day),later=farm.day>1&&rains(farm.day-1),frost=seasonIndex()===3;
  rainbow.visible=!frost&&!wet&&later&&farm.minutes<755;
  puddles.visible=!frost&&(wet||later&&farm.minutes<690);
  snow.visible=frost;snow.scale.y=.092+.761*surface.snowPack.value;
  groves.tick();
  children.forEach(({s,rig,root,bike},i)=>{
   root.visible=!!openBeds()&&s.ready();
   if(!root.visible)return;
   if(destination!==s&&dist(pos,s)>2){
    const u=t*(i?.71:.5)+pi*i;
    s.x=23.72+1.23*Math.sin(u);s.z=3.39+.79*Math.cos(u);
    root.rotation.y=Math.atan2(1.43*Math.cos(u),-1.1*Math.sin(u))
   }
   root.position.set(s.x,ground(s.x,s.z),s.z);
   const moving=destination!==s&&dist(pos,s)>2;
   if(dist(pos,s)>26)return;
   rig.animate(dt,t,moving&&!bike?1.5:0,false,bike?{pedal:moving?t*4:.01}:{wave:moving?0:.65});
   if(bike&&moving)bike.wheels.forEach(w=>w.rotation.x=t*3.2)
  })
 }
 function invite(i){
  page(i?'Ollie':'Mina','heart',outings);
  note(i?'My bike bell went ding, and something in the old oak rang back. Come look!':'Race you to the slide! I can see the ferry from the top.');
  option('boot',i?'Look for the oak':'Play together','Walk with me',walk(i?'forest':'playpark'));
  option('raceFlag','Play with friends','Tag, hide-and-seek or a bike race',walk('playpark'));
  option('sprout','Schoolhouse','Try a puzzle',()=>townLife.square())
 }
 function playground(){
  fieldTrip.launch({title:'The tree swing',art:'star',back:outings,setup(a){
   living.meadow(a);a.people=[];
   a.object(-2,0,g=>{for(const x of [-1,1])for(const z of [-.64,.64])rod(g,timber,[x,0,z],[x,2.74,0],.105);
    box(g,0xffb631,0,2.75,0,2.46,.19,.19)});
   const swing=group(a.scene,-2,2.74,0);
   for(const x of [-.43,.43])rod(swing,cream,[x,0,0],[x,-2.19,0],.035);
   box(swing,0x248e8a,0,-2.19,0,1.14,.14,.64);
   a.object(2,0,g=>{
    for(const x of [-.56,.56])box(g,timber,x,1.01,-1.5,.12,2.12,.14);
    for(let i=0;i<6;i++)box(g,0xfbb947,0,.26+i*.34,-1.53,1.13,.09,.14);
    box(g,0xe95741,0,1.04,.11,1.17,.13,3.7).rotation.x=.519;
    for(const s of [-1,1])rod(g,cream,[s*.57,2.16,-1.51],[s*.57,.33,1.76],.06)
   });
   const ball=a.object(0,3,g=>oval(g,0xff9925,0,.29,0,.54));
   let mode='',start=0,played=new Set();
   const play=m=>{if(a.locked)return;mode=m;start=a.time;a.locked=a.busy=true;played.add(m)};
   a.labelText=()=>played.size+'/3 · Playground';a.clue=()=> 'Tap a star to play';
   for(const [x,z,m] of [[-2,0,'Swing'],[2,-1.7,'Climb & slide'],[0,3,'Kick ball']])
    a.point(x,z,m,()=>play(m),{name:m,ready:()=>!played.has(m)||played.size===3,approach:{x,z:z+.98}});
   playClub.join(a);
   a.step=()=>{
    if(!mode)return;
    const u=Math.min(1,(a.time-start)/(mode==='Swing'?3.2:2.1));
    if(mode==='Swing')swing.rotation.x=.68*Math.sin(4*pi*u)*Math.sin(pi*u);
    if(mode==='Kick ball')ball.position.set(0,Math.abs(Math.sin(3*pi*u))*(1-u)*2,3-5*Math.sin(pi*u));
    if(u===1){
     if(mode==='Climb & slide'){a.p.x=2;a.p.z=1.82}
     mode='';a.busy=a.locked=false;
     if(played.size===3&&!read().playBadge)a.save(()=>{data().playBadge=true;farm.coins+=5;return true},()=>a.praise('Play badge! +5 coins'));
     else a.praise('Again?')
    }
   };
   a.mountPose=()=>{
    const r=a.farmer.root;
    if(mode==='Swing'){const b=swing.rotation.x;r.position.set(-2,2.74-2.1*Math.cos(b),-2.1*Math.sin(b));r.rotation.y=0;return {pedal:.02}}
    if(mode==='Climb & slide'){
     const u=clamp((a.time-start)/2.1,0,1),v=clamp((u-.51)/.49,0,1)**1.6;
     r.position.set(2,.06+1.95*(Math.min(1,u/.51)-v),-1.61+3.4*v);r.rotation.y=v?0:pi;
     return {pedal:u<.5?u*26:.02}
    }
   }
  }})
 }
 const pages=[
  ['Forgotten Forest','Grandma’s first tree','I planted the oak to mark the way home. Beneath it I buried the first piece of a map.'],
  ['Underground lake','The miner’s lantern','The miners followed glowing fish to safety. We hid a second map scrap inside their lantern.'],
  ['Secret island','The last boat','Uma carried us over the water. The last map scrap is under the bell at her old landing.']
 ];
 function journal(i,msg=''){
  const found=read().pages&(1<<i);
  page(pages[i][0],['wood','fish','sailboat'][i],outings,msg);
  note(found?pages[i][2]:'A torn page is hidden here. Can you follow the trail?');
  option('boot','Explore on foot','Walk, look around or follow the fireflies',()=>secrets.enter(i));
  option('orders',found?'Walk the trail again':'Find the missing page',life.pageCount()+' of 3 map pieces',()=>quest(i));
  if(i===1)option('fish','Fish by lantern light',read().fished===farm.day?'Come back tomorrow':'Two kinds of glowing fish',glow,read().fished===farm.day);
  if(i===2)settlement();
  if(i===0&&read().pages===7&&!read().chest)option('diamond','Dig under the oak','Follow the map you put together',treasure);
  if(found)option('boot',read().pages===7?'Back to the oak':'Next map piece',read().pages===7?'Forgotten Forest':'Follow Grandma’s clues',walk(life.nextPage()));
  if(i===0)option('tent','Stay until dark','Pitch a tent and listen for owls',wildPaths.camp);
  option('pawPrint','Legendary tracks',['White stag','Golden fox','Snowy owl'][i],()=>legend(i))
 }
 function land(a,i){
  if(i===1)return wildPaths.cavern(a);
  if(!i){
   for(let j=0;j<13;j++){
    const u=2.38*j;a.object(6.4*Math.sin(u),6.4*Math.cos(u),g=>valleyWorks.pine(g,0,0,1.4+j%3*.25))
   }
   a.object(0,-3.6,oak);
   for(let j=0;j<10;j++)a.object(Math.sin(j)*2,3-j*.65,g=>flower(g,0,0,0xffdd65))
  }else{
   a.object(0,0,g=>{box(g,0x3eabcf,0,.037,0,50,.055,50);oval(g,0xffda96,0,.07,0,14,.21,14);oval(g,0x97cc64,0,.12,0,11,.21,11)});
   for(let j=0;j<(read().island||0);j++)a.object(j?3:-3,-3,g=>{g.scale.setScalar(.61);cabin(g,j?0x409f99:0xf59354)});
   person(a,3,2,1)
  }
 }
 function quest(i){
  const words=[['Follow petals','Lift the ivy','Read the oak'],['Light lantern','Cross stones','Open the tin'],['Moor boat','Ring bell','Meet Uma']][i];
  trail({title:pages[i][1],art:'orders',back:()=>journal(i),steps:[[1,2,words[0],'Look left.'],[-2,0,words[1],'There’s a folded page!'],[i===2?2:0,i===2?1:-2,words[2],pages[i][2]]],
   build(a){land(a,i);a.object(-2,0,g=>{tube(g,timber,0,.69,0,.08,.08,1.45);gem(g,0xffc446,0,1.39,0,.63,.6,.61)})},
   record:(_,n)=>{if(n===3)data().pages=(read().pages||0)|(1<<i)},finish:()=>journal(i)})
 }
 function treasure(){
  let boxTop;
  trail({title:'Three torn corners',art:'diamond',back:()=>journal(0),steps:[[-3,2,'Match edge','A bend in the creek.'],[2,0,'Turn map','The roots make an X.'],[0,-2,'Dig','A seed tin and 25 coins!','pickaxe']],
   build(a){land(a,0);boxTop=a.object(0,-2,g=>{box(g,0xd88d36,0,.42,0,1.27,.82,.8);box(g,honey,0,.85,0,1.28,.16,.85)})},
   draw:a=>boxTop.visible=a.n===3,record:(_,n)=>{if(n===3){if(read().chest||read().pages!==7)return false;data().chest=farm.day;farm.stock[4]+=3;farm.coins+=25}},finish:()=>journal(0)})
 }
 function settlement(){
  const k=read().island||0;
  if(k<2)option('build',k?'Rebuild the bakery':'Mend Uma’s cottage','Bring 2 wood and 1 stone',()=>{
   trail({title:'Island neighbours',art:'home',back:()=>journal(2),steps:[[-3,1,'Stack wood','Time for a roof.'],[1,0,'Hammer','Welcome home!','hammer']],
    build:a=>land(a,2),record:(_,n)=>{if(n===2){if((read().island||0)!==k||!paySupplies({wood:2,rock:1}))return false;data().island=k+1}},
    finish:()=>journal(2,k?'Nico has opened the island bakery!':'Uma has moved back in!')})
  },owned('wood')<2||owned('rock')<1);
  if(k)option('talk','Talk to Uma','Island boatbuilder',()=>journal(2,'“I saved your grandma’s oars. Would you like to see her map?”'));
  if(k===2)option('wheat','Nico’s bakery','One free loaf a day',()=>change(d=>{if(d.loaf===farm.day)return false;d.loaf=farm.day;pack('Bread')},()=>journal(2,'“Fresh from the oven!”')),read().loaf===farm.day)
 }
 const glowing=['Lantern dace','Starfin'];
 for(const name of glowing)extras[name]={price:22,icon:'fish'};
 function glow(){
  const name=glowing[farm.day%2];let fish;
  trail({title:name,art:'fish',back:()=>journal(1),steps:[[-2,1,'Cast','Follow the flash.'],[2,.3,'Hook','Bring it to shore!'],[0,.4,'Reel',name+' in your bag!']],
   build(a){land(a,1);fish=a.object(0,-2,g=>{oval(g,0x93fff6,0,0,0,1.04,.51,.43);gem(g,0xffdd8a,-.52,0,0,.45,.62,.22);oval(g,ink,.28,.06,.16,.09)});
    fish.add(new T.PointLight(0x35fffd,2,3))},
   update(a,t){fish.position.set(1.51*Math.sin(t*2),.24,-2+.62*Math.cos(t*2));fish.rotation.y=Math.cos(t*2)>0?0:pi},
   record:(_,n)=>{if(n===3){if(read().fished===farm.day)return true;data().fished=farm.day;pack(name);farm.catches[name]=(farm.catches[name]||0)+1}},
   finish:()=>journal(1,'One keeper each day. Display it in your basement tank.')})
 }
 function legend(i){
  let wild;
  const name=['White stag','Golden fox','Snowy owl'][i];
  trail({title:name,art:'pawPrint',back:()=>journal(i),steps:[[2,3,'Find print','Quiet steps.'],[-2,1,'Listen','There! By the trees.'],[1,-2,'Watch',name+' in your notebook!']],
   build(a){
    land(a,i);wild=wildModel([1,3,4][i]);a.scene.add(wild.root);wild.root.position.set(1,.17,-2);
    wild.rig.traverse(m=>{if(m.isMesh){m.geometry=m.geometry.clone();a.baked.push(m.geometry);
     const rgb=m.geometry.attributes.color;if(!rgb)return;
     for(let j=0;j<rgb.count;j++)if(rgb.getX(j)>.12)rgb.setXYZ(j,1,i===1?.55:.95,i===1?.055:.85)
    }});
    if(!i)for(const s of [-1,1])for(let j=0;j<3;j++)rod(wild.units.head,0xe7c788,[s*.19,.22,0],[s*(.22+j*.16),.85-j*.14,0],.035)
   },
   update(a,t){wild.units.head.rotation.y=Math.sin(t)*.51},
   record:(_,n)=>{if(n===3&&!(read().tracks&(1<<i))){data().tracks=(read().tracks||0)|(1<<i);farm.coins+=7}},
   finish:()=>journal(i,'You met the '+name+'!')})
 }
 return {oak,pages,playground,build,tick,remember,outings,mist,journal,arrival}
})();
