'use strict';
// Pennybrook Aquarium. The crate is inventory. The journal is a lifetime record.
// Only a confirmed transfer at the aquarium adds a permanent exhibit.
const aquarium=(()=>{
 const site={x:19.23,z:-10.43},title='Pennybrook Aquarium';
 const records=farm.aquarium??={};
 const fish=classic.fish;
 const groups=[
  ['Lily Cove','lilies',0],['Willow Bend','river',0],['Mirror Lake','lake',0],
  ['Coral Reef','reef',1],['Blue Shelf','kelp',1],['Midnight Rift','rift',1],
  ['Megalodon Hall','trench',2]
 ].map(([name,biome,wing],index)=>({name,biome,wing,index,ids:[]}));
 for(const id of classic.ids){
  const f=fish[id],i=id==='meg'?6:!f.ocean?(f.spot??0):f.spot<=4?3:f.spot===8?5:4;
  groups[i].ids.push(id)
 }
 const habitat=id=>groups.find(g=>g.ids.includes(id));
 const displayed=id=>records[id]>0;
 const residents=g=>g.ids.filter(displayed);
 const available=id=>!displayed(id)&&farm.crate[fish[id].name]>0;
 const ready=()=>classic.ids.filter(available);
 const count=()=>classic.ids.filter(displayed).length;
 const total=()=>count()+' / '+classic.ids.length;
 const wings=['Freshwater','Ocean','Megalodon'];
 const glass=[],navy=0x123951,teal=0x087f8e,foam=0x8ce5dc,gold=0xf1ae48;
 let desk,exhibits=[],visit=0;
 art.aquarium='<path d="M3 8Q16-2 29 8V27H3Z" fill="#1c7f9d"/><path d="M6 10Q16 3 26 10V22H6Z" fill="#88e9f2" stroke="#184364"/><path d="M9 16Q14 10 19 15L23 13V20L19 18Q13 23 9 16Z" fill="#ffae3a" stroke-width="1.5"/><circle cx="13" cy="16" r="1" fill="#2f384c" stroke="none"/><path d="M2 28H30" stroke="#713f29" stroke-width="3"/><circle cx="19" cy="11" r="1" fill="white" stroke="none"/>';
 // The gallery occupies the garden on the north side of the bridge path.
 function outside(){
  const {x,z}=site,root=group(scene,x,0,z),g=group(root);
  box(g,0xffe5ae,0,1.72,0,4.04,3.44,3.81);
  for(const [y,h,w,d,c] of [[.24,.48,4.15,3.93,navy],[.55,.13,4.18,3.99,gold],[3.33,.28,4.23,4,teal],[3.57,.2,4.36,4.12,navy],[3.72,.115,4.29,4.06,foam]])
   box(g,c,0,y,0,w,h,d);
  // Brass ribs over a tiled glass dome.
  oval(g,0x2096b9,0,3.62,0,3.74,2.67,3.73,22);
  for(let j=0;j<12;j++){
   const rib=group(g,0,3.65,0);rib.rotation.y=j*pi/6;
   const pt=a=>[1.888*Math.cos(a),1.33*Math.sin(a),0];
   for(let i=0;i<7;i++)rod(rib,j%3?0x75d0ce:gold,pt(i*pi/14),pt((i+1)*pi/14),.034)
  }
  tube(g,navy,0,4.94,0,.35,.52,.22);
  tube(g,gold,0,5.22,0,.044,.064,.67);
  // A copper fish weather vane, also visible from the north gate.
  oval(g,gold,0,5.56,0,1.15,.53,.26);
  for(const s of [-1,1]){
   oval(g,navy,-.29,5.61,s*.108,.085);
   gem(g,gold,.6,5.56+s*.103,0,.44,.33,.19,1).rotation.z=s*.5;
   box(g,teal,1.91*s,1.95,1.89,.2,2.92,.19);
   for(let j=-1;j<=1;j++){
    const port=group(g,s*2.036,1.78,j*1.17);port.rotation.y=s*pi/2;
    ring(port,gold,0,0,0,.405,.084);oval(port,0x37abca,0,0,.012,.8,.8,.075);
    box(port,foam,0,0,.066,.62,.055,.029,.8)
   }
   const p=group(g,s*1.354,1.75,1.916);
   ring(p,navy,0,0,0,.45,.108);ring(p,gold,0,0,.054,.402,.046);
   oval(p,0x207ca3,0,0,.037,.82,.82,.063);
   oval(p,0xffc04c,-.045,-.024,.108,.432,.242,.056);
   gem(p,0xff9e38,.164,-.037,.116,.148,.21,.044);
   oval(p,navy,-.142,0,.137,.054);
   for(const [u,v,r] of [[-.205,.128,.042],[-.132,.226,.065],[.1,.266,.033]])oval(p,0xc3ffff,u,v,.101,r);
   box(g,navy,s*.798,1.28,1.979,.148,2.57,.181);
   pot(g,s*1.583,.033,2.217,.97);
   box(g,teal,s*1.78,3.76,1.664,.318,.608,.36);
   oval(g,gold,s*1.78,4.084,1.664,.337)
  }
  entryTrim(g,1.949,1.452,2.463,navy);
  box(g,gold,0,2.54,2,1.783,.134,.177);
  for(let j=0;j<6;j++)for(const s of [-1,1]){
   box(g,j%2?0xffdeae:0xffe5c6,s*.47,.026,2.315+.701*j,.922,.073,.678);
   if(j%2===0)box(g,teal,s*.113,.071,2.315+.701*j,.295,.022,.085,s*.46)
  }
  bake(g);hangDoors(root,'aquarium',2.033,teal,foam);
  board(root,'AQUARIUM',0,3.054,2.071,3.46,.896,navy);
  block(x,z,4.14,4.012);hideable(root,x,z,4.32,4.022,5.15);
  const door=doors.aquarium=spot('aquarium',x,z+2.949,1.39,1.31);
  Object.assign(door,{model:root,face:1,placeName:title});
  // A returning farmer may have saved on the old patch of grass.
  if(!farm.room&&Math.abs(farm.x-x)<2.35&&Math.abs(farm.z-z)<2.32){
   farm.x=door.x;farm.z=door.z+.7;farm.angle=pi;farm.yaw=0
  }
 }
 // Draw each habitat once at the size of its glass. The room windows and the
 // close-up view share this artwork. No network images or extra WebGL context.
 const palettes={
  lilies:['#fff1a0','#52bea5','#156068','#103f49','#154636','#92dc63'],
  river:['#b6fff0','#26b8ba','#115677','#123d55','#125550','#74d082'],
  lake:['#acebff','#439fd1','#26568e','#192e50','#14395a','#5cbcba'],
  reef:['#bbfff6','#22becd','#1367a6','#0c375c','#0c5364','#ff7560'],
  kelp:['#bcffea','#1da1b1','#0e5285','#123354','#104757','#b6d75a'],
  rift:['#56bde0','#254080','#181944','#0f1438','#241c50','#db83ff'],
  trench:['#62dcea','#0b5a8d','#05234a','#031831','#062647','#29a4bf']
 };
 function environment(g,w,h){
  const tile=document.createElement('canvas');tile.width=w;tile.height=h;
  const c=tile.getContext('2d'),r=brushSeed(501+g.index),b=g.biome;
  const [surface,middle,deep,bottom,plant,tips]=palettes[b],isMeg=g.wing===2;
  const wide=w/h,scale=Math.min(w,h*1.8);
  function fade(y,end,...colors){
   const a=c.createLinearGradient(0,y,0,end);
   colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a
  }
  function ellipse(x,y,rx,ry,color,tilt=0){
   c.beginPath();c.ellipse(x,y,rx,ry,tilt,0,tau);c.fillStyle=color;c.fill()
  }
  function poly(points,color){
   c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
   c.closePath();c.fillStyle=color;c.fill()
  }
  const rect=(x,y,dx,dy,col)=>{c.fillStyle=col;c.fillRect(x,y,dx,dy)};
  function line(points,col,weight){
   c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
   c.strokeStyle=col;c.lineWidth=weight;c.lineCap='round';c.stroke()
  }
  rect(0,0,w,h,fade(0,h,surface,middle,deep,bottom));
  const glow=c.createRadialGradient(w*.35,0,0,w*.35,0,w*.61);
  glow.addColorStop(0,'#ddffff65');glow.addColorStop(1,'#58f5fe00');
  rect(0,0,w,h,glow);
  // Distant ledges, basalt arches and broken ridgelines.
  for(let j=0;j<3;j++){
   const edge=[[0,h]],n=30;
   for(let i=0;i<=n;i++){
    const x=i/n,edgeHeight=Math.pow(Math.abs(x-.5)*2,5),shelf=(.76+.08*j-.09*r()-.06*Math.cos(x*13+j)-edgeHeight*(.17+r()*.26))*h;
    edge.push([x*w,shelf],[x*w+w*.023,shelf+(r()-.5)*h*.065])
   }
   poly([...edge,[w,h]],bottom+['30','53','72'][j])
  }
  if(isMeg||b==='rift'){
   for(let j=0;j<5;j++){
    const x=(.02+j*.214)*w,y=(.48+r()*.29)*h;
    c.beginPath();c.moveTo(x,h);c.lineTo(x,y);
    c.quadraticCurveTo(x+w*.099,y-h*.07,x+w*.22,y+h*.034);
    c.lineTo(x+w*.22,h);c.lineTo(x+w*.187,h);
    c.bezierCurveTo(x+w*.186,y-h*.04,x+w*.039,y-h*.04,x+w*.037,h);
    c.fillStyle=bottom+'77';c.fill();
    rect(x-.01*w,y,.06*w,h*.035,deep+'b0')
   }
  }
  for(let j=0;j<17;j++){
   const x=w*r(),dx=(.001+r()**3*.08)*w,beam=h*(.3+.7*r());
   poly([[x,0],[x+dx,0],[x+dx*1.7-beam*.31,beam],[x-beam*.36,beam]],fade(0,beam,'#e9ffff2a','#88fffa00'))
  }
  // Water surface and refracted glints.
  for(let j=0;j<126;j++)ellipse(w*r(),r()**2*h*.072,r()*w*.045,h*(.001+r()*.003),'#e5ffff50',r()*.1-.05);
  for(let j=0;j<230;j++){
   const rad=(r()*.002+.0003)*scale;
   ellipse(r()*w,r()*h,rad,rad,'#deffff55')
  }
  if(b==='lilies')for(let j=0;j<8;j++){
   const x=w*r(),y=h*(.02+r()*.074),l=scale*(.05+r()*.04);
   line([[x,y],[x+l*.25,h*.19],[x-l*.73,h*.39],[x-l,h*.98]],'#335c4735',l*.058);
   ellipse(x,y,l,l*.17,'#3e855e',.04);ellipse(x,y-3,l*.9,l*.11,'#8aba54',.04)
  }
  const sand=g.wing===0?'#ccb47a':b==='reef'?'#e6d398':b==='kelp'?'#65adb0':'#225c85';
  const bed=x=>h*(.895+.022*Math.sin(x*12/w+g.index));
  const floor=[[0,h]];
  for(let i=0;i<=44;i++)floor.push([i*w/44,bed(i*w/44)]);
  poly([...floor,[w,h]],fade(.86*h,h,sand,bottom));
  for(let i=0;i<90;i++){
   const x=w*r();
   ellipse(x,bed(x)+h*.1*r(),w*(.002+.032*r()),h*.002,'#c1ffff40',-.06)
  }
  function rock(x,y,l){
   const a=[[x-l,y],[x-l*.79,y-.54*l],[x-l*.24,y-.77*l],[x+.57*l,y-.63*l],[x+l,y-.01*l],[x+.3*l,y+l*.14]];
   poly(a,fade(y-l*.84,y,plant,bottom));poly(a.slice(1,4),tips+'66');
   poly([a[2],a[3],a[4],a[5]],'#438cb437')
  }
  function grass(x,y,size){
   for(let j=-3;j<=3;j++){
    const to=x+size*(j*.114+(r()-.5)*.15),dy=size*(r()*.54+.46);
    c.beginPath();c.moveTo(x,y);c.bezierCurveTo(to,y-dy*.27,x-dy*.18,y-dy*.61,to,y-dy);
    c.bezierCurveTo(x,y-dy*.7,to+dy*.2,y-dy*.28,x+dy*.053,y);
    c.fillStyle=fade(y-dy,y,tips,j%2?plant:bottom);c.fill()
   }
  }
  function coral(x,y,len,angle,level,c1){
   const a=x+Math.sin(angle)*len,d=y-Math.cos(angle)*len;
   line([[x,y],[a,d]],c1,len*.26);
   if(!level)return ellipse(a,d,len*.23,len*.28,'#ffd99b');
   coral(a,d,len*.74,angle+.46+r()*.21,level-1,c1);
   coral(a,d,len*.83,angle-.43-r()*.22,level-1,c1)
  }
  for(let i=0;i<28;i++){
   const x=w*r(),mult=.53+.58*r()+.34*Math.cos(7*x/w),l=scale*.086*mult;
   rock(x,bed(x)+.04*h*r(),l);
   if(i%3===0)grass(x,bed(x)+h*.02,l*.99)
  }
  for(const s of [0,1]){
   for(let i=0;i<6;i++){
    const x=(s+(1-s*2)*r()**2*.13)*w,y=bed(x)+.07*h,l=scale*(.15+.16*r());
    if(b==='reef'||b==='rift')coral(x,y,l*.31,r()-.5,3,i%2?tips:b==='rift'?'#5afaff':'#ffac42');
    else grass(x,y,l*(b==='kelp'?1.75:1));
    if(i%2===0)rock(x,y,l*.42)
   }
  }
  if(isMeg){
   // A tiny survey submarine and searchlight give the shark a scale reference.
   c.save();c.translate(w*.185,h*.742);c.scale(scale*.00145,scale*.00145);
   poly([[38,-6],[182,-62],[182,14],[38,1]],'#b1ffed21');
   line([[-12,-9],[-12,-21],[2,-21]],'#ffc457',5);
   ellipse(0,0,36,16,'#082445');ellipse(2,-3,31,13,'#efa930');
   rect(-22,8,42,4,'#b54d21');rect(-39,-9,9,18,'#e57d31');
   for(const x of [-12,1,15]){ellipse(x,-4,6,6,'#164268');ellipse(x,-5,4,4,'#93f4ee')}
   ellipse(33,-4,4,5,'#fffcca');c.restore()
  }
  for(let j=0;j<4;j++){
   const x=w*(.11+.257*j);
   for(let i=0;i<8;i++){
    const y=h*(.91-i*.045-.03*r()),a=x+(r()-.5)*scale*.036,l=scale*(.001+r()*.005);
    ellipse(a,y,l,l,'#faffff3b');ellipse(a-l*.36,y-l*.37,l*.34,l*.34,'#ffffff99')
   }
  }
  return tile
 }
 // The tank windows are part of the walkable room. Cache one cutout per
 // resident and swim it through a shallow volume in front of the reef.
 const skins=new Map();
 // A travelling wave runs from shoulder to tail. Blend two shared poses so
 // the cutouts can flex independently without uploading new frames.
 function swimMesh(){
  const geo=new T.PlaneGeometry(1,1,18,2),rest=geo.attributes.position;
  geo.morphTargetsRelative=true;
  geo.morphAttributes.position=[0,pi/2].map(phase=>{
   const frame=rest.clone();
   for(let i=0;i<rest.count;i++){
    const u=rest.getX(i)+.5,tail=easeInto(.42,1,u),beat=phase-u*4;
    frame.setXYZ(i,tail*.036*Math.cos(beat),tail*.069*Math.sin(beat),0)
   }
   return frame
  });
  return geo
 }
 const speeds=id=>id==='meg'?.27:.41+(.5+.5*Math.sin(classic.ids.indexOf(id)*4.7))*.37;
 function skin(id){
  if(!skins.has(id)){
   const tex=new T.TextureLoader().load(valleyArt[id][2],()=>{dirty=true});
   tex.colorSpace=T.SRGBColorSpace;
   const mesh=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
   skins.set(id,mesh)
  }
  return skins.get(id)
 }
 function display(root,g,x,z,width,height,angle,wing){
  const shell=group(g,x,0,z),wall=group(root,x,0,z);
  shell.rotation.y=wall.rotation.y=angle;
  const y=.68+height/2,big=wing===2;
  box(shell,navy,0,y-.18,-.45,width+.37,height+.98,.75);
  for(const v of [-1,1]){
   box(shell,teal,v*(width/2+.12),y,.012,.27,height+.67,.39);
   box(shell,gold,v*(width/2+.015),y,.15,.064,height+.12,.098);
   box(shell,foam,0,y+v*height/2,.086,width+.16,.077,.159);
   box(shell,navy,0,y+v*(height/2+.16),.017,width+.59,.202,.5);
   for(let i=0;i<5;i++)oval(shell,gold,width*(i-2)/4.26,y+v*(height/2+.16),.271,.076);
   box(shell,teal,0,y+v*(height/2+.31),-.015,width+.43,.13,.41)
  }
  const label=big?'MEGALODON':wings[wing].toUpperCase();
  board(wall,label,0,.391,.319,big?3.41:2.27,.564,wing===2?0x295487:0x10646b);
  const pane=shape(wall,geo('plane',()=>new T.PlaneGeometry()),new T.MeshBasicMaterial(),0,y,.012,width,height);
  const shoals=groups.filter(a=>a.wing===wing);
  const textures=new Map();
  const bubbles=[];
  for(let i=0;i<(big?16:7);i++){
   const u=oval(wall,0xbaffff,0,0,.15,.023+i%4*.009);
   bubbles.push(u)
  }
  const swimmers=[];
  const place=spot('exhibit',wing===2?0:wing===0?-2.44:2.44,wing===2?-1.8:-.19,1.38,1.14,wing);
  place.placeName=label;place.anchor={x,z};place.screen=pane;
  exhibits.push(place);
  let current,shown=-1;
  function choose(hab){
   current=hab;shown=count();place.habitat=hab;
   if(!textures.has(hab)){
    const tex=new T.CanvasTexture(environment(hab,big?1024:512,big?512:320));
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;textures.set(hab,tex)
   }
   pane.material.map=textures.get(hab);pane.material.needsUpdate=true;
   for(const s of swimmers)s.removeFromParent();
   swimmers.length=0;
   for(const id of residents(hab)){
    const o=shape(wall,geo('swimmer',swimMesh),skin(id),0,0,0);
    o.name=id;swimmers.push(o)
   }
  }
  const timer={at:0};
  function change(hab){
   if(current!==hab||shown!==count())choose(hab);
   timer.at=clock+14
  }
  change(shoals.find(a=>residents(a).length)||shoals[0]);
  glass[wing]={change};
  return t=>{
   const still=quietMotion.matches;
   if(shown!==count())change(shoals.find(a=>residents(a).length)||current);
   if(t>timer.at&&!still){
    const occupied=shoals.filter(a=>residents(a).length),pool=occupied.length?occupied:shoals;
    const hab=pool[(pool.indexOf(current)+1)%pool.length];
    if(hab!==current)choose(hab);
    timer.at=t+14
   }
   for(let i=0;i<bubbles.length;i++){
    const p=still?(i*.312)%1:(t*.12+i*.312)%1;
    bubbles[i].position.set(width*((i%2?.391:-.334)+.015*Math.sin(11*p+i)),.72+p*(height-.13),.166)
   }
   const n=swimmers.length,rows=Math.ceil(Math.sqrt(n));
   swimmers.forEach((o,i)=>{
    const a=still?0:t*speeds(o.name)+2.4*i+.31,depth=Math.cos(a);
    const row=i%rows,peers=Math.ceil((n-row)/rows),slot=Math.floor(i/rows);
    const l=big?width*.695:Math.min(height*1.48/rows,width*Math.min(.435,.92/peers))*(fish[o.name].legend?1.04:.94);
    const size=l*(still?1:.91+.089*depth);
    const beat=t*(big?3.2:4+speeds(o.name)*4)+i;
    o.morphTargetInfluences[0]=still?0:Math.cos(beat);
    o.morphTargetInfluences[1]=still?0:Math.sin(beat);
    const level=big?.512:((row+.5)/rows)*.79+.105;
    const drift=(width/peers-size*.86)*.42;
    const u=width*((slot+.5)/peers-.5)+Math.sin(a)*drift;
    // Project a turn onto the glass. A physical pivot here would put the tail
    // through the back wall of the exhibit.
    const turn=still?1:-Math.sign(depth||1)*(.44+.56*Math.abs(Math.tanh(depth*(big?14:7))));
    o.position.set(u,.68+height*(level+(still?0:(big?.019:.095/rows)*Math.cos(a*2.65))),.085+depth*.05);
    o.scale.set(size*turn,size*144/260,1);
    o.rotation.set(0,0,still?0:Math.sin(a*2.65)*.056);
    o.renderOrder=5+Math.round(10*(depth+1))
   })
  }
 }
 function inside(g,root){
  exhibits=[];
  const ticks=[];
  // Inlaid tile floor with a brass compass rose and illuminated railings.
  box(g,navy,0,-.247,.11,11.74,.406,9.68);
  for(let i=-6;i<=6;i++)for(let j=-5;j<6;j++){
   const x=i*.887,z=j*.866;
   box(g,(i+j)%2?0x8ebabc:0xa7d3cd,x,-.029,z,.876,.08,.856)
  }
  for(const [r,c] of [[1.39,navy],[1.32,gold],[1.28,teal],[1.146,0x177487]])tube(g,c,0,.049-r*.02,.21,r,r,.014,48);
  for(let i=0;i<8;i++){
   const a=pi*i/4,l=i%2?.75:1.14;
   const star=group(g,0,.047,.21);star.rotation.y=a;
   gem(star,i%2?foam:cream,0,0,l*.53,.32,.047,l*.865)
  }
  tube(g,gold,0,.061,.21,.235,.236,.053,16);
  for(const s of [-1,1]){
   box(g,navy,s*5.56,.49,.11,.264,1.1,8.681);
   box(g,gold,s*5.56,1.08,.11,.31,.079,8.741);
   box(g,navy,s*3.338,.34,4.316,4.362,.743,.225);
   box(g,foam,s*3.338,.73,4.316,4.382,.122,.268);
   pot(g,s*4.957,.056,2.88,1.26);
   const wing=s<0?0:1;
   ticks.push(display(root,g,s*3.93,-.78,3.142,1.957,-s*.781,wing));
   // Step the colliders around the angled glass, leaving the centre aisle open.
   for(let j=0;j<8;j++)block(s*(2.665+j*.354),-2.117+j*.366,.628,.674);
   block(s*4.397,-2.694,2.401,3.259);
   block(s*4.958,2.88,.754,.754)
  }
  ticks.push(display(root,g,0,-3.339,9.57,4.128,0,2));
  block(0,-3.969,11.19,1.897);
  subSafari.trophy(root);
  // Ticket counter with a small shell and an open donation ledger.
  const counter=group(g,-3.34,0,2.063);
  box(counter,teal,0,.533,0,2.093,1.038,1.067);
  for(let j=-3;j<=3;j++)box(counter,navy,j*.289,.514,.539,.046,.825,.055);
  box(counter,gold,0,.997,0,2.248,.109,1.149);
  box(counter,cream,0,1.103,0,2.31,.145,1.231);
  for(const s of [-1,1]){
   box(counter,navy,.271+s*.276,1.201,.08,.537,.05,.654,s*.092);
   box(counter,white,.271+s*.276,1.237,.08,.508,.058,.601,s*.091);
   for(let j=-2;j<=2;j++)box(counter,0x5e90aa,.271+s*.276,1.281,.079+.085*j,.338,.011,.022,s*.091)
  }
  oval(counter,0xe8914f,-.685,1.233,.101,.412,.156,.39);
  oval(counter,gold,-.685,1.359,.101,.346,.232,.346);
  oval(counter,cream,-.685,1.51,.101,.103);
  board(root,'DONATE',-3.34,.577,2.652,1.748,.543,navy);
  block(-3.34,2.062,2.244,1.13);
  desk=spot('donate',-1.747,2.153,1.664,1.482);desk.anchor={x:-3.34,z:2.062};desk.placeName='fish';
  rug(g,0,3.69,1.89,1.163,teal);
  for(const s of [-1,1])box(g,cream,s*.207,.076,3.646,.506,.039,.122,s*.56);
  spot('exit',0,3.935,.944,.444);
  return t=>ticks.forEach(tick=>tick(t))
 }
 function cameraView(){
  const ratio=camera.aspect;
  const f=clamp(1.04/ratio,1,2.16)*clamp(zoom/7.6,.87,1.12);
  const x=pos.x*(ratio<.78?.57:.23);
  camera.position.set(x,1.61+4.03*f,8.1*f+.23*pos.z);
  camera.lookAt(x,1.51,-.625+.25*pos.z);camera.updateMatrixWorld();
  targetRing.visible=!!destination;
  if(destination)targetRing.position.set(destination.x,.118,destination.z)
 }
 function tap(x,y){
  if(!room){
   if(pos.x<13||pos.z<site.z+1||pinObscured(doors.aquarium))return false;
   const a=project(site.x,3.04,site.z+2.13),b=project(site.x+1.78,3.04,site.z+2.13);
   if(!a.visible||Math.abs(x-a.x)>Math.max(22,Math.abs(b.x-a.x))||Math.abs(y-a.y)>Math.max(14,Math.abs(b.x-a.x)*.27))return false;
   travel(doors.aquarium,true);return true
  }
  if(room.id!=='aquarium')return false;
  const ray=new T.Raycaster();
  ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
  const hit=ray.intersectObjects(exhibits.map(e=>e.screen),false)[0];
  if(hit){
   travel(exhibits.find(e=>e.screen===hit.object),true);return true
  }
  const a=rayToGround(x,y,1);
  if(a&&Math.abs(a.x+3.34)<1.21&&Math.abs(a.z-2.063)<.89){travel(desk,true);return true}
  return false
 }
 // Donation desk and viewing deck. Every transfer rechecks both the room and
 // inventory to make delayed clicks, double taps and already sold items safe.
 const inHall=()=>room?.id==='aquarium';
 function link(){
  const n=ready().length;
  option('aquarium',inHall()?'Aquarium desk':title,total()+' on display'+(n?'  ·  '+n+' to donate':'  ·  Tour the tanks'),()=>goTo('aquarium'))
 }
 function goDesk(){travel(desk,true)}
 function heading(){
  return ['aquarium',(count()===classic.ids.length?'Tour':'Donate')+'  ·  '+total(),desk]
 }
 function page(label,style=''){
  tour=null;visit++;
  dialog(label,'aquarium','aqPage '+style);
  messageBox.classList.remove('show')
 }
 function add(parent,tag,cn,html=''){
  const el=document.createElement(tag);
  el.className=cn;el.innerHTML=html;parent.append(el);return el
 }
 function button(parent,cn,text,label,fn){
  const b=add(parent,'button',cn,text);
  b.setAttribute('aria-label',label);b.onclick=fn;return b
 }
 // At most one suggestion per fishing spot, using the same pool as a
 // real cast. Never draw from the RNG or change the selected bait here.
 const filled=()=>groups.filter(g=>g.ids.some(displayed)).length;
 function wishList(){
  if(!inHall())return;
  page('Keeper’s wish list');
  simpleUI.returnTo(catalog);
  const n=filled(),m=count();
  const card=add(content,'section','aqProgress','<strong>'+n+' / 7 tanks have fish</strong><div><i style="width:'+100*n/7+'%"></i></div>');
  add(card,'span','',n===7?'A swimmer in every tank!':m?'Find a new species. Each fish gets a permanent home.':'Your first mission is to give one fish a home.');
  const tags=add(content,'div','aqTanks');
  for(const g of groups){
   const many=residents(g).length;
   button(tags,many?'aqFilled':'',icon(g.wing===0?'fish':g.wing===1?'seaRod':'star')+'<span>'+g.name+'</span><small>'+many+' / '+g.ids.length+'</small>',g.name+' · '+many+' of '+g.ids.length,()=>roster(g))
  }
  const waiting=ready();
  if(waiting.length)option('aquarium','Ready to donate',waiting.map(id=>fish[id].name).join(' · '),catalog);
  if(m<classic.ids.length){
   const tomorrow=!catchLimit(),day=farm.day+Number(tomorrow),minute=tomorrow?420:farm.minutes;
   add(content,'h2','aqHeading',tomorrow?'Try tomorrow at 7 am':'Biting now · '+formatTime());
   note('Tap a fish for its forecast and route. Look for an empty tank first. Bites change after a catch.');
   if(classic.line)note('Your current line is out at '+classic.spots[classic.line.spot]+'. Finish that catch first.');
   const chosen=new Set();
   for(let spot=0;spot<(fleet.owned?9:6);spot++){
    const possible=classic.ids.filter(id=>(spot<6||waters.d.sonar||fish[id].legend)&&!displayed(id)&&!available(id)&&!chosen.has(id)&&classic.canHook(id,spot,day,minute));
    const id=possible.find(k=>!habitat(k).ids.some(displayed))||possible[0];
    if(!id)continue;
    chosen.add(id);
    const g=habitat(id),f=fish[id];
    const location=spot<3?'Freshwater':spot<6?'Pearl Pier':'Boat';
    const detail=location+' · '+classic.spots[spot]+(f.legend?' · Cast in green':'')+(g.ids.some(displayed)?'':' · Empty tank');
    const row=button(content,'aqRow','<img alt="" src="'+valleyArt[id][2]+'"><span><b>'+f.name+'</b><small>'+detail+'</small></span>'+icon('next'),f.name+' · '+detail,()=>angling.plan(id,wishList,'',spot));
    row.dataset.wish=id;row.dataset.spot=spot
   }
   if(!chosen.size)note('No new species at these spots right now. Tap a tank for its full list and next bites.')
  }
  option('exit','Back to the desk','Donations and tank tours',catalog)
 }
 function catalog(){
  if(!inHall())return;
  page('Aquarium desk');
  const all=ready(),n=count();
  const card=add(content,'section','aqProgress','<strong>'+total()+' species on display</strong><div><i style="width:'+100*n/classic.ids.length+'%"></i></div>');
  add(card,'span','',n===classic.ids.length?'Every species has a home. Thank you!':all.length?'Choose one fish from your bag to donate.':'Bring a new species from the lake or ocean.');
  option('compass','Keeper’s wish list',filled()+' / 7 tanks have fish · Find a missing species',wishList);
  subSafari.entry(catalog);
  const tabs=add(content,'div','aqTabs');
  button(tabs,'',icon('fish')+'Tour tanks','Tour tanks',()=>viewTank(habitat(classic.ids.find(displayed))||groups[0]));
  button(tabs,'aqGold',icon('aquarium')+'Megalodon','Megalodon Hall',()=>viewTank(groups[6]));
  if(all.length){
   add(content,'h2','aqHeading','Ready to donate  ·  '+all.length);
   for(const id of all){
    const f=fish[id],stock=farm.crate[f.name];
    const row=button(content,'aqRow','<img alt="" src="'+valleyArt[id][2]+'"><span><b>'+(f.legend?'★ ':'')+f.name+'</b><small>'+stock+' in bag  ·  '+habitat(id).name+'</small></span>'+icon('next'),'Donate '+f.name,()=>confirmFish(id));
    row.dataset.fish=id
   }
   note('The aquarium takes one of each species. You keep any extras.')
  }else if(n<classic.ids.length){
   note('Only fish in your bag can be donated. Fish you already sold still count in your journal.');
   option('basket','Fish journal','Find a species you still need',()=>fishBook(false))
  }
  add(content,'h2','aqHeading','Explore the exhibits');
  for(const g of groups){
   const row=button(content,'aqList','<i style="background:'+palettes[g.biome][1]+'"></i>'+g.name+'<span>'+residents(g).length+' / '+g.ids.length+'</span>'+icon('next'),'View '+g.name,()=>viewTank(g));
   row.dataset.tank=g.index
  }
 }
 function confirmFish(id){
  if(!inHall()||!available(id))return catalog();
  const f=fish[id],g=habitat(id);
  page('Donate a fish');
  const token=visit;
  add(content,'div','aqPreview','<img src="'+shoal.uri(id,!quietMotion.matches)+'" alt=""><strong>'+f.name+'</strong><small>'+g.name+'</small>');
  note('Donate one '+f.name+' to the aquarium? It will live here permanently. You’ll have '+(farm.crate[f.name]-1)+' left in your bag.');
  const confirm=button(content,'aqYes',icon('heart')+'Donate one','Confirm donation',()=>{
   if(token!==visit||!inHall()||!panel.open||!confirm.isConnected||!available(id))return;
   confirm.disabled=true;
   farm.crate[f.name]--;records[id]=farm.day;
   saveFarm();
   if(!canSave){
    farm.crate[f.name]++;delete records[id];
    page('Fish returned');
    note('We couldn’t save the donation. Your fish is still in your bag.');
    option('aquarium','Back to the desk','',catalog);return
   }
   sound.play('water',.44);viewTank(g,id)
  });
  button(content,'aqKeep','Keep in bag','Keep in bag',catalog)
 }
 let tour=null;
 panel.addEventListener('close',()=>{if(!panel.open)tour=null});
 function viewTank(g,release,welcome=true){
  if(!inHall())return;
  page(g.name,'aqGallery'+(g.wing===2?' aqGiant':''));
  glass[g.wing].change(g);dirty=true;
  const ids=residents(g),giant=g.wing===2;
  if(release)ids.unshift(...ids.splice(ids.indexOf(release),1));
  const parent=add(content,'div','aqSea');
  parent.setAttribute('role','group');parent.setAttribute('aria-label',g.name+' viewing window');
  const tile=environment(g,giant?1536:1200,giant?760:682);parent.append(tile);
  const n=ids.length,actors=[];
  for(let j=0;j<12;j++){
   const bubble=add(parent,'i','aqBubble');
   bubble.style.cssText='left:'+(j%2?13+j*1.56:72+j*1.6)+'%;width:'+(j%5+3)+'px;animation-delay:-'+j*.73+'s;animation-duration:'+(4+j%4)+'s'
  }
  const info=add(content,'div','aqCaption');
  function select(id,welcome=false){
   const f=fish[id],best=farm.fishBest[id];
   for(const actor of actors)actor.el.setAttribute('aria-pressed',String(id===actor.id));
   info.innerHTML='<strong>'+(welcome?'Welcome, ':'')+(f.legend?'★ ':'')+f.name+(welcome?'!':'')+'</strong><span>Donated on day '+records[id]+(best?'  ·  Best catch '+best+' cm':'')+'</span>'
  }
  for(const id of ids){
   const f=fish[id],i=actors.length;
   const el=button(parent,'aqSwimmer','<img alt="" draggable="false" src="'+shoal.uri(id,!quietMotion.matches)+'">',f.name,()=>select(id));
   el.dataset.swimmer=id;
   actors.push({el,id,i,speed:speeds(id),phase:i*2.4+.35})
  }
  if(!n){
   const hint=giant?'Catch the Megalodon':'No donations yet';
   const desc=giant?'The Trench  ·  7–10 PM<br>Use a Star rod and cast in green after catching 3 different ocean species.':'Bring a '+fish[g.ids[0]].name+' or another fish from this habitat.';
   const possible=g.ids.find(available);
   const welcome=add(parent,'div','aqEmpty','<strong>'+(possible?'Ready to move in!':hint)+'</strong><span>'+(possible?fish[possible].name+' is in your bag.':desc)+'</span>');
   if(possible)button(welcome,'aqGold','Donate one','Donate '+fish[possible].name,()=>confirmFish(possible))
  }
  info.setAttribute('aria-live','polite');
  if(n)select(ids[0],welcome&&!!release);
  else info.innerHTML='<strong>'+wings[g.wing]+' gallery</strong><span>'+n+' / '+g.ids.length+' species on display</span>';
  const ctrls=add(content,'div','aqControls');
  function next(dir){
   viewTank(groups[(g.index+dir+groups.length)%groups.length]);
   $('.aqControls').children[dir<0?0:3].focus({preventScroll:true})
  }
  button(ctrls,'aqArrow','‹','Previous tank',()=>next(-1));
  button(ctrls,'aqGold',icon('heart')+'Donate','Donation desk',catalog);
  button(ctrls,'',icon('fish')+'Fish '+n+'/'+g.ids.length,'Fish in this tank',()=>roster(g));
  button(ctrls,'aqArrow','›','Next tank',()=>next(1));
  tour={parent,actors,giant,release:welcome?release:null,time:0};
  animate(0)
 }
 function roster(g){
  page(g.name);
  button(content,'aqYes',icon('aquarium')+'Watch tank','Watch tank',()=>viewTank(g));
  note(residents(g).length+' of '+g.ids.length+' on display. Tap a resident to watch it, or a missing fish for its next bite.');
  for(const id of g.ids){
   const f=fish[id],here=displayed(id),bag=available(id);
   const text=here?'Donated on day '+records[id]:bag?'In your bag  ·  Donate one':(f.spot==null?'':classic.spots[f.spot]+' · ')+f.where;
   const b=button(content,'aqRow','<img alt="" src="'+valleyArt[id][2]+'"><span><b>'+f.name+'</b><small>'+text+'</small></span>'+icon('next'),f.name+' · '+text,()=>{
    if(here)viewTank(g,id,false);
    else if(bag)confirmFish(id);
    else angling.plan(id,()=>roster(g))
   });
   b.dataset.resident=id
  }
 }
 // A single active close-up uses the game loop. Fish coast, turn at the ends
 // of each lane, and drift vertically with their own speed and fin timing.
 function animate(dt){
  if(!tour)return;
  const {parent,actors,giant,release}=tour;
  if(!parent.isConnected||!panel.open){tour=null;return}
  const w=parent.clientWidth,h=parent.clientHeight;
  if(!w||!h)return;
  const calm=quietMotion.matches,n=actors.length;
  if(!n||calm&&tour.calm&&tour.w===w&&tour.h===h)return;
  tour.calm=calm;
  tour.time+=dt;
  const t=tour.time,cols=Math.min(n,Math.ceil(Math.sqrt(n*w/h*.57))),rows=Math.ceil(n/cols);
  for(const {id,i,el,speed,phase} of actors){
   const a=t*speed*.73+phase,depth=Math.cos(a),row=i%rows;
   const len=giant?Math.min(w*.89,h*1.73):Math.min(w*Math.min(.49,.978/cols),h*1.45/rows)*(fish[id].legend?1:.91);
   const scale=calm?1:giant?.901+.098*depth:.936+.063*depth;
   const slot=Math.floor(i/rows),peers=Math.ceil((n-row)/rows);
   const mid=(slot+.5)/peers;
   const u=calm?mid:mid+Math.sin(a)*(1/peers-len*scale*.83/w)*.478;
   const v=(row+.5)/rows;
   const x=clamp(u*w,len*scale*.46,w-len*scale*.46);
   const y=h*(.08+.812*v+(calm?0:Math.sin(a*2.41)*(giant?.041:.088)/rows));
   const turn=calm?1:-Math.tanh(depth*(giant?14:8));
   const enter=calm||release!==id?1:easeInto(0,1.38,t);
   const dir=turn<0?-1:1;
   if(tour.w!==w||tour.h!==h)el.style.width=len+'px';
   el.style.transform='translate3d('+mix(dir<0?-len:w+len,x,enter)+'px,'+y+'px,0) translate(-50%,-50%) rotate('+(calm?0:Math.sin(a*2.41)*4.7)+'deg) scale('+dir*scale*(.43+.57*Math.abs(turn))+','+scale+')'
  }
  tour.w=w;tour.h=h
 }
 function interact(s){if(s.kind==='donate')catalog();else viewTank(s.habitat)}
 return {outside,inside,cameraView,link,heading,goDesk,displayed,available,ready,tap,interact,animate}
})();
