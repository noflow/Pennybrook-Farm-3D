'use strict';
const industry=(()=>{
 const {h,back,lock}=horizon,{pay,head}=estate;
 const d=h.industry??={rows:[],crates:[],shops:{},bins:{},brand:'',trade:0};
 const xRow=i=>26+10*i;
 const fruit=i=>orchardKinds[i][0],pollinated=()=>hiveSpots.length>0||d.bees;
 const free=()=>{const a=machinery.zone;return !a||!(a.utility||a.trip||a.job||a.operator||a.transfer||a.unloading)};
 const drive=(k,buyer)=>farmroutes.start(k,farmworks.field(),buyer);
 function orchard(msg='',id=0){
  const ready=d.rows.filter(t=>t.due<=farm.day).length;
  head('Fruit farms','apple',ready+' ripe rows · '+d.crates.length+' crates · '+(pollinated()?'Bees working':'No bees'),msg);
  if(d.crates.length){
   const crate=d.crates[0],label=crate.n+' '+fruit(crate.id);
   option('wagon','Truck to the mill',label+' · Earn 18 coins unloading',()=>drive('crate',crate),!free()||!farm.machinery.tractor);
   pay('apple','Unpack '+label,0,'Put fruit in your farm bag',()=>{d.crates.shift();pack(fruit(crate.id),crate.n)},orchard)
  }
  if(d.rows.length){
   farmworks.tabs(d.rows.map((t,i)=>[(i+1)+' '+fruit(t.id)+(t.due<=farm.day?' •':''),()=>orchard('',i),id===i]));
   const t=d.rows[id],go=m=>orchard(m,id),ripe=t.due<=farm.day;
   const name=fruit(t.id);
   note(name+' · '+(ripe?'Ready now':t.due-farm.day===1?'Blossoms · Tomorrow':'Growing · '+(t.due-farm.day)+' nights')+' · '+yieldOf(t)+' fruit by hand');
   if(ripe){
    pay('apple','Pick by hand',0,'Add '+yieldOf(t)+' to the farm bag',()=>pick(id,false),go);
    if(d.picker)option('tractor','Drive fruit harvester','Follow the row and fill a crate · +2 fruit',()=>drive('picker',id),!free())
   }else{
    pay('axe','Prune row',0,'Trim shoots for 2 extra fruit',()=>{t.pruned=true},go,t.pruned?'Pruned this cycle':'');
    pay('compost','Fertilise row',0,'1 compost for 2 extra fruit',()=>{farm.soil.compost--;t.fed=true},go,t.fed?'Fed this cycle':!farm.soil.compost?'Needs compost':'')
   }
  }
  if(!d.picker)pay('tractor','Buy orchard harvester',315,'Pick by driving down a row',()=>{d.picker=true},orchard,!farm.machinery.tractor?'Buy a tractor first':'');
  if(!pollinated())pay('bee','Rent a permanent hive',85,'Pollination adds 2 fruit per row. Farm hives work too.',()=>{d.bees=true},orchard);
  if(d.rows.length<6){
   note('Plant row '+(d.rows.length+1)+' of 6 · Fruit every three nights');
   orchardKinds.forEach(([name],i)=>pay('apple','Plant '+name,92+d.rows.length*28,'Four trees at Riverbend',()=>{
    d.rows.push({id:i,due:farm.day+3});horizon.add(4)
   },m=>{orchard(m,d.rows.length-1)},lock(2)))
  }
  option('build','Juice, jam & cider','Visit the fruit press',()=>shop(2));
  option('atlas','Visit fruit farms','Follow the GPS',()=>county.visit(9),!free());back()
 }
 const yieldOf=t=>4+(t.pruned?2:0)+(t.fed?2:0)+(pollinated()?2:0);
 function pick(i,tractor){
  const t=d.rows[i];if(t.due>farm.day)return 'This row is still growing';
  const n=yieldOf(t)+(tractor?2:0);
  if(tractor)d.crates.push({id:t.id,n});else pack(fruit(t.id),n);
  h.fruit=(h.fruit||0)+n;horizon.add(6);t.due=farm.day+3;t.pruned=t.fed=false;
  return (tractor?'Crated ':'Picked ')+n+' '+fruit(t.id)
 }
 // Recipes use crop IDs, graded milk, the orchard inventory or an intermediate from the line.
 const sites=[
  ['Flour mill',-39,180,0xce803f,'wheat',[[7,2,'Flour',2,29]]],
  ['Bakery',-22,260,0xba5040,'wheat',[['Flour',2,'Bread',3,32]]],
  ['Fruit press',-5,205,0xb13952,'apple',[['Fruit',3,'Juice',2,29],['Fruit',4,'Jam',3,32],['Apple',4,'Sweet cider',3,35]]],
  ['Creamery',25,245,0x58a59d,'milk',[['Milk',2,'Cheese',2,48],['Milk',2,'Butter',3,34]]],
  ['Sugar refinery',41,290,0x488bb1,'beets',[[16,2,'Sugar',3,42],[19,2,'Sugar',4,39]]],
  ['Textile mill',57,320,0x8067b6,'cotton',[[18,2,'Fabric',3,51]]],
  ['Tailor',73,380,0x447a71,'hat',[['Fabric',3,'Shirt',4,62]]]
 ];
 const input=k=>typeof k==='number'?seeds[k].name:k;
 const stock=k=>typeof k==='number'?soilCare.count(k):k==='Milk'?farm.pals.cow.count+ranch.substitutes(k):k==='Apple'?farm.crate.Apple||0:k==='Fruit'?orchardKinds.reduce((n,[f])=>n+(farm.crate[f]||0),0):d.bins[k]||0;
 function take(k,n){
  if(typeof k==='number')return soilCare.use(k,n);
  if(k==='Milk')return ranch.useFood(k,n);
  if(k==='Apple'){farm.crate.Apple-=n;return}
  if(k==='Fruit'){
   for(const [f] of orchardKinds){const m=Math.min(farm.crate[f]||0,n);if(m){farm.crate[f]-=m;n-=m}if(!n)return}
  }else d.bins[k]-=n
 }
 const value=k=>k==='Lumber'?12:sites.flatMap(s=>s[5]).find(r=>r[2]===k)[4];
 const price=(k,n)=>Math.round(value(k)*n*(d.brand?1.2:1));
 const available=k=>k==='Lumber'?county.woods.boards:d.bins[k]||0;
 const goods=()=>['Lumber',...Object.keys(d.bins)].filter(k=>available(k));
 function page(msg=''){
  head('Mill district','build',Object.keys(d.shops).length+' of 7 businesses · '+(d.brand||'Independent'),msg);
  option('wagon','Dispatch & stock',goods().map(k=>available(k)+' '+k).join(' · ')||'Store goods or send exports',()=>county.freight());
  option('hat','Your brand',d.brand?d.brand+' · +20% sales':'Choose a name and label for your goods',()=>brand());
  sites.forEach(([name,x,c,col,ic,recipes],i)=>{
   const s=d.shops[i];
   option(ic,name,s?(s.work?'Running · '+s.work[2]:s.staff?'Team on duty':'Idle')+' · '+s.total+' batches':recipes.map(r=>r[2]).join(' / ')+' · '+c+' coins',()=>shop(i))
  });
  option('apple','Fruit farms','Grow ingredients for the press',()=>orchard());back()
 }
 function shop(i,msg=''){
  const [name,x,c,col,ic,recipes]=sites[i],s=d.shops[i],go=m=>shop(i,m);
  head(name,ic,s?s.total+' batches · '+(s.staff?'Crew hired':'Manual start'):'For sale · '+c+' coins',msg);
  if(!s)pay('build','Buy '+name,c,'Run a production line overnight',()=>{d.shops[i]={total:0,recipe:0}},go,lock(4));
  for(const [j,r] of recipes.entries()){
   const [k,n,out,num]=r,recipe=n+' '+input(k)+' → '+num+' '+out;
   note(recipe+' · '+stock(k)+' input available · '+available(out)+' finished');
   if(!s)continue;
   const reason=s.work?'Busy until morning':stock(k)<n?'Need '+(n-stock(k))+' more '+input(k):'';
   pay(ic,'Start '+out,0,'Send supplies by hand · Ready tomorrow',()=>{take(k,n);s.recipe=j;s.work=r},go,reason);
   if(!reason&&farm.machinery.tractor)option('wagon','Haul for '+out,'Drive to '+name+' · Earn 15 coins on delivery',()=>drive('delivery',{i,j}),!free());
   if(s.staff&&recipes.length>1&&s.recipe!==j)pay('build','Assign crew to '+input(k)+' → '+out,0,'Switch next batch',()=>{s.recipe=j},go);
   if(available(out))pay('coin','Sell '+out,0,'All '+available(out)+' for '+price(out,available(out))+' coins',()=>{farm.coins+=price(out,d.bins[out]);d.bins[out]=0},go)
  }
  if(s)pay('hat',s.staff?'Stand down crew':'Hire crew',0,s.staff?'Finish current batch only':'8 coins per new batch · Automatically loads '+input(recipes[s.recipe][0])+' at sunrise',()=>{s.staff=!s.staff},go,lock(5));
  option('wagon','Dispatch & stock','Sell in town or send a truck',()=>county.freight());
  option('exit','Mill district','See all factories',()=>page())
 }
 function brand(msg=''){
  head('Your brand','hat',d.brand||'Local label',msg);
  for(const [label,colour] of [['Golden Gables',0xffaf29],['Pine Hollow',0x448a66],['Bluebell Valley',0x537bcc],['Cherry Lane',0xc94869]]){
   pay('hat',label,180,'Print labels for a 20% sales bonus',()=>{d.brand=label;d.colour=colour},brand,d.brand===label?'Current label':lock(5))
  }
  option('exit','Mill district','',()=>page())
 }
 function night(){
  for(const s of Object.values(d.shops))if(s.work){
   const [,,out,n]=s.work;d.bins[out]=(d.bins[out]||0)+n;s.total++;s.work=null;h.batches=(h.batches||0)+1;horizon.add(6)
  }
 }
 function dawn(){
  for(const [i,s] of Object.entries(d.shops))if(s.staff&&!s.work){
   const recipe=sites[i][5][s.recipe],[k,n]=recipe;
   if(farm.coins>=8&&stock(k)>=n){take(k,n);s.work=recipe;farm.coins-=8}
  }
 }
 function exportsMenu(){
  if(!goods().length)note('Fill the dispatch yard with boards or finished goods for rail and port jobs.');
  for(const k of goods()){
   const n=available(k);
   if(k!=='Lumber')pay('coin','Sell '+k+' locally',0,n+' × '+(d.brand||'Pennybrook')+' · '+price(k,n)+' coins',()=>{farm.coins+=price(k,n);d.bins[k]=0},county.freight);
   for(const dest of [7,12]){
    const rate=dest===7?1.35:1.65,min=dest===7?2:4;
    const label=n<min?'Requires '+min:!farm.machinery.tractor?'Buy a tractor first':!free()?'Finish current job':n+' units · '+Math.round(price(k,n)*rate)+' coins';
    option('wagon','Ship '+k+' · '+county.stops[dest][0],label,()=>drive('export',{k,n,rate,dest}),n<min||!free()||!farm.machinery.tractor)
   }
  }
 }
 const jobName=k=>({picker:'Fruit harvester',crate:'Fruit trailer',delivery:'Supply truck',export:'Export truck'})[k];
 function prepare(j){
  const b=j.buyer;
  if(j.k==='picker'){j.destination='End of row';return {origin:V(xRow(b),0,324),target:V(xRow(b),0,297)}}
  let origin=V(10,0,83),target;
  if(j.k==='export'){
   origin=b.k==='Lumber'?V(54,0,258):V(10,0,345);
   const [name,x,z]=county.stops[b.dest];target=V(x,0,z);j.destination=name
  }else{
   const i=j.k==='crate'?2:b.i;target=V(sites[i][1],0,345);j.destination=sites[i][0];
   if(j.k==='crate')origin=V(37,0,327)
  }
  return {origin,target}
 }
 function rig(j,g,deck,wheel){
  deck();
  if(j.k==='picker'){
   for(const side of [-1,1]){
    const rotor=group(g,side*1.88,2.31,-3.5);j.spin.push(rotor);
    tube(rotor,0x243741,0,0,0,.17,.17,4.27);
    for(let n=0;n<5;n++)box(rotor,0xf8ae36,0,n*.62-1,0,1.83,.13,.21).rotation.y=n*1.2
   }
   box(g,0xd85b2f,0,4.42,-3.5,4.08,.24,2.17)
  }
  for(let i=0;i<6;i++){
   const x=i%2?-.66:.66,z=-2.57-Math.floor(i/2)*1.46;
   box(g,0x995635,x,1.7,z,1.21,1.26,1.32);
   box(g,d.colour||0xfad170,x,1.83,z,1.22,.42,1.335);
   if(j.k==='crate'||j.k==='picker')for(let s of [-1,1])gem(g,orchardKinds[j.k==='crate'?j.buyer.id:d.rows[j.buyer].id][1],x+.29*s,2.37,z,.54,.48,.57)
  }
 }
 function route(p,j){
  if(j.k!=='picker')return county.route(p,j.target);
  const x=j.target.x;
  return [V(x,0,321),V(x,0,310),j.target.clone()]
 }
 function progress(a,j){
  if(j.k==='picker'&&Math.abs(a.p.x-j.target.x)<2.4){
   for(let n=0;n<4;n++)if(Math.abs(a.p.z-(319-n*6))<2)j.seen.add(n);
   j.destination='Picked '+j.seen.size+'/4'
  }
 }
 // Until the truck arrives the goods remain in their original inventory.
 // Recheck it at handover, so stopping or reloading never duplicates a load.
 function complete(j){
  const b=j.buyer;
  let coins=0,msg;
  if(j.k==='picker'){
   if(j.seen.size<4)return 'Missed trees · Drive the full row to harvest';
   msg=pick(b,true)
  }else if(j.k==='export'){
   if(available(b.k)<b.n)return 'Load changed · Start a new shipment';
   if(b.k==='Lumber')county.woods.boards-=b.n;else d.bins[b.k]-=b.n;
   coins=Math.round(price(b.k,b.n)*b.rate);d.trade+=coins;msg='Exported '+b.n+' '+b.k
  }else if(j.k==='crate'){
   if(d.crates[0]!==b)return 'Crate already delivered';
   d.crates.shift();pack(fruit(b.id),b.n);coins=18;msg='Fruit unloaded · Open the press'
  }else{
   const s=d.shops[b.i],r=sites[b.i][5][b.j];
   if(s.work||stock(r[0])<r[1])return 'Supplies changed or line busy';
   take(r[0],r[1]);s.work=r;s.recipe=b.j;coins=15;msg=sites[b.i][0]+' started'
  }
  farm.coins+=coins;horizon.add(10);h.routes++;return msg+(coins?' · +'+coins+' coins':'')
 }
 function mount(a){
  const c=a.county,base=group(a.scene);
  c.lines=[];c.grove=[];
  sites.forEach(([name,x,cost,col],i)=>{
   county.building(a,x,337,col,name,()=>shop(i));
   const belt=group(a.scene,x,0,341.66);
   box(belt,0x31383e,0,.72,0,9,.39,1.29);
   for(let k=-4;k<=4;k++)box(belt,0x817869,k,.43,0,.14,.88,1.08);
   county.batch(a,belt);
   const load=group(a.scene,x,1.43,341.66);
   box(load,0xc7834d,0,0,0,1.1,.96,1.12);
   box(load,d.colour||0xfff0c6,0,.07,0,1.13,.32,1.13);county.batch(a,load);
   c.lines.push({x,belt,load})
  });
  for(let i=0;i<6;i++){
   const x=xRow(i);
   for(let side of [-1,1]){
    for(const z of [301,319])box(base,0x7f532f,x+4.45*side,1,z,.34,2,.34);
    box(base,0xdcb57a,x+4.45*side,1.22,310,.18,.34,18);
    box(base,0x996c39,x+side*3,.09,310,2.6,.13,22)
   }
   const marker=county.sign(a,x+2.97,322,'Row '+(i+1),'#627736',4.3);
   c.hits.push({g:marker,fn:()=>orchard('',i<d.rows.length?i:0)})
  }
  county.batch(a,base)
 }
 function tick(a,dt){
  const c=a.county;
  c.lines.forEach(({x,belt,load},i)=>{
   belt.visible=!!d.shops[i];load.visible=!!d.shops[i]?.work;
   if(load.visible)load.position.x=x-4+(a.time*1.53+i)%8
  });
  d.rows.forEach((t,i)=>{
   let g=c.grove[i];const x=xRow(i);
   if(!g){
    const trees=group(a.scene,x,0,310),fruit=group(a.scene,x,0,310),bloom=group(a.scene,x,0,310);
    for(let n=0;n<4;n++){
     const u=n%2?-3:3,z=9-n*6;
     tube(trees,0x76462a,u,1.58,z,.26,.42,3.2);
     gem(trees,0x3e8746,u,3.56,z,4.48,3.9,4.66);gem(trees,0x7fab4a,u,4.5,z,3.66,3.29,3.85);
     for(let j=0;j<12;j++){
      const px=u+Math.sin(j*2.4)*2.03,pz=z+Math.cos(j*2.4)*2.03,y=3.1+(j%4)*.41;
      gem(fruit,orchardKinds[t.id][1],px,y,pz,.69,.74,.69);gem(bloom,0xffdccb,px,y,pz,.42,.39,.47)
     }
    }
    county.batch(a,trees,horizon.leaves);county.batch(a,fruit);county.batch(a,bloom);
    g=c.grove[i]={trees,fruit,bloom}
   }
   g.fruit.visible=t.due<=farm.day;g.bloom.visible=t.due===farm.day+1;
   g.trees.scale.y=t.due-farm.day>=3?.67:t.pruned?.94:1
  })
 }
 return {d,page,shop,orchard,exportsMenu,night,dawn,mount,tick,jobName,prepare,rig,route,progress,complete}
})();
