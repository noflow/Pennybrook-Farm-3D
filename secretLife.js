'use strict';
const secretLife=(()=>{
 const {found,marks,missing,names,text,sheet}=secrets;
 const {read}=life;
 const lit=0xffdc5e;
 function paper(g){
  box(g,0xfef2cc,0,.34,0,.76,.58,.112,.15);
  for(let i=0;i<3;i++)box(g,0x996939,0,.203+i*.109,.064,.486,.032,.018,.15);
  oval(g,0xf35e36,.23,.207,.091,.171,.178,.05)
 }
 function gateway(a,x,z,defaultTo,icon,word,clue){
  const to=()=>found(a.i)&&!read().chest&&missing()!==a.i?missing():defaultTo;
  a.stop('travel',x,z,icon,()=>word+' · '+names[to()],clue,()=>a.leave(to()),()=>true,{where:'next trail'})
 }
 function forest(a){
  const bunny=wildModel(0);a.scene.add(bunny.root);bunny.root.scale.setScalar(1.29);
  const tree=a.object(0,-6.37,g=>{
   const body=group(g);body.scale.setScalar(1.61);brook.oak(body);
   for(let j=0;j<8;j++)rod(g,0x764024,[0,1.13,0],[2.35*Math.cos(j*.79),.023,2.35*Math.sin(j*.79)],.29,8,.116);
   for(const s of [-1,1])rod(g,0x764024,[1.34*s,.119,2.24],[-.92*s,.24,1.17],.135);
   for(const s of [-1,1])secretLand.lantern(g,s*1.4,1.61,1.24)
  });
  a.solid(0,-6.37,1.56);
  a.object(-5,2,g=>{
   tube(g,0x805232,0,1.48,0,.76,.95,2.96);
   tube(g,0xb58149,0,2.96,0,.84,.74,.18);
   oval(g,0x32242b,0,1.12,.786,1.1,1.72,.42);
   for(let j=0;j<8;j++){
    const t=j*.82;
    oval(g,0x8c5537,.59*Math.sin(t),1.15+.89*Math.cos(t),.958,.21,.34,.22)
   }
   for(let j=0;j<3;j++)living.flower(g,-1.2,.18+j*.39,0xffd243,.49)
  });
  a.solid(-5,2,.87);
  const vines=a.object(-5,3,g=>{
   for(let j=-3;j<=3;j++)for(let i=0;i<7-Math.abs(j);i++)
    gem(g,i%2?0x3d8d40:0x79be45,.145*j+.052*Math.sin(i),1.98-.202*i,.08,.27,.37,.17).rotation.z=j*.22
  });
  const key=a.object(-5,3,paper,.87),letter=a.object(0,-5,paper,.42);
  a.object(7,-4,g=>{secretLand.arch(g);secretLand.post(group(g,1.66,0,1.17),0x5865ac)});
  a.solid(7,-4,1.66,.75);
  a.object(0,0,g=>{
   for(let j=0;j<28;j++){
    const x=-.48-j*.164,z=5.49-j*.1+.46*Math.sin(j);
    gem(g,j%2?0xffff77:0xffbd35,x,.153,z,.186,.087,.153)
   }
   for(let i=0;i<4;i++){
    const x=-8.47+i*.47,z=-5.11+.38*Math.sin(i);
    tube(g,0xffdfb4,x,.22,z,.065,.094,.43);oval(g,0xff693c,x,.49,z,.52,.32,.49)
   }
  });
  let hop=-9,go=()=>found(0)?2:marks().wood||0;
  a.stop('rabbit',-1.02,5.85,'pawPrint','Follow rabbit','Follow the yellow petals!',()=>a.commit((d,m)=>{m.wood=1},'Look for the hollow tree.',()=>{hop=a.time}),()=>go()===0,{where:'rabbit'});
  a.stop('ivy',-5,3.07,'flower','Lift the ivy','Peek inside the hollow trunk',()=>a.job('kneel',.71,()=>a.commit((d,m)=>{m.wood=2},'The little note says “Find the great oak.”')),()=>go()===1,{where:'hollow tree'});
  a.stop('leaf',0,-4.84,'orders','Read page','Beside the old oak roots',a.take,()=>go()===2&&!found(0),{where:'great oak'});
  a.effects.push(t=>{
   const f=quietMotion.matches?1:clamp((a.time-hop)/1.93,0,1),k=go()?f:0;
   bunny.root.position.set(-1.02-3.14*k,.094+.36*Math.abs(Math.sin(k*4*pi)),5.85-2.06*k);
   bunny.root.rotation.y=go()&&k<1?-2.12:.27*Math.sin(2*t);
   bunny.units.head.rotation.x=.19*Math.sin(t*2.51);
   tree.visible=a.p.z>=-6.63||Math.abs(a.p.x)>3.21;
   vines.visible=go()<2;key.visible=go()===2&&!found(0);letter.visible=go()===2&&!found(0)
  });
  treasure(a);
  gateway(a,7,-3.04,1,'diamond','Tunnel','Go through the crystal arch');
  secretWild.camp(a);
  // The mushroom patch lies beyond the end of the western trail.
  a.object(-7.85,-5.49,g=>{
   oval(g,0x83e7df,0,.097,0,4.06,.084,2.67);
   oval(g,0x37aeb9,0,.142,0,3.51,.034,2.24);
   for(let j=0;j<9;j++)oval(g,0x548e63,1.69*Math.sin(j*.72),.182,1.07*Math.cos(j*.72),.544,.047,.394);
   for(let j=0;j<12;j++)living.flower(g,2.15*Math.sin(j*.91),1.58*Math.cos(j*.91),0xffb5d5,.37+j%3*.146)
  });
  a.solid(-7.85,-5.49,1.71,1.04);
  const gift=a.object(-7.86,-4.09,g=>{secretLand.lantern(g,0,.34,0);for(const s of [-1,1])living.flower(g,s*.4,.07,0xffd435,.77)});
  a.effects.push(t=>{gift.visible=!marks().spring;gift.position.y=.23+.107*Math.sin(t*2.2)});
  a.stop('spring',-7.86,-4.09,'flower','Lift the lantern','Something shines beyond camp',()=>a.job('kneel',.8,()=>a.commit((d,m)=>{
   if(m.spring)return false;m.spring=farm.day;seedKeepers.seedsBack(0)
  },'Moon carrot seed!',()=>sheet(a,'Firefly spring',(p,row)=>{
   text(p,'“Grandma and I grew our very first Moon carrots here. Take a seed home and keep the garden growing.” — Uma');
   row('tent','Back to camp',()=>a.follow(a.stops.camp),'Follow the west trail',true)
  }))),()=>!marks().spring,{where:'quiet spring',list:false});
  a.main=()=>a.stops[!found(0)?['rabbit','ivy','leaf'][go()]:read().pages===7&&!read().chest?'dig':read().chest&&marks().campDay!==farm.day?'camp':'travel']
 }
 function treasure(a){
  const can=()=>read().pages===7&&!read().chest;
  const chest=a.object(0,-4.23,g=>{
   box(g,0xbe6031,0,.35,0,1.35,.71,.82);
   box(g,0x633b2b,0,.71,0,1.22,.07,.68);
   for(const s of [-1,1])box(g,lit,.47*s,.38,0,.123,.734,.87);
   box(g,0x844327,0,1.08,-.35,1.37,.77,.21);
   for(let j=-3;j<=3;j++)tube(g,lit,j*.142,.82+.13*Math.cos(j),.18*Math.sin(j),.14,.15,.16)
  });
  const spade=a.object(0,-4.16,g=>{
   rod(g,0x975732,[0,0,0],[0,1.16,0],.056);
   box(g,0x247574,0,1.18,0,.52,.117,.135);
   box(g,0x627b8e,0,.02,0,.44,.42,.089);
   gem(g,0xa7b7c7,0,-.158,0,.472,.34,.091)
  });
  const soil=Array.from({length:13},(_,i)=>gem(a.scene,i%2?0x88532c:0xb47342,0,0,0,.14));
  const patch=a.object(0,-4.16,g=>{
   oval(g,0x794424,0,.111,0,1.61,.142,1.11);
   for(const s of [-1,1])rod(g,0xffda4e,[-.37,.196,s*.32],[.37,.196,-s*.32],.063)
  });
  const left=()=>marks().dig||0;
  a.stop('dig',0,-4.14,'diamond',()=>['Dig here','Dig deeper','Lift the tin'][left()],'Crossed roots on Grandma’s map',()=>{
   const n=left();
   a.job('kneel',.97,()=>a.commit((d,m)=>{
    if(!can()||left()!==n)return false;
    if(n<2)m.dig=n+1;
    else{d.chest=farm.day;farm.stock[4]+=3;farm.coins+=25;delete m.dig}
   },['Loose earth!','I see something gold!','You found the tin!'][n],()=>{
    if(n===2)sheet(a,'Grandma’s seed tin',(p,row)=>{
     p.insertAdjacentHTML('beforeend',secrets.map());
     text(p,'“We planted this oak when the ferry first ran. Now it’s your turn to grow something that lasts.”');
     text(p,'+25 coins and 3 strawberry seeds','strong');
     row('tent','Set up camp',()=>a.follow(a.stops.camp),'Watch for fireflies at dusk',true)
    })
   }))
  },can,{where:'crossed roots'});
  a.effects.push(()=>{
   chest.visible=!!read().chest;patch.visible=can();
   const j=a.jobState,f=j?.phase||0;
   spade.visible=can()&&j?.kind==='kneel'&&dist(a.p,patch.position)<1.64;
   spade.position.y=.33+.51*Math.cos(pi*f)**2;spade.rotation.x=.29+f*.73;
   for(let [i,m] of soil.entries()){
    const v=clamp((f-.43)*2,0,1);
    m.visible=spade.visible&&v>0&&v<1;
    if(m.visible)m.position.set(.9*v*Math.cos(i*2.32),.21+v*(1-v)*(3+i%4),-4.19+.84*v*Math.sin(i*2.32))
   }
  })
 }
 function lake(a){
  const lamps=[];
  for(const [j,[x,z]] of [[0,[6.62,-2.84]],[1,[0,-7.16]]]){
   lamps.push(a.object(x,z,g=>secretLand.lantern(g,0,2.06,0)));
   const l=new T.PointLight(0xffd360,3,5);l.position.set(x,2.3,z+.46);a.scene.add(l);lamps.push(l);
   a.solid(x,z,.92)
  }
  const note=a.object(0,-6.24,paper,.24);
  const phase=()=>found(1)?2:marks().lake||0;
  a.stop('stone',-7,4.42,'diamond','Wake crystal','Listen for its echo',()=>a.commit((d,m)=>{m.lake=1},'A light blinked across the water!'),()=>phase()===0,{where:'crystals'});
  a.stop('echo',6.62,-1.79,'sun','Light a lantern','The miners left it by the falls',()=>a.commit((d,m)=>{m.lake=2},'The old lantern on the far shore is glowing!'),()=>phase()===1,{where:'east shore'});
  a.stop('leaf',0,-6.11,'orders','Read page','Look under the brass lamp',a.take,()=>phase()===2&&!found(1),{where:'lantern',approach:{x:0,z:-5.57}});
  a.object(-7.19,-4.17,g=>secretLand.boat(g));
  gateway(a,-7.19,-3.54,2,'sailboat','Sail','Climb into the miners’ boat');
  a.effects.push(()=>{lamps.forEach((m,j)=>m.visible=phase()>=(j<2?1:2));note.visible=phase()===2&&!found(1)});
  fishing(a);
  a.main=()=>a.stops[!found(1)?['stone','echo','leaf'][phase()]:read().chest&&read().fished!==farm.day?'fish':'travel']
 }
 function fishing(a){
  const names=['Lantern dace','Starfin'],j=farm.day%2,name=names[j];
  const fish=a.object(0,0,g=>{
   oval(g,j?0x64ffde:0x77c7ff,0,0,0,.96,.413,.467);
   gem(g,0xe7ff79,-.57,0,0,.39,.53,.24);
   for(const s of [-1,1])oval(g,0x19283e,.29,.05,s*.175,.101);
   for(let k=-1;k<=1;k++)gem(g,0xfff286,.21*k,.195,0,.101,.16,.09)
  });
  const light=new T.PointLight(0x63f3ee,2,4);a.scene.add(light);
  const cork=a.object(-1.54,2,g=>{oval(g,cream,0,0,0,.242);tube(g,0xfb5636,0,.09,0,.113,.112,.159)});
  const rodTip=a.object(0,3.8,g=>{rod(g,0xda7937,[-.21,1.13,.55],[-1.54,2,-1.78],.046,7,.017);rod(g,cream,[-1.54,2,-1.78],[-1.54,.14,-1.78],.012)});
  const ripples=Array.from({length:3},()=>{const m=ring(a.scene,0xafffff,-1.54,.186,2,.43,.026);m.rotation.x=-pi/2;return m});
  let state=0,start=0,miss=0;
  const hint=()=>['There’s a flash under the pier!','Wait for the splash','Pull while the float bobs!','One last pull!'][state];
  a.stop('fish',0,3.7,'fish',()=>['Cast line','Wait…','Hook!','Reel in'][state],hint,()=>{
   if(state===0){a.job('cast',.61,()=>{state=1;start=a.time;a.praise(hint())});return}
   if(state===1)return a.praise('Watch the float…');
   if(state===2){state=3;a.praise(hint());return}
   a.job('cast',.79,()=>a.commit(d=>{
    if(d.fished===farm.day)return false;
    d.fished=farm.day;pack(name);farm.catches[name]=(farm.catches[name]||0)+1
   },name+' caught!',()=>{
    state=0;sheet(a,'A glowing catch',(p,row)=>{
     text(p,name+' is in your bag. Display it in your basement aquarium or sell it. One keeper each day.');
     row('sailboat','Find the boat',()=>a.follow(a.stops.travel),'Sail from the cave',true)
    })
   }))
  },()=>read().fished!==farm.day,{where:'fishing pier',approach:{x:0,z:4.48}});
  a.events.push(()=>{
   if(state&&dist(a.p,a.stops.fish)>1.75)state=0;
   if(!state)return;
   if(state===1&&a.time-start>1.46){state=2;start=a.time;a.praise('Splash! Pull now!')}
   if(state===2&&miss<2&&!quietMotion.matches&&a.time-start>3.4){
    state=1;miss++;start=a.time;a.praise('It slipped! Wait for the next splash.')
   }
  });
  a.effects.push(t=>{
   const x=state===1?-1.54+1.14*Math.sin(t*2):state?-1.54:3.74*Math.sin(t*.84);
   fish.visible=read().fished!==farm.day;
   fish.position.set(x,.22+(state===3?.49:0),state?1.77:1.02+.92*Math.sin(t*1.3));fish.rotation.y=Math.cos(t*.84)<0?pi:0;
   light.position.copy(fish.position);light.visible=fish.visible;
   cork.visible=rodTip.visible=!!state;cork.position.y=.229+(state===2?.29*Math.abs(Math.sin(t*10)):0);
   ripples.forEach((r,i)=>{r.visible=state===2;r.scale.setScalar(.57+((t*1.32+i*.33)%1)*1.24)})
  })
 }
 function island(a){islandLife.build(a)}
 function tracks(a){secretWild.tracks(a)}
 return {forest,lake,island,tracks,paper}
})();
