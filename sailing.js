'use strict';
function boatLink(){
 const atDock=onOceanPier(),owned=fleet.owned,store=room?.id==='tools';
 option('skiff',owned?(atDock?'Launch your boat':'Your fishing boat'):'Fishing boat  ·  '+boatPrice+' coins',
  owned?(atDock?'Take the helm  ·  3 islands and 3 fishing grounds':'Pearl Pier  ·  '+fleet.visits.length+' of 3 treasures'):
  store?'Visit islands and fish offshore':'Buy at Copper Tools in town',owned&&atDock?()=>launchBoat():boatPanel)
}
function boatPanel(msg=''){
 if(!adventures.boatsOpen())return adventures.islandQuests();
 dialog('Fishing boat','skiff','kit outing');
 if(typeof msg==='string'&&msg)note(msg);
 fieldBanner('skiff','The Sandpiper',fleet.owned?'Moored at Pearl Pier':'Copper Tools  ·  '+boatPrice+' coins');
 note('Steer with the stick or tap your ocean chart to sail. Go ashore for treasure and catch deep-sea fish. Your regular rod works on board.');
 if(fleet.owned){
  option('skiff',onOceanPier()?'Launch boat':'Go to Pearl Pier','Unlimited trips  ·  No fuel needed',()=>onOceanPier()?launchBoat():goTo('pier'));
  adventures.seaLink();option('seaRod','Ocean journal',fishCount(),()=>fishBook(true));return
 }
 if(room?.id!=='tools')option('can','Visit Copper Tools','Town square  ·  You have '+farm.coins+' coins',()=>goTo('tools'));
 else if(farm.coins<boatPrice)option('basket','Earn '+(boatPrice-farm.coins)+' more coins','Sell catches and crops at Harvest Market',()=>goTo('produce'));
 else estate.pay('coin','Buy boat',boatPrice,'You’ll have '+(farm.coins-boatPrice)+' coins left',()=>{
  fleet.owned=true;return 'The Sandpiper is yours!'
 },text=>{
  skiff.visible=!!fleet.owned;showPennants();boatPanel(text)
 });
 if(room?.id==='tools')option('can','Back to Copper Tools','Shop for equipment',toolsPanel)
}
// Keep the mainland save at the pier. The trip has a separate, validated position.
function recordVoyage(){
 fleet.trip={x:pos.x,z:pos.z,angle:heading,yaw,isle:isles.indexOf(voyage.isle)}
}
function restoreVoyage(){
 if(!fleet.owned||room||!fleet.trip)return;
 const s=fleet.trip;
 if(!onOceanPier()||![s.x,s.z,s.angle,s.yaw].every(Number.isFinite)){delete fleet.trip;return}
 launchBoat(s)
}
function launchBoat(saved=null){
 if(voyage||!fleet.owned||!onOceanPier()||classic.active)return;
 closePanel();warp(homeBuoy.x,homeBuoy.z,0,pi);helpUntil=0;
 voyage={isle:null,speed:0,course:[],target:null};
 if(saved){
  voyage.isle=isles[saved.isle]||null;
  if(seaClear(saved)){
   pos.set(saved.x,voyage.isle?.47:.05,saved.z);heading=saved.angle;yaw=saved.yaw
  }else voyage.isle=null
 }
 pitch=voyage.isle?.46:.32;zoom=8.45;
 dog.root.visible=pawShade.visible=footShade.visible=targetRing.visible=false;
 $('#hud').classList.add('voyaging','hasMap');
 if(simpleUI.on)$('#farmMenuLabel').textContent='Log';
 $('#showMap').title='Ocean chart (M)';$('#showMap').setAttribute('aria-label','Open ocean chart');
 $('#town').setAttribute('aria-label','Dock now at Pearl Pier');
 $('#center').setAttribute('aria-label','Look ahead');
 $('#stick').setAttribute('aria-label','Steer or walk');
 $('#where').hidden=false;
 messageBox.classList.remove('show');
 sailFrame(0);saveFarm();dirty=true;
 if(!saved)tell('Steer or tap the chart to set a course','skiff')
}
function endVoyage(){
 if(!voyage)return;
 closePanel();voyage=null;delete fleet.trip;
 if(simpleUI.on)$('#farmMenuLabel').textContent='Menu';
 $('#hud').classList.remove('voyaging','onIsland');updateText('#run',icon('boot'));$('#run').setAttribute('aria-label','Run');
 $('#showMap').title='Valley map (M)';$('#showMap').setAttribute('aria-label','Open valley map');
 $('#center').setAttribute('aria-label','Face the garden');
 $('#stick').setAttribute('aria-label','Movement stick');
 for(const i of isles)for(const o of i.scenery)o.visible=true;
 mainlandDetail(true);hero.root.rotation.set(0,0,0);footShade.visible=true;
 warp(-18,60.69,0,pi);shoreMotion(clock);syncPeople();horseMotion(0,{air:0},false);
 view(.08);light();markers();refresh(null,clock+1);saveFarm();dirty=true;
 tell('Boat tied up at Pearl Pier','skiff')
}
function cancelCourse(){
 voyage.course=[];voyage.target=null;voyage.speed=0
}
function comeAshore(i){
 if(!voyage||voyage.isle||dist(pos,i)>15.9)return;
 stopMoving();voyage.isle=i;
 pos.set(i.x,.46,i.z-10.68);heading=0;yaw=pi;pitch=.427;zoom=7.65;
 saveFarm();tell(i.name+'  ·  '+i.clue,'isle')
}
function reboard(){
 if(!voyage?.isle)return;
 const berth=boatBerth(voyage.isle);
 stopMoving();voyage.isle=null;heading=pi;yaw=0;pitch=.32;zoom=8.45;
 pos.set(berth.x,.05,berth.z);saveFarm()
}
function islandFind(s){
 if(voyage?.isle!==s.isle||!siteReady(s)||dist(pos,s)>1.9)return;
 stopMoving();const i=s.isle;
 // Do not hide a find or pay an island prize until the slot accepts it.
 const key=s.chest?'Pearl':i.item,before=farm.crate[key],day=fleet.gathered[s.id];
 if(s.chest){
  fleet.visits.push(i.name);farm.coins+=20;
  const all=fleet.visits.length===isles.length;
  if(all)pack('Pearl');
  saveFarm();
  if(!canSave){
   fleet.visits.pop();farm.coins-=20;
   if(before==null)delete farm.crate[key];else farm.crate[key]=before;
   return tell('Treasure not saved. Check System → Backups & transfer.','bag')
  }
  showPennants();
  dialog(all?'Island explorer!':'Treasure found!','coin','kit outing');
  fieldBanner('isle',i.name,fleet.visits.length+' of 3 chests opened',true);
  note('You found 20 coins! '+(all?'You found all three chests and earned a pearl.':'Find all three island chests to earn a pearl.'));
  if(flagEarned(isles.indexOf(i)))note('Look for a new flag on your boat!');
  option('isle','Keep exploring','Look for shiny island finds',closePanel);
  adventures.seaLink();
  option('skiff','Ocean chart','Pick your next stop',seaChart)
 }else{
  fleet.gathered[s.id]=farm.day;pack(i.item);saveFarm();
  if(!canSave){
   if(day==null)delete fleet.gathered[s.id];else fleet.gathered[s.id]=day;
   if(before==null)delete farm.crate[key];else farm.crate[key]=before;
   return tell('Find not saved. Check System → Backups & transfer.','bag')
  }
  tell(i.item+'  ·  Worth '+i.sale+' coins',i.key)
 }
 s.glint.visible=s.root.visible=false;celebrate(s,1.23,s.chest?'coin':i.key)
}
const seaObstacles=[...isles.map(i=>({x:i.x,z:i.z,r:12.85})),...banks.map(b=>({x:b.x,z:b.z,r:1.94}))];
function seaClear(p){
 const i=voyage.isle,d=seaLimits;
 if(i){
  if(dist(i,p)>9.67&&!(Math.abs(i.x-p.x)<.92&&p.z>=i.z-14.13&&p.z<=i.z-8.94))return false;
  return !i.blocks.some(b=>dist(p,b)<b.r)
 }
 return p.x>=d.left&&p.x<=d.right&&p.z>=d.top&&p.z<=d.bottom&&!seaObstacles.some(o=>dist(o,p)<o.r)
}
// Plan a short path around islands, buoys or trees. Each straight segment is
// checked against the same shoreline and walkable deck as manual steering.
function seaLine(a,b){
 const n=Math.ceil(dist(a,b)*4);
 for(let k=1;k<=n;k++)if(!seaClear({x:mix(a.x,b.x,k/n),z:mix(a.z,b.z,k/n)}))return false;
 return true
}
function seaPath(p){
 if(!seaClear(p))return null;
 if(seaLine(pos,p))return [p];
 const i=voyage.isle,points=[pos,p];
 if(i)points.push({x:i.x,z:i.z-9.42},{x:i.x,z:i.z-7.4});
 for(let o of i?i.blocks:seaObstacles){
  const n=o.r>6?16:8;
  for(let j=0;j<n;j++){
   const a=tau*j/n,r=o.r/Math.cos(pi/n)+.19;
   const v={x:o.x+r*Math.sin(a),z:o.z+r*Math.cos(a)};
   if(seaClear(v))points.push(v)
  }
 }
 const cost=[0],used=new Set(),parent=[];
 while(true){
  let next=-1,best=Infinity;
  for(let k=0;k<points.length;k++){
   const guess=cost[k]+dist(points[k],p);
   if(!used.has(k)&&guess<best){best=guess;next=k}
  }
  if(next<0)return null;
  if(next===1){
   const path=[];for(let k=1;k;k=parent[k])path.unshift(points[k]);
   return path
  }
  used.add(next);
  for(let k=1;k<points.length;k++)if(!used.has(k)){
   const d=cost[next]+dist(points[next],points[k]);
   if(d<(cost[k]??Infinity)&&seaLine(points[next],points[k])){cost[k]=d;parent[k]=next}
  }
 }
}
function seaGo(p,action=null){
 const route=seaPath(p);
 if(!route){tell(voyage.isle?'Try the sand near the path':'Choose open water or an island','compass');return}
 stopMoving();voyage.course=route;voyage.target=action;
}
function setCourse(stop){
 if(!voyage)return;
 closePanel();
 if(voyage.isle===stop){if(nextFind())seekFind();return}
 if(voyage.isle)reboard();
 if(stop===homeBuoy)return seaGo(homeBuoy,endVoyage);
 if(isles.includes(stop))return seaGo(boatBerth(stop),()=>comeAshore(stop));
 if(banks.includes(stop))return seaGo({x:stop.x-3.36,z:stop.z+.65},fishPanel)
}
function nextFind(){
 const i=voyage.isle;
 return i.sites.filter(siteReady).sort((a,b)=>dist(a,pos)-dist(b,pos))[0]
}
function seekFind(s=nextFind()){
 if(!s)return reboard();
 seaGo(s,()=>islandFind(s))
}
function closestLand(){
 return isles.find(i=>dist(i,pos)<15.9)
}
function seaIntent(){
 const i=voyage.isle;
 if(voyage.course.length)return ['exit','Stop',stopMoving];
 if(i){
  const s=nextFind();
  if(s&&dist(s,pos)<1.9)return [s.chest?'coin':i.key,s.chest?'Open':'Collect',()=>islandFind(s)];
  if(!s)return ['skiff','Board',reboard];
  return [s.chest?'coin':i.key,s.chest?'Chest':'Find',()=>seekFind(s)]
 }
 const near=closestLand();
 if(near)return ['isle','Land',()=>comeAshore(near)];
 if(waterAt(pos))return ['seaRod','Fish',fishPanel];
 
 return ['seaRod','Go fish',()=>setCourse(pos.x< -18?banks[0]:banks[1])]
}
function seaAction(){if(voyage&&!panel.open)seaIntent()[2]()}
function seaTap(x,y){
 const i=voyage.isle;
 const hit=(o,h,w)=>{const v=project(o.x,h,o.z);return v.visible&&Math.hypot(v.x-x,v.y-y)<w};
 if(i){
  for(let s of i.sites)if(siteReady(s)&&(hit(s,.94,39)||hit(s,1.84,29)))return seekFind(s);
  if(hit(boatBerth(i),.98,48))return reboard()
 }else{
  for(let b of banks)if(hit(b,1.3,32))return setCourse(b);
  if(hit(pierStop,1.24,37))return setCourse(homeBuoy);
  for(let land of isles)if(hit(land,2.36,43))return setCourse(land)
 }
 const p=rayToGround(x,y,i?.44:.05);
 if(!p)return;
 if(!i){
  const land=isles.find(o=>dist(p,o)<12.85);
  if(land)return setCourse(land);
  const b=banks.find(o=>dist(p,o)<2);
  if(b)return setCourse(b);
  if(p.z<66&&Math.abs(p.x+18)<5)return setCourse(homeBuoy)
 }
 seaGo(p)
}
function steerBoat(dt){
 const v=voyage,i=v.isle;
 const held=(a,b)=>Number(keys.has(a)||keys.has(b));
 const dx=axisX+held('d','arrowright')-held('a','arrowleft'),dz=axisY+held('s','arrowdown')-held('w','arrowup');
 const fast=running||keys.has('shift'),top=i?(fast?5.62:3.7):(fast?12:8.25);
 const power=Math.min(1,Math.hypot(dx,dz)),old=pos.clone();
 let done;
 if(power>.1){
  v.course=[];v.target=null;autoYaw=null;
  const a=Math.atan2(dx,dz)+yaw;
  heading=nearAngle(heading,a,1-Math.exp(-dt*(i?19:8.8)));
  v.speed=mix(v.speed,top*power,1-Math.exp(-dt*(i?20:5.2)));
  const step=v.speed*dt,angle=i?a:heading,n=Math.ceil(step/.156);
  for(let j=0;j<n;j++){
   const x=pos.x+Math.sin(angle)*step/n,z=pos.z+Math.cos(angle)*step/n;
   if(seaClear({x,z:pos.z}))pos.x=x;
   if(seaClear({x:pos.x,z}))pos.z=z
  }
 }else if(v.course.length){
  const p=v.course[0],d=dist(p,pos),a=Math.atan2(p.x-pos.x,p.z-pos.z);
  heading=nearAngle(heading,a,1-Math.exp(-dt*10));
  if(!touches.size&&d>1.68)autoYaw=a-pi;
  const f=Math.min(1,dt*top/Math.max(.00001,d));
  pos.x=mix(pos.x,p.x,f);pos.z=mix(pos.z,p.z,f);
  if(f>=1){
   v.course.shift();
   if(!v.course.length){done=v.target;v.target=null;autoYaw=null}
  }
 }else v.speed=0;
 moveSpeed=dt?dist(old,pos)/dt:0;
 if(done)done()
}
// Large mainland batches have bounding spheres far bigger than the coastline.
function mainlandDetail(enabled){
 for(const layer of [staticLayer,farLayer,plants])layer.visible=enabled
}
function seaView(dt){
 if(autoYaw!==null)yaw=nearAngle(yaw,autoYaw,1-Math.exp(-dt*4.5));
 const i=voyage.isle,tilt=clamp(pitch,.184,1.07);
 const length=Math.max(5.85,zoom)*(i?1:1.26)*(camera.aspect<.78?1.19:1);
 const h=length*Math.cos(tilt),look=i?1.93:2.16;
 camera.position.set(pos.x+Math.sin(yaw)*h,look+length*Math.sin(tilt),pos.z+Math.cos(yaw)*h);
 camera.lookAt(pos.x,look,pos.z);camera.updateMatrixWorld();sky.position.copy(camera.position);
 mainlandDetail(pos.z<121&&Math.cos(yaw)>-.83);
 for(const land of isles)for(const o of land.scenery){
  const a=land.x+o.position.x-pos.x,b=land.z+o.position.z-pos.z;
  const depth=a*Math.sin(yaw)+b*Math.cos(yaw);
  o.visible=depth<=.54||depth>h+1.7||Math.abs(a*Math.cos(yaw)-b*Math.sin(yaw))>1.54||look+depth*Math.tan(tilt)>5.93
 }
 targetRing.visible=!!voyage.course.length;
 if(targetRing.visible){
  const p=voyage.course.at(-1);targetRing.position.set(p.x,i?.55:.19,p.z)
 }
}
function sailFrame(dt){
 steerBoat(dt);
 if(!voyage)return;
 districts.focus(pos);
 const walking=voyage.isle,t=quietMotion.matches?0:clock;
 shoreMotion(clock);
 hero.root.rotation.set(0,heading,0);
 footShade.visible=!!walking;
 if(walking){
  pos.y=.46;
  hero.root.position.copy(pos);
  footShade.position.set(pos.x,.477,pos.z);
  hero.animate(dt,clock,moveSpeed,moveSpeed>4,{})
 }else{
  const fast=Math.min(1,moveSpeed/10),bob=.056+.046*Math.sin(t*1.73)+.031*Math.sin(t*3.25);
  const slope=quietMotion.matches?0:.029*Math.sin(t*1.79)-fast*.049;
  pos.y=bob;
  skiff.position.copy(pos);skiff.rotation.set(slope,heading,.026*Math.sin(t*2.03),'YXZ');
  seaWake.position.set(pos.x,0,pos.z);seaWake.rotation.y=heading;
  seaWake.scale.z=.64+.42*fast;seaWake.visible=moveSpeed>.1;
  hero.root.position.set(0,.58,-.276).applyQuaternion(skiff.quaternion).add(pos);
  hero.root.rotation.copy(skiff.rotation);
  hero.animate(dt,clock,0,false,{helm:true})
 }
 light();seaView(dt);showGesture();seaHud()
}

// The same destinations drive the chart, mini-map and assisted sailing.
function seaChart(){
 if(!voyage)return;
 if(panel.open&&panel.classList.contains('oceanChart'))return closePanel();
 dialog('Ocean chart','skiff','oceanChart');
 const i=voyage.isle;
 const chart=document.createElement('div');chart.className='chartPaper';
 content.append(chart);
 const cx=x=>50+(x+18)*.974,cz=z=>11+(z-66)*.997;
 const ripple=Array.from({length:84},(_,j)=>'<path d="M'+(j*173%400)+' '+(j*49%321+9)+'q6 4 12 0t12 0" fill="none" stroke="#b6fafd" stroke-width="2" opacity=".4"/>').join('');
 chart.innerHTML='<svg class="chartArt" viewBox="0 0 400 328" preserveAspectRatio="none" aria-hidden="true"><path fill="#37b5c2" d="M0 0H400V328H0Z"/><path d="M0 169Q74 57 195 133T400 156V330H0Z" fill="#197eac"/><path d="M0 238Q100 195 200 229T400 219V332H0Z" fill="#27689d"/>'+ripple+'<path d="M0 0H400V12Q330 27 211 12T0 17Z" fill="#ffe396" stroke="#cffbdb" stroke-width="5"/><path d="M195 0h10v36h-10Z" fill="#c68649" stroke="#855635" stroke-width="2"/><path d="M200 36L138 77 89 133 200 172 313 142 262 77 200 36V268" stroke="#fff7cb" opacity=".82" stroke-dasharray="4 6" stroke-width="2.5" fill="none"/></svg>';
 for(const stop of [homeBuoy,...banks,...isles]){
  const b=document.createElement('button'),land=isles.includes(stop);
  const label=stop.name;
  b.className=land?'chartIsland':stop===homeBuoy?'chartPort':'chartWater';
  b.style.left=cx(stop.x)+'%';b.style.top=cz(stop.z)+'%';
  b.style.setProperty('--accent',stop.paint||stop.tint||'#9e6132');
  b.innerHTML=icon(land?'isle':stop===homeBuoy?'skiff':'seaRod')+'<span>'+label+(fleet.visits.includes(label)?' ✓':'')+'</span>';
  b.setAttribute('aria-label',(land?'Land on ':stop===homeBuoy?'Return to ':'Fish at ')+label);
  b.onclick=()=>setCourse(stop);chart.append(b)
 }
 const dot=document.createElement('div');dot.className='chartPlayer';dot.title='You';
 dot.style.left=cx(pos.x)+'%';dot.style.top=cz(pos.z)+'%';chart.append(dot);
 const side=document.createElement('div');side.className='chartDetails';content.append(side);
 function row(id,title,sub,cb){side.append(option(id,title,sub,cb))}
 const title=document.createElement('strong');
 title.textContent=(i?.name||waterAt(pos)?.name||'Pearl Pier')+'  ·  '+formatTime();side.append(title);
 const help=document.createElement('p');help.textContent='Tap an island to land, or a fish to sail out and cast. Steer with the stick to take over.';side.append(help);
 if(i){
  const s=nextFind();
  if(s)row(s.chest?'coin':i.key,'Explore '+i.name,s.chest?'Find the chest':i.item+'  ·  '+i.sale+' coins each',()=>{closePanel();seekFind(s)});
  row('skiff','Board your boat','Back to the island jetty',()=>{closePanel();reboard()})
 }else if(waterAt(pos))row('seaRod','Fish here',catchLimit()+' catches left today',fishPanel);
 row('basket','Fish journal',fishCount(),()=>fishBook(true));
 row('coin','Island treasures  ·  '+fleet.visits.length+' / 3',fleet.visits.length===3?'Pearl earned!':'Open all three chests for a pearl',islandLog);
 row('skiff','Return to Pearl Pier','Tie up now and keep your finds',endVoyage)
}
function islandLog(){
 dialog('Island treasures','isle');
 adventures.seaLink();
 option('menu','System','Difficulty, controls and backups',play.open);
 note('Open each island’s treasure chest once for 20 coins. Find all three to earn a pearl. Smaller finds return every morning.');
 for(const i of isles)option(i.key,i.name+(fleet.visits.includes(i.name)?'  ✓':''),i.item+'  ·  '+i.sites.filter(s=>!s.chest&&siteReady(s)).length+' left today',()=>setCourse(i));
 option('atlas','Ocean chart','Choose a fishing ground or return home',seaChart)
}
function drawRadar(){
 const dial=$('#miniMap'),ctx=dial.getContext('2d');
 if(!ctx)return;
 const sc=dial.width/128,r=voyage.isle?3.22:1.09;
 ctx.setTransform(sc,0,0,sc,sc*64,sc*64);
 ctx.fillStyle='#2089b1';ctx.fillRect(-64,-64,128,128);
 ctx.save();ctx.rotate(yaw);
 const dot=(x,z,n,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,z,n,0,tau);ctx.fill()};
 const here=o=>[(o.x-pos.x)*r,(o.z-pos.z)*r];
 const north=(66-pos.z)*r;
 ctx.fillStyle='#61c6d0';ctx.fillRect(-100,north-96,200,96);
 ctx.fillStyle='#ffdb83';ctx.fillRect(-100,north-115,200,105);
 ctx.fillStyle='#a16a38';ctx.fillRect((-18-pos.x)*r-2,north-16,4,15);
 for(let k of banks){const [x,z]=here(k);dot(x,z,5.67,'#fffbdd');dot(x,z,4.13,k.tint);dot(x,z,1.77,'white')}
 for(let i of isles){
  const [x,z]=here(i);
  dot(x,z,13*r,'#55d4d4');dot(x,z,11*r,'#fff2b2');dot(x,z,8*r,i.paint);
  ctx.fillStyle='#935934';ctx.fillRect(x-1.28*r,z-14*r,2.56*r,r*6);
  if(voyage.isle===i)for(let s of i.sites)if(siteReady(s))globalDot(s,s.chest?'#ffcc34':'#fffed9');
  if(voyage.isle===i)globalDot(boatBerth(i),'#ff6925')
 }
 function globalDot(o,c){const [x,z]=here(o);dot(x,z,4.6,'#4a3841');dot(x,z,3.17,c)}
 if(voyage.course.length){
  ctx.strokeStyle='white';ctx.lineWidth=2.36;ctx.setLineDash([5,3]);ctx.beginPath();ctx.moveTo(0,0);
  for(const p of voyage.course)ctx.lineTo(...here(p));ctx.stroke();ctx.setLineDash([]);
  globalDot(voyage.course.at(-1),'#ff6925')
 }
 ctx.restore();
 ctx.save();ctx.rotate(yaw+pi-heading);
 ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(7,9);ctx.lineTo(0,5);ctx.lineTo(-7,9);ctx.closePath();
 ctx.strokeStyle='white';ctx.lineWidth=3.7;ctx.stroke();ctx.fillStyle='#093f77';ctx.fill();ctx.restore();
 const x=53*Math.sin(yaw),y=-53*Math.cos(yaw);
 dot(x,y,8,'#134860');ctx.fillStyle='white';ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('N',x,y+.5)
}
function seaHud(){
 const [key,label]=seaIntent(),i=voyage.isle;
 $('#hud').classList.toggle('onIsland',!!i);
 updateText('#time',icon(forecast(farm.day)?weatherIcon(farm.day):farm.minutes<1120?'sun':'moon')+'<span>Day '+farm.day+'<small>'+formatTime()+'</small></span>');
 updateText('#wallet',icon('coin')+farm.coins);updateText('#town',icon('skiff')+' Pier');
 updateText('#where',i?.name||waterAt(pos)?.name||'Pearl Sound');
 updateText('#goal',i?icon('skiff')+'Board boat':icon('atlas')+'Ocean chart');
 updateText('#action',icon(key)+label);$('#action').classList.toggle('near',!!i||!!waterAt(pos));
 updateText('#run',icon(i?'boot':'throttle'));
 $('#run').setAttribute('aria-label',i?'Run':'Fast boat');
 if(clock-(voyage.radarAt??-1)>.042){drawRadar();voyage.radarAt=clock}
}
// Reuse the outdoor controls, keeping valley-only actions off the water.
$('#hud').addEventListener('click',e=>{
 if(!voyage)return;
 const id=e.target.closest('button')?.id;
 if(!id||id==='run')return;
 e.stopImmediatePropagation();
 if(id==='action')seaAction();
 else if(id==='town')endVoyage();
 else if(id==='goal'&&voyage.isle)reboard();
 else if(id==='center'){autoYaw=heading-pi;pitch=voyage.isle?.42:.3;zoom=8.4}
 else if(id==='bag')islandLog();
 else seaChart()
},true);
