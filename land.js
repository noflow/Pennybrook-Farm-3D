'use strict';
// The bridge and town keep their world coordinates. Set the homestead west of the river.
const farmX=-5.4,homeSite={x:farmX-4.9,z:-8.72},barnSite={x:farmX+4.04,z:-9.89};
const timber=0x895036,honey=0xd18a45,cream=0xffedbe,white=0xfff8db,ink=0x412e32,stone=0x8a8b80;
const windThings=[],motes=[];
const waterMat=new T.MeshPhongMaterial({color:0x86d9ef,shininess:55,specular:0x84efff,side:T.DoubleSide});
// Each spoke follows one ridge from the foot to an off-centre summit.
// Keep 80 triangles per hill and the original footprint and world seed.
function ridgeline(index,alpine){
 const r=brushSeed(1283+index*911+alpine*491),points=[],indices=[],spokes=16;
 const lean=(r()-.5)*.35,peak=alpine?.58+.134*r():.437+.093*r();
 for(let i=0;i<spokes;i++){
  const a=tau*(i+r()*.32)/spokes,spur=(i%2?.87:1.08)*(.94+r()*.14);
  for(let j=0;j<3;j++){
   const radius=(alpine?[.574,.32,.143]:[.549,.418,.246])[j]*spur;
   const h=j===0?-.079:peak*(j===1?.242:.621)+(.092+r()*.088)*(r()-.5);
   points.push(radius*Math.cos(a)+lean*h/peak,h,radius*Math.sin(a)+h*.14);
   const k=3*i+j,next=3*((i+1)%spokes)+j;
   if(j<2)indices.push(k,k+1,next,next,k+1,next+1);
   else indices.push(k,spokes*3,next)
  }
 }
 points.push(lean,peak,peak*.14);
 return geometry(points,indices)
}
function terrain(){
 const pos=[],rgb=[],indices=[],steps=130,cols=267;
 for(let zi=0;zi<=steps;zi++)for(let xi=-22;xi<=cols;xi++){
  let x=(xi-58)*.7-58.8,z=zi*.7-49.7;
  const idx=zi*(cols+23)+xi+22;
  const y=Math.min(1,Math.max(0,Math.max(-x-107.6,x-73,-z-40,x> -54&&x<6?0:z-33)/9))*(1.4+Math.sin(x*.4)*.8+Math.sin(z*.36));
  pos.push(x,y+uplands.height(x,z)+shallows.hollow(x,z),z);
  const c=new T.Color(0x5eac6a).lerp(new T.Color(0xa2d15f),clamp(.5+.21*Math.sin(x*1.2+z*.75)+.12*Math.sin(z*2.4)+(xi>=58&&xi<=214?between(-.18,.19):.17*Math.sin(71*x+33*z)),0,1));
  if(Math.hypot(x-farmX,z)<10)c.lerp(new T.Color(0xbed770),.25);
  rgb.push(c.r,c.g,c.b);
  if(xi> -22&&zi)indices.push(idx-cols-24,idx-1,idx,idx-cols-24,idx,idx-cols-23)
 }
 districts.groundTiles(pos,indices,rgb,lawn);
 for(let band=0;band<2;band++)for(let i=0;i<34;i++){
  let a=i*tau/34,r=(band?between(45,56):between(30,40))+Math.max(0,Math.cos(a))*22+Math.max(0,-Math.cos(a))*15,h=band?between(9,21):between(5,12);
  const m=shape(backHills,ridgeline(i,band),band?pick([0x779fc0,0x6f9cb3,0x668eae]):pick([0x78ae6a,0x85bd77,0x67a774]),(r+22+Math.max(0,Math.cos(a))*17)*Math.cos(a)-4,-.85,(r+22)*Math.sin(a),between(18,28),h*1.65,between(18,26));
  if(m.position.x< -34)m.position.x-=65.6;
  if(m.position.x>45)m.position.x+=19.8;
  // Keep the southern mountain silhouettes outside the navigable sound.
  if(m.position.z>49&&m.position.x> -79&&m.position.x<43)m.position.x=m.position.x< -17?-82-Math.abs(m.position.x)*.27:46+Math.abs(m.position.x)*.24;
  else if(m.position.z>42&&m.position.x> -43&&m.position.x<11)m.position.x+=m.position.x< -17?-47:46;
  m.rotation.y=rnd()*tau;
 }
 bake(backHills,false,backdrop);
 // Consume the old cloud puffs' samples without building 17 separate meshes.
 // Woods, gather spots and stars retain their original positions.
 for(let i=0;i<17*17;i++)rnd();
 const st=[];
 for(let i=0;i<320;i++){const a=rnd()*tau,h=rnd()*1.55;st.push(Math.cos(h)*Math.cos(a)*72,Math.sin(h)*72,Math.cos(h)*Math.sin(a)*72)}
 const stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(st,3)),new T.PointsMaterial({size:.17,color:0xfff3c8,transparent:true,opacity:0,fog:false}));
 scene.add(stars);return stars
}
// Retain the original centre lines so the travel map matches the built trails.
const valleyRoads=[];
// Keep future paths and fences out of the permanent terrain mesh. Draw them
// in the original order so the seeded woods and gathering nodes stay put.
const farmLayers=[];
function stageGround(ready,draw){
 const start=staticLayer.children.length,road=valleyRoads.length,first=blockers.length;
 draw();
 const layer=group(scene);
 for(const part of staticLayer.children.slice(start))layer.add(part);
 rainfall.bakeLane(layer,false);uplands.drape(layer,.018);
 farmLayers.push({layer,ready});
 for(const r of valleyRoads.slice(road))r.ready=ready;
 for(const b of blockers.slice(first))b.ready=ready
}
function trail(points,width,y=.01){
 valleyRoads.push({points,width});
 const curve=new T.CatmullRomCurve3(points.map(p=>V(p[0],0,p[1]))),len=Math.ceil(curve.getLength()*2.4);
 const arr=[],ix=[],rgb=[],lane=[];
 const edge=new T.Color(0x98734b),dust=new T.Color(0xd4a472),sand=new T.Color(0xe3b883);
 // A warm worn centre grades into two darker, irregular verges. Keep
 // the old random samples and the same centreline for saves and routing.
 const grain=brushSeed(len*117+valleyRoads.length),verge=brushSeed(len*827),rut=new T.Color(0xb48558);
 const shades=[edge,dust,sand,rut,sand,dust,sand,rut,sand,dust,edge];
 for(let i=0;i<=len;i++){
  const p=curve.getPointAt(i/len),t=curve.getTangentAt(i/len);
  const widths=[];
  for(const s of [-1,1]){
   const w=(width*.5+between(-.084,.084)+.046*Math.sin(i*.99+s*1.6))*s;
   widths.push(w);
   if(rnd()<.37)oval(staticLayer,pick([0xcf914f,0xe4ab6a,0xffde94]),p.x-t.z*w*.89,y+.007,p.z+t.x*w*.89,.16,.018,.11,6)
  }
  const row=[widths[0]-.039,widths[0]*.89,widths[0]*.66,widths[0]*.55,widths[0]*.39,0,widths[1]*.39,widths[1]*.55,widths[1]*.66,widths[1]*.89,widths[1]+.039];
  if(i>2&&i<len-3&&verge()<.23){
   const offset=(width*.5+.132+.16*verge())*(i%2?1:-1),x=p.x-t.z*offset,z=p.z+t.x*offset;
   for(let k=-1;k<=1;k++)gem(staticLayer,k?0x86b949:0x508d32,x+k*.071,.132,z,.073,.29,.097).rotation.z=-k*.51;
   if(verge()<.57){
    const c=verge()<.42?0xffbc31:0xfff2cf;
    for(let j=0;j<5;j++)gem(staticLayer,c,x+.048*Math.cos(j*tau/5),.265,z+.048*Math.sin(j*tau/5),.081,.068,.083);
    gem(staticLayer,0xff952e,x,.287,z,.069)
   }else oval(staticLayer,0xcbaf83,x+.116,.065,z,.234,.164,.182,6)
  }
  for(let j=0;j<row.length;j++){
   const u=row[j],k=arr.length/3,n=row.length;
   arr.push(p.x-t.z*u,y,p.z+t.x*u);lane.push(2+u/(width*.5));
   const pigment=shades[j],light=.927+.114*grain()+.041*Math.cos(i*.94+j*.13);
   rgb.push(pigment.r*light,pigment.g*light,pigment.b*light);
   if(i&&j)ix.push(k-n-1,k-n,k-1,k-n,k,k-1)
  }
  if(grain()<.48){
   const side=grain()<.5?1:-1;
   const w=side*width*(.253+.145*grain());
   for(let n=0;n<3;n++){
    const size=.023+grain()*.057;
    oval(staticLayer,n===0?0xffe2a2:0xdca05f,p.x-t.z*w+(grain()-.5)*.21,y+.004,p.z+t.x*w+(grain()-.5)*.245,size*1.56,.012,size)
   }
  }
 }
 const groundStrip=shape(staticLayer,geometry(arr,ix,rgb),0xe5b77e,0,0,0);
 groundStrip.userData.centre=curve.getPoint(.5);groundStrip.userData.lane=lane;
 for(const i of [0,1]){
  let v=curve.getPoint(i);tube(staticLayer,0xe5b77e,v.x,y-.01,v.z,width*.5,width*.5,.02,16)
 }
}
function fence(a,b,panels,color=0xfce0a1,solidFence=false){
 const dx=(b[0]-a[0])/panels,dz=(b[1]-a[1])/panels;
 for(let i=0;i<=panels;i++){
  const x=a[0]+dx*i,z=a[1]+dz*i;
  box(staticLayer,color,x,.48,z,.18,.98,.18);tube(staticLayer,color,x,1.015,z,.05,.13,.12,4).rotation.y=pi/4;
  for(let h of [.34,.74])if(i<panels)box(staticLayer,color,x+dx/2,h,z+dz/2,Math.abs(dx)+.09,.15,Math.abs(dz)+.09);
  if(i<panels)oval(staticLayer,timber,x,.74,z+.096,.055,.05,.02,6)
 }
 if(solidFence)block((a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(dx*panels)+.12,Math.abs(dz*panels)+.12);
 if(solidFence)blockers.at(-1).low=true
}
function stream(){
 const strip=(w,y,color,parent)=>{
  let pts=[],idx=[];
  for(let i=0;i<=177;i++){
   const z=i*.5-48;
   for(let s of [-1,1])pts.push(riverX(z)+s*(w+.06*Math.sin(z*2.6)),y,z);
   let k=i*2;if(i)idx.push(k-2,k,k-1,k,k+1,k-1)
  }
  return shape(parent,geometry(pts,idx),color,0,0,0)
 };
 const gravel=group(scene);shallows.bed(gravel,false);bake(gravel,false);
 const water=strip(1.72,.031,waterMat,scene);
 for(let i=0;i<205*5;i++)rnd(); // Ripple discs once took five samples each.
 for(let i=0;i<146;i++){
  let z=between(-38,31),s=rnd()<.5?-1:1,x=riverX(z)+s*between(1.64,2);
  if(Math.abs(z-bridgeZ)<1.55||Math.abs(z-2.2)<1.25)continue;
  let w=between(.25,.75);
  gem(staticLayer,pick([0xaba58b,0x9d907c,0x877e75,0xc2bd9f]),x,.01,z,w,w*.75,w*.78);
  if(i%3===0){
   for(let j=-1;j<2;j++){
    const h=between(.45,.8);rod(staticLayer,0x638c34,[x,.03,z],[x+j*.17,h,z+.02],.021,4);
    oval(staticLayer,0x9a532b,x+j*.17,h,z,.096,.24,.097,6)
   }
  }
  if(i%5===0){
   const q=x-s*.69;
   tube(staticLayer,0x499643,q,.064,z,.28,.26,.034,10);
   for(let j=0;j<5;j++)oval(staticLayer,0xffb4d5,q+.085*Math.cos(j*tau/5),.155,z+.085*Math.sin(j*tau/5),.105,.17,.11,6)
  }
 }
 const bx=riverX(bridgeZ),timbers=group(scene);
 for(let i=-8;i<=8;i++){
  const x=bx+.291*i,h=.097+.23*Math.cos(i*pi/16);
  box(timbers,i%2?honey:0xeaaf67,x,h-.072,bridgeZ,.284,.12,2.54);
  if(i%4===0)for(const s of [-1,1]){
   const z=bridgeZ+s*1.18;
   box(timbers,timber,x,h+.43,z,.15,1,.15);box(timbers,0xfed78b,x,h+.987,z,.19,.135,.19);
   if(i<8)rod(timbers,0xb76636,[x,h+.74,z],[x+1.164,.837+.23*Math.cos((i+4)*pi/16),z],.077)
  }
 }
 const x=riverX(2.2)-1.52;
 for(let i=-3;i<=3;i++)box(timbers,i%2?0xcf8649:0xe4a860,x,.082,2.2+i*.265,2.27,.15,.254);
 for(let s of [-1,1]){
  tube(timbers,timber,x+.95,.25,2.2+s*.85,.106,.11,.6,9);
  tube(timbers,cream,x+.95,.506,2.2+s*.85,.12,.12,.06)
 }
 spot('water',x+.735,2.2,1.22,.85);
 bake(timbers);
 return {water,bridge:timbers.children[0]}
}
function bridgeHeight(x,z){
 if(Math.abs(z-bridgeZ)<1.27&&Math.abs(x-riverX(bridgeZ))<2.49)return .097+.23*Math.cos((x-riverX(bridgeZ))*pi/4.66);
 if(Math.abs(x-(riverX(2.2)-1.52))<1.16&&Math.abs(z-2.2)<.94)return .16;
 return 0
}
// A scalloped skirt and interleaved boughs break up the silhouettes in
// the distance. Each tree shares this small mesh until its district bakes.
function horizonPine(parent,x,z,scale,seed,trunk=true){
 const g=group(parent,x,0,z);
 g.rotation.y=seed*2.4;g.scale.setScalar(scale);
 if(trunk)tube(g,0x86503a,0,.72,0,.15,.29,1.46,7);
 else{g.position.y=.593;g.scale.y*=.85}
 const crown=geo('spruce-edge',()=>{
  const ps=[],rgb=[],ix=[];
  for(let i=0;i<4;i++){
   const w=1.82-i*.297,y=.68+i*1.12;
   const color=new T.Color([0x28654c,0x347854,0x46965c,0x71b45d][i]);
   const point=(u,h,v,light)=>{
    ps.push(u,y+h,v);rgb.push(color.r*light,color.g*light,color.b*light)
   };
   for(let j=0;j<10;j++){
    const n=ps.length/3;
    // Each facet ends in a drooping tip, with a darker folded underside.
    const mid=tau*j/10+i*.73,r=(.97+.07*Math.cos(j*3.1+i))*w;
    point(0,2.42,0,1.25);
    for(const k of [-1,1])point(.73*w*Math.cos(mid+k*pi/10),.48,.73*w*Math.sin(mid+k*pi/10),.93);
    point(r*Math.cos(mid),.12*Math.cos(j*5),r*Math.sin(mid),.76);
    point(.708*w*Math.cos(mid),.765,.708*w*Math.sin(mid),1.09);
    ix.push(n,n+4,n+1,n,n+2,n+4,n+4,n+3,n+1,n+4,n+2,n+3)
   }
  }
  return geometry(ps,ix,rgb)
 });
 shape(g,crown,solid,0,0,0);
 return g
}
function tree(x,z,s,pine=false,details=true){
 const species=details?groves.species(x,z,pine):0;
 let p=group(details?scene:farLayer,x,0,z);p.scale.setScalar(s);p.rotation.y=rnd()*tau;
 if(!details&&pine){horizonPine(p,0,0,.785,x+z);return}
 tube(p,0x825033,0,1.07,0,.152,.276,2.22,8);
 if(pine){
  horizonPine(p,0,0,.796,x+z,false);
 }else{
  const c=pick([[0x528d34,0x75ad30,0x99c638],[0x448938,0x65a738,0x95c941],[0x308455,0x4f9c44,0x82bb43]]);
  for(let i=0;i<5;i++){
   let a=i*tau/5,dx=.81*Math.cos(a),dz=.81*Math.sin(a);
   if(details)rod(p,0x865130,[0,1.26,0],[dx,2.29,dz],.112,6,.075);
   gem(p,c[i%2],dx,2.54+between(-.25,.25),dz,1.88,1.89,1.88,details?1:0)
  }
  gem(p,c[1],0,3.37,0,2.64,2.16,2.53,1);
  gem(p,c[2],-.27,3.94,.19,1.91,1.44,1.98,1);
  if(details)for(let j=0;j<12;j++){
   let a=j*tau/12;
   const shade=pick([0xff4733,0xef3022,0xff6d2c]),h=between(2.23,3.12);
   if(species===1)apple(p,shade,Math.cos(a)*1.736,h,Math.sin(a)*1.736)
  }
 }
 if(details){
  dressTree(p,pine);
  if(pine){
   // Lift the skirt above the chopping line without stretching the trunk.
   for(const branch of p.children.slice(1))if(branch.position.y>.45){
    branch.position.y=1.06+.85*(branch.position.y-.55);branch.scale.y*=.85
   }
  }
  groves.detail(p,species);
  registerTimber(groves.finish(p,species),x,z,s,!!pine)
 }
}
function blooms(p,x,y,z,size,color){
 const a=rnd()*tau,h=size*1.4;
 rod(p,0x437b32,[x,y,z],[x,y+h,z],.019,4);
 for(let j=0;j<5;j++){
  const t=a+tau*j/5;
  gem(p,color,x+Math.cos(t)*size*.41,y+h+Math.sin(t)*size*.28,z+Math.sin(t)*size*.32,size*.56,size*.5,size*.57)
 }
 gem(p,0xffb92e,x,y+h+.025,z+.02,size*.4)
}
// Tufts along trails and pasture edges. Use independent random streams
// so the positions and keys of harvestable trees stay stable in all saves.
function grassFringe(){
 const r=brushSeed(4812),ps=[],rgb=[],idx=[];
 // Keep trail intersections and entrances clear of the neighbouring verge.
 const roads=valleyRoads.map(({points,width})=>{
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>V(x,0,z)));
  return {curve,width,centers:curve.getSpacedPoints(Math.ceil(curve.getLength()*3))}
 });
 function clump(x,z,h){
  const count=3+(r()*4|0);
  const angle=r()*tau,base=new T.Color(r()<.55?0x46864b:0x629e42),tip=new T.Color(r()<.73?0xbad752:0x94ca56);
  for(let j=0;j<count;j++){
   const a=angle+j*2.4,w=h*(.065+r()*.119),dx=Math.cos(a),dz=Math.sin(a);
   const u=x+h*(r()-.5)*1.64,v=z+h*(r()-.5)*1.49,t=h*(.6+r()*.61),l=h*(.25+r()*.43),k=ps.length/3;
   ps.push(u-w*dx,.006,v-w*dz,u+w*dx,.006,v+w*dz,u+l*dz,t,v-l*dx);
   rgb.push(...base.toArray(),...base.toArray(),...tip.toArray());
   idx.push(k,k+1,k+2)
  }
 }
 for(const {curve,width} of roads){
  const total=Math.ceil(curve.getLength()*3.65);
  for(let i=0;i<total;i++){
   const t=(i+r())/total,p=curve.getPoint(t),axis=curve.getTangent(t);
   if(p.x>19||p.x< -39||p.z>22||p.z< -21)continue;
   for(const s of [-1,1]){
    if(r()<.26)continue;
    const offset=s*(width*.5+.042+r()*.271);
    const x=p.x-axis.z*offset,z=p.z+axis.x*offset;
    if(Math.abs(x-riverX(z))<1.88||fields.some(f=>Math.abs(f.x-x)<2.26&&Math.abs(f.z-z)<1.49))continue;
    if(roads.some(road=>road.curve!==curve&&road.centers.some(q=>(x-q.x)**2+(z-q.z)**2<(road.width*.54)**2)))continue;
    clump(x,z,.064+r()*.116)
   }
  }
 }
 for(let i=0;i<1540;i++){
  const x=r()*34-19,z=r()*26-13;
  if(reservedLane(x,z)||Math.abs(x-riverX(z))<2||Math.abs(x+5.3)<1.22||Math.abs(z-2.27)<1.15||Math.abs(z+4.45)<1.72||Math.abs(z+3.95)<1.55&&x>0||x< -6&&z<6.9)continue;
  if(r()<.38+.34*Math.sin(x*3+z*2))clump(x,z,.092+r()*.138)
 }
 const blades=paintMaterial(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),'grass');
 const mesh=geometry(ps,idx,rgb);
 const lengths=new Float32Array(ps.length/3);
 for(let i=0;i<lengths.length;i++)lengths[i]=ps[i*3+1];
 mesh.setAttribute('blade',new T.BufferAttribute(lengths,1));
 shape(scene,mesh,blades,0,0,0);
 sward.plant(blades)
}
// A low flowering verge frames the lawn without limiting the space for yard designs.
function meadowVerge(){
 const r=brushSeed(48831);
 for(const [x,z,angle,n] of [[-3.8,1.14,.3,12],[-3.96,-3.35,-.57,14],[4.73,-2.49,.44,11],[4.22,.99,-.43,14]]){
  for(let i=0;i<n;i++){
   const t=i/n-.5,u=x+Math.cos(angle)*t*1.33+(r()-.5)*.26,v=z+Math.sin(angle)*t*1.33+(r()-.5)*.38;
   const height=.073+.17*r();
   for(let j=-1;j<2;j++){
    gem(plants,[0x438c48,0x67aa32,0x96bf4c][j+1],u+j*.043,height*.4,v,.067,height,.089).rotation.z=-j*.57
   }
   if(i%2)continue;
   const c=[0xfffaf0,0xffbf23,0xc0a8ff,0xfff4b6][i/2%4];
   for(let j=0;j<5;j++)gem(plants,c,u+.054*Math.cos(j*tau/5),height+.031*Math.sin(j*tau/5),v+.037*Math.sin(j*tau/5),.086,.063,.079);
   gem(plants,0xe6861b,u,height+.018,v+.017,.06)
  }
 }
}
function meadow(){
 for(let i=0;i<3850;i++){
  const x=between(-51,19),z=between(-39,32);
  if(reservedLane(x,z))continue;
  if(isMeadowPath(x,z)||Math.abs(x-riverX(z))<2||Math.abs(x-farmX)<1.06||x>-10.61&&x< -5.52&&z>-.5&&z<4||Math.abs(z-2.2)<1&&x>farmX||x<0&&Math.abs(z+5.32)<1.81||x>0&&Math.abs(z+4.18)<1.4||x<farmX&&x>-12&&Math.abs(z-4.97)<.84)continue;
  const s=between(.07,.23);
  if(i%2)oval(plants,pick([0x84bf56,0xa8d755,0x67aa53,0xafdb62]),x,.007,z,s*2.52,.01,s,6);
  else for(let j=-1;j<2;j++)gem(plants,pick([0x499f39,0x64af39,0x97c83f,0xc2ea58]),x+j*s*.36,.035,z,s*.34,s*1.12,s*.32).rotation.z=-j*.45;
  if(i%23===0)blooms(plants,x,0,z,between(.115,.21),pick([0xffffff,0xffb436,0xff8463,0xff92c8]))
 }
  for(let i=0;i<132;i++){
   const x=between(-55,40),z=pick([-41.6,34.7])+between(-1.4,1.4);
   tree(z>32&&x> -53&&x<3?(x< -18?-55:6)+Math.sin(x)*1.62:x,z,between(1.14,2.09),i%4!==0,false);
   if(i%3===0)tree(between(-112.6,-109.6),between(-41,34),between(1.15,2.1),true,false)
  }
  for(let i=0;i<54;i++){
   let x=between(13,39),z=i%2?between(-28,-17):between(11,24);
   // Keep the scenery behind the new farms. Preserve the random sequence
   // so trees in existing woodland saves stay in their original positions.
   if(x>17||z< -15||z>15)tree(x,z<0?-42.3+(z+22)*.38:35.6+(z-18)*.39,between(.96,1.72),i%3!==0,false)
  }
  for(const [x,z,s,pine] of [[-15.96,-9,1.24],[-31.9,8.8,1.31,1],[2.37,-16.76,1.32,1],[6.9,8.09,1.27,1],[14.5,-8,1.49,1],[15,4.3,1.14],[14.3,8.6,1.22,1]])tree(x,z,s,pine);
  wildTrails();
  farmRoads();
  westernLandscape();grassFringe();meadowVerge();
 bake(farLayer,false,backdrop,1);bake(plants,false,foliage,1.45);
 uplands.drape(farLayer);uplands.drape(plants)
}
function landscape(){
 trail([[-5,21],[-5.34,6.8],[-5.15,3.3],[-5.34,-3.68],[-7.16,-5.62],[-10.35,-5.8]],1.7);
 trail([[-5.32,-3.37],[-3.74,-4.94],[-1.42,-5.12],[3.2,-4.42],[7.25,-3.87],[9.2,-3.9]],1.8,.013);
 stageGround(()=>chapter()>=4,()=>trail([[-1.38,-5.12],[-1.34,-6.98]],1.61,.016));
 trail([[-5.2,2.45],[-2.49,2.37],[3.44,2.36],[6.1,2.15],[9,2.17]],1.39,.012);
 stageGround(()=>growing.hasOrchard()||openBeds()>=18,()=>{
  trail([[-5.23,5.87],[-10.93,5.94],[-17.42,6.14]],1.406,.014)
 });
 stageGround(()=>growing.hasOrchard(),()=>{
  trail([[-5.22,1.06],[-11.46,1.06],[-18,1.06],[-25.09,1.06],[-30.94,1.06]],1.224,.015)
 });
 stageGround(()=>growing.hasOrchard()||openBeds()>=12,()=>{
  trail([[-11.46,-3.14],[-11.46,1.13],[-11.46,5.85]],.915,.018)
 });
 stageGround(()=>growing.hasOrchard()||openBeds()>=18,()=>{
  trail([[-17.435,6.16],[-17.435,1.15],[-17.435,-5.39]],1.054,.019)
 });
 stageGround(()=>growing.hasOrchard(),()=>{
  for(const x of [-23.2,-27.02])trail([[x,-5.92],[x,1.18],[x,5.06]],.884,.017);
  orchardFences()
 });
 trail([[11.98,-3.9],[14,-3.84],[17.9,-3.9],[21,-3.9]],2.06);
  fence([17,-19],[17,-5.65],8,honey);
  fence([17,-2.15],[17,11],8,honey);
  for(const z of [-19,11]){
   fence([17,z],[24.25,z],5,honey);
   if(z<0)fence([27.75,z],[46,z],11,honey);
   else{
    fence([27.75,z],[41.21,z],8,honey);
    fence([44.03,z],[46,z],1,honey)
   }
  }
  fence([46,-19],[46,-5.65],8,honey,true);
  fence([46,-2.15],[46,11],8,honey,true);
  districts.roads();

 // The former garden border used five samples per flower. Keep woodland saves stable.
 for(let i=0;i<75;i++)rnd();
 const stars=terrain(),flow=stream();meadow();
 return {stars,flow}
}
