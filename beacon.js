'use strict';
// The old harbour tender has one route. The Sandpiper keeps its own shop,
// offshore grounds, ocean chart, flags and save positions.
const beaconStory=(()=>{
 const {page,shelf}=valleyBook;
 const active=()=>openBeds()>0&&!voyage;
 const record=()=>farm.beaconBook||{};
 const data=()=>farm.beaconBook??={};
 const catchMade=()=>!!farm.rambles?.fish?.first||Object.values(farm.catches||{}).some(n=>n>0);
 const green=()=>!!farm.leafTrail?.fox;
 const steps=['Find Finn','Catch a fish','Meet Gus','Get the forest key','Mend the Beacon','Visit the island','Grandma’s promise'];
 const stage=()=>!record().letter?0:!catchMade()?1:!record().kit?2:!green()?3:!record().lit?4:!record().garden?5:6;
 const site=()=>active()&&onOceanPier();
 const kit={wood:3,rock:1,quartz:1};
 const night=()=>farm.minutes>=1080;
 const status=()=>steps[stage()];
 function link(){
  if(active())option('lamp','Forgotten lighthouse',status(),()=>book())
 }
 function meet(id){
  if(!active())return;
  if(id===1&&!record().letter){
   const b=option('lamp','Message in a bottle','Finn found a letter from Grandma.',()=>{
    if(!b.isConnected)return;
    page('Finn’s discovery',portraitKey(1),()=>book());
    note('“The old light has gone dark. Grandma hid three keys so only a friend of the valley could open the tower. I saved the blue one for a fisher.”');
    const take=option('orders','Take the letter','Start the lighthouse story',()=>{
     if(!take.isConnected||record().letter)return;
     const ok=estate.saveChange(()=>{data().letter=farm.day;return true});
     book(ok?'Look for the blue, amber and green keys.':estate.retry())
    })
   })
  }
  if(id===4&&stage()===2)option('build','Gus’s repair kit','Make a lens, a rudder and the amber key',()=>parts(true))
 }
 function parts(atShop=false,msg=''){
  page('Beacon repairs','build',()=>book(),msg);
  note('“The lighthouse tender needs a rudder. I can shape a new lens from quartz and make you a key too.”');
  if(atShop){
   const make=option('build','Make the kit','Use 3 wood, 1 stone and 1 quartz',()=>{
    if(!make.isConnected||stage()!==2||!canMake(kit))return;
    const ok=estate.saveChange(()=>{
     if(!paySupplies(kit))return false;
     data().kit=farm.day;return true
    });
    if(!ok)return parts(true,estate.retry());
    book('Amber key! Gus packed your kit for the pier.')
   },!canMake(kit))
  }else adventures.meetLink(4);
  for(const [k,n] of Object.entries(kit)){
   const note=k==='quartz'?'Play Lily pad hop at Fern Falls':adventures.has(k==='wood'?'axe':'pickaxe')?'Walk to supplies':'Visit Copper Tools first';
   option(k,resources[k][0]+' · '+owned(k)+' / '+n,owned(k)>=n?'Packed ✓':note,()=>{
    if(k==='quartz')return adventures.trip('trail0');
    closePanel();findMaterial(k)
   },owned(k)>=n)
  }
 }
 function book(msg=''){
  if(!active())return;
  const d=record(),n=stage();
  page('Forgotten lighthouse','lamp',()=>shelf('trails'),msg);
  note(n===0?'Finn pulled a bottle out of the river. Whose writing is on the letter?':n===6?'“Every seed can be a new beginning. Leave a light on for the next explorer.” — Grandma':'Three keys will open the lantern room. '+[catchMade(),!!d.kit,green()].filter(Boolean).length+' / 3 found.');
  if(n===0){
   note('Ask Finn about the Message in a bottle.');
   return adventures.meetLink(1)
  }
  if(n===1)option('fish','Blue key · Catch a fish','Willow Bend · Any real catch counts',()=>adventures.trip('fish'));
  if(n>=2){
   if(n===2)option('build','Amber key · Help Gus',canMake(kit)?'Bring the supplies to Gus':'Collect wood, stone and quartz',()=>parts());
   if(!green())option('pawPrint','Green key · Silver fox','Find three map scraps first',()=>leafTrail.home());
   if(n>=4){
    if(!site())option('skiff','Go to Pearl Pier','At the dock, open Forgotten lighthouse',()=>adventures.trip('pier'));
    else if(!d.lit){
     if(!d.boat)option('skiff','Fix the tender','Use the rudder and planks in your kit',()=>repair());
     else if(!night())sunset(book);
     else option('lamp','Light the tower','Follow the lens colours',()=>shore('tower'))
    }else option('skiff','Sail to Mystery Island',d.garden?'Return to the hidden garden':'Follow the three buoys',sail);
    if(d.boat&&!d.lit&&!night()&&site())note('The lens catches the last light after 6 pm.')
   }
  }
  if(n>1)note('✓ Blue key · Finn’s first catch');
  if(d.kit)note('✓ Amber key · Repair kit');
  if(green())note('✓ Green key · The silver fox');
  if(d.lit)note('✓ Lantern lit · Tender ready');
  if(d.garden){
   note('✓ Garden restored · The brass compass points past Fern Falls.');
   lostVale.link()
  }
  if(night()||d.boat)option('moon','After dark','Lantern hunt at the harbour',()=>nightBook())
 }
 function sunset(back,atSpot=site){
  option('moon','Watch the sunset','Wait here until 6 pm',()=>{
   page('Wait until 6 pm?','moon',()=>back());
   note('It is '+formatTime()+'. This moves the clock ahead today. Friends may head home. You can stay here and come back later instead.');
   const yes=option('moon','Yes, wait here','You will still have four hours before bed.',()=>{
    if(!yes.isConnected||night()||!atSpot())return;
    const ok=estate.saveChange(()=>{farm.minutes=1080;return true});
    if(ok){syncPeople();light();dirty=true}
    back(ok?'The sky is turning pink.':estate.retry())
   });
   option('exit','Keep playing','Leave the clock alone',()=>back())
  })
 }
 function nightBook(msg=''){
  const d=record();
  page('After dark','moon',()=>shelf('trails'),msg);
  note('Every evening from 6 pm to bedtime, help three lantern crabs find their way to the waves.');
  if(!site())option('skiff','Go to Pearl Pier','At the dock choose After dark',()=>adventures.trip('pier'));
  else if(!night())sunset(nightBook);
  else option('shell',d.crabs===farm.day?'Crabs home ✓':'Lantern crab walk',d.crabs===farm.day?'Come back tomorrow':'Walk the tide pools · 4 XP',()=>shore('crabs'),d.crabs===farm.day);
  option('seaRod','Evening fishing','Check tonight’s bites at the pier',()=>site()?fishPanel():adventures.trip('pier'));
  moonPool.link(()=>nightBook());
  if(d.boat)link()
 }
 function repair(progress=0,msg=''){
  if(!site()||stage()!==4||record().boat)return;
  const steps=[['wood','Patch the hull','Keep water out first.'],['rock','Tie on the anchor','Now give the boat a way to stop.'],['build','Fit the rudder','Give the captain a way to steer.']];
  page('Repair the tender','skiff',()=>book(),msg||'The boat has a leak and needs a steering board.');
  note((progress+1)+' / 3 · '+steps[progress][2]);
  for(const i of [1,2,0]){
   const [ic,title]=steps[i];
   const b=option(ic,title,i<progress?'Done ✓':'',()=>{
    if(!b.isConnected||record().boat)return;
    if(i!==progress)return repair(progress,'Try “'+steps[progress][1]+'” first.');
    if(i<2)return repair(i+1);
    const ok=estate.saveChange(()=>{data().boat=farm.day;return true});
    book(ok?'The old tender floats again! Time to light the tower.':estate.retry())
   },i<progress)
  }
 }
 function sea(a,island=false,passage=false){
  const g=group(a.scene),r=brushSeed(507),eve=night(),ocean=eve?0x23496f:0x2398b7;
  a.scene.background.set(eve?0x624879:0x9be8f9);
  a.scene.fog=new T.Fog(eve?0x9c6c91:0xc4eaff,15,49);
  a.scene.children[0].color.set(eve?0xefccff:0xfffce4);
  a.scene.children[1].color.set(eve?0xffbe93:0xffedd1);
  const y=passage?-.035:-.17;
  box(g,ocean,0,y-.15,0,86,.3,82);
  if(!passage){
   oval(g,island?0xffdf98:0xd5ac7c,0,.006,0,21,.018,20);
   if(island)oval(g,0x85ba64,0,.021,-1,17,.02,16)
  }
  for(let j=0;j<275;j++){
   const x=r()*45-22.5,z=r()*35-26;
   if(!passage&&Math.hypot(x,z)<10.31)continue;
   oval(g,eve?j%5?0x507398:0xeec1a5:j%6?0x77d7df:0xe6fcfa,x,y+.013,z,.44+r()*1.47,.018,.094)
  }
  for(let i=0;i<41;i++){
   const t=i*3.89,x=Math.cos(t),z=Math.sin(t),d=(passage?13:11)+r()*7;
   if(z>.04&&Math.abs(x*d)<9)continue;
   gem(g,eve?0x524865:0x738497,x*d,-.42,z*d,3.5,2.4+r()*4,3.5,1)
  }
  if(eve&&!passage){
   for(let j=0;j<67;j++)gem(g,0xfff6c3,r()*34-17,3+r()*9,-17-r()*7,.058+r()*.119);
   oval(g,0xffeaad,-4.2,4.8,-17,1.68,1.68,1.68,18)
  }
  if(island){
   for(let j=-6;j<=6;j++){
    const x=j*.79,z=-6.15+.063*x*x;
    box(g,0x865336,x,.61,z,.14,1.24,.14);
    oval(g,0x84ad5e,x,.446,z,.93,.77,.819,9);
    gem(g,0xffd763,x,1.31,z,.229);
    for(let i=0;i<3;i++)gem(g,i===1?0xffd7eb:0xf7758a,x+i*.21-.19,.597+i*.056,z+.314,.181,.151,.187)
   }
  }
  if(!passage){
   for(let j=0;j<140;j++){
    const x=r()*15-7.5,z=r()*14-7;
    if(island&&Math.abs(x)<4.35&&Math.abs(z)<4.35)continue;
    gem(g,island?j%2?0xf79fb3:0xf5d572:j%2?0xffe6b8:0xa97467,x,.045,z,.13,.09,.089)
   }
   for(const s of [-1,1])for(let i=0;i<4;i++){
    const tree=group(g,s*(6.73+r()),0,i*3.21-6.41),h=1.9+r()*(island?2.36:.43);
    tube(tree,0x915a35,0,h*.5,0,.13,.219,h);
    for(let j=0;j<7;j++){
     const arm=group(tree,0,h,0);arm.rotation.y=j*tau/7;
     oval(arm,j%2?0x227467:0x469843,.59,0,0,1.78,.241,.619,8).rotation.z=-.322;
     gem(arm,0xc67d3f,.211,-.14,0,.312)
    }
   }
  }
  a.pack(g)
 }
 function beacon(a,lit){
  const x=0,z=-5.86;
  a.object(x,z,g=>{
   tube(g,0x55616e,0,.26,0,1.69,1.91,.52,14);
   for(let i=0;i<5;i++)tube(g,i%2?0xc94542:0xffedcb,0,.893+i*.733,0,1.23-.094*i,1.324-.094*i,.743,16);
   box(g,0x305465,0,1.19,1.278,.741,1.44,.152);
   gem(g,0xffce54,.225,1.26,1.392,.113);
   for(let i=0;i<2;i++){
    oval(g,0x34516b,0,2.436+i*.98,1.089-i*.142,.401,.406,.14);
    ring(g,0xf8c465,0,2.436+i*.98,1.159-i*.142,.201,.039)
   }
   tube(g,0x343e58,0,4.275,0,1.29,1.24,.247,16);
   for(let j=0;j<12;j++){
    const t=j*tau/12;
    tube(g,0x293d4e,1.16*Math.cos(t),4.687,1.16*Math.sin(t),.029,.029,.64);
    if(j%2===0)tube(g,0x424254,.739*Math.cos(t),5,.739*Math.sin(t),.062,.062,1.46)
   }
   ring(g,0x313949,0,4.98,0,1.155,.037).rotation.x=pi/2;
   tube(g,0xc03632,0,6.08,0,.068,1.119,.949);
   tube(g,0x54393c,0,6.69,0,.032,.056,.92)
  });
  const lens=oval(a.scene,0xffe979,x,5,z,1.26,1.35,1.26),beam=group(a.scene,x,5,z);
  for(const s of [-1,1]){
   for(let i=0;i<5;i++)rod(beam,0xffef9f,[0,0,0],[s*8,-1.9,(i-2)*.296],.032,5,.063)
  }
  a.pack(beam);
  const light=new T.MeshBasicMaterial({color:0xffed88,transparent:true,opacity:.17,blending:T.AdditiveBlending,depthWrite:false});
  const rays=group(a.scene,x,5,z);
  for(const s of [-1,1])rod(rays,0xffed88,[0,0,0],[s*9,-1.961,0],.33,20,1.008).material=light;
  a.dispose=()=>light.dispose();
  const glow=new T.PointLight(0xffd069,10,10);a.scene.add(glow);glow.position.set(x,4.91,z+1);
  return t=>{
   glow.visible=beam.visible=lens.visible=rays.visible=!!lit();
   beam.rotation.y=rays.rotation.y=t*.81
  }
 }
 function shore(kind){
  if(!site())return;
  const crab=kind==='crabs',island=kind==='island',tower=kind==='tower';
  if(island&&!record().lit||tower&&(stage()!==4||!record().boat||!night())||crab&&(!night()||record().crabs===farm.day))return;
  const back=()=>crab?nightBook():book();
  fieldTrip.launch({title:island?'Mystery Island':crab?'Lantern walk':'Beacon Point',art:island?'skiff':crab?'shell':'lamp',back,width:5.4,depth:5.5,build:a=>sea(a,island),setup:a=>{
   let progress=0;
   const spin=!island?beacon(a,()=>record().lit):null,moving=[];
   if(tower){
    a.view={up:5.4,away:8.9,look:2.48};
    a.labelText=()=>record().lit?'Light restored!':'Lamp · '+progress+' / 3';
    const colours=['Blue','Amber','Green'],order=[0,1,2];
    for(const [i,x] of [-3.6,0,3.6].entries()){
     const z=i===1?-2.19:1.34,col=[0x519ef6,0xffc033,0x67ef85][i];
     a.object(x,z,g=>{
      tube(g,0x70462b,0,.388,0,.259,.353,.776);
      gem(g,col,0,1.05,0,.559,.784,.589);
      for(let j=0;j<=i;j++)box(g,white,0,.238+j*.145,.303,.234,.054,.052)
     });
     const glow=ring(a.scene,col,x,1.103,z,.615,.05);glow.visible=false;
     a.point(x,z,'Turn key',()=>{
      if(i!==order[progress])return a.praise('Try '+colours[order[progress]]+' next.');
      if(progress===2)return a.save(()=>{
       if(record().lit)return false;
       data().lit=farm.day;earnSkill(15);return true
      },()=>{progress++;glow.visible=true;a.finish('The beam points to an island! +15 XP')});
      progress++;glow.visible=true;a.praise(colours[i]+' is shining!')
     },{name:colours[i],ready:()=>i>=progress,hint:colours[i]+' key · '+(i+1)+' marks'})
    }
    a.clue=()=> 'Blue, amber, green'
   }
   if(crab){
    const spots=[[-3,1.68],[3,.041],[-2.32,-2.86]];
    for(const [i,[x,z]] of spots.entries()){
     const pet=a.object(x,z,g=>{
      oval(g,0xff693c,0,.298,0,.92,.5,.678);
      for(const s of [-1,1]){
       for(let j=0;j<3;j++)rod(g,0xff723f,[.24*s,.25,j*.22-.21],[s*.754,.051,.31*j-.33],.042);
       oval(g,white,s*.153,.512,.218,.168);
       oval(g,0x271f32,s*.153,.514,.279,.109);
       oval(g,0xff7044,s*.636,.32,.283,.311,.395,.327);
       rod(g,0xfcb442,[0,.31,0],[0,.95,0],.031)
      }
      gem(g,0xffff9f,0,.959,0,.37,.425,.37,1)
     });
     moving.push(t=>{
      pet.rotation.y=Math.sin(t*2+i)*.279;
      pet.position.y=.034+.027*Math.sin(5*t+i);
      if(progress>i)pet.position.x=x+(i===1?1:-1)*Math.min(9,(a.time-pet.userData.sent)*3.39)
     });
     a.point(x,z,'Lead home',()=>{
      if(progress===2)return a.save(()=>{
       if(record().crabs===farm.day)return false;
       data().crabs=farm.day;earnSkill(4);return true
      },()=>{pet.userData.sent=a.time;progress++;a.finish('All three reached the water! +4 XP')});
      pet.userData.sent=a.time;progress++;a.praise('Off to the waves!')
     },{name:'crab',ready:()=>progress===i})
    }
    a.clue=()=> 'Find the golden glow';a.labelText=()=>progress+' / 3 crabs home'
   }
   if(island){
    const actions=['Dip the can','Collect seeds','Plant and water'],names=['spring','pods','garden'];
    const petals=[];
    for(const [i,[x,z]] of [[3.11,2.13],[-3.44,.04],[0,-3.07]].entries()){
     a.object(x,z,g=>{
      if(!i){
       oval(g,0x3ec5ec,0,.044,0,2.97,.018,2.97);
       for(let j=0;j<13;j++)gem(g,0x9c9286,1.27*Math.sin(j*tau/13),.112,1.27*Math.cos(j*tau/13),.539,.48,.673,1)
      }else if(i===1){
       tube(g,0x925531,0,.81,0,.115,.269,1.62);
       for(let n=0;n<9;n++){
        const t=n*2.42;
        gem(g,0x5cb84c,Math.cos(t)*.61,1.64+n*.095,.53*Math.sin(t),1.424,1.19,1.43,1);
        gem(g,0xf8be3b,Math.cos(t)*.952,1.237+n*.086,.82*Math.sin(t),.326,.419,.314)
       }
      }else{
       for(let j=0;j<3;j++)oval(g,0x805338,0,.087,j*.67-.67,3.481,.229,.71);
       for(const s of [-1,1])box(g,0xcda975,s*1.76,.196,0,.137,.379,2.41)
      }
     });
     a.point(x,z,i===2&&record().garden?'Look around':actions[i],()=>{
      if(i===2){
       const old=!!record().garden;
       if(old)return a.finish('The garden is blooming!');
       return a.save(()=>{
        if(record().garden)return false;
        data().garden=farm.day;earnSkill(20);return true
       },()=>{
        progress++;a.finish('Grandma’s garden! +20 XP',()=>book('You found a brass compass beneath the sunflowers. The town museum would love to see it.'))
       })
      }
      progress++;a.praise(i===0?'A full island can!':'Golden pods!')
     },{name:names[i],radius:i===2?2.6:1.72,approach:i===2?{x:-1.3,z:z+1.97}:null,ready:()=>progress===i&&(!record().garden||i===2)})
    }
    for(let j=0;j<12;j++){
     const o=a.object(-1.197+(j%4)*.798,-3.68+Math.floor(j/4)*.67,g=>{
      const h=1.58-Math.floor(j/4)*.39;
      tube(g,0x346b46,0,h*.5,0,.031,.047,h);
      for(const s of [-1,1])oval(g,0x398744,s*.134,h*.54,0,.391,.162,.172).rotation.z=s*.52;
      for(let k=0;k<9;k++)gem(g,j%2?0xffcc38:0xff9436,Math.cos(k*tau/9)*.253,h+.225*Math.sin(k*tau/9),0,.241,.241,.116);
      oval(g,0x693d2a,0,h,.038,.364,.364,.136)
     });
     petals.push(o)
    }
    if(record().garden)progress=2;
    a.clue=()=> 'Grow a little sunshine';a.labelText=()=>record().garden?'Sunflower garden':'Garden · '+progress+' / 3';
    let first=record().garden?-2:0;
    moving.push(()=>{
     for(const [j,o] of petals.entries()){
      o.visible=!!record().garden;
      if(!o.visible)continue;
      if(!first)first=a.time;
      o.scale.y=quietMotion.matches?1:clamp((a.time-first)*1.47-j*.048,.018,1)
     }
    })
   }
   a.animate=t=>{spin?.(t);moving.forEach(f=>f(t))}
  }})
 }
 function sail(){
  if(!site()||!record().lit)return;
  fieldTrip.launch({title:'Harbour tender',art:'skiff',back:()=>book(),width:6,depth:7,start:[0,6],build:a=>sea(a,false,true),setup:a=>{
   a.riding=true;a.speed=5.4;a.walkWord='Sail to';
   const boat=a.object(0,0,g=>{
    oval(g,0x17516c,0,.198,0,1.97,.868,3.36,16);
    oval(g,0xffce67,0,.476,0,2.036,.436,3.441,16);
    oval(g,0x93542d,0,.624,0,1.736,.253,3.035,16);
    for(let j=0;j<4;j++)box(g,0xc59468,0,.763,.507*j-.774,1.267,.071,.437);
    for(const s of [-1,1]){
     rod(g,0x734924,[s*.68,.883,.641],[s*1.69,.042,-.22],.055);
     oval(g,0xffb444,s*1.63,.08,-.173,.364,.131,.61);
     box(g,0xf39c37,s*.348,.69,1.38,.091,.401,.14)
    }
   });
   const island=a.object(0,-11,g=>{
    oval(g,0xffe196,0,0,0,14,1.71,5.32);
    for(let j=0;j<6;j++)valleyWorks.pine(g,1.65*j-4.51,-.35+j%2,.812+j*.081)
   });
   let step=0;
   for(const [i,[x,z]] of [[-3,2.44],[3,-1.35],[-1.004,-5.669]].entries()){
    const buoy=a.object(x,z,g=>{
     tube(g,0xf45430,0,.42,0,.33,.628,.845);
     tube(g,white,0,.45,0,.491,.524,.155);
     rod(g,0x55342d,[0,.812,0],[0,2.111,0],.039);
     box(g,[0x69dfea,0xffc13f,0x6fcc5c][i],.453,1.799,0,.878,.534,.068);
     for(let j=0;j<=i;j++)box(g,0x293b39,.285+j*.18,1.79,.057,.07,.327,.08)
    });
    a.point(x,z,i===2?'Go ashore':'Ring bell',()=>{
     step++;buoy.scale.y=.36;
     if(i===2)return shore('island');
     a.praise('Ding! Find flag '+(step+1))
    },{name:'flag '+(i+1),radius:2.2,height:2.19,ready:()=>step===i})
   }
   a.labelText=()=> 'Crossing · '+step+' / 3';
   a.clue=()=> 'Steer or tap a flag';
   a.animate=(t,dt,speed)=>{
    const f=a.farmer.root;
    a.shadow.visible=false;
    boat.position.copy(a.p);boat.position.y=.066*Math.sin(t*2.53);
    boat.rotation.y=f.rotation.y;boat.rotation.z=.038*Math.sin(t*2.12);
    f.position.y=boat.position.y+.78;island.visible=step>=1
   }
  }})
 }
 valleyBook.add('trails','lamp','Forgotten lighthouse',status,()=>book(),active,()=>active()&&!!farm.friends[1]&&stage()<6);
 valleyBook.add('trails','moon','After dark',()=>night()?'Help the lantern crabs':'Evening at Pearl Pier',()=>nightBook(),active,()=>active()&&night()&&record().crabs!==farm.day);
 return {link,meet,book,nightBook,sunset}
})();
