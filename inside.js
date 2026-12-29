'use strict';
const rooms={};
const roomType=id=>shops.find(s=>s.id===id);
const roomTitle=id=>id==='home'?familyHome.names[familyHome.here()]:cottageAt(id)?cottageAt(id).name+' cottage':roomType(id)?.title||({workshop:'Workshop',mine:'Starfall Mine',aquarium:'Pennybrook Aquarium'})[id]||(id==='home'?'Farmhouse':'Sunny Barn');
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
  const sconce=group(g,s*4.967,2.43,-.753);sconce.rotation.y=-s*pi/2;
  lantern(sconce,0,0,0);windowBox(g,s*4.977,2.454,-2.334,1.73,1.55,false).rotation.y=-s*pi*.5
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
 // A full-width aisle leaves all three stalls accessible from either end.
 const trim=0xffedbf,red=0xb93c28,wood=0x915330;
 const drinkingWater=group(root);
 box(g,wood,0,-.21,-1.21,16.14,.33,11.14);
 for(let j=-17;j<=17;j++){
  const x=j*.456;
  box(g,[0xd99758,0xc17b45,0xd38b50][(j+17)%3],x,-.048,-1.19,.447,.095,11.05);
  for(let k=0;k<3;k++)box(g,wood,x,.003,-5.66+(j%3)*.45+3.98*k,.438,.008,.022)
 }
 box(g,red,0,2.53,-6.65,16.12,5.08,.25);
 for(let i=-17;i<=17;i++)box(g,0xce4930,i*.45,2.49,-6.51,.397,5,.083);
 for(let y of [.34,2.3,4.98])box(g,wood,0,y,-6.32,16.12,.245,.245);
 for(let s of [-1,1]){
  box(g,wood,s*7.94,1.93,-4.03,.21,3.86,5.38);
  box(g,red,s*7.94,.626,1.44,.21,1.26,5.83);
  box(g,trim,s*7.94,1.29,1.44,.28,.147,5.83);
  box(g,red,s*4.58,.35,4.26,6.95,.72,.186);
  box(g,trim,s*4.58,.751,4.26,6.97,.127,.234);
  for(let n=0;n<3;n++){
   const x=s*(n===2?6.55:5.86+n*1.38);
   box(g,0xf5ba48,x,n===2?1.27:.425,3.03,1.32,.81,1.49);
   for(let k of [-1,1])box(g,wood,x+k*.38,n===2?1.27:.425,3.03,.068,.84,1.55)
  }
  block(s*6.55,3.03,2.7,1.5);
  windowBox(g,s*7.8,2.14,-3.9,2.56,1.78,false).rotation.y=-s*pi*.5
 }
 for(let j=-1;j<=1;j++){
  const x=j*5.2;
  windowBox(g,x,3.4,-6.24,2.47,1.84,false);
  // Stall lining, timber braces and small kick boards all share the room mesh.
  for(let n=0;n<5;n++)box(g,n%2?0xad6039:0xa25532,x,.552+n*.351,-6.387,5.02,.334,.158);
  for(const s of [-1,1]){
   rod(g,wood,[x+s*2.42,3.81,-6.185],[x+s*1.36,4.972,-6.185],.133,4);
   box(g,0x653d2e,x+s*2.405,2.293,-6.139,.163,4.5,.146);
   for(let n=0;n<4;n++){
    box(g,n%2?0xf2d293:0xe8b974,x+s*1.989,.158+n*.253,-1.464,1.024,.237,.116)
   }
   for(const y of [.421,.939]){
    box(g,0x664539,x+s*1.43,y,-1.255,.239,.153,.055);
    oval(g,0xffce78,x+s*1.43,y,-1.219,.067,.067,.038,7)
   }
  }
  for(const s of [-1,1]){
   for(let k=0;k<3;k++){
    box(g,[0xd29a4c,0xc88b3d,0xe4b558][k],x+s*1.175,.016,-5.51+k*1.57,2.338,.024,1.55)
   }
  }
  // A curved drinking bucket tucks into the unused corner of each bay.
  const pail=group(g,x+2.176,0,-3.87);
  tube(pail,0x537379,0,.196,0,.301,.213,.392,11);
  tube(pail,0xa2b9b5,0,.385,0,.327,.327,.059,11);
  tube(pail,0x334653,0,.416,0,.278,.278,.016,11);
  tube(drinkingWater,0x3d9fa9,x+2.176,.429,-3.87,.278,.278,.016,11);
  oval(drinkingWater,0xa8eeec,x+2.136,.442,-3.812,.286,.009,.047,7);
  block(x,-3.93,5.16,5.06);
  for(let k=0;k<89;k++){
   const n=Math.sin(k*541.7+j),m=Math.cos(k*84.3-j);
   box(g,k%3?0xf1b239:trim,x+2.27*n,.036,-3.94+m*2.1,.06,.035,.39).rotation.y=k
  }
  for(let y of [.43,.94])box(g,trim,x,y,-1.39,5.13,.16,.157);
  for(let side of [-1,1])box(g,wood,x+side*1.43,.615,-1.37,.154,1.23,.193);
  const sign=group(g,x,.697,-1.24);
  box(sign,wood,0,0,0,1.24,.746,.141);
  box(sign,[0x23847b,0x487eb1,0xe27832][j+1],0,0,.078,1.1,.603,.061);
  if(j>0)oval(sign,white,0,0,.124,.291,.394,.08);
  else if(j<0){tube(sign,white,0,0,.126,.122,.137,.268);tube(sign,0x86cded,0,.17,.126,.097,.097,.084)}
  else for(let k=-1;k<=1;k++)oval(sign,trim,.147*k,.043*Math.cos(k*3),.145,.235,.253,.138);
 }
 for(const x of [-7.8,-2.6,2.6,7.8]){
  box(g,wood,x,2.55,-6.142,.27,5.18,.272);
  for(let y of [.33,2.3,4.61])box(g,0x533e36,x,y,-6.142,.309,.166,.302);
  if(Math.abs(x)<3)lantern(g,x,3.31,-5.98);
  box(g,trim,x,1.58,-1.38,.281,.096,.299);
  tube(g,0xc7853c,x,1.69,-1.38,.079,.187,.156,4).rotation.y=pi/4;
  for(let z of [-1.38,-3.94])box(g,wood,x,.784,z,.212,1.57,.235);
  for(let y of [.52,1.14])box(g,timber,x,y,-3.85,.175,.156,5.04)
 }
 crate(g,-2.6,0,-.71,2);block(-2.6,-.71,1.12,.86);
 spot('feed',-2.6,.31,1.94,1.14);
 // Side gate leads back to the grazing lane.
 for(let x of [6.07,7.5])box(g,wood,x,.88,1.45,.135,1.76,.161);
 for(let y of [.39,.79,1.19])box(g,trim,6.79,y,1.45,1.46,.139,.165);
 box(g,0x198077,6.79,1.131,1.57,1.167,.574,.103);
 for(let k of [-1,1])box(g,trim,6.83,1.131+k*.083,1.64,.38,.089,.047,k*-.51);
 block(6.79,1.45,1.53,.177);spot('pasture',6.79,.76,1.63,1.73);
 rug(g,0,3.61,1.85,1.06,red);
 for(let s of [-1,1])box(g,trim,s*.186,.087,3.59,.47,.047,.118).rotation.y=s*.6;
 spot('exit',0,3.92,1.042,.46);
 bake(drinkingWater,false);
 block(2.6,-.30,1.19,1.52);
 const original=livestock(root,true),herd=herdArt.stalls(root),station=homelands.station(root);
 if(chapter()>=5)block(-6.54,1.39,1.46,1.14);
 for(const s of [-1,1])block(s*4.17,2.85,1.48,1.13);
 herd(0);return t=>{original(t);herd(t);station(t);drinkingWater.visible=ranch.watered()}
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
 if(d.id==='produce')production.display(g);
 block(0,-1.363,3.968,1.103);
 neighbour(root,people,d.keeper,0,-2.471,0,'keeper');
 const s=places.at(-1);s.z=-.316;s.h=1.366;s.r=1.74
}
function buildRoom(id,section='home'){
 const root=group(scene),g=group(root),people=[],d=roomType(id);
 blockers=[];places=[];
 if(id!=='mine'&&id!=='aquarium'&&id!=='barn'&&!(id==='home'&&homeWings.deck(section)))roomShell(g,id,cottageAt(id)?.paint||d?.paint||(id==='home'?0x56a297:0xbf4d36));
 let tick=null;
 let interior;
 if(id==='home'){
  const home=section==='home';
  if(home)insideHouse(g);
  const trophies=home&&heirlooms.mantel(root);
  const decorate=!home&&!homeWings.deck(section)&&loftWorks.finish(root,section);
  const animate=familyHome.add(root,g,section);
  if(home)interior=fitCottage(root);
  const clockTick=home&&hearthDetails(root),steam=home&&stoveSteam(root);
  tick=t=>{if(home){clockTick(t);steam(t);trophies()}else if(decorate)decorate();animate(t)}
 }
 else if(id==='barn')tick=insideBarn(g,root);
 else if(id==='workshop')tick=workroom(g,root);
 else if(id==='mine')tick=mineroom(g,root);
 else if(id==='aquarium')tick=aquarium.inside(g,root);
 else if(cottageAt(id))tick=insideNeighbour(g,root,people,cottageAt(id));
 else insideShop(g,root,people,d);
 marketDay.threshold(root,g,id,section);
 if(interior)interior.fixtures.push(...places.filter(s=>s.passage));
 porchClub.inside(g,root,id,section,interior);
 bake(g,false);g.children[0].receiveShadow=false;
 if(id==='home'&&section==='home')housePaint(g);
 root.visible=false;
 return {id,section,root,people,places,blockers,tick,interior,lights:id==='mine'?null:indoorLights(root,id==='home'?section:id)}
}
function selectRoom(id,section='home'){
 if(!Object.hasOwn(familyHome.names,section)||!homeWings.enabled(section))section='home';
 farm.homeSection=id==='home'?section:'home';
 if(room)room.root.visible=false;
 const key=id==='mine'?'mine'+mining.level:id==='home'&&section!=='home'?'home-'+section:id;
 room=id?(rooms[key]??=buildRoom(id,section)):null;
 world.visible=!room;
 if(!room)renderer.shadowMap.needsUpdate=true;
 const area=room||exterior;
 places=area.places;blockers=area.blockers;activePeople=area.people;
 $('#markers').replaceChildren();
 for(let s of places)s.pin=null;
 if(room)room.root.visible=true;
 if(id==='home'&&room.interior)fishFrames.mount();
 if(id==='aquarium')room.tick(clock);
 const underground=id==='mine';
 $('#mineLift').hidden=!underground;$('#design').hidden=underground||id==='aquarium'||id==='workshop'||!!cottageAt(id);
 $('#kilnHud').hidden=id!=='workshop';
 if(underground){syncMineSeams();mineClose=0}
 scene.background=underground?new T.Color(mineFloors[mining.level].sky):room?roomBackdrop:null;
 scene.fog.density=room?.006:.022;
 if(id!=='barn')delete farm.fromAcres;
 farm.room=id||null;selectSurface(id?key:null,blockers);syncPeople();
 $('#furnish').hidden=chapter()<7||id!=='home'||section!=='home';
 active=null;dirty=true;resize();marketDay.entered()
}
function enterRoom(id,level=0){
 if(id==='mine'){
  mining.level=floorOpen(level)?level:0;
  mining.deepest=Math.max(mining.deepest,mining.level)
 }
 selectRoom(id);warp(0,2.348,pi,0);
 if(id==='mine'&&mining.level)tell('Level '+(mining.level+1)+'  ·  '+mineFloors[mining.level].name,'mineLift');
 else if(id==='mine')tell(mining.deepest?'Tap Lift to revisit a level.':nextFloorReady(1)?'Level 2 is open! Take the lift.':'Mine two seams to open level 2.', 'mineLift');
 else if(id==='home'&&!farm.school?.stars)tell('Tap the open book by the fireplace for math and stories!','storyBook');
 else if(id==='aquarium')tell('Tap a tank to watch or the desk to donate.','aquarium');
 else if(cottageAt(id)){
  const f=cottageAt(id);
  tell(roomTitle(id)+'  ·  '+(routine(f.id).home?'Come on in!':'Check the chore table'),f.icon)
 }else if(innerWidth<841)tell(roomTitle(id),roomType(id)?.icon||id);
 saveFarm()
}
function leaveRoom(useDoor=false){
 if(!room)return;
 if(useDoor&&room.id==='home'&&room.section!=='home')return familyHome.move(room.section==='loft'||room.section==='guest'?'den':'home');
 const id=room.id,p=doors[id],shop=roomType(id),backToYard=useDoor&&id==='barn'&&farm.fromAcres;
 messageBox.classList.remove('show');
 selectRoom(null);
 closingDoor={id,elapsed:0};swingDoor(id,1);sound.play('door');
 if(shop)warp(p.x-.748,p.z,-pi/2,pi/2);
 else if(p.face)warp(p.x,p.z+p.face*.635,p.face>0?0:pi,p.face>0?pi:0);
 else warp(p.x,p.z+.523,0,pi);
 if(backToYard)return machinery.enter('barn');
 saveFarm()
}
let mineClose=0;
function indoorView(dt=.016){
 if(room.id==='aquarium')return aquarium.cameraView();
 if(room.id==='barn'){
  // Frame all three stall signs at the entrance on narrow screens, then
  // ease in as the farmer walks up to either end of the aisle.
  const extra=clamp(.93/camera.aspect-1.52,0,.67)*(1-easeInto(.24,4.15,Math.abs(pos.x)));
  const k=clamp(zoom/7.6,.82,1.34)*(clamp(1.19/camera.aspect,1,1.52)+extra);
  const x=pos.x*(camera.aspect<1?.87:.49),z=-1.29+pos.z*.44;
  camera.position.set(x,1.1+8.48*k,z+10.4*k);
  camera.lookAt(x,1.05,z);camera.updateMatrixWorld();targetRing.visible=!!destination;
  if(destination)targetRing.position.set(destination.x,.117,destination.z);return
 }
 const digging=room.id==='mine'&&work?.type==='gather'&&work.tool&&!quietMotion.matches;
 mineClose=room.id==='mine'?mix(mineClose,Number(!!digging),1-Math.exp(-dt*8)):0;
 const f=room.id==='home'||cottageAt(room.id)?clamp(1.04/camera.aspect,1,2.42):camera.aspect<1?(room.id==='mine'||room.id==='workshop'?clamp(.84/camera.aspect,1.35,2.1):1.35):1;
 const h=clamp(zoom/7.6,.8,1.38)*f*marketDay.approach();
 const x=pos.x*(room.id==='home'||cottageAt(room.id)?.16:room.id==='mine'||room.id==='workshop'?.12:camera.aspect<1?.8:.29),z=pos.z*.35;
 const focus=mix(x,pos.x*.99,mineClose),depth=mix(z,pos.z-.69,mineClose),scale=mix(h,camera.aspect<.73?.602:.475,mineClose);
 camera.position.set(focus+mineClose*(pos.x>0?-1:1)*8.88*scale,1.18+(7.65-mineClose*5.45)*scale,depth+(9.073-mineClose*8.98)*scale);
 camera.lookAt(focus,mix(1.155,.94,mineClose),depth);camera.updateMatrixWorld();
 targetRing.visible=!!destination;
 if(destination)targetRing.position.set(destination.x,.117,destination.z)
}
