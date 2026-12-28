'use strict';
// One movable stable per farm. The designer owns the draft until Save.
const stableCost={wood:8,rock:4},horsePrice=90;
const stableSite=(yard=farm.yard)=>yard.items.find(it=>it.type==='stable');
const mounts=[
 {name:'Maple',coat:'Chestnut',hide:0xb45833,mane:0x492832,trim:0xf6d3a8,rug:0x248b85},
 {name:'Pepper',coat:'Black and white pinto',hide:0x39394b,mane:0x222134,trim:0xe2b4ac,rug:0xc94c4b},
 {name:'Sunny',coat:'Golden palomino',hide:0xe7a652,mane:0xffe4a1,trim:0xffcea3,rug:0x4273a9}
];
const myHorse=()=>mounts.find(m=>m.name===farm.horse);
const pony=farm.pony??={bond:0,wins:0};
pony.name=safeName(pony.name);
const horseName=()=>pony.name||farm.horse;
art.stable='<path fill="#d88c43" d="M5 14 16 6l11 8v15H5Z"/><path fill="#26877b" d="M1 13 16 2l15 11-3 4-12-9L4 17Z"/><path fill="#583834" d="M10 16h12v13H10Z"/><path stroke="#fff4b8" d="M7 23h18m-18 5h18"/>';
for(const m of mounts){
 art[m.name]='<path fill="#'+m.mane.toString(16)+'" d="M13 7Q27 4 30 25l-5-2v6H10Z"/>'+
 '<path fill="#'+m.hide.toString(16)+'" d="M10 6 9 2l6 4 6-4-1 6q6 6 3 14l4 7H10l4-9-6 3-6-6Z"/>'+
 '<path fill="#fff6d5" stroke="none" d="m10 8 4 1-8 9-2-2Z"/><path fill="#fdd3ac" d="m2 16 4-3 6 7-5 4q-6 1-5-8Z"/><circle cx="6" cy="18" r=".7"/><circle cx="14" cy="12" r="1.15"/><path stroke="#f8c053" d="m12 19 9-7"/>'
}
art.horse=art.Maple;
const stallRoot=group(scene),rideKey=$('#ride');
stallRoot.visible=false;
let stableStop=null,stallCover=null,horseRig=null,riding=false;
function stableModel(g){
 const beam=0x82462b,oak=0xc3783e,light=0xffdda0,teal=0x26766f;
 box(g,0x986239,0,.075,0,4.96,.15,3.68);
 for(let i=-5;i<=5;i++){
  box(g,i%2?0xd29a57:0xeab467,i*.44,.157,0,.43,.04,3.56);
  box(g,i%2?oak:0xdb8b47,i*.43,1.46,-1.68,.422,2.79,.128)
 }
 for(const s of [-1,1]){
  for(const end of [-1,1]){
   box(g,beam,s*2.23,1.47,end*1.65,.265,2.94,.26);
   box(g,0xa49b88,s*2.23,.28,end*1.65,.36,.56,.36);
   box(g,light,s*2.23,2.57,end*1.65,.35,.16,.33);
   box(g,oak,s*1.92,2.44,end*1.64,.18,1.18,.19,s*.72)
  }
  for(let i=0;i<4;i++)box(g,i%2?oak:0xdb8b47,2.24*s,.307+.26*i,0,.15,.248,3.26);
  box(g,beam,2.24*s,1.3,0,.238,.14,3.36);
  box(g,oak,2.24*s,2.16,0,.176,.152,3.25);
  box(g,teal,s*1.283,3.37,0,2.82,.188,4.12,-s*.368);
  for(let k=-5;k<=5;k++)box(g,0x45968a,s*1.283,3.49,k*.383,2.81,.063,.057,-s*.368);
  for(const z of [-2.06,2.06])box(g,light,s*1.29,3.37,z,2.89,.22,.127,-s*.368);
  box(g,beam,2.53*s,2.862,0,.16,.174,4.04);
  box(g,0xfab731,s*1.86,2.22,1.8,.235,.35,.24);
  for(const y of [2.04,2.4])box(g,beam,s*1.86,y,1.8,.304,.068,.311);
  for(let k=0;k<2;k++){
   box(g,0xefbb4e,s*1.63,.47+.55*k,-.72,.93,.53,1.27);
   for(const dx of [-.23,.23])box(g,0xb77732,s*1.63+dx,.47+.55*k,-.72,.053,.56,1.3)
  }
  box(g,beam,s*1.72,.77,1.645,1.14,.81,.16);
  for(let i=-1;i<=1;i++)box(g,oak,s*1.72+i*.35,.77,1.74,.34,.775,.067);
  box(g,light,s*1.72,.76,1.794,.088,1.16,.06,s*.955);
  box(g,light,s*1.72,1.187,1.68,1.243,.119,.292)
 }
 for(let i=0;i<5;i++)box(g,i%2?0xb86432:oak,0,2.89+i*.202,1.676,4.84-i*.968,.206,.15);
 box(g,beam,0,2.795,1.689,4.66,.248,.252);
 box(g,0x195950,0,3.924,0,.231,.188,4.238);
 // Gold horseshoe above the entry.
 for(let i=0;i<=10;i++){
  const a=-2.27+4.54*i/10;
  box(g,0xffcd4e,Math.sin(a)*.235,3.196-Math.cos(a)*.235,1.836,.142,.101,.083,a)
 }
}
function syncStable(){
 const at=stableSite();
 if(!at)return;
 if(!stableStop){
  const mesh=yardPiece(at);mesh.position.set(0,0,0);stallRoot.add(mesh);
  contact(stallRoot,0,0,7.31,5.69);
  stallCover=hideable(stallRoot,at.x,at.z,5,3.71,3.94);
  stableStop={kind:'stable',r:1.58,h:3.61,placeName:'Stable',model:stallRoot};
  exterior.places.push(stableStop)
 }
 Object.assign(stableStop,{x:at.x,z:stableDoor(at).z,anchor:at});
 Object.assign(stallCover,{x:at.x,z:at.z});
 stallRoot.visible=true;stallRoot.position.set(at.x,0,at.z);
 if(myHorse()&&!horseRig)rideSchool.mount();
 if(horseRig&&!riding)restHorse()
}
function stableLink(){
 const m=myHorse();
 option(m?.name||'stable',m?horseName()+' the horse':'Stable & horses',m?'Care, friendship and races':stableSite()?'Choose a horse at Copper Tools':'Build for 8 wood and 4 stone',stablePanel)
}
function stablePanel(status=''){
 const m=myHorse();
 dialog('Your stable','stable','kit outing');
 if(!stableSite()){
  fieldBanner('stable','Build a stable','A home for your horse');
  note('Gather 8 wood and 4 stone. Tap a blue square in Design, then Save. You can move the stable for free.');
  supplyGrid(stableCost);
  option('build','Choose a spot','Design  ·  Buildings  ·  Stable',()=>designNew('stable'),!canMake(stableCost));
  for(const k of Object.keys(stableCost))if(owned(k)<stableCost[k])option(k,k==='wood'?'Find wood':'Find stone','Walk to a gathering spot',()=>findMaterial(k))
 }else if(m){
  horseCare(m,status)
 }else fieldBanner('stable','Ready for a horse','Stable built');
 if(!m)option('horse',room?.id==='tools'?'Meet the horses':'Visit Copper Tools',horsePrice+' coins per horse  ·  Choose one of three',()=>room?.id==='tools'?horseShop():goTo('tools'));
 if(stableSite())option('build','Move the stable','Choose a blue square in Design',()=>designNew('stable'))
}
function horseShop(){
 if(room?.id!=='tools')return goTo('tools');
 if(myHorse())return stablePanel();
 dialog('Copper Tools','horse','kit outing');
 note('Choose one horse for your stable. Each costs '+horsePrice+' coins. You have '+farm.coins+'.');
 if(!stableSite())option('stable','Build a stable first','8 wood and 4 stone',stablePanel);
 for(const m of mounts)option(m.name,m.name,m.coat+'  ·  Meet this horse',()=>horseSale(m)).classList.add('horseChoice');
 option('can','Shop for equipment','Back to Copper Tools',toolsPanel)
}
function horseSale(m){
 dialog(m.name,m.name,'kit outing');
 fieldBanner(m.name,m.coat,'Copper Tools');
 note('Your stable has room for one horse. All three run at the same speed and can jump over low fences.');
 if(!stableSite())option('stable','Build a stable first','8 wood and 4 stone',stablePanel);
 else if(farm.coins<horsePrice)option('basket','Earn '+(horsePrice-farm.coins)+' more coins','Sell your goods at Harvest Market',()=>goTo('produce'));
 else option('coin','Buy '+m.name+' for '+horsePrice+' coins','You’ll have '+(farm.coins-horsePrice)+' coins left',()=>{
  if(room?.id!=='tools'||!stableSite()||myHorse()||farm.coins<horsePrice)return;
  if(!estate.saveChange(()=>{farm.coins-=horsePrice;farm.horse=m.name;return true})){
   horseSale(m);note(estate.retry());return
  }
  syncStable();
  dialog('Welcome, '+m.name+'!',m.name,'kit outing');
  fieldBanner(m.name,'Ready to ride!','Your new horse');
  note('Use the horse button outside to hop on or off. Your horse rests at the stable while you work.');
  option(m.name,'Go for a ride','Leave the shop together',()=>{closePanel();leaveRoom();toggleRide()});
  option('heart','Choose a name','Give your new horse a nickname',nameHorse);
  option('stable','Meet at the stable','Walk home',()=>goTo('stable'))
 });
 option('horse','See all three horses','Back to the paddock',horseShop)
}

// Local +Z points toward the nose, just like the farmer's forward direction.
function makeHorse(m,parent=world){
 const root=group(parent),chest=group(root),shade=contact(parent,0,0,2.54,2.54);
 const {hide,mane,trim,rug}=m,cream=0xfff2d6,leather=0x643324,brass=0xffbd41,ink=0x281e29;
 const pinto=m.name==='Pepper';
 oval(chest,hide,0,1.118,0,.925,.874,1.9,16);
 oval(chest,hide,0,1.16,-.547,.953,.852,.929,14);
 oval(chest,hide,0,1.17,.54,.85,.858,.915,14);
 if(pinto){
  oval(chest,cream,0,1.15,-.695,.972,.822,.637,14);
  oval(chest,cream,0,1.1,.416,.9,.851,.553,12)
 }
 if(m.dapple){
  // Small irregular spots over the rump, withers and neck.
  for(const s of [-1,1]){
   for(let i=0;i<7;i++){
    const t=(i-3)*.42,sz=.114+.06*((i+1)%3);
    oval(chest,i%3?mane:0xbc794e,s*.428*Math.cos(t),1.16+.38*Math.sin(t),-.609+.115*Math.sin(5.1*i+s),.159,.164,sz,10)
   }
   for(let j=0;j<4;j++)oval(chest,mane,s*.382,1.012+j*.118,.57+.1*Math.sin(j*3.88+s),.156,.129,.174)
  }
  oval(chest,mane,.178,1.279,-.928,.183,.184,.178);
  oval(chest,0xac633b,-.142,1.083,-.962,.221,.205,.133)
 }
 // Blanket, cantle, saddle horn and stirrups.
 oval(chest,rug,0,1.381,-.088,1.008,.374,1.016,14);
 oval(chest,leather,0,1.541,-.085,.813,.229,.752,12);
 oval(chest,0x994d29,0,1.62,-.36,.742,.244,.234);
 tube(chest,leather,0,1.658,.246,.063,.075,.2);
 oval(chest,0xb3693c,0,1.766,.246,.161,.084,.13);
 for(const s of [-1,1]){
  const x=.45*s;
  box(chest,rug,x,1.274,-.066,.112,.461,.875);
  box(chest,brass,x,1.08,-.066,.126,.046,.868);
  box(chest,leather,x*1.122,1.36,.118,.069,.327,.084);
  ring(chest,brass,x*1.126,1.19,.118,.094,.019).rotation.y=pi/2
 }
 bake(chest);
 const neck=group(chest,0,1.27,.552);
 rod(neck,hide,[0,0,0],[0,.803,.381],.37,12,.225);
 oval(neck,hide,0,.21,.096,.69,.796,.762,12);
 for(let j=0;j<6;j++)oval(neck,mane,0,.27+.128*j,-.242+.079*j,.26,.355,.265).rotation.x=.42;
 oval(neck,hide,0,.855,.52,.581,.61,.714,14);
 rod(neck,hide,[0,.91,.66],[0,.6,1.033],.264,12,.193);
 oval(neck,trim,0,.598,1.024,.491,.382,.393,12);
 oval(neck,cream,0,.934,.884,.124,.121,.523).rotation.x=.72;
 oval(neck,mane,-.061,1.095,.589,.404,.204,.39).rotation.z=.236;
 for(const s of [-1,1]){
  oval(neck,hide,.172*s,1.205,.404,.152,.412,.177).rotation.z=-s*.23;
  oval(neck,trim,.18*s,1.235,.458,.091,.259,.082).rotation.z=-s*.23;
  oval(neck,ink,s*.251,.93,.698,.091,.153,.138);
  oval(neck,0xffffff,s*.285,.96,.727,.038);
  oval(neck,leather,s*.134,.643,1.164,.065,.073,.076);
  rod(neck,leather,[s*.222,.58,1.013],[s*.265,1.069,.386],.032);
  rod(neck,leather,[s*.222,.601,1.023],[0,.834,1.049],.029);
  ring(neck,brass,s*.236,.603,1,.061,.015).rotation.y=pi/2;
  rod(neck,leather,[s*.239,.579,1.018],[s*.33,.298,.407],.019);
  rod(neck,leather,[s*.33,.298,.407],[s*.306,.685,-.135],.022)
 }
 bake(neck);
 const tail=group(chest,0,1.364,-.89);
 oval(tail,mane,0,-.161,-.162,.234,.557,.276).rotation.x=.62;
 oval(tail,mane,0,-.571,-.307,.304,.762,.308).rotation.x=.14;
 oval(tail,mane,.034,-.821,-.346,.265,.473,.25).rotation.z=.235;
 bake(tail);
 const legs=[];
 for(const front of [-1,1])for(const side of [-1,1]){
  const leg=group(root,.251*side,1.098,.584*front);
  oval(leg,hide,0,-.133,0,.363,front<0?.684:.557,front<0?.497:.396);
  rod(leg,hide,[0,-.147,0],[0,-.501,.013],.146,10,.088);
  oval(leg,hide,0,-.488,0,.207,.21,.214);bake(leg);
  const shin=group(leg,0,-.498,0);
  rod(shin,hide,[0,0,0],[0,-.424,0],.088,9,.072);
  tube(shin,cream,0,-.358,0,.079,.106,front===side?.29:.213,10);
  oval(shin,cream,0,-.453,0,.209,.18,.207);
  tube(shin,ink,0,-.532,.033,.104,.139,.14,10);
  bake(shin);legs.push({leg,shin,front,side})
 }
 return {root,shade,chest,neck,legs,tail,phase:0}
}
function restHorse(){
 const {root,shade}=horseRig,at=stableSite();
 root.visible=shade.visible=true;
 root.position.set(at.x,.18,at.z+.13);root.rotation.y=-.13;
 shade.position.set(at.x,.198,at.z+.13)
}
function rideButton(){
 const m=myHorse();
 rideKey.hidden=!m||!!room;
 if(!m)return;
 const label=riding?'Hop off':'Ride';
 rideKey.innerHTML=icon(m.name)+'<span>'+label+'</span>';
 rideKey.setAttribute('aria-pressed',String(riding));
 rideKey.setAttribute('aria-label',label+' '+rideSchool.rideName());rideKey.title=label+' '+rideSchool.rideName()+' (H)'
}
function dismount(){
 cycleClub.park();
 if(!riding)return;
 riding=false;restHorse();footShade.visible=true;rideButton()
}
function toggleRide(){
 if(greenroads.driving)greenroads.onFoot();
 if(!horseRig||room||doorMotion||panel.open||studio||classic.active)return;
 if(lift||rise)return tell('Wait until you land.',farm.horse);
 if(work||fetchGame)return tell('Finish your activity before riding.',farm.horse);
 if(riding){dismount();tell(rideSchool.rideName()+' is resting at the stable.','stable')}
 else{
  cycleClub.park();riding=true;helpUntil=0;rideButton();
  tell('Riding '+rideSchool.rideName()+'  ·  Tap the boot to gallop',farm.horse)
 }
}
rideKey.onclick=toggleRide;
function horseMotion(dt,pose,fast){
 if(!horseRig)return;
 if(work&&riding)dismount();
 const h=horseRig;
 h.root.visible=h.shade.visible=!room&&(riding||dist(pos,stableStop)<45);
 footShade.visible=!riding;
 if(!h.root.visible)return;
 const air=riding?pose.air:0,pace=riding?clamp(moveSpeed/4,0,1)*(1-air):0;
 const bob=animateMount(h,dt,clock,pace,air,fast,riding);
 if(!riding)return;
 h.root.position.copy(pos);h.root.rotation.y=heading;
 h.shade.position.copy(footShade.position);
 pose.riding=true;pose.saddleY=1.72+bob;pose.saddleLean=.08+pace*(fast?.227:.106)+.31*air
}
function animateMount(h,dt,clock,pace,air,fast,mounted){
 h.phase+=dt*(fast?16:12)*pace;
 const bob=(.038-.051*Math.cos(2*h.phase))*pace+.009*Math.sin(clock*3);
 h.chest.position.y=bob;
 h.chest.rotation.x=.024*pace*Math.sin(h.phase)-air*.108;
 h.neck.rotation.x=.058*Math.sin(h.phase*2)*pace+.048*Math.sin(clock*2.4)+(mounted?0:.175*(1+Math.sin(clock*1.56)));
 h.neck.rotation.y=.095*Math.sin(clock*1.98)*(1-pace);
 h.tail.rotation.z=.246*Math.sin(clock*3.63);
 h.tail.rotation.x=pace*.446+.125*Math.sin(clock*3.14);
 for(const {leg,shin,side,front} of h.legs){
  const a=h.phase+(fast?front*1.37+side*.41:side*front<0?pi:0);
  const swing=Math.sin(a)*pace,fold=Math.max(0,Math.cos(a))*pace;
  leg.rotation.x=-(fast?.67:.52)*swing-.31*fold*front-air*(front>0?.91:-.43);
  shin.rotation.x=front*(fold*.82+air*(front>0?1.36:.65))
 }
 return bob
}
