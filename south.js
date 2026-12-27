'use strict';
// Survey tiles are three plots across. Shed lots sit beyond the headland,
// separated by service lanes which remain open for deliveries.
const south=(()=>{
 const {d,tabs,back}=farmworks,{head,pay}=estate;
 const sites={
  glass:['Greenhouse',210,'sun','Grow crops in any season'],
  vines:['Vineyard',240,'grapes','Permanent grape trellises'],
  barn:['Barn',285,'barn','Three extra stalls, up to 15'],
  hay:['Hay shed',180,'hay','One extra feed portion per stored hay bale'],
  shed:['Machine shelter',205,'tractor','Sheltered machinery · 25% less wear'],
  silo:['Grain silo',260,'silo','Extra 80 units at the grain elevator'],
  factory:['Packing factory',320,'build','Pack goods for premium deliveries'],
  warehouse:['Warehouse',245,'wagon','Stock up to 12 pallets'],
  power:['Power station',230,'sun','Four extra greenhouse beds'],
  water:['Water tower',270,'drop','Irrigate new fields and the greenhouse']
 };
 const powered=()=>!!d.sites.power;
 const water=i=>i>=360&&i<540&&!!d.sites.water;
 const drained=i=>!!d.lots[10+Math.floor((i-360)/60)]?.drain;
 const pos=n=>({x:-41+15*(n%9),z:135+Math.floor(n/9)*15});
 const nameAt=n=>Object.keys(d.sites).find(k=>d.sites[k].slot===n);
 const info=id=>machinery.sections[id];
 const road=x=>clamp(10+38*Math.round((x-10)/38),-28,86);
 function exit(p){
  const x=road(p.x);
  if(p.z<=124)return p.z>51&&p.z<81?[V(p.x,0,p.z<66?48:83),V(x,0,p.z<66?48:83)]:[V(x,0,p.z)];
  const lane=p.z<135?124:p.z<150?142.5:166;
  return [V(p.x,0,lane),V(10,0,lane),V(10,0,124),V(x,0,124)]
 }
 const traction=p=>machinery.sections.some(f=>f.custom&&p.z>=f.north&&p.z<f.south&&Math.abs(p.x-f.x)<15&&d.lots[f.index]?.paths?.[4*Math.floor((p.x-f.start+3)/6)+Math.floor((f.south-p.z)/4.8)]==='road')?1.28:d.roads?.some(n=>Math.abs(p.x-pos(n).x)<=7.5&&Math.abs(p.z-(pos(n).z+6))<=2.5)?1.32:1;
 function grid(cols){
  const e=document.createElement('div');e.className='fwMap';e.style.setProperty('--n',cols);content.append(e);return e
 }
 function tile(g,label,iconId,css,fn){
  const b=document.createElement('button');b.className=css;b.onclick=fn;
  b.innerHTML=(iconId?icon(iconId):'')+'<span>'+label+'</span>';b.setAttribute('aria-label',label);g.append(b)
 }
 function rebuild(fn){return msg=>{machinery.surveySouth();machinery.repaint();fn(msg)}}
 function plan(id=10,msg='',tool=''){
  const f=info(id),lot=d.lots[id],again=m=>plan(id,m,tool);
  head('South Plains','build',machinery.plotCount()+' plots farmed · '+Object.keys(d.sites).length+' buildings',msg);
  tabs([...[10,11,12].map(i=>[info(i).name,()=>plan(i),!tool&&i===id]),['Buildings',()=>plan(id,'','glass'),!!tool]]);
  if(tool)return buildings(id,tool);
  option('atlas','Draw field boundaries','Paint plots, roads and turning space',()=>croft.design(id));
  if(!lot){
   pay('sprout','Buy '+f.name,350+(id-10)*150,'Clear your own land · Up to 60 plots',()=>{
    d.lots[id]={field:[],cover:Array.from({length:20},(_,k)=>['grass','tree','rock','grass','stump'][(k+id)%5])};return f.name+' purchased'
   },rebuild(again));
   note('Tap a parcel to see its price. Buildings can be placed on the separate homestead lots without buying a field.')
  }else{
   note(f.count+' plots · Tap a tile to cut trees, remove stumps or rocks, or turn grass into three plots. Keep grass anywhere you like.');
   const g=grid(5);
   for(let row=3;row>=0;row--)for(let lane=0;lane<5;lane++){
    const k=lane*4+row,v=lot.field.includes(k)?'field':lot.cover[k];
    tile(g,({field:'Field',tree:'Tree',rock:'Rock',grass:'Grass',stump:'Stump'})[v],({field:'earth',tree:'axe',rock:'pick',grass:'sprout',stump:'axe'})[v],v,()=>edit(id,k,v))
   }
   if(lot.field.length)option('tractor','Go to '+f.name,'Plow, plant or harvest '+f.count+' plots',()=>machinery.goField(f));
   if(!lot.drain)pay('drop','Install drainage',90,'Prevent storm damage and muddy slowdowns here',()=>{lot.drain=true},rebuild(again));
   else note('Drainage installed · Protected against storms and mud.');
   option('build','Place buildings','Barn, greenhouse, factory, roads and utilities',()=>plan(id,'','glass'))
  }
  back()
 }
 function edit(id,k,v){
  const lot=d.lots[id],f=info(id),ids=[0,1,2].map(j=>f.first+3*k+j),field=v==='field',clear=v==='grass';
  const msg=field?'Restore grass':clear?'Create three plots':v==='tree'?'Chop tree':v==='rock'?'Clear rock':'Dig out stump';
  head('Section '+(k+1),'earth',f.name+' · '+msg);
  const busy=ids.some(i=>machinery.plantAt(i)||d.straw[i])||Object.values(d.loose).some(b=>b.field===f.name);
  pay(clear?'sprout':'build',msg,clear?9:0,field?'Retire these empty plots':clear?'Make this section part of your field':v==='tree'?'Cut the trunk and leave a stump':'Clear the land to grass',()=>{
   if(field){lot.field=lot.field.filter(n=>n!==k);for(const i of ids)delete farm.machinery.plowed[i]}
   else if(clear){if(lot.paths)delete lot.paths[k];if(lot.zones)delete lot.zones[k];lot.field.push(k);lot.field.sort((a,b)=>a-b)}
   else lot.cover[k]=v==='tree'?'stump':'grass';
   return msg+' · Done'
  },rebuild(m=>plan(id,m)),field&&busy?'Collect crops, straw and bales before reshaping':'');
  option('exit','Back to map','',()=>plan(id))
 }
 function buildings(id,key){
  const roadTool=key==='road',built=d.sites[key],spec=roadTool?['Gravel road',14,'earth','Faster driving across this frontage']:sites[key];
  const [name,cost,ic,desc]=spec;
  tabs([...Object.entries(sites).map(([k,[n]])=>[n,()=>plan(id,'',k),key===k]),['Roads',()=>plan(id,'','road'),roadTool]]);
  note(name+' · '+(built?'Move for free':cost+' coins')+' · '+desc+'. Tap a lot to preview.');
  const g=grid(3);
  for(let n=0;n<18;n++){
   const k=nameAt(n),hasRoad=d.roads?.includes(n);
   tile(g,roadTool?(hasRoad?'Gravel':'Road '+(n+1)):k?(n+1)+' · '+sites[k][0]:'Lot '+(n+1),roadTool?'earth':k?sites[k][2]:'build',built?.slot===n?'selected':k?'taken':'grass',()=>{
    if(!roadTool&&k&&k!==key)return plan(id,'This lot holds the '+sites[k][0]+'.',k);
    head('Lot '+(n+1),ic,name+' · '+desc);
    if(roadTool||!k)pay(ic,roadTool?'Lay gravel':(built?'Move ':'Build ')+name,built?0:cost,'Lot '+(n+1)+' · '+(n<9?'North':'South')+' row',()=>{
     if(roadTool)(d.roads??=[]).push(n);else d.sites[key]={slot:n}
    },rebuild(m=>plan(id,m,key)),roadTool&&hasRoad?'Road already built':!built&&key==='glass'?horizon.lock(3):'');
    if(k&&!roadTool)option(ic,'Use '+name,'Open this building',()=>open(k));
    option('exit','Back to planner','',()=>plan(id,'',key))
   })
  }
  if(built)option(ic,'Use '+name,'Lot '+(built.slot+1),()=>open(key));
  note('Lots 1–9 run west to east along the north row. Lots 10–18 form the south row.');
  back()
 }
 function open(key){
  if(key==='glass')return farmlife.glass();
  if(key==='vines')return farmlife.vineyard();
  if(key==='barn')return farmlife.herd();
  if(key==='hay')return farmworks.handling();
  if(key==='silo')return silos.open();
  if(key==='shed')return estate.garage();
  if(key==='power'||key==='water')return plan(10,sites[key][3],key);
  farmroutes.freight()
 }
 const plank=0x744230,ivory=0xffefd3,steel=0x556673,mint=0x22876f;
 function batch(a,g){bake(g,false);a.batched.push(g);return g}
 function house(a,key,n){
  const {x,z}=pos(n),g=group(a.scene,x,0,z),colour=({barn:0xc24233,hay:0xb57437,glass:0x64bfb0,warehouse:0x497691,factory:0xb95c41,power:0xeeae35,shed:0x147f78})[key]||mint;
  if(key==='vines'){
   for(const side of [-1,1])for(let i=-4;i<=4;i++){
    const u=side*3;
    if(!(i%2))box(g,plank,u,1,i,.16,2,.15);
    for(let k=0;k<2;k++)box(g,steel,u,1+k*.75,i,.07,.06,1.1);
    if(d.vines){
     oval(g,0x478243,u,1.53,i,.9,.6+d.vines.age*.08,1.4,7);
     if(d.vines.age>=4)for(let k=0;k<3;k++)oval(g,0x693788,u+side*.34,.98,i+k*.16,.23,.41,.25,6)
    }
   }
  }else if(key==='silo'||key==='water'){
   const tank=key==='water',h=tank?3.6:7.8;
   if(tank)for(let i of [-1,1])for(let j of [-1,1])rod(g,steel,[2*i,0,2*j],[1.4*i,5,1.4*j],.19);
   tube(g,tank?0x478ca9:0x97acb5,0,8-h/2,0,2.8,2.8,h,18);
   for(let y=0;y<h;y++)tube(g,ivory,0,8-y,0,2.88,2.88,.105,18);
   tube(g,tank?steel:mint,0,9,0,.42,3,2,18)
  }else{
   const glass=key==='glass',open=key==='hay'||key==='shed',wall=glass?0x9bd9dd:colour;
   box(g,wall,0,2,-3.3,10,4,.22);
   for(const t of [-1,1]){
    box(g,wall,4.91*t,2,0,.24,4,6.65);
    box(g,glass?0x72b3bf:steel,t*2.64,4.93,0,5.84,.29,7.53).rotation.z=-t*.38;
    for(let i=0;i<4;i++)box(g,ivory,t*4.99,2,-3.3+i*2.2,.24,4,.15);
    box(g,ivory,t*2.6,4.7,3.47,5.62,.19,.18).rotation.z=-t*.38;
    for(let i=0;i<5;i++)box(g,wall,t*(.5+i),4.1+(4-i)*.182,-3.27,1.05,.35+.362*(4-i),.24)
   }
   for(let i=-2;i<=2;i++){
    box(g,ivory,i*2.44,2,3.33,.19,4.1,.19);
    if(i<2&&!open){
     box(g,colour,i*2.44+1.22,2,3.24,2.4,4,.11);
     box(g,glass?0xaeeef0:0x304c5d,i*2.44+1.22,2.48,3.35,2,.97,.1)
    }
    if(glass||key==='power')for(const side of [-1,1])box(g,glass?ivory:0x294a79,2.64*side,5.12,i*1.41,5.6,.08,glass?.098:1.31).rotation.z=-side*.38
   }
   if(!open)box(g,plank,0,1.49,3.49,2.21,2.97,.19);
   box(g,ivory,0,4,3.4,10.31,.23,.33);
  }
  batch(a,g);g.children[0].material=farmstead.scenery;
  a.district.push({key,mesh:g.children[0]})
 }
 function mount(a){
  a.district=[];
  const g=group(a.scene);
  for(const f of machinery.sections.filter(t=>t.custom)){
   const lot=d.lots[f.index];
   for(let k=0;k<20;k++){
    const x=f.start+6*Math.floor(k/4),z=f.south-2.4-4.8*(k%4);
    if(lot?.field.includes(k)){
     if(lot.rails!==false)for(const n of [k+4,k+1]){
      if(n===k+1&&k%4===3||!lot.field.includes(n)||(lot.zones?.[k]||'A')===(lot.zones?.[n]||'A'))continue;
      const along=n===k+4,L=along?4.8:6;
      const rail=group(g,x+(along?3:0),0,z-(along?0:2.4));
      if(along)rail.rotation.y=pi/2;
      for(const s of [-1,1])box(rail,plank,s*(L/2-.22),.48,0,.15,.96,.15);
      for(const h of [.32,.73])box(rail,0xcb9c63,0,h,0,L-.21,.115,.09)
     }
     continue
    }
    const kind=lot?.cover[k]||['grass','tree','rock','grass','stump'][(k+f.index)%5];
    if(kind==='tree'||kind==='stump'){
     tube(g,plank,x,kind==='tree'?1.45:.41,z,.46,.59,kind==='tree'?2.9:.82,8);
     if(kind==='tree')for(let i=0;i<3;i++)tube(g,[0x275f47,0x448054,0x6d9946][i],x,2.36+i*1.19,z,.19,2.03-.41*i,2.8,9)
    }
    if(kind==='rock')gem(g,steel,x,.55,z,2.64,1.95,2.34,1)
   }
   if(lot)yards.roads(g,f,lot);
   if(lot?.drain)for(let s of [-1,1])box(g,0x4f99be,f.x+s*15.28,.06,105.6,.36,.1,19.3)
  }
  for(const [key,lot] of Object.entries(d.sites))house(a,key,lot.slot);
  for(const n of d.roads||[]){
   const p=pos(n);box(g,0xb6a78d,p.x,.014,p.z+6,15,.043,4.85);
   for(let i=0;i<32;i++)gem(g,0xddd1bd,p.x+6.94*Math.sin(i*4),.06,p.z+6+Math.sin(i*3)*2,.173,.07,.132)
  }
  // An open farm pickup point keeps the county road clear.
  for(const s of [-1,1]){
   for(let j=0;j<5;j++)box(g,0xffde76,10+s*3.1,.098,190+j*1.4,.32,.048,.94);
   for(let j=0;j<6;j++){
    const x=10+s*(9+2.3*j);
    gem(g,j%2?0x568942:0x83aa47,x,.67,196,2.48,1.26,.96)
   }
  }
  batch(a,g)
 }
 function hit(a,ray){
  for(const b of a.district)if(ray.intersectObject(b.mesh,false).length){a.ops.halt();open(b.key);return true}
  return false
 }
 function blocked(a,x,z){
  if(z>174&&z<180&&Object.keys(farm.croft?.lab||{}).some(i=>Math.abs(x-croft.site(+i))<4.9))return true;

  if(z>205)return county.blocked(x,z);
  if(z<129||z>156)return false;
  for(const [k,site] of Object.entries(d.sites)){
   const p=pos(site.slot);
   if(k!=='vines'&&Math.abs(x-p.x)<5.55&&Math.abs(z-p.z)<4.23)return true
  }
  return false
 }
 return {plan,sites,open,mount,hit,blocked,water,drained,traction,powered,pos,exit}
})();
