'use strict';
// Crop grades stay separate through the combine, grain cart and silo.
const harvest=(()=>{
 const kit=farm.machinery,d=estate.d;
 const count=()=>Object.values(d.tank).reduce((n,q)=>n+q,0);
 const size=()=>kit.headerTier===3?42:24;
 const status=()=>kit.headerTier>1?'Tank '+count()+' / '+size()+' · '+(d.dispatch?.day===farm.day?'Driver paid':'Hire a driver'):'Grain handling & drivers';
 function store(id,g,qty){
  const key=soilCare.stacks(id)[g][2];
  d.tank[key]=(d.tank[key]||0)+qty;return qty
 }
 function fits(i,fleet,manual){
  const id=machinery.plantAt(i).id;
  if(!fleet.combined()||kit.directGrain||!fleet.isGrain(id))return true;
  const amount=1+farmworks.extra(machinery.plantAt(i))+Number(kit.headerTier===3||!!kit.halfGrain)+Number(manual&&farm.fullHarvests>0)+Number(husbandry.bonus(i,id))+Number(soilCare.grade(i)===2)+skillTree.extra(machinery.plantAt(i));
  return count()+amount<=size()
 }
 function move(fleet,amount,bag=false){
  const before=count();
  if(!bag){kit.grain??={};amount=Math.min(amount,fleet.capacity()-fleet.count())}
  for(const i of silos.grain)for(const [bin,k,name] of soilCare.stacks(i)){
   const n=Math.min(d.tank[name]||0,amount);if(!n)continue;
   const dest=bag?bin:kit.grain,key=bag?k:name;
   dest[key]=(dest[key]||0)+n;amount-=n;d.tank[name]-=n;
   if(!d.tank[name])delete d.tank[name]
  }
  if(before!==count())saveFarm();return before-count()
 }
 function desk(a,m,fleet,msg=''){
  const o=a.operator,f=o?.field||a.field,again=s=>desk(a,m,fleet,s),cost=d.dispatch?.day===farm.day?0:24;
  estate.head('Harvest crew','combine',status(),msg);
  if(!fleet.combined()){
   note('Trade up to an Amber or Summit combine at Copper Tools for a grain tank and a driver.');
   option('tractor','Visit Copper Tools','Machinery & trade-ins',()=>machinery.tradeIn());
   return option('barn','Farm office','',estate.office)
  }
  const n=count(),load=fleet.count(),room=fleet.capacity()-load;
  if(n)note(Object.entries(d.tank).map(([k,v])=>k+' × '+v).join(' · '));
  if(kit.wagon)note(fleet.current('wagon')[0]+' · '+load+' / '+fleet.capacity());
  if(o){
   option('tractor',o.follow?'Steer myself':'Match combine speed',o.follow?'Steer your cart alongside the combine':'Guide the cart alongside the auger',()=>{
    o.follow=!o.follow;a.ops.halt();closePanel()
   });
   note('Keep the cart beside the right of the combine as it travels. Aligned carts receive grain automatically.');
   option('combine',o.paused?'Extend auger':'Fold auger','Switch automatic transfer on or off',()=>{o.paused=!o.paused;again()});
   option('combine','End shift','Keep your grain. Today’s driver can return for free.',()=>{stop(a,m);a.ops.paint();saveFarm();again()})
  }else{
   if(n&&kit.wagon)option('wagon','Extend auger','Pull the cart alongside and transfer up to '+Math.min(room,n)+' grain',()=>{
    a.ops.halt();closePanel();a.utility=null;kit.tool='header';kit.parked=false;a.site='';a.driving=true;a.tow=false;
    if(a.p.z< -21)a.p.set(f.x,0,f.south+4);
    a.yaw=Math.cos(a.yaw)>0?0:pi;
    a.transfer=true;a.ops.paint()
   },room<=0);
   if(n&&!kit.wagon)option('basket','Empty tank into bag','No trailer required',()=>again(move(fleet,n,true)+' grain moved'));
   if(kit.directGrain)option('combine','Use combine tank','New grain is going straight to your bag',()=>{kit.directGrain=false;saveFarm();again()});
   const ripe=!f.hay&&f.ids.filter(i=>ready(machinery.plantAt(i))).length;
   const need=!kit.wagon?'Buy a trailer at Copper Tools':!ripe?'Select a field with ripe crops':room<=0?'Empty the trailer first':farm.coins<cost?'Need '+cost+' coins':'';
   option('workers',(cost?'Hire Rowan · 24 coins':'Call Rowan back'),need||'One day · Drive the combine through '+f.name+' while you haul',()=>{
    if(a.operator||farm.coins<cost)return;
    const prev=d.dispatch;
    farm.coins-=cost;farm.crew.spent+=cost;d.dispatch={day:farm.day};saveFarm();
    if(!canSave){farm.coins+=cost;farm.crew.spent-=cost;d.dispatch=prev;return again('Save unavailable. No wages charged.')}
    begin(a,m,fleet,f)
   },!!need);
   note('A full tank pauses the combine. Tap Tank, unload, then start Harvest again to finish the remaining rows.');
  }
  if(load){
   option('silo','Haul to elevator','Unload at the silo pit · '+silos.free()+' free',()=>haul(a,true),!silos.free());
   option('barn','Haul to Sunny Barn','Add grain to your bag · +'+fleet.fee()+' coins',()=>haul(a,false))
  }
  if(!o){
   if(kit.wagon)option('wagon','Grain trailer','Tow, unload or change where grain goes',a.ops.grainPanel);
   option('barn','Farm office','',estate.office)
  }
  option('sprout','Continue driving','',closePanel)
 }
 function haul(a,silo){
  if(a.operator)a.operator.follow=false;
  a.ops.haulGrain(silo)
 }
 function begin(a,m,fleet,f){
  closePanel();a.ops.halt();kit.tool=null;kit.parked=false;kit.directGrain=false;kit.field=f.index;
  a.utility=null;a.tow=true;a.driving=true;a.site='';a.trailYaw=undefined;
  const span=fleet.width('header'),route=[];
  for(let l=0;l<a.ops.passCount(f,span);l++){
   const ids=f.ids.filter(i=>a.ops.passOf(i,span)===l&&ready(machinery.plantAt(i)));
   if(!ids.length)continue;
   const x=a.ops.passX(f,l,span),dir=route.length%2?-1:1;
   const p=V(x,.15,dir===1?f.north-4.4:f.south+4.4),end=dir===1?f.south+4.4:f.north-4.4;
   route.push({p,end,dir,ids,width:a.ops.passWidth(f,l,span)})
  }
  if(!route.length)return a.ops.paint();
  const r=route[0],root=m.combine.root;a.scene.add(root);root.position.copy(r.p);root.rotation.y=r.dir>0?0:pi;
  a.operator={field:f,route,index:0,follow:true,dir:r.dir,offset:r.width*3+2.9};
  a.p.set(r.p.x+a.operator.offset,0,r.p.z+1.45-m.wagon.mid);a.yaw=0;
  a.driver.visible=true;a.ops.paint();saveFarm();a.ops.notice('Rowan is harvesting · Steer to take over the cart.',4)
 }
 function stop(a,m){
  if(!a.operator)return;
  a.operator=null;a.driver.visible=false;
  const root=m.combine.root;m.root.add(root);root.position.set(0,0,0);root.rotation.y=0;root.visible=false;
  a.goal=null;a.tow=false;kit.tool='header';m.combine.extend(1,0)
 }
 function before(a,m,fleet,dt){
  const o=a.operator;
  if(!o)return;
  const {root,reel,wheels}=m.combine,p=root.position,r=o.route[o.index];
  if(r){
   const speed=3.6*fieldwork.power({p,cells:a.cells});
   let moving=false;
   if(o.turn){
    const delta=r.p.x-p.x;
    root.rotation.y=nearAngle(root.rotation.y,pi/2,1-Math.exp(-5*dt));
    p.x+=clamp(delta,-dt*speed,dt*speed);
    moving=true;
    if(Math.abs(delta)<.05){o.turn=false;o.dir=r.dir;o.offset=r.width*3+2.9}
   }else{
    const heading=r.dir>0?0:pi;
    root.rotation.y=nearAngle(root.rotation.y,heading,1-Math.exp(-6*dt));
    o.full=false;
    if(Math.cos(heading-root.rotation.y)>.8){
     for(const i of r.ids){
      if(!ready(machinery.plantAt(i))||(a.cells[i].position.z-p.z)*o.dir>3.2)continue;
      if(!fits(i,fleet,false)){o.full=true;break}
      husbandry.collect(i,false,machinery.beds(i),machinery.slot(i),fleet);
      if(i<24)drawBed(i);a.ops.redraw(i);saveFarm()
     }
     if(!o.full){
      p.z+=clamp(r.end-p.z,-dt*speed,dt*speed);moving=true;
      if(Math.abs(p.z-r.end)<.01){
       o.index++;o.turn=true;
       if(o.index===o.route.length){o.done=true;o.turn=false;a.ops.notice('Field complete! Unload the last grain before you leave.',5)}
      }
     }
    }
   }
   m.combine.extend(o.turn?1:r.width,dt);
   if(moving){
    for(const {hub,r} of wheels)hub.rotation.x+=dt*speed/r;
    reel.rotation.x-=dt*9;fieldwork.consume(dt*speed)
   }
  }
  if(o.follow&&a.tow&&!a.trip&&!a.unloading){
   if(a.stick){o.follow=false;return}
   const x=p.x+o.dir*o.offset,z=p.z+o.dir*(1.45-m.wagon.mid-.48);
   const distance=Math.hypot(a.p.x-x,a.p.z-z);
   if(distance>1.25||o.turn)a.goal=V(x,0,z);
   else{
    a.goal=null;a.p.x=x;a.p.z=z;a.yaw=o.dir>0?0:pi;a.trailYaw=a.yaw;
    a.matchDistance=distance
   }
  }
 }
 function mount(a,m){
  if(!kit.tractor)return;
  if(kit.wagon===4){
   const g=a.truck=group(m.root),steel=0xb4cad2,dark=0x2a3744,c=0x167a77;
   box(g,c,0,.99,.2,2.51,.9,3.73);
   box(g,c,0,1.65,-1.14,2.58,2.49,.93);
   box(g,c,0,2.96,-.22,2.71,.25,2.94);
   for(const s of [-1,1]){
    for(const z of [-1.15,1.12]){
     box(g,c,1.2*s,2,z,.14,1.98,.16);
     rod(g,dark,[s*.85,.614,z],[s*1.39,.614,z],.618,14);
     rod(g,steel,[s*1.35,.614,z],[s*1.42,.614,z],.346,12)
    }
    box(g,0xffef94,s*.95,1.12,2.11,.46,.28,.124);
    rod(g,steel,[s*1.36,1,-1.4],[s*1.36,3.35,-1.4],.104,10)
   }
   box(g,steel,0,.64,2.19,2.61,.219,.24);
   for(let j=0;j<6;j++)box(g,dark,0,.87+j*.1,2.08,1.31,.068,.093);
   bake(g,false);a.batched.push(g)
  }
  a.lift=Array.from({length:8},()=>box(a.scene,0xffcd43,-45.18,0,-30.51,.48,.28,.317));
  if(!m?.combine)return;
  const g=a.pipe=group(m.combine.root,1.776,3.009,-.48);
  a.tube=box(g,0xf3bb4c,0,0,0,1,.276,.28);
  a.spout=box(g,0x1f3645,0,0,0,.39,.64,.43);
  a.stream=Array.from({length:18},(_,i)=>gem(g,i%3?0xffbd30:0xffe892,0,0,0,.119,.167,.128));
  const driver=a.driver=group(m.combine.root,0,2.48,1.22);
  oval(driver,0x467fa5,0,.08,0,.89,.97,.682);
  oval(driver,0xc8865b,0,.69,0,.59,.65,.588);
  oval(driver,0xff8f38,0,.951,.076,.82,.327,.807);driver.visible=false;
  a.extension=0;a.portion=0
 }
 function sync(a,m,fleet,locked){
  if(a.truck){
   a.truck.visible=!!(a.tow||a.unloading?.grain||a.trip?.grain);
   if(a.truck.visible){m.frame.visible=false;a.gear.visible=false}
  }
  if(!a.pipe||a.utility)return;
  if(a.operator){
   if(a.ranch.racks.header)a.ranch.racks.header.visible=false;
   m.combine.root.visible=true;
   for(const k of ['Tools','Mode','Ride','Haul','Water'])$('#ac'+k).hidden=true;
   if(!locked&&!(fleet.count()&&['silo','barn'].includes(a.site)))$('#acRun').textContent='Crew'
  }
  if(a.transfer){
   for(const k of ['Tools','Mode','Ride','Haul','Water','Grain','Stick'])$('#ac'+k).hidden=true;
   $('#acRun').textContent='Loading…';return
  }
  if(!a.trip&&!a.unloading&&(a.operator||!a.tow&&(count()||kit.tool==='header'||!kit.wagon&&!a.field.hay&&!a.job))){
   const b=$('#acGrain');b.hidden=false;b.disabled=locked;
   b.textContent=(a.operator?'Crew ':'Tank ')+count()+'/'+size()
  }
 }
 function tick(a,m,fleet,dt){
  if(a.lift)for(const [j,b] of a.lift.entries()){
   b.visible=!!a.unloading?.silo&&!quietMotion.matches;
   if(b.visible)b.position.y=1.47+7.51*((a.time*.82+j/8)%1)
  }
  if(!a.pipe)return;
  const o=a.operator,w=m.wagon;
  if(o&&!a.trip&&!a.unloading&&!a.tow){a.tow=true;a.ops.paint()}
  const fill=m.combine.harvest;
  fill.visible=count()>0;fill.scale.y=.21+.79*count()/size();
  if(!o&&!a.transfer&&!m.usingCombine){a.extension=0;return}
  const p=o?m.combine.root.position:a.p,angle=o?m.combine.root.rotation.y:a.yaw,s=Math.sin(angle),c=Math.cos(angle);
  if(a.transfer){
   w.root.visible=true;
   w.root.position.set(p.x+c*5.6-s*(w.mid+.48),.074,p.z-s*5.6-c*(w.mid+.48));
   w.root.rotation.y=angle;w.fill(fleet.count()/fleet.capacity())
  }
  let range=false,x=0,z=0;
  if(w&&(a.transfer||o&&a.tow)){
   const u=w.root.position,dx=u.x+w.mid*Math.sin(w.root.rotation.y)-p.x,dz=u.z+w.mid*Math.cos(w.root.rotation.y)-p.z;
   x=dx*c-dz*s;z=dx*s+dz*c;
   range=x>3.1&&x<14&&Math.abs(z)<2.45
  }
  const within=range&&!o?.paused&&fleet.count()<fleet.capacity();
  const out=within&&count()>0;
  a.extension=clamp(a.extension+dt*(out||within&&o&&!o.done?1.7:-1.7),0,1);
  if(range){a.pipeX=x-1.776;a.pipeZ=z+.48}
  const k=a.extension,dx=(a.pipeX||0)*k,dz=-2.61*(1-k)+(a.pipeZ||0)*k;
  const tip=a.spout,tube=a.tube;
  tube.position.set(dx*.5,.265*k,dz*.5);tube.scale.x=Math.hypot(dx,dz,.53*k);
  tube.quaternion.setFromUnitVectors(V(1,0,0),V(dx,.53*k,dz).normalize());
  tip.position.set(dx,.53*k-.19,dz);
  const flow=out&&k>.96;
  for(let i=0;i<a.stream.length;i++){
   const b=a.stream[i];b.visible=flow&&!quietMotion.matches;
   if(flow)b.position.set(dx+.12*Math.sin(i*5),tip.position.y-.24-1.04*((a.time*3+i*.13)%1),dz+.093*Math.cos(i*4))
  }
  if(flow){
   a.portion+=dt*12;
   if(a.portion>=1){move(fleet,Math.floor(a.portion));a.portion%=1}
  }
  if(a.transfer&&(!count()||fleet.count()>=fleet.capacity())){
   a.transfer=false;a.ops.paint();a.ops.notice('Cart loaded · '+fleet.count()+' grain · Tap Tank for delivery',5)
  }else if((o||a.transfer)&&!a.trip&&!a.unloading){
   $('#acMap small').textContent=(o?(o.full?'Tank full':o.done?'Finished':o.follow?'Following':'Drive alongside'):'Unloading')+' · Cart '+fleet.count()+'/'+fleet.capacity();
   $('#acGrain').textContent='Crew '+count()+'/'+size()
  }
 }
 function clear(a,m){
  if(a.operator)stop(a,m);
  if(m?.combine)m.combine.harvest.visible=false;
  for(const g of [a.pipe,a.driver,a.truck])g?.removeFromParent()
 }
 return {store,fits,desk,mount,sync,clear,tick,before,status,count,size}
})();
