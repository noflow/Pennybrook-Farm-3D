'use strict';
// Find material spans while the source parts are still identifiable. Keep the
// ordinary baked mesh, its vertex shading, the hinges and its moving anchor.
const exteriorPaint=(()=>{
 const parts=[],builds={home:['Farmhouse','home'],barn:['Sunny Barn','barn'],workshop:['Workshop','workshop'],mill:['Windmill','mill']};
 const names={wall:'Siding',roof:'Roof',trim:'Trim',glass:'Windows'};
 const shades=[
  ['Original',null],['Cream',0xffe7b3],['Honey',0xf2af49],['Poppy',0xdb4034],['Rose',0xe47991],
  ['Plum',0x785286],['Sky',0x65b4da],['Leaf',0x78ad68],['Teal',0x278a80],['Midnight',0x33466b],['Cedar',0x996243]
 ];
 const pane=[['Original',null],['Sunny',0xffc259],['Sea',0x51cdca],['Cloud',0xc3e6fa],['Lilac',0xba9ade],['Sunset',0xff9781]];
 const options=k=>k==='glass'?pane:shades;
 const native=()=>({
  home:[0xf3bd78,0xffda97,0xffdf9d,0xffd690,0xffdfa0,0xf8c476],
  barn:[barnRed,0xe74732,0xd53524,0xe04932,0xd03523,0xca3121,0xb92a22,0xb5231d],
  workshop:[0xf2ad59,0xdc883e,0xea9e4e,0xffdfa0],
  mill:[0xfce0a5]
 });
 const shingles=new Set([0x34465a,0x415975,0x435570,0x546d89,0x304860,0x405473,0x38465b,0x425b6f,0xdd4f2e,0xc53d25,0xd9472c,0xe25b30,0xaf3423,0x9d3923,0xc4603b,0xa84826,0x9f3224,0xc74327]);
 function bakePart(key,root,casts=true,tier=1,role='base'){
  const spans=[],walls=native()[key];
  let offset=0;
  root.traverse(o=>{
   if(!o.isMesh)return;
   const end=offset+o.geometry.attributes.position.count;
   const code=o.material.color.getHex();
   const part=o.userData.pane?'glass':walls.includes(code)?'wall':shingles.has(code)?'roof':code===cream||key==='workshop'&&code===0x187968?'trim':null;
   if(part)spans.push({part,offset,end});
   offset=end
  });
  bake(root,casts,solid,1.16);
  const mesh=root.children[0];
  if(!mesh)return root;
  parts.push({key,root,tier,role,mesh,spans});
  return root
 }
 function prepare(piece){
  const attr=piece.mesh.geometry.attributes.color,channels={};
  // Only store vertices that actually take paint. Door glass and metal
  // fittings keep their own lighting. Old trim choices are captured as seen.
  for(const s of piece.spans){
   const {part,offset,end}=s,stats=channels[part]??={sum:0,n:0};
   s.old=attr.array.slice(offset*3,end*3);
   for(let i=0;i<s.old.length;i+=3){stats.sum+=Math.max(s.old[i],s.old[i+1],s.old[i+2]);stats.n++}
  }
  for(const s of piece.spans){
   const stat=channels[s.part];
   s.mean=Math.max(.01,stat.sum/stat.n)
  }
 }
 const saved=k=>farm.houseColours?.[k]||{};
 const seen=k=>k==='home'?chapter()>=2:k==='workshop'?!!craft.built:k==='barn'?chapter()>=4:growing.hasMill();
 function paint(key,draft){
  const ink={};
  for(const id in names){
   const hex=options(id)[draft[id]]?.[1];
   if(hex!=null)ink[id]=new T.Color(hex)
  }
  for(const p of parts){
   if(p.key!==key)continue;
   const attr=p.mesh.geometry.attributes.color;
   if(!p.prepared){prepare(p);p.prepared=true}
   for(const {part,old,offset,mean} of p.spans){
    const c=ink[part];
    if(!c){attr.array.set(old,offset*3);continue}
    for(let i=0,j=offset;i<old.length;i+=3,j++){
     const f=clamp(Math.max(old[i],old[i+1],old[i+2])/mean,.34,1.38);
     attr.setXYZ(j,c.r*f,c.g*f,c.b*f)
    }
   }
   attr.needsUpdate=true
  }
 }
 function restore(){
  for(const k in builds)if(farm.houseColours?.[k])paint(k,saved(k))
 }
 // Render one still on each choice. Reuse the game's WebGL context and
 // geometry, restoring the live colours before the next animation frame.
 function snapshot(key,draft,view,target){
  const stage=new T.Scene();
  stage.background=new T.Color(0xc7eced);
  stage.add(new T.HemisphereLight(0xfffcf0,0xf1c890,1.37));
  const sun=new T.DirectionalLight(0xffecd5,1.96);sun.position.set(4,8,6);stage.add(sun);
  const cap=key==='barn'?farm.barnTier:farm.houseTier;
  const g=group(stage);
  const tall=key==='mill'?10.1:key==='barn'?7.46:key==='home'?5.4:4.52;
  const wide=key==='barn'?9.6:key==='workshop'?6.2:key==='mill'?8.4:7.66;
  const radius=Math.max(tall*.633+1,wide*.401);
  for(const p of parts){
   if(p.key!==key||p.tier>cap)continue;
   // Outdoor walls fade near the player. A tabletop preview stays opaque.
   const mesh=new T.Mesh(p.mesh.geometry,figurePaint);
   if(p.role==='pivot'||p.role==='blades')mesh.position.copy(p.root.position);
   if(p.role==='blades')mesh.rotation.z=.46;
   g.add(mesh)
  }
  const r=wide*.685;
  tube(g,0x83b46b,0,-.17,0,r,r-.09,.31,36);
  tube(g,0xad7756,0,-.377,0,r-.09,r-.23,.17,36);
  for(let j=0;j<19;j++){
   const x=(r-.76)*Math.cos(j*.32),z=(r-.76)*Math.sin(j*.32);
   if(z>0&&Math.abs(x)<1.43)continue;
   oval(g,0x4d9655,x,.108,z,.53,.34,.349);
   oval(g,j%2?0xfed146:0xffdfa7,x,.298,z,.142,.156,.153)
  }
  contact(g,0,0,wide+1.32,key==='mill'?5.81:7.37,.015);
  for(let j=0;3.14+j*.78<r;j++)box(g,0xdab873,0,.005,2.67+j*.78,1.74,.047,.742);
  const angle=[.45,1.71,3.41,5.55][view],lens=new T.OrthographicCamera(-radius*1.623,radius*1.623,radius,-radius,.1,62);
  lens.position.set(14*Math.sin(angle),tall*.475+5.28,14*Math.cos(angle));lens.lookAt(0,tall*.475,0);
  const old=renderer.getViewport(new T.Vector4()),ratio=renderer.getPixelRatio();
  const w=Math.floor(Math.min(620,canvas.width,canvas.height*1.623)),h=Math.floor(w/1.623);
  try{
   paint(key,draft);
   renderer.setViewport(0,0,w/ratio,h/ratio);
   renderer.render(stage,lens);
   target.width=w;target.height=h;
   target.getContext('2d').drawImage(canvas,0,canvas.height-h,w,h,0,0,w,h)
  }finally{
   paint(key,saved(key));
   renderer.setViewport(old);dirty=true
  }
 }
 function book(msg='',back=()=>valleyBook.shelf('farm')){
  valleyBook.page('Paint shed','build',back,msg);
  note('Choose a building. Turn the model, try colours and save a favourite. Paint is free.');
  for(const [key,[name,art]] of Object.entries(builds))if(seen(key)){
   const active=Object.keys(names).filter(k=>saved(key)[k]).length;
   option(art,name,active?active+' custom colours':'Try a new look',()=>studioFor(key,()=>book('',back)))
  }
  option('home','Doors and shutters',palettes[farm.paint][0]+' · Original farmhouse colours',paintPanel)
 }
 function studioFor(key,back){
  if(!seen(key))return;
  const [name,art]=builds[key];
  valleyBook.page(name,art,back);
  const el=wardrobeElement,draft={...saved(key)};
  let view=0,part='wall';
  const model=el(content,'psModel'),pic=el(model,'','','canvas'),spin=el(model,'psTurn','↻ Turn','button');
  const tabs=el(content,'psTabs'),status=el(content,'psStatus'),palette=el(content,'psTray'),actions=el(content,'psActions');
  const reset=el(actions,'','Original','button'),ok=el(actions,'','Save colours','button');
  const label=()=>Object.entries(names).map(([k,n])=>n+' '+(options(k)[draft[k]]||options(k)[0])[0]).join(', ');
  status.setAttribute('role','status');pic.setAttribute('role','img');
  function preview(){
   pic.setAttribute('aria-label',name+' · '+label());
   snapshot(key,draft,view,pic)
  }
  function show(){
   for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.part===part));
   palette.replaceChildren();
   const values=options(part);
   for(const [i,[n,color]] of values.entries()){
    const b=el(palette,'','','button');
    const chip=el(b,'','','i');if(color)chip.style.background='#'+color.toString(16).padStart(6,'0');
    el(b,'',n,'span');
    b.setAttribute('aria-label',names[part]+' · '+n);
    b.onclick=()=>{
     if(!b.isConnected)return;
     draft[part]=i;choose();preview()
    }
   }
   choose()
  }
  function choose(){
   const n=draft[part]||0;
   for(const [i,b] of [...palette.children].entries())b.setAttribute('aria-pressed',String(i===n));
   status.textContent=names[part]+' · '+options(part)[n][0]
  }
  for(const [k,n] of Object.entries(names)){
   const tab=el(tabs,'',n,'button');tab.dataset.part=k;
   tab.onclick=()=>{part=k;show()}
  }
  spin.onclick=()=>{view=(view+1)%4;preview()};
  reset.onclick=()=>{for(const k in names)draft[k]=0;show();preview()};
  ok.onclick=()=>{
   if(!ok.isConnected||!seen(key))return;
   const done=estate.saveChange(()=>{(farm.houseColours??={})[key]={...draft};return true});
   if(!done){status.textContent=estate.retry();return}
   paint(key,draft);dirty=true;
   back();tell('Painted your '+name.toLowerCase()+'!','build')
  };
  show();preview()
 }
 valleyBook.add('farm','build','Paint shed','Pick colours for your buildings',()=>book(),()=>seen('home')&&!voyage);
 return {bakePart,restore,book}
})();
