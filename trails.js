'use strict';
// A loop outside the homestead with three shortcuts back into the yard.
const landmarks=[
 {title:'Fern Falls',x:-21,z:-31.3,view:0,prize:'Stone pool',hint:'Take the north path toward the sound of water.',story:'A spring tumbles down the rocks. Now you can put a little stone pool in your own garden.'},
 {title:'Pine Hollow',x:-44,z:-4.3,view:pi/2,prize:'Camp tent',hint:'Walk west through the orchard or follow the pines.',story:'You found a tiny campsite under the pines. The tent pattern is yours to use back home.'},
 {title:'Honey Meadow',x:-19,z:26,view:pi,prize:'Beehive',hint:'Head south past the fields and follow the sunflowers.',story:'Golden bees are visiting the sunflower patch. You can build their striped hives back at the farm.'}
];
farm.discoveries??=[];
const foundCount=()=>landmarks.filter((_,i)=>farm.discoveries.includes(i)).length;
const inWilds=()=>!room&&(pos.x<-32||pos.z< -24.5||pos.z>19.5);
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
 shoreLink();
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
  farm.discoveries.push(i);saveFarm();
  celebrate(s,2.52,'star');tell(s.title+'  ·  '+s.prize+' unlocked!','star')
 }
 if(!passing){
  dialog(s.title,trailIcons[i],'kit outing');note(s.story);
  outingOptions(i);
  option('build','Design farm','Place your '+s.prize.toLowerCase(),()=>designNew(awards[i]));
  option('compass','More trails','Explore the valley',trailPanel);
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
function wildTrails(){
 trail(loop,1.89,.018);
 trail([[-35,1.06],[-36.3,4.51],[-36,9.7],[-38,15],[-40,16.21]],1.37,.021);
 trail([[-34,-29],[-34,-31.7]],1.63,.021);
 trail([[-30.85,1.06],[-35,1.06],[-40,-1],[-44,-4.3]],1.46,.012);
 trail([[-17.43,-5.38],[-17.43,-16],[-17.43,-24],[-21,-31.3]],1.34,.019);
 trail([[-17.42,6.14],[-17.42,17],[-18,21],[-19,26]],1.34,.021);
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
 tube(falls,0x43c1d3,0,.144,.48,3.04,3.17,.09,32);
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
 for(let j=0;j<12;j++){
  const x=(j-5.5)*.243,h=j<7?4.51:3.83;
  const ribbon=box(falls,[0x9bf0f6,0x49cadd,0xc6feff,0x79ddea][j%4],x,h*.5+.1,.49,.289,h,.281);
  ribbon.rotation.x=-.165;
  oval(falls,0xe7fffd,x,.279,1,.91,.43,.72,7)
 }
 bake(falls);block(-21,-36.62,8.5,6.96);
 fallsSpray=group(scene,-21,.29,-35.5);
 for(let i=0;i<24;i++)oval(fallsSpray,white,between(-1.6,1.6),0,between(-.25,.55),between(.052,.17),.15,.099,6);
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
 if(inWilds()&&farm.discoveries.length<landmarks.length){
  for(let i=0;i<landmarks.length;i++)if(destination!==landmarks[i].place&&!farm.discoveries.includes(i)&&dist(pos,landmarks[i])<1.45)visitLandmark(i,true)
 }
 const near=dist(pos,landmarks[0])<28;
 fallsSpray.visible=near;
 if(near)fallsSpray.children.forEach((m,i)=>{const h=(t*1.19+i*.764)%1;m.position.y=.94*h*(1-h)*3.6;m.position.z=.84*h+.15*Math.cos(i)});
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
 // Eastern farms share a lane behind the two old farms. Come through
 // the nearest town gate and stay on the lane between neighbouring yards.
 const east=z=>['seed','berry','forge'].includes(z);
 const north=from==='hill'||to==='hill'||(from!=='pond'&&to!=='pond'&&(from==='seed'||to==='seed'));
 const lane=north?-14.75:7.37;
 function gates(z){
  const points=[];
  if(east(z)){
   if(z==='forge')points.push([51,3.7],[40.65,3.7]);
   else points.push([51,z==='seed'?-14.75:7.37],[40.65,z==='seed'?-14.75:7.37]);
   if(!east(from)||!east(to))points.push([40.65,lane],[26,lane])
  }
  if(!east(from)||!east(to)){
   if(z==='valley')points.push([10.6,bridgeZ]);
   if(z==='hill'||z==='pond'||east(z)){
    const top=z==='hill'||east(z)&&north;
    const same=east(from)&&['hill','pond'].includes(to)||east(to)&&['hill','pond'].includes(from);
    if(!same)points.push([26,top?-13.4:6.1])
   }
  }
  return points
 }
 const route=[];let start=pos;
 for(const [x,z] of [...gates(from),...gates(to).reverse()]){
  const gate={x,z};
  if(dist(start,gate)<.26)continue;
  const segment=walkingLeg(start,gate,.24);
  route.push(...segment);start=route.at(-1)||start;
  if(dist(start,gate)>.34)break
 }
 return route.concat(walkingLeg(start,target,radius))
}
function walkingLeg(origin,target,radius,careful=false){
 if(target.r)radius=Math.min(radius,target.r*.85);
 if(clearPath(origin,target)&&canWalk(target.x,target.z)){
  const d=dist(origin,target),t=d?Math.max(.01,1-Math.min(radius*.8,d*.75)/d):1;
  if(d<=radius)return [];
  return [{x:mix(origin.x,target.x,t),z:mix(origin.z,target.z,t)}]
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
  if(d<=radius&&clearPath(a,target)){best=a;break}
  // Bound searches against the middle of solid scenery.
  if(closed.size>30000||closed.size>4500&&a.f>best.g+nearest+10)break;
  for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
   const i=a.i+di,j=a.j+dj,k=i*1024+j;
   if(closed.has(k))continue;
   const g=a.g+(di*dj?1.414214:1)*step;
   if((scores.get(k)??Infinity)<=g)continue;
   const x=origin.x+i*step,z=origin.z+j*step;
   if(!canWalk(x,z)||!canWalk((a.x+x)/2,(a.z+z)/2))continue;
   if(careful&&!clearPath(a,{x,z}))continue;
   scores.set(k,g);push({x,z,i,j,k,g,f:g+1.08*Math.hypot(target.x-x,target.z-z),parent:a})
  }
 }
 const path=[],smoothed=[];
 while(best.parent){path.push(best);best=best.parent}
 let a=origin;
 while(path.length){
  let j=0;while(j<path.length-1&&!clearPath(a,path[j]))j++;
  a=path[j];smoothed.push(a);path.length=j
 }
 return smoothed
}
