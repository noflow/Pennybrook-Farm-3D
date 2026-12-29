'use strict';
const shops=[
 {id:'seeds',name:'Seeds',title:'Clover Seeds',icon:'sprout',paint:0x26886b,light:0x8ccc71,wall:0xffe4a5,keeper:2},
 {id:'produce',name:'Market',title:'Harvest Market',icon:'basket',paint:0xc44736,light:0xf57947,wall:0xffc858,keeper:3},
 {id:'tools',name:'Tools',title:'Copper Tools',icon:'can',paint:0x305582,light:0x5899ba,wall:0xefb98c,keeper:4}
];
const villagers=[
 {name:'Pip',skin:1,hair:3,shirt:2,style:1,hat:0x9981ed,line:'I’m Pip. I tend the flower beds by the bridge. A carrot would make my rabbit Clover very happy!'},
 {name:'Finn',skin:2,hair:2,shirt:3,style:0,hat:0x479baf,line:'I’m Finn. I built the little bridge with my grandpa. Could you bring a tomato for our picnic?'},
 {name:'Hazel',skin:3,hair:2,shirt:1,style:1,hat:0xffcb59,line:'I’m Hazel. Welcome to Clover Seeds! I grow every seed here in my little greenhouse.'},
 {name:'Rosie',skin:0,hair:3,shirt:4,style:1,hat:0xfc7858,line:'I’m Rosie. I buy vegetables, fruit, animal goods and fish. Bring your harvest here whenever you’re ready!'},
 {name:'Gus',skin:1,hair:0,shirt:0,style:0,hat:0x6384a0,line:'I’m Gus. I make watering cans and springy boots. My irrigation pipes can water the whole garden for you.'}
];
const townX=26,townZ=-3.9;
const townPoint=(x,z)=>({x:townX-z,z:townZ+x});
const townCentre=townPoint(0,5.65);
const exterior={places,blockers,people:[]};
const doors={},sprays=[],streetLights=[],hands=[];
let room=null,world,activePeople=exterior.people;
const inTown=()=>!room&&pos.x>=riverX(pos.z);
function boardPaint(text,paint){
 const c=document.createElement('canvas');c.width=512;c.height=128;
 const ctx=c.getContext('2d');ctx.fillStyle='#'+paint.toString(16).padStart(6,'0');ctx.fillRect(0,0,512,128);
 const shade=ctx.createLinearGradient(0,0,0,128);
 shade.addColorStop(0,'#ffffff25');shade.addColorStop(.38,'#ffffff05');shade.addColorStop(1,'#25151033');
 ctx.fillStyle=shade;ctx.fillRect(0,0,512,128);
 ctx.strokeStyle='#ffe993c2';ctx.lineWidth=3;ctx.strokeRect(9,9,494,110);
 ctx.font='900 81px "Trebuchet MS",Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#552c2466';ctx.fillText(text,256,74,410);ctx.fillStyle='#fff6d6';ctx.fillText(text,256,69,410);
 for(let x of [28,484]){
  ctx.save();ctx.translate(x,64);ctx.rotate(pi/4);ctx.fillStyle='#ffd970';ctx.fillRect(-7,-7,14,14);ctx.restore()
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return new T.MeshBasicMaterial({map:tex})
}
// A single timber sign with lettering on the visible sides.
function board(parent,text,x,y,z,w,h,paint,back='',depth=.115){
 const g=group(parent,x,y,z),front=boardPaint(text,paint);
 box(g,timber,0,0,0,w+.09,h+.1,depth);
 for(const side of back?[1,-1]:[1]){
  const m=side===1||back===text?front:boardPaint(back,paint);
  box(g,cream,0,0,side*(depth/2-.0065),w,h,.072);
  shape(g,geo('plane',()=>new T.PlaneGeometry()),m,0,0,side*(depth/2+.0335),w-.094,h-.094,1).rotation.y=side<0?pi:0
 }
 return g
}
function crate(g,x,y,z,id){
 const p=group(g,x,y,z);
 box(p,0xa96230,0,.142,0,1.05,.284,.77);
 for(let s of [-1,1])for(let h of [.12,.307])box(p,0xe79b49,0,h,s*.389,1.1,.141,.05);
 for(let i=-1;i<2;i++)for(let j of [-1,1]){
  let q=group(p,i*.323,.42,j*.142);
  oval(q,[0xfe8120,0xe3422d,0xffc927][id],0,0,0,.293,id===1?.29:.406,.26,8).rotation.z=.36;
  gem(q,0x488d3e,-.062,.16,0,.12,.16,.15)
 }
}
function pot(g,x,y,z,size=1){
 const p=group(g,x,y,z);p.scale.setScalar(size);
 tube(p,0xb55132,0,.208,0,.31,.219,.411,8);tube(p,0xef8646,0,.41,0,.359,.353,.104,8);
 tube(p,0x743b24,0,.469,0,.29,.29,.02,8);
 for(let i=0;i<6;i++){
  let l=group(p);l.rotation.y=i*tau/6;
  gem(l,i%2?0x6bb843:0x459654,.158,.698,0,.21,.58,.29,1).rotation.z=-.72;
  gem(l,i%2?0xffce3b:0xff7780,.252,.899,0,.201,.205,.192,1)
 }
}
function toolDisplay(g,x,y,z){
 const p=group(g,x,y,z);tube(p,0x3196ae,0,.24,0,.289,.313,.477);
 ring(p,0x147e94,-.286,.285,0,.191,.042);ring(p,0x49acbb,0,.432,0,.256,.034);
 rod(p,0x53b9c7,[.21,.13,0],[.621,.529,0],.074);rod(p,0xffcd43,[.598,.511,0],[.692,.595,0],.084,9,.149)
}
function awning(g,width,y,z,color){
 const parts=11,w=width/parts;
 for(let i=0;i<parts;i++){
  const x=(i-5)*w,c=i%2?white:color;
  box(g,c,x,y,z,w+.009,.106,1.18).rotation.x=.344;
  box(g,c,x,y-.28,z+.529,w+.009,.21,.113);
  oval(g,c,x,y-.376,z+.529,w+.014,.265,.125)
 }
}
function storeFront(data,i){
 const x=(i-1)*9.65,{paint,light,wall}=data;
 const pt=townPoint(x,-11),house=group(scene,pt.x,0,pt.z),p=group(house);
 house.rotation.y=-pi/2;
 const top=i===1?4.92:4.04;
 box(p,wall,0,top/2,0,5.73,top,4.3);box(p,paint,0,.287,0,5.79,.574,4.37);
 for(let s of [-1,1]){
  box(p,cream,s*2.741,top*.5,2.16,.2,top,.22);
  windowBox(p,s*1.808,1.417,2.166,1.27,1.52,false);
  box(p,paint,s*1.808,.532,2.35,1.54,.217,.52);
  windowBox(p,s*2.867,1.62,0,1.33,1.36,false).rotation.y=s*pi/2;
  lantern(p,s*.963,2.229,2.23)
 }
 box(p,timber,0,1.328,2.22,1.732,2.662,.23);
 entryTrim(p,2.344,1.45,2.48,paint);
 shopDetails(p,i,paint,light);gables.shop(p,i,paint,light,top);
 if(data.id==='seeds')textiles.display(house,p);
 awning(p,5.507,3.012,2.65,paint);
 rainfall.eave(house,0,2.72,3.36,5.51,0);
 box(p,cream,0,top,0,5.93,.24,4.59);
 // Sloped tile roofs with a narrow ridge and overhanging eaves.
 for(let s of [-1,1]){
  for(let k=0;k<6;k++){
   box(p,k%2?light:paint,0,top+.224+.216*k,s*(2.21-.396*k),6.024,.221,.573).rotation.x=s*.48
  }
  if(s===1)for(let k=0;k<6;k++)box(p,wall,0,top+.107+k*.213,0,5.73,.232,4.21-k*.76);
 }
 box(p,paint,0,top+1.479,0,6.04,.284,.31);
 if(i===1){
  for(let s of [-1,1])windowBox(p,1.998*s,4.212,2.17,.87,.941,false);
  box(p,paint,0,5.646,0,1.71,2.58,1.84);box(p,white,0,6.931,0,1.96,.194,2.054);
  tube(p,paint,0,7.777,0,.044,1.509,1.629,4).rotation.y=pi/4;
  oval(p,0xffbf35,0,8.682,0,.265);
  tube(p,white,0,6.15,.951,.641,.641,.099,24).rotation.x=pi/2;
  ring(p,0xfeb639,0,6.15,1.025,.635,.061);
  for(let i of [0,1]){
   const hand=group(house,0,6.15,1.069+i*.03);
   box(hand,ink,0,i?.226:.149,0,i?.048:.078,i?.471:.344,.054);
   hands.push(hand)
  }
  oval(p,timber,0,6.15,1.135,.144)
 }else{
  box(p,timber,1.756,top+1.07,-.742,.651,1.894,.627);
  box(p,cream,1.756,top+2.03,-.742,.804,.18,.791)
 }
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const vine=group(p,s*(2.593-.065*j),2.071+.141*j,2.379);
   tuft(vine,0,0,0,.314);daisy(vine,0,.161,.159,.104,[0xffc04d,0xfff5d9,0xf47855][j])
  }
  for(let j=-2;j<=2;j++)box(p,cream,s*1.81+j*.212,2.161,2.321,.033,.287,.026,-.608);
  if(i===0)pot(p,1.85*s,.62,2.57,.97);
  if(i===1)crate(p,1.83*s,.614,2.6,s===1?1:0);
  if(i===2)toolDisplay(p,1.79*s,.638,2.603)
 }
 bake(p,true,solid,1.16);hangDoors(house,data.id,2.419,paint,light);board(house,data.name.toUpperCase(),0,3.653,2.462,3.28,.863,paint);
 hideable(house,pt.x,pt.z,4.51,5.9,top+1.32);block(pt.x,pt.z,4.57,5.82);
 const door=townPoint(x,-7.91);
 doors[data.id]=spot(data.id,door.x,door.z,1.57,1.45)
}
function signpost(x,z,angle,label){
 const p=group(scene,x,0,z);p.rotation.y=angle;
 const post=group(p);box(post,timber,0,.96,0,.194,1.94,.187);
 oval(post,honey,0,1.972,0,.265);
 for(let j=0;j<3;j++)blooms(post,between(-.449,.475),0,.28,.213,j?0xffce34:0xfff5f1);
 bake(post);
 const reverse=label==='TOWN →'?'← TOWN':label==='← FARM'?'FARM →':label;
 board(p,label,0,1.447,0,1.92,.608,0x196e63,reverse,.22);
 hideable(p,x,z,.94,.94,2.14).sign=true;
 block(x,z,.18,.18)
}
function neighbour(parent,list,id,x,z,angle,kind='friend'){
 const look=villagers[id],a=farmer({...look,npc:true,visitor:kind==='friend'});
 parent.add(a.root);a.root.position.set(x,0,z);a.root.rotation.y=angle;
 const s=spot(kind,x,z,1.94,2.15,id);
 if(kind==='keeper')block(x,z,.34,.34);
 else {s.model=a.root;s.r=1.68}
 const shade=contact(parent,x,z,1.46,1.31);
 list.push({a,s,shade,angle,prop:kind==='friend'?carryItem(a.leftHand,id):null})
}
function townMotion(){
 hands[0].rotation.z=-farm.minutes*tau/720;
 hands[1].rotation.z=-farm.minutes*tau/60
}

function fountain(p){
 tube(p,0xba8969,0,.119,0,1.59,1.79,.249,16);
 tube(p,0xe2bc91,0,.356,0,1.482,1.428,.48,16);
 tube(p,0xffebbc,0,.604,0,1.563,1.536,.158,16);
 tube(p,0x29bfdc,0,.688,0,1.327,1.327,.04,32);
 tube(p,0xcb9267,0,1.018,0,.164,.432,.731);
 tube(p,0xffe1a6,0,1.497,0,.822,.23,.38);
 tube(p,0x63dce9,0,1.694,0,.756,.723,.05);
 tube(p,0xffd192,0,1.884,0,.135,.182,.348);oval(p,0xffc12f,0,2.19,0,.396);
 for(let j=0;j<8;j++){
  const stream=group(p);stream.rotation.y=j*tau/8;
  for(let k=0;k<7;k++){
   const pt=u=>[.751+.422*u,1.713-1.024*u*u,0];
   rod(stream,0x7be8ef,pt(k/7),pt((k+1)/7),.035,6)
  }
  const a=j*tau/8;
  const drop=oval(scene,0xacf9ff,townX+1.159*Math.cos(a),.81,townZ+1.159*Math.sin(a),.124,.178,.124,7);
  sprays.push(drop)
 }
 block(townX,townZ,3.08,3.08)
}
function town(){
 const g=group(scene,townX,0,townZ);g.rotation.y=-pi/2;
 box(g,0xe6bb8b,0,.001,.23,17.46,.051,10.06);
 for(let j=-8;j<9;j++)for(let k=-5;k<6;k++){
  const x=j*.987+(k%2)*.375;
  box(g,pick([0xf6d3a6,0xf6d8af,0xf5cea3,0xf4ca95]),x,.019,k*.88,.964,.042,.855)
 }
 for(let i=0;i<28;i++){
  const a=tau*i/28;
  box(g,i%2?0xdb975d:0xffe9ae,2.39*Math.sin(a),.059,2.39*Math.cos(a),.511,.039,.334).rotation.y=a
 }
 fountain(g);shops.forEach(storeFront);
 for(let s of [-1,1]){
  for(let x of [2.67,7.85]){
   const pt=townPoint(s*x,4.61);
   tube(g,0x27544f,s*x,1.421,4.61,.074,.126,2.87);
   tube(g,0x27544f,s*x,.296,4.61,.175,.25,.582);
   box(g,0x364a48,s*x,2.937,4.61,.483,.169,.483);
   box(g,0xffe496,s*x,3.315,4.61,.358,.628,.358).userData.lightCore=true;
   tube(g,0x30444d,s*x,3.756,4.61,.064,.454,.309,4).rotation.y=pi/4;
   for(let a of [-1,1])for(let b of [-1,1])box(g,0x324348,s*x+a*.186,3.322,4.61+b*.186,.038,.692,.038);
   block(pt.x,pt.z,.22,.22);streetLights.push(pt)
  }
  for(let j=-1;j<2;j++)box(g,0xbf7041,5.47*s,.505,4.036+j*.206,2.344,.119,.187);
  for(let j=0;j<2;j++)box(g,0xa36337,5.47*s,.822+j*.242,4.373+j*.05,2.354,.202,.103);
  for(let j of [-1,1]){
   box(g,0x30524e,5.47*s+j*.912,.74,4.50,.093,.786,.119).rotation.x=.166;
   for(let n of [0,1])oval(g,0xe4ae5e,5.47*s+j*.912,.822+n*.242,4.309+n*.05,.06,.059,.029,6)
  }
  for(let k of [-1,1])box(g,0x465361,5.47*s+k*.919,.283,4.11,.15,.497,.51);
  block(townX-4.11,townZ+s*5.47,.64,2.3);
  for(let j=0;j<32;j++){
   let x=s*between(1.7,8.94),z=between(5.51,8.61);
   if(s<0&&z>5.64&&z<7.9)z=z<6.77?5.56:8.13;
   const size=between(.117,.315),paint=pick([white,0xff7884,0xffc127]);
   if(j%3===0&&z>7.9)blooms(g,x,0,z,size,paint);else rnd()
  }
  for(let u of [1.13,2.64])pot(g,8.609*s,0,u,1.04);
  for(let j=0;j<12;j++){
   const x=s*between(1.65,4.1),z=between(9.1,12.8);
   blooms(g,x,0,z,between(.12,.28),pick([0xffedca,0xf78f89]))
  }
 }
 const strand=x=>[x,3.776-.469*Math.cos(x*pi/5.34),4.61];
 for(let i=0;i<13;i++){
  let x=-2.67+i*.411;
  rod(g,timber,strand(x),strand(x+.411),.016);
  const [u,y,z]=strand(x+.205);
  tube(g,[0xe4613f,0xffcd36,0x269b88,0xfff2c4][i%4],u,y-.213,z,.195,.003,.413,4)
 }
 bake(g,true,solid,1.14);
 // Move the orchard tree behind the shops and preserve its regrowth timer.
 tree(52.6,-16.45,1.31);
 const oak=forest.find(t=>t.anchor.x===52.6&&t.anchor.z===-16.45);
 if(oak)oak.key='tree:18.950,-11.000';
 for(let [x,z,s] of [[18.88,3.6,1.41],[23.1,-12.79,1.13],[23.37,4.85,1.11],[15.182,-.28,.847]])tree(x,z,s);
 const rim=group(scene);
 for(let i=0;i<23;i++){
  let x=between(17,38),z=i%2?between(-30.9,-14.47):between(7,23);
  x=x<26?15.236:74.4;
  // A loose spruce silhouette at the valley edge, using the same scenic batch.
  horizonPine(rim,x,z,.99+.164*Math.cos(i*9),i)
 }
 bake(rim,false,backdrop);
 signpost(7.52,-2.616,-.93,'TOWN →');signpost(14.89,-6.212,1.21,'← FARM');
 villagers.forEach((v,id)=>{
  const r=routine(id);neighbour(scene,exterior.people,id,r.x,r.z,r.face)
 });
 for(let s of places)if(s.kind==='home'||s.kind==='barn')doors[s.kind]=s
}
