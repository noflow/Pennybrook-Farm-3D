'use strict';
const homemade=(()=>{
 const {read,change}=life,{page,trail}=living;
 const outfits=[['Daffodil raincoat',3,1,1],['Berry festival dress',2,5,2],['Copper trail boots',0,3,3],['Midnight winter jacket',5,6,1],['Starlight costume',2,4,2]];
 const station=()=>ownWorld.go('dairy');
 const snack=id=>{
  const p=farm.pals[id];
  if(p.snack!=null)return p.snack;
  const parent=p.parents?.find(k=>farm.pals[k]?.snack!=null);
  return parent?farm.pals[parent].snack:[0,2,7,3][([...id].reduce((s,c)=>s+c.charCodeAt(0),0)+id.length)%4]
 };
 function taste(id,back){
  const p=farm.pals[id],i=snack(id),m=steward.nature(id);
  const age=ranch.adult(id)?'Grown':p.born===farm.day?'Newborn':p.grown===farm.day+1?'Almost grown':'Little one';
  const dislike={Gentle:'loud bells',Curious:'closed gates',Playful:'standing still',Shy:'crowds'}[m];
  option(seeds[i].icon,p.treat===farm.day?'A happy '+p.name:'Offer '+seeds[i].name.toLowerCase(),
   age+' · '+m+' · Loves '+seeds[i].name.toLowerCase()+', dislikes '+dislike+' · '+farm.goods[i]+' in bag',()=>change(()=>{
    if(!farm.goods[i]||p.treat===farm.day)return false;
    farm.goods[i]--;p.snack=i;p.treat=farm.day;p.bond=Math.min(10,p.bond+1)
   },()=>back('A favourite treat! Half a heart.'),back),!farm.goods[i]||p.treat===farm.day)
 }
 function merchant(msg=''){
  page('Jun’s travelling cart','bag',brook.outings,msg);
  note('“You’ll see my striped cart every third day and on fair days.”');
  if(!brook.arrival())return;
  life.refund(merchant);
  const n=seasonIndex();
  function buy(ic,name,key,price,tip){
   const owned=read().buys?.[key];
   option(ic,name,owned?'✓ Yours':tip+' · '+price+' coins',()=>change(d=>{
    if(owned||d.buys?.[key]||farm.coins<price||!brook.arrival())return false;
    farm.coins-=price;(d.buys??={})[key]=true;
    if(key==='seed')seedKeepers.seedsBack(0);
    if(key==='chair')craft.made.chair=true
   },()=>{
    const q=seedKeepers.packet(0);
    life.bought(name,price,()=>!!read().buys?.[key]&&(key==='seed'?seedKeepers.packet(0)===q:key==='chair'?false:key==='box'?!read().opened:read().worn!==key),()=>{
     delete read().buys[key];if(key==='seed')farm.heirlooms.pouch[0]--
    });
    merchant(name+' is yours!')
   },merchant),!!owned||farm.coins<price)
  }
  if(chapter()>=2)buy('carrot','Moon carrot','seed',4,'One rare packet');
  buy('hat',outfits[n][0],'look'+n,8,'Keep in your wardrobe');
  if(chapter()>=7&&!craft.made.chair)buy('chair','Cedar chair','chair',12,'For your house or garden');
  buy('diamond','Rattling tin','box',6,'Something shiny inside');
  if(read().buys?.box&&!read().opened)option('chest','Open tin','Take a peek',()=>change(d=>{
   if(d.opened)return false;d.opened=true;(d.buys??={}).look4=true
  },()=>merchant('A Starlight costume!'),merchant));
  option('hat','My wardrobe','Try on your collection',wardrobe)
 }
 function wardrobe(msg=''){
  page('Seasonal wardrobe','hat',seasonsBook.home,msg);
  outfits.forEach(([name,shirt,cut,shoes],i)=>{
   const key='look'+i;
   if(read().buys?.[key])option('hat',name,'Wear this outfit',()=>change(d=>{
    d.worn=key;Object.assign(farm.look,{shirt,cut,shoes:shoes%bootColors.length});delete farm.look.print
   },()=>{changeLook();wardrobe('Wearing '+name)},wardrobe))
  });
  if(brook.arrival())option('bag','Visit Jun','See the new collection',()=>ownWorld.go('jun'));
  else note('Jun brings a new outfit each season. Find the cart every third day or on a fair day.');
  option('hat','All outfits','Choose your own colours',()=>dressPanel())
 }
 const goods=['Cheese','Jam','Bread','Mango','Pineapple'];
 goods.forEach((name,i)=>extras[name]??={price:[33,32,32,28,29][i],icon:['cheese','berry','wheat','apple','sunflower'][i]});
 function produceList(){
  return [...goods.map((name,i)=>[name,extras[name].icon,farm.crate,name,extras[name].price+3]),...seeds.map((s,i)=>[s.name,s.icon,farm.goods,i,silos.price(i)])]
 }
 const shelf=()=>read().shelf||[];
 const sold=()=>read().customerDay===farm.day?read().sold:0;
 function transfer(j,item,before,buyer){
  if(before>=3||sold()!==before||shelf()[j]!==item)return false;
  const d=life.data();d.shelf.splice(j,1);farm.coins+=item.p;d.customerDay=farm.day;d.sold=before+1;
  const l=living.data();l.customers=(l.customers||0)+1;
  (d.purchases??={})[buyer]={day:farm.day,name:produceList()[item.i][0]};
  return true
 }
 function shop(msg=''){
  page('My farm shop','basket',brook.outings,msg);
  note('Shelf '+shelf().length+'/3 · '+sold()+'/3 customers served today · '+farm.coins+' coins');
  highStreet.link();
  for(const [j,item] of shelf().entries()){
   const [name,ic]=produceList()[item.i];
   option(ic,name+' · '+item.p+' coins','Serve, change price or take back',()=>price(item.i,j))
  }
  const tile=simpleUI.grid();
  tile('shelf','Stock shelf',()=>stock());
  tile('wheat','Make goods',()=>make());
  tile('sun','Greenhouse',()=>glass());
  tile('star','Reputation',()=>farmPride.home(),farmPride.banner());
  tile('basket','Market stall',()=>townLife.square());
  tile('home','Roadside stand',()=>patchwork.stand())
 }
 function stock(){
  page('Stock a shelf','shelf',shop);
  if(shelf().length>=3)return note('Serve a customer or take an item back first.');
  const tile=simpleUI.grid();
  let shown=0;
  produceList().forEach(([name,ic,obj,key],i)=>{
   if(obj[key]>0){tile(ic,name,()=>price(i),obj[key]+' in bag');shown++}
  });
  if(!shown)note('Pick a crop or make something for your shop.');
  option('wheat','Make goods','Cheese, jam or bread',()=>make())
 }
 function price(i,j=-1,msg=''){
  const [name,ic,obj,key,base]=produceList()[i],item=shelf()[j],buyer=(farm.day+sold())%5,budget=base+(farm.day+i+buyer)%6;
  page(name,ic,shop,msg);
  if(item){
   if(highStreet.open())highStreet.link();
   else if(sold()<3)option('talk','Serve '+villagers[buyer].name,'Budget '+budget+' coins · Price '+item.p,()=>{
    if(item.p>budget)return price(i,j,'“That’s a bit too much. Try a lower price.”');
    const before=sold();
    trail({title:'A happy customer',art:ic,back:shop,steps:[[-2,0,'Pack '+name,'Ready to hand over.'],[2,0,'Serve','Thank you! +'+item.p+' coins']],
     build(a){a.object(-2,0,townLife.awning);living.person(a,buyer,2,0)},
     record:(_,n)=>{if(n===2){
      return transfer(j,item,before,buyer)
     }},finish:()=>shop('Sold to '+villagers[buyer].name+'!')})
   });
   else note('Tomorrow brings three more shoppers.');
   option('bag','Take it back','Return to your bag',()=>change(d=>{
    if(shelf()[j]!==item)return false;
    d.shelf.splice(j,1);obj[key]=(obj[key]||0)+1
   },shop,shop))
  }
  note('Choose a price. Today’s market pays '+base+' coins.');
  const tile=simpleUI.grid();
  for(const p of [base,base+2,base+5])tile('coin',p+' coins',()=>change(d=>{
   if(item){if(shelf()[j]!==item)return false;item.p=p}
   else{if(!obj[key]||shelf().length>=3)return false;obj[key]--;(d.shelf??=[]).push({i,p})}
  },()=>shop(name+' on the shelf!'),shop))
 }
 function recipes(){
  const fruit=orchardKinds.map(([name])=>name).find(name=>farm.crate[name]>0);
  return [
   ['Cheese','cheese','1 milk',()=>farm.pals.cow.count>0,()=>farm.pals.cow.count--,'Pour milk','Press cheese'],
   ['Jam','berry','1 orchard fruit or strawberry',()=>!!fruit||farm.goods[4]>0,()=>fruit?farm.crate[fruit]--:farm.goods[4]--,'Crush fruit','Fill jar'],
   ['Bread','wheat','1 wheat',()=>farm.goods[7]>0,()=>farm.goods[7]--,'Mill flour','Bake loaf']
  ]
 }
 function make(msg=''){
  page('Farm kitchen','cookpot',shop,msg);
  for(const [i,[name,ic,cost,ok,use,first,last]] of recipes().entries()){
   option(ic,name,cost+' · '+(farm.crate[name]||0)+' made and in bag',()=>{
    trail({title:name,art:ic,back:make,steps:[[-2,0,first,'One step left.'],[2,0,last,name+' in your bag!']],
     build(a){
      a.object(-2,0,g=>{box(g,timber,0,.61,0,1.88,1.24,1);tube(g,cream,0,1.45,0,.55,.39,.54);tube(g,[0xfff7e1,0xcf3563,0xffc850][i],0,1.71,0,.46,.46,.07)});
      a.object(2,0,g=>{box(g,0x315269,0,.75,0,1.58,1.5,1.41);box(g,0xff9352,0,.71,.72,1,.53,.08);tube(g,ink,.46,1.79,0,.22,.22,1.1)})
     },
     record:(_,n)=>{if(n===2){
      if(!ok())return false;use();pack(name);const d=life.data();d.meals=(d.meals||0)+1
     }},finish:()=>make('Made '+name+'! Sell it or enter the fair.')})
   },!ok())
  }
  option('shelf','Stock my shop','Choose a price',stock);
  option('sprout','Grow ingredients','Visit your garden',()=>growing.garden())
 }
 function glass(msg=''){
  page('Tropical benches','sun',shop,msg);
  if(!underGlass.cap()){
   if(chapter()<5)return option('hen','Raise a hen first','Open the greenhouse after gathering eggs',()=>growing.path());
   option('build','Build a greenhouse','Open the original greenhouse first',()=>underGlass.house());return
  }
  option('boot','Walk the tropical aisle','Tend the beds in person',aisle);
  const d=read(),grid=document.createElement('div');grid.className='lifeBays';content.append(grid);
  note('Tap an empty square to plant. Each watered night adds one leaf. Pick after three.');
  for(let i=0;i<8;i++){
   const plant=d.bays?.[i],b=document.createElement('button');grid.append(b);
   b.innerHTML=icon(plant?plant.id?'sunflower':'apple':'sprout')+(plant?['Mango','Pineapple'][plant.id]+' '+plant.age+'/3':'+');
   b.onclick=()=>bay(i)
  }
  if(!d.pipes)option('drop','Connect sprinklers','15 coins · Waters each morning',()=>change(d=>{
   if(d.pipes||farm.coins<15)return false;farm.coins-=15;d.pipes=true
  },glass,glass),farm.coins<15);
  else note('Sprinklers on · All benches watered.');
  option('boot','Walk inside','Visit the original greenhouse',()=>underGlass.visit())
 }
 function aisle(){
  fieldTrip.launch({title:'Tropical aisle',art:'sun',back:glass,start:[0,4.56],depth:8,width:.83,
   build:a=>underGlass.indoor(a,4),setup(a){
    a.view={up:5.49,away:6.49,look:.936};
    if(!read().pipes)a.animate=()=>{};
    a.blocked=p=>p.z< -6.62||p.z>4.63;
    a.labelText=()=> 'Mango & pineapple';a.clue=()=> 'Choose a bench';
    for(let i=0;i<8;i++){
     const plant=read().bays?.[i],x=i%2?1.91:-1.91,z=1.78-Math.floor(i/2)*2.53;
     a.object(x,z,g=>{
      box(g,timber,0,.25,0,1.69,.51,1.66);box(g,0x64351d,0,.55,0,1.53,.12,1.49);
      if(!plant){for(let j=0;j<2;j++)box(g,cream,0,.67,0,j?.56:.13,.08,j?.13:.56);return}
      const h=.86+plant.age*.29;
      tube(g,plant.id?0x617e39:0x955231,0,h*.5,0,.06,.119,h);
      for(let j=0;j<5+plant.age;j++){
       const u=j*2.4,leaf=oval(g,j%2?0x469553:0x76bd3a,.29*Math.sin(u),h,.29*Math.cos(u),.24,.095,.8);
       leaf.rotation.order='YXZ';leaf.rotation.y=u;leaf.rotation.x=plant.id?-.8:-.18
      }
      if(plant.age>1){
       if(plant.id)oval(g,plant.age===3?0xf4b92e:0xa5bf33,0,h-.3,0,.58,.76,.57);
       else for(const s of [-1,1])oval(g,plant.age===3?0xff9543:0xaccc46,s*.32,h-.23,.19,.27,.39,.29)
      }
     });
     const job=!plant?'Plant':plant.age===3?'Pick fruit':plant.water===farm.day||read().pipes?'Move':'Water';
     a.point(x,z,job,()=>bay(i),{name:'bench '+(i+1),approach:{x:Math.sign(x)*.69,z},hint:'Bench '+(i+1)})
    }
   }})
 }
 function bay(i){
  const b=read().bays?.[i];
  page('Bench '+(i+1),'sprout',glass);
  if(!b)for(const [j,name] of ['Mango','Pineapple'].entries())option(j?'sunflower':'apple','Plant '+name,'5 coins · Water included today',()=>change(d=>{
   if(farm.coins<5||d.bays?.[i])return false;farm.coins-=5;(d.bays??={})[i]={id:j,age:0,water:farm.day}
  },glass,glass),farm.coins<5);
  else if(b.age===3)option('basket','Pick fruit','Move to bag',()=>change(d=>{
   if(d.bays[i]!==b)return false;pack(goods[3+b.id]);delete d.bays[i]
  },glass,glass));
  else if(!read().pipes&&b.water!==farm.day)option('can','Water','Use the greenhouse tap',()=>change(()=>{b.water=farm.day},glass,glass));
  else note('Watered today!');
  if(b){const tile=simpleUI.grid();for(let j=0;j<8;j++)if(!read().bays[j])tile('boot','Move to '+(j+1),()=>change(d=>{
   if(d.bays[j]||d.bays[i]!==b)return false;d.bays[j]=b;delete d.bays[i]
  },glass,glass))}
 }
 function dawn(){
  for(const b of Object.values(read().bays||{}))if(read().pipes||b.water===farm.day-1)b.age=Math.min(3,b.age+1)
 }
 return {shelf,sold,transfer,produceList,price,taste,merchant,wardrobe,shop,make,glass,dawn,station}
})();
