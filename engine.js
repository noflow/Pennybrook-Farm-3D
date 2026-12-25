'use strict';
const T=THREE,$=s=>document.querySelector(s),pi=Math.PI,tau=pi*2,up=new T.Vector3(0,1,0);
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(a,l,h)=>Math.min(h,Math.max(l,a));
const mix=(a,b,f)=>a+(b-a)*f,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const nearAngle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
let randomSeed=201907;
const rnd=()=>((randomSeed=(Math.imul(randomSeed,1664525)+1013904223)>>>0)/4294967296);
const pick=a=>a[Math.floor(rnd()*a.length)],between=(lo,hi)=>mix(lo,hi,rnd());
const canvas=$('#view'),scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.075,125);
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
const ambient=new T.HemisphereLight(0xfff8ff,0xffdeb5,1.94),sun=new T.DirectionalLight(0xffedc5,2.38);
sun.target.position.x=12;sun.position.set(-15,34,16);
scene.add(ambient,sun,sun.target);sun.castShadow=true;
const mobile=matchMedia('(pointer:coarse)').matches;
sun.shadow.mapSize.setScalar(mobile?1536:2048);
Object.assign(sun.shadow.camera,{left:-36,right:36,bottom:-34,top:34,near:1,far:88});
sun.shadow.normalBias=.025;sun.shadow.bias=-.00028;sun.shadow.camera.updateProjectionMatrix();
scene.fog=new T.FogExp2(0xb4e7fa,.022);
const sky=new T.Mesh(new T.SphereGeometry(104,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color(0x279ff0)},low:{value:new T.Color(0xb3edff)}},
 vertexShader:'varying float h; void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 low;uniform vec3 top;varying float h; void main(){gl_FragColor=vec4(mix(low,top,smoothstep(-.045,.41,h)),1.);\n#include <colorspace_fragment>\n}'
}));
scene.add(sky);
const matCache=new Map(),geoCache=new Map();
function mat(c){
 if(c.isMaterial)return c;
 if(!matCache.has(c))matCache.set(c,new T.MeshLambertMaterial({color:c}));
 return matCache.get(c)
}
function geo(k,make){if(!geoCache.has(k))geoCache.set(k,make());return geoCache.get(k)}
function group(parent,x=0,y=0,z=0){
 let o=new T.Group();o.position.set(x,y,z);if(parent)parent.add(o);return o
}
function shape(parent,g,c,x,y,z,w=1,h=1,d=1){
 const o=new T.Mesh(g,mat(c));o.position.set(x,y,z);o.scale.set(w,h,d);o.receiveShadow=true;parent.add(o);return o
}
function box(p,c,x,y,z,w,h,d,tilt=0){
 if(Math.min(w,h,d)>=.109&&Math.max(w,h,d)>.385&&p!==staticLayer&&p!==farLayer)return softBox(p,c,x,y,z,w,h,d,.039,tilt);
 let o=shape(p,geo('cube',()=>new T.BoxGeometry()),c,x,y,z,w,h,d);o.rotation.z=tilt;return o}
function oval(p,c,x,y,z,w,h=w,d=w,n=10){
 if(h<.026&&w>.06){
  let o=shape(p,geo('disc',()=>new T.CircleGeometry(.5,7)),c,x,y+h*.29,z,w,d,1);o.rotation.x=-pi/2;return o
 }
 return shape(p,geo('ball'+n,()=>new T.SphereGeometry(.5,n,Math.max(5,n*.65|0))),c,x,y,z,w,h,d)}
function gem(p,c,x,y,z,w,h=w,d=w,l=0){
 if(!l&&Math.max(w,h,d)<.367)return shape(p,geo('petal',()=>new T.OctahedronGeometry(.595)),c,x,y,z,w,h,d);
 return shape(p,geo('gem'+l,()=>new T.IcosahedronGeometry(.55,l)),c,x,y,z,w,h,d)}
function tube(p,c,x,y,z,top,base,h,n=12){
 const r=Math.max(top,base);
 return shape(p,geo('pipe'+n+'/'+(top/r).toFixed(3)+'/'+(base/r).toFixed(3),()=>new T.CylinderGeometry(top/r,base/r,1,n)),c,x,y,z,r,h,r)
}
function rod(p,c,a,b,w,n=7,end=w){
 const from=V(...a),to=V(...b),mid=from.clone().lerp(to,.5);
 const o=tube(p,c,mid.x,mid.y,mid.z,end,w,from.distanceTo(to),n);
 o.quaternion.setFromUnitVectors(up,to.sub(from).normalize());return o
}
function ring(p,c,x,y,z,r,t){
 return shape(p,geo('hoop'+r+'-'+t,()=>new T.TorusGeometry(r,t,6,18)),c,x,y,z)
}
function geometry(pos,idx,colors){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 if(idx)g.setIndex(idx);if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();return g
}
const solid=new T.MeshLambertMaterial({vertexColors:true});
const flatLamp=new T.MeshBasicMaterial({color:0xffdf8c});
// Batch rigid parts using indexed, vertex-coloured geometry in the parent's frame.
function bake(root,casts=true,material=solid){
 const ps=[],ns=[],rgb=[],indices=[];
 root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert(),m=new T.Matrix4(),norm=new T.Matrix3(),v=V(),temp=V();
 root.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,attrs=g.attributes,a=attrs.position,b=attrs.normal,col=o.material.color;
  m.multiplyMatrices(inv,o.matrixWorld);norm.getNormalMatrix(m);
  const start=ps.length/3;
  for(let i=0;i<a.count;i++){
   v.fromBufferAttribute(a,i).applyMatrix4(m);ps.push(v.x,v.y,v.z);
   temp.fromBufferAttribute(b,i).applyNormalMatrix(norm);ns.push(temp.x,temp.y,temp.z);
   const shade=.945+clamp(a.getY(i)*.235,-.19,.13);
   if(attrs.color)rgb.push(attrs.color.getX(i),attrs.color.getY(i),attrs.color.getZ(i));
   else rgb.push(col.r*shade,col.g*shade,col.b*shade)
  }
  if(g.index)for(let i of g.index.array)indices.push(i+start);
  else for(let i=0;i<a.count;i++)indices.push(i+start)
 });
 root.clear();
 if(!ps.length)return root;
 const buffer=new T.BufferGeometry();
 for(const [key,arr] of [['position',ps],['normal',ns],['color',rgb]])buffer.setAttribute(key,new T.Float32BufferAttribute(arr,3));
 buffer.setIndex(indices);buffer.computeBoundingSphere();
 const mesh=shape(root,buffer,material,0,0,0);mesh.castShadow=casts;
 return root
}
function radial(){
 let c=document.createElement('canvas');c.width=c.height=96;let ctx=c.getContext('2d');
 let g=ctx.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'#fff');g.addColorStop(.42,'#ffffffa9');g.addColorStop(1,'#ffffff00');ctx.fillStyle=g;ctx.fillRect(0,0,96,96);return new T.CanvasTexture(c)
}
const soft=radial(),shadeMat=new T.MeshBasicMaterial({color:0x271531,map:soft,transparent:true,opacity:.58,depthWrite:false});
function contact(parent,x,z,w,d,y=.027){
 const m=shape(parent,geo('plane',()=>new T.PlaneGeometry()),shadeMat,x,y,z,w,d,1);m.rotation.x=-pi/2;return m
}
const staticLayer=group(scene),farLayer=group(scene),backHills=group(scene),plants=group(scene);
const occluders=[],bridgeZ=-3.9;
let blockers=[],places=[];
const riverX=z=>10.55+.68*Math.sin(z*.39);
function block(x,z,w,d){blockers.push({x,z,w:w*.5,d:d*.5})}
function hideable(o,x,z,w,d,height){
 const entry={o,x,z,w:w*.5,d:d*.5,height};
 occluders.push(entry);return entry
}
function spot(kind,x,z,r=1.95,h=.85,index=-1){const s={kind,x,z,r,h,index};places.push(s);return s}
function rayToGround(x,y,plane=0){
 const ray=new T.Raycaster();
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
 if(ray.ray.direction.y>-.025)return null;
 return ray.ray.intersectPlane(new T.Plane(up,-plane),V())
}
function project(x,y,z){
 const v=V(x,y,z).project(camera);
 return {x:(v.x+1)*.5*innerWidth,y:(1-v.y)*.5*innerHeight,visible:v.z<1&&v.z>0&&Math.abs(v.x)<1&&Math.abs(v.y)<1}
}
