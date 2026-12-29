'use strict';
// One entry per contiguous plot block. The save stores the original six indices first.
const fields=[
 {name:'Home field',x:-8.48,z:3.43,price:0},
 {name:'Cottage field',x:-8.48,z:-1.347,price:45},
 {name:'Meadow field',x:-14.409,z:3.43,price:95},
 {name:'West field',x:-14.409,z:-1.347,price:160}
];
const fieldPaint=['#137865','#ad5837','#38669c','#84538c','#a84461','#99621c','#487953','#a69040','#207691','#975260','#7e6b27','#427278','#985047'];
function fieldLabel(id){
  const color=fieldPaint[id];
  const panel=document.createElement('canvas');panel.width=128;panel.height=112;
  const pen=panel.getContext('2d');
  pen.fillStyle=color;pen.fillRect(0,0,128,112);
  pen.strokeStyle='#fff1c4';pen.lineWidth=4;
  pen.beginPath();(pen.roundRect||pen.rect).call(pen,5,5,118,102,12);pen.stroke();
  pen.fillStyle='#fff6cc';pen.textAlign='center';pen.font='900 86px Arial';
  pen.fillText(String(id+1),64,86);
  const map=new T.CanvasTexture(panel);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map})
}
const orchardRows=[-21.27,-25.11,-28.968],orchardBeds=[3.64,-1.012,-4.488];
function reservedLane(x,z){
 return Math.abs(x+9.37)<2.3&&z>5.4&&z<14.6||x< -6&&x> -17.94&&z>-3.45&&z<6.96||x< -17&&z>-6.5&&z<5.52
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
}
function buildFields(){
 const fixed=group(scene);
 for(let [i,f] of fields.entries()){
  // Meadow grass gives way to the actual beds. No survey flags on vacant land.
  const meadow=group(scene,f.x,0,f.z);
  farmLayers.push({layer:meadow,ready:()=>i*6>=openBeds()});
  for(let j=0;j<15;j++){
   const x=Math.sin(8.3*j+i)*1.93,z=Math.cos(5.4*j+i)*1.18;
   tuft(meadow,x,.016,z,.24);
   if(j%3===0)daisy(meadow,x,.164,z,.072,j%2?0xffce57:cream)
  }
  bake(meadow,false,foliage);
  const marker=f.marker=group(scene,f.x+2.29,0,f.z+1.48);
  box(marker,timber,0,.28,0,.088,.56,.085);
  box(marker,0x915031,0,.54,0,.534,.476,.087);
  box(marker,0xffd58a,0,.788,0,.576,.051,.123);
  bake(marker,false,foliage);
  shape(marker,geo('plane',()=>new T.PlaneGeometry()),fieldLabel(i),0,.542,.048,.485,.427,1);
  const corners=group(scene);
  const tilled=()=>openBeds()>=(i+1)*6;
  farmLayers.push({layer:corners,ready:tilled},{layer:marker,ready:tilled});
  for(let s of [-1,1])for(let t of [-1,1]){
   const x=f.x+s*2.36,z=f.z+t*1.639;
   tuft(corners,x,.021,z,.326);daisy(corners,x,.187,z,.092,i%2?0xfff6cd:0xffaf42)
  }
  bake(corners,false,foliage)
 }
 for(const k of [-1,1])box(fixed,timber,-11.83+k*.426,.465,6.976,.105,.93,.124);
 bake(fixed,true,foliage);
 const sign=group(scene,-11.83,0,6.976);
 board(sign,'GARDEN',0,.922,0,1.453,.485,0x238275,'FIELDS',.19);
 block(-11.83,6.976,1.49,.188);
 const ready=()=>openBeds()>=6;
 blockers.at(-1).ready=ready;farmLayers.push({layer:fixed,ready},{layer:sign,ready});
 spot('fields',-11.83,6.32,1.23,1.39).model=sign;
 addPlots()
}
function overviewField(i){
 const f=fields[i];closePanel();if(room)leaveRoom();
 travel({x:f.x+.37,z:f.z+2.318,overview:true,view:0},true)
}
function fieldPanel(message='',selected=null,nearbyList=null){
 if(chapter()<9)return growing.garden(nearbyList);
 dialog(nearbyList?'Nearby':'Crop fields','sprout','farmBook gardenBook');
 if(!nearbyList)greenroads.links();
 const n=plots.length/6;
 // Start at the nearest owned field. Picking a tab never moves the player.
 let current=selected??0;
 if(selected===null&&!room)for(let i=1;i<n;i++){
  if(dist(pos,fields[i])<dist(pos,fields[current]))current=i
 }
 const tabs=document.createElement('div'),map=document.createElement('div');
 tabs.className='gardenTabs';map.className='gardenPlot';
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Garden fields');
 function show(i){
  const f=fields[i],beds=farm.beds.slice(i*6,i*6+6);
  for(const [j,tab] of [...tabs.children].entries())tab.setAttribute('aria-pressed',String(i===j));
  const counts=[[beds.filter(b=>b?.stress).length,'to tend'],[beds.filter(b=>!b?.stress&&ready(b)).length,'ripe'],[beds.filter(b=>!b?.stress&&dry(b)).length,'dry'],[beds.filter(b=>b?.wet&&!b.stress&&!ready(b)).length,'growing'],[beds.filter(b=>!b).length,'empty']];
  const heading=document.createElement('button');
  heading.className='gardenHead';heading.style.setProperty('--paint',fieldPaint[i]);
  heading.innerHTML='<b>'+(i+1)+'</b><strong>'+f.name+'</strong><small>'+counts.filter(c=>c[0]).map(c=>c.join(' ')).join(' · ')+'</small>'+icon('next');
  heading.setAttribute('aria-label','Walk to '+f.name);
  heading.onclick=()=>overviewField(i);
  const cells=document.createElement('div');cells.className='fieldMap';
  for(let k=5;k>=0;k--){
   const b=beds[k],spot=plots[i*6+k],tile=document.createElement('button');
   const weeds=soilCare.weeds(spot.index),plowed=!b&&machinery.tilled(spot.index);
   const label=b?.stress?'Tend':weeds?'Weed':!b?'Plant':ready(b)?'Pick':dry(b)?'Water':'Growing';
   tile.className=b?.stress||weeds?'weedy':!b?'free':ready(b)?'ripe':dry(b)?'dry':'growing';
   const extra=b&&husbandry.bonus(spot.index,b.id);
   const title=b?seeds[b.id].name:plowed?'Plowed':'Empty';
   tile.innerHTML=(b?.stress?icon('heart'):weeds?icon('weed'):b?icon(seeds[b.id].icon):'<b>+</b>')+
    '<span>'+title+'<small>'+label+(b&&!ready(b)&&!b.stress&&!weeds?' '+b.age+'/'+husbandry.nights(b.id,!!b.early):'')+'</small></span>'+(extra?'<i>+1</i>':'');
   tile.setAttribute('aria-label',label+' '+(b?seedKeepers.name(b):title)+' plot '+(spot.index+1)+(b?.stress?' · '+b.stress:'')+(extra?' rotation bonus':''));
   tile.onclick=()=>{closePanel();if(room)leaveRoom();travel(spot,true)};
   cells.append(tile)
  }
  map.replaceChildren(heading,cells)
 }
 if(n>1){
  for(let i=0;i<n;i++){
   const tab=document.createElement('button');
   tab.style.setProperty('--paint',fieldPaint[i]);
   tab.innerHTML='<b>'+(i+1)+'</b>'+fields[i].name.split(' ')[0];
   tab.onclick=()=>show(i);tabs.append(tab)
  }
  content.append(tabs)
 }
 content.append(map);show(current);
 if(nearbyList){nearbyList();return}
 if(message)note(message);
 gardenRounds.link(()=>fieldPanel());
 pickingDays.link(()=>fieldPanel());
 machinery.fieldLink();
 note(farm.coins+' coins  ·  '+plots.length+' of '+fields.length*6+' garden plots  ·  '+(machinery.plotCount()-plots.length)+' more at Broad Acres');
 if(n<fields.length){
  const {name,price}=fields[n];
  estate.pay('coin','Add 6 plots',price,name+'  ·  18 plots in Broad Acres',()=>{
   farm.beds.push(...Array(6).fill(null))
  },msg=>{
   if(!canSave)return fieldPanel(msg);
   addPlots();growing.syncSite();gardenShade();dirty=true;
   fieldPanel(name+' is ready. Choose any + to plant.',n)
  })
 }
 soilCare.link();
 workers.link();
 husbandry.fieldLinks()
}
const treeAvailable=i=>farm.land&&i<farm.orchard.length;
const fruitReady=a=>!!a&&a.age>=4&&!a.rest;
function visitTree(i){
 if(!treeAvailable(i))return orchardPanel();
 if(!farm.orchard[i])return chooseTree(i);
 orchardChoices(i)
}
function tappedTree(s){
 return ownWorld.get().tools&&fruitReady(farm.orchard[s.index])?{...s,quickPick:true}:s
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
 if(target)travel(tappedTree(target),true);
 return !!target
}
function pickFruit(i,byHand=false){
 const a=farm.orchard[i];if(!fruitReady(a))return;
 const name=orchardKinds[a.id][0];
 const extra=estate.saveChange(()=>{a.rest=2;pack(name,2);return patchwork.bonus(a)});
 if(!canSave)return orchardPanel(estate.retry());
 refreshOrchard();
 const msg='+2 '+(name==='Cherry'?'cherries':name.toLowerCase()+(name==='Peach'?'es':'s'))+' in your bag'+extra;
 if(byHand){const tree=grove[i];perform(tree.s.anchor,'harvestFruit');daylight.pick(tree,a.id);celebrate(tree.s.anchor,1.94,'apple');tell(msg,'apple')}
 else orchardPanel(msg)
}
