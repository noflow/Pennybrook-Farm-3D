'use strict';
// Cloudbell Ridge is built on the first hike. The two meadows and the
// bridge share their walking heights with the farmer and the goat kids.
const ridgeWorld=(()=>{
 const edge=3.6,top=1.65,rail=1.46;
 function floor(z){
  const s=clamp((edge-z)/(2*edge),0,1);
  return s*top-.35*Math.sin(pi*s)
 }
 const boards=[[-6.6,12.3],[6,9.2],[-5.6,5.2]];
 const kids=[[-7,-7],[7.3,-10.7],[-3.85,-15]];
 const names=['Pipkin','Mallow','Fig'];
 const colours=[0xfe6556,0x297dd7,0xffbb23];
 const den=[0,-15.5];
 const oak=0x905536,birch=0xe4ad65,iron=0x475562,gold=0xffbc38;
 function bell(g,x,y,z,s){
  const b=group(g,x,y,z);b.scale.setScalar(s);
  tube(b,gold,0,0,0,.19,.345,.51);
  oval(b,gold,0,.23,0,.38,.24,.38);
  ring(b,oak,0,.374,0,.107,.032);
  tube(b,0xffdb6c,0,-.25,0,.341,.424,.127);
  oval(b,0x714030,0,-.324,0,.182);
  return b
 }
 function timber(g,i){
  box(g,[0xdf9255,0xf8c870,0xe7a965][i],0,0,0,2.95,.135,.547);
  for(const s of [-1,1]){
   box(g,0x965929,s*1.174,.07,0,.12,.024,.52);
   for(const k of [-1,1])tube(g,iron,s*1.174,.088,k*.153,.044,.044,.036,7)
  }
  for(let j=0;j<3;j++)box(g,0xb66c41,.177*Math.sin(i+j),.068,j*.14-.144,.79+.36*Math.cos(j*3+i),.012,.022)
 }
 function bridge(scene,g){
  const missing=[],piles=[],rails=group(scene),pegs=group(scene);
  for(const s of [-1,1]){
   for(const z of [edge,-edge]){
    box(g,oak,s*rail,floor(z)-.5,z,.322,4.25,.322);
    for(const h of [.2,.38,1.2,1.31])box(g,birch,s*rail,floor(z)+h,z,.361,.08,.361);
    box(g,0xefb733,s*rail,floor(z)+1.67,z,.43,.13,.43);
    oval(g,0xffe482,s*rail,floor(z)+1.84,z,.255)
   }
   for(let i=0;i<12;i++){
    const z=edge-i*.6,u=z-.6;
    for(const y of [-.11,1.18]){
     const sag=t=>floor(t)+y-(y>0?.16*Math.sin(pi*(edge-t)/7.2):0);
     rod(y>0?rails:g,y>0?birch:oak,[s*rail,sag(z),z],[s*rail,sag(u),u],y>0?.056:.127)
    }
    if(i%2===1)rod(rails,0xb4773d,[s*rail,floor(z),z],[s*rail,floor(z)+1.095,z],.043)
   }
  }
  for(let i=0;i<12;i++){
   const z=edge-(i+.5)*.6,slot=[2,5,9].indexOf(i);
   const b=group(slot<0?g:scene,0,floor(z)-.055,z);
   b.rotation.x=Math.atan((floor(z-.3)-floor(z+.3))/.6);
   timber(b,i%3);
   if(slot>=0){
    missing.push(bake(b,false));
    for(const s of [-1,1])tube(pegs,gold,s*.982,floor(z)+.06,z,.107,.095,.122,7)
   }
  }
  for(const [i,[x,z]] of boards.entries()){
   const stack=group(scene,x,0,z);
   const piece=group(stack,0,.161,0);
   piece.rotation.y=[.319,-.29,.15][i];piece.scale.setScalar(.85);timber(piece,i);
   for(const s of [-1,1])box(stack,oak,s*.65,.065,0,.17,.128,.755);
   bake(stack,false);
   contact(stack,0,0,3.46,1.57,.031);piles.push(stack)
  }
  return {missing,piles,rails:bake(rails,false),pegs:bake(pegs,false)}
 }
 function peaks(g,rng){
  // Alternate rock faces and snow caps across two receding ridgelines.
  for(let i=0;i<22;i++){
   const a=(i-11)*.155,r=38+rng()*13;
   const p=group(g,r*Math.sin(a),-6,-r*Math.cos(a)-9);
   const h=14+rng()*15,w=7+rng()*7,ash=[0x7c90aa,0x8197ac,0x7596a0][i%3];
   p.rotation.y=a*1.7;p.scale.z=.86;
   tube(p,ash,0,h/2,0,.03*w,w,h,7);
   const d=.18+.18*rng();
   tube(p,0xf2f8ff,0,h*(1-d/2)+.08,0,.038*w,w*(d+.038),h*d,7);
   for(let j=0;j<6;j++){
    const ang=j*tau/7,k=h*(.78-d);
    gem(p,0x8296aa,w*.315*Math.sin(ang),k*.49,w*.315*Math.cos(ang),w*.61,k*1.21,w*.6)
   }
  }
  for(let i=0;i<15;i++){
   const x=i*5-35,z=-26-rng()*5;
   gem(g,i%2?0x669484:0x609388,x,-.46,z,11,10+rng()*12,10,1)
  }
 }
 function meadows(scene,g,rng){
  const ground=group(scene),green=0x91b957;
  for(const side of [-1,1]){
   const y=side<0?top:0,z=side*(edge+8.6);
   box(ground,0x7e7466,0,y-3.61,z,24,6.83,17.2);
   box(ground,green,0,y-.156,z,24,.31,17.2);
   // Extend the turf beneath the distant pines and land the side trees
   // on ledges. Keep the space directly behind the camera clear.
   if(side<0){
    box(ground,0x6f9c51,0,y-.271,-23.3,31,.446,6.94);
    for(const x of [-11,-8,-5,-3,3,5,8,11]){
     gem(g,0x567f43,x,y+.196,-20.98,3.8,1.79,2.95,1);
     gem(g,0x88a65a,x-.7,y+.29,-19.86,1.97,1.39,2.15,1)
    }
   }
   for(const sx of [-1,1]){
    box(ground,0x699354,14.72*sx,y-.31,z,6.02,.52,17.21);
    box(ground,0x736756,14.72*sx,y-2.37,z,6,4.21,17.19)
   }
   // Irregular cliff edges, with a lighter line of turf at the lip.
   for(let i=-12;i<=12;i++){
    const len=1.6+rng()*.9;
    gem(g,i%3?0x857768:0x756b60,i,y-2.46,side*3.96,len,4.39,1.3+rng()*.66,1);
    if(Math.abs(i)>2){
     gem(g,0x779748,i,y-.11,side*3.965,len,.43,1.04);
     for(let k=0;k<4;k++)gem(g,k%2?0x66843e:0x9db755,i+rng(),y-.12-rng()*.35,side*3.44,.2,.73,.28)
    }
   }
   for(let i=0;i<45;i++){
    const x=(rng()-.5)*20,zz=side*(4+rng()*13.1);
    oval(ground,i%3?0x98bb5a:0x84b054,x,y+.003+rng()*.006,zz,.63+rng()*2.18,.01,.31+rng()*.67)
   }
   for(let i=0;i<26;i++){
    const zz=side*(3.81+.54*i),x=side*.77*Math.sin(.339*i);
    oval(ground,i%2?0xd9ba7e:0xdaba7d,x,y+.017+.002*(i%4),zz,2.85+.27*rng(),.009,1.57,10);
    for(const v of [-1,1]){
     oval(g,0xc59968,x+v*(.9+rng()*.45),y+.032,zz,.142+rng()*.3,.047,.127);
     oval(g,0xf8d490,x+v*rng()*.83,y+.032,zz,.16,.033,.082)
    }
   }
   for(let i=0;i<44;i++){
    const x=(i%2?1:-1)*(12.71+rng()*2.68),zz=side*(4.01+rng()*15.77);
    const p=group(g,x,y,zz);
    if(i%4&&Math.abs(zz)>5.2)horizonPine(p,0,0,.61+rng()*.86,i+side);
    gem(p,0x74746d,0,.32,0,2.2,1.16+rng()*1.06,2.36,1);
    oval(p,0x53843c,0,.061,0,2.92,.14,2.52,7)
   }
   if(side<0)for(let i=-5;i<=5;i++){
    const x=i*2.76;
    if(Math.abs(i)>1)horizonPine(group(g,x,y-.11,-22.9-rng()*1.48),0,0,.69+rng()*.63,i)
   }
  }
  const flowers=group(scene);
  for(let i=0;i<356;i++){
   const x=(i%2?1:-1)*(1.7+rng()*8.6),z=(i%4>1?1:-1)*(3.84+rng()*13.76),y=floor(z);
   for(let j=-1;j<=1;j++)gem(flowers,j?0x548d37:0x75a737,x+j*.098,y+.109,z,.106,.28+.158*rng(),.148).rotation.z=-j*.43;
   if(i%5!==1){
    const col=[0xff7652,0xf9fdff,0xffc830,0x8074e8,0xffbfe0][i%5];
    for(let n=0;n<5;n++)gem(flowers,col,x+Math.cos(n*tau/5)*.096,y+.31,z+Math.sin(n*tau/5)*.096,.143,.149,.162);
    gem(flowers,0xffce43,x,y+.359,z,.125)
   }
  }
  bake(flowers,false);bake(ground,false);
  return flowers
 }
 function lookout(g){
  const shelter=group(g,0,top,-18.2);
  for(const s of [-1,1]){
   for(const z of [-.77,.77]){
    box(shelter,oak,s*1.89,1.56,z,.274,3.12,.28);
    for(const y of [.12,2.814])box(shelter,iron,s*1.89,y,z,.344,.22,.33)
   }
   const side=group(shelter,s*1.27,3.48,0);side.rotation.z=-s*.47;
   box(side,0x883b32,0,-.112,0,2.97,.147,2.96);
   for(let j=-3;j<=3;j++){
    box(side,j%2?0xe35837:0xe77248,0,.017,j*.387,2.89,.14,.381);
    box(side,0x983727,0,.094,j*.387-.164,2.89,.04,.034)
   }
   rod(shelter,birch,[0,4.1,1],[s*2.49,2.88,1],.14);
   box(shelter,oak,0,2.84,s*.77,4.64,.31,.25);
   rod(shelter,birch,[s*1.9,.27,1.34],[s*1.9,.27,.77],.082);
   rod(shelter,birch,[s*1.88,1.935,.806],[s*1.06,2.78,.806],.124);
   for(const k of [0,1,2,3]){
    const x=s*(1.9+1.33*k);
    box(shelter,oak,x,.61,1.34,.159,1.22,.169);
    if(k)for(const y of [.31,.955])box(shelter,birch,x-s*.65,y,1.35,1.31,.17,.086)
   }
  }
  tube(shelter,0xdb5033,0,4.16,0,.153,.153,3.19).rotation.x=pi/2;
  for(let i=0;i<5;i++)box(shelter,i%2?0x358778:0x22766b,0,.25+i*.5,-.79,3.68,.495,.106);
  for(let i=0;i<5;i++)box(shelter,0xb9512d,0,2.92+i*.213,-.73,4.47-.817*i,.231,.144);
  const b=group(g.parent,0,top+2.63,-17.32);
  rod(b,iron,[0,0,0],[0,-.44,0],.052);
  bell(b,0,-.77,0,1.34);return bake(b,false)
 }
 function brook(g,scene){
  const water=group(scene);
  box(g,0x208d9c,0,-2.26,0,86,.3,7.8);
  const foam=group(water),stream=group(scene);
  const rnd=brushSeed(7644);
  for(let i=0;i<173;i++){
   const x=rnd()*42-21,z=rnd()*6-3;
   oval(foam,i%6?0x78d9da:0xe6ffff,x,-2.072+rnd()*.011,z,.56+rnd()*.98,.012,.036+rnd()*.119)
  }
  for(const side of [-1,1]){
   for(let j=0;j<10;j++){
    gem(g,0x61675a,side*(3.59+rnd()*7),-2.05,(j%2?1:-1)*(1.37+rnd()*1.79),1.24,1.26,1.22)
   }
   for(let i=0;i<12;i++){
    gem(g,i%3?0x637276:0x818a86,side*(14+rnd()*3),1.69,(i-6)*1.16,5.44,10+rnd()*5,4.33,1)
   }
   for(let i=-6;i<=6;i++){
    const x=side*(11.54+rnd()*.4),z=i*.32;
    box(g,i%3?0xc8f8ff:0x6dc9dc,x,1.844,z,.523,8,.46);
    for(let j=0;j<5;j++)oval(stream,0xedfbff,x-side*.236,-1.273+1.493*j+rnd()*.36,z,.144,.82,.137,7);
    for(let j=0;j<3;j++)gem(g,j?0xb4ecf1:0xf4ffff,x-rnd()*side,-1.83,z,.93,.61,.87)
   }
  }
  bake(foam,false);bake(stream,false);
  return {water,stream}
 }
 function build(){
  const {scene,cam}=valleyWorks.world();
  const rng=brushSeed(16242),g=group(scene);
  scene.background.set(0x9cdeff);scene.fog=new T.Fog(0xbfdef6,19,62);
  peaks(g,rng);const flowers=meadows(scene,g,rng);
  const falls=brook(g,scene),tower=lookout(g);
  const crossing=bridge(scene,g);
  contact(scene,0,-18.12,6.36,4.71,top+.043);
  for(const [i,[x,z]] of boards.entries()){
   const stump=group(g,x+(x<0?-1.57:1.64),0,z-.86);stump.rotation.y=i;
   contact(scene,stump.position.x,stump.position.z,2.5,1.9,.031);
   tube(stump,oak,0,.41,0,.516,.63,.82,9);
   tube(stump,birch,0,.827,0,.47,.47,.042,9);
   for(const r of [.256,.354])ring(stump,0xad6c39,0,.85,0,r,.019).rotation.x=pi/2;
   box(stump,0x4a5964,0,.998,0,.461,.387,.16,.32);
   box(stump,0xad623e,.196,1.28,0,.13,1.11,.121,-.65)
  }
  for(const [i,[x,z]] of kids.entries()){
   const shade=group(g,x+(i===1?1.12:-1.31),top,z-1.11);
   for(let j=0;j<4;j++){
    gem(shade,[0x7d8b93,0x749a3a,0x598640,0x7a705f][j],.53*Math.cos(j*2),j*.116,.5*Math.sin(j*2),1.4,1.13,.99,1)
   }
  }
  bake(g,false);
  const herd=kids.map(([x,z],i)=>{
   const rig=herdArt.make('goat',scene);rig.root.scale.setScalar(.81);
   const neck=group(rig.body,0,.998,.476);
   tube(neck,colours[i],0,0,0,.35,.38,.181);
   bell(neck,0,-.122,.378,.43);
   bake(neck,false);
   const shade=contact(scene,x,z,1.65,1.31,top+.033);
   return {rig,shade,phase:0}
  });
  const ringMark=group(scene);
  for(const r of [.86,.965])ring(ringMark,r<.9?0xffef88:0xfefdf1,0,0,0,r,.042).rotation.x=pi/2;
  bake(ringMark,false);
  const sparkle=group(scene);
  for(let i=0;i<4;i++)gem(sparkle,i%2?0xffdc3e:0xfffbbe,0,0,0,.25,.966,.25).rotation.z=i*pi/4;
  bake(sparkle,false);
  const sunbeams=Array.from({length:15},(_,i)=>{
   const ray=group(scene);
   for(let j=0;j<3;j++)gem(ray,[0xffca34,0xff6c61,0x60dcda][(i+j)%3],0,j*.139,0,.081,.19,.06).rotation.z=j;
   return bake(ray,false)
  });
  const scope=group(scene,3.18,top,-15.58);
  for(let j=0;j<3;j++){
   rod(scope,oak,[.54*Math.sin(j*tau/3),.02,.54*Math.cos(j*tau/3)],[0,1.34,0],.062)
  }
  const barrel=group(scope,0,1.48,0);barrel.rotation.set(-.89,.1,-.29);
  tube(barrel,0x1b496a,0,0,0,.182,.116,1.32,12);
  for(const y of [-.6,-.23,.35,.61])tube(barrel,gold,0,y,0,.195+.04*y,.195+.04*y,.077);
  tube(barrel,0x90e9fb,0,.68,0,.161,.152,.05);
  tube(barrel,iron,0,-.74,0,.089,.089,.19);bake(scope,false);
  const crown=group(scene,0,top+4.73,-17.91);
  rod(crown,oak,[0,-.74,0],[0,0,0],.068);
  for(let j=0;j<5;j++){
   const petal=group(crown);petal.rotation.z=j*tau/5;
   tube(petal,0xffc935,0,.258,0,.02,.216,.58,5)
  }
  oval(crown,0xffed95,0,0,.09,.378);bake(crown,false);
  return {scene,cam,flowers,...falls,...crossing,herd,ringMark,sparkle,tower,sunbeams,scope,crown}
 }
 let cache;
 function valley(){return cache??=build()}
 return {valley,edge,rail,floor,top,boards,kids,names,den}
})();
