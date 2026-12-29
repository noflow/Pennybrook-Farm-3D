'use strict';
'use strict';
// One gesture classifier for pins, valley, fields and yard. Gestures which
// become a drag or pinch never turn into an action on release.
const inspections=(()=>{
 const kit=farm.machinery;
 const screen=(p,cam)=>{const v=p.clone().project(cam);return v.z<0||v.z>1?null:{x:(1+v.x)*innerWidth/2,y:(1-v.y)*innerHeight/2}};
 function rayAt(x,y,cam){
  const r=new T.Raycaster();r.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);return r
 }
 const bounds=(r,x,y,z,w,h,l)=>r.ray.intersectBox(new T.Box3().setFromCenterAndSize(V(x,y,z),V(w,h,l)),V());
 function focus(x,y,w=64,h=w){
  const el=document.createElement('div');el.className='rdHalo';el.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';
  document.body.append(el);setTimeout(()=>el.remove(),590)
 }
 function peek(x,y,title,art,width=160){
  const a=machinery.zone,pic=document.createElement('canvas'),src=renderer.domElement;
  pic.className='rdZoom';pic.width=680;pic.height=322;pic.setAttribute('aria-label','Close-up of '+title);
  const ctx=pic.getContext('2d');
  const visible=hero.root.visible,pet=dog.root.visible;
  hero.root.visible=false;dog.root.visible=false;
  try{
   if(a){const prev=surface.contactMap.value;
    try{surface.contactMap.value=null;renderer.render(a.scene,a.camera)}finally{surface.contactMap.value=prev}
   }else renderer.render(scene,camera)
  }finally{hero.root.visible=visible;dog.root.visible=pet;dirty=true}
  const w=Math.min(src.width,src.height*2.1,width*src.width/innerWidth),h=w*322/680;
  const u=clamp(x*src.width/innerWidth-w/2,0,src.width-w),v=clamp(y*src.height/innerHeight-h/2,0,src.height-h);
  ctx.drawImage(src,u,v,w,h,0,0,680,322);
  dialog(title,art,'roadBook');content.append(pic)
 }
 function crop(i,f,x,y,s){
  const b=machinery.plantAt(i),seed=b&&seeds[b.id],n=seed&&Math.max(0,seed.days-b.age-Number(!!b.early));
  peek(x,y,seed?.name||(machinery.tilled(i)?'Plowed plot':'Empty plot'),seed?.icon||'sprout',170);
  const grade=soilCare.grade(i);
  if(b)note(ready(b)?'Ready to pick!':b.age+' of '+(seed.days-Number(!!b.early))+' nights · '+(dry(b)?'Needs water':'Watered')+' · Earliest harvest '+dateOf(farm.day+n));
  note(f.name+' · '+farm.soil.plots[i].n+'% nutrients · '+['Regular','Silver','Gold'][grade]+(soilCare.weeds(i)?' · Pull weeds':'')+(b?.stress?' · Needs care':''));
  if(s){const [ic,title]=offer(s);option(ic,title,'Walk to this plot',()=>{closePanel();travel(s,true)})}
  else option('sprout','Field details',fieldDesk.summary(f),()=>fieldDesk.detail(f));
  option('earth','Check soil','See soil health and care',()=>soilCare.inspect(i));
  if(!b)option('orders','Plan a crop','Compare seed cost and harvest dates',()=>fieldDesk.plan(f));
  if(b&&machinery.active)option('can','Crop care','Watering and crop health',()=>estate.crops(f))
 }
 function animal(id,x,y,s){
  const p=farm.pals[id];
  peek(x,y,p.name,ranch.breed(id),221);
  note((ranch.adult(id)?'Adult':'Grown in '+(p.grown-farm.day)+' nights')+(p.born?' · '+(farm.day-p.born+1)+' days old':'')+' · Friendship '+p.bond/2+' of 5 hearts');
  note([farm.feed===farm.day?'Fed':'Hungry',ranch.watered()?'Watered':'Thirsty',p.petted===farm.day?'Petted':'Would love a pat'].join(' · '));
  option('heart','Care for '+p.name,s?'Walk over':'Feed, pet and check on your friend',()=>{closePanel();if(s)travel(s,true);else ranch.animal(id)})
 }
 function machine(x,y){
  const a=machinery.zone;
  peek(x,y,kit.tool==='header'&&kit.headerTier?'Harvester':'Tractor','tractor',230);
  note(Math.ceil(estate.d.fuel)+'% fuel · '+Math.floor(100-estate.d.wear)+'% condition · '+(kit.tool?(a?.ops.equipment(kit.tool)[0]||kit.tool):'No tool'));
  if(a&&a.driving)option('compass','Drive help','Guides, cruise and turns',greenroads.assist);
  else option('tractor',greenroads.driving?'Get off':'Drive tractor',kit.parked?'Leave the shed':'Climb aboard',()=>{closePanel();if(a)boardTractor(a);else if(greenroads.driving)greenroads.onFoot();else greenroads.ride()});
  if(a)option('build','Hitch and tools','Machine controls',()=>motor.panel());
  option('build','Garage','Repairs and upgrades',()=>estate.garage())
 }
 function boardTractor(a){
  const p=a.road.root.position;
  if(kit.parked||dist(a.p,p)<4)return a.ops.ride();
  const via=a.ops.routeLane(a),start=via.at(-1)||a.p;
  const end=V(p.x,0,p.z);
  const points=p.z>193||start.z>193?county.route(start,end):[end];
  a.ops.trip([...via,...points],'Tractor',()=>a.ops.ride())
 }
 function choose(list){
  dialog('Which one?','boot','roadBook');
  for(const item of list.slice(0,4))option(item.art,item.title,item.sub||'Tap to choose',()=>{closePanel();item.go()})
 }
 function visit(s,hold,x,y,direct=false){
  if(!growing.allowed(s))return growing.later(s.kind);
  if(chapter()<5&&s.kind==='plot')return travel(s,true,direct&&!hold);
  if(!hold){focus(x,y);travel(s.kind==='tree'?tappedTree(s):s,true,direct);return}
  const [art,title]=offer(s);
  if(s.livestock)return animal(s.kind,x,y,s);
  if(s.kind==='plot')return crop(s.index,machinery.sections[Math.floor(s.index/6)],x,y,s);
  if(s.kind==='tree'){
   const t=farm.orchard[s.index];
   peek(x,y,t?orchardKinds[t.id][0]+' tree':'Orchard plot','apple',230);
   note(!t?'Ready for a young tree.':fruitReady(t)?'Ripe fruit ready to pick.':t.age<4?'Growing · '+t.age+' of 4 days':'Fruit returns in '+t.rest+' nights')
  }else{
   const label=roomType(s.kind)?.title||({home:'Farmhouse',barn:'Sunny Barn',fields:'Crop fields',mill:'Windmill',stable:'Stable',aquarium:'Aquarium',orchard:'Orchard'})[s.kind]||s.placeName||title;
   peek(x,y,label,art,286);
   if(chapter()===9&&(s.kind==='home'||s.kind==='barn')){
    note('Level '+(s.kind==='home'?farm.houseTier:farm.barnTier));
    option('build','Farm projects','Check building upgrades',projectPanel)
   }
  }
  option(art,title,'Walk there',()=>{closePanel();travel(s,true)})
 }
 function valley(x,y,hold=false){
  if(panel.open||room||voyage||doorMotion||machinery.active)return false;
  const ray=rayAt(x,y,camera),hit=(...args)=>bounds(ray,...args);
  if(greenroads.tractor){
   const p=greenroads.tractor.position;
   if(hit(p.x,1,p.z,2,2.2,2.7)){machine(x,y);return true}
  }
  const lane=rayToGround(x,y,.05);
  if((pos.z> -11.35&&lane&&Math.abs(lane.x-5.55)<1.56&&lane.z< -7.25&&lane.z> -15.8)||hit(3.76,1.15,-6.61,2.1,1.68,.48)){
   if(hold)greenroads.routes();else{focus(x,y);greenroads.toGate()}return true
  }
  const list=[],ground=rayToGround(x,y,.17);
  for(const s of places){
   if(!growing.allowed(s))continue;
   const tree=s.kind==='tree',plot=s.kind==='plot',livestock=s.livestock&&!s.away;
   if(!livestock&&!plot&&!tree&&!(hold&&['fields','mill','stable','orchard'].includes(s.kind)))continue;
   if(tree&&!treeAvailable(s.index)||dist(pos,s)>14||pinObscured(s))continue;
   const p=s.anchor||s,t=screen(V(p.x,tree?1.44:livestock?s.h*.45:plot?s.h*.53:1,p.z),camera);if(!t)continue;
   const exact=plot&&ground&&Math.abs(ground.x-s.x)<.738&&Math.abs(ground.z-s.z)<.78;
   const diff=Math.hypot(t.x-x,t.y-y);
   if(!exact&&diff>(tree?43:livestock?39:easyTap.on?34:24))continue;
   const [art,title]=offer(s);
   list.push({art,title:livestock?farm.pals[s.kind].name:plot?title+' · Plot '+(s.index+1):title,dist:exact?0:diff,go:()=>visit(s,hold,t.x,t.y,exact||diff<=12)})
  }
  list.sort((a,b)=>a.dist-b.dist);
  if(list.length){
   if(list.length>1&&list[0].dist>5&&list[1].dist-list[0].dist<12)choose(list);
   else list[0].go();return true
  }
  // Let nearby people win over the shop façade behind them.
  if(!hold&&activePeople.some(({s})=>{if(s.away)return false;const p=project(s.x,1,s.z);return p.visible&&Math.hypot(p.x-x,p.y-y)<52}))return false;
  // The painted board sits just in front of the farmhouse door target.
  if(farmSign.tap(x,y,hit)||villagePost.tap(x,y,hit)||wreaths.tap(x,y,hit))return true;
  const hits=[];
  for(const [id,s] of Object.entries(doors)){
   if(dist(pos,s)>22)continue;
   const shop=['seeds','tools','produce'].includes(id);
   const home=id==='home',barn=id==='barn',site=home?homeSite:barn?barnSite:null;
   const X=site?.x??(shop?s.x+3.09:s.x),z=site?.z??(shop?s.z:s.z-(s.face||1)*2.64);
   const p=hit(X,barn?3:2.56,z,shop?4.74:6.1,barn?6:5.12,shop?5.91:4.84);
   if(!p)continue;
   const cover=occluders.find(o=>Math.abs(o.x-X)<.38&&Math.abs(o.z-z)<.38);
   if(cover&&cover.fade>.38)continue;
   hits.push({s,p,d:p.distanceTo(camera.position)})
  }
  if(!hits.length)return false;
  const best=hits.sort((a,b)=>a.d-b.d)[0];
  if(!hold){focus(x,y,112,84);travel(best.s,true)}else visit(best.s,true,x,y);return true
 }
 function acres(x,y,hold=false){
  const a=machinery.zone;if(!a||panel.open||greenroads.busy(a)||a.view.cab)return false;
  const ray=rayAt(x,y,a.camera),hit=(...args)=>bounds(ray,...args);
  if(yards.hit(a,ray))return true;
  const point=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-.17),V()),r=a.road,m=r.root;
  if(m&&m.visible&&(!a.driving||hold)){
   const p=m.position;
   if(hit(p.x,1.54,p.z,3.6,3.7,4.75)){focus(x,y);if(hold)machine(x,y);else boardTractor(a);return true}
  }
  if(a.p.z< -12&&a.p.z> -36.5&&(hit(27.39,1.15,-34.26,2.42,2,.55)||point&&Math.abs(point.x-25.6)<1.54&&point.z< -34&&point.z> -45)){
   greenroads.toGate();return true
  }
  if(hold&&a.gearbox.drop&&ray.intersectObject(a.gearbox.drop,true).length){motor.panel();return true}
  if(a.p.z<5){
   const sights=kit.tractor?[[38,-25,6,'Wash station',()=>estate.garage()]]:[];
   for(const [X,z,w,name,fn] of sights)if(hit(X,3,z,w,7,7)){
    focus(x,y);a.ops.halt();
    if(hold){peek(x,y,name,'build',250);option('build','Open '+name,'Check services',fn)}
    else if(Math.hypot(X-a.p.x,z-a.p.z)<11)fn();
    else a.ops.trip([...a.ops.toYard(a),V(X,0,-25.4)],name,fn);
    return true
   }
  }
  const live=[];
  if(a.p.z< -12&&farm.minutes<1140&&farm.croft?.shelter!==farm.day)for(const [id,v] of Object.entries(a.ranch.animals)){
   const p=v.rig.root.position.clone();p.y+=v.radius;
   const t=screen(p,a.camera);if(!t)continue;
   const diff=Math.hypot(t.x-x,t.y-y);
   if(diff<=35)live.push({title:farm.pals[id].name,art:ranch.breed(id),dist:diff,go:()=>hold?animal(id,t.x,t.y):ranch.animal(id)})
  }
  live.sort((a,b)=>a.dist-b.dist);
  if(live.length){
   a.ops.halt();focus(x,y);
   if(live.length>1&&live[1].dist-live[0].dist<13)choose(live);else live[0].go();return true
  }
  if(!hold)return false;
  a.ops.halt();
  const site=farmstead.hit(a,ray,{clientX:x,clientY:y});
  if(farm.pals[site]){animal(site,x,y);return true}
  if(site){
   const title=({shed:'Farm garage',barn:'Sunny Barn',silo:'Grain silos',compost:'Compost',trough:'Animal care'})[site];
   peek(x,y,title||'Farmstead','barn',260);
   note(site==='silo'?silos.summary():site==='shed'?(kit.parked?'Tractor parked':'Walk inside to see your equipment'):site==='barn'?'Level '+farm.barnTier+' · '+ranch.space():ranch.choreText());
   option('boot','Visit '+title,'Follow the yard path',()=>{closePanel();if(site==='compost')soilCare.bin();else if(site==='trough')ranch.book('care');else machinery.journey(site)});
   if(site==='barn')option('cow','My herd','Barn space and animal care',()=>ranch.book());
   if(site==='shed')option('build','Workshop','Repairs, paint and fuel',()=>estate.garage());
   return true
  }
  if(point){
   const f=machinery.ownedFields().find(f=>Math.abs(point.x-f.x)<=f.half+.5&&point.z>=f.north-.6&&point.z<=f.south+.6);
   if(f){
    const i=f.ids.reduce((i,k)=>dist(point,a.cells[k].position)<dist(point,a.cells[i].position)?k:i);
    crop(i,f,x,y);return true
   }
   if(point.z< -14){fieldDesk.design();return true}
  }
  return false
 }
 function wait(e,map,a=null){
  const id=e.pointerId,x=e.clientX,y=e.clientY,item=map.get(id);
  setTimeout(()=>{
   if(map.get(id)!==item||map.size!==1||item.drag||panel.open||a&&(a.view.drag||a.view.pinching||!a.view.tap)||!a&&machinery.active)return;
   if(a){a.view.tap=false;a.view.ready=false;acres(x,y,true)}
   else{item.drag=true;valley(x,y,true)}
  },470)
 }
 function bind(pin,s){
  let p,ignore=false;
  pin.onpointerdown=e=>{
   if(room||e.button!==0)return;
   const item=p={id:e.pointerId,x:e.clientX,y:e.clientY};ignore=false;
   setTimeout(()=>{
    if(item!==p||ignore||pin.hidden||panel.open||room||machinery.active||!['home','barn','tree','plot','fields','mill','stable','orchard'].includes(s.kind)&&!s.livestock&&!doors[s.kind])return;
    ignore=true;visit(s,true,item.x,item.y)
   },470)
  };
  pin.onpointermove=e=>{if(p?.id===e.pointerId&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>15)ignore=true};
  pin.onpointercancel=pin.onpointerleave=()=>{if(p)ignore=true;p=null};
  pin.onpointerup=()=>{p=null};
  pin.onclick=()=>{if(ignore){ignore=false;return}travel(s.kind==='tree'?tappedTree(s):s,true,true)}
 }
 return {valley,acres,bind,wait}
})();
