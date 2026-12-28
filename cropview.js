'use strict';
// Build only the chosen crop, using the garden models. Static thumbnails do
// not need their own animation loop or WebGL context.
const cropView=(()=>{
 const cache=new Map();
 let stage,bed;
 function studio(){
  stage=new T.Scene();stage.background=new T.Color(0xd5eee4);
  stage.add(new T.HemisphereLight(0xfffbed,0xf8dbb9,1.72));
  const sun=new T.DirectionalLight(0xffefd8,2.08);sun.position.set(-4,7,3);stage.add(sun);
  contact(stage,0,0,2.46,2.39,-.094);
  bed=group(stage);
  softBox(bed,0x72402a,0,.027,0,1.54,.214,1.54,.04);
  box(bed,0x955437,0,.109,0,1.42,.081,1.42);
  for(let i=-2;i<=2;i++)oval(bed,0x9c5937,0,.137,i*.261,1.37,.08,.27,8);
  for(const s of [-1,1]){
   softBox(bed,0xd29252,.72*s,.073,0,.079,.26,1.48,.018);
   softBox(bed,0xbf7947,0,.073,.72*s,1.48,.26,.079,.018);
   for(const k of [-1,1]){
    box(bed,0x9c5730,.701*s,.074,.701*k,.134,.294,.134);
    tube(bed,0xfac569,.701*s,.224,.701*k,.034,.035,.02,8)
   }
  }
  for(let j=0;j<20;j++)gem(bed,j%3?0xd99466:0x663e22,.59*Math.sin(j*3.71),.17,.57*Math.cos(j*7.16),.06,.045,.042);
  bake(bed,false,figurePaint)
 }
 function picture(id,age,turn,hue){
  const key=[id,age,turn,hue].join('/');
  if(cache.has(key))return cache.get(key);
  if(!stage)studio();
  const plants=group(stage);
  crop(plants,id,age,hue);
  bake(plants,false,figurePaint);
  const mesh=plants.children[0],old=renderer.getViewport(new T.Vector4());
  try{
   const h=Math.max(.29,new T.Box3().setFromObject(plants).max.y);
   const yaw=.51+turn*pi/2,far=Math.max(1.18,.69+h*.37);
   const lens=new T.OrthographicCamera(-far,far,far,-far,.05,24);
   const y=Math.max(.178,(h-.33)*.45);
   lens.position.set(5*Math.sin(yaw),y+(h<.63?4.42:2.94),5*Math.cos(yaw));
   lens.lookAt(0,y,0);
   const pic=document.createElement('canvas');pic.width=pic.height=304;
   const side=Math.min(pic.width,canvas.width,canvas.height),unit=side/renderer.getPixelRatio();
   renderer.setViewport(0,0,unit,unit);renderer.render(stage,lens);
   pic.getContext('2d').drawImage(canvas,0,canvas.height-side,side,side,0,0,304,304);
   if(cache.size>=12)cache.delete(cache.keys().next().value);
   cache.set(key,pic);return pic
  }finally{
   stage.remove(plants);mesh?.geometry.dispose();
   renderer.setViewport(old);renderer.render(scene,camera);dirty=true
  }
 }
 function attach(id,plant=null,select=null){
  const {el}=croft,end=husbandry.nights(id,plant?!!plant.early:!!croft.d.cross[id]);
  const now=plant?Math.min(plant.age,end):null;
  let day=now??(select?0:end),turn=0;
  const area=el(content,'cropStudy'),photo=el(area,'studyTurn','','button'),thumb=el(photo,'','','canvas');
  photo.setAttribute('aria-label','Turn the '+(plant?seedKeepers.name(plant):seeds[id].name)+' plant');
  thumb.width=thumb.height=304;thumb.setAttribute('aria-hidden','true');
  const controls=el(area,'studyDates'),line=el(controls,'stageNote'),arrows=el(controls,'stageStep');
  line.setAttribute('role','status');
  function draw(){
   // Early plants skip the last unripe model, just as they do overnight.
   const age=day===end?seeds[id].days:day,pic=picture(id,age,turn,seedKeepers.item(plant)?.hue);
   thumb.getContext('2d').drawImage(pic,0,0);
   const name=day===0?'Seed':day===end?'Ripe':day===1?'Sprout':'Growing';
   line.replaceChildren();
   el(line,'',name+(day===now?' · Now':''),'strong');
   el(line,'','Night '+day+' of '+end,'small');
   const track=el(line,'stageDots');
   track.setAttribute('aria-hidden','true');
   for(let j=0;j<=end;j++)el(track,j<=day?'lit':'','','i');
   select?.(day)
  }
  for(const step of [-1,1]){
   const b=el(arrows,'',step<0?'‹':'›','button');
   b.setAttribute('aria-label',step<0?'Previous growth stage':'Next growth stage');
   b.onclick=()=>{day=(day+step+end+1)%(end+1);draw()}
  }
  el(photo,'','↻ Turn','span');
  photo.onclick=()=>{turn=(turn+1)%4;draw()};
  draw();
  return age=>{day=clamp(age,0,end);draw()}
 }
 return {attach}
})();
