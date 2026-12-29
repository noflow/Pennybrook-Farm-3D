'use strict';
// The east lane links the two old farm roads without cutting through a shop.
function farmRoads(){
 const oldSeed=randomSeed;
 for(const f of friendFarms){
  const {x,z,dir,gate,accent}=f;
  const entry=f.id<2?gate-dir*2.4:f.id===4?3.7:f.id===2?-21.4:13.4;
  trail([[x,entry],[x,z+dir*5],[x,z+2*dir],[x,z-2.1*dir]],1.96,.027);
  for(const side of [-1,1]){
   trail([[x,z+dir*2],[x+side*1.79,z+dir*2],[x+side*3.162,z+dir*1.34]],1.29,.031);
   fence([x+side*1.87,z+4.94*dir],[x+side*7.24,z+4.94*dir],4,cream,true);
   fence([x+side*7.24,z+4.94*dir],[x+side*7.24,z+1.211*dir],3,cream,true);
   for(let j=0;j<23;j++){
    const px=x+side*between(2.55,7.11),pz=z+dir*between(4.29,5.39);
    blooms(plants,px,0,pz,between(.123,.32),j%2?accent:0xffed82)
   }
  }
  if(f.id<2){
   fence([17,gate],[17,z-7.94*dir],11,honey,true);
   fence([46,gate-4.2*dir],[46,z-7.94*dir],9,honey,true);
   fence([17,z-7.94*dir],[72,z-7.94*dir],36,honey,true)
  }
 }
 for(const z of [-21.4,13.4])trail([[26,z],[46,z],[49,z],[61,z]],2.24,.018);
 trail([[49,-21.4],[49,-5.6],[49,13.4]],2.21,.021);
 trail([[49,3.7],[55,3.7],[61,3.7]],2.04,.023);
 fence([72,-37.94],[72,30.94],44,honey,true);
 for(const z of [-19,11])fence([53,z],[72,z],12,honey,true);
 for(let i=0;i<27;i++)tree(51+i%11*2.1,i<11?-41.4: i<22?34:37,between(.99,1.57),i%3!==1,false);
 randomSeed=oldSeed
}
function farmCottage(f){
 const {dir,x,z,id}=f,c=group(scene,x,0,z-4.67*dir);
 c.rotation.y=dir<0?pi:0;
 const wall=[0xffdfaa,0xf8bd74,0xffeabe,0xffca92,0xd1ac7a][id],{paint,accent}=f;
 const g=group(c);
 box(g,wall,0,1.379,0,5.448,2.716,3.955);
 if(id>=2){
  for(let j=-5;j<=5;j++)box(g,id===4?timber:cream,j*.493,1.355,1.987,.06,2.745,.055);
  for(const side of [-1,1])for(const a of [-1,1])box(g,accent,1.7*side+.65*a,1.45,2.061,.22,1.23,.093);
  for(let j=-6;j<=6;j++)box(g,j%2?cream:accent,j*.389,2.684,2.171,.389,.18,.423);
  if(id===4)for(let j=0;j<5;j++)for(let a of [-1,1])box(g,0x716466,a*1.72,.256+j*.25,2,1.94,.234,.12);
 }else if(id===1){
  for(let j=1;j<=8;j++)box(g,j%2?0x4b9ca7:0x318396,0,j*.295+.214,1.987,5.32,.287,.063);
  // Finn's boathouse has a signal flag and a striped life ring.
  rod(g,timber,[-1.453,3.006,0],[-1.453,5.686,0],.046);
  for(let i=0;i<7;i++)box(g,i<2?0xfff0ae:0xf25335,-1.453-.152*i,5.346,.037*Math.sin(i),.16,.612-.074*i,.055);
  oval(g,0xffb833,-1.453,5.714,0,.139)
 }else{
  for(let j=-5;j<=5;j++)box(g,cream,j*.491,1.355,1.987,.051,2.745,.055);
  for(let j=-7;j<=7;j++){
   const x=j*.347,y=2.695-.212*Math.cos(j*.756);
   gem(g,j%2?0x58a84b:0x8ec349,x,y,2.147,.568,.452,.378,1);
   if(j%2)daisy(g,x,y+.023,2.336,.157,j%3?0xf4789e:0xffffff)
  }
 }
 for(let a of [-1,1]){
  for(let b of [-1,1])box(g,timber,2.688*a,1.396,1.977*b,.184,2.81,.189);
  windowBox(g,1.697*a,1.435,2.05,1.007,1.215);
  const side=group(g,2.746*a,1.442,0);side.rotation.y=a*pi/2;windowBox(side,0,0,0,1.38,1.12,false);
  const slope=group(g,1.513*a,3.534,0);slope.rotation.z=-a*.511;
  box(slope,paint,0,.035,0,3.487,.21,4.753);
  for(let j=-4;j<=4;j++)box(slope,j%2?accent:paint,j*.379*a,.135,0,.431,.101,4.749,-a*.157);
  for(let b of [-1,1])box(slope,cream,0,.075,b*2.364,3.587,.24,.167)
 }
 box(g,paint,0,4.478,0,.28,.286,4.886);
 for(let j=0;j<12;j++)box(g,wall,0,2.738+j*.135,0,5.369-j*.46,.153,3.939);
 box(g,paint,0,.224,0,5.581,.391,4.061);
 box(g,timber,0,1.097,2.034,1.437,2.276,.233);
 entryTrim(g,2.163,1.24,2.16,paint);
 const frame=group(c);frame.scale.set(.87,.88,1);
 hangDoors(frame,f.house,2.259,paint,accent);
 const d=f.door=doors[f.house]=spot(f.house,x,z-1.39*dir,1.38,1.52,id);
 d.face=dir;d.placeName=f.name+' cottage';d.anchor={x,z:z-2.25*dir};
 box(g,cream,0,2.309,2.257,1.837,.129,.683);
 box(g,timber,0,.096,2.373,1.72,.178,.66);
 for(let a of [-1,1])lantern(g,a*.868,2.032,2.136);
 tube(g,paint,0,3.36,2.018,.519,.519,.136,18).rotation.x=pi/2;
 const attic=tube(g,0x84d3e8,0,3.36,2.127,.419,.419,.073,18);attic.rotation.x=pi/2;attic.userData.pane=true;
 ring(g,cream,0,3.36,2.178,.408,.058);
 if(id===1){
  ring(g,0xff653e,0,3.36,2.241,.432,.117);
  for(let j=0;j<4;j++)box(g,cream,.432*Math.sin(j*pi/2),3.36+.432*Math.cos(j*pi/2),2.238,.158,.244,.249,-j*pi/2)
 }else for(let a of [0,1])box(g,cream,0,3.36,2.19,.84,.064,.061,pi*a/2);
 box(g,0x9c5841,1.855,3.68,-.792,.608,1.967,.65);
 box(g,cream,1.855,4.628,-.792,.806,.222,.827);gables.cottage(g,c,f);
 bake(g,true,solid,1.16);
 contact(c,0,0,7.43,5.743);
 block(x,z-4.67*dir,5.62,4.323);
 hideable(c,x,z-4.67*dir,5.94,4.58,4.65);
 
}
function flowerFarm(p,f){
 for(const x of [-5.999,-4.16]){
  box(p,timber,x,.168,-.915,1.742,.337,3.179);
  box(p,0x88422f,x,.36,-.915,1.551,.089,2.916);
  for(let i=0;i<5;i++)for(let j=0;j<2;j++){
   const flower=group(p,x+(j-.5)*.674,.377,.131-i*.539);
   const h=.427+.125*Math.cos(i*3+j);
   rod(flower,0x558031,[0,0,0],[0,h,0],.029,5);
   for(let a of [-1,1])gem(flower,0x70b43e,a*.093,.192,0,.304,.137,.167).rotation.z=.57*a;
   daisy(flower,0,h,.044,.221,[0xffec92,0xff6194,0xc5a0ff,0xffffff,0xffad4a][(i+j)%5])
  }
 }
 block(20.91,f.z-.915,3.613,3.18);
 f.bloom=group(scene,20.91,0,f.z-.915);
 for(const side of [-1,1])for(let j=-2;j<=2;j++){
  const dx=.891*side+.125*Math.sin(j*3),dz=.571*j;
  rod(f.bloom,0x339453,[dx,.39,dz],[dx,1.089,dz],.024);
  daisy(f.bloom,dx,1.112,dz,.253,0xff6ebf)
 }
 bake(f.bloom,false);f.bloom.visible=farm.friends[0]?.helpDay===farm.day;
 const h=group(p,4.932,0,-2.415);
 for(let a of [-1,1])for(let b of [-1,1])box(h,timber,a*1.204,.488,b*.636,.122,.98,.141);
 box(h,0xffd58e,0,.936,0,2.644,.941,1.482);
 box(h,0x714232,0,.862,.767,1.832,.639,.107);
 for(let j=-4;j<=4;j++)box(h,cream,j*.174,.862,.836,.04,.632,.044);
 for(let a of [-1,1])box(h,0xb34550,a*.703,1.605,0,1.588,.207,1.747,-a*.37);
 box(h,honey,0,.374,1.144,1.192,.112,1.262).rotation.x=.558;
 block(30.932,f.z-2.191,2.67,1.91);
 const bunny=group(scene,30.987,0,f.z+.144);
 oval(bunny,cream,0,.362,0,.828,.727,.926);
 oval(bunny,white,0,.705,.307,.779,.706,.608);
 oval(bunny,0xffa2a5,0,.615,.604,.121,.11,.093);
 for(let a of [-1,1]){
  oval(bunny,white,a*.152,1.217,.259,.205,.716,.164).rotation.z=-a*.212;
  oval(bunny,0xffbfba,a*.156,1.225,.31,.112,.526,.087).rotation.z=-a*.212;
  oval(bunny,ink,a*.141,.749,.596,.064,.106,.049);
  oval(bunny,white,a*.244,.103,.336,.302,.192,.448)
 }
 f.bunny=bake(bunny,false);
 const can=group(p,-2.888,.004,1.03);
 tube(can,0x59b1bb,0,.261,0,.233,.23,.49);
 ring(can,0x27828b,0,.464,0,.193,.044);
 rod(can,0x288d9e,[.172,.09,0],[.513,.364,0],.06);gem(can,0xffcf4d,.539,.374,0,.217,.156,.151);
 for(const a of [-1,1])makeOrnament(p,'bee',a*4.18,-5.623,1.22);
 for(const x of [-4.18,4.18])block(f.x+x,f.z-5.623,1.08,1.161)
}
function pondFarm(p,f){
 const wx=31.263,wz=f.z+.934;
 const pond=group(p,-5.263,.025,-.934);
 tube(pond,0xc68c53,0,.046,0,2.432,2.675,.108,28);
 tube(pond,0x2ebdc9,0,.126,0,2.315,2.389,.065,28);
 for(let i=0;i<22;i++){
  const a=i*tau/22;
  if(Math.cos(a)>.91)continue;
  gem(pond,i%3?0xa29482:0x88af54,2.413*Math.sin(a),.185,2.413*Math.cos(a),.719,.502,.623,1);
  if(i%3===0)for(let j=-1;j<=1;j++)rod(pond,0x82a340,[2.175*Math.sin(a),.185,2.175*Math.cos(a)],[2.246*Math.sin(a)+j*.143,.82+.126*j,2.246*Math.cos(a)],.029,5)
 }
 for(let j=0;j<6;j++)box(pond,j%2?honey:timber,0,.222,1.556+j*.278,1.478,.146,.269);
 for(let a of [-1,1])tube(pond,0x864931,.673*a,.355,1.62,.091,.112,.699,8);
 // Keep the dock accessible from the path, with a clear walking strip to the right.
 block(wx,wz+.34,4.677,3.826);
 for(const a of [-1,1])block(wx+a*1.528,wz-1.794,1.395,.714);
 tube(pond,0x2770b4,.533,.517,2.068,.247,.203,.398);
 tube(pond,0xffc33b,.533,.722,2.068,.219,.213,.039);
 for(let j=0;j<4;j++){
  const a=j*1.562;
  tube(pond,0x549846,1.815*Math.sin(a),.155,1.515*Math.cos(a),.263,.234,.066,8)
 }
 f.grain=group(scene);
 for(let i=0;i<12;i++)gem(f.grain,0xffbd45,.454*Math.sin(i*1.86),.041*Math.cos(i),.281*Math.cos(i*3.48),.098);
 bake(f.grain,false);f.grain.visible=false;
 f.fish=[];
 for(let i=0;i<4;i++){
  const o=group(scene);
  oval(o,i%2?0xffab2e:0xff6848,0,0,0,.241,.154,.537,8);
  for(let j of [-1,1])gem(o,0xffb544,.063*j,0,-.276,.197,.119,.233).rotation.y=-j*.42;
  oval(o,white,0,.039,.046,.246,.111,.098);
  f.fish.push(bake(o,false))
 }
 for(const a of [-1,1]){
  const raft=group(p,4.95+a*.654,.434,-3.64);
  oval(raft,a>0?0xdd5a30:0x317bb2,0,.034,0,1.149,.624,3.54);
  oval(raft,0xffce82,0,.179,0,1.049,.401,3.041);
  oval(raft,0x734a2d,0,.21,0,.837,.402,2.87);
  for(const b of [-1,1])box(raft,honey,0,.438,b*.614,.914,.139,.212)
 }
 block(21.05,f.z+3.64,2.55,3.29);
 makeOrnament(p,'bench',4.75,-.34,1.22);
 for(let j=0;j<3;j++)crate(p,4.058+j*.871,0,1.439,j);
 block(21.14,f.z-.584,3.072,2.68)
}
function buildFarmsteads(){
 const oldSeed=randomSeed;
 for(const f of friendFarms){
  const {x,z,dir,id}=f;
  const bedX=id===1?31.263:id===0?22.084:x-4.28*dir,bedZ=id===1?z-1.784:z+1.671*dir;
  f.post=spot('farmVisit',x+1.401*dir,z+2.554*dir,1.53,1.449,id);
  f.post.anchor={x:x+1.88*dir,z:z+1.561*dir};f.post.placeName=f.name;
  f.help=spot('helpFarm',bedX,bedZ,.773,.868,id);
  f.help.anchor={x:bedX,z:bedZ-dir*1.097};f.help.placeName=f.name;
  f.extra=spot('helpFarm',x+4.78*dir,z+(id===1?2.49:1.33)*dir,.91,1.14,id);
  f.extra.anchor={x:x+4.78*dir,z:z+(id===1?1.44:.17)*dir};f.extra.placeName=f.name;
  const root=group(scene,x,0,z);root.rotation.y=dir<0?pi:0;root.userData.street=true;
  const p=group(root);
  box(p,timber,1.88,.85,1.561,.129,1.651,.144);
  board(root,f.name.toUpperCase(),1.88,1.494,1.561,2.458,.714,f.paint);
  block(f.post.anchor.x,f.post.anchor.z,.182,.187);
  for(const a of [-1,1]){
   box(p,timber,1.872*a,1.189,4.939,.122,.69,.131);
   lantern(p,1.872*a,1.46,5.014);
   const hedge=group(p,5.68*a,0,2.887);
   for(let j=0;j<5;j++){
    gem(hedge,j%2?0x80bf51:0x589756,(j-2)*.44,.29,0,.922,.904,.816,1);
    daisy(hedge,(j-2)*.44,.658,.33,.16,j%2?0xffffff:0xffd25c)
   }
  }
  farmCottage(f);
  if(id===1)pondFarm(p,f);else if(!id)flowerFarm(p,f);else eastGarden(p,f);
  bake(p);
  jobDetails(f,root);

  for(const [dx,dz] of [[-7.71,-5.963],[7.546,-5.33],[-8.21,id<2?6.7:5.55],[8.45,id<2?7.4:5.61]]){
   const before=forest.length;
   tree(x+dx,z+dz*dir,1.167,dx>0);
   // Keep the original regrowth key when a cottage and its trees move.
   if(forest.length>before){
    const prevX=x+dx-(id>=2?10:0),prevZ=z+dz*dir+(id===4?0:dir===1?7:-7.1);
    forest.at(-1).key='tree:'+prevX.toFixed(3)+','+prevZ.toFixed(3)
   }
  }
 }
 signpost(43.86,-5.74,-pi/2,'EAST FARMS');
 randomSeed=oldSeed
}
function farmLanterns(){
 for(const {x,z,dir} of friendFarms)for(const a of [-1,1]){
  windows.push(lightSprite(scene,x+1.697*a,1.488,z-2.49*dir,2.68,2.76,0xffb045));
  windows.push(lightSprite(scene,x+1.848*a,1.46,z+5.28*dir,1.97,2.18,0xffb656))
 }
}
function farmLife(t){
 const [hill,pond]=friendFarms;
 for(const f of friendFarms){
  const done=farm.friends[f.id]?.helpDay===farm.day?dailyJob(f).site:'';
  f.after.visible=done==='extra';
  if(f.crops)f.crops.visible=f.id===3?done!=='help':done==='help';
  if(f.blades&&!quietMotion.matches)f.blades.rotation.z=-(done==='extra'?1.2:.47)*t
 }
 const b=hill.bunny;
 if(dist(pos,hill)<26){
  b.position.y=quietMotion.matches?0:.224*Math.max(0,Math.sin(t*3.168))**4;
  b.rotation.y=-.676+.349*Math.sin(t*.966)
 }
 hill.bloom.visible=farm.friends[0]?.helpDay===farm.day&&dailyJob(hill).site==='help';
 const since=t-(pond.thanks??-10);
 const feeding=clamp(1-since/5,0,1);
 pond.grain.visible=feeding>.39;
 if(pond.grain.visible){
  const u=quietMotion.matches?1:Math.min(1,since*1.85);
  pond.grain.position.set(mix(pos.x,31.263,u),mix(1.383,.241,u)+.991*4*u*(1-u),mix(pos.z,pond.z+.082,u));
  pond.grain.scale.setScalar(Math.min(.26+.84*u,feeding*2))
 }
 for(const [i,fish] of pond.fish.entries()){
  if(dist(pos,pond)>30){fish.visible=false;continue}
  const a=t*.816+i*1.571,r=1.143+.361*Math.sin(2.544*i)-feeding*.474;
  fish.visible=true;fish.position.set(31.263+r*Math.sin(a),.205+.049*Math.sin(5*a),pond.z+.934+r*.798*Math.cos(a)-feeding*.765);
  fish.rotation.y=a+pi/2
 }
}
