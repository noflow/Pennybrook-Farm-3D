'use strict';
// Fade only scenery between the camera and the farmer. Shared foliage, wall
// and sign materials stay opaque on all the other objects in the scene.
function setSceneryFade(b,value){
 const amount=value<.004?0:value;
 if(!amount&&!b.fade)return;
 b.fade=amount;
 if(!b.ghosts)b.ghosts=new Map();
 function apply(mesh){
  if(!mesh.isMesh||mesh.material===shadeMat)return;
  let pair=b.ghosts.get(mesh);
  if(!pair){
   const original=mesh.material,ghost=original.clone();
   ghost.onBeforeCompile=original.onBeforeCompile;
   ghost.customProgramCacheKey=original.customProgramCacheKey;
   ghost.transparent=true;ghost.depthWrite=false;
   pair={original,ghost};b.ghosts.set(mesh,pair)
  }
  // A crown contains dozens of overlapping leaf meshes. Fade the whole
  // crown faster so stacked transparent leaves cannot hide the farmer.
  const opacity=b.tree?(1-amount)**2:b.sign?1-amount*.7:(1-.97*amount)**2;
  pair.ghost.visible=opacity>.0012;
  pair.ghost.opacity=pair.original.opacity*opacity;
  mesh.material=amount?pair.ghost:pair.original
 }
 if(amount){
  b.o.traverse(apply);
  if(b.building)for(const part of structures[b.building].tiers)if(part.g.userData.host===b.o)part.g.traverse(apply)
 }else for(const [mesh,pair] of b.ghosts)mesh.material=pair.original
}
function clearSceneryFade(){for(const b of occluders)setSceneryFade(b,0)}
// Test where the view first crosses a facade. Testing only the centre
// would miss the eaves when the automatic view rises over the ridge.
function coverAmount(b,dx,dy,dz){
 if(!b.o.visible)return 0;
 const x=b.x-pos.x,z=b.z-pos.z;
 if(Math.abs(x)>Math.abs(dx)+b.w+1||Math.abs(z)>Math.abs(dz)+b.d+1)return 0;
 const padding=camera.aspect<.85?.66:.45,w=b.w+padding,d=b.d+padding;
 const t=clamp((x*dx/(w*w)+z*dz/(d*d))/(dx*dx/(w*w)+dz*dz/(d*d)+.00001),.02,1);
 const across=Math.max(Math.abs(t*dx-x)/w,Math.abs(t*dz-z)/d);
 if(across>1.2)return 0;
 const forward=(x*dx+z*dz)/Math.max(.1,Math.hypot(dx,dz));
 const nearX=(Math.abs(x)-w)/Math.max(.001,Math.abs(dx));
 const nearZ=(Math.abs(z)-d)/Math.max(.001,Math.abs(dz));
 const entry=clamp(Math.max(nearX,nearZ),0,t);
 if(b.sign&&forward>0&&Math.abs(x)<b.w+.12&&Math.abs(z)<b.d+.28)return 1;
 const sample=b.tree?mix(entry,t,.57):entry;
 const tip=b.height+uplands.height(b.x,b.z)-(pos.y+.974)-sample*dy;
 return b.tree?(1-easeInto(.78,1.19,across))*easeInto(-1.56,-.12,tip)*
  Math.max(easeInto(-.27,.61,forward),1-easeInto(.42,.78,Math.hypot(x/w,z/d))):
  (1-easeInto(.77,1.13,across))*easeInto(-.65,.31,tip)*easeInto(.04,.84,forward)
}
function fadeScenery(dt,snap=false){
 const dx=camera.position.x-pos.x,dz=camera.position.z-pos.z;
 const dy=camera.position.y-pos.y-.974;
 for(const b of occluders){
  const amount=work?.s?.cover===b?0:coverAmount(b,dx,dy,dz);
  if(!amount&&!b.fade)continue;
  const entering=amount>(b.fade||0);
  const speed=entering?26:7.5;
  setSceneryFade(b,quietMotion.matches||snap?amount:mix(b.fade||0,amount,1-Math.exp(-dt*speed)))
 }
}
const forest=[],timberNights=4;
let treeRevision=0;
const timberStages=['Stump','New shoot','Sapling','Young tree','Mature tree'];
// Preserve the old regrowth ID when a tree moves away from a path or door.
const replanted=new Map([
 ['6.9,8.09',[3.4,8.09]],['6.88,-16.91',[2.99,-20.8]],
 ['-7.27,22.74',[-6.31,25.05]],['-19,31',[-25.13,29.63]],
 ['-45.579,17.91',[-48.05,20.38]],['-44,20',[-42,20]],
 ['-87.796,-13.577',[-86.65,-16.35]],['-87.28,12.39',[-87.28,13.89]],
 ['34.45,-22.6',[35.98,-26.3]],
 ['-96,-2',[-104.54,-3.73]],['40.9,9.25',[37.65,9.38]],
 ['18.88,3.6',[17.78,4.17]],['23.1,-12.79',[24.13,-17.9]],
 ['23.37,4.85',[28.2,9.35]],['32.7,-17.3',[33.6,-18]],
 ['-26.9,-24.9',[-24.1,-22.2]],['-33,-23',[-35.1,-22.86]],
 ['-48,-10',[-50.8,-5.38]],['15,4.3',[14.48,2.52]]
]);
function registerTimber(p,x,z,size,pine){
 const original='tree:'+x.toFixed(3)+','+z.toFixed(3);
 const shifted=replanted.get(+x.toFixed(3)+','+(+z.toFixed(3)));
 if(shifted)[x,z]=shifted;
 // The backdrop beyond the playable fence is baked separately. Avoid planting
 // two wild trunks on the same spot where a hand-placed grove meets the trail.
 if(forest.some(t=>dist(t.anchor,{x,z})<1.06)){
  p.removeFromParent();p.children[0].geometry.dispose();return
 }
 const root=group(scene,x,uplands.height(x,z),z);
 p.position.set(0,0,0);root.add(p);
 block(x,z,.43*size,.43*size);
 const s=spot('gather',x,z+1.29,1.16,1.54,forest.length);
 const key=original;
 Object.assign(s,{key,mat:'wood',pine,root,model:p,anchor:{x,z},size});
 const birch=p.userData.species===2,spread=birch?.76:1;
 s.cover=hideable(root,x,z,2.83*size*spread,2.98*size*spread,(birch?5.51:4.54)*size);
 forest.push(s)
}
function stumpModel(parent){
 const p=group(parent);
 tube(p,0x8b4d2b,0,.172,0,.236,.312,.344,10);
 for(let i=0;i<6;i++){
  const a=i*tau/6;
  rod(p,i%2?0x734329:0xa36234,[.36*Math.cos(a),.025,.36*Math.sin(a)],[.173*Math.cos(a),.241,.173*Math.sin(a)],.083,5,.052)
 }
 for(let i=0;i<4;i++)tube(p,[0xffcd81,0xb66b37,0xffd891,0xd48b47][i],0,.348+i*.006,0,.22-.053*i,.22-.053*i,.01,10);
 return bake(p,true)
}
function treeYouth(parent,pine){
 const g=group(parent);
 tube(g,0x965836,0,.67,0,.039,.099,1.34,7);
 if(pine){
  for(let i=0;i<3;i++)tube(g,[0x34834c,0x65a447,0xa4d452][i],0,.86+.39*i,0,.024,.575-.11*i,.972,8)
 }else{
  for(let i=0;i<4;i++){
   const x=.41*Math.sin(i*2.28),z=.37*Math.cos(i*2.28),y=.94+i*.197;
   rod(g,timber,[0,y-.39,0],[x,y,z],.05,6,.023);
   gem(g,i%2?0x7abc47:0x479e52,x,y,z,.82,.73,.814,1)
  }
  gem(g,0x95ca45,0,1.754,0,.881,.81,.94,1)
 }
 return bake(g,true,foliage)
}
function prepareTimber(s){
 s.timber=true;s.cover.tree=true;s.size??=1;
 s.shadow=contact(s.root,0,0,3,2.9,.033);
 uplands.align(s.shadow,s.anchor.x,s.anchor.z);
 s.stump=stumpModel(s.root);s.stump.visible=false;
 s.sprout=treeYouth(s.root,s.pine);s.sprout.visible=false;
 s.fullCover=[s.cover.w,s.cover.d,s.cover.height];
 s.turn=s.model.rotation.y;
}
function setTreeAge(s,age){
 const {model,stump,sprout,size,shadow,cover,fullCover}=s;
 if(s.age!==age)treeRevision++;
 s.age=age;
 model.visible=age===4;
 model.rotation.set(0,s.turn,0);model.scale.setScalar(size);
 stump.visible=age<3;stump.scale.setScalar(size*[1,.86,.66,0,0][age]);
 sprout.visible=age>0&&age<4;
 const growth=[0,.31,.71,1.41,0][age]*size;
 sprout.position.set(age<3?.157:0,age===1?.205:0,0);
 sprout.scale.setScalar(growth);
 shadow.scale.set(3,2.87,1).multiplyScalar(size*[.41,.47,.61,.79,1][age]);
 const fraction=[.16,.2,.36,.66,1][age];
 cover.w=fullCover[0]*fraction;cover.d=fullCover[1]*fraction;cover.height=fullCover[2]*fraction;
 s.h=age===4?1.55:.41+age*.41
}
function refreshTimber(s){
 const nights=Math.max(0,(craft.taken[s.key]||0)-farm.day);
 if(!nights)delete craft.taken[s.key];
 setTreeAge(s,clamp(timberNights-nights,0,4))
}
function chooseTreeStances(){
 // Stand on an accessible side, including by a shop, a cliff or a moved house.
 for(const s of gathered){
  if(!s.timber)continue;
  const {x,z}=s.anchor;
  const radius=1.01+.226*s.size;
  for(let j=0;j<16;j++){
   const a=j*5*pi/8,u=Math.sin(a),v=Math.cos(a);
   if(![radius-.36,radius,radius+.12].every(r=>canWalk(x+r*u,z+r*v)))continue;
   s.x=x+radius*u;s.z=z+radius*v;break
  }
 }
}
function inspectTimber(s){
 const days=craft.taken[s.key]-farm.day;
 tell(timberStages[s.age]+'  ·  '+days+' more '+(days===1?'night':'nights')+' to grow','sprout')
}
function orchardChoices(i){
 const a=farm.orchard[i],s=grove[i].s;
 if(!a)return chooseTree(i);
 const name=orchardKinds[a.id][0],days=a.rest||4-a.age;
 dialog(name+' tree','apple');
 note('Plot '+(i+1)+'  ·  '+(a.cut?timberStages[a.age]:a.age>=4?'Mature tree':'Growing')+(days?'  ·  Fruit in '+days+' '+(days===1?'night':'nights'):''));
 if(fruitReady(a))option('apple','Pick two fruits','Keep the tree growing',()=>{closePanel();pickFruit(i,true)});
 if(a.age>=4)option('apple','Graft fruit',orchardKinds[a.graft]?.[0]||'Grow two kinds on one tree',()=>patchwork.graft(i));
 if(a.age>=4)option('axe','Chop for wood','Same variety grows back in four nights',()=>{
  dialog('Chop this tree?','axe');
  note('The stump will grow back in four nights.'+(fruitReady(a)?' The ripe fruit will go in your bag.':''));
  option('axe','Chop tree','Use your '+kitName('axe').toLowerCase(),()=>{
   if(farm.orchard[i]!==a||a.age<4)return;
   closePanel();travel({...s,x:s.anchor.x+1.226,kind:'gather',mat:'wood',key:'orchard'+i,orchardIndex:i,model:grove[i].tree},true)
  });
  option('apple','Keep tree','',()=>orchardChoices(i))
 });
 option('apple','West Orchard','View all your trees',()=>orchardPanel())
}
function cutOrchard(i){
 const a=farm.orchard[i],ripe=fruitReady(a);
 if(ripe){pack(orchardKinds[a.id][0],2);patchwork.bonus(a)}
 a.age=0;a.rest=0;a.cut=true;
 return ripe?'  ·  +2 fruit':''
}
