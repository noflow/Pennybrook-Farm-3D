'use strict';
// Positions use the valley's world coordinates. North is towards Pearl Pier.
const fleet=farm.boat??={owned:false,visits:[],gathered:{}};
const boatPrice=150;
const isles=[
 {name:'Coconut Cay',x:-47,z:94,paint:'#32975c',color:0x70be51,item:'Coconut',key:'coco',sale:9,clue:'The old chest is beyond the coconut grove.'},
 {name:'Starfish Key',x:11,z:99,paint:'#eb7154',color:0xe8a75e,item:'Sea glass',key:'glassGem',sale:12,clue:'Look for a treasure chest past the coral arch.'},
 {name:'Moonstone Isle',x:-18,z:131,paint:'#8469be',color:0x829c90,item:'Moonstone',key:'moonGem',sale:17,clue:'Look between the violet crystal towers.'}
];
const banks=[
 {x:-34,z:78,name:'Kelp Banks',color:0x46be78,tint:'#0e855d',spot:6,fish:'Rockfish, lingcod and rare wolf eels',art:'rockfish'},
 {x:-2,z:79,name:'Blue Shelf',color:0xff8832,tint:'#c1582b',spot:7,fish:'Wahoo, albacore and rare blue marlin',art:'marlin'},
 {x:-18,z:107,name:'Midnight Rift',color:0xdf83ff,tint:'#8854ae',spot:8,fish:'Lanternfish, anglerfish and rare oarfish',art:'lanternfish'}
];
const homeBuoy={name:'Pearl Pier',x:-18,z:66.5};
const harbour={x:-13.25,z:60};
const seaLimits={left:-63,right:27,top:66,bottom:148};
const boatBerth=i=>({x:i.x+2.62,z:i.z-13.5});
const waterAt=p=>p.z<75?null:p.z>=95?banks[2]:p.x< -18?banks[0]:banks[1];
let skiff,seaWake,seaBuoys=[],seaBirds=[],voyage=null;
Object.assign(art,{
 throttle:'<path fill="#42c4da" d="M3 24q-5-20 13-20t13 20Z"/><path fill="#fff2ac" d="M7 24a9 9 0 0 1 18 0Z"/><path fill="#ff6a28" d="M14 21 25 10 18 24Z"/><circle cx="16" cy="23" r="3.5" fill="#fff3cc"/>',
 skiff:'<path fill="#fff6d6" d="M7 19l2-10h13l4 10Z"/><path fill="#76dff3" d="M12 12h7v5h-7Z"/><path fill="#ef6840" d="M6 9h18l-3-4H9Z"/><path fill="#159fae" d="M2 18l28-2-5 10H6Z"/><path stroke="#257eb4" d="M2 28q3-4 7 0t7 0 7 0 7 0"/>',
 isle:'<path fill="#ffd777" d="M2 25q14-12 28 0l-3 3H5Z"/><path stroke-width="4" d="M14 23q5-7 0-15"/><path fill="#55bd56" d="M14 8Q4 1 2 14L11 12 6 18Q14 18 15 12 17 18 25 17L20 11 30 12Q26 2 17 7 17 2 11 2Z"/>',
 coco:'<circle cx="15" cy="16" r="13" fill="#ae673c"/><ellipse cx="17" cy="14" rx="12" ry="10" fill="#fff9dc"/><ellipse cx="17" cy="14" rx="8" ry="6" fill="#a7eced" stroke="none"/>',
 glassGem:'<path d="M4 23 6 11 19 3 27 9 29 21 16 28 7 27Z" fill="#44cdbf"/><path d="M9 19l1-6 9-6" stroke="#fffce3" stroke-width="3"/>',
 moonGem:'<path fill="#926ce3" d="M2 12 8 5H24L30 12 16 29Z"/><path fill="#eadbff" d="M2 12H30L24 5H8Z"/><path d="M16 29 10 12 16 5 22 12Z" fill="#c699ff"/>'
});
for(const i of isles)extras[i.item]={price:i.sale-3,icon:i.key};
// Three little flags on the stern, earned for a catch and a chest.
// Match each existing catch by fishing ground, never by bag contents.
const bankCatch=i=>classic.ids.some(id=>classic.fish[id].spot===banks[i].spot&&farm.catches[classic.fish[id].name]>0);
const flagEarned=i=>fleet.visits.includes(isles[i].name)&&bankCatch(i);
const pennants=[];
function showPennants(){
 if(!skiff||!fleet.owned)return;
 for(let i=0;i<3;i++){
  if(pennants[i]||!flagEarned(i))continue;
  const g=pennants[i]=group(skiff,-1.075-.034*i,1.382+i*.408,-1.96);
  g.name=isles[i].name+' flag';
  const hue=[0x168657,0xd7433c,0x7850ab][i];
  // Cream trim and the island emblem read in both directions.
  box(g,hue,-.431,0,0,.87,.34,.034);
  for(const s of [-1,1])box(g,cream,-.431,s*.145,0,.87,.031,.043);
  if(i===0){
   box(g,0xffde82,-.42,-.037,0,.027,.165,.072);
   for(const d of [-1,1])oval(g,0xecffa2,-.42+.072*d,.049,0,.18,.064,.063).rotation.z=-.43*d
  }else if(i===1){
   for(let j=0;j<5;j++){
    const ray=group(g,-.43,0,0);ray.rotation.z=j*tau/5;
    gem(ray,0xffe26e,0,.045,0,.091,.146,.125,1)
   }
  }else{
   oval(g,cream,-.445,0,0,.202,.215,.075);
   oval(g,hue,-.39,.018,0,.167,.174,.097)
  }
  g.rotation.y=-.18;
  bake(g,false)
 }
}
function buildSkiff(){
 const rig=group(seaGroup),hull=group(rig);
 // Broad stern, flared gunwales, pointed bow and a two-tone waterline.
 const cross=[[-2.23,.96],[-1.64,1.1],[.66,1.14],[1.58,.89],[2.22,.44],[2.51,.045]];
 const layers=[[-.37,.62,0x1e4268],[.17,.88,0x137888],[.5,1,0xfffae5],[.63,1.015,0xe95831],[.82,1.04,0xffc15e]];
 for(let j=1;j<layers.length;j++){
  const pts=[],idx=[];
  for(let [z,w] of cross)for(let a of [-1,1])for(let k of [j-1,j]){
   const [y,s]=layers[k];pts.push(a*w*s,y+.16*Math.max(z-1,0),z)
  }
  for(let n=0;n<cross.length-1;n++)for(let side of [0,2]){
   const a=n*4+side;
   idx.push(...(side?[a,a+1,a+4,a+4,a+1,a+5]:[a,a+4,a+1,a+4,a+5,a+1]))
  }
  shape(hull,geometry(pts,idx),layers[j-1][2],0,0,0);
  box(hull,layers[j-1][2],0,(layers[j][0]+layers[j-1][0])/2,-2.2,1.93*layers[j][1],layers[j][0]-layers[j-1][0],.09)
 }
 for(let i=1;i<cross.length;i++){
  const [z,w]=cross[i],[pz,pw]=cross[i-1];
  for(const a of [-1,1])rod(hull,cream,[a*pw*1.04,.82+.16*Math.max(0,pz-1),pz],[a*w*1.04,.82+.16*Math.max(0,z-1),z],.074)
 }
 box(hull,cream,0,.79,-2.22,2.09,.135,.168);
 for(let k=0;k<20;k++){
  const z=-2.12+k*.232,edge=cross.findIndex(t=>t[0]>z);
  const [l,a]=cross[edge-1],[u,b]=cross[edge];
  box(hull,k%2?0xe6a15d:0xf4bb73,0,z<1.14?.53:.76,z,2.02*mix(a,b,(z-l)/(u-l)),.101,.229)
 }
 for(const s of [-1,1]){
  box(hull,0x125266,s*1.05,.67,-.64,.214,.27,2.99);
  for(const z of [-1.66,.52]){
   const f=group(hull,s*1.18,.56,z);
   tube(f,cream,0,0,0,.12,.12,.5);
   tube(f,0x287bae,0,.16,0,.128,.128,.1)
  }
  rod(hull,0xeae6cc,[s*.76,1.09,.94],[s*1.09,.72,.77],.045);
  oval(hull,s>0?0x7bde6b:0xf65138,s*1.05,.923,.75,.199,.218,.218)
 }
 // Wheel, controls, motor, striped lifebuoy, fishing tackle and pennant.
 box(hull,cream,0,.938,.712,1.41,.783,.623);
 box(hull,0x225070,0,1.35,.72,1.53,.146,.74);
 box(hull,0x7cdedb,0,1.49,.94,1.34,.28,.092);
 ring(hull,timber,0,1.32,.26,.29,.044);
 for(let k=0;k<4;k++)rod(hull,0x6c4329,[0,1.32,.26],[.272*Math.cos(k*pi/2),1.32+.272*Math.sin(k*pi/2),.26],.024);
 box(hull,0x1b4258,0,.462,-2.37,.647,.968,.39);
 box(hull,0x304d61,0,.93,-2.3,.811,.471,.724);
 box(hull,0xf0b851,0,.92,-2.681,.702,.11,.031);
 ring(hull,0xfb5828,.681,.92,-1.98,.327,.114);
 for(let i=0;i<4;i++){
  const part=group(hull,.681,.92,-1.98);part.rotation.z=i*pi/2;
  tube(part,cream,.326,0,0,.119,.119,.181)
 }
 box(hull,0x40b3c6,-.644,.825,-1.39,.62,.53,.652);
 box(hull,cream,-.644,1.126,-1.39,.67,.12,.704);
 rod(hull,0xad603a,[-.94,.78,-1.9],[-1.16,2.911,-2],.036);
 shape(hull,geometry([-1.16,2.91,-2,-1.09,2.43,-2,-1.81,2.72,-2.14],[0,1,2,2,1,0]),0xff653a,0,0,0);
 for(let k=0;k<2;k++)rod(hull,0x714731,[.94,.72,-.82-k*.44],[1.47+k*.335,2.84,-1.38-k*.85],.033,6,.012);
 bake(hull);
 seaWake=group(seaGroup);
 for(const s of [-1,1])for(let n=0;n<22;n++){
  oval(seaWake,n%4?0xbbfbfa:0x75d8eb,s*(1.09+n*.114),.122,-.4-n*.312,.22+(n%4)*.103,.015,.63).rotation.z=s*.4
 }
 bake(seaWake,false);
 return rig
}

// Low-poly sandbars with a level walkable centre and a sloping reef.
function makeIsle(i,index){
 const root=group(seaGroup,i.x,0,i.z),g=group(root),r=brushSeed(4421+index);
 const zones=[[15,.069,0x2197ac],[13.08,.081,0x58dcd3],[11.63,.093,0xb2fff0],[11.23,.103,0xfff9e8],[11,.113,0xe7af60],[9.86,.414,0xffdc87],[6.3,.417,0xffe4a0],[5.64,.42,i.color],[0,.423,i.color]];
 const pts=[],idx=[],colors=[];
 for(let n=0;n<=52;n++){
  const a=tau*n/52;
  for(let j=0;j<zones.length;j++){
   const [radius,y,c]=zones[j],rad=radius+(.5*Math.cos(a*5)+.25*Math.sin(a*9))*(j<5?1:j===5||j===8?0:.81);
   pts.push(rad*Math.sin(a),y,rad*Math.cos(a));
   const col=new T.Color(c).multiplyScalar(.94+r()*.09);colors.push(col.r,col.g,col.b);
   const k=n*zones.length+j;if(n&&j)idx.push(k-zones.length-1,k-1,k-zones.length,k-1,k,k-zones.length)
  }
 }
 shape(g,geometry(pts,idx,colors),solid,0,0,0);
  // A flat centre keeps the edge of each triangle below the walking surface.
  tube(g,i.color,0,.392,0,5.6,5.6,.067,40);
 for(let j=0;j<15;j++)box(g,j%2?0xc77b45:0xe2a460,0,.368,-8.8-j*.39,2.53,.184,.372);
 for(let s of [-1,1])for(let z of [-9.4,-11.8,-14.16]){
  tube(g,timber,s*1.23,.49,z,.113,.119,1.18);
  tube(g,cream,s*1.23,1.08,z,.125,.135,.105);
  if(z< -14)tube(g,0xffc64e,s*1.23,1.37,z,.086,.129,.36)
 }
 const flag=group(g,-1.21,0,-9.63);flag.rotation.y=-.73;
 tube(flag,timber,0,1.92,0,.056,.077,3.73);
 for(let j=0;j<6;j++)box(flag,j===2?cream:i.color,-.148-j*.284,3.21,0,.297,.965-j*.089,.071);
 for(let k=0;k<97;k++){
  const a=r()*tau,rad=6.17+r()*3.53;
  oval(g,k%3?0xefba74:cream,rad*Math.sin(a),.427,rad*Math.cos(a),.09+r()*.21,.017,.092+r()*.15)
 }
 i.blocks=[];i.scenery=[];
 function palm(parent,size){
  parent.scale.setScalar(size);
  for(let k=0;k<9;k++)tube(parent,k%2?0xaa5d34:0xd78849,.55*(k/9)**2,.226+k*.404,0,.16,.212,.47,9);
  for(let k=0;k<8;k++){
   const leaf=group(parent,.43,3.62,0);leaf.rotation.y=k*pi/4;
   for(let j=0;j<4;j++)oval(leaf,[0x44893f,0x72bb3e,0x26a062][k%3],0,.46*Math.sin(j*1.18)+k%2*.165,.24+j*.586,.75-j*.114,.206,1.24).rotation.x=j*.474-.52
  }
  for(let s of [-1,0,1])oval(parent,0x904928,.463+s*.34,3.48,.32,.48,.54,.48)
 }
 for(const [x,z,sz] of [[-7,-4,1.07],[6.8,-4.8,1.34],[-7.7,2.14,1.23],[7.9,2,.94],[-4.14,6.41,1.36],[3.6,7.31,1.14]]){
  const p=group(root,x,.402,z);
  if(!index||index===1&&z<0)palm(p,sz);
  else if(index===1){
   for(let j=0;j<8;j++){
    const branch=group(p);branch.rotation.y=j*2.37;
    const a=.23+r()*.68,h=(1+r()*2.2)*sz;
    const c=[0xef5d4a,0xff9544,0xf78288][j%3];
    rod(branch,c,[0,0,0],[a,h*.62,0],.219);
    rod(branch,c,[a,h*.62,0],[a,h,0],.203,8,.158);
    oval(branch,0xffcd86,a,h,0,.334,.249,.334)
   }
  }else{
   for(let j=0;j<5;j++){
    const c=group(p,.43*Math.sin(j*1.41),0,.457*Math.cos(j*1.41)),h=(j===0?4.7:1.3+r()*1.42)*sz;
    c.rotation.z=.216*Math.sin(j*1.41);
    tube(c,[0x9e70ee,0x59cadd,0x6b6eca][j%3],0,h*.412,0,.45,.535,h*.83,5);
    tube(c,0xcebbff,0,h*.83+.359,0,.01,.45,.719,5)
   }
  }
  for(let j=0;j<5;j++)gem(p,index===2?0x67718b:0x408944,r()*1.6-.8,.31,r()*1.6-.8,1.16,.9,1.2,1);
  i.scenery.push(bake(p));i.blocks.push({x:i.x+x,z:i.z+z,r:index?1.56:1.18})
 }
 if(index===1){
  for(let j=0;j<19;j++){
   const a=pi*j/18;
   gem(g,j%2?0xfe9776:0xd85646,3.08*Math.cos(a),.45+4.02*Math.sin(a),2.48,1.9,1.84,1.93,1)
  }
  for(const s of [-1,1])i.blocks.push({x:i.x+3.08*s,z:i.z+2.48,r:1.27})
 }
 for(let j=0;j<27;j++){
  const a=r()*tau,d=3+r()*3.48,x=d*Math.sin(a),z=d*Math.cos(a);
  if(Math.abs(x)<1.44)continue;
  if(index===1){
   const star=group(g,x,.505,z);
   for(let k=0;k<5;k++)rod(star,j%2?0xff5626:0xffb91a,[0,0,0],[.41*Math.sin(k*tau/5),.005,.41*Math.cos(k*tau/5)],.136,6,.014)
  }else{
   for(let k=-1;k<2;k++)oval(g,index===2?0x468774:0x3e994f,x+k*.144,.54,z,.205,.454,.193).rotation.z=-k*.73;
   gem(g,index===2?0x8df9ff:j%2?0xff6b69:0xffe48b,x,.776,z,.314)
  }
 }
 bake(g,false);
 i.sites=[];
 for(let [j,[x,z]] of [[-4,-2],[4.55,-.4],[-3.94,4.57],[0,5.58]].entries()){
  const p=group(root,x,.45,z),chest=j===3;
  if(chest){
   box(p,0x99512c,0,.49,0,1.78,1.04,1.055);
   box(p,0xffba34,0,.71,0,1.843,.131,1.14);
   for(let a of [-1,1])box(p,0xffb326,a*.661,.55,0,.149,1.147,1.15);
   box(p,0xffcf5f,0,.666,-.607,.392,.37,.088);
   oval(p,0x533233,0,.694,-.664,.115,.143,.106)
  }else if(index===0){
   for(let k=0;k<3;k++)oval(p,k===0?0xa95e2e:0xcd8540,k*.34-.36,.321,k%2*.56,.77,.704,.747);
   for(const a of [-1,1])oval(p,0x492a13,.345+a*.102,.44,-.312,.099,.105,.084)
  }else for(let k=0;k<4;k++){
   const c=group(p,.36*Math.sin(k*2),.21,.39*Math.cos(k*2));
   c.rotation.z=.32*Math.cos(k*2);
   const hue=index===1?[0x33ccc0,0x6cf9cf,0x3fa0ee]:[0x8758cc,0xdaa2fa,0x9d92ff];
   tube(c,hue[k%3],0,.133,0,.25,.28,.52,5);tube(c,0xf9fff4,0,.556,0,.002,.251,.34,5)
  }
  const glint=group(root,x,1.85,z);
  gem(glint,0xffca36,0,0,0,.64,.94,.64);gem(glint,white,0,0,0,.92,.31,.34);
  i.sites.push({x:i.x+x,z:i.z+z,id:index*4+j,chest,root:bake(p),glint:bake(glint,false),isle:i})
 }
}
function siteReady(s){return s.chest?!fleet.visits.includes(s.isle.name):fleet.gathered[s.id]!==farm.day}
function buildArchipelago(){
 const saved=randomSeed;
 skiff=buildSkiff();skiff.visible=!!fleet.owned;seaWake.visible=false;showPennants();
 skiff.position.set(harbour.x,.055,harbour.z);
 isles.forEach(makeIsle);
 for(const b of banks){
  const g=group(seaGroup,b.x,0,b.z);
  tube(g,0x163e65,0,.194,0,.68,.72,.4);
  tube(g,b.color,0,.733,0,.285,.638,.96);
  for(let y of [.61,.937])tube(g,cream,0,y,0,.545-.42*(y-.61),.568-.42*(y-.61),.127);
  tube(g,timber,0,1.71,0,.038,.058,1.43);
  oval(g,0xffdf75,0,2.56,0,.412,.459,.412);
  for(let k=0;k<5;k++)box(g,b.color,.127+k*.261,2.009,0,.272,.61-k*.097,.035);
  seaBuoys.push(bake(g,false));
  const swirl=group(seaGroup,b.x,.11,b.z);
  for(let n=0;n<18;n++){
   const a=tau*n/18;
   oval(swirl,n%3?0xa5fcff:cream,2.34*Math.sin(a),0,2.34*Math.cos(a),.64,.015,.163).rotation.z=a
  }
  bake(swirl,false)
 }
 for(let j=0;j<9;j++){
  const g=group(seaGroup);
  for(let a of [-1,1]){
   rod(g,cream,[0,0,0],[a*.48,.217,.06],.101,6,.058);
   rod(g,ink,[a*.48,.217,.06],[a*.88,.094,.129],.06,6,.008)
  }
  oval(g,white,0,.03,0,.228,.22,.65);seaBirds.push(bake(g,false))
 }
 randomSeed=saved
}
function moveHarbour(t){
 if(quietMotion.matches)t=0;
 const i=voyage?.isle;
 skiff.visible=!!fleet.owned;
 if(!voyage||i){
  const p=i?boatBerth(i):harbour;
  skiff.position.set(p.x,.049+.053*Math.sin(t*1.93),p.z);
  skiff.rotation.set(.033*Math.cos(t*1.73),i?pi:0,0);
  seaWake.visible=false
 }
 seaBuoys.forEach((o,j)=>{o.position.y=.092*Math.sin(t*1.81+j);o.rotation.z=.086*Math.sin(t+j)});
 for(let land of isles){
  for(const s of land.sites){
   s.root.visible=s.glint.visible=siteReady(s);
   if(s.glint.visible){s.glint.rotation.y=t*2;s.glint.position.y=(s.chest?2.13:1.69)+.157*Math.sin(t*3+s.id)}
  }
 }
 seaBirds.forEach((o,j)=>{
  const b=isles[j%3],a=t*.32+1.658*j;
  o.position.set(b.x+12*Math.sin(a),7.52+1.58*Math.sin(a*2+j),b.z+11*Math.cos(a));
  o.rotation.y=a+pi/2;o.rotation.z=.317*Math.cos(2*a)
 })
}
