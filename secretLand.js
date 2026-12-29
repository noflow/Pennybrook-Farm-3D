'use strict';
// Local scenery lives only for the duration of a visit. Keep large trees
// separate so the canopy directly between the camera and a child can lift.
const secretLand=(()=>{
 const grass=0x90c953,pearl=0xffedbd,wood=0x79452b;
 function track(g,points,c=0xc99756,w=1.44,y=.068){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],d=Math.hypot(x-u,z-v);
   const path=box(g,c,(x+u)/2,y,(z+v)/2,w,.029,d+.16);
   path.rotation.y=Math.atan2(u-x,v-z);
   oval(g,c,u,y+.002,v,w,.031,w);
   for(let j=0;j<d;j++){
    const t=j/d,offset=(j%2?1:-1)*w*.47;
    oval(g,0xeac178,mix(x,u,t)+offset*(v-z)/d,y+.026,mix(z,v,t)-offset*(u-x)/d,.13+j%3*.064,.027,.19)
   }
  }
 }
 function post(g,c=0x21837a){
  box(g,wood,0,.74,0,.123,1.55,.152);
  box(g,pearl,0,1.26,0,1.26,.54,.14);
  box(g,c,0,1.26,.082,1.14,.436,.046);
  for(const s of [-1,1])box(g,pearl,.211,1.26+s*.078,.126,.316,.078,.046,-s*.57);
  box(g,pearl,-.087,1.26,.13,.67,.075,.041);
  gem(g,0xfcb644,0,1.64,0,.254)
 }
 function arch(g){
  for(let i=0;i<=10;i++){
   const t=i*pi/10;
   box(g,i%2?0x585974:0x747589,1.56*Math.cos(t),1.15+1.69*Math.sin(t),0,.72,.71,1.29,t)
  }
  for(const s of [-1,1]){
   box(g,0x47435f,s*1.57,.56,0,.7,1.39,1.34);
   gem(g,0x6bf2df,s*1.52,1.27,.77,.31,.63,.29)
  }
  oval(g,0x19192e,0,.96,-.15,3.23,3.78,.57);
  for(const s of [-1,1])rod(g,0xd39453,[s*.98,0,.51],[s*.98,2.04,.51],.12);
  box(g,wood,0,2,.48,2.22,.24,.27)
 }
 function lantern(g,x,y,z){
  tube(g,0x334741,x,y,z,.26,.25,.12);
  tube(g,0xffcf50,x,y+.31,z,.22,.19,.51);
  for(const i of [-1,1])for(const j of [-1,1])box(g,0x415055,x+i*.142,y+.3,z+j*.142,.035,.55,.035);
  tube(g,0x2e6866,x,y+.628,z,.086,.32,.21);
  ring(g,honey,x,y+.8,z,.112,.024)
 }
 function boat(g){
  oval(g,0x905435,0,.22,0,3.04,.83,1.46);
  oval(g,0xdb9e5d,0,.53,0,2.92,.19,1.28);
  oval(g,0x5b3c2d,0,.615,0,2.5,.061,.998);
  for(const s of [-1,1])box(g,0xd88643,s*.586,.674,0,.252,.09,1.04);
  box(g,wood,0,1.74,0,.093,2.73,.096);
  for(let j=0;j<10;j++)box(g,j%3?0xfff0cb:0xf46e43,.133+.052*j,2.95-.209*j,0,.14+.105*j,.225,.066)
 }
 function birch(g,r){
  const h=2.93+r();
  tube(g,0xffda97,0,h*.45,0,.216,.339,h*.93,9);
  for(let j=0;j<5;j++)box(g,0x855036,(j%2?1:-1)*.112,.47+.436*j,.237,.18,.058,.072);
  for(let j=0;j<5;j++)gem(g,[0x56a85b,0x7dba4b,0xa6c946,0x468c56,0xaccf57][j],.76*Math.sin(j*2.4),h-.67+j*.31,.75*Math.cos(j*2.4),2.21,2.26,2.12,1)
 }
 function treeLine(a,positions,r,summer){
  const crowns=[];
  for(const [x,z,sz] of positions){
   const tree=a.object(x,z,g=>{
    const base=group(g);
    if(summer||r()>.54)birch(base,r);
    else valleyWorks.pine(base,0,0,1,false);
    base.scale.setScalar(sz)
   });
   contact(a.scene,x,z,2.74*sz,2.19*sz,.104);a.solid(x,z,.45*sz+.22);crowns.push(tree)
  }
  a.effects.push(()=>{
   for(const g of crowns){
    const p=g.position,dz=p.z-a.p.z;
    g.visible=!(dz>-.16&&dz<7&&Math.abs(p.x-a.p.x)<1.89)
   }
  })
 }
 function grove(a,r,island){
  const season=seasonIndex();
  a.object(0,0,g=>{
   if(island){
    box(g,0x35adbe,0,-.151,0,93,.26,88);
    for(const [i,c] of [0x66cecc,0xf1c56d,0xffdd8c,grass].entries())oval(g,c,0,-.064+i*.033,0,29-i*2.29,.069,27.6-i*2.23,48);
    for(let j=0;j<125;j++){
     const angle=r()*tau,d=13.5+r()*6;
     box(g,0x98efe6,Math.sin(angle)*d,.011,Math.cos(angle)*d,.25+r(),.022,.122)
    }
    for(let j=0;j<10;j++)box(g,j%2?0xcf934a:0xe3a459,0,.073,8.26+.56*j,2.66,.16,.51);
    for(const s of [-1,1])for(const z of [8.54,10.76,13.22])tube(g,wood,s*1.34,.31,z,.14,.18,1.12);
    track(g,[[0,8],[0,2],[-4,0],[-6,-3]],0xd7af66);
    track(g,[[0,2],[5,.41],[6,-3]],0xd7af66);
    track(g,[[0,2],[0,-4]],0xd7af66);
    boat(group(g,2.26,0,10.78))
   }else{
    box(g,[0x89c75a,0x97c94d,0xb5b650,0xe2efda][season],0,-.146,0,83,.38,83);
    for(let j=0;j<65;j++)oval(g,season===3?0xcbded6:j%2?0x84b948:0x9fd061,25*r()-12.5,.04,23*r()-11,1.31+r()*2,.028,1.52+r()*2);
    track(g,[[0,10],[0,6],[-4,3],[-5.2,.25],[-3.5,-2.5],[0,-4]],0xd0a562,1.68);
    track(g,[[0,5.9],[4.45,3.38],[7,0],[7,-4]],0xd7ad65);
    track(g,[[-4.7,2],[-7.9,1.93],[-8,-4.1]],0xc28e48,1);
    for(let j=0;j<72;j++){
     const theta=j*tau/72,dist=15+r()*4;
     valleyWorks.pine(g,Math.sin(theta)*dist,Math.cos(theta)*dist,.84+r()*1.29,season===3)
    }
   }
   for(let j=0;j<210;j++){
    const x=r()*23-11.5,z=r()*20-10;
    if((island&&Math.hypot(x,z)>9.78)||Math.abs(x)<1.21)continue;
    if(j%5===0)living.flower(g,x,z,[0xffd334,0xf35460,0xffebc6,0xc389ff][j%4],.34+r()*.27);
    else for(const dir of [-1,1])gem(g,j%2?0x589637:0x81b63e,x+.07*dir,.162,z,.136,.413,.094).rotation.z=-dir*.43
   }
  });
  if(island){
   a.water=(x,z)=>Math.hypot(x/11.54,z/10.92)>.998;
   treeLine(a,[[-8.8,3.7,.88],[8.2,4,1.1],[-4.9,-8.3,.97],[2.81,-8.6,1.25],[-9.6,-1,.72],[9.48,0,.89],[4,-1,.74]],r,true)
  }else treeLine(a,[[-8,7.74,1.22],[5,8.68,1.23],[9.4,6,1.17],[-4,.22,.81],[2,2.55,.75],[-1.61,-.56,1.02],[-6.33,-3.41,1.09],[4.1,-2.12,.94],[10.15,-2.04,1.11],[-9.85,-7.43,1.26],[-4.61,-8.83,1.37],[4.26,-8.09,1.18],[.71,-9.69,1.14],[-10.45,.68,.86],[10.32,9.38,1.12],[-10,10,1.04]],r)
 }
 function waterFall(a,x,z,level=3.7){
  const water=a.object(x,z,g=>{
   for(let j=-5;j<=5;j++)box(g,j%2?0x6fe7fe:0x61bfe4,.285*j,level*.48,0,.31,level,.23+ripple(j))
  });
  function ripple(i){return Math.sin(i*4)*.124}
  const spray=Array.from({length:19},()=>oval(a.scene,0xbcffff,0,0,0,.162));
  a.effects.push(t=>{for(let [i,b] of spray.entries()){
   const u=(t*(1.26+.04*i)+i*.371)%1;
   b.position.set(x+Math.sin(i*27)*1.5,i%2?u*(1-u)*2.44+.044:(1-u*u)*level,z+.24+(i%2?u:0));
   b.scale.y=(i%2?.26:.572)*Math.sin(pi*u)
  }})
 }
 function cavern(a,r){
  a.scene.background.setHex(0x191e42);a.scene.fog.color.setHex(0x251b42);a.scene.fog.near=9;a.scene.fog.far=34;
  for(const s of a.scene.children)if(s.isLight){s.intensity*=.53;s.color.setHex(0xbfcaff)}
  a.water=(x,z)=>Math.hypot(x/5.36,(z+1.1)/4.02)<1.04;
  a.object(0,0,g=>{
   box(g,0x49456d,0,-.11,0,55,.29,55);
   for(let i=0;i<46;i++){
    // Keep the near edge low. The following camera travels behind it.
    const t=i*tau/46,x=17.4*Math.sin(t),z=16.6*Math.cos(t),rim=z>0&&Math.abs(x)<14.6;
    gem(g,i%2?0x413456:0x342f51,x,.18,z,5,rim?1.4:6+r()*10,4.4,1);
    for(const k of [-1,1])gem(g,k===1?0x77deef:0x8b6fce,x*.878+.63*k,.32,z*.877,.585,rim?1.08:r()*3.66+1,.97).rotation.z=-k*.29
   }
   for(const [j,c] of [0x81eef9,0x21a9c7,0x137298,0x185983].entries())
    oval(g,c,0,.059+j*.012,-1.1,11.82-j*1.093,.042,8.8-j*.859,42);
   for(let j=0;j<72;j++){
    const t=r()*tau,d=.91*Math.sqrt(r());
    box(g,0x6debeb,Math.sin(t)*d*5.4,.13,-1.1+Math.cos(t)*d*3.89,.086+r()*.33,.023,.066)
   }
   for(const [x,z] of [[-7,4.2],[6.62,-2.84],[0,-7.16]]){
    for(let j=-2;j<=2;j++)gem(g,j%2?0x58dfd7:0x9677ff,x+j*.382,.517,z,.557,2.78-.71*Math.abs(j),.65).rotation.z=-j*.21
   }
   for(let j=0;j<8;j++)box(g,j%2?wood:0xa56937,0,.098,3.37+.414*j,2.03,.14,.374);
   for(const s of [-1,1]){tube(g,wood,s*.96,.323,3.37,.104,.13,.732);lantern(g,s*.96,.67,3.37)}
   arch(group(g,-7.36,0,-5.5))
  });
  for(const [x,z,c] of [[-5.33,3.58,0x2fffe2],[4.12,-2,0x8bb8ff],[0,-6.18,0xfea955]]){
   const l=new T.PointLight(c,7.2,9);l.position.set(x,1.75,z);a.scene.add(l)
  }
  waterFall(a,-2.61,-4.33);
  a.solid(-2.61,-4.33,1.56,.6);
  a.solid(-7.36,-5.5,1.39,.75)
 }
 function build(a){
  const r=brushSeed(127+a.i*721);
  if(a.i===1)cavern(a,r);
  else grove(a,r,a.i===2);
  const glow=Array.from({length:21},(_,j)=>gem(a.scene,a.i===1?0x77fff6:j%2?0xffef8b:0xfff4ce,0,0,0,.088));
  a.effects.push(t=>glow.forEach((o,j)=>{
   o.position.set(8.79*Math.sin(1.76*j+.1*t),1+.65*Math.sin(1.83*j+t),8.1*Math.cos(1.46*j+.17*t));
   o.scale.setScalar(.078+.043*Math.sin(t*3+j))
  }))
 }
 return {post,arch,lantern,boat,build,treeLine,track,birch}
})();
