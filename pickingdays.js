'use strict';
// Read-only home crop calendar. All hands-on work still goes through the
// selected outdoor plot. Dates assume care and water every growing night.
const pickingDays=(()=>{
 const {el,btn}=croft;
 const available=()=>!!openBeds()&&!voyage&&!machinery.active&&!requiredSleep;
 const count=n=>n+(n===1?' plot':' plots');
 const date=n=>n===0?'Today':n===1?'Tomorrow':dateOf(farm.day+n);
 const plotsNow=()=>Array.from({length:openBeds()},(_,i)=>i);
 function info(i,wait=false){
  const b=farm.beds[i];
  if(!b)return {i,job:'Plant'};
  const soil=farm.soil?.plots?.[i],weed=!!soil?.weed;
  const left=husbandry.remaining(b);
  const skip=left>0&&(b.stress&&b.stress!=='Wilt'||dry(b)&&!horizon.wet(i,farm.day));
  const job=b.stress?'Tend':weed?'Weed':ready(b)?'Pick':dry(b)?'Water':'Growing';
  return {b,i,job,weed,left,skip:!!skip,due:left+Number(wait&&!!skip)}
 }
 function badge(){
  const list=plotsNow().map(i=>info(i)),ripe=list.filter(x=>x.job==='Pick').length;
  const help=list.filter(x=>['Water','Weed','Tend'].includes(x.job)).length;
  return help?count(help)+' to help':ripe?count(ripe)+' ready to pick':list.some(x=>x.b)?'See what ripens next':'Choose an empty bed to plant'
 }
 function walk(i,b){
  if(!available()||i>=openBeds()||farm.beds[i]!==b)return;
  closePanel();if(room)leaveRoom();travel(plots[i],true)
 }
 function list(back,when=null,wait=false){
  if(!available())return back();
  const growing=plotsNow().map(i=>info(i,wait)).filter(x=>x.b);
  const days=[...new Set(growing.map(x=>x.due))].sort((a,b)=>a-b);
  const soon=days.includes(when)?when:days[0];
  const again=()=>list(back,soon,wait);
  valleyBook.page('Harvest days','basket',back);
  if(!growing.length){
   note('Start with one seed. Water it and come back after a sleep.');
   option('sprout','Choose a plot','Open your garden',()=>fieldPanel());return
  }
  const thirsty=growing.filter(x=>dry(x.b)).length,need=growing.filter(x=>x.skip).length;
  if(need){
   const choice=el(content,'pickWhat');
   for(const [i,title] of ['Care today','Wait a day'].entries()){
    const b=btn(choice,title,()=>list(back,null,!!i));
    b.setAttribute('aria-pressed',String(wait===!!i))
   }
   el(content,'pickMessage',wait?count(need)+' could be a day later. This is just a preview.':count(need)+(need===1?' needs':' need')+' care to grow tonight.').setAttribute('role','status')
  }else note('Here’s when you can pick if you keep caring for your plants.');
  const tabs=el(content,'pickDates');tabs.setAttribute('aria-label','First picking day');tabs.setAttribute('role','group');
  for(const d of days){
   const group=growing.filter(x=>x.due===d),item=group[0].b;
   const b=btn(tabs,'',()=>list(back,d,wait));
   b.setAttribute('aria-pressed',String(d===soon));
   const art=el(b,'','','i');art.innerHTML=icon(seeds[item.id].icon);
   el(b,'',date(d),'strong');el(b,'',count(group.length),'small')
  }
  const shown=growing.filter(x=>x.due===soon);
  const title=el(content,'pickHeader','Pick '+(soon===0?'today':soon===1?'tomorrow':date(soon))+' · '+count(shown.length),'strong');
  if(when!=null)requestAnimationFrame(()=>{
   if(!title.isConnected)return;
   title.tabIndex=-1;title.focus({preventScroll:true});
   if(title.getBoundingClientRect().bottom>panel.getBoundingClientRect().bottom-110)title.scrollIntoView({block:'center'})
  });
  for(const {b,i,job,skip} of shown){
   const help=job==='Growing'?'Watered':job==='Pick'?'Ready':job+' today';
   const line=wait&&skip?'A day later without care':help;
   const tag=(b.sizeCare>=2?'Giant ':'')+seedKeepers.name(b);
   option(seeds[b.id].icon,tag+' · Plot '+(i+1),line+' · See growth',()=>detail(i,again))
  }
  if(thirsty)note(thirsty+' dry · '+farm.water+' pours in your can');
  gardenRounds.link(again);
  option('sprout','All garden plots','Plant seeds or help a plant',()=>fieldPanel());
  note('Dates assume your crops stay healthy and watered. Weeds can lower the grade.')
 }
 function detail(i,back,msg){
  const {b,job,left,weed,skip}=info(i);
  if(!available()||!b)return back();
  const name=seedKeepers.name(b),s=seeds[b.id],title='Plot '+(i+1)+' · '+name;
  valleyBook.page(title,s.icon,back,msg);
  const set=cropView.attach(b.id,b);
  const controls=el(content,'pickWhat');
  btn(controls,'Now',()=>set(b.age));
  btn(controls,'Ripe',()=>set(b.age+left));
  const help=b.stress?'Help with '+b.stress.toLowerCase():weed?'Clear the weeds':dry(b)?'Water today':left?'Watered today':'Ready to pick';
  note(help+(left?' · '+left+' watered '+(left===1?'night':'nights')+' left':'')+(skip?' · Pick as soon as '+date(left):''));
  const act=job==='Growing'?'Visit':job;
  const action=option(job==='Tend'?'heart':job==='Weed'?'weed':job==='Water'?'can':job==='Pick'?'basket':'boot',
   act+' plot '+(i+1),job==='Water'&&!farm.water?'Your can is empty. Start a refill.':'Walk to '+name,()=>{
    if(action.isConnected)walk(i,b)
   });
  seedKeepers.care(i,m=>detail(i,back,m));
  if(chapter()>=5){
   const n=farm.soil?.plots?.[i]?.n??50;
   const grade=soilCare.quality(i);
   option('earth','Soil on plot '+(i+1),grade+' · '+n+' / 100 nutrients',()=>soilCare.inspect(i))
  }
  option('basket','Harvest days','See all picking dates',back)
 }
 function link(back){
  if(available()&&farm.beds.slice(0,openBeds()).some(Boolean))option('basket','Harvest days',badge(),()=>list(back))
 }
 valleyBook.add('farm','basket','Harvest days',badge,()=>list(()=>valleyBook.shelf('farm')),available);
 return {link}
})();
