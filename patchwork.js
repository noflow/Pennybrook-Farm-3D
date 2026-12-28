'use strict';
// A separate garden grid keeps the original bed IDs, crop rotation and machine jobs stable.
const patchwork=(()=>{
 const {get,data,change,page,menu,register,layer,point}=ownWorld;
 const cross=[
  ['Sunset carrot',0,1,0,0xf95785,17],
  ['Honey corn',2,7,2,0xffc22d,29],
  ['Berry star',4,9,9,0xb55bee,31],
  ['Moon daisy',3,7,9,0x77d7ff,19]
 ];
 const plants=()=>get().plants||{};
 const seedsLeft=i=>get().hybrids?.[i]||0;
 const cells=()=>get().cells||[];
 const harvested=()=>get().picked||{};
 const ready=b=>b&&b.growth>=3;
 function book(msg=''){
  page('Patchwork garden','sprout',menu,msg);
  if(chapter()<2)return option('sprout','Open six beds','Grow your first garden',()=>growing.path());
  option('dirt','Shape beds',cells().length+' / 16 spaces · Tap to change',()=>shapeBeds());
  option('flower','Cross seeds','Mix two packets for two special seeds',()=>breed());
  option('can','Tend the patch','Three watered nights to grow',()=>ownWorld.go('patch'));
  option('hat','Make a scarecrow',get().crow?'Change its clothes':'Use 2 wood and a spare shirt',()=>dress());
  option('basket','Roadside stand',get().stall?'Set out produce':'Build with 4 wood',()=>stand());
  if(farm.land)option('apple','Graft fruit','Visit any mature tree',()=>orchardPanel())
 }
 function squares(fn){
  const g=document.createElement('div');g.className='ownGrid';content.append(g);
  for(let i=0;i<16;i++){
   const b=document.createElement('button');b.type='button';g.append(b);fn(b,i)
  }
 }
 function shapeBeds(msg='',draft=cells().slice()){
  page('Shape beds','dirt',book,msg);
  note('Tap grass to dig a bed. Tap again to put grass back. Growing plants stay put.');
  squares((b,i)=>{
   const on=draft.includes(i);
   b.innerHTML=icon(plants()[i]?'sprout':on?'dirt':'flower');
   b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'Bed ':'Grass ')+(i+1));
   b.disabled=!!plants()[i];
   b.onclick=()=>shapeBeds('',on?draft.filter(k=>k!==i):[...draft,i])
  });
  option('build','Save shape',draft.length+' garden beds',()=>change(d=>d.cells=draft.slice().sort((a,b)=>a-b),()=>book('Your beds are ready.'),m=>shapeBeds(m,draft)))
 }
 function breed(msg=''){
  page('Cross seeds','flower',book,msg);
  note('Use one seed of each kind. You get two packets for your special garden.');
  cross.forEach(([name,a,b,k],i)=>{
   const stock=farm.stock[a]&&farm.stock[b];
   option(seeds[k].icon,name+' × '+seedsLeft(i),seeds[a].name+' ('+farm.stock[a]+') + '+seeds[b].name+' ('+farm.stock[b]+')',()=>{
    if(!(farm.stock[a]>0&&farm.stock[b]>0))return;
    change(d=>{farm.stock[a]--;farm.stock[b]--;(d.hybrids??={})[i]=seedsLeft(i)+2},()=>breed('Two '+name+' seeds!'),breed)
   },!stock)
  });
  option('sprout','Clover Seeds','Look for missing seeds',()=>goTo('seeds'))
 }
 function patch(msg=''){
  page('Tend the patch','can',book,msg);
  if(!cells().length)return option('dirt','Shape beds','Make your first row',()=>shapeBeds());
  note('Tap + to plant. Tap a drop to water and a basket to pick. '+farm.water+' pours left.');
  squares((btn,i)=>{
   const b=plants()[i],empty=!cells().includes(i);
   const ic=empty?'flower':!b?'sprout':ready(b)?'basket':b.wet?'sun':'drop';
   btn.disabled=empty;btn.innerHTML=!b&&!empty?'+':icon(ic);
   btn.setAttribute('aria-label',(empty?'Grass':!b?'Plant':ready(b)?'Pick':b.wet?'Check':'Water')+' '+(i+1));
   btn.onclick=()=>tend(i)
  });
  if(!farm.water)option('can','Fill the can','Walk to the river',()=>goTo('water'));
  option('basket','Roadside stand','Sell what you grow',()=>stand())
 }
 function tend(i){
  if(!cells().includes(i))return;
  const b=plants()[i];
  if(!b){
   page('Bed '+(i+1),'sprout',()=>patch());
   cross.forEach(([name,,,k],h)=>option(seeds[k].icon,'Plant '+name,seedsLeft(h)+' seeds',()=>{
    if(!seedsLeft(h)||plants()[i])return;
    change(d=>{d.hybrids[h]--;(d.plants??={})[i]={h,growth:0,wet:rains(farm.day)}},()=>patch('Seed planted!'),patch)
   },!seedsLeft(h)));
   option('flower','Cross seeds','Make more',()=>breed());return
  }
  const name=cross[b.h][0];
  if(ready(b))return change(d=>{
   if(plants()[i]!==b)return false;
   (d.picked??={})[b.h]=(harvested()[b.h]||0)+1;delete d.plants[i]
  },()=>patch(name+' picked for the stand!'),patch);
  if(b.wet||!farm.water)return patch(name+' · '+b.growth+' / 3 nights · '+(b.wet?'Watered':'Refill at the river'));
  change(()=>{farm.water--;b.wet=true},()=>patch(name+' watered!'),patch)
 }
 function dress(msg=''){
  page('Scarecrow','hat',book,msg);
  note('Choose an old shirt and hat. '+(get().crow?'Change for free.':'The posts need 2 wood.')+' Birds leave a spare seed every third morning.');
  ['Berry bonnet','Lagoon cap','Sun hat'].forEach((name,i)=>option('hat',name,['Pink stripes','Green checks','Gold buttons'][i],()=>change(d=>{
   if(!d.crow&&!paySupplies({wood:2}))return false;
   d.crow=i+1
  },()=>book('Your scarecrow guards the patch!'),dress),!get().crow&&owned('wood')<2))
 }
 const stock=()=>get().box;
 function stand(msg=''){
  page('Roadside stand','basket',book,msg);
  const d=get();
  if(!d.stall)return option('wood','Build stand','4 wood · You have '+owned('wood'),()=>change(d=>{
   if(d.stall||!paySupplies({wood:4}))return false;
   d.stall=true
  },()=>stand('Your shop is open!'),stand),owned('wood')<4);
  if(d.receipt)note(d.receipt);
  if(stock()){
   const {h,i,label,price}=stock();
   note(label+' · '+price+' coins · A neighbour will buy it by tomorrow morning.');
   return option('bag','Take it back','Return this item',()=>change(d=>{
    if(h!=null)d.picked[h]++;else farm.goods[i]++;
    delete d.box
   },()=>stand(),stand))
  }
  note('Set out one item for tomorrow. You can take it back until bedtime.');
  function offer(art,label,price,bin,k,h){
   if(!bin[k])return;
   option(art,label+' · '+price+' coins','Set out one of '+bin[k],()=>change(d=>{
    if(stock()||!bin[k])return false;
    bin[k]--;d.box={label,price,i:k,h}
   },()=>stand(),stand))
  }
  cross.forEach(([name,,,k,,price],h)=>offer(seeds[k].icon,name,price,harvested(),h,h));
  seeds.forEach((s,i)=>offer(s.icon,s.name,silos.price(i),farm.goods,i))
 }
 function dawn(){
  const d=get();
  for(const b of Object.values(plants())){
   if(b.wet&&b.growth<3)b.growth++;
   b.wet=rains(farm.day)
  }
  if(d.crow&&farm.day%3===0)farm.stock[0]++;
  if(d.box){
   farm.coins+=d.box.price;
   d.receipt=living.name(farm.day%5)+' bought '+d.box.label+' for '+d.box.price+' coins.';
   if(d.box.h==null&&chapter()===2&&farm.harvest>0)farm.beginning.sold=true;
   delete d.box
  }
 }
 function graft(i,msg=''){
  const a=farm.orchard[i];if(!a||a.age<4)return;
  page('Graft a branch','apple',()=>orchardChoices(i),msg);
  note('Use one fruit from your crate. The next harvest adds one fruit of that kind.');
  orchardKinds.forEach(([name],j)=>{
   if(a.id===j)return;
   option('apple',name,a.graft===j?'✓ Grafted':(farm.crate[name]||0)+' in your crate',()=>change(()=>{
    if(!farm.crate[name])return false;
    farm.crate[name]--;a.graft=j
   },()=>{refreshOrchard();graft(i,name+' branch added!')},m=>graft(i,m)),!farm.crate[name]||a.graft===j)
  })
 }
 function bonus(a){
  if(orchardKinds[a.graft]){
   const name=orchardKinds[a.graft][0];pack(name,1);return ' +1 '+name
  }
  return ''
 }
 ownWorld.builders.push(()=>{
  const garden=rectAt(-26,12.32,3.19,3.06),shop=rectAt(4,8.32,1.65,1.24);
  const [px,pz]=freeSite(garden)?[-26,15]:[-10,26];
  const [sx,sz]=freeSite(shop)?[4,9]:[3,21];
  if(px===-26)extraSites.push({box:garden,active:()=>chapter()>=2});
  if(sx===4)extraSites.push({box:shop,active:()=>chapter()>=2});
  point('patch','Special garden','can',px,pz,()=>patch(),()=>chapter()>=2);
  point('stand','Roadside stand','basket',sx,sz,()=>stand(),()=>get().stall);
  layer(px,pz,()=>chapter()<2?'':JSON.stringify([cells(),plants(),get().crow]),g=>{
   box(g,timber,0,.52,0,.11,1.09,.12);box(g,honey,0,1,0,.97,.39,.14);
   for(const i of cells()){
    const b=plants()[i],x=(i%4-1.5)*1.27,z=-1.39-Math.floor(i/4)*1.27;
    const bed=group(g,x,0,z);box(bed,0xcc9149,0,.088,0,1.25,.15,1.24);box(bed,b?.wet?0x583422:0x976440,0,.143,0,1.13,.067,1.12);
    if(!b)continue;
    const [,,,k,c]=cross[b.h];
    if(k===9&&ready(b)){for(const s of [-1,1])living.flower(bed,s*.23,0,c,.86)}
    else crop(bed,k===9?0:k,ready(b)?seeds[k].days:b.growth,c)
   }
   if(get().crow){
    const m=group(g,2.21,0,-.48),c=[0,0xe45a7c,0x1b9e82,0xe79924][get().crow];
    box(m,timber,0,.85,0,.143,1.7,.13);box(m,timber,0,1.33,0,1.76,.12,.129);
    box(m,c,0,1.28,0,1.45,.26,.34);box(m,c,0,1.038,0,.64,.774,.36);
    for(let j=0;j<3;j++)box(m,cream,0,.84+j*.197,.186,.634,.062,.033);
    oval(m,0xffc485,0,1.766,0,.62,.67,.62);for(const s of [-1,1])oval(m,ink,s*.128,1.797,.277,.071);
    tube(m,honey,0,2,0,.48,.5,.078);tube(m,c,0,2.137,0,.208,.303,.24)
   }
  });
  layer(sx,sz,()=>get().stall?(stock()?2:1):0,(g,n)=>{
   const m=group(g,0,0,-.73);townLife.awning(m);if(n===2)box(m,0x257565,0,.678,.751,1.07,.448,.069)
  })
 });
 register('sprout','Patchwork garden','Shape beds, graft fruit and sell',book);
 return {book,dawn,graft,bonus,stand}
})();
