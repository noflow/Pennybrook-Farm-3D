'use strict';
// The pictures use the same species art and personal bests as the trophy
// album. Save just the species and trim. No extra photo in localStorage.
const fishFrames=(()=>{
 const styles=[
  ['Oak','#87452e','#f9c26e'],
  ['Fern','#204f3d','#aae679','Land a fish at The Reeds.','fish'],
  ['Waves','#214283','#86eafa','Catch a fish at Lily Lake.','trail3'],
  ['Bloom','#94345f','#ffd6ce','Land a fish at Lily Cove.','fish'],
  ['Shell','#3d5272','#ffb080','Bring in a catch from Pearl Pier.','pier'],
  ['Stars','#552c71','#ffe054','Land a three-star fish. Cast in green and hook quickly!','fish']
 ];
 const valid=id=>classic.ids.includes(id)&&Number.isFinite(farm.fishBest?.[id])&&farm.fishBest[id]>0;
 const catches=()=>classic.ids.filter(valid).sort((a,b)=>farm.fishBest[b]-farm.fishBest[a]);
 function earned(){
  const log=farm.rambles?.fish||{},d=waters.d,all=catches();
  const spot=i=>all.some(id=>d.bestTrips?.[id]?.spot===i||d.spotLengths?.[id]?.[i]>0);
  const goals=[log.river?.[2]||spot(2),log.lake,log.river?.[0]||spot(0),log.salt||[3,4,5].some(spot),log.stars||all.some(id=>d.bestTrips?.[id]?.stars===3)];
  return [true,...goals.map((yes,id)=>!!yes&&!!farm.friends[id])]
 }
 function saved(){
  const a=farm.fishFrame;
  if(!valid(a?.id)||!Number.isInteger(a.trim)||a.trim<0||a.trim>=styles.length)return null;
  return a
 }
 const atHome=()=>room?.id==='home'&&!!room.interior;
 const info=id=>classic.fishName(id)+' · '+farm.fishBest[id]+' cm';
 const frameName=i=>styles[i][0];
 const artSize=960;
 const render=new WeakMap();
 // Different species may finish decoding out of order.
 function paint(canvas,id,i,refresh){
  const src=valleyArt[id]?.[2],img=new Image(),caption=info(id);
  render.set(canvas,img);
  const c=canvas.getContext('2d');
  if(canvas.width!==artSize||canvas.height!==512){canvas.width=artSize;canvas.height=512}
  const [,dark,light]=styles[i];
  const dot=(x,y,w,h,ink,angle=0)=>{
   c.fillStyle=ink;c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.fill()
  };
  function stroke(ink,n,...pts){
   c.lineCap='round';c.beginPath();c.strokeStyle=ink;c.lineWidth=n;
   for(const p of pts)c.lineTo(...p);
   c.stroke()
  }
  function motif(x,y,j){
   c.save();c.translate(x,y);c.fillStyle=light;
   if(i===0){
    dot(0,0,7,7,light);stroke('#6e3b2a',3,[-3,3],[3,-3])
   }else if(i===1){
    dot(-6,0,5,12,light,-.85);dot(6,0,5,12,j%2?'#67b64c':'#f1d479',.85)
   }else if(i===2){
    stroke(light,6,[-14,3],[-7,-4],[0,3],[7,-4],[14,3])
   }else if(i===3){
    for(let a=0;a<5;a++){c.rotate(tau/5);dot(0,-8,4.6,5.7,light)}
    dot(0,0,5,5,'#ffca39')
   }else if(i===4){
    for(let a=-2;a<=2;a++){c.save();c.rotate(a*.49);dot(0,-2,4,12,a%2?'#fff5c2':light);c.restore()}
    dot(0,9,7,3,light)
   }else{
    c.beginPath();
    for(let j=0;j<10;j++){const a=pi*j/5,r=j%2?7:15;c.lineTo(r*Math.sin(a),-r*Math.cos(a))}c.fill()
   }
   c.restore()
  }
  c.fillStyle=dark;c.fillRect(0,0,960,512);
  for(let k=0;k<58;k++){
   c.strokeStyle='#ffefb41c';c.lineWidth=2;c.beginPath();
   c.moveTo(0,k*9);c.quadraticCurveTo(552,k*9+Math.sin(k)*29,960,k*9);c.stroke()
  }
  for(let k=0;k<=16;k++){
   motif(24+k*57,21,k);motif(24+k*57,491,k)
  }
  for(let k=1;k<9;k++){
   motif(22,21+k*52,k);motif(938,21+k*52,k)
  }
  c.fillStyle='#552d24';c.fillRect(37,37,886,438);
  c.fillStyle=light;c.fillRect(42,42,876,428);
  const sea=!!classic.fish[id].ocean,grad=c.createLinearGradient(0,49,0,415);
  grad.addColorStop(0,sea?'#79defa':'#a4f2ce');grad.addColorStop(1,sea?'#15518d':'#116b77');c.fillStyle=grad;
  c.fillRect(49,49,862,408);
  c.save();c.beginPath();c.rect(49,49,862,408);c.clip();
  for(const x of [91,406,742,828]){
   c.beginPath();c.moveTo(x,49);c.lineTo(x+95,49);c.lineTo(x-133,423);c.lineTo(x-276,423);c.fillStyle='#edffed30';c.fill()
  }
  for(const side of [-1,1]){
   for(let k=0;k<9;k++){
    const x=480+(419-k*19)*side,y=203+k*19;
    c.strokeStyle=k%2?'#148685':'#0c6470';c.lineWidth=12;c.beginPath();c.moveTo(x,417);c.quadraticCurveTo(x-20*side,y+21,x+10*side,y);c.stroke();
    for(const s of [-1,1])dot(x+s*8,y+12,9,25,k%2?'#59b687':'#168485',s*.51)
   }
   for(let k=0;k<12;k++){
    const x=480+side*(307+k*29%102),y=81+(k*49)%239;
    c.beginPath();c.arc(x,y,4+k%4*3,0,tau);c.strokeStyle='#eaffff92';c.lineWidth=3;c.stroke();dot(x-3,y-3,2,2,'#ddffff')
   }
  }
  c.restore();
  c.fillStyle='#123841';c.fillRect(49,389,862,74);c.fillStyle='#fff8d8';c.textAlign='center';c.textBaseline='middle';c.font='bold 51px Georgia,serif';c.fillText(caption,480,425,806);
  canvas.setAttribute('aria-label',caption+' · '+frameName(i)+' frame');delete canvas.dataset.fish;
  img.onload=()=>{
   if(render.get(canvas)!==img)return;
   const scale=Math.min(648/img.naturalWidth,314/img.naturalHeight);
   const w=img.naturalWidth*scale,h=img.naturalHeight*scale;
   c.save();c.shadowBlur=10;c.shadowOffsetY=8;c.shadowColor='#0c38596b';
   c.drawImage(img,480-w/2,217-h/2,w,h);c.restore();
   canvas.dataset.fish=id;
   refresh?.()
  };
  img.onerror=()=>{if(render.get(canvas)===img){canvas.dataset.fish='';refresh?.()}};
  img.src=src
 }
 // Keep one shared texture for the kitchen wall, even after changing the
 // picture, switching rooms, or returning with a new personal best.
 let wall,texture,key='';
 const y=3.49,z=-3.80,w=2.12;
 function mount(){
  if(!atHome())return;
  const a=saved();
  if(!a){if(wall)wall.visible=false;return}
  if(!wall){
   wall=group(room.root,0,y,z);wall.name='Fishing picture';
   box(wall,0x74422e,0,0,-.079,w+.044,w*512/960+.044,.145);
   texture=new T.CanvasTexture(document.createElement('canvas'));
   texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
   wall.add(new T.Mesh(new T.PlaneGeometry(w,w*512/960),new T.MeshBasicMaterial({map:texture})))
  }
  if(wall.parent!==room.root)room.root.add(wall);
  wall.visible=true;
  const current=[a.id,a.trim,farm.fishBest[a.id]].join('-');
  if(key===current)return;
  key=current;
  paint(texture.image,a.id,a.trim,()=>{texture.needsUpdate=true;dirty=true});
  texture.needsUpdate=true;dirty=true
 }
 function tap(x,yTap){
  if(!atHome()||!wall?.visible||!saved())return false;
  const c=project(0,y,z),r=project(w/2,y,z),t=project(0,y+.58,z);
  if(!c.visible||Math.abs(x-c.x)>Math.max(24,Math.abs(r.x-c.x)+3)||Math.abs(yTap-c.y)>Math.max(23,Math.abs(t.y-c.y)+3))return false;
  studio();return true
 }
 function link(id,back){
  if(voyage)return;
  const hung=saved(),choice=id||hung?.id||catches()[0];
  if(!valid(choice))return;
  option('fish',id?'Frame this catch':'Fish frames',id?'Try a picture for the farmhouse':(earned().filter(Boolean).length-1)+' / 5 neighbour designs · '+(hung?classic.fishName(hung.id)+' on display':'Show a personal best at home'),()=>studio(choice,hung?.trim??0,back))
 }
 function arrive(task){
  const [,id,trim]=task.split('.');
  studio(id,Number(trim))
 }
 function studio(id=saved()?.id,trim=saved()?.trim??0,back=()=>fishBook(),message=''){
  const ids=catches();
  if(!ids.includes(id)||!styles[trim])return back();
  dialog('Fish frames','fish','picturePage rootsPage fishGallery');
  simpleUI.returnTo(back);
  const a=saved(),hanging=a?.id===id&&a.trim===trim,unlocked=earned();
  const refresh=msg=>studio(id,trim,back,msg);
  if(message)wardrobeElement(content,'rootsWin',message).setAttribute('role','status');
  const pic=wardrobeElement(content,'catchPainting','','canvas');pic.setAttribute('role','img');
  const nav=wardrobeElement(content,'frameNav');
  function step(delta){
   const b=wardrobeElement(nav,'',delta<0?'‹':'›','button');
   b.setAttribute('aria-label',delta<0?'Previous catch':'Next catch');b.disabled=ids.length===1;
   b.onclick=()=>studio(ids[(ids.indexOf(id)+delta+ids.length)%ids.length],trim,back)
  }
  step(-1);wardrobeElement(nav,'',info(id),'strong').setAttribute('role','status');step(1);
  const grid=wardrobeElement(content,'frameTrims');
  for(let j=0;j<styles.length;j++){
   const b=wardrobeElement(grid,'','','button');
   b.style.setProperty('--rim',styles[j][1]);
   b.setAttribute('aria-pressed',String(j===trim));
   b.setAttribute('aria-label',frameName(j)+(unlocked[j]?' frame':' frame · Find out how to unlock'));
   b.innerHTML=icon(j?portraitKey(j-1):'home');
   wardrobeElement(b,'',frameName(j),'span');
   if(!unlocked[j])wardrobeElement(b,'','?','b');
   b.onclick=()=>studio(id,j,back)
  }
  let put;
  const home=()=>homeTrip('picture.'+id+'.'+trim);
  if(!unlocked[trim]){
   const friend=trim-1,met=!!farm.friends[friend],name=villagers[friend].name;
   option(portraitKey(friend),met?name+'’s challenge':'Meet '+name,met?styles[trim][3]:'Say hello to unlock the '+frameName(trim)+' challenge.',()=>met?adventures.trip(styles[trim][4]):visitNeighbour(friend)).classList.add('rootsAction');
   note('Preview only. Meet the neighbour and complete the catch to hang this design.')
  }else if(!atHome()){
   option('home',hanging?'See my picture':'Walk home to hang it',hanging?'Above the clock':'Decide when you get there',home).classList.add('rootsAction')
  }else if(hanging){
   option('home','Look at the wall','Above the clock in your kitchen',closePanel).classList.add('rootsAction');
   estate.pay('exit','Take it down',0,'Your records and designs stay safe',()=>{
    delete farm.fishFrame;return 'Your picture is safely put away.'
   },msg=>{if(canSave){mount();dirty=true}refresh(msg)})
  }else{
   put=estate.pay('fish',a?'Replace picture':'Hang my picture',0,a?'Swap the picture above the clock':'Free · Above the clock',()=>{
    farm.fishFrame={id,trim};return 'Your catch is on the wall!'
   },msg=>{if(canSave)mount();refresh(msg)});
   put.disabled=true;put.classList.add('rootsAction')
  }
  paint(pic,id,trim,()=>{
   if(!pic.isConnected)return;
   if(!pic.dataset.fish){note('The picture could not load. Try opening it again.');return}
   if(put)put.disabled=false
  });
  if(trim&&unlocked[trim])note('✓ '+villagers[trim-1].name+'’s '+frameName(trim)+' frame · '+styles[trim][3]);
  note('New personal bests update the picture. Keep, donate or sell your fish. Your picture stays!')
 }
 return {mount,tap,link,arrive}
})();
