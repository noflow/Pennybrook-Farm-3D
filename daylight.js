'use strict';
// Small, bounded details. Reuse all moving props between visits.
const daylight=(()=>{
 let scale=1,previous=0,count=0,slow=0,check=0;
 function frame(now){
  const ms=now-previous;previous=now;
  if(!mobile||panel.open||room||!moveSpeed||ms>150||ms<1)return;
  slow+=ms;count++;
  if(count<90||now<check)return;
  const average=slow/count;
  count=slow=0;
  const next=clamp(scale+(average>35?-.1:average<21?.05:0),.7,1);
  if(Math.abs(next-scale)>.01){scale=next;resize();check=now+5000}
 }
 const goods=new Map(),shoal=[],flies=[],leaves=[];
 let hoe,item,until=0,seat,shaking,fruit,traffic,horse;
 function boxLoad(g,kind){
  if(kind==='logs'){
   for(const [x,y] of [[-.09,0],[.09,0],[0,.145]]){
    rod(g,timber,[-.39,y,x],[.39,y,x],.101,9);
    for(const s of [-1,1])rod(g,0xffcf87,[s*.39,y,x],[s*.403,y,x],.084)
   }
  }else if(kind==='bucket'){
   tube(g,0x4e92aa,0,0,0,.223,.163,.325);tube(g,0x93ecff,0,.161,0,.202,.202,.011);
   ring(g,0xf1d693,0,.16,0,.221,.023)
  }else if(kind==='hay'){
   box(g,0xf2bc49,0,0,0,.716,.347,.37);
   for(const s of [-1,1])box(g,0x866135,s*.22,0,0,.044,.362,.391)
  }else{
   for(let i=0;i<4;i++)box(g,i%2?honey:0xb56839,0,.061*i-.106,0,.59+i*.034,.064,.374+i*.024);
   for(let i=0;i<5;i++){
    const x=.114*(i-2),z=i%2?.096:-.061;
    oval(g,kind==='fruit'?0xec4334:0xff8c29,x,.114,z,.191,.211,.188);
    gem(g,0x54a349,x+.018,.244,z,.108,.133,.078)
   }
  }
 }
 function carry(kind,time=10){
  if(item)item.visible=false;
  if(!goods.has(kind)){
   const g=group(hero.body,0,.239,.529);
   boxLoad(g,kind);bake(g,false);goods.set(kind,g)
  }
  item=goods.get(kind);hero.body.add(item);until=clock+time;seat=null
 }
 function sit(side){
  closePanel();stopMoving();dismount();
  seat={x:21.95,z:townZ+5.47*side};
  heading=pi/2;autoYaw=pi*.33;pitch=.29;zoom=5.7;
  tell('Move to stand up','boot')
 }
 function pose(p,dt){
  if(work?.type==='hoe'){
   if(!hoe){
    hoe=group(hero.root);
    rod(hoe,0xaa6537,[0,0,-.39],[0,0,.731],.032);
    box(hoe,0x8ac5c0,0,-.096,.72,.28,.253,.044).rotation.x=.27;
    box(hoe,cream,0,-.228,.69,.28,.04,.048);
    bake(hoe,false)
   }
   if(hoe.parent!==hero.root)hero.root.add(hoe);
   const u=quietMotion.matches?1:span(work.elapsed,.06,.37,.61,.941);
   hoe.visible=true;hoe.position.set(.074,.94-.38*u,.482);
   hoe.rotation.x=-.32+.82*u;p.carry=1
  }else if(hoe)hoe.visible=false;
  if(seat){
   if(room||destination||moveSpeed||work||lift||p.riding||greenroads.driving||dist(pos,seat)>2.4)seat=null;
   else{
    hero.root.position.set(seat.x,.081,seat.z);hero.root.rotation.y=pi/2;
    p.seated=true;p.wave=quietMotion.matches?0:Math.max(0,Math.sin(clock*1.4))**4
   }
  }
  if(item){
   if(item.parent!==hero.body)hero.body.add(item);
   item.visible=clock<until&&!work&&!p.riding&&!greenroads.driving&&!p.seated&&!lift;
   if(item.visible){p.carry=1;item.rotation.x=-hero.body.rotation.x}
  }
  if(!p.carry&&!p.seated&&!work&&!moveSpeed&&!p.riding&&!quietMotion.matches&&active?.kind==='friend')
   p.wave=.9*Math.max(0,Math.sin(clock*1.9))**5
 }
 function pick(tree,id){
  if(shaking)shaking.tree.tree.rotation.z=0;
  shaking={tree,time:clock};fruit.visible=!quietMotion.matches;
  fruit.position.set(tree.x,2,tree.z);carry('fruit',5)
 }
 function roadside(){
  traffic=group(world);
  // One van, tractor or horse cart on the post road at a time.
  const van=group(traffic),tractor=group(traffic),cart=group(traffic);
  horse=makeHorse(mounts[0],cart);horse.root.position.z=1.4;horse.shade.position.z=1.4;
  for(const [g,i] of [[van,0],[tractor,1],[cart,2]]){
   const body=group(g),paint=[0x2a918b,0xc34d2c,0xbb743f][i];
   box(body,paint,0,.59,-.25,1.34,.47,2.48);
   if(i===2){
    for(let s of [-1,1])rod(body,timber,[s*.6,.67,0],[s*.6,.98,1.74],.052);
    for(const z of [-.96,-.43])boxLoad(group(body,0,.965,z),'hay')
   }else{
    box(body,paint,0,.78,.8,1.37,.63,1.3);
    box(body,0x82c4ca,0,1.39,.12,1.23,.75,.984);
    box(body,cream,0,1.84,.12,1.46,.15,1.17);
    for(const s of [-1,1]){
     box(body,paint,s*.603,1.39,.597,.08,.85,.069);
     oval(body,0xffe884,s*.434,.833,1.46,.223,.24,.091)
    }
    if(i)tube(body,ink,.405,1.43,1.01,.069,.074,.861);
    else box(body,0xffd490,0,1.25,-.95,1.46,1.31,1.36)
   }
   for(const s of [-1,1])for(const k of [-1,1]){
    const r=i===1&&k<0?.571:.386;
    rod(body,ink,[s*.509,r,k*.879],[s*.819,r,k*.879],r,14);
    rod(body,cream,[s*.82,r,k*.879],[s*.835,r,k*.879],r*.52,10)
   }
   bake(body,false)
  }
 }
 function scenery(){
  const crags=group(world);
  for(let j=0;j<48;j++){
   const x=-91+j*2.19,h=2.51+Math.sin(j*.45)*1.24+1.04*Math.cos(j*4.3);
   gem(crags,0x867965,x,.17,-41.6,4.8,h*2.1,4.47,1);
   gem(crags,0x92b453,x,h*.87,-41.57,4.79,.88,4.35,1)
  }
  for(const side of [-1,1])for(let j=0;j<29;j++){
   const z=j*2.36-37;
   if(Math.abs(z-bridgeZ)<2.2||Math.abs(z-2.2)<1.65)continue;
   const x=riverX(z)+side*1.9;
   gem(crags,0xb7b985,x,.04,z,.39,.26,1.45,1);
   if(j%2===0)living.flower(crags,x,z,side>0?0xffeaab:0xf89299)
  }
  bake(crags,false);
  for(let j=0;j<4;j++){
   const g=group(world);
   for(let i=0;i<27;i++){
    const x=riverX(i*2.42-35)+1.88*(j%2?-1:1),z=i*2.42-35;
    if(Math.abs(z-bridgeZ)<2||Math.abs(z-2.2)<2)continue;
    for(let s of [-1,1])gem(g,[0x86af33,0x519d58,0xa9ce63,0x629740][j],x+s*.09,.15,z+j*.126,.093,.47,.088).rotation.z=.38*s;
   }
   bake(g,false);leaves.push(g)
  }
  for(let i=0;i<8;i++){
   const body=group(world),fin=group(body,0,0,-.232);
   gem(fin,0xf59e48,0,0,-.08,.202,.091,.207);bake(fin,false);
   const part=group(body);oval(part,i%2?0xe39939:0x176171,0,0,0,.187,.073,.51);
   for(const s of [-1,1])oval(part,ink,.057*s,.022,.134,.04);
   bake(part,false);
   const wake=ring(world,0xcfffee,0,.055,0,.27,.012);wake.rotation.x=-pi/2;
   shoal.push({body,fin,wake})
  }
  const lamp=new T.SpriteMaterial({color:0xffed65,map:soft,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
  for(let j=0;j<26;j++){
   const star=new T.Sprite(lamp);world.add(star);flies.push(star)
  }
 }
 function build(){
  fruit=group(world);
  for(let i=0;i<2;i++)oval(fruit,0xf16539,.28-i*.57,.19*i,0,.213);
  bake(fruit,false);fruit.visible=false;
  roadside();scenery();
  for(const s of [-1,1]){
   const b=ownWorld.point('bench'+s,'Sit and wave','heart',22.75,townZ+s*5.47,()=>sit(s));
   b.local=true;b.h=.76;b.r=1.12
  }
 }
 function tick(dt){
  sound.foley(dt);
  const t=quietMotion.matches?0:clock;
  if(shaking){
   const u=clamp((clock-shaking.time)/.95,0,1),{x,z,tree}=shaking.tree;
   tree.rotation.z=t?.093*Math.sin(20*u)*(1-u):0;
   fruit.position.set(mix(x,pos.x,u),2.29-2.09*u*u+.13*Math.abs(Math.sin(7*u)),mix(z,pos.z,u));
   if(u===1){fruit.visible=false;shaking=null}
  }
  if(room)return;
  const daylight=farm.minutes<1110;
  const m=farm.minutes-420,i=Math.floor(m/33)%3,u=m%33/33;
  const v=(i===1?1:-1),z=-3.8+v*(u-.5)*28;
  traffic.visible=!!t&&daylight&&Math.abs(pos.x-29)<30&&Math.abs(z+3.8)<10.9;
  if(traffic.visible){
   traffic.position.set(29.45-.94*Math.exp(-.41*(z+10)**2),.06,z);traffic.rotation.y=v===1?0:pi;
   traffic.scale.setScalar(.81*Math.min(1,(10.9-Math.abs(z+3.8))/1.63));
   traffic.children.forEach((o,n)=>o.visible=n===i);
   if(i===2)animateMount(horse,dt,t,.61,0,false,false)
  }
  for(const [i,g] of leaves.entries())g.position.x=t?.072*horizon.wind(farm.day)*Math.sin(2.4*t+i):0;
  for(const [j,{body,fin,wake}] of shoal.entries()){
   const phase=.41*t+j*8.7,z=(j<4?4:-14)+j%4*1.47+2.13*Math.sin(phase);
   body.visible=Math.abs(pos.x-10)<18&&Math.abs(pos.z-z)<18;
   wake.visible=body.visible&&!!t;
   if(!body.visible)continue;
   body.position.set(riverX(z)+.94*Math.cos(phase),.039,z);
   body.rotation.y=Math.atan2(-.94*Math.sin(phase),2.13*Math.cos(phase));
   fin.rotation.y=.51*Math.sin(12*t+j);wake.position.set(body.position.x,.057,z);
   wake.scale.setScalar(.36+.38*((t+j*.63)%2))
  }
  for(const [j,star] of flies.entries()){
   star.visible=!daylight&&!rains(farm.day)&&seasonIndex()!==3;
   if(!star.visible)continue;
   star.position.set((j%2?7:-7)+3.5*Math.sin(j*13+.47*t),.74+Math.cos(j+.77*t)*.38,1+5*Math.cos(j*7+.29*t));
   star.scale.setScalar(.12+.097*Math.sin(j+t*2.41))
  }
 }
 return {carry,pose,boxLoad,build,pick,tick,frame,resolution:()=>scale}
})();