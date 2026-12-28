'use strict';
// Field effects use one crop uniform, one instanced debris pool and a shared rear camera.
const valleyWorks=(()=>{
 const w=waters,d=w.d,M=machinery,{el}=croft;
 const rig={value:new T.Vector4(1e5,1e5,0,1)},wind=horizon.leaves.onBeforeCompile;
 horizon.leaves.onBeforeCompile=s=>{
  wind(s);s.uniforms.rigXZ=rig;
  s.vertexShader='uniform vec4 rigXZ;\n'+s.vertexShader.replace('localP=transformed;',`
    vec2 delta=fieldXZ-rigXZ.xy;
    vec2 side=vec2(rigXZ.w,-rigXZ.z);
    float dx=dot(delta,side);
    float press=(1.-smoothstep(.72,1.68,abs(dx)))*(1.-smoothstep(1.1,2.6,abs(dot(delta,rigXZ.zw))));
    transformed.xz+=lift*press*(sign(dx)*side*.54-rigXZ.zw*.25);
    transformed.y-=lift*press*.61;
    localP=transformed;`)
 };
 function seed(p){
  for(let n=-1;n<=1;n++)for(let j=0;j<8;j++)gem(p,0xe6bb65,.643*n,.194,j*.59-2.04,.099,.067,.127)
 }
 function mount(a){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),144);
  mesh.count=0;mesh.frustumCulled=false;a.scene.add(mesh);a.cut={mesh,pool:[],obj:new T.Object3D()}
 }
 function turn(a,i,id){
  if(!a.cut||quietMotion.matches||!['plow','header','drill'].includes(id))return;
  const pos=a.cells[i].position,straw=id==='header',earth=id==='plow';
  for(let j=0;j<12;j++)a.cut.pool.push({t:-Math.floor(j/3)*.055,x:pos.x+(j%3-1)*.63,z:pos.z+(j/3|0)*1.17-1.74,
    color:earth?(j%2?0x99562f:0x643b25):straw?0xe9b64c:0xe6cb88,earth,straw});
  if(a.cut.pool.length>144)a.cut.pool.splice(0,a.cut.pool.length-144)
 }
 function field(a,dt){
  if(a.driving)rig.value.set(a.p.x,a.p.z,Math.sin(a.yaw),Math.cos(a.yaw));else rig.value.x=1e5;
  const c=a.cut;if(!c||!c.pool.length)return;
  const {mesh,obj}=c;
  c.pool=c.pool.filter(v=>(v.t+=dt)<.54);
  mesh.count=0;
  for(const v of c.pool){
   if(v.t<0)continue;
   const u=v.t/.54;
   obj.position.set(v.x+(v.earth?.32*u:0),.18+(v.earth?.35*Math.sin(u*pi):.95*(1-u)),v.z);
   obj.rotation.set(0,0,v.earth?u*pi:u*2.1);
   if(v.earth)obj.scale.set(.48,.23,1.12);else if(v.straw)obj.scale.set(.075,.94,.068);else obj.scale.setScalar(.1);
   obj.updateMatrix();mesh.setColorAt(mesh.count,new T.Color(v.color));mesh.setMatrixAt(mesh.count++,obj.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
 function mirrors(a,lens){
  if(a.rear)a.rear.root.visible=!!a.view.cab;
  if(!a.view.cab)return;
  if(!a.rear){
   const root=group(a.scene),rt=new T.WebGLRenderTarget(256,128),cam=new T.PerspectiveCamera(68,2,.1,78);
   const glass=new T.MeshBasicMaterial({map:rt.texture,toneMapped:false,depthTest:false,depthWrite:false});
   const panes=[-1,1].map(s=>{
    const g=new T.PlaneGeometry(1,1),uv=g.attributes.uv;
    for(let i=0;i<4;i++)uv.setX(i,(1-uv.getX(i))*.5+(s<0?.5:0));
    const pane=new T.Mesh(g,glass);root.add(pane);pane.renderOrder=999;
    const edge=box(root,0x203142,0,0,0,1,1,.014);edge.renderOrder=998;return {pane,edge,s}
   });
   a.rear={rt,root,panes,cam,glass,next:0}
  }
  const {rt,root,panes,cam}=a.rear;
  if(a.time>=a.rear.next){
   a.rear.next=a.time+(horizon.h.quality===0?.27:.117);
   const old=renderer.getRenderTarget(),back=V(-Math.sin(a.yaw),0,-Math.cos(a.yaw));
   cam.position.copy(a.p).addScaledVector(back,1.98);cam.position.y+=3.36;cam.lookAt(a.p.clone().addScaledVector(back,7));
   root.visible=false;
   try{renderer.setRenderTarget(rt);renderer.render(a.scene,cam)}finally{renderer.setRenderTarget(old);root.visible=true}
  }
  root.position.copy(lens.position);root.quaternion.copy(lens.quaternion);
  const h=.27*Math.tan(lens.fov*pi/360),b=h*lens.aspect,size=Math.min(h*.305,b*.31);
  for(const {s,pane,edge} of panes){
   pane.position.set(s*(b-size*.69),h*.084,-.27);pane.scale.set(size,size,1);
   edge.position.copy(pane.position);edge.position.z-=.008;edge.scale.set(size*1.17,size*1.17,.008)
  }
 }
 function clear(a){
  if(a.rear){a.rear.rt.dispose();a.rear.glass.dispose();a.rear.panes.forEach(e=>e.pane.geometry.dispose())}
  const mesh=a.cut?.mesh;if(mesh){mesh.dispose();mesh.material.dispose();mesh.geometry.dispose()}rig.value.x=1e5
 }
 // Short, self-contained work yards keep the field map free of extra buildings.
 let v=null;
 const hud=el(document.body,'wy'),back=el(hud,'wyBack','‹ Back','button'),title=el(hud,'wyTitle'),pad=el(hud,'wyPad'),nub=el(pad,'wyNub'),tools=el(hud,'wyTools'),auto=el(tools,'wyAuto','Auto','button'),act=el(tools,'wyAct','Go','button');
 hud.hidden=true;title.setAttribute('role','status');pad.setAttribute('aria-label','Move');pad.setAttribute('role','group');
 const pine=(g,x,z,s,ice=false)=>{
  tube(g,0x75543b,x,s,z,s*.16,s*.23,s*2);
  for(let i=0;i<3;i++)tube(g,ice?0xe8f9fa:[0x256258,0x328262,0x58a565][i],x,s*(1.67+i*.79),z,.026,s*(1.29-i*.24),s*1.82,8)
 };
 function world(ice=false){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.08,130);
  scene.background=new T.Color(ice?0xdceff7:0xa7ddf7);scene.fog=new T.Fog(scene.background,24,70);
  scene.add(new T.HemisphereLight(0xfffbed,0xf3e6d9,1.61));
  const sun=new T.DirectionalLight(0xfff3d8,2.02);sun.position.set(-6,12,5);scene.add(sun);
  return {scene,cam}
 }
 function draw(scene,cam){
  const old=surface.contactMap.value;surface.contactMap.value=null;
  try{renderer.render(scene,cam)}finally{surface.contactMap.value=old}
 }
 const cast=new Map();
 let outfitKey;
 function person(i=-1){
  const look=i<0?farm.look:i>=10&&i<15?{...farm.look,...villagers[i-10],npc:true}:{...farm.look,npc:true,shirt:i%5,skin:i%4,hair:(i+2)%4,hat:[0xe96747,0x319d9b,0xffcb49][i%3],style:i%3,name:['Gus','Bea','Finn','Rosie','Hazel'][i%5]};
  const key=i<0?JSON.stringify(look):i;
  if(i<0&&key!==outfitKey){
   // Keep one 3D farmer across visits instead of caching every outfit.
   if(cast.has(outfitKey)){retireFarmer(cast.get(outfitKey).root);cast.delete(outfitKey)}
   outfitKey=key
  }
  if(!cast.has(key))cast.set(key,farmer(look));
  const p=cast.get(key);p.root.visible=true;p.root.position.set(0,0,0);p.root.rotation.set(0,0,0);p.root.scale.setScalar(1);p.can.visible=false;return p
 }
 function tractor(g,i,x=0,z=0){
  const m=M.buildTractor(i),body=m.frame.clone();g.add(body);body.visible=true;body.position.set(x,0,z);body.rotation.set(0,0,0);
  for(const {hub,r} of m.wheels){
   const wheel=body.children[m.frame.children.indexOf(hub)];
   wheel.userData.wheel=r;if(farm.steward.tyres)wheel.scale.x=1.25
  }
  return body
 }
 function machine(g,type){
  const yellow=0xe5a031,black=0x264052,rim=0xeee9cb,mix=type==='Mixer',truck=type==='Dump trailer',dig=type==='Excavator',loader=type==='Skid steer';
  const base=group(g);
  if(truck||mix){
   tractor(base,farm.machinery.tractorTier||1);
   box(base,black,0,.61,-2.5,.18,.2,2.6)
  }else{
   box(base,yellow,0,.79,0,2.12,.77,3.15);
   box(base,black,0,1.52,-.22,1.55,1.55,1.78);
   box(base,0x89c7ce,0,1.69,-.22,1.59,.97,1.82);
   for(const s of [-1,1])for(const t of [-1,1])box(base,black,s*.76,1.68,-.22+t*.87,.12,1.22,.12);
   box(base,yellow,0,2.39,-.22,1.99,.18,2.21);
   for(const s of [-1,1]){
    box(base,rim,s*.76,.99,1.59,.39,.23,.08);
    if(!loader)box(base,black,s*1.03,.46,0,.53,.81,3.54)
   }
  }
  for(const s of [-1,1])for(const a of [-1,1]){
   const z=a*(truck||mix?.72:1.03)-(truck||mix?4.24:0);
   const h=group(base,s*1.09,.53,z);h.userData.wheel=.54;
   tube(h,0x242d35,0,0,0,.56,.56,.51,14).rotation.z=pi/2;
   tube(h,truck||mix?rim:yellow,s*.26,0,0,.32,.32,.075,9).rotation.z=pi/2;
   box(h,black,s*.303,0,0,.041,.41,.092)
  }
  let arm;
  if(mix||truck){
   box(base,black,0,.68,-4.5,2.3,.34,3.54);
   arm=group(base,0,.83,-6.06);
   if(mix){
    tube(arm,0x309685,0,.83,1.89,1.27,.97,1.72,12);
    tube(arm,0xefd386,0,1.73,1.89,1.18,1.22,.22,12);
    for(const s of [-1,1])box(arm,0xc25638,0,1.81+s*.03,1.9,2,.073,.13).rotation.y=s*.8
   }else{
    box(arm,yellow,0,.12,1.6,2.52,.23,3.32);
    for(const s of [-1,1]){
     box(arm,0xdd7437,s*1.22,.58,1.6,.15,1.06,3.31);
     box(arm,yellow,0,.58,1.6+s*1.58,2.46,1.02,.18)
    }
    v.soil=oval(arm,d.step===2?0x865335:0x939695,0,1,1.6,2.27,.92,3.13)
   }
  }else{
   arm=group(base,0,.8,1.05);
   if(dig){
    rod(arm,yellow,[0,0,0],[0,2.42,1.57],.21);
    rod(arm,yellow,[0,2.42,1.57],[0,-.21,3.06],.18);
    rod(arm,black,[0,0,.4],[0,1.92,1.54],.092);
    box(arm,black,0,-.31,3.12,1.11,.86,1.02)
   }else{
    for(const s of [-1,1])box(arm,black,s*.86,0,.51,.16,.18,1.56);
    box(arm,yellow,0,-.11,1.13,loader?2.37:3.36,1.08,.21);
    box(arm,black,0,-.59,1.46,loader?2.37:3.36,.15,.92)
   }
  }
  v.arm=arm;v.machine=type
 }
 function shed(g,x,z,c){
  const roof=v.k==='feed'?group(v.scene):g;
  if(roof!==g)(v.roofs??=[]).push({roof,x});
  for(let s of [-1,1]){
   box(g,c,x+s*3.54,1.6,z,.24,3.2,7.8);
   for(let n=-1;n<=1;n++)box(g,0xffefd2,x+s*3.54,1.68,z+3.89*n,.36,3.4,.34);
   box(roof,0x34516a,x+s*1.93,3.94,z,4.44,.19,8.21,-s*.37);
   box(roof,0xffefd2,x+s*1.93,3.94,z+4.12,4.44,.19,.18,-s*.37)
  }
 }
 function brook(g){
  const stage=d.step,parts=d.parts,done=i=>stage>i||stage===i&&parts,land=stage===7;
  if(!stage)w.jobs[0][2].slice(parts).forEach(([x,z],i)=>{
   if((i+parts)%2){tube(g,0x81502e,x,.52,z,.55,.81,1.14);tube(g,0xfad999,x,1.12,z,.47,.47,.07)}
   else gem(g,0x7d8491,x,.44,z,2.74,2.31,2.92,1)
  });
  if(done(1)){
   const b=stage>1?1:parts/3;
   oval(g,0x946847,-8,.014,-5,11*b,.2,9*b,24);
   oval(g,0x35a8b6,-8,.127,-5,10*b,.072,8*b,24);
   for(let i=0;i<24;i++){
    const t=tau*i/24;gem(g,i%2?0xb2ad92:0x788688,-8+Math.sin(t)*5*b,.14,-5+Math.cos(t)*4*b,.72,.48,.66)
   }
   if(stage>1){
    // The shoreline stays in the yard's single static mesh. Keep the feeding area clear.
    const rand=brushSeed(729);
    oval(g,0x248da0,-8,.151,-5,8.7,.046,6.61,24);
    for(const t of [-2.73,-2.42,-1.85,-1.4,1.18,1.55,2.34,2.61,3.13]){
     const x=-8+Math.sin(t)*5.18,z=-5+Math.cos(t)*4.17;
     oval(g,0x63944a,x,.016,z,1.43,.023,.86);
     for(let j=0;j<7;j++){
      const dx=x+rand()-.5,dz=z+rand()*.5-.25,h=.35+rand()*.46;
      rod(g,j%2?0x559241:0x9abd41,[dx,.04,dz],[dx+.26*rand()-.13,h,dz-.16],.071,4,.009);
      if(j%3===0){
       tube(g,0x526d28,dx,h*.68,dz,.025,.03,h*1.36,5);
       tube(g,0x9e4d21,dx,h*1.36,dz,.062,.067,.28,6)
      }
     }
    }
    for(const [x,z] of [[-10.63,-6.85],[-5.18,-3.7],[-7.29,-7.88],[-11.62,-4.51]]){
     for(let j=0;j<3;j++){
      const t=2.1*j+.18,u=x+.38*Math.sin(t),q=z+.35*Math.cos(t);
      oval(g,0x1d7879,u,.18,q,.78,.016,.61);
      oval(g,j%2?0x7cba52:0x6baa55,u,.2,q,.7,.016,.52)
     }
     for(let j=0;j<6;j++){
      const t=j*pi/3;gem(g,j%2?0xffb7ce:0xfff2df,x+Math.cos(t)*.137,.275,z+Math.sin(t)*.137,.21,.14,.21)
     }
     gem(g,0xffc124,x,.33,z,.18,.13,.18)
    }
    for(let j=0;j<16;j++){
     const t=j*2.4,r=2.42+rand()*1.8;
     oval(g,j%3?0x64cbd0:0x95e4d9,-8+Math.cos(t)*r,.179,-5+Math.sin(t)*r*.77,.22+rand()*.41,.012,.057)
    }
   }
   if(!v.swim.length)d.fish.forEach((f,i)=>{
    const a=f.age?angling.model(['trout','bass','carp','char'][f.type],f.gold):{root:group(null),tail:group(null),egg:true};
    if(a.egg)for(let j=0;j<6;j++)oval(a.root,f.gold?0xffc428:0xffb77b,Math.cos(j*2)*.18,.07,Math.sin(j*2)*.18,.22);
    else a.root.scale.setScalar(.18+f.age*.28);
    v.swim.push(a);v.scene.add(a.root)
   });
   if(d.air&&!v.bubbles.length)for(let j=0;j<8;j++)v.bubbles.push(oval(v.scene,0xd2fcff,-9+.41*Math.sin(j),.3,-6+.48*Math.cos(j),.17));
   if(d.filter)box(g,0x245a6c,-12,.44,-3,1.57,1.17,.76)
  }
  if(done(2))for(let i=0;i<2;i++)if(stage>2||parts>1+i*2)oval(g,0x925639,8+i*2,.08,-6+i*2,5,stage>3?.13:1.64,5);
  if(done(3))box(g,0xc49a72,9,.12,-5,stage>3?8:2*parts,.16,7);
  if(d.house){
   shed(g,9,-5,0x9cded9);
   const [id,,cost]=w.growing();
   for(const s of [-1,1]){
    box(g,0x336360,9+s*1.87,.51,-5,1.65,.67,6.65);
    box(g,0x54c9c9,9+s*1.87,.87,-5,1.51,.055,6.4);
    for(let i=0;i<4;i++){
     const tray=group(g,9+s*1.87,.74,-7.29+i*1.52);
     crop(tray,id,Math.max(1,Math.floor(seeds[id].days*Math.min(1,d.credit/cost))));
    }
   }
  }
  if(done(4))box(g,0x4297ab,-4+(stage>4?7:parts*1.5),.065,-4,stage>4?14:parts*3,.1,1.92);
  if(done(5)){
   const r=brushSeed(184);
   for(let i=0;i<(stage>5?4:parts);i++){
    box(g,0xb7a993,0,.004,8-i*3,4,.12,3.04);
    for(let j=0;j<31;j++)gem(g,0xded1ba,r()*3.92-1.96,.071,9.5-3*r()-3*i,.23,.09,.17)
   }
  }
  // Each lunch recipe earns a pennant on the path beside the spring.
  for(let j=0;j<4;j++)if(d.specials?.[j]){
   const x=-12.35+j*2.47;
   tube(g,0x975832,x,1.17,.04,.057,.073,2.34,7);
   oval(g,0xffdf7a,x,2.39,.04,.22);
   const col=[0xe95b42,0x23a793,0xffb72b,0x735cc2][j];
   const flag=geo('brookFlag',()=>geometry([0,-.38,0,1.21,0,0,0,.38,0]));
   shape(g,flag,col,x,1.91,.04);
   shape(g,flag,col,x,1.91,.039).rotation.x=pi;
   oval(g,0x63894e,x+.31,.012,.15,1.01,.019,.24);
   box(g,0xfff5d1,x+.32,1.91,.09,.19,.19,.04).rotation.z=.785
  }
  if(done(6)){
   for(let i=0;i<(land?15:7);i++)box(g,i%2?0xb67247:0xcd905d,0,.14,-1.45-.36*i,4.06,.24,.345);
   for(const s of [-1,1]){
    for(let i=0;i<3;i++)box(g,0x7c5133,2*s,.7,-1.45-i*2.49,.19,1.37,.19);
    box(g,0xaf7c4f,2*s,1.28,-3.95,.24,.19,5.32)
   }
  }
 }
 let herd;
 function animal(g,id,x,z,scale){
  if(!herd)herd=livestock(group(null),false,true);
  const m=herd[id].root.clone();m.visible=true;m.position.set(x,0,z);m.rotation.y=-Math.sign(x)*.87;m.scale.multiplyScalar(scale);g.add(m)
 }
 const stops=[[-10,-2],[0,-2],[10,-2]],maze=[[-2.25,-1.5],[-2.25,-6.65],[-.75,-6.65],[-.75,-3.26],[.75,-3.26],[.75,-7.97],[3.72,-7.97]];
 function guests(g){
  const n=seasonIndex(),r=brushSeed(218);
  const flowers=n===0&&v.i.passenger!=null;
  ribbonRides.decorate(g,n);
  for(let i=0;i<3;i++){
   const x=stops[i][0];
   oval(g,n===3?0xb6e2ec:0xe7c387,x,.03,-4.5,9,.05,9);
   if(n===3&&!i)for(let k=0;k<7;k++)pine(g,x-2+k%3*2,-7.5+2*(k/3|0),.83,true);
   else if(n===2&&i===1){
    for(let j=0;j<5;j++)for(let k=0;k<9;k++)if(!([[0],[1,2],[6,7],[0,1],[0,1]][j].includes(k))){
     box(g,0x98a740,x-3+j*1.5,.97,-8+k*.68,.69,1.95,.74);gem(g,0xffde73,x-3+j*1.5,1.72,-8+k*.68,.37,.57,.29)
    }
   }else if(n===0&&i===1){
    animal(v.scene,'cow',-1,-4,.62);animal(v.scene,'sheep',1,-5,.76);
    for(let k=0;k<7;k++)box(g,0xffdfa7,x-3+k,.61,-2.81,.18,1.19,.18);
    box(g,0xffebcc,x,.81,-2.81,6,.19,.15)
   }else if(i===0||n===0&&i===2&&!flowers){
    for(let k=0;k<48;k++){
     const X=x-3+k%8*.86,Z=-8+(k/8|0);
     ribbonRides.patch(g,n,k,X,Z+r()*.18);
    }
   }else if(i===1||i===2&&(n===2||flowers)){
    const ride=v.ride=group(v.scene,x,0,-5),sled=n===3;
    const paint=sled?0xb23a33:flowers?0xca4974:n===2?0x9c4928:0x167561;
    if(flowers)for(let j=0;j<54;j++){
     const a=tau*j/54,X=x+5.43*Math.sin(a),Z=-.3+6.99*Math.cos(a);
     ribbonRides.patch(g,n,j,X,Z)
    }
    v.rollers=[];
    softBox(ride,paint,0,.68,0,3.46,.71,2.12,.06);
    for(const s of [-1,1]){
     box(ride,paint,0,1.24,s,3.58,.61,.15);
     box(ride,0xffde82,0,1.566,s,3.66,.088,.186);
     for(const y of [.54,.78,1.02])box(ride,0x753e2e,0,y,1.078*s,3.39,.021,.037);
     for(const end of [-1,1]){
      box(ride,sled?0xffcc55:0x77452f,1.62*end,1.062,s*1.084,.099,1.06,.064);
      for(const y of [.84,1.39])oval(ride,0xffdf94,1.62*end,y,s*1.124,.076);
      if(sled)oval(ride,0xffe189,1.62*end,1.644,s,.174);
      if(n===2)for(let j=0;j<12;j++){
       const x=end*(1.42+.18*Math.sin(j));
       rod(ride,j%2?0xf8c245:0xe6962d,[x,1.41,s*.76],[x+.16,1.63+.09*Math.sin(j),s*(.4+j*.048)],.022,5)
      }
     }
     for(let j=-2;j<=2;j++){
      if(flowers)for(let k=0;k<6;k++){
       const a=tau*k/6;
       oval(ride,cream,j*.6+.146*Math.sin(a),1.275+.146*Math.cos(a),s*1.09,.163,.163,.091,7)
      }
      gem(ride,flowers||j%2?0xffd049:0xfff3cb,j*.6,1.275,s*1.126,.244,.287,.065)
     }
     if(sled){
      box(ride,0x3d4f5d,0,.10,s,4.23,.18,.11);
      box(ride,0x3d4f5d,2.28,.31,s,.68,.18,.11,.79);
      for(const u of [-1,1])box(ride,0xf2bd46,u*1.34,.25,s,.17,.31,.12);
      oval(ride,0xffce55,2.51,.6,s,.26)
     }
     box(ride,n===2?0xf6c752:paint,s*1.54,1.29,0,.31,.54,1.82);
     box(ride,0x69422f,s*.58,1.19,0,.41,.32,1.76);
     box(ride,sled?0x22795d:0xf5bb4f,s*.58,1.34,0,.48,.14,1.78)
    }
    bake(ride,false,enamelPaint);
    if(!sled)for(const s of [-1,1])for(const t of [-1,1]){
     const wheel=group(ride,t*1.19,.49,s*1.08);
     tube(wheel,0x344451,0,0,0,.47,.47,.29,16).rotation.x=pi/2;
     tube(wheel,0x88411d,0,0,s*.15,.345,.345,.039,12).rotation.x=pi/2;
     for(let j=0;j<3;j++)box(wheel,0xffda78,0,0,s*.183,.636,.062,.038,j*pi/3);
     oval(wheel,0xf5a934,0,0,s*.22,.215,.215,.12);
     v.rollers.push(bake(wheel,false))
    }
   }else{
    box(g,0xa45e39,x,.6,-5,4,1.2,1.8);
    for(const s of [-1,1])box(g,0x70442f,x+s*1.91,1.76,-5,.15,3.51,.15);
    for(let j=0;j<9;j++){
     box(g,j%2?0xf26f53:0xfff4c1,x-2.08+j*.52,3.43,-5,.52,.22,2.41);
     oval(g,n===3?0x31845b:0xe44445,x-1.76+j*.44,1.38,-4.61,.4)
    }
   }
  }
  const count=w.visitorLimit();
  for(let i=0;i<count;i++){
   const p=person(i);v.scene.add(p.root);v.people.push(p);
   if(i<(d.guided||0))p.stopX=stops[w.request(i).stop][0];
   else delete p.stopX
  }
  if(v.escort){
   const p=v.people[v.escort.step].root;
   p.position.set(1.34,0,9.5);p.rotation.y=pi;
   v.friendRing=ring(v.scene,0xffdc50,0,.035,0,.72,.055);
   v.friendRing.rotation.x=pi/2
  }
 }
 function yard(){
  const {scene,g,k}=v,ice=k==='fest'&&seasonIndex()===3,r=brushSeed(181);
  box(g,ice?0xe2f2fb:0x88b65c,0,-.26,0,165,.51,165);
  for(let j=0;j<74;j++){
   const x=r()*84-42,z=r()*52-39;
   if(Math.abs(x)>18||z< -15)pine(g,x,z,1.25+r(),ice)
  }
  for(let j=-16;j<=16;j+=2){
   box(g,0x965e3c,j,.65,-13,.19,1.4,.19);
   box(g,0xeed3a2,j,.89,-13,2,.19,.14)
  }
  for(let i=0;i<170;i++){
   const x=r()*34-17,z=r()*23-11;
   if(Math.abs(x)>13||z< -9)gem(g,i%3?0x719c54:0xffda65,x,.14,z,.4,.4,.39)
  }
  if(k==='land'||k==='pond')brook(g);
  else if(k==='feed'){
   w.barns.forEach(([id],i)=>{
    if(!d['unit'+id])return;
    const x=stops[i][0];shed(g,x,-4,[0xc9503a,0xf8b750,0x6fbfc8][i]);
    for(let s of [-1,1]){
     animal(scene,['cow','hen','sheep'][i],x+s*2.75,-5,.83);
     box(g,0x774f3d,x+s*2.67,.45,-2.5,.81,.8,3.9);
     if(estate.d.served===farm.day||d.served===farm.day||v.points.findIndex(p=>p[0]===x)+1<(d.run||0))box(g,0xf2be5a,x+s*2.67,.88,-2.5,.77,.22,3.86)
    }
    if(i===0&&d.cool)tube(g,0xbdcdda,x+4.43,1.78,-7,.85,.85,3.56)
   })
  }else if(k==='fest')guests(g);
  else if(k==='lot'){
   stops.forEach(([x,z],i)=>{
    tube(g,0xd4c7ae,x,.03,z-2,3.4,3.4,.12,24);
    const m=tractor(scene,i+1,x,z-2);m.rotation.y=-.54;m.position.y=.1;
    for(let j=0;j<=i;j++)box(g,0xffcb56,x-i*.5+j,.17,z+.43,.67,.15,.31)
   })
  }else v.points.forEach(([x,z])=>{
   for(const s of [-1,1]){
    tube(g,0x414a58,x+s*2.55,1.46,z,.071,.071,3);
    box(g,0xf65b3a,x+s*2.55+.54,2.61,z,1.11,.68,.064)
   }
  });
  bake(g,false)
 }
 function start(k,i=1){
  if(v)return;
  stopMoving();closePanel();document.body.classList.add('wyActive');hud.hidden=false;
  const job=k==='land'&&w.jobs[d.step],run=k==='feed'&&d.feed&&d.served!==farm.day&&estate.d.served!==farm.day;
  const escort=k==='fest'&&i.escort;
  const points=escort?[stops[escort.stop]]:job?job[2]:k==='feed'?stops.filter((_,i)=>d['unit'+w.barns[i][0]]).flatMap(([x],j)=>j%2?[[x,-9],[x,.3]]:[[x,.3],[x,-9]]):
    k==='pond'?[]:k==='test'?[[-9,6],[-9,-6],[9,-6],[9,6]]:k==='land'?[[-7,-.4],[0,-3],[9,-1]]:stops;
  v={...world(k==='fest'&&seasonIndex()===3),k,i,job,run,points,keys:{},joy:V(),t:0,people:[],swim:[],bubbles:[],
   escort,index:escort?0:job?d.parts:run?d.run||0:k==='fest'?d.seen:0};
  const a=v;a.g=group(a.scene);a.actor=group(a.scene,0,0,9);
  if(k==='pond')a.actor.position.set(-8,0,2);
  if(run&&a.index===0)a.actor.position.x=points[0][0];
  // Resume at the last completed stop, with steering facing the next task.
  if((job||run||k==='fest')&&a.index>0&&a.index<=points.length){
   const [x,z]=points[a.index-1];a.actor.position.set(x,0,z)
  }
  if(k==='fest'&&seasonIndex()===2&&a.index===1&&d.maze){
   const [x,z]=maze[d.maze-1];a.actor.position.set(x,0,z)
  }
  if(k==='test')tractor(a.actor,i);
  else if(job||run)machine(a.actor,run?'Mixer':job[0]);
  else{a.person=person();a.actor.add(a.person.root)}
  a.actor.rotation.y=pi;a.wheels=[];
  if((job||run)&&a.index>0&&points[a.index]){const [x,z]=points[a.index];a.actor.rotation.y=Math.atan2(x-a.actor.position.x,z-a.actor.position.z)}
  a.actor.traverse(o=>{if(o.userData.wheel)a.wheels.push(o)});
  oval(a.actor,0x637c4b,0,.023,0,a.person?1.22:3.4,.015,a.person?.97:4.12);
  a.marker=group(a.scene);
  for(let i=0;i<2;i++)ring(a.marker,i?0xffd735:0xfffee8,0,.25,0,1.44+.19*i,.084).rotation.x=pi/2;
  tube(a.marker,0xffb127,0,1.71,0,.49,.025,.76,6);
  a.trail=group(a.scene);
  for(let i=0;i<6;i++){
   const arrow=group(a.trail);
   for(const side of [-1,1])box(arrow,0xffe892,side*.125,.31,0,.13,.044,.39).rotation.y=-side*.77
  }
  yard();
  if(k==='fest'&&a.ride&&d.seen===3&&i.passenger!=null)a.rideTime=rideLength;
  tick(.01)
 }
 function finish(fn){
  if(!v)return;
  v.g.children[0]?.geometry.dispose();
  if(v.ride)v.ride.children[0].geometry.dispose();
  for(const wheel of v.rollers||[])wheel.children[0].geometry.dispose();
  v.scene.clear();v=null;hud.hidden=true;document.body.classList.remove('wyActive');
  sound.motor(null);dirty=true;saveFarm();reset();fn()
 }
 const backTo=()=>({land:w.works,pond:w.pond,lot:w.dealer,feed:w.stock,fest:w.visits})[v.k];
 function exit(){const i=v.i;finish(v.escort?()=>w.directions():v.k==='test'?()=>w.inspect(i):backTo())}
 // A ticket or a completed stop can fail independently. Pause the whole
 // tour until the player retries so a slow save cannot skip a visitor.
 function pauseTour(a,pending){
  park();a.retry=pending;
  title.textContent=saveIssue==='changed'?'Newer save · Go back':'Storage full · Try again';
  act.disabled=false;act.textContent='Retry save';auto.hidden=true
 }
 function ticket(a){
  const price=d.fee||4;
  if(!estate.saveChange(()=>{
   d.visitors++;d.gate+=price;farm.coins+=price;return true
  }))pauseTour(a,'ticket')
 }
 function task(){
  const a=v;if(!a)return;
  if(a.retry){
   const pending=a.retry;a.retry='';
   if(pending==='ticket')ticket(a);else complete();
   if(!a.retry)tick(0);
   return
  }
  if(a.busy||a.rideTime>0)return;
  if(a.k==='pond'&&w.canScatter())return toss(V(-8,0,-4));
  if(a.done&&a.keepsake)return finish(()=>ribbonRides.review(a.keepsake));
  if(a.done)return exit();
  if(!a.near){a.dest=a.target.clone();a.work=true;return}
  a.dest=null;a.busy=a.maze?.26:.86;a.work=false
 }
 function complete(){
  const {k,i,index,job,run,t}=v;
  if(v.escort){
   const guest=v.escort;
   return finish(()=>w.helpGuest(guest))
  }
  if(k==='land'){
   if(!job)return finish(index===0?()=>w.pond():index===2?(d.house?()=>w.greenhouse():()=>w.pond()):()=>w.irrigation());
   if(w.build())return finish(()=>w.works(d.step===7?'Bridge open · +75 coins and 4 fish rations':'Job complete · +8 XP'));
   v.index++;v.g.children[0].geometry.dispose();v.g.clear();yard()
  }else if(k==='feed'){
   if(!run)return exit();
   const x=v.points[index][0];if(index%2)for(const s of [-1,1])box(v.scene,0xf3bd4d,x+s*2.67,.88,-2.5,.77,.22,3.86);
   d.run=++v.index;
   if(d.run>=v.points.length){w.serve();return finish(()=>w.stock('Fresh feed and water for everyone!'))}
  }else if(k==='lot')return finish(()=>w.inspect(index+1));
  else if(k==='test'){
   if(++v.index===4)return finish(()=>w.inspect(i,'Lap complete · '+t.toFixed(1)+' seconds'))
  }else{
   const n=seasonIndex();
   const turn=v.maze&&d.maze<maze.length-1;
   let gift='';
   const saved=estate.saveChange(()=>{
    if(turn){d.maze++;return true}
    d.seen=index+1;
    if(!index&&(n===1||n===2)){
     const id=n===1?4:5;
     farm.goods[id]=(farm.goods[id]||0)+2
    }
    if(d.seen===3)gift=w.present();
    return true
   });
   if(!saved)return pauseTour(v,'stop');
   if(turn)return;
   v.index=d.seen;
   if(!index){
    if(n===1||n===2)v.collect=n===1?'Picked 2 berries':'Picked 2 pumpkins';
    else v.collect=n===0?'Bouquet picked':'Tree decorated';
    v.picked=2.1;
    for(let j=0;j<8;j++){
     const o=oval(v.scene,[0xff83b2,0xf13542,0xf68528,0xffc338][n],-10,1,-2,.25);
     (v.chips??=[]).push(o)
    }
   }
   if(v.ride&&(index===1&&n!==2||index===2&&n===2))v.rideTime=rideLength;
   if(gift)v.gift=gift;
   return
  }
  saveFarm()
 }
 function reset(){
  if(v){v.joy.set(0,0,0);v.keys={};v.owner=null}
  nub.style.transform=''
 }
 function stick(e){
  const b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2,m=Math.max(28,Math.hypot(x,z));
  v.joy.set(x/m,0,z/m);nub.style.transform='translate('+x/m*28+'px,'+z/m*28+'px)';v.auto=false;v.dest=null;v.work=false
 }
 pad.onpointerdown=e=>{if(v&&!v.retry&&v.owner==null){pad.setPointerCapture(e.pointerId);v.owner=e.pointerId;stick(e)}};
 pad.onpointermove=e=>{if(v?.owner===e.pointerId)stick(e)};
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(v?.owner===e.pointerId)reset()};
 function park(){
  reset();
  if(v){v.auto=false;v.dest=null;v.work=false;sound.motor(null)}
 }
 window.addEventListener('blur',park);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)park()});
 back.onclick=exit;act.onclick=task;
 auto.onclick=()=>{
  if(!v||v.retry)return;
  if(v.k==='fest'&&v.done){if(!v.rideTime&&w.canGuide())finish(()=>w.directions());return}
  v.auto=!v.auto;v.dest=null;v.work=false
 };
 for(const event of ['keydown','keyup'])window.addEventListener(event,e=>{
  if(!v||panel.open)return;
  if([' ','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key))e.preventDefault();
  e.stopImmediatePropagation();if(e.key==='Tab'||e.key==='Enter'&&hud.contains(document.activeElement))return;
  const key=e.key.toLowerCase(),down=event==='keydown';v.keys[key]=down;
  if(down&&!e.repeat){if(key==='escape')exit();else if(key===' '||key==='e')task()}
 },true);
 function toss(point){
  if(!w.scatter())return;
  const p=v.actor.position;
  v.dest=null;v.work=false;
  v.actor.rotation.y=Math.atan2(point.x-p.x,point.z-p.z);
  v.meal={at:v.t,point,from:p.clone().add(V(0,1.2,0)),crumbs:[],waves:[]};
  const m=v.meal;
  for(let n=0;n<15;n++)m.crumbs.push(oval(v.scene,n%2?0xffd681:0xb0652d,0,0,0,.121,.11,.11));
  for(let j=0;j<3;j++){
   const o=ring(v.scene,0xc8fcf2,point.x,.23,point.z,.51,.023);
   o.rotation.x=-pi/2;m.waves.push(o)
  }
 }
 function feedScene(a){
  const m=a.meal;if(!m)return 0;
  const age=a.t-m.at,low=quietMotion.matches;
  m.crumbs.forEach((o,i)=>{
   const f=low?1:clamp(age*1.78-i*.019,0,1),r=.14+.046*i;
   o.position.copy(m.from).lerp(m.point,f);
   o.position.x+=f*r*Math.cos(i*2.4);o.position.z+=f*r*Math.sin(i*2.4);
   o.position.y+=.245+Math.sin(pi*f)*1.41;o.visible=age<1.18+i*.075
  });
  m.waves.forEach((o,i)=>{
   const f=(age-.4-i*.31)/1.21;
   o.visible=!low&&f>=0&&f<1;o.scale.setScalar(.22+Math.max(0,f)*3.4)
  });
  return low?0:Math.min(1,age*1.25,Math.max(0,3.4-age))
 }
 hud.addEventListener('pointerdown',e=>{
  if(!v||v.retry||e.target!==hud||v.busy||v.rideTime>0)return;
  const ray=new T.Raycaster(),a=V();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},v.cam);
  if(ray.ray.intersectPlane(new T.Plane(up,0),a)){
   if(v.k==='pond'&&w.canScatter()&&Math.hypot((a.x+8)/5.2,(a.z+5)/4.26)<1)return toss(a);
   a.x=clamp(a.x,-15,15);a.z=clamp(a.z,-11,11);v.auto=false;v.dest=a;v.work=!v.done&&a.distanceTo(v.target)<2.35;
   if(v.work&&!v.done)v.dest.copy(v.target);
   else if(v.k==='lot'){
    const hit=stops.findIndex(([x,z])=>Math.hypot(x-a.x,z-2-a.z)<3.42);
    if(hit>=0){v.work=true;v.index=hit;v.dest=V(stops[hit][0],0,stops[hit][1])}
   }
  }
 });
 const rideLength=5;
 function followHost(a,p,dt){
  const at=p.root.position,host=a.actor.position;
  const dx=host.x-at.x,dz=host.z-at.z,gap=Math.hypot(dx,dz);
  const step=Math.min(dt*5.85,Math.max(0,gap-1.34));
  if(step){
   at.x+=dx*step/gap;at.z+=dz*step/gap;
   const turn=Math.atan2(dx,dz)-p.root.rotation.y;
   p.root.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*12)
  }
  a.friendRing.position.set(at.x,.035,at.z);
  p.animate(dt,a.t,dt?step/dt:0,false,{wave:!quietMotion.matches&&a.busy?1:0})
 }
 function animateVisitors(a,dt){
  const count=a.people.length;
  if(a.rideTime>0){
   a.rideTime=Math.max(0,a.rideTime-dt);
   const u=tau*(1-a.rideTime/rideLength),ride=a.ride;
   const oldX=ride.position.x,oldZ=ride.position.z;
   // Follow the tangent of a closed loop. Both riders share the wagon's transform.
   ride.position.x=stops[seasonIndex()%2?1:2][0]+3.3*Math.sin(u);
   ride.position.z=-5+4.7*(1-Math.cos(u));
   ride.rotation.y=-Math.atan2(4.7*Math.sin(u),3.3*Math.cos(u));
   const spin=Math.hypot(ride.position.x-oldX,ride.position.z-oldZ)/.47;
   if(!quietMotion.matches)for(const wheel of a.rollers)wheel.rotation.z-=spin;
   a.actor.position.set(.58,1.04,0).applyQuaternion(ride.quaternion).add(ride.position);
   a.actor.rotation.y=ride.rotation.y+1.17;
   if(!a.rideTime){
    if(a.i.passenger!=null&&d.hostRibbons?.[seasonIndex()])a.keepsake=ribbonRides.snap(a);
    a.actor.position.set(ride.position.x,0,-2)
   }
  }
  a.people.forEach((p,i)=>{
   if(!a.retry&&d.visitors===i&&a.t>1+i*1.45)ticket(a);
   p.root.visible=i<d.visitors;
   if(a.escort&&i===a.escort.step)return followHost(a,p,dt);
   if(a.rideTime>0&&i===(a.i.passenger??0)){
    p.root.position.set(-.58,1.04,0).applyQuaternion(a.ride.quaternion).add(a.ride.position);
    p.root.rotation.y=a.ride.rotation.y+.75;p.animate(dt,a.t,0,false,{seated:true,wave:quietMotion.matches?0:1});return
   }
   if(a.rideTime>0){
    // Keep spectators off the moving track, on both sides of the loop.
    const cx=stops[seasonIndex()%2?1:2][0],u=p.root.position;
    u.set(cx+(i%2?-5.91:5.91),0,-5.2+Math.floor(i/2)*2.28);
    p.root.rotation.y=Math.atan2(a.actor.position.x-u.x,a.actor.position.z-u.z);
    p.animate(dt,a.t,0,false,{wave:!quietMotion.matches&&Math.sin(a.t*2+i)>.12?1:0});return
   }
   if(p.stopX!=null){
    p.root.position.set(p.stopX+2.16,0,-1.24);
    p.root.rotation.y=Math.atan2(a.actor.position.x-p.root.position.x,a.actor.position.z-p.root.position.z);
    p.animate(dt,a.t,0,false,{wave:!quietMotion.matches&&Math.sin(a.t*1.7+i)>.56?1:0});return
   }
   const t=a.t*.45+i*tau/count,x=10.6*Math.cos(t),z=2+Math.sin(2*t)*2;
   p.root.position.set(x,0,z);p.root.rotation.y=Math.atan2(-Math.sin(t)*10,4*Math.cos(2*t));p.animate(dt,a.t,2,false,{wave:!quietMotion.matches&&i===(d.guided||0)&&w.canGuide()?1:0})
  });
  if(a.picked>0){
   a.picked-=dt;
   a.chips.forEach((o,i)=>{o.position.set(-10+Math.cos(i)*a.picked,1+Math.sin(pi*a.picked/2.1)*2,-2+Math.sin(i)*a.picked);o.visible=a.picked>.04})
  }
 }
 function tick(dt){
  const a=v;if(!a||a.retry||panel.open)return;
  const {actor,points,k,i,keys,cam,job,person}=a,p=actor.position;a.t+=dt;
  if(k==='fest'){
   animateVisitors(a,dt);
   if(a.retry)return
  }
  if((k==='lot'||k==='land'&&!job)&&!a.work&&!a.busy){
   const dist=([x,z])=>Math.hypot(p.x-x,p.z-z);
   a.index=points.reduce((n,b,i)=>dist(b)<dist(points[n])?i:n,0)
  }
  a.done=a.index>=points.length||k==='feed'&&!a.run;
  a.maze=k==='fest'&&seasonIndex()===2&&a.index===1;
  const [x,z]=a.maze?maze[d.maze||0]:points[a.index]||[0,0],target=a.target=V(x,0,z);
  a.marker.position.copy(target);a.marker.visible=!a.done&&!(a.rideTime>0);
  const gap=Math.hypot(x-p.x,z-p.z);
  a.trail.visible=a.marker.visible&&gap>4&&!a.busy&&!a.maze&&(job||a.run||k==='test'||k==='fest');
  if(a.trail.visible){
   const heading=Math.atan2(x-p.x,z-p.z);
   a.trail.children.forEach((arrow,j)=>{
    const dist=(person?1.35:2.8)+j*1.53;
    arrow.visible=dist<gap-1.55;
    if(arrow.visible){arrow.position.set(p.x+dist*Math.sin(heading),.017,p.z+dist*Math.cos(heading));arrow.rotation.y=heading}
   })
  }
  a.marker.scale.setScalar(a.maze?.55:1);
  a.marker.children[2].position.y=quietMotion.matches?1.7:1.7+Math.sin(a.t*4)*.21;
  a.near=Math.hypot(p.x-target.x,p.z-target.z)<(a.maze?.49:a.run?1.06:person?1.64:2.36);
  const dir=a.joy.clone();
  dir.x+=Number(!!(keys.arrowright||keys.d))-Number(!!(keys.arrowleft||keys.a));
  dir.z+=Number(!!(keys.arrowdown||keys.s))-Number(!!(keys.arrowup||keys.w));
  if(dir.lengthSq()>.02){a.auto=false;a.dest=null;a.work=false}
  if(a.auto&&!a.done&&!(a.rideTime>0)&&!a.busy){a.dest=target;a.work=true}
  if(a.dest){
   dir.copy(a.dest).sub(p);dir.y=0;
   if(dir.length()<.25||a.work&&a.near){dir.set(0,0,0);a.dest=null;if(a.work&&!a.done)task()}
  }
  if(a.busy||a.rideTime>0)dir.set(0,0,0);
  const rate=(person?4.92:k==='test'?5+i*1.79:6.51),speed=rate*Math.min(1,dir.length());
  if(speed){
   const dy=Math.atan2(dir.x,dir.z)-actor.rotation.y;
   actor.rotation.y+=Math.atan2(Math.sin(dy),Math.cos(dy))*Math.min(1,dt*(person?18:7));
   p.addScaledVector(dir.normalize(),dt*speed);p.x=clamp(p.x,-15,15);p.z=clamp(p.z,-11,11)
  }
  if(!(a.rideTime>0))p.y=0;
  if(a.roofs)for(const {roof,x} of a.roofs)roof.visible=Math.abs(p.x-x)>4.85||p.z>3.85;
  if(k==='pond'||k==='land'&&!job){
   const rx=(p.x+8)/5.2,rz=(p.z+5)/4.2,r=Math.hypot(rx,rz);
   if(r<1){p.x=-8+5.2*rx/(r||1);p.z=-5+4.2*(r?rz/r:1);a.dest=null}
   if(d.step===7&&Math.abs(p.x)<1.98&&Math.abs(p.z+4)<2.71)p.y=.26
  }
  if(person)person.animate(dt,a.t,speed,false,{seated:a.rideTime>0,wave:a.busy||a.rideTime>0&&!quietMotion.matches?1:0,throwing:a.meal&&!quietMotion.matches?Math.sin(pi*clamp((a.t-a.meal.at)*2,0,1)):0});
  else{
   for(const wheel of a.wheels)wheel.rotation.x+=dt*speed/wheel.userData.wheel;
   sound.motor(speed,!!a.busy,k==='test'?i:2);
   if(a.arm)a.arm.rotation.x=a.busy?-.63*Math.sin(a.busy/.86*pi):0;
   if(a.soil)a.soil.visible=d.step===5||d.parts%2===1
  }
  if(a.busy){
   a.busy=Math.max(0,a.busy-dt);
   if(!a.busy){a.dest=null;a.work=false;complete();if(!v)return;return tick(0)}
  }
  const nearFeed=feedScene(a);
  a.swim.forEach(({root,tail,egg},i)=>{
   if(egg){const t=(i+1)*2.4;root.position.set(-8+Math.cos(t)*3.12,.19,-5+Math.sin(t)*2.14);return}
   const t=a.t*.75+i*.81;root.position.set(-8+Math.cos(t)*3.1,.24,-5+Math.sin(t)*2.1);root.rotation.y=-t-pi/2;tail.rotation.y=.47*Math.sin(t*7);
   if(nearFeed){const target=a.meal.point,angle=t+i*1.51;root.position.lerp(V(-8+(target.x+8)*.73+1.04*Math.cos(angle),.34,-5+(target.z+5)*.73+1.04*Math.sin(angle)),nearFeed);root.rotation.y=mix(root.rotation.y,-angle,nearFeed)}
  });
  a.bubbles.forEach((o,i)=>o.position.y=.18+((i*.23+a.t)%1)*.59);
  const name=k==='pond'?(w.handFed()?'Fed tonight · +1 nutrient':w.canScatter()?'Tap the water to feed':d.fish.length?'Get feed in Supplies':'Buy eggs in Stock'):a.rideTime>0?w.rideName():a.picked>0?a.collect:a.maze?'Corn maze · '+(d.maze+1)+' / '+maze.length:job?(d.step===2?d.parts%2?'Unload soil':'Load soil':job[1]):k==='lot'?w.models[a.index+1][0]:k==='test'?w.models[i][0]+' · Flag '+(a.index+1)+'/4':
   k==='feed'?a.run?(a.index%2?'Feed barn ':'Enter barn ')+(1+(a.index>>1))+' / '+(points.length/2):'Livestock centre':k==='fest'?(a.gift||w.fest[seasonIndex()][a.index+1]||'Tour complete')+' · +'+d.gate:['Pond','Water supply','Greenhouse'][a.index];
  const label=k==='pond'?(w.canScatter()?'Feed fish':'Fish farm'):a.rideTime>0?'Riding…':a.busy?'Working…':a.done?'Finish':k==='lot'?'Inspect':!a.near?'Go here':k==='fest'?a.maze?'Turn':!a.index?['Pick','Pick','Pick','Decorate'][seasonIndex()]:'Visit':job?'Work':k==='feed'?a.index%2?'Feed':'Enter':k==='test'?'Pass':'Open';
  const buttonLabel=a.keepsake?'Photo':a.escort&&a.near&&!a.busy?'Show stop':job&&a.near&&!a.busy?['Lift','Dig',d.parts%2?'Unload':'Load','Level','Dig','Lay road','Build'][d.step]:label;
  if(act.textContent!==buttonLabel)act.textContent=buttonLabel;
  const guide=k==='fest'&&a.done&&!a.rideTime&&w.canGuide();
  act.disabled=!!a.busy||a.rideTime>0;
  auto.hidden=!guide&&(a.done||k==='lot'||k==='land'&&!job);
  const mode=guide?'Guide guests':a.auto?'Stop':'Auto';
  if(auto.textContent!==mode)auto.textContent=mode;
  if(guide)auto.removeAttribute('aria-pressed');else auto.setAttribute('aria-pressed',String(!!a.auto));
  const dx=target.x-p.x,dz=target.z-p.z;
  const hint=!a.done&&!(a.rideTime>0)&&Math.hypot(dx,dz)>4?['→','↘','↓','↙','←','↖','↑','↗'][(8+Math.round(4*Math.atan2(dz,dx)/pi))%8]+' ':'';
  const caption=a.keepsake?'Photo ready · '+w.request(i.passenger).name:a.escort?hint+a.escort.name+' · '+a.escort.place:
   a.rideTime>0&&i.passenger!=null?name+' · '+w.request(i.passenger).name:hint+name+(job?' · '+(a.index+1)+'/'+points.length:'');
  if(title.textContent!==caption)title.textContent=caption;
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  const dist=a.maze?.82:cam.aspect<1?1.43:1,at=p.clone().lerp(target,a.done||k==='lot'?0:.2);
  if(k==='pond'){at.x=mix(p.x,-8,.45);at.z=mix(p.z,-5,.48)}at.y=.71;
  cam.position.set(at.x,at.y+(a.maze?12:person?7.9:11)*dist,at.z+(a.maze?3.5:person?10.6:12.8)*dist);
  if(a.rideTime>0&&!quietMotion.matches){
   const seat=a.ride.position,blend=Math.min(1,a.rideTime,rideLength-a.rideTime);
   const z=Math.max(5.9,5.35/cam.aspect),ease=blend*blend*(3-2*blend);
   at.lerp(V(seat.x,1.46,seat.z),ease);
   cam.position.lerp(V(seat.x-1.6,3.97,seat.z+z),ease)
  }
  cam.lookAt(at);draw(a.scene,cam)
 }
 return {get active(){return !!v},tick,start,mount,field,turn,clear,seed,mirrors,world,draw,pine,person}
})();
