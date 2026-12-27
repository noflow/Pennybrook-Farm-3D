'use strict';
// One exterior and one walkable room. All ownership lives in the original fleet.
const garage=(()=>{
 const kit=farm.machinery,cream=0xffebbb,jade=0x25766a,navy=0x284558,gold=0xffbc47,oak=0xaa6735;
 let roomState=null;
 function build(g){
  const b=group(g,14,0,-44.1);
  box(b,navy,0,3,0,13.75,6,9.99);
  for(let j=-16;j<=16;j++){
   const h=8.71-Math.abs(j)*.154;
   box(b,j%2?0x23786c:0x298477,j*.413,h*.5,4.98,.401,h,.2)
  }
  for(let s of [-1,1]){
   for(let j=-10;j<=10;j++)box(b,j%2?0x27766b:0x328679,6.88*s,3,.47*j,.14,5.95,.445);
   box(b,cream,6.87*s,3.1,5.05,.26,6.22,.34);
   box(b,cream,3.91*s,2.68,5.12,.26,5.36,.37);
   box(b,navy,5.37*s,1.32,5.11,1.97,2.64,.19);
   for(let k=0;k<8;k++)box(b,0x44687a,5.37*s,.28+.285*k,5.25,1.72,.128,.14);
   box(b,cream,5.37*s,3.67,5.1,1.96,1.68,.16);
   for(let i of [-1,1])for(let j of [-1,1])box(b,0x91d4d6,5.37*s+i*.44,3.67+j*.36,5.23,.77,.61,.09);
   for(let j of [-1,1]){
    box(b,cream,6.96*s,3.39,j*2.5,.15,2.07,3.25);
    for(let i=-1;i<=1;i++)box(b,0xa9d6da,7.061*s,3.39,j*2.5+i,.1,1.78,.86)
   }
   box(b,navy,s*3.55,7.48,0,7.69,.35,11.56,-s*.358);
   for(let j=-5;j<=5;j++)box(b,0x486477,s*3.55,7.68,j*1.04,7.74,.117,.093,-s*.358);
   box(b,cream,s*3.55,7.47,5.81,7.76,.29,.25,-s*.358);
   box(b,navy,s*4.32,5.32,5.43,.68,.14,.76);
   gem(b,0xffde7a,s*4.32,5.11,5.53,.224,.246,.224);
   for(let j=0;j<6;j++)box(b,gold,s*3.42,.05,5.62+j*1.25,.19,.055,.82)
  }
  box(b,0x142f38,0,2.59,5.105,7.56,5.19,.085);
  box(b,cream,0,5.49,5.16,8.15,.36,.46);
  box(b,cream,0,6.1,5.09,13.91,.19,.19);
  box(b,0x415f73,0,8.93,0,.41,.28,11.93)
 }
 function inventory(a){
  const all=Object.keys(farmworks.list);
  const specialty=all.filter(farmworks.owned).map(k=>{
   const [name,,art,info]=farmworks.list[k];
   return {name,art,info,rig:()=>farmroutes.displayMachine(k),open:()=>farmworks.deal(k,Math.floor(all.indexOf(k)/6))}
  });
  const extra=(available,name,art,info,rig,open)=>{
   if(available&&rig)specialty.push({name,art,info,rig:()=>rig,open})
  };
  extra(estate.d.plow,'Snowplow','plow','Clear snow from fields',a.blade,()=>estate.garage());
  extra(estate.d.sprayer,'Boom sprayer','drop','Treat pests and leaf spot',a.spray,()=>estate.crops());
  extra(estate.d.trailer,'Livestock trailer','wagon','Bring animals home',a.stock,()=>estate.auction());
  extra(farm.croft?.tender,'Seed tender','drill','Refill the drill while planting',a.life.tender,()=>croft.seedList());
  if(farm.steward?.picker)specialty.push({name:'Orchard tractor',art:'apple',info:'Harvest orchard and vine rows',rig:()=>farmroutes.displayMachine('orchard'),open:()=>steward.orchard()});
  return specialty
 }
 function inventoryLink(){
  const a=machinery.zone,items=inventory(a);
  if(!items.length)return;
  option('wagon','More equipment',items.length+' owned or rented',()=>{
   dialog('More equipment','wagon','farmBook');
   option('tractor','Back to garage','Tractor and attachments',a.ops.shed);
   note('Choose a machine to see it inside the garage.');
   for(const item of items)option(item.art,item.name,item.info,()=>{
    if(a.driving)a.ops.ride();
    enter(a,item)
   })
  })
 }
 function interior(r){
  const g=group(r.scene);
  // Cream clapboard, high clerestory windows and heavy timber trusses.
  box(g,navy,0,-.24,0,22.6,.4,15.4);
  for(let i=-5;i<=5;i++)for(let j=-3;j<=3;j++)box(g,(i+j)%2?0xb4b5a9:0xbabeb3,i*2,-.058,j*2,1.986,.108,1.986);
  box(g,cream,0,3.13,-7,22,6.26,.3);
  box(g,jade,0,1.16,-6.8,22,2.32,.18);
  for(const s of [-1,1]){
   box(g,jade,s*11,1.5,0,.36,3,14);
   box(g,oak,s*11,3,0,.47,.21,14.3);
   box(g,0xf6cc6b,s*6.84,.018,2.84,.115,.027,8.08);
   for(let j=-1;j<=2;j++){
    box(g,oak,s*10.73,1.61,j*3,.27,3.22,.28);
    box(g,navy,s*8.9,.14,j*2.33+1.42,3.37,.28,2.03);
    box(g,0xffca68,s*8.9,.299,j*2.33+1.42,3.21,.039,1.89);
    box(g,0x536970,s*8.9,.33,j*2.33+1.42,3.01,.04,1.69)
   }
  }
  for(let j=-3;j<=3;j++){
   const x=j*3.12;
   box(g,oak,x,2.88,-6.66,.28,5.76,.3);
   if(j===3)continue;
   box(g,navy,x+1.56,4.05,-6.789,2.53,2.53,.17);
   for(let i of [-1,1])for(let k of [-1,1])box(g,k>0?0xbbe5ee:0x91cbd0,x+1.56+i*.589,4.05+k*.57,-6.63,1.057,1.03,.18);
   box(g,oak,x+1.56,2.71,-6.51,2.72,.2,.45);
   box(g,gold,x+1.56,5.7,-6.55,1.82,.12,.35)
  }
  box(g,oak,0,6.08,-6.52,22,.33,.48);
  for(let j=-1;j<=1;j++){
   const x=6.41*j;
   box(g,0x7e928e,x,.012,-3.93,5.88,.036,5.25);
   for(let s of [-1,1])box(g,cream,x+s*2.96,.04,-3.93,.102,.04,5.31);
   box(g,gold,x,.052,-1.35,5.96,.044,.15)
  }
  // Workbench, pegboard and hand tools.
  for(let s of [-1,1]){
   const x=s*9.12;
   box(g,0xb14934,x,.7,-5.98,2.62,1.4,1.08);
   box(g,oak,x,1.44,-5.98,2.98,.19,1.19);
   for(let j=0;j<4;j++)box(g,cream,x,.34+j*.282,-5.4,1.89,.067,.15);
   for(let i=-2;i<=2;i++)box(g,i%2?gold:navy,x+i*.38,1.83,-6,.26,.57,.31)
  }
  for(let i=-1;i<=1;i++)box(g,0xffd279,i*.56,.029,6.27,.34,.04,1.07);
  bake(g,false);r.floor=g;
 }
 function furnish(r){
  const a=r.a,m=a.road.model;
  const show=(id,rig,x,z,w,d,h,y)=>{
   if(!rig)return;
   const o=rig.clone();o.visible=true;
   o.traverse(child=>{if(child.material===farmstead.scenery)child.material=solid});
   o.position.set(0,0,0);o.rotation.y=id==='tractor'?-.32:id==='wagon'?.38:id==='display'?-.67:0;
   const bounds=new T.Box3().setFromObject(o),size=bounds.getSize(V()),centre=bounds.getCenter(V());
   const scale=Math.min(w/size.x,d/size.z,h/size.y);
   if(!Number.isFinite(scale))return;
   o.scale.multiplyScalar(scale);o.position.set(x-centre.x*scale,y-bounds.min.y*scale,z-centre.z*scale);
   r.scene.add(o);r.items.push({id,o,x,z})
  };
  if(!m)return;
  if(r.display)show('display',r.display.rig(),0,-3.78,5.56,4.98,4.21,.076);
  else if(kit.parked)show('tractor',m.frame,0,-3.78,5.53,4.88,4.14,.076);
  if(kit.wagon&&!a.tow)show('wagon',m.wagon?.root,6.41,-3.78,5.53,4.88,4.02,.076);
  let n=0;
  for(const [id,tool] of Object.entries(a.ranch.racks)){
   if(!kit[id]||kit.dropped?.id===id||id===kit.tool&&!kit.parked)continue;
   if(id==='header')show(id,tool,-6.41,-3.78,5.6,4.86,4.12,.08);
   else{
    show(id,tool,n%2?8.9:-8.9,Math.floor(n/2)*2.33-.91,3.04,1.96,2.28,.38);n++
   }
  }
 }
 function enter(a,display=null){
  if(!a||roomState||a.driving||greenroads.busy(a))return;
  closePanel();a.ops.halt();a.view.points.clear();sound.motor(null);
  a.p.set(14,0,-34);a.site='shed';a.yaw=pi;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.1,120);
  const r=roomState={a,scene,camera,display,p:V(0,.04,4.52),yaw:pi,items:[],target:null};
  scene.background=new T.Color(0x25443f);
  const key=new T.DirectionalLight(0xffead0,2.13);key.position.set(-7,12,5);
  scene.add(key,new T.HemisphereLight(0xfff9e9,0xf8cc9a,1.94));
  interior(r);furnish(r);scene.add(hero.root);
  $('#roadName').hidden=true;
  const ui=$('#acres');ui.classList.add('inGarage');
  for(const [k,name,fn] of [['Exit','← Outside',exit],['Gear','Equipment',()=>menu()],['Act','Drive out',use]]){
   const el=document.createElement('button');el.id='garage'+k;el.textContent=name;el.onclick=fn;el.className='garageButton';
   ui.append(el)
  }
  sound.play('door');tick(a,.02,true)
 }
 function exit(){
  if(!roomState)return;
  const {a,floor}=roomState;roomState=null;
  $('#acres').classList.remove('inGarage');
  for(const el of document.querySelectorAll('.garageButton'))el.remove();
  a.ops.halt();a.scene.add(hero.root);a.view.points.clear();a.view.focus=null;a.view.orbit=false;a.view.yaw=0;
  floor.children[0]?.geometry.dispose();a.ops.paint();sound.play('door')
 }
 function menu(id){
  const a=roomState?.a;if(!a)return;
  const item=roomState.display;
  exit();
  if(id==='display'&&item)return item.open();
  if(id==='wagon')return a.ops.grainPanel();
  if(id&&id!=='tractor'){
   const name=a.ops.equipment(id)[0];
   dialog(name,id,'farmBook');
   option(id,'Attach '+name,'Connect it to your tractor',()=>couple(a,id));
   option('tractor','More equipment','See all tools and machines',a.ops.shed);
   option('boot','Back inside','Return to the garage',()=>enter(a));
   return
  }
  a.ops.shed()
 }
 function couple(a,id){
  if(!a||!id||!kit[id]||greenroads.busy(a))return;
  if(a.driving||!kit.parked||quietMotion.matches)return a.ops.hitch(id);
  enter(a);const r=roomState;
  if(!r)return a.ops.hitch(id);
  const t=r.items.find(v=>v.id===id)?.o,m=r.items.find(v=>v.id==='tractor')?.o;
  if(!t||!m){exit();return a.ops.hitch(id)}
  m.rotation.y=id==='header'?0:pi;
  const align=o=>{
   const box=new T.Box3().setFromObject(o),v=box.getCenter(V());
   o.position.x-=v.x;o.position.z-=v.z;
   return box.getSize(V()).z/2
  };
  const origin=t.position.clone(),offset=align(m)+align(t);
  m.position.z-=4.2;t.position.z+=offset-3.41;t.position.y-=new T.Box3().setFromObject(t).min.y-.09;
  r.link={id,m,t,origin,goal:t.position.clone(),time:0};
  $('#garageAct').disabled=$('#garageGear').disabled=true
 }
 function use(){
  if(!roomState)return;
  const {a,near,display}=roomState;
  if(display&&!near)return menu('display');
  if(near&&near!=='tractor')return menu(near);
  if(!kit.tractor){exit();return machinery.dealer()}
  exit();if(kit.parked)a.ops.driveOut();else a.ops.park()
 }
 function tap(e){
  const r=roomState,ray=new T.Raycaster();if(r.link)return;
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-2*e.clientY/innerHeight},r.camera);
  for(const s of [-1,1])if(ray.ray.intersectsBox(new T.Box3().setFromCenterAndSize(V(s*9.12,1.17,-5.98),V(3.76,3,2.14)))){
   exit();return steward.shop()
  }
  for(const item of r.items)if(ray.ray.intersectsBox(new T.Box3().setFromObject(item.o).expandByScalar(.24)))return menu(item.id);
  const t=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V());
  if(t){
   if(t.z>6&&Math.abs(t.x)<2)return exit();
   r.target=V(clamp(t.x,-6.49,6.49),0,clamp(t.z,-.71,5.9))
  }
 }
 function tick(a,dt,draw){
  const r=roomState,{p,camera}=r,keys=a.road.keys;
  const axis=(k,l)=>Number(keys.has(k)||keys.has(l));
  let x=axis('d','arrowright')-axis('a','arrowleft'),z=axis('s','arrowdown')-axis('w','arrowup');
  if(a.stick)({x,z}=a.stick);
  if(r.link){
   const h=r.link,u=h.time+=dt;
   x=z=0;r.target=null;
   const blend=n=>{const t=clamp(n,0,1);return t*t*(3-2*t)};
   h.t.position.lerpVectors(h.origin,h.goal,blend(u/.91));
   h.m.position.z+=.79*(blend((u-.91)/.5)-blend((u-dt-.91)/.5));
   if(u>=1.53){exit();a.ops.hitch(h.id);return}
  }
  if(x||z)r.target=null;
  if(r.target){
   x=r.target.x-p.x;z=r.target.z-p.z;
   if(Math.hypot(x,z)<.08)r.target=null
  }
  const length=Math.hypot(x,z),step=Math.min(4.7*dt,length)/Math.max(.001,length);
  if(length>.065){
   r.yaw=nearAngle(r.yaw,Math.atan2(x,z),1-Math.exp(-dt*18));
   p.x=clamp(p.x+x*step,-6.49,6.49);p.z=clamp(p.z+z*step,-.71,6.4);
   if(p.z>6.1&&Math.abs(p.x)<1.8)return exit()
  }
  a.time+=dt;hero.root.position.copy(p);hero.root.rotation.y=r.yaw;
  hero.animate(dt,a.time,length>.065?4.7:0,false,{});
  const nearest=r.items.find(it=>Math.hypot(it.x-p.x,it.z-p.z)<(it.z< -2?4.14:3.22));
  r.near=nearest?.id;
  const action=$('#garageAct');
  const title=r.link?'Attaching…':r.display&&(!r.near||r.near==='display')?r.display.name:r.near&&r.near!=='tractor'?(r.near==='wagon'?'Grain trailer':a.ops.equipment(r.near)[0]):!kit.tractor?'Find a tractor':kit.parked?'Drive out':'Park tractor';
  if(action.textContent!==title)action.textContent=title;
  if(!draw)return;
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  const narrow=clamp((1.6-camera.aspect)/1.16,0,1),x0=p.x*narrow*1.12,z0=p.z*.27;
  camera.position.set(x0,12.66+narrow*1.4,17.8+z0);
  camera.lookAt(x0,.68,z0-.83);
  const map=surface.contactMap.value;surface.contactMap.value=null;
  try{renderer.render(r.scene,camera)}finally{surface.contactMap.value=map}
 }
 return {get active(){return !!roomState},build,enter,exit,menu,couple,use,tick,tap,inventoryLink}
})();

