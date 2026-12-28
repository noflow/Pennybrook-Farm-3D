'use strict';
// Little visits use the existing herd, comfort reward and daily clock.
// Each visit records at most one practice day. A second trip is just for fun.
const barnBuddies=(()=>{
 const el=wardrobeElement;
 const visits=p=>Number.isInteger(p?.buddyDays)?clamp(p.buddyDays,0,3):0;
 const trained=id=>visits(farm.pals[id])===3;
 const playDay=p=>p.buddyDay===farm.day;
 const treats=[
  ['carrot','Carrot','Crunchy and orange. Look for green leaves on top.'],
  ['apple','Apple','Round and red. Pick one from a tree.'],
  ['corn','Corn','Tiny yellow kernels in neat rows.']
 ];
 const gestures=[
  ['ball','Roll a ball','Playful','Loves chasing a rolling ball.','runs after the ball!'],
  ['sprout','Sit still','Shy','Needs space. Sit still and wait.','comes a little closer.'],
  ['heart','Soft pats','Gentle','Leans in for a soft pat.','leans in for another pat.'],
  ['basket','Open basket','Curious','Wants a peek inside the basket.','sniffs out a treat!']
 ];
 const temperament=id=>Math.max(0,gestures.findIndex(g=>g[2]===steward.nature(id)));
 function favourite(id){
  const p=farm.pals[id];
  if(Number.isInteger(p.buddyFood)&&treats[p.buddyFood])return p.buddyFood;
  const seed=Array.from(id).reduce((sum,c)=>(sum*7+c.charCodeAt(0))%101,1);
  // Young animals borrow the taste of a parent they grew up with.
  const parent=p.parents?.[seed%2],known=farm.pals[parent]?.buddyFood;
  if(Number.isInteger(known)&&treats[known])return known;
  return (seed+temperament(id))%treats.length
 }
 function link(id,back){
  if(!ranch.ids().includes(id))return;
  const p=farm.pals[id],k=visits(p);
  const detail=trained(id)?'Knows your call · '+treats[favourite(id)][1]:k+' / 3 visits · '+(playDay(p)?'Next lesson tomorrow':gestures[temperament(id)][2]);
  option('pawPrint','Barn buddies',detail,()=>start(id,back))
 }
 // A trained friend recognises you from farther away. Stay inside the
 // current pen and leave room for a calf or a neighbour at the rail.
 function greet(id,root,face,t,offset){
  breedShow.decorate(id,face);
  if(id==='cow'||id==='hen')face.rotation.z=0;
  if(!trained(id)||farm.minutes>=1140||room?.id!=='barn'||quietMotion.matches)return;
  const p=root.position,x=pos.x-p.x,z=pos.z-p.z;
  if(z<.1||Math.abs(x)>3.36||z>7.25)return;
  const near=clamp((7.25-Math.hypot(x,z))*.52,0,1);
  const wave=Math.sin(t*4.5+offset);
  root.rotation.y=mix(root.rotation.y,Math.atan2(x,z),near*.76);
  face.rotation.x=mix(face.rotation.x,-.066+.12*wave,near);
  face.rotation.z=near*.095*wave
 }
 let stage,current;
 function props(){
  // Share the grooming paddock. Only the props need to be built here.
  const yard=grooming.paddock();
  const effects=group(yard.scene),fruit=group(effects),ball=group(effects),basket=group(effects);
  const heart=[];
  for(let n=0;n<6;n++){
   const g=group(effects);
   for(const s of [-1,1])oval(g,n%2?0xff5f64:0xff8aa9,s*.041,.05,0,.123,.15,.092).rotation.z=-s*.59;
   gem(g,0xfa5867,0,.015,0,.14,.13,.08);
   heart.push(bake(g,false))
  }
  oval(ball,0xea4a47,0,0,0,.38);
  for(const a of [0,pi*.5])ring(ball,0xffdd66,0,0,0,.187,.016).rotation.y=a;
  bake(ball,false);
  tube(basket,0xbb703b,0,.14,0,.31,.254,.28,12);
  for(let i=1;i<5;i++)ring(basket,0xffc063,0,i*.061,0,.25+i*.014,.017).rotation.x=pi/2;
  for(let i=0;i<3;i++)oval(basket,[0xafe273,0xfd6247,0xffd856][i],.145*Math.sin(i*tau/3),.29,.145*Math.cos(i*tau/3),.223);
  ring(basket,0x9b552f,0,.25,0,.285,.033).rotation.y=.12;bake(basket,false);
  const foods=Array.from({length:3},()=>group(fruit));
  tube(foods[0],0xff8f28,0,0,0,.095,.022,.36,10);
  for(let j=-1;j<=1;j++)oval(foods[0],0x5ba53f,j*.046,.238,0,.048,.154,.053).rotation.z=-j*.47;
  for(let s of [-1,1])oval(foods[1],0xe63635,s*.043,0,0,.192,.258,.24);
  rod(foods[1],0x7f4628,[0,.088,0],[.03,.209,0],.016);
  oval(foods[1],0x9dbd38,-.05,.162,0,.125,.055,.05).rotation.z=-.45;
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)oval(foods[2],i%2?0xffd942:0xffb728,.06*Math.sin(j*tau/6),-.103+.05*i,.06*Math.cos(j*tau/6),.071,.06,.07,6);
  for(let s of [-1,1])oval(foods[2],0x6eaf42,s*.044,-.074,0,.095,.234,.186).rotation.z=-s*.4;
  for(const f of foods)bake(f,false);
  return {yard,effects,heart,ball,basket,foods}
 }
 function stop(){
  if(!current)return;
  stage.effects.visible=false;
  current.rig.root.removeFromParent();current=null;dirty=true
 }
 function start(id,back){
  if(!ranch.ids().includes(id)||voyage)return;
  stop();
  stage??=props();stage.effects.visible=true;
  const {scene}=grooming.paddock(),type=ranch.breed(id),p=farm.pals[id],n=temperament(id);
  const rig=herdArt.make(type,scene,id);
  const scale=(rig.bird?1.53:ranch.kind(id).family==='cow'?.94:type==='pig'?1.23:1.08)*(ranch.adult(id)?1:.74+.045*clamp(farm.day-p.born,0,2));
  rig.root.scale.setScalar(scale);
  const a=current={rig,p,id,n,day:farm.day,step:0,t:0,stamp:-8,draw:1,food:favourite(id),scale,side:0,burst:-5,back};
  dialog('Barn buddies',type,'brushing buddyVisit');simpleUI.returnTo(back);
  a.pad=el(content,'brushPad buddyPad');a.pad.setAttribute('role','img');
  a.pad.setAttribute('aria-label',p.name+' · '+(ranch.adult(id)?ranch.kind(id).name:ranch.kind(id).young));
  const panel=el(content,'buddyPanel');
  a.status=el(panel,'buddyStatus');a.status.setAttribute('role','status');
  a.row=el(panel,'buddyChoices');
  choices(a)
 }
 function button(a,ico,txt,fn){
  const b=el(a.row,'','','button');
  b.innerHTML=icon(ico);el(b,'',txt,'span');
  b.onclick=()=>{
   if(a!==current||!b.isConnected||!panel.open||play.paused||a.p!==farm.pals[a.id]||a.day!==farm.day)return;
   fn()
  };
  return b
 }
 function choices(a,error=''){
  const {id,p,n,food,step}=a,want=gestures[n],treat=treats[food];
  a.row.replaceChildren();a.status.replaceChildren();a.draw=1;
  const age=step===0&&!ranch.adult(id)?' · '+ranch.kind(id).young+' · Grown in '+(p.grown-farm.day)+' night'+(p.grown-farm.day===1?'':'s'):'';
  const title=(step<3?step+1+' / 3 · ':'')+p.name+' · '+want[2]+age;
  el(a.status,'',title,'strong');
  const hint=txt=>el(a.status,'',error||txt,'span');
  const next=()=>{
   a.step++;a.stamp=a.t;a.burst=a.t;
   if(a.step===3)return finish(a);
   choices(a)
  };
  if(step===0){
   hint(want[3]);
   for(let i=0;i<4;i++)if(i!==(n+1+a.day%3)%4){
    const [ic,text]=gestures[i];
    button(a,ic,text,()=>i===n?next():choices(a,'Try “'+want[1]+'”. '+want[3]))
   }
  }else if(step===1){
   hint(want[4][0].toUpperCase()+want[4].slice(1)+' '+(visits(p)?'Favourite snack?':'Snack clue · '+treat[2]));
   for(let j=0;j<3;j++){
    const i=(j+farm.day)%3;
    button(a,treats[i][0],treats[i][1],()=>i===food?next():choices(a,'Try again. '+treat[2]))
   }
  }else if(step===2){
   hint(treat[1]+'! Call '+p.name+' over. Pick a side.');
   for(const s of [-1,1])button(a,'heart',s<0?'Call left':'Call right',()=>{a.side=s;next()})
  }else if(a.failed){
   hint(estate.retry());button(a,'orders','Try again',()=>finish(a));button(a,'exit','Leave',a.back)
  }else{
   hint(a.result);
   button(a,'pawPrint','Play again',()=>start(id,a.back));
   button(a,'barn','Back',a.back)
  }
  a.row.firstChild?.focus({preventScroll:true})
 }
 function finish(a){
  const {p,id}=a,prior=visits(p),before=p.bond,again=playDay(p);
  if(!again){
   estate.saveChange(()=>{
    p.buddyDays=Math.min(3,prior+1);p.buddyDay=farm.day;p.buddyFood=a.food;
    if(p.comfort!==farm.day){
     p.comfort=farm.day;
     p.bond=Math.min(10,(p.bond||0)+1);farm.steward.care=(farm.steward.care||0)+1
    }
   });
   if(!canSave){a.failed=true;choices(a);return}
  }
  a.failed=false;
  a.result=(p.bond>before?'+½ heart · ':'')+(trained(id)?(prior===2?'Knows your call! ':'A happy hello! ')+'Visit the stall or pasture.':visits(p)+'/3 days · Come back tomorrow.');
  choices(a)
 }

 function pose(a,calm){
  const {heart,basket,ball,foods}=stage,{rig,n,step,side}=a;
  const t=calm?0:a.t,elapsed=calm?3:a.t-a.stamp;
  const entering=step===0?0:step===1?Math.min(1,elapsed/1.14):1;
  const walk=step===3?clamp((elapsed-.18)/1.32,0,1):0;
  const lean=Math.sin(pi*walk),come=entering*(2-entering);
  const heading=-.61+walk*(.61+side*.17)+lean*side*.93;
  const activity=step===1?Math.sin(pi*clamp(elapsed/1.38,0,1)):0;
  const chew=step===2&&elapsed<1.7?.32-.23*Math.cos(elapsed*(rig.bird?17:10)):0;
  const stride=calm?0:Math.max(Math.sin(pi*entering),lean),phase=(come+walk)*9.3;
  const y=.024+Math.abs(Math.sin(phase))*.062*stride;
  rig.root.position.set(.54-.37*come+side*.62*walk,y+.175*(n===0?activity:0),-.92+.62*come+.65*walk);
  const shade=stage.yard.shadow;
  shade.position.set(rig.root.position.x,.032,rig.root.position.z);
  shade.scale.set(rig.bird?1.16:2.33,rig.bird?.87:1.79,1).multiplyScalar(a.scale);
  rig.root.rotation.y=heading;
  herdArt.animate(rig,t,phase,stride,chew+.11+(n===3?.34*activity:0));
  rig.head.rotation.y=clamp(-heading*.61+.135*Math.sin(t*1.8),-.74,.74);
  rig.head.rotation.z+=n===1?.18*(1-come):n===2?.22*activity:.043+lean*.17;
  rig.tail.rotation.z+=Math.sin(t*13)*stride*.53;
  if(n===0)rig.wings.forEach((wing,i)=>wing.rotation.z+=(i?1:-1)*activity*.63);
  basket.visible=step===1&&n===3;
  ball.visible=step===1&&n===0;
  if(basket.visible)basket.position.set(-1.08,.028,.74);
  if(ball.visible){
   ball.position.set(-1.5+.74*activity,.214+.13*activity,.92);ball.rotation.z=-4*activity
  }
  for(let i=0;i<foods.length;i++){
   const f=foods[i];f.visible=step===2&&i===a.food;
   if(!f.visible)continue;
   f.position.set(0,rig.bird?.198:-.19,rig.bird?.63:.77);
   rig.head.localToWorld(f.position);
   f.rotation.z=1.06+chew*.67;f.scale.setScalar((rig.bird?1.09:1.19)*clamp(1-elapsed/2.25,.3,1))
  }
  for(let j=0;j<heart.length;j++){
   const g=heart[j],u=calm?.43:(t-a.burst-j*.052)/1.29;
   g.visible=step>0&&!a.failed&&u>=0&&u<1;
   if(g.visible){
    const s=(j%2?1:-1);
    g.position.set(rig.root.position.x+s*(.92+j*.066+u*.31),1.05+u*.96+j*.078,1.14);
    g.scale.setScalar((1-u)*1.37)
   }
  }
 }
 function tick(dt){
  const a=current;if(!a)return false;
  if(!a.pad.isConnected||!panel.open){stop();return false}
  const calm=quietMotion.matches;
  a.t+=dt;a.draw+=dt;
  const fit=a.w!==innerWidth||a.h!==innerHeight||a.calm!==calm||a.draw>=1;
  if(!fit&&(calm||a.draw<1/30))return true;
  const {scene,cam}=stage.yard;
  if(fit){
   const b=a.pad.getBoundingClientRect(),s=Math.max(1,Math.min(b.width/4.28,b.height/2.89)),cx=b.left+b.width/2,cy=b.top+b.height/2;
   a.w=innerWidth;a.h=innerHeight;a.calm=calm;
   Object.assign(cam,{left:-cx/s,right:(a.w-cx)/s,top:cy/s,bottom:(cy-a.h)/s});
   cam.updateProjectionMatrix()
  }
  a.draw=0;pose(a,calm);valleyWorks.draw(scene,cam);return true
 }
 return {trained,link,tick,greet}
})();
