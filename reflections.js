'use strict';
// Detail adds silhouettes of the real animated models. The small, transparent
// pass never draws the water, HUD or world itself and shares the source buffers.
// Balanced and Battery keep the inexpensive sky and bank shading.
const reflections=(()=>{
 const pool=new T.Scene(),copies=[],plane=new T.Matrix4(),black=new T.Color(),last=V(1e3,1e3,1e3);
 const ink=new T.MeshBasicMaterial({vertexColors:true,color:0xd2dfef});
 const uniforms={reflected:{value:null},glassView:{value:new T.Matrix4()},poolLevel:{value:0}};
 let target,built=-1,used=0,previous=-1;
 function add(src){
  if(!src?.visible||!src.isMesh||!src.geometry.attributes.color||used>=40)return;
  let proxy=copies[used++];
  if(!proxy){
   proxy=new T.Mesh(src.geometry,ink);proxy.matrixAutoUpdate=false;pool.add(proxy);copies.push(proxy)
  }
  src.updateWorldMatrix(true,false);
  proxy.geometry=src.geometry;proxy.morphTargetInfluences=src.morphTargetInfluences;proxy.visible=true;
  proxy.matrix.multiplyMatrices(plane,src.matrixWorld);proxy.matrixWorldNeedsUpdate=true
 }
 function actor(root){
  if(!root?.visible)return;
  root.traverseVisible(o=>{
   if(o.isMesh&&!o.isInstancedMesh&&o.geometry.attributes.position.count>80)add(o)
  })
 }
 function draw(now){
  const level=uniforms.poolLevel;
  if(room||!world.visible||voyage||studio||horizon.h.quality!==2||daylight.resolution()<.85){
   level.value=0;return
  }
  const lake=Math.hypot(pos.x+68,pos.z+25)<15;
  if(!lake&&(Math.abs(pos.x-riverX(pos.z))>9.33||pos.z>33)){
   level.value=0;return
  }
  const h=lake?.118:.031+env.flow.water.position.y;
  if(!target){
   target=new T.WebGLRenderTarget(320,192,{depthBuffer:true,stencilBuffer:false});
   uniforms.reflected.value=target.texture
  }
  // Reproject the cached silhouettes while moving. Rebuild for fast turns
  // and teleports without waiting on the normal 12 Hz update.
  if(level.value===h&&now>previous&&now-previous<83&&last.distanceToSquared(camera.position)<.72&&built===treeRevision)return;
  previous=now;built=treeRevision;last.copy(camera.position);level.value=h;
  plane.makeScale(1,-1,1);plane.setPosition(0,2*h,0);
  used=0;
  if(!lake&&Math.abs(pos.z)<19)add(env.flow.bridge);
  if(Math.abs(pos.x-riverX(pos.z))<4.4||lake){
   actor(hero.root);
   if(pawShade.visible&&dist(pos,dogPos)<5)actor(dog.root)
  }
  for(const s of forest){
   if(s.age!==4||dist(s.anchor,pos)>18)continue;
   if(!lake&&Math.abs(s.anchor.x-riverX(s.anchor.z))>8)continue;
   add(s.model.children[0])
  }
  for(const a of animalsWild)if(a.root.visible&&dist(a,pos)<11){
   add(a.units.body?.children[0]);add(a.units.head?.children[0])
  }
  for(let j=used;j<copies.length;j++)copies[j].visible=false;
  camera.updateMatrixWorld();
  uniforms.glassView.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const initial=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),redraw=renderer.shadowMap.needsUpdate;
  renderer.getClearColor(black);
  try{
   renderer.shadowMap.needsUpdate=false;
   renderer.setRenderTarget(target);renderer.setClearColor(0,0);renderer.render(pool,camera)
  }finally{
   renderer.setRenderTarget(initial);renderer.setClearColor(black,alpha);
   renderer.shadowMap.needsUpdate=redraw
  }
 }
 return {uniforms,draw,get count(){return used}}
})();
