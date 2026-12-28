'use strict';
const loftWorks=(()=>{
 const {point,layer,page,register,menu,get,change,data}=ownWorld;
 const {person,trail}=living;
 const cotton=seeds.findIndex(s=>s.icon==='cotton');
 const fitting=()=>get().loft;
 function house(msg=''){
  page('Cottage projects','home',menu,msg);
  if(chapter()<7)return option('build','Build a workshop','Unlock house projects',()=>growing.path());
  if(farm.houseTier<3){
   const [name,cost,day]=improvements.home[farm.houseTier-1];
   option('build',name,cost+' coins · From day '+day,()=>upgrade(name,cost,day),farm.coins<cost||farm.day<day)
  }
  if(farm.houseTier>=2)option('home','Visit porch','Bird feeder and garden',()=>familyHome.move('patio'));
  if(farm.houseTier>=3)option('compass','Visit balcony','Take the telescope outside',()=>familyHome.move('balcony'));
  if(fitting())option('shelf','Upstairs library','Read by the fire',()=>familyHome.move('library'));
  else option('shelf','Build upstairs library',farm.houseTier<3?'Build the balcony first':'6 wood and 3 stone · Includes a fireplace',()=>change(d=>{
   if(farm.houseTier<3||d.loft||!paySupplies({wood:6,rock:3}))return false;
   d.loft=true
  },()=>house('The upstairs fire is lit!'),house),farm.houseTier<3||!canMake({wood:6,rock:3}));
  option('flower','Wallpaper and floors','Decorate each room',()=>roomsPage());
  option('hat','Clothing workshop','Spin, dye and sew',()=>tailor());
  option('home','House rooms','Walk inside',familyHome.menu)
 }
 function upgrade(name,cost,day){
  const tier=farm.houseTier;
  page(name,'build',house,'Finish the work to spend '+cost+' coins.');
  option('build','Start building','Pay at the last nail',()=>trail({
   title:name,art:'build',back:house,steps:[[-2,2,'Lift beams','Ready to raise!'],[2,-1,'Set posts','One more nail.','hammer'],[0,-1,'Pay '+cost,name+' ready!','hammer']],
   build(a){
    a.object(0,-3,g=>living.cabin(g));a.object(-2,2,g=>box(g,honey,0,.32,0,2,.55,.62));
    a.frame=a.object(0,-1,g=>{
     for(const x of [-2,2])box(g,timber,x,1.38,.76,.21,2.76,.22);
     box(g,0x217871,0,2.83,.38,4.47,.213,1.41);
     if(tier===2)for(let j=-5;j<=5;j++)box(g,cream,.369*j,3.19,.98,.09,.75,.11)
    })
   },draw:a=>a.frame.visible=a.n>=2,
   record:(_,n)=>{if(n===3){
    if(farm.houseTier!==tier||farm.day<day||farm.coins<cost)return false;
    farm.coins-=cost;farm.houseTier++
   }},finish:()=>{syncUpgrades();gardenShade();house(name+' complete!')}
  }))
 }
 function roomsPage(){
  page('Decorate rooms','flower',house);
  for(const [k,title] of Object.entries(familyHome.names)){
   if(!homeWings.enabled(k)||homeWings.deck(k))continue;
   option('home',title,k==='home'?'Use the furniture editor':'Pick a wall and floor',()=>k==='home'?homeTrip('furnish'):decorate(k))
  }
 }
 function decorate(k,msg=''){
  page(familyHome.names[k],'flower',roomsPage,msg);
  const style=get().look?.[k]||{};
  for(const [key,items] of [['wall',wallLooks],['floor',floorLooks]]){
   note(key==='wall'?'Wallpaper':'Floor');
   items.forEach(([title],i)=>option(key==='wall'?'flower':'plank',title,(style[key]||0)===i?'✓ Here':'Choose',()=>change(d=>{
    (d.look??={})[k]={...style,[key]:i}
   },()=>decorate(k,'Saved!'),m=>decorate(k,m)),(style[key]||0)===i))
  }
  option('home','See this room','Walk in',()=>familyHome.move(k))
 }
 function finish(root,k){
  let panel,prev;
  return ()=>{
   const style=get().look?.[k];if(style===prev)return;prev=style;
   if(panel){panel.children[0]?.geometry.dispose();panel.removeFromParent()}
   if(style){panel=roomFinishes(root,{wall:0,floor:0,...style});if(k==='bath')panel.position.y=.076}
  }
 }
 function library(g,model,use){
  for(const s of [-1,1]){
   model('shelf',s*3.1,-2.81);block(s*3.1,-2.81,1.87,.79);
   model('chair',s*2.61,.16,s*1.35);block(s*2.61,.16,.94,.93)
  }
  for(let j=0;j<6;j++)for(let i=-1;i<=1;i++)if(i||j>2)box(g,0xaf5736,i*.64,.18+j*.34,-3.45,.624,.32,.824);
  box(g,timber,0,2.13,-3.45,2.36,.18,1.14);box(g,ink,0,.51,-3.69,.68,.99,.14);
  for(let j=-1;j<=1;j++)gem(g,j===0?0xffd339:0xeb5a20,j*.2,.385,-3.26,.281,.81,.26);
  block(0,-3.45,2.17,1.18);use('shelfRead',0,-1.84,1.66,0,-3.45)
 }
 function tailor(msg=''){
  page('Clothing workshop','hat',house,msg);
  const wool=farm.pals.sheep.count,stored=get().cloth||0;
  note(stored+' fabric · '+wool+' wool · '+farm.goods[cotton]+' cotton');
  for(const [label,bin,k] of [['Wool',farm.pals.sheep,'count'],['Cotton',farm.goods,cotton]]){
   option(label==='Wool'?'sheep':'cotton','Spin '+label.toLowerCase(),'Use one for one fabric',()=>change(d=>{
    if(bin[k]<1)return false;bin[k]--;d.cloth=stored+1
   },()=>tailor('Ready for the dye pot!'),tailor),!bin[k])
  }
  for(const [label,shirt,cut] of [['Poppy raincoat',0,1],['Teal smock',1,3],['Purple sweater',2,4],['Honey dress',3,5],['Blue ranch jacket',5,6]]){
   const made=get().sewn?.[cut];
   const wear=()=>change(()=>{
    farm.look.shirt=shirt;farm.look.cut=cut;delete farm.look.print
   },()=>{changeLook();tailor(label+' on!')},tailor);
   option('hat',label,made?'Wear again':'Dye and sew · 1 fabric',()=>made?wear():trail({
    title:label,art:'hat',back:()=>tailor(),steps:[[-2,0,'Dye fabric','A beautiful colour!'],[2,-1,'Sew outfit','Ready to wear!']],
    build(a){a.object(-2,0,g=>{tube(g,timber,0,.41,0,.82,.69,.81);tube(g,clothColors[shirt],0,.832,0,.72,.72,.074)});a.object(2,-1,g=>{
     box(g,honey,0,.87,0,2,.19,1.02);box(g,timber,0,.45,0,1.2,.74,.61);
     box(g,clothColors[shirt],0,1.031,0,1.56,.159,.866);box(g,ink,.41,1.3,0,.23,.57,.35);box(g,ink,.1,1.63,0,.89,.28,.33)
    })},
    record:(_,n)=>{if(n===2){
     const d=data();if(!d.cloth||d.sewn?.[cut])return false;
     d.cloth--;(d.sewn??={})[cut]=true
    }},finish:wear,end:'Wear it'
   }),!stored&&!made)
  }
  option('flower','Add a pattern','Use a print you own',()=>textiles.open())
 }
 function pool(msg=''){
  page('Swimming pond','drop',club,msg);
  if(!get().pool)return option('build','Build swimming pond','4 wood and 3 stone · Includes a dock',()=>change(d=>{
   if(d.pool||!paySupplies({wood:4,rock:3}))return false;d.pool=true
  },()=>pool('Meet at the west pond.'),pool),!canMake({wood:4,rock:3}));
  option('drop','Go swimming','Dive in and find the floats',()=>ownWorld.go('swim'));
  for(let i=0;i<3;i++)option('sun',['Pink ring','Duck float','Mint ring'][i],(get().float||0)===i?'✓ Selected':'Choose float',()=>change(d=>d.float=i,()=>pool(),pool))
 }
 function dock(g){
  oval(g,0x3ab8d4,0,.064,0,9.52,.149,8.7);
  for(let i=0;i<8;i++)box(g,i%2?honey:timber,0,.22,4.76-i*.362,1.61,.215,.349);
  for(const s of [-1,1])tube(g,timber,s*.855,.337,3,.088,.124,.67)
 }
 function swim(){
  let toy;
  trail({title:'Pond splash',art:'drop',back:()=>pool(),steps:[[0,2.5,'Dive in','Make a splash!'],[-2,0,'Grab float','Find the beach ball.'],[2,-1,'Bump ball','Back to the dock!'],[0,2.5,'Climb out','Great swim!']],
   build(a){
    a.object(0,0,dock);a.object(2,-1,g=>oval(g,0xffa42a,0,.52,0,.81));
    toy=a.object(-2,0,g=>{
     const k=get().float||0;
     ring(g,[0xe75887,0xffdc28,0x32af8e][k],0,.3,0,.726,.201).rotation.x=-pi/2;
     if(k===1){oval(g,honey,0,.72,.761,.53);oval(g,0xf56329,0,.68,1.03,.32,.12,.214)}
    })
   },
   draw:a=>{
    a.blocked=p=>a.n>0&&a.n<4&&Math.hypot(p.x,p.z)>4.18;
    a.mountPose=t=>a.n>0&&a.n<4?{swim:t}:undefined;
    a.speed=a.n>0&&a.n<4?3.14:4.5;
    if(a.n===1){a.p.set(0,0,1.52);a.splash=a.time}
    if(a.n===4)a.p.set(0,0,3.25)
   },
   update(a,t){
    const swimming=a.n>0&&a.n<4,root=a.farmer.root;
    root.rotation.x=0;
    if(swimming){
     root.position.y=-.77+.063*Math.sin(5*t);
     const dive=t?clamp(1-(a.time-a.splash)/.93,0,1):0;
     root.rotation.x=dive*pi*.62;root.position.y+=dive*1.23;
     if(a.n===2||a.n===3)toy.position.set(a.p.x,0,a.p.z)
    }
   },record:(_,n)=>{if(n===4)data().swam=farm.day}
  })
 }
 function club(msg=''){
  page('Treehouse club','tent',menu,msg);
  option('drop','Swimming pond','Build a dock and take a dip',()=>pool());
  if(!wildPaths.level())return option('tent','Find the old oak','Follow the owl at Pine camp',()=>ownWorld.go('pine'));
  const c=get().club;
  if(!c){
   for(const [i,label] of ['Acorn scouts','Moonbeam club','Berry buddies'].entries())option('star',label,'Start this club',()=>change(d=>d.club={i,guests:[],style:0},()=>club(),club));
   return
  }
  note(['Acorn scouts','Moonbeam club','Berry buddies'][c.i]);
  for(const [i,kid] of ['Mina','Ollie'].entries()){
   const on=c.guests.includes(i);
   option('heart',(on?'See you later, ':'Invite ')+kid,on?'At the clubhouse':'Send an invitation',()=>change(()=>{c.guests=on?c.guests.filter(x=>x!==i):[...c.guests,i]},()=>club(),club))
  }
  for(const [i,label] of ['Ocean blue','Berry pink','Leaf green'].entries())option('flower',label,i===c.style?'✓ Inside':'Redecorate',()=>change(()=>{c.style=i},()=>club(),club));
  option('home','Go inside','Find the hidden badge together',()=>meeting(c));
  option('wood','Treehouse deck','Upgrade or change the outside',()=>wildPaths.oak())
 }
 function meeting(c){
  const paint=[0x308dba,0xe56b95,0x4aaf61][c.style];
  trail({title:'Club meeting',art:'star',back:club,steps:[[-2,2,'Read clue','Look under the leaves.'],[2,-1,'Find badge','Put it by the flag.'],[0,-3,'Pin it','Club mission complete!']],
   build(a){
    a.object(0,0,g=>{
     box(g,timber,0,.014,0,12,.106,12);box(g,honey,0,1.89,-4.15,10,3.82,.213);
     for(const x of [-4.8,4.8])box(g,honey,x,1.36,0,.14,2.72,8.42);
     box(g,paint,0,2.39,-3.86,2.49,1.72,.13);gem(g,[0xffc332,0xfaffee,0xff6356][c.i],0,2.42,-3.71,.95,1.31,.144);
     oval(g,paint,0,.091,0,5,.059,4);makeOrnament(g,'bench',-2,2);makeOrnament(g,'posies',2,-1)
    });
    for(const id of c.guests)person(a,5+id,id?1.5:-1.5,.28,.76).userData.wave=1;
    a.badge=a.object(0,-3.57,g=>gem(g,0xffb635,0,1.12,0,.58,.67,.21))
   },draw:a=>a.badge.visible=a.n===3,record:(_,n)=>{if(n===3)c.badge=true}
  })
 }
 ownWorld.builders.push(()=>{
  point('swim','Swim','drop',-47,8,swim,()=>get().pool);
  layer(-47,4,()=>get().pool,dock)
 });
 register('home','Cottage projects','Rooms, wallpaper and clothing',house);
 register('tent','Treehouse club','Invite friends and build a pond',club);
 return {finish,library,house,club,roomsPage}
})();
