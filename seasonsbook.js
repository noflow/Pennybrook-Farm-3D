'use strict';
const seasonsBook=(()=>{
 const {read,data,change}=life,{page,trail}=living;
 const year=()=>Math.ceil(farm.day/28),season=()=>Math.ceil(farm.day/7);
 const cooked=()=>Object.values(farm.cooked).reduce((s,n)=>s+n,0)+(read().meals||0);
 const totalCraft=()=>Object.values(craft.made).filter(Boolean).length+(craft.axe||0)+(craft.pickaxe||0);
 const scores=()=>[
  ['Crops','sprout',farm.harvest,8],['Livestock','hen',ranch.ids().reduce((n,k)=>n+(farm.pals[k].bond||0),0),6],
  ['Cooking','cookpot',cooked(),3],['Crafts','build',totalCraft(),2]
 ];
 const rank=([,,n,size])=>Math.min(5,Math.floor(n/size));
 const stars=()=>scores().reduce((s,a)=>s+rank(a),0);
 function story(msg=''){
  page('Grandma’s five years','star',brook.outings,msg);
  note('Year '+year()+' · '+seasons[seasonIndex()]+' · '+stars()+' reputation stars');
  option('star','Choose a speciality',farmPride.banner(),()=>farmPride.home());
  const chapters=[
   ['First roots','Harvest five crops.','sprout',farm.harvest>=5,'I found your first basket on the step. It smelled of warm earth and carrot leaves.'],
   ['The long table','Meet five neighbours and make three foods.','heart',Object.keys(farm.friends).length>=5&&cooked()>=3,'We needed two more chairs this year. Rosie carried hers all the way over the bridge!'],
   ['A town of our own','Repair the four landmarks.','build',townLife.repairs()>=4,'The tea room is open again. I can hear children on the swings from my old seat.'],
   ['The lost crossing','Dig up my tin and restore both island buildings.','sailboat',!!read().chest&&read().island===2,'That tin travelled the whole valley. I tucked the seeds inside the day I left the island.'],
   ['Handing over the keys','Earn 8 reputation stars and serve 3 customers.','star',stars()>=8&&living.get().customers>=3,'Keep the keys, little farmer. Now it’s your turn to give someone their first three seeds.']
  ];
  const n=read().chapter||0;
  if(n<5){
   const [title,clue,ic,ok,line]=chapters[n],ready=ok&&year()>=n+1;
   option(ic,'Year '+(n+1)+' · '+title,ready?'Read Grandma’s letter':clue+(year()<=n?' · Opens next year':''),()=>change(d=>{
    if((d.chapter||0)!==n||!ready)return false;
    d.chapter=n+1;farm.coins+=25;
    if(n===4){(d.buys??={}).look4=true;d.target=farm.harvest+12}
   },()=>story('“'+line+'” +25 coins'),story),!ready)
  }else{
   const left=Math.max(0,read().target-farm.harvest);
   option('star','Master Farmer · '+(1+(read().round||0)),left?'Harvest '+left+' more crops':'Collect 50 coins and a rare seed',()=>change(d=>{
    if(farm.harvest<d.target)return false;
    d.round=(d.round||0)+1;d.target=farm.harvest+12+d.round*3;farm.coins+=50;seedKeepers.seedsBack(0)
   },()=>story('A Moon carrot! Your next challenge is ready.'),story),!!left)
  }
  if(read().review)option('heart','Grandma’s visit · Year '+read().review.year,'Open the family album',()=>review(read().review));
  option('build','Restore the town',townLife.repairs()+'/4 landmarks · Donate supplies or build by hand',()=>restore());
  option('diamond','Grandma’s journal',life.pageCount()+'/3 pages · Follow the trail',()=>ownWorld.go(life.nextPage()));
  option('star','Trophy shelf','Choose a cup for the fireplace',()=>heirlooms.cups());
  for(const a of scores()){
   const [name,ic,v,size]=a;
   option(ic,name+'  '+('★'.repeat(rank(a))+'☆'.repeat(5-rank(a))),v+' · One star every '+size+' '+({Crops:'harvests',Livestock:'bond points',Cooking:'foods',Crafts:'crafts'}[name]),()=>name==='Crops'?growing.garden():name==='Livestock'?chapter()>=4?goTo('barn'):growing.path():name==='Cooking'?chapter()>=3?homemade.station():growing.path():chapter()>=7?goTo('workshop'):growing.path())
  }
  for(const [title,,,,line] of chapters.slice(0,n))note(title+' · “'+line+'”')
 }
 function restore(msg=''){
  page('Help the town','build',story,msg);
  const k=townLife.repairs();
  if(k<4){
   const name=['Creek bridge','Butterfly garden','Playground','Old tea room'][k];
   option('wood','Donate to '+name,'2 wood and 1 stone · You have '+owned('wood')+' and '+owned('rock'),()=>change(()=>{
    if(townLife.repairs()!==k||!paySupplies({wood:2,rock:1}))return false;
    living.data().fixed=k+1
   },()=>restore(name+' is open!'),restore),!canMake({wood:2,rock:1}))
  }else note('The tea room is open by the playground. Thank you!');
  option('build','Build or visit','Walk through all four projects',()=>townLife.restore());
  option('town','Visit the square','Friends, school and lunch',()=>townLife.square())
 }
 function dawn(){
  if(farm.day<=1||farm.day%28!==1)return;
  const d=data(),n=year()-1;
  if(d.review?.year===n)return;
  const last=d.review?.totals||[0,0,0];
  const totals=[farm.harvest,cooked(),living.get().customers||0];
  const delta=totals.map((v,i)=>Math.max(0,v-last[i]));
  d.review={year:n,totals,delta,stars:stars(),prize:10+stars()*2};
  farm.coins+=d.review.prize
 }
 function review(r=read().review){
  if(!r)return;
  page('Grandma’s visit','heart',story);
  trail({title:'Year '+r.year+' at the farm',art:'heart',back:story,steps:[[0,0,'Hug Grandma','You grew '+r.delta[0]+' crops, made '+r.delta[1]+' foods and served '+r.delta[2]+' customers.'],[2,1,'Open card','I’m proud of you! '+r.stars+' stars · '+r.prize+' coins added at sunrise.']],
   build(a){
    const grandma=farmer({...villagers[3],npc:true,name:'Grandma'});a.scene.add(grandma.root);
    a.people.push({rig:grandma,shade:contact(a.scene,0,0,1,1,.048)});a.dispose=()=>retireFarmer(grandma.root);
    a.object(2,1,g=>{box(g,0xf1706d,0,.52,0,1,1,1);box(g,cream,0,.55,0,.17,1.1,1.02)});
    a.object(-2,-4,g=>living.cabin(g))
   },finish:story})
 }
 function home(msg=''){
  page('My farmhouse','home',life.menu,msg);
  const tile=simpleUI.grid();
  tile('home','House rooms',familyHome.menu);
  tile('sofa','Decorate',()=>porchClub.decorate());
  tile('hat','Wardrobe',()=>homemade.wardrobe());
  tile('flower','Exterior',paintPanel);
  tile('star','Trophies',()=>heirlooms.cups());
  tile('compass','Camera',()=>photo());
  tile('orders','My story',()=>story());
  if(chapter()>=7){
   tile('build','Expand',()=>loftWorks.house());
   tile('fish','My aquarium',()=>tank());
   tile('shelf','Attic',()=>familyHome.move('attic'));tile('bed','Bunk room',()=>familyHome.move('bunk'));
   tile('chest','Basement',()=>familyHome.move('cellar'))
  }else note('Build a workshop to open your attic, bunk room and basement aquarium.');
  littleMenu.tidy()
 }
 const caught=()=>Object.keys(farm.catches).filter(n=>farm.catches[n]>0&&extras[n]);
 const colours=[0x3599b6,0x796dbc,0x2f9579];
 function tank(msg=''){
  page('My aquarium','fish',home,msg);
  note('Pick up to three catches for your tank. Tap one again to take it out.');
  option('boot','Go downstairs','See them swimming',()=>familyHome.move('cellar'));
  option('flower','Change the tank','Lagoon, twilight or seagrass',()=>change(d=>{d.tint=((d.tint||0)+1)%3},()=>tank(['Lagoon','Twilight','Seagrass'][read().tint]),tank));
  if(!caught().length)return option('fish','Find your first fish','Visit Willow Bend',()=>goTo('fish'));
  const tile=simpleUI.grid();
  for(const name of caught()){
   const kept=read().tank?.includes(name);
   tile('fish',(kept?'✓ ':'')+name,()=>change(d=>{
    const t=d.tank??=[];
    if(kept)t.splice(t.indexOf(name),1);else if(t.length<3)t.push(name);else return false
   },()=>tank(),()=>tank(canSave?'Take a fish out first.':estate.retry()))).disabled=!kept&&read().tank?.length>=3
  }
 }
 function aquarium(root,g,use){
  box(g,timber,0,.59,-2.85,5.56,1.16,1.75);
  const water=box(root,colours[0],0,2.12,-3.48,5.32,2.21,.24);
  for(const i of [-1,1])box(g,0x284662,i*2.68,2.21,-2.92,.13,2.38,1.65);
  box(g,0x284662,0,3.37,-2.88,5.58,.16,1.77);
  for(let j=0;j<17;j++){
   oval(g,j%2?honey:cream,j*.3-2.4,1.19,-2.44,.49,.31,.53);
   if(j%3===0)for(let i=-1;i<=1;i++)oval(g,0x57b375,j*.3-2.4+i*.09,1.52,-2.67,.14,.79,.23).rotation.z=-i*.31
  }
  const fish=[0,1,2].map(i=>{
   const f=group(root);oval(f,cream,0,0,0,.79,.39,.23);gem(f,0xffc545,-.414,0,0,.39,.48,.15);
   for(const s of [-1,1])oval(f,ink,.199,.065,.093*s,.071);
   return f
  });
  block(0,-2.85,5.54,1.75);use('tank',0,-1,2,0,-2.4);
  return t=>{
   water.material=mat(colours[read().tint||0]);
   fish.forEach((f,i)=>{
    const n=read().tank?.[i];f.visible=!!n;if(!n)return;
    const x=t*(.64+i*.15)+i*2;
    f.position.set(1.81*Math.sin(x),2.86-i*.5+.095*Math.cos(3*x),-2.65+i*.19);
    f.rotation.y=Math.cos(x)<0?pi:0;
    f.children[0].material=mat(n==='Starfin'?0xffef6b:n==='Lantern dace'?0x73ffff:[0xff9142,0xedbded,0x65e3ce,0xfb7474][n.length%4])
   })
  }
 }
 function photo(msg=''){
  page('Valley camera','compass',home,msg);
  if(!room&&!voyage){
   option('compass','Take a picture','Aim by turning the game camera before opening this page.',()=>{
    const frame=document.createElement('canvas');frame.width=320;frame.height=180;
    renderer.render(scene,camera);
    const w=Math.min(canvas.width,canvas.height*16/9),h=w*9/16;
    frame.getContext('2d').drawImage(canvas,(canvas.width-w)/2,(canvas.height-h)/2,w,h,0,0,320,180);
    const pic=frame.toDataURL('image/jpeg',.73);
    const subject=animalsWild.some(a=>{const p=visibleAnimal(a);return p&&Math.abs(p.x/innerWidth-.5)<.47*w/canvas.width&&Math.abs(p.y/innerHeight-.5)<.46*h/canvas.height})?'Wildlife':dist(pos,{x:farmX,z:1})<14?'Farm':'Landscape';
    change(d=>{d.pic={day:farm.day,pic,subject}},()=>photo('Saved in your farm album.'),photo)
   })
  }else note('Step outside to use the camera.');
  const shot=read().pic;
  if(shot&&/^data:image\/jpeg;base64,/.test(shot.pic)){
   const image=new Image();image.src=shot.pic;image.className='lifePhoto';image.alt=shot.subject;content.append(image);
   note(shot.subject+' · Day '+shot.day)
  }
  option('star','Visit the fair','Photo and cooking contests',()=>ownWorld.go('fairlife'))
 }
 function fair(msg=''){
  const s=season(),theme=['Farm','Landscape','Wildlife','Farm'][seasonIndex()],shot=read().pic;
  page(seasons[seasonIndex()]+' fair','star',brook.outings,msg);
  note('Photo theme · '+theme+' · Favourite dish · '+['Bread','Jam','Cheese','Bread'][seasonIndex()]);
  option('compass','My photo',shot?.subject||'Use the valley camera',()=>photo());
  if(!fairDay())note('Come back on Day '+7*s+' with a photo and a dish.');
  else{
   if(read().photoSeason!==s)option('star','Enter photo',shot&&shot.day>7*(s-1)?'Theme match earns a gold ribbon!':'Take a picture this season first',()=>award('photo',shot?.subject===theme),!shot||shot.day<=7*(s-1));
   else note('Photo ribbon · '+read().photoMedal);
   if(read().foodSeason!==s){
    const choices=['Cheese','Jam','Bread',...dishes.map(d=>d.name)].filter(k=>farm.crate[k]>0);
    if(!choices.length)note('Bring a dish from your kitchen or the farm shop.');
    for(const name of choices)option('cookpot','Enter '+name,'Use one from your bag',()=>award('food',name===['Bread','Jam','Cheese','Bread'][seasonIndex()],name))
   }else note('Cooking ribbon · '+read().foodMedal)
  }
  function award(k,win,name){
   change(d=>{
    if(!fairDay()||d[k+'Season']===s||name&&!farm.crate[name])return false;
    if(name)farm.crate[name]--;d[k+'Season']=s;d[k+'Medal']=win?'Gold':'Silver';
    d.ribbons=(d.ribbons||0)+1;farm.coins+=win?25:10
   },()=>fair('You earned '+(win?'gold and 25':'silver and 10')+' coins!'),fair)
  }
  if(chapter()>=3)option('horse','Riding school','Jump, weave and race',rideSchool.go);
  option('town','Valley square','All events and projects',()=>townLife.square())
 }
 return {scores,rank,story,review,home,photo,tank,aquarium,fair,dawn}
})();
