'use strict';
// Each harvest has a stable save ID. A standing trunk or ore bed remains solid
// through regrowth, so saved farmers never wake up inside a new tree.
function drawResource(parent,k,index,x,z,level){
 const wood=k==='wood',vein=level!=null,hard=wood||k==='rock'||vein;
 const base=group(parent,x,vein?0:uplands.height(x,z),z),model=group(base),foot=group(base);
 const s=spot('gather',x,z+(wood?1.19:hard?1.438:.77),hard?1.16:1.34,wood?1.92:hard?1.1:.68,index);
 Object.assign(s,{key:k+index,mat:k,model,anchor:{x,z},root:base});
 if(vein){s.level=level;s.key=veinKey(level,index)}
 else gathered.push(s);
 if(hard)block(x,z,wood?.58:1.18,wood?.58:1.08);
 if(!wood){
  const pad=contact(base,0,0,1.94,1.61,.081);
  if(!vein)uplands.align(pad,x,z)
 }
 if(wood){
  tube(model,0x945535,0,1.241,0,.136,.297,2.482,9);
  const crown=group(model,0,.58,0);crown.scale.set(.76,1,.76);
  for(let a of [-1,1]){
   rod(crown,timber,[0,1.24,0],[.682*a,2.13,0],.132,7,.09);
   gem(crown,a>0?0x66a747:0x42934b,.55*a,2.55,0,1.98,2.06,1.86,1)
  }
  for(let i=0;i<3;i++){
   const color=[0x327b46,0x469c48,0x86bf43][i];
   tube(crown,color,0,2.38+i*.816,0,.08,1.419-i*.275,2.19,9);
   for(let j=0;j<6;j++)tube(crown,color,.76*Math.sin(j*pi/3),2.03+i*.735,.76*Math.cos(j*pi/3),.04,.56-.071*i,1.21,6)
  }
  tube(model,0xffb936,0,.984,0,.265,.277,.139,10);
  box(model,cream,0,.984,.257,.214,.206,.049,pi/4);
  s.cover=hideable(base,x,z,2,1.83,5.16);s.pine=true
 }else if(vein){
  gem(foot,0x605774,0,.015,0,1.58,.484,1.446,1);
  for(let j=0;j<5;j++)gem(foot,0x837387,Math.sin(j*1.34)*.48,.177,Math.cos(j*1.34)*.418,.318,.224,.317);
  shape(model,seamGeometry(k),solid,0,0,0)
 }else if(hard){
  gem(foot,0x717c8d,0,.015,0,1.58,.484,1.446,1);
  gem(model,0x8996a4,0,.498,0,1.48,1.34,1.286,1);
  for(let a of [-1,1])gem(model,0x8294a1,a*.485,.309,.19,.853,.811,.808,1);
  const color=0xe5e3ce;
  for(let j=-1;j<=1;j++){
   const cluster=group(model,j*.298,.83-.12*Math.abs(j),.307);
   cluster.rotation.z=-.44*j;
   const h=.14;
   tube(cluster,color,0,.012,0,.143,.17,h,5);
   tube(cluster,color,0,h*.5+.116,0,.001,.144,.229,5);
   gem(cluster,white,.023,h*.484,.132,.097,.143,.058)
  }
 }else{
  for(let i=0;i<5;i++)tuft(foot,.432*Math.sin(i*2.51),.016,.412*Math.cos(i*2.51),.39);
  for(let j=-1;j<=1;j++){
   const stem=group(model,j*.343,0,.174*Math.cos(j*3));
   stem.rotation.z=-j*.19;
   if(k==='flower'){
    for(let i=0;i<2;i++)daisy(stem,i*.165,.74+.17*Math.cos(j*3+i),i*.175,.298,!i?0xff7792:0xffdb67);
    rod(stem,0x3c874f,[0,0,0],[0,.81,0],.036)
   }else if(k==='mushroom'){
    const h=.46-.19*Math.abs(j);
    tube(stem,0xffedc1,0,h/2,0,.082,.12,h,7);
    oval(stem,0xfa7848,0,h,0,.501,.372,.463,9);
    for(let i=0;i<3;i++)oval(stem,cream,.108*Math.sin(i*2),h+.131,.116*Math.cos(i*2),.085)
   }else{
    gem(stem,0x398b50,0,.38,0,.897,.85,.795,1);
    for(let i=0;i<6;i++)oval(stem,i%2?0x6651c5:0x9858cc,.17*Math.sin(i*2),.569+.196*Math.cos(i*2),.299,.186,.198,.192,7)
   }
  }
 }
 bake(foot,!vein);if(!vein)bake(model,true,wood?groves.paint(4):solid);
 if(wood)prepareTimber(s);
 model.visible=!picked(s);
 return s
}
function refreshGather(){
 for(const s of [...gathered,...shaft]){
  if(s.timber){refreshTimber(s);continue}
  if(!picked(s))delete craft.taken[s.key];
  s.model.visible=!picked(s);s.model.rotation.set(0,0,0);s.model.scale.setScalar(1)
 }
 renderer.shadowMap.needsUpdate=true
}
function fieldTool(parent,k,tier){
 const t=group(parent),c=!tier&&k!=='hammer'?0xb5793f:metals[tier];
 tube(t,timber,0,.22,0,.052,.065,.903,9);
 tube(t,0xfbbd46,0,-.213,0,.07,.072,.081,9);
 tube(t,0x227975,0,.123,0,.058,.062,.1,9);
 if(k==='hammer'){
  box(t,0x495467,0,.62,.016,.261,.248,.54);box(t,c,0,.62,.308,.283,.254,.1)
 }else if(k==='axe'){
  box(t,c,0,.632,.062,.159,.221,.382);
  box(t,c,0,.633,.266,.14,.312,.209);
  box(t,white,0,.637,.381,.104,.362,.054);
  box(t,0xe7ac57,0,.631,.008,.182,.088,.135);
  for(const a of [-1,1])oval(t,ink,a*.096,.648,.057,.024,.052,.052)
 }else{
  box(t,c,0,.66,0,.21,.196,.325);
  for(const a of [-1,1]){
   rod(t,c,[0,.663,.102*a],[0,.621,a*.347],.099,7,.069);
   rod(t,white,[0,.621,.347*a],[0,.485,.526*a],.071,7,.012)
  }
  tube(t,honey,0,.546,0,.084,.064,.079,8)
 }
 for(let j=0;j<4;j++)tube(t,j%2?0x20695d:0x43a28e,0,-.135+j*.056,0,.071,.072,.044,9);
 if(heirlooms.has(k)){
  for(const s of [-1,1])gem(t,0xffdc42,s*.21,.67,0,.115,.384,.132);
  ring(t,0xffd523,0,-.34,0,.142,.031)
 }
 if(tier===5)for(let j=0;j<3;j++)gem(t,0x5efbff,.12,.59+.082*j,.21-j*.14,.068,.125,.089);
 if(tier>=4){
  const accent=tier===4?0x1581be:0x9c47bf;
  for(let j=0;j<3;j++)tube(t,j===1?accent:0xffdc67,0,.385+j*.053,0,.082,.085,.047,8);
  for(const side of [-1,1]){
   gem(t,0xffe68c,side*.106,.667,.024,.082,.214,.215);
   gem(t,accent,side*.139,.667,.024,.07,.139,.147)
  }
  gem(t,c,0,-.308,0,.191,.159,.192)
 }
 return bake(t,false)
}
function startGather(s){
 if(s.level!=null&&(room?.id!=='mine'||s.level!==mining.level))return;
 if(picked(s))return s.timber?inspectTimber(s):undefined;
 if(adventures.pending(s.mat))return adventures.needTool(resources[s.mat][2]);
 if(needsPick(s.mat))return showResource(s.mat);
 const tool=resources[s.mat][2],tier=tool?craft[tool]:0;
 perform(s,'gather');active=s;
 const swings=tool?Math.max(1,3-tier):1;
 Object.assign(work,{tool,tier,swings,restSize:s.model.scale.x,restTurn:s.model.rotation.y,bonus:0,attempt:-1,beat:0,phase:0});
 heading=Math.atan2(s.anchor.x-pos.x,s.anchor.z-pos.z);
 hero.root.rotation.y=heading;
 if(!room&&tool&&!quietMotion.matches)autoYaw=heading-pi-1.501
}
function greenZone(w){
 const extra=w.tier>=5?.119:w.tier>=4?.063:0;
 return w.phase>=.34-extra&&w.phase<=.72+extra
}
function bonusStrike(){
 const w=work;
 if(w?.type!=='gather'||!w.tool||w.attempt===w.beat||w.bonus)return;
 w.attempt=w.beat;
 w.bonus=Number(greenZone(w));
 if(w.bonus)celebrate(w.s.anchor,1.56,'star')
}
let movingResource;
function settleResource(current){
 if(movingResource&&movingResource!==current){
  const {s,restTurn,restSize}=movingResource;
  s.model.rotation.set(0,restTurn,0);
  s.model.scale.setScalar(restSize)
 }
 movingResource=current
}
const strikeMeter=$('#strikeMeter');
function gatherMotion(w,u,pose){
 const {s,tool,tier,swings}=w;
 if(tool){
  const beat=w.beat=Math.min(swings-1,Math.floor(u*swings));
  const phase=w.phase=u*swings-beat;
  strikePose(w,beat,phase,u,pose);
  strikeMeter.hidden=false;
  const good=greenZone(w);
  strikeMeter.dataset.tier=tier;
  strikeMeter.className=w.bonus?'bonus':w.attempt===beat?'tried':good?'hit':'';
  strikeMeter.style.setProperty('--phase',(phase*100)+'%');
  strikeMeter.firstChild.textContent=w.bonus?'Great timing!  +1':(beat+1)+' / '+swings+(w.attempt===beat?'   ·   Keep swinging!':good?'   ·   Strike now!':'   ·   Strike in green');
 }else{
  pose.kneel=span(u,0,.277,.58,.948);pose.pick=span(u,.468,.66,.84,1)
 }
 if(u<1||picked(s))return;
 const k=s.mat,n=Number(!!tool&&heirlooms.has(tool))+(minerals[k]?.price?1+w.bonus+Number(tier>=4&&(!minerals[k].gem||tier>=5)):tool?(k==='wood'?3:2)+tier+w.bonus:2);
 settleResource(null);
 active=null;strikeMeter.hidden=true;
 let extra='',next='';
 estate.saveChange(()=>{
  craft.bag[k]=owned(k)+n;
  if(s.orchardIndex!=null)extra=cutOrchard(s.orchardIndex);
  else craft.taken[s.key]=farm.day+(s.timber?timberNights:k==='rock'?2:1);
  extra+=skillTree.gather(s,tool);
  if(s.level!=null)next=mineProgress(s)
 });
 if(!canSave)return tell(estate.retry(),'bag');
 if(s.orchardIndex!=null)refreshOrchard();
 else if(s.timber)refreshTimber(s);
 else s.model.visible=false;
 renderer.shadowMap.needsUpdate=true;
 if(!next)next=chapter()>=6&&!craft.built&&canMake(workshopCost)?'  ·  Workshop ready to build!':'  ·  '+owned(k)+' in bag';
 tell('+'+n+' '+resources[k][0].toLowerCase()+extra+next,k);
 if(k==='wood')daylight.carry('logs',4);
 celebrate(s.anchor,1.1,k)
}
function gatherTarget(list=places){
 return list.filter(s=>s.kind==='gather'&&!picked(s)&&!needsPick(s.mat)).sort((a,b)=>dist(pos,a)-dist(pos,b))[0]
}
function gatherGoal(){
 if(work?.type==='gather'&&work.tool)return [work.tool,'Strike',work.s];
 if(room?.id==='workshop')return ['build','Craft at the bench',benchSpot];
 if(room?.id==='mine'){
  const s=gatherTarget(),liftSpot=places.find(s=>s.kind==='mineLift');
  if(nextFloorReady(mining.level+1))return ['mineLift','Go deeper',liftSpot];
  return s?[s.mat,'Mine '+resources[s.mat][0].toLowerCase(),s]:['mineLift','Mine lift',liftSpot]
 }
 if(inWilds()&&!room){
  if(!craft.built&&canMake(workshopCost))return ['workshop','Build workshop',buildLot];
  const s=gatherTarget();
  if(s&&dist(pos,s)<12)return [s.mat,resources[s.mat][0],s]
 }
}
function gatherOffer(s){
 if(s.kind==='furnace')return ['furnace','Smelt'];
 if(s.kind==='mineLift')return ['mineLift','Lift'];
 if(s.kind==='gather'){
  if(needsPick(s.mat))return ['mineLock','Check'];
  if(s.level!=null)return [resources[s.mat][2]||s.mat,'Mine'];
  const tool=resources[s.mat][2];
  if(tool&&!adventures.has(tool))return [tool,'Buy tool'];
  return [tool||s.mat,tool?tool==='axe'?'Chop':'Mine':'Pick']
 }
 return {site:['build','Build'],woods:['wood','Woods'],workshop:['workshop','Enter'],mine:['mine','Enter'],benchSpot:['build','Craft']}[s.kind]
}
function tapGather(x,y){
 let target=null,closest=Infinity;
 const ray=new T.Raycaster();
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);
 for(const s of places){
   if(s.kind!=='gather'||!growing.allowed(s)||(picked(s)&&!s.timber)||!s.root.visible||dist(pos,s)>(easyTap.on?19:12)||s.cover?.fade>.36||(!room&&pinObscured(s)))continue;
  const {x:u,z:v}=s.anchor;
  const distant=dist(pos,s)>12;
  if(s.timber){
   // Use the actual crown or trunk, not the empty space in its bounding box.
   const part=s.model.visible?s.model:s.sprout.visible?s.sprout:s.stump;
   const hit=ray.intersectObject(part.children[0],false)[0];
   if(hit&&hit.distance<closest){target=s;closest=hit.distance}
   if(hit)continue
  }
  const floor=s.root.position.y;
  const a=project(u,s.h+.176+floor,v),b=project(u,.04+floor,v);
  const d=Math.hypot(camera.position.x-u,camera.position.z-v,camera.position.y-floor-s.h*.5);
  if(distant&&s.timber)continue;
  const width=distant?19:Math.max(easyTap.on?28:0,s.timber?19:Math.max(22,Math.abs(b.y-a.y)*.45));
  if(d<closest&&a.visible&&Math.abs(x-a.x)<width&&y>=a.y-(easyTap.on?19:12)&&y<=b.y+(easyTap.on?17:9)){
   target=s;closest=d
  }
 }
 if(!target)return false;
 if(target.timber&&picked(target))inspectTimber(target);else travel(target,true);
 return true
}
