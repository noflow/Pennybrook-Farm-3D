'use strict';
// A catch-and-release side trip. The nine fishing grounds and the species
// album keep their own scoring, line, bait and completion rules.
const moonPool=(()=>{
 const {page,shelf}=valleyBook;
 const record=()=>farm.lostVale?.koi||{};
 const known=()=>!!farm.lostVale?.stag&&!voyage;
 const here=()=>known()&&!room&&dist(pos,landmarks[0])<3.35;
 const evening=()=>farm.minutes>=1080&&farm.minutes<1320;
 const done=()=>record().last===farm.day;
 const available=()=>here()&&evening()&&!done()&&!requiredSleep&&!classic.line&&!machinery.active;
 const peak=day=>[1140,1080,1200,1140][forecast(day)];
 const time=m=>(Math.floor(m/60)%12||12)+' pm';
 const current=(d,m)=>m>=peak(d)&&m<peak(d)+60;
 const hint=(d=farm.day,m=farm.minutes)=>record().last===d?'Released today · Back tomorrow':current(d,m)?'Best bite now!':m<1080?'From 6 pm · Best at '+time(peak(d)):m<peak(d)?'Koi rising · Best at '+time(peak(d)):'Koi rising until bedtime';
 const plan=day=>skies[forecast(day)]+' · '+time(peak(day))+' to '+time(peak(day)+60);
 function link(back,day=farm.day,m=farm.minutes){
  if(known())option('moon','Moon Pool',hint(day,m)+' · Fern Falls',()=>book(back))
 }
 function trophy(back){
  const best=record().best;
  if(known()&&best)option('moon','Lantern koi · Bonus',best.cm+' cm · '+'★'.repeat(best.stars)+' · Moon Pool',()=>card(back))
 }
 function book(back=()=>lostVale.book(),msg=''){
  if(!known())return;
  const again=m=>book(back,m);
  page('Moon Pool','moon',back,msg);
  const n=record();
  note(n.first?'“See those little lights? Each one is a scale on the koi.” — Finn':'“Follow the stream behind Fern Falls. Give the fish a moment to find your float.” — Finn');
  note('Tonight · '+plan(farm.day)+' is best. Tomorrow · '+plan(farm.day+1)+'.');
  if(done())note('Your friend swam home. Come back tomorrow night.');
  else if(classic.line){
   const i=classic.line.spot;
   option('fish','Finish your line',classic.spots[i]+' · Go to '+(i<3?'Willow Bend':'Pearl Pier'),()=>goTo(i<3?'fish':'pier'))
  }
  else if(!here())option('drop','Go to Fern Falls','Pick Lost Valley, then Moon Pool',()=>adventures.trip('trail0'));
  else if(!evening())beaconStory.sunset(again,here);
  else option('seaRod','Meet the Lantern koi',current(farm.day,farm.minutes)?'Best bite now!':'Fish until bedtime',()=>playKoi(again));
  if(n.first)trophy(()=>again());
  note('Cast when the shadow touches the ring. Hook at the splash. Reel three times on calm water. No bait needed. The koi always swims free.');
 }
 function card(back){
  const log=record(),b=log.best;
  if(!known()||!b)return;
  page('Lantern koi','moon',back);
  note('Moon Pool · '+b.cm+' cm · '+'★'.repeat(b.stars)+' · '+seasons[seasonIndex(b.day)]+' · Day '+b.day+' · '+skies[forecast(b.day)]);
  option('fish','See the koi','Turn your trophy',()=>portrait(()=>card(back)));
  note('First met on day '+log.first+' · Released '+log.count+(log.count===1?' time':' times')+'.');
  note('One star for meeting the fish, one for casting inside the ring and one for the best hour.');
  option('moon','Moon Pool',hint(),()=>book(back))
 }
 function setting(a,dock=true){
  lostVale.landscape(a,true,277);
  const g=group(a.scene),r=brushSeed(999);
  a.scene.children[0].color.set(0xd2edff);a.scene.children[1].color.set(0xffdfba);
  a.scene.background.set(0x302956);
  // The three springs join at a moonlit pool under the old pear trees.
  oval(g,0x236286,0,.182,-1.175,15.916,.426,12.38,48);
  oval(g,0x278ca1,0,.236,-1.2,14,.392,10.87,48);
  oval(g,0x16517b,0,.321,-1.12,11.242,.304,8.766,48);
  for(let i=0;i<110;i++){
   const t=r()*tau,d=Math.sqrt(r());
   oval(g,i%3?0x489da9:0x4485ad,5.58*d*Math.sin(t),.488,-1.12+4.62*d*Math.cos(t),.16+r()*.54,.012,.027+r()*.021)
  }
  for(let i=0;i<37;i++){
   const t=i*2.4;
   if(Math.abs(Math.sin(t))<.58&&Math.cos(t)>0)continue;
   gem(g,i%2?0x647292:0x546785,7.17*Math.sin(t),.16,-1.15+5.46*Math.cos(t),1.58+r(),.87+r()*.94,1.39+r(),1)
  }
  for(const s of [-1,1]){
   for(let j=0;j<4;j++){
    const z=-5.9+j*2.62;
    gem(g,0x435873,s*(5+r()),.82,z,1.719,1.722+r(),1.79,1);
    valleyWorks.pine(g,s*(6+r()),z,.84+r()*.658)
   }
   for(let n=0;n<3;n++){
    const x=s*(1.41+n*.849),z=-6.13+.32*n;
    gem(g,n%2?0x476479:0x526183,x,1.203,z,2.36,4.69-.53*n,2.31,1)
   }
   for(let j=0;j<7;j++){
    const x=s*(2.406+r()*1.437),z=-3.72+5.82*r();
    oval(g,j%2?0x4fa27e:0x5eb46b,x,.527,z,.793,.047,.673);
    if(j%2===1)continue;
    for(let n=0;n<6;n++){
     const t=n*tau/6;
     oval(g,0xfac0db,x+.124*Math.sin(t),.583,z+.124*Math.cos(t),.123,.149,.258).rotation.y=t
    }
    oval(g,0xffdf5e,x,.692,z,.169)
   }
  }
  for(let i=-4;i<=4;i++){
   const x=i*.239;
   tube(g,i%2?0x6db7d0:0xbde4e8,x,1.96,-5.591,.251,.204,3.28,6);
   oval(g,0x99dbde,x,.533,-5.146+.326*r(),.818,.348,.915)
  }
  for(let i=-5;i<=5;i++){
   const x=i*.281,y=3.39+.058*Math.cos(i);
   gem(g,0x3a6069,x,y+.478,-6.56,.97,.73+r(),1.26,1);
   oval(g,0x92d6df,x,y,-6.063,.527,.493,1.344);
   if(Math.abs(i)<4)oval(g,0xe1ffff,x,y+.038,-5.76,.306,.34,.646)
  }
  for(let i=0;i<25;i++){
   const x=r()*2.21-1.1;
   gem(g,0xc8fbff,x,.591+r()*.518,-4.913+r()*.51,.056,.143,.062)
  }
  if(!dock){a.pack(g);return}
  for(let j=0;j<12;j++)box(g,j%2?0xd99559:0xc47c4a,-1.18,.646,.969+j*.358,2.67,.22,.339);
  for(const x of [-2.42,.056])for(const z of [1.144,3.39]){
   if(x>0&&z<2)continue;
   tube(g,0x643a35,x,.67,z,.108,.149,1.24,8);
   tube(g,0xffbf65,x,1.24,z,.155,.155,.08,8);
   tube(g,0xffe791,x,1.474,z,.105,.14,.406,8);
   tube(g,0x983b42,x,1.741,z,.026,.227,.157,8)
  }
  a.pack(g)
 }
 function koi(a){
  const root=group(a.scene),coral=0xea5742,cream=0xfff2d1,blue=0x217d9e,gold=0xffbf38;
  const body=a.object(0,0,g=>{
   // The back is arched, the belly is soft and the tail tapers to a hinge.
   // Colour the scales on the skin so the markings wrap around the fish.
   const rows=Array.from({length:43},(_,i)=>{
    const k=i/42,x=1.862*k-.956;
    const h=.002+.423*Math.pow(Math.sin(pi*k),.64)*(1.15-k*.738)+.038*k;
    return [x,h,h*.842,0,cream]
   });
   const skin=tailoring(g,rows,32,(p,c,t,j)=>{
    const back=-p.x,u=p.y+.121*Math.sin(t*3)+.048*Math.cos(5*t);
    if(back>-.023){
     if(u<-.486||u>.613)c.setHex(gold);
     if((u>-.285&&u<-.109)||(u>.272&&u<.497))c.setHex(coral);
     if(u>.008&&u<.255&&back>.18)c.setHex(blue)
    }
    if(back<-.11)c.setHex(0xffebbd);
    p.x-=.024+.039*Math.sin(pi*j/42);
    c.multiplyScalar((.93+.16*back)*(1+.056*Math.cos(t*16+j*pi)))
   });
   skin.rotation.z=-pi/2;
   oval(g,0xe99554,-.935,-.013,0,.119,.092,.218);
   oval(g,0x642e22,-.984,-.023,0,.027,.029,.134);
   for(const s of [-1,1]){
    oval(g,0x985a29,-.684,.103,s*.239,.169,.169,.069,12);
    oval(g,cream,-.691,.104,s*.255,.136,.141,.055,12);
    oval(g,0x142441,-.708,.102,s*.276,.098,.107,.051,12);
    oval(g,0xffffff,-.722,.125,s*.297,.031);
    threadLine(g,gold,[[-.898,-.039,.078*s],[-.98,-.081,.147*s],[-1.014,-.162,.196*s],[-.961,-.196,.268*s]],.014);
    for(let i=0;i<3;i++){
     const fin=oval(g,i===1?cream:gold,-.145+i*.069,-.093,.357*s,.528,.052,.212,12);
     fin.rotation.y=s*(-.827+i*.152);fin.rotation.z=-.255
    }
    for(let j=0;j<6;j++){
     const x=j*.135-.361,z=rows[Math.round((x+.956)*42/1.862)][2]-.008;
     oval(g,gold,x,.045+.059*Math.cos(j*.93),s*z,.046,.049,.036,8)
    }
   }
   for(let j=0;j<6;j++)oval(g,j%2?cream:coral,-.077+j*.071,.391-j*.019,0,.089,.259-.015*j,.044).rotation.z=-.739
  });
  const tail=a.object(0,0,g=>{
   const fan=tailoring(g,[
    [-.105,.051,.084,0,gold],[.053,.127,.095,0,gold],[.182,.173,.058,0,coral],
    [.36,.249,.043,0,coral],[.525,.351,.031,0,0xff924e],[.618,.375,.027,0,cream],[.649,.373,.004,0,cream]
   ],36,(p,c,t,j)=>{
    p.y+=Math.max(0,j-2)*(.327*Math.abs(p.x)-.065);
    p.z+=.021*Math.sin(11*t)*j/6;
    if(j===6)c.setHex(gold)
   });
   fan.rotation.z=-pi/2;
   for(let j=-2;j<=2;j++)rod(g,j%2?gold:cream,[.078,j*.039,.001],[.424+Math.abs(j)*.102,j*.156,.004],.034,6,.018)
  });
  root.add(body,tail);tail.position.x=.81;
  return {root,swim(t,pace=1){
   tail.rotation.y=.487*Math.sin(t*4.8*pace);body.rotation.x=.096*Math.sin(3*t);
   root.rotation.z=.053*Math.sin(2*t)
  }}
 }
 function portrait(back){
  if(!record().best||!known())return;
  fieldTrip.launch({title:'Lantern koi',art:'fish',back,start:[0,0],width:0,depth:0,build:a=>setting(a,false),setup:a=>{
   a.shadow.visible=a.farmer.root.visible=false;
   const fish=koi(a);
   fish.root.position.set(-.36,1.72,-1);fish.root.scale.setScalar(1.46);
   let angle=0,yaw=0;
   a.theme='water';
   a.flat=(b,t)=>b.sprite('fish',b.cx,b.cy+Math.sin(t)*5,b.size*.69,Math.cos(angle)<0,Math.sin(angle)*.68);
   a.placeCamera=(cam,c,narrow)=>{
    cam.position.set(0,3.24,narrow?Math.max(5.47,4.91/cam.aspect-1):5.18);
    cam.lookAt(0,1.681,-1)
   };
   a.point(0,0,'Turn',()=>{angle+=tau/6;a.busy=true},{noStar:true,hint:'Moon Pool · Best catch'});
   a.labelText=()=>record().best.cm+' cm';
   a.animate=(t,dt)=>{
    yaw=quietMotion.matches?angle:mix(yaw,angle,1-Math.exp(-dt*9));
    a.busy=Math.abs(yaw-angle)>.006;
    fish.root.rotation.y=yaw;
    fish.root.position.y=1.714+.144*Math.sin(t*1.85);
    fish.swim(t,.64)
   }
  }})
 }
 function playKoi(back){
  if(!available()||!panel.open)return;
  const gentle=quietMotion.matches||farm.gentle||play.mode()===0||helpingHands.active();
  const prime=current(farm.day,farm.minutes);
  const size=62+Math.floor(brushSeed(673+farm.day*131)()*37);
  fieldTrip.launch({title:'Moon Pool',art:'moon',back:()=>back(),start:[-1.25,2.34],width:3,depth:3,build:setting,setup:a=>{
   const {scene,farmer}=a,fish=koi(a),gold=0xffc324;
   const hoop=ring(scene,gold,.358,.563,-1.979,.847,.063);hoop.rotation.x=-pi/2;
   const shadow=a.object(0,-1.97,g=>{
    oval(g,0x103554,0,0,0,1.29,.055,.423);
    for(const side of [-1,1]){
     oval(g,0x103554,.636,0,.073*side,.418,.042,.157).rotation.y=-side*.61;
     oval(g,0x103554,-.071,0,side*.176,.346,.052,.156).rotation.y=-side*.89
    }
   },.532);
   const float=a.object(0,0,g=>{
    oval(g,0xff7556,0,0,0,.221,.328,.223);
    oval(g,0xffefd8,0,.089,0,.223,.219,.224);
    tube(g,0xffec83,0,.24,0,.026,.033,.268)
   });
   const rings=[0,1].map(()=>ring(scene,0xb9f9fb,0,.527,0,1,.026));
   const pole=Array.from({length:7},(_,j)=>tube(scene,j%2?0xffd568:0x8f5038,0,0,0,.01,.01,1,8));
   const line=Array.from({length:5},()=>tube(scene,0xf2f7ff,0,0,0,.01,.01,1,5));
   const reel=oval(scene,gold,0,0,0,.218,.182,.172);
   const light=a.object(0,0,g=>{
    const r=brushSeed(777);
    for(let j=0;j<53;j++)gem(g,j%2?gold:0xfff8bf,11*r()-5.5,1.16+4*r(),-3.41*r()-2.49,.073);
    oval(g,0xfff5da,-2.71,4.48,-5.89,1.461,1.443,1.12,18)
   });
   let stage=0,castsAt=0,pulls=0,rest=0,onTarget=false,cm=0,stars=0,flash=-10,prior='';
   const drift=()=>quietMotion.matches?0:gentle?Math.min(0,a.time*1.19-1.59):1.69*Math.sin(a.time*1.617-1.286);
   const aimed=()=>Math.abs(drift())<=.84;
   a.theme='water';
   a.flat=(b,t)=>flatPlay.pond(b,t,stage,button(),stage?0:drift(),aimed());
   const label=()=>['1 · Cast','2 · Watch','2 · Bite!','3 · Reel '+pulls+'/3',cm+' cm · '+'★'.repeat(stars),'Lantern koi'][stage];
   const button=()=>[aimed()?'Cast now!':'Cast','Wait…','Hook!',rest>0?'Wait…':'Reel','Release'][stage];
   const clue=()=>[aimed()?'In the ring!':'Watch the shadow','Watch the float','Tap Hook!',rest>0?'Koi pulling':'Calm water','Let it swim free'][stage];
   function choose(){
    if(!available())return;
    if(stage===0){onTarget=aimed();castsAt=a.time;stage=1;sound.play('water',.38)}
    else if(stage===2){stage=3;rest=.77;flash=a.time}
    else if(stage===3&&rest<=0){
     pulls++;flash=a.time;
     if(pulls===3){
      stage=4;
      stars=1+Number(prime)+Number(onTarget);
      cm=size+6*(stars-1)
     }else rest=gentle?.76:1.12;
     sound.play('water',.35)
    }else if(stage===4){
     const first=!record().first,best=cm>(record().best?.cm||0);
     a.save(()=>{
      if(!available())return false;
      const day=farm.day,log=farm.lostVale.koi??={};
      log.first??=day;log.last=day;log.count=(log.count||0)+1;
      if(best)log.best={cm,stars,day};
      if(first)earnSkill(12);
      return true
     },()=>{
      stage=5;flash=a.time;
      a.finish(first?'Released! +12 XP':best?'New personal best!':'Safe in the pool!',()=>card(()=>back()),'Trophy')
     })
    }
   }
   a.point(.358,-1.979,button,choose,{noStar:true,radius:10,hint:clue});
   a.labelText=label;a.tap=()=>{if(!a.won)a.action.click()};
   a.pad.setAttribute('aria-label','Tap the pool or press E to cast, hook, reel and release.');
   a.shortcut=(k,e)=>{
    if(k!=='e')return false;
    if(!e.repeat)a.action.click();
    return true
   };
   a.step=dt=>{
    if(stage===1&&a.time-castsAt>=1.95){stage=2;flash=a.time;sound.play('water',.33)}
    rest=Math.max(rest-dt,0);
    const state=stage+' '+button();
    if(state!==prior){prior=state;a.refresh()}
    a.busy=!quietMotion.matches&&(stage<4||a.time-flash<1.4);
    a.p.set(-1.25,0,2.34);a.to=null;a.keys.clear();farmer.root.rotation.y=pi-.37
   };
   a.mountPose=()=>{
    farmer.root.position.y=.758;
    a.shadow.position.y=.776;
    return {wave:stage===5&&!quietMotion.matches?.68:0}
   };
   a.placeCamera=(cam,c,portrait)=>{
    const d=portrait?Math.max(7.21,4.924/cam.aspect):6.895;
    cam.position.set(.052,5.15,d);
    cam.lookAt(.043,1.134,-.13)
   };
   a.animate=(t,dt)=>{
    const calm=quietMotion.matches,age=a.time-castsAt,free=a.time-flash;
    const flick=calm?0:Math.sin(pi*clamp(free/.68,0,1));
    const bend=stage===3?.546:stage===2?.388:.136;
    const wind=stage===1&&!calm?Math.sin(pi*clamp(age/.54,0,1)):0;
    const driftX=stage===0?drift():0;
    const ready=stage===0||stage===1&&age<1.54;
    shadow.visible=stage<3;
    shadow.position.x=.358+driftX;shadow.position.z=-1.979+.12*Math.cos(3*t);
    hoop.visible=!stage;
    light.position.y=.115*Math.sin(t*1.739);
    fish.root.visible=!ready&&!(stage===5&&free>=.93);
    fish.root.scale.setScalar(stage===4?1.017:.794);
    const reach=stage>=3?pulls/3:0;
    fish.root.position.set(.503+.148*Math.sin(t*3.446),stage===4?1.381:.534+flick*.549,-1.935+reach*2.52);
    fish.root.rotation.y=.318*Math.sin(t*2.51);
    if(stage===5&&!calm)fish.root.position.add(V(-free*1.372,-free*.56,-free*2.27));
    fish.swim(t,stage===3?1.67:1);
    const tip=V();
    if(stage!==5){
     for(const {a:arm,elbow,s} of farmer.arms){
      arm.rotation.set(-1.11-wind*.657+(s<0?.15:0),0,-s*.357);
      elbow.rotation.x=-.46-.283*flick
     }
     tip.copy(farmer.arms[0].elbow.localToWorld(V(-.043,-.246,.042)));
     for(const [j,p] of pole.entries()){
      const angle=.384+wind*.914+flick*.46-bend*j/6;
      const to=tip.clone().add(V(.096,.347*Math.sin(angle),-.329*Math.cos(angle)));
      angling.segment(p,tip,to,.046-j*.0048);tip.copy(to);
      if(!j){reel.position.copy(tip);reel.position.y-=.092}
     }
    }
    const flight=calm?1:clamp(age/.64,0,1);
    const aim=V(.358,stage===2?.589+.092*Math.sin(9*t):.639,-1.979);
    if(stage===1){aim.lerp(tip,1-flight);aim.y+=1.42*Math.sin(flight*pi)}
    if(!stage)aim.copy(tip).add(V(0,-1.092,-.086));
    float.position.copy(aim);float.visible=stage<3;
    const to=stage<3?aim:fish.root.localToWorld(V(-.891,0,0));
    let from=tip;
    for(const [i,o] of line.entries()){
     const k=(i+1)/5,end=tip.clone().lerp(to,k);
     end.y-=.092*Math.sin(k*pi);angling.segment(o,from,end,.013);from=end
    }
    for(const o of [...pole,...line,reel])o.visible=stage!==5;
    for(const [i,o] of rings.entries()){
     const k=calm?.35+i*.43:(t*1.38+i*.5)%1;
     o.position.copy(stage<3?aim:fish.root.position);o.position.y=.526;
     o.rotation.x=-pi/2;o.scale.setScalar(.21+k*.648);
     o.visible=stage===2||stage===3&&rest>0||stage===5&&free<1
    }
   }
  }})
 }
 valleyBook.add('trails','moon','Moon Pool',()=>hint(),()=>book(()=>shelf('trails')),known,()=>known()&&evening()&&!done());
 return {link,trophy}
})();
