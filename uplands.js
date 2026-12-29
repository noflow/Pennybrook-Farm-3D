'use strict';
// Use the same triangles for drawing, feet, taps and trail markers. The level
// yard (including all valid building sites), piers and towns keep their datum.
const uplands=(()=>{
 const ax=-114.8,az=-49.7,step=.7,width=290,rows=131,heights=new Float32Array(width*rows);
 const hills=[
  // x, z, east radius, north radius, crest
  [-40,-16,9,11,2.34],[-47,10,13,9,2.46],[-34,20,9,10,1.26],
  [-55,-9.4,8.8,12,1.96],[-59,3.6,10,8.6,1.87],[-54,-29,11,12,2.84],
  [-71,8,12,10,2.52],[-83,16,9,12,1.86],[-93,-12,13,10,3.03],
  [-98,4,13,10,2.37],[-92,-26,15,14,3.07],[-44,-34,8,9,1.96],
  [-6,-32,11,8,1.82],[-28,26.3,7,6.4,1.19],[.36,25,7,6,1.16]
 ];
 const flats=[
  [-68,-25,11.9,8.1],[-83,-4.6,7.9,7.2],[-65,21.1,8,6.7],
  [-46,-4.3,5.95,4.9],[-19,28.5,7.62,4.55],[-34,-31,6.65,5.8],
  [-21,-35,7.56,6.3],[-101,-3,4,4],
  // Level each foundation beyond its roof, then blend back to the hills.
  [-96,-7.5,4.35,4.35],[-39.8,-4.7,2.55,2.9],[-46.22,-13.22,2.55,2.64],
  [-43,1,2.54,2.59],[-44,4.6,2.5,3.2],[-47,8,2.42,2.4],
  [-10,26,4.2,4.1],[-35,10,2.2,2.2],[-35,14,2.4,2.4]
 ];
 function ramp(x){
  x=clamp(x,0,1);return x*x*(3-2*x)
 }
 function elevation(x,z){
  if(x>6.9||z>32)return 0;
  const gate=ramp(Math.max(-31.8-x,-24.2-z,z-19.25)*.25)*ramp((6.8-x)/3)*ramp((31.6-z)/3.16);
  if(!gate)return 0;
  let h=0;
  for(const [u,v,w,d,r] of hills){
   const f=1-((x-u)/w)**2-((z-v)/d)**2;
   if(f>0)h+=f*f*r
  }
  if(!h)return 0;
  const roll=1+.067*Math.sin(.53*x+.24*z)+.052*Math.sin(.78*z-.23*x);
  let pad=1;
  for(const [u,v,w,d] of flats){
   const f=((x-u)/w)**2+((z-v)/d)**2;
   if(f<2.5)pad=Math.min(pad,ramp((f-1)*.6667))
  }
  return gate*pad*roll*h
 }
 for(let i=0;i<width;i++)for(let j=0;j<rows;j++)heights[j*width+i]=elevation(ax+step*i,az+step*j);
 function height(x,z){
  if(x>7.6||z>=32.4||x>=-31.05&&z>=-23.5&&z<=18.51)return 0;
  const u=(x-ax)/step,v=(z-az)/step,i=Math.floor(u),j=Math.floor(v);
  if(i<0||j<0||i+1>=width||j+1>=rows)return 0;
  const a=u-i,b=v-j,k=j*width+i;
  // lower-left to upper-right diagonal, as in terrain()
  return heights[k]*(1-Math.max(a,b))+heights[k+width+1]*Math.min(a,b)+
   (a>b?heights[k+1]*(a-b):heights[k+width]*(b-a))
 }
 // A flat contact shadow cuts into the uphill side of the trunk. Align
 // the receiving plane with the actual gradient at the base of the object.
 const normal=V(),front=V(0,0,1);
 function align(mesh,x,z){
  if(!height(x,z)){mesh.rotation.set(-pi/2,0,0);return}
  normal.set(height(x-.29,z)-height(x+.29,z),.58,height(x,z-.29)-height(x,z+.29)).normalize();
  mesh.quaternion.setFromUnitVectors(front,normal)
 }
 function drape(parent,padding=0){
  for(const mesh of parent.children){
   const g=mesh.geometry,ps=g?.attributes.position;
   if(!ps)continue;
   for(let i=0;i<ps.count;i++){
    const h=height(ps.getX(i),ps.getZ(i));
    if(h>0)ps.setY(i,ps.getY(i)+h+padding*Math.min(1,h*8))
   }
   ps.needsUpdate=true;g.computeBoundingSphere()
  }
 }
 // A shallow ray can meet the near side of a ridge well before y=0.
 function tap(ray,plane){
  const p=ray.origin,d=ray.direction;
  const end=Math.min(125,(p.y-plane)/(-d.y));
  if(end<=0||p.x>9&&d.x>=0)return null;
  const gap=t=>p.y+d.y*t-plane-height(p.x+d.x*t,p.z+d.z*t);
  for(let t=Math.max(0,(p.y-plane-3.8)/(-d.y));t<end+.28;t+=.28){
   if(gap(t)>0)continue;
   let a=Math.max(0,t-.28),b=t;
   for(let j=0;j<10;j++){
    const k=(a+b)*.5;if(gap(k)>0)a=k;else b=k
   }
   const point=ray.at((a+b)*.5,V());
   return point.y>plane+.002?point:null
  }
  return null
 }
 // Split long static batches by triangle. Share the heavy vertex buffers
 // so frustum culling can skip entire hillsides on a small screen.
 function partition(parent,size){
  const mesh=parent.children[0],src=mesh?.geometry;
  if(!src?.index||src.index.count<54000||src.boundingSphere.radius<23)return;
  const cells=new Map(),a=src.attributes.position,ix=src.index.array,v=V();
  for(let i=0;i<ix.length;i+=3){
   const slot=Math.floor(a.getX(ix[i])/size+.5)+Math.floor(a.getZ(ix[i])/size+.5)*32;
   let cell=cells.get(slot);
   if(!cell)cells.set(slot,cell={indices:[],box:new T.Box3(),base:0,mid:0});
   if(src.userData.detail){
    if(i<src.userData.detail.base)cell.base+=3;
    if(i<src.userData.detail.mid)cell.mid+=3
   }
   for(let j=i;j<i+3;j++){
    cell.indices.push(ix[j]);cell.box.expandByPoint(v.fromBufferAttribute(a,ix[j]))
   }
  }
  if(cells.size<2)return;
  mesh.removeFromParent();
  for(const {indices,box,base,mid} of cells.values()){
   const g=new T.BufferGeometry();
   for(const [k,attr] of Object.entries(src.attributes))g.setAttribute(k,attr);
   g.setIndex(indices);g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere());
   const part=new T.Mesh(g,mesh.material);
   if(src.userData.detail)applyRange(part,base,mid,src.userData.detail.scale);
   part.castShadow=mesh.castShadow;part.receiveShadow=mesh.receiveShadow;parent.add(part)
  }
 }
 function skyline(){
  partition(plants,23);partition(farLayer,31);
  for(const region of staticLayer.children)for(const cell of region.children){
   if(cell.bounds)partition(cell,25)
  }
  // Granite shoulders and patches of scree between the nearer evergreen
  // trees. No blockers or extra draws per stone.
  const r=brushSeed(21741);
  for(let i=0;i<6;i++){
   const belt=group(world);
   for(let j=0;j<10;j++){
    const x=-109+(i*10+j)*2.8,z=-44.7-r()*2.4;
    const height=3.1+1.46*Math.cos(x*.44)+1.48*r()+1.1*Math.sin(x*.161);
    const colour=[0x686a76,0x746f73,0x676f7e,0x898581][j%4];
    for(let b=0;b<3;b++){
     const y=(b+.1)*height*.32;
     const rock=gem(belt,colour,x+b*.193,y,z-b*.49,5.58-.437*b,height*.75,4.33,1);
     rock.rotation.y=r()*.43;rock.rotation.z=.18*Math.sin(x);
    }
    gem(belt,0x6a9854,x+.44,height*.963,z-1.07,3.54,.72,3.77,1);
    if(j%3)horizonPine(belt,x,z-.8,.49+r()*.68,j+6*i).position.y=height;
   }
   bake(belt,false,backdrop)
  }
 }
 return {height,align,drape,tap,skyline}
})();
