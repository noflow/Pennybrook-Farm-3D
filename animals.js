'use strict';
Object.assign(art,{
 sheep:'<path fill="#fff3d0" d="M7 26Q0 25 3 18 -1 9 7 9Q8 2 14 5Q22 1 23 8Q31 9 29 16Q33 23 25 24Q19 32 15 27Q9 31 7 26Z"/><path fill="#72524f" d="M10 13Q6 10 5 14L9 17Q9 26 16 26T23 17L27 14Q26 10 22 13Q16 10 10 13Z"/><path stroke="#fff8d4" stroke-width="2.5" d="M13 17v1m6-1v1"/>',
 wool:'<path fill="#fff7dc" d="M7 25Q0 24 4 17Q0 8 10 8Q13 1 20 6Q27 4 27 13Q33 19 27 23Q25 30 18 27Q12 32 7 25Z"/><path stroke="#c79054" d="M9 18q6 6 11 0t-3-6q-7 0-3 4"/>',
 cow:'<path fill="#d3a46a" d="M6 11Q2 7 6 2q1 5 6 5m14 4q4-4 0-9-1 5-6 5"/><path fill="#54403a" d="M9 11Q0 6 1 12q2 6 8 3m14-4q9-5 8 1-2 6-8 3"/><rect x="6" y="6" width="20" height="21" rx="9" fill="#fff9df"/><path fill="#54403a" stroke="none" d="M15 6q-2 10 7 12l4-6q-3-7-11-6"/><path stroke="#382b2c" stroke-width="3" d="M11 15v1m10-1v1"/><rect x="5" y="19" width="22" height="11" rx="6" fill="#ffaba0"/><path d="M12 24v1m8-1v1"/>',
 hen:'<path fill="#ea543b" d="M14 9Q10 1 16 4q5-8 6 1 7-1 2 7"/><path fill="#fffdf0" d="M4 16Q6 7 12 13C15 3 29 5 27 19 27 31 4 34 4 20L1 11Z"/><path fill="#ffb125" d="M25 13l6 3-6 3z"/><circle fill="#412d28" cx="21" cy="13" r="1"/><path fill="#ffd37a" d="M6 18q12-4 11 3-7 6-11-3Z"/>',
 dog:'<path fill="#ffb758" d="M5 17C5 0 27 0 27 17S5 32 5 17Z"/><path fill="#a55829" d="M9 6Q0 5 1 19q5 8 8-13Zm14 0q9-1 8 13-5 8-8-13Z"/><path d="M11 14v2m10-2v2" stroke-width="3"/><ellipse fill="#fff0bc" cx="16" cy="22" rx="7" ry="5"/><path fill="#423129" d="M13 19h6q-3 6-6 0Z"/>',
 milk:'<path fill="#fffcde" d="M11 6h10v5l4 6v10q0 3-3 3H10q-3 0-3-3V17l4-6Z"/><path fill="#7dd5e8" d="M7 17h18v9H7z"/><rect fill="#40afb9" x="10" y="2" width="12" height="5" rx="2"/><path fill="white" stroke-width="1" d="M16 18q-6 7 0 7t0-7"/>',
 egg:'<path fill="#ffe7ba" d="M27 19a11 11 0 0 1-22 0C5 12 11 2 16 2s11 10 11 17Z"/><path stroke="white" stroke-width="3" d="M14 8q-4 3-4 9"/><path stroke="#cd8743" d="M21 21v.4M18 24v.4M23 18v.4"/>',
 ball:'<circle cx="16" cy="16" r="13" fill="#ed6848"/><path d="M3 17Q19 20 17 3M11 28q0-14 18-14" fill="none" stroke="#fff2a1" stroke-width="4"/>'
});
const hearts=p=>Math.min(5,Math.floor(p.bond/2));
const dailyYield=id=>ranch.yieldFor(id);
function productText(id,n){if(id==='sheep')return n+' fleece'+(n===1?'':'s');return n+(id==='cow'?' jug'+(n===1?'':'s')+' of milk':' egg'+(n===1?'':'s'))}
function carePanel(journal=false){
 if(chapter()<4)return growing.path();
 if(chapter()===4)return ranch.owns('hen')?growing.henTrip():growing.barn();
 if(chapter()<9)return growing.barn();
 const fed=farm.feed===farm.day,animals=[];
 dialog(journal?'My animals':'Sunny Barn',journal?'dog':'barn','petPage');
 if(journal)note('Day '+farm.day+'  ·  '+ranch.choreText()+' done. '+(farm.minutes>=1140?'The animals are in the barn for the night.':'Visit Sunny Barn or the farmstead to care for the herd.'));
 else{
  note(fed?'The animals are fed! Choose a friend to help.':'Breakfast first! Feed the herd to unlock today’s chores.');
  if(room?.id==='barn'&&!ranch.watered())note('Tap the blue hand pump beside the middle stall three times to fill the troughs.');
  if(!fed)option('corn','Fill the feeders','Hay and grain from the barn  ·  Free',()=>feedAnimals())
 }
 farmlife.roundLink();
 option('cow','My herd',ranch.space()+' · Care & nursery',()=>ranch.book());
 option('drop','Feed & water','Troughs and homegrown feed',()=>ranch.book('care'));
 if(chapter()===9&&!machinery.active)option('barn','Explore the farmstead','Larger pastures and the farm garage',()=>machinery.visit('barn'));
 for(const id of Object.keys(animalTypes)){
  if(id==='dog'?machinery.active:!ranch.owns(id))continue;
  const p=farm.pals[id];
  const status=id==='dog'&&p.stay?'Waiting at home':id==='dog'?(p.played===farm.day?'Played fetch':'Play fetch'):
   p.collected===farm.day?'All done today':!fed?'Needs food':id==='cow'?'Ready to milk':id==='hen'?'Eggs to gather':'Ready for shearing';
  animals.push(option(id,p.name+'  ·  '+(p.bond/2)+'/5 ♥',animalTypes[id].kind+'  ·  '+status,()=>{
   if(journal&&id!=='dog'&&room?.id!=='barn'&&!machinery.active){
    closePanel();
    return travel({...doors.barn,homeTask:{animal:id}},true)
   }
   petPanel(id)
  }))
 }
 ranch.link();
 skillNote();
 if(journal&&room?.id!=='barn')option('barn','Walk to the barn','Visit the animals in their stalls',()=>goTo('barn'));
 littleMenu.shelf(['corn',...animals])
}
function feedAnimals(id){
 const msg=ranch.fillSupply(false);
 if(id)return petPanel(id,msg);
 carePanel();if(msg)tell(msg,'hay')
}
function bondBar(p){
 const line=document.createElement('div');line.className='hearts';
 line.setAttribute('aria-label',p.bond+' of 10 friendship points');
 for(let i=0;i<5;i++){
  const cell=document.createElement('i');
  cell.innerHTML=icon('heart')+icon('heart');
  cell.style.setProperty('--cover',clamp(2-p.bond+2*i,0,2)*50+'%');line.append(cell)
 }
 content.append(line)
}
function petPanel(id,status=''){
 if(id!=='dog'&&!ranch.owns(id))return carePanel();
 if(id==='hen'&&chapter()===4)return growing.henTrip();
 const type=animalTypes[id],p=farm.pals[id],doggy=id==='dog',fed=farm.feed===farm.day;
 const done=p.collected===farm.day,loved=p.petted===farm.day;
 dialog(p.name,id,'petPage');
 bondBar(p);if(!doggy&&chapter()>=7)steward.palLink(id);
 const prize=id==='cow'?'At 5 hearts, earn an extra jug.':id==='hen'?'At 3 hearts, find an extra egg.':id==='sheep'?'At 3 hearts, earn an extra fleece.':'At 3 hearts, unlock a golden ball.';
 const mood=doggy?'Loves chasing the ball and ear scratches.':id==='cow'?'A gentle grazer who loves a good brushing.':id==='sheep'?'A woolly friend who loves ear scratches.':'A curious explorer who loves a feather rub.';
 note(status||mood);
 if(!doggy){smallholding.visit(id);homemade.taste(id,m=>petPanel(id,m))}
 if(doggy&&petCentre.visit()){
  option('pawPrint','My pets','Adopt or choose a walking buddy',()=>petCentre.kennel());
  if(petCentre.active()){
   note(petCentre.name(petCentre.active())+' is walking with you. Call '+p.name+' for games and puppy care.');
   return petCentre.call(m=>petPanel('dog',m))
  }
 }
 if(!doggy)barnBuddies.link(id,()=>petPanel(id));
 if(!doggy&&chapter()>=6){ranch.checkup(id);familyAlbum.link(id,()=>petPanel(id))}
 if(!doggy&&fed&&!done)note(ranch.mood(id)+' · '+ranch.quality(id)+' quality · '+(ranch.grade(id)===2?'Top price today!':'Water, grain and petting improve quality.'));
 if(!doggy)note((farm.barnBest[id]?'Best  ·  '+'★'.repeat(farm.barnBest[id])+'  ·  ':'')+'Earn a bonus item with three stars!');
 if(doggy){
  option(p.stay?'dog':'home',p.stay?'Follow me':'Stay home',p.stay?'Waiting by the farmhouse · Call over':'Following you · Wait by the farmhouse',()=>{
   if(!estate.saveChange(()=>{p.stay=!p.stay;return true}))return petPanel('dog',estate.retry());
   cancelFetch();petUntil=0;resetPuppy();dirty=true;
   petPanel('dog',p.name+(p.stay?' will wait by the farmhouse.':' is coming along!'))
  });
  petSchool.link('');
  if(chapter()>=5)option('dog','Puppy games','Trick school, fetch and five more challenges',puppyGames);
  if(chapter()===9)fetchTrail.link(()=>petPanel('dog'));
  peekaboo.link(()=>petPanel('dog'));
  if(!p.stay||dog.root.visible&&dist(dogPos,pos)<2.26)option('ball','Play fetch',p.played===farm.day||p.bond>=10?'Play again for fun':'Bring the ball back  ·  +½ heart',playFetch)
 }else if(!fed)option('corn','Fill the feeders','Feed the herd before collecting',()=>feedAnimals(id));
 else if(done)note('All done today. Come back after a night’s sleep.');
 else option(type.product,id==='cow'?'Milk '+p.name:id==='hen'?'Gather eggs':'Shear '+p.name,productText(id,dailyYield(id))+(p.bond>=10?'':'  ·  +½ heart'),()=>startChore(id));
 if(!doggy)option(id,'Practice','Play without earning or using goods',()=>startChore(id,true));
 if(doggy&&p.stay&&(!dog.root.visible||dist(dogPos,pos)>=2.26)){
  option('home','Go see '+p.name,'Walk to the farmhouse steps',()=>{
   closePanel();
   travel({x:dogPos.x,z:dogPos.z},true)
  })
 }else option('heart',id==='cow'?'Brush '+p.name:'Pet '+p.name,loved||p.bond>=10?'Again for fun':'Daily care  ·  +½ heart',()=>{
  if(p.petted!==farm.day){
   estate.saveChange(()=>ranch.cuddle(id));
   if(!canSave)return petPanel(id,estate.retry())
  }
  closePanel();
  if(machinery.active)return machinery.pet(id);
  const s=places.find(v=>v.kind===id);
  if(doggy)petUntil=clock+1.72;
  const target=doggy?dogPos:s?.anchor;
  if(target&&dist(pos,target)<2.26)perform(target,'pet');
  sound.play(id);
  if(doggy||s)celebrate(doggy?dogPos:s.anchor,doggy?dogPos.y+1.031:s.h,'heart');
  tell(p.name+(loved?' is happy!':'  ·  '+(p.bond/2)+' of 5 hearts'),'heart')
 });
 if(!doggy&&chapter()>=7){ranch.careLink(id);option('cow','My herd',ranch.space()+' · Care & nursery',()=>ranch.book())}
 option('hat','Change name',type.kind+'  ·  '+p.name,()=>renamePanel(id));
 if(p.bond<(id==='cow'?10:6))note(prize);
 else note(id==='dog'?'Golden ball unlocked!':'Friendship bonus  ·  +1 '+type.product+' each day!');
 if(room?.id==='barn'||machinery.active)option('barn','All animals','',()=>carePanel());
 littleMenu.shelf(doggy?['heart','ball',p.stay?'dog':'home']:['corn',type.product,'heart',id],true)
}
function renamePanel(id){
 const p=farm.pals[id];
 dialog('Name your '+animalTypes[id].kind.toLowerCase(),id,'petPage');
 note('Choose a nickname. Keep personal details private.');
 const input=document.createElement('input');input.maxLength=14;input.value=p.name;
 input.placeholder=animalTypes[id].name;input.setAttribute('aria-label','Animal name');input.autocomplete='off';
 content.append(input);
 const accept=option('heart','Save name','Up to 14 letters',()=>{
  const next=safeName(input.value);if(!next)return;
  estate.saveChange(()=>{p.name=next});petPanel(id,canSave?'Hello, '+next+'!':estate.retry())
 });
 input.oninput=()=>{accept.disabled=!safeName(input.value)};
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();accept.click()}};
 option('exit','Cancel','Keep '+p.name,()=>petPanel(id));input.focus();input.select()
}
// A short throw uses the same obstacle checks as walking. The puppy turns back if the player moves away.
let fetchGame=null,fetchBall;
function cancelFetch(){if(fetchBall)fetchBall.visible=false;fetchGame=null;crumbs.length=0;puppySpeed=0}
function playFetch(){
 if(fetchGame){closePanel();return}
 const start={x:pos.x,z:pos.z};
 let end;
 for(const reach of [3.16,2.44,1.64])for(const turn of [-.646,.646,-1.11,1.11,0,1.57,-1.57,2.46,-2.46,pi]){
  if(end)break;
  const q={x:pos.x-Math.sin(yaw+turn)*reach,z:pos.z-Math.cos(yaw+turn)*reach};
  if(clearPath(start,q)&&clearPath(dogPos,q)&&dist(dogPos,q)>1.36)end=q
 }
 if(!end)return petPanel('dog','Let’s find a bit more room to throw the ball!');
 closePanel();crumbs.length=0;perform(end,'throw');sound.play('dog');
 if(!room)pitch=Math.max(.565,pitch);
 heading=Math.atan2(end.x-pos.x,end.z-pos.z);hero.root.rotation.y=heading;
 if(!fetchBall){
  fetchBall=group(scene);
  oval(fetchBall,0xff5c3c,0,0,0,.338);
  for(let j of [0,1])ring(fetchBall,0xfff5a1,0,0,0,.163,.022).rotation.x=j*pi/2
 }
 fetchBall.children[0].material=mat(hearts(farm.pals.dog)>=3?0xffbc1f:0xff5c3c);
 fetchBall.visible=true;fetchBall.position.set(pos.x,pos.y+1,pos.z);
 fetchGame={start,end,elapsed:0,returning:false};tell('Fetch, '+farm.pals.dog.name+'!','ball')
}
function moveFetch(dt){
 const state=fetchGame,ball=fetchBall.position;
 if(dist(pos,state.start)>.67){cancelFetch();return 0}
 const u=Math.min(1,(state.elapsed+=dt)/.58);
 const target=state.returning?state.start:state.end;
 const d=dist(dogPos,target),angle=Math.atan2(target.x-dogPos.x,target.z-dogPos.z);
 const speed=Math.min(4.4,d/dt);
 dog.root.rotation.y=nearAngle(dog.root.rotation.y,angle,1-Math.exp(-dt*16));
 dogPos.x+=Math.sin(angle)*dt*speed;dogPos.z+=Math.cos(angle)*dt*speed;
 fetchBall.rotation.x+=dt*8;
 if(!state.returning){
  ball.set(mix(pos.x,target.x,u),mix(pos.y+1,ground(target.x,target.z)+.185,u)+Math.sin(u*pi)*1.19,mix(pos.z,target.z,u));
  if(d<.33&&u===1)state.returning=true
 }else{
  ball.set(dogPos.x+.638*Math.sin(angle),dogPos.y+.604,dogPos.z+.638*Math.cos(angle));
  if(d<1.08){
   const p=farm.pals.dog;
   if(p.played!==farm.day){p.played=farm.day;p.bond=Math.min(10,p.bond+1);saveFarm()}
   cancelFetch();petUntil=clock+1.37;celebrate(dogPos,dogPos.y+1.18,'heart');tell('Good catch, '+p.name+'!','heart')
   fetchTrail.returned(state)
  }
 }
 return speed
}

