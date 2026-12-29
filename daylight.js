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
 const goods=new Map(),shoal=[],leaves=[];
 let hoe,item,until=0,seat,shaking,fruit;
 function boxLoad(g,kind){
  if(kind==='basket'){
   marketDay.wicker(g,0,0,0);
   for(let i=-1;i<2;i++){
    oval(g,i===0?0xd94627:0xffa621,i*.171,.204,0,.213,.22,.231);
    gem(g,0x61943e,i*.183,.335,0,.092,.123,.081)
   }
  }else if(kind==='logs'){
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
  for(let i=0;i<19;i++)shoal.push(shallows.trout(world,i));

 }
 function build(){
  fruit=group(world);
  for(let i=0;i<2;i++)oval(fruit,0xf16539,.28-i*.57,.19*i,0,.213);
  bake(fruit,false);fruit.visible=false;
  scenery();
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

  for(const [i,g] of leaves.entries())g.position.x=t?.072*horizon.wind(farm.day)*Math.sin(2.4*t+i):0;
  shallows.swim(shoal,t);

 }
 return {carry,pose,boxLoad,build,pick,tick,frame,resolution:()=>scale}
})();