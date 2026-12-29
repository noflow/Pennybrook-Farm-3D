'use strict';
Object.assign(art,{
 raceFlag:'<path stroke-width="3" d="M5 30V3"/><path fill="#fffbdb" d="M6 5q5-4 12-1t12 0v16q-5 3-12 0t-12 1Z"/><path fill="#35364b" stroke="none" d="M6 5q3-2 6-2v6L6 11zm6 4 6 1v5l-6-1zm6-5 6 1v6l-6-1zm6 7 6-1v5l-6 1zM6 16l6-2v5l-6 2zm12-1 6 1v5l-6-1z"/>',
 curry:'<path fill="#ffc769" d="m4 18 5 10 20-9-5-10Z"/><path fill="#36a794" d="M2 18q0-5 6-6-3-7 5-8 6-2 6 3l5-2q5 1 4 6L6 21Z"/><path d="m11 21 2 4m3-6 2 4m3-6 2 4"/>'
});
const raceBoosts=()=>2+Number(pony.bond>=4)+Number(pony.bond>=10)+Number(rideSchool.mastered());
function horseCare(m,status){
 const name=horseName(),here=!room&&nearby(stableStop);
 fieldBanner(m.name,name,m.coat+'  ·  '+raceBoosts()+' sprints');
 bondBar(pony);
 note(status||'Feed and brush once a day. Earn an extra sprint at two hearts and another at five!');
 rideSchool.link();
 if(!room)option(m.name,riding?'Hop off':'Ride '+rideSchool.rideName(),riding?'Return to the stable':'Use the boot to gallop',()=>{closePanel();toggleRide()});
 if(here){
  const fed=pony.fed===farm.day,clean=pony.brushed===farm.day;
  option('corn',fed?'Fed today ✓':'Feed '+name,fed?'More hay tomorrow':'Hay is free at the stable',()=>careHorse('fed'),fed);
  option('curry',clean?'Brushed today ✓':'Brush '+name,clean?'A sparkling coat!':'Groom the dusty spots',()=>careHorse('brushed'),clean)
 }else option('stable','Feed & brush at the stable',(pony.fed===farm.day?'Fed':'Needs hay')+'  ·  '+(pony.brushed===farm.day?'Clean':'Needs brushing'),()=>goTo('stable'));
 option('heart','Change name','Choose a nickname for '+name,nameHorse);
 option('raceFlag','Pennybrook Derby','Race in town  ·  '+(pony.wins||0)+' wins',()=>goTo('derby'))
}
function nameHorse(){
 if(!myHorse())return;
 dialog('Name your horse',farm.horse,'petPage');
 note('Pick a nickname for your horse. Keep personal details private.');
 const input=document.createElement('input');
 input.maxLength=14;input.value=horseName();input.autocomplete='off';input.setAttribute('aria-label','Horse name');content.append(input);
 const save=option('heart','Save name','Up to 14 letters',()=>{
  const n=safeName(input.value);if(!n)return;
  if(!estate.saveChange(()=>{pony.name=n;return true}))return stablePanel(estate.retry());
  rideButton();stablePanel('Hello, '+n+'!')
 });
 input.oninput=()=>save.disabled=!safeName(input.value);
 input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();save.click()}};
 option('exit','Cancel','Keep '+horseName(),stablePanel);input.focus();input.select()
}
function careHorse(job){
 if(!myHorse()||room||!nearby(stableStop)||pony[job]===farm.day)return;
 dismount();
 const feed=job==='fed',m=myHorse(),coat='#'+m.hide.toString(16),hair='#'+m.mane.toString(16);
 dialog((feed?'Feed ':'Brush ')+horseName(),feed?'corn':'curry','kit outing');
 const stage=document.createElement('div');stage.className='groom';
 stage.innerHTML=`<svg viewBox="0 0 340 224" aria-hidden="true">
 <path fill="#fff4c7" d="M0 132Q65 75 105 122T225 105Q285 67 340 110V225H0Z"/>
 <path fill="#9cce68" d="M0 119Q48 90 170 133Q292 80 340 131V224H0Z"/>
 <g fill="#ffe6a2" stroke="#a86334" stroke-width="3"><path d="M0 131H340V144H0ZM0 166H340V179H0Z"/><path d="M19 183V117L28 110 37 117V183ZM301 183V117L310 110 319 117V183Z"/></g>
 <ellipse cx="168" cy="202" rx="111" ry="11" fill="#396542" opacity=".35"/>
 <g stroke="#52352c" stroke-width="4" stroke-linejoin="round" fill="${coat}">
 <path fill="${hair}" d="M103 98Q34 70 37 138Q36 165 21 168Q62 181 66 133Q67 106 96 117Z"/>
 <path fill="#805242" d="M110 135L119 199H137V139M180 137L189 198H206V134"/>
 <path d="M76 141Q58 91 106 83C143 82 145 96 181 80L216 30L248 48L229 126Q224 148 217 151L212 201H195L189 150Q155 163 112 151L97 200H78L85 163Z"/>
 ${m.name==='Pepper'?'<path fill="#fff7e8" stroke="none" d="M96 87Q115 98 106 121T120 151Q134 157 151 154Q127 121 149 92Q124 85 96 87Z"/>':''}
 <path fill="${hair}" d="M151 93Q158 82 171 74Q161 74 158 70Q180 37 216 32L210 50Q185 57 180 79L167 87 173 78Z"/>
 <path d="M210 52L205 14Q214 11 224 30L245 16 243 38Q262 55 277 83 278 107 258 107L225 83Q208 78 210 52Z"/>
 <path fill="#ffcea2" d="M244 95Q244 68 274 77Q297 98 273 109Q254 111 244 95Z"/>
 <path fill="${hair}" d="M213 35Q236 21 256 44L242 43 245 53Q221 49 213 35Z"/>
 <path d="M80 186H100L97 200H78ZM194 186H214L212 201H195Z" fill="#fff8e6"/>
 <path stroke="#38293a" stroke-width="8" d="M80 200h18m98 0h16" stroke-linecap="round"/>
 <circle fill="#251c2c" cx="238" cy="61" r="5"/><circle fill="white" stroke="none" cx="240" cy="59" r="2"/>
 <path d="m267 87 4 1m-15 9q6 4 12 2" stroke-linecap="round" fill="none"/>
 </g></svg>`;
 const hint=document.createElement('p');hint.className='fieldHint';hint.setAttribute('aria-live','polite');
 content.append(stage,hint);
 function done(treat=false){
  if(!stage.isConnected||pony[job]===farm.day||room||!nearby(stableStop))return;
  const before=pony.bond;
  if(!estate.saveChange(()=>{
   if(treat&&!soilCare.use(0))return false;
   pony.bond=Math.min(10,before+(treat?2:1));pony[job]=farm.day;
   return true
  }))return stablePanel(canSave?'Save a carrot for your horse.':estate.retry());
  celebrate(stableStop.anchor,2.47,'heart');
  stablePanel(horseName()+(feed?treat?' crunches the carrot!':' munches happily!':' has a shiny coat!')+
   (pony.bond===10?' Best friends!':pony.bond-before===2?' +1 heart':' +½ heart'))
 }
 if(feed){
  hint.textContent='Choose a meal for today.';
  option('corn','Fresh hay','Free  ·  +½ heart',()=>done());
  option('carrot','Hay and a carrot','1 carrot from your bag  ·  +1 heart',()=>done(true),!soilCare.count(0));
  return
 }
 let cleaned=0;
 hint.textContent='Swipe or tap to brush all five dusty spots.';
 const brush=b=>{
  if(!b||b.disabled||!stage.isConnected)return;
  b.disabled=true;b.innerHTML=icon('star');b.classList.add('shine');
  hint.textContent=++cleaned+' of 5 brushed';
  if(cleaned===5)done()
 };
 for(const [x,y] of [[29,50],[44,59],[58,50],[62,31],[27,71]]){
  const b=document.createElement('button');b.className='dust';b.setAttribute('aria-label','Brush this spot');
  b.style.left=x+'%';b.style.top=y+'%';b.onclick=()=>brush(b);stage.append(b)
 }
 stage.onpointerdown=e=>{if(e.isPrimary){stage.setPointerCapture(e.pointerId);brush(e.target.closest('.dust'))}};
 stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))brush(document.elementFromPoint(e.clientX,e.clientY)?.closest('.dust'))}
}
let race=null,course=null,derbyStop;
function raceBooth(){
 const g=group(scene,19.56,0,8.88);
 const hut=group(g);
 for(const s of [-1,1]){
  box(hut,timber,s*1.07,1.5,0,.125,3,.125);
  for(let j=0;j<4;j++)for(let k=0;k<3;k++)box(hut,(j+k)%2?0x243440:white,s*(1.163+.19*j),2.91-k*.19,0,.196,.193,.077)
 }
 box(hut,0xd45231,0,.61,0,2.29,1.19,.74);
 box(hut,cream,0,1.19,0,2.43,.139,.88);
 for(let j=-3;j<=3;j++){
  box(hut,j%2?0xe85537:cream,j*.36,2.36,0,.367,.118,1.32);
  oval(hut,j%2?0xe85537:cream,j*.36,2.26,-.596,.365,.38,.142)
 }
 tube(hut,0xffc32a,0,1.668,0,.264,.101,.444);tube(hut,0xe98724,0,1.38,0,.063,.221,.23);
 for(const s of [-1,1])ring(hut,0xffcb41,.235*s,1.69,0,.115,.029);
 bake(hut);board(g,'DERBY',0,.687,0,1.99,.68,0x196b68,'DERBY',.85);
 block(19.56,8.88,2.36,.8);
 derbyStop=spot('derby',19.56,7.78,1.61,2.71);derbyStop.placeName='Pennybrook Derby';
 derbyStop.anchor={x:19.56,z:8.88};derbyStop.model=g;hideable(g,19.56,8.88,2.46,1.08,3.02)
}
function derbyPanel(){
 dialog('Pennybrook Derby','raceFlag','kit outing');
 fieldBanner('raceFlag','Hurdle sprint','Town square  ·  180 metres');
 if(chapter()>=3&&nearby(derbyStop)&&!room)woodland.link();
 rideSchool.link();
 if(!myHorse()){
  note('You need your own horse for the Derby sprint. Build a stable and visit Copper Tools in town.');stableLink();return
 }
 if(room||!nearby(derbyStop)){option('raceFlag','Go to the races','Find the checkered flags in town',()=>goTo('derby'));return}
 note('You ride in the middle lane. Jump when the bar turns green. Use your sprints between fences to beat both riders!');
 option(farm.horse,'Race with '+horseName(),raceBoosts()+' sprints  ·  '+(pony.paid===farm.day?'Practice for a personal best':'Win 25 coins for first place today'),startRace);
 note((pony.best?'Best time  ·  '+pony.best.toFixed(2)+' s  ·  ':'')+(pony.wins||0)+' wins. The first win each day earns coins.');
 option('heart',farm.gentle?'Gentle pace ✓':'Standard pace','Change the mini-game speed',()=>{farm.gentle=!farm.gentle;saveFarm();derbyPanel()});
 option('stable','Horse care','Earn more sprints with friendship',stablePanel)
}

// Race on a separate course using the game's renderer and the same horse skeleton.
// The farm clock, position and current mount stay untouched.
const hurdles=[20,42,61,85,106,132,154,171],finishLine=180;
function buildCourse(){
 const field=new T.Scene(),lens=new T.PerspectiveCamera(53,1,.1,128);
 field.background=new T.Color(0x88ceef);field.fog=new T.Fog(0xb6e4f6,23,82);
 const key=new T.DirectionalLight(0xffedc9,2.48);
 key.position.set(4,9,7);field.add(key,new T.HemisphereLight(0xfffaff,0xffddcd,1.94));
 const g=group(field),rand=brushSeed(904);
 box(g,0x93c656,0,-.18,-102,210,.25,275);
 box(g,0xe6ac69,0,-.076,-100,10.56,.14,242);
 for(const x of [-4.68,-1.56,1.56,4.68]){
  box(g,cream,x,0,-100,.077,.012,242);
  for(let i=0;i<52;i++)box(g,0xcf914e,x+.26,.006,8-4*i,.08,.01,1.34)
 }
 for(const s of [-1,1]){
  for(let k=0;k<49;k++){
   const z=8-4.5*k,x=s*5.52;
   box(g,0xb46834,x,.69,z,.21,1.43,.21);
   for(const y of [.53,1.09])box(g,cream,x,y,z-2.25,.14,.185,4.52);
   if(k%3===0){
    tube(g,0x89442a,x,1.78,z,.046,.064,3.58);
    for(let a=0;a<4;a++)box(g,k%2?0xf45939:0x268d94,x+s*(.16+a*.31),3.17,z,.319,.96-a*.216,.076)
   }
   const tx=s*(9+rand()*9);
   tube(g,0x8b512e,tx,1,z,.21,.31,2.64);
   for(let j=0;j<3;j++)gem(g,[0x428946,0x76a838,0x96c74d][j],tx,2.34+j*1.15,z,4.74-j,4,4.11-j,1);
   for(let i=0;i<5;i++)gem(g,i<3?0x68ab47:k%2?0xff8856:0xffef91,x+s*.54,.38,z+rand()*2,.79,i<3?1.06:1.41,.83)
  }
  for(let i=0;i<16;i++)gem(g,0x72998e,s*32,0,-12*i,28,16+rand()*28,31,1);
  box(g,0xd45537,s*5.17,3,-180,.43,6.5,.46)
 }
 for(let i=0;i<24;i++){
  for(let j=0;j<2;j++)box(g,(i+j)%2?0x212744:white,(i-11.5)*.43,5.59+j*.43,-180,.433,.434,.12);
  box(g,i%2?0x212744:white,(i-11.5)*.43,.021,-180,.43,.035,.55)
 }
 for(let i=0;i<16;i++)gem(g,0x589861,(i-7)*4,1,-202,9,7+rand()*7,11);
 for(const d of hurdles)for(const x of [-3.12,0,3.12]){
  for(const k of [-1,1]){
   box(g,0x955031,x+1.27*k,.64,-d,.11,1.32,.149);
   oval(g,0xffc331,x+1.27*k,1.36,-d,.183)
  }
  for(const y of [.54,.94])for(let i=-3;i<=3;i++)box(g,i%2?(x===0?0xe54a29:0x307fa7):white,x+i*.36,y,-d,.36,.15,.112);
  box(g,0xbe803f,x,.008,-d,2.79,.013,.32)
 }
 bake(g,false);
 const mountsHere=mounts.map(m=>makeHorse(m,field));
 const opponents=[0,1].map(id=>farmer({...villagers[id],npc:true}));
 for(const p of opponents)field.add(p.root);
 return {field,lens,mountsHere,opponents}
}
function startRace(){
 if(race||room||!myHorse()||!nearby(derbyStop))return;
 course??=buildCourse();
 const racers=[myHorse(),...mounts.filter(m=>m!==myHorse())].map((m,i)=>({
  x:[0,-3.12,3.12][i],distance:0,jump:-1,stumble:0,next:0,finished:0,
  rider:i?course.opponents[i-1]:hero,rig:course.mountsHere[mounts.indexOf(m)]
 }));
 race={racers,time:-2.8,sprints:raceBoosts(),boost:0,cleared:0,feedback:'',until:0,shadow:renderer.shadowMap.enabled};
 course.field.add(hero.root);renderer.shadowMap.enabled=false;
 dialog('Pennybrook Derby','raceFlag','raceMode');
 content.innerHTML='<div class="lap"><span id="place"></span><div><i></i></div><span id="metres"></span></div>'+
 '<div id="raceCue" role="status"></div><div class="raceKeys"><button id="dash"></button><button id="leap">'+icon('jump')+' Jump</button></div>';
 $('#dash').onclick=sprint;$('#leap').onclick=leap;$('#leap').focus({preventScroll:true});
 $('#hud').hidden=true;lastFrame=0;raceFrame(0)
}
function endRace(){
 renderer.shadowMap.enabled=race.shadow;
 scene.add(hero.root);hero.root.position.copy(pos);hero.root.rotation.y=heading;
 race=null;$('#hud').hidden=false;dirty=true;lastFrame=0;
 const pose={air:easeInto(0,1.15,lift)};horseMotion(0,pose,false);hero.animate(.2,clock,0,false,pose);
 view(.05);renderer.render(scene,camera)
}
function sprint(){
 if(!race||race.time<0||race.boost>0||race.sprints<=0)return;
 race.boost=1.8;race.sprints--
}
function leap(){
 if(!race||race.time<0)return;
 const p=race.racers[0];
 if(p.jump<0)p.jump=0
}
addEventListener('keydown',e=>{
 if(!race||e.altKey||e.ctrlKey||e.metaKey)return;
 if([' ','ArrowUp','Shift','ArrowRight'].includes(e.key)){
  e.preventDefault();if(!e.repeat)([' ','ArrowUp'].includes(e.key)?leap:sprint)()
 }
});
function raceFrame(step){
 const r=race,{lens,field}=course;
 const p=r.racers[0],before=r.time;
 r.time+=step*play.timing*(farm.gentle?.73:1);
 const running=r.time>=0,dt=Math.max(0,r.time)-Math.max(0,before);
 const burst=Math.min(r.boost,dt);r.boost-=burst;
 const boost=r.boost>0;
 for(const [i,a] of r.racers.entries()){
  const speed=(i?[0,9.98,10.26][i]+.25*Math.sin(r.time*1.57+i):9.65+(dt?3.65*burst/dt:0))*(a.stumble>0?.38:1);
  if(running){
   const gate=hurdles[a.next];
   if(i&&a.jump<0&&gate-a.distance<5.65&&a.next!==(i===1?1:5))a.jump=0;
   if(a.jump>=0){a.jump+=dt;if(a.jump>1.1)a.jump=-1}
   a.distance+=speed*dt;a.stumble=Math.max(0,a.stumble-dt);
   if(a.distance>=gate){
    const atGate=a.jump-(a.distance-gate)/speed;
    const ok=atGate>.12&&atGate<1.015;
    if(!ok)a.stumble=1.36;
    if(!i){
     if(ok)r.cleared++;
     r.feedback=ok?'Clear!':'Clipped the rail';r.until=r.time+.64
    }
    a.next++
   }
   if(!a.finished&&a.distance>=finishLine)a.finished=r.time-(a.distance-finishLine)/speed
  }
  const h=a.rig,u=Math.max(0,a.jump)/1.1,air=4*u*(1-u);
  h.root.position.set(a.x,1.61*air,-Math.min(198,a.distance));h.root.rotation.y=pi;
  h.shade.position.set(a.x,.036,h.root.position.z);
  const bob=animateMount(h,dt,r.time,running?(1-air)*Math.min(speed/9,1):0,air,true,true);
  a.rider.root.position.copy(h.root.position);a.rider.root.rotation.y=pi;
  a.rider.animate(dt,r.time,running?speed:0,true,{riding:true,saddleY:1.72+bob,saddleLean:.23+.23*air})
 }
 const place=1+r.racers.slice(1).filter(a=>p.finished?a.finished&&a.finished<p.finished:a.distance>p.distance).length;
 if(p.finished){finishRace(place);return}
 const remain=hurdles[p.next]-p.distance,toGo=finishLine-p.distance;
 // Only prompt when the current stride will carry the horse over the rail.
 const reach=t=>(9.65*t+3.65*Math.min(t,r.boost))-(9.65*Math.min(t,p.stumble)*.62);
 const jumpNow=remain>=1.85&&remain<=reach(.92);
 const advice=!running?Math.ceil(-r.time):r.time<.56?'Go!':jumpNow&&p.jump<0?'Jump now!':r.time<r.until?r.feedback:
  p.jump>=0?'In the air':!Number.isFinite(remain)?'Finish straight!':'Fence in '+Math.ceil(remain)+' m';
 const cue=$('#raceCue');cue.classList.toggle('green',jumpNow&&p.jump<0);
 updateText('#place',['','1st','2nd','3rd'][place]);
 updateText('#metres',Math.ceil(toGo)+' m');updateText('#raceCue',String(advice));
 $('.lap i').style.width=p.distance/finishLine*100+'%';
 updateText('#dash',icon('boot')+(boost?'Sprint!':'Sprint × '+r.sprints));
 $('#dash').disabled=!r.sprints||boost||!running;$('#leap').disabled=!running||p.jump>=0;
 $('#leap').classList.toggle('green',jumpNow&&p.jump<0);
 lens.aspect=innerWidth/innerHeight;lens.fov=lens.aspect<.78?67:51;lens.updateProjectionMatrix();
 const far=lens.aspect<.78;
 lens.position.set(0,far?6.24:4.36,-p.distance+(far?11.3:8.32));lens.lookAt(0,1.12,-p.distance-5.9);
 renderer.render(field,lens)
}
function finishRace(place){
 const r=race,t=r.racers[0].finished,record=!pony.best||pony.best>t;
 const won=place===1,paid=won&&pony.paid!==farm.day;
 endRace();
 const saved=estate.saveChange(()=>{
  if(record)pony.best=t;
  if(won)pony.wins=(pony.wins||0)+1;
  if(paid){pony.paid=farm.day;farm.coins+=25}
  return true
 });
 dialog(['','First place!','Second place','Third place'][place],'raceFlag','kit outing');
 if(!saved){
  note('Finished in '+t.toFixed(2)+' seconds. '+estate.retry());
  option('raceFlag','Race again','No Derby results were saved',startRace);
  option('town','Back to town','',closePanel);
  return
 }
 fieldBanner(farm.horse,horseName(),t.toFixed(2)+' seconds'+(record?'  ·  New best!':''),won);
 note(r.cleared+' of '+hurdles.length+' fences cleared. '+(paid?'You won 25 coins!':won?'You won today’s prize already. Come back tomorrow!':'Watch for the green Jump cue and use your sprints.'));
 option('raceFlag','Race again','Best  ·  '+pony.best.toFixed(2)+' s',startRace);
 option('town','Back to town','',closePanel)
}
