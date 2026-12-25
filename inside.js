'use strict';
const rooms={};
const roomType=id=>shops.find(s=>s.id===id);
const roomTitle=id=>cottageAt(id)?cottageAt(id).name+' cottage':roomType(id)?.title||({workshop:'Workshop',mine:'Starfall Mine',aquarium:'Pennybrook Aquarium'})[id]||(id==='home'?'Farmhouse':'Sunny Barn');
function rug(g,x,z,w,d,c){
 if(d>2)fancyRug(g,x,z,w,d);
 box(g,c,x,.027,z,w,.052,d);
 for(let s of [-1,1]){
  box(g,cream,x,.059,z+s*(d/2-.152),w-.214,.017,.041);
  box(g,cream,x+s*(w/2-.152),.059,z,.041,.017,d-.26);
  for(let j=0;j<16;j++)box(g,cream,x-w*.46+w*.92*j/15,.034,z+s*d/2,.051,.031,.178)
 }
}
function cabinet(g,x,z,id){
 const r=group(g,x,0,z),w=2.506;
 box(r,0x995338,0,1.379,0,w,2.766,.548);
 for(let s of [-1,1])box(r,timber,s*1.238,1.397,.194,.113,2.822,.685);
 for(let i=0;i<4;i++){
  box(r,honey,0,.261+i*.838,.191,w+.16,.123,.821);
  if(i===3)break;
  for(let j=0;j<2;j++){
   const a=j*1.164-.587,y=.317+i*.838;
   if(id==='tools'&&i===0)toolDisplay(r,a,y,.278);
   else if(id==='seeds'){
    for(let k=-1;k<=1;k++){
     const color=[0xf1a235,0xef7760,0xfad445][i];
     box(r,cream,a+k*.348,y+.282,.255,.308,.55,.229);
     box(r,color,a+k*.348,y+.11,.38,.305,.207,.025);
     gem(r,0x5eab46,a+k*.348,y+.351,.391,.151,.226,.051)
    }
   }else if(id==='produce')crate(r,a,y,.214,i);
   else for(let k=-2;k<=2;k++){
    const h=between(.36,.688),c=pick([0xe8634a,0xffbd34,0x458588,0x68ac70,0xfff1be,0x4b6487]);
    if(id==='tools'){
     tube(r,k%2?0x63849b:0xc87239,a+k*.214,y+h/2,.372,.091,.09,h,8);
     tube(r,cream,a+k*.214,y+h,.372,.112,.108,.08,8)
    }else{
     box(r,c,a+k*.218,y+h*.5,.32,.196,h,.313);
     box(r,cream,a+k*.218,y+.135,.493,.184,.037,.023)
    }
   }
  }
 }
 block(x,z+.13,w,.919)
}
function roomShell(g,id,color){
 const barn=id==='barn',wall=barn?0xc37946:cottageAt(id)?[0xffd7c5,0xb7e0dc,0xfde4ad,0xffd4ba,0xb6d5e4][cottageAt(id).id]:0xffe1ae;
 box(g,0x77412b,0,-.259,0,10.82,.428,8.87);
 for(let j=0;j<23;j++){
  const x=(j-11)*.46;
  box(g,pick(barn?[0xc37e49,0xcf9053,0xd69359]:[0xe9ae69,0xe7a461,0xecb373,0xe9b270]),x,-.048,0,.448,.095,8.68);
  for(let k=0;k<2;k++)box(g,0xc68c55,x,.004,-3.418+(j%3)*.856+k*3.73,.438,.009,.017)
 }
 box(g,wall,0,2.155,-4.212,10.74,4.327,.25);
 box(g,color,0,.515,-4.054,10.41,1.03,.168);
 for(let i=-10;i<=10;i++)box(g,0xffd69c,i*.503,.495,-3.958,.031,1.006,.039);
 for(let s of [-1,1]){
  box(g,wall,s*5.214,1.829,-2.364,.239,3.658,3.716);
  box(g,wall,s*5.214,.693,1.991,.229,1.387,4.986);
  for(let i=0;i<6;i++)box(g,color,s*5.073,.582,-3.518+1.246*i,.144,1.164,1.216);
  box(g,timber,s*5.053,1.167,0,.196,.155,8.67);
  box(g,timber,s*5.194,2.093,-4, .234,4.25,.281);
  box(g,timber,s*5.194,1.825,-.522,.243,3.683,.246);
  box(g,honey,s*5.21,3.683,-2.317,.298,.19,3.82);
  box(g,honey,s*5.217,1.413,1.96,.29,.156,5.093);
  box(g,color,s*3.124,.34,4.289,4.073,.68,.211);
  box(g,timber,s*3.124,.715,4.289,4.185,.139,.293);
  box(g,cream,s*1.166,.515,4.263,.239,1.03,.251);
  windowBox(g,s*4.977,2.454,-2.334,1.73,1.55,false).rotation.y=-s*pi*.5
 }
 for(let y of [1.036,4.237])box(g,timber,0,y,-4.01,10.589,.216,.245);
 rug(g,0,3.61,1.84,1.014,color);
 for(let s of [-1,1])box(g,cream,s*.196,.087,3.61,.504,.048,.13).rotation.y=.601*s;
 spot('exit',0,3.92,1.042,.46)
}
function insideHouse(g){
 cosyHouse(g);
 kitchenFittings(g);
 windowBox(g,-2.862,2.481,-4.01,2.215,1.695,false);
 // The bed, rug and other furniture belong to the saved layout.
 // A kettle by the brick hearth.
 for(let i=0;i<9;i++)for(let j=-1;j<=1;j++){
  if(i<3&&j===0)continue;
  box(g,i%2?0xc26944:0xd17751,j*.633,i*.318+.16,-3.622,.618,.306,.714)
 }
 box(g,timber,0,1.136,-3.624,2.284,.19,1.099);box(g,ink,0,.453,-3.52,.765,.951,.131);

 ring(g,honey,0,2.27,-3.233,.421,.054);
 tube(g,cream,0,2.27,-3.236,.386,.386,.084,24).rotation.x=pi/2;

 block(0,-3.58,2.1,1);

}
function insideBarn(g,root){
 windowBox(g,0,2.773,-4.02,2.422,1.838,false);
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   box(g,timber,s*(1.56+.97*i),.665,-.123,.177,1.316,.191);
   if(i<3)for(let y of [.47,1.023])box(g,cream,s*(2.045+.97*i),y,-.123,1.059,.197,.139)
  }
  block(s*3.127,-2.019,3.487,3.996);
  for(let i=0;i<57;i++)box(g,pick([0xffdf6a,0xe5aa33,0xf9bd45]),s*between(1.78,4.739),.032,between(-3.581,.037),.049,.042,.396).rotation.y=rnd()*pi;
  for(let j=0;j<3;j++){
   const x=s*(j===2?3.65:3.05+1.2*j);
   box(g,0xf8bd47,x,j===2?1.223:.416,2.671,1.18,.794,.967);
   for(let k of [-1,1])box(g,0xab7531,x+k*.31,j===2?1.231:.42,2.67,.071,.832,1.013)
  }
  block(s*3.65,2.671,2.39,1.022)
 }
 const tick=livestock(root,true);
 for(let side of [-1,1]){
  const post=group(g,side*3.01,.593,-.004);
  box(post,0x915737,0,0,0,1.19,.586,.097);box(post,side<0?0x248272:0xce562b,0,0,.053,1.089,.488,.05);
  if(side>0)oval(post,white,0,0,.115,.287,.376,.08);
  else{tube(post,white,0,-.029,.123,.115,.128,.247);tube(post,white,0,.113,.119,.064,.102,.08);tube(post,0x86cded,0,.171,.117,.077,.077,.054)}
 }
 crate(g,0,0,-1.765,2);block(0,-1.765,1.12,.862);
 spot('feed',0,-.97,1.924,1.172);
 return tick
}
function insideShop(g,root,people,d){
 for(let s of [-1,1]){
  cabinet(g,s*3.36,-3.632,d.id);
  pot(g,s*4.39,0,2.749,1.353);
  windowBox(g,s*1.381,2.452,-4.032,1.005,1.641,false);
  const display=group(g,s*3.861,0,.257);
  box(display,honey,0,.398,0,1.503,.796,2.526);
  box(display,cream,0,.828,0,1.626,.103,2.65);block(s*3.861,.257,1.626,2.633);
  for(let j=-1;j<=1;j++){
   if(d.id==='seeds')pot(display,0,.893,j*.821,.939);
   else if(d.id==='produce')crate(display,0,.888,j*.831,j+1);
   else toolDisplay(display,0,.888,j*.841)
  }
 }
 board(root,d.title.toUpperCase(),0,3.514,-3.82,3.474,.837,d.paint);
 rug(g,0,.847,3.63,2.392,d.paint);
 box(g,d.paint,0,.451,-1.362,3.701,.919,.918);
 for(let i=-5;i<=5;i++)box(g,d.light,i*.324,.463,-.889,.299,.748,.044);
 box(g,cream,0,.977,-1.362,3.923,.151,1.06);
 pot(g,-1.519,1.056,-1.404,.684);
 box(g,timber,1.225,1.252,-1.44,.617,.391,.528);
 box(g,ink,1.225,1.546,-1.467,.521,.207,.283);box(g,0xb8eab5,1.225,1.555,-1.317,.385,.132,.036);
 block(0,-1.363,3.968,1.103);
 neighbour(root,people,d.keeper,0,-2.471,0,'keeper');
 const s=places.at(-1);s.z=-.316;s.h=1.366;s.r=1.74
}
function buildRoom(id){
 const root=group(scene),g=group(root),people=[],d=roomType(id);
 blockers=[];places=[];
 if(id!=='mine'&&id!=='aquarium')roomShell(g,id,cottageAt(id)?.paint||d?.paint||(id==='home'?0x56a297:0xbf4d36));
 let tick=null;
 let interior;
 if(id==='home'){
  insideHouse(g);interior=fitCottage(root);
  const clockTick=hearthDetails(root),steam=stoveSteam(root);
  tick=t=>{clockTick(t);steam(t)}
 }
 else if(id==='barn')tick=insideBarn(g,root);
 else if(id==='workshop')tick=workroom(g,root);
 else if(id==='mine')tick=mineroom(g,root);
 else if(id==='aquarium')tick=aquarium.inside(g,root);
 else if(cottageAt(id))tick=insideNeighbour(g,root,people,cottageAt(id));
 else insideShop(g,root,people,d);
 bake(g,false);g.children[0].receiveShadow=false;
 if(id==='home')housePaint(g);
 root.visible=false;
 return {id,root,people,places,blockers,tick,interior,lights:id==='mine'?null:indoorLights(root,id)}
}
function selectRoom(id){
 if(room)room.root.visible=false;
 const key=id==='mine'?'mine'+mining.level:id;
 room=id?(rooms[key]??=buildRoom(id)):null;
 world.visible=!room;
 if(!room)renderer.shadowMap.needsUpdate=true;
 const area=room||exterior;
 places=area.places;blockers=area.blockers;activePeople=area.people;
 $('#markers').replaceChildren();
 for(let s of places)s.pin=null;
 if(room)room.root.visible=true;
 if(id==='aquarium')room.tick(clock);
 const underground=id==='mine';
 $('#mineLift').hidden=!underground;$('#design').hidden=underground||id==='aquarium'||id==='workshop'||!!cottageAt(id);
 $('#kilnHud').hidden=id!=='workshop';
 if(underground){syncMineSeams();mineClose=0}
 scene.background=underground?new T.Color(mineFloors[mining.level].sky):room?roomBackdrop:null;
 scene.fog.density=room?.006:.022;
 farm.room=id||null;selectSurface(farm.room,blockers);syncPeople();
 $('#furnish').hidden=id!=='home';
 active=null;dirty=true;resize()
}
function enterRoom(id,level=0){
 if(id==='mine'){
  mining.level=floorOpen(level)?level:0;
  mining.deepest=Math.max(mining.deepest,mining.level)
 }
 selectRoom(id);warp(0,2.348,pi,0);
 if(id==='mine'&&mining.level)tell('Level '+(mining.level+1)+'  ·  '+mineFloors[mining.level].name,'mineLift');
 else if(id==='mine')tell(mining.deepest?'Tap Lift to revisit a level.':nextFloorReady(1)?'Level 2 is open! Take the lift.':'Mine two seams to open level 2.', 'mineLift');
 else if(id==='aquarium')tell('Tap a tank to watch or the desk to donate.','aquarium');
 else if(cottageAt(id)){
  const f=cottageAt(id);
  tell(roomTitle(id)+'  ·  '+(routine(f.id).home?'Come on in!':'Check the chore table'),f.icon)
 }else if(innerWidth<841)tell(roomTitle(id),roomType(id)?.icon||id);
 saveFarm()
}
function leaveRoom(){
 if(!room)return;
 const id=room.id,p=doors[id],shop=roomType(id);
 messageBox.classList.remove('show');
 selectRoom(null);
 closingDoor={id,elapsed:0};swingDoor(id,1);sound.play('door');
 if(shop)warp(p.x-.748,p.z,-pi/2,pi/2);
 else if(p.face)warp(p.x,p.z+p.face*.635,p.face>0?0:pi,p.face>0?pi:0);
 else warp(p.x,p.z+.523,0,pi);
 saveFarm()
}
let mineClose=0;
function indoorView(dt=.016){
 if(room.id==='aquarium')return aquarium.cameraView();
 const digging=room.id==='mine'&&work?.type==='gather'&&work.tool&&!quietMotion.matches;
 mineClose=room.id==='mine'?mix(mineClose,Number(!!digging),1-Math.exp(-dt*8)):0;
 const f=room.id==='home'||cottageAt(room.id)?clamp(1.04/camera.aspect,1,2.42):camera.aspect<1?(room.id==='mine'||room.id==='workshop'?clamp(.84/camera.aspect,1.35,2.1):1.35):1;
 const h=clamp(zoom/7.6,.8,1.38)*f;
 const x=pos.x*(room.id==='home'||cottageAt(room.id)?.16:room.id==='mine'||room.id==='workshop'?.12:camera.aspect<1?.8:.29),z=pos.z*.35;
 const focus=mix(x,pos.x*.99,mineClose),depth=mix(z,pos.z-.69,mineClose),scale=mix(h,camera.aspect<.73?.602:.475,mineClose);
 camera.position.set(focus+mineClose*(pos.x>0?-1:1)*8.88*scale,1.18+(7.65-mineClose*5.45)*scale,depth+(9.073-mineClose*8.98)*scale);
 camera.lookAt(focus,mix(1.155,.94,mineClose),depth);camera.updateMatrixWorld();
 targetRing.visible=!!destination;
 if(destination)targetRing.position.set(destination.x,.117,destination.z)
}
