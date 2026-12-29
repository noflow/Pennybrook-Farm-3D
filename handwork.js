'use strict';
// Reusable field props. A job never changes inventory from its animation.
const handWork=(()=>{
 const hand=V(),target=V(),produce=new Map();
 let layer,pouch,grains,dirt,picking,last;
 function prepare(){
  layer=group(world);
  grains=Array.from({length:6},()=>oval(layer,0xffdb83,0,0,0,.124,.099,.091,7));
  dirt=Array.from({length:13},(_,i)=>gem(layer,[0x874028,0xc67b3a,0x60301f][i%3],0,0,0,.112,.1,.12));
  pouch=group(layer);
  box(pouch,0xffefb5,0,0,0,.37,.47,.094);
  for(const d of [-1,1]){
   box(pouch,0x217363,0,.144,.05*d,.343,.104,.027);
   oval(pouch,0xf87827,0,-.062,.059*d,.18,.22,.044);
   gem(pouch,0x77af36,-.049,.038,.06*d,.105,.129,.052)
  }
  bake(pouch,false)
 }
 function sprigs(id){
  if(!produce.has(id)){
   const g=group(layer);
   if(id>=0&&seeds[id])crop(g,id,seeds[id].days);
   else for(let j=-1;j<2;j++)living.flower(g,j*.189,0,0xff8398,.59);
   produce.set(id,bake(g,false))
  }
  return produce.get(id)
 }
 function paint(job,u){
  const type=job?.type;
  if(room||quietMotion.matches||!['plant','hoe','harvest'].includes(type)){
   if(layer)layer.visible=false;last=null;return
  }
  if(!layer)prepare();
  if(job!==last){
   if(picking)picking.visible=false;
   picking=type==='harvest'&&job.cropId!=null?sprigs(job.cropId):null;last=job
  }
  layer.visible=u<.999;
  const {x,z}=job.s,y=ground(x,z);
  hero.leftHand.localToWorld(hand.set(0,-.293,.076));
  pouch.visible=type==='plant'&&u<.83;
  if(pouch.visible){
   pouch.position.copy(hand);pouch.rotation.set(-.74*span(u,.11,.31,.66,.81),heading,.35+u*.88);
   pouch.scale.setScalar(span(u,0,.14,.69,.83))
  }
  for(let i=0;i<grains.length;i++){
   const g=grains[i],v=(u-.185-i*.054)/.384;
   g.visible=type==='plant'&&v>0&&v<1;
   if(g.visible){
    target.set(x+(i%2?.29:-.29),y+.07,z+((i>>1)-1)*.34);
    g.position.copy(hand).lerp(target,v);g.position.y+=1.12*v*(1-v);
    g.rotation.z=i+4*v
   }
  }
  if(picking){
   picking.visible=u<.933;
   const v=easeInto(.263,.904,u);
   picking.position.set(x,y-.133,z).lerp(hand,v);picking.position.y+=.55*Math.sin(pi*v);
   picking.rotation.y=.73*v;picking.scale.setScalar(1-.893*v)
  }
  for(let j=0;j<dirt.length;j++){
   const chip=dirt[j],v=(u-(type==='plant'?.56:.308)-j*.009)/.34;
   chip.visible=v>0&&v<1;
   if(!chip.visible)continue;
   const r=(.127+v*(.35+.063*(j%4)))*(type==='plant'?.71:1);
   chip.position.set(x+r*Math.cos(j*2.4),y+.121+v*(1-v)*(type==='plant'?.65:1.11+(j%4)*.37),z+r*Math.sin(j*2.4));
   chip.rotation.x=j+v*5;chip.scale.set(.117,.10,.13).multiplyScalar(1-v*v)
  }
 }
 return {paint}
})();
