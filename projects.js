'use strict';
const orchardKinds=[
 ['Apple',0xe93728,9],['Pear',0xc9d831,10],['Peach',0xff9160,11],['Plum',0x81308f,12],['Cherry',0xbc1437,11],['Orange',0xff8226,10]
];
for(const [name,,price] of orchardKinds)extras[name]={price,icon:'apple'};
farm.orchard??=[null,null,null];farm.paint??=0;
const palettes=[['Lagoon',0x168783],['Bluebell',0x417bbe],['Mulberry',0x9d567d],['Cinnamon',0xb74e29]];
const trims=[],grove=[],buildingCost=135;
let wing,orchardSign;
function housePaint(root){
 const rgb=root.children[0].geometry.attributes.color;
 const edges=[];
 for(let i=0;i<rgb.count;i++){
  const g=rgb.getY(i);
  if(g>.173&&rgb.getX(i)<.39*g&&rgb.getZ(i)>.47*g&&rgb.getZ(i)<1.4*g)edges.push([i,g])
 }
 trims.push({rgb,edges});repaint()
}
function repaint(){
 const c=new T.Color(palettes[farm.paint][1]);
 for(const {rgb,edges} of trims){
  for(const [i,g] of edges){
   const k=Math.min(1.48,g/.246);rgb.setXYZ(i,c.r*k,c.g*k,c.b*k)
  }
  rgb.needsUpdate=true
 }
}
function farmProjects(){
 wing=group(scene,barnSite.x+3.682,0,barnSite.z+.354);
 box(wing,barnRed,0,1.265,0,2.167,2.51,2.364);
 box(wing,0x425b6f,0,2.73,0,2.5,.29,2.757,-.236);
 for(let k of [-1,1])box(wing,cream,k*.977,1.239,1.154,.185,2.53,.237);
 windowBox(wing,0,1.534,1.174,.847,.822,false);
 box(wing,cream,0,.156,1.186,2.136,.196,.157);
 bake(wing);wing.visible=!!farm.barnWing;
 if(wing.visible)installWing();
 const gate=group(scene,-19.24,0,1.06);
 gate.rotation.y=pi/2;
 for(let s of [-1,1]){
  box(gate,timber,s*1.585,1.461,0,.196,2.933,.26);
  box(gate,honey,s*1.585,2.789,0,.287,.192,.39);
  rod(gate,timber,[s*1.551,2.042,0],[s*.929,2.845,0],.085,6);
  lantern(gate,s*1.589,2.026,.137);
  for(let j=0;j<8;j++){
   const x=s*(1.655-.087*Math.sin(j)),y=.346+j*.225;
   gem(gate,j%2?0x60a945:0x347444,x,y,.187,.264,.422,.241,1);
   if(j%2===0)daisy(gate,x,y,.301,.114,j%3?0xffecb7:0xff9475)
  }
  const bed=group(gate,s*2.306,0,0);
  for(let j=0;j<3;j++){
   tuft(bed,s*j*.452,0,.294,.676);
   daisy(bed,s*j*.452,.316,.472,.15,j%2?0xff8271:0xffdb4a)
  }
 }
 box(gate,timber,0,2.915,0,3.872,.183,.496);
 for(let i=-6;i<=6;i++){
  gem(gate,i%2?0x78ac32:0x328f5a,i*.302,3.04,0,.668,.486,.642,1);
  apple(gate,i%2?0xeb4b39:0xffbf34,i*.285,3.115,.319)
 }
 bake(gate);
 for(let s of [-1,1]){
  const sign=board(gate,'WEST ORCHARD',0,2.775,s*.275,2.823,.652,0x206f5e);if(s<0)sign.rotation.y=pi
 }
 hideable(gate,-19.24,1.06,.48,3.624,3.464);
 orchardSign=spot('orchard',-18.45,1.06,1.678,1.624);
 for(let i=0;i<9;i++){
  const x=orchardRows[Math.floor(i/3)],z=orchardBeds[i%3];
  const g=group(scene,x,0,z),tree=group(g);
  tube(tree,0x9e6a38,0,1.027,0,.103,.187,2.026,8);
  for(let j=0;j<6;j++){
   const a=j*tau/6;
   gem(tree,j%2?0x529744:0x8ec749,.721*Math.cos(a),1.991+.216*Math.sin(3.3*j),.695*Math.sin(a),1.411,1.549,1.489,1)
  }
  gem(tree,0x7cb649,0,2.623,0,1.8,1.819,1.821,1);bake(tree,true,foliage);
  const fruit=group(tree);
  const soil=group(g);tube(soil,0x996038,0,.042,0,.644,.713,.084);
  for(let j=0;j<11;j++)gem(soil,honey,.665*Math.cos(j*tau/11),.09,.665*Math.sin(j*tau/11),.284,.179,.273);
  bake(soil,false);
  const s=spot('tree',x+.824,z,.998,1.64,i);
  s.anchor=V(x,0,z);s.model=g;
  grove.push({g,tree,fruit,x,z,s})
 }
 refreshOrchard()
}
function installWing(){
 wing.visible=true;
 exterior.blockers.push({x:wing.position.x,z:wing.position.z,w:1.0835,d:1.182});
 hideable(wing,wing.position.x,wing.position.z,2.21,2.48,3.16);
 const old=areas.get('outside');if(old){old.map.dispose();areas.delete('outside')}
 if(!room&&world)selectSurface(null,blockers);
 renderer.shadowMap.needsUpdate=true
}
// One merged mesh per fruit variety, shared between trees. Buds open a day before harvest.
function growFruit(fruit,a){
 fruit.visible=a.age>=3&&a.rest<2;
 if(!fruit.visible)return;
 const id=fruitReady(a)?a.id:-1;
 if(fruit.userData.kind===id)return;
 fruit.userData.kind=id;fruit.clear();
 const cluster=geo('fruitCluster'+id,()=>{
  const bunch=group(null),shade=id===-1?0xffeff1:orchardKinds[id][1];
  for(let j=0;j<12;j++){
   const angle=j*tau/12,r=j%2?1.343:1.473;
   const sprig=group(bunch,r*Math.sin(angle),1.883+.355*Math.sin(j*4.82),r*Math.cos(angle));
   sprig.rotation.y=angle;
   if(id===-1){
    for(let k=0;k<5;k++)gem(sprig,shade,.093*Math.cos(k*tau/5),.093*Math.sin(k*tau/5),0,.134,.134,.086);
    gem(sprig,0xffb64d,0,0,.061,.091);continue
   }
   if(id===4){
    for(const side of [-1,1]){
     oval(sprig,shade,side*.091,-.053,.025,.183,.192,.185,7);
     rod(sprig,timber,[side*.092,.017,.03],[0,.205,0],.012,4)
    }
   }else{
    oval(sprig,shade,0,0,0,id===3?.248:.305,id===3?.365:.3,.306,8);
    if(id===1)oval(sprig,shade,0,.114,0,.192,.24,.201,7);
    if(id===2)oval(sprig,0xffbc75,.052,.03,.018,.25,.263,.289,8);
    rod(sprig,timber,[0,.117,0],[.01,id===1?.292:.209,0],.015,4)
   }
   gem(sprig,0xb1d849,.064,id===1?.258:.174,.02,.183,.075,.108).rotation.z=.52;
   if(id!==4)gem(sprig,0xffedba,-.047,.035,.146,.042,.072,.021)
  }
  return bake(bunch,false).children[0].geometry
 });
 shape(fruit,cluster,solid,0,0,0)
}
function refreshOrchard(){
 grove.forEach(({g,tree,fruit,x,z,s},i)=>{
  const a=farm.orchard[i];
  g.children[1].visible=treeAvailable(i);
  s.h=a?.age>=3?2.62:.68;
  if(!a&&!g.userData.mark){
   const mark=group(g.children[1]);for(let d of [0,1])box(mark,cream,0,.13,0,d?.47:.094,.042,d?.094:.47);
   g.userData.mark=bake(mark,false)
  }
  if(g.userData.mark)g.userData.mark.visible=!a;
  tree.visible=!!a;if(!a)return;
  if(!g.userData.planted){
   g.userData.planted=true;
   exterior.blockers.push({x,z,w:.207,d:.207});
   hideable(g,x,z,2.35,2.35,3.53)
  }
  tree.scale.setScalar([.316,.5,.73,.93,1][Math.min(a.age,4)]);
  growFruit(fruit,a)
 });
 renderer.shadowMap.needsUpdate=true
}
function advanceOrchard(){
 for(const a of farm.orchard)if(a){
  if(a.rest)a.rest--;else if(a.age<4)a.age++
 }
 refreshOrchard()
}
function orchardPanel(msg=''){
 dialog('West Orchard','apple');
 note(farm.coins+' coins  ·  '+(msg||'Trees take four nights to grow. Pick two fruits every two days after that.'));
 if(!farm.land){
  option('coin','Buy land  ·  85 coins','Three tree spaces and a free apple sapling',()=>{
   if(farm.land||farm.coins<85)return;
   farm.coins-=85;farm.land=true;farm.orchard[0]={age:0,id:0,rest:0};refreshOrchard();gardenShade();saveFarm();orchardPanel('Apple sapling planted!')
  },farm.coins<85);return
 }
 if(farm.orchard.length<9){
  const slots=farm.orchard.length,price=slots===3?70:125;
  option('coin','Add 3 tree spaces  ·  '+price+' coins','Unlock row '+(slots/3+1)+' of 3',()=>{
   if(farm.coins<price||farm.orchard.length!==slots)return;
   farm.coins-=price;farm.orchard.push(null,null,null);refreshOrchard();saveFarm();orchardPanel('New row ready to plant!')
  },farm.coins<price)
 }
 option('compass','Walk into the orchard',farm.orchard.filter(fruitReady).length+' ready to pick  ·  Tap a tree or an empty mound',()=>{
  closePanel();travel({x:-20.144,z:1.069,overview:true,view:pi/2},true)
 });
 farm.orchard.forEach((a,i)=>{
  if(!a){option('sprout','Plant a tree  ·  Plot '+(i+1),'Choose a sapling for 18 coins',()=>chooseTree(i));return}
  const name=orchardKinds[a.id][0],wait=a.rest||4-a.age;
  option('apple',name+' tree  ·  Plot '+(i+1),wait?wait+' more '+(wait===1?'night':'nights'):'Pick two fruits',()=>pickFruit(i),!!wait)
 })
}
function chooseTree(i){
 dialog('Choose a sapling','sprout');
 orchardKinds.forEach(([name,,price],id)=>option('apple',name+'  ·  18 coins','Fruit sells for '+price+' coins at the stand',()=>{
  if(!treeAvailable(i)||farm.orchard[i]||farm.coins<18)return;
  farm.coins-=18;farm.orchard[i]={id,age:0,rest:0};refreshOrchard();gardenShade();if(!canWalk(pos.x,pos.z))warp(grove[i].s.x,grove[i].z,-pi/2,pi/2);saveFarm();orchardPanel('New tree planted!')
 },farm.coins<18));
 option('exit','Back to the orchard','',()=>orchardPanel())
}
function projectPanel(){
 dialog('Farm projects','home');note(farm.coins+' coins');
 option('sprout','Crop fields',farm.beds.length+' of 24 plots  ·  Expand the garden',fieldPanel);
 option('apple','Visit West Orchard',farm.land?'Check your trees':'Buy land for 85 coins',()=>goTo('orchard'));
 option('barn',farm.barnWing?'Barn wing built':'Expand the barn  ·  '+buildingCost+' coins','One extra item per completed barn chore',()=>{
  if(farm.barnWing||farm.coins<buildingCost)return;
  farm.coins-=buildingCost;farm.barnWing=true;installWing();saveFarm();closePanel();
  if(!room&&!canWalk(pos.x,pos.z))warp(barnSite.x,barnSite.z+3.1,pi,0);
  tell('Barn expanded!','barn')
 },farm.barnWing||farm.coins<buildingCost);
 option('home','Paint your farmhouse','Doors, shutters and interior  ·  '+palettes[farm.paint][0],paintPanel)
}
function paintPanel(){
 dialog('Farmhouse colours','home');
 palettes.forEach(([name,hex],i)=>{
  const btn=option('home',name,i===farm.paint?'Current colour':'Paint for free',()=>{
   farm.paint=i;repaint();saveFarm();closePanel();tell('Fresh paint!','home')
  });
  btn.style.borderLeft='14px solid #'+hex.toString(16).padStart(6,'0')
 })
}

