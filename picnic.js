'use strict';
// A small ending to the five neighbour outings. Keep the participants in
// their ordinary routines and pose a group only for the local photograph.
const picnic=(()=>{
 const data=farm.rambles.picnic??={};
 const pockets=[
  {map:'rest',x:-99,z:-4.44,name:'Woodland shelter',label:'Picnic snacks',art:'basket',pal:3,
   hint:'Rosie left our snacks by the red roof beyond the pines.',
   order:[4,0,3],items:[['apple','Apple'],['rock','Stone'],['fish','Fish'],['honeyJar','Honey'],['carrot','Carrot'],['milk','Milk']],
   riddles:['I am orange with a green top. Clover loves to crunch me.','I grow on a tree. I have a core instead of a stone.','Busy bees made me. A little goes a long way!']},
  {map:'cove',x:-45,z:38,name:'West Cove',label:'Party supplies',art:'shell',pal:2,
   hint:'Hazel left our party box by the palms at the west end of Shell Beach.',
   order:[2,5,1],items:[['fish','Fish'],['shell','Shell'],['flower','Flower'],['wood','Log'],['apple','Apple'],['rope','Rope']],
   riddles:['I have petals. I belong in a vase on our table.','Tie the two ends of me to hang up the flags.','I washed up on the sand. Hold me to your ear to hear waves!']},
  {map:'garden',x:47.55,z:5.55,name:'Garden pavilion',label:'Friends together',art:'atlas'}
 ];
 const names=['Wave','Cheer','Jump'];
 const back=()=>adventures.show('friends');
 const packed=i=>Math.min(3,Math.max(0,Math.floor(Number(data[i])||0)));
 const ready=()=>packed(0)===3&&packed(1)===3;
 const won=()=>adventures.open()&&villagers.every((_,i)=>farm.rambles.pins[i]);
 const available=i=>won()&&(i===2?ready():packed(i)<3);
 const here=i=>!room&&!voyage&&available(i)&&nearby(pockets[i].stop);
 const saved=()=>names[data.card?.pose]&&typeof data.card?.pic==='string'&&data.card.pic.length<=24000&&/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(data.card.pic)?data.card:null;
 function link(exit=back){
  if(!won())return;
  option('basket','Pennybrook picnic',saved()?'Your group photo':ready()?'Take a picture with all five friends!':packed(0)+packed(1)+' / 6 packed · Find two lost baskets',()=>album(exit))
 }
 function album(exit=back,msg=''){
  if(!won())return;
  dialog('Pennybrook picnic','basket','picturePage rootsPage rambleBook');
  simpleUI.returnTo(exit);
  if(msg)note(msg);
  const card=saved();
  if(card){
   const img=wardrobeElement(content,'postPhoto','','img');
   img.alt='Pennybrook picnic with your five neighbours';img.src=card.pic;
   note('Day '+card.day+' · '+names[card.pose]+' with Pip, Finn, Hazel, Rosie and Gus.');
   postcards.keepsake(img,'Pennybrook picnic',card.day,'Five trail pins · Six friends');
   option('atlas','Take another picture','Your photo stays until you choose Replace',()=>go(2))
  }else if(ready()){
   note('Both baskets are packed! Meet your five friends by the green roof on the east side of town.');
   option('atlas','Garden pavilion','Pose for a group photo',()=>go(2)).classList.add('rootsAction')
  }else{
   note('“Thanks for helping all five of us! Let’s have a picnic. Will you find our two baskets and pack them?” — Pip');
   for(const [i,p] of pockets.slice(0,2).entries()){
    if(packed(i)===3)note('✓ '+p.label+' packed!');
    else option(p.art,'Find '+p.name+' · '+packed(i)+'/3',p.hint,()=>go(i)).classList.add('rootsAction')
   }
   note('Everything you need is there. You keep all your own supplies.')
  }
  option('heart','My neighbours','Trail pins and jobs',back)
 }
 function go(i){
  if(!available(i)||doorMotion||requiredSleep)return;
  closePanel();if(room)leaveRoom();
  travel(pockets[i].stop,true)
 }
 function onMap(key){
  const i=pockets.findIndex(p=>p.map===key);
  return i>=0&&available(i)?()=>go(i):null
 }
 function visit(i,msg=''){
  if(!here(i))return album();
  if(i===2)return studio();
  const p=pockets[i],n=packed(i);
  dialog(p.label,p.art,'picturePage rootsPage rambleBook');
  simpleUI.returnTo(()=>album());
  const ask=wardrobeElement(content,'rootsWin',(n+1)+' / 3 · '+p.riddles[n]);
  ask.setAttribute('role','status');
  if(msg)note(msg);
  const tile=simpleUI.grid();
  for(const [j,[art,label]] of p.items.entries()){
   const used=p.order.slice(0,n).includes(j);
   const b=tile(art,(used?'✓ ':'')+label,()=>{
    if(!b.isConnected||!here(i)||packed(i)!==n)return;
    if(p.order[n]!==j){
     ask.textContent='Try again! '+p.riddles[n];return
    }
    data[i]=n+1;saveFarm();
    if(!canSave){
     data[i]=n;return visit(i,'Not saved. Check System → Backups & transfer.')
    }
    if(n<2)return visit(i,'✓ '+label+' packed!');
    p.model.visible=false;active=null;dirty=true;celebrate(p.stop,1.45,'star');
    sync();album(back,'“That’s everything. Thank you!” — '+who(p.pal))
   });
   b.disabled=used
  }
 }
 // A picnic hamper at each stop and bunting at the garden. These three
 // optional meshes have no collision and cost nothing until the pin set is full.
 function dressStop(p,i){
  const root=group(world,p.x,i===1?.05:.03,p.z);
  if(i===2){
   root.rotation.y=pi/2;
   for(const d of [-1,1]){
    tube(root,0xba6837,3.47*d,1.64,-1.07,.056,.082,3.4,8);
    gem(root,0xffcb59,3.47*d,3.39,-1.07,.23,.27,.23)
   }
   const posAt=k=>[-3.47+k*6.94/15,3.31-.45*Math.sin(k*pi/15),-1.07];
   for(let j=0;j<15;j++){
    const a=posAt(j),b=posAt(j+1);
    rod(root,0xf0d39f,a,b,.024,6);
    const poly=[a[0]+.025,a[1],a[2],b[0]-.025,b[1],b[2],(a[0]+b[0])/2,(a[1]+b[1])/2-.39,-1.035];
    shape(root,geometry(poly,[0,1,2,2,1,0]),[0xe43d38,0xffca3b,0x268d97,0xf48285,0x6da641][j%5],0,0,0)
   }
   for(let j=0;j<11;j++)for(let k=0;k<4;k++)box(root,(j+k)%2?0xfdf7de:0xe26159,(j-5)*.505,.016,.98+.497*k,.51,.034,.50)
  }else{
   root.rotation.y=i?.3:-.3;
   for(let k=0;k<5;k++)box(root,k%2?0xcc753d:0xf5b65f,0,.105+.092*k,0,.89+.035*k,.104,.604+.018*k);
   box(root,0x7c452d,0,.55,0,1.09,.083,.748);
   for(let d of [-1,1])rod(root,0x955122,[.36*d,.45,0],[.283*d,.941,0],.045);
   rod(root,0x955122,[-.283,.941,0],[.283,.941,0],.056);
   for(let j=0;j<5;j++)for(let k=0;k<3;k++)box(root,(j+k)%2?cream:i?0x1aa9a5:0xe9484f,(j-2)*.206,.604,k*.214-.214,.209,.046,.22);
   for(let j=0;j<5;j++){
    const r=group(root,0,1.414,0);r.rotation.z=j*tau/5;
    gem(r,0xffcb33,0,.102,0,.234,.349,.188,1)
   }
  }
  p.model=bake(root,false)
 }
 function build(){
  for(const [i,p] of pockets.entries()){
   p.stop=spot('picnic',p.x,p.z,1.94,i===2?2:1.42,i);
   p.stop.placeName=p.label
  }
  sync()
 }
 function sync(){
  for(const [i,p] of pockets.entries()){
   if(available(i)&&!p.model)dressStop(p,i);
   if(p.model)p.model.visible=available(i)
  }
 }
 // One still from the game camera. A local render restores the regular
 // farm frame even if the phone can't allocate a picture.
 function photograph(canvasOut,pose,puppy){
  const {x,z}=pockets[2],facing=pi/2;
  const staging=group(scene,x,.046,z);staging.rotation.y=facing;
  const groupShot=[],skyWas=sky.position.clone(),viewport=renderer.getViewport(new T.Vector4());
  const hidden=[hero.root,dog.root,footShade,pawShade,targetRing,...exterior.people.flatMap(p=>[p.a.root,p.shade])];
  const visible=hidden.map(o=>o.visible);
  try{
   hidden.forEach(o=>o.visible=false);
   // Stand the six friends in a gentle arc. The taller neighbours frame
   // the picture, leaving space at the front for a puppy.
   const order=[4,0,-1,1,2,3];
   for(const [j,id] of order.entries()){
    const player=id===-1;
    const actor=farmer(player?farm.look:{...villagers[id],npc:true,visitor:true});
    groupShot.push(actor.root);
    staging.add(actor.root);
    const side=(j-2.5)*1.065,near=player?.39:.16*Math.cos(side);
    actor.animate(.35,.93+.11*j,0,false,{portrait:true,wave:pose===0?1:0,air:pose===2?1:0});
    if(pose===1){
     for(const {a,elbow,s} of actor.arms){
      if(s*side<0&&!player)continue;
      a.rotation.z=2.15*s;elbow.rotation.z=.37*s
     }
     actor.head.rotation.z=side*.047
    }
    actor.root.position.set(side,pose===2?.36+.09*Math.sin(j*2):0,near);
    actor.root.rotation.set(0,-side*.11,0);
    contact(staging,side,near,1.33,.98)
   }
   if(pose===1){
    // Paper streamers in the still picture only. Their pattern does not
    // consume the random numbers used for fishing or farm rewards.
    const colours=[0xffbe22,0xf54460,0x1daea2,0xf68d32,0xed77bb,0x60b8ef];
    for(let j=0;j<55;j++){
     const xx=Math.sin(j*2.13)*3.52,yy=(j*.839)%3.54;
     if(yy<2.12&&Math.abs(xx)<3.04)continue;
     box(staging,colours[j%6],xx,yy,.27+j%4*.127,.048,.127,.027,j*1.47)
    }
   }
   if(puppy){
    dog.dress();
    const pet=dog.biscuit.root.clone();pet.visible=true;staging.add(pet);
    pet.position.set(.29,pose===2?.32:.04,1.23);pet.rotation.set(0,-.4,0);pet.scale.setScalar(1.07);
    contact(staging,.29,1.23,1.17,1)
   }
   const lens=new T.PerspectiveCamera(35,1.5,.05,170);
   lens.position.set(x+8.34,2.37,z);
   lens.lookAt(x,1.38,z);sky.position.copy(lens.position);
   const ratio=renderer.getPixelRatio(),w=Math.min(990,canvas.width,canvas.height*1.5),h=w/1.5;
   renderer.setViewport(0,0,w/ratio,h/ratio);renderer.render(scene,lens);
   const ctx=canvasOut.getContext('2d');ctx.imageSmoothingQuality='high';
   ctx.drawImage(canvas,0,canvas.height-h,w,h,0,0,canvasOut.width,canvasOut.height)
  }finally{
   staging.removeFromParent();for(const actor of groupShot)retireFarmer(actor);
   hidden.forEach((o,i)=>o.visible=visible[i]);sky.position.copy(skyWas);
   renderer.setViewport(viewport);dirty=true
  }
 }
 function studio(){
  if(!here(2))return album();
  dialog('Friends together','atlas','wardrobe fabricBook');
  const leave=()=>album();simpleUI.returnTo(leave);
  const pic=wardrobeElement(content,'postPhoto','','canvas');
  pic.width=720;pic.height=480;pic.setAttribute('role','img');
  const bar=wardrobeElement(content,'wearTabs'),status=wardrobeElement(content,'fittingStatus','Getting ready…');
  status.setAttribute('role','status');
  let pose=saved()?.pose||0,done=false,puppy=!farm.pals.dog.stay&&(saved()?.puppy??true),frame;
  const snap=i=>{
   done=false;pose=i;
   [...bar.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
   cancelAnimationFrame(frame);
   frame=requestAnimationFrame(()=>{
    if(!pic.isConnected||!here(2))return;
    try{
     photograph(pic,i,puppy);
     pic.setAttribute('aria-label','Your farmer and five friends at the garden pavilion · '+names[i]+(puppy?' with puppy':''));
     status.textContent='Pennybrook picnic · '+names[i];done=true
    }catch{
     status.textContent='Try another pose or a smaller display size.'
    }
   })
  };
  names.forEach((name,i)=>{const b=wardrobeElement(bar,'',name,'button');b.onclick=()=>snap(i)});
  if(!farm.pals.dog.stay){
   const toggle=option('dog','Include puppy','',()=>{puppy=!puppy;refresh();snap(pose)});
   function refresh(){
    toggle.setAttribute('aria-pressed',String(puppy));
    toggle.querySelector('span').textContent='Include puppy · '+(puppy?'Yes':'No')
   }
   refresh()
  }
  const retake=!!saved();
  let kept=false;
  estate.pay('atlas',retake?'Replace picture':'Keep picture',0,retake?'Replace the picnic photo only':'Save in your farm scrapbook',()=>{
   kept=false;
   if(!done||!here(2))return 'Choose a pose first.';
   const photo=postcards.compress(pic);
   if(!photo||JSON.stringify(farm).length-(saved()?.pic.length||0)+photo.length>2499000)return 'Not enough space. Your old pictures are safe.';
   data.card={pic:photo,pose,day:farm.day,puppy};kept=true
  },msg=>{
   if(!kept||!canSave){status.textContent=msg;return}
   celebrate(pos,2.3,'star');
   album(back,retake?'New picnic photo saved!':'“You’ve made a home here. Look at all the friends you’ve found!” — Grandma')
  });
  option('exit','Back to picnic','Leave without saving',leave);
  snap(pose)
 }
 return {link,build,sync,visit,onMap,available,won}
})();
