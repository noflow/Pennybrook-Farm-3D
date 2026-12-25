'use strict';
function buildFurnace(g,root){
 const x=-3.68,z=-2.69,brick=group(g,x,0,z),band=0x374660,copper=0xe99441;
 box(brick,0x595665,0,.073,.19,2.56,.158,2.49);
 box(brick,band,0,1.12,0,2.13,2.16,1.795);
 box(brick,0x261f35,0,1.08,.91,1.55,1.78,.085);
 for(let j=0;j<6;j++){
  const y=.328+j*.344;
  for(const a of [-1,1]){
   box(brick,(j+a)%3?0xbc5938:0xd57445,a*.892,y,0,.46,.327,1.998);
   if(j===0||j===5)box(brick,0xbd5d39,a*.335,y,.393,.647,.33,1.19)
  }
 }
 for(const y of [.45,2.201]){
  box(brick,band,0,y,0,2.37,.18,2.135);
  for(let i=-3;i<=3;i++)oval(brick,copper,i*.315,y,1.064,.089)
 }
 for(let i=-4;i<=4;i++){
  const a=i*pi/9;
  box(brick,i%2?0xf7bd7b:0xffd699,.733*Math.sin(a),1.103+.71*Math.cos(a),1.041,.243,.235,.154,-a)
 }
 for(const a of [-1,1])box(brick,0xffce88,a*.723,.893,1.04,.19,.54,.154);
 for(let i=0;i<4;i++)box(brick,i%2?0xb45738:0xd17841,0,2.407+i*.219,0,2.219-i*.342,.222,1.99-i*.26);
 box(brick,band,0,3.688,0,.915,.882,.871);
 for(let y of [3.3,3.85])box(brick,copper,0,y,0,1.062,.134,.995);
 for(let i=-3;i<=3;i++){
  gem(brick,i%2?0xfd5833:0xffb037,i*.163,.646,1,.289,.267,.359);
  box(brick,band,i*.183,.668,1.19,.053,.224,.084)
 }
 box(brick,band,0,.622,1.189,1.344,.084,.089);
 board(root,'FURNACE',x,2.602,z+1.037,1.895,.493,0x613134);
 block(x,z,2.464,2.276);
 kilnSpot=spot('furnace',x+.614,-.406,1.147,1.68);kilnSpot.anchor={x,z:z+1.135};
 const glow=lightSprite(root,x,1.018,z+1.247,3.08,2.71,0xff8328);
 const flames=group(root,x,.624,z+1.025);
 for(let j=-2;j<=2;j++){
  const flame=group(flames,j*.193,0,0);
  const h=1.016-Math.abs(j)*.183;
  gem(flame,0xff6e25,0,h*.366,0,.418,h,.162);
  gem(flame,0xffed61,0,h*.238,.054,.252,h*.561,.136);
  bake(flame,false)
 }
 return t=>{
  const heat=craft.firing?1:.26,wave=quietMotion.matches?0:Math.sin(t*5.8);
  glow.material.opacity=heat*(.84+wave*.112);
  flames.children.forEach((p,i)=>{
   p.scale.y=heat*(.957+(quietMotion.matches?0:.153*Math.sin(t*7+3.1*i)));p.rotation.z=.08*wave
  })
 }
}
function tapFurnace(x,y){
 const {x:cx,z}=kilnSpot.anchor;
 const a=project(cx,2.79,z),b=project(cx,.09,z);
 const r=Math.abs(project(cx+1.14,.09,z).x-b.x);
 if(Math.abs(x-b.x)>r||y<a.y-8||y>b.y+8)return false;
 travel(kilnSpot,true);return true
}
function forgedOrnament(g,k){
 const gold=0xffc24a,steel=0x3b5382;
 if(k==='sunLamp'){
  tube(g,steel,0,.182,0,.159,.238,.368,8);
  tube(g,0xd27639,0,.91,0,.062,.117,1.57,8);
  for(const y of [.373,1.429])tube(g,gold,0,y,0,.129,.138,.101);
  for(let a of [-1,1]){
   rod(g,steel,[0,1.116,0],[a*.47,1.72,0],.049);
   rod(g,steel,[a*.47,1.72,0],[a*.27,2.17,0],.045)
  }
  gem(g,0xffdb72,0,1.82,0,.582,.746,.569,1);
  tube(g,0xd7763d,0,2.192,0,.094,.467,.26,8);
  oval(g,gold,0,2.391,0,.17)
 }else if(k==='bloomCrystal'){
  tube(g,0x3d7d88,0,.257,0,.379,.249,.469,8);
  tube(g,gold,0,.474,0,.411,.413,.084,8);
  rod(g,0xb2d9ee,[0,.48,0],[0,1.344,0],.055);
  for(let a of [-1,1])gem(g,0x31d68e,.231*a,.793,0,.645,.284,.273).rotation.z=.681*a;
  for(let i=0;i<8;i++){
   const a=i*tau/8;
   gem(g,i%2?0xbb69ff:0xee99e9,.269*Math.sin(a),1.39+.269*Math.cos(a),0,.266,.481,.334).rotation.z=-a
  }
  for(const a of [-1,1])gem(g,gold,0,1.39,a*.151,.338,.331,.221,1)
 }else if(k==='geodePool'){
  tube(g,steel,0,.164,0,.902,.99,.31,12);
  tube(g,gold,0,.331,0,.956,.976,.08,12);
  tube(g,0x39d3ee,0,.38,0,.877,.873,.08,16);
  tube(g,0x5b7ab1,0,.666,0,.133,.334,.621,10);
  tube(g,gold,0,1.004,0,.543,.191,.217,10);
  tube(g,0x7bffff,0,1.133,0,.501,.493,.066,12);
  for(let j=0;j<8;j++){
   const p=group(g);p.rotation.y=tau*j/8;
   gem(p,0x359fff,0,.19,.964,.191,.191,.076);
   for(let i=0;i<4;i++){
    const point=u=>[0,1.154-.718*u*u,.446+.277*u];
    rod(p,i%2?0x97fafa:0x55cfff,point(i/4),point((i+1)/4),.033)
   }
   oval(p,white,0,.436,.73,.149,.09,.128)
  }
  gem(g,0xff3256,0,1.413,0,.54,.702,.53)
 }else{
  for(let i=0;i<3;i++)tube(g,i===1?gold:steel,0,.114+.181*i,0,.62-.083*i,.686-.077*i,.186,8);
  tube(g,0x7f9aff,0,1.119,0,.12,.334,1.225,8);
  for(let i=0;i<6;i++){
   const p=group(g);p.rotation.y=i*pi/3;
   crystal(p,0,.49,.357,i%2?.571:.936,.149,0x97ffff)
  }
  ring(g,gold,0,2.05,0,.722,.047);
  for(let i=0;i<5;i++){
   const a=i*tau/5;
   gem(g,i%2?0xff62e1:0xff9fe3,.283*Math.sin(a),2.05+.283*Math.cos(a),0,.37,.791,.367).rotation.z=-a
  }
  gem(g,0xffed9c,0,2.05,0,.373,.376,.431)
 }
}
