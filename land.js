'use strict';
// The bridge and town keep their world coordinates. Set the homestead west of the river.
const farmX=-5.4,homeSite={x:farmX-4.9,z:-8.72},barnSite={x:farmX+4.04,z:-9.89};
const timber=0x895036,honey=0xd18a45,cream=0xffedbe,white=0xfff8db,ink=0x412e32,stone=0x8a8b80;
const windThings=[],motes=[],clouds=[];
const waterMat=new T.MeshPhongMaterial({color:0x86d9ef,shininess:55,specular:0x84efff,side:T.DoubleSide});
function terrain(){
 const pos=[],rgb=[],indices=[],steps=96,cols=139;
 for(let zi=0;zi<=steps;zi++)for(let xi=0;xi<=cols;xi++){
  let x=xi*.7-33.6,z=zi*.7-33.6;
  const idx=zi*(cols+1)+xi;
  const y=Math.min(1,Math.max(0,Math.max(Math.max(-x-34,x-38),Math.abs(z)-17)/9))*(1.4+Math.sin(x*.4)*.8+Math.sin(z*.36));
  pos.push(x,y,z);
  const c=new T.Color(0x68bf70).lerp(new T.Color(0xaddf64),clamp(.5+.21*Math.sin(x*1.2+z*.75)+.12*Math.sin(z*2.4)+between(-.18,.19),0,1));
  if(Math.hypot(x-farmX,z)<10)c.lerp(new T.Color(0xc4e76e),.25);
  rgb.push(c.r,c.g,c.b);
  if(xi&&zi)indices.push(idx-cols-2,idx-1,idx,idx-cols-2,idx,idx-cols-1)
 }
 shape(scene,geometry(pos,indices,rgb),lawn,0,0,0);
 for(let band=0;band<2;band++)for(let i=0;i<34;i++){
  let a=i*tau/34,r=(band?between(45,56):between(30,40))+Math.max(0,Math.cos(a))*22+Math.max(0,-Math.cos(a))*15,h=band?between(9,21):between(5,12);
  const m=gem(backHills,band?pick([0x779fc0,0x6f9cb3,0x668eae]):pick([0x78ae6a,0x85bd77,0x67a774]),r*Math.cos(a),-.85,r*Math.sin(a),between(18,28),h*1.65,between(18,26),1);
  m.rotation.y=rnd()*tau
 }
 bake(backHills,false,foliage);
 for(let i=0;i<17;i++){
  let a=i*tau/17,c=group(scene,Math.cos(a)*43,between(8,16),Math.sin(a)*43);
  for(let j=-2;j<3;j++)oval(c,0xfffdf1,j*2,.6*(2-Math.abs(j)),between(-1,1),between(3.6,6.5),between(2,4),4,8);
  c.rotation.y=-a;c.scale.setScalar(between(.6,1.35));clouds.push(bake(c,false))
 }
 const st=[];
 for(let i=0;i<320;i++){const a=rnd()*tau,h=rnd()*1.55;st.push(Math.cos(h)*Math.cos(a)*72,Math.sin(h)*72,Math.cos(h)*Math.sin(a)*72)}
 const stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(st,3)),new T.PointsMaterial({size:.17,color:0xfff3c8,transparent:true,opacity:0,fog:false}));
 scene.add(stars);return stars
}
function trail(points,width,y=.01){
 const curve=new T.CatmullRomCurve3(points.map(p=>V(p[0],0,p[1]))),len=Math.ceil(curve.getLength()*2.4);
 let last;
 const arr=[],ix=[];
 for(let i=0;i<=len;i++){
  const p=curve.getPointAt(i/len),t=curve.getTangentAt(i/len);
  for(const s of [-1,1]){
   const w=(width*.5+between(-.07,.07))*s;
   arr.push(p.x-t.z*w,y,p.z+t.x*w);
   if(rnd()<.37)oval(staticLayer,pick([0xcf914f,0xe4ab6a,0xffde94]),p.x-t.z*w*.89,y+.007,p.z+t.x*w*.89,.16,.018,.11,6)
  }
  if(i){const k=i*2;ix.push(k-2,k-1,k,k,k-1,k+1)}
 }
 const g=geometry(arr,ix);g.computeBoundingBox();
 if(g.attributes.normal.getY(1)<0){for(let i=0;i<ix.length;i+=3){const p=ix[i];ix[i]=ix[i+1];ix[i+1]=p}g.setIndex(ix);g.computeVertexNormals()}
 shape(staticLayer,g,0xe5b77e,0,0,0);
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
  for(let i=0;i<=110;i++){
   const z=i*.5-27;
   for(let s of [-1,1])pts.push(riverX(z)+s*(w+.06*Math.sin(z*2.6)),y,z);
   let k=i*2;if(i)idx.push(k-2,k,k-1,k,k+1,k-1)
  }
  return shape(parent,geometry(pts,idx),color,0,0,0)
 };
 strip(1.99,.014,0xe5bf78,staticLayer);strip(1.85,.024,0x90efe1,staticLayer);strip(1.72,.031,waterMat,scene);
 const ripples=group(scene);
 for(let i=0;i<205;i++){
  const z=between(-16,17),x=riverX(z)+between(-1.66,1.66);
  oval(ripples,pick([0x85f3f2,0xc6ffff,0x49d9ed]),x,.044,z,between(.07,.58),.012,between(.02,.081),6)
 }
 bake(ripples,false);
 for(let i=0;i<86;i++){
  let z=between(-14,14),s=rnd()<.5?-1:1,x=riverX(z)+s*between(1.64,2);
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
 const bx=riverX(bridgeZ);
 for(let i=-8;i<=8;i++){
  const x=bx+.291*i,h=.097+.23*Math.cos(i*pi/16);
  box(staticLayer,i%2?honey:0xeaaf67,x,h-.072,bridgeZ,.284,.12,2.54);
  if(i%4===0)for(const s of [-1,1]){
   const z=bridgeZ+s*1.18;
   box(staticLayer,timber,x,h+.43,z,.15,1,.15);box(staticLayer,0xfed78b,x,h+.987,z,.19,.135,.19);
   if(i<8)rod(staticLayer,0xb76636,[x,h+.74,z],[x+1.164,.837+.23*Math.cos((i+4)*pi/16),z],.077)
  }
 }
 const x=riverX(2.2)-1.52;
 for(let i=-3;i<=3;i++)box(staticLayer,i%2?0xcf8649:0xe4a860,x,.082,2.2+i*.265,2.27,.15,.254);
 for(let s of [-1,1]){
  tube(staticLayer,timber,x+.95,.25,2.2+s*.85,.106,.11,.6,9);
  tube(staticLayer,cream,x+.95,.506,2.2+s*.85,.12,.12,.06)
 }
 spot('water',x+.735,2.2,.36,.85);
 return ripples
}
function bridgeHeight(x,z){
 if(Math.abs(z-bridgeZ)<1.27&&Math.abs(x-riverX(bridgeZ))<2.49)return .097+.23*Math.cos((x-riverX(bridgeZ))*pi/4.66);
 if(Math.abs(x-(riverX(2.2)-1.52))<1.16&&Math.abs(z-2.2)<.94)return .16;
 return 0
}
function tree(x,z,s,pine=false,details=true){
 let p=group(details?scene:farLayer,x,0,z);p.scale.setScalar(s);p.rotation.y=rnd()*tau;
 tube(p,0x825033,0,1.07,0,.152,.276,2.22,8);
 if(pine){
  for(let i=0;i<3;i++)tube(p,[0x24734d,0x39914d,0x57ae52][i],0,1.72+i*.97,0,.07,1.33-i*.22,2.39,9)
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
   apple(p,pick([0xff4733,0xef3022,0xff6d2c]),Math.cos(a)*1.736,between(2.23,3.12),Math.sin(a)*1.736)
  }
 }
 if(details){dressTree(p,pine);block(x,z,.43*s,.43*s);contact(scene,x,z,s*3.3,s*3);hideable(bake(p,true,foliage),x,z,2.83*s,2.98*s,4.4*s)}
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
function meadow(){
 for(let i=0;i<2400;i++){
  const x=between(-32,19),z=between(-17,18);
  if(reservedLane(x,z))continue;
  if(Math.abs(x-riverX(z))<2||Math.abs(x-farmX)<1.06||x>-10.61&&x< -5.52&&z>-.5&&z<4||Math.abs(z-2.2)<1&&x>farmX||x<0&&Math.abs(z+5.32)<1.81||x>0&&Math.abs(z+4.18)<1.4||x<farmX&&x>-12&&Math.abs(z-4.97)<.84)continue;
  const s=between(.07,.23);
  if(i%2)oval(plants,pick([0x84bf56,0xa8d755,0x67aa53,0xafdb62]),x,.007,z,s*2.52,.01,s,6);
  else for(let j=-1;j<2;j++)gem(plants,pick([0x499f39,0x64af39,0x97c83f,0xc2ea58]),x+j*s*.36,.035,z,s*.34,s*1.12,s*.32).rotation.z=-j*.45;
  if(i%23===0)blooms(plants,x,0,z,between(.115,.21),pick([0xffffff,0xffb436,0xff8463,0xff92c8]))
 }
 for(let i=0;i<70;i++){
  let a=tau*i/70,r=between(21,29);
  const x=r*Math.cos(a),z=r*Math.sin(a);if(x< -14&&Math.abs(z)<18)tree(x-17,z,between(.96,1.66),i%3!==0,false);else if(Math.abs(x-riverX(z))>2.5)tree(x>14&&Math.abs(z)<16?x+23:x,z,between(.85,1.82),i%3!==0,false)
 }
 for(const [x,z,s,pine] of [[-15.6,-9,1.65],[-19.02,-9.2,1.27,1],[-23.1,-9.65,1.31],[-28.99,-9.16,1.27,1],[-30.42,8.8,1.25],[-22.13,9.27,1.2,1],[-14.15,12.14,1.03],[-10.01,12.85,1.12,1],[-.56,12.92,1.14],[1.49,10.92,1.16],[5.8,-11.4,1.4,1],[-7.05,-13.43,.91],[-14.8,-13.76,1.52,1],[4.5,-9.04,1.13],[5.8,7.85,1.12,1],[14.5,-8,1.49,1],[15,4.3,1.14],[14.3,8.6,1.22,1],[-17.87,11.67,.95]])tree(x,z,s,pine);
 for(let i=0;i<105;i++){
  const x=between(-32,18),z=pick([-16.8,14.5])+between(-.66,.66);
  if(Math.abs(x-riverX(z))>2)gem(farLayer,pick([0x639d3a,0x408247,0x92bb38]),x,.34,z,1.84,between(.8,2.36),1.76,1)
 }
 bake(farLayer,false,foliage);bake(plants,false,foliage)
}
function landscape(){
 trail([[-5,15],[-5.34,6.8],[-5.15,3.3],[-5.34,-3.68],[-7.16,-5.62],[-10.35,-5.8]],1.7);
 trail([[-5.32,-3.37],[-3.74,-4.94],[-1.42,-5.12],[3.2,-4.42],[7.25,-3.87],[9.2,-3.9]],1.8,.013);
 trail([[-1.38,-5.12],[-1.34,-6.98]],1.61,.016);
 trail([[-5.2,2.45],[-2.49,2.37],[3.44,2.36],[6.1,2.15],[9,2.17]],1.39,.012);
 trail([[-5.23,5.87],[-10.93,5.94],[-13.94,6.32]],1.406,.014);
 trail([[-5.22,1.06],[-11.46,1.06],[-18,1.06],[-25.09,1.06],[-30.94,1.06]],1.224,.015);
 trail([[-11.46,-3.14],[-11.46,1.13],[-11.46,5.85]],.915,.018);
 trail([[-17.435,5.77],[-17.435,1.15],[-17.435,-5.39]],1.054,.019);
 for(const x of [-23.2,-27.02])trail([[x,-5.92],[x,1.18],[x,5.06]],.884,.017);
 orchardFences();
 trail([[11.98,-3.9],[14,-3.84],[17.9,-3.9],[21,-3.9]],2.06);
 fence([-32.1,-16.4],[7.5,-16.4],23,honey);fence([-32.1,-16.4],[-32.1,13.4],17,honey);
 fence([-32.1,13.4],[7.8,13.4],23,honey);fence([7.5,-16.4],[7.5,-13.4],2,honey);fence([17,-13.4],[17,-5.43],5,honey);
 fence([17,-2.37],[17,13.4],9,honey);
 fence([17,-13.4],[37.5,-13.4],12,honey);
 fence([17,6.1],[37.5,6.1],12,honey);
 fence([37.5,-13.4],[37.5,6.1],11,honey);
 fence([-14.1,-4.25],[-11.05,-4.25],2,cream,true);
 fence([-9.3,-4.25],[-6.88,-4.25],2,cream,true);
 for(const z of [-2.96,.86])fence([-3.48,z],[5.16,z],6,cream,true);
 for(const x of [-3.48,5.16])fence([x,-2.96],[x,.86],3,cream,true);
 block(.84,-1.05,8.64,3.82);blockers.at(-1).paddock=true;
 for(let i=0;i<36;i++){
  const x=pick([between(-14.2,-11.1),between(-9.33,-6.79),between(-3.45,2.49)]);
  blooms(staticLayer,x,0,x< -5?between(-4.11,-3.68):between(1.01,1.32),between(.16,.32),pick([0xffe247,0xfffbde,0xff6a7c,0xff9880]))
 }
 const stars=terrain(),flow=stream();meadow();
 return {stars,flow}
}
