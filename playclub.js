'use strict';
const playClub=(()=>{
 const {marks,button,text}=secrets;
 const kids=['Mina','Ollie'];
 const games=()=>marks().games||0;
 const words=['Tag','Hide-and-seek','Bike race'];
 function choose(msg=''){
  valleyBook.page('Play with friends','heart',brook.playground,msg);
  note('Mina says “Let’s earn our trophy together!”');
  const tile=simpleUI.grid();
  const hints=['Catch us three times','Follow the clues',marks().best?.[3]?'Best · '+marks().best[3].toFixed(1)+' s':'Borrow a bike'];
  for(let i=0;i<3;i++)tile(['boot','pawPrint','raceFlag'][i],words[i],()=>i===2?woodland.bikes():game(i),(games()&(1<<i)?'✓ ':'')+hints[i]);
  tile('star','Swings & slide',brook.playground,'Back to the park');
  if(games()===7)option('diamond','Playground pals','Put your new cup on the mantel',()=>heirlooms.cups());
  else note('Try each game once for 5 coins each. There’s no penalty for trying again.')
 }
 function child(a,i,x,z){
  const rig=valleyWorks.person(i?7:9),r=rig.root;
  a.scene.add(r);r.scale.setScalar(.766);r.position.set(x,.064,z);
  const shade=contact(a.scene,x,z,.98,.86,.056);
  return {r,move(t,dt,speed,wave=0){
   shade.visible=r.visible;if(!r.visible)return;
   shade.position.set(r.position.x,.06,r.position.z);
   rig.animate(dt,t,quietMotion.matches?0:speed,false,{wave:quietMotion.matches?0:wave})
  }}
 }
 function join(a){
  const tabs=text(a.pad,'');tabs.className='trailTabs';
  const open=()=>{if(!a.locked)choose()};
  button(tabs,'heart','Play with friends',open);
  const pals=[child(a,0,-3.94,2.4),child(a,1,4.1,2.25)];
  const bike=cycleClub.model(a.scene,{colour:2});bike.root.rotation.y=-1.09;
  bike.root.position.set(4.27,.034,1.18);bike.root.scale.setScalar(.81);
  for(const [j,k] of pals.entries()){
   const {x,z}=k.r.position;
   a.point(x,z,'Play with '+kids[j],open,{name:kids[j],hint:'Tag, hiding or bikes?',approach:{x,z:z+.98}})
  }
  a.animate=(t,dt)=>{
   for(const k of pals){const p=k.r.position;k.r.rotation.y=Math.atan2(a.p.x-p.x,a.p.z-p.z);k.move(t,dt,0,.6)}
  }
 }
 function game(i){
  const back=()=>choose();
  fieldTrip.launch({title:words[i],art:i?'pawPrint':'boot',back,start:[0,5.6],width:7.12,depth:6.49,setup(a){
   living.meadow(a);
   a.object(0,0,g=>{
    for(const s of [-1,1]){
     for(let j=-4;j<=4;j++){
      const x=j*1.81;box(g,0x995132,x,.61,s*7.41,.164,1.13,.155);
      gem(g,0xfce6ae,x,1.211,s*7.41,.216,.28,.216);
      if(j!==4)box(g,0xc88a52,x+.89,.612,s*7.41,1.89,.172,.122)
     }
     for(let j=0;j<14;j++)living.flower(g,s*(7.14+.37*Math.sin(j*1.28)),-6+j*.911,[0xffb11f,white,0x9471d6][j%3],.33+(j%2)*.19);
     box(g,0x744729,7.26*s,1.77,-5.91,.17,3.48,.17)
    }
    for(let j=-11;j<=11;j++){
     const x=j*.64,y=2.9+.57*(j/11)**2;
     box(g,0xf8e3ab,x,y,-5.9,.651,.052,.062,.1*j/11);
     gem(g,[0xff9443,0x238884,0xe23d4d][(j+12)%3],x,y-.224,-5.9,.446,.479,.081)
    }
   });
   const pals=kids.map((_,j)=>child(a,j,j?3:-3,0));
   const finish=()=>{
    const first=!(games()&(1<<i));
    a.save(()=>{
     if(first){writeGame(i);farm.coins+=5}
     return true
    },()=>{
     const msg=(i?'Found both friends!':'Three tags!')+(first?' +5 coins':'');
     a.finish(msg,()=>choose(msg),'More games')
    })
   };
   if(i)hide(a,pals,finish);else chase(a,pals,finish)
  }})
 }
 function writeGame(i){secrets.write().games=games()|(1<<i)}
 function chase(a,pals,finish){
  let n=0,since=0;
  const target=()=>n%2;
  a.chase=true;a.speed=5.56;
  a.labelText=()=>n+' / 3 tags';
  a.clue=()=>'Catch '+kids[target()]+'!';
  const chase=pals.map((_,j)=>a.point(j?3:-3,0,'Tag '+kids[j],()=>{
   n++;since=a.time;
   if(n===3)return finish();
   a.praise('Got you! Now '+kids[target()]+'!');
  },{name:kids[j],ready:()=>j===target()&&!a.won,hint:'Tag now!',radius:1.86,approach:{x:j?3:-3,z:.54}}));
  a.walkWord='Chase';
  a.step=(dt,speed)=>{
   if(a.won)return;
   for(const [j,k] of pals.entries()){
    const p=k.r.position,q=chase[j],phase=a.time*.68+j*pi;
    const close=j===target()&&dist(a.p,p)<1.58;
    const pace=close||quietMotion.matches?0:(a.time-since>4.8?.54:farm.gentle?1.42:2.62);
    const dx=4.58*Math.sin(phase)-p.x,dz=3.78*Math.cos(phase)-p.z,h=Math.hypot(dx,dz);
    const step=Math.min(1,pace*dt/(h||1));
    p.x+=dx*step;p.z+=dz*step;k.r.rotation.y=close?Math.atan2(a.p.x-p.x,a.p.z-p.z):Math.atan2(dx,dz);
    q.x=p.x;q.z=p.z;q.approach={x:q.x,z:q.z+.52};
    if(a.to?.item===q)Object.assign(a.to,q.approach);
    k.pace=pace
   }
   a.refresh()
  };
  a.animate=(t,dt)=>pals.forEach(k=>k.move(t,dt,k.pace||0,k.pace?0:.42))
 }
 function hide(a,pals,finish){
  const spots=[[-4.44,2.2,'Hay','I smell straw!'],[4.48,1.82,'Flowers','A bee is buzzing!'],[-3.68,-3.23,'Logs','I can count tree rings.'],[3.81,-3.69,'Tent','My roof is blue!']];
  const secret=[(farm.day+1)%4,(farm.day+3)%4];
  let n=0,goal=-1;
  const searched=new Set();
  for(const [i,[x,z,name]] of spots.entries()){
   a.object(x,z,g=>{
    if(i===0)for(let j=0;j<3;j++){
     const u=j===2?0:j-.51,h=j===2?1.33:.474;
     box(g,0xf6bb43,u,h,0,1.02,.856,1.1);
     for(const s of [-1,1])box(g,0x976236,u+.278*s,h,0,.066,.875,1.133)
    }
    if(i===1)for(let j=-3;j<=3;j++){
     oval(g,0x509048,j*.319,.574,0,.91,1.19,.898);
     living.flower(g,j*.31,.014,[0xfb5867,0xffd634,white][(j+3)%3],1.39+.17*Math.sin(j))
    }
    if(i===2)for(let j=0;j<6;j++){
     const x=j===5?0:j>=3?j-3.5:j-1,y=j===5?1.42:j>=3?.91:.34;
     rod(g,0x77452c,[x*.71,y,-.82],[x*.71,y,.57],.369,12);
     rod(g,0xdba361,[x*.71,y,.57],[x*.71,y,.61],.312,12);
     ring(g,0x875c3b,x*.71,y,.621,.185,.031)
    }
    if(i===3)for(const s of [-1,1]){
     box(g,0x368acc,.61*s,.97,0,.13,2.21,2.07,.58*s);
     rod(g,0xffc963,[0,1.89,1.02],[1.72*s,.06,1.41],.046)
    }
   });
   a.point(x,z,'Search '+name,()=>{
    if(n>=2||searched.has(i))return;
    searched.add(i);goal=-1;
    if(i===secret[n]){
     const k=pals[n];k.r.visible=true;k.r.position.set(x+1.43,.061,z+.32);
     n++;
     if(n===2)return finish();
     a.praise('Ollie says “'+spots[secret[n]][3]+'”')
    }else a.praise('Try again! '+spots[secret[n]][3])
   },{name,approach:{x,z:z+1.19},ready:()=>!searched.has(i),hint:'Peek behind here',radius:1.72})
  }
  for(const k of pals)k.r.visible=false;
  a.beforeWalk=q=>{goal=a.items.indexOf(q)};
  // Leave the answer a mystery until the child chooses a spot or asks for help.
  const clue={x:0,z:0,noStar:true,name:'a hint',approach:{x:0,z:0}};
  a.target=()=>goal>=0?a.items[goal]:n<2?clue:null;
  const walk=a.go;
  a.go=spot=>walk(spot===clue?a.items[secret[n]]:spot);
  const tabs=text(a.pad,'');tabs.className='trailTabs';
  for(const [i,spot] of spots.entries())button(tabs,'',spot[2],()=>{if(!a.won&&!searched.has(i))a.go(a.items[i])});
  const guide=button(tabs,'star','Hint',()=>{if(n<2)a.go(a.items[secret[n]])});
  guide.classList.add('wildShutter');tabs.classList.add('hideSpots');
  a.labelText=()=>n===2?'Found everyone!':kids[n]+' · '+n+' / 2';
  a.walkWord='Try';
  a.clue=()=>n===2?'Hooray!':spots[secret[n]][3];
  a.step=()=>{
   tabs.hidden=!!a.won;
   for(const j of searched)tabs.children[j].disabled=true
  };
  a.animate=(t,dt)=>pals.forEach(k=>k.move(t,dt,0,.55))
 }
 return {join,choose}
})();
