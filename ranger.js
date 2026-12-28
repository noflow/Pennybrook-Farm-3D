'use strict';
// Pip uses the same animals and sighting dates as free exploration.
// A guided stop picks a real animal in the valley, never a random prize.
const ranger=(()=>{
 const clues=[
  'My back feet make me hop. Look for two long ears.',
  'I have hooves, tall ears and a little white tail.',
  'I paddle on the lake. Look for my wide bill.',
  'I have pointed ears and a bushy tail with a white tip.',
  'I watch from a branch. Look for two big round eyes.',
  'I search for berries on four big paws.',
  'My fluffy tail curves up over my back.',
  'Look for green skin and springy legs near the water.',
  'Find my red breast among the branches.',
  'My striped tail and dark mask give me away.'
 ];
 const order=[0,1,3,5,2,9,7,8,6,4];
 const first=()=>order.find(i=>!farm.sightings[i]);
 const journal=()=>wildJournal();
 const home=id=>wildNotes[id][3];
 const title=id=>wildNotes[id][1];
 const eligible=()=>adventures.open()&&(chapter()===9||!!farm.friends[0]);
 function link(){
  if(!eligible())return;
  option('pawPrint','Pip’s wildlife walks',sightCount()+' of 10 spotted · Find the next lookout',journal)
 }
 let chosen=null;
 function onTrail(i){
  if(!eligible())return;
  const requested=chosen!=null&&home(chosen)===i&&!farm.sightings[chosen];
  const id=requested?chosen:order.find(n=>home(n)===i&&!farm.sightings[n]);
  if(requested)chosen=null;
  if(id!==undefined)clue(id)
 }
 function clue(id){
  const i=home(id),seen=farm.discoveries.includes(i);
  const b=option('pawPrint',seen?'Look closer · '+title(id):'Find '+landmarks[i].title,clues[id],()=>seek(id));
  b.classList.add('rootsAction');b.dataset.seek=id
 }
 function badges(msg){
  if(msg)note(msg);
  const count=sightCount();
  if(!eligible()){
   if(adventures.open())option(portraitKey(0),'Meet Pip','Unlock wildlife walks and two new prints',()=>visitNeighbour(0));
   return
  }
  if(first()!==undefined)clue(first());
  else note('✓ All ten! You’re a Pennybrook wildlife ranger.');
  for(const [key,n] of [['bearhug',3],['owlet',10]])adventures.printGoal(key,count,n,msg=>wildJournal(msg))
 }
 // Prefer the named habitat. A felled perch or a player-built obstacle can
 // move a bird or block an animal loop. Fall back to another living group.
 function subject(id){
  if(nestRevision!==treeRevision)seatBirds();
  const base=id===5?{x:-55,z:3}:landmarks[home(id)];
  return animalsWild.filter(a=>a.id===id&&(a.mode!=='perch'||a.tree?.age===4))
   .sort((a,b)=>dist(a.home||a,base)-dist(b.home||b,base))[0]
 }
 function lookout(a){
  let x=a.x,z=a.z;
  if(a.legs?.length){
   // Aim for the middle of the path so the animal can keep moving.
   const xs=a.legs.map(l=>l.to.x),zs=a.legs.map(l=>l.to.z);
   x=(Math.min(...xs)+Math.max(...xs))/2;
   z=(Math.min(...zs)+Math.max(...zs))/2
  }
  for(let r=2.9;r<=7;r+=.52)for(let i=0;i<24;i++){
   const t=i*tau/24,u=x+Math.sin(t)*r,v=z+Math.cos(t)*r;
   if(valleyWalkable(u,v))return {x:u,z:v,watch:a}
  }
 }
 function seek(id){
  if(!eligible())return goTo('trail'+home(id));
  if(farm.sightings[id])return card(id);
  // Walk to the landmark once to earn the same stamp as free exploration.
  if(!farm.discoveries.includes(home(id))){
   chosen=id;return adventures.trip('trail'+home(id))
  }
  if(voyage)endVoyage();
  closePanel();if(room)leaveRoom();
  const a=subject(id),spot=a&&lookout(a);
  if(!spot)return wildJournal('No clear lookout today. Come back when the trees have grown.');
  if(dist(pos,a)<=7.4)return arrive(a);
  travel(spot,true);
  if(destination===spot)tell('Walking to the lookout','pawPrint')
 }
 function inReach(a){
  return eligible()&&!room&&!voyage&&animalsWild.includes(a)&&dist(pos,a)<=10.5&&
   (a.mode!=='perch'||a.tree?.age===4&&a.tree.model.visible)
 }
 function arrive(a,choices){
  if(!inReach(a))a=animalsWild.find(other=>other.id===a.id&&inReach(other));
  if(!a)return wildJournal('The animal moved away. Try the clue again.');
  const id=a.id;
  if(farm.sightings[id])return card(id);
  dialog('Who did you spot?','pawPrint','picturePage rootsPage wildPage');
  simpleUI.returnTo(journal);
  picture(id,a);
  const message=wardrobeElement(content,'wildHint',clues[id]);
  message.setAttribute('role','status');
  const options=choices||shuffledDeck([id,...shuffledDeck(order.filter(n=>n!==id)).slice(0,2)]);
  const group=wardrobeElement(content,'wildChoices');
  for(const n of options){
   const b=wardrobeElement(group,'','','button');
   b.innerHTML=icon('critter'+n);wardrobeElement(b,'',wildName(n),'span');
   b.dataset.animal=n;
   b.onclick=()=>{
    if(!b.isConnected||!panel.open||farm.sightings[id])return;
    if(n!==id){b.disabled=true;message.textContent='Try again! '+clues[id];return}
    if(!inReach(a))return wildJournal('Let’s find that lookout again.');
    if(!recordSighting(id)){
     message.textContent='Not saved. Check your storage, then try again.';return
    }
    card(id,true)
   }
  }
 }
 function card(id,fresh=false){
  if(!farm.sightings[id])return journal();
  dialog(wildName(id),'critter'+id,'picturePage rootsPage wildPage');
  simpleUI.returnTo(journal);
  picture(id);
  const text=(fresh?'✓ Spotted! +5 XP':'Seen on day '+farm.sightings[id])+' · '+sightCount()+' / 10';
  wardrobeElement(content,'rootsWin',text).setAttribute('role','status');
  note(wildNotes[id][2]);
  if(eligible()&&first()!==undefined)clue(first());
  option('pawPrint','Wildlife journal','See your sightings and collect prints',journal);
  option('compass','Visit '+landmarks[home(id)].title,'Return to the habitat',()=>adventures.trip('trail'+home(id)));
  option('compass','Back to the trail','',closePanel)
 }
 // Borrow the renderer once per turn of the field card. The cloned rig
 // shares the animal's existing geometry. No mini-scene runs behind the menu.
 function portrait(id,animal,turn){
  const obj=(animal?.rig||wildModels.get(id)).clone();
  const stage=new T.Scene(),pose=group(stage);
  pose.add(obj);pose.rotation.y=[.66,-1.3,2.14,-.22][turn];
  pose.rotation.x=.12;
  const box=new T.Box3().setFromObject(pose),size=box.getSize(new T.Vector3());
  const extent=Math.max(.25,size.y/1.6,size.x/2.48);
  const eye=new T.OrthographicCamera(-extent*1.6,extent*1.6,extent,-extent,.02,22);
  pose.position.copy(box.getCenter(new T.Vector3())).multiplyScalar(-1);
  eye.position.set(0,0,6);
  const key=new T.DirectionalLight(0xfff5dd,2.11);
  key.position.set(3,6,4);
  stage.add(key,new T.HemisphereLight(0xf8fcff,0xffe3bf,2.13));
  const w=640,h=400,out=document.createElement('canvas');
  out.width=w;out.height=h;
  const c=out.getContext('2d'),pixels=c.createImageData(w,h);
  const target=new T.WebGLRenderTarget(w,h,{colorSpace:T.SRGBColorSpace});
  const prev=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),contact=surface.contactMap.value;
  const buf=new Uint8Array(w*h*4);
  try{
   surface.contactMap.value=null;
   renderer.setRenderTarget(target);renderer.setClearAlpha(0);
   renderer.render(stage,eye);renderer.readRenderTargetPixels(target,0,0,w,h,buf)
  }finally{
   renderer.setRenderTarget(prev);renderer.setClearAlpha(alpha);
   surface.contactMap.value=contact;target.dispose()
  }
  let bottom=0;
  for(let y=0;y<h;y++){
   const start=(h-y-1)*w*4;
   pixels.data.set(buf.subarray(start,start+w*4),y*w*4);
   for(let i=start+3;i<start+w*4;i+=4)if(buf[i]){bottom=y;break}
  }
  if(bottom<20)return null;
  c.putImageData(pixels,0,0);
  return {out,bottom}
 }
 function paint(c,id,model){
  const season=seasonIndex(),winter=season===3,night=id===4||id==='stag',water=id===2||id===7,perch=id===4||id===8;
  const rand=brushSeed(id==='stag'?2310:1055+id),y=model.bottom;
  const dot=(color,x,y,rx,ry=rx,r=0)=>{
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,r,0,tau);c.fill()
  };
  const fill=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  const sky=c.createLinearGradient(0,0,0,265);
  sky.addColorStop(0,night?'#162c5b':'#80d3df');sky.addColorStop(1,night?'#9585a6':'#fff3ba');
  fill(sky,0,0,640,400);dot(night?'#ffedac':'#fff7d1',509,83,41);
  if(night)for(let i=0;i<34;i++)dot('#fff6d4',rand()*640,rand()*167,1+rand()*1.6);
  const hills=night?['#5d6381','#364763']:winter?['#aacdd6','#729eb3']:['#92bf99','#74a575'];
  for(let i=0;i<9;i++)dot(hills[+(i>4)],(i%5)*176,272+rand()*50,173,119+rand()*58);
  const leaf=night?'#193b47':['#418258','#286447','#ba562b','#528484'][season];
  for(let i=0;i<17;i++){
   const x=i*41+rand()*20,s=(.32+.68*Math.abs(x-320)/320)*(.65+rand()*.52);
   fill('#70543d',x-6*s,285-91*s,12*s,110*s);
   for(let j=0;j<3;j++)dot(leaf,x,270-(79+50*j)*s,(58-j*9)*s,(77-j*9)*s);
   if(winter)dot('#f6faf5',x-6*s,44*s+270-262*s,37*s,31*s)
  }
  const land=night?'#3a6261':water?'#4ba6ac':winter?'#ecf5f2':['#99c855','#8bb74c','#d9a349'][season];
  fill(land,0,267,640,133);
  for(let i=0;i<86;i++)dot(water?'#c9fff6a0':'#ffffff54',rand()*640,270+rand()*135,3+rand()*(water?32:7),1+rand()*2);
  if(perch){
   dot('#543724',314,y+19,427,31);dot('#a36636',304,y+6,416,16);
   for(const s of [-1,1])for(let k=0;k<5;k++)dot(k%2?'#89af4e':leaf,320+s*(210+k*20),y-14-k*5,17,42,s*(k-1)*.6)
  }
  dot('#17362242',322,y-4,135,16);
  c.drawImage(model.out,0,0);
  for(const x of [19,82,552,610])for(let k=0;k<6;k++){
   dot(k%2?leaf:night?'#35585e':'#7aa446',x,394,13,30+rand()*74,rand()*1.75-.9)
  }
  if(!winter&&!night)for(const [x,z] of [[44,351],[110,374],[567,337],[603,365]]){
   if(water){dot('#d8a554',x,z-22,7,22);continue}
   for(let j=0;j<5;j++)dot('#fffcda',x+Math.cos(j*tau/5)*10,z+Math.sin(j*tau/5)*10,7);
   dot('#ffaf38',x,z,7)
  }
  if(night)for(let i=0;i<16;i++)dot('#ffeb89',rand()<.5?rand()*112:550+rand()*90,200+rand()*200,3+rand()*2)
 }
 function picture(id,animal){
  const view=wardrobeElement(content,'wildPortrait','','button');
  view.setAttribute('aria-label','Turn the view for another look');
  const pic=wardrobeElement(view,'','','canvas');
  pic.width=640;pic.height=400;
  wardrobeElement(view,'','↻ Turn','span');
  let angle=0;
  function draw(){
   try{
    const model=portrait(id,animal,angle);
    if(model){paint(pic.getContext('2d'),id,model);return}
   }catch{}
   // A low-memory device can still play using the existing species art.
   view.outerHTML='<div class="wildFallback">'+icon('critter'+(id==='stag'?1:id))+'</div>'
  }
  view.onclick=()=>{angle=(angle+1)%4;draw()};
  draw()
 }
 return {link,onTrail,arrive,badges,seek,card,eligible,picture}
})();
