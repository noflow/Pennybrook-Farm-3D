'use strict';
const fieldDesk=(()=>{
 const d=greenroads.d,kit=farm.machinery;
 function names(){
  for(const [id,value] of Object.entries(d.names)){
   const name=clean(value),f=machinery.sections[id];
   if(!name||!Number.isInteger(f?.index)||f.hay)continue;
   f.name=name;if(fields[id])fields[id].name=name
  }
 }
 const all=machinery.ownedFields,bed=machinery.plantAt;
 const palette=[['Bare','#94603c'],['Plowed','#f6ca54'],['Dry','#4088d1'],['Growing','#499766'],['Ripe','#eb832d'],['At risk','#cb424b']];
 const state=i=>{const b=bed(i);return soilCare.weeds(i)||b?.stress?5:!b?+machinery.tilled(i):ready(b)?4:dry(b)?2:3};
 const count=f=>{const n=palette.map(()=>0);for(const i of f.ids)n[state(i)]++;return n};
 const tools={plow:'Plow',drill:'Plant',header:'Harvest',spreader:'Feed soil'};
 const costs=[0,60,145],titles=['','Field office','Planning office','County headquarters'];
 const clean=s=>String(s||'').replace(/[^\p{L}\p{N} ’'-]/gu,'').trim().slice(0,20);
 function el(tag,cls,parent=content,text=''){
  const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n
 }
 function choice(parent,title,fn,active=false){
  const b=el('button','rdBtn',parent,title);b.onclick=()=>fn();b.setAttribute('aria-pressed',String(active));return b
 }
 function page(title,art,back){
  const a=machinery.zone;if(a&&!greenroads.busy(a))a.ops.halt();
  dialog(title,art,'roadBook');if(back)simpleUI.returnTo(back)
 }
 function summary(f){
  const n=count(f);
  return [5,4,2,3,1,0].filter(i=>n[i]).map(i=>n[i]+' '+palette[i][0].toLowerCase()).join(' · ')
 }
 function chart(parent,f){
  const plot=el('div','rdPlot',parent);
  plot.style.gridTemplateColumns='repeat('+f.passes*3+',1fr)';
  for(const i of f.ids){
   const cell=el('i','',plot),lane=machinery.laneOf(i),row=Math.floor(((i-f.first)%f.size)/3);
   cell.style.cssText='background:'+palette[state(i)][1]+';grid-column:'+(lane*3+3-i%3)+';grid-row:'+(f.size/3-row);
  }
 }
 function open(){
  page('Field map','atlas',machinery.active?greenroads.routes:simpleUI.menu);
  const legend=el('div','rdLegend');
  palette.forEach(([label,color])=>{const s=el('span','',legend,label);s.style.setProperty('--dot',color)});
  const buttons=el('div','rdButtons');choice(buttons,'Farm office',office);choice(buttons,'Job board',agenda);
  if(d.resume)resumeRow();
  const a=machinery.zone;
  const sorted=all().sort((a,b)=>a.north-b.north||a.x-b.x);
  for(const [label,rows] of [['Broad Acres',sorted.filter(f=>!f.custom&&!f.remote)],['South Plains',sorted.filter(f=>f.custom)],['County roads',sorted.filter(f=>f.remote)]]){
   if(!rows.length)continue;
   el('b','rdBand',content,label);
   const grid=el('div','rdGrid');
   for(const f of rows){
    const b=el('button','rdField',grid);
    b.onclick=()=>detail(f);b.dataset.field=f.index;
    el('strong','',b,(f.index+1)+' · '+f.name);
    chart(b,f);el('small','',b,summary(f));
    if(a&&Math.abs(a.p.x-f.x)<f.half+1&&a.p.z>f.north-5&&a.p.z<f.south+5)el('b','rdHere',b,'You are here')
   }
  }
  note('Tap a field to visit it, check soil, plan crops or hire help.');
  option('tractor','Farm roads','Shed, barn, silos and travel',greenroads.routes)
 }
 function detail(f){
  page(f.name,'sprout',open);
  chart(content,f);note(summary(f));
  const more=el('div','rdButtons');choice(more,'Scout field',()=>farmPlay.scout(f));choice(more,'Machine crew',()=>farmTeam.menu(f));
  const live=f.ids.filter(i=>bed(i)),soil=f.ids.reduce((v,i)=>v+farm.soil.plots[i].n,0);
  const yieldEst=live.reduce((n,i)=>n+1+farmworks.extra(bed(i))+Number(husbandry.bonus(i,bed(i).id))+Number(soilCare.grade(i)===2),0);
  note('Field '+(f.index+1)+' · '+f.count+' plots · '+Math.round(soil/f.count)+'% nutrients · About '+yieldEst+' crops at harvest');
  const a=machinery.zone;
  option('boot','Go to field',a?.driving?'Drive to the next row':'Follow the field path',()=>{
   if(a)return machinery.goField(f);
   kit.field=f.index;machinery.visit('visitField')
  });
  option('sprout','Crop planner','Cost, harvest day and profit',()=>plan(f));
  option('workers','Assign a worker','Pick a person, chore and day',()=>crew(f));
  option('tractor','Plan machine work','Plowing, planting and harvest',()=>schedule(f));
  option('can','Crop care',estate.condition(f),()=>estate.crops(f));
  option('earth','Soil and weeds','Feed soil or inspect a plot',()=>soilCare.book(f));
  option('build','Rename field','Keep the same field number',()=>rename(f))
 }
 function rename(f){
  page('Rename field','build',()=>detail(f));note('Choose a short name for field '+(f.index+1)+'.');
  const input=el('input','rdInput');input.maxLength=20;input.value=f.name;input.setAttribute('aria-label','New field name');
  const save=choice(content,'Save name',()=>{
   const name=clean(input.value);if(!name)return;
   d.names[f.index]=name;names();saveFarm();machinery.refreshEstate();detail(f)
  });
  input.oninput=()=>save.disabled=!clean(input.value);
  input.onkeydown=e=>{if(e.key==='Enter')save.click()}
 }
 function crew(f,seed=kit.seed){
  page('Field workers','workers',()=>detail(f));
  note(f.name+' · Choose a helper. Confirm the job and daily wage on the next screen.');
  workers.fieldJobs(f,seed)
 }
 function dates(day,last,fn){
  const row=el('div','rdButtons rdDates');
  for(let t=farm.day;t<=last;t++)choice(row,t===farm.day?'Today':dateOf(t),()=>fn(t),t===day)
 }
 const sale=(id,day)=>id<3||id===7||id===seasonIndex(day)+3||seeds[id].season===seasonIndex(day);
 function plan(f,day=farm.day){
  page('Crop planner','sprout',()=>detail(f));
  const ids=f.ids.filter(i=>!bed(i)),slots=ids.length?ids:f.ids;
  note(f.name+' · '+(ids.length?ids.length+' open plots':'Plan the next crop after harvest')+' · Choose a planting day.');
  dates(day,farm.day+6,t=>plan(f,t));
  note('Estimated profit uses regular market prices on harvest day and includes seed costs. Allow extra time for dry days. Wages and fuel are separate.');
  const list=seeds.map((s,id)=>{
   const bonus=slots.filter(i=>husbandry.bonus(i,id)).length+(croft.d.cross[id]===2?slots.length:0),harvest=day+s.days-Number(!!croft.d.cross[id]),qty=slots.length;
   const cost=qty*s.cost,profit=(qty+bonus)*silos.price(id,0,harvest)-cost;
   return {id,s,bonus,cost,profit,harvest,qty}
  }).filter(p=>sale(p.id,day)||croft.supply(p.id)).sort((a,b)=>b.profit-a.profit);
  for(const {id,s,bonus,cost,profit,harvest,qty} of list){
   option(s.icon,s.name+' · '+(profit>=0?'+':'')+profit+' coins',dateOf(harvest)+' · Seeds '+cost+' coins · '+(bonus?'Rotation +'+bonus:'No rotation bonus')+' · '+(sale(id,day)?'In season':'Stored seeds only')+(seasonIndex(day)!==seasonIndex(harvest)?' · Next season':''),()=>{
    page(s.name,s.icon,()=>plan(f,day));
    note(f.name+' · '+dateOf(day)+' to '+dateOf(harvest)+' · '+(s.days-Number(!!croft.d.cross[id]))+' watered nights');
    note(husbandry.family[id]+' · '+(qty+bonus)+' estimated crops. '+croft.supply(id)+' of '+qty+' seeds for the drill.');
    if(!sale(id,day)&&croft.supply(id)<qty)note('The shop will be out of season. Only stored seeds can be used.');
    option('drill','Plan planting',dateOf(day)+' · '+qty+' seeds needed',()=>schedule(f,id,day,'drill'));
    option('header','Plan harvest',dateOf(harvest)+' · Check readiness first',()=>schedule(f,id,harvest,'header'));
    option('workers','Choose planter','Set a shift this season',()=>crew(f,id))
   })
  }
 }
 function schedule(f,seed=kit.seed||0,day=farm.day,tool='plow'){
  page('Machine planner','tractor',()=>detail(f));
  note(f.name+' · Choose a job and the day you want to drive.');
  const row=el('div','rdButtons');
  for(const [id,label] of Object.entries(tools))choice(row,label,()=>schedule(f,seed,day,id),tool===id);
  if(tool==='drill'){
   const input=el('select','rdInput');input.setAttribute('aria-label','Crop');
   seeds.forEach((s,i)=>{const o=el('option','',input,s.name+' · '+croft.supply(i)+' ready');o.value=i;o.selected=i===seed});
   input.onchange=()=>schedule(f,Number(input.value),day,tool)
  }
  dates(day,Math.max(day,farm.day+6),t=>schedule(f,seed,t,tool));
  if(!kit.tractor||!kit[tool])note('You’ll need a tractor and '+tools[tool].toLowerCase()+' equipment for this job.');
  const duplicate=d.plans.some(p=>p.field===f.index&&p.id===tool&&p.day===day);
  option(tool,duplicate?'Already scheduled':'Add to job board',dateOf(day)+' · Start it from My day when ready',()=>{
   d.plans.push({field:f.index,id:tool,day,seed});saveFarm();agenda()
  },duplicate)
 }
 function label(p){return tools[p.id]+(p.id==='drill'?' '+seeds[p.seed].name:'')+' · '+machinery.sections[p.field].name}
 function resumeRow(){const p=d.resume;if(p)option('tractor','Resume field work',label(p),()=>launch(p,true))}
 function agenda(){
  page('Job board','orders',office);resumeRow();
  if(!d.plans.length)note('Choose a field to plan your next job.');
  for(const p of [...d.plans].sort((a,b)=>a.day-b.day)){
   option(p.id,label(p),(p.day>farm.day?dateOf(p.day):p.day===farm.day?'Today':'Waiting since '+dateOf(p.day))+' · View job',()=>{
    page(tools[p.id],p.id,agenda);note(label(p)+' · '+dateOf(p.day));
    if(p.day<=farm.day)option('tractor','Start job','Drive to the first unfinished pass',()=>launch(p));
    option('atlas','Check field','See remaining work',()=>detail(machinery.sections[p.field]));
    option('exit','Remove job','Keep your crops and supplies',()=>{d.plans.splice(d.plans.indexOf(p),1);saveFarm();agenda()})
   })
  }
  option('atlas','Choose a field','Plan more jobs',open);
  option('workers','Worker shifts','See assignments and wages',()=>workers.board())
 }
 function today(){
  const n=d.plans.filter(p=>p.day<=farm.day).length;
  if(d.resume)resumeRow();if(n)option('tractor','Machine jobs · '+n,'Ready to review',agenda)
 }
 function launch(p,resuming=false){
  const f=machinery.sections[p.field],id=p.id;
  function wait(msg){
   page('Job check',p.id,agenda);note(msg);
   if(!kit.tractor||!kit[id])option('tractor','Copper Tools','Shop for equipment',()=>machinery.dealer());
   if(id==='drill'&&!croft.supply(p.seed))option('sprout','Seed shed','Load your drill or buy seeds',()=>croft.seed(p.seed));
   option('atlas','Field map','Review your crops',open);
   if(resuming)option('exit','Clear reminder','Keep all completed plots',()=>{delete d.resume;saveFarm();agenda()})
  }
  if(!all().includes(f)||greenroads.busy(machinery.zone))return wait('The field or machine is busy.');
  if(!kit.tractor||!kit[id])return wait('You need a tractor and the matching attachment.');
  if(id==='drill'&&!croft.supply(p.seed))return wait('Load the drill with '+seeds[p.seed].name+' seeds.');
  const left=f.ids.filter(i=>!p.zone||croft.section(i)===p.zone).filter(i=>id==='plow'?!bed(i)&&!machinery.tilled(i):id==='header'?ready(bed(i)):id==='drill'?machinery.tilled(i):soilCare.canFeed(i));
  if(!left.length)return wait(id==='header'?'No ripe crops yet.':id==='drill'?'Plow some ground first.':'No eligible plots left.');
  closePanel();
  if(!machinery.active){if(voyage)endVoyage();if(room)leaveRoom();kit.field=f.index;machinery.enter(resuming?'resume':'fields')}
  const a=machinery.zone;
  if(kit.manualLink&&kit.tool!==id&&a.site!=='shed')return motor.panel('Collect your attachment before starting the job.');
  if(kit.parked&&kit.manualLink)return a.ops.shed();
  if(kit.parked){kit.parked=false;a.driving=true;a.p.set(14,0,-34);a.yaw=0}
  if(!a.driving)a.ops.ride();
  if(!motor.allow(a,id))return;
  a.tow=false;kit.tool=id;motor.equip(a,id);kit.seed=p.seed;
  if(resuming)kit.autoPass=!p.manual;
  a.routeZone=p.zone;
  try{a.ops.select(f);a.ops.target(f)}finally{delete a.routeZone}
  const arrival=a.trip.done;
  a.trip.done=()=>{
   arrival();a.site=null;const old=kit.autoPass;if(p.auto!=null)kit.autoPass=p.auto;
   a.routeZone=p.zone;
   try{a.ops.run()}finally{delete a.routeZone;if(p.auto!=null)kit.autoPass=old}
   if(a.job){if(resuming)delete d.resume;else d.plans=d.plans.filter(plan=>plan!==p);saveFarm()}
  }
 }
 const plots=['Office lane','Workshop lane','East parking','West parking'];
 function office(msg=''){
  page(titles[d.office],'orders',open);
  note('Level '+d.office+' · '+farm.coins+' coins · '+all().length+(all().length===1?' field':' fields'));
  if(typeof msg==='string'&&msg)note(msg);
  const buttons=el('div','rdButtons');choice(buttons,'Field map',open);choice(buttons,'Job board',agenda);
  option('sprout','Farm hub','Drone, crew, dog, seed shed and workshops',()=>croft.hub());
  option('build','Yard design','Choose where to lay gravel and fences',()=>design());
  option('workers','Workers','Set shifts and review wages',()=>workers.board());
  option('tractor','Workshop and wash','Fuel, repairs, paint and cleaning',()=>estate.garage());
  if(machinery.active&&kit.tractor&&!kit.parked)option('tractor','Park in bay 2','Return the tractor to the equipment shed',()=>{closePanel();machinery.zone.ops.park()});
  option('wheat','Loading bay',silos.summary(),()=>machinery.active?machinery.journey('silo'):machinery.visit('silo'));
  option('barn','Farm management','Land, animals and businesses',()=>estate.office());
  if(d.office>1){
   const ids=all().flatMap(f=>f.ids);
   note('Field report · '+ids.filter(i=>state(i)===5).length+' at risk · '+ids.filter(i=>dry(bed(i))).length+' thirsty · '+ids.filter(i=>ready(bed(i))).length+' ripe');
   const urgent=all().find(f=>count(f)[5]||count(f)[2]);
   if(urgent)option('can','Check '+urgent.name,'Visit the next field needing care',()=>detail(urgent))
  }
  if(d.office===3){
   const crops=all().flatMap(f=>f.ids).filter(i=>ready(bed(i)));
   const worth=crops.reduce((n,i)=>n+silos.price(bed(i).id,soilCare.grade(i)),0);
   note('Today’s market · '+worth+' coins for one crop per ripe plot, before bonuses.');
   option('coin','Market board','See prices before selling',()=>silos.board())
  }else{
   const n=d.office+1,cost=costs[d.office];
   option('build',titles[n]+' · '+cost+' coins',n===2?'Add a field report and a second wing':'Add a market report and a clock tower',()=>{
    if(d.office!==n-1||farm.coins<cost)return;
    farm.coins-=cost;d.office=n;saveFarm();if(!canSave){d.office--;farm.coins+=cost;return office('Storage full. Your coins are safe.')}
    refreshYard();office('Office upgraded!')
   },farm.coins<cost)
  }
 }
 function design(k=0){
  page('Yard design','build',office);
  note('Pick a place by the equipment shed, then choose its finish. Changes are free.');
  const grid=el('div','rdGrid');
  plots.forEach((name,i)=>choice(grid,name+' · '+(d.parcels[i]||'Grass'),()=>design(i),i===k));
  note(plots[k]);
  const buttons=el('div','rdButtons');
  for(const name of ['Grass','Gravel','Fence','Both'])choice(buttons,name,()=>{
   d.parcels[k]=name;saveFarm();refreshYard();design(k)
  },(d.parcels[k]||'Grass')===name);
  option('boot','View yard','Follow the road to your design',()=>{
   const a=machinery.zone;closePanel();
   if(!a)return machinery.visit('shed');
   const x=locations[k];
   a.ops.trip([...a.ops.toYard(a),V(x,0,-25)],'Yard',()=>{a.yaw=pi;Object.assign(a.view,{yaw:0,orbit:false,mode:0,zoom:1,tilt:0,focus:null});a.ops.viewLabel()})
  })
 }
 const locations=[72,62,50,25];
 function refreshYard(a=machinery.zone){
  if(!a?.road)return;
  const old=a.road.yard;
  if(old){old.removeFromParent();a.batched=a.batched.filter(o=>o!==old);old.children[0]?.geometry.dispose()}
  const g=a.road.yard=group(a.scene),wall=0x247f71,roof=0x355264,trim=0xffedc3;
  function hut(x,w,h,tone){
   box(g,tone,x,h/2,-33,w,h,7);
   for(let side of [-1,1]){
    box(g,roof,x+side*w*.26,h+.7,-33,w*.58,.38,8,-side*.37);
    box(g,trim,x+side*(w*.5-.18),h/2,-29.43,.28,h,.25);
    box(g,trim,x+side*w*.31,2.32,-29.37,1.63,2,.15);
    box(g,0x8ed6d8,x+side*w*.31,2.32,-29.26,1.39,1.65,.11);
    box(g,trim,x+side*w*.31,2.32,-29.14,.1,1.69,.1)
   }
   box(g,0x844730,x,1.68,-29.32,1.8,3.36,.23);
   box(g,0xfac257,x,3.5,-28.96,2.53,.21,1.4);
   gem(g,0xffd650,x+.53,1.7,-29.15,.27)
  }
  hut(72,9,5,wall);hut(62,8,4.53,0xb4583c);
  if(d.office>=2)hut(80,7,4.22,wall);
  if(d.office===3){
   box(g,trim,72,7,-33,3.1,6,3.1);
   tube(g,roof,72,11.15,-33,0,2.68,2.75,4).rotation.y=pi/4;
   rod(g,0xffd777,[72,8.51,-31.44],[72,8.51,-31.26],1.16,16);
   box(g,roof,72,8.87,-31.12,.13,.77,.08);box(g,roof,72.27,8.51,-31.12,.64,.13,.08)
  }
  locations.forEach((x,k)=>{
   const style=d.parcels[k],z=k<2?-27.1:-31.4,len=k<2?5:8;
   if(style==='Gravel'||style==='Both'){
    box(g,0xb5ada2,x,.127,z,6,.044,len);
    for(let i=0;i<35;i++)box(g,i%2?0x8c8982:0xd1c8b9,x+2.84*Math.sin(i*23),.16,z+len*.48*Math.cos(i*4),.24,.029,.2)
   }
   for(let dir of [-1,1]){
    if(k>=2)box(g,0xffdb76,x+dir*2.92,.166,z,.16,.045,len);
    if(style!=='Fence'&&style!=='Both')continue;
    const X=x+dir*3.24;
    for(let j=-1;j<=1;j++)box(g,trim,X,.78,z+j*len*.44,.18,1.5,.18);
    for(const y of [.49,1.22])box(g,0xbd7644,X,y,z,.13,.14,len*.88)
   }
  });
  county.batch(a,g,farmstead.scenery)
 }
 function yard(a){
  const r=a.road;r.doors=[];refreshYard();
  for(const x of Object.values(farmstead.bay)){
   const door=group(a.scene,x,4.64,-39.04);
   for(let j=0;j<8;j++)box(door,j===2?0x8fd3d0:j%2?0x27716b:0x31867a,0,-.26-.54*j,0,6.45,.51,.12);
   box(door,0xffca51,0,-4.33,0,6.46,.16,.22);
   county.batch(a,door,farmstead.scenery);r.doors.push(door)
  }
  for(const [x,z,label] of [[72,-29,'OFFICE'],[62,-29,'WORKSHOP'],[38,-25,'WASH'],[-42,-28,'GRAIN'],[14,-38.96,'P  ·  2']]){
   const sign=county.sign(a,x,z,label,'#195d57',x===14?3.8:6.4);sign.position.y=x===38?1.25:x===14?1.35:.07;
   sign.children.filter(o=>o.geometry?.type!=='PlaneGeometry'&&!o.material?.map).forEach(o=>o.visible=false)
  }
  for(let i=0;i<6;i++){
   const x=10+i*12;
   for(const z of [-27.2,-17]){
    if(z< -25&&(x===34||x===70))continue;
    const g=group(a.scene,x,0,z);
    for(let j=-1;j<=1;j++)gem(g,j?0x6aa852:0x529267,j,1,0,2.5,1.9+.33*Math.cos(i),2);
    for(let j=-2;j<=2;j++)gem(g,j%2?0xffb84c:0xffecd1,j*.56,1.69,.42,.42);
    county.batch(a,g,farmstead.scenery)
   }
  }
 }
 function shutters(a,dt){
  for(const door of a.road.doors){
   const x=door.position.x,p=a.p;
   const near=p.z< -27&&Math.abs(x-p.x)<8||x===14&&(a.trip?.parking||a.trip?.exiting);
   door.scale.y=mix(door.scale.y,near?.015:1,1-Math.exp(-dt*6));door.visible=door.scale.y>.035
  }
 }
 return {open,detail,office,names,plan,agenda,today,schedule,launch,crew,design,refreshYard,yard,shutters,summary,rename}
})();
