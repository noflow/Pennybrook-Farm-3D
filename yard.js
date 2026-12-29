'use strict';
const sections={
 Buildings:['home','barn','stable','mill'],
 Paths:['dirt','stone','brick','plank','mosaic'],
 Fences:['fence','rail','rope','gardenGate'],
 Decor:['pot','bench','lamp','sunflower','pool','tent','bee','chair','picnic','trellis','posies','parasol']
};
const itemNames={gardenGate:'Open gate',posies:'Flower bed',parasol:'Sun table',stable:'Stable',...buildNames,chair:'Chair',picnic:'Picnic',trellis:'Rose arch',rope:'Marina',mosaic:'Star tile',dirt:'Dirt',stone:'Stone',brick:'Brick',plank:'Boards',fence:'Picket',rail:'Timber',bench:'Bench',lamp:'Lantern',pot:'Planter',sunflower:'Sunflower',pool:'Stone pool',tent:'Camp tent',bee:'Beehive',erase:'Eraser',pan:'Pan'};
const awards=['pool','tent','bee'];
const pathTile=k=>sections.Paths.includes(k);
const fenceTile=k=>sections.Fences.includes(k);
const solids=k=>!pathTile(k)&&!['pot','sunflower'].includes(k);
const layoutClone=o=>JSON.parse(JSON.stringify(o));
const overlap=(a,b,gap=0)=>Math.abs(a.x-b.x)<a.w+b.w+gap&&Math.abs(a.z-b.z)<a.d+b.d+gap;
const rectAt=(x,z,w,d)=>({x,z,w,d});
const protectedGround=[
 rectAt(-11.57,1.21,5.74,4.45),rectAt(-25.17,-.366,6.36,6.53),
 rectAt(5.55,-10,1.45,5.8),
 rectAt(-15.96,-9,1.16,1.16)
];
// Keep through lanes usable even before the last field or orchard row is bought.
const lanes=[
 rectAt(-17.42,-2, .62,22),rectAt(-5.25,11.39,.72,9.1),
 rectAt(-10,6.02,7.42,.61),rectAt(.92,2.33,6.01,.66),
 rectAt(-.14,-4.35,5.43,.95),rectAt(-10.99,-5.455,6.36,.69),
 rectAt(-4.85,0,.44,3.87),rectAt(5.97,-4.5,.802,15),
 rectAt(5,12,.99,3),rectAt(3,15.68,1.79,1.09),rectAt(.74,17.67,1.95,1.04)
];
function buildingBox(k,at){
 if(k==='mill')return rectAt(at.x,at.z,3.89,2.12);
 if(k==='home')return rectAt(at.x,at.z+.284,3.34,2.983);
 return rectAt(at.x+.724,at.z+.245,4.217,3.227)
}
function doorway(at){return rectAt(at.x,at.z+3.82,1.18,.72)}
function itemBox({x,z,type,rot=0}){
 if(type==='stable')return rectAt(x,z,2.53,1.9);
 let w=.43,d=.43;
 if(type==='gardenGate'){w=1;d=.56}
 else if(type==='parasol')w=d=.7;
 else if(fenceTile(type)){w=.5;d=.073}
 else if(type==='bench'){w=.714;d=.31}
 else if(type==='picnic'){w=.962;d=.87}
 else if(type==='trellis'){w=1.077;d=.186}
 else if(type==='tent'||type==='pool')w=d=.836;
 else if(type==='lamp'||type==='windFlower'||type==='sunLamp')w=d=.205;
 else if(type==='geodePool')w=d=.95;
 else if(type==='starSpire')w=d=.61;
 return rot%2?rectAt(x,z,d,w):rectAt(x,z,w,d)
}
const stableDoor=at=>rectAt(at.x,at.z+2.67,1.05,.68);
// Keep decorated saves intact. Use a free site when a new project would cover older work.
const extraSites=[];
function freeSite(b){
 for(const [key,at] of Object.entries(farm.yard.sites)){
  if(overlap(b,buildingBox(key,at),.1)||key!=='mill'&&overlap(b,doorway(at),.1))return false
 }
 return !farm.yard.items.some(o=>!pathTile(o.type)&&(overlap(b,itemBox(o),.05)||o.type==='stable'&&overlap(b,stableDoor(o),.1)))
}
function yardError(yard,thing){
 if(craftPieces.includes(thing.type)&&!craft.made[thing.type])return 'Make this design at your workshop first.';
 const {type,x,z}=thing,move=!!sites[type],path=pathTile(type);
 const b=move?buildingBox(type,thing):itemBox(thing),limit=plotLimits;
 if(Object.values(farm.life?.lawn?.beds||{}).some(p=>overlap(b,rectAt(p.x,p.z,1.45,1.45),.1)))return 'Leave room for the hand-dug beds.';
 if(b.x-b.w<limit.left||b.x+b.w>limit.right||b.z-b.d<limit.top||b.z+b.d>limit.bottom)return 'Stay inside the gold border.';
 if(!path&&extraSites.some(site=>site.active()&&(overlap(b,site.box,.05)||move&&type!=='mill'&&overlap(doorway(thing),site.box,.15)||type==='stable'&&overlap(stableDoor(thing),site.box,.15))))return 'Give your garden, stand and animal pen some room.';
 if(protectedGround.some(p=>overlap(p,b,.066)))return 'Leave room for the crops, trees and paths.';
 const original=move&&initialSites[type].x===x&&initialSites[type].z===z;
 if(!original&&!path&&lanes.some(l=>overlap(l,b,.04)))return 'Keep the main trails open.';
 if(!path&&overlap(b,rectAt(farmX,5.65,.75,.75)))return 'Keep the starting path clear.';
 for(const [id,at] of Object.entries(yard.sites)){
  if(id===type)continue;
  if(overlap(b,buildingBox(id,at),move?.615:.05))return 'Give the '+buildNames[id].toLowerCase()+' more space.';
  if(!path&&id!=='mill'&&overlap(b,doorway(at),.22))return 'Leave space at the door.';
 }
 if(move&&type!=='mill'){
  const front=doorway(thing);
  if(front.z+front.d>limit.bottom||protectedGround.some(p=>overlap(front,p,.13)))return 'Leave a clear entrance.';
  for(const [id,at] of Object.entries(yard.sites))if(id!==type&&overlap(front,buildingBox(id,at),.22))return 'Leave a clear entrance.'
 }
 const stall=type==='stable';
 if(stall){
  const gate=stableDoor(thing);
  if(gate.z+gate.d>limit.bottom||protectedGround.some(p=>overlap(gate,p,.1))||
    Object.entries(yard.sites).some(([id,at])=>overlap(gate,buildingBox(id,at),.3)))return 'Keep the stable entrance clear.'
 }
 for(const it of yard.items){
  if(it.type==='stable'){
   if(stall)continue;
   const gate=stableDoor(it);
   if(overlap(b,itemBox(it),.05)||!path&&overlap(b,gate,.1))return 'Keep the stable and its entrance clear.'
  }
  if(stall&&!pathTile(it.type)&&overlap(stableDoor(thing),itemBox(it),.12))return 'Leave a path out of the stable.';
  if(!move&&!stall&&it.x===x&&it.z===z)continue;
  const other=itemBox(it);
  if(overlap(b,other,-.02)||move&&type!=='mill'&&!pathTile(it.type)&&overlap(doorway(thing),other,.19))return 'Move or erase the piece in the way.'
 }
 if(!move&&!(stall&&stableSite(yard))&&yard.items.length>=320&&!yard.items.some(i=>i.x===x&&i.z===z))return 'Yard full. Erase a piece to make room.';
 return ''
}
function yardPiece(item){
 const {type,rot=0,x,z}=item;
 const geometry=geo('yard-'+type,()=>{const g=group(null);if(type==='stable')stableModel(g);else makeOrnament(g,type,0,0);return bake(g,false).children[0].geometry});
 const mesh=new T.Mesh(geometry,solid);mesh.position.set(x,0,z);mesh.rotation.y=rot*pi/2;
 mesh.receiveShadow=true;mesh.castShadow=!pathTile(type);return mesh
}
function propObstacles(it){
 if(!['trellis','gardenGate'].includes(it.type))return [itemBox(it)];
 return [-1,1].map(a=>rectAt(it.x+(it.rot%2?0:a*.95),it.z+(it.rot%2?a*.95:0),.091,.108))
}
const placedYard=group(scene);
let yardLights=[];
function installYard(){
 positionBuildings(farm.yard.sites,true);
 for(let i=exterior.blockers.length-1;i>=0;i--)if(exterior.blockers[i].custom)exterior.blockers.splice(i,1);
 for(const lamp of yardLights){lamp.removeFromParent();lamp.material.dispose();windows.splice(windows.indexOf(lamp),1)}
 yardLights=[];
 for(const mesh of placedYard.children)mesh.geometry.dispose();
 placedYard.clear();
 const flat=group(null),raised=group(null);
 for(const it of farm.yard.items){
  if(it.type!=='stable')(pathTile(it.type)?flat:raised).add(yardPiece(it));
  if(solids(it.type))for(const b of propObstacles(it))exterior.blockers.push({...b,low:!['stable','lamp','tent','trellis','sunLamp','starSpire'].includes(it.type),custom:true});
  if(it.type==='lamp'||forgeGlows[it.type]){
   const [h,c]=forgeGlows[it.type]||[1.95,0xffc750];
   const glow=lightSprite(world,it.x,h,it.z,2.44,2.71,c);
   windows.push(glow);yardLights.push(glow)
  }
 }
 for(const g of [flat,raised])if(g.children.length)placedYard.add(bake(g,g===raised).children[0]);
 indexObstacles();chooseTreeStances();placeHives();syncStable();husbandry.positionMill()
}
// Validate a draft without mutating the saved layout. Flood-fill accessible ground
// around the yard and test both entrances and the farmer's current position.
function yardAccess(yard){
 const minX=-33,minZ=-26,cols=124,rows=141,unit=1/3;
 const map=new Uint8Array(cols*rows),q=new Int32Array(cols*rows);
 const cell=(x,z)=>Math.round((x-minX)/unit)+cols*Math.round((z-minZ)/unit);
 const solid=[];
 for(const b of exterior.blockers){
  if(b.custom)continue;
  const id=b.building;
  if(!id)solid.push(b);
  else solid.push({...b,x:b.x+yard.sites[id].x-sites[id].x,z:b.z+yard.sites[id].z-sites[id].z})
 }
 for(const it of yard.items)if(solids(it.type))solid.push(...propObstacles(it));
 for(const {x,z,w,d} of solid){
  const l=Math.max(0,Math.ceil((x-minX-w-.36)/unit)),r=Math.min(cols-1,Math.floor((x-minX+w+.36)/unit));
  const a=Math.max(0,Math.ceil((z-minZ-d-.36)/unit)),b=Math.min(rows-1,Math.floor((z-minZ+d+.36)/unit));
  if(l<=r)for(let j=a;j<=b;j++)map.fill(1,j*cols+l,j*cols+r+1)
 }
 let n=0;
 function visit(i){if(map[i]===0){map[i]=2;q[n++]=i}}
 visit(cell(farmX,5.65));
 for(let i=0;i<n;i++){const a=q[i];if(a%cols)visit(a-1);if(a%cols!==cols-1)visit(a+1);visit(a-cols);visit(a+cols)}
 return (x,z)=>map[cell(x,z)]
}
function connectedYard(yard,onIssue=()=>{}){
 const access=yardAccess(yard);
 for(const id of ['home','barn']){
  const {x,z}=yard.sites[id];if(access(x,z+3.87)!==2)return false
 }
 if(!husbandry.approach(yard.sites.mill,access)){
  onIssue('Leave an open path to one side of the windmill.');return false
 }
 const stall=stableSite(yard);
 if(stall&&access(stall.x,stall.z+2.67)!==2)return false;
 if(!room&&pos.x>=-31&&pos.x<6&&pos.z>=-24&&pos.z<=19&&access(pos.x,pos.z)===0)return false;
 for(const it of yard.items)if(it.type==='bee'&&!hiveApproach(it,access)){
  onIssue('A hive is blocked. Leave an open square beside each hive.');return false
 }
 return true
}
