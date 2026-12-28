'use strict';
// Home beds use their ordinary on-foot actions. Only a list of plot IDs is
// saved. Opening a menu or reloading never starts a walk or spends a seed.
const gardenRounds=(()=>{
 const el=wardrobeElement,types=['water','plant','pick'],names=['Water','Plant','Pick'],icons=['can','sprout','basket'];
 const kindOf=q=>types.indexOf(q.job);
 const label=q=>names[kindOf(q)]+(q.job==='plant'?' '+seeds[q.seed].name:'');
 const available=()=>chapter()>=2&&!voyage&&!machinery.active&&!requiredSleep&&openBeds()>=6;
 const clear=i=>!farm.beds[i]?.stress&&!farm.soil?.plots?.[i]?.weed;
 const eligible=(job,i)=>{
  if(!Number.isInteger(i)||i<0||i>=openBeds()||!plots[i]||!clear(i))return false;
  const b=farm.beds[i];
  return job==='water'?!!dry(b):job==='plant'?!b:job==='pick'&&!!ready(b)
 };
 const choices=job=>Array.from({length:openBeds()},(_,i)=>i).filter(i=>eligible(job,i));
 const count=n=>n+(n===1?' bed':' beds');
 const good=q=>q?.day===farm.day&&types.includes(q.job)&&Array.isArray(q.ids)&&
  (q.job!=='plant'||Number.isInteger(q.seed)&&!!seeds[q.seed]);
 const pending=q=>good(q)?[...new Set(q.ids)].filter(i=>eligible(q.job,i)):[];
 const supply=q=>q.job==='plant'?farm.stock[q.seed]||0:openBeds();
 const refills=n=>Math.max(0,Math.ceil((n-farm.water)/capacity()));
 const reset=()=>chapter()<9?growing.garden():fieldPanel();
 function link(back=reset){
  if(!available())return;
  const q=farm.bedWalk,n=pending(q).length;
  option('boot','Garden rounds',n?'Continue · '+label(q)+' · '+count(n):'Choose beds to water, plant or pick',()=>menu(back))
 }
 function menu(back=reset,msg=''){
  if(!available())return;
  const q=farm.bedWalk,n=pending(q).length;
  dialog('Garden rounds','boot','farmBook eoPage');
  simpleUI.returnTo(back);
  if(msg)note(msg);
  if(n){
   option('boot','Continue round',label(q)+' · '+count(n)+' left',()=>choose({...q,ids:pending(q)},back));
   option('exit','Clear this route','Keep your finished work',()=>{
    estate.saveChange(()=>{delete farm.bedWalk});menu(back,canSave?'Route cleared.':estate.retry())
   })
  }
  note('Tap the beds to include. Walk one stop at a time or use Auto. You can change your mind before starting.');
  types.forEach((job,k)=>{
   const ids=choices(job),size=ids.length,seed=job==='plant';
   const sub=!size?['No thirsty beds','No empty beds','Nothing ripe yet'][k]:seed?count(size)+' · Choose a seed':job==='water'?count(size)+' · '+refills(size)+' river '+(refills(size)===1?'trip':'trips'):count(size)+' · See your basket';
   option(icons[k],names[k]+' beds',sub,()=>seed?seedList(back,ids):choose({job,ids,day:farm.day},back),!size)
  });
  const skipped=farm.beds.findIndex((b,i)=>i<openBeds()&&b&&!clear(i));
  if(skipped!==-1)option('heart','Help a crop','Rounds skip weeds and stress · Bed '+(skipped+1),()=>{
   closePanel();if(room)leaveRoom();travel(plots[skipped],true)
  });
  option('exit','Back','',back)
 }
 function seedList(back,ids){
  dialog('Choose a seed','sprout','farmBook eoPage');
  simpleUI.returnTo(()=>menu(back));
  note('Your strongest beds for each seed come first. Change your choices before starting.');
  for(const [id,s] of seeds.entries()){
   if(!farm.stock[id])continue;
   const scores=ids.map(i=>({i,...soilCare.preview(i,id)}));
   scores.sort((a,b)=>b.rotate+Number(b.grade===2)-a.rotate-Number(a.grade===2)||b.after-a.after||a.i-b.i);
   const order=scores.slice(0,farm.stock[id]).map(p=>p.i);
   const f=husbandry.forecastSeed(order,id,false);
   option(s.icon,s.name+' · '+farm.stock[id]+' left',count(f.count)+' → '+f.low+' to pick · '+f.days+' watered nights',()=>{
    choose({job:'plant',day:farm.day,seed:id,ids:order},back)
   })
  }
  option('basket','Buy seeds','Clover Seeds',()=>goTo('seeds'));
  option('exit','Garden rounds','',()=>menu(back))
 }
 function summary(q,ids){
  const n=ids.length;
  if(!n)return 'Pick at least one bed.';
  if(q.job==='water'){
   const runs=refills(n);
   return count(n)+' · '+farm.water+' / '+capacity()+' pours · '+(runs?runs+' river '+(runs===1?'trip':'trips'):'No refill')
  }
  if(q.job==='plant'){
   const f=husbandry.forecastSeed(ids,q.seed,false);
   const pours=ids.filter(i=>!horizon.wet(i,farm.day)).length;
   return n+' / '+supply(q)+' seeds · '+pours+' dry after planting · Expect '+f.low+' to pick '+dateOf(farm.day+f.days)+' with daily water'
  }
  const meal=Math.min(n,farm.fullHarvests||0);
  const total=ids.reduce((n,i)=>{
   const b=farm.beds[i];
   return n+1+farmworks.extra(b)+Number(husbandry.bonus(i,b.id))+Number(soilCare.grade(i)===2)
  },meal+Number(ids.some(i=>skillTree.extra(farm.beds[i]))));
  return count(n)+' · '+total+' for the basket'+(meal?' · Uses '+meal+' meal '+(meal===1?'bonus':'bonuses'):'')
 }
 function choose(q,back=reset,msg=''){
  if(!available()||!good(q))return menu(back);
  const plant=q.job==='plant',ids=choices(q.job),selected=new Set(pending(q).slice(0,supply(q)));
  if(!ids.length)return menu(back,'These beds are all done.');
  const again=()=>menu(back);
  dialog(label(q),icons[kindOf(q)],'farmBook eoPage');
  simpleUI.returnTo(again);
  if(msg)note(msg);
  const total=el(content,'roundTotal');total.setAttribute('role','status');
  const buttons=el(content,'roundButtons');
  const make=(p,title,fn)=>{
   const b=el(p,'',title,'button');
   b.onclick=()=>{if(b.isConnected&&panel.open)fn()};return b
  };
  const begin=auto=>{
   const ids=[...selected].filter(i=>eligible(q.job,i));
   if(!available()||!good(q)||!ids.length||ids.length>supply(q))return again();
   const plan={day:q.day,job:q.job,ids};
   if(plant)plan.seed=q.seed;
   estate.saveChange(()=>{farm.bedWalk=plan});
   if(!canSave)return choose(plan,back,estate.retry());
   closePanel();if(room)leaveRoom();
   work=null;next(plan,auto)
  };
  const manual=make(buttons,'One stop',()=>begin(false));
  const auto=make(buttons,'Auto',()=>begin(true));
  const countRow=el(content,'roundButtons thin');
  make(countRow,'Clear',()=>{selected.clear();render()});
  make(countRow,'Select '+count(Math.min(supply(q),ids.length)),()=>{
   selected.clear();
   for(const i of ids.slice(0,supply(q)))selected.add(i);
   render()
  });
  const noteLine=el(content,'roundTip',plant?'Each bed shows its expected grade and soil after harvest. Water separately.':'Auto stops when you steer, tap Stop or open a menu.');
  noteLine.setAttribute('role','status');
  const tiles=[];
  for(let first=0;first<openBeds();first+=6){
   if(!ids.some(i=>i>=first&&i<first+6))continue;
   el(content,'roundField',fields[first/6].name,'strong');
   const grid=el(content,'roundGrid');
   for(let i=first;i<first+6;i++){
    const b=farm.beds[i],crop=b?seeds[b.id]:null,ok=ids.includes(i);
    const tile=make(grid,'',()=>{
     if(selected.has(i))selected.delete(i);
     else if(selected.size>=supply(q)){
      noteLine.textContent='No more seeds. Untick a bed to swap it.';return
     }else selected.add(i);
     noteLine.textContent='Bed '+(i+1)+(selected.has(i)?' included.':' skipped.');
     render()
    });
    const s=ok&&plant?soilCare.preview(i,q.seed):null;
    const detail=!ok?(!clear(i)?'Care':crop?ready(b)?'Ripe':b.wet?'Wet':'Dry':'Empty'):s?s.quality+' · '+s.after:crop.name;
    el(tile,'','Bed '+(i+1),'b');el(tile,'',detail,'small');
    tile.setAttribute('aria-label','Bed '+(i+1)+' · '+(s?s.quality+' · Soil '+s.after+' of 100':detail));
    tile.disabled=!ok;tiles.push([i,tile])
   }
  }
  if(plant)option('sprout','Change seed','Preview another crop',()=>seedList(back,ids));
  option('exit','Back','Keep my earlier route',again);
  function render(){
   total.textContent=summary(q,[...selected]);
   manual.disabled=auto.disabled=!selected.size;
   auto.textContent='Auto · '+selected.size;
   for(const [i,tile] of tiles)tile.setAttribute('aria-pressed',String(selected.has(i)))
  }
  render()
 }
 // The destination and then the current tool animation hold the one-use
 // instruction for the next step. Steering, Stop or a menu breaks this chain.
 function next(q,auto){
  if(!available()||panel.open||play.paused||document.hidden||room||!good(q)||farm.bedWalk!==q)return;
  const ids=pending(q);
  if(!ids.length)return menu(reset,'Round complete! '+count(q.ids.length)+' finished.');
  if(!supply(q))return menu(reset,'You need more seeds.');
  const refill=q.job==='water'&&!farm.water;
  const i=ids.reduce((best,k)=>dist(pos,plots[k])<dist(pos,plots[best])?k:best);
  const target=refill?places.find(p=>p.kind==='water'&&!p.falls):plots[i];
  if(!target)return menu(reset,'Choose a different bed.');
  travel({...target,roundStop:{q,auto,target,i,refill}},true)
 }
 function arrive(run){
  const {q,target,i,refill}=run;
  if(!good(q)||!available()||panel.open||room||farm.bedWalk!==q||document.hidden)return;
  if(!eligible(q.job,i)||!supply(q))return menu(reset,'This bed has changed. Check your round.');
  if(refill){
   if(farm.water)return menu(reset,'Your can already has water.');
   perform(target,'refill')
  }else if(q.job==='plant')plant(i,q.seed);
  else workBed(target);
  if(!canSave)return menu(reset,estate.retry());
  if(!work||work.s!==target||panel.open)return;
  work.roundRun=run
 }
 function finish(run){
  const {q,auto,i,refill}=run;
  if(!available()||panel.open||room||farm.bedWalk!==q||!good(q)||document.hidden)return;
  if(!canSave)return menu(reset,estate.retry());
  if(refill?!farm.water:eligible(q.job,i))return menu(reset,'Round paused. Check the next bed.');
  const ids=pending(q);
  if(!ids.length)return menu(reset,'Round complete! '+count(q.ids.length)+' finished.');
  if(auto)return next(q,true);
  choose({...q,ids},reset,refill?'Can full! Choose the next bed.':'Bed '+(i+1)+' finished. '+count(ids.length)+' left.')
 }
 function cancel(){
  if(!destination?.roundStop&&!work?.roundRun)return false;
  stopMoving();tell('Round paused · Garden rounds to continue','boot');return true
 }
 return {link,arrive,finish,cancel}
})();
