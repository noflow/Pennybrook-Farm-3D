'use strict';
// Grandma's return starts at the cottage. The camera uses the player's real
// house, sky, decorations, clothes and pet, including a moved farmhouse.
const homecoming=(()=>{
 const el=wardrobeElement;
 const ready=()=>chapter()===9&&farm.railway?.loops>0&&villagePost.finished();
 const memory=()=>farm.reunion?.day>0&&typeof farm.reunion.pic==='string'&&/^data:image\/(webp|jpeg);base64,/.test(farm.reunion.pic);
 const prize=()=>textiles.design('pinwheel');
 let grandma,stage;
 const visitor=()=>{
  if(!grandma){
   grandma=farmer({npc:true,name:'Grandma',shirt:2,hair:1,skin:farm.look.skin,hat:0xa9395f,style:1,specs:2});
   grandma.root.removeFromParent()
  }
  return grandma
 };
 function link(back){
  if(!(villagePost.finished()||farm.railway?.loops))return;
  option('heart','Grandma’s visit',memory()?'Family photo · Day '+farm.reunion.day:ready()?'Invite her home by train!':!villagePost.finished()?'Finish the pinwheel':'Finish Big wheels and a railway trip',()=>book(back))
 }
 function book(back=almanac,msg=''){
  stop();
  const again=()=>book(back),seen=memory();
  dialog('Grandma’s visit','heart','picturePage rootsPage');
  simpleUI.returnTo(back);
  if(msg)note(msg);
  if(seen){
   const pic=el(content,'showPhoto','','img');
   pic.alt='A visit from Grandma on day '+farm.reunion.day;
   pic.src=farm.reunion.pic;
   note('“I took the long way home. Your colours told me where to get off!” — Grandma');
   if(textiles.owned(prize()))option('hat','Home colours ✓','Try the print you made with your letters',()=>textiles.preview(prize(),0,'',undefined,again,again));
   postcards.keepsake(pic,'Welcome home',farm.reunion.day,'Grandma’s visit · '+['Garden','Puppy','Fishing'][farm.reunion.topic])
  }else{
   fieldBanner('heart','A letter for you','Love, Grandma');
   note('“My old train ticket fell out of the recipe book. If you get that little engine running, could you pick me up? I’ll know our cottage by the pinwheel.”')
  }
  if(ready()){
   option('railway',seen?'Invite her again':'Bring Grandma home','Walk to the cottage · No ticket needed',()=>{
    if(!ready()||!panel.open||requiredSleep||voyage||machinery.active)return;
    closePanel();if(room)leaveRoom();greenroads.onFoot();dismount();
    travel({x:homeSite.x+.216,z:homeSite.z+4.31,meetGran:again},true)
   })
  }else{
   if(!villagePost.finished())option('orders','Finish the pinwheel','Read the seven farm letters',()=>villagePost.letter(undefined,again));
   if(chapter()<9)option('tractor','Finish Big wheels','Keep building your farm',()=>growing.path());
   else if(!farm.railway?.loops)option('railway','Valley Railway','Finish the first four deliveries',()=>valleyRail.depot(again))
  }
  option('exit','Back','',back)
 }
 function arrive(back){
  if(!ready()||room||voyage||typeof back!=='function')return;
  if(dist(pos,homeSite)>6.7){tell('Move closer to the cottage','boot');return}
  valleyRail.welcome(back,visitor())
 }
 function atHome(back){
  if(!ready()||room||voyage)return;
  stop();
  const root=group(scene,homeSite.x,.03,homeSite.z+4.37);
  const gran=visitor(),me=valleyWorks.person();
  root.add(me.root,gran.root);
  me.root.position.set(-.717,0,0);gran.root.position.set(.709,0,0);
  me.root.rotation.set(0,.218,0);gran.root.rotation.set(0,-.183,0);gran.root.scale.setScalar(1.072);
  dog.dress();
  const pet=dog.root.clone();root.add(pet);pet.visible=true;
  pet.position.set(-.014,.01,.65);pet.rotation.set(0,-.24,0);pet.scale.setScalar(1.016);
  contact(root,-.717,0,1.31,1.14);contact(root,.709,0,1.33,1.146);
  const paw=contact(root,0,.65,1.14,.97);
  const hidden=[hero.root,dog.root,footShade,pawShade,targetRing,...exterior.people.flatMap(p=>[p.a.root,p.shade])];
  // The walking camera can leave the walls faded behind the farmer.
  const house=occluders.find(o=>o.building==='home');
  const a=stage={root,gran,me,pet,paw,back,day:farm.day,pose:0,topic:-1,t:0,draw:4,hidden,house,fade:house?.fade||0,cam:new T.PerspectiveCamera(42,1,.05,154)};
  dialog('Welcome home','heart','brushing showVisit welcomeVisit');simpleUI.returnTo(back);
  a.pad=el(content,'brushPad');a.pad.setAttribute('role','img');
  a.pad.setAttribute('aria-label','Grandma with you at your farmhouse.');
  const board=el(content,'showBar');a.info=el(board,'showText');a.info.setAttribute('role','status');
  a.choices=el(board,'showActions');show(a)
 }
 function stop(){
  if(!stage)return;
  const {gran,me,root,house,fade}=stage;
  if(house)setSceneryFade(house,fade);
  for(const actor of [gran,me])if(actor.root.parent===root)actor.root.removeFromParent();
  root.removeFromParent();stage=null;dirty=true
 }
 function show(a){
  const {info,topic,choices}=a;
  info.replaceChildren();choices.replaceChildren();a.draw=4;
  function card(title,sentence){el(info,'',title,'strong');el(info,'',sentence,'span')}
  function btn(name,go){
   const b=el(choices,'',name,'button');
   b.onclick=()=>{if(stage===a&&a.pad.isConnected&&b.isConnected&&panel.open&&a.day===farm.day&&!play.paused)go()}
  }
  const msg=i=>villagePost.answer(i);
  if(topic<0){
   card('Grandma','Our pinwheel is back! What should we see first?');
   for(const [i,name] of ['Garden','Puppy','Fishing'].entries())btn(name,()=>{a.topic=i;a.pose=i;show(a)})
  }else{
   const lines=[
    msg(0)?'Sweet corn! We’ll save the tallest stalk for the crows.':'Crunchy carrots! I still have your first letter in my seed tin.',
    msg(1)?'A pink cloud! Is that what puppies dream about?':'A red ball! Your pup has been waiting to play.',
    msg(2)?'That green river carried a paper boat all the way home.':'I see the blue lake on your pinwheel. Did Finn find the boat?'
   ];
   card('Grandma',lines[topic]);
   btn('Pose',()=>{a.pose=(a.pose+1)%3;show(a)});
   btn('Photo',()=>frame(a));
   btn('Stories',()=>{a.topic=-1;a.pose=0;show(a)})
  }
  choices.firstChild.focus({preventScroll:true})
 }
 function render(a,dt,photo=false){
  const {me,gran,cam,pet,paw,pose}=a;
  const calm=quietMotion.matches||photo,t=calm?0:a.t;
  const waving=pose===0;
  me.animate(dt,t,0,false,{wave:waving?1:0,portrait:photo,kneel:pose===1?.641:0});
  gran.animate(dt,t+1.53,0,false,{wave:waving?1:0,portrait:photo});
  if(pose===2)for(const actor of [me,gran]){
   const outer=actor===me?-1:1;
   for(const {a:arm,s,elbow} of actor.arms){
    if(s!==outer)continue;
    arm.rotation.z=2.195*s;elbow.rotation.x=-.389
   }
  }
  pet.visible=paw.visible=pose===1;
  const w=innerWidth,h=innerHeight,r=photo?1.5:w/h;
  const d=photo?7.65:Math.max(5.52,4.33/r,r>1.53?7.05:0);
  const offset=photo?0:a.offset;
  cam.clearViewOffset();cam.fov=photo?36:44;cam.aspect=r;
  if(!photo)cam.setViewOffset(w,h,0,offset,w,h);
  const x=homeSite.x,z=homeSite.z+4.37;
  cam.position.set(x,photo?1.96:1.62,z+d);
  cam.lookAt(x,photo?1.854:r>1.5?1.48:1.584,z);
  cam.updateProjectionMatrix();
  const prevSky=sky.position.clone(),vis=a.hidden.map(o=>o.visible);
  const house=a.house?.o,prior=house?.visible;
  if(a.house?.fade)setSceneryFade(a.house,0);
  try{
   a.hidden.forEach(o=>o.visible=false);
   sky.position.copy(cam.position);if(house)house.visible=true;
   renderer.render(scene,cam)
  }finally{
   if(house)house.visible=prior;
   a.hidden.forEach((o,i)=>o.visible=vis[i]);sky.position.copy(prevSky)
  }
 }
 function frame(a){
  const c=document.createElement('canvas');c.width=660;c.height=440;
  const old=renderer.getViewport(new T.Vector4());
  try{
   const w=Math.min(990,canvas.width,canvas.height*1.5),h=w/1.5,ratio=renderer.getPixelRatio();
   renderer.setViewport(0,0,w/ratio,h/ratio);
   render(a,.32,true);
   c.getContext('2d').drawImage(canvas,0,canvas.height-h,w,h,0,0,c.width,c.height)
  }finally{renderer.setViewport(old);stop()}
  const back=a.back,retake=()=>atHome(back),seen=memory();
  dialog('Our family photo','heart','picturePage rootsPage');
  simpleUI.returnTo(retake);
  const pic=el(content,'showPhoto','','img');pic.src=c.toDataURL('image/png');pic.alt='Your new picture with Grandma';
  const status=el(content,'rootsWin',seen?'Your previous picture stays until you replace it.':'Keep this photo to get a print in your pinwheel colours.');
  status.setAttribute('role','status');
  const keep=option('heart',seen?'Replace photo':'Keep photo',seen?'Save the new picture':'Open Grandma’s present',()=>{
   if(!keep.isConnected||!ready()||a.day!==farm.day)return;
   const image=postcards.compress(c);
   if(!image||JSON.stringify(farm).length-(farm.reunion?.pic?.length||0)+image.length>2499000){
    status.textContent='Not enough room for another photo. Your earlier pictures are safe.';return
   }
   estate.saveChange(()=>{
    farm.reunion={day:a.day,topic:a.topic,pose:a.pose,pic:image};
    if(!textiles.owned(prize()))textiles.learn(prize())
   });
   if(!canSave){status.textContent=estate.retry();return}
   back()
  });
  option('atlas','Retake','Try another story or pose',retake);
  postcards.keepsake(pic,'Welcome home',a.day,'Grandma’s visit');
  option('exit','Leave without saving','',back)
 }
 function tick(dt){
  const a=stage;if(!a)return false;
  if(!a.pad.isConnected||!panel.open){stop();return false}
  a.draw+=dt;a.t+=dt;
  if(a.w===innerWidth&&a.h===innerHeight&&a.draw<(quietMotion.matches?1:1/21))return true;
  const rect=a.pad.getBoundingClientRect();
  a.offset=(innerHeight-rect.height)/2-rect.top;a.w=innerWidth;a.h=innerHeight;
  render(a,Math.min(a.draw,.3));a.draw=0;return true
 }
 return {link,arrive,atHome,tick}
})();
