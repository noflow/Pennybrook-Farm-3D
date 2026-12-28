'use strict';
// Bedtime is a preview. Never step the farm clock or run workers from here.
const twilight=(()=>{
 const count=(n,one,many=one+'s')=>n+' '+(n===1?one:many);
 function tonight(){
  const byCrop=new Map();
  let thirsty=0,wet=0,ripe=0;
  for(const f of machinery.ownedFields())for(const i of f.ids){
   const b=machinery.plantAt(i);
   if(!b||ready(b))continue;
   if(!b.wet&&!horizon.wet(i,farm.day)){thirsty++;continue}
   if(b.stress&&b.stress!=='Wilt')continue;
   wet++;
   if(husbandry.remaining(b)>1)continue;
   ripe++;byCrop.set(b.id,(byCrop.get(b.id)||0)+1)
  }
  return {thirsty,wet,ripe,byCrop}
 }
 const moon='<svg class="nightHills" aria-hidden="true" viewBox="0 0 640 252">'+
  '<circle cx="316" cy="61" r="53" fill="#fff6b0" opacity=".1"/><circle cx="316" cy="61" r="38" fill="#fff6b0" opacity=".14"/>'+
  '<path fill="#fff3c7" d="M325 35a28 28 0 1 0 16 39 26 26 0 0 1-16-39Z"/>'+
  '<path stroke="#fff4c3" stroke-width="3" stroke-linecap="round" d="M106 27v12m-6-6h12m275-14v10m-5-5h10m166 20v12m-6-6h12M47 65h1m41-52h1m110 8h1m60 3h1m105 37h1m120-37h1m13 42h1m105-27h1m-384 1h1"/>'+
  '<use href="#valeLand"/><path fill="#27204e" opacity=".44" d="M0 80q145 70 318 35T640 72v180H0Z"/>'+
  '<path fill="#ffdd71" d="M442 99h14v14h-14ZM492 132h12v14h-12Zm21 0h12v14h-12Zm-345 21v-18a7 7 0 0 1 14 0v18Z"/></svg>';
 function highlights(){
  const d=waters.d,today=x=>x===farm.day;
  const prints=Object.values(farm.patternBook||{}).filter(today).length;
  const records=Object.values(d.bestTrips||{}).filter(t=>today(t?.day)).length;
  const friends=[...ranch.ids(),'dog'].filter(id=>today(farm.pals[id]?.petted)).length;
  const events=[];
  const visits=Object.values(farm.rambles?.visits||{}).filter(today).length;
  const quests=Object.values(farm.rambles?.claims||{}).filter(today).length;
  const pins=Object.values(farm.rambles?.pins||{}).filter(today).length;
  const met=Object.values(farm.friends).filter(f=>today(f.day)).length;
  if(visits)events.push(count(visits,'new stop'));
  if(met)events.push(count(met,'new friend'));
  if(quests)events.push(count(quests,'fishing quest'));
  if(pins)events.push(count(pins,'trail pin'));
  if(today(d.hostRibbons?.[seasonIndex()]))events.push('Open Farm ribbon');
  if(prints)events.push(count(prints,'new print'));
  if(records)events.push(count(records,'fishing record'));
  if(friends)events.push(count(friends,'animal petted','animals petted'));
  if(events.length)note('★ Today · '+events.join(' · '))
 }
 function journal(forced){
  const {el}=croft,day=farm.day+1,{thirsty,wet,ripe,byCrop}=tonight();
  const card=el(content,'nightCard');card.innerHTML=moon;
  const fore=el(card,'sunup');fore.innerHTML=icon(weatherIcon(day));
  const info=el(fore,'');
  el(info,'',(forced?'10 PM · ':'')+'Tomorrow','small');
  el(info,'',dateOf(day)+' · '+estate.climate(day),'strong');
  highlights();
  if(ripe){
   const p=el(content,'nightList','','details');
   const s=el(p,'','','summary');
   el(s,'',count(ripe,'plot')+' could ripen','strong');
   const list=el(p,'nightCrops');
   for(const [id,n] of byCrop){
    const seed=seeds[id],row=el(list,'');row.innerHTML=icon(seed.icon);
    el(row,'',seed.name+' · '+count(n,'plot'),'span')
   }
   el(p,'','Based on tonight’s watering. Helpers, pests and weather can change the harvest.','p')
  }
  if(thirsty)note(count(thirsty,'dry plot')+' · Only watered crops grow overnight.');
  else if(wet&&!ripe)note(count(wet,'watered plot')+' · Healthy plants grow one stage tonight.');
  const barn=chapter()>=4,fed=!barn||farm.feed===farm.day,water=!barn||ranch.watered();
  if(barn&&fed&&water)note(chapter()===4?'✓ Your hen has food and fresh water.':'✓ The herd has food and fresh water.');
  if(!forced&&(thirsty||!fed||!water)){
   const tasks=[thirsty?'Water crops':'',!fed?'Fill feeders':'',!water?'Fill troughs':''].filter(Boolean);
   option('orders','Check chores',tasks.join(' · '),()=>guidebook.planner())
  }
 }
 return {journal}
})();
