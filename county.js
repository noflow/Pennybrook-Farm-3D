'use strict';
const county=(()=>{
 const {h,back}=horizon,{head,pay}=estate,kit=farm.machinery;
 const cream=0xffedce,ink=0x294350,red=0xb74435,blue=0x3187a1,gold=0xf0a929,green=0x34846e,wood=0x885133;
 const stops=[
  ['Sunny Barn',-11,-24,'barn'],['Broad Acres',10,12,'sprout'],['Loading yard',10,83,'wagon'],['South Plains',10,124,'build'],
  ['Town gate',10,193,'town'],['Granite Pass',10,223,'tractor'],['Pine timber yard',54,258,'axe'],
  ['Union freight',-22,414,'wagon'],['Riverbend',10,292,'town'],['Fruit farms',37,327,'apple'],
  ['Mill district',10,345,'build'],['Mariner Bay',10,361,'fish'],['Port Penny',12,414,'sailboat']
 ];
 const shopStops=[5,8,11];
 const woods=h.woods??={trees:Array(12).fill(0),logs:0,boards:0};
 let fence,cafeteria;
 const traffic=[],neighbours=[];
 const buildings=[];
 const addBlock=(x,z,w,d)=>buildings.push({x,z,w,d});
 const blocked=(x,z)=>z>=438||z>=380&&x>58||z>270&&z<278&&Math.abs(x-10)>5.5||buildings.some(b=>Math.abs(b.x-x)<b.w&&Math.abs(b.z-z)<b.d);
 function line(a,b,steps){
  const pts=[];
  for(let i=0;i<=steps;i++)pts.push(V(mix(a.x,b.x,i/steps),0,mix(a.z,b.z,i/steps)));
  return pts
 }
 function route(p,t){
  const path=[],v=(x,z)=>path.push(V(x,0,z));
  let z=p.z;
  if(z< -26){v(p.x,-25);z=-25}
  if(z>51&&z<81){z=z<66?48:83;v(p.x,z)}
  if(z>124&&z<166){z=z<135?124:z<150?141.5:156.5;v(p.x,z)}
  if(z>193&&z<210){z=193;v(p.x,z)}
  if(z>=210&&Math.abs(p.x-10)>4){
   const safe=[211,223,258,268,282,292,327,345,361,394,414,432];
   const lane=safe.reduce((a,b)=>Math.abs(b-z)<Math.abs(a-z)?b:a);
   if(!segmentClear(p.x,z,10,z)){
    const clear=safe.filter(q=>segmentClear(p.x,z,p.x,q)&&segmentClear(p.x,q,10,q));
    z=clear.sort((x,y)=>Math.abs(z-x)-Math.abs(z-y))[0]??lane;v(p.x,z)
   }
  }
  v(10,z);v(10,t.z);v(t.x,t.z);
  return path
 }
 function segmentClear(x,z,u,v){
  const n=Math.ceil(Math.hypot(x-u,z-v));for(let i=1;i<=n;i++)if(blocked(mix(x,u,i/n),mix(z,v,i/n)))return false;return true
 }
 function map(msg=''){
  const a=machinery.zone;
  head('County roads','atlas',a?(a.driving?'Driving':'Walking')+' · '+nearest(a.p)[0]:'Choose a stop to enter Broad Acres',msg);
  const board=document.createElement('div');board.className='hzRoad';content.append(board);
  const svg='<svg viewBox="0 0 320 304" preserveAspectRatio="none" aria-hidden="true"><path fill="#bad48c" d="M0 0h320v304H0Z"/><path fill="#93b87c" d="M0 128l80-43 57 57 88-37 95 52v47H0Z"/><path fill="#76c4d1" d="M0 201q90-21 154-2t166-6v14q-80 24-166 6T0 217ZM0 274q65 27 168 14t152-45v61H0Z"/><path stroke="#e9bd7a" stroke-width="13" fill="none" d="M142 0v302M0 56h320M0 151h320M0 235h320"/><path stroke="#fff5cb" stroke-width="2" stroke-dasharray="5 3" d="M142 0v302"/></svg>';
  board.innerHTML=svg;
  for(const [i,x,y] of [[0,24,8],[1,73,7],[2,73,19],[3,24,30],[4,73,40],[5,24,50],[6,73,54],[7,24,93],[8,24,63],[9,73,68],[10,24,76],[11,73,80],[12,73,93]]){
   const btn=document.createElement('button');btn.textContent=stops[i][0];btn.style.left=x+'%';btn.style.top=y+'%';btn.onclick=()=>visit(i);
   if(h.visited.includes(i))btn.className='seen';board.append(btn)
  }
  if(a){
   const marker=document.createElement('i');marker.style.top=clamp((a.p.z+38)*.207,3,96)+'%';marker.style.left=clamp(44+(a.p.x-10)*.43,3,96)+'%';marker.title='You';board.append(marker)
  }
  note('Tap a stop for GPS. The blue dot marks your location. Follow the road south beyond the old town gate to reach the coast.');
  for(const i of [13,14,15])option('sprout',machinery.sections[i].name,kit.deeds?.[i]?'Owned · 36 plots':'Regional farmland',()=>property(machinery.sections[i]));
  option('wagon','Rail, port & timber','Load an export or work in the forest',()=>freight());back()
 }
 function nearest(p){return stops.reduce((a,b)=>Math.hypot(p.x-b[1],p.z-b[2])<Math.hypot(p.x-a[1],p.z-a[2])?b:a)}
 function property(f,msg=''){
  head(f.name,'sprout',stops[shopStops[f.index-13]][0]+' · 36 plots',msg);
  if(!kit.deeds?.[f.index])pay('sprout','Buy regional field',f.price,'Use your existing tractor and staff',()=>{
   (kit.deeds??={})[f.index]=true;horizon.add(18);return 'Deed signed'
  },m=>{machinery.repaint();property(f,m)},!kit.tractor?'Own a tractor first':horizon.lock(3));
  else option('tractor','Work '+f.name,'Travel to the first unfinished row',()=>machinery.goField(f));
  option('atlas','County roads','',()=>map())
 }
 function visit(i){
  if(!machinery.active){
   closePanel();if(voyage)endVoyage();if(room)leaveRoom();machinery.enter()
  }
  const a=machinery.zone;if(!a||a.trip||a.job||a.utility||a.operator||a.transfer||a.unloading)return;
  const [name,x,z]=stops[i];closePanel();a.county.to=i;
  const exit=a.ops.routeLane(a),start=exit.at(-1)||a.p;
  const path=[...exit,...route(start,V(x,0,z))];
  a.ops.trip(path,name,()=>{discover(i);saveFarm();a.ops.notice(name+' · Tap the county compass',4);service(i)})
 }
 function discover(i){
  if(!h.visited.includes(i)){h.visited.push(i);horizon.add(6)}
 }
 function service(i,msg=''){
  const [name,x,z,ic]=stops[i];
  head(name,ic,'County stop · '+(h.visited.includes(i)?'Visited':'Travel here for discovery XP'),msg);
  if(shopStops.includes(i)){
   const k=shopStops.indexOf(i);
   option('sprout','Regional property','Grow crops in '+name,()=>property(machinery.sections[k+13]));
   option('tractor','Equipment dealer','Compare equipment, leases and used offers',()=>farmworks.dealer('',k));
   const id=[10,8,17][k];
   pay(seeds[id].icon,'Buy 10 '+seeds[id].name+' seeds',seeds[id].cost*8,'Local varieties all year',()=>{farm.stock[id]+=10},m=>service(i,m),id>=16?horizon.lock(2):'')
  }
  if(i===0)option('cow','Inside Sunny Barn','Rations and milking',()=>homelands.enter());
  if(i===3)option('build','Plan buildings','South Plains',()=>south.plan());
  if(i===4)option('town','Town services','Check mail and join events',()=>town());
  if(i===9)option('apple','Fruit farms','Manage trees and trailers',()=>industry.orchard());
  if(i===10)option('build','Mill district','Own a factory',()=>industry.page());
  if([6,7,12].includes(i))option('wagon','Timber & freight','Forestry, rail and port',()=>freight());
  if(i===1||i===2)option('barn','Farm office','Field work and deliveries',estate.office);
  option('atlas','Choose next stop','County roads',()=>map());option('exit','Keep exploring','Close this stop',closePanel)
 }
 function freight(msg=''){
  head('Timber & freight','wagon',woods.logs+' logs · '+woods.boards+' lumber',msg);
  const n=woods.trees.filter(day=>day<=farm.day).length;
  pay('axe','Fell mature pine',0,n+' available · Two logs, replants automatically',()=>{
   const i=woods.trees.findIndex(day=>day<=farm.day);woods.trees[i]=farm.day+4;woods.logs+=2;horizon.add(3);return 'Tree planted · Mature in four days'
  },m=>{machinery.repaint();freight(m)},!n?'Pines are growing':!machinery.zone||dist(machinery.zone.p,{x:54,z:258})>16?'Visit Pine timber yard first':'');
  option('atlas','Visit Pine timber yard','GPS to the forest',()=>visit(6));
  pay('build','Saw lumber',4,'2 logs → 4 boards',()=>{woods.logs-=2;woods.boards+=4},freight,woods.logs<2?'Need 2 logs':'');
  if(woods.boards>=4)pay('coin','Sell four boards locally',0,'Earn 48 coins',()=>{woods.boards-=4;farm.coins+=48},freight);
  industry.exportsMenu();
  option('build','Mill district','Produce goods to ship',()=>industry.page());back()
 }
 const eventNames=['Blossom picnic','Summer supper','Pumpkin fair','Lantern night'];
 function town(msg=''){
  head('Town life','town',dateOf(farm.day)+' · '+formatTime(),msg);
  const s=seasonIndex();
  pay('orders','Open today’s mail',0,'The post van brought a seed parcel.',()=>{
   h.mail=farm.day;const id=3+s;farm.stock[id]+=2;horizon.add(3);return 'From '+villagers[farm.day%5].name+' · Two '+seeds[id].name+' seeds'
  },town,h.mail===farm.day?'Collected today':'');
  note('The school bus runs in the morning and afternoon. Neighbours meet at the café for lunch. The '+eventNames[s]+' opens at 4 PM.');
  pay('star','Join '+eventNames[s],0,'Share one crop for 25 coins and 10 XP',()=>{
   const i=seeds.findIndex((_,i)=>soilCare.count(i));soilCare.use(i);farm.coins+=25;horizon.add(10);h.event=farm.day;return 'A plate for the whole table!'
  },town,h.event===farm.day?'See you tomorrow':farm.minutes<960?'Come back at 4 PM':!seeds.some((_,i)=>soilCare.count(i))?'Bring one crop':'');
  pay('apple','Lunch at the café',6,'A packed lunch adds two bonus harvests',()=>{farm.fullHarvests=(farm.fullHarvests||0)+2},town);
  option('atlas','School bus','Get a ride to the town square',()=>{
   if(machinery.active)machinery.leave();closePanel();if(voyage)endVoyage();if(room)leaveRoom();warp(22.7,-4.94,0,pi);saveFarm();tell('Town square · The next stop is the café.','town')
  });
  option('wagon','Parcel service','Deliveries and local contracts',()=>deliveries.boardPage('active'));
  for(let i=0;i<villagers.length;i++)note(villagers[i].name+' · '+nowAt(i));back()
 }
 function vehicle(parent,type,colour){
  const g=group(parent),body=group(g),tractor=type==='tractor',bus=type==='bus',cab=tractor?1.32:bus?2.74:1.49;
  box(body,colour,0,.84,0,1.92,.84,cab*1.98);
  box(body,cream,0,1.876,-.24,1.93,.143,cab*1.61);
  box(body,0x38576a,0,1.52,-.24,1.83,.712,cab*1.48);
  box(body,ink,0,.77,cab,.93,.35,.13);
  if(type==='post'||type==='van'){
   box(body,cream,0,1.41,-1.07,2,1.79,1.64);
   for(const s of [-1,1])box(body,colour,s*1.015,1.46,-1.05,.045,.36,1.63)
  }
  for(const s of [-1,1]){
   box(body,0xfff2a7,s*.71,1.01,cab,.34,.21,.13);
   box(body,red,s*.71,.92,-cab,.24,.18,.122);
   for(let j=0;j<(bus?7:3);j++)box(body,colour,s*.922,1.55,-cab*.81+j*cab*1.47/(bus?6:2),.095,.67,.118);
   for(const v of [-1,1]){
    const r=tractor&&v<0?.79:.48;
    tube(body,ink,s,r,v*cab*.67,r,r,.39,12).rotation.z=pi/2;
    tube(body,cream,s*1.013,r,v*cab*.67,r*.48,r*.48,.414,11).rotation.z=pi/2
   }
  }
  if(tractor){
   box(body,green,0,.63,-2.31,3.9,.25,.73);
   for(let i=-3;i<=3;i++)box(body,ink,i*.53,.47,-2.42,.095,.48,.116);
   tube(body,ink,.65,1.7,.81,.09,.09,1.41,7);
   oval(body,0xeaa076,0,1.91,-.37,.57,.62,.56);tube(body,gold,0,2.19,-.37,.42,.42,.14,10)
  }
  bake(body,false);contact(g,0,0,3.4,cab*3.25);return g
 }
 function loop(root,pts,rate,offset=0){
  const legs=pts.map(([x,z],i)=>{const [u,v]=pts[(i+1)%pts.length];return {x,z,u,v,len:Math.hypot(x-u,z-v)}});
  const len=legs.reduce((n,l)=>n+l.len,0);
  return (t,focus,range=66)=>{
   let travel=(t*rate+offset)%len;
   for(const l of legs){
    if(travel>l.len){travel-=l.len;continue}
    const f=travel/l.len,x=mix(l.x,l.u,f),z=mix(l.z,l.v,f);
    const clearance=Math.hypot(x-focus.x,z-focus.z);
    root.position.set(x,.055,z);root.visible=clearance<range;
    if(root.parent!==world&&clearance<5.7){
     const side=x>=10?1:-1;
     root.position.x+=side*1.55*(1-T.MathUtils.smoothstep(clearance,1.8,5.7))
    }
    root.rotation.y=nearAngle(root.rotation.y,Math.atan2(l.u-l.x,l.v-l.z),.32);break
   }
  }
 }
 function buildVillage(){
  const lanes=[[26,-14.75],[40.65,-14.75],[40.65,7.37],[26,7.37],[40.65,7.37],[40.65,-14.75]];
  for(const [i,type] of ['post','car','bus'].entries()){
   const g=vehicle(world,type,[red,blue,gold][i]);g.scale.setScalar(.49);
   traffic.push({g,run:loop(g,lanes,2.28,28*i),type})
  }
  const g=cafeteria=group(world,21.65,0,2.41);
  for(let i=0;i<7;i++)box(g,i%2?cream:red,(i-3)*.315,2.03,0,.315,.15,1.58);
  for(const s of [-1,1])box(g,wood,s*.92,.99,0,.081,1.99,.081);
  box(g,wood,0,.74,0,2.1,.15,1.1);box(g,green,0,.41,0,1.85,.66,.83);
  for(let i=-2;i<=2;i++)oval(g,i%2?gold:red,i*.27,.914,0,.26,.2,.26);
  bake(g,false);
  fence=group(world,homeSite.x-2.53,0,homeSite.z+3.48);
  for(let s of [-1,1])box(fence,wood,s*1.14,.47,0,.128,.94,.13);
  for(let i=0;i<3;i++)box(fence,cream,0,.29+i*.243,0,2.38,.139,.112);
  repair();
  for(const f of friendFarms){
   const root=group(world,f.x+(f.id%2?5.55:-5.55),0,f.z+f.dir*2.85);
   const v=vehicle(root,'tractor',f.paint);v.scale.setScalar(.39);
   const plants=group(root);
   for(let j=-3;j<=3;j++)for(let s of [-1,1])gem(plants,f.accent,s*.94,.24,j*.4,.54,.65,.41);
   bake(plants,false);neighbours.push({root,v,plants,f})
  }
  dawn()
 }
 function repair(){
  if(!fence)return;
  fence.position.set(homeSite.x-2.53,0,homeSite.z+3.48);
  fence.visible=farm.journeyMode==='career';
  for(let i=0;i<3;i++)fence.children[2+i].rotation.z=i<(h.rails||0)?0:(i%2?-.14:.14)
 }
 function dawn(){
  for(const {plants} of neighbours){
   plants.scale.y=[.68,1.41,.93,.15][seasonIndex()];const mesh=plants.children[0];
   mesh.material=mat([0x75af49,0x399354,0xf5ae31,0xe7f3ff][seasonIndex()])
  }
 }
 function village(dt){
  const t=clock;
  if(fence)fence.position.set(homeSite.x-2.53,0,homeSite.z+3.48);
  for(const {g,run,type} of traffic){
   run(t,pos,h.quality?36:19);
   if(type==='bus'&&!(farm.minutes<=565||farm.minutes>=870&&farm.minutes<=1035))g.visible=false;
   if(g.visible&&dist(g.position,pos)<1.6)g.visible=false
  }
  for(const {root,v,f} of neighbours){
   const active=farm.minutes<1130&&seasonIndex()!==3;
   const time=t*.66+f.id;
   v.position.z=active?Math.sin(time)*1.28:0;v.rotation.y=nearAngle(v.rotation.y,active&&Math.cos(time)<0?pi:0,1-Math.exp(-dt*6));
   root.visible=dist(root.position,pos)<37
  }
 }
 function villageTap(x,y){
  for(const g of [cafeteria,...traffic.filter(q=>q.g.visible).map(q=>q.g),fence]){
   if(!g?.visible||dist(g.position,pos)>15)continue;
   const p=project(g.position.x,g===fence?.54:1,g.position.z);
   if(p.visible&&Math.hypot(x-p.x,y-p.y)<31){if(g===fence)h.fixed?careerOpen():horizon.repair();else town();return true}
  }
  return false
 }
 function careerOpen(){horizon.career()}
 function batch(a,g,material=solid){
  if(g.children.length){bake(g,false,material);a.batched.push(g)}return g
 }
 function sign(a,x,z,label,colour='#156960',width=7){
  const pic=document.createElement('canvas');pic.width=384;pic.height=86;const ctx=pic.getContext('2d');
  ctx.fillStyle=colour;ctx.fillRect(0,0,384,86);ctx.strokeStyle='#f9d993';ctx.lineWidth=5;ctx.strokeRect(5,5,374,76);
  ctx.font='bold 37px system-ui';ctx.fillStyle='#fff9df';ctx.textAlign='center';ctx.fillText(label,192,56,352);
  const map=new T.CanvasTexture(pic);map.colorSpace=T.SRGBColorSpace;
  const material=new T.MeshBasicMaterial({map});a.fieldMaterials.push(material);
  const g=group(a.scene,x,0,z);
  for(let s of [-1,1]){
   const b=shape(g,geo('plane',()=>new T.PlaneGeometry()),material,0,4.23,s*.07,width,width*.225,1);
   if(s<0)b.rotation.y=pi;
   box(g,wood,s*width*.39,1.95,0,.155,3.9,.155)
  }
  return g
 }
 function building(a,x,z,col,label,fn){
  const g=group(a.scene,x,0,z);
  box(g,col,0,2.48,0,11,4.96,7.6);
  for(let s of [-1,1]){
   box(g,ink,s*2.81,5.75,0,6.26,.32,8.56,-s*.285);
   box(g,cream,s*5.4,2.53,3.83,.24,5.1,.25);
   for(let v of [-1,1]){
    box(g,cream,s*3.63,2.4,v*3.84,2.3,2.44,.15);
    for(let w of [-1,1])box(g,blue,s*3.63+w*.48,2.47,v*3.93,.87,2.01,.093);
    box(g,ink,0,1.52,v*3.83,3.5,3.04,.16)
   }
  }
  // Alternating timber courses, sills and striped awnings distinguish the shopfronts.
  for(const s of [-1,1]){
   for(let j=0;j<5;j++)box(g,wood,5.51*s,.5+j*.96,0,.08,.082,7.56);
   box(g,wood,s*3.6,1.13,4.02,2.68,.16,.45);
   box(g,wood,s*2.04,1.77,3.99,.19,3.5,.23);
   box(g,gold,s*2.16,2.65,4.09,.31,.56,.29)
  }
  for(let j=-4;j<=4;j++)box(g,j%2?cream:col,j*.51,3.32,4.35,.51,.16,1.24).rotation.x=.21;
  box(g,cream,0,4.96,0,11.6,.3,7.83);
  tube(g,wood,3.2,6.33,1,.53,.53,2.29,8);
  const board=sign(a,x,z+4.16,label,'#24485a',8);
  batch(a,g,farmstead.scenery);addBlock(x,z,6.53,4.94);a.county.hits.push({g,fn},{g:board,fn});
  return g
 }
 function mount(a){
  const c=a.county={hits:[],traffic:[],wild:[],shimmer:[],billboards:[],chunks:[],machines:[]};
  buildings.length=0;
  const land=group(a.scene),r=brushSeed(1649),ice=seasonIndex()===3;
  const floor=(x,z,w,d,col,y=.017)=>box(land,col,x,y,z,w,.036,d);
  const road=(x,z,w,d)=>{
   floor(x,z,w,d,0xd8a76a,.047);
   for(const side of [-1,1])floor(x+(d>w?side*1.12:0),z+(d>w?0:side*1.12),d>w?.39:w,d>w?d:.39,0xe9c38d,.073)
  };
  for(let i=0;i<3;i++){
   const z=243+69*i,col=ice?0xe0edf5:[0x85ac72,0x9abf61,0xc8bf75][i];
   floor(19,z,144,68.99,col);
   const n=shopStops[i];
   for(let s of [-1,1]){
    const x=s===1?28:-10;
    building(a,x,z-28,s===1?blue:[red,green,gold][i],s===1?'Farm supply':stops[n][0],()=>service(n))
   }
   if(!kit.deeds?.[i+13]){
    const patch=group(a.scene);
    for(let k=0;k<9;k++)for(let j=0;j<16;j++){
     const x=-25+k*2,z0=z-11+j*1.1;
     box(patch,wood,x,.03,z0,1.53,.106,1.09);
     if(!ice)gem(patch,[0x488443,0xe7b446,0xdc7c35][seasonIndex()],x,.54,z0,.91,1+r()*.54,.91)
    }
    batch(a,patch,horizon.leaves);
    const v=vehicle(a.scene,'tractor',friendFarms[i].paint);a.batched.push(v.children[0]);
    c.traffic.push(loop(v,[[-25,z-13],[-25,z+7],[-15,z+7],[-15,z-13]],2.15,i*23));
    sign(a,-17,z+10,villagers[i].name+' · '+machinery.sections[13+i].name,'#396039',9)
   }
  }
  floor(19,412,144,69,ice?0xe4e6ec:0xe7cd85);
  for(const z of [223,258,282,292,327,345,361,394,414,432])road(19,z,139,5.41);
  road(10,312.5,6.43,239);
  // River, bridge rails and the coastal quay.
  floor(19,274,144,8.8,0x499ebc,.092);floor(10,274,10,10,wood,.124);
  for(let i=0;i<15;i++)box(land,i%2?0xaa7041:0xaf7949,10,.156,269.47+i*.648,9.83,.047,.615);
  for(const s of [-1,1])for(let i=0;i<=4;i++){
   box(land,wood,10+s*4.87,.88,269+i*2.5,.41,1.77,.41);
   box(land,gold,10+s*4.87,1.8,269+i*2.5,.42,.14,.42)
  }
  for(let s of [-1,1])box(land,cream,10+s*4.93,.72,274,.32,1.47,10);
  floor(81,413,46,73,0x3791b2,.064);floor(19,451,146,27,0x3d92b4,.073);
  for(let i=0;i<36;i++){
   const z=380+r()*52;box(land,0xe2fbef,59+r()*22,.127,z,1+r()*4,.045,.12)
  }
  for(let i=0;i<23;i++){
   const x=-59+155*r(),z=211+r()*53;
   if(x< -41||x>81||z<212)tube(land,0x607978,x,6,z,1.6,11+r()*7,15+r()*23,8)
  }
  for(let i=0;i<12;i++){
   const x=39+i%4*9,z=234+Math.floor(i/4)*8,age=Math.min(4,4+farm.day-woods.trees[i]);
   tube(land,wood,x,.45+age*.36,z,.29,.52,.84+age*.78,8);
   if(age>0)for(let k=0;k<3;k++)tube(land,ice&&k===2?cream:[0x1b5342,0x327055,0x5b975e][k],x,age*(.73+k*.38),z,.09,age*(.74-k*.13),age*.95,9)
  }
  const bank=group(a.scene);
  for(let i=0;i<18;i++){
   const x=-44+i*7.7;
   if(Math.abs(x-10)>7)for(let s of [-1,1])gem(bank,s>0?0x648f53:0x547947,x,.45,274+5*s,1.04,1.25,1.6);
   for(let k=0;k<3;k++)if(Math.abs(x-10)>6)gem(bank,0x9aac68,x,.24,365+r()*7,.26,.72,.26)
  }
  for(let i=0;i<150;i++){
   const x=r()*130-43,z=210+r()*178;
   if(Math.abs(x-10)<6||x< -5&&x> -30||x>16&&z>290&&z<350||[215,223,258,274,284,292,327,345,353,361].some(v=>Math.abs(z-v)<5))continue;
   const k=ice?0xe6f1f2:seasonIndex()===2?0xb8833c:0x649948;
   for(let j=-1;j<=1;j++)gem(bank,k,x+j*.36,.24,z,.62,.64+r()*.46,.43);
   if(!ice&&i%3===0)gem(bank,i%2?0xffeba2:0xffbb91,x,.63,z,.38,.36,.38)
  }
  batch(a,bank,horizon.leaves);
  for(let i=0;i<30;i++){
   box(land,wood,-36+i*4.19,.131,427,.36,.105,4);
   if(i%3===0)box(land,cream,-36+i*4.19,.159,414,1.8,.05,.25)
  }
  for(let s of [-1,1])box(land,ink,20,.24,427+1.35*s,142,.12,.16);
  for(let i=0;i<5;i++){
   const x=18+i*7;box(land,i%2?blue:red,x,1.84,405,6.7,3.68,3.04);
   for(let j=-3;j<=3;j++)box(land,ink,x+j*.83,1.86,406.57,.08,3.49,.09)
  }
  const loco=group(a.scene);
  for(let i=0;i<5;i++){
   box(loco,i?i%2?red:green:ink,-i*7.57,1.9,0,7,2.51,3.38);
   if(!i){tube(loco,ink,1.95,3.75,0,.48,.38,2);box(loco,gold,-2.12,3.52,0,2.78,2.96,3.56);box(loco,blue,-2.12,3.94,.01,2.65,.99,3.65)}
   for(let j of [-1,1])tube(loco,ink,-i*7.57+j*2.28,.79,0,.79,.79,3.57,12).rotation.x=pi/2
  }
  batch(a,loco);c.train=loco;
  const boat=group(a.scene,70,0,405);
  box(boat,ink,0,.68,0,8,1.88,23);box(boat,cream,0,2.84,7,7,3.2,5);box(boat,blue,0,4.17,7,7.12,1,5.12);
  for(let i=0;i<3;i++)box(boat,i===0?red:gold,0,2.31,-8+4*i,6,2.96,3.7);
  batch(a,boat);c.boat=boat;
  building(a,-22,407,red,'Union freight',()=>freight());
  building(a,41,421,blue,'Port Penny',()=>freight());
  building(a,57,264,green,'Timber yard',()=>freight());
  sign(a,10,207,'South county','#9f472b',8);
  industry.mount(a);homelands.mount(a);
  const water=group(a.scene,-41,.09,105);
  if(h.pond||h.reservoir){
   oval(water,0xc4a568,0,0,0,14,.25,20,16);
   const reflection=oval(water,0x4dabc8,0,.06,0,12.6,.28,18,24);
   for(let k=0;k<20;k++)gem(water,0x699054,6.25*Math.cos(k*1.257),.23,9*Math.sin(k*1.257),.97,.79,1.05);
   batch(a,water);c.pond=water;
   for(let k=0;k<8;k++)c.shimmer.push(box(a.scene,0xb0e4df,-41,.31,99+k*1.48,2.6,.024,.11))
  }
  if(h.reservoir||h.barrel)for(const x of [-45,-41]){
   tube(land,steel,x,1.7,90,1.83,1.83,3.4,14);tube(land,blue,x,3.41,90,1.72,1.72,.08,14)
  }
  if(h.pump){box(land,red,-35,1,99,1.28,2,1.84);tube(land,ink,-35,2.04,99,.32,.36,.68)}
  for(const i of Object.keys(h.pipes)){
   const f=machinery.sections[i];if(!f)continue;
   const x=f.x-f.half-1.37;
   tube(land,blue,x,.36,f.south,.31,.31,.72);
   box(land,cream,x,.76,f.south,1.2,.1,.14)
  }
  for(let i=0;i<5;i++){
   const v=vehicle(a.scene,['bus','post','van','car','van'][i],[gold,red,green,blue,red][i]);
   a.batched.push(v.children[0]);
   const z=i<2?12:193+(i-2)*69;
   c.traffic.push(loop(v,[[8,z],[8,z+(i<2?166:67)],[12,z+(i<2?166:67)],[12,z]],5.72,63*i))
  }
  for(let i=0;i<7;i++){
   const animal=wildModel([1,3,0][i%3]);a.scene.add(animal.root);
   const origin=V(i%2?15:5,.081,8+58*i);
   animal.root.position.copy(origin);animal.root.scale.multiplyScalar(1.63);
   c.wild.push({...animal,origin})
  }
  batch(a,land,farmstead.scenery);c.road=land;
  const particles=new T.BufferGeometry(),spots=new Float32Array(3*200);
  particles.setAttribute('position',new T.BufferAttribute(spots,3));
  c.sky=new T.Points(particles,new T.PointsMaterial({size:horizon.hazard(farm.day)==='Hail'?.22:seasonIndex()===3?.18:.093,color:seasonIndex()===3?0xffffff:0xdaf3ff,transparent:true,opacity:.85}));
  c.sky.frustumCulled=false;a.scene.add(c.sky);
  c.flag=group(a.scene);tube(c.flag,0x36a988,0,.19,0,2,2,.13,16);
  for(let s of [-1,1])box(c.flag,gold,s*.68,3.8,0,.38,2.02,.2,s*.83);
  c.flag.visible=false
 }
 const steel=0x849ba5;
 function hit(a,ray){
  for(const {g,fn} of a.county.hits)if(g.visible&&ray.intersectObject(g,true).length){
   a.ops.halt();fn();return true
  }
  return false
 }
 function tick(a,dt,speed){
  const p=a.p,t=a.time,c=a.county,weather=forecast(farm.day);
  surface.time.value=t;surface.windClock.value=quietMotion.matches?0:t*horizon.wind(farm.day);
  for(const fn of c.traffic)fn(t,p,h.quality?59:29);
  c.train.position.set((t*8)%211-74,0,427);c.boat.position.y=.17*Math.sin(t*1.31);
  c.shimmer.forEach((o,i)=>{o.visible=h.quality>0;o.position.x=-41+1.3*Math.sin(i*13+t);o.scale.x=1.4+.76*Math.sin(t*1.8+i)});
  for(const w of c.wild){
   const q=w.root.position;w.root.visible=dist(p,q)<45;if(!w.root.visible)continue;
   const scared=a.driving&&speed>1&&dist(p,q)<9;
   const x=scared?q.x+(q.x>p.x?10:-10):w.origin.x+6*Math.sin(t*.44+w.origin.z);
   const step=clamp(x-q.x,-dt*(scared?9:2.4),dt*(scared?9:2.4));
   q.x=clamp(q.x+step,-5,27);w.root.rotation.y=nearAngle(w.root.rotation.y,step>0?pi/2:-pi/2,dt*9);
   for(const b of w.feet)b.leg.rotation.x=.47*b.f*b.s*Math.sin(t*(scared?17:8))
  }
  c.sky.visible=!!weather&&h.quality!==0&&!quietMotion.matches;
  if(c.sky.visible){
   const pts=c.sky.geometry.attributes.position;
   for(let i=0;i<pts.count;i++)pts.setXYZ(i,p.x+Math.sin(i*37)*14+Math.sin(t+i),18-((t*(weather===3?2:11)+i*33.3)%18),p.z+Math.sin(i*167)*15);
   pts.needsUpdate=true
  }
  const dest=a.trip?.points?.at(-1)||a.goal;
  c.flag.visible=!!(a.trip&&dest);if(c.flag.visible)c.flag.position.copy(dest);
  if(a.trip&&c.to!=null){
   const end=stops[c.to];
   if(a.trip.label===end[0]){
    const left=Math.ceil(Math.hypot(end[1]-p.x,end[2]-p.z))+' m · GPS';
    if(c.distance!==left){c.distance=left;$('#acMap small').textContent=left}
   }
  }else c.to=null;
  const near=nearest(p),id=stops.indexOf(near);
  if(Math.hypot(p.x-near[1],p.z-near[2])<6){
   if(!h.visited.includes(id)&&!a.trip&&!a.utility)discover(id);
   if(c.here!==id&&!a.utility&&!a.job&&!a.trip)a.ops.notice(near[0]+(simpleUI.on?' · Open Menu, then GPS':' · Tap GPS for services'),2.5);
   c.here=id
  }else c.here=null;
  if(!a.job&&!a.utility&&!a.trip&&!a.operator&&!a.tow&&p.z>208){
   const off=p.z<a.field.north-7||p.z>a.field.south+7||Math.abs(p.x-a.field.x)>a.field.half+5;
   if(off&&c.label!==id){c.label=id;$('#acMap b')?.remove();$('#acMap').classList.remove('acWithMark');$('#acMap span').textContent=near[0]+' ▾';$('#acMap small').textContent='County roads · Fields'}
   if(!off&&c.label!=null){c.label=null;a.ops.paint()}
  }else if(c.label!=null){c.label=null;if(!a.job&&!a.trip&&!a.utility)a.ops.paint()}
  industry.tick(a,dt);homelands.tick(a,dt)
 }
 function clear(a){
  const c=a.county;if(!c)return;
  c.sky.geometry.dispose();c.sky.material.dispose()
 }
 return {map,stops,visit,nearest,service,blocked,route,mount,tick,hit,clear,property,freight,batch,building,sign,woods,buildVillage,village,villageTap,town,dawn,repair}
})();
