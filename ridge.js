'use strict';
// An optional hike from Fern Falls. Being at the falls is the only entry
// requirement. All work on the hill uses the ranger's own supplies.
const cloudbell=(()=>{
 const {edge,rail,floor,top,boards,kids,names,den}=ridgeWorld;
 const el=wardrobeElement,bridge=[0,4.72],targets=[...boards,bridge,...kids,den];
 const count=n=>(n&1)+((n>>1)&1)+((n>>2)&1);
 const safeMask=n=>Number.isInteger(n)&&n>=0&&n<=7?n:0;
 const progress=()=>{
  const d=farm.cloudbell||{},planks=safeMask(d.planks),repair=planks===7?clamp(d.repair|0,0,3):0;
  const pals=repair===3?safeMask(d.pals):0;
  return {planks,repair,pals,home:pals===7&&!!d.home}
 };
 const stages=['Fit the planks','Tap the pegs','Tie the rails'];
 const status=d=>d.home?'The kids are home!':d.planks!==7?count(d.planks)+' / 3 planks':d.repair<3?'Bridge · '+d.repair+' / 3':d.pals===7?'Lead the kids home':count(d.pals)+' / 3 kids';
 const beside=()=>!voyage&&!room&&dist(pos,landmarks[0])<=3.1;
 const ready=()=>adventures.open()&&farm.discoveries.includes(0);
 function link(){
  if(!ready())return;
  option('goat','Cloudbell Ridge',status(progress())+' · '+(beside()?'Hike above the falls':'Ride to Fern Falls'),()=>{
   if(!beside())return adventures.trip('trail0');
   intro()
  })
 }
 function intro(msg=''){
  if(!ready()||!beside())return;
  const d=progress(),print=textiles.design('cloudkid');
  dialog('Cloudbell Ridge','goat','kit outing');
  simpleUI.returnTo(()=>visitLandmark(0));
  fieldBanner('goat',status(d),d.home?'The lookout is open.':'A note from the ranger');
  if(msg)note(msg);
  note(d.home?'Hear those little footsteps? Pipkin, Mallow and Fig are safe at the lookout. Thanks for bringing them home!':d.repair<3?
   '“A gust tore three planks off my bridge! Look near the tree stumps. My three baby goats are waiting on the other side.”':
   '“Walk across the bridge. Call each little goat and lead all three to the red roof. Ring the gold bell together!”');
  if(d.home)skyWatch.entry(()=>intro());
  if(d.home&&textiles.owned(print)){
   option('hat','Cloud kids','Try your goat print',()=>textiles.preview(print,0,'',undefined,intro,intro))
  }
  option('boot',d.home?'Visit the ridge':d.planks?'Continue hike':'Start hike','Tap the ground or use Walk to find each spot',start);
  note('The farm clock waits while you hike. You keep every plank, repair and friend you find.');
  option('frog','Fern Falls','Return to the trail',()=>visitLandmark(0))
 }
 const point=(x,z)=>V(x,floor(z),z);
 const gap=(a,[x,z])=>Math.hypot(a.x-x,a.z-z);
 const approach=i=>{
  const [x,z]=targets[i];
  if(i===7)return [.46,z+1.25];
  if(i===3)return [0,z+.37];
  return [x-Math.sign(x)*1.36,z+.68]
 };
 let current;
 function start(){
  if(!ready()||!beside()||play.paused||machinery.active||classic.active||valleyWorks.active)return;
  const d=progress(),w=ridgeWorld.valley();
  const farmer=valleyWorks.person();
  w.scene.add(farmer.root);
  const at=farm.cloudbell?.at;
  const resume=Number.isInteger(at)&&at>=0&&at<7&&(
    at<3&&d.planks&(1<<at)||at===3&&d.repair||at>3&&d.pals&(1<<(at-4)));
  const p=point(...(d.home?[0,-10.22]:resume?approach(at):[0,14.6]));
  farmer.root.position.copy(p);farmer.root.rotation.y=pi;
  w.shadow??=contact(w.scene,0,0,1.61,1.29);
  dialog('Cloudbell Ridge','goat','brushing ridgeVisit');
  simpleUI.returnTo(()=>intro());
  const pad=el(content,'brushPad ridgePad');
  pad.tabIndex=0;pad.setAttribute('role','group');
  pad.setAttribute('aria-label','Walk with the arrow keys or tap the ground. Use the button below for a guided walk.');
  const aim=el(pad,'ridgeAim','','button');
  const bar=el(content,'ridgeBar');
  const live=el(bar,'ridgeLive');live.setAttribute('role','status');live.setAttribute('aria-atomic','true');
  const label=el(live,'','','strong'),hint=el(live,'','','span');
  const action=el(bar,'ridgeAct','','button');
  const a=current={w,d,p,farmer,pad,aim,label,hint,action,t:0,draw:1,fx:-8,path:[],keys:new Set(),target:-1,track:-1,
   followers:[],camera:p.clone(),wave:-9,stamp:farm.day};
  for(let i=0;i<3;i++){
   const kid=w.herd[i].rig.root;
   kid.position.copy(point(...(d.home?[[-1.92,-15.46],[-.61,-14.59],[1.72,-15.26]][i]:d.pals&(1<<i)?[p.x+(i-1),p.z+1.3]:kids[i])));
   kid.rotation.y=0
  }
  w.herd.forEach((h,i)=>{if(d.pals&(1<<i))a.followers.push(i)});
  a.trail=[p.clone()];a.pixel=V();a.move=V();a.ray=new T.Raycaster();
  controls(a);
  refresh(a);draw(a,0,0);action.focus({preventScroll:true})
 }
 const valid=a=>a===current&&a.pad.isConnected&&panel.open&&a.stamp===farm.day&&!play.paused;
 function next(d){
  if(d.planks<7)return [0,1,2].find(i=>!(d.planks&(1<<i)));
  if(d.repair<3)return 3;
  if(d.pals<7)return 4+[0,1,2].find(i=>!(d.pals&(1<<i)));
  return 7
 }
 function eligible(d,i){
  if(i<3)return !(d.planks&(1<<i));
  if(i===3)return d.planks===7&&d.repair<3;
  if(i<7)return d.repair===3&&!(d.pals&(1<<(i-4)));
  return d.pals===7
 }
 function closest(a){
  const choices=[];
  for(let i=0;i<8;i++)if(eligible(a.d,i)&&gap(a.p,targets[i])<1.88)choices.push(i);
  return choices.sort((i,j)=>gap(a.p,targets[i])-gap(a.p,targets[j]))[0]??-1
 }
 const object=i=>i<3?'plank':i===3?'bridge':i<7?names[i-4]:'bell';
 function refresh(a,msg=''){
  const {d,w}=a,near=closest(a),goal=near>=0?near:a.track>=0?a.track:next(d);
  a.target=goal;a.close=near>=0;
  a.label.textContent=status(d);
  const clue=goal<3?'Look beside a stump.':goal===3?'Fix the crossing.':goal<7?'Find '+object(goal)+'.':'Look for a red roof.';
  const act=goal<3?'Lift plank':goal===3?stages[d.repair]:goal<7?'Call '+object(goal):d.home?'Visit lookout':'Ring the bell';
  const going=a.path.length&&a.track===goal;
  a.hint.textContent=msg||(going?'On the way to the '+(goal>=4&&goal<7?'little goat.':object(goal)+'.'):a.close?act+' here.':clue);
  const word=going?'Stop':a.close?act:'Walk to '+object(goal);
  a.action.textContent=word;
  a.aim.setAttribute('aria-label',a.close?act:'Guide me to '+object(goal));
  a.aim.textContent=a.close?'✓':'★';
  a.aim.hidden=!!going;
  a.aim.classList.toggle('ready',a.close);
  w.piles.forEach((b,i)=>b.visible=!(d.planks&(1<<i)));
  w.missing.forEach((b,i)=>b.visible=d.repair>0);
  w.rails.visible=d.repair>=3;w.pegs.visible=d.repair>=2;
  w.scope.visible=d.home;w.crown.visible=d.home&&skyWatch.earned();
  a.draw=1
 }
 function use(a){
  if(!valid(a))return;
  if(a.track>=0&&a.path.length){halt(a);refresh(a);return}
  const near=closest(a);
  if(near<0)return guide(a,a.target);
  halt(a);
  const d=a.d,which=near;
  if(d.home)return intro();
  let msg;
  estate.saveChange(()=>{
   const n=progress();
   if(!eligible(n,which))return;
   if(which<3){
    n.planks|=1<<which;msg=n.planks===7?'All three! Find the bridge.':'Plank picked up!'
   }else if(which===3){
    n.repair++;msg=['','Planks in place.','Pegs are tight.','Cross the bridge!'][n.repair]
   }else if(which<7){
    n.pals|=1<<(which-4);msg=object(which)+' is following!'
   }else{
    n.home=true;textiles.learn(textiles.design('cloudkid'));msg='You earned Cloud kids!'
   }
   farm.cloudbell={...n,at:which}
  });
  if(!canSave){refresh(a,estate.retry());return}
  a.d=progress();
  if(which>3&&which<7&&!a.followers.includes(which-4))a.followers.push(which-4);
  a.wave=a.fx=a.t;
  a.farmer.root.rotation.y=Math.atan2(targets[which][0]-a.p.x,targets[which][1]-a.p.z);
  if(which===7){a.farmer.root.rotation.y=0;a.win=a.t}
  refresh(a,msg);
  if(which===7){a.action.textContent='My prize';a.aim.hidden=true}
 }
 function halt(a){
  a.path.length=0;a.track=-1;a.drag=null;a.keys.clear()
 }
 function goal(a,x,z,track=-1){
  halt(a);
  const {p,d,path}=a;
  const v=clamp(z,-16.16,16.95),tx=clamp(x,-9.24,9.24);
  const lane=edge+.65,add=(x,z)=>path.push(point(x,z));
  if(v<edge&&d.repair<3){
   refresh(a,d.planks===7?'Mend the bridge first.':'Find the three planks.');return
  }
  // Keep the route on solid ground until the farmer is lined up with the bridge.
  if(Math.abs(p.z)<=edge||v*p.z<0||Math.abs(v)<=edge){
   if(Math.abs(p.z)>edge)add(0,Math.sign(p.z)*lane);
   if(Math.abs(v)>edge)add(0,Math.sign(v)*lane)
  }
  add(Math.abs(v)<=edge?clamp(tx,-.93,.93):tx,v);
  a.track=track;refresh(a)
 }
 function guide(a,i){
  if(!eligible(a.d,i))return;
  const [x,z]=approach(i);goal(a,x,z,i)
 }
 function ground(a,x,y){
  a.ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},a.w.cam);
  const {origin:o,direction:v}=a.ray.ray;if(v.y>-.057)return;
  let t=-o.y/v.y;
  for(let j=0;j<6;j++)t=(floor(o.z+t*v.z)-o.y)/v.y;
  if(t>0)goal(a,o.x+t*v.x,o.z+t*v.z)
 }
 function controls(a){
  const {pad}=a;
  a.aim.onclick=a.action.onclick=()=>use(a);
  pad.onpointerdown=e=>{
   if(!valid(a)||e.target!==pad||!e.isPrimary||e.button!==0)return;
   halt(a);pad.focus({preventScroll:true});pad.setPointerCapture(e.pointerId);
   a.drag={id:e.pointerId,x:e.clientX,y:e.clientY,s:0,z:0,held:false};refresh(a)
  };
  pad.onpointermove=e=>{
   const m=a.drag;if(m?.id!==e.pointerId)return;
   m.s=e.clientX-m.x;m.z=e.clientY-m.y;
   if(Math.hypot(m.s,m.z)>10)m.held=true
  };
  pad.onlostpointercapture=pad.onpointercancel=e=>{if(e.pointerId===a.drag?.id)a.drag=null};
  pad.onpointerup=e=>{
   if(!valid(a)||e.pointerId!==a.drag?.id)return;
   const m=a.drag;a.drag=null;
   if(!m.held)ground(a,e.clientX,e.clientY)
  }
 }
 const keys=['arrowup','w','arrowdown','s','arrowleft','a','arrowright','d'];
 addEventListener('keydown',e=>{
  const a=current,k=e.key.toLowerCase();
  if(!a||!valid(a)||e.altKey||e.ctrlKey||e.metaKey)return;
  if(keys.includes(k)){
   e.preventDefault();if(!a.keys.size)halt(a);a.keys.add(k);refresh(a)
  }else if((k==='enter'||k===' ')&&e.target===a.pad&&!e.repeat){
   e.preventDefault();use(a)
  }
 });
 addEventListener('keyup',e=>current?.keys.delete(e.key.toLowerCase()));
 addEventListener('blur',()=>{if(current){halt(current);refresh(current)}});
 function walk(a,dt){
  const {p,path,drag,keys:k,move:v}=a,old=closest(a),to=path[0];
  if(k.size){
   const down=(x,y)=>Number(k.has(x)||k.has(y));
   v.set(down('d','arrowright')-down('a','arrowleft'),0,down('s','arrowdown')-down('w','arrowup'))
  }else if(drag?.held)v.set(drag.s,0,drag.z);
  else if(to){v.subVectors(to,p);v.y=0}
  else return 0;
  const r=v.length(),step=Math.min(to?r:10,dt*(farm.boots?5.73:4.53));
  if(r>.001){
   v.multiplyScalar(step/r);
   const z=clamp(p.z+v.z,-16.16,16.95),narrow=Math.abs(z)<edge;
   const cross=a.d.repair===3&&Math.abs(p.x)<1.06;
   if(!narrow||cross)p.z=z;
   const x=Math.abs(p.z)<edge?1.01:9.24;
   p.x=clamp(p.x+v.x,-x,x);p.y=floor(p.z);
   const hero=a.farmer.root;
   hero.rotation.y=nearAngle(hero.rotation.y,Math.atan2(v.x,v.z),1-Math.exp(-dt*22))
  }
  if(to&&(r<=step+.008||p.distanceToSquared(to)<.004)){
   path.shift();if(!path.length){a.track=-1;refresh(a)}
  }
  if(old!==closest(a)&&!path.length)refresh(a);
  return r>.001?step/dt:0
 }
 function herd(a,dt,t){
  const {d,p,w,trail}=a;
  if(p.distanceToSquared(trail[0])>.033){trail.unshift(p.clone());if(trail.length>36)trail.pop()}
  for(const [i,goat] of w.herd.entries()){
   const {rig,shade}=goat,r=rig.root,q=r.position;
   const j=a.followers.indexOf(i);
   let walking=0;
   if(j>=0){
    // Follow the farmer's footsteps so the kids use the bridge, too.
    const at=trail[Math.min(trail.length-1,5+j*5)];
    const offset=Math.abs(at.z)<edge+.86?0:(j-1)*1.09;
    const x=d.home?[-1.92,-.61,1.72][i]:at.x+offset,z=d.home?[-15.46,-14.59,-15.26][i]:at.z;
    const dx=x-q.x,dz=z-q.z,n=Math.hypot(dx,dz);
    if(n>.14){
     walking=Math.min(1,n*1.72);const step=Math.min(n,dt*6.86*walking);
     q.x=clamp(q.x+dx/n*step,-9.55,9.55);q.z+=dz/n*step;
     if(Math.abs(q.z)<edge)q.x=clamp(q.x,-1.02,1.02);
     r.rotation.y=nearAngle(r.rotation.y,Math.atan2(dx,dz),1-Math.exp(-14*dt));
     goat.phase+=step*4.32
    }
   }
   if(!walking){
    const angle=d.home?.25*Math.sin(t+i):Math.atan2(p.x-q.x,p.z-q.z);
    r.rotation.y=nearAngle(r.rotation.y,angle,Math.min(1,dt*5))
   }
   const hop=t&&walking?.099*Math.abs(Math.sin(goat.phase)):0;
   q.y=floor(q.z)+.035+hop;
   shade.position.set(q.x,floor(q.z)+.044,q.z);
   shade.rotation.x=-pi/2+Math.atan((floor(q.z-.15)-floor(q.z+.15))/.3);
   herdArt.animate(rig,t+i,goat.phase,walking,walking?0:.27+.21*Math.sin(t*1.63+i));
   rig.head.rotation.z=.113*Math.sin(t*2.6+i)
  }
 }
 function draw(a,dt,speed){
  const {p,w,farmer:f,d}=a,{cam}=w,calm=quietMotion.matches,t=calm?0:a.t;
  const age=a.t-a.wave,move=calm?0:speed;
  f.root.position.copy(p);
  f.animate(dt,t,move,move>4,{wave:age<1.16?Math.sin(age*pi/1.16):0});
  w.shadow.position.set(p.x,p.y+.039,p.z);
  w.shadow.rotation.x=-pi/2+Math.atan((floor(p.z-.15)-floor(p.z+.15))/.3);
  herd(a,dt,t);
  const mobile=innerWidth/innerHeight<.88;
  const yaw=clamp(p.x*.032,-.18,.18);
  const end=d.home&&a.t-a.win<4;
  const lead=mobile?1.49:1.13;
  const shift=calm?1:1-Math.exp(-dt*13.5);
  a.camera.lerp(p,shift);
  const c=a.camera;
  cam.aspect=innerWidth/innerHeight;cam.fov=mobile?60:51;
  cam.position.set(c.x+1.1*yaw,c.y+(mobile?5.23:4.7),c.z+(mobile?7.23:6.41));
  cam.lookAt(c.x-yaw,c.y+(end?1.74:.99),c.z-lead);
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const [x,z]=targets[a.target],y=floor(z);
  w.ringMark.visible=w.sparkle.visible=!end;
  w.ringMark.position.set(x,y+.053,z);
  w.sparkle.position.set(x,y+1.96+.138*Math.sin(t*3.46),z);
  w.sparkle.rotation.y=t*2;
  if(!a.aim.hidden){
   const pixel=a.pixel.set(x,y+1.86,z).project(cam),pad=a.pad;
   const box=pad.getBoundingClientRect();
   const behind=pixel.z>1;
   const ax=(1+(behind?-pixel.x:pixel.x))*innerWidth/2-box.left;
   const ay=behind?box.height+150:(1-pixel.y)*innerHeight/2-box.top;
   let tx=clamp(ax,26,box.width-26),ty=clamp(ay,26,box.height-26);
   if(a.close){
    tx=clamp(tx+(x<p.x?-43:43),26,box.width-26);
    ty=clamp(ty-22,26,box.height-26)
   }
   a.aim.style.transform='translate('+Math.round(tx-24)+'px,'+Math.round(ty-24)+'px)';
   const arrow=Math.hypot(ax-tx,ay-ty)>16;
   const symbol=a.close?'✓':arrow?['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(Math.atan2(ay-ty,ax-tx)*4/pi)+8)%8]:'★';
   if(symbol!==a.aim.textContent)a.aim.textContent=symbol
  }
  w.stream.position.y=-(t*4%1.5);
  w.water.position.x=(t*1.72)%1.3;
  w.flowers.visible=horizon.h.quality>0;
  w.tower.rotation.z=d.home&&t?.24*Math.sin(t*4):0;
  for(let i=0;i<w.sunbeams.length;i++){
   const ray=w.sunbeams[i],u=(a.t-a.fx)/1.45;
   ray.visible=!calm&&u>=0&&u<1;
   if(!ray.visible)continue;
   const r=.35+u*1.84,th=i*2.41;
   ray.position.set(p.x+Math.sin(th)*r,p.y+1.43+u*(6+i%3)-7*u*u,p.z+Math.cos(th)*r);
   ray.rotation.z=th+t*3.4;ray.scale.setScalar(1-u)
  }
  valleyWorks.draw(w.scene,cam)
 }
 function tick(dt){
  const a=current;if(!a)return false;
  if(!panel.open||!a.pad.isConnected){
   current=null;dirty=true;return false
  }
  a.t+=dt;a.draw+=dt;
  const speed=walk(a,dt);
  const idle=!speed&&a.t-a.fx>2.5&&a.t-(a.travel||0)>2.5;
  const rate=idle?(quietMotion.matches?2:horizon.h.quality===0?8:15):horizon.h.quality===0?24:30;
  if(speed)a.travel=a.t;
  if(a.draw>=1/rate||a.width!==innerWidth||a.height!==innerHeight||a.calm!==quietMotion.matches){
   a.calm=quietMotion.matches;
   a.width=innerWidth;a.height=innerHeight;
   draw(a,Math.min(.1,a.draw),speed);a.draw=0
  }
  return true
 }
 return {link,tick}
})();
