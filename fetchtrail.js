'use strict';
const fetchTrail=(()=>{
 const stops=[
  {id:'bone',name:'Garden gate',x:-5.4,z:7.7,tip:'Meet on the path just south of the vegetable beds.'},
  {id:'skimmer',name:'Willow Bend',x:4,z:2.3,tip:'Follow the path east from the garden towards the fishing dock.'},
  {id:'volley',name:'Shell Beach',x:-18,z:39.9,tip:'Play in the sand at the entrance to Pearl Pier.'}
 ];
 const reward=q=>textiles.design(q.id),won=q=>textiles.owned(reward(q));
 const count=()=>stops.filter(won).length;
 const here=q=>!room&&!voyage&&!riding&&!greenroads.driving&&!machinery.active&&dist(pos,q)<2.65;
 const pup=()=>farm.pals.dog;
 const at=id=>stops.find(q=>q.id===id);
 function link(back){
  option('ball','Fetch trail',count()+' of 3 · Win matching bandanas',()=>list(back))
 }
 const quests=()=>textiles.open(3);
 function header(title,back,msg){
  dialog(title,'dog','wardrobe fabricBook');simpleUI.returnTo(back);
  if(msg)wardrobeElement(content,'fittingStatus',msg).setAttribute('role','status')
 }
 function dress(id,title,hint,again){
  estate.pay('dog',title,0,hint,()=>{
   if(id)pup().bandana=id;else delete pup().bandana;
   return id?'New bandana for '+pup().name+'!':'Bandana put away.'
  },m=>{
   dog.dress();dirty=true;again(m)
  })
 }
 function list(back=quests,msg=''){
  const p=pup(),n=count(),again=m=>list(back,m);
  header('Fetch trail',back,msg);
  note(n+' of 3 · Play fetch with '+p.name+' in three places. Each catch wins a new print for you and a bandana for your pup.');
  if(n===3){
   if(p.bandana==='match')note('✓ Matching outfits · Change your farmer’s print to change the bandana too.');
   else dress('match','Match my outfit','Your pup follows your prints and plain shirt colours',again)
  }
  for(const q of stops){
   const d=reward(q),status=won(q)?'✓ '+d.name:here(q)?'You’re here!':d.name;
   const b=option('ball',q.name,status+(p.bandana===q.id?' · Tied on':''),()=>page(q,'',()=>list(back)));
   b.replaceChild(textiles.swatch(b,d),b.firstChild)
  }
  if(p.bandana)dress(null,'Take off bandana','Keep all your prints',again);
  if(n<3)note('Finish all three to match any outfit you own. No time limit.');
  option('hat','My prints','Try your unlocked patterns',()=>textiles.open(0,()=>list(back)))
 }
 function page(q,msg='',back=()=>list()){
  const p=pup(),d=reward(q),again=m=>page(q,m,back);
  header(q.name,back,msg);
  const label=wardrobeElement(content,'fabricLabel');textiles.swatch(label,d);
  const info=wardrobeElement(label,'');wardrobeElement(info,'',d.name,'strong');
  wardrobeElement(info,'',won(q)?'✓ Won on Day '+farm.patternBook[q.id]:'Fetch prize','small');
  if(won(q)){
   if(p.bandana===q.id)dress(null,'Take off bandana','Keep your print',again);
   else dress(q.id,'Tie on '+d.name,'A new bandana for '+p.name,again);
   option('hat','Try on '+d.name,'See your farmer in this print',()=>textiles.preview(d,3,'',undefined,dressPanel,()=>again()));
   if(count()===3)note('All three won! Look for Match my outfit on the Fetch trail.')
  }else note(q.tip+' Throw the ball and stand still until '+p.name+' brings it back.');
  if(petCentre.active())petCentre.call(again);
  else if(p.stay){
   estate.pay('dog','Follow me',0,'Bring '+p.name+' along for fetch',()=>{p.stay=false;return p.name+' is coming along!'},m=>{
    if(!p.stay){cancelFetch();resetPuppy();dirty=true}again(m)
   })
  }else if(fetchGame)note('Finish your throw first.');
  else if(here(q)){
   option('ball',won(q)?'Play again':'Throw the ball','Stand still while your pup fetches it',()=>{
    closePanel();playFetch();
    if(fetchGame)fetchGame.trail=q.id
   })
  }else option('boot','Walk to '+q.name,'Take your puppy to the play spot',()=>{
   if(machinery.active)machinery.leave();
   if(voyage)endVoyage();closePanel();if(room)leaveRoom();greenroads.onFoot();dismount();
   travel({x:q.x,z:q.z,fetchStop:q.id},true)
  });
  option('pawPrint','Fetch trail',count()+' of 3 prizes',back)
 }
 function arrive(id){
  const q=at(id);
  if(q)page(q,here(q)?'Ready to play!':'Try a clearer path and walk again.')
 }
 function returned(state){
  const q=stops.find(o=>dist(o,state.start)<2.65&&here(o));
  if(!q||pup().stay)return;
  let msg='';
  if(!won(q)){
   const old=farm.patternBook;farm.patternBook={...old};
   textiles.learn(reward(q));saveFarm();
   if(!canSave){
    if(old===undefined)delete farm.patternBook;else farm.patternBook=old;
    msg='Couldn’t save the prize. Check storage and play again.'
   }else msg=reward(q).name+' unlocked!'
  }
  if(state.trail===q.id)page(q,msg||'Good catch, '+pup().name+'!');
  else if(msg)tell(msg,'ball')
 }
 // Drape a single reusable triangle of cloth over the puppy's shoulders.
 // The small folds follow the body under the head and clear the wagging tail.
 let cloth;
 function cut(){
  if(cloth)return cloth;
  const xyz=[],uv=[],indices=[],shade=[];
  for(let i=0;i<=10;i++)for(let j=0;j<=16;j++){
   const t=i/10,x=(j-8)/8,w=1-t*.965;
   const a=1.56*x*w,z=.208-.513*t-.075*x*x*w;
   const r=Math.sqrt(1-(z/.488)**2);
   xyz.push(.287*Math.sin(a)*r,.429+.273*Math.cos(a)*r+.009*Math.cos(x*9)*w,z);
   uv.push(.5+x*w*.302,.828-.656*t);
   const c=j===0||j===16||!i?.47:.97+.08*Math.sin(9*x);
   shade.push(c,c,c);
   if(i&&j){const k=i*17+j;indices.push(k-18,k-17,k,k-18,k,k-1)}
  }
  cloth=new T.BufferGeometry();
  cloth.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  cloth.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  cloth.setAttribute('color',new T.Float32BufferAttribute(shade,3));
  cloth.setIndex(indices);cloth.computeVertexNormals();return cloth
 }
 function accessory(body){
  let scarf,current,print,shirt;
  function dress(){
   const id=pup().bandana;
   if(current===id&&print===farm.look.print&&shirt===farm.look.shirt)return;
   current=id;print=farm.look.print;shirt=farm.look.shirt;
   const match=id==='match'&&count()===3;
   const d=textiles.design(match?print:id);
   if(!match&&(!at(id)||!textiles.owned(d))){if(scarf)scarf.visible=false;return}
   if(!scarf){
    scarf=new T.Mesh(cut(),new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
    scarf.name='Bandana';body.add(scarf)
   }
   const map=d?.col&&textiles.owned(d)?textiles.clothMap(d):null;
   const m=scarf.material;
   if(!!m.map!==!!map)m.needsUpdate=true;
   m.map=map;m.color.setHex(map?0xffffff:clothColors[shirt]??clothColors[0]);scarf.visible=true
  }
  dress();return dress
 }
 return {link,list,arrive,returned,accessory}
})();
