'use strict';
// Postcards are made entirely inside the game. A saved card is a small still,
// its date and its pose. No camera permission, upload or outside photo library.
const postcards=(()=>{
 const cards=[
  {id:'berry',title:'Garden picnic',place:'The garden',x:-5.46,z:5.48,angle:.27,print:'picnic',
   clue:'Wear a little picnic blanket to the vegetable beds.'},
  {id:'frog',title:'Fins and friends',place:'Lily Lake',x:-68,z:-19.52,angle:-.29,print:'trout',
   clue:'Bring the river fish to meet the frogs at Lily Lake.'},
  {id:'hummer',title:'Into the mist',place:'Fern Falls',x:-21.67,z:-30.44,angle:.22,print:'pine',
   clue:'Take a piece of the forest to the waterfall.'},
  {id:'orca',title:'Out to sea',place:'Pearl Pier',x:-18,z:60.12,angle:pi-.22,print:'shell',
   clue:'Show the orcas what you found on the beach.'}
 ];
 const poses=['Wave','Jump','Cheer'];
 const print=q=>textiles.design(q.print),reward=q=>textiles.design(q.id);
 const owned=q=>textiles.owned(reward(q)),done=()=>cards.filter(owned).length;
 const wearing=q=>textiles.owned(print(q))&&farm.look.print===q.print;
 const allowed=q=>owned(q)||wearing(q);
 const cloth=()=>textiles.design(farm.look.print)||textiles.design('plain');
 const here=q=>!room&&!voyage&&!greenroads.driving&&!riding&&dist(pos,q)<1.21;
 const stored=q=>farm.postcards?.[q.id];
 function link(quests){
  option('atlas','Postcard trail',done()+' of 4 pictures · Win five more prints',()=>list(quests))
 }
 function match(d){
  const q=cards.find(c=>c.print===d.id&&!owned(c));
  if(q)option('atlas',q.title,'Postcard quest · '+q.place,()=>page(q));
  else if(d.card)back()
 }
 function heading(name){
  dialog(name,'atlas','wardrobe fabricBook')
 }
 function message(msg){
  if(msg)wardrobeElement(content,'fittingStatus',msg).setAttribute('role','status')
 }
 function list(quests=()=>textiles.open(3)){
  heading('Postcard trail');
  simpleUI.returnTo(quests);
  note('Dress up, walk to a view and strike a pose. Each picture wins a print. Collect all four to wear the Northern lights!');
  for(const q of cards){
   const hint=owned(q)?'✓ '+reward(q).name+' · Day '+farm.patternBook[q.id]:
    (wearing(q)?'Ready to pose':textiles.owned(print(q))?'Wear '+print(q).name:'Find '+print(q).name);
   const b=option('hat',q.title,hint+' · '+q.place,()=>page(q,'',false,()=>list(quests)));
   b.replaceChild(textiles.swatch(b,reward(q)),b.firstChild)
  }
  if(done()===4)bonus();
  option('spool','All clothing quests','Sewing Circle and postcards',quests)
 }
 function bonus(){
  option('star','Northern lights','Your prize for all four pictures',()=>textiles.preview(textiles.design('aurora'),3))
 }
 function back(trail=list){option('atlas','Postcard trail',done()+' of 4 pictures',trail)}
 function page(q,msg='',retake=false,trail=list){
  const d=print(q),won=owned(q),shot=stored(q);
  heading(q.title);message(msg);
  simpleUI.returnTo(retake?()=>page(q,'',false,trail):trail);
  if(won&&!retake){
   const outfit=textiles.design(shot?.print)||d;
   const caption=outfit.name+' · '+(poses[shot?.pose]||poses[0])+(shot?.pup?' with puppy':'');
   if(typeof shot?.pic==='string'&&shot.pic.length<=24000&&/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(shot.pic)){
    const photo=wardrobeElement(content,'postPhoto','','img');
    photo.alt=q.place+' · '+caption;photo.src=shot.pic;
    keepsake(photo,q.place,shot.day||farm.patternBook[q.id],caption)
   }
   note(q.place+' · Day '+(shot?.day||farm.patternBook[q.id])+' · '+caption);
   option('hat','Try '+reward(q).name,'Your postcard prize',()=>textiles.preview(reward(q),3,'',undefined,dressPanel,()=>page(q,'',false,trail)));
   if(done()===4)bonus();
   option('atlas','Take another picture','Keep the old one until you choose Replace',()=>page(q,'',true,trail))
  }else{
   const label=wardrobeElement(content,'fabricLabel');textiles.swatch(label,d);
   const info=wardrobeElement(label,'');wardrobeElement(info,'',d.name,'strong');wardrobeElement(info,'',q.place,'small');
   note(q.clue);
   const go=()=>{
    if(here(q))return studio(q,trail);
    if(voyage)endVoyage();closePanel();if(room)leaveRoom();greenroads.onFoot();dismount();
    travel({x:q.x,z:q.z,postcard:q.id},true)
   };
   if(won&&!wearing(q))option('hat','Use my outfit',cloth().name+' · '+(here(q)?'Choose a pose':'Walk to '+q.place),go);
   if(!textiles.owned(d)){
    option('spool','Find '+d.name,d.place+' · Solve the spool riddle',()=>textiles.walkTo(d));
    note('After the riddle, tap '+q.title+' to come back here.')
   }else if(!wearing(q)){
    estate.pay('hat','Wear '+d.name,0,'Change your print for free',()=>{
     farm.look.print=d.id;return 'Ready for '+q.place+'!'
    },m=>{if(canSave){changeLook();dirty=true}page(q,m,retake,trail)})
   }else{
    option('compass',here(q)?'Choose a pose':'Walk to '+q.place,'Wearing '+d.name+' ✓',go)
   }
   if(!won)note('Prize · '+reward(q).name)
  }
  back(trail)
 }
 function arrive(stop){
  const q=cards.find(c=>c.id===stop.postcard);
  if(!q)return;
  if(!here(q)||!allowed(q))return page(q,'Check the path and try again.',true);
  studio(q)
 }
 // Render an isolated pose from the real landscape, then restore every
 // shared transform before the normal game frame. Only runs on demand.
 function expose(q,index,pic,pup){
  const actor=farmer(farm.look),angle=q.angle,alt=ground(pos.x,pos.z);
  const lens=new T.PerspectiveCamera(39,1.5,.05,148);
  const oldSky=sky.position.clone(),oldViewport=renderer.getViewport(new T.Vector4());
  const hidden=[hero.root,dog.root,pawShade,targetRing],visible=hidden.map(o=>o.visible);
  let companion,shadow;
  try{
   if(pup){
    // Use the existing meshes and cloth with independent transforms.
    dog.dress();
    companion=dog.biscuit.root.clone();shadow=pawShade.clone();
    const dx=1.09*Math.cos(angle),dz=-1.09*Math.sin(angle);
    companion.position.set(pos.x+dx,alt+(index===1?.31:0),pos.z+dz);
    // A cloned turn past 90° can encode the same heading with flipped X/Z.
    // Set all three axes so the puppy always faces the postcard camera.
    companion.rotation.set(0,angle+(index===2?-.97:-.32),0);
    companion.scale.setScalar(1.16);
    shadow.position.set(pos.x+dx,alt+.028,pos.z+dz);
    companion.visible=shadow.visible=true;scene.add(companion,shadow)
   }
   hidden.forEach(o=>o.visible=false);
   const jump=index===1;
   actor.animate(.35,1.39,0,false,{portrait:true,wave:index===0?1:0,air:jump?1:0});
   if(index===2){
    for(const {a,elbow,s} of actor.arms){a.rotation.z=1.97*s;elbow.rotation.z=.46*s}
    actor.head.rotation.z=-.14
   }
   actor.root.position.set(pos.x,alt+(jump?.38:0),pos.z);actor.root.rotation.y=angle-.136;
   scene.add(actor.root);
   lens.position.set(pos.x+Math.sin(angle)*4.43,alt+2.01,pos.z+Math.cos(angle)*4.43);
   lens.lookAt(pos.x+.69*Math.cos(angle),alt+1.27+(jump?.135:0),pos.z-.69*Math.sin(angle));
   sky.position.copy(lens.position);
   const ratio=renderer.getPixelRatio(),w=Math.min(900,canvas.width,canvas.height*1.5),h=w/1.5;
   renderer.setViewport(0,0,w/ratio,h/ratio);renderer.render(scene,lens);
   const ctx=pic.getContext('2d');ctx.imageSmoothingQuality='high';
   ctx.drawImage(canvas,0,canvas.height-h,w,h,0,0,pic.width,pic.height)
  }finally{
   companion?.removeFromParent();shadow?.removeFromParent();
   retireFarmer(actor.root);sky.position.copy(oldSky);
   hidden.forEach((o,i)=>o.visible=visible[i]);
   renderer.setViewport(oldViewport);dirty=true
  }
 }
 function compress(pic){
  const small=document.createElement('canvas');
  for(const w of [420,324,240]){
   small.width=w;small.height=w/1.5;
   small.getContext('2d').drawImage(pic,0,0,w,w/1.5);
   let url=small.toDataURL('image/webp',.76);
   if(!url.startsWith('data:image/webp;'))url=small.toDataURL('image/jpeg',.68);
   if(url.length<=24000&&url.startsWith('data:image/'))return url
  }
  return null
 }
 function studio(q,trail=list){
  heading(q.title);
  simpleUI.returnTo(()=>page(q,'',false,trail));
  const pic=wardrobeElement(content,'postPhoto','','canvas');pic.width=660;pic.height=440;
  pic.setAttribute('role','img');
  const bar=wardrobeElement(content,'wearTabs'),status=wardrobeElement(content,'fittingStatus','Getting ready…');
  status.setAttribute('role','status');
  let pose=0,ready=false,pup=!!stored(q)?.pup&&!farm.pals.dog.stay;
  function poseFor(index){
   if(!pic.isConnected||!here(q)||!allowed(q))return;
   ready=false;pose=index;
   Array.from(bar.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===pose));
   pic.setAttribute('aria-label',poses[pose]+' at '+q.place+' in '+cloth().name+(pup?' with puppy':''));
   expose(q,pose,pic,pup);ready=true;status.textContent=q.place+' · '+cloth().name+(pup?' · '+farm.pals.dog.name:'')
  }
  poses.forEach((name,i)=>{const b=wardrobeElement(bar,'',name,'button');b.onclick=()=>poseFor(i)});
  // Let arrival finish updating district visibility, the player shadow and sky.
  requestAnimationFrame(()=>{if(!ready)poseFor(0)});
  const retake=owned(q);
  if(!farm.pals.dog.stay){
   const toggle=option('dog','Include puppy','',()=>{
    pup=!pup;sync();poseFor(pose)
   });
   function sync(){
    toggle.setAttribute('aria-pressed',String(pup));
    toggle.querySelector('span').textContent='Include puppy · '+(pup?'Yes':'No')
   }
   sync()
  }else note('Want a picture together? Choose Follow me on your puppy’s page first.');
  let kept=false;
  estate.pay('atlas',retake?'Replace picture':'Keep picture',0,retake?'Replace this postcard only':'Win '+reward(q).name,()=>{
   kept=false;
   if(!ready||!here(q)||!allowed(q))return 'Choose a pose first.';
   const photo=compress(pic);
   if(!photo)return 'Picture too large. Try another pose.';
   if(!farm.postcards||typeof farm.postcards!=='object'||Array.isArray(farm.postcards))farm.postcards={};
   if(JSON.stringify(farm).length-(stored(q)?.pic?.length||0)+photo.length>2499000)return 'Free space in your farm save first.';
   farm.postcards[q.id]={day:farm.day,pose,pic:photo,pup,print:cloth().id};
   if(!owned(q))textiles.learn(reward(q));
   const last=done()===4&&!textiles.owned(textiles.design('aurora'));
   if(last)textiles.learn(textiles.design('aurora'));
   kept=true;
   return retake?'New picture saved!':reward(q).name+' unlocked!'+(last?' You also won Northern lights!':'')
  },m=>{
   if(!canSave||!kept){status.textContent=m;return}
   if(!retake)celebrate(pos,2.5,'star');
   page(q,m,false,trail)
  });
  note('Only your game is in the picture. Keep it here or download a copy after saving.');
  back()
 }
 // Draw a small, local print only when requested. The button uses a decoded
 // in-game picture and never needs a camera, an upload or a second saved copy.
 function keepsake(img,title,day,caption){
  const button=option('atlas','Download postcard','Save a picture to this device',()=>{
   if(!img.isConnected||!img.complete||!img.naturalWidth)return;
   const c=document.createElement('canvas');c.width=720;c.height=586;
   const g=c.getContext('2d');
   g.fillStyle='#fff6db';g.fillRect(0,0,720,586);
   g.lineWidth=5;
   for(let i=0;i<2;i++){
    g.lineDashOffset=i*24;g.setLineDash([12,36]);g.strokeStyle=i?'#d95339':'#188677';
    g.strokeRect(8,8,704,570)
   }
   g.setLineDash([]);g.imageSmoothingQuality='high';
   g.fillStyle='#24524d';g.fillRect(26,26,668,448);g.drawImage(img,30,30,660,440);
   g.fillStyle='#17564b';g.font='bold 34px Georgia, serif';g.fillText(title,31,518,436);
   g.fillStyle='#844127';g.font='bold 21px Trebuchet MS, sans-serif';g.fillText(caption,32,551,405);
   g.textAlign='right';g.fillStyle='#17564b';g.fillText('Pennybrook Farm 3D',687,518,220);
   g.fillStyle='#844127';g.fillText(dateOf(day)+' · Day '+day,687,551,221);
   const link=document.createElement('a');link.href=c.toDataURL('image/png');
   link.download='Pennybrook-'+title.replace(/[^a-zA-Z0-9]+/g,'-')+'-Day-'+day+'.png';
   content.append(link);link.click();link.remove()
  });
  button.disabled=true;
  const enable=()=>{button.disabled=!img.naturalWidth};
  if(img.complete)enable();else img.addEventListener('load',enable,{once:true})
 }
 return {link,arrive,match,compress,keepsake}
})();
