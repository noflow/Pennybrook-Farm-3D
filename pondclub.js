'use strict';
// Start two fish in the farm pond. Brookside extends the very same shoal,
// supplies and feeding mode, so moving up never duplicates fish or water.
const pondClub=(()=>{
 const {page,shelf}=valleyBook,d=waters.d,h=horizon.h;
 const expanded=()=>d.step>=2;
 const open=()=>!!h.pond||expanded();
 const allowed=()=>!voyage&&(chapter()>=5||open());
 const max=()=>expanded()?d.air?8:4:2;
 const club=()=>farm.duckClub||{};
 const data=()=>farm.duckClub??={};
 const broods=()=>club().rescues||0;
 const returners=()=>ranch.ids().filter(i=>ranch.kind(i).family==='duck'&&ranch.adult(i));
 const catches=[['Rainbow trout',0],['Copper carp',2],['Snow char',3]];
 const names=['Egg','Fry','Young','Adult'];
 const mark=f=>(f.gold?'★ ':'')+waters.breeds[f.type]+' · '+names[f.age];
 function visit(msg=''){
  if(!allowed())return;
  page('My pond','fish',()=>shelf('farm'),msg);
  if(!open()){
   note('Turn a farm pond into a home for two fish. It also stores up to 100 water for your fields. This is the same pond sold in the water network.');
   note(farm.coins+' coins · Finn suggests a Rainbow trout or a Copper carp.');
   estate.pay('build','Build farm pond',145,'Store water · Raise fish · Help ducks',()=>{
    h.pond=true;h.water=Math.min(horizon.capacity(),h.water+20);return 'Pond ready! Try your first fish.'
   },visit);
   if(chapter()>=9)option('build','Brookside works','A bigger spring pond from two building jobs',()=>waters.works());
   return
  }
  const has=d.fish.length,hand=waters.handFed();
  note(has+' / '+max()+' fish · '+d.food+' rations · '+(hand?'Fed today':d.handOnly?'By hand':'Auto'));
  if(d.last&&has)note('Last night · '+d.last);
  option('boot','Walk to the jetty',!has?'Explore by the water':hand?'Watch your fish swim':!d.food?'Feed bag empty':'Scatter one ration',()=>jetty());
  option('fish','Stock a catch','Move a fish from your bag',()=>stock(),has>=max());
  option('wheat','Fish feed',d.food+' left · One ration for the whole pond',()=>supplies());
  option('duck','Follow the ducklings',broods()+' home trips · '+(club().day===farm.day?'Play again':'Guide three little ducks'),()=>ducks());
  if(club().peacock)option('duck','Meet the white peacock','Visit the little island · Try a dance',()=>showBird());
  else note('Help ducks on three different days for a rare visitor.');
  if(expanded())option('build','Brookside hatchery','Buy eggs, breed fish, sell and grow crops',()=>waters.pond());
  else note('Brookside adds two more spaces, a hatchery and pond nutrients. Your fish move with you.');
  for(const [i,f] of d.fish.entries()){
   const left=3-f.age;
   option('fish',mark(f),left?left+' fed '+(left===1?'night':'nights')+' to grow':expanded()?'Visit buyers at Brookside':'Finn can take this fish to market',()=>left?jetty():expanded()?waters.pond():sell(i))
  }
 }
 function stock(msg=''){
  if(!open())return;
  page('Stock a catch','fish',()=>visit(),msg);
  note('Choose one young fish to move from your bag. Keep your catch records. You can raise it in two fed nights.');
  for(const [key,type] of catches){
   const count=farm.crate[key]||0;
   const pick=option('fish',key,count+' in bag · '+waters.breeds[type]+' family',()=>{
    if(!pick.isConnected||!open()||d.fish.length>=max()||!farm.crate[key])return;
    const ok=estate.saveChange(()=>{farm.crate[key]--;d.fish.push({type,age:1});return true});
    if(!ok)return stock(estate.retry());
    visit(key+' is settling in.')
   },!count||d.fish.length>=max())
  }
  option('fish','Go fishing','Try Willow Bend or another fishing spot',()=>goTo('fish'));
  if(expanded())option('build','Hatchery','Stock any of the four families',()=>waters.pond())
 }
 function supplies(msg=''){
  page('Fish feed','wheat',()=>visit(),msg);
  note(d.food+' rations · '+farm.coins+' coins. Each ration feeds everyone for one night. Your fish wait when the bag is empty.');
  option('fish',d.handOnly?'Feeding by hand':'Feeding on Auto',d.handOnly?'Switch to Auto':'Switch to hand feeding only',()=>{
   const ok=estate.saveChange(()=>{d.handOnly=!d.handOnly;return true});supplies(ok?'Feeding saved.':estate.retry())
  });
  estate.pay('coin','Buy 5 rations',15,'Five nights',()=>{d.food+=5},supplies);
  estate.pay('wheat','Mill 4 rations',0,'1 wheat',()=>{soilCare.use(7,1);d.food+=4},supplies,soilCare.count(7)?'':'Need wheat');
  option('boot','Walk to the jetty','Watch your fish feed',()=>jetty())
 }
 function sell(i,msg=''){
  const f=d.fish[i];if(!f||f.age!==3||expanded())return visit();
  const price=waters.marketPrice(f);
  page('Finn’s fish basket','fish',()=>visit(),msg);
  note(mark(f)+' · This fish will leave your pond.');
  const b=option('coin','Sell for '+price+' coins','Sell this fish only',()=>{
   if(!b.isConnected||expanded()||d.fish[i]!==f||!open())return;
   const ok=estate.saveChange(()=>{d.fish.splice(i,1);farm.coins+=price;return true});
   if(ok)visit('Finn paid you '+price+' coins.');else sell(i,estate.retry())
  });
  option('fish','Keep swimming','Keep this fish',()=>visit())
 }
 function duck(a,x,z,size=1){
  const w=wildModel(2);a.scene.add(w.root);
  w.root.position.set(x,-.143*size,z);w.root.scale.setScalar(size);w.shade.visible=false;
  const wake=ring(a.scene,0x83d7d1,x,.069,z,.584*size,.024);wake.rotation.x=-pi/2;
  return {root:w.root,bob(t){
   w.units.head.rotation.x=.145*Math.sin(t*2.377);
   w.units.head.rotation.y=Math.sin(t)*.266;
   w.rig.position.y=.033*Math.sin(t*2.3);
   wake.position.set(w.root.position.x,.069,w.root.position.z);
   wake.scale.setScalar(1+.106*Math.sin(t*4))
  }}
 }
 function lake(a,walk){
  const g=group(a.scene),r=brushSeed(18);
  box(g,0x92c663,0,-.266,0,48,.514,48);
  tube(g,0x308dc0,0,-.042,0,9.28,9.272,.164,48);
  for(let i=0;i<82;i++){
   const t=tau*i/82,x=Math.cos(t)*9.27,z=Math.sin(t)*9.27;
   gem(g,i%4?0x7c9279:0xac9b87,x,.179,z,1.529,.56+r()*.46,1.43);
   for(let j=0;j<3;j++){
    const p=x*.902+r()*.32,q=z*.901+r()*.29,y=.57+r()*.57;
    rod(g,0x559135,[p,0,q],[p+.038,y,q],.045);
    if(j===1)oval(g,0xb66832,p+.038,y,q,.143,.409,.137)
   }
   if(!(i%4))valleyWorks.pine(g,x*1.34,z*1.34,.68+r()*.77,seasonIndex()===3)
  }
  for(let i=0;i<38;i++){
   const t=tau*i/38,l=6.497+r()*1.556,x=Math.sin(t)*l,z=Math.cos(t)*l;
   tube(g,0x5abc63,x,.061,z,.428,.421,.026,12);
   if(i%4)continue;
   for(let j=0;j<6;j++)oval(g,j%2?0xff9ba4:white,x+.141*Math.cos(j),.124,z+.14*Math.sin(j),.212,.131,.218)
  }
  for(let j=0;j<64;j++)box(g,j%2?0x55b4cd:0x3e9dc5,r()*12-6,.053,r()*12-6,.161+r()*.52,.018,.045);
  if(walk){
   for(let j=0;j<15;j++)box(g,j%2?0xc47e42:0xde9b53,0,.169,1.414+j*.59,3.106,.194,.565);
   for(const x of [-1.478,1.478])for(let j=0;j<4;j++){
    tube(g,0x703f2d,x,.373,1.356+j*2.36,.137,.128,.816);
    tube(g,0xffd36d,x,.79,1.356+j*2.36,.14,.14,.092)
   }
  }
  a.pack(g)
 }
 function fishModel(a,f,i){
  const c=f.gold?0xffc241:[0xbec5cb,0x6c9958,0xf7933d,0xe16a56][f.type],line=f.gold?0xe48a16:[0xe47b88,0x405235,0xf2bd30,0xffbc94][f.type];
  const mesh=a.object(i,0,g=>{
   if(!f.age){
    for(let j=0;j<5;j++)oval(g,j%2?0xffb334:0xff8e52,.23*Math.cos(j*3),.09,.23*Math.sin(j*3),.205);
    return
   }
   oval(g,c,0,0,0,.531,.44,1.165);
   gem(g,line,0,0,-.641,.57,.167,.444);
   gem(g,line,0,.211,-.065,.113,.222,.581);
   for(const s of [-1,1]){
    for(let n=0;n<4;n++)oval(g,line,.188*s,.129,(n-2)*.138,.091,.102,.098);
    gem(g,line,s*.27,0,.017,.24,.095,.35).rotation.y=-s*.81;
    oval(g,0x20292c,s*.143,.139,.337,.084)
   }
  });
  mesh.scale.setScalar(.58+.214*f.age);return mesh
 }
 function jetty(){
  if(!open())return;
  fieldTrip.launch({title:'Fish at the jetty',art:'fish',width:1.08,depth:5.6,start:[0,5.16],back:()=>visit(),build:a=>lake(a,true),setup:a=>{
   a.blocked=q=>q.z<1.72;
   a.view={up:8.1,away:6.1,look:.52};
   a.labelText=()=>d.fish.length+' fish · '+d.food+' feed';
   a.clue=()=> 'Step onto the jetty';
   const school=d.fish.map((f,i)=>fishModel(a,f,i)),flock=returners().slice(0,3);
   const visitors=Array.from({length:flock.length||1},(_,i)=>duck(a,-3.92,i,1.14));
   const crumbs=Array.from({length:15},()=>gem(a.scene,0xffd471,0,-.51,0,.086));
   let fed=-10;
   const action=()=>!d.fish.length?'Stock fish':waters.handFed()?'Watch fish':!d.food?'Get feed':'Feed fish';
   a.point(0,.96,action,()=>{
    if(!d.fish.length)return stock();
    if(waters.handFed()){fed=a.time;return a.praise('Fed for tonight ✓')}
    if(!d.food)return supplies();
    if(!waters.scatter())return a.praise(estate.retry());
    fed=a.time;a.praise('One ration for everyone!')
   },{name:'jetty',height:1.2,hint:()=>waters.handFed()?'Fed today ✓':'Visit your fish',approach:{x:0,z:2.1}});
   a.step=()=>a.busy=a.time-fed<3.5;
   a.animate=t=>{
    a.farmer.root.position.y=.273;a.shadow.position.y=.286;
    const time=a.time-fed,come=quietMotion.matches?0:clamp(Math.min(time/1.33,(5-time)/1.47),0,1);
    visitors.forEach((v,i)=>{
     v.root.position.x=-3.493-i*.867+Math.cos(t*.71+i)*.753;
     v.root.position.z=1.07+Math.sin(t*.71+i)*1.83;v.root.rotation.y=-t*.71-i;v.bob(t+i)
    });
    crumbs.forEach((o,i)=>{
     const t=clamp(time*1.85-i*.016,0,1);
     o.visible=!quietMotion.matches&&time>=0&&time<1.85+i*.078;
     o.position.set((i%5-2)*.671*t,1.38*(1-t)+.109+2.2*t*(1-t),1.72-t*(3.62+Math.floor(i/5)*.52))
    });
    for(const [i,m] of school.entries()){
     const u=t*(.541+i*.021)+i*tau/school.length;
     const x=3.03*Math.sin(u),z=-1.92+1.724*Math.cos(u);
     m.position.set(mix(x,(i%4-1.5)*.877,come),.072+.016*Math.sin(u*3),mix(z,-1.76-Math.floor(i/4)*1.23,come));
     m.rotation.y=Math.atan2(3.03*Math.cos(u),-1.724*Math.sin(u))*(1-come)
    }
   }
  }})
 }
 function peacock(a,x,z){
  const pearl=0xfffbf3,sky=0x97cde4;
  const tail=a.object(x,z,g=>{
   for(let j=0;j<19;j++){
    const t=(j-9)*.175,l=2.45+.17*Math.cos(j);
    const dx=Math.sin(t),dy=Math.cos(t);
    rod(g,sky,[0,.63,0],[dx*l,.63+dy*l,-.25],.043);
    oval(g,j%2?pearl:0xddeff9,dx*l*.784,.63+dy*l*.784,-.117,.44,1.28,.129).rotation.z=-t;
    oval(g,0x96cfce,dx*l,.638+dy*l,-.048,.271,.317,.121);
    oval(g,0xe8b349,dx*l,.65+dy*l,.018,.151,.186,.123)
   }
  },.27);
  const bird=a.object(x,z,g=>{
   for(const s of [-1,1])rod(g,0xbf9052,[s*.147,0,.314],[s*.114,.46,.217],.045);
   oval(g,pearl,0,.698,.3,.864,.881,.953,14);
   oval(g,pearl,0,1.172,.606,.427,1.34,.473,14);
   oval(g,pearl,0,1.67,.66,.55,.481,.633,12);
   gem(g,0xe69520,0,1.603,1.019,.198,.133,.373);
   for(const s of [-1,1]){
    oval(g,0x2d5960,.176*s,1.703,.868,.092);
    rod(g,pearl,[0,1.81,.551],[s*.131,2.123,.52],.018);
    gem(g,sky,s*.131,2.123,.52,.127)
   }
  },.27);
  return {tail,bird}
 }
 function showBird(){
  if(!open()||!club().peacock)return;
  fieldTrip.launch({title:'The white peacock',art:'duck',back:()=>visit(),start:[0,1.62],width:.001,depth:1.62,build:a=>lake(a,false),setup:a=>{
   a.blocked=()=>true;a.view={up:3.84,away:7.1,look:1.43};
   a.farmer.root.visible=a.shadow.visible=false;
   a.object(0,0,g=>{
    gem(g,0x589150,0,-.272,0,7.82,1.12,5.23,1);
    for(let j=0;j<16;j++)gem(g,j%2?0x85bd49:0x79b563,Math.sin(j)*3.1,.116,Math.cos(j)*1.86,.981,.529,.945,1)
   });
   const {bird,tail}=peacock(a,0,0);
   let dance=-8;
   a.labelText=()=>'White peacock';a.clue=()=>'Show us your feathers!';
   a.point(0,0,'Dance',()=>{dance=a.time;a.praise('What a fan!')},{hint:'Hello, friend!',height:3.65});
   a.mark.visible=false;
   a.step=()=>a.busy=a.time-dance<3.64;
   a.animate=t=>{
    a.mark.visible=false;
    const u=a.time-dance,f=quietMotion.matches||u>=3.64?0:Math.sin(pi*u/3.64);
    bird.rotation.y= Math.sin(t*1.58)*.17+f*.456*Math.sin(t*6.11);
    bird.position.y=.27+f*.24*Math.abs(Math.sin(t*6.11));
    tail.scale.x=quietMotion.matches?1:.97+.025*Math.cos(t*2.18)-f*.49*(1+Math.cos(t*4.02))*.5;
    tail.rotation.y=bird.rotation.y*.47;tail.rotation.z=.064*f*Math.sin(t*6.11)
   }
  }})
 }
 function ducks(){
  if(!open())return;
  fieldTrip.launch({title:'Duckling patrol',art:'duck',back:()=>visit(),start:[0,4.55],width:5.52,depth:5.76,build:a=>lake(a,false),setup:a=>{
   a.walkWord='Row to';a.speed=3.73;a.riding=true;a.shadow.visible=false;
   const boat=a.object(0,0,g=>{
    oval(g,0xb45329,0,.191,0,1.664,.56,2.514);
    oval(g,0xe8ad57,0,.327,0,1.571,.417,2.413);
    for(const s of [-1,1])box(g,0x276458,0,.51,.581*s,1.13,.111,.298)
   });
   const oars=[-1,1].map(s=>a.object(0,0,g=>{
    rod(g,0x633b2c,[s*.319,.88,.14],[s*1.47,.155,-.315],.052);
    oval(g,0xe6ad54,s*1.554,.17,-.327,.492,.127,.323).rotation.z=-s*.46
   }));
   const dock=a.object(0,-5.05,g=>{
    for(let j=-2;j<=2;j++)box(g,j%2?0xdf9947:0xc77d4d,j*.573,.177,0,.552,.31,2.426);
    for(const s of [-1,1])box(g,0x286458,.71*s,1.356,-.39,1.83,.146,1.561).rotation.z=-s*.47;
    box(g,0xe48b44,0,.779,-.431,2.381,.97,1.363);
    oval(g,0x5f422e,0,.665,.282,.91,.963,.17);
    box(g,0x654029,0,.512,.211,.877,.364,.147)
   });
   const mum=duck(a,.754,dock.position.z+1.591,1.12);
   const turns=farm.day%2?-1:1;
   const spots=[[-3.667*turns,2.51],[3.974*turns,.722],[-4.017*turns,-2.768]];
   const list=spots.map(([x,z])=>duck(a,x,z,.777));
   const gift=a.object(3.641,-5.63,g=>{
    gem(g,0x53844f,0,-.229,0,4.3,1.03,3.97,1);
    for(let j=0;j<6;j++)gem(g,0x77ac50,Math.sin(j)*1.6,.23,Math.cos(j)*1.17,.724,.46,.81,1)
   });
   if(club().peacock)peacock(a,gift.position.x,gift.position.z);
   let n=0;
   a.labelText=()=>n+' / 3 ducklings';a.clue=()=>n===3?'Bring them home':'Follow the star';
   for(const [i,[x,z]] of spots.entries())a.point(x,z,'Call duck',()=>{
    n++;a.praise(n===3?'All found! Head to the hut.':'Peep! Follow me.')
   },{ready:()=>n===i,name:'duck',height:.852,hint:'Call me over!'});
   a.point(0,-4.026,'Ring bell',()=>{
    if(club().day===farm.day)return a.finish('All home safely!');
    a.save(()=>{
     if(club().day===farm.day)return false;
     const f=data();f.rescues=broods()+1;f.day=farm.day;earnSkill(5);
     for(const id of returners())farm.pals[id].bond=Math.min(10,(farm.pals[id].bond||0)+1);
     if(f.rescues===3)f.peacock=farm.day;
     return true
    },()=>{
     const rare=club().peacock===farm.day;
     if(rare)peacock(a,gift.position.x,gift.position.z);
     a.finish(rare?'A white peacock! +5 XP':'Safe at home! +5 XP',rare?showBird:()=>visit(returners().length?'Your adult ducks gained a bond point!':'Well rowed!'))
    })
   },{name:'hut',hint:'All aboard!',ready:()=>n===3,approach:{x:0,z:-2.641}});
   a.step=dt=>{
    for(let i=0;i<n;i++){
     const prev=i?list[i-1].root.position:a.p,q=list[i].root,dx=prev.x-q.position.x,dz=prev.z-q.position.z;
     const len=Math.hypot(dx,dz),amt=Math.min(dt*4.89,len-(i?.873:1.683));
     if(amt>0){q.position.x+=dx*amt/len;q.position.z+=dz*amt/len;q.rotation.y=Math.atan2(dx,dz)}
    }
   };
   a.animate=(t,dt,speed)=>{
    const p=a.farmer.root;
    p.position.y=.499+.037*Math.sin(t*2.671);
    boat.position.copy(p.position);boat.position.y=p.position.y-.505;boat.rotation.y=p.rotation.y;
    oars.forEach((o,i)=>{
     o.position.copy(boat.position);o.rotation.y=p.rotation.y+(speed?.49:.108)*Math.sin(t*(speed?5:1))*(i?1:-1)
    });
    mum.bob(t);list.forEach((v,i)=>{v.bob(t+i);if(i>=n)v.root.rotation.y=Math.sin(t+i)*.92})
   }
  }})
 }
 valleyBook.add('farm','fish','My pond',()=>open()?d.fish.length+' fish · '+broods()+' duckling trips':'Stock a catch and row with ducks',()=>visit(),allowed,()=>open()&&!!d.fish.length&&!waters.handFed()&&d.handOnly);
 return {peacock,visit,ducks,jetty,open}
})();
