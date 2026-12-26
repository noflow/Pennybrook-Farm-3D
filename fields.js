'use strict';
// One entry per contiguous plot block. The save stores the original six indices first.
const fields=[
 {name:'Home field',x:-8.48,z:3.43,price:0},
 {name:'Cottage field',x:-8.48,z:-1.347,price:45},
 {name:'Meadow field',x:-14.409,z:3.43,price:95},
 {name:'West field',x:-14.409,z:-1.347,price:160}
];
const orchardRows=[-21.27,-25.11,-28.968],orchardBeds=[3.64,-1.012,-4.488];
function reservedLane(x,z){
 return x< -6&&x> -17.94&&z>-3.45&&z<6.96||x< -17&&z>-6.5&&z<5.52
}
function orchardFences(){
 for(let z of [-6.517,5.691])fence([-30.976,z],[-19.24,z],8,cream,true);
 for(let x of [-30.976,-19.24]){
  fence([x,-6.517],[x,-.516],4,cream,true);
  fence([x,2.64],[x,5.691],2,cream,true)
 }
 for(let x of [-19.25,-30.95])for(let z of [-.516,2.64]){
  tube(staticLayer,honey,x,.84,z,.123,.138,1.69,8);
  tube(staticLayer,cream,x,1.78,z,.046,.203,.241,6)
 }
}
function gardenShade(){
 indexObstacles();
 const old=areas.get('outside');
 if(old){old.map.dispose();areas.delete('outside')}
 if(!room&&world)selectSurface(null,exterior.blockers);
 renderer.shadowMap.needsUpdate=true
}
function addPlots(){
 const parent=world||scene;
 while(plots.length<farm.beds.length){
  const i=plots.length,j=i%6,field=fields[Math.floor(i/6)];
  const x=field.x+1.535*(1-j%3),z=field.z+(j<3?.792:-.792);
  const s={kind:'plot',x,z,r:1.86,h:.36,index:i,art:group(parent,x,0,z)};
  exterior.places.push(s);plots.push(s);drawBed(i)
 }
 fields.forEach(({outline},i)=>{outline.visible=i*6>=plots.length})
}
function buildFields(){
 const fixed=group(scene);
 for(let [i,f] of fields.entries()){
  const outline=f.outline=group(scene,f.x,0,f.z);
  // Open grass with mown stripes, survey stakes and a corner flag until purchased.
  for(let j=-2;j<=2;j++)box(outline,j%2?0xa0cd62:0xa6d76e,j*.887,.007,0,.88,.014,2.92);
  for(let a of [-1,1])for(let b of [-1,1]){
   const x=a*2.214,z=b*1.451;
   tube(outline,honey,x,.19,z,.056,.064,.379,7);
   tube(outline,cream,x,.339,z,.063,.063,.062,7)
  }
  tube(outline,timber,2.213,.548,1.452,.026,.038,1.062,7);
  box(outline,[0xedc548,0xf49741,0x2c9fa8,0xb86dc4][i],1.996,.94,1.452,.44,.269,.057);
  box(outline,cream,2.117,.94,1.49,.038,.26,.012);
  bake(outline,false,foliage);
  for(let s of [-1,1])for(let t of [-1,1]){
   const x=f.x+s*2.36,z=f.z+t*1.639;
   tuft(fixed,x,.021,z,.326);daisy(fixed,x,.187,z,.092,i%2?0xfff6cd:0xffaf42)
  }
 }
 for(const k of [-1,1])box(fixed,timber,-9.37+k*.426,.465,6.976,.105,.93,.124);
 bake(fixed,true,foliage);
 const sign=group(scene,-9.37,0,6.976);
 board(sign,'FIELDS',0,.922,0,1.453,.485,0x238275,'FIELDS',.19);
 block(-9.37,6.976,1.49,.188);spot('fields',-9.37,6.32,1.23,1.39).model=sign;
 addPlots()
}
function overviewField(i){
 const f=fields[i];closePanel();if(room)leaveRoom();
 travel({x:f.x+.37,z:f.z+2.318,overview:true,view:0},true)
}
function fieldPanel(message=''){
 dialog('Crop fields','sprout','farmBook');
 const n=plots.length/6;
 note(farm.coins+' coins  ·  '+plots.length+' of '+fields.length*6+' garden plots'+(farm.machinery.long.length?'  ·  '+farm.machinery.long.length+' more at Broad Acres':''));
 if(message)note(message);
 workers.link();
 soilCare.link();
 machinery.fieldLink();
 husbandry.fieldLinks();
 if(n<fields.length){
  const {name,price}=fields[n];
  option('coin','Add 6 plots  ·  '+price+' coins',name+(farm.coins<price?'  ·  Save '+(price-farm.coins)+' more coins':''),()=>{
   if(farm.coins<price||farm.beds.length!==6*n)return;
   farm.coins-=price;farm.beds.push(...Array(6).fill(null));
   addPlots();gardenShade();saveFarm();fieldPanel(name+' is ready. Choose any + to plant.')
  },farm.coins<price)
 }
 fields.forEach((f,i)=>{
  if(i>=n)return;
  const beds=farm.beds.slice(i*6,i*6+6);
  const report=beds.filter(ready).length+' ripe  ·  '+beds.filter(dry).length+' dry  ·  '+beds.filter(b=>!b).length+' empty';
  option('sprout',f.name,report,()=>overviewField(i));
  const cells=document.createElement('div');cells.className='fieldMap';
  for(let k=5;k>=0;k--){
   const b=beds[k],spot=plots[i*6+k],tile=document.createElement('button');
   const label=soilCare.weeds(spot.index)?'Weed':!b?(machinery.tilled(spot.index)?'Plowed':'Plant'):ready(b)?'Pick':dry(b)?'Water':'Growing';
   tile.className=!b?'free':ready(b)?'ripe':dry(b)?'dry':'growing';
   const extra=b&&husbandry.bonus(spot.index,b.id);
   tile.innerHTML=(soilCare.weeds(spot.index)?icon('weed'):b?icon(seeds[b.id].icon):'<b>+</b>')+'<small>'+label+(b&&!ready(b)?' '+b.age+'/'+seeds[b.id].days:'')+'</small>'+(extra?'<i>+1</i>':'');
   tile.setAttribute('aria-label',label+' '+(b?seeds[b.id].name:'plot')+' '+(spot.index+1)+(extra?' rotation bonus':''));
   tile.onclick=()=>{closePanel();if(room)leaveRoom();travel(spot,true)};
   cells.append(tile)
  }
  content.append(cells)
 })
}
const treeAvailable=i=>farm.land&&i<farm.orchard.length;
const fruitReady=a=>!!a&&a.age>=4&&!a.rest;
function visitTree(i){
 if(!treeAvailable(i))return orchardPanel();
 if(!farm.orchard[i])return chooseTree(i);
 orchardChoices(i)
}
function tapTree(x,y){
 const ray=new T.Raycaster();ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
 let target=null,closest=Infinity;
 for(const {s,g,tree} of grove){
  if(!treeAvailable(s.index)||!g.visible||s.cover?.fade>.36||dist(s,pos)>12)continue;
  const hit=ray.intersectObjects(tree.visible?[tree.children[0],g.children[1].children[0]]:[g.children[1].children[0]],false)[0];
  if(hit&&hit.distance<closest){target=s;closest=hit.distance}
  // Tiny saplings and unused mounds still need a finger-sized touch target.
  if(!hit&&(!tree.visible||tree.scale.x<.6)){
   const v=project(s.anchor.x,tree.visible?tree.scale.x*1.977:.12,s.anchor.z);
   const d=camera.position.distanceTo(s.anchor);
   if(v.visible&&Math.hypot(v.x-x,v.y-y)<23&&d<closest){target=s;closest=d}
  }
 }
 if(target)travel(target,true);
 return !!target
}
function pickFruit(i,byHand=false){
 const a=farm.orchard[i];if(!fruitReady(a))return;
 const name=orchardKinds[a.id][0];
 a.rest=2;pack(name,2);refreshOrchard();saveFarm();
 const msg='+2 '+(name==='Cherry'?'cherries':name.toLowerCase()+(name==='Peach'?'es':'s'))+' in your bag';
 if(byHand){const tree=grove[i];perform(tree.s.anchor,'harvestFruit');celebrate(tree.s.anchor,1.94,'apple');tell(msg,'apple')}
 else orchardPanel(msg)
}
