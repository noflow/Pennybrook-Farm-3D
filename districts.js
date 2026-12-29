'use strict';
// Outdoor maps share metres, the clock and the player's transform. Each map
// owns its own terrain, roads and building cells. The overlap is real scenery,
// so crossing a boundary never needs a cut, a second camera or a respawn.
const districts=(()=>{
 const maps=new Map();
 let active=null,ready=false,lastX=Infinity,lastZ=Infinity;
 const define=(id,name,view)=>maps.set(id,{id,name,view,roots:new Map(),state:'far'});
 define('home','Home Farm','farm');
 define('orchard','West Orchard','farm');
 define('square','Pennybrook Town','town');
 define('pine','Pine Hollow','west');
 define('wood','Bramble Wood','west');
 define('falls','Fern Falls','farm');
 define('honey','Honey Meadow','farm');
 define('shore','Shell Coast','coast');
 define('sea','Open sea','coast');
 function at(x,z){
  if(z>63){
   const island=isles.find(i=>Math.hypot(i.x-x,i.z-z)<15);
   return maps.get(island?.key||'sea')
  }
  if(z>31.9&&x>=-52&&x<6)return maps.get('shore');
  if(x>=riverX(z))return maps.get(farmZone({x,z}));
  return maps.get(x< -52?'wood':x< -31.5?'pine':z< -24?'falls':z>19.5?'honey':x< -18.5?'orchard':'home')
 }
 function rootFor(parent,map){
  let root=map.roots.get(parent);
  if(!root){
   root=group(parent);root.name=map.name;map.roots.set(parent,root)
  }
  return root
 }
 // Share vertex buffers and normals across tiles, including the edge vertices.
 function groundTiles(ps,ix,rgb,material){
  const land=geometry(ps,ix,rgb),tiles=new Map(),vertex=V();
  for(let i=0;i<ix.length;i+=6){
   const v=ix[i]*3,x=ps[v],z=ps[v+2],k=Math.floor(x/22)+','+Math.floor(z/22);
   let tile=tiles.get(k);
   if(!tile)tiles.set(k,tile={ix:[],bounds:new T.Box3()});
   for(let j=i;j<i+6;j++){
    let n=ix[j];tile.ix.push(n);
    tile.bounds.expandByPoint(vertex.fromArray(ps,n*3))
   }
  }
  for(const t of tiles.values()){
   const g=new T.BufferGeometry();
   for(const [k,a] of Object.entries(land.attributes))g.setAttribute(k,a);
   g.setIndex(t.ix);g.boundingBox=t.bounds;g.boundingSphere=t.bounds.getBoundingSphere(new T.Sphere());
   shape(scene,g,material,0,0,0).userData.groundTile=true
  }
 }
 function roads(){
  const seed=randomSeed;
  // Align the two farm lanes with the north and south gates. The two
  // cross streets slip between shops and meet the new east entrance.
  for(const s of [-1,1]){
   const z=townZ+4.825*s;
   trail([[26,townZ+8.4*s],[26,townZ+12*s],[26,s<0?-21.4:13.4]],2.63,.043);
   trail([[30.2,z],[36.8,z],[40.8,z],[42.5,townZ+s*2.9],[43,townZ]],2.32,.047);
   trail([[26,townZ+s*10.1],[30,townZ+s*9.7],[34.8,townZ+s*9.65]],2.47,.042);
   trail([[31.94,townZ],[31.94,z],[31.94,townZ+s*10.4]],2.72,.046)
  }
  trail([[42,townZ],[46,townZ],[49,townZ]],2.52,.044);
  trail([[42.62,8.53],[42.62,11],[42.62,13.4]],1.65,.043);
  trail([[-99.94,-6.13],[-97.78,-5.72],[-96,-5.52]],1.31,.036);
  trail([[-84,10],[-92,12],[-99,8],[-101,-3],[-98,-12],[-86,-14],[-79,-13]],1.76,.036);
  trail([[-45,17],[-44,24],[-46,30],[-45,36.7],[-38,38.7],[-31,38.4]],1.58,.073);
  // Include the beach approach in the same batch as the other paths.
  trail([[-15.6,25.67],[-13.68,29.73],[-14.2,34.6],[-18,38.67],[-18,43.81]],2.08,.078);
  randomSeed=seed
 }
 function bakeRoads(layer){
  friendFarms.forEach((f,i)=>define(farmZones[i],f.name,'east'));
  isles.forEach(i=>define(i.key,i.name,'coast'));
  for(const node of [...layer.children]){
   const {x,z}=node.userData.centre||node.position;
   rootFor(layer,at(x,z)).add(node)
  }
  for(const part of layer.children){rainfall.bakeLane(part);uplands.drape(part,.018)}
 }
 // Only move fixed pieces, never people, livestock, vehicles, or the
 // player's movable structures. Leave all collisions and schedules live.
 function divide(world,movable){
  const fixed=new Set(occluders.map(b=>b.o));
  world.updateMatrixWorld(true);
  for(const o of [...world.children]){
   if(movable.has(o)||o===staticLayer||o===wildLayer||o===seaGroup||o===plants||o===farLayer||o===backHills)continue;
   if(!o.userData.groundTile&&!o.userData.street&&!fixed.has(o)&&
    !(o.isGroup&&o.children.length===1&&o.children[0].isMesh&&[solid,foliage].includes(o.children[0].material)))continue;
   const box=new T.Box3().setFromObject(o);
   if(box.isEmpty()||box.max.x-box.min.x>32||box.max.z-box.min.z>32)continue;
   const c=box.getCenter(V());
   rootFor(world,at(c.x,c.z)).add(o)
  }
  for(const o of [...seaGroup.children]){
   const i=isles.find(i=>i.x===o.position.x&&i.z===o.position.z);
   if(i)rootFor(seaGroup,maps.get(i.key)).add(o);
   else if(o.userData.beach)rootFor(seaGroup,maps.get('shore')).add(o)
  }
  for(const map of maps.values()){
   for(const root of map.roots.values()){
    const cells=new Map();
    for(const o of [...root.children]){
     const b=new T.Box3().setFromObject(o);
     if(b.isEmpty())continue;
     const c=b.getCenter(V()),key=Math.floor(c.x/19)+','+Math.floor(c.z/19);
     let cell=cells.get(key);
     if(!cell){
      cell=group(root);cell.name=map.id+'/'+key;cell.bounds=new T.Box3();cells.set(key,cell)
     }
     cell.add(o);cell.bounds.union(b)
    }
   }
  }
  ready=true;focus(pos,true)
 }
 function focus(p,force=false){
  const here=at(p.x,p.z);
  if(!ready||!force&&active===here&&Math.abs(p.x-lastX)+Math.abs(p.z-lastZ)<1.2)return here;
  active=here;lastX=p.x;lastZ=p.z;
  for(const map of maps.values()){
   let loaded=false;
   for(const [parent,root] of map.roots){
    let show=false;
    for(const cell of root.children){
     if(!cell.bounds){show=true;continue}
     cell.visible=map===here||cell.bounds.distanceToPoint(p)<(cell.visible?111:102);
     if(cell.visible)show=true
    }
    if(show&&!root.parent)parent.add(root);
    if(!show&&root.parent)root.removeFromParent();
    loaded||=show
   }
   map.state=map===here?'active':loaded?'nearby':'far'
  }
  return here
 }
 function migrate(save){
  if(save.districtVersion)return;
  for(const p of [save.room?null:save,save.roads?.valley]){
   if(!p||p.x<17||!Number.isFinite(p.x))continue;
   if(p.x>37.5)p.x+=10;
   if(p.z< -13.4)p.z-=7;
   else if(p.z>6.1)p.z+=7.1;
   else if(p.x>=28.5&&p.x<=35){
    const shop=shops.find((s,i)=>Math.abs(p.z-townZ-(i-1)*6.18)<1.85);
    if(shop){p.x=doors[shop.id].x;p.z=doors[shop.id].z}
   }
   if(!valleyWalkable(p.x,p.z)){
    const f=friendFarms[farmZones.indexOf(farmZone(p))];
    p.x=f?.x||20.2;p.z=f?f.z+f.dir*2:townZ
   }
  }
  save.districtVersion=1
 }
 function details(){
  const seed=randomSeed;
  const patch=(x,z)=>{const g=group(scene,x,0,z);g.userData.street=true;return g};
  const blue=0x20565c,green=0x28817d,gold=0xffbc4a;
  function flowers(x,z,c){
   const g=patch(x,z);
   tube(g,0xa45436,0,.27,0,.61,.47,.55,8);
   tube(g,0xffca86,0,.54,0,.66,.66,.115,8);
   for(let i=0;i<8;i++){
    const a=i*2.4,u=.39*Math.cos(a),v=.39*Math.sin(a);
    gem(g,0x5a9338,u,.69,v,.49,.31,.38);
    blooms(g,u,.73,v,.198,i%2?c:cream)
   }
   bake(g);block(x,z,1,1)
  }
  for(const s of [-1,1]){
   const z=townZ+s*9.65;
   const g=patch(32.28,z);
   for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
    box(g,(i+j)%2?0xeabb8c:0xffd7ae,i*.86,.025,j*.81,.842,.068,.794)
   }
   bake(g);
   flowers(33.13,z-2.37,0xff6255);flowers(33.13,z+2.37,gold);
   const bx=riverX(bridgeZ);
   for(const end of [-1,1]){
    const lantern=patch(bx+end*2.328,bridgeZ+1.18*s);
    tube(lantern,blue,0,1.18,0,.177,.134,.12,6);
    tube(lantern,0xffec95,0,1.39,0,.167,.146,.32,6);
    tube(lantern,blue,0,1.64,0,.04,.254,.193,6);
    gem(lantern,gold,0,1.78,0,.111,.15,.111);bake(lantern)
   }
   const g2=patch(42.6,s<0?-13.8:1.85);
   for(let j=-1;j<=1;j++)box(g2,honey,0,.54,j*.23,2.5,.1,.212);
   for(const k of [-1,1])box(g2,blue,k*.95,.28,0,.17,.52,.63);
   for(const y of [.88,1.16])box(g2,timber,0,y,s*.32,2.5,.217,.098);
   bake(g2);block(g2.position.x,g2.position.z,2.5,.73)
  }
  // A roofed garden pavilion leaves a walk-through approach on all sides.
  function pavilion(x,z,paint){
   const g=patch(x,z);
   tube(g,timber,0,.03,0,2.28,2.29,.12,8);
   tube(g,0xe5ad68,0,.098,0,2.18,2.18,.042,8);
   for(let i=0;i<8;i++){
    const a=tau*(i+.5)/8,u=Math.cos(a)*1.94,v=Math.sin(a)*1.94;
    tube(g,cream,u,1.54,v,.09,.125,2.98,8);
    for(let y of [.39,2.72])tube(g,paint,u,y,v,.15,.15,.29,8);
    rod(g,cream,[u,2.41,v],[u*.55,3.08,v*.55],.079);
    block(x+u,z+v,.23,.23)
   }
   tube(g,cream,0,3.05,0,2.56,2.48,.19,8);
   tube(g,paint,0,3.76,0,.46,2.64,1.29,8);
   tube(g,blue,0,4.32,0,.54,.72,.21,8);
   tube(g,cream,0,4.62,0,.34,.34,.52,8);
   tube(g,paint,0,5.14,0,.04,.58,.63,8);
   gem(g,gold,0,5.51,0,.25,.35,.25);
   bake(g);hideable(g,x,z,4.43,4.43,5.54)
  }
  pavilion(42.62,6.51,green);
  pavilion(-96,-7.5,0xb64c3a);
  for(const [x,z,s,pine] of [[43,-17,1.12],[44.5,1.53,.87],[32.7,-17.3,.88],
    [40.9,9.25,.77],[50.92,-12,1.25,true],[52.3,9.7,1.14],[36,-32,1.18],
    [37,24,1.37],[70.09,-16.8,1.3,true],[69,19,1.32],[-94,-20,1.47,true],
    [-96,-2,1.06],[-103,-8,1.19,true],[-98,14,1.4,true],[-101,11,1.17],
    [-93,6,1.29,true],[-104,2,1.53,true],[-95,-29,1.53,true],
    [-101,22,1.3,true],[-99,27,1.2,true],[-96,21,1.18],[-104,-23,1.43,true]])tree(x,z,s,!!pine);
  randomSeed=seed
 }
 return {at,groundTiles,bakeRoads,roads,details,divide,focus,migrate,get current(){return active},get ready(){return ready},maps}
})();
