'use strict';
// The same stars work on a touch screen, with keys, or with a guided ride.
// Early taps queue one jump. The pony waits at the rail if the rider needs
// more time. Finishing at any pace still counts toward the championship.
const woodland=(()=>{
 const {marks,write}=secrets;
 const courses=[
  ['Applewood jumps','Four fences in the orchard',[[0,'rail'],[.9,'rail'],[-1,'log'],[.8,'rail']]],
  ['Willow weave','Turn at the flags and leap the brook',[[-2.57,'flag'],[2.81,'flag'],[-2,'water'],[1.9,'rail'],[-1.8,'flag']]],
  ['Woodland chase','Follow the river through the pines',[[1.4,'log'],[-2.6,'flag'],[2.1,'water'],[1.1,'flag'],[-2.74,'rail'],[0,'log']]],
  ['Bell dash','Ring your bell at each gate',[[-1.1,'flag'],[-2.2,'flag'],[.41,'flag'],[-1.82,'flag'],[.6,'flag']]]
 ];
 const best=i=>marks().best?.[i];
 const count=()=>[0,1,2].filter(best).length;
 const link=()=>option('raceFlag','Woodland championship',count()+' / 3 courses · Free pony included',()=>club());
 function club(msg=''){
  if(chapter()<3||voyage)return;
  valleyBook.page('Woodland championship','raceFlag',rideSchool.go,msg);
  note(marks().cup?'You won the Woodland cup! Beat your best times.':'Finish all three courses for a trophy at home. No time limit.');
  for(let i=0;i<3;i++){
   const [title,how]=courses[i];
   option(best(i)?'star':'horse',title+(best(i)?' ✓':''),how+(best(i)?' · '+best(i).toFixed(1)+' s':''),()=>run(i))
  }
  note('Tap Start, then tap Jump or Turn as you approach. Your pony waits for you. Each new finish earns 5 coins.');
  if(marks().cup)option('diamond','Display my cup','Choose Woodland champion for the mantel',()=>heirlooms.cups());
  option('horse','Riding school','Try a lesson at your own pace',rideSchool.go)
 }
 const partners=new Map();
 function seat(a){
  const h=rideSchool.courseHorse();
  if(!partners.has(h))partners.set(h,makeHorse(h,a.scene));
  const rig=partners.get(h);
  a.scene.add(rig.root,rig.shade);a.shadow.visible=false;
  a.mountPose=(t,dt,speed)=>{
   const air=a.air||0,pace=quietMotion.matches?0:Math.min(1,(a.leap?1:speed/6))*Math.max(0,1-air);
   const bob=animateMount(rig,dt,t,pace,air,true,true);
   const r=a.farmer.root;
   if(!speed||a.leap)r.rotation.y=a.won?0:pi;
   rig.root.position.copy(a.p);rig.root.position.y=1.68*air;r.position.y=rig.root.position.y;
   rig.shade.position.set(a.p.x,.055,a.p.z);rig.root.rotation.y=r.rotation.y;
   if(a.won)rig.neck.rotation.x+=.44;
   return {riding:true,saddleY:1.72+bob,saddleLean:.078+pace*.153+.331*air}
  }
 }
 function bikes(a,depth,end,opponent){
  const my=cycleClub.model(a.scene,living.get().bike||{colour:1,basket:true});
  const them=cycleClub.model(a.scene,{colour:2});
  const pal=valleyWorks.person(7);a.scene.add(pal.root);
  const shade=contact(a.scene,0,0,1.37,1.15,.049);
  pal.root.scale.setScalar(.88);them.root.scale.setScalar(.88);
  let roll=0;
  a.mountPose=(t,dt,speed)=>{
   const r=a.farmer.root;
   if(!speed||a.leap)r.rotation.y=a.won?0:pi;
   my.root.position.copy(a.p);my.root.rotation.y=r.rotation.y;
   roll+=quietMotion.matches?0:dt*(a.leap?7:speed)/.435;
   for(const w of my.wheels)w.rotation.x=roll;
   return {pedal:roll*.51+.001}
  };
  a.animate=(t,dt)=>{
   const u=Math.min(1,(a.elapsed||0)/opponent),z=mix(depth,end,u);
   const x=4.29+.34*Math.sin(3*pi*u),turn=quietMotion.matches?0:(depth-z)/.42;
   them.root.position.set(x,0,z);them.root.rotation.y=pi;
   for(const w of them.wheels)w.rotation.x=turn;
   pal.root.position.copy(them.root.position);pal.root.rotation.y=pi;
   shade.position.set(x,.054,z);pal.animate(dt,t,0,false,{pedal:.001+turn*.52})
  }
 }
 function trail(a,fences,depth,i){
  rideSchool.arena(a,fences,depth,i!==0);
  const r=brushSeed(318+i);
  a.object(0,0,g=>{
   let from={x:0,z:depth};
   for(const p of fences){
    const dx=p.x-from.x,dz=p.z-from.z;
    if(i){
     const lane=box(g,0xdab176,from.x+dx/2,.012,from.z+dz/2,3.92,.012,Math.hypot(dx,dz)+1.08);
     lane.rotation.y=Math.atan2(dx,dz)
    }
    for(let j=1;j<7;j++)box(g,0xffed9a,mix(from.x,p.x,j/7),.039,mix(from.z,p.z,j/7),.114,.025,.387).rotation.y=Math.atan2(dx,dz);
    from=p;
    for(const s of [-1,1]){
     if(i===3&&s>0)continue;
     const x=s*5.82;
     for(let j=0;j<4;j++)living.flower(g,x+.29*r(),p.z-1.32+j*.77,[0xff6e60,0xffecbc,0xffcb32][j%3],.42+.33*r());
     if(i===0){
      tube(g,0x79432c,x,.94,p.z,.13,.25,1.89);
      oval(g,0x71a438,x,2.18,p.z,2.08,2.81,2.09);
      for(let j=0;j<6;j++)oval(g,0xdf4828,x+Math.sin(j*2.71),1.94+.64*r(),p.z+Math.cos(j*2.71),.263)
     }else if(i===2)gem(g,0x849181,x,.26,p.z-2.1,1.23,1.46,1.75)
    }
   }
   const z=fences.at(-1).z;
   if(i===3)box(g,0xd5ae73,4.31,.012,0,1.72,.013,depth*2);
   for(let j=0;j<20;j++)for(let k=0;k<3;k++)box(g,(j+k)%2?0x232836:white,-5.7+j*.6,.06,z+k*.45,.6,.037,.45);
   for(const s of [-1,1]){
    const x=s*3.11;
    box(g,0x784829,x,.43,z-2.6,1.18,.82,1.08);
    tube(g,0xffc039,x,1.07,z-2.6,.104,.35,.46);
    tube(g,0xfad548,x,1.53,z-2.6,.548,.179,.571);
    for(const h of [-1,1])ring(g,0xfdb428,x+h*.404,1.55,z-2.6,.254,.062)
   }
  })
 }
 function run(i){
  const cycle=i===3;
  if(!cycle&&chapter()<3)return;
  const [title,,parts]=courses[i],depth=parts.length*5.6+8.4;
  const fences=[...parts,[0,'bow']].map(([x,type],k)=>({x,type,z:depth-8.4-11.2*k}));
  const z0=depth-.61,end=fences.at(-1).z;
  const back=cycle?()=>playClub.choose():()=>club();
  fieldTrip.launch({title,art:'raceFlag',back,width:5.22,depth,start:[0,z0],build:a=>trail(a,fences,depth,i),setup(a){
   let start=null,n=-1,queued=false,next=0;
   const rival=farm.gentle?24:16;
   a.riding=true;a.view={up:cycle?4.8:5.38,away:cycle?6.1:7.49,look:cycle?1.08:1.63};
   a.speed=farm.gentle?4.34:cycle?6.56:7.21;
   a.placeCamera=(cam,c)=>cam.lookAt(c.x*.89,a.view.look,c.z-1.69);
   if(cycle)bikes(a,z0,end,rival);else seat(a);
   const command=()=>n<0?'Start':n===parts.length?'Finish':cycle?'Ring bell':fences[n].type==='flag'?'Turn':'Jump';
   a.labelText=()=>a.won?'Finish · '+a.elapsed.toFixed(1)+' s':n<0?title:(n+1)+' / '+fences.length+'  ·  '+a.elapsed.toFixed(1)+' s';
   a.clue=()=>n<0?'Ready to ride?':queued?'Ready!':cycle?'Race Ollie · '+rival+' s':'Tap before the rail';
   a.walkWord=cycle?'Bike to':'Ride to';
   const ride=()=>{queued=false;a.message='';a.refresh();a.go(a.items[n+1])};
   a.point(0,z0,'Start',()=>{
    start=a.time;a.elapsed=0;n=0;ride()
   },{name:'start',hint:()=>cycle?'Race Ollie · '+rival+' s':'Tap at each gate',ready:()=>n===-1});
   function finish(){
    const time=Math.max(.1,Math.round(a.elapsed*10)/10),won=cycle&&time<=rival;
    const record=!best(i)||time<best(i);
    const bonus=!best(i)?5:0,cup=!cycle&&!best(i)&&count()===2;
    a.save(()=>{
     const m=write();
     if(record)(m.best??={})[i]=time;
     if(cycle){m.games=(m.games||0)|4;if(won)m.beatOllie=true}
     if(cup)m.cup=farm.day;
     farm.coins+=bonus;
     return true
    },()=>{
     const msg=cup?'Woodland cup!':cycle?(won?'You beat Ollie!':'Ollie wins this time!'):record?'New best!':'Great ride!';
     a.p.z=end-.74;a.p.x=0;
     const result=msg+' '+time.toFixed(1)+' s'+(bonus?' · +5 coins':'');
     a.finish(msg+(bonus?' +5 coins':''),()=>cycle?playClub.choose(result):club(result),cycle?'Play again':'Results')
    })
   }
   fences.forEach(({x,z,type},j)=>{
    const here=z+(type==='bow'?1.15:2.55);
    a.point(x,here,command,()=>{
     if(type==='bow')return finish();
     a.to=null;a.keys.clear();a.drag=null;a.locked=a.busy=true;a.message=cycle?'Ding!':type==='flag'?'Round the bend!':'Up and over!';
     a.leap={time:a.time,x:a.p.x,z:a.p.z,span:(farm.gentle?1.28:.92)*(type==='flag'?.82:1)}
    },{name:type==='bow'?'finish':'gate',ready:()=>n===j,radius:1.34,approach:{x,z:here},hint:()=>command()+' now!',badgeHeight:1.59})
   });
   a.enRoute=()=>queued?'Ready ✓':command();
   a.queue=()=>{if(n<0||!a.to.item)return false;queued=true;a.message='Ready!';a.refresh();return true};
   a.blocked=q=>n>=0&&(q.z<fences[n].z+(n===parts.length?.53:2)||n>0&&q.z>fences[n-1].z-1.69);
   a.step=()=>{
    if(start==null||a.won)return;
    a.elapsed=a.time-start;
    if(a.leap){
     const l=a.leap,p=fences[n],v=clamp((a.time-l.time)/l.span,0,1);
     a.p.x=mix(l.x,p.x,v);a.p.z=mix(l.z,p.z-2.14,v);
     a.air=quietMotion.matches||p.type==='flag'?0:4*v*(1-v)*(p.type==='log'?1.18:1);
     if(v>=1){a.leap=null;a.busy=a.locked=false;n++;ride()}
    }else if(queued&&!a.to&&a.close){
     queued=false;a.focus.use();a.refresh()
    }
    if(a.time>=next){a.refresh();next=a.time+.1}
   }
  }})
 }
 return {club,link,bikes:()=>run(3)}
})();
