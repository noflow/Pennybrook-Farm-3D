'use strict';
Object.assign(art,{
 pig:'<path fill="#f89087" d="M5 16 2 3Q9 3 13 8H19Q26 3 30 3L27 16Z"/><rect fill="#ffb4ac" x="4" y="6" width="24" height="23" rx="10"/><path d="M10 15v1m12-1v1" stroke-width="3.2"/><ellipse fill="#f57c82" cx="16" cy="22" rx="8" ry="5.6"/><path d="M13 21v2m6-2v2"/>',
 duck:'<path fill="#fff8d4" d="M2 14q6 5 11 1C6-4 32-2 26 17Q34 29 16 29 1 29 2 14"/><path fill="#f9a434" d="M22 12h9q-1 6-9 5Z"/><path fill="#ffde82" d="M6 19q6 0 10-1c9 2-2 12-10 1Z"/><circle cx="19" cy="10" r="1.1" fill="#423129"/>',
 goat:'<path fill="#cc8344" d="M9 10 6 1l8 8h5l7-8-2 10Q35 7 29 17l-6-2H9l-6 2Q-3 7 9 10Z"/><path fill="#fff8d9" d="M7 13q2-9 9-6 9-2 9 7l-4 10-5 7-6-7Z"/><path stroke-width="3" d="M11 14v1m10-1v1"/><ellipse cx="16" cy="21" rx="6.8" ry="4.5" fill="#d89077"/><path d="M14 21h.2m4 0h.2"/>',
 jersey:art.cow.replaceAll('#fff9df','#e3a665').replaceAll('#54403a','#8e4c28').replaceAll('#ffaba0','#b8745b'),
 truffle:'<path fill="#79513b" d="M5 23Q0 19 5 11L14 5q11-2 14 8 4 11-7 14-11 4-16-4Z"/><path stroke="#c59467" d="m8 15 4-3m6 0 3-2m-6 10 2-2m4 4 2-3"/>'
});
const herdArt=(()=>{
 // Each breed shares its geometry across the barn, shop and pastures.
 const templates=new Map(),portraits=new Map();
 function model(type){
  const root=group(null),body=group(root),head=group(root),feet=[],wings=[];
  const pig=type==='pig',goat=type==='goat',duck=type==='duck',hen=type==='hen',bird=duck||hen;
  const wool=type==='sheep',cow=type==='cow'||type==='jersey',jersey=type==='jersey';
  const coat=pig?0xff9d95:goat?0xd29357:jersey?0xd89049:wool?0xffedcb:0xfff9df;
  const trim=pig?0xb35353:jersey?0x813824:goat?0x66351e:0x433136;
  const nose=pig?0xf16876:jersey?0xbf7460:0xf99e8c;
  const height=cow?1.04:bird?.42:pig?.593:.81;
  if(bird){
   oval(body,coat,0,.389,0,.665,.62,duck?.946:.74);
   for(let j=-1;j<=1;j++)oval(body,hen?0xd87c37:cream,j*.118,.526,-.365,.194,.437,.24).rotation.x=-.88;
   head.position.set(0,.56,.234);
   oval(head,coat,0,.147,.057,.307,.563,.318);
   oval(head,duck?0x317669:coat,0,.364,.147,.53,.534,.524);
   if(hen)for(let i=-1;i<=1;i++)oval(head,0xe44135,0,.61,.132+i*.106,.129,.18,.155);
   oval(head,0xffa121,0,.259,.414,.346,.123,duck?.373:.183);
   for(let sign of [-1,1]){
    oval(head,ink,sign*.138,.396,.351,.079,.091,.07);
    oval(head,white,sign*.138,.413,.384,.027);
    const wing=group(root,sign*.282,.556,0);wings.push(wing);
    oval(wing,duck?0xc69e77:0xffde8e,sign*.019,-.158,-.045,.188,.382,.603).rotation.x=-.432;
    if(duck)oval(wing,0x387995,sign*.079,-.177,-.196,.089,.161,.221);
    bake(wing,false);
    const foot=group(root,sign*.122,.24,0);feet.push(foot);
    tube(foot,0xe68a18,0,-.108,0,.042,.036,.217,7);
    oval(foot,0xffac29,0,-.19,.07,.185,.084,.26);bake(foot,false)
   }
  }else{
   const w=cow?1.16:goat?.834:1.055,d=cow?1.96:pig?1.48:1.41;
   oval(body,coat,0,height,0,w,cow||wool?1.09:pig?.923:.86,d,14);
   if(wool)for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    const a=tau*(i+j*.35)/8;
    oval(body,coat,Math.sin(a)*.373,height+Math.cos(a)*.376,(j-1)*.411,.453,.464,.405,8)
   }
   if(cow||goat){
    for(let s of [-1,1])oval(body,goat?cream:trim,s*w*.31,height+.059,s*.195,w*.571,cow?.886:.662,d*.43);
    tube(body,jersey?0xa03f36:0x117564,0,height+.174,d*.345,.395,.353,.128);
    tube(body,0xffb827,0,height-.017,d*.513,.076,.134,.18)
   }
   for(let a of [-1,1])for(let b of [-1,1]){
    const y=height*.741;
    const foot=group(root,a*w*.268,y,b*d*.264);feet.push(foot);
    tube(foot,wool?trim:coat,0,-y*.467,0,w*.122,w*.091,y*.951,8);
    oval(foot,trim,0,-y+.086,0,w*.245,.179,.273);bake(foot,false)
   }
   head.position.set(0,height+(cow?.345:goat?.371:pig?.105:.239),d*.441);
   const size=cow?1:pig?.914:.788;
   head.scale.setScalar(size);
   oval(head,wool?trim:goat?cream:coat,0,.012,0,1,.991,.933,14);
   if(cow||goat)oval(head,trim,.225,.156,.349,.4,.41,.188);
   for(let s of [-1,1]){
    const ear=oval(head,wool||goat||cow?trim:coat,s*.474,pig?.328:.233,.018,pig?.292:.423,pig?.435:.199,.212);ear.rotation.z=s*(pig?-.363:.32);
    oval(head,nose,s*.485,pig?.34:.243,.091,pig?.161:.243,pig?.271:.104,.095).rotation.z=ear.rotation.z;
    if(goat||cow)rod(head,goat?0x99765c:cream,[s*.249,.358,0],[s*.323,goat?.905:.687,goat?-.236:0],.128,8,.022);
    oval(head,ink,s*.219,.095,.428,.109,.14,.082);
    oval(head,white,s*.219-.012,.127,.464,.041);
    if(wool)oval(head,coat,s*.174,.336,.191,.36,.36,.36)
   }
   if(wool)oval(head,coat,0,.409,.185,.352);
   if(goat)tube(head,cream,0,-.536,.292,.152,.024,.353,8);
   oval(head,pig?0xff838c:goat?0xc37861:nose,0,-.148,.431,cow?.844:pig?.632:.494,pig?.459:.351,.355);
   for(const s of [-1,1])oval(head,pig?0x952d43:trim,s*(cow?.191:.128),-.141,.602,pig?.096:.082,pig?.162:.088,.066);
  }
  const tail=group(root,0,height+.075,bird?-.328:cow?-.918:-.665);
  if(pig)ring(tail,nose,0,.064,-.093,.131,.037).rotation.x=-.39;
  else if(cow){rod(tail,coat,[0,0,0],[0,-.498,-.221],.051);oval(tail,trim,0,-.549,-.225,.145,.251,.161)}
  else oval(tail,coat,0,.052,0,.248,.293,.253);
  for(const node of [body,head,tail])bake(node,false);
  return root
 }
 function make(type,parent,id){
  if(!templates.has(type))templates.set(type,model(type));
  const root=templates.get(type).clone();parent.add(root);
  const [body,head,...parts]=root.children,tail=parts.pop(),bird=type==='hen'||type==='duck';
  const feet=bird?[parts[1],parts[3]]:parts,wings=bird?[parts[0],parts[2]]:[];
  if(id){
   const p=farm.pals[id];
   if(!bird&&ranch.waiting(id))body.scale.x=1.17;
   if(p.coat){const col=[0,0x955533,0x332d39,0xf5bc43][p.coat];
    for(const s of [-1,1])oval(body,col,s*(bird?.258:.418),bird?.423:.861,-.132,bird?.13:.264,bird?.18:.411,bird?.18:.466);
    oval(head,col,0,bird?.17:.334,bird?.163:.243,.21,.16,.231)
   }
  }
  return {root,head,body,feet,wings,tail,bird,neck:head.position.y}
 }
 function size(id){return (['hen','duck'].includes(ranch.breed(id))?1.33:1.05)*(ranch.adult(id)?1:.49+.105*(farm.day-farm.pals[id].born))}
 function animate(rig,t,phase=0,pace=0,nibble=0){
  const {feet,wings,head,tail,bird,neck}=rig;
  feet.forEach((part,i)=>part.rotation.x=Math.sin(phase)*pace*(bird?.57:.428)*(i===0||i===3?1:-1));
  wings.forEach((wing,i)=>wing.rotation.z=(i?1:-1)*(.165+pace*(.298+Math.sin(t*8)*.243)));
  head.rotation.x=(bird?1.33:.762)*nibble;
  head.position.y=neck-nibble*neck*(bird?.198:.285);
  head.rotation.y=.148*Math.sin(1.53*t);
  tail.rotation.z=.556*Math.sin(t*2.56)
 }
 function preview(type){
  const pic=document.createElement('canvas');pic.width=720;pic.height=322;pic.className='herdPortrait';
  const ctx=pic.getContext('2d');
  if(portraits.has(type)){ctx.drawImage(portraits.get(type),0,0);content.append(pic);return}
  const display=new T.Scene(),lens=new T.PerspectiveCamera(30,720/322,.05,44);
  display.background=new T.Color(0xafe5f4);
  const sun=new T.DirectionalLight(0xffefc5,2.54);sun.position.set(-4,6,4);
  display.add(sun,new T.HemisphereLight(0xffffff,0xffdda4,2.21));
  const rig=make(type,display),big=type==='cow'||type==='jersey';
  rig.root.scale.setScalar(big?1:rig.bird?1.62:type==='pig'?1.38:1.19);
  rig.root.rotation.y=-.81;rig.head.rotation.y=.44;
  contact(display,0,0,3.54,2.4);
  box(display,0x99c862,0,-.08,0,24,.16,14);
  for(let i=-3;i<=3;i++){
   oval(display,0x76ae77,i*2,.242,-5.6,6,3.8,4.7);
   box(display,0xab6b40,i*2,.589,-3.14,.182,1.19,.154);
   box(display,cream,i*2,1.21,-3.14,.228,.126,.186);
   for(const y of [.487,.938])box(display,0xe8b270,i*2,y,-3.17,2.09,.125,.105)
  }
  for(let i=0;i<42;i++){
   const x=1.49+i%6*.46,z=-1.8+Math.cos(i*8)*2.73;
   oval(display,i%3?0xffcf48:cream,(i%2?-1:1)*x,.128,z,.109);
   tube(display,0x599849,(i%2?-1:1)*x,.067,z,.031,.035,.13,6)
  }
  lens.position.set(0,2.038,5.29);lens.lookAt(0,1.006,0);
  const w=canvas.width,h=canvas.height,s=Math.min(w/pic.width,h/pic.height),r=renderer.getPixelRatio();
  renderer.setViewport(0,0,s*pic.width/r,s*pic.height/r);
  const previous=surface.contactMap.value;surface.contactMap.value=null;
  try{
   renderer.render(display,lens);
   ctx.drawImage(canvas,0,h-s*pic.height,s*pic.width,s*pic.height,0,0,pic.width,pic.height);
   portraits.set(type,pic)
  }finally{surface.contactMap.value=previous;renderer.setViewport(0,0,innerWidth,innerHeight);renderer.render(scene,camera)}
  content.append(pic)
 }
 // The rear wall and two flanks of each stall leave the original friend in front.
 const rigs=new Map(),bays=['cow','sheep','hen'];
 // The existing rail signs share a target with their small care badges.
 function signs(root){
  const badges=bays.map((_,j)=>{
   const x=(j-1)*5.2+.93,ask=group(root,x,.75,-1.09),done=group(root,x,.75,-1.09);
   for(const b of [ask,done])b.rotation.x=-.48;
   box(ask,0xffc13a,0,0,0,.63,.69,.09);
   box(ask,0x572c18,0,.1,.06,.115,.29,.06);
   box(ask,0x572c18,0,-.17,.06,.115,.109,.06);
   box(done,0x116851,0,0,0,.63,.69,.09);
   box(done,0xfff7d4,-.129,-.064,.06,.243,.103,.06,-.79);
   box(done,0xfff7d4,.071,.019,.06,.443,.106,.06,.92);
   return [bake(ask,false),bake(done,false)]
  });
  return pens=>badges.forEach(([ask,done],i)=>{
   done.visible=pens[bays[i]].every(farmlife.settled);ask.visible=!done.visible
  })
 }
 function tapStall(x,y){
  let best=null,distance=Infinity;
  for(const [id,rig] of rigs){
   const p=rig.root.position,h=rig.root.scale.x*(rig.bird?.56:.95);
   const top=project(p.x,p.y+h,p.z),foot=project(p.x,p.y,p.z);
   const d=Math.hypot(x-top.x,y-top.y);
   if(top.visible&&d<Math.max(22,Math.abs(top.y-foot.y)*1.29)&&d<distance){
    best=id;distance=d
   }
  }
  for(const [i,pen] of bays.entries()){
   const cx=(i-1)*5.2,p=project(cx,.7,-1.1),q=project(cx+.94,.75,-1.09);
   const dx=Math.max(p.x-x,0,x-q.x),dy=y-p.y;
   if((p.visible||q.visible)&&dx<Math.max(24,(q.x-p.x)*.69)&&dy>=-Math.max(13,(q.x-p.x)*.47)&&dy<Math.max(35,(q.x-p.x)*.54)&&Math.hypot(dx,dy)<distance){
    farmlife.rounds(pen);return true
   }
  }
  if(!best)return false;
  const gate=places.find(s=>s.kind===ranch.yard(best));
  travel({...gate,resident:best},true);return true
 }
 function stalls(root){
  const live=group(root),showSigns=signs(root);
  let previous='',pens;
  function refresh(){
   live.clear();rigs.clear();
   pens=ranch.pens();
   for(const [i,pen] of bays.entries()){
    const slots=[[-1.54,-4.99],[1.54,-4.99],[-1.54,-2.71],[1.54,-2.71]];
    for(const [j,id] of pens[pen].slice(1).entries()){
     const rig=make(ranch.breed(id),live,id),[x,z]=slots[j],s=size(id)*.816;
     const px=(i-1)*5.18+x;
     rig.root.position.set(px,.056,z);
     rig.root.rotation.y=x<0?.286:-.286;rig.root.scale.setScalar(s);
     contact(live,px,z,2.1*s,1.84*s,.062);rigs.set(id,rig)
    }
   }
  }
  return t=>{
   const stamp=farm.day+':'+farm.ranch.ids.join(',');
   if(stamp!==previous){refresh();previous=stamp}
   showSigns(pens);
   let i=0;
   for(const rig of rigs.values()){
    const phase=t+i++*1.16;
    const nap=farm.minutes>=1140;
    rig.root.scale.y=rig.root.scale.x*(nap?.71+.023*Math.sin(phase*1.9):1);
    animate(rig,nap?phase*.09:phase,0,0,nap?.85:.215+.188*Math.sin(phase*.876))
   }
  }
 }
 // Render a transparent portrait once per species for the SVG chore board.
 const sprites=new Map();
 function sprite(type){
  if(sprites.has(type))return sprites.get(type);
  const pixels=384,stage=new T.Scene(),eye=new T.PerspectiveCamera(30,1,.05,30);
  const rig=make(type,stage);
  rig.root.rotation.y=.78;rig.head.rotation.y=-.53;
  rig.root.scale.setScalar(type==='duck'?1.62:type==='goat'?1.09:.962);
  const key=new T.DirectionalLight(0xfff4dd,2.26);key.position.set(-3,6,5);
  stage.add(key,new T.HemisphereLight(0xfffafa,0xffdda6,2.14));
  eye.position.set(0,1.84,4.73);eye.lookAt(0,1.024,0);
  const target=new T.WebGLRenderTarget(pixels,pixels,{colorSpace:T.SRGBColorSpace});
  const prev=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),contact=surface.contactMap.value;
  const bytes=new Uint8Array(4*pixels*pixels);
  try{
   surface.contactMap.value=null;renderer.setRenderTarget(target);renderer.setClearAlpha(0);
   renderer.render(stage,eye);
   renderer.readRenderTargetPixels(target,0,0,pixels,pixels,bytes)
  }finally{
   renderer.setRenderTarget(prev);renderer.setClearAlpha(alpha);surface.contactMap.value=contact;target.dispose()
  }
  const pic=document.createElement('canvas');pic.width=pic.height=pixels;
  const ctx=pic.getContext('2d'),image=ctx.createImageData(pixels,pixels);
  for(let y=0;y<pixels;y++){
   const from=(pixels-y-1)*pixels*4;
   image.data.set(bytes.subarray(from,from+pixels*4),y*pixels*4)
  }
  ctx.putImageData(image,0,0);
  const uri=pic.toDataURL();sprites.set(type,uri);return uri
 }
 return {size,make,animate,preview,stalls,sprite,tapStall}
})();
