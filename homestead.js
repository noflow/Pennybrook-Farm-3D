'use strict';
const millSite={x:farmX+.86,z:-20.3};
const sites={home:homeSite,barn:barnSite,mill:millSite};
const structures={},buildNames={home:'Farmhouse',barn:'Barn',mill:'Windmill'};
const plotLimits={left:-30.5,right:5.5,top:-23.5,bottom:18.5};
const initialSites=JSON.parse(JSON.stringify(sites));
farm.houseTier??=1;
farm.barnTier??=farm.barnWing?2:1;
farm.yard??={sites:JSON.parse(JSON.stringify(sites)),items:[]};
for(const key of Object.keys(sites)){
 const at=farm.yard.sites[key];
 if(at&&Number.isFinite(at.x)&&Number.isFinite(at.z))Object.assign(sites[key],at)
}
// Keep lighting, animations, door targets, shadows and collision geometry on the same anchor.
function trackBuild(key,create){
 const start=scene.children.length,b=blockers.length,c=occluders.length,p=places.length;
 create();
 const parts=structures[key]??={nodes:[],data:[],tiers:[]};
 parts.nodes.push(...scene.children.slice(start));
 const records=[...blockers.slice(b),...occluders.slice(c),...places.slice(p)];
 for(const record of records)record.building=key;
 parts.data.push(...records)
}
function glowAtSite(key,dx,y,dz,w,h){
 const {x,z}=sites[key];
 const light=lightSprite(scene,x+dx,y,z+dz,w,h,0xffaa41);
 structures[key].nodes.push(light);windows.push(light)
}
function positionBuildings(layout,commit){
 for(const [key,build] of Object.entries(structures)){
  const to=layout[key],from=sites[key],dx=to.x-from.x,dz=to.z-from.z;
  for(const node of build.nodes){
   const v=node.position,base=node.userData.yardOrigin??={x:v.x-from.x,z:v.z-from.z};
   v.x=to.x+base.x;v.z=to.z+base.z
  }
  if(!commit)continue;
  for(const r of build.data){r.x+=dx;r.z+=dz}
  Object.assign(from,to)
 }
 renderer.shadowMap.needsUpdate=true
}
function prepareUpgrades(){
 function tier(key,n,make){
  const site=sites[key],g=group(scene,site.x,0,site.z);
  make(g);exteriorPaint.bakePart(key,g,true,n);
  structures[key].nodes.push(g);structures[key].tiers.push({n,g});
  const main=structures[key].nodes.find(node=>occluders.some(o=>o.o===node));
  g.userData.host=main
 }
 tier('home',2,p=>{
  for(let s of [-1,1]){
   const g=group(p,s*2.057,0,3.212);
   box(g,0xbf6335,0,.43,0,1.41,.54,.54);
   for(let j=-3;j<=3;j++)box(g,honey,j*.197,.46,.289,.175,.546,.067);
   for(let y of [.252,.666])box(g,timber,0,y,.326,1.51,.065,.068);
   for(let j=-2;j<=2;j++){tuft(g,j*.243,.71,0,.52);daisy(g,j*.245,1.07+.07*Math.cos(j*3),.151,.17,j%2?0xff6183:0xffd12f)}
   box(p,cream,2.954*s,1.336,3.292,.127,2.58,.13);
   box(p,timber,s*2.09,2.61,2.87,1.79,.136,.786);
   for(let j=0;j<9;j++)box(p,j%2?cream:0x198577,s*(1.271+j*.196),2.67,2.936,.196,.159,.945).rotation.x=.23
  }
 });
 tier('home',3,p=>{
  for(const s of [-1,1]){
   const dormer=group(p,s*1.976,3.478,1.354);
   box(dormer,0xf8c476,0,.163,0,1.22,1.171,1.434);
   windowBox(dormer,0,.155,.757,.76,.814,false);
   roof(dormer,1.565,1.79,.659,1.283);
   box(dormer,cream,0,-.324,.712,1.195,.125,.316)
  }
  for(let k=-5;k<=5;k++){
   const y=3.22+.12*Math.abs(k);
   rod(p,timber,[k*.258,y,2.674],[(k+1)*.258,3.22+.12*Math.abs(k+1),2.674],.017);
   tube(p,k%2?0xf56139:0xfbc239,k*.258+.117,y-.099,2.675,.107,.003,.207,4)
  }
 });
 tier('barn',2,p=>{
  const a=group(p,3.682,0,.354);
  box(a,barnRed,0,1.265,0,2.167,2.51,2.364);
  box(a,0x425b6f,0,2.73,0,2.5,.29,2.757,-.236);
  for(let k of [-1,1])box(a,cream,k*.977,1.239,1.154,.185,2.53,.237);
  windowBox(a,0,1.534,1.174,.847,.822,false);
  box(a,cream,0,.156,1.186,2.136,.196,.157)
 });
 tier('barn',3,p=>{
  for(const s of [-1,1]){
   const g=group(p,2.43*s,0,2.656);
   for(const k of [-1,1])box(g,cream,k*.992,1.55,.638,.146,3.1,.152);
   box(g,timber,0,2.91,.652,2.21,.21,.185);
   box(g,0x27687b,0,3.118,.187,2.41,.17,1.42).rotation.x=.161;
   box(g,cream,0,3.023,.91,2.41,.134,.107);
   lantern(g,0,2.44,.67);
   for(let i=-2;i<=2;i++)tube(g,i%2?0xffb732:0x39afaa,.351*i,2.681,.784,.135,.01,.255,4)
  }
  tube(p,0xffc546,3.03,6.655,-1.81,.048,.067,1.36);
  box(p,0x22bcb5,3.432,7.093,-1.81,.844,.492,.066);
  oval(p,cream,3.428,7.086,-1.762,.212)
 });
 syncUpgrades()
}
function syncUpgrades(){
 for(const key of ['home','barn']){
  const build=structures[key],tier=key==='home'?farm.houseTier:farm.barnTier;
  for(const part of build.tiers)part.g.visible=part.n<=tier
 }
 const barn=structures.barn;
 if(farm.barnTier>=2&&!barn.wing){
  const wing=barn.wing={building:'barn',x:barnSite.x+3.682,z:barnSite.z+.354,w:1.0835,d:1.182};
  barn.data.push(wing);exterior.blockers.push(wing)
 }
}
function showUpgrades(){
 for(const key of ['home','barn']){
  const tier=key==='home'?farm.houseTier:farm.barnTier;
  for(const {n,g} of structures[key].tiers)g.visible=n<=tier&&g.userData.host.visible
 }
}
const improvements={
 home:[
  ['Garden porch',85,3,'A patio with visiting birds and a seasonal seed every morning.'],
  ['Loft cottage',195,8,'A balcony with a telescope, three seasonal seeds and a full can each morning.']
 ],
 barn:[
  ['Barn wing',135,3,'Room for 10 animals and one extra item per chore.'],
  ['Grand barn',230,9,'Room for 15 animals. Feeders fill each morning.']
 ]
};
function morningPerks(){
 if(farm.houseTier>1)farm.stock[seasonCrop()]+=farm.houseTier===3?3:1;
 if(farm.houseTier===3)farm.water=capacity();
 if(farm.barnTier===3)farm.feed=farm.day
}
function upgradeOptions(){
 stableLink();
 for(const key of ['home','barn']){
  const prop=key==='home'?'houseTier':'barnTier',tier=farm[prop],upgrade=improvements[key][tier-1];
  const title=buildNames[key]+'  ·  Lv '+tier;
  if(!upgrade){note(title+'  ·  Fully upgraded! '+improvements[key][1][3]);continue}
  const [name,price,day,benefit]=upgrade,wait=farm.day<day;
  option(key,title+' → '+name,(wait?'Day '+day+'  ·  ':'')+price+' coins  ·  '+benefit,()=>{
   if(farm[prop]!==tier||farm.day<day||farm.coins<price)return;
   const ok=estate.saveChange(()=>{
    farm.coins-=price;farm[prop]++;
    farm.barnWing=farm.barnTier>=2;
    if(key==='barn'&&farm.barnTier===3){farm.feed=farm.day;estate.milk()}
    return true
   });
   if(!ok)return note(estate.retry());
   syncUpgrades();gardenShade();
   if(!room&&!canWalk(pos.x,pos.z)){warp(barnSite.x,barnSite.z+3.8,0,pi);saveFarm()}
   dialog(name+' built!',key);
   note(benefit);note(farm.coins+' coins left.');
   if(key==='home')option('home','Visit the '+(tier===1?'patio':'balcony'),'Walk upstairs or outside',()=>familyHome.move(tier===1?'patio':'balcony'));
   option(key,'Visit the '+(key==='home'?'farmhouse':'barn'),'Walk to the new entrance',()=>goTo(key));
   option('build','Farm projects','',projectPanel)
  },wait||farm.coins<price)
 }
}
// All yard props reuse the same silhouettes in the editor, on the trail, and in play.
function makeOrnament(root,type,x,z,scale=1,angle=0){
 const p=group(root,x,0,z);p.rotation.y=angle;p.scale.setScalar(scale);
 if(['gardenGate','posies','parasol'].includes(type))homeDays.ornament(p,type);
 else if(westDecor.includes(type))woodlandOrnament(p,type);
 else if(craftPieces.includes(type))madeOrnament(p,type);
 else if(type==='bench'){
  for(let side of [-1,1]){
   for(let a of [-1,1])box(p,0x2a665d,side*.524,.26,a*.22,.101,.539,.116);
   box(p,0x2a665d,side*.524,.75,-.244,.092,.705,.098)
  }
  for(let j=-1;j<=1;j++)box(p,honey,0,.531,.178*j,1.439,.089,.16);
  for(let y of [.788,1.016])box(p,0xe69b50,0,y,-.247,1.436,.176,.082)
 }else if(type==='lamp'){
  tube(p,0x286255,0,.821,0,.053,.094,1.659,8);tube(p,0x255454,0,.177,0,.162,.208,.353,8);
  for(let y of [.364,1.57])tube(p,0xffc253,0,y,0,.108,.113,.076,8);
  box(p,0xffdf79,0,1.901,0,.374,.569,.358);
  for(let s of [-1,1])for(let k of [-1,1])box(p,0x235354,s*.192,1.867,k*.192,.048,.6,.048);
  box(p,0x235354,0,1.594,0,.519,.087,.519);
  tube(p,0x215855,0,2.29,0,.066,.431,.293,4).rotation.y=pi/4;
  oval(p,0xffbd35,0,2.472,0,.146)
 }else if(type==='sunflower'){
  rod(p,0x458438,[0,0,0],[0,1.16,0],.042,6);
  for(let s of [-1,1])gem(p,0x61aa4b,s*.15,.56+s*.14,0,.389,.146,.167).rotation.z=.62*s;
  daisy(p,0,1.167,0,.394,0xffc432);oval(p,0x995732,0,1.194,.141,.355,.336,.153,8)
 }else if(type==='pot')pot(p,0,0,0,1.24);
 else if(type==='tent'){
  for(const a of [-1,1]){
   box(p,a===1?0xf39548:0xe87c38,.346*a,.606,0,.108,1.424,1.383,.544*a);
   rod(p,timber,[a*.82,0,.731],[-a*.084,1.392,.731],.037,6);
   box(p,cream,.562*a,.237,0,.116,.148,1.416,.544*a)
  }
  const cloth=geometry([-.663,0,.617,.663,0,.617,0,1.189,.617],[0,1,2]);
  shape(p,cloth,0x61352b,0,0,0);
  box(p,cream,0,.043,.153,1.264,.073,1.33);
  tube(p,0xffd75c,0,1.235,0,.043,.043,1.562).rotation.x=pi/2
 }else if(type==='bee'){
  for(let s of [-1,1])box(p,timber,.267*s,.167,0,.114,.352,.484);
  box(p,0x8d4f26,0,.367,0,.906,.14,.805);
  for(let i=0;i<5;i++)box(p,i%2?0xfcb530:0xffd652,0,.513+.168*i,0,.788,.165,.679);
  box(p,0x73401d,0,.546,.34,.42,.112,.081);box(p,cream,0,1.267,0,.938,.133,.839);
  tube(p,0x32786d,0,1.46,0,.079,.72,.316,4).rotation.y=pi/4;
  daisy(p,0,.946,.361,.157,white)
 }else if(type==='pool'){
  tube(p,0x948778,0,.133,0,.799,.746,.269,16);
  tube(p,0x49cdef,0,.281,0,.732,.7,.052,16);
  for(let j=0;j<12;j++)gem(p,0xc8bca1,.749*Math.sin(j*pi/6),.267,.749*Math.cos(j*pi/6),.35,.269,.358,1);
  tube(p,cream,0,.467,0,.124,.191,.391);
  tube(p,0x57ddeb,0,.699,0,.37,.127,.172,12);
  oval(p,0xa6f5ff,0,.857,0,.164,.298,.164)
 }else if(type==='fence'||type==='rail'){
  const c=type==='fence'?cream:0xb67137;
  for(let a of [-1,1]){
   box(p,c,.5*a,.491,0,.129,.957,.131);
   tube(p,c,.5*a,1.014,0,.02,.118,.127,4).rotation.y=pi/4
  }
  for(let h of [.348,.764])box(p,c,0,h,0,1,.128,.075);
  if(type==='rail')box(p,honey,0,.557,0,1.047,.073,.073,.412)
 }else if(type==='stone'){
  for(let k of [-1,1])for(let j of [-1,1])box(p,j===k?0xc6b29d:0xddcfb3,.25*j,.047,.25*k,.461,.081,.461)
 }else if(type==='brick'){
  for(let i=-1;i<=1;i++)for(let j=0;j<2;j++)box(p,(i+j)%2?0xb96445:0xd4875c,j*.5-.25,.045,i*.33,.471,.082,.309)
 }else if(type==='plank'){
  for(let j=-2;j<=2;j++)box(p,j%2?honey:0xe5b16f,0,.055,j*.196,.986,.078,.175)
 }else if(type==='dirt'){
  box(p,0xe5b77e,0,.03,0,1.001,.044,1.001);
  for(let j=0;j<4;j++)oval(p,0xd39963,.39-j*.254,.062,.323*Math.sin(j*5),.112,.018,.062)
 }
 return p
}

