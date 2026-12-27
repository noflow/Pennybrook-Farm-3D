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
sun.target.position.x=12;sun.position.set(-16,27,10);
scene.add(ambient,sun,sun.target);sun.castShadow=true;
const mobile=matchMedia('(pointer:coarse)').matches;
sun.shadow.mapSize.setScalar(mobile?1536:2048);
Object.assign(sun.shadow.camera,{left:-36,right:36,bottom:-34,top:34,near:1,far:88});
sun.shadow.normalBias=.025;sun.shadow.bias=-.00028;sun.shadow.camera.updateProjectionMatrix();
// Keep the sun high enough that the near valley stays inside the shadow camera.
// Direct light and the foot shadow move continuously. Reuse the large static
// shadow map until the player changes regions or the sky has visibly turned.
let sunStep=-1;
const sunOffset=V(-28,27,10),castLine=V(.94,-.342,1);
function shadeAround(x,z,minutes=null){
 const center=sun.target.position;
 const step=minutes==null?-1:Math.floor(Math.min(1176,minutes)/16);
 const moved=Math.abs(x-center.x)>=12||Math.abs(z-center.z)>=12;
 if(moved)center.set(Math.round(x/8)*8,0,Math.round(z/8)*8);
 if(minutes==null)sunOffset.set(-28,27,10);
 else{
  const a=clamp((minutes-390)/786,0,1)*pi;
  sunOffset.set(Math.cos(a),.66+.94*Math.sin(a),.44+.17*Math.sin(a)).setLength(41)
 }
 sun.position.copy(center).add(sunOffset);
 const across=Math.hypot(sunOffset.x,sunOffset.z);
 castLine.set(-sunOffset.x/across,-sunOffset.z/across,clamp(across/sunOffset.y,.44,1.39));
 if(moved||step!==sunStep){sunStep=step;renderer.shadowMap.needsUpdate=true}
}
scene.fog=new T.FogExp2(0xb4e7fa,.022);
// A small seamless noise atlas is made once from its own seed. The sky uses
// two samples of the same cloud bank for sunlit edges and shaded bellies.
function cloudTile(){
 const side=256,data=new Uint8Array(side*side*4);
 let seed=1763;
 const samples=new Float32Array(side*side);
 for(let n=4,weight=.47;n<=128;n*=2,weight*=.56){
  const grid=Float32Array.from({length:n*n},()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296));
  for(let y=0;y<side;y++){
   const v=y*n/side,j=v|0,k=(j+1)%n;
   let fy=v-j;fy=fy*fy*(3-2*fy);
   for(let x=0;x<side;x++){
    const u=x*n/side,i=u|0,l=(i+1)%n;
    let fx=u-i;fx=fx*fx*(3-2*fx);
    const sample=mix(mix(grid[j*n+i],grid[j*n+l],fx),mix(grid[k*n+i],grid[k*n+l],fx),fy);
    samples[y*side+x]+=weight*(sample-.5)
   }
  }
 }
 for(let i=0;i<samples.length;i++){
  const j=4*i;data[j]=clamp(128+samples[i]*318,0,255);
  data[j+1]=clamp(128+samples[(i+17443)%samples.length]*285,0,255);
  data[j+2]=clamp(128+samples[(i+4797)%samples.length]*225,0,255);data[j+3]=255
 }
 const tex=new T.DataTexture(data,side,side);
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;return tex
}
const sky=new T.Mesh(new T.SphereGeometry(104,32,16),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{
  haze:{value:cloudTile()},clockSky:{value:0},top:{value:new T.Color(0x279ff0)},low:{value:new T.Color(0xb3edff)},
  cloudCover:{value:.5},stormLight:{value:0},skyDetail:{value:1},
  orb:{value:V()},twilight:{value:0},moon:{value:0},clearSky:{value:1}
 },
 vertexShader:`varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform vec3 low,top,orb;
 uniform sampler2D haze;uniform float clockSky;
 uniform float twilight,moon,clearSky,cloudCover,stormLight,skyDetail;
 varying vec3 ray;
 void main(){
  vec3 dir=normalize(ray);
  float h=max(dir.y,0.);
  float r=distance(dir,orb);
  vec3 tint=mix(vec3(1.,.56,.24),vec3(.37,.63,1.),moon);
  vec3 sky=mix(low,top,smoothstep(-.085,.43,h));
  sky*=1.-smoothstep(.34,1.,h)*.24;
  float front=max(0.,dot(dir,orb));
  float duskBand=twilight*(1.-smoothstep(.0,.33,h))*clearSky;
  sky=mix(sky,vec3(1.,.418,.153),duskBand*(.13+.51*front));
  float veil=0.;
  if(h>.007){
   vec2 plane=dir.xz*vec2(.228,.199)/(h+.147);
   vec2 drift=vec2(clockSky*.00154,clockSky*.00039);
   vec2 uv=plane+drift+vec2(.02,.27);
   vec3 layer=texture2D(haze,uv).rgb;
   vec3 detail=texture2D(haze,uv*3.31-drift*.65).rgb;
   float high=layer.g*.69+detail.b*.31;
   float cloud=layer.r*.71+layer.b*.145+detail.g*.145;
   float threshold=.688-cloudCover*.364;
   float bank=smoothstep(threshold-.054,threshold+.105,cloud)*smoothstep(.01,.105,h);
   float wisp=smoothstep(.5,.72,high)*smoothstep(.05,.216,h);
   float edge=1.-smoothstep(threshold,threshold+.21,cloud);
   float light=.27+edge*.5;
   if(skyDetail>.5){
    float flank=texture2D(haze,uv+.023*orb.xz-.01*dir.xz).r;
    light+=clamp((layer.r-flank)*2.1,-.26,.41);
   }
   vec3 bright=mix(vec3(1.06,1.02,.981),vec3(1.19,.505,.224),twilight*.9);
   vec3 shade=mix(vec3(.48,.638,.802),vec3(.318,.227,.352),twilight);
   vec3 puff=mix(shade,bright,clamp(light+.21*front,0.,1.));
   puff=mix(puff,mix(vec3(.052,.098,.148),vec3(.414,.504,.596),clamp(.42*light+high*.53,0.,1.)),stormLight);
   puff=mix(puff,vec3(.014,.026,.078)+vec3(.058,.078,.146)*light*front,moon);
   sky=mix(sky,puff,.32*wisp*(1.-moon));
   veil=bank*(.8+.18*stormLight);
   sky=mix(sky,puff,veil);
  }
  float glow=clearSky*(1.-smoothstep(.0,.84,r));
  sky+=tint*(.1+twilight*.35)*glow*glow;
  sky=mix(sky,vec3(1.,.72,.43),twilight*(1.-smoothstep(.0,.18,h))*.23*clearSky);
  sky+=tint*clearSky*(1.-.65*veil)*(.64*exp(-11.*r)+.14*pow(front,6.));
  vec2 disc=(dir.xy-orb.xy)/.034;
  float marks=1.-smoothstep(.19,.26,length(disc-vec2(-.31,.28)))+1.-smoothstep(.11,.18,length(disc-vec2(.35,-.22)))+1.-smoothstep(.08,.12,length(disc-vec2(.16,-.51)));
  vec3 lunar=vec3(.89,.97,1.)-vec3(.12,.08,.04)*marks;
  sky=mix(sky,mix(vec3(1.,.95,.7),lunar,moon),clearSky*(1.-veil*.82)*(1.-smoothstep(.028,.032,r)));
  gl_FragColor=vec4(sky,1.);
  #include <colorspace_fragment>
 }`
}));
sky.renderOrder=5;scene.add(sky);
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
const soft=radial(),shadeMat=new T.MeshBasicMaterial({color:0x241934,map:soft,transparent:true,opacity:.69,depthWrite:false});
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
