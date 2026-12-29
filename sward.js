'use strict';
// A moving patchwork of meadow grass. Each six-metre square has a fixed
// seed. Rebuild only the outermost strip as the farmer crosses a boundary.
const sward=(()=>{
 const size=6,limit=1640,tiles=new Map(),pool=[],roads=new Map(),steps=surface.turfSteps.value;
 const key=(x,z)=>x*128+z;
 let layer,material,previous='',lastPlot='',check=0,stepX=1e3,stepZ=1e3;
 function plant(m){
  layer=group(scene);material=m;
  for(const road of valleyRoads){
   const curve=new T.CatmullRomCurve3(road.points.map(([x,z])=>V(x,0,z)));
   const radius=road.width*.5+.11;
   for(const p of curve.getSpacedPoints(Math.ceil(curve.getLength()*1.9))){
    for(let u=Math.floor((p.x-radius)/2);u<=Math.floor((p.x+radius)/2);u++)
     for(let v=Math.floor((p.z-radius)/2);v<=Math.floor((p.z+radius)/2);v++){
      const k=key(u,v);
      if(!roads.has(k))roads.set(k,[]);
      roads.get(k).push({x:p.x,z:p.z,r:radius*radius,road})
     }
   }
  }
 }
 function wild(x,z){
  if(z< -38.3||z>31.1||x< -107||x>71)return false;
  if(x>17&&z> -19.7&&z<11.4&&x<46.3)return false;
  if(Math.abs(x-riverX(z))<2.06||Math.hypot((x+68)*.61,z+25)<5.93||Math.hypot(x+21,z+36)<3.73)return false;
  const near=roads.get(key(Math.floor(x/2),Math.floor(z/2)));
  if(near)for(const p of near)if((x-p.x)**2+(z-p.z)**2<p.r&&(!p.road.ready||p.road.ready()))return false;
  return true
 }
 function make(){
  const g=new T.BufferGeometry();
  function buffer(name,size){
   const attr=new T.BufferAttribute(new Float32Array(limit*size*5),size);
   g.setAttribute(name,attr.setUsage(T.DynamicDrawUsage))
  }
  buffer('position',3);buffer('color',3);buffer('normal',3);buffer('blade',1);
  const ix=new Uint16Array(limit*9);
  for(let j=0;j<limit;j++){
   const i=j*5;ix.set([i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4],j*9)
  }
  g.setIndex(new T.BufferAttribute(ix,1));
  const mesh=shape(layer,g,material,0,0,0);
  g.boundingSphere=new T.Sphere(V(),5.62);return mesh
 }
 function grow(mesh,u,v,quality){
  const g=mesh.geometry,{position:p,color:c,normal:n,blade:b}=g.attributes;
  const r=brushSeed(((u+117)*6151+(v+222)*45491)|0);
  const midX=(u+.5)*size,midZ=(v+.5)*size;
  const garden=Object.values(smallholding.beds());
  const area=exterior.blockers.filter(o=>Math.abs(midX-o.x)<3.4+o.w&&Math.abs(midZ-o.z)<3.4+o.d);
  let count=0;
  const sampleCount=[72,147,225][quality];
  for(let j=0;j<sampleCount;j++){
   const x=(u+r())*size,z=(v+r())*size;
   if(!wild(x,z))continue;
   if(x<7&&x> -32&&z<20&&z> -24){
    if(plots.some(p=>p.art.visible&&Math.abs(p.x-x)<.98&&Math.abs(p.z-z)<.97)||
     garden.some(p=>Math.abs(p.x-x)<.89&&Math.abs(p.z-z)<.89)||
     farm.yard.items.some(p=>Math.abs(p.x-x)<.8&&Math.abs(p.z-z)<.8))continue
   }
   if(area.some(o=>Math.abs(o.x-x)<o.w+.12&&Math.abs(o.z-z)<o.d+.12))continue;
   const lush=.46+.19*Math.sin(x*1.94+z*.34)+.146*Math.cos(z*2.32-x*.46)+.21*Math.cos(.6*x+z);
   if(r()>.39+lush*.96)continue;
   const wilds=x< -32||z< -24||z>19,stems=3+Math.floor(r()*4),a=tau*r();
   const gold=r()<.19;
   for(let i=0;i<stems&&count<limit;i++){
    const s=a+i*2.4,dx=Math.cos(s),dz=Math.sin(s);
    const h=(wilds?.16:.119)*(r()*.69+.65)*(.6+.92*lush),width=h*(.085+.09*r());
    const px=x+(r()-.5)*.29,pz=z+(r()-.5)*.27,py=uplands.height(px,pz)+.007;
    const tilt=.24+r()*.45,light=.84+r()*.32;
    let index=count++*5;
    for(let k=0;k<5;k++){
     const lift=k<2?0:k<4?.57:1,edge=(k%2?1:-1)*(k<2?1:k===4?0:.589)*width;
     const offset=h*tilt*lift*lift;
     p.setXYZ(index,px+dx*edge+dz*offset,py+lift*h,pz+dz*edge-dx*offset);
     const shade=light*(.39+.61*lift);
     c.setXYZ(index,(gold?.465:.256)*shade,(.48+lift*.19)*shade,(gold?.068:.104)*shade);
     n.setXYZ(index,dz*.38,.926,-dx*.38);b.setX(index++,lift*h)
    }
   }
  }
  g.boundingSphere.center.set(midX,uplands.height(midX,midZ),midZ);
  for(const attr of Object.values(g.attributes)){
   if(attr.clearUpdateRanges){attr.clearUpdateRanges();if(count)attr.addUpdateRange(0,count*5*attr.itemSize)}
   attr.needsUpdate=true
  }
  g.setDrawRange(0,count*9);mesh.visible=count>0
 }
 function tick(dt){
  const quality=horizon.h.quality;
  const x=Math.floor(pos.x/size),z=Math.floor(pos.z/size);
  const here=x+'/'+z+'/'+quality;
  if(check<=clock||previous!==here){
   check=clock+.32;
   const site=[chapter(),openBeds(),farm.yard.items.length,homeSite.x,homeSite.z,barnSite.x,barnSite.z,
    millSite.x,millSite.z,growing.hasOrchard(),...farm.yard.items.map(b=>key(b.x,b.z)),
    ...Object.values(smallholding.beds()).map(b=>key(b.x,b.z))].join('/');
   if(here!==previous||lastPlot!==site){
    const invalidate=!previous||quality!==+previous.split('/')[2]||lastPlot!==site;
    lastPlot=site;previous=here;
    const radius=quality===0?1:2;
    for(const [id,m] of tiles)if(invalidate||Math.abs(x-m.u)>radius||Math.abs(z-m.v)>radius){
     m.visible=false;pool.push(m);tiles.delete(id)
    }
    for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
     const u=x+i,v=z+j,id=key(u,v);
     if(tiles.has(id))continue;
     const m=pool.pop()||make();m.u=u;m.v=v;grow(m,u,v,quality);tiles.set(id,m)
    }
   }
  }
  const a=steps[0];
  if((pos.x-stepX)**2+(pos.z-stepZ)**2>.078){
   const jump=(pos.x-stepX)**2+(pos.z-stepZ)**2>4;
   for(let i=steps.length-1;i;i--){
    steps[i].copy(steps[i-1]);if(jump)steps[i].z=0
   }
   stepX=pos.x;stepZ=pos.z
  }
  for(let i=1;i<steps.length;i++)steps[i].z=Math.max(0,steps[i].z-.81*dt);
  a.set(pos.x,pos.z,lift>.2?0:1,(greenroads.driving||faraway.hauling())?.4:1)
 }
 return {tick,plant}
})();
