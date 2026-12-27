'use strict';
const motor=(()=>{
 const k=farm.machinery,h=horizon.h,{head,pay}=estate;
 const lights=()=>acresPlus.lit();
 const idle=a=>!a.job&&!a.trip&&!a.utility&&!a.operator&&!a.transfer&&!a.unloading&&!a.tow;
 
 const voice=a=>a.country?.job?.truck?4:a.gearbox?.m?.usingCombine?3:k.tractorTier||1;
 function trailer(last,yaw,speed,dt,backing){
  if(!Number.isFinite(last))return yaw;
  const delta=Math.atan2(Math.sin(yaw-last),Math.cos(yaw-last));
  const span=3.72+.46*(Number(k.wagon)||1);
  const next=delta-Math.sin(delta)*clamp(dt*Math.abs(speed)/span,0,.65)*(backing?-.84:1);
  return yaw-clamp(next,-1.31,1.31)
 }
 function equip(a,id){
  const b=a.gearbox;
  if(!b)return;
  b.down=b.raised=b.folded=b.reverse=false;
  if(id&&k.dropped?.id===id){delete k.dropped;showDrop(a)}
 }
 function showDrop(a){
  const b=a.gearbox,item=k.dropped;
  b.drop?.removeFromParent();b.drop=null;
  if(!item||!b.m)return;
  const g=b.drop=group(a.scene,item.x,0,item.z);g.rotation.y=item.yaw;
  const tool=(item.id==='header'&&b.m.combine?b.m.combine.lift:b.m.implementsById[item.id]).clone();tool.visible=true;tool.position.y=.05;g.add(tool);
  for(let s of [-1,1])box(g,0xffab24,s*1.25,.14,-1.3,.67,.17,.31)
 }
 function lift(a){
  const b=a.gearbox;if(!k.tool||b.folded||!a.driving||a.utility||a.trip||a.job&&!a.job.manual)return;
  b.raised=!b.raised;b.down=!b.raised;sync(a);
  a.ops.notice(b.raised?'Lifted · Field work paused':'Lowered · Ready to work',2)
 }
 function panel(msg=''){
  const a=machinery.zone,b=a?.gearbox,d=k.dropped;
  head('Machine controls','tractor',k.tractor?(a?.driving?(k.tool?a.ops.equipment(k.tool)[0]:'Free hitch')+' · '+Math.ceil(estate.d.fuel)+'% fuel':'On foot'):'Visit Copper Tools to get started',msg);
  const go=fn=>()=>{fn();saveFarm();if(a)sync(a);panel()};
  if(a?.driving){
   if(idle(a)){
    option('tractor',b.reverse?'Drive forward':'Reverse gear','Push the stick up to '+(b.reverse?'drive forward':'back up')+'. Steer left and right.',go(()=>b.reverse=!b.reverse));
    if(k.tool){
     const id=k.tool;
     if(['drill','plow','header'].includes(id)&&(b.fleet.widest(id)>1||id==='header'&&b.m.combine))option('build',b.folded?'Unfold wings':'Fold for travel',id==='header'&&b.m.combine?'Move cutter between combine and transport trailer':'Narrow transport width',go(()=>{b.folded=!b.folded;b.raised=b.folded;b.down=false}));
     option(id,'Unhitch here',d?'The previous tool will go to the garage':'Leave the attachment beside its hitch marks',go(()=>{
      k.dropped={id,x:a.p.x,z:a.p.z,yaw:a.yaw};k.tool=null;equip(a);a.ops.paint();showDrop(a)
     }))
    }
    if(d&&!k.tool){
     const distance=Math.hypot(a.p.x-d.x,a.p.z-d.z),ok=distance<2.6;
     option(d.id,'Hitch '+a.ops.equipment(d.id)[0],ok?'Couple at the yellow marks':Math.round(distance)+' m away · Back up to the hitch',()=>{closePanel();a.ops.choose(d.id)},!ok);
     if(!ok)option('atlas','Guide to hitch','Line up for attachment',()=>a.ops.trip(county.route(a.p,V(d.x,0,d.z)),'Hitch',()=>{a.yaw=d.yaw;panel('Ready to couple')}));
     option('barn','Return tool to garage','Free up the field',go(()=>{delete k.dropped;showDrop(a);a.ops.paint()}))
    }
    option('build',k.manualLink?'Manual hookups on':'Quick hookups on','Tap to switch between garage hookups and the instant toolbar',go(()=>k.manualLink=!k.manualLink));
    if(k.manualLink)note('Collect a stored tool at the farm garage. Unhitch in the field to leave a tool there. Back within 2.6 m to couple again.')
   }
   if(k.tool&&!b.folded&&(idle(a)||a.job?.manual))option('build',b.raised?'Lower hydraulics':'Raise hydraulics','Lift at the headland to pause work',go(()=>lift(a)));
   if(b.stuck||b.slip>.15)option('tractor','Engage lock · 4×4','Recover grip for 20 seconds',go(()=>{b.grip=20;b.stuck=false;b.slip=0;a.ops.notice('Traction restored · 20 seconds',2)}));
   option('sun',lights()?'Switch headlights off':'Switch headlights on','Low beams and red tail lights',go(()=>k.headlamps=!lights()));
   option('star',k.flash?'Beacon off':'Beacon on','Amber warning light',go(()=>k.flash=!k.flash));
   pay('star',k.trim?'Return to standard trim':'Gold tractor trim',0,'Hood and wheel trim',()=>{k.trim=!k.trim},panel,horizon.lock(6))
  }else if(!a)option('tractor','Enter Broad Acres','Drive or visit the garage',()=>greenroads.toGate());
  if(!a||idle(a)){option('build','Garage','Fuel, maintenance and repairs',estate.garage);horizon.back()}
 }
 function allow(a,id){
  if(!k.manualLink||!k[id]||k.tool===id)return true;
  const d=k.dropped;
  if(d?.id===id&&Math.hypot(a.p.x-d.x,a.p.z-d.z)<2.6&&!k.tool)return true;
  if(d?.id!==id&&a.site==='shed')return true;
  panel(d?.id===id?'Return to the yellow hitch marks.':'Manual mode · Use the farm garage to attach stored tools.');return false
 }
 function intercept(a){
  const b=a.gearbox;if(!a.driving||!k.tool||a.tow||a.site)return false;
  if(b.folded){panel('Unfold the wings before field work.');return true}
  b.reverse=false;b.raised=false;b.down=true;return false
 }
 function power(a,dt,dx,dz){
  const b=a.gearbox;b.grip=Math.max(0,b.grip-dt);
  const wet=acresPlus.grip(a);
  if(b.grip||a.goal||a.trip||a.utility||a.job&&!a.job.manual){b.stuck=false;b.slip=0;return 1}
  if(!b.stuck){
   b.slip=clamp(b.slip+dt*(wet&&(dx||dz)?((a.backing?.23:.115)*wet):-.14),0,1);
   if(b.slip>=1){b.stuck=true;a.ops.notice('Stuck · Menu → Machine controls → Engage lock',5)}
  }
  return b.stuck?0:1-b.slip*.38
 }
 function mount(a,m,fleet){
  const b=a.gearbox={m:k.tractor?m:null,fleet,grip:0,slip:0};
  const div=b.ui=document.createElement('div');div.id='hzDrive';$('#acres').append(div);
  const make=(label,ic,fn)=>{
   const el=document.createElement('button');el.type='button';el.setAttribute('aria-label',label);
   el.innerHTML=icon(ic)+'<span>'+label+'</span>';el.onclick=fn;div.append(el);return el
  };
  b.map=make('GPS','compass',()=>{if(a.trip||a.utility||a.job)return;const n=a.county.here;if(n!=null&&n>=0)county.service(n);else county.map()});
  b.panel=make('Gauges','tractor',()=>{if(a.stick){a.stick=null;$('#acStick i').style.transform=''}panel()});
  b.lift=make('Lift','build',()=>lift(a));
  if(!b.m)return;
  const g=b.kit=group(m.root);
  b.chimney=group(g,-1.12,2.72,-2.008);
  tube(b.chimney,0x454852,0,.392,0,.081,.098,1.21);
  tube(b.chimney,0xa8b3b8,0,.854,0,.111,.114,.077);
  bake(b.chimney,false);
  b.smoke=group(g);
  for(let i=0;i<5;i++)gem(b.smoke,i%2?0x9ea5a1:0xc7c4af,0,0,0,.08);
  b.beacon=gem(g,0xffca26,.638,3.23,-1.078,.32,.32,.32);
  const lights=b.lights=group(g),rear=b.rear=group(g),trim=b.trim=group(g),arm=b.arm=group(g,0,.68,-1);
  b.pistons=[-1,1].map(s=>{
   const pivot=group(g,.43*s,1.18,-1);
   box(pivot,0x41596a,0,0,.236,.124,.128,.5);
   const shaft=box(pivot,0xe5eef5,0,0,.58,.079,.084,1);return {pivot,shaft}
  });
  for(const s of [-1,1]){
   box(lights,0xfffadb,s*.46,1.36,1.91,.31,.18,.12);
   box(rear,0xff301c,s*.85,1.46,-1.56,.31,.15,.09);
   box(trim,0xffd042,.45*s,1.718,1,.094,.043,1.48);
   tube(trim,0xffbc38,1.29*s,.87,-.95,.25,.25,.13).rotation.z=pi/2;
   box(arm,0x596974,s*.43,0,-.42,.14,.15,.92);
   box(arm,0xe6bf64,s*.43,0,-1.01,.088,.09,.49)
  }
  const lamp=b.beam=new T.SpotLight(0xffe8b1,72,19,.54,.7,1.29);
  g.add(lamp,lamp.target);lamp.position.set(0,1.38,2.13);lamp.target.position.set(0,.1,10);
  showDrop(a)
 }
 function sync(a){
  const b=a.gearbox;if(!b)return;
  b.map.hidden=!idle(a);b.panel.hidden=!a.driving;
  b.lift.hidden=!a.driving||!k.tool||b.folded||!(idle(a)||a.job?.manual);
  b.lift.querySelector('span').textContent=b.raised?'Lower':'Lift'
 }
 function tick(a,m,dt,speed){
  const b=a.gearbox;if(!b?.m)return;
  b.kit.visible=a.driving;
  if(!a.driving)return;
  const brake=speed+.12<(b.last||0);b.last=speed;
  if(m.usingCombine){
   const bar=m.combine.lift;bar.position.y=mix(bar.position.y,b.raised?.89:b.down||a.job?.working?0:.24,1-Math.exp(-dt*7))
  }
  b.lights.position.set(0,m.usingCombine?.89:0,m.usingCombine?.21:0);
  b.lights.visible=lights();b.rear.visible=brake||lights()||a.backing;
  b.beam.visible=lights()&&h.quality!==0;
  b.beam.position.y=m.usingCombine?2.244:1.38;
  b.beam.position.z=m.usingCombine?2.49:2.13;
  b.chimney.visible=m.usingCombine;
  const smoke=b.smoke;
  smoke.visible=h.quality!==0&&!quietMotion.matches&&!a.view.cab;
  if(smoke.visible){
   if(m.usingCombine)smoke.position.set(-1.12,3.74,-2.008);
   else smoke.position.set(-.554*m.frame.scale.x,2.5*m.frame.scale.y,.582*m.frame.scale.z);
   for(let i=0;i<5;i++){
    const u=(a.time*(1.15+speed*.062)+i*.2)%1,p=smoke.children[i];
    p.position.set(u*(.29+.17*Math.sin(5*u+a.time*3)),1.26*u,-u*(.39+speed*.21));
    const size=(.048+.19*Math.sin(u*pi))*(1-u*u)*(a.job?.working?1:.61);
    p.scale.set(size,size*.93,size)
   }
  }
  b.beacon.visible=!!k.flash&&(quietMotion.matches||Math.sin(a.time*5)>0);
  b.trim.visible=!!k.trim&&m.frame.visible;
  b.arm.visible=!!k.tool&&m.frame.visible;b.arm.rotation.x=mix(b.arm.rotation.x,b.raised?.63:-.14,1-Math.exp(-dt*8));
  for(const {pivot,shaft} of b.pistons){
   const y=.94*Math.sin(b.arm.rotation.x)-.5,z=-.94*Math.cos(b.arm.rotation.x),len=Math.hypot(y,z)-.35;
   pivot.rotation.x=Math.atan2(-y,z);shaft.scale.z=len;shaft.position.z=.35+len/2
  }
  if(b.stuck)for(const w of m.wheels)w.hub.rotation.x+=dt*3;
  const label=b.stuck?'Stuck':(a.backing||b.reverse?'R ':b.grip?'4×4 ':'')+Math.round(speed*3.6)+' km/h · '+Math.ceil(estate.d.fuel)+'%';
  if(label!==b.label){b.label=label;b.panel.querySelector('span').textContent=label;b.panel.classList.toggle('hzWarn',b.stuck||estate.d.fuel<10)}
 }
 function clear(a){a.gearbox?.kit?.removeFromParent();a.gearbox?.ui?.remove()}
 return {allow,voice,trailer,mount,equip,panel,intercept,sync,tick,clear,power}
})();
