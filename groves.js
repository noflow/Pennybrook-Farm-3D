'use strict';
// Tree species are a pure function of the original site. Chopping, save
// keys and the stream of random numbers used for berries stay independent.
const groves=(()=>{
 const appleTree=1,birch=2,maple=3,spruce=4,cedar=5;
 const paints=new Map();
 function paint(id){
  if(!paints.has(id))paints.set(id,paintMaterial(new T.MeshLambertMaterial({vertexColors:true}),'foliage',id));
  return paints.get(id)
 }
 function species(x,z,pine){
  const hash=brushSeed((9197*x+6143*z)|0)();
  if(pine)return hash<.58?spruce:cedar;
  if(x>=-18&&x<=9&&z>=-10&&z<=12)return appleTree;
  return hash<.45?birch:hash<.8?maple:appleTree
 }
 function detail(p,id){
  const r=brushSeed((3519*p.position.x+8171*p.position.z)|0);
  const pale=id===birch,bark=pale?0xeddfbf:0x73432b;
  if(id>=spruce){
   for(let h=0;h<3;h++)for(let j=0;j<5;j++){
    const a=j*tau/5+.73*h,dx=Math.cos(a),dz=Math.sin(a),off=1.42-h*.21;
    rod(p,0x67402c,[0,1.56+h,0],[dx*off,1.37+h,dz*off],.066,5,.019);
    if(id===cedar){
     const whorl=gem(p,h===0?0x226050:h===1?0x307755:0x509455,dx*off,1.63+h,dz*off,1.32,.65,1.42);
     whorl.rotation.z=dx*.32;
     for(let i=-1;i<=1;i++){
      const tx=Math.cos(a+i*.245),tz=Math.sin(a+i*.245);
      gem(p,0x347465,tx*(off+.38),1.39+h,tz*(off+.38),.64,.88,.73)
     }
    }
   }
   if(id===cedar)for(let j=0;j<4;j++){
    const a=j*2.39;gem(p,0x569967,Math.cos(a)*.37,4.37,Math.sin(a)*.37,.87,1.21,.9)
   }
   return
  }
  if(pale){
   tube(p,bark,0,1.172,0,.182,.297,2.4,10);
   for(let j=0;j<20;j++){
    const a=j*2.39,h=.16+r()*1.91,d=.301-h*.049;
    const knot=gem(p,0x534138,d*Math.sin(a),h,d*Math.cos(a),.18+r()*.12,.04+r()*.032,.067);
    knot.rotation.y=a
   }
  }
  // Y-shaped branches visible between the clustered leaf sprays.
  for(let j=0;j<8;j++){
   const a=j*2.4,t=1.74+r()*.76,v=.72+r()*.36,m=.85+r()*.37;
   const joint=[v*Math.cos(a),t,v*Math.sin(a)];
   rod(p,bark,[0,1+r()*.41,0],joint,.115,6,.061);
   for(let k of [-1,1]){
    const b=a+.244*k,tip=[(v+m)*Math.cos(b),t+.45+r()*.73,(v+m)*Math.sin(b)];
    rod(p,bark,joint,tip,.063,5,.022);
    if(id===maple)gem(p,k===1?0x78ab35:0x5a9032,...tip,1,.831,1.2);
    else if(id===appleTree)for(let i=0;i<4;i++){
     const x=tip[0]+.131*Math.cos(i*1.57),z=tip[2]+.11*Math.sin(i*1.57);
     gem(p,0xff36c9,x,tip[1]+.097*(i%2),z,.25,.171,.234)
    }
   }
  }
 }
 function finish(p,id){
  bake(p,true,paint(id),1.49);
  const geo=p.children[0].geometry,ps=geo.attributes.position;
  if(id===birch||id===cedar||id===maple){
   const tall=id===birch?1.27:id===cedar?.9:.97;
   const wide=id===birch?.677:id===cedar?1.02:1.129;
   for(let i=0;i<ps.count;i++){
    const y=ps.getY(i),s=mix(1,wide,clamp((y-.87)*1.18,0,1));
    ps.setXYZ(i,ps.getX(i)*s,y+(tall-1)*Math.max(0,y-1.27),ps.getZ(i)*s)
   }
   geo.computeBoundingSphere()
  }
  p.userData.species=id;return p
 }
 let leaves;
 const slots=[],node=new T.Object3D(),col=new T.Color();
 function build(){
  const g=geometry([0,0,-.7,-.39,.09,.031,0,0,.7,.41,.088,.114,0,.24,0],
   [0,1,4,1,2,4,2,3,4,3,0,4]);
  leaves=new T.InstancedMesh(g,new T.MeshLambertMaterial({side:T.DoubleSide}),80);
  leaves.instanceMatrix.setUsage(T.DynamicDrawUsage);leaves.frustumCulled=false;leaves.count=0;
  world.add(leaves)
 }
 function tick(){
  const season=seasonIndex();
  leaves.visible=!quietMotion.matches&&season!==3;
  if(!leaves.visible)return;
  let k=0,cap=[18,50,80][horizon.h.quality];
  const wind=horizon.wind(farm.day);
  for(let j=0;j<forest.length&&k<cap;j++){
   const s=forest[j];
   if(s.pine||s.age!==4||s.cover.fade>.34||dist(pos,s.anchor)>18)continue;
   const blossom=s.model.userData.species===appleTree&&season===0;
   const count=season===2?14:blossom?12:4;
   for(let i=0;i<count&&k<cap;i++){
    const phase=(j*97+i)*1.36,rate=.136+.039*(1+Math.sin(phase));
    const u=(clock*rate+.5+.48*Math.cos(phase))%1;
    const spin=phase+u*(6+wind*1.37);
    const x=s.anchor.x+Math.sin(phase)*s.size*1.51+u*u*wind*1.24+.56*Math.sin(spin);
    const z=s.anchor.z+Math.cos(phase)*s.size*1.51+.4*Math.cos(spin)+u*.68;
    const y=mix(3.84*s.size+s.root.position.y,uplands.height(x,z)+.048,Math.min(1,u*1.19));
    const sway=(1-clamp((u-.67)*5.59,0,1));
    node.position.set(x,y,z);node.rotation.set(Math.sin(spin*2.87)*sway,spin*.38,Math.cos(spin)*sway);
    node.scale.setScalar((blossom?.127:.182)*Math.min(1,10*u,9*(1-u)));
    node.updateMatrix();leaves.setMatrixAt(k,node.matrix);
    const c=blossom?(i%2?0xffb3ad:0xffecdb):season===2?[0xdf4925,0xffb130,0xc65620,0xe99220][i%4]:i%2?0x9ec443:0x609441;
    if(slots[k]!==c){leaves.setColorAt(k,col.setHex(c));leaves.instanceColor.needsUpdate=true;slots[k]=c}
    k++
   }
  }
  leaves.count=k;leaves.visible=k>0;if(k)leaves.instanceMatrix.needsUpdate=true
 }
 return {species,detail,finish,paint,build,tick}
})();
