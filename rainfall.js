'use strict';
// Repeatable snow cover on revisiting a save. Weight fresh flakes by the
// in-game hour and allow some of yesterday's snow to melt on clear days.
const rainfall=(()=>{
 const roofs=[],dummy=new T.Object3D();
 let drops,splashes,lastStorm=-1;
 const roadPaint=paintMaterial(new T.MeshLambertMaterial({vertexColors:true}),'trail');
 function pack(day,minutes){
  if(seasonIndex(day)!==3)return 0;
  let cover=.11;
  for(let d=day-(day-1)%7;d<=day;d++){
   const step=forecast(d)===3?.435:-.136;
   cover=clamp(cover+step*(day===d?clamp((minutes-420)/836,0,1):1),0,1)
  }
  return cover
 }
 // Pack one signed lane coordinate on each trail vertex. A zero marks
 // unrelated objects in the same batch, such as flowers and fence posts.
 function bakeLane(parent,shadow=true){
  const edges=[];
  let count=0;
  parent.traverse(o=>{
   if(!o.isMesh)return;
   if(o.userData.lane)edges.push([count,o.userData.lane]);
   count+=o.geometry.attributes.position.count
  });
  if(!edges.length)return bake(parent,shadow,solid,1.36);
  bake(parent,shadow,roadPaint,1.36);
  const offset=new Float32Array(count);
  for(const [start,data] of edges)offset.set(data,start);
  parent.children[0].geometry.setAttribute('lane',new T.BufferAttribute(offset,1));
  return parent
 }
 function eave(frame,x,y,z,w,d,overhang=false){
  roofs.push({frame,x,y,z,w,d,overhang})
 }
 function build(){
  const run=new T.MeshBasicMaterial({color:0xd6f5ff,transparent:true,opacity:.73,depthWrite:false});
  const hit=new T.MeshBasicMaterial({color:0xc8f5ff,transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide});
  drops=new T.InstancedMesh(new T.OctahedronGeometry(1),run,88);
  splashes=new T.InstancedMesh(new T.RingGeometry(.73,1,9),hit,88);
  for(const o of [drops,splashes]){
   o.visible=false;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);world.add(o)
  }
 }
 function drip(t,storm,wet){
  let a=0,b=0;
  if(wet&&!quietMotion.matches){
   const cap=[25,55,88][horizon.h.quality];
   for(let i=0;i<roofs.length;i++){
    const {frame,x,y,z,w,d,overhang}=roofs[i];
    if(!frame.visible||dist(frame.position,pos)>18)continue;
    const theta=frame.rotation.y,c=Math.cos(theta),s=Math.sin(theta);
    const n=Math.ceil(Math.hypot(w,d)*(storm?2.73:1.44));
    for(let j=0;j<n&&a<cap&&b<cap;j++){
     const seed=i*27+j*17.626;
     const speed=(storm?1.46:1.09)+.194*Math.sin(seed*3);
     const u=(t*speed+seed)%1,f=(j+.5+.294*Math.cos(seed+Math.floor(t*speed+seed)))/n-.5;
     const px=frame.position.x+c*(x+f*w)+s*(z+f*d)+.154*u*u;
     const pz=frame.position.z-s*(x+f*w)+c*(z+f*d);
     const end=overhang?.184:.035;
     if(u<.758){
      const v=u/.758;
      dummy.position.set(px,mix(y,end,v*v),pz);
      dummy.scale.set(.019,.032+.112*v,.019);dummy.rotation.set(0,0,.065);
      dummy.updateMatrix();drops.setMatrixAt(a++,dummy.matrix)
     }else{
      const v=(u-.758)/.242;
      dummy.position.set(px,end+.016,pz);
      dummy.scale.setScalar(.026+.119*v);dummy.rotation.set(-pi/2,0,0);
      dummy.updateMatrix();splashes.setMatrixAt(b++,dummy.matrix)
     }
    }
   }
  }
  drops.count=a;splashes.count=b;drops.visible=a>0;splashes.visible=b>0;
  if(a)drops.instanceMatrix.needsUpdate=true;if(b)splashes.instanceMatrix.needsUpdate=true
 }
 function tick(t,w){
  const snow=surface.snowPack.value=pack(farm.day,farm.minutes);
  const wet=w===1||w===2;
  surface.saturation.value=wet?.52+.48*clamp((farm.minutes-420)/183,0,1):
    !snow&&farm.day>1&&rains(farm.day-1)?.54*clamp((683-farm.minutes)/263,0,1):0;
  const bolt=sky.material.uniforms.bolt.value;
  bolt.z=0;
  if(w===2&&!quietMotion.matches){
   const seq=Math.floor(t/16),u=t%16-1.18;
   if(lastStorm!==seq){
    lastStorm=seq;
    const angle=yaw+.29*Math.cos(seq*1.91+farm.day*.217);
    bolt.x=-Math.sin(angle);bolt.y=-Math.cos(angle)
   }
   if(Math.abs(u)<.72)bolt.z=Math.exp(-u*u*17);
   ambient.intensity+=.314*bolt.z
  }else lastStorm=-1;
  if(drops)drip(t,w===2,wet)
 }
 return {pack,bakeLane,eave,build,tick,get rainCount(){return drops.count+splashes.count}}
})();
