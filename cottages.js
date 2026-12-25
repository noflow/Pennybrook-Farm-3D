'use strict';
function eastGarden(p,f){
 const {id,x,z,dir,paint,accent}=f;
 const bed=group(p,-4.94,0,-1.12),stand=group(p,4.92,0,-1.27);
 block(x-4.94*dir,z-1.12*dir,3.37,3.9);
 block(x+4.92*dir,z-1.27*dir,3.16,3.17);
 if(id===3)f.crops=group(p.parent,-4.94,0,-1.12);
 // Sunseed's seed beds, Berrybank's cane rows and the coppice at Oak Forge.
 if(id!==4){
  for(const a of [-1,1]){
   box(bed,timber,a*.876,.153,0,1.53,.327,3.87);
   box(bed,0x804333,a*.876,.327,0,1.38,.085,3.68);
   for(let i=-2;i<=2;i++){
    const w=a*.876+.125*Math.sin(17*i),d=i*.652;
    if(id===2){
     tube(bed,0xff7e31,w,.391,d,.158,.029,.217,7);
     for(let j=-1;j<=1;j++)gem(bed,j?0x5d9f31:0x8abd40,w+j*.119,.622,d,.176,.432,.346).rotation.z=-j*.71
    }else{
     gem(bed,i%2?0x448654:0x6d9f37,w,.77,d,1.26,1.06,1.19,1);
     for(let j=-1;j<=1;j++){
      const u=w+j*.29,v=d+.26*Math.sin(i*23+j),y=1.181-.095*Math.abs(j);
      for(const b of [-1,1])oval(f.crops,b===1?0x5d489d:0x9060bc,u+b*.076,y,v,.214,.22,.231,7);
      gem(f.crops,0xbed54a,u,y+.134,v,.182,.094,.237)
     }
    }
   }
  }
 }else{
  for(let a of [-1,1])for(let b of [-1,1])box(bed,timber,1.46*a,.95,1.36*b,.157,1.95,.168);
  for(let row=0;row<3;row++)for(let j=0;j<5-row;j++){
   const u=(j-2+row*.5)*.539;
   tube(bed,row===1?0x693e31:0x995138,u,.295+.467*row,0,.275,.267,2.64,9).rotation.x=pi/2;
   tube(bed,0xf7b465,u,.295+.467*row,1.338,.227,.227,.055,9).rotation.x=pi/2;
   ring(bed,honey,u,.295+.467*row,1.369,.113,.021)
  }
  box(bed,0x425978,0,1.99,0,3.3,.184,3.16).rotation.x=.1;
  for(let j=-3;j<=3;j++)box(bed,0x7596a7,.462*j,2.101,0,.058,.081,3.19).rotation.x=.1
 }
 if(id===2){
  // A glasshouse around a row of tall sunflowers.
  for(let j=-1;j<=1;j++){
   for(const a of [-1,1]){
    const u=1.38*a,d=1.32*j;
    box(stand,cream,u,.984,d,.12,2,.121);
    rod(stand,paint,[u,1.95,d],[0,2.748,d],.093);
    if(j===0){
     box(stand,paint,u,1.951,0,.136,.17,2.83);
     box(stand,0x88d8d0,u*.5,2.333,-.36,1.54,.072,2.018,-a*.516)
    }
    pot(stand,a*.553,0,j*.841,.914);
    rod(stand,0x4a9f3d,[a*.553,.53,j*.841],[a*.553,1.72,j*.841],.042);
    daisy(stand,a*.553,1.68,j*.841,.359,j%2?0xff8f26:0xffdc35);
    oval(stand,0x794428,a*.553,1.68,j*.841+.123,.28,.284,.132)
   }
  }
  box(stand,paint,0,2.751,0,.14,.16,2.838);
  toolDisplay(stand,.152,0,1.362)
 }else if(id===3){
  for(const side of [-1,1]){
   const wheel=group(stand,1.369*side,.498,-.284);wheel.rotation.y=pi/2;
   ring(wheel,timber,0,0,0,.43,.093);
   for(let i=0;i<4;i++)box(wheel,honey,0,0,0,.095,.876,.09,i*pi/4);
   box(stand,timber,1.327*side,1.392,-.679,.109,2.188,.11)
  }
  box(stand,honey,0,.682,-.227,2.667,.315,1.656);
  for(let j=-3;j<=3;j++){
   box(stand,j%2?accent:cream,j*.434,2.325,-.29,.429,.173,1.986).rotation.x=.19;
   oval(stand,j%2?paint:cream,j*.434,2.117,.693,.447,.475,.216)
  }
  for(const a of [-1,1])for(const b of [-1,1])crate(stand,a*.614,.837,b*.409-.214,a===b?1:0);
  crate(stand,0,0,1.154,2)
 }else{
  tube(stand,0xb85c46,0,1.512,0,.694,1.123,2.992,10);
  tube(stand,paint,0,3.413,0,.115,1.131,.945,10);
  tube(stand,cream,0,2.903,0,.767,.792,.136,10);
  box(stand,timber,0,.688,1.034,.854,1.387,.131);
  const blades=f.blades=group(scene,x+4.92,2.712,z+.018);
  for(let j=0;j<4;j++){
   const a=group(blades);a.rotation.z=j*pi/2;
   box(a,honey,0,.876,0,.096,1.817,.091);
   box(a,cream,.205,1.267,0,.393,.994,.056);
   for(let i=0;i<3;i++)box(a,accent,.214,.848+i*.418,.046,.409,.065,.06)
  }
  oval(blades,0xffb944,0,0,.144,.47,.47,.365);bake(blades,false)
 }
}
// Rewards stay visible on the farm until the next morning, including after a reload.
function jobDetails(f,root){
 const p=f.after=group(root);
 if(f.id===0){
  for(let j=-1;j<=1;j++){
   const a=group(p,4.823+j*.28,.132,.38);a.rotation.x=-1.414;
   tube(a,0xff7816,0,0,0,.131,.016,.55,8);gem(a,0x68b341,0,.342,0,.15,.266,.258)
  }
 }else if(f.id===1){
  crate(p,4.64,.641,1.439,1);crate(p,5.71,.64,1.439,2)
 }else if(f.id===2){
  f.crops=group(root,-4.94,0,-1.12);
  for(let i=-2;i<=2;i++){
   for(let j of [-1,1])gem(f.crops,0x93cb33,j*.178,.481,.68*i,.177,.433,.167).rotation.z=-.77*j;
   for(let a of [-1,1])daisy(p,4.92+a*.92,1.038,.45*i-1.27,.219,0xffd946)
  }
 }else if(f.id===3){
  for(const a of [-1,1])crate(p,4.92+a*.59,.624,1.114,1)
 }else{
  f.crops=group(root);
  for(let j=-1;j<=1;j++){
   tube(f.crops,0x975533,-4.94+j*.47,.297,.575,.236,.232,.72,9).rotation.x=pi/2;
   tube(f.crops,0xffc168,-4.94+j*.47,.297,.947,.204,.204,.037,9).rotation.x=pi/2
  }
  for(const a of [-1,1])daisy(p,4.92+a*.718,.478,-.147,.23,0xffb341)
 }
 if(f.crops){bake(f.crops,false);f.crops.visible=f.id===3}
 bake(p,false);p.visible=false
}
function insideNeighbour(g,root,people,f){
 const {id,paint,accent}=f,side=id%2?-1:1;
 function add(type,x,z,w,d,turn=0,scale=1,y=0){
  const model=furnitureModel(type);g.add(model);model.scale.setScalar(scale);
  model.rotation.y=turn;model.position.set(x,y,z);
  if(w)block(x,z,w,d)
 }
 // A clear walk from the doormat to the chore table, with the host
 // on the opposite side so both are easy to tap on a narrow screen.
 rug(g,0,.497,4.76,3.385,paint);
 for(const a of [-1,1])for(let j=-1;j<=1;j++)box(g,cream,1.887*a,.071,.49+j*.778,.251,.012,.251,pi/4);
 windowBox(g,0,2.621,-4.015,2.445,1.73,false);
 for(const a of [-1,1]){
  for(let j=0;j<4;j++)box(g,j%2?paint:accent,a*(1.187+j*.108),2.547,-3.81,.158,2.026,.171);
  box(g,cream,1.36*a,2.47,-3.667,.463,.114,.178);
  pot(g,a*1.1,1.72,-3.676,.52)
 }
 rod(g,timber,[-1.769,3.63,-3.74],[1.769,3.63,-3.74],.06);
 add('bed',-3.538*side,-2.04,2.31,2.92,0,.814);
 add('sofa',-3.95*side,1.427,1.122,2.452,side*pi/2,.954);
 add('hearthLamp',-4.188*side,3.05,.681,.681,0,.913);
 add('chest',3.59*side,2.734,1.512,.889,pi);
 add('fern',4.389*side,-1.468,.786,.767,0,1.054);
 if(id===2||id===3)cabinet(g,3.23*side,-3.547,id===2?'seeds':'produce');
 else{
  add('shelf',3.412*side,-3.575,1.93,.704);
  add(['plush','sailboat','','','starClock'][id],3.29*side,-3.581,0,0,0,.808,2.16)
 }
 const x=2.77*side;
 const table=group(g,x,0,-.303);
 for(const a of [-1,1])for(const b of [-1,1])box(table,timber,a*1.032,.443,b*.526,.168,.85,.172);
 box(table,honey,0,.832,0,2.472,.166,1.39);box(table,accent,.166,.93,0,.73,.023,1.394);
 block(x,-.303,2.47,1.39);
 if(id===0){
  for(let j=-1;j<=1;j++){
   tube(table,paint,j*.656,1.166,0,.161,.214,.447);
   for(let a=-1;a<=1;a++){
    rod(table,0x628e33,[j*.656,1.362,0],[j*.656+.13*a,1.7-.073*Math.abs(a),.024*a],.017);
    daisy(table,j*.656+.13*a,1.7-.073*Math.abs(a),.024*a,.163,[0xff6283,0xffde31,white][j+1])
   }
  }
 }else if(id===1){
  add('sailboat',x,-.351,0,0,0,.876,.965);
  for(let i=0;i<3;i++)ring(table,i%2?cream:paint,.854,.985+i*.069,.061,.203,.051).rotation.x=pi/2
 }else if(id===2){
  for(let j=-1;j<=1;j++)pot(table,j*.666,.944,0,.76)
 }else if(id===3){
  for(let j=-1;j<=1;j++){
   tube(table,0xb53155,j*.568,1.15,0,.179,.18,.4,12);
   tube(table,j%2?cream:paint,j*.568,1.366,0,.221,.221,.121,12);
   box(table,cream,j*.568,1.154,.181,.217,.162,.039)
  }
 }else{
  toolDisplay(table,-.733,.932,0);add('starClock',x+.467,-.391,0,0,0,.746,.928)
 }
 f.desk=spot('jobTable',x,1.064,1.12,1.51,id);
 f.desk.anchor={x,z:.021};f.desk.placeName='Chore table';
 neighbour(root,people,id,-.81*side,-.542,0,'host');
 const marker=group(root,x,1.746,.02);marker.visible=false;
 for(let j=0;j<5;j++){
  const a=j*tau/5;gem(marker,0xffc33b,.154*Math.sin(a),.154*Math.cos(a),0,.207,.306,.157).rotation.z=-a
 }
 oval(marker,0xffde61,0,0,0,.39,.39,.2);bake(marker,false);
 return t=>{
  marker.visible=farm.friends[id]?.helpDay===farm.day;
  marker.position.y=2.013+.069*Math.sin(t*3);marker.rotation.y=quietMotion.matches?0:t
 }
}
