'use strict';
// All furnace deadlines use the farm clock. Menus pause them and sleeping
// carries them past midnight, just like a day of work on the farm.
const smelting={copper:2,iron:2,silver:2,gold:2,platinum:2},barOre={};
const smithTime=()=>farm.day*1440+farm.minutes;
const kilnMinutes=12,loadLimit=5;
let kilnSpot;
art.furnace='<path fill="#475871" d="M9 2h14v8l6 6v13H3V16l6-6Z"/><rect x="7" y="1" width="18" height="5" rx="2" fill="#b46b42"/><path fill="#2a2133" d="M6 26v-6a10 10 0 0 1 20 0v6Z"/><path fill="#ff7042" stroke="none" d="M10 26Q7 21 12 17l2 3q4-5 2-7 10 5 6 13Z"/><path fill="#ffe773" stroke="none" d="M13 26q-1-3 4-7l3 7Z"/><path stroke="#ffbb62" d="M4 27h24"/>';
for(const k in smelting){
 const m=minerals[k],bar=k+'Bar',color='#'+m.color.toString(16).padStart(6,'0');
 barOre[bar]=k;
 resources[bar]=[m.name+' bar','Workshop furnace'];
 art[bar]='<path fill="'+color+'" d="m2 19 4-8 15-5 7 3 2 10-18 8-10-4Z"/><path fill="#fff" opacity=".55" d="m6 11 15-5 7 3-16 6Z"/><path fill="#452d34" stroke="none" opacity=".26" d="m2 19 4-8 6 4v12L2 23Z"/><path d="m6 11 6 4 16-6M12 15v11"/><path stroke="#fff" d="m16 17 9-4"/>'
}
function toolPlan(k,level){
 const axe=k==='axe',title=ranks[level+1]+(axe?' axe':' pickaxe');
 const costs=[
  {copperBar:1,wood:2,rock:1},{ironBar:1,wood:3,rock:2},{goldBar:2,wood:4,rock:3},
  {platinumBar:1,silverBar:1,[axe?'emerald':'sapphire']:1},
  {platinumBar:1,goldBar:1,diamond:1,starstone:1}
 ];
 const perks=['Break iron seams and reach Violet Grotto.','Break gold seams and reach Ember Vault.','Reach Frostfall and Starfall Heart. Mine platinum and diamonds.','Gain an extra silver or platinum ore from every matching seam.','Keep your extra ores and get one extra gem from every gem seam, even starstone.'];
 const benefit=axe?'Gather '+(level+4)+' wood per mature tree before any Strike bonus.':perks[level];
 return [title,costs[level],benefit+(level>=3?' A wider green zone makes bonus strikes easier.':'')]
}
const forgePatterns={
 sunLamp:['Quartz lantern',{copperBar:1,quartz:1},'A warm light in a copper frame. Place it along paths in Decor.'],
 bloomCrystal:['Amethyst bloom',{silverBar:1,amethyst:1,emerald:1},'A silver flower with amethyst petals and emerald leaves. Find it in Decor.'],
 geodePool:['Sapphire fountain',{ironBar:2,goldBar:1,sapphire:1,ruby:1},'A blue garden fountain with gold trim and a ruby crown. Find it in Decor.'],
 starSpire:['Starfall beacon',{platinumBar:1,starstone:1,diamond:1},'A pink star shines above a ring of crystals after dark. Find it in Decor.']
};
const forgeGlows={sunLamp:[1.84,0xffc04d],bloomCrystal:[1.29,0xde85ff],geodePool:[1.03,0x43cfff],starSpire:[2.11,0xff70de]};
const smithNames={sunLamp:'Quartz lamp',bloomCrystal:'Gem bloom',geodePool:'Fountain',starSpire:'Beacon'};
for(const k in forgePatterns){
 craftRecipes[k]=forgePatterns[k];craftPieces.push(k);sections.Decor.push(k);itemNames[k]=smithNames[k]
}
Object.assign(art,{
 sunLamp:'<path d="M8 29h16M13 28V12Q13 3 24 5" stroke-width="4"/><path fill="#ffb239" d="m17 11 6-4 6 4-2 10h-8Z"/><path stroke="#fffacf" d="m22 12 1 6"/><path fill="#f6a364" d="M6 29h14v-5H6z"/>',
 bloomCrystal:'<path stroke="#418747" stroke-width="4" d="M16 29V13"/><path fill="#23cb95" d="M16 28Q3 28 3 20q10 0 13 8 2-8 13-9-1 9-13 9Z"/><path fill="#c78aff" d="m16 1 4 8 9-3-3 10-10 5-10-5L3 6l9 3Z"/><circle fill="#ffde61" cx="16" cy="14" r="4"/>',
 geodePool:'<path d="M16 8v16M7 29h18" stroke-width="5"/><path fill="#76d8f5" d="M1 19q15-4 30 0-3 9-15 9T1 19ZM7 9h18q-9 13-18 0Z"/><path fill="#fa4564" d="m16 1 4 5-4 4-4-4Z"/><path stroke="#159ada" d="M10 13v7m12-7v7"/>',
 starSpire:'<path fill="#7d8ee8" d="m7 28 9-19 9 19Z"/><rect fill="#a4f9ff" x="4" y="25" width="24" height="5" rx="2"/><g transform="translate(4 0) scale(.75)">'+art.starstone+'</g>'
});
function finishSmelt(overnight=false){
 const job=craft.firing;
 if(!job||smithTime()<job.until)return;
 const key=job.ore+'Bar';
 delete craft.firing;
 craft.bag[key]=owned(key)+job.n;
 craft.barsMade=(craft.barsMade||0)+job.n;
 const bars=job.n+' '+resources[key][0].toLowerCase()+(job.n>1?'s':'');
 if(overnight)return bars;
 tell('In your bag  ·  '+bars,key);
 if(room?.id==='workshop')celebrate(kilnSpot.anchor,2.53,key);
 saveFarm()
}
function smeltStatus(){
 const j=craft.firing;
 if(!j)return 'Turn ore into bars for tools and decorations';
 return j.n+' × '+minerals[j.ore].name+'  ·  '+Math.max(0,Math.ceil(j.until-smithTime()))+' farm minutes left'
}
function furnaceLink(){
 option('furnace','Workshop furnace',smeltStatus(),()=>furnacePage())
}
function toStation(task){
 if(doorMotion||requiredSleep)return;
 if(!craft.built)return sitePlan();
 closePanel();
 if(room?.id==='workshop'){
  const target=task.ore?kilnSpot:benchSpot;
  return travel({...target,...task},true)
 }
 if(room)leaveRoom();
 travel({...doors.workshop,homeTask:task},true)
}
function furnacePage(ore,recipe){
 finishSmelt();
 const j=craft.firing,here=room?.id==='workshop'&&nearby(kilnSpot);
 const key=j?.ore||ore||Object.keys(smelting).find(k=>owned(k)>=smelting[k])||'copper';
 dialog('Workshop furnace','furnace','kit kiln');
 const cost=smelting[key],bar=key+'Bar',metal=minerals[key].name;
 const cap=loadLimit+(trained('build',1)?2:0);
 const minutes=j?(j.minutes||kilnMinutes):trained('build',2)?9:kilnMinutes;
 const max=Math.min(cap,Math.floor(owned(key)/cost));
 const info=document.createElement('div');info.className='kilnBanner';
 info.innerHTML=icon('furnace')+'<span>'+(j?smeltStatus():'Choose a metal')+'<small>'+(j?'Close the menu to keep heating. Bars go straight into your bag.':'Every bar takes '+minutes+' farm minutes. Smelt up to '+cap+' at a time.')+'</small></span>';
 content.append(info);
 if(j){
  const meter=document.createElement('progress');meter.max=j.n*minutes;
  meter.value=clamp(meter.max-(j.until-smithTime()),0,meter.max);meter.ariaLabel='Smelting progress';content.append(meter);
  option('furnace','Keep heating','You can leave the workshop while it runs',closePanel)
 }else{
  const tray=document.createElement('div');tray.className='oreTray';
  for(const k in smelting){
   const b=document.createElement('button');b.setAttribute('aria-pressed',k===key);
   b.innerHTML=icon(k)+'<span>'+minerals[k].name+'</span><b>× '+owned(k)+'</b>';
   b.onclick=()=>furnacePage(k,recipe);tray.append(b)
  }
  content.append(tray);
  const preview=document.createElement('div');preview.className='pourPlan';
  preview.innerHTML='<span>'+icon(key)+cost+' '+key+'</span>'+icon('next')+'<span>'+icon(bar)+'1 '+key+' bar</span>';content.append(preview);
  note(owned(bar)+' '+key+' bar'+(owned(bar)===1?'':'s')+' in your bag.');
  if(!craft.built)option('workshop','Build a workshop','Every workshop includes a furnace',sitePlan);
  else if(!here)option('furnace','Go to the furnace','Walk to the left side of your workshop',()=>toStation({ore:key,recipe}));
  if(here&&max){
   const start=n=>{
    if(!panel.open||!info.isConnected||craft.firing||room?.id!=='workshop'||!nearby(kilnSpot)||n<1||n>max||!canMake({[key]:cost*n}))return;
    const ok=estate.saveChange(()=>{
     if(!paySupplies({[key]:cost*n}))return false;
     craft.firing={ore:key,n,minutes,until:smithTime()+n*minutes};return true
    });
    if(!ok)return note(estate.retry());
    closePanel();aim(kilnSpot.anchor);
    tell('Heating '+n+' × '+metal+'  ·  '+n*minutes+' farm minutes','furnace')
   };
   const choice=n=>option(bar,'Smelt '+n+' '+key+' bar'+(n===1?'':'s'),n*cost+' '+key+'  ·  '+n*minutes+' farm minutes',()=>start(n));
   choice(1).classList.add('fireNow');
   if(max>1)choice(max);
   if(max>2){
    const amounts=document.createElement('div');amounts.className='kilnAmounts';
    for(let n=2;n<max;n++){
     const b=document.createElement('button');
     b.innerHTML=icon(bar)+'Smelt '+n+' bars';b.onclick=()=>start(n);
     amounts.append(b)
    }
    content.append(amounts)
   }
  }
  if(!max)option(key,'Find '+key,'Need '+(cost-owned(key))+' more  ·  Starfall Mine',()=>mineralPage(key))
 }
 if(recipe)option(recipe,'Back to recipe','Check supplies and craft',()=>recipePage(recipe));
 option('pickaxe','Tool upgrades',kitName('axe')+'  ·  '+kitName('pickaxe'),()=>craftBook('tools'));
 option('geodePool','Garden designs','Use bars and gems at the workbench',()=>craftBook('plans'));
 option('bag','Materials','Check your supplies',()=>craftBook())
}
$('#kilnHud').onclick=()=>toStation({ore:craft.firing?.ore||Object.keys(smelting).find(k=>owned(k)>=smelting[k])||'copper'});
