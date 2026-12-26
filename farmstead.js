'use strict';
// The grazing lane shares Broad Acres' camera and renderer. The original plots
// and the saved positions of buildings in the valley never move.
const farmstead=(()=>{
 const red=0xc73826,scarlet=0xec5534,trim=0xffefbf,wood=0x985135,pale=0xd89650,slate=0x304b60,
  jade=0x147668,gold=0xffbe38,iron=0x759199;
 const bay={plow:7,tractor:14,drill:21,header:28,mower:35,baler:42,trailer:49,spreader:56};
 const stops={silo:[-42,-24],barn:[-11,-29],shed:[14,-32],cow:[-25,-29],sheep:[-25,-42],hen:[0,-29.8]};
 const animalYard={cow:[-25,-34.1,4.59,4.06],sheep:[-25,-46.1,4.66,4.12],hen:[0,-34.9,2.42,3.21]};
 // A separate grain yard at the west end of the loading lane. All three
 // tanks share one intake, with working level gauges on their front walls.
 function grainYard(a){
  const complex=group(a.scene,-42,0,-34.8),base=group(complex);
  const sea=0x177d91,blue=0x26b9d6,bright=0xffdc68;
  const slab=(p,c,x,y,z,w,h,d)=>box(p,c,x,y,z,w,h,d);
  slab(base,0xcda46f,0,.021,2.24,19.5,.035,14.27);
  slab(base,0x9d8262,0,.076,0,17.1,.092,6.18);
  for(const z of [8.63,12.95])for(let i=0;i<8;i++){
   slab(base,blue,-6.52+i*1.87,.076,z,1.61,.062,.245)
  }
  for(const x of [-6.91,6.91])for(const s of [-1,1])slab(base,blue,x,.078,10.8+s*.45,.29,.055,1.38).rotation.y=s*Math.sign(x)*.66;
  slab(base,slate,-3.22,.08,10.8,3.24,.08,3.28);
  for(let i=-5;i<=5;i++)slab(base,iron,-3.22+i*.284,.131,10.8,.123,.059,3.12);
  bake(base,false);a.batched.push(base);
  // Intake elevator and overhead conveyor.
  const lift=group(complex);
  for(let s of [-1,1]){
   slab(lift,sea,-3.18+s*.43,4.51,4.04,.23,8.99,.35);
   slab(lift,trim,-3.18+s*.43,1.01,4.04,.318,.382,.49)
  }
  for(let i=0;i<9;i++)slab(lift,iron,-3.18,i+.615,4.04,.923,.132,.197).rotation.z=i%2?.74:-.74;
  slab(lift,sea,-3.18,9.21,4.04,1.52,1.38,1.38);
  slab(lift,gold,-3.18,9.99,4.04,1.71,.224,1.57);
  slab(lift,trim,-3.18,9.18,4.762,.97,.67,.089);
  slab(lift,sea,-3.18,.663,4.716,1.83,1.29,1.49);
  slab(lift,bright,-3.18,1.339,4.716,1.988,.13,1.54);
  rod(lift,sea,[-3.18,9.6,4.06],[0,8.51,0],.171,10);
  slab(lift,sea,.16,.912,5.11,3.63,1.53,.33);
  slab(lift,trim,.16,1.757,5.11,3.761,.155,.436);
  for(let i=0;i<3;i++){
   const x=.16+(i-1)*.91;
   slab(lift,gold,x,.952,5.318,.087,1.063,.094);
   for(let j=0;j<3;j++)for(const s of [-1,1])gem(lift,bright,x+s*.157,.776+j*.226,5.37,.23,.33,.128).rotation.z=-s*.68
  }
  bake(lift,false,scenery);a.batched.push(lift);
  return [0,5.5,-5.5].map((x,k)=>{
   const root=group(complex,x,0,0),b=group(root);
   const h=[6.85,7.48,8.16][k],c=[sea,jade,0xc45533][k];
   tube(b,slate,0,.326,0,2.45,2.5,.516,24);
   tube(b,0xcad9d5,0,h*.5+.319,0,2.27,2.27,h,24);
   for(let j=0;j<12;j++)tube(b,j%4?0x90a8af:c,0,.55+j*h/12,0,2.302,2.302,j%4?.077:.212,24);
   tube(b,c,0,h+1.113,0,.369,2.571,1.635,24);
   tube(b,trim,0,h+.33,0,2.586,2.586,.18,24);
   tube(b,slate,0,h+2.036,0,.418,.451,.385,12);
   tube(b,gold,0,h+2.262,0,.53,.53,.139,12);
   for(const s of [-1,1])slab(b,slate,1.28+s*.355,h/2+.48,2.092,.088,h+.39,.088);
   for(let j=0;j<h*2;j++)slab(b,slate,1.28,.578+j*.47,2.105,.816,.072,.096);
   slab(b,c,-.392,h*.51,2.284,1.52,h*.712,.167);
   slab(b,slate,-.392,h*.51,2.379,1.164,h*.651,.118);
   for(let j=0;j<=5;j++)slab(b,trim,.167,h*(.19+.128*j),2.477,.31,.063,.065);
   for(let j=0;j<=k;j++)oval(b,c,-.39+(j-k/2)*.395,h-.218,2.276,.339,.355,.139);
   if(k)rod(b,iron,[0,h+1.98,0],[-x,8.99,0],.144,9);
   bake(b,false,scenery);a.batched.push(b);
   const gauge=group(root,-.45,.19*h,2.475);
   slab(gauge,bright,0,0,0,.842,1,.09);
   bake(gauge,false,scenery);a.batched.push(gauge);
   return {root,gauge,h}
  })
 }
 function syncSilos(a){
  let n=silos.used();
  a.ranch.silos.forEach(({root,gauge,h},i)=>{
   root.visible=i<farm.silos.level;
   const max=silos.units(i),fraction=clamp(n/max,0,1);n-=max;
   gauge.visible=fraction>0;
   gauge.scale.y=h*.64*fraction;gauge.position.y=h*.19+gauge.scale.y/2
  })
 }
 // Use a single material for scenery between the lens and the farmer.
 // Fade a wider area near the camera, where one roof can fill the screen.
 const subject={value:new T.Vector4()};
 const scenery=paintMaterial(new T.MeshLambertMaterial({vertexColors:true,transparent:true}),'finish');
 const finish=scenery.onBeforeCompile;
 scenery.customProgramCacheKey=()=>'farmstead-view';
 scenery.onBeforeCompile=shader=>{
  finish(shader);
  shader.uniforms.subject=subject;
  shader.fragmentShader='uniform vec4 subject;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   if(subject.w>0.){
    vec3 gaze=subject.xyz-cameraPosition;
    vec3 rel=worldP-subject.xyz;
    float len=max(.01,length(gaze));
    float front=-dot(rel,gaze)/len;
    if(front>0.){
     float span=length(rel+gaze*(front/len));
     float radius=subject.w+front*.29;
     float cut=smoothstep(.06,.85,front)*(1.-smoothstep(radius,radius+1.45,span));
     if(cut>.995)discard;
     diffuseColor.a*=1.-cut;
    }
   }
   #include <opaque_fragment>`)
 };
 function sightline(a){
  const v=a.view;
  subject.value.set(a.p.x,a.driving?1.34:1,a.p.z,!v.cab&&(v.orbit||v.yaw||a.p.z>124)?(a.driving?2.85:1.29):0)
 }
 // Only one farmstead is rendered at a time. Keep the fading canopy
 // independent from the shared opaque material used for the rest of the farm.
 const canopy=paintMaterial(new T.MeshLambertMaterial({vertexColors:true,transparent:true}),'finish');
 const shedBounds=new T.Box3(V(3.28,0,-47.15),V(59.87,5,-38.97));
 const bayNumbers=new T.Box3(V(3.28,0,-39),V(59.87,.17,-37.75));
 function buildRanch(a,model){
  const ground=group(a.scene),g=group(a.scene),roof=group(a.scene),rng=brushSeed(6603);
  const strip=(p,c,x,y,z,w,h,d,tilt=0)=>{
   const m=shape(p,geo('cube',()=>new T.BoxGeometry()),c,x,y,z,w,h,d);m.rotation.z=tilt;return m
  };
  // Gravel paths and the dirt apron in front of the equipment bays.
  strip(ground,0xe6b675,3,.009,-26,112,.018,3.7);
  strip(ground,0xd4a068,31.5,.015,-35.7,55.9,.031,16.3);
  strip(ground,0xe4b876,-11,.014,-34,5,.03,13.5);
  for(let k=-1;k<=1;k+=2){
   strip(ground,0xffda93,14+k*.98,.043,-34,.46,.012,14.2);
   strip(ground,0xf1c98f,-11+k*.94,.034,-33,.53,.016,13.3)
  }
  for(let i=0;i<250;i++){
   const x=rng()*71-32,z=-26+rng()*2.9-1.45;
   gem(ground,i%2?0xc6935c:0xf4cf91,x,.024,z,.17+rng()*.19,.047,.13)
  }
  // Working barn with hayloft and extra silos for each upgrade.
  const b=group(g,-11,0,-46);
  strip(b,red,0,3.3,0,12.45,6.6,11.6);
  for(let j=-12;j<=12;j++){
   const h=9.58-Math.abs(j)*.165-Math.max(0,Math.abs(j)-9)*.41;
   strip(b,j%2?0xce402b:scarlet,j*.494,h/2,5.8,.468,h,.13)
  }
  for(let side of [-1,1]){
   strip(b,trim,side*6.13,3.39,5.93,.24,6.8,.27);
   strip(b,0x8f3525,side*1.56,2,5.99,3.08,4,.16);
   for(let j=0;j<6;j++)strip(b,red,side*(.27+j*.51),2,6.095,.46,3.95,.073);
   for(let y of [.16,3.89])strip(b,trim,side*1.55,y,6.18,3.04,.151,.12);
   for(let x of [.06,3.02])strip(b,trim,side*x,2,6.16,.15,4.03,.14);
   for(let d of [-1,1])rod(b,trim,[side*.15,2+d*1.8,6.225],[side*2.93,2-d*1.8,6.225],.081,6);
   for(let y of [.68,3.37])strip(b,slate,side*2.83,y,6.282,.5,.096,.078);
   strip(b,trim,side*3.31,2.17,6.01,.225,4.4,.26);
   strip(b,slate,side*2.41,8.78,0,5.14,.29,12.6,-side*.33);
   strip(b,slate,side*5.68,7.12,0,3.19,.29,12.6,-side*.95);
   for(let z=-6;z<=6;z+=.76){
    strip(b,0x52697a,side*2.41,8.94,z,5.14,.087,.071,-side*.33);
    strip(b,0x52697a,side*5.68,7.28,z,3.19,.087,.071,-side*.95)
   }
   strip(b,trim,side*2.41,8.78,6.33,5.16,.29,.2,-side*.33);
   strip(b,trim,side*5.68,7.12,6.33,3.19,.29,.2,-side*.95);
   windowBox(b,side*4.69,3.11,5.98,1.69,1.74,false);
   for(let x of [3.31,5.94])tube(b,wood,side*x,2.13,6.417,.076,.11,4.26,7);
   strip(b,slate,side*4.69,4.62,6.31,3.13,.17,1.47).rotation.x=.23;
   oval(b,gold,side*3.36,3.32,6.61,.3,.439,.3)
  }
  strip(b,trim,0,4.27,6.04,6.89,.25,.27);
  // Gable panels close the small gaps between the planks and the roof.
  for(let j=0;j<22;j++){
   const y=6.12+.153*j,w=y<7.99?12.39-(y-6.12)*1.4:9.71-(y-7.99)*5.7;
   strip(b,red,0,y,5.735,Math.max(.23,w),.169,.08)
  }
  strip(b,slate,0,4.54,6.23,7.3,.171,.21);
  strip(b,trim,0,5.83,5.98,12.7,.23,.27);
  windowBox(b,0,7.16,6.01,2.25,1.67,false);
  strip(b,trim,0,9.95,-1.39,1.89,2.34,1.9);
  for(let j=0;j<5;j++)strip(b,slate,0,10.14+j*.159,-.415,1.44,.099,.076);
  tube(b,jade,0,11.86,-1.39,.066,1.68,1.63,8);
  rod(b,slate,[0,12,-1.39],[0,13.93,-1.39],.059);
  strip(b,gold,.62,13.44,-1.39,1.25,.59,.067);
  for(let k=0;k<farm.barnTier;k++){
   const x=-2.94+k*3.23;
   tube(g,iron,x,3.75,-50,1.545,1.545,7.5,16);
   tube(g,red,x,8.19,-50,.26,1.66,1.54,16);
   for(let y of [1.2,4.1,6.9])tube(g,trim,x,y,-50,1.59,1.59,.108,16)
  }
  // Slatted compost bin opposite the hay platform.
  const bin=group(g,-6.53,0,-34);
  for(const side of [-1,1]){
   for(const x of [-1.42,1.42]){
    strip(bin,wood,x,.774,side*1.19,.194,1.56,.194);
    strip(bin,trim,x,1.53,side*1.19,.233,.157,.233)
   }
   for(let j=0;j<4;j++){
    strip(bin,j%2?0xc27b3a:pale,0,.214+j*.31,side*1.19,2.77,.251,.116);
    strip(bin,j%2?0xc27b3a:pale,side*1.42,.214+j*.31,0,.116,.251,2.26)
   }
  }
  strip(bin,jade,0,.759,1.29,1.43,.807,.105);
  for(let side of [-1,1])strip(bin,0xbbe477,side*.162,.78,1.364,.233,.487,.047,-side*.72);
  rod(bin,wood,[1.522,.52,.791],[1.94,2.737,.783],.065);
  strip(bin,slate,1.536,.341,.791,.572,.596,.133,-.22);
  const pile=group(a.scene,-6.53,0,-34);
  oval(pile,0x693e28,0,1.02,0,2.862,1.158,2.28);
  for(let j=0;j<29;j++)gem(pile,[0x805431,0x9a622c,0xa7bc54,0xdd9936][j%4],Math.sin(4*j)*1.107,1.504+Math.cos(9*j)*.147,Math.sin(7*j)*.78,.386,.215,.297);
  bake(pile,false);a.batched.push(pile);
  // Keep every overhead piece in the same cutaway, including the front posts.
  for(let x of Object.values(bay)){
   strip(ground,0xd2bb90,x,.046,-43,6.94,.087,7.95);
   for(let j=-6;j<=6;j++)strip(g,j%2?0x18635c:jade,x+.535*j,2.47,-46.85,.521,4.99,.156);
   for(let y of [.42,2.52,4.31])strip(g,wood,x,y,-46.69,7,.16,.128);
   strip(ground,slate,x,.112,-42,5.87,.048,3.27);
   for(let side of [-1,1]){
    strip(ground,gold,x+2.84*side,.14,-42,.126,.026,3.29);
    strip(roof,wood,x+side*3.11,4.03,-39.36,.171,1.59,.211,side*-.73)
   }
   // Paint the bay number on the apron so it stays visible in the cutaway.
   const n=x/7;
   strip(ground,slate,x,.104,-38.61,1.82,.033,1.67);
   strip(ground,n===2?gold:jade,x,.126,-38.61,1.66,.019,1.51);
   const bars=[[0,-.54], [.35,-.27], [.35,.27], [0,.54], [-.35,.27], [-.35,-.27], [0,0]];
   for(const j of ['12','01643','01623','5612','05623','056423','012','0123456'][n-1]){
    const [dx,dz]=bars[j];
    strip(ground,n===2?slate:trim,x+dx-(n===1?.35:0),.145,-38.61+dz,dx?.16:.856,.021,dx?.69:.16)
   }
   strip(roof,0xfdd982,x,4.12,-39.42,1.8,.113,.51)
  }
  for(let x of [3.5,10.5,17.5,24.5,31.5,38.5,45.5,52.5,59.5]){
   for(let z of [-46.84,-39.39]){
    strip(z===-39.39?roof:g,wood,x,2.94,z,.328,3.95,.356);
    strip(g,slate,x,.428,z,.396,.856,.43);
    strip(g,trim,x,.937,z,.379,.188,.395)
   }
   strip(roof,wood,x,4.72,-43,.31,.34,7.72)
  }
  strip(roof,wood,31.5,4.517,-39.36,56.4,.697,.386);
  for(let s of [-1,1]){
   strip(roof,slate,31.5,5.53,-43.1+s*2.21,57.51,.27,4.69).rotation.x=s*.29;
   for(let j=0;j<74;j++)strip(roof,0x536b7b,j*.78+3,5.68,-43.1+s*2.21,.099,.086,4.71).rotation.x=s*.29;
   strip(roof,trim,31.5,4.87,-43.1+s*4.46,57.51,.294,.188)
  }
  strip(roof,jade,31.5,6.307,-43.1,57.64,.25,.282);
  for(let x of [4.58,51.25])for(let z of [-45,-44]){
   tube(g,0x257c8a,x,.68,z,.447,.447,1.23,12);
   for(let y of [.26,.96,1.24])tube(g,slate,x,y,z,.475,.475,.069)
  }
  const racks={};
  if(model)for(const [id,tool] of Object.entries(model.implementsById)){
   const combine=id==='header'&&model.combine;
   const rack=racks[id]=(combine?combine.root:tool).clone();
   rack.position.set(bay[id],.142,combine?-43.15:id==='trailer'?-45.91:id==='baler'?-44.19:-42);
   rack.rotation.y=combine?0:pi;
   if(combine)rack.scale.setScalar(.899);
   rack.traverse(o=>{
    if(o.name==='eject')o.visible=false;
    if(o.material===solid)o.material=scenery
   });
   a.scene.add(rack)
  }
  // Pasture gates line up so a tap can take the farmer between paddocks.
  const gates=[];
  function fence(x,z,X,Z){
   const steps=Math.ceil(Math.hypot(X-x,Z-z)/2.69);
   for(let i=0;i<=steps;i++){
    const u=i/steps,xx=mix(x,X,u),zz=mix(z,Z,u);
    strip(g,wood,xx,.722,zz,.166,1.44,.166);
    strip(g,trim,xx,1.421,zz,.206,.156,.204);
    if(i)for(let y of [.47,1.064])strip(g,0xe6ad67,xx-(X-x)/steps/2,y,zz-(Z-z)/steps/2,Math.abs(X-x)/steps+.096,.144,Math.abs(Z-z)/steps+.096)
   }
  }
  function gate(x,z,w){
   fence(x-w,z,x-1.63,z);fence(x+1.63,z,x+w,z);
   const p=group(a.scene,x-1.63,0,z);
   for(const y of [.51,1.01])strip(p,trim,1.604,y,0,3.21,.12,.125);
   for(let j=0;j<5;j++)strip(p,j%2?jade:trim,j*.74+.136,.745,0,.142,1.12,.144);
   bake(p,false);a.batched.push(p);gates.push({p,x,z})
  }
  for(let x of [-32,-18])fence(x,-53,x,-27.9);
  fence(-32,-53,-18,-53);
  for(let z of [-40,-27.9])gate(-25,z,7);
  for(let x of [-4,4])fence(x,-40,x,-28);
  fence(-4,-40,4,-40);gate(0,-28,4);
  const troughs=[],rations=[];
  const meadow=[0x94c54e,0x87bb40,0xd8ad5a,0xdcf2ec][seasonIndex()];
  for(const [id,[x,z,w,d]] of Object.entries(animalYard)){
   const hen=id==='hen';
   strip(ground,meadow,x,.014,hen?-34:z,hen?7.97:13.94,.024,hen?11.89:12.48);
   for(let i=0;i<125;i++){
    const X=x+(rng()-.5)*(hen?7.55:13.57),Z=z+(rng()-.5)*11.55;
    for(let j=-1;j<=1;j++)strip(g,j?0x6eab41:0x4d963c,X+.065*j,.108,Z,.06,.234,.048,-j*.41);
    if(i%5===0)gem(g,i%2?trim:gold,X,.245,Z,.157,.127,.145)
   }
   const rack=x+w+.73;
   strip(g,wood,rack,.29,z,.815,.421,2.67);
   for(let i=-3;i<=3;i++)strip(g,pale,rack-.421,.416,z+i*.383,.097,.496,.087,-.165);
   const food=group(a.scene,rack,.524,z);
   for(let i=-4;i<=4;i++)gem(food,hen?0xe2ad47:i%2?0x9bb635:0xe4bc48,0,.026,i*.244,.696,.287,.44,1);
   bake(food,false);rations.push(food);food.visible=farm.feed===farm.day;
   const trough=x-w-.86;
   strip(g,wood,trough,.285,z,1.11,.56,3.09);
   strip(g,0x553627,trough,.574,z,.924,.051,2.92);
   const water=strip(a.scene,0x55d7f4,trough,.619,z,.926,.092,2.91);
   water.visible=ranch.watered();troughs.push(water);
   tube(g,jade,trough,.954,z-1.25,.108,.137,1.27);
   rod(g,jade,[trough,1.54,z-1.25],[trough,1.54,z-.765],.086);
   tube(g,gold,trough,1.449,z-.765,.093,.116,.227);
   rod(g,iron,[trough,1.549,z-1.25],[trough+.512,1.728,z-1.25],.057);
   oval(g,red,trough+.512,1.728,z-1.25,.21);
   for(let s of [-1,1])strip(g,iron,trough+s*.519,.59,z,.14,.17,3.04)
  }
  for(let x of [-31,-19])for(let z of [-50,-38,-31]){
   tube(g,wood,x,1.32,z,.164,.36,2.81);
   gem(g,seasonIndex()===2?0xe58c32:0x549941,x,3.29,z,3.71,4.05,3.67,1);
   gem(g,seasonIndex()===3?trim:0x96c84a,x+.21,4.2,z,2.97,2.82,2.91,1)
  }
  // Nest house and ladder.
  strip(g,scarlet,1.52,1.13,-38.76,3,2.19,1.87);
  strip(g,wood,1.52,.969,-37.8,.862,1.09,.15);
  for(let s of [-1,1]){
   strip(g,trim,1.52+s*1.41,1.09,-37.76,.126,2.24,.15);
   strip(g,slate,1.52+s*.817,2.43,-38.76,1.913,.217,2.55,-s*.39)
  }
  for(let i=0;i<6;i++)strip(g,pale,1.52,.52-i*.071,-37.7+i*.186,.811,.167,.199);
  // Lamps and a low pool of warm light along the lane after dusk.
  for(let x of [-16.32,-5.68,3.51,10.5,17.5,24.5,31.5,38.5,45.5,52.5,59.5]){
   // Mount the shed lamps on the short bollards. They remain anchored
   // when the upper part of the post fades, even after dark.
   const z=x<0?-39.17:-39.15,y=x<0?3.202:1.21;
   strip(g,slate,x,y+.308,z,.418,.131,.382);
   strip(g,0xffdb78,x,y,z,.253,.473,.248);
   strip(g,slate,x,y-.262,z,.325,.082,.312);
   if(farm.minutes>1060)lightSprite(a.scene,x,y,z+.27,2.53,2.76,0xffcc6b).material.opacity=.54
  }
  for(let x=-58;x<=61;x+=3.15){
   oval(g,0x629674,x,0,-70,29,19+rng()*12,21,8);
   for(let j=0;j<3;j++)tube(g,[0x226355,0x32825c,0x66a654][j],x,2.1+j*1.97,-56,.07,2.76-.55*j,5.7,8)
  }
  bake(ground,false);bake(g,false,scenery);bake(roof,false,canopy);a.batched.push(ground,g,roof);
  return {gates,racks,roof,troughs,rations,pile,animals:herd(a),silos:grainYard(a)}
 }
 // Reuse the actual animals and gait rigs, without registering a second set
 // of touch targets or producing a second daily supply of milk, eggs or wool.
 let herdGroup,stock;
 function herd(a){
  if(!stock){
   herdGroup=group(null);stock=livestock(herdGroup,false,true);
   for(const [id,rig] of Object.entries(stock)){
    const width=id==='hen'?1.38:id==='cow'?2.76:2.08;
    rig.shade=contact(herdGroup,0,0,width,width,.057);
    rig.root.scale.multiplyScalar(id==='hen'?1.23:1.09)
   }
  }
  a.scene.add(herdGroup);herdGroup.visible=farm.minutes<1140;
  const result={},groups=ranch.pens(),offsets=[[0,1.88],[-.64,.13],[.66,-.08],[-.48,-.68],[.44,-.74]];
  for(const [id,rig] of Object.entries(stock)){
   if(!farm.pals[id]){rig.root.removeFromParent();rig.shade.removeFromParent();delete stock[id]}
  }
  for(const [pen,group] of Object.entries(groups)){
   const [x,z,w,d]=animalYard[pen];
   for(const [j,id] of group.entries()){
    if(!stock[id]){
     const r=stock[id]=herdArt.make(ranch.breed(id),herdGroup,id);
     r.shade=contact(herdGroup,0,0,2,2,.057)
    }
    const rig=stock[id],s=j?herdArt.size(id):1;
    if(j&&rig.body&&!rig.bird)rig.body.scale.x=ranch.waiting(id)?1.17:1;
    if(j){rig.root.scale.setScalar(s);rig.shade.scale.set(s*(rig.bird?1.1:2.2),s*(rig.bird?1.18:2.5),1)}
    const [dx,dz]=offsets[j];
    rig.root.position.set(x+w*dx,.035,z+(j?dz*d:dz));
    rig.root.rotation.y=-dx*.65;
    result[id]={rig,pen,index:j,radius:(rig.bird||id==='hen'?.552:1.02)*s,target:rig.root.position.clone(),phase:0,wait:1+j*.426,step:0,
     rng:brushSeed(farm.day*53+(pen==='cow'?24:pen==='sheep'?60:8)+j*301)}
   }
  }
  return result
 }
 function graze(a,dt){
  if(!herdGroup.visible)return;
  for(const [id,animal] of Object.entries(a.ranch.animals)){
   const {rig,target,rng,pen,index}=animal,{root,shade}=rig,[x,z,w,d]=animalYard[pen];
   const p=root.position,t=a.time+z+index*1.6,hen=rig.bird||id==='hen',cow=id==='cow';
   const near=dist(p,a.p)<2.2&&!a.driving;
   let pace=0;
   // Stagger visits to the racks. Calves, lambs and chicks stay with a parent.
   const parents=farm.pals[id].parents;
   const parent=!ranch.adult(id)&&parents?.map(k=>a.ranch.animals[k]).find(q=>q&&q.pen===pen);
   const stage=Math.floor((a.time+index*12+(pen==='hen'?5:pen==='sheep'?15:0))/14)%6;
   const act=parent?'follow':stage===1&&ranch.watered()?'drink':stage===3&&farm.feed===farm.day?'eat':stage===4?'play':stage===5?'nap':'graze';
   const visit=act==='drink'||act==='eat',rest=!near&&act==='nap',playful=act==='play';
   if(animal.act!==act){animal.act=act;target.copy(p);animal.wait=0}
   const side=act==='drink'?-1:1;
   if(visit)target.set(x+side*(w-(hen?.04:.5)),.035,z+((index+1)%3-1)*.82);
   else if(parent){
    const q=parent.rig.root.position,angle=dist(q,parent.target)>.3?Math.atan2(parent.target.x-q.x,parent.target.z-q.z):parent.rig.root.rotation.y;
    const gap=animal.radius+parent.radius+.27;
    target.set(clamp(q.x-gap*Math.sin(angle),x-w,x+w),.035,clamp(q.z-gap*Math.cos(angle),z-d,z+d))
   }
   const eating=visit&&dist(target,p)<.14;
   if(near)root.rotation.y=nearAngle(root.rotation.y,Math.atan2(a.p.x-p.x,a.p.z-p.z),1-Math.exp(-dt*3));
   else if(eating)root.rotation.y=nearAngle(root.rotation.y,side*pi/2,1-Math.exp(-dt*4));
   else if(!rest&&(animal.wait-=dt)<=0){
    const length=dist(p,target);
    if(length<.08){
     if(!parent){
     if(animal.step++)animal.wait=playful?.18:1.8+3.2*rng();
     target.set(x+w*(farmlife.pastureSide(pen)+rng()*.84-.42),.035,z+(pen==='hen'?.61:0)+d*(rng()*1.74-.87));
     }
    }else{
     const angle=Math.atan2(target.x-p.x,target.z-p.z);
     root.rotation.y=nearAngle(root.rotation.y,angle,1-Math.exp(-dt*(hen?6:3.8)));
     pace=clamp(Math.cos(angle-root.rotation.y),0,1);
     const step=Math.min(length,pace*dt*(cow?.96:hen?1.21:1.08)*(playful?1.86:parent?1.52:1));
     let nx=p.x+(target.x-p.x)*step/length,nz=p.z+(target.z-p.z)*step/length;
     let blocked=false;
     for(const other of Object.values(a.ranch.animals)){
      if(other===animal||other.pen!==pen)continue;
      const q=other.rig.root.position;
      if(Math.hypot(nx-q.x,nz-q.z)<Math.min(dist(p,q),animal.radius+other.radius)){
       // Walk around another animal instead of waiting nose-to-nose.
       const away=Math.atan2(p.x-q.x,p.z-q.z),dir=Math.sin(angle-away)<0?-1:1;
       const side=away+dir*1.34;
       const sx=p.x+Math.sin(side)*step,sz=p.z+Math.cos(side)*step;
       if((visit||parent)&&Math.abs(sx-x)<=w+.02&&Math.abs(sz-z)<=d+.02){
        nx=sx;nz=sz;root.rotation.y=nearAngle(root.rotation.y,side,1-Math.exp(-dt*2))
       }else{blocked=true;break}
      }
     }
     if(blocked){pace=0;target.copy(p);animal.wait=.37;if(!parent&&!visit)animal.step=0}
     else{p.x=nx;p.z=nz;animal.phase+=step*(hen?11:5.7)}
    }
   }
   p.x=clamp(p.x,x-w,x+w);p.z=clamp(p.z,z-d,z+d);
   target.x=clamp(target.x,x-w,x+w);target.z=clamp(target.z,z-d,z+d);
   p.y=.033+pace*Math.abs(Math.sin(animal.phase))*(playful?.243:hen?.112:.041);
   root.scale.y=mix(root.scale.y,root.scale.x*(rest?.71+.021*Math.sin(t*2):1),1-Math.exp(-dt*3));
   const nibble=near?0:rest?.86:eating?.76+.089*Math.sin(t*5):playful?.12:(1-pace)*(.5+.5*Math.sin(t*2.86));
   shade.position.set(p.x,.051,p.z);
   if(index){herdArt.animate(rig,t,animal.phase,pace,nibble);continue}
   for(const [leg,s] of rig.legs||[])leg.rotation.x=s*Math.sin(animal.phase)*.369*pace;
   if(cow){
    rig.tail.rotation.z=.75*Math.sin(t*2.31);
    rig.h.rotation.x=.11+.86*nibble;rig.h.position.y=1.34-.524*nibble;
    rig.h.rotation.y=.18*Math.sin(t*1.83)
   }else if(hen){
    rig.neck.rotation.x=.051+1.59*nibble;
    for(const [wing,s] of rig.wings)wing.rotation.z=s*(.212+pace*(.24+Math.sin(t*14)*.22))
   }else{
    rig.face.rotation.x=.12+nibble;rig.face.position.y=1.05-.45*nibble;
    rig.face.rotation.z=.101*Math.sin(t*2)
   }
  }
 }
 function animate(a,dt){
  const {gates,roof,pile}=a.ranch;
  pile.scale.y=soilCare.binReady()?1.08:farm.soil.batch ? .92 : .44;
  herdGroup.visible=farm.minutes<1140;
  for(const food of a.ranch.rations)food.visible=farm.feed===farm.day;
  for(const water of a.ranch.troughs)water.visible=ranch.watered();
  for(let gate of gates){
   const open=!a.driving&&dist(gate,a.p)<3.55;
   gate.p.rotation.y=mix(gate.p.rotation.y,open?pi/2:0,1-Math.exp(-dt*9))
  }
  // Fade on approach, before a high camera could lose sight of the racks.
  const inset=Math.min(-a.p.z-21,a.p.x+2.75);
  const t=clamp(inset/7,0,1);
  canopy.opacity=1-t*t*(3-2*t);
  roof.visible=canopy.opacity>0;
  graze(a,dt)
 }
 function sync(a){
  syncSilos(a);
  for(const [id,mesh] of Object.entries(a.ranch.racks))mesh.visible=!!farm.machinery[id]&&id!==farm.machinery.dropped?.id&&(id!==farm.machinery.tool||farm.machinery.parked||a.tow||!!a.trip?.grain||!!a.unloading?.grain)
 }
 function site(p){
  if(p.z> -21||p.x>59)return '';
  if(p.x< -32.1)return p.x< -34?'silo':'';
  if(p.x< -17.9)return p.z< -40?'sheep':'cow';
  if(p.x>4.04)return 'shed';
  return p.x> -4.04?'hen':'barn'
 }
 function limit(p,x,z,driving,parking){
  x=clamp(x,-49.8,89);z=clamp(z,-51.6,448);
  if(z< -26.85&&x>56){
   if(p.z>=-26.85)return [x,-26.85];
   x=56
  }
  if(z>=-26.85)return [x,z];
  if(x< -32.1&&p.z>=-27.25)return [x,-26.85];
  if(driving){
   if(x<7.23||x>56){
    if(p.z>=-26.85)return [x,-26.85];
    x=clamp(x,7.23,56)
   }
   return [x,Math.max(z,parking?-42:-35.54)]
  }
  // On foot the cattle and sheep share a gate. Do not cross the rails
  // when moving sideways or slip behind the barn or the tool racks.
  if(p.z>=-27.25){
   if(x< -17.55&&Math.abs(x+25)>1.41||x> -4.38&&x<4.4&&Math.abs(x)>1.41)z=Math.max(z,-27.25)
  }else if(p.x< -17.55)x=clamp(x,-31.46,-18.42);
  else if(p.x< -4.38)x=clamp(x,-17.53,-4.45);
  else if(p.x<4.4)x=clamp(x,-3.52,3.52);
  else x=Math.max(x,4.43);
  if(x< -17.55){
   if(Math.abs(x+25)>1.41)z=p.z< -40?Math.min(z,-40.47):Math.max(z,-39.53)
  }else z=Math.max(z,x< -4.38?-38.22:x<4.4?-36.8:-38.12);
  if(x> -8.42&&x< -4.4&&z< -32.23&&z> -35.86){
   if(p.x<=-8.42)x=-8.42;else z=p.z<=-35.86?-35.86:-32.23
  }
  if(x> -17.55&&x< -12.86&&z< -30.74&&z> -35.66){
   if(p.x>=-12.86)x=-12.86;else z=p.z<=-35.66?-35.66:-30.74
  }
  return [x,z]
 }
 function hit(a,ray,tap){
  // Ground seen through a cutaway should also be reachable by tapping it.
  const focus=subject.value;
  const sight=V(focus.x,focus.y,focus.z).sub(ray.ray.origin).normalize();
  function visible(point){
   if(!point)return false;
   if(!focus.w)return true;
   const offset=point.clone().sub(focus),front=-offset.dot(sight);
   return front<.45||offset.addScaledVector(sight,front).length()>focus.w+front*.29+.725
  }
  const hits=box=>visible(ray.ray.intersectBox(box,V()));
  if(a.p.z< -13&&a.p.x< -24){
   for(const {root,h} of a.ranch.silos){
    if(root.visible&&hits(new T.Box3().setFromCenterAndSize(V(root.position.x-42,h/2,-34.8),V(4.62,h+3,4.62))))return 'silo'
   }
   if(hits(new T.Box3().setFromCenterAndSize(V(-43,.94,-30),V(6,2,2))))return 'silo'
  }
  if(a.p.z< -17&&hits(new T.Box3().setFromCenterAndSize(V(-6.53,.883,-34),V(3.19,1.86,2.58))))return 'compost';
  if(herdGroup.visible&&a.p.z< -17){
   let first=Infinity,found,near,margin=30;
   for(const [id,{rig,radius}] of Object.entries(a.ranch.animals)){
    const c=rig.root.position.clone();c.y+=radius*.961;
    const hit=ray.ray.intersectSphere(new T.Sphere(c,radius*1.082),V());
    if(hit&&hit.distanceTo(ray.ray.origin)<first){first=hit.distanceTo(ray.ray.origin);found=id}
    if(tap&&rig.root.visible&&c.distanceTo(a.camera.position)<32){
     const p=c.project(a.camera);
     const d=Math.hypot((1+p.x)*innerWidth/2-tap.clientX,(1-p.y)*innerHeight/2-tap.clientY);
     if(p.z>0&&p.z<1&&Math.abs(p.x)<1&&Math.abs(p.y)<1&&d<margin){margin=d;near=id}
    }
   }
   if(found)return found;
   for(const water of a.ranch.troughs)if(ray.ray.intersectsBox(new T.Box3().setFromCenterAndSize(water.position,V(1.37,1.87,3.28))))return 'trough'
   if(near)return near
  }
  // A steep sightline can pass above the entrance before it hits a tool.
  if(a.p.z< -13&&(hits(shedBounds)||ray.ray.intersectsBox(bayNumbers)))return 'shed';
  const wall=ray.ray.intersectPlane(new T.Plane(V(0,0,1),39.9),V());
  if(visible(wall)&&wall.y>=0&&a.p.z< -13){
   if(wall.x> -17.36&&wall.x< -4.72&&wall.y<9.9)return 'barn';
  }
 }
 return {ranch:buildRanch,animate,sync,limit,site,hit,stops,bay,sightline,scenery}
})();
