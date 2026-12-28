'use strict';
// Grandma's compass points past Fern Falls. Every restored seal and spring
// is a checkpoint, so a visit can be as short as a single tap.
const lostVale=(()=>{
 const {page,shelf}=valleyBook;
 const log=()=>farm.lostVale||{};
 const data=()=>farm.lostVale??={};
 const compass=()=>!!farm.beaconBook?.garden;
 const level=()=>skillTree.stage('trail').level;
 const known=()=>!voyage&&openBeds()>0&&(compass()||level()>=5);
 const ready=()=>known()&&compass()&&level()>=10;
 const here=()=>!room&&!voyage&&dist(pos,landmarks[0])<3.35;
 const season=()=>Math.ceil(farm.day/7);
 const ripe=()=>log().pears!==season();
 const seals=()=>[0,1,2].filter(i=>log().stones?.[i]).length;
 const springs=()=>[0,1,2].filter(i=>log().streams?.[i]).length;
 const unlocked=()=>seals()===3;
 const stage=()=>!compass()?0:level()<10?1:!unlocked()?2:!log().orchard?3:!log().stag?4:5;
 const state=()=>['Find the island compass','Reach level 10 in Exploration','Ancient ruins · '+seals()+' / 3 seals','Bring water back · '+springs()+' / 3 springs','The star stag','Valley keeper'][stage()];
 const fruit='Ember pear';
 art.emberPear='<path fill="#ff903c" d="M8 13Q10 5 16 6T24 14C35 29 17 33 8 28Q1 22 8 13Z"/><path fill="#ffdf6e" d="M9 16Q13 20 13 14T20 13L23 22Q13 34 7 22Z"/><path stroke="#775627" stroke-width="3" d="M16 8Q17 3 13 2"/><path fill="#52af58" d="M16 7Q19 0 28 2Q25 10 16 7Z"/><circle cx="9" cy="19" r="2" fill="white"/>';
 extras[fruit]={icon:'emberPear',price:22};
 function link(){
  if(known())option('compass','Lost Valley',state(),()=>book())
 }
 function book(msg=''){
  if(!known())return;
  const n=stage(),d=log();
  page('Lost Valley','compass',()=>shelf('trails'),msg);
  if(n===0){
   note('Grandma once drew a path behind Fern Falls. The last piece of her map is a little brass compass.');
   option('lamp','Forgotten lighthouse','Look in the garden on Mystery Island',()=>beaconStory.book())
  }
  if(n<2){
   const s=skillTree.stage('trail');
   note('Exploration · Level '+s.level+' · '+Math.min(s.value,10)+' / 10 different discoveries. The compass works at level 10.');
   if(s.value<10){
    option('frog','Tiny friends','Spot frogs and bugs on a net walk',()=>leafTrail.album());
    option('atlas','Trail passport','Find new places',()=>adventures.show('trails','',()=>book()))
   }
   return
  }
  note(n===2?'The compass needle points through the falling water. Behind it, three stone rings guard the way.':n===3?'The orchard is thirsty. Follow the carved channels from each spring to the old pear tree.':n===4?'A pair of golden antlers glimmers between the branches. Follow the lights to meet the keeper of the valley.':'“I hoped you’d find your own way here. Save a seed for the next explorer.” — Grandma');
  if(!here())option('drop','Go to Fern Falls','At the waterfall, choose Lost Valley',()=>adventures.trip('trail0'));
  else{
   if(!unlocked())option('rock','Enter the ruins',seals()+' of 3 seals lit · Match the symbols',ruins);
   else if(!d.orchard)option('drop','Restore the orchard',springs()+' of 3 springs flowing',()=>garden(false));
   else{
    option('star',d.stag?'Visit the star stag':'Meet the star stag',d.stag?'See your legendary friend again':'Walk softly in the twilight',glade);
    option('emberPear','Walk the orchard',ripe()?'Pick three Ember pears':'Fruit returns next season',()=>garden(true))
   }
  }
  if(d.orchard){
   if(chapter()>=2)option('cabbage','Crown cabbage','Collect its rare seed from Seed keepers',()=>seedKeepers.book());
   else note('Crown cabbage unlocked! Mend the garden fence to collect its seed.')
  }
  if(d.stag){moonPool.link(()=>book());keepsake()}
 }
 const gold=0xffbc51,cream=0xffedb3,stone=0x8a918a,rock=0x536763,water=0x36b5c0,moss=0x689649;
 const hereNow=()=>ready()&&here()&&!requiredSleep;
 function landscape(a,night,seed){
  const r=brushSeed(seed),g=group(a.scene);
  a.scene.background.set(night?0x3e417c:0xa7e9eb);
  a.scene.fog=new T.Fog(night?0x684a88:0x8fd4cb,12,44);
  a.scene.children[0].color.set(night?0xbab3ff:0xfffadc);
  a.scene.children[1].color.set(night?0xffadb3:0xffe2b8);
  box(g,night?0x38736c:0x89ba63,0,-.23,0,62,.46,62);
  for(let j=0;j<45;j++){
   const t=j*2.38,x=Math.cos(t),z=Math.sin(t),d=11+r()*5;
   if(z>0&&Math.abs(x*d)<10)continue;
   const h=4.6+6*r();
   gem(g,night?0x5b5483:0x709c8e,x*d,.15,z*d,h*.86,h,h*.9,1);
   gem(g,night?0x246565:0x4e9761,x*d,.29*h,z*d,h*.65,h*.48,h*.68,1)
  }
  for(let j=0;j<19;j++){
   const x=(j%2?-1:1)*(7.7+r()*3),z=r()*15-10,h=2.3+r()*3.2;
   if(z>2)continue;
   tube(g,0x71523e,x,h*.5,z,.18,.34,h);
   for(let k=0;k<3;k++)tube(g,[0x245c51,0x2e8161,0x5da068][k],x,h-.72+k*.84,z,.15,1.91-.38*k,2.51,7)
  }
  for(let j=0;j<180;j++){
   const x=r()*17-8.5,z=r()*15-8,s=.2+r()*.43;
   if(Math.abs(x)<5.6&&Math.abs(z)<5.6)continue;
   oval(g,night?0x256557:0x74a24e,x,.011,z,1,.013,.69);
   for(const sign of [-1,1])gem(g,sign<0?0x487d44:0x5d9c45,x+sign*.093,s*.37,z,.142,s,.176).rotation.z=-sign*.48;
   if(j%3)gem(g,[0xff9950,0xf1cbff,0xffeb91,0xffffff][j%4],x,s*.81,z,.183)
  }
  for(let j=0;j<44;j++){
   const t=j*2.399,d=.51*Math.sqrt(j);
   oval(g,night?0x488678:0xa4c76c,d*Math.cos(t),.012,d*Math.sin(t),1.63,.012,1.08)
  }
  a.pack(g)
 }
 const runes=['Sun','Rain','Leaf'];
 function symbol(g,i,x,y,z,s=1){
  const h=group(g,x,y,z);h.scale.setScalar(s);
  if(!i){
   oval(h,gold,0,0,0,.426,.426,.196);
   for(let j=0;j<8;j++){
    const t=tau*j/8;
    box(h,cream,.334*Math.cos(t),.334*Math.sin(t),0,.157,.059,.046,t)
   }
  }else if(i===1){
   oval(h,0x49ddf5,0,-.083,0,.492,.464,.201);
   tube(h,0x49ddf5,0,.121,0,.024,.24,.44,8).scale.z*=.46
  }else{
   for(const s of [-1,1])oval(h,0xa4e760,s*.14,.07,0,.283,.479,.206).rotation.z=-s*.68;
   rod(h,0xedf88b,[0,-.29,0],[0,.083,.07],.042)
  }
 }
 function arch(g){
  for(const s of [-1,1]){
   const x=s*2.01;
   for(let j=0;j<5;j++){
    box(g,j%2?stone:rock,x,.361+j*.72,0,j?1.09:1.61,.711,1.14);
    box(g,j%2?0x9ca88c:0x798572,x,.582+j*.725,.574,.994,.052,.058);
    if(j%2)gem(g,gold,x,.268+j*.72,.576,.37,.43,.086)
   }
   for(let j=0;j<9;j++)gem(g,moss,x+Math.cos(j)*.502,4-j*.37,.608,.26,.44,.241);
   for(let i=0;i<5;i++){
    const t=(i+.5)*pi/10;
    box(g,i%2?0x879988:0x728474,s*2.004*Math.cos(t),3.54+2.004*Math.sin(t),0,1.21,.601,1.16,t*s)
   }
  }
  gem(g,gold,0,5.49,.604,.896,1.211,.329);
  gem(g,water,0,5.49,.769,.563,.798,.21);
  for(let j=0;j<8;j++)box(g,stone,0,-.072,.46+j*.628,2.91,.197,.571)
 }
 function ruins(){
  if(!hereNow()||unlocked())return;
  const back=()=>book();
  fieldTrip.launch({title:'Ancient ruins',art:'rock',back,start:[0,5],depth:5.15,width:5.4,setup:a=>{
   landscape(a,false,630);
   a.view={up:4.91,away:8.35,look:1.84};
   a.object(0,-8.71,g=>{
    for(const s of [-1,1]){
     rod(g,0x8d654c,[s*1.03,.04,-.12],[s*.926,3.67,.346],.259,7,.17);
     for(let j=0;j<6;j++){
      gem(g,j%2?0x86a53d:0x779838,s*(1.95-j*.276),3.27+.336*(j%3),.164,2.22,2.64,2.01,1);
      const x=s*(1.68-j*.259),y=2.26+.449*Math.cos(j);
      rod(g,0x754c38,[s*.96,1.41,.14],[x,y+.316,1.02],.118,7,.053);
      gem(g,0x87a945,x,y+.47,.802,.69,.58,.701,1);
      pear(g,x,y,1.041,.82)
     }
    }
    for(let j=0;j<7;j++)box(g,0xc8c098,0,-.06,1.77-j*.62,2.47,.18,.55)
   });
   a.object(0,-6,arch);
   const gates=[-1,1].map(s=>a.object(s*1.12,-6.06,g=>{
    for(let j=0;j<6;j++){
     box(g,j%2?0x335a5a:0x376365,0,.387+j*.77,0,2.26,.75,.34);
     box(g,0x6b9968,-s*.933,.391+j*.77,.197,.079,.769,.05)
    }
    for(const r of [.93,1.22])ring(g,gold,0,2.21,.182,r,.052)
   }));
   const fixed=i=>!!log().stones?.[i],symbols=[0,1,2],needed=[2,0,1];
   const wheels=[],platform=group(a.scene);
   for(const [i,[x,z]] of [[-3.65,1.82],[3.65,.64],[0,-3.16]].entries()){
    if(fixed(i))symbols[i]=needed[i];
    contact(a.scene,x,z,2.89,2.61,.041);
    const plinth=a.object(x,z,g=>{
     tube(g,rock,0,.142,0,.911,1.056,.257,8);
     box(g,stone,0,1.1,0,1.376,1.78,.629);
     ring(g,rock,0,1.276,.204,.883,.15);
     oval(g,0x214858,0,1.276,.3,1.673,1.673,.308);
     gem(g,rock,0,2.48,0,1.06,1.041,.42,1);
     symbol(g,needed[i],0,2.48,.234);
     gem(g,cream,0,2.071,.392,.191,.321,.135)
    });
    const lit=ring(a.scene,gold,x,1.276,z+.518,.821,.052);lit.visible=fixed(i);
    const disc=a.object(x,z+.48,g=>{
     for(let j=0;j<3;j++){
      const h=group(g);h.rotation.z=-j*tau/3;
      symbol(h,j,0,.468,0,.772);
      box(h,0x5a7475,0,-.407,0,.044,.713,.031)
     }
     gem(g,cream,0,0,0,.239)
    },1.276);
    disc.rotation.z=symbols[i]*tau/3;
    if(i===2)platform.add(plinth,lit,disc);
    wheels.push({disc,angle:disc.rotation.z});
    const change=()=>{symbols[i]=(symbols[i]+1)%3;wheels[i].angle+=tau/3};
    a.point(x,z,'Turn ring',()=>{
     if(fixed(i))return;
     if((symbols[i]+1)%3!==needed[i]){change();return a.praise('Now '+runes[symbols[i]]+' · Need '+runes[needed[i]])}
     a.save(()=>{
      if(fixed(i))return false;
      (data().stones??={})[i]=farm.day;
      if(unlocked())earnSkill(12);
      return true
     },()=>{
      change();lit.visible=true;
      if(unlocked())a.finish('The gate opens! +12 XP',()=>garden(false),'Orchard');
      else a.praise(runes[needed[i]]+' seal lit!')
     })
    },{name:'ring',height:1.49,radius:2.1,ready:()=>!fixed(i),approach:{x:x-.98,z:z+1.62},hint:()=>runes[symbols[i]]+' · Match '+runes[needed[i]]})
   }
   let opened=0;
   a.animate=(t,dt)=>{
    const k=quietMotion.matches?1:1-Math.exp(-dt*13);
    for(const w of wheels)w.disc.rotation.z+=(w.angle-w.disc.rotation.z)*k;
    if(unlocked()){
     opened+=((quietMotion.matches?1:Math.min(1,dt*3))*(1-opened));
     platform.position.y=-opened*3.2;
     a.view.look=1.84+.614*opened;
     gates.forEach((g,i)=>g.position.x=(i?1:-1)*(1.12+1.48*opened))
    }
   };
   a.clue=()=> 'Match each top picture';
   a.labelText=()=>unlocked()?'Gate open!':'Seals · '+seals()+' / 3'
  }})
 }
 function pear(g,x,y,z,k){
  const p=group(g,x,y,z);p.scale.setScalar(k);
  oval(p,0xff922c,0,0,0,.417,.49,.428);
  oval(p,0xffd575,-.037,.154,0,.316,.354,.329);
  rod(p,0x6d3e23,[0,.252,0],[.067,.449,.042],.034);
  oval(p,0x51903d,.14,.37,.021,.275,.109,.173).rotation.z=.47;
  gem(p,cream,-.116,.053,.172,.066)
 }
 function bough(a,x,z,scale,withFruit=true){
  const trunk=a.object(x,z,g=>{
   tube(g,0x8f5b38,0,1.03,0,.22,.432,2.06);
   for(let i=0;i<7;i++){
    const t=i*tau/7,c=Math.cos(t),s=Math.sin(t),y=2.11+(i%3)*.31;
    rod(g,0x72472b,[0,.261,0],[.91*c,.008,.91*s],.19,7,.093);
    rod(g,0x815036,[0,1.13,0],[1.52*c,y,1.52*s],.195,7,.058);
    gem(g,0x82a04c,1.53*c,y,1.53*s,.497,.435,.47,1)
   }
   oval(g,0x547849,0,.025,0,3.94,.014,3.43)
  });
  const leaves=a.object(x,z,g=>{
   for(let i=0;i<7;i++){
    const t=i*tau/7,c=Math.cos(t),s=Math.sin(t),y=2.11+(i%3)*.31;
    gem(g,[0x538d42,0x80ac48,0x65a456][i%3],1.31*c,y+.31,1.31*s,2.17,1.83,1.88,1);
    for(let j=0;j<4;j++){
     const r=t+(j-2)*.105;
     gem(g,[0xfaf2c8,0xfec8b9][j%2],2.316*Math.cos(r),y+.122+j*.158,2.316*Math.sin(r),.189)
    }
   }
   gem(g,0x90bd52,0,3.48,0,3.59,2.39,3.41,1)
  });
  const fruit=withFruit?a.object(x,z,g=>{
   for(let i=0;i<10;i++){
    const t=tau*i/10;
    pear(g,2.162*Math.cos(t),1.776+i%3*.349,2.162*Math.sin(t),.937)
   }
  }):null;
  for(const p of [leaves,trunk,fruit])p?.scale.setScalar(scale);
  return {leaves,fruit}
 }
 function garden(revisit){
  if(!hereNow()||!unlocked()||revisit!==!!log().orchard)return;
  const back=()=>book();
  fieldTrip.launch({title:'Ember orchard',art:'emberPear',back,start:[0,4.9],depth:5.45,width:5.5,setup:a=>{
   landscape(a,false,971);
   a.view={up:5.3,away:8.02,look:1.68};
   for(const s of [-1,1])for(let j=0;j<3;j++)bough(a,s*(6.7-j%2),-7.69+j*4.1,.69,false);
   const old=bough(a,0,-3.99,1.135),channels=[];
   contact(a.scene,0,-3.99,5.69,4.69,.073);
   const active=i=>!!log().streams?.[i];
   for(const [i,[x,z]] of [[-4.14,.12],[.18,2.48],[4.18,.129]].entries()){
    contact(a.scene,x,z,2.98,2.58,.074);
    const channel=(g,col,w,h)=>{
     const angle=Math.atan2(x,z+3.99),len=Math.hypot(x,z+3.99);
     box(g,col,-x*.5,h,-(z+3.99)*.5,w,.033,len).rotation.y=angle
    };
    a.object(x,z,g=>{
     channel(g,rock,.75,.017);
     tube(g,stone,0,.148,0,.882,1.002,.269);
     tube(g,water,0,.293,0,.725,.722,.05);
     for(const s of [-1,1]){
      box(g,rock,s*.558,.603,-.4,.223,1.21,.283);
      box(g,moss,s*.558,1.26,-.4,.321,.127,.351)
     }
     box(g,0x885437,0,1.084,-.393,1.38,.213,.233)
    });
    a.object(x,z,g=>{
     const len=Math.hypot(x,z+3.99);
     for(let j=1;j<=8;j++){
      const f=j/10,s=j%2?.462:-.462;
      gem(g,j%3?stone:moss,-x*f+s*(z+3.99)/len,.059,-(z+3.99)*f-s*x/len,.38,.225,.393)
     }
    });
    const logjam=a.object(x,z,g=>{
     rod(g,0x815139,[-.74,.545,0],[.69,.583,.09],.195);
     for(let j=0;j<=2;j++)gem(g,j%2?0xa2aa94:stone,j*.425-.442,.446,.443,.618,.58,.443)
    });
    const stream=a.object(x,z,g=>{
     channel(g,water,.524,.048);
     tube(g,0x76ebeb,0,.682,-.313,.138,.232,.717);
     ring(g,0xc7fbef,0,.333,-.236,.311,.034).rotation.x=pi*.5
    });
    channels.push({stream,logjam});
    if(!revisit)a.point(x,z,'Clear spring',()=>a.save(()=>{
     if(active(i))return false;
     (data().streams??={})[i]=farm.day;
     if(springs()===3){data().orchard=farm.day;earnSkill(15)}
     return true
    },()=>{
     if(log().orchard)a.finish('Crown cabbage found! +15 XP',()=>garden(true),'Pick pears');
     else a.praise('Water is flowing!')
    }),{name:'spring',height:1.24,ready:()=>!active(i),hint:'Lift the logs and stones'})
   }
   if(revisit){
    a.point(0,-3.99,ripe()?'Pick pears':'Visit tree',()=>{
     if(!ripe())return a.finish('More pears next season.');
     a.save(()=>{
      if(!ripe())return false;
      data().pears=season();pack(fruit,3);return true
     },()=>a.finish('Three Ember pears in your bag!',()=>book('The antlers are glowing. Follow them into the glade.')))
    },{name:'tree',height:2.21,radius:2.81,approach:{x:-1.21,z:-1.99},hint:ripe()?'Three ripe Ember pears':'A shady place to rest'})
   }
   a.labelText=()=>log().orchard?'Ember pear tree':'Springs · '+springs()+' / 3';
   a.clue=()=>revisit?'Follow the golden fruit':'Look by the tree roots';
   a.animate=t=>{
    old.leaves.visible=!!log().orchard;
    old.fruit.visible=old.leaves.visible&&ripe();
    old.fruit.rotation.y=.017*Math.sin(2*t);
    channels.forEach(({stream,logjam},i)=>{stream.visible=active(i);logjam.visible=!active(i)})
   }
  }})
 }
 // The field card and moving animal use the same rig. The head can bow
 // independently, and each hoof has an offset stance.
 function hart(parent){
  const rig=group(parent),body=group(rig,0,1.126,0),head=group(body,0,.873,.718);
  const ivory=0xffedc9,honey=0xe5ad62,ink=0x41314e;
  oval(body,ivory,0,.021,0,.781,.923,1.662,15);
  oval(body,0xfffbeb,0,-.084,.419,.697,.888,.881);
  oval(body,honey,0,.044,-.826,.31,.512,.26).rotation.x=-.791;
  rod(body,ivory,[0,.028,.383],[0,.948,.692],.371,10,.192);
  oval(head,ivory,0,0,.049,.603,.653,.712,16);
  oval(head,0xfffae1,0,-.092,.332,.438,.372,.533);
  oval(head,ink,0,-.036,.573,.264,.142,.141);
  gem(head,water,0,.158,.347,.121,.192,.058);
  for(const s of [-1,1]){
   for(const z of [-.53,.48]){
    const x=s*.213,k=s*(z<0?.102:-.074);
    oval(body,ivory,x,-.173,z,.331,.647,.471);
    const knee=[x,-.59,z+(z<0?-.053:.014)+k];
    rod(body,ivory,[x,-.188,z],knee,.153,8,.087);
    rod(body,ivory,knee,[x,-.999,z+k],.078,8,.059);
    tube(body,ink,x,-1.043,z+k+.034,.081,.104,.146,8);
    tube(body,honey,x,-.951,z+k,.083,.086,.066,8)
   }
   for(let j=0;j<6;j++)gem(body,honey,s*(.367-j*.001),.037+.107*(j%2),-.35+j*.126,.073);
   oval(head,ink,s*.233,.007,.269,.098,.148,.106);
   oval(head,0xffffff,s*.219,.045,.305,.038);
   oval(head,ivory,s*.344,.174,-.041,.178,.459,.192).rotation.z=-s*.996;
   oval(head,0xee9c84,s*.359,.192,.008,.122,.351,.126).rotation.z=-s*.996;
   const A=[s*.152,.236,.013],B=[s*.316,.55,-.084],C=[s*.577,.74,-.127],D=[s*.68,1.046,-.156];
   for(const [p,q,r] of [[A,B,.069],[B,C,.051],[C,D,.044],[B,[s*.226,.872,.058],.049],[C,[s*.486,.989,-.038],.04]]){
    rod(head,gold,p,q,r,6,r*.69);
    gem(head,cream,...q,.096)
   }
  }
  const loose=group(head,0,.678,.096);
  gem(loose,gold,0,0,0,.139,.354,.121);
  gem(loose,cream,0,0,0,.316,.117,.117);
  return {rig,head,loose}
 }
 function keepsake(){
  if(log().stag)option('critter1','Star stag · Legend','Turn your field card · Day '+log().stag,()=>card())
 }
 function card(){
  if(!log().stag)return;
  page('Star stag','critter1',()=>book());
  const animal=hart(null);
  ranger.picture('stag',animal);
  note('Legend · Met on day '+log().stag+' · Lost Valley');
  note('Once a season the stag shakes sparks from its antlers. Each one lands in a blossom and turns into an Ember pear.');
  option('compass','Lost Valley','Follow the brass compass',()=>book());
  option('pawPrint','Wildlife journal','Your other discoveries',()=>wildJournal())
 }
 function glade(){
  if(!hereNow()||!log().orchard)return;
  const back=()=>book();
  fieldTrip.launch({title:'Starlight glade',art:'star',back,start:[0,5],depth:5.41,width:5.81,setup:a=>{
   landscape(a,true,934);
   const friend=hart(a.scene);
   friend.rig.position.set(0,0,-3.616);
   friend.rig.rotation.y=.452;friend.rig.scale.setScalar(1.25);
   contact(a.scene,0,-3.616,2.268,2.921,.043);
   a.view={up:4.58,away:7.63,look:1.75};
   a.object(0,-6.64,g=>{
    const rand=brushSeed(817);
    oval(g,0xffe2af,-2.38,3.92,-1.51,1.826,1.826,1.629,18);
    for(let j=0;j<43;j++)gem(g,0xfff0c9,rand()*19-9.5,3.5+rand()*6,-4.8-rand(),.061+rand()*.111);
    for(let j=0;j<17;j++){
     const x=j*.48-3.86,z=1.841+.111*Math.sin(j*4);
     gem(g,0x456473,x,.338,z,.731,.948,.76);
     gem(g,0x71e1d1,x,.82,z,.227,.474,.216)
    }
   });
   const flies=[0,1,2].map(i=>a.object(0,0,g=>{
    const r=brushSeed(724+i);
    for(let j=0;j<26;j++){
     const x=r()*12.3-6.15,z=r()*5.4-6.6,y=.311+r()*4.29;
     if(Math.abs(x)<1.41&&z>-4.57)continue;
     gem(g,j%3?0xffd542:cream,x,y,z,.052,.099,.061);
     if(!(j%3))gem(g,0xffec8a,x,y,z,.139,.047,.053)
    }
   }));
   const lanterns=[],old=!!log().stag;
   let n=old?3:0;
   const names=['Sun','Rain','Leaf'];
   for(const [i,[x,z]] of [[-3.39,2.21],[3.51,1.16],[-1.87,-.568]].entries()){
    a.object(x,z,g=>{
     tube(g,rock,0,.36,0,.243,.371,.721);
     tube(g,gold,0,.738,0,.44,.307,.135);
     symbol(g,i,0,1.247,0,.911)
    });
    const circle=ring(a.scene,cream,x,1.26,z,.453,.048);
    const star=gem(a.scene,0xffcc39,x,1.91,z,.33,.614,.273);
    lanterns.push({x,z,circle,star});
    a.point(x,z,'Call light',()=>{
     n++;a.praise(n===3?'The stag bows!':names[i]+' light · Follow the next one')
    },{name:'light',height:1.76,ready:()=>i===n,hint:names[i]+' · A soft glow'})
   }
   a.point(0,-3.616,old?'Say hello':'Bow back',()=>{
    if(log().stag)return a.finish('Your friend remembers you!',card,'Field card');
    a.save(()=>{
     if(log().stag)return false;
     data().stag=farm.day;earnSkill(25);return true
    },()=>a.finish('Star stag · +25 XP',card,'Field card'))
   },{name:'stag',height:1.57,badgeHeight:-.64,ready:()=>n===3,approach:{x:-1.44,z:-1.938},radius:2.65,hint:'A gentle bow'});
   a.labelText=()=>n===3?'Star stag':'Lights · '+n+' / 3';
   a.clue=()=>n===3?'Walk up slowly':'Gather three lights';
   let bow=0;
   a.animate=(t,dt)=>{
    bow+=((n===3?1:0)-bow)*(quietMotion.matches?1:Math.min(1,dt*4));
    const {head,loose}=friend;
    head.rotation.y=-.265+.084*Math.sin(.938*t);
    head.rotation.x=.093+.46*bow+.046*Math.cos(1.61*t);
    head.position.y=.873-.089*bow;
    loose.rotation.y=t*1.16;
    flies.forEach((g,i)=>{
     g.position.y=.184*Math.sin(t*1.13+2*i);
     g.position.x=.28*Math.cos(.794*t+i)
    });
    for(const [i,p] of lanterns.entries()){
     p.circle.visible=i<n;
     const k=i<n?1:0;
     p.star.position.set(k?(i-1)*1.181:p.x,(k?3.633:1.936)+.126*Math.sin(t*1.71+i),k?-3.719:p.z);
     p.star.rotation.y=t+i*1.24
    }
   }
  }})
 }
 valleyBook.add('trails','compass','Lost Valley',state,()=>book(),known,()=>ready()&&!log().stag);
 valleyBook.add('keepsakes','critter1','Star stag','Your legendary field card',card,()=>!!log().stag&&!voyage);
 return {link,book,keepsake,landscape}
})();
