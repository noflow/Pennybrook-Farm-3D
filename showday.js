'use strict';
// The parade is another way to play the breed championships. The animal's
// care and bond decide the result. Playing the routine never changes a score.
const breedShow=(()=>{
 const d=farmworks.d,el=wardrobeElement;
 const types=['hen','cow','sheep','duck','goat','jersey','pig'];
 const title=['Hen','Holstein','Sheep','Duck','Goat','Jersey','Pig'];
 const season=()=>Math.floor((farm.day-1)/7);
 const key=id=>season()+'-'+ranch.breed(id);
 const record=id=>d.shows?.[key(id)];
 const won=r=>r?.score>r?.rival;
 const valid=id=>ranch.ids().includes(id)&&ranch.adult(id);
 const champion=id=>farm.pals[id]?.championDay>0;
 const scores=id=>{
  const breed=ranch.breed(id),p=farm.pals[id],c=farmlife.condition(id);
  return {score:Math.round((c.health+c.food+c.clean)/4)+p.bond*2+new Set(p.traits).size*3,
   rival:80+(breed.length*7+seasonIndex()*5)%14}
 };
 function tip(id){
  const p=farmlife.condition(id);
  if(p.food<100)return 'Feed together to fill up.';
  if(p.clean<100)return 'Brush together to sparkle.';
  if(p.health<100)return 'Care overnight or call the vet.';
  if(farm.pals[id].bond<10)return 'Daily visits grow your friendship.';
  return 'Ready for the ring!'
 }
 function link(id,back){
  if(!valid(id)||chapter()<6)return;
  if(!champion(id)&&!barnBuddies.trained(id))return;
  option('star','Show day',champion(id)?'Champion · Take a picture':'Try a parade with your friend',()=>review(id,back))
 }
 const showBook=()=>farmlife.contest();
 function list(){
  for(const id of ranch.adults()){
   const p=farm.pals[id],r=scores(id),used=record(id);
   const label=p.name+' · '+ranch.kind(id).name;
   const sub=used!=null?'Entered · '+used+' points · Parade for fun':'Your score '+r.score+' · Rival '+r.rival;
   option(ranch.breed(id),label,sub,()=>review(id,showBook))
  }
  const n=new Set(d.awards.map(r=>r.breed)).size;
  option('star','Ribbon shelf',n+' / 7 breeds · '+d.awards.length+' wins',shelf)
 }
 function shelf(message=''){
  dialog('Ribbon shelf','star','farmBook eoPage');
  simpleUI.returnTo(showBook);
  if(message)note(message);
  const set=new Set(d.awards.map(r=>r.breed));
  note('Your best result for each breed. A win stays on your shelf even if the animal moves away.');
  const prize=textiles.design('rosette');
  if(textiles.owned(prize))option('hat','Show stars ✓','Try your rosette print',()=>textiles.preview(prize,0,'',undefined,shelf,shelf));
  else if(types.every(x=>set.has(x))){
   estate.pay('hat','Collect Show stars',0,'Seven breeds · Your own rosette print',()=>{textiles.learn(prize)},shelf)
  }else note(set.size+' / 7 breeds · Win with all seven for the Show stars print.');
  for(const [i,t] of types.entries()){
   const entries=d.awards.filter(r=>r.breed===t);
   const best=entries.sort((a,b)=>b.score-a.score)[0];
   const id=ranch.adults().find(k=>ranch.breed(k)===t);
   const label=best?best.name+' · '+best.score+' points · Day '+best.day:id?'Try the show':'Find an adult at Harvest Market';
   option(t,title[i]+(best?' · '+entries.length+' ★':''),label,()=>id?review(id,shelf):ranch.visit(),!id&&chapter()<7)
  }
  option('exit','Back to the show','',showBook)
 }
 function review(id,back,msg=''){
  if(!valid(id))return back();
  const p=farm.pals[id],r=scores(id),used=record(id),again=m=>review(id,back,m);
  dialog('Show day',ranch.breed(id),'farmBook eoPage');
  simpleUI.returnTo(back);
  fieldBanner(ranch.breed(id),p.name+' · '+ranch.kind(id).name,seasons[seasonIndex()]+' breed championships');
  if(msg)note(msg);
  note(used!=null?'This breed already entered this season with '+used+' points. Play again for fun.':
    r.score+' points · Beat '+r.rival+' for 90 coins. One entry for this breed this season. '+(won(r)?'You’re ahead!':tip(id)));
  option('boot','Walk the parade','Follow three clues with '+p.name+' · Free practice',()=>start(id,back));
  if(used==null)option('star','Review entry',won(r)?'Ready to win':'Your rival is ahead or tied',()=>confirm(id,back));
  option('heart','Care before the show',tip(id),()=>farmlife.visit(id,'',()=>again()));
  if(champion(id)){
   const visible=!p.hideRosette;
   option('star',visible?'Take off ribbon':'Wear ribbon','First win · Day '+p.championDay,()=>{
    estate.saveChange(()=>{p.hideRosette=visible});
    if(canSave)dirty=true;
    again(canSave?visible?'Ribbon stored.':'Ribbon on!':estate.retry())
   });
   option('atlas','Champion picture','Pose together · Save a postcard',()=>start(id,back,true))
  }
  option('star','Ribbon shelf','All seven breeds',shelf);
  option('exit','Back','',back)
 }
 function confirm(id,back){
  if(!valid(id)||record(id)!=null)return review(id,back);
  const stamp=key(id),p=farm.pals[id],r=scores(id),win=won(r);
  dialog('Enter the show','star','farmBook eoPage');
  const cancel=()=>review(id,back);simpleUI.returnTo(cancel);
  fieldBanner(ranch.breed(id),p.name+' · '+r.score+' points','Rival · '+r.rival+' points');
  note(win?'You’ll win a ribbon and 90 coins.':'You need '+(r.rival+1-r.score)+' more points to win. You can come back after more care.');
  note('One entry per breed this season. The parade is free to replay.');
  const enter=()=>{
   if(!btn.isConnected||!valid(id)||key(id)!==stamp||record(id)!=null||farm.pals[id]!==p||scores(id).score!==r.score)return;
   estate.saveChange(()=>{
    (d.shows??={})[stamp]=r.score;
    if(!win)return;
    farm.coins+=90;
    d.awards.push({day:farm.day,name:p.name,breed:ranch.breed(id),score:r.score,id});
    if(!champion(id))p.championDay=farm.day
   });
   if(!canSave)return review(id,back,estate.retry());
   dirty=true;start(id,back,true,win?'Champion! +90 coins':'Great effort! Try next season.')
  };
  if(!win)option('heart','More care','Keep this season’s entry',()=>farmlife.visit(id,'',cancel));
  const btn=option('star',win?'Enter and win':'Enter anyway',p.name+' · Use this season’s entry',enter);
  option('exit','Cancel','Keep my entry',cancel)
 }
 // One shared rosette mesh, following the head for every coat and breed.
 let badge;
 const badges=new WeakMap();
 function decorate(id,face,visible=champion(id)&&!farm.pals[id].hideRosette){
  if(!face)return;
  let mark=badges.get(face);
  if(!visible){if(mark)mark.visible=false;return}
  if(!mark){
   if(!badge){
    const g=group(null);
    for(const s of [-1,1])box(g,0x2950c1,s*.064,-.133,0,.109,.222,.028,.38*s);
    for(let i=0;i<10;i++){
     const petal=group(g);petal.rotation.z=i*tau/10;
     oval(petal,i%2?0x3a70f1:0x2b4db7,0,.104,.02,.104,.148,.053,7)
    }
    oval(g,0xffbd2c,0,0,.064,.211,.21,.058);oval(g,0xffed94,0,0,.091,.131,.13,.044);
    badge=bake(g,false)
   }
   mark=badge.clone();mark.name='Champion rosette';face.add(mark);badges.set(face,mark);
   const bird=['hen','duck'].includes(ranch.kind(id).family);
   if(bird){mark.scale.setScalar(.67);mark.position.set(-.236,.315,.333)}
   else mark.position.set(-.396,.311,.28);
   mark.rotation.y=-.41
  }
  mark.visible=true
 }
 let arena,active;
 function build(){
  const {scene,cam}=valleyWorks.world();
  const g=group(scene),wood=0x965532,skyBlue=0x178aa3,cream=0xffefc7,red=0xe7533c;
  const rng=brushSeed(12781);
  // One ring shared by the seven breeds and all seasons.
  box(g,0x94b95c,0,-.125,0,80,.25,66);
  oval(g,0xdeb37c,0,.008,0,14.8,.03,15,36);
  for(let k=0;k<240;k++){
   const a=tau*rng(),r=7*Math.sqrt(rng());
   oval(g,k%2?0xdfb687:0xd8ac76,r*Math.cos(a),.026+rng()*.006,r*Math.sin(a),.089+rng()*.38,.009,.08+rng()*.092)
  }
  for(let i=1;i<30;i++){
   const a=tau*i/30,x=8.11*Math.sin(a),z=8.11*Math.cos(a);
   const rail=group(g,x,0,z);rail.rotation.y=a;
   if(i!==29)for(const y of [.39,.94])box(rail,cream,.844,y,-.087,1.78,.175,.104).rotation.y=.105;
   box(rail,wood,0,.628,0,.22,1.29,.22);
   box(rail,cream,0,1.34,0,.247,.125,.247);
   oval(rail,i%2?red:skyBlue,0,1.493,0,.244);
   if(i%3!==1){
    const bush=group(g,7.41*Math.sin(a),0,7.41*Math.cos(a));
    for(let j=-2;j<=2;j++){
     const x=.43*rng()-.232,y=.31+rng()*.37,z=j*.14;
     gem(bush,j%2?0x2a714f:0x7ba943,x,y/2,z,.38,y,.45);
     oval(bush,[cream,0xffbc2f,0xf083a8][(j+i+6)%3],x,y,z,.183)
    }
   }
  }
  for(let i=-10;i<=10;i++){
   const z=-16+rng()*3;
   gem(g,0x70a175,i*2,-1,z,7,8+rng()*4,8,1);
   horizonPine(g,i*1.85,z+3,.55+rng()*.65,i);
   oval(g,0xfff7dd,i*2,3+rng()*2,z-4,4,1.53,2)
  }
  // Striped judging tent with audience benches either side.
  for(const s of [-1,1]){
   for(const x of [1.91,5.95]){
    const post=group(g,s*x,0,-5.6);
    box(post,wood,0,1.94,0,.18,3.88,.18);oval(post,0xffc339,0,3.98,0,.29)
   }
   for(let i=0;i<17;i++){
    const x=s*(2.09+i*.229),h=3.33+.36*((i-7)/10)**2;
    box(g,[red,cream,0xffbd2d,skyBlue][i%4],x,h,-5.4,.213,.338,.045,s*.1);
    if(i%4===1){
     const a=group(g,x,.021,-5.29);
     box(a,0xd69452,0,.43,0,.67,.15,.75);
     for(const b of [-1,1])box(a,wood,b*.235,.226,0,.105,.45,.62)
    }
   }
  }
  for(let i=0;i<10;i++){
   const x=(i-4.5)*.48,c=i%2?cream:red;
   box(g,c,x,3.61,-6.13,.486,.18,2.13).rotation.x=.14;
   oval(g,c,x,3.44,-5.13,.49,.466,.113)
  }
  box(g,0x28776e,0,.54,-4.76,3.88,1.12,.78);
  box(g,0xefbd74,0,1.17,-4.76,4.26,.162,1.06);
  for(let i=-1;i<2;i++){
   const rosette=group(g,i*1.16,.71,-4.32);
   for(let j=0;j<5;j++){
    const petal=group(rosette);petal.rotation.z=tau*j/5;
    tube(petal,0xffdb43,0,.134,0,.017,.111,.315,5)
   }
   oval(rosette,0xffeb8e,0,0,.038,.244)
  }
  bake(g,false);
  const flags=[];
  for(const s of [-1,1]){
   const x=2.34*s,z=-.86,k=group(scene,x,0,z),paint=s<0?skyBlue:red;
   for(const side of [-1,1]){
    if(side!==s&&s===1)continue;
    const px=side===s?1.79*side:2.34;
    box(k,paint,px,1.717,0,.193,3.44,.201);
    for(const y of [.28,1.07,1.92,2.73])box(k,cream,px,y,0,.211,.374,.217);
    box(k,wood,px,.14,0,.493,.281,.451)
   }
   box(k,paint,-.214*s,3.45,0,4.252,.363,.336);
   for(let n=-2;n<=2;n++)oval(k,cream,.728*n,3.53,.13,.174);
   oval(k,0xffd35d,0,3.38,.197,1.04,1.026,.21);
   if(s<0){
    for(let j=0;j<5;j++)oval(k,0xc7305f,.231*Math.sin(j*tau/5),3.38+.231*Math.cos(j*tau/5),.318,.249,.256,.08);
    oval(k,cream,0,3.38,.375,.262)
   }else{
    for(let j=0;j<3;j++){
     const c=group(k,0,3.38,.337);
     c.rotation.z=j*pi/3;
     box(c,skyBlue,0,0,0,.092,.742,.062)
    }
   }
   bake(k,false);flags.push(k)
  }
  const markers=[-1,1].map(s=>{
   const g=group(scene,s*2.34,.053,-.86);
   for(const r of [1.24,1.35])ring(g,0xffed80,0,0,0,r,.042).rotation.x=pi/2;
   return bake(g,false)
  });
  const shower=Array.from({length:19},(_,i)=>{
   const g=group(scene);
   for(let j=0;j<4;j++)box(g,[cream,0xe95e3a,0xffcd39,0x20b6b3][(i+j)%4],.209*Math.cos(i+j),j*.36,.12*Math.sin(i*7+j),.083,.168,.043,i+j*.4);
   return bake(g,false)
  });
  return {scene,cam,flags,markers,shower,personShade:contact(scene,0,0,1.6,1.16,.046),palShade:contact(scene,0,0,2.3,1.7,.045)}
 }
 function stop(){
  if(!active)return;
  const a=active;
  a.rig.root.removeFromParent();
  for(const model of [a.farmer,...a.judges])if(model.root.parent===arena.scene)model.root.removeFromParent();
  active=null;dirty=true
 }
 function start(id,back,pose=false,msg=''){
  if(!valid(id)||valleyWorks.active||play.paused||voyage)return;
  stop();arena??=build();
  const {scene}=arena,p=farm.pals[id],type=ranch.breed(id);
  const rig=herdArt.make(type,scene,id);
  const farmer=valleyWorks.person();scene.add(farmer.root);
  const judges=[0,1,2].map((k,i)=>{
   const person=valleyWorks.person(k);
   scene.add(person.root);person.root.position.set((i-1)*1.24,.077,-5.53);
   return person
  });
  const bird=rig.bird,large=ranch.kind(id).family==='cow';
  rig.root.scale.setScalar(bird?1.43:large?.91:type==='pig'?1.22:1);
  arena.palShade.scale.set(bird?1.55:2.29,bird?1.31:2.17,1);
  const s=seasonIndex();
  const route=(id.length+s+p.name.length)%2?1:-1;
  const a=active={farmer,judges,p,rig,id,back,stamp:farm.day,t:0,draw:1,begin:-9,route,
   side:route,turn:s%2===0?'Spin':'Bow',finish:route===1?'Wave':'Cheer',stage:pose?3:0,msg};
  dialog('Show day',type,'brushing showVisit');simpleUI.returnTo(()=>review(id,back));
  a.pad=el(content,'brushPad');a.pad.setAttribute('role','img');
  a.pad.setAttribute('aria-label',p.name+' with your farmer at the flower and snow gates');
  const board=el(content,'showBar');
  a.info=el(board,'showText');a.info.setAttribute('role','status');a.info.setAttribute('aria-atomic','true');
  a.choices=el(board,'showActions');
  next(a)
 }
 function button(a,txt,go){
  const b=el(a.choices,'',txt,'button');
  b.onclick=()=>{
   if(a!==active||!a.pad.isConnected||!b.isConnected||!panel.open||play.paused||farm.day!==a.stamp||a.busy)return;
   go()
  }
 }
 function next(a,error=''){
  const {p,id,stage,info}=a;
  info.replaceChildren();a.choices.replaceChildren();a.draw=1;
  const card=(title,words)=>{
   el(info,'',title,'strong');el(info,'',error||words,'span')
  };
  function pair(words,choices,want){
   card(p.name+' · '+(stage+1)+' / 3',words);
   for(const name of choices)button(a,name,()=>{
    if(name!==want)return next(a,'Try “'+want+'”.');
    a.begin=a.t;a.busy=stage===0?2.21:1.59;
    a.choices.querySelectorAll('button').forEach(b=>b.disabled=true);
    info.lastChild.textContent=stage===0?'Follow me!':stage===1?'Nice trick!':'Take a bow!'
   })
  }
  if(stage===0)pair('Walk under the '+(a.side<0?'flower.':'snowflake.'),['Flower · Left','Snow · Right'],a.side<0?'Flower · Left':'Snow · Right');
  else if(stage===1)pair(a.turn==='Spin'?'Turn all the way around.':'Dip your heads together.',['Spin','Bow'],a.turn);
  else if(stage===2)pair(a.finish==='Wave'?'Say hello with one hand.':'Raise both hands!',['Wave','Cheer'],a.finish);
  else{
   const r=scores(id),used=record(id)!=null;
   card(a.msg||'Brilliant parade!',used?'Entry saved · Replay for fun':'Score '+r.score+' · Rival '+r.rival+' · Practice only');
   if(!used)button(a,'Review entry',()=>confirm(id,a.back));
   button(a,'Photo',()=>photo(a));
   button(a,'Done',()=>review(id,a.back))
  }
  a.choices.firstChild?.focus({preventScroll:true})
 }
 function pose(a,dt,photo=false){
  const {rig,farmer:f,stage:k,busy,side}=a,{personShade,flags,markers,palShade,shower}=arena;
  const calm=quietMotion.matches||photo,t=calm?0:a.t;
  const elapsed=a.t-a.begin,u=busy?clamp(elapsed/busy,0,1):0;
  const smooth=u*u*(3-2*u),lift=busy?Math.sin(u*pi):0;
  const walk=k===0?smooth:1;
  const march=k===0?lift:0;
  const finish=k===2?smooth:k===3?1:0;
  const dx=k===0?side*2.34*(1-(1-clamp(walk*2.86,0,1))**2):side*2.34*(1-finish);
  const z=-3.09+walk*4.71+finish*2.49;
  const speed=march+Number(k===2)*lift;
  const bow=k===1&&a.turn==='Bow'?lift:0;
  const spin=k===1&&a.turn==='Spin'?tau*smooth:0;
  const hello=k===3?1:k===2?lift:0;
  flags.forEach((g,i)=>{g.visible=k<2;markers[i].visible=k===0&&side===(i?1:-1)});
  const turn=k===0?side*march*1.23*(1-clamp(walk*3.1,0,1)):k===2?-side*lift*.795:0;
  f.root.position.set(dx-.81,.039,z);
  f.root.rotation.y=spin+turn+.086;
  f.animate(dt,t,speed*2.65,false,{wave:a.finish==='Wave'?hello:0,dip:bow*.89,portrait:photo});
  if(hello&&a.finish==='Cheer'){
   for(const {a:arm,s,elbow} of f.arms){arm.rotation.z=s*(.1+2.09*hello);elbow.rotation.x=-.37*hello}
  }
  personShade.position.set(dx-.81,.051,z);
  rig.root.position.set(dx+.79,.04+(calm?0:Math.abs(Math.sin(u*14))*speed*.048),z-.069);
  rig.root.rotation.y=turn-.372-spin;
  palShade.position.set(dx+.79,.045,z-.069);
  herdArt.animate(rig,t,u*15,speed,.11+bow*.91);
  rig.head.rotation.y=.4+.095*Math.sin(t*2.6);rig.head.rotation.z+=hello*.17;
  if(hello)rig.wings.forEach((o,i)=>o.rotation.z=(i?1:-1)*(.34+.61*hello));
  a.judges.forEach((j,i)=>{
   j.root.rotation.y=Math.atan2(dx-j.root.position.x,z+5.53);
   j.animate(dt,t+i,0,false,{wave:k===3?1:k===1&&i===2?.81:0})
  });
  for(const [i,piece] of shower.entries()){
   const y=(a.t-a.begin-1.49)/2.27;
   piece.visible=!calm&&k===3&&y>=0&&y<1;
   if(!piece.visible)continue;
   piece.position.set(Math.sin(i*2.48)*(1.83+.31*Math.cos(t+i)),3.84-y*5.33,z+Math.cos(i*3.67));
   piece.rotation.y=t+i;piece.rotation.z=t*2.16;piece.scale.setScalar(1-y)
  }
  return [dx,z]
 }
 function position(a,x,z,picture=false){
  const {cam}=arena;
  const r=picture?1.5:innerWidth/innerHeight,portrait=r<.93,walk=a.stage===0;
  const frame=walk?10.8:5.19,zoom=picture?4.82:Math.max(frame/r*.793,walk?7.86:5.23);
  const lead=walk?0:x,cy=walk?1.74:1.04;
  cam.fov=51;cam.aspect=r;
  cam.position.set(lead,(walk?3.63:2.14)+(portrait?.081*zoom:0),(walk?-.09:z)+zoom);
  cam.lookAt(lead,picture?1.19:cy-(portrait?.21:.23),walk?-1.52:z);
  cam.updateProjectionMatrix()
 }
 function photo(a){
  const {scene,cam}=arena,{id,p}=a;
  const c=document.createElement('canvas');c.width=660;c.height=440;
  const prior=renderer.getViewport(new T.Vector4());
  try{
   const [x,z]=pose(a,.17,true);position(a,x,z,true);
   const w=Math.min(990,canvas.width,canvas.height*1.5),h=w/1.5,ratio=renderer.getPixelRatio();
   renderer.setViewport(0,0,w/ratio,h/ratio);valleyWorks.draw(scene,cam);
   c.getContext('2d').drawImage(canvas,0,canvas.height-h,w,h,0,0,660,440)
  }finally{renderer.setViewport(prior);dirty=true}
  const back=()=>review(id,a.back);
  dialog('Show picture',ranch.breed(id),'picturePage rootsPage');simpleUI.returnTo(back);
  const pic=el(content,'showPhoto','','img');
  pic.alt=p.name+' and your farmer in the show ring';pic.src=c.toDataURL('image/png');
  postcards.keepsake(pic,p.name,farm.day,(champion(id)?'Champion · ':'')+ranch.kind(id).name+' · Show day');
  option('star','Another pose','Wave or cheer',()=>{
   start(id,a.back,true);
   if(active)active.finish=a.finish==='Cheer'?'Wave':'Cheer'
  });
  option('exit','Done','Back to show day',back)
 }
 function tick(dt){
  const a=active;if(!a)return false;
  if(!a.pad.isConnected||!panel.open){stop();return false}
  const calm=quietMotion.matches;
  a.t+=dt;a.draw+=dt;
  if(a.busy&&(calm||a.t>=a.begin+a.busy)){
   a.busy=0;a.stage++;next(a)
  }
  if(a.w===innerWidth&&a.h===innerHeight&&a.calm===calm&&a.draw<(calm?1:1/(a.busy||a.t-a.begin<4?30:15)))return true;
  const [x,z]=pose(a,Math.min(a.draw,.13));
  a.draw=0;a.w=innerWidth;a.h=innerHeight;a.calm=calm;
  position(a,x,z);valleyWorks.draw(arena.scene,arena.cam);return true
 }
 return {link,list,decorate,tick}
})();
