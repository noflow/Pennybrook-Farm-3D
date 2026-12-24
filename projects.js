'use strict';
const orchardKinds=[
 ['Apple',0xe93728,9],['Pear',0xc9d831,10],['Peach',0xff9160,11],['Plum',0x81308f,12]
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
 const gate=group(scene,-12.946,0,7.93);
 for(let k of [-1,1]){
  box(gate,timber,k*.748,.782,0,.155,1.538,.202);
  tube(gate,cream,k*.748,1.57,0,.081,.17,.147,5)
 }
 bake(gate);board(gate,'ORCHARD',0,1.082,-.154,2.1,.617,0x31816d).rotation.y=pi;
 block(-12.946,7.93,1.625,.205);
 orchardSign=spot('orchard',-12.946,7.11,1.99,1.348);
 for(let i=0;i<3;i++){
  const x=-16.097+3.14*i,z=9.725;
  const g=group(scene,x,0,z),tree=group(g);
  tube(tree,0x9e6a38,0,1.027,0,.103,.187,2.026,8);
  for(let j=0;j<6;j++){
   const a=j*tau/6;
   gem(tree,j%2?0x529744:0x8ec749,.721*Math.cos(a),1.991+.216*Math.sin(3.3*j),.695*Math.sin(a),1.411,1.549,1.489,1)
  }
  gem(tree,0x7cb649,0,2.623,0,1.8,1.819,1.821,1);bake(tree,true,foliage);
  const fruit=group(tree);
  for(let j=0;j<14;j++){
   const a=j*tau/14;
   oval(fruit,white,1.329*Math.cos(a),1.891+.394*Math.sin(j*5),1.313*Math.sin(a),.29,.31,.298,8)
  }
  bake(fruit,false);
  const soil=group(g);tube(soil,0x996038,0,.042,0,.644,.713,.084);
  for(let j=0;j<11;j++)gem(soil,honey,.665*Math.cos(j*tau/11),.09,.665*Math.sin(j*tau/11),.284,.179,.273);
  bake(soil,false);
  grove.push({g,tree,fruit,x,z})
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
function refreshOrchard(){
 grove.forEach(({g,tree,fruit,x,z},i)=>{
  const a=farm.orchard[i];
  g.children[1].visible=!!farm.land;
  tree.visible=!!a;if(!a)return;
  if(!g.userData.planted){
   g.userData.planted=true;
   exterior.blockers.push({x,z,w:.207,d:.207});
   hideable(g,x,z,2.35,2.35,3.53)
  }
  tree.scale.setScalar([.316,.5,.73,.93,1][Math.min(a.age,4)]);
  fruit.visible=a.age>=3&&a.rest<2;
  const col=new T.Color(a.age>=4&&!a.rest?orchardKinds[a.id][1]:0xffdfdd);
  const attr=fruit.children[0].geometry.attributes.color;
  for(let k=0;k<attr.count;k++)attr.setXYZ(k,col.r,col.g,col.b);
  attr.needsUpdate=true;fruit.scale.y=a.id===1?1.06:1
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
   farm.coins-=85;farm.land=true;farm.orchard[0]={age:0,id:0,rest:0};refreshOrchard();saveFarm();orchardPanel('Apple sapling planted!')
  },farm.coins<85);return
 }
 farm.orchard.forEach((a,i)=>{
  if(!a){option('sprout','Plant a tree  ·  Plot '+(i+1),'Choose a sapling for 18 coins',()=>chooseTree(i));return}
  const name=orchardKinds[a.id][0],wait=a.rest||4-a.age;
  option('apple',name+' tree  ·  Plot '+(i+1),wait?wait+' more '+(wait===1?'night':'nights'):'Pick two fruits',()=>{
   if(a.age<4||a.rest)return;
   a.rest=2;pack(name,2);refreshOrchard();saveFarm();orchardPanel('+2 '+name.toLowerCase()+(name==='Peach'?'es':'s')+' in your bag')
  },!!wait)
 })
}
function chooseTree(i){
 dialog('Choose a sapling','sprout');
 orchardKinds.forEach(([name,,price],id)=>option('apple',name+'  ·  18 coins','Fruit sells for '+price+' coins at the stand',()=>{
  if(farm.orchard[i]||farm.coins<18)return;
  farm.coins-=18;farm.orchard[i]={id,age:0,rest:0};saveFarm();refreshOrchard();orchardPanel('New tree planted!')
 },farm.coins<18));
 option('exit','Back to the orchard','',()=>orchardPanel())
}
function projectPanel(){
 dialog('Farm projects','home');note(farm.coins+' coins');
 option('apple','Visit West Orchard',farm.land?'Check your trees':'Buy land for 85 coins',()=>goTo('orchard'));
 option('barn',farm.barnWing?'Barn wing built':'Expand the barn  ·  '+buildingCost+' coins','One more jug and one more egg per completed chore',()=>{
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

