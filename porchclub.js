'use strict';
// Walk-up activities in the valley and inside the existing shops.
const porchClub=(()=>{
 const {page,person,flower}=living,{read,data,change}=life;
 const week=()=>Math.ceil(farm.day/7),go=id=>()=>ownWorld.go(id);
 const visitors=['The seed swap','Rosie’s picnic','The lantern parade','A parcel from Grandma'];
 const themes=['Cherry blossom','Summer market','Halloween pumpkins','Starlight Christmas'];
 const news=()=>visitors[(week()-1)%4];
 function menu(msg=''){
  page('Village life','town',life.menu,msg);
  const tile=simpleUI.grid();
  tile('orders','Morning paper',paper,'Day '+farm.day);
  townShow.tile(tile);
  tile('orders','Grandma’s map',()=>secrets.book(),life.pageCount()+' / 3 pages');
  tile('sprout','Hoe here',smallholding.book,'Fields & flowers');
  tile('compass','Adventures',faraway.book,'Follow the signs');
  tile('basket','Tea room',go('tea'),'Eat together');
  tile('heart','Our friends',stories,'Make a plan');
  tile('barn','Barn jobs',chapter()>=4?go('chores'):smallholding.supplies,chapter()>=4?'Care for animals':'Build Sunny Barn');
  tile('pawPrint','Pets',()=>petCentre.kennel(),'Adopt a kitten');
  tile('tractor','Cart rides',faraway.hauling()?faraway.shed:go('cartShed'),'Load & deliver');
  tile('star','Sticker book',album);
  tile('home','My rooms',decorate,'Decorate');
  tile('flower','Garden stars',beauty);
  tile('tent','Camp together',go('campYard'));
  tile('town','Town square',go('festLane'),themes[seasonIndex()]);
  tile('heart','Family visits',()=>familyVisit.menu(),'Private play');
  if(littleMenu.active())littleMenu.village(msg,[...content.querySelectorAll('.pictureTile')])
 }
 function paper(msg=''){
  page('The Pennybrook Post','orders',menu,msg);
  const mast=wardrobeElement(content,'postMast',dateOf(farm.day)+'   •   '+horizon.outlook(farm.day));
  mast.setAttribute('role','heading');mast.setAttribute('aria-level',3);
  townShow.link();
  const birthdayKid=villagers.findIndex((v,i)=>birthday(i));
  if(birthdayKid>=0)option('heart','Happy birthday, '+living.name(birthdayKid)+'!','Throw a surprise party',townLife.square);
  option('star',fairDay()?fairName()+' today!':themes[seasonIndex()]+' week',news()+' · Meet by the fountain',go('festLane'));
  const ready=farm.beds.filter(b=>b&&b.age>=seeds[b.id].days).length;
  if(ready)option('basket',ready+' ripe in the garden','Bring a basket',()=>goTo('garden'));
  const prices=seeds.map((s,i)=>[s.name,silos.price(i)]).filter((_,i)=>farm.goods[i]||farm.stock[i]||i<3).sort((a,b)=>b[1]-a[1]).slice(0,3);
  option('coin','Today’s market',prices.map(p=>p.join(' ')).join(' · '),()=>goTo('produce'));
  const next=['summit','harbour','keep','ruins','canopy'].find(k=>!read().trips?.[k]);
  if(next)option('compass','An explorer’s tip',faraway.hint(next),go(next));
  if(read().surprise!==week())option('parcel','Open your weekly surprise','A gift from '+living.name(week()%5),()=>change(d=>{
   if(d.surprise===week())return false;
   d.surprise=week();farm.stock[[0,1,7,2][(week()-1)%4]]+=2
  },()=>paper('Two '+seeds[[0,1,7,2][(week()-1)%4]].name+' seeds!'),paper));
  option('flower','Farm beauty',score()+' / 5 stars · Tips from Pip',beauty);
  option('star','Discoveries',sightCount()+' wildlife friends · '+Object.keys(farm.catches).length+' fish species',album)
 }
 const beautyList=()=>[
  ['Plant flowers',!!read().lawn?.bloomed||farm.yard.items.some(p=>['posies','pot','sunflower'].includes(p.type))],
  ['Lay three path tiles',farm.yard.items.filter(p=>pathTile(p.type)).length>=3],
  ['Build a fence',farm.yard.items.some(p=>fenceTile(p.type))],
  ['Make a place to sit',farm.yard.items.some(p=>['bench','picnic','parasol','chair'].includes(p.type))],
  ['Light the garden',farm.yard.items.some(p=>['lamp','sunLamp','starSpire'].includes(p.type))]
 ];
 const score=()=>beautyList().filter(p=>p[1]).length;
 function beauty(){
  page('Pip’s garden stars','flower',menu);
  note('★'.repeat(score())+'☆'.repeat(5));
  for(const [name,done] of beautyList())note((done?'✓ ':'○ ')+name);
  if(score()>=3&&!read().ribbon)option('star','Claim the garden ribbon','Three or more stars',()=>change(d=>{d.ribbon=true;farm.coins+=15},()=>menu('Garden ribbon and 15 coins!')));
  option('flower','Plant some flowers','On the lawn',smallholding.book);
  if(chapter()===9)option('build','Farm designer','Decorate outside',()=>{closePanel();if(room)leaveRoom();$('#design').click()});
  else option('build','Farm designer','Finish the farm path to decorate',()=>growing.path())
 }
 const moths=[['Marigold',-8,7.5,0xffa632],['Blue leaf',5.36,5.76,0x39b7ea],['Rosewing',24,-1.9,0xff6ca3],['Mint tip',-41,2,0x68e5a7]];
 function album(tab=0){
  const sets=[
   ['Wildlife','critter0',wildNotes.map(([n],i)=>[n,'critter'+i,!!farm.sightings[i],wildNotes[i][1]])],
   ['Harvest','sprout',seeds.map((s,i)=>[s.name,s.icon,!!farm.agriculture.picked[i],'Pick one'])],
   ['Fish','fish',classic.ids.map(i=>{const f=classic.fish[i];return [f.name,'fish',!!farm.catches[f.name],f.ocean?'Ocean':'River']})],
   ['Butterflies','flower',moths.map(([n],i)=>[n,'flower',!!(read().wings&1<<i),['Home lawn','River','Town square','Pine camp'][i]])],
   ['Fossils','pickaxe',Array.from({length:6},(_,i)=>['Chamber '+(i+1),'pickaxe',crystalCart.has(i),'Minecart'])],
   ['Badges','star',[['Gardener','sprout',farm.harvest>0,'Pick a crop'],['Host','heart',!!read().meal,'Share tea'],['Explorer','tent',!!read().trips?.keep,'Visit the castle'],['Designer','flower',read().ribbon,'Garden stars'],['Courier','tractor',!!read().haul,'Deliver a load'],['Champion','star',read().win,'Win a race']]]
  ];
  page('Sticker book','star',menu);
  const select=wardrobeElement(content,'stickerTabs');
  sets.forEach(([n,ic,a],i)=>{
   const tabBtn=wardrobeElement(select,'',n+' '+a.filter(x=>x[2]).length+'/'+a.length,'button');
   tabBtn.setAttribute('aria-pressed',tab===i);tabBtn.onclick=()=>album(i)
  });
  const tiles=wardrobeElement(content,'stickerSheet');
  for(const [i,[name,ic,done,clue]] of sets[tab][2].entries()){
   const card=wardrobeElement(tiles,done?'stuck':'outline','','button');
   card.innerHTML=icon(ic);wardrobeElement(card,'',name,'b');wardrobeElement(card,'',done?'✓ Found':clue,'small');
   card.onclick=()=>{if(tab===3)return done?album(3):ownWorld.go('moth'+i);if(tab===2)return goTo(classic.fish[classic.ids[i]].ocean?'pier':'fish');if(tab===0)return wildJournal();if(tab===1)return goTo('garden');if(tab===4)return goTo('mine');menu()}
  }
 }
 function dinner(msg='',coast=false){
  const id=(farm.day+(coast?1:0))%5;
  page(coast?'Harbour kitchen':'Copper Kettle','basket',menu,msg);
  note(living.name(id)+' saved you a seat. '+farm.coins+' coins.');
  for(const [food,cost,c] of [['Berry tea',0,0xba546f],[coast?'Fisher’s stew':'Pumpkin soup',3,0xef8b39],['Apple tart',4,0xeec652]]){
   option('basket',food+(cost?' · '+cost+' coins':' · Free'),cost?'Two harvest boosts':'Meet a friend',()=>table(id,food,cost,c,coast),farm.coins<cost)
  }
 }
 function table(id,food,cost,c,coast){
  const back=()=>dinner('',coast);
  fieldTrip.launch({title:food,art:'basket',back,setup(a){
   a.people=[];a.view={up:4.4,away:6.7,look:1.18};
   const pal=person(a,id,1.21,0);pal.rotation.y=-pi/2;
   a.object(0,0,g=>{
    box(g,coast?0x377c8f:0xab6747,0,.04,0,12,.087,12);
    for(let j=0;j<12;j++)box(g,j%2?0xe6ad75:0xd49455,0,.098,j-5.5,12,.039,.979);
    box(g,coast?0x65b7b5:0xffdf9e,0,2,-5,12,4,.2);
    for(const x of [-3,0,3]){
     box(g,timber,x,2.35,-4.84,2.52,2.44,.151);box(g,0xa2dcee,x,2.35,-4.72,2.27,2.19,.115);
     for(const i of [-1,1])box(g,cream,x+.381*i,2.35,-4.63,.088,2.19,.096);
     box(g,cream,x,3.63,-4.48,2.87,.22,.2);
     box(g,0x854934,x,1.143,-4.42,2.8,.108,.59);
     for(const k of [-1,1]){
      box(g,coast?0x146478:0xbd4c44,x+k*1.12,2.31,-4.46,.411,2.47,.25);
      gem(g,0xfcda80,x+k*1.12,2.16,-4.25,.135)
     }
     pot(g,x,1.21,-4.29,.72)
    }
    for(const x of [-1.21,1.21]){
     box(g,0x315c62,x,.32,0,.78,.589,.84);box(g,0x317f7a,x*1.28,.78,0,.107,.956,.84)
    }
    box(g,cream,0,1,0,1.54,.117,1.72);box(g,timber,0,.51,0,.47,1,.69);
    for(const x of [-.41,.41])tube(g,0x82aca3,x,1.086,0,.301,.26,.055);
    for(const s of [-1,1]){
     const x=s*4;
     box(g,coast?0x65b7b5:0xffdf9e,s*6,1.72,0,.22,3.43,10);
     pot(g,x,.11,-3,1.3);
     box(g,timber,x,.65,1,1.8,1.19,4);
     box(g,0xe3af72,x,1.288,1,1.94,.128,4.2);
     for(let j=0;j<4;j++){
      const z=j-.51;
      box(g,0x944c2a,x,.72,z,1.86,.78,.872);
      box(g,0xe3af72,x,.72,z,1.89,.65,.697);
      gem(g,0x472e27,x-s*.977,.86,z,.116);
      tube(g,cream,x,1.385,z,.4,.31,.087);
      for(let k=0;k<3;k++)oval(g,s<0?0xf9b048:k===1?0xdf5842:0xb2ce48,x-.15+k*.15,1.51+(k%2)*.09,z,.277,.23,.26)
     }
    }
    for(const s of [-1,1])box(g,cream,0,1.069,s*.64,1.6,.022,.087);
    for(let j=0;j<6;j++)box(g,j%2?0xb44b39:cream,0,.127,1.4+.183*j,2.65,.017,.182)
   });
   const dishes=a.object(0,0,g=>{
    for(const x of [-.41,.41]){tube(g,cream,x,1.21,0,.227,.13,.206);tube(g,c,x,1.317,0,.197,.19,.015)}
   });dishes.visible=false;
   const seat={x:-1.21,z:0};a.labelText=()=>living.name(id)+' · '+food;
   a.point(-1.21,0,'Sit & order'+(cost?' · '+cost:' free'),()=>{
    a.save(()=>{
     if(farm.coins<cost)return false;
     farm.coins-=cost;if(cost)farm.fullHarvests=(farm.fullHarvests||0)+2;
     const f=farm.friends[id];if(f&&read().meal!==farm.day)f.hearts=Math.min(5,(f.hearts||0)+.5);
     data().meal=farm.day;return true
    },()=>{
     dishes.visible=true;a.p.set(-1.21,.115,0);a.farmer.root.rotation.y=pi/2;
     a.mountPose=t=>({seated:true,wave:t&&a.time-a.fx<.9?.88:0});
     a.finish(living.name(id)+' · '+['The river is full of tiny fins.','I saw ducklings!','Let’s plant lilies.','The next tart is yours.','I fixed the cart!'][id],back,'Stand up')
    })
   },{name:'chair',approach:seat});
   a.animate=(t,dt)=>a.people[0].rig.animate(dt,t,0,false,{seated:true,wave:!a.won&&t?Math.max(0,Math.sin(t*2))**4:0})
  }})
 }
 const plots=[
  ['A home for Clover','A nest of leaves','A little tunnel','Three bunnies peek out.'],
  ['The boat builders','Sail to the pier','Race on the river','Grandpa’s boat has a crew.'],
  ['The sunflower club','Grow a hedge','Fill flower pots','Bees hum all the way home.'],
  ['The picnic promise','Invite the town','Take a basket to Grandma','Every plate is empty.'],
  ['The bell makers','Hang it in the square','Hang it in the forest','Everyone hears our bell.']
 ];
 function stories(msg=''){
  page('Friends & plans','heart',menu,msg);
  option('town','Birthday parties & lunch','Meet in the square',townLife.square);
  for(const [i,[title]] of plots.entries()){
   const f=read().arcs?.[i];
   option(portraitKey(i),living.name(i),!farm.friends[i]?'Walk over and say hello':title+' · '+(f?.stage||0)+'/3',()=>farm.friends[i]?chapterPage(i):visitNeighbour(i))
  }
 }
 function chapterPage(i){
  const t=read().arcs?.[i]||{},p=plots[i],n=t.stage||0;
  page(p[0],portraitKey(i),stories);
  if(n)note(living.name(i)+' · You chose “'+p[t.plan]+'”.');
  if(n===3)return note(p[3]+' We’ll remember this day.');
  if(t.day===farm.day)return note('Come back tomorrow for the next part.');
  if(!n)for(const k of [1,2])option('heart',p[k],'Choose together',()=>change(d=>{(d.arcs??={})[i]={plan:k,stage:1,day:farm.day}},()=>chapterPage(i)));
  else option('heart',n===1?'Work together':'Celebrate together',p[t.plan],()=>living.trail({
   title:p[0],art:'heart',back:stories,steps:[[0,1,'Say hello',p[t.plan]],[t.plan===1?-3:3,-1,n===1?'Help out':'Bring a treat',n===1?'See you tomorrow!':p[3]]],
   build(a){person(a,i,0,1);a.object(t.plan===1?-3:3,-1,g=>{box(g,timber,0,.42,0,1.15,.84,.89);flower(g,0,0,0xf26987,1.38)})},
   record(_,step){if(step===2){const f=data().arcs[i];if(f.stage!==n)return false;f.stage++;f.day=farm.day;if(n===2)farm.coins+=10}}
  }))
 }
 const decor=new Map(),hues=[0x237d78,0xdb575a,0x426cb1,0x964781];
 function decorate(msg=''){
  page('My rooms','home',menu,msg);
  const k=familyHome.here();
  if(room?.id!=='home'||!decor.has(k))return option('home','Go indoors','Decorate each room from inside',()=>homeTrip('bedroomTour'));
  const settings=read().rooms?.[k]||{};
  note(familyHome.names[k]+' · Choose a spot for your chair and toys.');
  const set=(key,v)=>{
   if(key==='chair'&&v&&!chairSpace(decor.get(k),v))return decorate('Something is in the way. Try another spot.');
   change(d=>{
   ((d.rooms??={})[k]??={})[key]=v
   },()=>{
    redraw(k);
    if(key==='chair'&&room.interior){
     installPieces(room.interior,farm.cottage);$('#markers').replaceChildren();
     for(const p of places)p.pin=null;
     areas.get('home')?.map.dispose();areas.delete('home');selectSurface('home',blockers);
     warp(0,2.348,pi,0)
    }
    dirty=true;decorate('Saved! Close to see your room.')
   },decorate)
  };
  const tile=simpleUI.grid();
  ['Mint','Poppy','Ocean','Berry'].forEach((n,i)=>tile('flower',n,()=>set('shade',i),'Curtains & rug'));
  for(const [i,n] of ['Put away','Left side','Right side','Near door'].entries())tile('sofa',n,()=>set('chair',i),settings.chair===i?'Here now':'Chair & toys');
  option('heart',settings.frame?'Take down picture':'Hang a picture','Family photo, valley picture or painted portrait',()=>set('frame',!settings.frame));
  option('hearthLamp',familyHome.on()?'Turn lights off':'Turn lights on','This room',()=>familyHome.action('switchLight'));
  option('home','Change rooms','Pick another room',familyHome.menu)
 }
 function chairSpace(item,index){
  const data=item.interior;
  const blocks=item.blocks.filter(b=>!b.toy);
  const candidates=[[],[[-2.34,1.35],[-2.14,2.51],[-3.6,.51]],[[2.6,2.03],[2.24,2.4],[3.95,1.85]],[[1.91,3.29],[-1.98,3.23],[2.69,3.24]]];
  for(const [x,z] of candidates[index]||[]){
   const q={x,z,w:.60,d:.55,toy:true};
   if(blocks.some(b=>Math.abs(x-b.x)<q.w+b.w+.03&&Math.abs(z-b.z)<q.d+b.d+.03))continue;
   if(data&&indoorAccess({...data,fixed:[...data.fixed.filter(b=>!b.toy),q]},farm.cottage).error)continue;
   return q
  }
 }
 function redraw(k){
  const item=decor.get(k);if(!item)return;
  const {g}=item,s=read().rooms?.[k]||{},c=hues[s.shade]||hues[0];
  for(const o of g.children){o.geometry?.dispose();if(o.material?.map){o.material.map.dispose();o.material.dispose()}}
  g.clear();
  if(s.shade!=null){
   for(const n of [-1,1])for(let i=0;i<4;i++){
    const x=k==='home'?-2.862+n*(.821+.157*i):n*(3.52+.119*i);
    tube(g,i%2?c:clothTone(c,.77),x,2.388,-3.57,.153,.137,2.053,9);
    tube(g,honey,x,2.082,-3.55,.169,.168,.145,9)
   }
   const m=k==='home'&&farm.cottage.pieces.find(p=>p.type==='matRug');
   if(m){
    const woven=group(g,m.x,.081,m.z);woven.rotation.y=m.rot*pi/2;
    rug(woven,0,0,3.51,2.98,c)
   }else rug(g,.06,1.56,2.6,1.27,c)
  }
  const spot=s.chair&&chairSpace(item,s.chair);
  if(item.interior){
   for(const list of [item.interior.fixed,item.blocks]){
    const old=list.findIndex(b=>b.toy);
    if(old!==-1)list.splice(old,1);
    if(spot)list.push(spot)
   }
  }
  if(spot){
   const {x,z}=spot;
   box(g,c,x,.373,z,1.06,.62,1.02);box(g,c,x,.83,z-.465,1.09,.79,.21);
   for(const n of [-1,1])box(g,c,x+n*.48,.62,z,.18,.43,1.09);
   oval(g,honey,x,.899,z,.417,.431,.413);
   for(const n of [-1,1]){oval(g,honey,x+n*.165,1.052,z,.184);oval(g,ink,x+.085*n,.91,z+.186,.039)}
   oval(g,cream,x,.817,z+.18,.17,.14,.081);oval(g,ink,x,.84,z+.226,.061);
   oval(g,0xdf5357,x-.23,.21,z+.74,.32)
  }
  if(read().lawn?.bunches&&k==='home')for(const j of [-1,0,1])flower(g,.68+.075*j,-3.59,[0xed512c,0xffcddd,cream][j+1],1.72+j*.07);
  const pic=farm.reunion?.pic||read().pic?.pic;
  if(s.frame){
   box(g,timber,0,3.38,-3.75,1.47,.959,.149);box(g,cream,0,3.38,-3.66,1.34,.839,.076);
   if(!pic)for(let i=-1;i<=1;i++){
    oval(g,[0xffc07c,0xbb7043,0x804a37][i+1],i*.38,3.46,-3.57,.329,.331,.129);
    oval(g,hues[i+1],i*.38,3.18,-3.57,.35,.26,.13)
   }
  }
  bake(g,false);
  if(s.frame&&typeof pic==='string'&&/^data:image\/(jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(pic)){
   const tex=new T.TextureLoader().load(pic,()=>dirty=true);tex.colorSpace=T.SRGBColorSpace;
   const photo=new T.Mesh(new T.PlaneGeometry(1.24,.699),new T.MeshBasicMaterial({map:tex}));
   photo.position.set(0,3.38,-3.604);g.add(photo)
  }
 }
 function shelf(id,side){
  const d=roomType(id);
  page(d.title,d.icon,closePanel);
  const pay=()=>{closePanel();travel(places.find(s=>s.kind==='keeper'),true)};
  if(id==='seeds'){
   if(marketDay.count())return marketDay.browse(side);
   marketDay.shelfLink(side);
   const all=seeds.map((s,i)=>i).filter(i=>seedForSale(i)&&(chapter()>=5||i<3)&&(i<16||!horizon.lock(2)));
   for(const i of all.filter((v,i)=>i%2===Number(side>0))){
    const s=seeds[i];
    option(s.icon,s.name+' · '+s.cost+' coins',s.days+' nights · Take to counter',()=>{
     closePanel();travel({...places.find(s=>s.kind==='keeper'),checkout:i},true)
    })
   }
  }else marketDay.stockRoom(id,side);
  option(d.icon,'Walk to the counter','Meet the shopkeeper',pay)
 }
 function checkout(i,msg=''){
  if(room?.id!=='seeds'||!seedForSale(i))return;
  page('At the till','coin',closePanel,msg||farm.coins+' coins');
  seedOffer(i,1,m=>checkout(i,m),true);life.refund(m=>checkout(i,m));option('sprout','Browse all seeds','',supplyPanel)
 }
 function inside(g,root,id,section,interior){
  if(roomType(id))for(const s of [-1,1]){
   const p=spot('browse',s*2.51,.37,1.32,1.26);
   Object.assign(p,{insideStop:true,art:roomType(id).icon,title:'Browse',show:()=>shelf(id,s),badgeX:s*3.77});
   for(let j=-1;j<2;j++)box(g,roomType(id).paint,s*3.101,.77,.24+j*.834,.09,.247,.48)
  }
  if(id==='home'&&!homeWings.deck(section)){
   decor.set(section,{g:group(root),blocks:blockers,interior});redraw(section)
  }
  const cottage=cottageAt(id);
  if(cottage){
   const i=cottage.id,c=[0xd77072,0x3986a4,0x68983e,0xdd983a,0x416178][i];
   box(g,c,2.22,2.7,-3.746,1.89,1.29,.09);
   for(let j=-1;j<=1;j++){
    const x=2.22+j*.49;gem(g,cream,x,2.71,-3.67,.38,.44,.105);
    if(i===1)gem(g,0x1d637c,x,2.71,-3.59,.341,.169,.095);
    else if(i===4)box(g,ink,x,2.71,-3.59,.093,.35,.09,.51);
    else oval(g,0xf97c41,x,2.71,-3.59,.17)
   }
  }
 }
 function fair(msg=''){
  page(themes[seasonIndex()],'star',menu,msg);
  option('raceFlag','Race the neighbours',fairDay()?'Win 15 coins once today':'Practise together',race);
  option('parcel',news(),read().event===week()?'Play again':'Meet the visitor · Win a seed',weekly);
  option('heart','Gather in town','Lunch and celebrations',townLife.square);
  option('star','Contests','Cooking, photography and festival games',()=>seasonsBook.fair());
  option('compass','Seasonal mystery','Follow Grandma’s clues',()=>faraway.mystery());
  const i=villagers.findIndex((v,i)=>birthday(i));
  if(i>=0)option('heart',living.name(i)+'’s birthday','Plan a party',townLife.square)
 }
 function weekly(){
  const k=(week()-1)%4,id=[2,3,4,0][k],seed=[0,1,7,2][k];
  const [act,tip,second,end]=[
   ['Pick a packet','Show the seeds to Hazel.','Swap seeds','Sunflowers for every window!'],
   ['Pack lunch','Rosie has the last slice.','Spread the blanket','Time for a berry picnic.'],
   ['Light the lamp','Gus knows the lantern walk.','Raise the lanterns','A parade of tiny suns!'],
   ['Find the parcel','Take Grandma’s parcel to Pip.','Unwrap it','A note from Grandma and spring seeds!']
  ][k];
  const gift=read().event!==week();
  let lamp;
  living.trail({title:news(),art:'parcel',back:fair,ice:k===3,
   steps:[[-3,2,act,tip],[3,0,'Meet '+living.name(id),'Let’s go together.'],[0,-3,second,end+(gift?' +1 '+seeds[seed].name+' seed':'')]],
   build(a){
    if(k===2)townLife.dusk(a);
    person(a,id,3,0);
    lamp=a.object(-3,2,g=>{
     if(k===1)return daylight.boxLoad(group(g,0,.35,0),'fruit');
     box(g,[0x538847,0,0xf08030,0xc6453e][k],0,.55,0,.87,.92,.85);
     box(g,cream,0,.551,0,.144,.962,.891);
     box(g,cream,0,.551,0,.902,.117,.881);
     if(k===2)gem(g,0xfffaae,0,1.16,0,.5,.65,.5)
    });
    a.object(0,-3,g=>{
     for(let j=-3;j<4;j++){
      if(k===1)box(g,j%2?0xe44c43:cream,.55*j,.089,0,.55,.069,2.55);
      else if(k===2){
       box(g,timber,j,.921,0,.084,1.79,.08);
       gem(g,j%2?0xf14b27:0xffd538,j,1.95,0,.665,.85,.65)
      }else living.flower(g,j,.46*Math.sin(j),k?0xe53745:0xffc331,1+.22*Math.cos(j))
     }
    })
   },
   draw(a){lamp.visible=a.n===0},
   update(a,t){a.people[0].rig.root.userData.wave=t?.7:0},
   record(_,n){if(n===3&&gift&&read().event!==week()){farm.stock[seed]++;data().event=week()}}
  })
 }
 function race(){
  fieldTrip.launch({title:'Ribbon dash',art:'star',back:fair,setup(a){
   living.meadow(a);a.people=[];
   const rivals=[person(a,1,-2,5),person(a,2,2,5)];
   const cheer=[person(a,3,3.77,-4),person(a,4,-3.77,-4)];
   a.object(0,0,g=>{
    for(const x of [-3,-1,1,3])box(g,cream,x,.061,0,.1,.039,12);
    box(g,0xdf4855,0,.066,-4,6,.04,.27);
    for(let i=-3;i<=3;i++)gem(g,i%2?0xffcd30:0xed6179,i,2.96,-4,.57,.72,.18)
   });
   a.labelText=()=>a.ready?'Run to the red line':'Ready to run?';
   a.point(0,5,'Start!',()=>{a.ready=true;a.p.set(0,.08,5);a.praise('Drag up to run!')},{ready:()=>!a.ready});
   a.point(0,-4,'Finish',()=>{},{ready:()=>!!a.ready,approach:{x:0,z:-4.6},name:'line',radius:.08});
   a.step=(dt,speed)=>{
    if(a.ready&&!a.start&&speed>0)a.start=a.time;
    if(a.won||!a.start||a.p.z> -4)return;
    const won=a.time-a.start<2.36,prize=won&&fairDay()&&read().win!==farm.day;
    a.save(()=>{if(won){data().win=farm.day;if(prize)farm.coins+=15}return true},
     ()=>a.finish(prize?'First! +15 coins':won?'First! Great running.':'Finn wins. Try again!',fair))
   };
   a.animate=(t,dt)=>{
    for(const [j,{rig,shade}] of a.people.entries()){
     const v=rig.root.position;
     if(j<2)v.z=a.start?Math.max(-4,5-(a.time-a.start)*(j?3.2:3.8)):5;
     shade.position.z=v.z;rig.root.rotation.y=j<2&&v.z> -4?pi:0;
     rig.animate(dt,t,j<2&&a.start&&v.z> -4?3.6:0,true,{wave:j>=2||a.won?1:0})
    }
   }
  }})
 }
 function build(){
  const {point,layer}=ownWorld;
  const news=point('post','Morning paper','orders',-4,6.78,()=>paper());
  news.root=layer(-4,6.78,()=>!!openBeds(),g=>{
   box(g,timber,0,.631,0,.14,1.25,.14);box(g,0x28625a,0,1.27,0,1.24,.87,.17);
   box(g,cream,0,1.27,.105,1.04,.71,.06);
   for(let i=0;i<4;i++)box(g,ink,0,1.42-.109*i,.146,i?.74:.95,i?.025:.085,.04)
  },[1.24,.34,1.71,0,0,true]);
  point('chores','Barn jobs','barn',-.92,-4.2,()=>smallholding.supplies(),()=>chapter()>=4).local=true;
  const tea=point('tea','Tea room','basket',28.7,1.6,()=>dinner());
  tea.root=layer(28.7,1.6,()=>!!openBeds(),g=>{
   const table=group(g,-.74,0,.19);
   tube(table,timber,0,.51,0,.105,.13,1.02);
   tube(table,cream,0,1.04,0,.769,.769,.095);
   for(const x of [-.281,.281])tube(table,0xe46248,x,1.16,0,.121,.102,.18);
   tube(table,0xde6255,0,2.32,0,.17,1.23,.653,10);
   rod(table,timber,[0,1,0],[0,2.52,0],.044)
  },[2.44,2.44,2.64,-.74,.19]);
  point('festLane','Town gathering','star',28.7,-10,fair);
  layer(28.7,-10,()=>openBeds()&&fairDay()?seasonIndex()+1:0,(g,n)=>{
   for(const s of [-1,1]){
    const x=s*1.61;
    if(n===1)for(let i=0;i<6;i++)flower(g,x+.26*Math.sin(i),.53*Math.cos(i),0xffaacb,1+.33*Math.sin(i));
    if(n===2){box(g,honey,x,.46,0,1.3,.91,.83);for(let j=-2;j<=2;j++)box(g,j%2?cream:0xf67134,x+j*.28,2.26,0,.29,.09,1.27).rotation.x=.24}
    if(n===3){oval(g,0xff8624,x,.46,0,1.25,1,1.16);for(const k of [-1,1])gem(g,ink,x+k*.196,.57,.54,.146,.164,.085);box(g,ink,x,.32,.538,.38,.089,.048)}
    if(n===4){for(let i=0;i<3;i++)tube(g,i%2?0x307757:0x22654b,x,.54+i*.62,0,.09,.91-.141*i,1.39,9);gem(g,honey,x,2.51,0,.43,.65,.4)}
    box(g,timber,x,1.54,-.488,.09,3.09,.097)
   }
   for(let j=-5;j<=5;j++)gem(g,j%2?cream:[0,0xf085ac,0x3a9960,0xff8833,0xbd2828][n],j*.288,2.67+.01*j*j,-.488,.28,.437,.102)
  });
  moths.forEach(([name,x,z,c],i)=>{
   const s=point('moth'+i,name,'flower',x,z,()=>change(d=>{d.wings=(d.wings||0)|(1<<i)},()=>album(3)),()=>!(read().wings&1<<i));
   s.local=true;s.h=1;
   layer(x,z,()=>openBeds()&&!(read().wings&1<<i),g=>{
    flower(g,0,0,cream,.79);oval(g,ink,0,1.14,0,.081,.348,.097);
    for(const s of [-1,1])for(const j of [0,1]){
     oval(g,c,.152*s,1.03+.226*j,0,.368,.294,.121).rotation.z=s*.31;
     oval(g,cream,.207*s,1.03+.232*j,.061,.09)
    }
   })
  })
 }
 function dawn(){
  for(const k of decor.keys())redraw(k)
 }
 return {menu,build,dawn,redraw,story:chapterPage,stories,album,paper,decorate,inside,dinner,fair,checkout,score}
})();
