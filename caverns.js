'use strict';
// Carve out a different clear route to the central lift on each level.
// The first four positions match the old copper and iron deposits.
const mineLayouts=[
 [[-3.84,1.59],[3.78,1.5],[-3.7,-1.53],[3.62,-1.66],[-1.92,-2.93],[1.92,-2.93]],
 [[3.29,1.79],[-3.55,1.03],[-2.19,-2.91],[3.92,-.84],[2.14,-2.85],[-3.96,-1.54]],
 [[-2.63,1.68],[3.71,1.1],[3.58,-2.21],[-3.96,-.95],[-2.04,-2.84],[1.52,-1.46]],
 [[-3.88,1.55],[-3.52,-1.47],[3.18,.87],[3.94,-1.94],[-1.69,-2.72],[1.84,-2.9]],
 [[-2.97,1.75],[3.69,1.39],[3.33,-1.16],[-3.7,-1.33],[1.74,-2.95],[-2.07,-2.9]],
 [[-3.38,.82],[3.41,.82],[-3.82,-1.94],[3.82,-1.94],[-1.69,-2.66],[1.69,-2.66]]
];
function crystal(p,x,y,z,h,r,c,tilt=0){
 const a=group(p,x,y,z);a.rotation.z=tilt;
 tube(a,c,0,h*.365,0,r,r*.89,h*.73,5);
 tube(a,c,0,h*.862,0,.002,r,h*.276,5);
 rod(a,0xfffaff,[-r*.5,h*.39,r*.76],[-r*.5,h*.69,r*.82],r*.069,4)
}
function seamStone(p,k){
 const {color,gem:precious}=minerals[k];
 // Dark slate gives the bright facets a readable outline, even on phones.
 gem(p,precious?0x424468:0x535773,0,.496,0,1.52,1.32,1.32,1);
 for(const a of [-1,1]){
  gem(p,0x767592,a*.485,.28,.17,.825,.798,.827,1);
  gem(p,color,a*.424,.58,.49,.231,.28,.22)
 }
 if(precious){
  for(let j=-1;j<=1;j++)crystal(p,j*.226,.79,.26,j?.566:.868,j?.177:.235,color,-j*.57);
  gem(p,white,.12,1.335,.46,.068,.174,.076);
  gem(p,white,.12,1.335,.46,.162,.064,.076)
 }else{
  for(let j=-1;j<=1;j++){
   const clump=group(p,.32*j,.97-.15*Math.abs(j),.33);
   clump.rotation.z=-.47*j;
   gem(clump,color,0,0,0,.48,.62,.431);
   gem(clump,white,.04,.11,.168,.119,.116,.067)
  }
 }
}
function seamGeometry(k){
 return geo('seam-'+k,()=>{
  const p=group(null);seamStone(p,k);return bake(p,false).children[0].geometry
 })
}
function syncMineSeams(){
 // Reuse one geometry per stone. A new morning changes the daily seam,
 // including on floors that were already visited and cached.
 const kinds=strata(mining.level);
 shaft.length=0;
 for(const s of places){
  if(s.kind!=='gather')continue;
  shaft.push(s);
  const k=kinds[s.index];
  if(s.mat!==k){
   s.model.children[0].geometry=seamGeometry(k);
   s.mat=k
  }
  s.h=minerals[k].gem?1.43:1.15;
  if(!picked(s))delete craft.taken[s.key];
  s.model.visible=!picked(s)
 }
}
function cageFrame(g,root,n,f){
 // Recessed lift cage with brass corner plates, braided cables and lamps.
 box(g,0x1a172b,0,1.62,-3.93,2.47,3.46,.38);
 for(let j=-3;j<=3;j++)box(g,j%2?0x453951:0x382f40,j*.284,1.54,-3.672,.217,2.98,.062);
 for(const a of [-1,1]){
  const x=1.15*a;
  box(g,timber,x,1.67,-3.57,.286,3.41,.387);
  for(const y of [.35,2.53]){
   box(g,0x3d3848,x,y,-3.568,.349,.331,.433);
   oval(g,0xffba4b,x,y,-3.337,.117)
  }
  box(g,0xda8341,x*.78,1.42,-3.46,.07,2.84,.076);
  rod(g,0xe4a058,[a*1.07,2.06,-3.412],[a*.573,2.798,-3.412],.096,6);
  for(let j=0;j<2;j++)tube(g,0xc48f55,a*(.65+j*.12),3.997,-3.724,.032,.032,1.7,7);
  lantern(g,x,1.967,-3.245);
  lightSprite(root,x,1.995,-2.94,2.12,2.29,0xffb03c).material.opacity=.69;
  for(let j=0;j<2;j++)rod(g,j?f.tint:0xffedab,[0,.865+j*.55,-3.41],[a*.438,1.213+j*.55,-3.41],.085,5)
 }
 box(g,honey,0,2.87,-3.45,3.12,.298,.43);
 box(g,0xb6794b,0,.107,-3.198,2.53,.15,.92);
 for(let i=-3;i<=3;i++)box(g,0xffbf41,.317*i,.192,-2.87,.156,.029,.181).rotation.y=.39;
 board(root,'LIFT  •  '+(n+1),0,3.17,-3.184,2.389,.636,0x205460);
 block(0,-3.45,2.35,.81);
 const s=spot('mineLift',0,-2.061,1.31,1.83);
 s.anchor={x:0,z:-3.08};
 spot('exit',0,3.92,1.042,.46)
}
function wallFeature(g,root,n,side,f){
 const x=side*3.443,z=-3.739;
 if(n===0){
  // Wheel and ore wagon behind the copper beds.
  if(side<0){
   ring(g,honey,x,2.399,z,1.052,.105);
   for(let j=0;j<4;j++)box(g,0xad6535,x,2.399,z,.09,2.013,.114,j*pi/4);
   oval(g,0xffbd53,x,2.399,z+.1,.32)
  }else{
   for(const a of [-1,1]){
    oval(g,ink,x+a*.531,.343,z,.561);
    oval(g,honey,x+a*.531,.343,z+.265,.231)
   }
   box(g,0x326278,x,.948,z,1.918,.822,.695);
   for(let i=0;i<5;i++)gem(g,i%2?0xe18046:0x8e4d3c,x+(i-2)*.319,1.37,z,.527,.65,.49);
   for(const y of [.64,1.285])box(g,0x95b9bf,x,y,z+.353,1.977,.096,.064)
  }
 }else if(n===1){
  for(let j=0;j<7;j++){
   const dx=x+.357*(j-3),h=1.49+.98*Math.cos(j*2.88);
   gem(g,0x7abc42,dx,3.52,z,.871,.62,.672);
   rod(g,0x65a041,[dx,3.56,z],[dx-.1,3.56-h,z],.044,5);
   for(let m=1;m<h*3;m++)gem(g,m%2?0x95cf47:0x489246,dx+(m%2?-.132:.061),3.56-m*.309,z+.082,.306,.371,.123).rotation.z=m%2?-.64:.64
  }
  for(let j=0;j<4;j++){
   const dx=x+.483*(j-1.5),h=.68+j*.198;
   tube(g,0xcceace,dx,h*.5,z,.09,.17,h,8);
   oval(g,j%2?0x61edd6:0xffb449,dx,h,z,.883,.493,.871)
  }
 }else{
  const ice=n===4;
  for(let j=-2;j<3;j++){
   const dx=x+.443*j,h=(n===3?1.86:2.47)+.742*Math.cos(2.98*j+side);
   crystal(g,dx,ice?4.32:0,z,h,.29,j%2?f.tint:n===2?0x9479ff:n===3?0xffb333:0x7ee3ff,(ice?pi:0)-.124*j);
   if(ice)crystal(g,dx,0,z,.866+.35*Math.cos(3.1*j),.247,0x9efbff,.136*j)
  }
  if(n===5){
   // A pair of five-pointed gold constellations frames the last stop.
   const y=3.82;
   const points=Array.from({length:10},(_,i)=>{
    const r=i%2?.26:.61,a=i*pi/5;
    return [x+r*Math.sin(a),y+r*Math.cos(a),z+.44]
   });
   points.forEach((v,i)=>rod(g,i%2?0xffcd56:0xffefb5,v,points[(i+1)%10],.045,5));
   gem(g,0xff95e3,x,y,z+.44,.255,.34,.262);
   lightSprite(root,x,y,z+.51,2.61,2.61,0xff82cd).material.opacity=.68;
   for(const [dx,dy] of [[-.97,.11],[.867,.41],[1.308,-.16],[-1.387,-.45]]){
    gem(g,white,x+dx*side,y+dy,z+.46,.062,.303,.08);
    gem(g,white,x+dx*side,y+dy,z+.46,.201,.059,.08)
   }
  }
  lightSprite(root,x,ice?2.624:1.512,z+.601,4.316,4.125,f.tint).material.opacity=.48
 }
}
function mineroom(g,root){
 const n=mining.level,f=mineFloors[n],random=brushSeed(1153+n*73);
 const shade=v=>new T.Color(f.rock).multiplyScalar(v).getHex();
 box(g,f.ground,0,-.235,0,10.98,.53,9.17);
 for(let j=0;j<11;j++){
  const x=j-5,h=4.26+random()*1.36;
  gem(g,shade(.56+random()*.68),x*1.098,h*.28,-5.08,2.6,h*1.7,2.482,0)
 }
 for(let i=0;i<13;i++)box(g,i%3?0x956046:0x87503f,0,.055,4.013-i*.558,1.598,.055,.231);
 for(const a of [-1,1]){
  box(g,0xadb6c3,.507*a,.103,.588,.082,.075,7.43);
  for(let j=0;j<6;j++){
   const z=-3.656+j*1.47,h=5.2-j*.849;
   gem(g,shade(.69+random()*.628),a*5.557,h*.353,z,1.88,h*1.6,2.85,1);
   gem(g,shade(.72),a*5.165,.23,z,.97,1.19,1.758);
   if(j===2||j===4)crystal(g,a*5.043,.76,z,j===2?1.36:.67,.185,f.tint,a*.22)
  }
  wallFeature(g,root,n,a,f);
  for(let j=0;j<17;j++){
   const x=a*(1.045+random()*3.57),z=-3.557+random()*7.5;
   gem(g,shade(1+random()),x,.035,z,.154+random()*.164,.126,.234)
  }
  const x=a*4.78;
  box(g,timber,x,1.344,.01,.245,2.746,.273);
  box(g,ink,x,.291,.01,.33,.59,.385);
  lantern(g,x,2.115,.221);
  lightSprite(root,x,2.12,.527,2.32,2.32,0xffa45e).material.opacity=.655;
  if(n===3||n===4||n===5){
   for(let j=0;j<7;j++){
    const z=j*.58-.958;
    rod(g,f.tint,[a*(4.52+Math.sin(j)*.245),.041,z],[a*(4.52+Math.sin(j+1)*.245),.041,z+.582],.055,5)
   }
  }
 }
 cageFrame(g,root,n,f);
 const stones=mineLayouts[n].map(([x,z],i)=>drawResource(root,strata(n)[i],i,x,z,n));
 const sparks=stones.map((s,i)=>{
  const glow=lightSprite(root,s.anchor.x,1.37,s.anchor.z+.27,1.82,1.82,white);
  const shine=group(root,s.anchor.x,1.568,s.anchor.z+.36);
  for(let j=0;j<2;j++)gem(shine,0xfffbe1,0,0,0,.073,.379,.076).rotation.z=pi*j/2;
  bake(shine,false);return {glow,shine}
 });
 return t=>stones.forEach((s,i)=>{
  const {glow,shine}=sparks[i],m=minerals[s.mat];
  const show=s.model.visible&&work?.s!==s;
  glow.visible=show;shine.visible=show&&m.gem&&!quietMotion.matches;
  if(show){
   const pulse=quietMotion.matches?0:Math.sin(t*2.6+i*4);
   glow.material.color.setHex(m.color);glow.material.opacity=(m.gem?.43:.16)+pulse*.065;
   shine.scale.setScalar(.65+.54*pulse);shine.rotation.z=t*.78+i
  }
 })
}
