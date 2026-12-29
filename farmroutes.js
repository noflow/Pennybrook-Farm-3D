'use strict';
// Broad Acres jobs share one steering system. Only loads and completed
// operations persist. A route can always be stopped and resumed by hand.
const farmroutes=(()=>{
 const {d,list,owned,field,back,work}=farmworks,{pay,head}=estate,kit=farm.machinery;
 const blue=0x327ca6,red=0xd34938,steel=0x8ea3ad,ink=0x263941,ivory=0xffefd1,gold=0xf1ae30,mint=0x43a082;
 const barn=()=>V(-11,0,-24),gate=()=>V(10,0,193),pad=()=>V(10,0,83);
 function front(key){
  if(!d.sites[key])return pad();
  const p=south.pos(d.sites[key].slot);return V(p.x,0,p.z+6.5)
 }
 const milk=()=>farm.pals.cow.count+ranch.substitutes('Milk');
 function dairy(msg=''){
  head('Milk collections','milk',milk()+' fresh milk · '+(d.milk||0)+' loaded',msg);
  option('milk','Cold storage & tanker','Schedule commercial pickups',()=>waters.stock());
  const n=Math.min(12,milk());
  pay('milk','Call the dairy',0,'Send '+n+' milk with the dairy wagon · +'+n*17,()=>{
   ranch.useFood('Milk',n);farm.coins+=n*17;d.pickup=farm.day;return 'Milk collected · +'+n*17+' coins'
  },dairy,d.pickup===farm.day?'Next pickup tomorrow':n?'':'Collect milk first');
  work('dairy',()=>{
   if(!d.milk){d.milk=Math.min(32,milk());ranch.useFood('Milk',d.milk);saveFarm()}
   start('dairy')
  },d.milk?'Resume milk run':'Drive to creamery','Sunny Barn to farm pickup · 22 coins per milk · Up to 32',d.milk||milk()?'':'Collect milk first');
  if(d.milk)pay('milk','Return milk to barn',0,'Unload '+d.milk+' milk',()=>{farm.pals.cow.count+=d.milk;d.milk=0},dairy);
  option('wagon','Transport','',()=>freight());back()
 }
 const total=()=>d.freight.reduce((n,b)=>n+b.price,0);
 function packList(rack=false,msg=''){
  const bin=rack?d.racks:d.freight,cap=rack?12:owned('truck')?6:2;
  head(rack?'Warehouse':'Loading yard','wagon',bin.length+' / '+cap+' pallets',msg);
  note('Each pallet holds four crates of produce or one finished product. '+(d.sites.factory?'The packing factory raises your delivery bonus to 40%.':'Deliver by road for a 15% bonus.'));
  function add(iconId,name,n,price,take,crop=null){
   const value=Math.ceil(price*(d.sites.factory?1.40:1.15));
   pay(iconId,'Load '+name,0,n+' available · '+value+' coins at farm pickup',()=>{
    take();bin.push({name,price:value,crop});return 'Loaded '+name
   },m=>packList(rack,m),bin.length>=cap?'Full':'')
  }
  for(let i=0;i<seeds.length;i++){
   const s=seeds[i];
   for(const [grade,[bin,k,name]] of soilCare.stacks(i).entries()){
    if(bin[k]<4)continue;
    add(s.icon,name,bin[k],silos.price(i,grade)*4,()=>{bin[k]-=4},i)
   }
  }
  for(const name of ['Cotton roll','Cane syrup','Beet sugar','Rice sack','Soy oil','Canola oil','Barley malt','Rolled oats','Cheese','Butter','Flour','Yarn']){
   if(farm.crate[name]&&extras[name]?.price)add(extras[name].icon,name,farm.crate[name],extras[name].price+3,()=>farm.crate[name]--)
  }
  if(bin.length)note('Packed · '+bin.map(b=>b.name).join(' · '));
  option('wagon','Transport','Choose vehicle and destination',()=>freight());back()
 }
 const buyers=[
  {name:'Willow oil press',x:-39,id:8,crops:[12,15]},
  {name:'Alder grain mill',x:63,id:9,crops:[13,14]}
 ];
 function freight(msg=''){
  const n=d.freight.length,cap=owned('truck')?6:2;
  head('Transport','wagon',n+' loaded · '+d.racks.length+' in storage · '+total()+' coins due',msg);
  option('wagon','Load produce','From your bag · Up to '+cap+' pallets',()=>packList());
  for(const [id,size] of [['van',2],['truck',6]]){
   work(id,()=>start(id),'Drive '+list[id][0],'Farm pickup · Up to '+size+' pallets',!n?'Load produce first':n>size?'Use the freight tractor or split the load':'')
  }
  if(n){
   const vehicle=n>2||owned('truck')?'truck':'van';
   for(const b of buyers){
    if(!estate.d.plants[b.id])continue;
    const orders=d.freight.filter(p=>b.crops.includes(p.crop));
    if(orders.length&&owned(vehicle))option('wagon','Deliver to '+b.name,orders.length+' pallets of '+b.crops.map(i=>seeds[i].name).join(' or ')+' · +10 coins per pallet',()=>start(vehicle,field(),b))
   }
   note('Willow buys soybeans and canola. Alder buys barley and oats. Build the oil press or grain mill in Land & factories to supply them.')
  }
  if(n>2)pay('wagon','Split the load',0,'Move excess pallets into temporary storage',()=>{
   d.racks.push(...d.freight.splice(2))
  },freight,d.racks.length+n-2>12?'Storage full':'');
  if(d.sites.warehouse)option('build','Warehouse',d.racks.length+' / 12 pallets · Pack and store goods',()=>packList(true));
  else option('build','Build warehouse','Space for 12 pallets',()=>south.plan(10,'','warehouse'));
  if(d.racks.length){
   const need=n>=cap?'Deliver your load first':'';
   work('lift',()=>start('lift'),'Drive forklift','Move a pallet from the racks to the loading yard',need);
   work('forks',()=>start('forks'),'Fit pallet forks','Drive a pallet to the loading yard',need||(!owned('loader')?'Needs front loader':''));
   if(!owned('loader'))work('loader',()=>{},'','');
   pay('wagon','Load by hand',6,'One pallet · Pay a yard helper',()=>{d.freight.push(d.racks.shift())},freight,need)
  }
  if(d.sites.factory)option('build','Packing factory','Pack produce at the premium rate',()=>packList());
  if(!d.sites.factory)option('build','Build packing factory','Premium prices and a new departure point',()=>south.plan(10,'','factory'));
  option('milk','Milk collections',milk()+' milk available',()=>dairy());
  work('tanker',()=>start('tanker'),'Drive fuel tanker','Farm pickup to garage · Fill fleet once a day',d.fuelDay===farm.day?'Next load tomorrow':estate.d.fuel>=100?'Fleet is full':'');
  const heavy=kit.tractorTier>=2&&kit.headerTier>=2;
  work('flat',()=>start('flat'),'Haul '+(heavy?'a combine':'a compact tractor'),'Deliver to '+(farm.day%2?'Willow Bank':'Alder Vale')+' · '+(heavy?90:42)+' coins',d.towed===farm.day?'Next job tomorrow':'');
  note('The low-bed carries a compact tractor. Upgrade to a larger tractor and own a combine to take heavy jobs.');
  option('tractor','Equipment dealership','Haulage, loaders and tools',()=>farmworks.dealer('',2));back()
 }
 function bale(g,b,x,y,z){
  const h=group(g,x,y,z),c=b.kind==='wrap'?0x94ce93:b.kind==='hay'?0xdfaa45:0xffd66e;
  if(b.round){
   tube(h,c,0,0,0,.72,.72,1.65,14).rotation.z=pi/2;
   for(const s of [-1,1]){
    tube(h,ivory,.53*s,0,0,.73,.73,.07,14).rotation.z=pi/2;
    tube(h,c,.83*s,0,0,.49,.49,.04,12).rotation.z=pi/2
   }
  }else{
   box(h,c,0,0,0,1.76,1.27,1.26);
   for(const s of [-1,1])box(h,ivory,.48*s,0,0,.07,1.29,1.28)
  }
  return h
 }
 function pallet(g,x,y,z){
  const h=group(g,x,y,z);
  for(let i=-1;i<=1;i++)box(h,0x784f39,i*.65,.08,0,.21,.16,1.5);
  box(h,0xc68e4a,0,.22,0,1.77,.13,1.49);
  for(const i of [-1,1])for(const j of [-1,1])box(h,i===j?red:gold,i*.41,.68,j*.36,.79,.8,.69);
  box(h,ivory,0,.69,0,.16,.84,1.47);return h
 }
 function loose(a,key){
  const b=d.loose[key],c=a.country;
  c.bales[key]?.removeFromParent();delete c.bales[key];
  if(b)c.bales[key]=bale(a.scene,b,b.x,.91,b.z)
 }
 function row(a,i){
  const c=a.country;
  c.rows[i]?.removeFromParent();delete c.rows[i];
  if(!d.straw[i]||!a.cells[i])return;
  const p=a.cells[i].position,g=c.rows[i]=group(a.scene,p.x,.235,p.z);
  box(g,0xf0bb45,0,.06,0,.72,.22,1.64);
  box(g,0xffdd67,0,.19,0,.43,.099,1.61)
 }
 function stacks(a){
  const c=a.country;c.storage.clear();
  if(d.sites.warehouse){
   const p=front('warehouse');
   d.racks.slice(c.job?.hasPallet?1:0).forEach((_,i)=>pallet(c.storage,p.x-3+i%4*2,.04+Math.floor(i/4)*1.11,p.z-2.35))
  }
  if(!['van','truck'].includes(c.job?.k))d.freight.forEach((_,i)=>pallet(c.storage,13,.04+Math.floor(i/3)*1.11,81+i%3*1.55));
  const base=d.sites.hay?south.pos(d.sites.hay.slot):{x:-16,z:-27};
  for(let i=0;i<Math.min(d.sites.hay?9:6,farm.hay.loft+d.strawStock);i++)bale(c.storage,{kind:i<d.strawStock?'straw':'hay'},base.x+(i%3-1)*1.95,.66+Math.floor(i/3)*1.32,base.z+1.54)
 }
 function mount(a,m){
  const c=a.country={model:m,rows:{},bales:{},storage:group(a.scene),rig:group(m?.root||a.scene),marker:group(a.scene)};
  Object.keys(d.straw).forEach(i=>row(a,i));Object.keys(d.loose).forEach(k=>loose(a,k));stacks(a);
  for(const x of [-1.6,1.6])box(c.marker,0xffdd65,x,3,0,.32,2.2,.32).rotation.z=x*.38;
  tube(c.marker,0x32ad93,0,.095,0,2.27,2.27,.14,16);c.marker.visible=false;
  const grass=group(a.scene);
  for(const [x,z,w,h] of [[-25,-34.1,4.59,4.06],[-25,-46.1,4.66,4.12],[0,-34.9,2.42,3.21]]){
   d.yards.forEach((n,i)=>{
    for(let j=0;j<24;j++){
     const t=j*100/24<n;
     gem(grass,t?0x87b646:0xb6a962,x+(i-1)*w*.62+Math.sin(j*18)*w*.26,.12,z+h*.92*Math.sin(j*27),.25,t?.44:.09,.22)
    }
   })
  }
  bake(grass,false);a.batched.push(grass)
 }
 function clear(a){a.country?.rig.removeFromParent()}
 // Make an unloaded copy for the garage without starting a job.
 function displayMachine(k){
  const rigRoot=group(null),job={k,display:true};
  rig({country:{job,rig:rigRoot}});
  for(const bit of job.particles)bit.removeFromParent();
  return rigRoot
 }
 function rig(a){
  const c=a.country,g=c.rig,j=c.job,k=j.k,truck=['van','truck','dairy','tanker','lift','delivery','export','crate'].includes(k);
  g.clear();j.particles=[];j.wheels=[];j.spin=[];j.truck=truck;
  const wheel=(x,z,r=.55)=>{
   const h=group(g,x,r,z);h.userData.radius=r;j.wheels.push(h);
   tube(h,ink,0,0,0,r,r,.43,12).rotation.z=pi/2;
   tube(h,ivory,0,0,0,r*.57,r*.57,.45,10).rotation.z=pi/2;
   return h
  };
  if(k==='orchard'){j.truck=true;return steward.picker(g,j,wheel)}
  const deck=(l=5)=>{
   box(g,ink,0,.93,-1.7-l/2,2.8,.28,l);
   box(g,steel,0,.67,-1.9,.3,.25,2.6);
   for(const x of [-1.37,1.37]){wheel(x,-l);wheel(x,-l-1.12);box(g,red,x,.93,-1.73-l,.21,.18,.11)}
  };
  if(truck){
   const col=k==='dairy'?blue:k==='lift'?gold:k==='tanker'?mint:red;
   // Existing freight licences now pull the same loads with a farm tractor.
   box(g,ink,0,.99,.1,1.31,.45,3.33);
   box(g,col,0,1.59,1.13,1.47,.86,2.03);
   box(g,steel,0,1.58,2.15,1.21,.54,.06);
   for(let i=-3;i<=3;i++)box(g,ink,i*.141,1.59,2.19,.065,.46,.05);
   tube(g,ink,.53,2.48,.92,.078,.083,1.08,9);
   box(g,timber,0,1.51,-.49,.95,.23,.83);
   box(g,timber,0,1.88,-.87,.95,.76,.19);
   box(g,ivory,0,3.31,-.66,2.33,.16,1.65);
   for(const s of [-1,1]){
    box(g,col,s*1.28,2.13,-.9,.66,.16,1.5);
    box(g,ivory,s*.56,1.93,2.17,.26,.21,.12);
    box(g,ink,s*.93,2.18,-1.15,.11,2.15,.11);
    for(const [x,r,z] of [[1.04,.58,1.48],[1.29,1.08,-.91]]){
     const rim=wheel(s*x,z,r);
     for(let i=0;i<14;i++){
      const angle=tau*i/14;
      box(rim,ink,0,r*Math.sin(angle),r*Math.cos(angle),.47,.155,.13).rotation.x=-angle
     }
    }
   }
  }
  if(industry.jobName(k))industry.rig(j,g,deck,wheel);
  else if(k==='van'||k==='truck'){
   deck(k==='van'?3.6:5.6);if(!j.display)d.freight.forEach((b,i)=>pallet(g,0,1.08+Math.floor(i/3)*1.13,-2.61-i%3*1.71))
  }else if(k==='tanker'||k==='dairy'||k==='liquid'){
   deck();tube(g,k==='liquid'?mint:ivory,0,2.33,-4.3,1.28,1.28,4.77,14).rotation.x=pi/2;
   for(let z of [-3,-5.7])tube(g,k==='dairy'?blue:steel,0,2.33,z,1.31,1.31,.28,14).rotation.x=pi/2;
   tube(g,ink,0,3.68,-4.2,.39,.39,.24,8)
  }else if(k==='flat'){
   deck(7.5);
   const big=j.heavy;
   box(g,big?gold:blue,0,2.35,-5,2.22,1.68,big?5.34:3.41);
   box(g,ink,0,3.53,-4.78,2.1,1.15,2.03);box(g,ivory,0,4.16,-4.78,2.36,.16,2.26);
   for(const x of [-1.19,1.19])for(const z of [-3.83,-6.35])tube(g,ink,x,1.8,z,.76,.76,.5,10).rotation.z=pi/2
  }else if(['loader','baleHaul','lift','forks'].includes(k)){
   if(k==='loader'||k==='baleHaul'){
    deck(4);j.stack=j.display?[]:d.cargo.map((b,i)=>bale(g,b,0,1.8+Math.floor(i/2)*1.5,-2.86-1.54*(i%2)))
   }
   if(k!=='baleHaul'){
    for(const s of [-1,1])box(g,ink,1.16*s,1.6,2.54,.19,3.17,.29);
    j.arm=group(g,0,.4,2.52);box(j.arm,gold,0,0,0,2.63,.3,.28);
    for(const s of k==='loader'?[0]:[-1,1])box(j.arm,steel,s*.67,0,1,.14,.13,2.01);
    if(j.hasPallet)pallet(j.arm,0,.1,1)
   }
  }else if(k==='forage'||k==='dry'){
   deck(4);for(let x of [-1.36,1.36])box(g,blue,x,1.72,-3.68,.15,1.38,4);
   box(g,k==='dry'?0x815131:0xd8b334,0,1.48,-3.78,2.65,.89,3.81);
   if(k==='forage'){
    rod(g,mint,[1.23,1,1],[1.23,4.2,-.4],.23);rod(g,mint,[1.23,4.2,-.4],[.53,4.28,-2.42],.23)
   }
  }
  if(['forage','potato','beet','vine','vineyard'].includes(k)){
   box(g,red,0,.78,2.83,5.96,.49,1.12);
   for(let i=-5;i<=5;i++)tube(g,gold,i*.51,.53,3.25,.052,.22,1.16,6).rotation.x=pi/2
  }else if(['tedder','rake','round','square','wrapper'].includes(k)){
   box(g,mint,0,.84,-2,.27,.31,2);
   box(g,k==='rake'?red:mint,0,1,-3.69,3.54,.63,1.4);
   if(k==='square')box(g,red,0,1.79,-3.92,2.95,1.49,2.32);
   if(k==='round'||k==='wrapper')tube(g,k==='wrapper'?ivory:red,0,1.99,-3.93,1.33,1.33,2.7,14).rotation.z=pi/2;
   for(const s of [-1,1]){
    wheel(1.53*s,-3.93);
    if(k==='tedder'||k==='rake'){
     const h=group(g,s*1.24,.52,-3.83);j.spin.push(h);
     for(let i=0;i<4;i++)box(h,gold,0,0,0,2.62,.12,.12).rotation.y=i*pi/4
    }
   }
  }
  if(['dry','liquid','forage'].includes(k))for(let i=0;i<18;i++)j.particles.push(gem(g,k==='dry'?0x815131:k==='liquid'?0x80caec:gold,0,0,0,.19,.2,.21))
 }
 const cropIds={potato:10,beet:16,forage:2,vine:20};
 const near=(p,t,r=2.1)=>Math.hypot(p.x-t.x,p.z-t.z)<r;
 const fork=k=>k==='lift'||k==='forks';
 const title=k=>k==='orchard'?'Orchard tractor':industry.jobName(k)|| (k==='square'?'Square baler':k==='baleHaul'?'Bale trailer':k==='vineyard'?'Vine picker':list[k][0]);
 const truckJob=k=>['flat','tanker','van','truck','dairy','lift','forks'].includes(k);
 function start(k,f=field(),buyer=null){
  if(!kit.tractor)return farmworks.dealer('Buy a tractor at Copper Tools first.');
  const a=machinery.special(f,'country');if(!a)return;
  motor.equip(a);
  const c=a.country,j=c.job={k,f,buyer,count:0,seen:new Set(),heavy:kit.tractorTier>=2&&kit.headerTier>=2};
  let origin,target;
  if(k==='orchard'){
   const x=steward.lane(buyer.row);
   origin=V(x,0,119);target=V(x,0,94);j.destination='Orchard row '+(buyer.row+1)
  }
  if(k==='baleHaul'){
   origin=d.cart?V(d.cart.x,0,d.cart.z):pad();
   target=d.sites.hay?front('hay'):barn()
  }
  if(fork(k)){origin=front('warehouse');origin.x+=5;target=front('warehouse')}
  if(k==='truck'||k==='van'){origin=front('factory');target=buyer?V(buyer.x,0,80):gate()}
  if(k==='dairy'){origin=barn();target=gate()}
  if(k==='tanker'){origin=gate();target=d.sites.shed?front('shed'):V(14,0,-24)}
  if(k==='flat'){origin=V(14,0,-24);target=V(farm.day%2?-39:63,0,80)}
  if(k==='vineyard'){
   origin=front('vines');const p=south.pos(d.sites.vines.slot);target=V(p.x,0,p.z-3)
  }
  if(industry.jobName(k))({origin,target}=industry.prepare(j));
  if(origin)a.p.copy(origin);
  if(target){j.target=target;a.yaw=Math.atan2(target.x-origin.x,target.z-origin.z)}
  stacks(a);rig(a);sync(a,c.model);a.ops.paint();saveFarm();
  if(k==='orchard')return a.ops.notice('Drive between the trees or tap Auto drive.',3);
  a.ops.notice(j.target?'Drive to the mint circle or tap Auto drive':'Steer along rows or tap Auto work. Tap the job name to finish.',5)
 }
 function finish(a,msg){
  const c=a.country;
  if(c.job?.k==='orchard'&&c.job.count<5){
   a.cropBunches[c.job.buyer.row]?.children.forEach(b=>b.visible=true);
   msg='Row saved for later. Finish a pass to collect fruit.'
  }
  a.trip=null;a.utility=null;a.ops.halt();c.job=null;c.rig.clear();c.marker.visible=false;
  stacks(a);a.ops.paint();saveFarm();a.ops.notice(msg,4)
 }
 function menu(a){
  const j=a.country.job;if(!j)return;
  a.ops.halt();
  head(title(j.k),'tractor',j.target?'Head for the marked stop':j.f.name+' · '+j.count+' completed');
  option('tractor','Keep driving','Use the joystick or tap on the ground',closePanel);
  option('wagon','Auto drive','Steer for me',()=>action(a));
  option('exit','Finish job',j.k==='orchard'?'Return the tractor and leave the fruit on the trees':'Keep your progress and return the equipment',()=>{
   closePanel();finish(a,'Progress saved');estate.office()
  })
 }
 function sync(a,m){
  const c=a.country,j=c?.job;
  if(!c)return;
  c.rig.visible=!!j&&a.utility==='country';
  c.marker.visible=c.rig.visible&&!!j.target;
  if(!c.rig.visible)return;
  if(j.truck){m.frame.visible=false;a.gear.visible=false}
  $('#acMap b')?.remove();$('#acMap').classList.remove('acWithMark');
  if(j.target)c.marker.position.copy(j.target);
  $('#acMap span').textContent=title(j.k)+' ▾';
  $('#acMap small').textContent=j.target?(j.destination|| (j.buyer?j.buyer.id===8?'Willow':'Alder':fork(j.k)?j.hasPallet?'Loading yard':'Warehouse':j.k==='dairy'?'Milk pickup':j.k==='tanker'?'Farm garage':j.k==='flat'?farm.day%2?'Willow Bank':'Alder Vale':j.k==='baleHaul'?'Hay storage':j.k==='vineyard'?'Grapes':'Farm pickup'))+' · '+Math.ceil(a.p.distanceTo(j.target))+' m':j.count+' done · Tap to finish';
  $('#acRun').textContent=a.trip?'Stop':j.target?'Auto drive':'Auto work'
 }
 function route(p,t){
  if(p.z>193||t.z>193)return county.route(p,t);
  const path=[];
  // The loading bays open onto an east-west service road. Cross between
  // the two rows of lots only on the open north-south road at x = 10.
  if(p.z>125)path.push(V(p.x,0,p.z<135?124:p.z<150?141.5:156.5));
  const z=path.length?path[0].z:p.z;
  if(z<82&&z>50)path.push(V(p.x,0,z<66?48:83));
  if(z< -26)path.push(V(p.x,0,-24));
  path.push(V(10,0,path.at(-1)?.z??z));
  const lane=t.z===80?83:t.z;
  path.push(V(10,0,lane),V(t.x,0,lane),t.clone());
  return path
 }
 function action(a){
  const j=a.country.job;if(!j||a.trip)return;
  const {k,f,target}=j;
  if(target){
   if(fork(k))j.auto=true;
   if(industry.jobName(k))return a.ops.trip(industry.route(a.p,j),title(k),()=>deliver(a));
   if(k==='orchard'){
    target.z=94;
    const points=[4,3,2,1,0].filter(i=>!j.seen.has(i)).map(i=>V(target.x,0,98+4*i));
    return a.ops.trip([...points,target.clone()],title(k),()=>deliver(a))
   }
   const direct=k==='vineyard'&&near(a.p,target,10)||fork(k)&&!j.hasPallet&&near(a.p,target,7);
   return a.ops.trip(direct?[target.clone()]:route(a.p,target),title(k),()=>deliver(a))
  }
  const path=[];
  if(k==='loader'||k==='wrapper'){
   const remaining=Object.values(d.loose).filter(b=>b.field===f.name&&(k==='loader'||b.kind==='hay'&&b.round));
   for(const b of remaining)path.push(V(b.x,0,b.z))
  }else{
   for(let l=0;l<(f.hay?1:f.passes);l++){
    const x=f.hay?f.x:f.start+l*6;
    if(!f.hay&&!machinery.strip(f,l).length)continue;
    path.push(V(x,0,l%2?f.north-3:f.south+3),V(x,0,l%2?f.south+3:f.north-3))
   }
  }
  if(!path.length){closePanel();return finish(a,'No more work here.')}
  a.ops.trip(path,title(k),()=>finish(a,summary(j)))
 }
 function summary(j){
  if(j.k==='loader')return d.cargo.length+' bales loaded · Forage yard → Load & stack to deliver';
  if(j.k==='forage')return j.count+' corn plots · Silage ready tomorrow';
  if(j.k==='square'||j.k==='round')return j.count+' bales · Use the front loader next';
  return title(j.k)+' · '+j.count+' completed'
 }
 function deliver(a){
  const j=a.country.job;if(!j)return;
  const k=j.k;let cash=0;
  if(k==='orchard'){
   if(j.count<5){
    const missed=[4,3,2,1,0].find(i=>!j.seen.has(i));
    j.target.z=98+4*missed;j.destination='Missed trees';sync(a,a.country.model);
    return a.ops.notice('Follow the mint circle or tap Auto drive.',3)
   }
   return finish(a,steward.pick(j.buyer.row,true,a))
  }
  if(industry.jobName(k))return finish(a,industry.complete(j));
  if(truckJob(k)&&!fork(k)){horizon.add(10);horizon.h.routes++}
  if(fork(k)){
   if(!j.hasPallet){
    j.hasPallet=true;j.target=pad();stacks(a);rig(a);a.ops.paint();
    a.ops.notice('Pallet lifted · Take it to the loading yard',4);
    if(j.auto)action(a);return
   }
   if(d.racks.length)d.freight.push(d.racks.shift());
   return finish(a,'Pallet stacked · '+d.freight.length+' ready to ship')
  }
  if(k==='vineyard'){
   if(d.vines.age<6)return finish(a,'Vines still growing');
   d.vines.age=2;farm.goods[20]+=12;farm.harvest++;
   return finish(a,'Picked 12 grapes · Vines will grow again')
  }
  if(k==='baleHaul'){
   const qty=d.cargo.length;
   for(const b of d.cargo){
    if(b.kind==='wrap')d.curing=(d.curing||0)+b.qty;
    else if(b.kind==='straw')d.strawStock+=b.qty;
    else farm.hay.loft+=b.qty+Number(!!d.sites.hay)
   }
   d.cargo=[];delete d.cart;return finish(a,qty+' bales stacked · Wrapped hay ferments overnight')
  }
  if(k==='tanker'){d.fuelDay=farm.day;estate.d.fuel=100;return finish(a,'Fleet refuelled · 100%')}
  if(k==='flat'){cash=j.heavy?90:42;d.towed=farm.day}
  if(k==='dairy'){cash=d.milk*22;d.milk=0}
  if(k==='truck'||k==='van'){
   d.freight=d.freight.filter(b=>{
    if(j.buyer&&!j.buyer.crops.includes(b.crop))return true;
    cash+=b.price+(j.buyer?10:0);return false
   })
  }
  farm.coins+=cash;finish(a,'Delivered · +'+cash+' coins')
 }
 function makeBale(a,j,p,kind,qty){
  const key=d.next=(d.next||0)+1;
  d.loose[key]={kind,qty,x:p.x,z:p.z,round:j.k==='round',field:j.f.name};loose(a,key)
 }
 function handle(a,j){
  const {k,f}=j,c=a.country;
  if(k==='loader'||k==='wrapper'){
   for(const [key,b] of Object.entries(d.loose)){
    if(b.field!==f.name||!near(a.p,b,1.9))continue;
    if(k==='wrapper'){
     if(!b.round||b.kind!=='hay')continue;
     b.kind='wrap'
    }else{
     if(d.cargo.length>=4)break;
     d.cargo.push(b);d.cart={x:b.x,z:b.z};delete d.loose[key];rig(a);
     j.last=a.time;j.pick=bale(j.arm,b,0,.68,1);
     j.stack.at(-1).visible=false
    }
    loose(a,key);j.count++;saveFarm();
    if(k==='loader'&&d.cargo.length===4){a.trip=null;a.ops.halt();j.full=true;return}
   }
   return
  }
  let changed=false;
  for(const i of f.ids){
   if(j.seen.has(i))continue;
   const p=f.hay?{x:f.x,z:haymaking.center(i)}:a.cells[i].position;
   if(Math.abs(p.x-a.p.x)>2.98||Math.abs(p.z-a.p.z)>1.32)continue;
   if(f.hay){
    const r=farm.hay.rows[i];if(haymaking.ready(i)!==1)continue;
    if(k==='tedder'&&!r.tedded)r.tedded=true;
    else if(k==='rake'&&r.tedded&&!r.raked)r.raked=true;
    else if(k==='square'||k==='round'){
     makeBale(a,j,p,'hay',r.raked?2:1);r.stage=3;r.due=farm.day+3
    }else continue;
    haymaking.drawRow(a,i)
   }else if(k==='square'||k==='round'){
    if(!d.straw[i])continue;
    const first=i-i%3,straw=[first,first+1,first+2].filter(n=>d.straw[n]);
    makeBale(a,j,a.cells[first+1].position,'straw',straw.length);
    for(const n of straw){delete d.straw[n];row(a,n)}
   }else if(k==='dry'||k==='liquid'){
    const wet=k==='liquid',s=farm.soil.plots[i]??={n:50,weed:false},b=machinery.plantAt(i);
    if(s.n>=100&&(!wet||!b||b.wet))continue;
    if(!j.left){
     if(wet?!d.slurry:!farm.soil.manure)return finish(a,summary(j)+' · Out of supplies');
     if(wet)d.slurry--;else farm.soil.manure--;
     j.left=6
    }
    j.left--;s.n=Math.min(100,s.n+(wet?25:35));if(wet&&b)b.wet=true;j.last=a.time
   }else{
    const b=machinery.plantAt(i);
    if(!ready(b)||b.id!==cropIds[k])continue;
    const [bin,key]=soilCare.stacks(b.id)[soilCare.grade(i)];
    const result=husbandry.collect(i,false,machinery.beds(i),machinery.slot(i));
    if(!result.amount)continue;
    if(k==='forage'){bin[key]-=result.amount;d.curing=(d.curing||0)+result.amount;j.last=a.time}
    else bin[key]=(bin[key]||0)+1
   }
   if(!f.hay){a.ops.redraw(i);if(i<24)drawBed(i)}
   j.seen.add(i);j.count++;changed=true
  }
  if(changed){saveFarm();sync(a,a.country.model)}
 }
 function tick(a,m,dt,speed){
  const c=a.country,j=c?.job;if(!j||a.utility!=='country')return;
  if(j.auto&&!j.hasPallet&&!a.trip)j.auto=false;
  for(const h of j.wheels)h.rotation.x+=dt*speed/(h.userData.radius||.56);
  for(const h of j.spin)h.rotation.y+=dt*(speed+1);
  if(j.pick){
   const u=Math.min(1,(a.time-j.last)*1.9);j.arm.position.y=.4+u*1.65;
   if(u===1){j.pick=null;if(j.full)return finish(a,summary(j));rig(a)}
  }
  if(j.hasPallet)j.arm.position.y=Math.min(1.28,j.arm.position.y+dt*1.8);
  for(let i=0;i<j.particles.length;i++){
   const o=j.particles[i],u=(a.time*1.94+i/18)%1;
   o.visible=a.time-j.last<1.24&&!quietMotion.matches;
   if(j.k==='forage')o.position.set(.52+.17*Math.sin(i*4),4.25+1.1*u-3.28*u*u,-2.4-2*u);
   else o.position.set(Math.sin(i*7)*2.72*u,1.33+1.29*u-2.44*u*u,-6-2*u)
  }
  if(j.target){
   if(j.k==='orchard'){
    steward.sweep(a,j);
    if(j.target.z!==94&&j.seen.has((j.target.z-98)/4)){j.target.z=94;j.destination='Picked '+j.count+' / 5'}
   }
   if(industry.jobName(j.k))industry.progress(a,j);
   if(!a.trip&&near(a.p,j.target,1.5))return deliver(a);
   if(Math.floor(a.time*4)!==Math.floor((a.time-dt)*4))sync(a,m)
  }else if(speed>.01)handle(a,j)
 }
 function speed(a){
  const k=a.country?.job?.k;return k?industry.jobName(k)?1.35:truckJob(k)?k==='flat'?.92:1.45:k==='baleHaul'?1.1:.72:1
 }
 return {displayMachine,start,freight,dairy,mount,clear,row,sync,tick,action,speed,menu}
})();
