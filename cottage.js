'use strict';
// Each pattern is learned once, just like the outdoor designer.
Object.assign(art,{
 bed:'<path fill="#e38d4a" d="M3 5h26v23H3z"/><rect x="6" y="8" width="20" height="8" rx="4" fill="white"/><path fill="#fe8964" d="M2 14h28v11H2z"/><path stroke="#fff0b7" d="M4 18h24"/>',
 dining:'<path stroke-width="4" d="M8 13v14m16-14v14"/><ellipse fill="#f3b253" cx="16" cy="13" rx="14" ry="7"/><path fill="#fffbdf" d="m17 6 7 3-7 10-7-2Z"/>',
 sofa:'<rect x="4" y="6" width="24" height="18" rx="5" fill="#477e85"/><rect x="7" y="15" width="18" height="9" rx="3" fill="#8adebe"/><path fill="#41ae98" d="M7 27V15a3 3 0 0 0-6 0v9h30v-9a3 3 0 0 0-6 0v12Z"/><path d="M16 15v6"/>',
 shelf:'<path fill="#ce7846" d="M4 2h24v27H4Z"/><path fill="#ffe89b" d="M8 5h16v19H8Z"/><path stroke="#e45740" stroke-width="3" d="M11 9v5m10 5v5"/><path stroke="#248478" stroke-width="3" d="M16 7v7m-5 4v5"/><path d="M4 15h24"/>',
 chest:'<rect x="2" y="6" width="28" height="21" rx="4" fill="#ce7740"/><path fill="#ffca63" d="M2 15V9q1-4 6-4h16q5 0 6 4v6Z"/><path d="M7 7v19M25 7v19"/><rect x="13" y="12" width="6" height="7" rx="1" fill="#fff0ac"/>',
 quilt:'<path fill="#e86951" d="M3 7h26v18H3Z"/><path stroke="#ffe8a0" d="M5 10h22v12H5Z"/><path fill="#fff5cf" d="m16 10 6 6-6 6-6-6Z"/><path d="M7 4v2m6-2v2m6-2v2m6-2v2M7 26v2m6-2v2m6-2v2m6-2v2"/>',
 hearthLamp:'<path fill="#fdd158" d="M5 17 10 4h12l5 13Z"/><path d="M16 17v10m-7 1h14M12 6l-2 10m10-10 2 10" stroke-width="3"/>',
 fern:art.pot,matRug:'<rect x="3" y="6" width="26" height="20" rx="3" fill="#50b9a7"/><path fill="#fff0b1" d="m16 9 7 7-7 7-7-7Z"/>'
});
const indoorRecipes={
 chair:craftRecipes.chair,
 sofa:['Meadow sofa',{wood:5,flower:2},'Soft green cushions and hand-sewn pillows.'],
 shelf:['Story shelf',{wood:4,berryWild:2},'Colourful books with berry-dyed covers.'],
 chest:['Pantry chest',{wood:4,rock:2},'Keep ingredients safe from Sell all. Cook straight from your pantry.'],
 hearthLamp:['Honey lamp',{wood:2,copper:2},'A brass reading lamp with a pleated shade.'],
 quilt:['Sunset rug',{flower:2,berryWild:2},'A handwoven rug for the farmhouse.']
};
craftRecipes.chair[2]='A painted seat for your farmhouse or garden.';
Object.assign(craftRecipes,indoorRecipes);
// Width and depth are measured in the unrotated model's local coordinates.
const furnishings={
 bed:['Patchwork bed',2.84,3.61],dining:['Oak table',1.87,1.87],fern:['Flower pot',1,1],matRug:['Daisy rug',3.56,3.05],
 chair:['Cedar chair',.81,.78],sofa:['Meadow sofa',2.5,1.15],shelf:['Story shelf',1.78,.66],
 chest:['Pantry chest',1.48,.83],hearthLamp:['Honey lamp',.84,.84],quilt:['Sunset rug',2.44,1.62]
};
const starterRoom=()=>({wall:0,floor:0,pieces:[
 {type:'bed',x:-3,z:-1.75,rot:0},{type:'dining',x:3.25,z:.25,rot:0},
 {type:'matRug',x:0,z:.5,rot:0},{type:'fern',x:4.25,z:3,rot:0}
]});
farm.cottage??=starterRoom();
farm.pantry??={};
const isMat=t=>t==='matRug'||t==='quilt';
const pantryOpen=()=>farm.cottage.pieces.some(p=>p.type==='chest');
const homePatterns=()=>Object.keys(furnishings).filter(t=>!indoorRecipes[t]||craft.made[t]);
function cottageMenu(){
 dialog('My farmhouse','home','kit');
 option('home','House rooms','Family room, bedrooms and bath',familyHome.menu);
 option('cookpot','Farm kitchen',cookCount()+' recipes ready  ·  Cook with your harvest',()=>homeTrip('stove'));
 option('sofa','Furnish the house',homePatterns().length+' designs  ·  Move furniture, change walls and floors',()=>homeTrip('furnish'));
 option('chair','Craft furniture','See workshop recipes',()=>craftBook('furniture'));
 option('supper','My meals',mealCount()+' packed  ·  Eat for a harvest bonus',mealsPanel);
 if(craft.made.chest)option('chest','Pantry chest',pantryOpen()?'Store ingredients for later':'Place your chest in the house',()=>pantryOpen()?homeTrip('chest'):homeTrip('chestDesign'));
 option('moon','Go to bed','Walk to the farmhouse bed',()=>homeTrip('bed'))
}
function homeTrip(task){
 closePanel();
 if(room?.id==='home')return beginHomeTask(task);
 if(room)leaveRoom();
 // Attach the intent only to this trip. Cancelling the walk discards it.
 travel({...doors.home,homeTask:task},true)
}
function beginHomeTask(task){
 if(task.startsWith('room-'))return familyHome.move(task.slice(5));
 if(!room.interior)familyHome.move('home');
 if(task.startsWith('picture.'))return fishFrames.arrive(task);
 if(task==='sewing'){
  const bed=places.find(p=>p.kind==='bed');
  if(bed)travel({...bed,sewing:true},true);
  else memoryQuilt.book();
  return
 }
 if(task==='bedroomTour')return porchClub.decorate();
 if(task==='restoreRoom')return life.restoreRoom();
 if(task==='furnish')return editCottage();
 if(task.endsWith('Design'))return editCottage(task.slice(0,-6));
 const target=places.find(p=>p.kind===task);
 if(target)travel(target,true)
}
function homeDesignLink(k){
 option('sofa','Place in farmhouse','Arrange your furniture and save the room',()=>homeTrip(k+'Design'))
}
function kitchenFittings(g){
 const sea=0x247d76,bronze=0xd99046,navy=0x264351;
 // Tiled backsplash, painted cupboards and a working range.
 box(g,cream,3.03,1.85,-4.007,3.76,1.65,.16);
 for(let i=0;i<10;i++)for(let j=0;j<4;j++){
  const x=1.36+i*.37,y=1.35+j*.362;
  box(g,(i+j)%2?0xfff1cf:0xffe6b9,x,y,-3.904,.35,.34,.052);
  if(j===2&&i%2)box(g,0x4eaaa1,x,y,-3.87,.149,.149,.037,pi/4)
 }
 box(g,timber,3.05,.59,-3.36,3.76,1.15,1.21);
 box(g,cream,3.05,1.207,-3.36,3.82,.16,1.31);
 for(let x of [1.56,3.675,4.506]){
  box(g,sea,x,.623,-2.716,.772,1.035,.139);
  box(g,0x389b87,x,.583,-2.644,.598,.76,.064);
  oval(g,0xffc04e,x,.922,-2.563,.108)
 }
 box(g,navy,2.594,.642,-2.71,1.27,1.09,.171);
 box(g,bronze,2.594,.557,-2.615,1,.63,.064);
 box(g,0x492834,2.594,.565,-2.57,.845,.468,.07);
 for(let i=-1;i<=1;i++)tube(g,0xffce72,2.594+i*.363,1.018,-2.581,.074,.075,.08,10).rotation.x=pi/2;
 box(g,ink,2.59,1.3,-3.27,1.31,.084,1.02);
 tube(g,0xe05439,2.59,1.587,-3.248,.469,.354,.507,16);
 for(const a of [-1,1])box(g,ink,2.59+.473*a,1.682,-3.248,.277,.11,.155);
 ring(g,cream,2.59,1.841,-3.248,.456,.047).rotation.x=pi/2;
 tube(g,0xffb439,2.59,1.817,-3.248,.414,.404,.038,16);
 rod(g,honey,[2.745,1.783,-3.116],[3.05,2.324,-3.203],.047);
 box(g,honey,3.923,1.326,-3.209,1.1,.09,.734);
 for(let j=0;j<3;j++)apple(g,j===1?0x91b735:0xf1482d,3.7+.232*j,1.482,-3.18+.091*(j%2));
 pot(g,1.59,1.297,-3.309,.733);
 box(g,timber,3.102,2.71,-3.718,3.76,.169,.566);
 for(let i=0;i<6;i++){
  const x=1.653+.562*i,y=2.951+(i%2)*.066;
  tube(g,[0xeda243,0x4aacab,0xd65749][i%3],x,y,-3.691,.171,.172,(y-2.79)*2,10);
  tube(g,cream,x,2*y-2.753,-3.691,.184,.185,.089,10)
 }
 block(3.05,-3.312,3.81,1.511);
 const stove=spot('stove',2.59,-1.856,1.1,1.88);
 stove.anchor={x:2.59,z:-3.24};
 // A compact wardrobe by the left wall.
 const w=group(g,-4.459,0,2.079);w.rotation.y=pi/2;
 box(w,timber,0,1.187,0,1.773,2.371,.872);
 for(const a of [-1,1]){
  box(w,0xb9743b,.423*a,1.173,.463,.825,2.127,.121);
  box(w,honey,.421*a,1.263,.538,.641,1.664,.081);
  oval(w,cream,.159*a,1.119,.628,.127)
 }
 box(w,timber,0,2.387,0,1.986,.149,1.082);
 pot(w,0,2.48,0,.664);block(-4.45,2.079,1.149,1.887);
 spot('wardrobe',-3.267,2.079,1.165,1.75).anchor={x:-4.381,z:2.079}
}
function stoveSteam(root){
 const clouds=[];
 for(let i=0;i<4;i++){
  const mist=lightSprite(root,2.59,2,-3.28,.439,.607,0xffefd3);
  clouds.push(mist)
 }
 return t=>clouds.forEach((m,i)=>{
  const u=(t*.63+i*.25)%1;
  m.material.opacity=quietMotion.matches?0:.52*Math.sin(pi*u);
  m.position.y=1.874+u*.97;m.position.x=2.59+.151*Math.sin(t*3.3+i)
 })
}
const furnitureModels=new Map();
function furnitureModel(type){
 if(furnitureModels.has(type))return furnitureModels.get(type).clone();
 const p=group(),mint=0x408d85;
 if(type==='bed'){
  for(const s of [-1,1]){
   box(p,timber,0,.595,s*1.674,2.667,s===1?.979:1.94,.153);
   for(const a of [-1,1]){
    box(p,honey,a*1.299,s===1?.639:1.045,s*1.674,.184,s===1?1.232:2.028,.223);
    oval(p,0xffcb66,a*1.299,s===1?1.284:2.109,s*1.674,.211)
   }
  }
  box(p,white,0,.785,0,2.577,.513,3.323);
  for(let j=-2;j<=2;j++)for(let i=0;i<5;i++){
   box(p,(j+i)%2?0xef6648:0xffa263,j*.51,1.037,-.498+i*.48,.509,.106,.479);
   if((j+i)%2===0)box(p,0xffea99,j*.51,1.097,-.498+i*.48,.186,.012,.186).rotation.y=pi/4
  }
  box(p,cream,0,1.124,-.429,2.563,.114,.322);
  oval(p,white,0,1.082,-1.17,1.835,.45,.807)
 }else if(type==='dining'){
  tube(p,0x95522d,0,.452,0,.199,.48,.906);
  tube(p,honey,0,.92,0,.935,.921,.144,24);
  box(p,cream,0,1.004,0,.568,.018,1.685);
  for(const a of [-1,1])box(p,0xef7440,0,1.018,.738*a,.566,.014,.074);
  pot(p,0,1.022,-.359,.682);
  for(const a of [-1,1]){
   tube(p,white,.474*a,1.03,.228,.247,.18,.078,16);
   tube(p,0x85cec6,.474*a,1.071,.228,.192,.18,.02,16)
  }
 }else if(type==='matRug')rug(p,0,0,3.53,3.01,0x318b85);
 else if(type==='quilt'){
  rug(p,0,0,2.43,1.602,0xd34b4b);
  for(let x of [-.667,0,.667]){
   box(p,0xffbb61,x,.065,0,.474,.017,.474).rotation.y=.785;
   box(p,cream,x,.08,0,.241,.016,.241).rotation.y=.785
  }
 }else if(type==='fern')pot(p,0,0,0,1.33);
 else if(type==='chair')madeOrnament(p,'chair');
 else if(type==='sofa'){
  box(p,mint,0,.324,0,2.361,.369,1.02);
  box(p,0x39887b,0,.843,-.438,2.458,.992,.3);
  for(let a of [-1,1]){
   for(let b of [-1,1])box(p,timber,1.04*a,.159,.363*b,.143,.307,.142);
   box(p,0x7fcdab,.531*a,.556,.103,1.02,.239,.912);
   box(p,0x70bca1,.531*a,.983,-.302,1.028,.806,.245).rotation.x=-.13;
   box(p,mint,1.128*a,.647,0,.256,.678,1.158);
   box(p,a>0?0xffcb55:0xff7a57,.776*a,.929,.063,.536,.504,.235,.21*a).rotation.x=-.29;
   oval(p,cream,.776*a,.948,.194,.087)
  }
 }else if(type==='shelf'){
  box(p,0x874328,0,1.059,-.229,1.722,2.098,.148);
  for(const a of [-1,1])box(p,timber,a*.8,1.06,0,.131,2.114,.597);
  for(let j=0;j<4;j++){
   const y=.153+j*.654;
   box(p,honey,0,y,0,1.764,.118,.658);
   if(j===3)break;
   for(let i=0;i<7;i++){
    const x=-.613+i*.202,h=.341+.075*((i+j)%3);
    box(p,[0x2e857d,0xf4b44a,0xc9594b,0x5388b0,0xffd384][(i+j*3)%5],x,y+.071+h/2,0,.169,h,.399);
    box(p,cream,x,y+.148,.209,.159,.024,.023)
   }
  }
  pot(p,.444,2.18,0,.463)
 }else if(type==='chest'){
  box(p,0xb15e30,0,.381,0,1.431,.711,.814);
  box(p,honey,0,.811,0,1.472,.214,.827);
  for(const a of [-1,1])box(p,timber,.498*a,.477,0,.093,.927,.863);
  box(p,0xffc957,0,.612,.437,.225,.317,.08);oval(p,ink,0,.63,.48,.083)
 }else if(type==='hearthLamp'){
  tube(p,timber,0,.112,0,.226,.377,.211);
  tube(p,honey,0,.923,0,.068,.07,1.664);
  tube(p,0xffc055,0,1.79,0,.248,.426,.622,12);
  for(let i=0;i<12;i++){
   const a=i*pi/6,x=Math.cos(a),z=Math.sin(a);
   rod(p,0xffe49e,[.425*x,1.487,.425*z],[.249*x,2.104,.249*z],.021)
  }
  ring(p,0xffeba1,0,1.491,0,.42,.044).rotation.x=pi/2;oval(p,honey,0,2.132,0,.143)
 }else keepsakeModel(p,type);
 bake(p,false);
 p.children[0].receiveShadow=false;
 furnitureModels.set(type,p);
 return p.clone()
}
const wallLooks=[['Buttercream',0xffe1ae],['Sea glass',0x8bd4c1],['Peach blossom',0xffb6a2],['Bluebell',0x9cbde7]];
const floorLooks=[['Honey oak',0xe5a666],['Walnut',0xa96142],['Birch',0xf6d69b],['Mint tile',0x7eb7a1]];
function roomFinishes(parent,layout){
 const trim=group(parent);
 const wall=wallLooks[layout.wall][1],floor=floorLooks[layout.floor][1];
 for(let i=-10;i<=10;i++){
  box(trim,wall,i*.502,2.632,-4.062,.505,2.928,.031);
  if(layout.wall)for(let j=0;j<6;j++){
   const x=i*.502,y=1.422+j*.468+(i%2?.216:0);
   box(trim,cream,x,y,-4.036,.086,.086,.014,pi/4)
  }
 }
 for(let s of [-1,1])box(trim,wall,5.078*s,2.406,-2.344,.038,2.396,3.569);
 if(layout.floor===3){
  for(let i=-7;i<=7;i++)for(let j=-5;j<=5;j++)box(trim,(i+j)%2?floor:0xfff1c6,i*.693,.011,j*.76,.685,.018,.751)
 }else if(layout.floor){
  for(let i=-11;i<=11;i++){
   box(trim,new T.Color(floor).multiplyScalar(1-(i+11)%3*.041).getHex(),i*.46,.012,0,.454,.019,8.562);
   for(let j=-1;j<=0;j++)box(trim,timber,i*.46,.023,j*4.17+(i+12)%3*1.226,.448,.004,.014)
  }
 }
 bake(trim,false);trim.children[0].receiveShadow=false;
 return trim
}
// Live furniture and the editor share a layout, collision boxes and 3D models.
function furnishingBox(p){
 const [,w,d]=furnishings[p.type];
 return {x:p.x,z:p.z,w:(p.rot%2?d:w)/2,d:(p.rot%2?w:d)/2}
}
function showPieces(layer,layout){
 layer.clear();
 layout.pieces.forEach((p,i)=>{
  const o=furnitureModel(p.type);o.position.set(p.x,isMat(p.type)?.016:.075,p.z);
  o.rotation.y=p.rot*pi/2;
  o.children[0].userData.piece=i;
  if(p.type==='bed')memoryQuilt.blanket(o,i);
  layer.add(o)
 })
}
function fitCottage(root){
 const data={wall:roomFinishes(root,farm.cottage),layer:group(root),fixed:positionsCopy(blockers),fixtures:places.slice()};
 installPieces(data,farm.cottage);
 return data
}
function positionsCopy(list){return list.map(p=>({...p}))}
function installPieces(data,layout){
 showPieces(data.layer,layout);
 blockers.splice(0,blockers.length,...data.fixed);
 places.splice(0,places.length,...data.fixtures);
 for(let p of layout.pieces)if(!isMat(p.type))blockers.push(furnishingBox(p));
 const exits=indoorAccess(data,layout);
 for(const [p,a] of exits.points){
  const h=p.type==='bed'?1.23:p.type==='chest'?.88:1.42;
  spot(p.type,a.x,a.z,1.12,h).anchor=p
 }
}
function tapFitting(x,y){
 const ray=new T.Raycaster();
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
 const hit=ray.intersectObjects(room.interior.layer.children,true)[0];
 if(hit){
  const p=farm.cottage.pieces[hit.object.userData.piece];
  const s=places.find(s=>s.anchor===p);
  if(s){travel(s,true);return true}
 }
 const pt=rayToGround(x,y,1.16);
 if(!pt)return false;
 const kind=pt.x>1.12&&pt.x<5&&pt.z< -2.48&&pt.z> -5?'stove':pt.x< -3.8&&pt.x> -5.4&&Math.abs(pt.z-2.08)<1.23?'wardrobe':null;
 if(!kind)return false;
 travel(places.find(s=>s.kind===kind),true);return true
}
// Flood-fill the walkable floor from the entrance with the farmer's clearance.
// Check the working side of each item before committing a draft.
function indoorAccess(data,layout){
 const solidObjects=data.fixed.concat(layout.pieces.filter(p=>!isMat(p.type)).map(furnishingBox));
 const free=(x,z)=>Math.abs(x)<=4.75&&z>=-3.5&&z<=3.75&&solidObjects.every(o=>Math.abs(x-o.x)>=o.w+.34||Math.abs(z-o.z)>=o.d+.34);
 const points=[],queue=[[0,2.25]],set=new Set([9]);
 const result={points,error:''};
 if(!free(0,2.25)){result.error='Leave the entrance open.';return result}
 for(let i=0;i<queue.length;i++){
  const [a,b]=queue[i];
  for(const [x,z] of [[a+.25,b],[a-.25,b],[a,b+.25],[a,b-.25]]){
   const key=x*256+z*4;
   if(!set.has(key)&&free(x,z)){set.add(key);queue.push([x,z])}
  }
 }
 const near=(x,z,r)=>queue.find(([u,v])=>Math.hypot(x-u,z-v)<=r);
 for(const s of data.fixtures){
  if(s.passage)continue;
  if(!free(s.x,s.kind==='exit'?3.75:s.z)||!near(s.x,s.z,.29)){
   result.error='Keep a path to the '+({exit:'door',stove:'stove',wardrobe:'wardrobe'}[s.kind]||s.kind)+'.';return result
  }
 }
 for(const p of layout.pieces){
  if(!['bed','chest','dining'].includes(p.type))continue;
  const [,w,d]=furnishings[p.type],a=p.rot*pi/2;
  let cell;
  for(const [dx,dz] of [[0,d/2+.61],[w/2+.61,0],[-w/2-.61,0],[0,-d/2-.61]]){
   cell=near(p.x+dx*Math.cos(a)+dz*Math.sin(a),p.z+dz*Math.cos(a)-dx*Math.sin(a),.28);
   if(cell)break
  }
  if(!cell){result.error='Leave room to walk up to the '+furnishings[p.type][0].toLowerCase()+'.';return result}
  points.push([p,{x:cell[0],z:cell[1]}])
 }
 return result
}
