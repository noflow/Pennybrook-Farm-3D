'use strict';
// The new loop joins the original valley on both sides of the campsite.
const westLimit=-106.5;
const westDecor=['lilyBowl','glowCap','windFlower'];
const trailIcons=['frog','tent','bee','fish','glowCap','windFlower'];
const trailViews=[[-21,-35.4,2.1],[-46.36,-4.3,2.41],[-19,28.65,2.41],[-68,-20.8,1.46],[-83,-5.6,3.84],[-65,22.4,3.38]];
landmarks.push(
 {title:'Lily Lake',x:-68,z:-18.8,view:0,prize:'Lily bowl',hint:'Cast from the woodland pier',story:'A pair of ducks paddles among the lilies. You can fish here with the same rod and daily catches as Willow Bend.'},
 {title:'Firefly Grove',x:-83,z:-2.1,view:0,prize:'Glowcap',hint:'Giant mushrooms and evening lights',story:'The mushrooms glow at dusk. Look between them for fireflies and listen for soft wingbeats.'},
 {title:'Sunpetal Glen',x:-65,z:18.6,view:pi,prize:'Pinwheel',hint:'Visit the seed library',story:'Travellers leave seeds in the little red cupboard. Check each day for a crop you can grow this season.'}
);
awards.push(...westDecor);sections.Decor.push(...westDecor);
westDecor.forEach((k,i)=>itemNames[k]=landmarks[i+3].prize);
Object.assign(art,{
 lilyBowl:'<path fill="#5da5ae" d="M3 18h26q-2 12-13 12T3 18Z"/><ellipse fill="#7ae0ee" cx="16" cy="18" rx="13" ry="5"/><path fill="#78bc3f" d="M5 18q3-7 11-1 10-6 11 1-10 5-22 0Z"/><path fill="#ff9fc0" d="M16 18Q7 18 6 7l6 4 4-8 4 8 6-4q-2 11-10 11Z"/>',
 glowCap:'<path fill="#ffedc2" d="M12 16 9 28q6 4 14 0l-3-12Z"/><path fill="#a471dc" d="M2 17q1-14 14-14t14 14q-10 7-28 0Z"/><path stroke="#fff68a" stroke-width="4" d="M9 13h1m5-5h1m6 5h1"/>',
 windFlower:'<path stroke-width="3" d="M16 15v15"/><path fill="#f78246" d="M16 15 6 3h13Zm0 0 10 12H13Z"/><path fill="#5dc6bd" d="M16 15 3 25V12Zm0 0L29 5v13Z"/><circle cx="16" cy="15" r="4" fill="#ffd654"/>'
});
forgeGlows.glowCap=[1.05,0xffbb73];
const newPickings={
 rock:[[-83,-20.8],[-87,-11],[-54,9.8]],
 berryWild:[[-56,-9],[-84,5],[-74,13.5],[-56,21]],
 mushroom:[[-86,-3.45],[-78.45,-9.6],[-71,3.8],[-60,-20]],
 flower:[[-62,19.4],[-69.5,21],[-73.4,-16],[-54,-16]]
};
function westernOptions(i){
 if(i===3)option('fish','Fish at Lily Lake',catchLimit()+' catches left today  ·  Open your tackle box',fishPanel);
 if(i===4){
  const dark=farm.minutes>=1080,done=farm.fireflyDay===farm.day;
  option('glowCap',done?'Glowcaps gathered':dark?'Gather glowcaps':'Watch the grove light up',done?'More tomorrow after 6 pm':dark?'Two mushrooms for your kitchen':'Return from 6 pm for glowcaps',()=>{
   if(farm.fireflyDay===farm.day||farm.minutes<1080)return;
   farm.fireflyDay=farm.day;craft.bag.mushroom=owned('mushroom')+2;saveFarm();closePanel();tell('Two mushrooms in your bag','mushroom')
  },!dark||done)
 }
 if(i===5){
  const k=seasonCrop(),done=farm.seedGlenDay===farm.day;
  option(seeds[k].icon,done?'Seeds collected':'Take two '+seeds[k].name.toLowerCase()+' seeds',done?'Another packet tomorrow':'A free packet from the seed library',()=>{
   if(farm.seedGlenDay===farm.day)return;
   farm.seedGlenDay=farm.day;farm.stock[k]+=2;saveFarm();closePanel();tell('+2 '+seeds[k].name.toLowerCase()+' seeds',seeds[k].icon)
  },done)
 }
 option('pawPrint','Wildlife journal','See which animals live here',wildJournal)
}
function lilyFlower(p,x,y,z,size){
 const g=group(p,x,y,z);g.scale.setScalar(size);
 for(let k=0;k<7;k++){
  const a=k*tau/7;
  const leaf=oval(g,k%2?0xff9fbb:0xffc9d1,.118*Math.sin(a),.091,.118*Math.cos(a),.122,.219,.124,7);
  leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.x=.93
 }
 oval(g,0xffc235,0,.162,0,.136,.142,.136,7)
}
function capModel(p,s,color=0xa662cf){
 const g=group(p);g.scale.setScalar(s);
 tube(g,0xffe7af,0,.51,0,.127,.226,1.02,10);
 tube(g,0xf29d78,0,.871,0,.54,.17,.17,12);
 tube(g,0xffda8c,0,.951,0,.592,.539,.08,12);
 tube(g,color,0,1.058,0,.479,.604,.177,12);
 tube(g,color,0,1.249,0,.251,.479,.209,12);
 tube(g,color,0,1.384,0,.058,.251,.081,12);
 for(let j=0;j<7;j++){
  const a=tau*j/7;
  oval(g,0xffefaa,.419*Math.sin(a),1.207,.419*Math.cos(a),.165,.147,.165,7)
 }
 return g
}
function buildSpinner(p){
 const g=group(p);
 for(let k=0;k<4;k++){
  const arm=group(g);arm.rotation.z=k*pi/2;
  const cloth=geometry([0,0,0,-.29,.51,.052,.15,.51,.052,0,.325,.149],[0,3,1,1,3,2,2,3,0,1,3,0,2,3,1,0,3,2]);
  shape(arm,cloth,[0xf9544b,0x2aafa4,0xffaf2c,0x52a1e3][k],0,0,0)
 }
 oval(g,0xffd74c,0,0,.123,.202,.202,.143,9);
 return g
}
function woodlandOrnament(p,type){
 if(type==='lilyBowl'){
  tube(p,0x428c8e,0,.21,0,.452,.287,.352,12);
  tube(p,0xffe0a3,0,.353,0,.474,.46,.083,12);
  tube(p,0x80d8ee,0,.398,0,.434,.416,.062,14);
  oval(p,0x529742,-.07,.441,.033,.64,.045,.51,10);lilyFlower(p,-.06,.45,.07,1.16)
 }else if(type==='glowCap')capModel(p,.86);
 else{
  tube(p,timber,0,.706,0,.038,.057,1.407,7);
  buildSpinner(p).position.set(0,1.314,.073)
 }
}
let lakeShimmer,fireCloud,groveLight;
const glenWheels=[];
function lilyLake(){
 const g=group(scene,-68,0,-25);
 for(const [r,y,c] of [[1.095,.043,0xddbd77],[1.045,.065,0x66c4ac],[1,.085,0x5ac4d7],[.876,.098,0x369bbf]]){
  const o=tube(g,c,0,y,0,5.5*r,5.51*r,.035,64);o.scale.x*=1.61
 }
 const pool=shape(scene,new T.CircleGeometry(1,72),lakeMat,-68,.118,-25,8.855,5.5,1);
 pool.rotation.x=-pi/2;
 const bits=group(scene,-68,0,-25);
 for(let k=0;k<95;k++) {
  const a=between(0,tau),r=Math.sqrt(rnd())*.968;
  oval(bits,k%3?0x89e3e0:0xd7fafe,8.74*r*Math.cos(a),.125,5.48*r*Math.sin(a),between(.11,.566),.015,.055,6)
 }
 lakeShimmer=bake(bits,false);
 for(let k=0;k<57;k++){
  const a=k*tau/57,x=9.12*Math.sin(a),z=5.79*Math.cos(a);
  if(z>4.4&&Math.abs(x)<2.41)continue;
  gem(g,k%2?0x959c91:0xb7a187,x,.134,z,.94,.599,.886,1);
  if(k%4===0){
   for(let a=-1;a<2;a++){
    const h=between(.59,1.05);
    rod(g,0x619540,[x,0,z],[x+.159*a,h,z],.028,5);
    oval(g,0x994722,x+.16*a,h,z,.115,.37,.119,7)
   }
  }else if(k%3===1){
   oval(g,0x439854,x*.864,.133,z*.861,.904,.072,.72,10);
   lilyFlower(g,x*.864,.163,z*.861,1.21)
  }
 }
 for(let j=-5;j<=5;j++)block(-68,-25+j,17.96*Math.sqrt(1-Math.pow(Math.max(0,Math.abs(j)-.5)/5.5,2)),1.03);
 for(let i=0;i<10;i++)box(g,i%2?0xe79852:0xdb8247,0,.124,5.004+.334*i,2.43,.178,.315);
 for(let side of [-1,1])for(let v of [5.18,7.47]){
  tube(g,timber,side*1.114,.44,v,.122,.146,.89);
  for(let h of [.66,.737])ring(g,cream,side*1.114,h,v,.133,.031).rotation.x=pi/2;
  if(v<6)lantern(g,side*1.114,1.276,v)
 }
 makeOrnament(g,'bench',4.7,7.66,1.44,pi);bake(g);
 block(-63.3,-17.34,2.09,.86)
}
function fireflyGrove(){
 const g=group(scene,-83,0,-5.6);
 for(const [x,z,h,c] of [[0,0,2.77,0x9256c7],[1.78,.63,1.54,0xe36e93],[-1.64,1,1.12,0xf77a5c],[-3.8,-.72,2.17,0x5650be],[3,-2.28,2.15,0x427cad],[3.88,.335,.87,0xf87e85],[-1.98,-2.52,1.5,0x429cad]]){
  const base=group(g,x,0,z);
  capModel(base,h,c);block(x-83,z-5.6,.68*h,.68*h);
  for(let s of [-1,1])tuft(base,s*.27*h,0,.22,h*.38)
 }
 bake(g);groveLight=group(scene,-83,0,-5.6);
 for(let [x,h,z,c] of [[0,2.35,.43,0xffc953],[-3.8,1.78,-.28,0x98fafa],[1.78,1.35,.88,0xffbf39],[3,1.82,-2.01,0x82ffff]]){
  lightSprite(groveLight,x,h,z,4.35,4.35,c)
 }
 const points=new T.BufferGeometry();
 points.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(64*3),3));
 fireCloud=new T.Points(points,new T.PointsMaterial({color:0xffff78,size:.187,map:soft,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 fireCloud.frustumCulled=false;groveLight.add(fireCloud);groveLight.visible=false
}
function sunpetalGlen(){
 const g=group(scene,-65,0,22.4);g.rotation.y=pi;
 for(let x of [-.67,.67])tube(g,timber,x,.764,0,.116,.15,1.54,8);
 box(g,0xc94e39,0,1.921,0,2.012,1.65,1.043);
 box(g,0x814627,0,1.96,.543,1.758,1.259,.108);
 for(let y of [1.373,1.953]){
  box(g,0xffdb88,0,y,.74,1.988,.118,.62);
  for(let k=-2;k<=2;k++){
   const p=group(g,k*.319,y+.259,.866);p.rotation.x=-.2;
   box(p,0xffedb5,0,0,0,.295,.415,.077);
   box(p,[0xe24e4c,0x31999e,0x7bbd48,0xea9051,0xad6fd0][k+2],0,.138,.047,.294,.103,.022);
   daisy(p,0,-.046,.065,.093,k%2?0xff8761:0x7aba60)
  }
 }
 for(let k of [-1,1])box(g,0x20796b,k*.671,3.02,0,1.637,.214,1.818,-.427*k);
 oval(g,0xffc042,0,2.83,.685,.507,.507,.134,9);
 for(let i=0;i<146;i++){
  const x=between(-7.6,7.6),z=between(-3.8,4.4);
  if(Math.abs(x)<2.15&&z<1.3||x>0&&x<4.25&&z<0||Math.abs(x)>6.2&&z< -1)continue;
  if(i%6===0)makeOrnament(g,'sunflower',x,z,between(.73,1.12),between(-1,1));
  else blooms(g,x,0,z,between(.14,.38),pick([0xffb829,0xfff9d1,0xff766b,0xf6a6f5]))
 }
 bake(g);block(-65,22.4,2.04,1.827);
 for(const x of [-4.1,3.86]){
  const pin=group(g,x,0,1.403);
  tube(pin,timber,0,1.46,0,.061,.138,2.924);
  const wheel=buildSpinner(pin);wheel.scale.setScalar(2.32);wheel.position.set(0,2.811,.142);glenWheels.push(bake(wheel,false));
  block(-65-x,20.997,.189,.184)
 }
}
function westernLandscape(){
 const saved=randomSeed;randomSeed=613117;
 // Append resources after the old forest is generated to retain regrowth and forage IDs.
 for(const [k,row] of Object.entries(newPickings))wildSpots[k].push(...row);
 const ways=[
  [[-43.7,-7.86],[-50,-7.77],[-55,-10.5],[-60,-15.1],[-68,-18.8],[-77,-16.43],[-83,-12],[-88,-5.21],[-86,1],[-83,-2.1]],
  [[-44,-.54],[-49,-.15],[-56,2.4],[-63,2.11],[-73,-1],[-83,-2.1]],
  [[-42.7,15.1],[-49,18.17],[-57,15.92],[-65,18.6],[-75,16.28],[-84,10],[-86,1]],
  [[-68,-18.8],[-65,-11],[-66,-3],[-63,2.11],[-60.8,9.5],[-65,18.6]],
  [[-42.4,-20.85],[-48.36,-19.35],[-53,-24],[-57,-29.4],[-64,-33.6],[-72,-34.3],[-81,-30],[-83,-22],[-77,-16.43]]
 ];
 const path=[];
 ways.forEach((way,i)=>{
  trail(way,i<3?1.73:1.31,.012+i*.002);
  path.push(...new T.CatmullRomCurve3(way.map(([x,z])=>V(x,0,z))).getSpacedPoints(130))
 });
 lilyLake();fireflyGrove();sunpetalGlen();
 const nearPath=(x,z,d)=>path.some(q=>Math.abs(x-q.x)<d&&Math.abs(z-q.z)<d);
 const open=(x,z)=>Math.hypot((x+68)*.62,z+25)<6.5||landmarks.slice(3).some(p=>Math.hypot(x-p.x,z-p.z)<5.55);
 for(let k=0;k<146;k++){
  const x=between(-90.6,-52.7),z=between(-37.6,30.94);
  if(open(x,z)||nearPath(x,z,1.96)||clearForGather(x,z)||forest.some(s=>Math.hypot(x-s.anchor.x,z-s.anchor.z)<3.29))continue;
  tree(x,z,between(1.02,1.64),k%5!==1)
 }
 for(let k=0;k<80;k++){
  const x=between(-92,-55),z=k%2?between(-44.3,-40.76):between(33.4,36.9);
  tree(x,z,between(1.07,2.08),k%6!==1,false)
 }
 // Enclose the outer loop with distant ridgelines.
 const ridge=group(scene);
 for(let i=0;i<19;i++)gem(ridge,i%2?0x71a476:0x78a2b8,between(-92,-44),-.76,i%2?-52:45,16,between(8,19),15,1);
 bake(ridge,false,backdrop);
 const verges=group(scene);
 for(let j=0;j<1020;j++){
  const x=between(-91,-51.5),z=between(-38.6,31.6);
  if(open(x,z)||nearPath(x,z,.92))continue;
  if(j%14===2)blooms(verges,x,0,z,between(.15,.33),pick([0xffdd70,0xfffaf0,0xca98ff]));
  else if(j%6===2)tuft(verges,x,0,z,between(.23,.52));
  else gem(verges,pick([0x8bc558,0x70ac44,0x9cd557]),x,.043,z,.135,.255,.096)
 }
 bake(verges,false,foliage);randomSeed=saved
}
function westernMotion(t){
 if(lakeShimmer)lakeShimmer.position.x=-68+.16*Math.sin(t*1.6);
 for(const g of glenWheels)g.rotation.z=t*1.41;
 const k=easeInto(1000,1080,farm.minutes);
 groveLight.visible=k>0&&dist(pos,landmarks[4])<30;
 if(!groveLight.visible)return;
 const a=fireCloud.geometry.attributes.position;
 for(let i=0;i<a.count;i++){
  const f=i*4.31+t*.36;
  a.setXYZ(i,(2+i%7)*Math.cos(f),1.56+1.23*Math.sin(i*.823+t),2+(1+i%5)*Math.sin(f+i))
 }
 a.needsUpdate=true;groveLight.children.forEach((o,i)=>o.material.opacity=k*(o===fireCloud?.94:.395+.089*Math.sin(t*2.65+i)))
}
