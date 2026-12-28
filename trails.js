'use strict';
// A loop outside the homestead with three shortcuts back into the yard.
const landmarks=[
 {title:'Fern Falls',x:-21,z:-31.3,view:0,prize:'Stone pool',hint:'Take the north path toward the sound of water.',story:'A spring tumbles down the rocks. Now you can put a little stone pool in your own garden.'},
 {title:'Pine Hollow',x:-44,z:-4.3,view:pi/2,prize:'Camp tent',hint:'Walk west through the orchard or follow the pines.',story:'You found a tiny campsite under the pines. The tent pattern is yours to use back home.'},
 {title:'Honey Meadow',x:-19,z:26,view:pi,prize:'Beehive',hint:'Head south past the fields and follow the sunflowers.',story:'Golden bees are visiting the sunflower patch. You can build their striped hives back at the farm.'}
];
farm.discoveries??=[];
const foundCount=()=>landmarks.filter((_,i)=>farm.discoveries.includes(i)).length;
const inWilds=()=>!room&&!inTown()&&(pos.x<-32||pos.z< -24.5||pos.z>19.5);
function areaName(){
 if(pos.z>31.9)return pos.z>46?'Pearl Pier':'Shell Beach';
 if(Math.hypot(pos.x+34,pos.z+31)<5)return 'Starfall Mine';
 if(pos.x<=-52)return landmarks.slice(3).find(s=>dist(pos,s)<11)?.title||'Bramble Wood';
 if(pos.x< -31&&pos.z>2&&pos.z<19)return 'Cedar Woods';
 const site=landmarks.find(s=>dist(pos,s)<9);
 if(site)return site.title;
 if(inWilds())return 'Woodland trail';
 if(pos.x<-18.3&&pos.z>=-6.5&&pos.z<=5.7)return 'West Orchard';
 return ''
}
function trailPanel(){
 dialog('Explore the valley','compass','trailBook');
 note(foundCount()+' of '+landmarks.length+' stamps  ·  Visit each place to unlock a farm decoration.');
 adventures.link();
 shoreLink();
 option('spool','Lost spools','Find six hidden clothing prints',()=>textiles.open(2));
 option('atlas','Valley map','See all paths and neighbours',openValleyMap);
 option('pawPrint','Wildlife journal',sightCount()+' of '+wildNotes.length+' species spotted  ·  Tap animals in the wild',wildJournal);
 for(const [i,s] of landmarks.entries()){
  const seen=farm.discoveries.includes(i);
  option(trailIcons[i],s.title+(seen?'  ✓':''),outingHint(i)+(seen?'':'  ·  Unlock '+s.prize),()=>goTo('trail'+i))
 }
 friendFarmLink();
 option('wood','Cedar Woods','Chop trees, mine stone and forage',()=>goTo('woods'));
 option('mine','Starfall Mine','6 levels  ·  Follow the rails north of West Orchard',()=>goTo('mine'));
 option('workshop',craft.built?'Workshop':'Workshop lot','South of the fields',workshopTrip);
 option('home','Return to the fields','Walk back to the farm',()=>goTo('farm'));
 option('build','Design farm','Place your discoveries',openStudio)
}
function visitLandmark(i,passing=false){
 const s=landmarks[i],first=!farm.discoveries.includes(i);
 if(!passing){autoYaw=s.view;pitch=.27;zoom=8;heading=s.view+pi}
 if(first){
  const key='trail'+i;
  farm.discoveries.push(i);farm.rambles.visits[key]=farm.day;saveFarm();
  if(!canSave){farm.discoveries.pop();delete farm.rambles.visits[key];return}
  celebrate(s,2.52,'star');tell(s.title+'  ·  '+s.prize+' unlocked!','star')
 }
 if(!passing){
  dialog(s.title,trailIcons[i],'kit outing');note(s.story);
  outingOptions(i);
  leafTrail.link(i);farmDogs.link(i);
  if(i===0){cloudbell.link();lostVale.link()}
  ranger.onTrail(i);
  if(chapter()===9){
   option('build','Design farm','Place your '+s.prize.toLowerCase(),()=>designNew(awards[i]));
   option('compass','More trails','Explore the valley',trailPanel)
  }else option('compass','Explore','Ride unlocked · Choose your next clue',()=>adventures.show());
  option('home','Return to the fields','',()=>goTo('farm'))
 }
}
const loop=[
 [-5,20],[-9,24],[-19,26],[-33,23],[-41,14],[-44,-4.3],[-41,-21],[-34,-29],[-21,-31.3],
 [-10,-30],[3,-26],[6,-19],[5.5,-12],[6.1,-5],[6.4,3],[4,15],[-5,20]
];
function isMeadowPath(x,z){
 return Math.abs(x+17.4)<.68||Math.abs(z-1.06)<.82&&x<-30
}
let fallsSpray,bees=[];
// A curved sheet accelerates out over each rock lip. Vertical flow uses
// the same moving clock as the sky, so reduced motion freezes it too.
function pourFalls(){
 const sheet=new T.MeshLambertMaterial({side:T.DoubleSide});
 sheet.onBeforeCompile=shader=>{
  shader.uniforms.froth=surface.grain;shader.uniforms.streamClock=sky.material.uniforms.clockSky;
  shader.vertexShader='varying vec3 dropP;\n'+shader.vertexShader.replace('#include <project_vertex>',
   'dropP=position;\n#include <project_vertex>');
  shader.fragmentShader='varying vec3 dropP;uniform sampler2D froth;uniform float streamClock;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 flow=vec2(dropP.x,dropP.y+.091*dropP.y*dropP.y);
   float fast=texture2D(froth,flow*vec2(.69,.094)+vec2(.0,.34*streamClock)).r;
   float slow=texture2D(froth,flow*vec2(.26,.065)+vec2(.0,.19*streamClock)).r;
   float ribbon=smoothstep(.39,.626,fast*.59+slow*.41);
   float whiteWater=1.-smoothstep(.32,1.41,dropP.y+1.56*(fast-.5));
   vec3 tint=mix(vec3(.034,.311,.398),vec3(.548,.94,.961),ribbon);
   tint=mix(tint,vec3(.91,1.,.992),whiteWater*.89+.08);
   outgoingLight*=tint;
   #include <opaque_fragment>
  `)
 };
 const pts=[],ix=[];
 for(const [start,w,h] of [[-1.59,1.73,4.68],[.31,1.18,3.89]]){
  const b=pts.length/3;
  for(let j=0;j<=12;j++)for(let i=0;i<=18;i++){
   const f=j/12,u=i/18,x=start+w*u;
   pts.push(x+.092*Math.sin(x*11+f*4)+.099*(u-.5)*f,
    h+.136*Math.sin(x*7)-f*f*h+.065,.01+f*1.06+.119*Math.cos(x*19)+.051*Math.sin(f*8+x*5));
   const k=b+j*19+i;
   if(i&&j)ix.push(k-20,k-1,k-19,k-1,k,k-19)
  }
 }
 shape(scene,geometry(pts,ix),sheet,-21,0,-36.62);
 const pool=shape(scene,new T.CircleGeometry(3.06,52),poolMat,-21,.192,-36.14);
 pool.rotation.x=-pi/2;
 const mist=new T.InstancedMesh(new T.SphereGeometry(.5,5,4),new T.MeshLambertMaterial({color:0xe2fffc}),24);
 const sources=[];
 for(let i=0;i<24;i++)sources.push([between(-1.6,1.6),between(-.25,.55),between(.052,.17)]);
 mist.position.set(-21,.22,-35.5);mist.frustumCulled=false;scene.add(mist);
 const matrix=new T.Matrix4();
 return (near,t)=>{
  mist.visible=near;if(!near)return;
  for(const [i,[x,z,w]] of sources.entries()){
   const h=(t*(1.12+w)+i*.764)%1,size=w*(1.-.73*h);
   matrix.makeScale(size,size*1.49,size);
   matrix.setPosition(x*(.81+h*.42),3.48*h*(1-h)*(.68+w*2),z+.78*h);
   mist.setMatrixAt(i,matrix)
  }
  mist.instanceMatrix.needsUpdate=true
 }
}
function wildTrails(){
 trail(loop,1.89,.018);
 trail([[-35,1.06],[-36.3,4.51],[-36,9.7],[-38,15],[-40,16.21]],1.37,.021);
 trail([[-34,-29],[-34,-31.7]],1.63,.021);
 stageGround(()=>growing.hasOrchard(),()=>trail([[-30.85,1.06],[-35,1.06],[-40,-1],[-44,-4.3]],1.46,.012));
 trail([[-17.43,-5.38],[-17.43,-16],[-17.43,-24],[-21,-31.3]],1.34,.019);
 stageGround(()=>growing.hasOrchard()||openBeds()>=18,()=>trail([[-17.42,6.14],[-17.42,17],[-18,21],[-19,26]],1.34,.021));
 trail([[-10.35,-5.8],[-16.9,-6],[-17.43,-7.1]],1.11,.012);
 for(const [i,s] of landmarks.entries()){
  s.place=spot('trail',s.x,s.z,2.85,1.57,i);
  const [ax,az,h]=trailViews[i];
  s.place.anchor={x:ax,z:az};s.place.h=h;s.place.placeName=s.title;
  const label=group(scene,s.x,0,s.z);label.rotation.y=s.view;
  const post=group(label,2.55,0,-.47);
  box(post,timber,0,.82,0,.146,1.64,.146);
  board(post,s.title.toUpperCase(),0,1.48,0,2.56,.67,0x217365,s.title.toUpperCase(),.19);
  lantern(post,0,.77,.26);
  const x=s.x+2.55*Math.cos(s.view)-.47*Math.sin(s.view),z=s.z-2.55*Math.sin(s.view)-.47*Math.cos(s.view);
  block(x,z,.16,.16);
  hideable(post,x,z,i===1?.24:2.56,i===1?2.56:.24,1.92).sign=true;
 }
 // Preserve the forest layout in saved games after retiring three flowered posts.
 for(let i=0;i<18;i++)rnd();
 // A raised rock shelf, two cascades and a foamy pool.
 const falls=group(scene,-21,0,-36.62);
 for(let j=-4;j<=4;j++){
  const h=3.87+1.16*Math.cos(j*1.52)+.46*(j%2);
  gem(falls,j%2?0x757b86:0x89968e,j*1.066,h*.39,-1.64,2.96,h*1.45,3.44,1);
  gem(falls,0x689853,j*1.066,h*1.04,-1.76,2.65,.81,2.72,1)
 }
 tube(falls,0x93c16e,0,.052,.48,3.28,3.52,.114,32);
 tube(falls,0x396b68,0,.144,.48,3.04,3.17,.09,32);
 for(let j=0;j<28;j++){
  const t=j*tau/28,size=between(.38,1.08);
  if(j>1&&j<26)gem(falls,j%2?0xa99e86:0x8a8175,3.16*Math.sin(t),.16,.48+3.16*Math.cos(t),size,.54*size,size,1)
 }
 // Leave room on the south bank to kneel and dip the can.
 for(let j=-2;j<2;j++){
  const x=j*.573+.287;
  gem(falls,j%2?0xa99e86:0x8a8175,x,.058,3.65-.063*Math.abs(x),.766,.237,.515,1)
 }
 for(const [x,z,r,flower] of [[1.76,1.76,.397,true],[1.21,2.41,.33,false],[-1.84,1.18,.477,true],[-1.27,1.85,.31,false],[.29,1.82,.299,false],[.55,2.76,.37,true]]){
  tube(falls,flower?0x64b954:0x40995f,x,.208,z,r,r*.923,.047,10);
  if(flower)lilyFlower(falls,x,.224,z,r*3.22)
 }
 for(let j=-1;j<2;j++){
  const x=2.29+j*.319,h=j===0?1.37:.935;
  const shard=group(falls,x,.113,.353+.153*j);
  shard.rotation.z=-.28*j;
  tube(shard,j===0?0xff86b6:0xf69bca,0,h*.382,0,.213,.16,h*.764,6);
  tube(shard,0xffccd8,0,h*.88,0,.002,.213,h*.236,6)
 }
 const wetRock=brushSeed(511);
 for(let j=0;j<28;j++){
  const side=j%2?1:-1,x=side*(1.51+wetRock()*1.28),y=.31+wetRock()*3.33;
  gem(falls,j%3?0x506568:0x516c47,x,y,-.11,.75+wetRock()*.78,.48+wetRock(),1.1);
  if(j%3===0)for(let k=0;k<4;k++)
   gem(falls,k%2?0x86b953:0x48884c,x+.11*k,y+.098,.39,.145,.38+wetRock()*.42,.142).rotation.z=k*.4-.6
 }
 bake(falls);block(-21,-36.62,8.5,6.96);
 fallsSpray=pourFalls();
 const camp=group(scene,-47.2,0,-4.3);camp.rotation.y=pi/2;
 makeOrnament(camp,'tent',0,0,1.96);
 for(const side of [-1,1]){
  makeOrnament(camp,'bench',side*2.24,1.16,1.15,side*pi/2);
  makeOrnament(camp,'lamp',side*1.64,-.33,1.33)
 }
 bake(camp);block(-47.2,-4.3,2.61,3.14);
 for(let k of [-1,1])block(-46.04,-4.3+k*2.24,.72,1.6);
 const patch=group(scene,-19,0,28.65);
 for(let j=-1;j<=1;j++){
  makeOrnament(patch,'bee',j*2.15,0,1.45,pi);block(-19+j*2.15,28.65,1.25,1.25)
 }
 for(let i=0;i<62;i++){
  const x=between(-6,6),z=between(-1.5,2.24);
  if(Math.abs(x)>3.08||z>.88)makeOrnament(patch,'sunflower',x,z,between(.66,1.33),pi+between(-.65,.65))
 }
 bake(patch);
 for(let k=0;k<7;k++){
  const bee=group(scene);oval(bee,0xffbf18,0,0,0,.23,.151,.151,6);
  for(let s of [-1,1]){
   oval(bee,ink,s*.046,0,0,.045,.163,.158,6);
   oval(bee,white,0,.074,s*.065,.106,.098,.149,6)
  }
  bees.push(bake(bee,false))
 }
 // Keep a clear strip along the winding track and clear sight lines at each discovery.
 const line=new T.CatmullRomCurve3(loop.map(([x,z])=>V(x,0,z))).getSpacedPoints(172);
 for(const [x,z] of [[-31.3,-9],[-31.6,-18],[-32,8.2],[-32,17.8],[6.88,-16.91],[-24.5,20.4],[-7.27,22.74],[-8.62,-25.7],[-26.9,-24.9]])tree(x,z,1.12,true);
 for(let i=0;i<389;i++){
  let x=between(-51.6,7.48),z=between(-39.5,31.88);
  if(clearForGather(x,z)||x>-33&&z>-24.8&&z<19.84||Math.abs(z+.6)<3.32&&x<-30||line.some(p=>Math.hypot(x-p.x,z-p.z)<2.85)||landmarks.slice(0,3).some(p=>Math.hypot(x-p.x,z-p.z)<6.96))continue;
  const size=between(.87,1.58);
  if(i%4===0){
   tree(x,z,size,true);
   if(i%8===0)for(let k=0;k<4;k++)blooms(plants,x+between(-.75,.75),0,z+.68,between(.12,.29),k%2?0xe38ff2:0xfffada)
  }else if(i%4===1){
   gem(farLayer,0x7f8d7e,x,.16,z,size,size*.88,size*.95,1);block(x,z,size*.62,size*.62);blockers.at(-1).low=true
  }else{
   for(let k=0;k<7;k++)gem(farLayer,k%2?0x4a924d:0x809f45,x+between(-1.2,1.2),.205,z+between(-.86,.86),size*.68,size*.93,size*.84,0)
  }
 }
 for(const [x,z] of [[-34,-9],[-31.83,11],[-33,-23],[-26.96,-35.73],[-15,-37],[-48,-10],[-48,2],[-19,31],[-5,28],[4,22],[-44,20]])tree(x,z,1.7,true)
}
function trailMotion(t){
 // Give walkers their stamp without stealing the camera or interrupting travel.
 if(canSave&&adventures.open()&&inWilds()&&farm.discoveries.length<landmarks.length){
  for(let i=0;i<landmarks.length;i++)if(destination!==landmarks[i].place&&!farm.discoveries.includes(i)&&dist(pos,landmarks[i])<1.45)visitLandmark(i,true)
 }
 const near=dist(pos,landmarks[0])<28;
 fallsSpray(near,quietMotion.matches?0:t);
 bees.forEach((b,i)=>{
  b.visible=dist(pos,landmarks[2])<22&&farm.minutes<1140;
  if(b.visible)b.position.set(-19+2.95*Math.sin(t*.81+i*1.5),1.66+.34*Math.sin(3*t+i),28.19+.61*Math.cos(t+i*4))
 })
}
// Index only outdoor obstacles. Rooms have just a handful of walls.
let obstacleGrid;
const regionKey=(x,z)=>Math.floor(x/4)*100+Math.floor(z/4);
const noObstacles=[];
function indexObstacles(){
 obstacleGrid=new Map();
 for(const b of exterior.blockers){
  const left=Math.floor((b.x-b.w-.31)/4),top=Math.floor((b.z-b.d-.31)/4);
  for(let x=left;x<=Math.floor((b.x+b.w+.31)/4);x++)for(let z=top;z<=Math.floor((b.z+b.d+.31)/4);z++){
   const key=x*100+z;
   if(!obstacleGrid.has(key))obstacleGrid.set(key,[]);
   obstacleGrid.get(key).push(b)
  }
 }
}
const obstaclesNear=(x,z)=>obstacleGrid.get(regionKey(x,z))||noObstacles;
// A* on the walking grid. An unreachable tap stops at the nearest accessible spot.
function findPath(target,radius){
 if(room)return walkingLeg(pos,target,radius);
 // Route long trips through the actual crossings instead of exhausting
 // the search budget against the riverbank or the closed parts of a fence.
 const from=farmZone(pos),to=farmZone(target);
 if(from===to||dist(pos,target)<7||clearPath(pos,target))return walkingLeg(pos,target,radius);
 // Approach the forge through the new gate between shop rows.
 const east=z=>['seed','berry','forge'].includes(z);
 const near=z=>z==='hill'||z==='pond';
 function gates(z,other){
  if(z==='valley')return [[7.24,bridgeZ],[12.65,bridgeZ],[18.2,bridgeZ]];
  if(z==='square')return [];
  const north=z==='hill'||z==='seed',lane=north?-21.4:13.4;
  if(near(z))return east(other)?[[26,lane]]:[[26,north?-19:11]];
  const start=z==='forge'?[[61,3.7],[49,3.7]]:[[61,lane],[49,lane]];
  if(east(other))return start;
  if(near(other))return [...start,[49,other==='hill'?-21.4:13.4]];
  if(z==='forge')return [...start,[49,townZ],[43,townZ],[40,.925],[32,.925]];
  return [...start,[26,lane],[26,north?-19:11]]
 }
 const route=[];let start=pos;
 for(const [x,z] of [...gates(from,to),...gates(to,from).reverse()]){
  const gate={x,z};
  if(dist(start,gate)<.26)continue;
  const segment=walkingLeg(start,gate,.24);
  route.push(...segment);start=route.at(-1)||start;
  if(dist(start,gate)>.34)break
 }
 return route.concat(walkingLeg(start,target,radius))
}
function walkingLeg(origin,target,radius,careful=true,walkable=canWalk){
 const clear=(a,b)=>clearPath(a,b,walkable);
 if(target.r)radius=Math.min(radius,target.r*.85);
 if(walkable(target.x,target.z)){
  const d=dist(origin,target),t=d?Math.max(.01,1-Math.min(radius*.8,d*.75)/d):1;
  if(d<=radius)return [];
  const stop={x:mix(origin.x,target.x,t),z:mix(origin.z,target.z,t)};
  if(clear(origin,stop)&&clear(stop,target))return [stop]
 }
 const step=.33,open=[],scores=new Map(),closed=new Set();
 function push(p){
  let i=open.length;
  while(i>0){let j=(i-1)>>1;if(open[j].f<=p.f)break;open[i]=open[j];i=j}
  open[i]=p
 }
 function pop(){
  const top=open[0],tail=open.pop();if(!open.length)return top;
  let i=0;
  while(2*i+1<open.length){
   let j=i*2+1;if(open[j+1]?.f<open[j].f)j++;
   if(open[j].f>=tail.f)break;open[i]=open[j];i=j
  }
  open[i]=tail;return top
 }
 let best={x:origin.x,z:origin.z,i:0,j:0,k:0,g:0,f:0},nearest=dist(origin,target);
 push(best);
 while(open.length){
  const a=pop();if(closed.has(a.k))continue;
  closed.add(a.k);
  const d=dist(a,target);if(d<nearest){nearest=d;best=a}
  if(d<=radius&&clear(a,target)){best=a;break}
  // Bound searches against the middle of solid scenery.
  if(closed.size>30000||closed.size>4500&&a.f>best.g+nearest+10)break;
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
   const i=a.i+di,j=a.j+dj,k=i*1024+j;
   if(closed.has(k))continue;
   const g=a.g+(di*dj?1.414214:1)*step;
   if((scores.get(k)??Infinity)<=g)continue;
   const x=origin.x+i*step,z=origin.z+j*step;
   if(!walkable(x,z)||!walkable((a.x+x)/2,(a.z+z)/2))continue;
   if(careful&&!clear(a,{x,z}))continue;
   scores.set(k,g);push({x,z,i,j,k,g,f:g+1.08*Math.hypot(target.x-x,target.z-z),parent:a})
  }
 }
 const path=[],smoothed=[];
 while(best.parent){path.push(best);best=best.parent}
 let a=origin;
 while(path.length){
  let j=0;while(j<path.length-1&&!clear(a,path[j]))j++;
  a=path[j];smoothed.push(a);path.length=j
 }
 return smoothed
}
