'use strict';
// Bag tools and map pins share the same drawings.
Object.assign(art,{
 axe:'<path fill="#d88841" d="M24 3 4 26q-1 4 4 4L27 6Z"/><path fill="#4e8996" d="m12 4 5-3 14 12-4 4-6-3-5 6-9-8Z"/><path fill="#e1ffff" d="M7 11q3 5 10 8l-4 4Q6 20 3 14Z"/>',
 pickaxe:'<path fill="#d9913a" d="M24 5 3 26q-1 4 4 4L27 8Z"/><path fill="#70adb7" d="M4 3Q25 2 29 27L18 14 15 15 12 12 14 9Z"/><path stroke="#e4f6ed" d="M14 6l6 4"/>',
 wood:'<path fill="#ae5c2f" d="m5 15 14-9c11-4 16 10 9 14l-13 8Z"/><path d="m15 18 10-7m-6 11 8-5"/><ellipse fill="#ffcc77" cx="10" cy="22" rx="8" ry="7.5"/><ellipse fill="#d28348" cx="10" cy="22" rx="3.5" ry="3.3"/><path fill="#8ac74a" d="M10 12Q1 13 3 3q10 2 7 9Z"/>',
 rock:'<path fill="#a7b3bf" d="m2 24 5-14 13-5 10 15-4 7H7Z"/><path fill="#718da3" d="m20 5-4 12-9 10h19l4-7Z"/><path fill="#dbe8ee" d="m7 10 9 7 4-12Z"/>',
 berryWild:'<path fill="#73c139" d="M15 13Q3 16 3 4q12-1 12 9Zm1-2q1-10 12-9-2 14-12 9Z"/><g fill="#7f69dc"><circle cx="10" cy="17" r="7"/><circle cx="22" cy="17" r="7"/><circle cx="16" cy="24" r="6"/></g><path stroke="#fff" d="m7 16 2-2m10 2 2-2"/>',
 mushroom:'<path fill="#fff2c4" d="M12 14h8q0 5 3 12-7 7-14 0Z"/><path fill="#ee8247" d="M2 16Q2 3 16 3t14 13q-3 5-14 3T2 16Z"/><path stroke="#ffecac" stroke-width="4" d="M11 10h.1m7 3h.1m4-4h.1"/>',
 flower:'<path stroke="#458140" stroke-width="3" d="m15 30 1-14m-1 11 11-7m-10 3-9-4"/><path fill="#ff90a1" d="M16 4Q26 0 24 8q10 5 0 8-1 9-8 3-7 6-9-3-10-3 0-8 0-9 9-4Z"/><circle fill="#ffdf57" cx="16" cy="12" r="4"/>',
 mine:'<path fill="#647081" d="m2 27 1-12 9-12h9l8 10 2 14Z"/><path fill="#302c44" d="M8 27V11h16v16Z"/><path stroke="#ffbd53" stroke-width="3" d="m8 27 1-16m14 16-1-16M6 11h20"/><path stroke="#b7cae4" d="m10 30 5-10m7 10-5-10m-6 7h10m-8-4h6"/>',
 workshop:'<path fill="#e99e52" d="M4 29V13L16 3l12 10v16Z"/><path fill="#318379" d="M1 14 16 1l15 13-3 3L16 7 4 17Z"/><path fill="#8d4c2f" d="M12 29V16h8v13Z"/><path stroke="#ffe99b" d="M5 23h4m14 0h4"/>',
 rope:'<path fill="#f2ac51" d="M3 28V7h5v21Zm21 0V7h5v21Z"/><path d="M7 9Q16 20 25 9M7 16q9 11 18 0" stroke-width="3" stroke="#aa6236"/><path d="M2 7V4h7v3ZM23 7V4h7v3Z" fill="#178479"/>',
 chair:'<path fill="#efa64a" d="M6 28V4h3v24Zm17 0V4h3v24Z"/><rect x="4" y="5" width="24" height="9" rx="3" fill="#229488"/><rect x="3" y="17" width="26" height="6" rx="3" fill="#e68d37"/>',
 picnic:'<path stroke-width="4" d="m9 27 13-17m1 17L10 10"/><path fill="#df8734" d="M2 7h28v6H2Zm0 11h28v4H2Z"/><path fill="#ef5648" d="M12 7h8v10h-8z"/>',
 trellis:'<path stroke-width="4" d="M7 29V6h18v23M3 6h26"/><path stroke="#318063" stroke-width="3" d="M4 28Q3 4 14 5t14 22"/><path stroke-width="7" stroke="#f76285" d="M6 14h.1M12 6h.1m9 1h.1m5 10h.1"/>',
 mosaic:'<rect x="3" y="3" width="26" height="26" rx="3" fill="#35afb4"/><path fill="#fff6bb" d="m16 3 4 9 9 4-9 4-4 9-4-9-9-4 9-4Z"/>',
 flask:'<path fill="#31b9c6" d="M12 3h8v5q8 3 8 14t-24 0Q4 11 12 8Z"/><path stroke="#b55c24" stroke-width="5" d="M11 4h10"/><path fill="#c3faff" d="M16 12q-10 12 0 12t0-12Z"/>',
 hamper:'<path fill="#86be51" d="M6 15Q-1 4 11 5l7 11q0-13 11-12 1 9-8 12Z"/><circle fill="#ff7068" cx="14" cy="11" r="6"/><path fill="#fcc24a" d="M2 14h28l-4 14H6Z"/><path d="M12 18v6m8-6v6M5 21h22"/>'
});
for(const [k,c] of Object.entries({copper:'#f68d50',iron:'#b5d6e5',gold:'#ffcb36'})){
 art[k]='<path fill="'+c+'" d="M5 16 8 5l11 11 5-9 6 10-9 11H8L2 22Z"/><path fill="'+c+'" d="M8 28 10 11l9-9 5 10-5 16Z"/><path stroke="#fffae6" d="m14 13 4-5m-4 8-1 6"/>'
}

const craft= farm.craft??={};
craft.bag??={};craft.taken??={};craft.axe??=0;craft.pickaxe??=0;craft.made??={};
const resources={
 wood:['Wood','Across the valley','axe'],rock:['Stone','Cedar Woods','pickaxe'],
 flower:['Wildflowers','Honey Meadow'],berryWild:['Berries','Cedar Woods'],mushroom:['Mushrooms','Pine Hollow'],
 copper:['Copper','Starfall Mine','pickaxe',0],iron:['Iron','Starfall Mine','pickaxe',1],gold:['Gold','Starfall Mine','pickaxe',2]
};
const ranks=['Basic','Copper','Iron','Gold','Platinum','Starlight'],metals=[0x8a9fa5,0xf18443,0xb1dbe9,0xffc225,0x86edff,0xff88d9];
const workshopCost={wood:6,rock:4};
const owned=k=>craft.bag[k]||0,canMake=cost=>Object.entries(cost).every(([k,v])=>owned(k)>=v);
const picked=s=>(craft.taken[s.key]||0)>farm.day;
const needsPick=k=>craft.pickaxe<(resources[k][3]||0);
const kitName=k=>(craft[k]===5?'Enchanted Starlight':ranks[craft[k]])+(k==='axe'?' axe':' pickaxe')+(craft[k]?'':' · Wooden');
const craftRecipes={
 chair:['Cedar chair',{wood:3},'A painted garden seat. Find it in Decor.'],
 rope:['Marina fence',{wood:4,rock:1},'Teal posts and two loops of rope. Find it in Fences.'],
 trellis:['Rose arch',{wood:4,flower:3},'A walk-through arch for your garden. Find it in Decor.'],
 picnic:['Picnic table',{wood:5,berryWild:2},'A checkered cloth and picnic basket. Find it in Decor.'],
 mosaic:['Star tile',{rock:4,copper:2},'A blue and gold garden path. Find it in Paths.'],
 flask:['Water flask',{iron:3,copper:2,rock:2},'Permanently hold 2 more pours in either watering can.'],
 hamper:['Forest hamper',{berryWild:2,mushroom:2,flower:1},'Pack one for Rosie. Sells for 28 coins at Harvest Market.']
};
extras['Forest hamper']={price:25,icon:'hamper'};
const craftPieces=['chair','rope','trellis','picnic','mosaic'];
const gathered=[],shaft=[];
const shedAt={x:-11,z:21.08},mineAt={x:-34,z:-33.1};
const craftingArea=(x,z)=>Math.abs(x+11)<3.7&&z>18.7&&z<24.7||Math.abs(x+34)<6.2&&z< -28.6;
const wildSpots={
 wood:[[-34,5.3],[-38,8],[-36,12],[-41.7,17.6],[-31.2,21],[-37,-10.5],[-44.4,-16.3],[-12.3,-27.2]],
 rock:[[-35,2.7],[-39.2,11.1],[-36,17.3],[-30.9,-27.3],[-39.7,-28.6],[-28,-26.9]],
 flower:[[-15.6,27.2],[-23.8,24.2],[-21,22.3],[-26,26.5]],
 berryWild:[[-32.6,3.9],[-34,13.2],[-36.8,6.3],[-39.2,-7.8]],
 mushroom:[[-42,-1.1],[-41.8,-8.2],[-40.6,-11.6],[-46.7,3.8]]
};
function clearForGather(x,z){
 if(craftingArea(x,z))return true;
 return Object.values(wildSpots).some(row=>row.some(([a,b])=>Math.abs(a-x)<1.92&&Math.abs(b+.58-z)<2.28))
}
function nextResource(k){
 const list=(minerals[k]?shaft:gathered).filter(s=>s.mat===k&&!picked(s));
 return list.sort((a,b)=>dist(pos,a)-dist(pos,b))[0]
}
function findMaterial(k){
 if(resources[k]&&adventures.pending(k))return adventures.needTool(resources[k][2]);
 if(barOre[k])return furnacePage(barOre[k]);
 if(minerals[k])return findMineral(k);
 if(room)leaveRoom();
 const s=nextResource(k);
 if(!s)return showResource(k);
 closePanel();travel(s,true)
}
function workshopTrip(){
 if(!craft.built)return goTo('site');
 return goTo('workshop')
}
function tabRow(choices,selected,fn){
 const el=document.createElement('div');el.className='kitTabs';
 for(const key in choices){
  const btn=document.createElement('button');btn.textContent=choices[key];
  btn.setAttribute('aria-pressed',key===selected);btn.onclick=()=>fn(key);el.append(btn)
 }
 content.append(el)
}
function supplyGrid(cost=null){
 const grid=document.createElement('div');grid.className=cost?'supplies cost':'supplies';
 for(const k of Object.keys(cost||resources).filter(k=>cost||!minerals[k]?.price)){
  const card=document.createElement('button'),n=owned(k),want=cost?.[k];
  const ok=want&&n>=want;
  card.className=ok?'enough':'';
  card.innerHTML=icon(k)+'<b>'+resources[k][0]+'</b><strong>'+n+(want?' / '+want:'')+(ok?' ✓':'')+'</strong>';
  card.onclick=()=>showResource(k,cost);grid.append(card)
 }
 content.append(grid)
}
function showResource(k,back){
 if(barOre[k])return furnacePage(barOre[k]);
 if(minerals[k])return mineralPage(k,back);
 const [title,where,tool]=resources[k];
 dialog(title,k,'kit');
 note(where+'  ·  '+owned(k)+' in your bag');
 const keys=k==='wood'?gathered.filter(s=>s.timber).map(s=>s.key):wildSpots[k].map((_,i)=>k+i);
 const left=keys.filter(id=>!(craft.taken[id]>farm.day)).length;
 const returns=Math.min(...keys.map(id=>craft.taken[id]||0));
 if(left)option(tool||k,'Find '+title.toLowerCase(),left+' left  ·  '+(tool?kitName(tool)+' equipped':'Walk over and pick it'),()=>findMaterial(k));
 else note('Gathered them all! More on day '+returns+'.');
 if(k==='wood')note('Tap a tree to chop it. It grows back in four nights. Tap a stump or young tree to check its progress.');
 if(tool)note('Your farmer swings automatically. Tap Strike in the green zone for a bonus.');
 else note('These grow back overnight. Use them for garden designs and forest hampers.');
 option('bag','Materials','See your supplies',()=>craftBook());
 if(back)option('build','Projects','See your recipes',()=>craftBook('plans'))
}
function craftBook(page='bag'){
 if(chapter()<7)return chapter()<3?growing.path():growing.gather();
 dialog('Gather & craft','axe','kit');
 tabRow({bag:'Materials',plans:'Projects',furniture:'Furniture',tools:'Tools'},page,craftBook);
 if(page==='bag'){
  if(!craft.built)option('workshop','Build a workshop',owned('wood')+' / 6 wood  ·  '+owned('rock')+' / 4 stone',sitePlan);
  else option('workshop',room?.id==='workshop'?'Use the workbench':'Visit the workshop','Make new gear and garden designs',workshopTrip);
  furnaceLink();
  option('mineLift',room?.id==='mine'?'Mine lift':'Starfall Mine','6 levels  ·  '+(mining.deepest+1)+' reached  ·  '+kitName('pickaxe'),minePanel);
  option('diamond','Mineral collection',knownMinerals()+' of '+mineKeys.length+' found  ·  Ores and gems',mineralBook);
  note('Tap a material to find it. Supplies stay safe when you sell your harvest.');
  supplyGrid();
  option('wood','Cedar Woods','Head west past the orchard for trees and rocks',()=>goTo('woods'))
 }else if(page==='plans'||page==='furniture'){
  const indoor=page==='furniture';
  if(!indoor&&craft.built)furnaceLink();
  if(indoor)option('sofa','Furnish the house','Move furniture and change colours',()=>homeTrip('furnish'));
  if(!craft.built)option('workshop','Build a workshop','Start here  ·  6 wood and 4 stone',sitePlan);
  for(const [k,[label,cost,desc]] of Object.entries(indoor?indoorRecipes:{...forgePatterns,...craftRecipes})){
   if(!indoor&&indoorRecipes[k]&&k!=='chair')continue;
   const done=craft.made[k]&&k!=='hamper';
   option(k,label+(done?'  ✓':''),done?desc:costLabel(cost),()=>recipePage(k))
  }
 }else{
  note('Smelt ore into bars, then take them to the workbench. New tools equip automatically.');
  if(craft.built)furnaceLink();
  for(const k of ['axe','pickaxe'])option(k,kitName(k),craft[k]>=ranks.length-1?'Fully upgraded':'Next  ·  '+ranks[craft[k]+1],()=>recipePage(k));
  option('flask','Water flask'+(craft.made.flask?'  ✓':''),'Add two pours to your watering can',()=>recipePage('flask'))
 }
}
const costLabel=cost=>Object.entries(cost).map(([k,n])=>n+' '+resources[k][0].toLowerCase()).join('  ·  ');
function paySupplies(cost){
 if(!canMake(cost))return false;
 for(const [k,n] of Object.entries(cost))craft.bag[k]-=n;
 return true
}
function sitePlan(){
 if(chapter()<7)return chapter()<6?growing.path():growing.workshop();
 if(craft.built)return craftBook('plans');
 dialog('Build a workshop','workshop','kit');
 note('The old building lot is just south of your fields. Collect wood and stone in Cedar Woods to put up your first workshop.');
 supplyGrid(workshopCost);
 const ready=canMake(workshopCost),here=!room&&nearby(buildLot);
 if(ready&&here)estate.pay('build','Build now',0,costLabel(workshopCost),()=>{
  if(craft.built||room||!nearby(buildLot)||!paySupplies(workshopCost))return;
  warp(buildLot.x,buildLot.z,pi,0);craft.built=true
 },msg=>{
  if(!canSave||!craft.built){sitePlan();note(msg);return}
  updateLot();growing.syncSite();gardenShade();dirty=true;
  dialog('Workshop built!','workshop','kit');note('Smelt ore in the furnace on the left. Tap the workbench to craft tools and decorations.');
  option('workshop','Go inside','Visit your new workshop',workshopTrip);
  option('compass','Look around','See the finished building',()=>{closePanel();warp(shedAt.x,shedAt.z+8,pi,0);saveFarm()})
 });
 else if(ready)option('workshop','Walk to the building lot','Bring your wood and stone',workshopTrip);
 else{
  for(const k of ['wood','rock'])if(owned(k)<workshopCost[k]){
   const s=nextResource(k);
   option(resources[k][2],'Find '+resources[k][0].toLowerCase(),s?'Walk to the nearest spot and gather':'Check when it grows back',()=>findMaterial(k))
  }
 }
 option('bag','Materials','Check your supplies',()=>craftBook())
}
function recipePage(k){
 const gear=k==='axe'||k==='pickaxe',level=craft[k],category=gear?'tools':indoorRecipes[k]?'furniture':'plans';
 if(gear&&level>=ranks.length-1)return craftBook('tools');
 const [title,cost,desc]=gear?toolPlan(k,level):craftRecipes[k];
 dialog(title,k,'kit');note(desc);
 if(!gear&&k!=='hamper'&&craft.made[k]){
  if(k==='flask')note('Equipped  ·  Your can holds '+capacity()+' pours.');
  else{
   if(indoorRecipes[k])homeDesignLink(k);
   if(craftPieces.includes(k))option(k,'Place in Design','Use your design as many times as you like',()=>designNew(k))
  }
 }else{
  supplyGrid(cost);
  if(!craft.built)option('workshop','Build a workshop','Make projects at the workbench',sitePlan);
  else if(!canMake(cost)){
   note('Tap a material to find more.');
   const missing=Object.keys(cost).find(m=>owned(m)<cost[m]);
   if(barOre[missing])option('furnace','Smelt '+resources[missing][0].toLowerCase(),'Open the furnace recipe',()=>furnacePage(barOre[missing],k));
   else option(missing,'Find '+resources[missing][0].toLowerCase(),resources[missing][1],()=>showResource(missing,true))
  }else if(room?.id!=='workshop'||!nearby(benchSpot)){
   option('workshop','Go to the workbench','Bring supplies to your workshop',()=>toStation({recipe:k}))
  }else option('build',gear?'Upgrade now':'Craft now',costLabel(cost),()=>{
   if(!panel.open||room?.id!=='workshop'||!nearby(benchSpot)||(gear?craft[k]!==level:k!=='hamper'&&craft.made[k])||!canMake(cost))return;
   let saved=false;
   const ok=estate.saveChange(()=>{
    if(!paySupplies(cost))return false;
    saved=skillTree.offcut(cost);
    if(gear)craft[k]++;
    else{
     craft.made[k]=(craft.made[k]||0)+1;
     if(k==='hamper')farm.crate['Forest hamper']=(farm.crate['Forest hamper']||0)+1;
     if(k==='flask')farm.water=capacity()
    }
    return true
   });
   if(!ok)return note(estate.retry());
   dialog(title+' ready!',k,'kit');note(desc);if(saved)note('Offcuts saved! One wood back in your bag.');
   if(indoorRecipes[k])homeDesignLink(k);
   if(craftPieces.includes(k))option(k,'Place in Design','Your new design is reusable',()=>designNew(k));
   if(k==='hamper')option('basket','Harvest Market','Sell your hamper to Rosie',()=>goTo('produce'));
   if(gear){
    const next=k==='axe'?'wood':craft.pickaxe===1?'iron':craft.pickaxe===2?'gold':craft.pickaxe===3?'platinum':'diamond';
    if(k==='pickaxe')option('mineLift','Starfall Mine','See your new levels and minerals',minePanel);
    option(next,'Find '+resources[next][0].toLowerCase(),'Try your new tool',()=>findMaterial(next))
   }
   option('build','Back to workbench','More recipes',()=>craftBook(category))
  })
 }
 option('bag','Recipe book',category==='furniture'?'All furniture patterns':'See all '+category,()=>craftBook(category))
}
function designNew(k){
 openStudio();
 if(!studio)return;
 yardCategory(Object.keys(sections).find(name=>sections[name].includes(k)));selectTool(k);
 swatches.querySelector('[data-piece="'+k+'"]').scrollIntoView({block:'nearest',inline:'center'})
}
