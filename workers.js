'use strict';
// One saved shift per worker per day. The roster describes future assignments,
// while each paid shift holds its own job, wage and progress until bedtime.
const workers=(()=>{
 const crew=farm.crew??={roster:{},shifts:{},log:[],spent:0};
 const people=[
  {name:'Nell',skill:'plant',wage:5,skin:2,shirt:1,hair:2,style:1,hat:0x22a582},
  {name:'Kit',skill:'water',wage:4,skin:0,shirt:2,hair:3,style:0,hat:0x7363c8},
  {name:'Jasper',skill:'pick',wage:8,skin:3,shirt:3,hair:2,style:0,hat:0xe99627},
  {name:'Bea',skill:'care',wage:6,skin:1,shirt:4,hair:0,style:1,hat:0xe65670}
 ];
 const jobs={
  pick:['basket','Harvest','Pick ripe crops into your bag. Soil quality and rotation count. Meal bonuses stay yours.'],
  plant:['sprout','Plant','Uses one of the chosen seeds per empty plot.'],
  water:['can','Water','Water dry crops with a separate can. Rain and irrigation can save you a wage.'],
  care:['cow','Animal care','Fill feeders and troughs and pet the herd. You still play the animal mini-games.']
 };
 const order=Object.keys(jobs),keys=people.map((_,i)=>i);
 people.forEach((p,i)=>art['hand'+i]=portraitArt(p));
 art.workers='<path fill="#ea9e42" d="M4 6h24v23H4z"/><path fill="#fff4ce" d="M7 9h18v17H7z"/><path fill="#198b79" d="M11 4h10v6H11z"/><path fill="none" stroke="#188060" stroke-width="2" d="m9 14 2 2 3-4m-5 9 2 2 3-4"/><path d="M17 15h6m-6 7h6"/>';
 const end=()=>Math.ceil(farm.day/7)*7;
 const wage=i=>people[i].wage;
 const limit=(i,job)=>job==='care'&&people[i].skill===job?15:people[i].skill===job?12:6;
 const roster=i=>crew.roster[i];
 const shift=i=>crew.shifts[i];
 const hired=()=>keys.filter(roster);
 const driverPaid=()=>farm.estate?.dispatch?.day===farm.day;
 const driverRow=()=>({i:-1,job:'Combine',pay:24,detail:'Daily operator'});
 const machineRows=()=> (farm.croft?.crewLog||[]).filter(x=>x.day===farm.day&&people[x.i]).map(x=>({i:x.i,job:x.job,pay:x.fee,detail:x.result}));
 const paid=()=>keys.reduce((n,i)=>n+(shift(i)?.pay||0),driverPaid()?24:0)+machineRows().reduce((n,r)=>n+r.pay,0);
 const label=p=>p.job==='plant'?'Plant '+seeds[p.seed].name.toLowerCase():jobs[p.job][1];
 const fieldsOpen=machinery.ownedFields;
 const fieldName=p=>p.job==='care'?'Whole herd':p.field===-1?'All fields':machinery.sections[p.field].name;
 const {beds,slot,plantAt:bed}=machinery;
 const current=i=>shift(i)||roster(i);
 const due=i=>!farm.croft?.ops?.some(o=>o.who===i)&&!shift(i)?.done&&!!current(i)?.job&&current(i).from<=farm.day;
 const nextPlan=i=>{const p=roster(i);return p?.job&&(p.repeat||p.from>farm.day)?p:null};
 const sumPay=ids=>ids.reduce((n,i)=>n+wage(i),0);
 const forecastPay=()=>end()===farm.day?0:sumPay(hired().filter(i=>nextPlan(i)?.from<=farm.day+1));
 const waiting=()=>keys.filter(i=>due(i)&&!shift(i));
 const noWork={plant:'No empty plots',water:'No dry crops',pick:'Nothing ripe',care:'Herd cared for'};
 function targets(p){
  if(p.job==='care'){
   const ids=ranch.ids(),needs=ids.filter(id=>farm.pals[id].petted!==farm.day);
   if(!needs.length&&(farm.feed!==farm.day||!ranch.watered()))needs.push(ids[0]);
   return needs
  }
  if(p.job==='plant'&&!farm.stock[p.seed])return [];
  const fields=p.field===-1?fieldsOpen():[machinery.sections[p.field]];
  return fields.flatMap(f=>f.ids).filter(k=>p.job==='plant'?!bed(k):p.job==='water'?dry(bed(k)):ready(bed(k)))
 }
 function idle(p){
  if(p.job==='plant'&&!farm.stock[p.seed])return 'Out of '+seeds[p.seed].name.toLowerCase()+' seeds';
  return noWork[p.job]
 }
 const quota=(i,p)=>Math.min(limit(i,p.job),p.max||15);
 const readyNow=(i,p)=>Math.min(quota(i,p),targets(p).length,p.job==='plant'?farm.stock[p.seed]:Infinity);
 function result(s){
  if(s.job==='care')return 'Fed & watered · '+s.pets+' petted';
  if(s.job==='pick')return s.amount+' picked · '+plural(s.count,'plot');
  return (s.job==='plant'?'Planted ':'Watered ')+s.count+' plot'+(s.count===1?'':'s')
 }
 function status(i){
  const p=current(i),s=shift(i);
  if(s)return result(s)+(s.done||!targets(s).length?'':' · Working');
  if(!p?.job)return 'Off duty';
  if(p.from>farm.day)return 'Starts '+dateOf(p.from);
  if(!targets(p).length)return idle(p);
  if(farm.coins<wage(i))return 'Waiting for '+plural(wage(i)-farm.coins,'more coin');
  return farm.minutes<480&&p.from<farm.day?'Starts at 8 AM':'Ready to work'
 }
 // Walk through the same fields in a stable order, finishing a paid shift
 // before starting another. Recheck every target after a manual farm action.
 function next(finish=false){
  const queue=keys.filter(due).sort((a,b)=>Number(!!shift(b))-Number(!!shift(a))||order.indexOf(current(a).job)-order.indexOf(current(b).job));
  for(const i of queue){
   const p=current(i);
   if(!shift(i)&&((!finish&&p.from<farm.day&&farm.minutes<480)||farm.coins<wage(i)))continue;
   const k=targets(p)[0];
   if(k!==undefined)return {i,p,k};
  }
 }
 let path=null,rest=0,blocked=false,actor=null;
 function reset(){path=null;rest=0;if(actor)actor.group.visible=false}
 function setPlan(i,p,msg){
  const old=roster(i);
  if(p)crew.roster[i]=p;else delete crew.roster[i];
  saveFarm();
  if(!canSave){
   if(old)crew.roster[i]=old;else delete crew.roster[i];
   return board('Couldn’t save. The schedule is unchanged.')
  }
  blocked=false;reset();board(msg)
 }
 // Roll back only the touched inventory and plot entries on save failure.
 // Keep references held by the soil, ranch and machinery modules intact.
 function apply(task){
  const {i,k,p}=task,job=p.job,s=shift(i);
  if(!due(i)||(!s&&farm.coins<wage(i))||!targets(p).includes(k))return false;
  const undo=[];
  function remember(obj,key){
   const old=obj[key]===undefined?undefined:JSON.parse(JSON.stringify(obj[key]));
   undo.push(()=>{if(old===undefined)delete obj[key];else obj[key]=old})
  }
  remember(crew.shifts,i);
  if(!s){
   remember(farm,'coins');remember(crew,'spent');
   farm.coins-=wage(i);crew.spent+=wage(i);
   crew.shifts[i]={...p,pay:wage(i),count:0,amount:0,pets:0,goods:{},done:false}
  }
  const entry=shift(i);let effect=jobs[job][0];
  if(job==='care'){
   const pal=farm.pals[k];
   remember(farm,'feed');remember(farm.ranch,'water');remember(pal,'petted');remember(pal,'bond');
   farm.feed=farm.day;farm.ranch.water=farm.day;
   if(pal.petted!==farm.day){pal.petted=farm.day;pal.bond=Math.min(10,pal.bond+1);entry.pets++}
   effect='heart'
  }else{
   remember(beds(k),slot(k));
   if(job==='water'){bed(k).wet=true;effect='drop'}
   else if(job==='plant'){
    remember(farm.stock,p.seed);remember(farm.machinery.plowed,k);remember(farm.soil.plots,k);
    machinery.sow(k,p.seed);effect=seeds[p.seed].icon
   }else{
    const id=bed(k).id;
    if(farm.croft){remember(farm.croft,'years');remember(farm.croft,'stream');remember(farm.croft,'credits')}
    remember(farm,'harvest');remember(farm.soil,'gold');remember(farm.soil.plots,k);
    remember(farm.agriculture.plots,k);remember(farm.agriculture.picked,id);
    for(const [bin,key] of soilCare.stacks(id))remember(bin,key);
    const pick=husbandry.collect(k,false,beds(k),slot(k)),name=(pick.quality==='Regular'?'':pick.quality+' ')+seeds[id].name;
    entry.goods[name]=(entry.goods[name]||0)+pick.amount;
    entry.amount+=pick.amount;effect=pick.art
   }
  }
  entry.count++;
  entry.done=entry.count>=quota(i,p)||!targets(entry).length;
  saveFarm();
  if(!canSave){
   for(const restore of undo)restore();
   updateQuestBadge();blocked=true;reset();return false
  }
  if(job==='care')estate.milk();
  if(job!=='care'){
   if(k<24)drawBed(k);
   machinery.soilChanged(k)
  }
  if(path&&!room&&!voyage&&!machinery.active&&job!=='care'&&k<24&&dist(pos,plots[k])<12)celebrate(plots[k],.97,effect);
  if(!s&&path&&!machinery.active)tell(people[i].name+' · '+label(p)+' · −'+entry.pay+' coins','workers');
  return true
 }
 function finishDay(){
  reset();
  // A short day still pays for every actual shift before crops grow.
  for(let n=0;n<80&&!blocked;n++){
   const task=next(true);if(!task||!apply(task))break
  }
  const last=end()===farm.day;
  const rows=keys.filter(i=>shift(i)||due(i)).map(i=>{
   const p=current(i),s=shift(i);
   return {i,job:label(p),pay:s?.pay||0,detail:s?result(s):blocked?'Save unavailable':status(i),goods:s?.goods}
  });
  if(driverPaid())rows.push(driverRow());rows.push(...machineRows());
  if(rows.length){
   crew.log.unshift({day:farm.day,rows,total:paid()});crew.log.length=Math.min(7,crew.log.length)
  }
  const announce=last&&hired().length;
  if(last)crew.roster={};
  else for(const i of hired()){
   const p=roster(i);
   if(!p.repeat&&p.from<=farm.day)crew.roster[i]={job:null}
  }
  crew.shifts={};blocked=false;
  return announce?' · Worker contracts ended':rows.length?' · Wages '+rows.reduce((n,r)=>n+r.pay,0):''
 }
 // Only the worker on the current round is drawn. Their position is
 // cosmetic. Inventory changes happen at the end of each work gesture.
 const rigs=new Map();
 function rig(i,parent){
  if(!rigs.has(i)){
   const body=farmer({...people[i],npc:true,visitor:true});
   const root=group(null),spray=group(root);
   root.add(body.root);body.root.scale.setScalar(.94);
   contact(root,0,0,1.5,1.25,.026);
   for(let n=0;n<8;n++)oval(spray,n%2?0x6ed8ff:0xb8ffff,0,0,0,.06,.116,.06,6);
   rigs.set(i,{i,body,group:root,spray})
  }
  const r=rigs.get(i);
  if(r.group.parent!==parent)parent.add(r.group);
  return r
 }
 function destination(task,a){
  const {k,p}=task;
  if(p.job==='care'){
   const pen=ranch.yard(k);
   if(a){
    const animal=a.ranch.animals[k]?.rig.root.position;
    if(!animal||farm.minutes>=1140)return {x:-12.1,z:-29.3,face:pi};
    return {x:animal.x,z:animal.z+(pen==='hen'?.86:1.45),face:pi}
   }
   const v=exterior.places.find(s=>s.kind===pen);
   if(farm.minutes>=1140)return {x:barnSite.x-.84,z:barnSite.z+3.58,face:pi};
   return {x:v?.anchor?.x??-1,z:Math.max(.54,(v?.anchor?.z??-1)+1.65),face:pi}
  }
  if(a){
   const {x,z}=a.cells[k].position;
   return {x:x+.72,z:z+.39,face:-2.08,y:.153}
  }
  if(k>=24)return null;
  return {x:plots[k].x+.67,z:plots[k].z+.23,face:-1.91,y:.146}
 }
 function start(task,a){
  const parent=a?a.scene:world,dest=destination(task,a);
  const last=actor?.group,walkFrom=actor?.i===task.i&&last?.parent===parent&&last.visible&&dest&&dist(last.position,dest)<(a?9:6);
  const from=walkFrom?last.position.clone():dest?V(dest.x+1.25,dest.y||0,dest.z+.84):null;
  if(actor)actor.group.visible=false;
  const travel=dest?dist(from,dest)/2.5:.5;
  path={...task,parent,from,dest,travel,elapsed:0};
  if(dest){
   actor=rig(task.i,parent);actor.group.visible=true;
   actor.group.position.copy(from);
   if(!walkFrom)actor.body.root.rotation.y=dest.face
  }
 }
 function tick(dt,a=null){
  if(!path&&!keys.some(due))return;
  if(blocked||a?.operator||a?.job||a?.unloading||a?.trip){
   if(path)reset();return
  }
  const parent=a?a.scene:world;
  if(path&&path.parent!==parent)reset();
  if(!path){
   if((rest-=dt)>0)return;
   const task=next();
   if(!task){rest=.45;return}
   start(task,a)
  }
  const {i,p,dest,from,travel}=path;
  const t=path.elapsed+=dt,walk=t<travel;
  const progress=clamp((t-travel)/1.12,0,1),bend=Math.sin(progress*pi);
  if(dest){
   const {body,group:root,spray}=actor;
   const step=walk?t/travel:1;
   root.position.set(mix(from.x,dest.x,step),mix(from.y,dest.y||0,step),mix(from.z,dest.z,step));
   const facing=walk?Math.atan2(dest.x-from.x,dest.z-from.z):dest.face;
   body.root.rotation.y=nearAngle(body.root.rotation.y,facing,1-Math.exp(-dt*14));
   const water=p.job==='water',pet=p.job==='care';
   body.animate(dt,a?a.time:clock,walk?2.5:0,false,{
    hold:water?1:0,pour:water?bend:0,fill:1,kneel:water?.28*bend:bend,pick:water||pet?0:bend,pat:pet?bend:0
   });
   spray.visible=water&&bend>.53&&!quietMotion.matches;
   if(spray.visible){
    const start=root.worldToLocal(body.can.localToWorld(V(0,.056,.51)));
    spray.children.forEach((o,n)=>{
     const u=(n/8+t*3)%1;
     o.position.set(mix(start.x,-.67,u)+Math.sin(7*n)*u*.105,mix(start.y,.089,u*u),mix(start.z,-.28,u)+Math.cos(9*n)*u*.101)
    })
   }
  }
  if(progress<1)return;
  const task=path,done=apply(task);
  if(blocked)return;
  path=null;
  if(done&&shift(i)&&!shift(i).done){
   const more=next();if(more?.i===i){start(more,a);return}
  }
  reset()
 }
 function tap(x,y){
  if(!path?.dest||!actor?.group.visible||actor.group.parent!==world)return false;
  const v=actor.group.position;
  if(dist(pos,v)>12||pinObscured({x:v.x,z:v.z,h:1.3}))return false;
  const head=project(v.x,1.93,v.z),chest=project(v.x,1.05,v.z);
  if(!head.visible||Math.abs(head.x-x)>Math.max(16,Math.abs(chest.y-head.y)*.55)||y<head.y-7||y>chest.y+8)return false;
  edit(path.i);return true
 }
 function el(parent,tag,cls,html=''){
  const elem=document.createElement(tag);elem.className=cls;elem.innerHTML=html;parent.append(elem);return elem
 }
 function button(parent,cls,html,fn,disabled=false){
  const b=el(parent,'button',cls,html);
  b.disabled=disabled;b.onclick=()=>{if(b.isConnected&&panel.open&&!b.disabled)fn()};
  return b
 }
 function tabs(log=false){
  dialog('Farm workers','workers','farmBook wkBook');
  const nav=el(content,'div','wkNav');
  button(nav,log?'':'on',icon('workers')+' Workers',()=>board());
  button(nav,log?'on':'',icon('coin')+' Wages',ledger)
 }
 const plural=(n,word)=>n+' '+word+(n===1?'':'s');
 function specialty(i){
  const skill=people[i].skill;
  return skill==='care'?'Care for the whole herd':({pick:'Harvest',plant:'Plant',water:'Water'})[skill]+' up to 12 plots'
 }
 const tip=msg=>el(content,'div','wkTip',msg).setAttribute('role','status');
 function board(msg=''){
  tabs();
  const left=end()-farm.day+1,paidToday=paid(),queued=waiting(),max=sumPay(queued);
  const summary=el(content,'div','wkHead');
  el(summary,'div','wkLine','<strong>'+dateOf(farm.day)+'</strong><b>'+icon('coin')+farm.coins+' coins</b>');
  el(summary,'small','',left===1?'Last day · Contracts end tonight':left+' days left this season, including today');
  el(summary,'div','wkLine wkStats','<span>Paid today<b>'+paidToday+'</b></span><span>Max left today<b>'+max+'</b></span><span>Max tomorrow<b>'+forecastPay()+'</b></span>');
  if(msg)tip(msg);
  if(blocked)button(content,'wkSave','Save failed · Retry work',()=>{saveFarm();blocked=!canSave;board(blocked?'Check device storage.':'Work can resume.')});
  if(max>farm.coins)tip('Low funds · Unpaid workers wait until you earn more coins. You can’t go into debt.');
  if(!hired().length&&!paidToday)note('Choose a worker and a daily chore. Pay once when work starts. No work means no wage.');
  option('combine','Combine operator',driverPaid()?'Rowan paid today · Return to the combine':'Hire a driver while you haul grain',estate.harvesting);
  const grid=el(content,'div','wkList');
  for(const i of keys.slice().sort((a,b)=>Number(!!roster(b))-Number(!!roster(a)))){
   const p=current(i),h=roster(i),s=shift(i),tomorrow=nextPlan(i),person=people[i];
   const role=p?.job?label(p)+' · '+fieldName(p):specialty(i);
   const badge=s?'Paid '+s.pay:h?h.job?'Assigned':'Off duty':'Hire';
   const b=button(grid,'wkCard'+(p?' hired':''),icon('hand'+i)+
    '<span><strong>'+person.name+'</strong><small>'+role+'</small>'+
    (p?'<small class="wkStatus">'+status(i)+'</small>':'')+
    (s&&tomorrow&&farm.day<end()?'<small>'+dateOf(Math.max(farm.day+1,tomorrow.from))+' · '+label(tomorrow)+'</small>':'')+
    '</span><span><b>'+badge+'</b><small>'+wage(i)+' / day</small></span>',()=>edit(i));
   b.dataset.worker=i
  }
  note('Shifts start when you close the menu. Repeating jobs start at 8 AM. Sleeping finishes today’s work. Contracts end on day 7 of each season.');
  button(content,'wkBack','How shifts work',help)
 }
 function help(){
  dialog('How shifts work','workers','farmBook wkBook');
  for(const [ic,title,desc] of [
   ['sun','One job per worker each day','Hire until the season ends. Repeat a job or choose one day. You can change an unpaid job today. Once a worker starts, changes apply tomorrow.'],
   ['coin','Pay for work done','The first plot or animal costs the full shift wage. Nothing to do or not enough coins? They wait for free. When work comes up, they try again until bedtime.'],
   ['workers','Choose a team','Workers harvest first, then plant, water and care for animals. Specialists work up to 12 plots. Other field jobs cover up to 6. Bea can tend the whole herd. Others pet up to six.'],
   ['basket','What you keep','Workers use your seeds and their own watering cans. Harvests go to your bag. Clear weeds for better grades. Food, tractor and trailer bonuses stay with you.'],
   ['cow','Animal care','Workers give free hay, fill troughs and pet animals once a day. Special feed and collection mini-games are yours.'],
   ['moon','End of the season','Review payments in Wages. Hire again next season to restart your schedule.']
  ])el(content,'div','wkCard wkInfo',icon(ic)+'<span><strong>'+title+'</strong><small>'+desc+'</small></span>');
  button(content,'wkBack','Back to workers',()=>board())
 }
 function ledger(){
  tabs(true);
  el(content,'div','wkHead wkLine','<strong>All wages paid</strong><b>'+icon('coin')+crew.spent+' coins</b>');
  const today=keys.filter(i=>shift(i)||roster(i)?.job).map(i=>({i,job:label(current(i)),pay:shift(i)?.pay||0,detail:status(i),goods:shift(i)?.goods}));
  if(driverPaid())today.push(driverRow());today.push(...machineRows());
  const rows=[{day:farm.day,total:paid(),rows:today},...crew.log];
  for(const log of rows){
   const card=el(content,'div','wkReport');
   el(card,'div','wkLine','<strong>'+(log.day===farm.day?'Today':dateOf(log.day))+' · Day '+log.day+'</strong><b>'+plural(log.total,'coin')+'</b>');
   if(!log.rows.length)el(card,'small','','No jobs scheduled.');
   for(const r of log.rows){
    const list=Object.entries(r.goods||{}).map(([k,v])=>v+' × '+k).join(' · ');
    el(card,'div','wkLine wkEntry',icon(r.i===-1?'combine':'hand'+r.i)+'<span>'+(r.i===-1?'Rowan':people[r.i].name)+' · '+r.job+'<small>'+r.detail+'</small>'+(list?'<small>'+list+'</small>':'')+'</span><b>'+(r.pay?'−'+r.pay:'Free')+'</b>')
   }
  }
  note('Today and the last seven workdays. Only paid shifts reduce your coins.');
  button(content,'wkBack','Back to workers',()=>board())
 }
 function edit(i,draft){
  const h=roster(i),s=shift(i),person=people[i],from=farm.day+Number(!!s);
  const p=draft||{job:h?.job||person.skill,field:h?.field??-1,seed:h?.seed??farm.stock.findIndex(n=>n>0),repeat:h?.job?h.repeat:true,max:h?.max||0,from:Math.max(from,h?.from||0)};
  if(p.seed<0)p.seed=0;
  dialog(person.name,'hand'+i,'farmBook wkBook');
  el(content,'div','wkHead', '<div class="wkLine"><strong>'+specialty(i)+'</strong><b>'+icon('coin')+plural(wage(i),'coin')+'</b></div><small>Per working day · You have '+plural(farm.coins,'coin')+'</small>');
  if(s){
   tip('Paid '+s.pay+' today · '+result(s)+'. '+(from>end()?'The season ends tonight.':'Changes below start tomorrow.'));
   if(from>end()){button(content,'wkBack','Back to workers',()=>board());return}
  }
  const title=(str,aside='')=>el(content,'div','wkLine wkHeading','<b>'+str+'</b><small>'+aside+'</small>');
  const select=(root,text,key,val,extra={})=>{
   const on=p[key]===val;
   const b=button(root,on?'on':'',text,()=>{const top=panel.scrollTop;edit(i,{...p,[key]:val,...extra});panel.scrollTop=top});
   b.dataset[key]=val;b.setAttribute('aria-pressed',String(on));return b
  };
  title('Start day');
  const when=el(content,'div','wkGroup');
  for(let day=from;day<=end();day++)select(when,day===farm.day?'Today':dateOf(day),'from',day);
  title('Chore · '+dateOf(p.from),p.job==='care'?person.skill==='care'?'Whole herd':'Pet up to 6':'Up to '+limit(i,p.job)+' plots');
  const choices=el(content,'div','wkGroup');
  for(const job of ['plant','water','pick','care'])select(choices,icon(jobs[job][0])+jobs[job][1],'job',job,job===p.job?{}:{max:0});
  if(p.job!=='care'){
   const open=fieldsOpen();
   if(open.length>1){
    title('Work area');
    const fields=el(content,'div','wkGroup');
    select(fields,'All fields','field',-1);
    for(const f of open)select(fields,f.name,'field',machinery.sections.indexOf(f))
   }
   if(p.job==='plant'){
    title('Choose seeds','In your bag');
    const seedsBox=el(content,'div','wkGroup wkSeeds');
    for(let k=0;k<seeds.length;k++)if(availableSeed(k)||k===p.seed)select(seedsBox,icon(seeds[k].icon)+seeds[k].name+' ×'+farm.stock[k],'seed',k)
   }
   title('Daily plot limit');
   const sizes=el(content,'div','wkGroup wkSizes');
   for(const n of [1,3,6,12])if(n<=limit(i,p.job))select(sizes,String(n),'max',n);
   if(!p.max){const last=sizes.lastChild;last.classList.add('on');last.setAttribute('aria-pressed','true')}
  }
  const n=readyNow(i,p);
  el(content,'div','wkHint','<b>'+(n?(p.job==='care'?'Care needed now':plural(n,'plot')+' ready now'):idle(p))+'</b><small>'+jobs[p.job][2]+'</small>');
  if(p.from<end()){
   const days=el(content,'div','wkGroup');
   select(days,dateOf(p.from)+' only','repeat',false);
   select(days,'Repeat to '+dateOf(end()),'repeat',true)
  }else p.repeat=false;
  const poor=!h&&farm.coins<wage(i);
  button(content,'wkSave',poor?'Need '+plural(wage(i)-farm.coins,'more coin'):(!h?'Hire '+person.name:s?'Save tomorrow’s job':'Save job')+' · '+wage(i)+' coins/day',()=>{
   if(from!==farm.day+Number(!!shift(i))||p.from<from||p.from>end())return board();
   setPlan(i,p,person.name+' · '+label(p)+' · '+(dateOf(p.from)+(p.repeat?' through '+dateOf(end()):' only')))
  },poor);
  if(h){
   if(h.job)button(content,'wkBack',s?'Pause from tomorrow':'Give time off',()=>setPlan(i,{job:null},person.name+' is off duty'+(s?' after today.':'.')));
   button(content,'wkLink','End seasonal contract',()=>release(i))
  }
  button(content,'wkBack','Back to workers',()=>board())
 }
 function release(i){
  dialog('End contract?','hand'+i,'farmBook wkBook');
  note(people[i].name+' will leave the team.'+(shift(i)?' Today’s paid shift will finish.':' No more shifts will start.')+' You can hire again later.');
  button(content,'wkSave','Keep worker',()=>board());
  button(content,'wkBack','End contract',()=>setPlan(i,null,'Contract ended.'))
 }
 function link(){
  const n=hired().length;
  option('workers','Farm workers',n?n+' hired · '+paid()+' paid today · '+(end()===farm.day?'Last day':'Manage jobs'):'Hire seasonal help · From 4 coins a day',()=>board()).classList.add('acresLink')
 }
 function bedtime(forced){
  if(!hired().length&&!paid())return;
  const pending=waiting(),max=Math.min(farm.coins,sumPay(pending));
  const more=pending.some(i=>wage(i)<=farm.coins)?' Remaining shifts may cost up to '+plural(max,'more coin')+'.':pending.length?' Not enough coins for another shift.':'';
  note('Workers · '+plural(paid(),'coin')+' paid today.'+more+(end()===farm.day?' Contracts end tonight.':' Tomorrow’s wages up to '+plural(forecastPay(),'coin')+'.'));
  if(!forced)option('workers','Review workers','Check jobs and wages',()=>board())
 }
 function fieldJobs(f,seed){
  for(const i of keys){
   const h=roster(i),p=people[i],from=farm.day+Number(!!shift(i)),job=p.skill==='care'?'water':p.skill;
   option('hand'+i,p.name+' · '+wage(i)+' coins/day',h?.job?'Change '+label(h)+' · '+fieldName(h):specialty(i),()=>edit(i,{job,field:f.index,seed:seed??0,repeat:false,max:0,from}),from>end())
  }
 }
 return {fieldJobs,board,link,tick,tap,bedtime,finishDay}
})();
