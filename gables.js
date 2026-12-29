'use strict';
// Local coordinates keep trim and lighting attached through yard moves,
// paint changes, upgrades and scenery fades.
const gables=(()=>{
 const bronze=0xa95b32,iron=0x364458,gold=0xffbd45;
 function planter(p,x,y,z,w,color){
  box(p,0x904522,x,y,z,w,.202,.273);
  box(p,0xdd873f,x,y+.092,z,w+.066,.06,.293);
  for(const s of [-1,1])box(p,0xffbe7b,x+w*.38*s,y,z+.14,.061,.173,.028);
  for(let k=0;k<6;k++){
   const px=x+w*(k-2.5)*.156,h=y+.183+.035*Math.cos(k*4);
   gem(p,k%2?0x68a33a:0x458536,px,h,z,.24,.273,.247).rotation.z=Math.sin(k);
   const bloom=k%3?color:cream;
   for(let i=0;i<5;i++)gem(p,bloom,px+.055*Math.cos(tau*i/5),h+.102+.055*Math.sin(tau*i/5),z+.09,.089,.083,.061);
   gem(p,gold,px,h+.1,z+.126,.066,.066,.03)
  }
 }
 function flue(g,x,y,z,h,metal=false){
  const trim=metal?iron:bronze;
  tube(g,trim,x,y+h/2,z,.136,.161,h,10);
  for(const j of [.08,.75,.946])tube(g,metal?0xc48447:0xf4ad6d,x,y+h*j,z,.169,.175,.062,10);
  tube(g,0x462e29,x,y+h,z,.114,.114,.04,10)
 }
 function dormer(g,x,y,z,trim,wall,flower){
  const b=group(g,x,y,z);
  box(b,wall,0,0,-.39,1.217,1.18,.823);
  for(let i=0;i<5;i++)box(b,wall,0,.6+i*.102,-.38,1.22-i*.239,.129,.804);
  for(let s of [-1,1]){
   box(b,trim,.384*s,.77,-.34,.983,.132,1.278,-.618*s);
   box(b,cream,.384*s,.738,.274,.997,.094,.087,-.618*s)
  }
  windowBox(b,0,.05,.039,.794,.721,false);
  if(flower)planter(b,0,-.513,.24,1.068,flower)
 }
 function mat(p,z,y,style){
  box(p,0x694031,0,y,z,1.18,.033,.536);
  box(p,style,0,y+.018,z,1.081,.029,.464);
  for(const s of [-1,1])for(let j=-2;j<=2;j++)box(p,0xffd386,.574*s,y+.029,z+j*.09,.15,.015,.038);
  for(let k=-1;k<2;k++)box(p,cream,k*.207,y+.037,z,.131,.011,.131,.0).rotation.y=pi/4
 }
 function home(p,f){
  for(const s of [-1,1]){
   flue(p,-1.95+.199*s,5.36,-.8,s<0?.44:.321);
   const wall=group(p);wall.rotation.y=s*pi/2;
   dormer(wall,s>0?.18:-.967,3.975,2.116,0xc53d25,0xffda97,0xf15461);
   rod(p,bronze,[s*3.32,2.617,-2.63],[s*3.32,2.617,2.63],.069,8);
   rod(p,bronze,[s*3.32,2.617,-2.08],[s*3.041,2.329,-2.08],.073,8);
   tube(p,bronze,s*3.041,1.35,-2.08,.064,.077,2.06,8);
   for(let j=0;j<3;j++)tube(p,gold,s*3.041,.53+j*.822,-2.08,.09,.09,.048,8)
  }
  const back=group(p);back.rotation.y=pi;
  for(const s of [-1,1])windowBox(back,s*1.491,1.58,f+.017,1.22,1.02,true);
  const sun=group(back,0,3.414,f+.168);
  oval(sun,gold,0,0,0,.481,.481,.079,10);
  for(let i=0;i<12;i++){
   const a=i*pi/6;
   gem(sun,i%2?0xe69234:gold,Math.sin(a)*.376,Math.cos(a)*.376,0,.098,.228,.057).rotation.z=-a
  }
  mat(p,f+.562,.304,doorBlue)
 }
 function barn(p,f){
  const back=group(p);back.rotation.y=pi;
  box(back,0x852c29,0,1.478,f+.109,3.18,2.838,.135);
  for(const s of [-1,1]){
   const leaf=group(back,s*.72,1.468,f+.203);
   for(let j=-3;j<=3;j++)box(leaf,j%2?0xe04932:0xd53524,j*.187,0,0,.167,2.62,.051);
   for(const k of [-1,1]){
    box(leaf,cream,k*.67,0,.046,.106,2.73,.112);
    box(leaf,cream,0,k*1.331,.046,1.42,.11,.112);
    box(leaf,cream,0,0,.057,.111,2.91,.093,k*.459)
   }
   box(leaf,iron,-s*.512,.046,.126,.048,.276,.049);
   lantern(back,s*1.91,2.166,f+.16)
  }
  windowBox(back,0,3.909,f+.078,1.39,1.039,false);
  // A hay hoist above the working double doors.
  box(p,timber,0,4.741,f+.429,.141,.17,1.063);
  for(const s of [-1,1])rod(p,honey,[s*.358,4.429,f+.149],[0,4.713,f+.765],.047,5);
  tube(p,0x533631,0,4.59,f+.82,.146,.146,.111,12).rotation.z=pi/2;
  for(const s of [-1,1])oval(p,gold,s*.064,4.59,f+.82,.033,.161,.161,7);
  rod(p,0xdd9951,[0,4.579,f+.955],[0,3.705,f+.955],.024,6);
  ring(p,iron,0,3.613,f+.955,.092,.023)
 }
 function conservatory(p,top,paint){
  // Barrel vault with green mullions and a translucent-looking roof light.
  const b=group(p,0,top+.864,.423),width=3.024;
  for(let i=0;i<10;i++){
   const a=pi*(i+.5)/10,y=.927*Math.sin(a),z=.927*Math.cos(a);
   box(b,[0x75abbb,0x97d7d2,0x95c6bc][i%3],0,y,z,width,.298,.067).rotation.x=-a;
   for(let j=-3;j<=3;j++)box(b,paint,j*width/6,y,z,.073,.319,.104).rotation.x=-a
  }
  for(const s of [-1,1]){
   const end=group(b,s*1.52,0,0);end.rotation.y=s*pi/2;
   oval(end,0x95c8c8,0,0,0,1.828,1.83,.05,16);
   for(let j=0;j<5;j++)box(end,paint,0,0,.041,1.87,.049,.05,j*pi/5)
  }
  for(let i=-3;i<=3;i++)box(b,paint,i*width/6,.385,.953,.083,.804,.098);
  box(b,0x5caca9,0,.358,.894,width,.792,.04);
  planter(b,0,.015,1.02,width+.11,0xff7797)
 }
 function shop(g,i,paint,light,top){
  if(i===0)conservatory(g,top,paint);
  if(i===1){
   for(const s of [-1,1])dormer(g,1.971*s,top+1.28,1.711,paint,0xffc858,0xff9d37)
  }
  if(i===2){
   // Brick forge, riveted lintels and copper vents.
   for(let k=0;k<6;k++){
    box(g,k%2?0x9c442e:0xb05836,1.756,top+.489+k*.231,-.742,.696,.206,.693);
    box(g,0xf6b981,1.756+.117*(k%2?1:-1),top+.489+k*.231,-.392,.035,.207,.025)
   }
   for(let k=-1;k<=1;k++){
    flue(g,-1.41+k*.568,top+1.097,.047,1.082-.209*k,true);
    tube(g,0xb25e34,-1.41+k*.568,top+2.248-.209*k,.047,.033,.234,.165,8)
   }
   for(const s of [-1,1]){
    box(g,iron,2.735*s,2.974,2.327,.213,2.112,.125);
    for(let j=0;j<6;j++)gem(g,gold,2.736*s,2.072+j*.347,2.403,.084)
   }
  }
  if(i!==1)flue(g,1.756,top+2.12,-.742,.397,i===2);
  mat(g,2.804,.094,paint);
  for(const s of [-1,1]){
   const wall=group(g,s*2.891,1.693,0);wall.rotation.y=s*pi/2;
   planter(wall,0,-.863,.184,1.38,[0xff7281,0xffd354,0x94b6ff][i]);
   box(g,light,s*1.826,2.571,2.423,1.474,.102,.349)
  }
 }
 function cottage(g,c,f){
  const {id,paint,accent}=f;
  for(const s of [-1,1]){
   rainfall.eave(c,s*3.078,2.712,0,0,4.69);
   const side=group(g,2.768*s,1.442,0);side.rotation.y=s*pi/2;
   planter(side,0,-.749,.209,1.416,[0xf9659f,0x7ec9ef,0xffde42,0xf2624a,0xf8a449][id]);
   for(const t of [-1,1])box(side,paint,t*.918,0,.041,.235,1.214,.117);
   if(id===4)rod(g,iron,[s*2.1,2.677,2.212],[s*.621,3.618,2.212],.067,6);
   if(id===3)for(let j=0;j<3;j++)gem(g,j===1?0x5e9d47:0xdf443a,s*(1.167+j*.376),3.287-.153*j,2.139,.284,.334,.106);
   if(id===2)for(let j=0;j<3;j++)gem(g,j===1?paint:accent,s*(.889+j*.49),3.272-.132*j,2.067,.292,.402,.128).rotation.z=pi*.25
  }
  flue(g,1.855,4.733,-.792,id===4?.609:.371,id===4);
  mat(g,2.444,.191,paint)
 }
 return {home,barn,shop,cottage}
})();
