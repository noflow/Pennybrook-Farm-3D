'use strict';
// Take a lesson in the square before buying a horse. Training is about
// steering and choosing a jump, with no timer and no damage for a miss.
const rideSchool=(()=>{
 const {page,shelf}=valleyBook;
 const spotted={name:'Dapple',coat:'Spotted pony',hide:0xffedcf,mane:0x724331,trim:0xefac98,rug:0x594fbc,dapple:true};
 const lessons=[
  ['Meadow rails','Two small jumps and a bow',[[0,'rail'],[.88,'rail'],[0,'bow']]],
  ['Ribbon weave','Turn between the flags and cross water',[[-2.84,'flag'],[2.84,'flag'],[-2.84,'flag'],[0,'water'],[0,'bow']]],
  ['Brook cup','Rails, corners, a brook and one big log',[[2.74,'rail'],[-2.84,'flag'],[-2.1,'water'],[2.92,'flag'],[.817,'log'],[0,'bow']]]
 ];
 const open=()=>!voyage&&chapter()>=3;
 const data=()=>pony.school||{};
 const wins=()=>lessons.filter((_,i)=>data().medals?.[i]).length;
 const mastered=()=>wins()===lessons.length;
 const using=()=>!!myHorse()&&mastered()&&!!data().borrow;
 const courseHorse=()=>mastered()&&(!myHorse()||using())?spotted:myHorse()||mounts[0];
 const rideName=()=>using()?spotted.name:horseName();
 const here=()=>townVisits.near()||!room&&!voyage&&!!stableStop&&nearby(stableStop);
 const go=()=>here()?club():townVisits.go('Riding school','horse',()=>club());
 const outside=new Map(),school=new Map();
 function mount(){
  const m=using()?spotted:myHorse();
  if(!m)return;
  if(horseRig){horseRig.root.removeFromParent();horseRig.shade.removeFromParent()}
  if(!outside.has(m))outside.set(m,makeHorse(m));
  horseRig=outside.get(m);world.add(horseRig.root,horseRig.shade)
 }
 function choose(msg){
  if(!here()||!myHorse()||!mastered())return;
  page('Riding partners','horse',()=>club(),msg);
  note('Your own horse keeps the stable, Derby entries, care and hearts. Dapple visits for lessons and rides around the valley.');
  [myHorse(),spotted].forEach((m,i)=>{
   const name=i?m.name:horseName(),use=using()===!!i;
   option(i?'horse':m.name,'Ride '+name,use?'Your riding partner':m.coat,()=>{
    if(use||!here()||!mastered()||!myHorse())return;
    if(!estate.saveChange(()=>{pony.school.borrow=!!i;return true}))return choose(estate.retry());
    dismount();mount();restHorse();rideButton();dirty=true;
    club('Ride with '+name+' in lessons and around the valley.')
   },use)
  })
 }
 function club(msg=''){
  if(!open())return;
  page('Riding school','horse',()=>shelf('friends'),msg);
  if(!here())return option('town','Walk to riding school','Ask at the fountain',go);
  woodland.link();
  const h=courseHorse();
  note(wins()+' / 3 rosettes · '+(h===spotted?'Dapple the spotted pony':myHorse()?horseName()+' is ready!':'Borrow Maple for free.'));
  if(mastered()){
   if(myHorse())option('horse','Riding partners','Ride Dapple or '+horseName()+' outdoors',()=>choose());
   else note('Dapple is your new lesson pony! She can visit for rides outdoors once you own a horse.');
   note('Training complete! One extra sprint in every Derby.')
  }else note('Win all three to meet Dapple, a rare spotted pony. Earn an extra Derby sprint.');
  lessons.forEach(([name,hint],i)=>{
   const won=data().medals?.[i],next=!i||!!data().medals?.[i-1];
   option(won?'raceFlag':'horse',name+(won?' ✓':''),next?hint:'Finish '+lessons[i-1][0]+' first',()=>run(i),!next)
  });
  if(myHorse())option('stable','Your own horse',horseName()+' · Care and races',stablePanel);
  note('Ride to the star. Stop there and choose the action. You can also steer with a finger or the arrow keys. No timer. Each new rosette earns 5 XP.')
 }
 function link(){
  if(open())option('horse','Riding school',wins()+' / 3 rosettes · '+(mastered()?using()?'Riding Dapple':'Meet Dapple':'Lessons and jumps'),go)
 }
 function arena(a,fences,zEnd,woods=false){
  const g=group(a.scene),r=brushSeed(244);
  box(g,0x82be55,0,-.212,0,62,.392,Math.max(106,zEnd*2+12));
  box(g,woods?0x8ec35c:0xe0b97b,0,-.091,0,13.4,.187,zEnd*2+4.05);
  for(const s of [-1,1]){
   if(!woods)for(let j=0;j<2;j++)box(g,0xd7a561,6.86*s,.549*j+.358,0,.147,.202,zEnd*2+3.27);
   for(let z=-zEnd-1.37;z<zEnd+2;z+=2.36){
    if(woods&&r()>.4){valleyWorks.pine(g,s*(6.99+r()),z,.92+r()*.83,seasonIndex()===3);continue}
    box(g,0x886343,6.861*s,.684,z,.254,1.37,.252);
    box(g,0xffeca9,6.861*s,1.37,z,.294,.128,.29);
    if(r()>.24)valleyWorks.pine(g,(9.375+r()*2.7)*s,z,2*r()+.832,seasonIndex()===3);
    for(let i=0;i<3;i++)gem(g,[0xff9376,0xf3cf49,white][i],(7.37+r())*s,.177,z+r(),.241)
   }
  }
  for(let j=0;j<13;j++)valleyWorks.pine(g,-19+j*3.15,-zEnd-6.8+r()*2,1.218+r(),seasonIndex()===3);
  for(const {x,z,type} of fences){
   const log=type==='log',rail=type==='rail',turn=type==='flag';
   const col=turn?0xd82a49:rail?0xd85231:0x336ead;
   if(type==='water'){
    box(g,0x48a6bf,x,.032,z,5.552,.051,1.93);
    for(let j=0;j<26;j++)box(g,0x89d4e0,x-2.514+r()*5.031,.071,z-.83+r()*1.676,r()*.372+.141,.037,.071)
   }
   const goal=type==='bow';
   for(const s of [-1,1]){
    const u=x+s*2.176;
    box(g,white,u,1,z,.218,2,.224);
    box(g,col,u,1.58,z,.227,.39,.228);
    gem(g,0xffc64e,u,2.095,z,.314);
    if(s<0&&rail)for(const h of [.54,.979]){
     for(let i=-2;i<=2;i++)box(g,i%2?white:col,x+i*.856,h,z,.86,.145,.149)
    }
    if(s<0&&log)for(let j=0;j<2;j++){
     const y=.331+j*.533;
     rod(g,0x714126,[x-2.3,y,z],[x+2.3,y,z],.295,12);
     rod(g,0xf4c789,[x-2.334,y,z],[x-2.319,y,z],.266,12)
    }
    if(turn||goal){
     rod(g,0x82503c,[u,1.95,z],[u,3.47,z],.041);
     for(let i=0;i<5;i++)for(let j=0;j<3;j++)
      box(g,(i+j)%2?white:turn?0xdf3b59:0x202e38,u+s*(i+.5)*.221,3.344-j*.216,z,.226,.22,.076)
    }
   }
   tube(g,0xffd962,x,.032,z+2.551,.933,.942,.051,18);
   for(const s of [-1,1])box(g,0x347867,x+s*.177,.089,z+2.61,.166,.074,.596,s*.5).rotation.set(0,s*.781,0)
  }
  a.pack(g)
 }
 const prompts={rail:'Jump',log:'Big jump',flag:'Trot through',water:'Leap brook',bow:'Take a bow'};
 function run(i){
  if(!here()||!open()||!lessons[i]||i>0&&!data().medals?.[i-1])return;
  const [title,,gates]=lessons[i],h=courseHorse(),back=()=>club();
  const gap=10.32,z0=gap*(gates.length-1)/2,depth=z0+9.17;
  const fences=gates.map(([x,type],j)=>({x,type,z:z0-gap*j}));
  fieldTrip.launch({title,art:'raceFlag',width:5.54,depth,start:[0,depth-.8],back,build:a=>arena(a,fences,depth),setup:a=>{
   if(!school.has(h))school.set(h,makeHorse(h,a.scene));
   const rig=school.get(h);
   a.scene.add(rig.root,rig.shade);a.shadow.visible=false;
   a.walkWord='Ride to';a.riding=true;a.speed=farm.gentle?4.31:6.19;
   a.view={up:6.29,away:8.16,look:1.777};
   let n=0,leap=null,air=0,refocus=false;
   a.labelText=()=> (a.won?'Well ridden!':(n+1)+' / '+fences.length+' · '+(h===spotted?h.name:myHorse()?horseName():h.name));
   a.clue=()=>n?'Next gold circle':'Steer to gold';
   const bow=()=>{
    const first=!data().medals?.[i];
    function done(){
     a.farmer.root.rotation.y=0;
     a.finish(first?(mastered()?'Dapple is here! +5 XP':'Rosette! +5 XP'):'A fine ride!',()=>club(first&&mastered()?'Dapple is ready! '+(myHorse()?'Choose Riding partners.':'Ride her in any lesson.'):'Try another lesson.'))
    }
    if(!first)return done();
    a.save(()=>{
     const d=pony.school??={};
     (d.medals??={})[i]=farm.day;
     earnSkill(5);
     return true
    },done)
   };
   fences.forEach((q,j)=>{
    const {x,type,z}=q;
    a.point(x,z+2.551,prompts[type],()=>{
     if(type==='bow')return bow();
     a.to=null;a.drag=null;a.keys.clear();a.locked=true;
     refocus=document.activeElement===a.action||document.activeElement===a.aim;
     a.action.disabled=true;a.aim.hidden=true;a.busy=true;
     leap={q,from:{x:a.p.x,z:a.p.z},began:a.time,span:(farm.gentle?1.48:1.21)*(type==='flag'?.748:1)};
     a.farmer.root.rotation.y=pi;a.message=type==='flag'?'Through the flags!':'Up and over!'
    },{name:type==='bow'?'finish':type==='water'?'brook':type,radius:1.21,height:1.18,approach:{x,z:z+2.551},ready:()=>j===n,hint:()=>type==='bow'?'You did it!':'Ready · '+prompts[type]})
   });
   a.blocked=q=>q.z<fences[n].z+2.11||n>0&&q.z>fences[n-1].z-1.89;
   a.step=()=>{
    if(!leap)return;
    const {q,from,began,span}=leap;
    const v=quietMotion.matches?1:clamp((a.time-began)/span,0,1);
    const u=easeInto(0,.95,v);
    a.p.z=mix(from.z,q.z-2.31,v);
    a.p.x=mix(from.x,q.x,u);
    air=q.type==='flag'?0:4*v*(1-v)*(q.type==='log'?1.15:q.type==='water'?.795:1);
    if(v>=1){
     n++;leap=null;a.busy=false;a.locked=false;a.action.disabled=false;a.keys.clear();a.to=null;a.drag=null;
     a.praise(q.type==='flag'?'Great turn!':'Clear!');
     if(refocus)a.action.focus({preventScroll:true})
    }
   };
   a.mountPose=(t,dt,speed)=>{
    const pace=quietMotion.matches?0:Math.min(1,(leap?1:speed/5.98))*Math.max(0,1-air);
    const bob=animateMount(rig,dt,t,pace,air,!!leap,true);
    const root=a.farmer.root;
    if(a.close&&!a.won&&!speed)root.rotation.y=pi;
    rig.root.position.copy(a.p);rig.root.position.y=1.75*air;
    rig.shade.position.set(a.p.x,.057,a.p.z);
    root.position.y=rig.root.position.y;
    rig.root.rotation.y=root.rotation.y;
    if(a.won)rig.neck.rotation.x+=.44;
    return {riding:true,saddleY:1.72+bob,saddleLean:.079+pace*.153+.35*air}
   }
  }})
 }
 valleyBook.add('friends','horse','Riding school',()=>wins()+' / 3 rosettes · '+(mastered()?'Dapple the spotted pony':'Practise jumps and turns'),go,open,()=>!wins());
 return {spotted,mount,courseHorse,arena,rideName,mastered,using,link,go}
})();
