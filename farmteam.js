'use strict';
// Machinery shifts advance in world time, inside or outside Broad Acres.
// The compact saved task contains only IDs, cargo, route and progress.
const farmTeam=(()=>{
 const {d,K,B,F,S,page,btn,row,el,field}=croft;
 const names=['Nell','Kit','Jasper','Bea'],colours=[0x169985,0x7654bd,0xd97930,0xdd5260];
 const titles={plow:'Plow',drill:'Plant',header:'Harvest',wagon:'Haul grain'};
 const jobs=d.ops;
 const current=i=>jobs.find(o=>o.who===i);
 const rank=i=>Math.min(4,Math.floor((d.skill[i]||0)/2));
 const wage=(i,t)=>[7,6,11,8][i]+(t==='header'?4:0);
 const works=(i,t)=>t==='plow'?!B(i)&&!machinery.tilled(i):t==='drill'?machinery.tilled(i):ready(B(i));
 const eligible=(f,t,zone)=>f.ids.filter(i=>(!zone||croft.section(i)===zone)&&works(i,t));
 const whoBusy=i=>current(i)||farm.crew.shifts[i]&&!farm.crew.shifts[i].done||farm.crew.roster[i]?.job&&farm.crew.roster[i].from<=farm.day;
 const label=o=>names[o.who]+' · '+titles[o.tool];
 const tally=bag=>Object.values(bag).reduce((s,n)=>s+n,0);
 const helper=o=>jobs.find(t=>t.tool==='wagon'&&t.buddy===o.who);
 function menu(f=field(),msg=''){
  page('Machine crew','workers',croft.hub,msg);
  note(farm.coins+' coins · A shift covers one job with a crew machine. Join in with your own tractor. Crews skip finished plots.');
  for(const o of jobs){
   const where=S[o.field],n=o.tool==='wagon'?(o.drop?'Driving to silos':'Collecting grain'):o.count+' / '+o.ids.length+' plots';
   option('hand'+o.who,label(o),where.name+' · '+n,()=>watch(o))
  }
  const list=el(content,'rdInput','','select');list.setAttribute('aria-label','Work field');
  F().forEach(x=>{const t=el(list,'',x.name,'option');t.value=x.index;t.selected=f===x});
  list.onchange=()=>menu(S[+list.value]);
  for(const [t,title] of Object.entries(titles)){
   if(t==='wagon')continue;
   const q=eligible(f,t).length,dup=jobs.some(o=>o.field===f.index&&o.tool===t);
   option(t,title+' · '+f.name,dup?'Crew already on this job':q+' plots ready · '+(K[t]?'Crew machine':'Includes a loan machine'),()=>assign(f,t),!q||dup)
  }
  if(f.custom)option('atlas','Work by colour','Join the same letter across South Plains',()=>blocks(f.index));
  option('star','Driver training','Increase work speed and check experience',training);
  option('orders','Crew records','Recent shifts and payments',()=>{
   page('Crew records','orders',()=>menu(f));
   if(!d.crewLog.length)note('Hire a driver to start a shift.');
   for(const x of d.crewLog)note('Day '+x.day+' · '+x.person+' · '+x.fee+' coins · '+x.result)
  })
 }
 function training(){
  page('Driver training','star',()=>menu());
  names.forEach((name,i)=>{
   const n=rank(i);
   croft.pay('hand'+i,name+' · Level '+(n+1),n===4?0:12+n*5,'Speed +'+n*20+'% · '+(n===4?'Fully trained':'Train one level or finish two shifts'),()=>{
    d.skill[i]=(d.skill[i]||0)+2;training()
   },n===4)
  })
 }
 function blocks(id=10,zone='A'){
  page('Linked fields','atlas',()=>croft.design(id));
  const r=row();r.classList.add('cfThree');
  for(const z of ['A','B','C'])btn(r,'Field '+z,()=>blocks(id,z),zone===z);
  const fs=F().filter(f=>f.custom&&f.ids.some(i=>croft.section(i)===zone));
  note(fs.length?fs.map(x=>x.name+' · '+x.ids.filter(i=>croft.section(i)===zone).length+' plots').join(' + '):'Draw this colour in Shape land to make a field.');
  note('Matching letters share one work order. Different letters can grow different crops.');
  for(const t of ['plow','drill','header']){
   const n=fs.reduce((s,f)=>s+eligible(f,t,zone).length,0);
   option(t,titles[t]+' field '+zone,n+' plots ready',()=>assign(fs[0],t,zone),!n)
  }
  for(const f of fs)option('tractor','Drive at '+f.name,'Use my equipment on field '+zone,()=>farmPlay.route(f,zone));
  option('build','Shape land','Draw a new section',()=>croft.design(id))
 }
 function assign(f,t,zone='',seed=K.seed||0){
  page(titles[t]+' · '+(zone?'Field '+zone:f.name),t,zone?()=>blocks(f.index,zone):()=>menu(f));
  const fields=zone?F().filter(x=>x.custom):[f];
  const todo=fields.flatMap(x=>eligible(x,t,zone));
  if(t==='drill'){
   const crop=el(content,'rdInput','','select');crop.setAttribute('aria-label','Choose planting seed');
   seeds.forEach((s,i)=>{const b=el(crop,'',s.name+' · '+farm.stock[i]+' in bag','option');b.value=i;b.selected=i===seed});
   crop.onchange=()=>assign(f,t,zone,+crop.value);
   note('Drivers use loose seeds. Move stored seeds to the bag in Seed shed.');
   option('sprout','Seed shed','Shop or move stock',()=>croft.seed(seed))
  }
  if(t==='header')note('Add a grain cart driver to unload into silos. Other crops and overflow go into your bag.');
  const ids=todo.slice(0,t==='drill'?farm.stock[seed]:todo.length);
  note(ids.length+' plots · Pay once now. You can stop a job and keep progress. '+farm.coins+' coins.');
  names.forEach((name,i)=>{
   const fee=wage(i,t),busy=whoBusy(i),machine=t==='header'?'Combine':t==='drill'?'Seed drill':'Tractor & plow';
   croft.pay('hand'+i,name,fee,busy?'Already working':machine+' · Level '+(rank(i)+1),()=>{
    const o=start(i,t,ids,seed,fee);
    if(t==='header')watch(o);else menu(f,name+' started work.')
   },!!busy||!ids.length||jobs.some(o=>o.ids?.some(i=>ids.includes(i))))
  })
 }
 function start(i,t,ids,seed,fee){
  const f=F().find(f=>f.ids.includes(ids[0])),x=f.start+6*machinery.laneOf(ids[0]);
  const o={who:i,tool:t,field:f.index,seed,ids,index:0,count:0,x,z:f.south+3,yaw:pi,cargo:{},day:farm.day};
  for(const q of F())if(q.ids.some(k=>ids.includes(k)))o.ids=o.ids.filter(k=>!q.ids.includes(k)).concat(q.ids.filter(k=>ids.includes(k)).sort((u,v)=>{
   const a=machinery.laneOf(u),b=machinery.laneOf(v);return a-b||(a%2?v-u:u-v)
  }));
  jobs.push(o);log(o,fee);return o
 }
 function log(o,fee){
  const log={day:farm.day,i:o.who,job:titles[o.tool],person:label(o),fee,result:'On duty',serial:d.serial=(d.serial||0)+1};
  o.log=log.serial;d.crewLog.unshift(log);if(d.crewLog.length>32&&d.crewLog.at(-1).day!==farm.day)d.crewLog.splice(Math.max(32,d.crewLog.filter(x=>x.day===farm.day).length));farm.crew.spent+=fee;saveFarm()
 }
 function watch(o){
  if(!jobs.includes(o))return menu();
  const f=S[o.field];page(label(o),'hand'+o.who,()=>menu(f));
  note(f.name+' · '+(o.tool==='wagon'?tally(o.cargo)+' grain on board':o.count+' plots worked')+' · Level '+(rank(o.who)+1));
  option('boot','Join in the field','Watch the machine or work beside it',()=>{if(machinery.active)machinery.goField(f);else{K.field=f.index;machinery.visit('visitField')}});
  if(o.tool==='header'&&!helper(o)){
   note('Hire a second driver with a cart. Full carts take grain to the silos.');
   names.forEach((name,i)=>{
    const fee=wage(i,'wagon');
    croft.pay('hand'+i,name+' · Grain cart',fee,whoBusy(i)?'Already working':'24 grain per trip',()=>{
     const w={who:i,buddy:o.who,tool:'wagon',field:f.index,x:o.x+4,z:o.z,yaw:pi,count:0,cargo:{},day:farm.day};
     jobs.push(w);log(w,fee);menu(f,name+' is following the combine.')
    },!!whoBusy(i))
   })
  }
  option('exit','End shift','Keep completed work. Unload any cargo. Wages stay paid.',()=>{end(o,true);menu(f,'Shift ended.')})
 }
 function deposit(o){
  for(const id of silos.grain)for(const [bag,k,name] of soilCare.stacks(id)){
   const q=o.cargo[name]||0;if(!q)continue;
   const n=Math.min(silos.free(),q);
   farm.silos.grain[name]=(farm.silos.grain[name]||0)+n;
   bag[k]=(bag[k]||0)+q-n;o.count+=q
  }
  o.cargo={};machinery.refreshSilos()
 }
 function end(o,cancel=false,closing=false){
  if(!jobs.includes(o))return;
  const cart=o.tool==='header'&&helper(o);
  if(cart){cart.drop=true;cart.buddy=-1}
  if(o.tool==='wagon')deposit(o);
  const line=d.crewLog.find(x=>x.serial===o.log);
  if(line)line.result=(cancel?'Stopped · ':'Finished · ')+o.count+(o.tool==='wagon'?' grain':' plots');
  if(!cancel&&o.count)d.skill[o.who]=(d.skill[o.who]||0)+1;
  jobs.splice(jobs.indexOf(o),1);
  const a=machinery.zone;a?.ops.notice(label(o)+' · '+(line?.result||'Done'),3);
  if(a)yards.removeDriver(a,o.who);if(!closing)saveFarm()
 }
 function move(o,x,z,dt,speed){
  const length=Math.hypot(x-o.x,z-o.z);if(length<.08)return true;
  const alpha=Math.atan2(x-o.x,z-o.z);
  o.yaw=nearAngle(o.yaw,alpha,1-Math.exp(-dt*7));
  const m=Math.min(1,dt*speed*(1+rank(o.who)*.2)/length);
  o.x+=(x-o.x)*m;o.z+=(z-o.z)*m;return m===1
 }
 function transport(o,dt){
  const combine=current(o.buddy);
  if(o.drop||!combine){
   if(!o.route){
    const f=S[o.field],x=f.start-6;
    o.route=[[o.x,f.south+4],[x,f.south+4],[x,-20],[-42,-20],[-42,-24]]
   }
   if(move(o,...o.route[0],dt,12))o.route.shift();
   if(o.route.length)return;
   deposit(o);delete o.route;o.drop=false;saveFarm();
   if(!combine)return end(o)
  }else{
   o.field=combine.field;
   move(o,combine.x+4.1,combine.z+.4,dt,10)
  }
 }
 function operate(o,dt,a){
  if(o.tool==='wagon')return transport(o,dt);
  const i=o.ids[o.index];if(i==null)return end(o);
  const f=F().find(x=>x.ids.includes(i));
  if(!f||!works(i,o.tool)){o.index++;return}
  const lane=machinery.laneOf(i),x=f.start+6*lane,z=f.south-2.4-4.8*Math.floor(((i-f.first)%f.size)/3);
  if(o.lane!==lane||o.field!==f.index){
   const edge=lane%2?f.north-3:f.south+3;
   if(!o.turn)o.turn=[[o.x,o.field===f.index?edge:S[o.field].south+4],[x,edge]];
   if(move(o,...o.turn[0],dt,6))o.turn.shift();
   if(!o.turn.length){delete o.turn;o.field=f.index;o.lane=lane}
   return
  }
  if(!move(o,x,z,dt,3.5))return;
  const cart=helper(o);
  if(o.tool==='header'&&cart&&silos.grain.includes(B(i).id)&&(cart.drop||Math.hypot(cart.x-o.x-4.1,cart.z-o.z)>2.9))return;
  if(o.tool==='plow'){K.plowed[i]=true;farmworks.mulch(i);delete d.marks[i]}
  if(o.tool==='drill'){
   if(!farm.stock[o.seed])return end(o,true);
   machinery.sow(i,o.seed)
  }
  if(o.tool==='header'){
   const id=B(i).id,g=soilCare.grade(i);
   const {amount}=husbandry.collect(i,false,machinery.beds(i),machinery.slot(i));
   if(cart&&silos.grain.includes(id)){
    const [bag,k,name]=soilCare.stacks(id)[g],n=Math.min(24-tally(cart.cargo),amount);
    bag[k]-=n;cart.cargo[name]=(cart.cargo[name]||0)+n;cart.spill=.65;
    if(tally(cart.cargo)>=24)cart.drop=true
   }
  }
  if(i<24)drawBed(i);
  o.index++;o.count++;if(a?.fieldOf[i]){a.ops.redraw(i);a.ops.paint()}
  saveFarm()
 }
 function tick(dt,a){
  for(const o of [...jobs]){
   if(!jobs.includes(o))continue;
   operate(o,dt,a);
   if(a&&jobs.includes(o))yards.driver(a,o,colours[o.who],dt)
  }
 }
 function dawn(){for(const o of [...jobs])end(o,o.tool!=='wagon'&&o.index<o.ids.length,true)}
 return {menu,blocks,training,tick,dawn,current,watch,assign}
})();
