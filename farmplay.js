'use strict';
// Full-screen field activities share the main WebGL canvas. Only the controls
// for the current task are mounted. Closing restores the previous view.
const farmPlay=(()=>{
 const {d,K,F,B,field,page,btn,row,el}=croft;
 let run=null,workDog;
 function playArea(name,label,auto,back){
  closePanel();stopMoving();sound.motor(null);
  const screen=el(document.body,'cfGame'),overlay=el(screen,'cfTop');
  const x=btn(overlay,'×',()=>exit(back));x.setAttribute('aria-label','Leave activity');
  const info=btn(overlay,name,()=>play.open()),right=btn(overlay,label,()=>auto());
  info.className='cfInfo';info.setAttribute('aria-label','Pause and open System');
  const bar=el(screen,'cfControls'),r=run={screen,bar,info,right,back,time:0,scene:new T.Scene(),cam:new T.PerspectiveCamera(48,1,.15,120),owned:true};
  document.body.classList.add('cfPlaying');r.scene.background=new T.Color(0xa6ddec);
  const sun=new T.DirectionalLight(0xffebba,2.15);sun.position.set(-9,18,4);r.scene.add(sun,new T.HemisphereLight(0xfffcf3,0xffd6aa,1.87));
  r.scene.fog=new T.Fog(0xa6ddec,42,78);
  return r
 }
 function exit(next,checked=false){
  const r=run;if(!r)return;run=null;
  r.screen.remove();document.body.classList.remove('cfPlaying');
  if(r.owned)r.scene.traverse(m=>{if(m.geometry&&m.userData.cfBatch)m.geometry.dispose()});
  r.cleanup?.();dirty=true;if(!checked)saveFarm();if(machinery.active)machinery.tick(.01);else{light();view(.01);renderer.render(scene,camera)}
  if(next)next()
 }
 function bat(g){bake(g,false);if(g.children[0])g.children[0].userData.cfBatch=true;return g}
 addEventListener('keydown',e=>{if(!run||play.paused)return;e.stopImmediatePropagation();if(e.key.toLowerCase()==='p'){play.open();return};if(e.key==='Escape'){e.preventDefault();exit(run.back)}else if(e.key.startsWith('Arrow'))run.key?.(e.key.slice(5))},true);
 function tick(dt){
  const r=run;if(!r)return;
  r.time+=dt;r.cam.aspect=innerWidth/innerHeight;r.cam.updateProjectionMatrix();r.update(dt);if(run!==r)return;
  const old=surface.contactMap.value;surface.contactMap.value=null;
  try{renderer.render(r.scene,r.cam)}finally{surface.contactMap.value=old}
 }
 function map(f,mode){
  const map=el(content,'rdPlot cfPlot');map.style.gridTemplateColumns='repeat('+f.passes*3+',1fr)';
  const data=d.years[f.index]?.[Math.floor((farm.day-1)/7)];
  for(const i of f.ids){
   const b=B(i),n=farm.soil.plots[i]?.n??50,v=data?.plots[i]||0;
   const col=mode===1?(b?.wet?'#368dd6':dry(b)?'#ba6239':'#ded8bb'):mode===2?(v>2?'#327553':v?'#edac41':'#ded8bb'):mode===3?(d.marks[i]?'#a85336':'#77b360'):b?.stress||soilCare.weeds(i)?'#b43b31':n>=85?'#176953':n>=60?'#80b75d':'#eda941';
   const e=el(map,'','','i');
   e.style.cssText='background:'+col+';grid-column:'+(machinery.laneOf(i)*3+3-i%3)+';grid-row:'+(f.size/3-Math.floor(((i-f.first)%f.size)/3));
  }
 }
 function scout(f=field(),mode=0,msg=''){
  page('Field scout','compass',croft.hub,msg);
  const select=el(content,'rdInput','','select');select.setAttribute('aria-label','Choose field');
  for(const q of F()){const item=el(select,'',q.name,'option');item.value=q.index;item.selected=q===f}
  select.onchange=()=>scout(machinery.sections[+select.value],mode);
  const r=row();['Health','Water','Yield','Ruts'].forEach((s,i)=>btn(r,s,()=>scout(f,i),mode===i));
  map(f,mode);
  const weak=f.ids.filter(i=>soilCare.canFeed(i)&&(farm.soil.plots[i].n<60)),rough=f.ids.filter(i=>d.marks[i]);
  note([weak.length+' hungry plots in amber. Red means weeds or stress. Green means good soil.',f.ids.filter(i=>dry(B(i))).length+' thirsty plots in brown. Blue means watered.', 'This season · Dark green means 3+ picked. Yellow means 1–2. Cream means unpicked.',rough.length+' compacted plots in brown. Plow or loosen them to restore traction.'][mode]);
  if(mode===2){
   const history=d.years[f.index]||{};
   for(const [k,v] of Object.entries(history).reverse())note(seasons[k%4]+' · Year '+(1+Math.floor(k/4))+' · '+v.qty+' picked · '+(v.qty/v.n).toFixed(1)+' per plot')
  }
  option('acresCamera','Fly drone',d.scanned[f.index]===farm.day?'Survey complete · Fly again':'Drag to fly. Visit all strips to earn 3 XP.',()=>fly(f));
  const n=Math.min(farm.soil.fertilizer,weak.length);
  option('earth','Spot fertilize',n?'Use '+n+' portions on the hungriest soil':'Needs fertilizer and hungry plots',()=>{
   for(const i of weak.sort((a,b)=>farm.soil.plots[a].n-farm.soil.plots[b].n).slice(0,n))if(soilCare.feed(i,'fertilizer'))redraw(i);
   saveFarm();scout(f,0,n+' plots fed.')
  },!n);
  if(weak.length&&!n)croft.pay('sprout','Get fertilizer',3*weak.length,'One portion per hungry plot',()=>{farm.soil.fertilizer+=weak.length;scout(f)});
  if(rough.length)option('plow','Loosen ruts','Restore compacted plots for free',()=>{for(const i of rough){delete d.marks[i];redraw(i)}saveFarm();scout(f,3)});
  option('tractor','GPS route','Plow, plant or harvest each available strip',()=>route(f));
  option('drop','Field care','Weeds, crop stress and moisture',()=>estate.crops(f))
 }
 function redraw(i){if(i<24)drawBed(i);machinery.soilChanged(i)}
 function route(f,zone){
  const back=()=>zone?farmTeam.blocks(f.index,zone):scout(f);
  page(zone?'Field '+zone:'GPS route','tractor',back);
  note(f.name+(zone?' · Only the squares marked '+zone+' will be worked.':' · Automatic turns for this job. Your usual settings return afterwards.'));
  let auto=true;
  if(zone){
   const a=row(),modes=['Drive myself','GPS'];
   const refresh=()=>Array.from(a.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===Number(auto)));
   modes.forEach((label,i)=>btn(a,label,()=>{auto=!!i;refresh()}));refresh()
  }
  const seed=el(content,'rdInput','','select');seed.setAttribute('aria-label','Route seed');
  seeds.forEach((s,i)=>{const o=el(seed,'',s.name+' · '+croft.supply(i)+' seeds','option');o.value=i;o.selected=K.seed===i});
  for(const [id,name] of [['plow','Plow'],['drill','Plant'],['header','Harvest']]){
   const q=f.ids.filter(i=>!zone||croft.section(i)===zone).filter(i=>id==='plow'?!B(i)&&!machinery.tilled(i):id==='drill'?machinery.tilled(i):ready(B(i))).length;
   option(id,name+' · '+q+' plots',K.tractor&&K[id]?'Start route':'Get equipment at Copper Tools',()=>fieldDesk.launch({field:f.index,id,seed:+seed.value,auto,zone}),!q)
  }
 }
 function fly(f){
  const outside=!machinery.active,road=greenroads.d,park=road.park,valley=road.valley,drive=greenroads.driving;
  const viewBefore={pitch,zoom,yaw,autoYaw};
  if(outside){closePanel();if(voyage)endVoyage();if(room)leaveRoom();machinery.enter('gate')}
  const a=machinery.zone,r=playArea('Drone','Survey',()=>{r.auto=!r.auto;r.right.textContent=r.auto?'Steer':'Survey'},()=>scout(f));
  r.owned=false;r.scene=a.scene;
  if(outside)r.cleanup=()=>{
   machinery.leave();road.park=park;
   if(valley){road.valley=valley;greenroads.showMachine();if(drive)greenroads.ride()}
   ({pitch,zoom,yaw,autoYaw}=viewBefore)
  };
  const seen=new Set(),lanes=[...new Set(f.ids.map(machinery.laneOf))];
  let x=f.start,z=(f.north+f.south)/2,alt=16,tx=x,tz=z;
  const go=(xx,zz)=>{tx=clamp(xx,f.start-2,f.start+6*(f.passes-1)+2);tz=clamp(zz,f.north+1,f.south-1)};
  const steer=e=>{r.auto=false;r.right.textContent='Survey';go(f.start-2+(f.passes*6-2)*e.clientX/innerWidth,f.north+(f.south-f.north)*e.clientY/innerHeight)};
  r.screen.onpointerdown=e=>{if(e.target===r.screen){r.screen.setPointerCapture(e.pointerId);steer(e)}};
  r.screen.onpointermove=e=>{if(r.screen.hasPointerCapture(e.pointerId))steer(e)};
  el(r.screen,'cfAim','＋');
  btn(r.bar,'Closer',()=>alt=Math.max(7,alt-4));btn(r.bar,'Field map',()=>exit(()=>scout(f)));btn(r.bar,'Higher',()=>alt=Math.min(32,alt+4));
  r.key=k=>{r.auto=false;go(tx+6*((k==='Right')-(k==='Left')),tz+4.8*((k==='Down')-(k==='Up')))};
  r.update=dt=>{
   if(r.auto){const n=lanes.find(l=>!seen.has(l));if(n!=null)go(f.start+6*n,(f.north+f.south)/2)}
   x=mix(x,tx,1-Math.exp(-dt*4));z=mix(z,tz,1-Math.exp(-dt*4));
   r.cam.position.set(x,alt,z+alt*.43);r.cam.lookAt(x,0,z);
   const k=lanes.find(l=>Math.abs(f.start+6*l-x)<1.33);
   if(k!=null)seen.add(k);
   const i=f.ids.reduce((b,i)=>dist(a.cells[i].position,{x,z})<dist(a.cells[b].position,{x,z})?i:b),b=B(i);
   const done=seen.size===lanes.length;
   if(done&&d.scanned[f.index]!==farm.day){d.scanned[f.index]=farm.day;horizon.add(3);saveFarm()}
   r.info.textContent=(done?'Surveyed':seen.size+'/'+lanes.length+' strips')+' · '+(b?.stress|| (soilCare.weeds(i)?'Weeds':dry(b)?'Thirsty':ready(b)?'Ripe':b?seeds[b.id].name:'Soil '+farm.soil.plots[i].n+'%'))
  }
 }
 const deals=[
  ['plow','Plow the new field',0,18],['header','Harvest before rain',2,27],['baler','Bale and haul hay',1,24],['tractor','Clear stones and stumps',4,20],['drill','Sow the spring rows',3,22]
 ];
 function offers(msg=''){
  page('Neighbour jobs','orders',croft.hub,msg);
  note('One job per neighbour each day. Steer or use Auto. Borrowing is free. Bring your own equipment for 8 extra coins.');
  deals.forEach(([tool,title,id,reward],n)=>{
   const done=d.rounds[n]===farm.day,own=K.tractor&&K[tool];
   option(tool,villagers[id].name+' · '+friendFarms[id].name,done?'Done today':title+' · '+(reward+(own?8:0))+' coins',()=>{
    page(title,tool,()=>offers());
    note((n===2?'Make seven bales, then haul the load to the barn. ':'')+'Steer towards the gold markers. Finish in '+limit()+' seconds for 10 extra coins. Take as long as you need for the regular payment.');
    option(tool,own?'Bring my machine':'Borrow a machine',friendFarms[id].name+' · Play in 3D',()=>contract(n,own));
    if(own)option('tractor','Borrow instead','Try the loan machine for base pay',()=>contract(n,false))
   },done)
  })
 }
 const limit=()=>[65,45,32][play.mode()];
 function land(r,colour){
  const g=group(r.scene);
  box(g,colour,0,-.28,0,99,.52,99);
  for(let i=-4;i<=4;i++){
   for(const side of [-1,1]){
    const x=side*(13+Math.sin(i)*1.38),z=i*5;
    tube(g,0x925633,x,1.2,z,.29,.39,2.5);
    for(let j=0;j<2;j++)tube(g,j?0x579347:0x286851,x,2.5+j*1.5,z,.1,2.28-.43*j,3.57,8);
    box(g,0xe8be82,side*10,.8,z,.24,1.68,.24)
   }
  }
  for(const side of [-1,1])for(const y of [.58,1.17])box(g,0xffdeac,side*10,y,0,.15,.18,40);
  bat(g)
 }
 function contract(n,own){
  if(d.rounds[n]===farm.day)return;
  const [tool,title,id,reward]=deals[n],r=playArea(title,'Auto',toggle,()=>offers());
  land(r,0x8ebe57);
  const colors=[0x38865c,0xc5782f,0x9b5db0,0xc8453c,0x227b95],colour=own?0xd04532:colors[id];
  const rig=yards.rig(r.scene,tool,colour),w=own?Math.max(1,Math.min(3,K[tool+'Tier']||K.tractorTier||1)):1;
  r.cleanup=()=>yards.disposeRig(rig);
  const g=group(r.scene),house=friendFarms[id];
  box(g,house.paint,0,2.1,-22,9.6,4.2,5.8);
  for(const s of [-1,1])box(g,house.accent,s*2.52,5.1,-22,5.57,.34,6.73,-s*.39);
  box(g,0x805339,0,1.6,-19,2.6,3.2,.2);
  for(let x of [-3,3])box(g,0xffedc3,x,2.55,-19,1.4,1.4,.2);
  box(g,n===2?0x83b34a:0x975632,0,.025,0,15,.05,30);
  bat(g);
  const marks=Array.from({length:10},(_,i)=>{
   const x=4*((i*2+n)%3-1),z=13.5-i*3,root=group(r.scene,x,.07,z);
   if(n===1)for(let s=-4;s<=4;s++)for(let j=-2;j<=2;j++)box(root,j%2?0xf6b42a:0xffdf59,s*.39,.55,j*.42,.13,1.1,.11);
   if(n===2&&i<7)for(let j=-1;j<=1;j++)oval(root,0xd5bd53,0,.3,j*.66,3.58,.67,.81);
   if(n===3){if(i%2)gem(root,0x73797b,0,.55,0,2.48,1.64,2);else tube(root,0x945330,0,.73,0,.72,.93,1.46)}
   if(n===4||n===0)box(root,n?0xba7942:0x88ae50,0,.06,0,3.94,.12,2.97);
   bat(root);
   const ringMark=ring(root,0xffda3f,0,2.45,0,.72,.135);
   return {x,z,root,ringMark}
  });
  let lane=1,x=0,z=17,hit=0,move=true,index=0,combo=0;
  const next=()=>marks[index];r.auto=!play.mode();
  function toggle(){r.auto=!r.auto;move=true}
  function steer(i){lane=clamp(i,0,2);r.auto=false;move=true}
  r.key=k=>steer(lane+(k==='Left'?-1:1));
  for(let i=0;i<3;i++)btn(r.bar,['← Left','Middle','Right →'][i],()=>steer(i));
  r.screen.onpointerdown=e=>{if(e.target===r.screen)steer(Math.floor(e.clientX/innerWidth*3))};
  r.update=dt=>{
   r.right.textContent=r.auto?'Steer':'Auto';
   const target=next();
   for(const [j,v] of marks.entries())v.ringMark.visible=j===index;
   if(r.auto){lane=target.x/4+1;move=true}
   const dx=clamp((lane-1)*4-x,-dt*8,dt*8);x+=dx;
   if(move)z=Math.max(target.z,z-dt*[2.2,3.2,4][play.mode()]);
   target.ringMark.rotation.y=Math.sin(r.time*2)*.59;
   if(z<=target.z){
    if(Math.abs(x-target.x)<1.22+w*.47){
     target.root.visible=false;const g=group(r.scene,target.x,.08,target.z);
     if(n===2){
       if(hit<7){
        const hay=group(rig.root,0,1.63+Math.floor(hit/4)*.81,-3.16);
        hay.position.x=(hit%4-(hit<4?1.5:1))*.82;
        tube(hay,0xffd467,0,0,0,.43,.43,1.39,12).rotation.x=pi/2;
        for(const z of [-.36,.36])tube(hay,0xb07034,0,0,z,.44,.44,.06,12).rotation.x=pi/2;
        bat(hay)
       }else for(const side of [-1,1])box(g,0xffe49f,side*.66,.06,0,.24,.05,1.76,0).rotation.y=side*.88
      }
     else for(let j=-3;j<=3;j++){
      box(g,n===3?0x87af4b:0x733f28,j*.53,.06,0,.35,.14,2.94);
      if(n===4||n===1)for(let k=-2;k<=2;k++)gem(g,n===4?0xe6c070:0xffdf68,j*.53,.19,k*.53,.13,.23,.14)
     }
     if(g.children.length)bat(g);hit++;index++;combo++;
     if(hit===marks.length){
      const pay=reward+(own?8:0)+(r.time<=limit()?10:0);d.rounds[n]=farm.day;
      farm.coins+=pay;farm.deliveries.rep+=2;horizon.add(5);
      if(farm.friends[id])farm.friends[id].hearts=Math.min(5,(farm.friends[id].hearts||0)+1);
      return exit(()=>offers(villagers[id].name+' says thanks! +'+pay+' coins · +2 reputation'))
     }
    }else{move=false;combo=0}
   }
   rig.root.position.set(x,.18,z);rig.root.rotation.y=pi-dx*1.9;yards.spin(rig,dt,move?3:0);
   const zoom=Math.max(1,.81/r.cam.aspect);
   r.cam.position.set(x*.23,9.2*zoom,z+10.8*zoom);r.cam.lookAt(x*.2,.3,z-3.2);
   r.info.textContent=(n===2&&hit>=7?'Haul · ':'')+(r.auto?friendFarms[id].name:['← Left','Middle','Right →'][laneFor(next().x)])+' · '+hit+'/10'+(r.time<limit()?' · '+Math.ceil(limit()-r.time)+'s':'')
  }
  function laneFor(x){return x/4+1}
 }
 const paddocks=['Clover','Brook','Hill'];
 function dogMenu(msg=''){
  const level=farmDogs.level()+1;
  page('Working dog','pawPrint',machinery.active?croft.hub:()=>farmDogs.desk(),msg);
  note(farmDogs.name()+' · Level '+level+' · Open the gate, then tap Whistle once per animal. Tap the grass to steer or use Auto.');
  const herd=farm.country.paddock;
  paddocks.forEach((p,i)=>option(i===1?'cow':'sheep',p+' pasture',i===herd?'Training run · '+farm.country.yards[i]+'% grass':'Move herd · '+farm.country.yards[i]+'% grass',()=>herding(i)));
  option('barn','Bring everyone inside',d.shelter===farm.day?'Safe in Sunny Barn':forecast(farm.day+1)===2?'Storm tomorrow!':'Rest cattle and sheep in the barn',()=>herding(3),d.shelter===farm.day);
  option('compass','Find a stray','Look for the missing sheep and lead it to the gate',()=>herding(4));
  option('star','Herding cup','Three animals · '+(d.best?'Best '+d.best+' seconds':'Try for a ribbon'),()=>herding(5));
  farmDogs.report(dogMenu);
  if(chapter()>=7)option('cow','Animal care','Feed, bedding and health',()=>farmlife.herd())
 }
 function herding(mode){
  if(chapter()<5||run)return;
  let focus=null;
  const r=playArea('Herding','Auto',()=>{focus=null;r.auto=!r.auto},()=>dogMenu());
  const level=farmDogs.level();
  land(r,0x87b94e);
  const gates=[],fence=group(r.scene);
  for(const s of [-1,1]){
   for(let j=0;j<4;j++)box(fence,0x984f2e,s*(2.7+j*2.3),.7,-5,.2,1.52,.2);
   for(const y of [.42,1.07])box(fence,0xffe6b8,s*6.36,y,-5,7.45,.16,.16);
   const gate=group(r.scene,s*2.71,0,-5);
   for(const y of [.52,1.14])box(gate,0xf3c35d,-s*1.32,y,0,2.63,.2,.13);
   box(gate,0xba6345,-s*2.55,.72,0,.14,1.35,.19);bat(gate);gates.push([s,gate])
  }
  if(mode===3){
   box(fence,0xc94530,0,2,-10,10,4,4);box(fence,0x502d29,0,1.75,-7.9,5,3.48,.2);
   for(const s of [-1,1])box(fence,0x325165,s*2.54,4.87,-10,5.69,.39,5,-s*.4)
  }else box(fence,0x62a254,0,.01,-10,19,.08,9.8);
  for(const s of [-1,1])for(let i=0;i<7;i++)gem(fence,0x4c914b,s*(6.7+i%3),.32,i*2-3,1.42,1.37,1.18,1);
  for(let k=0;k<70;k++){
   const x=(k%2?1:-1)*(5+4.6*Math.abs(Math.sin(31*k))),z=Math.cos(k*3.44)*8;
   for(const s of [-1,1])box(fence,0x72973e,x+.12*s,.13,z,.075,.32,.09,-s*.38);
   if(k%3)oval(fence,k%4?0xffefb0:0xffac77,x,.26,z,.24,.16,.21)
  }
  for(const z of [-4.8,-6.3,-3.7])oval(fence,0xc9a567,0,.052,z,4.65,.034,1.97);
  bat(fence);
  const pup=farmDogs.partnerRig()||(workDog??=puppy());farmDogs.wear(pup);r.scene.add(pup.root);pup.root.scale.setScalar(1.5);
  const p=pup.root.position;p.set(0,.025,6);
  const pen=mode===4?['sheep']:mode===5?['sheep','cow','sheep']:['cow','sheep'];
  const animals=pen.map((kind,i)=>{
   const rig=herdArt.make(kind,r.scene);rig.root.position.set(mode===4?(farm.day%2?6.4:-6.4):i===0?-2:i===1?2:0,.01,i*1.53+.43);
   rig.root.scale.setScalar(1.18);return {rig,saved:false}
  });
  const cursor=ring(r.scene,0xffdd65,0,.08,0,.62,.088);cursor.rotation.x=pi/2;
  let open=false,target=p.clone(),angle=0;
  const gate=btn(r.bar,'Open gate',()=>{r.auto=false;open=!open;if(!open)focus=null});
  const whistle=btn(r.bar,'Whistle',()=>{
   r.auto=false;open=true;
   focus=animals.find(a=>!a.saved);
   behind()
  });
  r.key=key=>{
   r.auto=false;focus=null;
   target.x=clamp(target.x+1.22*((key==='Right')-(key==='Left')),-9,9);
   target.z=clamp(target.z+1.22*((key==='Down')-(key==='Up')),-4.6,9)
  };
  r.auto=!play.mode();
  const cast=new T.Raycaster(),floor=new T.Plane(V(0,1,0),0);
  const steer=e=>{
   focus=null;r.auto=false;cast.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-2*e.clientY/innerHeight},r.cam);
   const q=cast.ray.intersectPlane(floor,V());if(q)target.set(clamp(q.x,-9,9),.03,clamp(q.z,-4.6,9))
  };
  r.screen.onpointerdown=e=>{if(e.target===r.screen){r.screen.setPointerCapture(e.pointerId);steer(e)}};
  r.screen.onpointermove=e=>{if(r.screen.hasPointerCapture(e.pointerId))steer(e)};
  function behind(){
   const q=animals.find(a=>!a.saved)?.rig.root.position;if(!q)return;
   const dir=q.clone().sub(V(0,0,-5)).normalize();target.copy(q).addScaledVector(dir,1.3)
  }
  r.update=dt=>{
   const aspect=r.cam.aspect;
   r.cam.position.set(0,17*Math.max(1,.91/aspect),14*Math.max(1,.91/aspect));r.cam.lookAt(0,0,0);r.cam.updateMatrixWorld();
   if(r.auto||focus){open=true;behind()}
   whistle.textContent=focus?'Guiding…':'Whistle';whistle.setAttribute('aria-pressed',String(!!focus));
   gate.textContent=open?'Close gate':'Open gate';r.right.textContent=r.auto?'Steer':'Auto';
   angle=mix(angle,open?1.58:0,1-Math.exp(-dt*7));
   for(const [s,g] of gates)g.rotation.y=-s*angle;
   const distance=dist(target,p),step=Math.min(distance,(6+level)*dt);
   if(distance>.04){
    pup.root.rotation.y=nearAngle(pup.root.rotation.y,Math.atan2(target.x-p.x,target.z-p.z),1-Math.exp(-dt*14));p.lerp(target,step/distance)
   }
   pup.animate(quietMotion.matches?0:r.time,quietMotion.matches?0:step/dt,false);cursor.position.set(target.x,.06,target.z);
   for(const a of animals){
    const q=a.rig.root.position;if(a.saved)continue;
    const near=(!focus||focus===a)&&dist(p,q)<2.7+level*.23,speed=near?2.18+level*.32:0;
    if(near){
     const v=q.clone().sub(p);v.y=0;v.normalize();
     if(r.auto||focus===a||dist(q,V(0,0,-5))<2.3)v.copy(V(-q.x,0,-5.7-q.z)).normalize();
     q.addScaledVector(v,speed*dt);q.x=clamp(q.x,-7.75,7.75);q.z=clamp(q.z,-6,6.4);
     if(angle<1.36||Math.abs(q.x)>2.16)q.z=Math.max(-4.25,q.z);
     a.rig.root.rotation.y=nearAngle(a.rig.root.rotation.y,Math.atan2(v.x,v.z),1-Math.exp(-dt*7));
     if(q.z< -5.32){a.saved=true;q.z=-6.45;q.x=(animals.indexOf(a)-(animals.length-1)/2)*2.07}
    }
    herdArt.animate(a.rig,r.time,r.time*9,near?1:0,0)
   }
   if(focus?.saved){focus=null;target.copy(p)}
   const n=animals.filter(a=>a.saved).length;
   r.info.textContent=(mode===4?'Find sheep':mode===5?'Cup · '+Math.ceil(r.time)+'s':open?'Herd to gate':'Gate closed')+' · '+n+'/'+animals.length;
   if(n===animals.length){
    const daily=d.stamps[mode]!==farm.day,coins=daily?(mode===5?25:6):0;
    const ok=estate.saveChange(()=>{
     if(mode<3){farm.country.paddock=mode;delete d.shelter}
     if(mode===3)d.shelter=farm.day;
     if(mode===5)d.best=Math.min(d.best||9999,Math.ceil(r.time));
     farmDogs.training(mode);
     d.stamps[mode]=farm.day;
     if(daily){farm.coins+=coins;horizon.add(3)}
     return true
    });
    const text=mode===5?'Ribbon won! ':mode===3?'Safe in the barn! ':mode===4?'Stray rescued! ':'Herd moved! ';
    exit(()=>dogMenu(ok?text+(coins?'+'+coins+' coins':'Practice complete.'):estate.retry()),true)
   }
  }
 }
 return {scout,route,fly,dogMenu,herding,offers,contract,tick,get active(){return !!run},get session(){return run}}
})();
