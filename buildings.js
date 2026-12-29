'use strict';
const roofRed=0xc74327,deepRed=0x9f3224,rust=0xa84826,barnRed=0xca362d,doorBlue=0x168783;
function roof(p,w,d,y,peak,barn=false){
 const dy=peak-y,half=w/2;
 const a=barn?[[0,peak],[half*.66,y+dy*.64],[half,y]]:[[0,peak],[half,y]];
 for(let side of [1,-1]){
  for(let j=1;j<a.length;j++){
   const [x1,y1]=a[j-1],[x2,y2]=a[j],dx=x2-x1,len=Math.hypot(dx,y2-y1),ang=side*Math.atan2(y2-y1,dx);
   const strip=group(p,side*(x1+x2)/2,(y1+y2)/2,0);
   strip.rotation.z=ang;
   box(strip,barn?0x34465a:rust,0,0,0,len+.08,.195,d);
   const n=Math.ceil(len/.42);
   for(let i=0;i<n;i++){
    const u=-side*(i*len/n-len/2+len/n/2);
    box(strip,barn?pick([0x415975,0x435570,0x546d89]):pick([0xdd4f2e,0xc53d25,0xd9472c,0xe25b30]),u,.127,0,len/n+.026,.122,d+.07,-side*.125);
    if(barn)for(let k=-4;k<=4;k++){
     const seam=k*.62+(i%2)*.31;
     if(Math.abs(seam)<d/2-.06)box(strip,0x304860,u,.19,seam,len/n,.018,.024,-side*.125)
    }
    if(!barn)for(let k=-5;k<=5;k++){
     const seam=k*.52+(i%2)*.26;
     if(Math.abs(seam)<d/2-.055)box(strip,0xaf3423,u,.186,seam,len/n,.011,.022,-side*.125)
    }
   }
   for(let z of [-d/2-.036,d/2+.036]){
    box(strip,0x703c2a,0,-.054,z,len+.149,.192,.148);
    box(strip,cream,0,.036,z,len+.147,.211,.19);
    box(strip,barn?0x405473:0x9d3923,0,.174,z,len+.121,.068,.222)
   }
   // Match the gable to the roof profile.
   const coords=[side*x1,y,0,side*x2,y,0,side*x1,y1,0,side*x2,y2,0];
   for(let k of [-1,1]){
    const ix=side*k===1?[0,1,2,1,3,2]:[2,1,0,2,3,1];
    shape(p,geometry(coords,ix),barn?barnRed:0xffdfa0,0,0,(d/2-.36)*k)
   }
  }
  box(p,cream,side*half,y-.022,0,.18,.27,d+.16)
 }
 box(p,barn?0x38465b:deepRed,0,peak+.116,0,.28,.27,d+.29)
}
// Colour bands on the inside of the glass pick up the sky, hedge and sill.
// They are merged with the wall and share its lighting.
function windowGlass(parent,x,y,w,h,upper){
 const pos=[],rgb=[],idx=[];
 const band=upper?[0x417582,0x83c8d6,0x5697b7,0x31576d]:[0xe69859,0xffd49a,0xca9664,0x517777];
 for(let i=0;i<4;i++){
  const c=new T.Color(band[i]);
  for(const s of [-1,1]){
   pos.push(s*w/2,(i/3-.5)*h,.13);
   const shade=s>0?.89:1;rgb.push(c.r*shade,c.g*shade,c.b*shade)
  }
  const n=2*i;if(i)idx.push(n-2,n-1,n,n,n-1,n+1)
 }
 shape(parent,geometry(pos,idx,rgb),white,x,y,0).userData.pane=true
}
function windowBox(p,x,y,z,w=1,h=1.12,flower=true){
 const a=group(p,x,y,z);
 box(a,timber,0,0,0,w+.14,h+.16,.125);box(a,0x2d505c,0,0,.066,w,h,.06);
 for(let i of [-1,1]){
  for(let j of [-1,1])windowGlass(a,i*w*.228,j*h*.22,w*.403,h*.388,j>0);
  // A cool reflection above a warm pane, with a narrow painted frame.
  const u=i*w*.228;
  box(a,0x38697f,u,.385*h,.134,.401*w,.066*h,.011);
  box(a,0xc3f6f4,u-.046*w,.258*h,.136,.225*w,.046*h,.012,.81);
  box(a,0x9ad7df,u+.057*w,.211*h,.136,.156*w,.024*h,.012,.81);
  box(a,0xfbd393,u,-.346*h,.136,.376*w,.045*h,.012);
  box(a,cream,i*(w/2+.029),0,.115,.115,h+.18,.13);
  if(flower){
   box(a,doorBlue,i*(w*.5+.26),0,.049,.294,h+.02,.116);
   for(let k=-2;k<=2;k++)box(a,0x43aa9d,i*(w*.5+.26),k*h*.156,.122,.254,.061,.047)
   for(const s of [-1,1]){
    box(a,0x354c47,i*(w*.5+.208),s*.414*h,.129,.189,.05,.025);
    gem(a,0xf6b75e,i*(w*.5+.275),s*.414*h,.146,.034,.034,.024)
   }
  }
 }
 box(a,cream,0,h*.5,.133,w+.27,.14,.16);box(a,cream,0,-h*.5,.13,w+.3,.13,.26);
 if(flower){
  box(a,0xa94f26,0,-h*.64,.21,w*1.19,.22,.34);
  box(a,0xd58144,0,-h*.586,.228,w*1.24,.077,.365);
  for(const s of [-1,1])box(a,0x65392a,w*.42*s,-h*.653,.385,.052,.194,.03);
  for(let j=-2;j<3;j++){oval(a,0x5d9730,j*w*.21,-h*.46,.31,.31,.24,.27,6);oval(a,j%2?0xff5f79:0xffcd3c,j*w*.21,-h*.4,.42,.159,.145,.158,6)}
 }
 return a
}
function lantern(p,x,y,z){
 box(p,ink,x,y+.28,z,.07,.09,.37);box(p,ink,x,y,z+.125,.28,.44,.26);
 box(p,0xffdf83,x,y,z+.17,.22,.316,.255).userData.lightCore=true;
 for(const s of [-1,1])box(p,0x513225,x+s*.093,y,z+.299,.024,.339,.023);
 box(p,honey,x,y-.18,z+.147,.293,.052,.304);
 oval(p,0xfcb75c,x,y-.244,z+.143,.089,.118,.088,7);
 tube(p,timber,x,y+.24,z+.131,.072,.235,.14,4).rotation.y=pi/4
}
function house(){
 const {x,z}=homeSite,p=group(scene,x,0,z),d=4.55,w=5.87,f=d*.5;
 contact(scene,x,z,8,6.6);block(x,z,w,d);
 box(p,0xc28b61,0,.285,0,w+.16,.57,d+.16);
 box(p,0xf3bd78,0,1.61,0,w,2.57,d);
 // Lapped clapboard and a stone sill sit behind the working shutters.
 for(const s of [-1,1]){
  const side=group(p,0,0,0);side.rotation.y=s*pi*.5;
  for(let i=0;i<9;i++){
   const y=.677+i*.234,color=[0xffda97,0xffdf9d,0xffd690][i%3];
   box(p,color,0,y,s*(f+.013),w-.23,.222,.038);
   box(side,color,0,y,w/2+.012,d-.16,.221,.036)
  }
  for(let i=0;i<8;i++){
   box(p,[0xb99072,0xe3b793,0xd79b75][i%3],(i-3.5)*.72,.273,s*(f+.088),.698,.413,.094)
  }
  box(p,0x925137,0,.491,s*(f+.079),w+.087,.094,.155)
 }
 for(let k of [-1,1]){
  for(let s of [-1,1])box(p,timber,k*(w*.5-.059),1.5,s*f,.22,2.94,.21);
  const a=group(p,k*w/2,1.59,0);a.rotation.y=k*pi/2;
  windowBox(a,0,0,0,1.37,1.2);
  windowBox(p,k*1.89,1.59,f,1.02,1.07);
  box(p,timber,0,2.77,k*f,w,.195,.22);
  lantern(p,k*.91,1.87,f+.112);
  for(let j=0;j<3;j++)box(p,0xe8b67c,k*(w/2+.02),.51+j*.27,1.94,.194,.164,.54)
 }
 roof(p,w+.77,d+.76,2.68,4.58);
 for(const side of [-1,1])rainfall.eave(p,side*3.36,2.62,0,0,d+.65);
 rainfall.eave(p,0,2.47,f+.981,2.36,0,true);
 box(p,timber,0,1.19,f+.106,1.5,2.46,.22);
 entryTrim(p,f+.221,1.25,2.288,doorBlue);
 for(let i=0;i<2;i++)box(p,i?0xbc7950:0xd49c66,0,.079+i*.13,f+.602-i*.26,2.17-i*.12,.16,1.02-i*.27);
 box(p,rust,0,2.58,f+.31,2.54,.173,1.22).rotation.x=.159;
 for(let i=-5;i<=5;i++){
  const rib=box(p,0xc4603b,i*.221,2.676,f+.31,.043,.028,1.214);rib.rotation.x=.159
 }
 box(p,cream,0,2.47,f+.909,2.58,.17,.155);
 for(let k of [-1,1]){
  box(p,timber,k*1.011,1.29,f+.68,.126,2.45,.13);
  rod(p,timber,[k*1.01,1.97,f+.68],[k*.55,2.47,f+.69],.079,5);
 }
 // Recessed trim and a double ring around the attic window.
 for(const side of [-1,1]){
  box(p,0xbf7341,side*1.55,3.592,f+.064,2.96,.103,.116,-side*.525);
  box(p,0xffe7ae,side*.998,3.568,f+.068,.21,.21,.065,pi/4);
  box(p,honey,side*.998,3.568,f+.109,.106,.106,.025,pi/4)
 }
 ring(p,timber,0,3.555,f+.125,.512,.087);
 ring(p,cream,0,3.555,f+.174,.561,.033);
 oval(p,0x376879,0,3.555,f+.053,1.02,1.02,.096).userData.pane=true;
 for(let t of [0,pi/2])box(p,cream,0,3.555,f+.16,.87,.067,.084,t);
 for(let k=0;k<2;k++)box(p,k?0x79b8c0:0xa5d4dd,-.177-.099*k,3.728,f+.107,.166-.046*k,.03,.029,.851);
 box(p,0xbe6241,-1.95,4.013,-.8,.684,2.43,.72);
 for(let i=0;i<4;i++)box(p,0xffc08a,-1.95,4.18+i*.27,-.8,.722,.048,.741);
 for(let i=0;i<4;i++)box(p,0xffbd92,-1.95+(i%2?.125:-.122),4.31+i*.27,-.439,.034,.242,.028);
 box(p,rust,-1.95,5.22,-.8,.906,.286,.89);
 for(let k of [-1,1])for(let j=0;j<4;j++)gem(p,j%2?0x458335:0x709a28,k*(2.86-j*.393),.373,f+.378,.797,.722,.692,1);
 // Scalloped porch trim and small pots either side of the step.
 for(let i=-6;i<=6;i++)oval(p,i%2?0xffd68b:0xffefbe,i*.19,2.397,f+.918,.194,.149,.109);
 for(const s of [-1,1]){
  const x=s*1.212,z=f+.87;
  tube(p,0xa54b2c,x,.23,z,.211,.16,.419);tube(p,0xe27746,x,.432,z,.241,.234,.087);
  for(let j=0;j<6;j++){
   const ax=x+Math.sin(j*2.4)*.137,az=z+Math.cos(j*2.4)*.137;
   gem(p,0x43914d,ax,.531,az,.179,.296,.131).rotation.z=.32*Math.sin(j);
   oval(p,j%2?0xf14d42:0xffcd35,ax,.653+.054*Math.cos(j*3),az,.148,.134,.16,6)
  }
 }
 cottageFinish(p,f);gables.home(p,f);
 hideable(exteriorPaint.bakePart('home',p),x,z,w+.56,d+.57,4.8);
 housePaint(p);wreaths.hang(p);hangDoors(p,'home',f+.29,doorBlue,0x24928a);spot('home',x,z+f+1.02,2.15,1.42);
 return {x:x-1.95,z:z-.8}
}
// Timber braces, vented loft and side window gardens share the barn batch.
function loftTrim(p,f,w){
 const face=group(p,0,0,f);
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   const x=.89+j*.294;
   box(face,j%2?0xa02a23:0xae2c20,s*x,4.01,0,.083,.85-j*.222,.107)
  }
  rod(face,cream,[s*.78,3.09,.128],[s*2.035,4.24,.128],.071,4);
  rod(face,cream,[s*.68,4.54,.127],[0,5.06,.127],.068,4);
  rod(face,0xf1cf98,[s*.78,3.09,.134],[s*.78,4.46,.134],.057,4);
  box(face,0x7f2924,s*1.339,3.08,.104,1.054,.065,.12);
  for(let y of [3.37,4.41])oval(face,0xc48a45,.638*s,y,.129,.083,.083,.04,7);
  const wall=group(p,s*w/2,0,0);wall.rotation.y=s*pi/2;
  box(wall,0xc37837,0,1.07,.208,1.37,.245,.318);
  box(wall,0x974329,0,1.189,.21,1.44,.073,.371);
  for(let j=-3;j<=3;j++){
   const x=j*.183,y=1.242+.064*Math.cos(3.1*j);
   gem(wall,j%2?0x568631:0x7dac39,x,y,.296,.33,.28,.281);
   daisy(wall,x,y+.093,.399,.106,j%2?0xffcf33:0xfff3c6)
  }
  for(const k of [-1,1])box(wall,0xffcb86,k*.514,1.069,.373,.061,.24,.029);
  box(p,0x435265,s*.532,5.76,-.41,.03,.51,.705);
  for(let j=0;j<4;j++)box(p,cream,s*.57,5.552+j*.117,-.41,.095,.044,.737)
 }
 box(face,0x75432a,0,3.197,.189,1.763,.112,.477);
 box(face,cream,0,3.261,.205,1.774,.084,.49);
 box(face,0xf6c15f,0,4.77,.16,.201,.201,.102,pi*.25);
 for(let j=-2;j<=2;j++)box(face,j%2?0xa3907a:0xb2a58f,j*.48,.046,.556,.462,.068,.532)
}
function siloTrim(p){
 const steel=0x415d6e,zinc=0x9db8bc;
 tube(p,0x81776b,0,.128,0,1.182,1.23,.257,16);
 tube(p,0x447679,0,4.946,0,1.116,1.116,.48,16);
 for(let y of [4.723,5.179])tube(p,0xffdfa2,0,y,0,1.136,1.136,.064,16);
 for(let i=0;i<12;i++){
  const a=i*tau/12,u=Math.cos(a),v=Math.sin(a);
  rod(p,i%2?0xb4c1bb:zinc,[u*1.088,.19,v*1.088],[u*1.088,4.72,v*1.088],.03,5);
  let start=[u*1.182,5.33,v*1.182];
  for(let j=1;j<=4;j++){
   const t=j*.35,r=1.193*Math.cos(t),end=[r*u,5.27+1.153*Math.sin(t),r*v];
   rod(p,0x953425,start,end,.034,6);start=end
  }
 }
 tube(p,steel,0,6.46,0,.241,.275,.266,10);
 tube(p,0xe2b260,0,6.606,0,.312,.318,.069,12);
 tube(p,deepRed,0,6.731,0,.055,.379,.219,12);
 const ladder=group(p);ladder.rotation.y=1.02;
 for(let s of [-1,1]){
  box(ladder,steel,s*.227,2.959,1.171,.067,5.393,.078);
  for(let j=0;j<5;j++)box(ladder,steel,s*.227,.341+j*1.17,1.107,.07,.091,.231)
 }
 for(let j=0;j<18;j++)rod(ladder,j%4===0?0xfbcf78:steel,[-.21,.34+j*.302,1.167],[.21,.34+j*.302,1.167],.031,6)
}
function barn(){
 const {x,z}=barnSite,f=2.31,w=5.43,p=group(scene,x,0,z);
 contact(scene,x,z,7.65,6.99);block(x,z,w,f*2);
 box(p,barnRed,0,1.51,0,w,3.02,f*2);
 for(let i=-8;i<=8;i++)for(let k of [-1,1]){
  box(p,i%2?0xe74732:0xd53524,i*.312,1.53,k*f,.298,2.98,.082);
  if(Math.abs(i)>=5)for(const h of [.37,2.674])gem(p,0x7b4032,i*.312,h,k*(f+.044),.043,.043,.032);
  if(Math.abs(i)<7)box(p,i%2?0xe04932:0xd03523,i*.312,3.27,k*f,.297,.6,.1)
 }
 for(let k of [-1,1]){
  for(let j=-6;j<=6;j++)box(p,j%2?0xca3121:0xb92a22,k*w/2,1.5,j*.34,.06,3,.306);
  for(let j of [-1,1])box(p,cream,k*w/2,1.52,j*f,.182,3.13,.18);
  box(p,cream,0,2.91,k*f,w,.21,.21);box(p,cream,0,.166,k*f,w,.25,.197);
  box(p,cream,k*w/2,.166,0,.18,.25,f*2);
  windowBox(p,k*1.99,1.74,f+.04,.681,.69,false);
  const a=group(p,k*w/2,1.75,0);a.rotation.y=k*pi/2;windowBox(a,0,0,0,1.06,.99,false)
 }
 roof(p,w+.54,f*2+.76,2.91,5.35,true);
 for(const side of [-1,1])rainfall.eave(p,side*3.06,2.85,0,0,f*2+.74);
 box(p,ink,0,1.34,f+.12,2.724,2.72,.106);
 for(let k of [-1,1]){
  box(p,cream,k*1.375,1.38,f+.29,.176,2.76,.153);
  for(const j of [-1,1])rod(p,0xfce1ae,[k*1.571,.52+j*.253,f+.11],[k*2.56,.52-j*.253,f+.11],.063)
 }
 entryTrim(p,f+.18,2.584,2.59,barnRed);
 box(p,white,0,2.68,f+.27,2.96,.155,.198);
 box(p,cream,0,3.91,f+.024,1.44,1.38,.18);box(p,0x59382e,0,3.91,f+.15,1.18,1.1,.171);
 for(let j=-2;j<=2;j++)box(p,honey,0,3.91+j*.19,f+.267,1.15,.089,.147);
 box(p,cream,0,5.59,-.41,1.04,1.04,1.07);
 for(let i=-1;i<=1;i++)box(p,ink,i*.194,5.75,.139,.106,.454,.05);
 tube(p,0x324969,0,6.28,-.41,.077,1.04,.656,4).rotation.y=pi/4;
 rod(p,ink,[0,6.49,-.41],[0,7.229,-.41],.039);
 // Swallowtail pennant and brass finial on the cupola.
 for(let i=0;i<11;i++){
  const depth=Math.max(0,i-5)*.023;
  for(const side of [-1,1])box(p,i===1?cream:0xffb630,.055+i*.065,7.002+side*(.092+depth/2),-.41+.067*Math.sin(i*.47),.073,.19-depth,.044)
 }
 oval(p,0xffcf5e,0,7.245,-.41,.16);
 loftTrim(p,f,w);barnFinish(p,f);gables.barn(p,f);
 hideable(exteriorPaint.bakePart('barn',p),x,z,w+.51,f*2+.5,6.36);
 hangDoors(p,'barn',f+.265,barnRed,0xb5231d);
 spot('barn',x,z+f+.69,2.25,1.55);
 const silo=group(scene,x+3.03,0,z-1.81);
 tube(silo,0xc2c9bc,0,2.64,0,1.09,1.09,5.28,16);
 for(let i=0;i<10;i++)tube(silo,0x809298,0,.29+i*.55,0,1.122,1.122,.075,16);
 oval(silo,roofRed,0,5.26,0,2.36,2.26,2.36,16);tube(silo,deepRed,0,5.32,0,1.206,1.206,.162,16);
 siloTrim(silo);
 hideable(bake(silo),x+3.03,z-1.81,2.22,2.22,6.85);block(x+3.03,z-1.81,2.18,2.18)
}
function mill(){
 const m=group(scene,millSite.x,0,millSite.z);block(millSite.x,millSite.z,3.55,3.55);hideable(m,millSite.x,millSite.z,3.74,3.74,8);tube(m,0xfce0a5,0,3,0,1.26,1.92,6,12);
 tube(m,rust,0,6.95,0,.092,1.97,2.26,12);windowBox(m,0,3.21,1.58,.68,.99,false);
 husbandry.dressMill(m);
 exteriorPaint.bakePart('mill',m,false);
 husbandry.attachMill(m);
 const blades=group(m,0,5.8,1.87);
 for(let i=0;i<4;i++){
  let wing=group(blades);wing.rotation.z=i*pi*.5;
  box(wing,timber,0,1.9,0,.142,3.8,.166);
  box(wing,cream,.343,2.52,0,.59,2.44,.084);
  for(let j=0;j<5;j++)box(wing,honey,.343,1.37+j*.58,.076,.61,.048,.06)
 }
 oval(blades,roofRed,0,0,.18,.67);windThings.push(exteriorPaint.bakePart('mill',blades,false,1,'blades'))
}
function bale(p,x,z){
 for(let n=0;n<3;n++){
  const y=n===2?1.122:.379,u=n===2?0:n?.562:-.562;
  box(p,0xf6b532,x+u,y,z,1.083,.741,.817);
  for(let j=0;j<8;j++){
   const pos=x+u+.207*Math.sin(7.3*j+1.56*n);
   box(p,j%2?0xffda72:0xe69d29,pos,y-.282+j*.078,z+.409,.447+.136*Math.sin(3*j),.026,.016,.052*Math.cos(j))
  }
  for(let i of [-1,1])box(p,0xbe7a23,x+u+i*.281,y,z,.078,.757,.826)
 }

}
function buildings(){
 trackBuild('home',house);
 trackBuild('barn',()=>{
  barn();
  const p=group(scene,barnSite.x,0,barnSite.z);
  for(let side of [-1,1]){
   bale(p,side*2.36,2.43);
   block(p.position.x+side*2.36,p.position.z+2.43,2.09,.76)
  }
  bake(p)
 });
 trackBuild('mill',mill);
 greenroads.bakeDistricts(staticLayer)
}
