'use strict';
// A single atlas and one reusable set of ground quads. Stamp from distance
// travelled, so making more frames never makes more tracks.
const hoofprints=(()=>{
 const limit=60,parts=3;
 let mesh,ink,uv,points,next=0,live=0,day=0;
 const steps=Array.from({length:limit},()=>({end:0}));
 const feet=[{side:1},{side:-1}];
 function atlas(){
  const c=document.createElement('canvas');c.width=384;c.height=128;
  const p=c.getContext('2d');
  p.fillStyle='#fff';p.strokeStyle='#fff';
  const oval=(x,y,a,b,r=0)=>{p.beginPath();p.ellipse(x,y,a,b,r,0,tau);p.fill()};
  p.globalAlpha=.46;
  oval(64,45,39,35);oval(64,96,30,21);
  p.globalAlpha=1;
  // Toe ridges and heel.
  for(let i=0;i<4;i++)for(let s of [-1,1]){
   p.save();p.translate(64+s*17,24+i*14);p.rotate(-.31*s);
   p.fillRect(-13,-4,26,8);p.restore()
  }
  p.fillRect(41,88,46,9);p.fillRect(44,103,40,8);
  // Paw pad and four angled toes.
  p.translate(128,0);
  oval(64,78,25,24);oval(47,92,19,15);oval(81,92,19,15);
  for(let s of [-1,1]){
   oval(64+15*s,30,12,18,s*.2);oval(64+42*s,51,11,16,s*.51)
  }
  p.translate(128,0);
  p.lineWidth=18;p.lineCap='round';p.beginPath();
  p.ellipse(64,65,41,46,0,.86,pi-.86,true);p.stroke();
  const tex=new T.CanvasTexture(c);
  return tex
 }
 function init(){
  const geo=new T.BufferGeometry(),indices=[];
  for(let i=0;i<limit*4;i+=4)indices.push(i,i+1,i+2,i,i+2,i+3);
  geo.setIndex(indices);
  const attr=(key,n)=>{
   const a=new T.BufferAttribute(new Float32Array(limit*4*n),n);
   a.setUsage(T.DynamicDrawUsage);geo.setAttribute(key,a);return a
  };
  points=attr('position',3);uv=attr('uv',2);ink=attr('color',4);
  const mat=new T.MeshBasicMaterial({map:atlas(),transparent:true,vertexColors:true,depthWrite:false});
  mesh=new T.Mesh(geo,mat);mesh.name='Footprints';mesh.frustumCulled=false;
  world.add(mesh)
 }
 const sand=new T.Color(0x925526),mud=new T.Color(0x452917),ice=new T.Color(0x50789a);
 function stamp(x,z,dx,dz,side,type){
  const pad=type===1,shoe=type===2;
  const offset=side*(pad?.114:shoe?.247:.152);
  x+=offset*dz;z-=offset*dx;
  const beach=z>33.6&&!onPier(x,z),snow=seasonIndex()===3,wet=rains(farm.day);
  if(!beach&&!wet&&!snow)return;
  const y=ground(x,z);
  if(y-uplands.height(x,z)>.092||beach&&z>tideLine(x)-.22)return;
  if(!mesh)init();
  const s=steps[next],base=next*4;
  next=(next+1)%limit;
  const h=shoe?.24:pad?.164:.241,w=shoe?.217:pad?.153:.166;
  const color=beach?sand:snow?ice:mud;
  const cover=surface.snowPack.value;
  s.end=clock+(beach?15:snow?12+cover*8:7);
  s.opacity=(beach?.63:snow?.58+.23*cover:.73)*(pad?1:.93);
  for(let j=0;j<4;j++){
   const u=Number(j>1),v=Number(j===1||j===2);
   const a=(u*2-1)*w,b=(v*2-1)*h;
   const px=x+a*dz+b*dx,pz=z-a*dx+b*dz;
   points.setXYZ(base+j,px,y+.049+uplands.height(px,pz)-uplands.height(x,z),pz);
   ink.setXYZW(base+j,color.r,color.g,color.b,s.opacity);
   uv.setXY(base+j,(type+u)/parts,v)
  }
  points.needsUpdate=uv.needsUpdate=true
 }
 function follow(i,p,dt){
  const f=feet[i],type=i?1:riding?2:0;
  if(!i&&lift||i&&!dog.root.visible){f.x=null;return}
  if(f.x!=null&&f.type===type){
   const dx=p.x-f.x,dz=p.z-f.z,d=Math.hypot(dx,dz);
   if(d>1.48)f.travel=0;
   else if(d>.001){
    const stride=i?.53:type===2?1.12:Math.max(pi/3,d/dt*pi/14.4);
    f.travel+=d;
    while(f.travel>=stride){
     f.travel-=stride;f.side*=-1;
     stamp(p.x-dx*f.travel/d,p.z-dz*f.travel/d,dx/d,dz/d,f.side,type)
    }
   }
  }else f.travel=0;
  f.type=type;f.x=p.x;f.z=p.z
 }
 function clear(){
  feet[0].x=feet[1].x=null;day=farm.day;
  if(!mesh)return;
  mesh.visible=false;next=live=0;
  for(const s of steps)s.end=0;
  ink.array.fill(0);ink.needsUpdate=true
 }
 function tick(dt){
  if(day!==farm.day)clear();
  if(room||greenroads.driving||voyage){
   if(mesh?.visible||feet[0].x!=null||feet[1].x!=null)clear();
   return
  }
  if(!live&&!rains(farm.day)&&seasonIndex()!==3&&pos.z<30&&dogPos.z<30)return;
  follow(0,pos,dt);follow(1,dogPos,dt);
  if(!mesh)return;
  live=0;
  for(let i=0;i<limit;i++){
   const s=steps[i];if(!s.end)continue;
   const left=s.end-clock,alpha=s.opacity*clamp(left/2.4,0,1);
   if(left<=0)s.end=0;else live++;
   for(let k=0;k<4;k++)ink.setW(i*4+k,alpha)
  }
  mesh.visible=live>0;ink.needsUpdate=true
 }
 return {tick,clear}
})();
