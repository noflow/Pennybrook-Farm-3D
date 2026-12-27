'use strict';
// Four independent workstations sit alongside the original grain hopper.
// Keep old grain orders and kitchen items in their original save slots.
const production=(()=>{
 const mill=farm.agriculture;
 const data=farm.production??={jobs:{},made:{}};
 const stations=[
  {id:'cheese',name:'Cheese press',verb:'Press',product:'Cheese',icon:'cheese',input:'Milk',cost:2,price:68,tint:'#ffdf84'},
  {id:'butter',name:'Butter churn',verb:'Churn',product:'Butter',icon:'butter',input:'Milk',cost:1,price:32,tint:'#ffe8a5'},
  {id:'grain',name:'Grain mill',verb:'Grind',product:'Flour',icon:'flour',input:'Wheat',cost:1,price:32,tint:'#ecddba'},
  {id:'fruit',name:'Preserves kettle',verb:'Simmer',product:'Preserves',icon:'preserves',input:'Fruit',cost:1,tint:'#ffd2bf'},
  {id:'yarn',name:'Spinning wheel',verb:'Spin',product:'Yarn',icon:'yarn',input:'Wool',cost:1,price:38,tint:'#d6e3f8'}
 ];
 const fruit=[
  ...orchardKinds.map(([key,color,price])=>({key,color:'#'+color.toString(16).padStart(6,'0'),price:price+19})),
  {key:'Strawberry',color:'#e03e56',price:45},{key:'Berries',color:'#874b9a',price:26}
 ];
 const jar=c=>'<path fill="#ffefd8" d="M9 9h14q5 4 4 9v7q0 5-5 5H10q-5 0-5-5V15q0-4 4-6Z"/><path fill="'+c+'" stroke="none" d="M7 14h18v10q0 4-4 4H11q-4 0-4-4Z"/><path fill="#fffee3" d="M5 17h22v7H5Z" stroke-width="1"/><path fill="#d94442" d="M6 4h20l2 6-4 2-4-2-4 2-4-2-4 2-4-2Z"/><path stroke="#fff2d5" d="m10 6-1 3m7-3v3m6-3 1 3"/><circle fill="'+c+'" cx="16" cy="20" r="4" stroke-width="1"/><path d="m16 17 2-2" stroke="#437936"/>';
 Object.assign(art,{
  cheese:'<path fill="#ffe17a" d="M2 16 21 4q8 2 9 10v11L2 28Z"/><path fill="#efa133" d="m2 16 28-2v11L2 28Z"/><g fill="#b76b25" stroke="none"><ellipse cx="17" cy="10" rx="3" ry="1.5"/><circle cx="10" cy="22" r="2.6"/><circle cx="18" cy="18" r="1.7"/><circle cx="24" cy="21" r="2.3"/></g><path d="m8 14 6-4" stroke="#fff7bc"/>',
  butter:'<path fill="#9cced3" d="m1 21 10-9 20 4v5l-8 8-19-3Z"/><path fill="#fbc245" d="M5 20v-8l7-6 15 3v8l-6 6Z"/><path fill="#fff39d" d="m5 12 7-6 15 3-6 6Z"/><path d="M21 15v8M15 7l-6 6v7m10-12-6 6v7" stroke-width="1.25"/>',
  yarn:'<path stroke-width="3" d="m5 3 17 23M27 3 11 24"/><circle cx="5" cy="3" r="2" fill="#eb9945"/><circle cx="27" cy="3" r="2" fill="#eb9945"/><circle fill="#6594c9" cx="15" cy="18" r="12"/><path d="M4 15q12 1 18 12M7 10q12 1 18 12M11 8q11 2 15 10M7 26l6-6m-3 8 6-6" stroke="#d0f2fa" stroke-width="1.7"/><path d="M18 29c9-6 9 4 13-3"/>',
  preserves:jar('#e9434b')
 });
 const goods=new Set(husbandry.products.map(p=>p.product));
 function register(name,id,price){
  extras[name]={icon:id,price:price-3};goods.add(name)
 }
 for(const s of stations)if(s.price&&s.id!=='grain')register(s.product,s.icon,s.price);
 for(const [i,f] of fruit.entries()){
  f.product=(f.key==='Berries'?'Wild berry':f.key)+' preserves';
  f.icon='jamJar'+i;art[f.icon]=jar(f.color);register(f.product,f.icon,f.price)
 }
 const isGrain=s=>s.id==='grain';
 const job=s=>isGrain(s)?mill.job:data.jobs[s.id];
 const done=s=>job(s)&&job(s).due<=farm.day;
 const made=s=>isGrain(s)?mill.milled:data.made[s.id]||0;
 const limit=s=>made(s)>=6?6:3;
 function recipes(s){
  if(isGrain(s))return husbandry.products.map(p=>({...p,key:seeds[p.id].name}));
  if(s.id==='fruit')return fruit;
  return [{key:s.input,product:s.product,icon:s.icon,price:s.price}]
 }
 function current(s){
  const j=job(s);
  return recipes(s).find(r=>isGrain(s)?r.id===j.id:r.product===j.product)
 }
 const readyCount=()=>stations.filter(done).length;
 const activeCount=()=>stations.filter(job).length;
 const packedGoods=()=>packed().filter(name=>goods.has(name));
 const saleValue=name=>extras[name].price+3;
 const worth=()=>packedGoods().reduce((total,name)=>total+saleValue(name)*farm.crate[name],0);
 function status(){
  const ready=readyCount(),busy=activeCount();
  if(ready)return ready+(ready===1?' batch':' batches')+' ready at the windmill';
  if(busy)return busy+' of 5 working · Ready tomorrow';
  return 'Windmill · Cheese, butter, flour, preserves & yarn'
 }
 // Reference the current bins each time. Selling the whole basket replaces farm.crate.
 // Pantry ingredients stay protected until the player takes them out.
 function stacks(key){
  if(key==='Milk'||key==='Wool'){
   const id=key==='Milk'?'cow':'sheep';
   const choices=key==='Milk'?['Milk','Jersey milk','Goat milk']:['Wool'];
   const grades=['','Silver ','Gold '].flatMap(g=>choices.map(name=>g+name))
    .filter(name=>name!==key).sort((a,b)=>extras[a].price-extras[b].price);
   return [[farm.pals[id],'count',key],...grades.map(name=>[farm.crate,name,name])]
  }
  const f=foodBins[key];
  if(f.bin===farm.goods)return soilCare.stacks(f.key);
  return [[f.bin||farm.crate,f.key,key]]
 }
 const count=key=>stacks(key).reduce((n,[bin,k])=>n+(bin[k]||0),0);
 function ingredients(s,r,n){
  let left=s.cost*n;const list=[];
  for(const [bin,k,name] of stacks(r.key)){
   const take=Math.min(bin[k]||0,left);
   if(take){list.push({bin,k,name,take});left-=take}
   if(!left)return list
  }
  return null
 }
 const here=()=>growing.hasMill()&&!room&&places.some(p=>p.kind==='mill'&&nearby(p));
 function open(){
  if(machinery.active)machinery.leave();
  if(here()&&!voyage)return book();
  goTo('mill')
 }
 function start(s,r,n){
  if(!here()||job(s)||!Number.isInteger(n)||n<1||n>limit(s))return;
  const list=ingredients(s,r,n);
  if(!list)return book('Check your bag for ingredients.');
  for(const {bin,k,take} of list)bin[k]-=take;
  const order={qty:n,due:farm.day+1};
  if(isGrain(s))mill.job={...order,id:r.id};
  else data.jobs[s.id]={...order,product:r.product};
  saveFarm();
  if(!canSave){
   for(const {bin,k,take} of list)bin[k]+=take;
   if(isGrain(s))mill.job=null;else delete data.jobs[s.id];
   return book('Couldn’t save. Your ingredients are still in your bag.')
  }
  husbandry.refreshMill();book('Started '+n+' × '+r.product+'. Collect after you sleep.')
 }
 function collect(which){
  if(!here())return;
  const orders=which.filter(done).map(s=>({s,j:job(s),name:current(s).product}));
  if(!orders.length)return;
  for(const {s,j,name} of orders){
   pack(name,j.qty);
   if(isGrain(s)){mill.milled+=j.qty;mill.job=null}
   else{data.made[s.id]=made(s)+j.qty;delete data.jobs[s.id]}
  }
  saveFarm();
  if(!canSave){
   for(const {s,j,name} of orders){
    farm.crate[name]-=j.qty;
    if(isGrain(s)){mill.milled-=j.qty;mill.job=j}
    else{data.made[s.id]-=j.qty;data.jobs[s.id]=j}
   }
   return book('Couldn’t save. Your order is waiting here.')
  }
  husbandry.refreshMill();
  book('Packed '+orders.map(o=>o.j.qty+' × '+o.name).join(' · '),true)
 }
 // Small animated illustrations of the working parts of each machine.
 function illustration(s){
  if(isGrain(s))return husbandry.millArt();
  const timber='#b56a3a',cream='#fff4cb',iron='#3e766f';
  const slats=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5" fill="#df994a"/>'+
   [1,2,3,4].map(i=>'<path stroke="#b56935" stroke-width="2" d="M'+(x+w*i/5)+' '+(y+2)+'v'+(h-4)+'"/>').join('')+
   [y+4,y+h-10].map(t=>'<rect x="'+(x-1)+'" y="'+t+'" width="'+(w+2)+'" height="6" rx="2" fill="'+iron+'"/>').join('');
  let parts='';
  if(s.id==='cheese'){
   parts='<path stroke="'+timber+'" stroke-width="9" d="M25 97V26h68v71"/>'+
    '<rect x="14" y="92" width="91" height="10" rx="3" fill="'+timber+'"/>'+
    '<g class="pressPart"><path stroke="'+iron+'" stroke-width="8" d="M58 10v48"/><rect x="36" y="7" width="44" height="7" rx="3" fill="#dd863e"/>'+
    '<rect x="34" y="49" width="48" height="8" rx="3" fill="#bf7530"/></g><rect x="17" y="20" width="83" height="12" rx="4" fill="#e69d53"/>'+
    '<path fill="#ffdc52" d="M37 57h42v17H37z"/>'+slats(32,63,52,29);
  }else if(s.id==='butter'){
   parts='<g class="dashPart"><path stroke="'+timber+'" stroke-width="8" d="M58 13v59"/><rect x="37" y="6" width="42" height="10" rx="5" fill="'+iron+'"/></g>'+
    '<path fill="'+cream+'" d="M32 49q-5-13 9-11 4-12 14-1 12-12 17 1 12-4 13 11Z"/>'+slats(28,46,60,53)+
    '<rect x="22" y="43" width="72" height="8" rx="4" fill="#efb96a"/><ellipse cx="58" cy="72" rx="15" ry="11" fill="'+cream+'"/><path stroke="#e9a014" stroke-width="5" d="M51 73h14"/>';
  }else if(s.id==='fruit'){
   parts='<path fill="#6d4c41" d="M29 73h58v29H29z"/><path fill="#ffac32" d="M45 101q-3-12 5-16l5 4 9-14q14 16 5 26Z"/>'+
    '<path fill="#d2773f" d="M18 42h80q-2 41-40 41T18 42Z"/><ellipse cx="58" cy="43" rx="40" ry="11" fill="#f5a450"/>'+
    '<ellipse cx="58" cy="44" rx="32" ry="7" fill="#b33249"/><path stroke="#9b5228" stroke-width="7" d="m67 46 21-32"/>'+
    '<path stroke="#ffd58d" stroke-width="4" d="M33 57q5 10 17 13"/><path class="steamPart" stroke="#fffef4" stroke-width="5" fill="none" d="M41 32q3-5-1-10t2-10M57 29q-5-4 0-9t-1-11"/>';
  }else{
   parts='<path stroke="'+timber+'" stroke-width="9" d="m23 99 26-48 26 48M16 86h85M94 88V48"/>'+
    '<g class="spinPart"><circle cx="49" cy="49" r="35" stroke-width="7" fill="#ffedb4" stroke="#a45d33"/>'+
    [0,45,90,135].map(a=>'<path d="M49 17v64" stroke="#b7773e" stroke-width="4" transform="rotate('+a+' 49 49)"/>').join('')+
    '<circle cx="49" cy="49" r="8" fill="'+iron+'"/><circle cx="49" cy="24" r="4" stroke="none" fill="#ed8443"/></g>'+
    '<path stroke="'+cream+'" stroke-width="3" d="M62 18 95 47M67 77l28-21"/><rect x="86" y="39" width="16" height="26" fill="#609ecc"/><path stroke="#fff" d="M88 45l12 4-12 2 12 5-12 3"/>';
  }
  return '<svg class="prodMachine" viewBox="0 0 116 115" aria-hidden="true" stroke="#673a22" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5"><ellipse cx="58" cy="102" rx="48" ry="6" stroke="none" fill="#785637" opacity=".19"/>'+parts+'</svg>'
 }
 function add(parent,tag,cls,html){
  const node=document.createElement(tag);node.className=cls;node.innerHTML=html;parent.append(node);return node
 }
 function button(parent,cls,html,fn){
  const b=add(parent,'button',cls,html);
  b.onclick=()=>{if(b.isConnected&&panel.open&&!b.disabled)fn()};return b
 }
 function say(msg){if(msg)add(content,'div','prodMessage',msg).setAttribute('role','status')}
 function book(msg='',justPacked=false){
  if(!here())return open();
  dialog('Farm production','mill','farmBook prodBook');
  const ready=readyCount(),active=activeCount();
  add(content,'div','prodIntro','<b>Windmill</b><span>'+active+' of 5 stations in use</span>');
  say(msg);
  if(ready)button(content,'grainBtn gold',icon('bag')+'Collect all · '+ready+(ready===1?' batch':' batches'),()=>collect(stations));
  else if(!msg)note('Choose a station and start a batch. All five can work while you sleep.');
  if(justPacked)townLink();
  const grid=add(content,'div','prodGrid','');
  for(const s of stations){
   const j=job(s),packed=done(s),r=j&&current(s);
   const can=recipes(s).some(r=>count(r.key)>=s.cost);
   const desc=j?j.qty+' × '+r.product:isGrain(s)?'Wheat → flour':s.id==='fruit'?'Fruit → preserves':s.cost+' '+s.input.toLowerCase()+' → '+s.product.toLowerCase();
   const state=packed?'Collect':j?'Tomorrow':can?'Make a batch':'See recipe';
   const card=button(grid,'prodStation'+(packed?' finished':j?' working':can?' stocked':''),'<div class="prodPic">'+illustration(s)+icon(j?r.icon:s.icon)+'</div>'+
     '<strong>'+s.name+'</strong><span>'+desc+'</span><b>'+state+'</b>',()=>packed?collect([s]):detail(s));
   card.style.setProperty('--tint',s.tint);card.dataset.station=s.id
  }
  const total=worth(),link=button(grid,'prodStation prodTown','<div class="prodPic">'+icon('basket')+'</div><strong>Harvest Market</strong><span>'+(total?total+' coins in goods':'Sell in town')+'</span><b>Walk there</b>',visitMarket);
  link.style.setProperty('--tint','#a7e6cb');
  if(foodCount('Flour')||foodCount('Sunflower oil'))option('cookpot','Go to the kitchen','Bake or cook with your milled ingredients',()=>homeTrip('stove'));
  option('sprout','Crop fields','Plant, check crops or buy land',fieldPanel)
 }
 function detail(s,r=null,n=1){
  if(!here())return open();
  const busy=job(s),list=recipes(s);
  dialog(s.name,s.icon,'farmBook prodBook');
  const heading=add(content,'div','prodRecipe',illustration(s)+'<div></div>');heading.style.setProperty('--tint',s.tint);
  const intro=heading.lastElementChild;
  if(busy){
   const order=current(s);
   intro.innerHTML='<strong>'+busy.qty+' × '+order.product+'</strong><p>'+(done(s)?'Ready to collect':dateOf(busy.due)+' at 7 AM')+'</p>';
   if(done(s))button(content,'grainBtn gold',icon('bag')+'Collect '+order.product,()=>collect([s]));
   else note('This batch will be ready after you sleep. You can use the other stations now.')
  }else if(!r&&list.length>1){
   intro.innerHTML='<strong>'+(isGrain(s)?'What shall we mill?':'Choose a flavour')+'</strong><p>Use one crop for each '+(isGrain(s)?'bag or bottle.':'jar of preserves.')+'</p>';
   const grid=add(content,'div','prodOptions','');
   for(const item of list.sort((a,b)=>Number(!!count(b.key))-Number(!!count(a.key)))){
    const qty=count(item.key),label=item.key==='Berries'?'Wild berries':item.key;
    const b=button(grid,'prodPick'+(qty?' stocked':''),icon(item.icon)+'<span>'+label+'<small>'+(isGrain(s)?item.product+' · ':'')+item.price+' coins</small></span><b>×'+qty+'</b>',()=>detail(s,item));
    b.setAttribute('aria-label',label+' to '+item.product+', '+qty+' available, '+item.price+' coins each')
   }
   note(isGrain(s)?'The grain mill makes flour or sunflower oil, one kind per night.':'Pick fruit in West Orchard, grow strawberries or gather wild berries in Cedar Woods.');
   if(isGrain(s))option('sprout','Clover Seeds','Buy wheat all year and sunflowers in summer',()=>goTo('seeds'));
   else option('apple','West Orchard','Plant trees or pick fruit',()=>goTo('orchard'))
  }else{
   r=r||list[0];
   const have=count(r.key),max=Math.min(limit(s),Math.floor(have/s.cost));
   const input=r.key==='Berries'?'Wild berries':r.key;
   intro.innerHTML='<strong>'+r.product+'</strong><p>'+s.cost+' × '+input+' per item</p><b>'+r.price+' coins each in town</b>';
   add(content,'div','prodFlow',icon(r.key==='Wool'?'wool':foodBins[r.key].icon)+'<span>'+input+'<small>'+have+' in bag</small></span>'+icon('next')+icon(r.icon)+'<span>'+r.product+'<small>'+(farm.crate[r.product]||0)+' in bag</small></span>');
   if(max){
    const picker=add(content,'div','prodStepper','');
    button(picker,'','−',()=>detail(s,r,n-1)).disabled=n===1;
    picker.firstChild.setAttribute('aria-label','Make one fewer');
    add(picker,'div','','<strong>Make '+n+'</strong><small>Worth '+(n*r.price)+' coins</small>');
    button(picker,'','+',()=>detail(s,r,n+1)).disabled=n>=max;
    picker.lastChild.setAttribute('aria-label','Make one more');
    const used=ingredients(s,r,n);
    note('Uses '+used.map(({name,take})=>take+' × '+(name==='Berries'?'Wild berries':name)).join(' + ')+'. Ready tomorrow at 7 AM.');
    button(content,'grainBtn',icon(r.icon)+(r.verb||s.verb)+' '+n+' × '+r.product,()=>start(s,r,n))
   }else{
    note('You need '+(s.cost-have)+' more '+(r.key==='Berries'?'wild berry':input.toLowerCase())+'.'+(pantryCount(r.key)?' Check your pantry.':''));
    if(pantryCount(r.key))option('chest',pantryOpen()?'Open pantry':'Place pantry chest','Take ingredients out before starting a batch',()=>homeTrip(pantryOpen()?'chest':'chestDesign'));
    if(['Milk','Wool'].includes(r.key))option('cow','My herd',r.key==='Milk'?'Milk a cow or goat':'Shear a sheep',()=>ranch.book());
    else if(isGrain(s)||r.key==='Strawberry')option('sprout','Clover Seeds','Buy seeds in town',()=>goTo('seeds'));
    else if(r.key==='Berries')option('berryWild','Cedar Woods','Look for wild berries',()=>findMaterial('berryWild'));
    else option('apple','West Orchard','Plant trees or pick fruit',()=>goTo('orchard'))
   }
   if(list.length>1)button(content,'prodBack','Choose another '+(isGrain(s)?'crop':'fruit'),()=>detail(s))
  }
  const progress=Math.min(6,made(s));
  const label=progress===6?'Large batches unlocked · 6 per night':'Collect 6 here to double batch size';
  const bar=add(content,'div','grainProgress','<span>'+label+'</span><b>'+progress+' / 6</b>');
  for(let i=0;i<6;i++)add(bar,'i',i<progress?'filled':'','');
  button(content,'prodBack','All stations',()=>book())
 }
 // Harvest Market pays the same price here, at the main counter and in Sell all.
 function townLink(){
  option('basket','Walk to Harvest Market',worth()+' coins in finished goods · Sell in town',visitMarket).classList.add('acresLink')
 }
 function visitMarket(){
  closePanel();if(voyage)endVoyage();
  if(room?.id==='produce')return counter();
  if(room)leaveRoom();
  travel({...doors.produce,homeTask:{production:true}},true)
 }
 function sell(name,all=false){
  if(room?.id!=='produce')return;
  const lines=packedGoods().filter(k=>!name||name===k).map(k=>[k,all?farm.crate[k]:1]);
  if(!lines.length)return;
  let total=0;
  for(const [key,n] of lines){
   farm.crate[key]-=n;total+=saleValue(key)*n
  }
  farm.coins+=total;saveFarm();
  if(!canSave){
   farm.coins-=total;
   for(const [key,n] of lines)pack(key,n);
   return counter('Couldn’t save. You still have your goods.')
  }
  counter('Earned '+total+' coins!')
 }
 function counter(msg=''){
  if(room?.id!=='produce')return visitMarket();
  dialog('Farm goods','basket','farmBook prodBook');
  const total=worth();
  add(content,'div','prodIntro','<b>Harvest Market</b><span>'+farm.coins+' coins</span>');say(msg);
  deliveries.customerLinks('produce');
  if(total){
   button(content,'grainBtn gold',icon('coin')+'Sell finished goods · '+total+' coins',()=>sell(null,true));
   note('Keep your raw ingredients, meals, fish and other treasures.');
   for(const k of packedGoods()){
    const n=farm.crate[k],price=saleValue(k);
    const row=add(content,'div','prodLine',icon(extras[k].icon)+'<span>'+k+' × '+n+'<small>'+price+' coins each</small></span>');
    button(row,'prodBack','Sell 1',()=>sell(k)).setAttribute('aria-label','Sell 1 '+k);
    if(n>1)button(row,'prodBack','All '+n,()=>sell(k,true)).setAttribute('aria-label','Sell '+n+' '+k)
   }
  }else note('Bring cheese, butter, flour, preserves, yarn or sunflower oil from the windmill.');
  option('mill','Farm production',status(),open);
  option('basket','Harvest Market','Sell raw goods or your whole basket',()=>marketPanel())
 }
 function marketLink(){
  if(worth())option('cheese','Farm goods',worth()+' coins · Sell only finished goods',counter).classList.add('acresLink');
  else if(activeCount()||stations.some(s=>recipes(s).some(r=>count(r.key)>=s.cost)))
   option('mill','Farm production',readyCount()?status():'Process ingredients before selling',open)
 }
 // Bake these samples into the market counter and the windmill's outdoor table.
 function display(parent,atMill=false){
  const g=atMill?group(parent,.038,.529,0):group(parent,0,1.058,-1.299);
  if(atMill)g.scale.setScalar(.525);
  box(g,0xa65b2f,-.081,.048,0,1.988,.096,.69);
  box(g,0xffdf98,-.081,.109,0,1.91,.036,.62);
  const amber=0xffad23;
  for(const [x,c] of [[-.866,0x9d294b],[-.59,0xe84d32]]){
   tube(g,c,x,.308,0,.122,.126,.352);
   tube(g,0xffefba,x,.307,0,.131,.131,.136);
   tube(g,0xd0392f,x,.514,0,.132,.148,.072);
   oval(g,c,x,.31,.13,.101,.101,.033)
  }
  for(let i=0;i<2;i++){
   tube(g,amber,-.138,.201+i*.166,0,.284,.284,.152);
   tube(g,0xffdb4d,-.138,.276+i*.166,0,.257,.269,.025)
  }
  box(g,0xfff18f,.292,.197,.041,.287,.152,.45);
  for(const [x,y,z,c] of [[.57,.272,.11,0x65b8c1],[.718,.278,-.14,0xd77161],[.691,.494,0,0x739cd7]]){
   oval(g,c,x,y,z,.303,.282,.291);
   for(let i=-1;i<=1;i++)oval(g,0xffefd5,x+.036*i,y,z,.029,.287,.297).rotation.z=-.526
  }
 }
 return {book,open,stacks,activeCount,readyCount,status,marketLink,display,counter}
})();
