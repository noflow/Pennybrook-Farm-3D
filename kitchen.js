'use strict';
Object.assign(art,{
 cookpot:'<path stroke="#bd7040" d="M11 8q-3-2 0-6m6 6q-3-2 0-6"/><path stroke-width="4" d="M2 16h28"/><path fill="#db5537" d="M5 13h22v9q0 7-7 7h-8q-7 0-7-7Z"/><path stroke="#ffe19c" d="M9 19v4"/><path fill="#b3d6c9" d="M3 14q13-9 26 0Z"/><path d="M14 9h5"/>',
 supper:'<path stroke-width="3" d="M3 25h26"/><path fill="#ffc655" d="M4 22q1-14 12-14t12 14Z"/><path stroke="#fff6c9" stroke-width="3" d="M9 17q1-4 5-5"/><circle cx="16" cy="6" r="2.5" fill="#db7950"/>'
});
// One inventory adapter for crop stacks, animal products, fruit and forage.
art.honeyJar='<path fill="#f3991c" d="M8 8h16l-1 3q5 3 5 8v6q0 4-5 4H9q-5 0-5-4v-6q0-5 5-8Z"/><path fill="#ffdf7b" d="M8 9q-4 0-2-6h20q2 6-2 6Z"/><path fill="#fff1bc" d="M4 17h24v8H4z"/><path fill="#ffbb24" d="m11 21 3-4h4l3 4-3 4h-4Z"/><path stroke="#fffbc4" d="m10 12-2 2"/>';
extras.Honey={icon:'honeyJar',price:15};
const foodBins={Honey:{icon:'honeyJar',key:'Honey'}};
seeds.forEach((s,i)=>{foodBins[s.name]={icon:s.icon,bin:farm.goods,key:i}});
for(const id of ['cow','hen']){
 const icon=animalTypes[id].product;
 foodBins[id==='cow'?'Milk':'Egg']={icon,bin:farm.pals[id],key:'count'}
}
for(const [name] of orchardKinds)foodBins[name]={icon:'apple',key:name};
for(const k of ['berryWild','mushroom'])foodBins[resources[k][0]]={icon:k,bin:craft.bag,key:k};
for(const {product,icon,price} of husbandry.products){
 extras[product]={icon,price:price-3};foodBins[product]={icon,key:product}
}
const dishes=[
 ['Roasted carrot',{Carrot:1},23,'#f6923b','Roast','carrot'],
 ['Tomato omelette',{Tomato:1,Egg:1},43,'#ffc536','Fold','egg'],
 ['Corn chowder',{Corn:1,Milk:1},66,'#ffcf6c','Stir','corn'],
 ['Sunrise salsa',{Tomato:1,Corn:1},72,'#f56940','Mix','tomato'],
 ['Garden slaw',{Radish:1,Cabbage:1},59,'#9ac756','Toss','cabbage'],
 ['Strawberry shake',{Strawberry:1,Milk:1},61,'#ff90ab','Blend','berry'],
 ['Pumpkin soup',{Pumpkin:1,Carrot:1},71,'#ff9537','Stir','pumpkin'],
 ['Apple compote',{Apple:2},39,'#f0ad45','Simmer','apple'],
 ['Woodland stew',{Mushrooms:2,Carrot:1},36,'#bd7341','Stir','mushroom'],
 ['Berry jam',{Berries:2,Strawberry:1},47,'#bc5289','Simmer','berryWild'],
 ['Orchard salad',{Pear:1,Peach:1,Plum:1},56,'#f3b151','Toss','apple'],
 ['Cherry punch',{Cherry:1,Orange:1},42,'#db5063','Mix','apple'],
 ['Honey carrots',{Carrot:1,Honey:1},45,'#e89327','Roast','carrot'],
 ['Sunbeam soup',{Corn:1,Carrot:1},71,'#ffbe39','Stir','corn',2],
 ['Orchard pancakes',{Apple:1,Egg:1,Milk:1},58,'#f19b3f','Fold','apple',3],
 ['Country loaf',{Flour:1},46,'#e2a351','Bake','wheat'],
 ['Garden pea soup',{Peas:1,Carrot:1},55,'#8dc844','Stir','peas'],
 ['Crispy potatoes',{Potato:1,'Sunflower oil':1},104,'#ffc245','Roast','potato'],
 ['Leek chowder',{Leek:1,Milk:1},62,'#cbe79f','Stir','leek'],
 ['Honey rolls',{Flour:1,Honey:1},73,'#e8b34e','Bake','honeyJar'],
 ['Picnic potatoes',{Potato:1,Mayonnaise:1},81,'#fbe493','Mix','potato',null,'whisk'],
 ['Bee crunch',{Apple:1,'Honey drops':1},61,'#ffbf52','Toss','apple',null,'nectar'],
 ['Sunset noodles',{Flour:1,'Tomato sauce':1},135,'#f38c49','Stir','tomato',null,'sauce'],
 ['Bunny cakes',{Carrot:1,Egg:1},38,'#ffba52','Stack','carrot',null,null,0],
 ['Kitten ice',{Strawberry:1,Milk:1},62,'#ff9ea6','Freeze','berry',null,null,1],
 ['Owl pie',{Pumpkin:1,Flour:1},102,'#e48238','Slice','pumpkin',null,null,2],
 ['Bear waffles',{Wheat:1,Milk:1},56,'#e5a650','Stack','wheat',null,null,3]
].map(([name,cost,price,color,verb,icon,teacher,station,tent],i)=>{
 const key='dish'+i;
 art[key]='<path fill="#469f9b" d="M2 13h28q-1 13-11 15h-6Q3 26 2 13Z"/><ellipse fill="'+color+'" cx="16" cy="13" rx="14" ry="6"/><path stroke="#fff1bd" d="M7 21q8 5 17 0"/><g stroke-width="1.1"><path fill="#fff0ac" d="m7 14 3-4 4 3-3 3Z"/><path fill="#87bc40" d="M16 13Q13 3 22 2q1 7-6 11Zm1 0q6-9 11-4-4 5-11 4Z"/><circle cx="21" cy="15" r="2.4" fill="#ff7047"/></g>';
 const garnish='<g transform="translate(9 3) scale(.49)">'+art[icon]+'</g>';
 if(verb==='Bake')art[key]=husbandry.bakedIcon(name);
 else if(['Blend','Mix'].includes(verb)&&icon!=='tomato'&&!station){
  art[key]='<path d="m18 14 6-12h5" stroke-width="3"/><path fill="#fff7dc" d="M5 8h22l-3 21H8Z"/><path fill="'+color+'" d="M7 13h18l-2 14H9Z"/><path d="m11 16 1 7" stroke="white"/>'+garnish
 }else if(name==='Berry jam'||name==='Apple compote'){
  art[key]='<path fill="'+color+'" d="M7 7h18v4l2 4v11q0 3-3 3H8q-3 0-3-3V15l2-4Z"/><path fill="#ffdf7e" d="M6 3h20v5H6Z"/><rect x="5" y="14" width="22" height="11" rx="2" fill="#fff6df"/><g transform="translate(10 13) scale(.38)">'+art[icon]+'</g>'
 }else if(verb==='Roast'||verb==='Fold'){
  art[key]='<ellipse fill="#fffbe3" cx="16" cy="19" rx="15" ry="10"/><ellipse fill="'+color+'" cx="16" cy="19" rx="11" ry="6"/><g transform="translate(5 2) scale(.66)">'+art[icon]+'</g>'
 }else art[key]+=garnish;
 if(Number.isInteger(tent)){
  const ears=['<ellipse cx="10" cy="9" rx="3" ry="8"/><ellipse cx="22" cy="9" rx="3" ry="8"/>','<path d="m4 15 2-12 10 8 10-8 2 12"/>','','<circle cx="7" cy="10" r="6"/><circle cx="25" cy="10" r="6"/>'];
  art[key]='<g fill="'+color+'">'+ears[tent]+'<ellipse cx="16" cy="18" rx="13" ry="11"/></g>'+(tent===2?'<g fill="#fff0cc"><circle cx="11" cy="16" r="5"/><circle cx="21" cy="16" r="5"/></g>':'')+'<g fill="#4f2722"><circle cx="11" cy="16" r="1.7"/><circle cx="21" cy="16" r="1.7"/><path d="M14 20h4l-2 3Z"/></g>'
 }
 extras[name]={icon:key,price:price-3};return {name,cost,price,color,verb,key,teacher,station,tent}
});
farm.cooked??={};farm.fullHarvests??=0;
const foodCount=k=>{const f=foodBins[k];if(f.bin===farm.goods)return soilCare.count(f.key);return ((f.bin||farm.crate)[f.key]||0)+((k==='Milk'||k==='Egg')?ranch.substitutes(k):0)};
const pantryCount=k=>foodBins[k]?.bin===farm.goods?soilCare.count(foodBins[k].key,true):(farm.pantry[k]||0)+((k==='Milk'||k==='Egg')?ranch.substitutes(k,farm.pantry):0);
const kitchenCount=k=>foodCount(k)+(pantryOpen()?pantryCount(k):0);
const recipeKnown=d=>Number.isInteger(d.tent)?[0,1,2].every(i=>farm.waters?.sweets?.[d.tent]?.[i]):d.station?!!farm.production?.made?.[d.station]:d.cost.Honey?!!farm.apiary?.jars:d.teacher==null||farm.friends[d.teacher]?.chapter===3;
const readyDish=d=>recipeKnown(d)&&Object.entries(d.cost).every(([k,n])=>kitchenCount(k)>=n);
const cookCount=()=>dishes.filter(readyDish).length;
const mealCount=()=>dishes.reduce((n,d)=>n+(farm.crate[d.name]||0),0);
function changeFood(k,delta){
 if(delta<0&&(k==='Milk'||k==='Egg'))return ranch.useFood(k,-delta);
 const f=foodBins[k],bin=f.bin||farm.crate;
 if(delta<0&&bin===farm.goods)return soilCare.use(f.key,-delta);
 bin[f.key]=(bin[f.key]||0)+delta
}
function inReach(kind){
 return room?.id==='home'&&places.some(p=>p.kind===kind&&nearby(p))
}
function kitchenPanel(view='cook'){
 if(!inReach('stove'))return homeTrip('stove');
 dialog('Farm kitchen','cookpot','kit kitchen');
 tabRow({cook:'Cookbook',meals:'Meals ('+mealCount()+')',pantry:'Pantry'},view,kitchenPanel);
 if(view==='meals')return listMeals();
 if(view==='pantry')return pantryRows(true);
 const book=dishes.filter(recipeKnown),learned=book.filter(d=>farm.cooked[d.name]).length;
 note(cookCount()+' ready to cook  ·  '+learned+' of '+book.length+' recipes tried');
 const cards=document.createElement('div');cards.className='dishGrid';content.append(cards);
 for(const d of book.sort((a,b)=>Number(readyDish(b))-Number(readyDish(a)))){
  const b=document.createElement('button');b.className='dishCard';
  const ready=readyDish(d);
  b.classList.toggle('canCook',ready);
  b.innerHTML=icon(d.key)+'<span>'+d.name+'</span><small>'+(ready?'Ready':Object.entries(d.cost).filter(([k,n])=>kitchenCount(k)<n).length+' missing')+'</small>'+
    '<div>'+Object.entries(d.cost).map(([k,n])=>'<i class="'+(kitchenCount(k)>=n?'':'need')+'">'+icon(foodBins[k].icon)+(n>1?'×'+n:'')+'</i>').join('')+'</div>';
  b.onclick=()=>dishPage(d);cards.append(b)
 }
}
function dishPage(d){
 if(!recipeKnown(d))return kitchenPanel();
 dialog(d.name,d.key,'kit kitchen');
 const row=document.createElement('div');row.className='dishBanner';row.style.setProperty('--food',d.color);
 row.innerHTML=icon(d.key)+'<div><strong>'+d.price+' coins at Harvest Market</strong><p>Or eat it for an extra crop at harvest.</p></div>';content.append(row);
 note('Ingredients  ·  '+(pantryOpen()?'Bag and pantry':'From your bag'));
 for(const [name,n] of Object.entries(d.cost)){
  const li=document.createElement('div'),count=kitchenCount(name);
  li.className='ingredient'+(count>=n?'':' short');
  li.innerHTML=icon(foodBins[name].icon)+'<span>'+name+'</span><b>'+count+' / '+n+(count>=n?' ✓':'')+'</b>';content.append(li)
 }
 if(readyDish(d))option('supper','Cook at the counter','Walk, prepare, mix and serve',()=>cookAlong(d));
 if(readyDish(d))option('cookpot','Start cooking',skillTree.canShare()?'Share a plate · Make two servings':'Make one serving',()=>prepareDish(d));
 else{
  const missing=Object.keys(d.cost).find(k=>kitchenCount(k)<d.cost[k]);
  const field=seeds.find(s=>s.name===missing);
  if(!pantryOpen()&&pantryCount(missing))option('chest','Place your pantry chest','Use your stored ingredients',()=>homeTrip('chestDesign'));
  if(field)option(field.icon,'Visit crop fields','Grow and harvest '+missing.toLowerCase()+' first',fieldPanel);
  else if(d.station||husbandry.products.some(p=>p.product===missing))option('mill','Walk to the windmill','Make '+missing.toLowerCase()+' at a station',()=>goTo('mill'));
  else if(missing==='Egg'||missing==='Milk')option('barn','Visit the barn','Collect '+missing.toLowerCase()+' from your animals',()=>goTo('barn'));
  else if(missing==='Honey')option('honeyJar','Honey Meadow','Collect honey from the hives',()=>goTo('trail2'));
  else if(foodBins[missing].bin===craft.bag)option(foodBins[missing].icon,'Find '+missing.toLowerCase(),'Gather in the woods',()=>showResource(foodBins[missing].key));
  else option('apple','Visit the orchard','Grow and harvest fruit',()=>goTo('orchard'))
 }
 option('cookpot','Cookbook','Choose another recipe',()=>kitchenPanel())
}
// Ingredients are only debited on the last tap. Closing the pot earlier is free.
function prepareDish(d){
 if(!inReach('stove')||!readyDish(d))return;
 dialog(d.name,d.key,'kit kitchen');
 const sequence=Object.entries(d.cost).flatMap(([k,n])=>Array(n).fill(k));
 const stage=document.createElement('div');stage.className='potScene';stage.style.setProperty('--food',d.color);
 stage.innerHTML='<div class="mist"><i></i><i></i><i></i></div><div class="woodSpoon"></div><div class="stew"></div><div class="potBody"><b>✦</b></div><div class="mixIns"></div>';
 content.append(stage);
 const prompt=document.createElement('p');prompt.className='cookStep';content.append(prompt);
 const btn=document.createElement('button');btn.className='choice cookAction';content.append(btn);
 let step=0,done=false;
 const next=()=>{
  const k=sequence[step],title=k?'Add '+k.toLowerCase():d.verb+' & serve';
  prompt.textContent='Step '+(step+1)+' of '+(sequence.length+1)+(k?'  ·  Add the ingredients':'  ·  Ready to finish!');
  btn.innerHTML=icon(k?foodBins[k].icon:d.key)+title
 };
 btn.onclick=()=>{
  if(done||!btn.isConnected||!panel.open)return;
  const k=sequence[step];
  if(k){
   const bits=stage.querySelector('.mixIns');bits.insertAdjacentHTML('beforeend',icon(foodBins[k].icon));
   step++;stage.classList.add('hot');next();return
  }
  done=true;
  serveRecipe(d,msg=>{done=false;prompt.textContent=msg})
 };
 next()
}
function serveRecipe(d,retry){
  if(!inReach('stove')||!readyDish(d))return kitchenPanel();
  let share=false;
  const ok=estate.saveChange(()=>{
   for(const [id,n] of Object.entries(d.cost)){
    const take=Math.min(n,foodCount(id));changeFood(id,-take);
    if(n>take){if(id==='Milk'||id==='Egg')ranch.useFood(id,n-take,true);else if(foodBins[id].bin===farm.goods)soilCare.use(foodBins[id].key,n-take,true);else farm.pantry[id]-=n-take}
   }
   pack(d.name);farm.cooked[d.name]=(farm.cooked[d.name]||0)+1;share=skillTree.cooked(d);
   return true
  });
  if(!ok)return retry(estate.retry());
  dialog('Ready to serve!',d.key,'kit kitchen');
  const dish=document.createElement('div');dish.className='dishBanner';dish.style.setProperty('--food',d.color);
  dish.innerHTML=icon(d.key)+'<div><strong>'+d.name+'</strong><p>Packed in your bag  ·  '+d.price+' coins at Harvest Market</p></div>';content.append(dish);
  if(share)note('Share a plate! Two servings packed.');
  eatOption(d);
  if(d.station)option('cookpot','Supper club','Show the neighbours your recipes',()=>production.supper());
  option('cookpot','Cook another meal','See the cookbook',()=>kitchenPanel());
  option('bag','Keep in my bag','Save for later or sell to Rosie',closePanel)
}
function mealLimit(){return trained('cook',0)?5:3}
function eatOption(d){
 const full=farm.fullHarvests>=mealLimit();
 const button=option(d.key,'Eat '+d.name.toLowerCase(),full?'Bonus slots full. Pick a crop first.':'Get one extra crop on your next harvest',()=>{
  if(!button.isConnected||farm.fullHarvests>=mealLimit()||!(farm.crate[d.name]>0))return;
  const ok=estate.saveChange(()=>{farm.crate[d.name]--;farm.fullHarvests++;return true});
  if(!ok)return note(estate.retry());
  closePanel();
  tell('Yum!  ·  '+farm.fullHarvests+' bonus harvest'+(farm.fullHarvests>1?'s':'')+' ready',d.key)
 },full)
}
function mealsPanel(){
 dialog('My meals','supper','kit kitchen');listMeals()
}
function listMeals(){
 note('Bonus harvests  ·  '+farm.fullHarvests+' / '+mealLimit()+'. Each one gives an extra crop when you pick a ripe plant.');
 for(const d of dishes){
  const n=farm.crate[d.name];if(!(n>0))continue;
  eatOption(d);content.lastChild.querySelector('span').firstChild.textContent+='  × '+n
 }
 if(!mealCount())note('No meals packed. Make one in the farmhouse kitchen.');
 option('cookpot','Go to the stove','Cook with your harvest',()=>homeTrip('stove'));
 if(mealCount())option('basket','Harvest Market','Sell your meals to Rosie',()=>goTo('produce'))
}
function pantryPanel(){
 if(!inReach('chest'))return homeTrip('chest');
 dialog('Pantry chest','chest','kit kitchen');pantryRows(false)
}
function pantryRows(inKitchen){
 if(!pantryOpen()){
  if(craft.made.chest)option('chest','Place your pantry chest','Put it in your farmhouse to use it',()=>homeTrip('chestDesign'));
  else option('chest','Craft a pantry chest','Save ingredients for cooking',()=>recipePage('chest'));
  return
 }
 note('Store ingredients to protect them from Sell all. Recipes use your bag first, then your pantry. Crops, milk and eggs keep their grade.');
 let shown=0;
 for(const k in foodBins){
  const n=foodCount(k),saved=pantryCount(k);if(!n&&!saved)continue;
  shown++;
  const row=document.createElement('div');row.className='pantryRow';
  row.innerHTML=icon(foodBins[k].icon)+'<span>'+k+'<small>Bag '+n+'  ·  Stored '+saved+'</small></span>';
  for(const put of [true,false]){
   const b=document.createElement('button');b.textContent=put?'Store':'Take';b.disabled=!(put?n:saved);
   b.setAttribute('aria-label',b.textContent+' one '+k.toLowerCase());
   b.onclick=()=>{
    if(!b.isConnected||!pantryOpen()||!(put?foodCount(k):pantryCount(k)))return;
    const delta=put?1:-1,scroll=panel.scrollTop;
    const ok=estate.saveChange(()=>{
     if(k==='Milk'||k==='Egg')ranch.useFood(k,1,!put,true);
     else if(foodBins[k].bin===farm.goods)soilCare.use(foodBins[k].key,1,!put,true);
     else{changeFood(k,-delta);farm.pantry[k]=pantryCount(k)+delta}
     return true
    });
    if(!ok){note(estate.retry());return}
    if(inKitchen)kitchenPanel('pantry');else pantryPanel();panel.scrollTop=scroll
   };row.append(b)
  }
  content.append(row)
 }
 if(!shown)note('Harvest some crops to fill your chest.')
}
