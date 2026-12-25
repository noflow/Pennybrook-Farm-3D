'use strict';
art.shell='<path fill="#ffad91" d="M13 28Q-2 18 2 13q-1-6 5-6 2-5 7-3 5-3 8 2 7-1 7 6 5 5-10 16Z"/><path stroke="#fff3c2" d="M6 13l8 10M11 8l5 14M19 7l-2 15m9-11-7 12"/><path fill="#ffce93" d="M9 29l3-4h8l3 4Z"/>';
art.pearl='<circle cx="16" cy="16" r="13" fill="#c2b7fa"/><circle cx="14" cy="13" r="10" stroke="none" fill="#f8ece9"/><circle cx="12" cy="10" r="5" fill="white" stroke="none"/><path d="m23 4 2 5 5 1-5 2-2 5-2-5-5-2 5-1Z" fill="#ffe577" stroke-width="1"/>';
art.seaRod='<path fill="#56cdda" d="M1 24q4-4 8 0t8 0 8 0 6 0v5H1Z"/><path fill="#5775a1" d="M6 12Q13 4 26 12L30 7v14l-5-5Q11 23 3 16Z"/><path fill="#7d9fc0" d="m12 9 4-7 5 7m-9 8 7 5 1-5"/><circle cx="10" cy="13" r="1"/>';
extras.Seashell={icon:'shell',price:2};extras.Pearl={icon:'pearl',price:82};
const tideLine=x=>44.9+.88*Math.sin(x*.277)+.36*Math.cos(x*.616);
const onPier=(x,z)=>z>=43.14&&z<=62.28&&Math.abs(x+18)<(z>57.2?2.64:1.37);
const coastWalkable=(x,z)=>onPier(x,z)||x>=-38.9&&x<=1.82&&z<tideLine(x)-.41;
const coastHeight=(x,z)=>onPier(x,z)?.391: .04;
const onOceanPier=()=>!room&&onPier(pos.x,pos.z)&&pos.z>56.8;
const shellStops=[],surf=[],sails=[];
let pierStop,beachStop,seaGroup;
farm.shore??={day:0,found:[],pearls:0};
function buildShore(){
 const seed=randomSeed,r=brushSeed(991);
 seaGroup=group(scene);
 const bank=group(seaGroup),deck=group(seaGroup);
 trail([[-15.6,25.67],[-13.68,29.73],[-14.2,34.6],[-18,38.67],[-18,43.81]],2.08,.078);
 randomSeed=seed;
 // The boardwalk crosses the original south border. Keep the sand flush
 // with the meadow and use the same waterline for terrain and collisions.
 function ribbon(rows,parent){
  const pts=[],idx=[],rgb=[];
  for(let i=0;i<=226;i++){
   const x=i-130,z0=tideLine(x);
   rows.forEach(([offset,y,c],j)=>{
    const z=typeof offset==='function'?offset(x):z0+offset;
    pts.push(x,y,z);const col=new T.Color(c).multiplyScalar(.969+r()*.06);
    rgb.push(col.r,col.g,col.b);
    const k=i*rows.length+j;if(i&&j)idx.push(k-rows.length-1,k-rows.length,k-1,k-1,k-rows.length,k)
   })
  }
  shape(parent,geometry(pts,idx,rgb),solid,0,0,0)
 }
 ribbon([[x=>32.7+.78*Math.sin(x*.7),.024,0xd5bc6a],[-9,.045,0xffde94],[-3,.044,0xffe59c],[-.3,.042,0xf2be71],[1,.027,0xe9aa6b]],bank);
 ribbon([[-.14,.053,0xbaf8e6],[1,.054,0x70e4d7],[4,.052,0x3ac8cd],[12,.052,0x209fc2],[27,.052,0x177bb0],[74,.051,0x135f9d],[212,.051,0x254c8e]],bank);
 for(let j=0;j<3;j++){
  const wave=group(seaGroup);
  ribbon([[j*1.8,.073,0xc7fff4],[j*1.8+.148,.071,0xeffffb],[j*1.8+.29,.07,0x78e7e0]],wave);
  surf.push(wave)
 }
 const sparkle=group(seaGroup);
 for(let i=0;i<880;i++){
  const x=r()*92-63,z=tideLine(x)+r()*43+.3;
  oval(sparkle,i%5?0x73dfe5:0xe7ffff,x,.099,z,.14+r()*1.55,.012,.034+r()*.085,6)
 }
 surf.push(bake(sparkle,false));
 for(let i=0;i<304;i++){
  const x=r()*44-41,z=34+r()*9;
  oval(bank,i%2?0xdba46d:0xffefbc,x,.052,z,.072+r()*.21,.009,.038+r()*.052)
 }
 for(let i=0;i<49;i++){
  const z=43.19+i*.398,w=i>=35?5.99:3.348;
  box(deck,[0xd5854a,0xe4a460,0xecab6a,0xd68c51][i%4],-18,.276,z,w,.224,.383);
  for(const s of [-1,1])oval(deck,0x624440,-18+s*(w/2-.244),.393,z,.068,.016,.068)
 }
 for(let s of [-1,1]){
  for(const z of [43.29,46.67,50.05,53.43,56.81,57.38,59.94,62.25]){
   const x=-18+s*(z<57?1.61:2.918);
   tube(deck,timber,x,.629,z,.148,.188,1.46);
   for(const y of [1.01,1.13,1.25])tube(deck,0xf1c07d,x,y,z,.166,.166,.073);
   if(z===43.29||z===56.81||z===62.25){
    tube(deck,0x224b55,x,1.405,z,.196,.22,.129);
    tube(deck,0xffe886,x,1.701,z,.165,.156,.483);
    tube(deck,0x286375,x,2.01,z,.04,.264,.23,8)
   }
   if(z<56.8)for(let j=0;j<8;j++){
    const a=t=>[x,1.13-.39*Math.sin(t*pi),z+t*3.38];
    rod(deck,0xb77942,a(j/8),a((j+1)/8),.036)
   }
  }
  for(let j=0;j<17;j++){
   const x=s===1?2.68+r()*2:-40-r()*1.84,z=32+j*.81;
   gem(bank,j%2?0x879290:0x99aaa0,x,.27,z,2.37,1.93+r()*2.84,2.17,1)
  }
 }
 for(const [x,z] of [[-36,35],[-29,34.6],[-5.7,37.6],[-1,34.43]]){
  const palm=group(seaGroup,x,0,z);
  for(let j=0;j<10;j++)tube(palm,j%2?0xac6538:0xca8950,.44*(j/10)**2,.25+j*.443,0,.203,.273,.49,9);
  for(let i=0;i<9;i++){
   const leaf=group(palm,.44,4.41,0);leaf.rotation.y=i*tau/9;
   for(let k=0;k<4;k++)oval(leaf,[0x56ac4b,0x349855,0x83c43b][i%3],0,.47*Math.sin(k*1.14)+i%2*.22,.26+k*.585,.69-k*.104,.167,1.19).rotation.x=k*.485-.59
  }
  for(const a of [-1,0,1])oval(palm,0x874726,.46+a*.31,4.17,.24,.51,.547,.51);
  hideable(bake(palm),x,z,1.6,1.32,5.4);block(x,z,.56,.56)
 }
 // Striped sunshades and a small fishing station at the end of the pier.
 for(const [x,z,c] of [[-31,38,0xec6251],[-8.3,35.2,0x239bbb]]){
  tube(bank,cream,x,1.22,z,.049,.048,2.49);
  for(let i=0;i<12;i++){
   const p=group(bank,x,2.39,z);p.rotation.y=i*tau/12;
   const col=i%2?0xfff0c9:c;
   rod(p,col,[0,.26,0],[0,-.23,1.57],.065,7,.44);
   oval(p,col,0,-.236,1.51,.861,.64,.636)
  }
  box(bank,c,x+1,.087,z+1.09,1.44,.071,2.23,.01);block(x,z,.14,.14)
 }
 const buoy=group(deck,-16.41,1.03,62.19);
 ring(buoy,0xff5938,0,0,0,.431,.116);
 for(let a=0;a<4;a++){
  const band=group(buoy);band.rotation.z=a*pi/2;
  tube(band,white,.425,0,0,.124,.124,.202)
 }
 tube(deck,0x22708d,-19.94,.683,61.42,.346,.244,.57);tube(deck,cream,-19.94,.98,61.42,.373,.373,.079);
 rod(deck,timber,[-20,.61,61.42],[-20.69,3.09,62.76],.068,8,.021);
 rod(deck,cream,[-20.69,3.1,62.76],[-20.69,1.16,62.76],.013);
 oval(deck,0xfa5641,-20.69,1.14,62.76,.202,.32,.202);
 const sign=group(seaGroup,-20.43,0,41.75);
 box(sign,timber,0,.91,0,.146,1.91,.135);board(sign,'PEARL PIER',0,1.67,0,2.43,.62,0x1c7b86,'PEARL PIER');block(-20.43,41.75,.19,.19);
 const light=group(seaGroup,1,0,60);
 for(let j=0;j<14;j++)gem(light,0x747e7e,Math.cos(j*1.6)*r()*3,.41,Math.sin(j*1.6)*r()*3,3.78,1+r()*3,3.62,1);
 for(let i=0;i<5;i++)tube(light,i%2?0xd34a39:0xfffce1,0,2+i*1.46,0,1.57-i*.162,1.73-i*.162,1.47,12);
 tube(light,0x22425b,0,8.65,0,1.55,1.41,.27);
 tube(light,0xffdf71,0,9.52,0,.866,.95,1.59);
 tube(light,0xc13531,0,10.77,0,.17,1.486,1.01);
 for(const s of [-1,1])for(const a of [-1,1])box(light,ink,s*.677,9.56,a*.677,.112,1.67,.112);
 bake(light);
 for(let i=0;i<3;i++){
  const boat=group(seaGroup,[-37,34,-73][i],.2,[58,97,88][i]);
  oval(boat,0x98462b,0,.18,0,4.6,1.24,1.65);
  oval(boat,cream,0,.574,0,4.58,.32,1.79);
  oval(boat,0x713824,0,.67,0,3.88,.17,1.29);
  tube(boat,timber,0,2.73,0,.044,.082,5.21);
  rod(boat,0x7c4826,[-1.97,.95,0],[1.97,.95,0],.054);
  shape(boat,geometry([0,5.33,0,0,4.91,0,-.89,5.16,0],[0,1,2,2,1,0]),0xf54d37,0,0,0);
  for(const s of [-1,1])shape(boat,geometry([.12*s,1,0,.12*s,s===1?5:4,0,1.91*s,1,0],[0,1,2,2,1,0]),s===1?cream:0xff7450,0,0,0);
  sails.push(bake(boat,false))
 }
 bake(bank,false);bake(deck);
 buildArchipelago();
 beachStop=spot('beach',-17.9,38.96,1.89,1.09);beachStop.placeName='Shell Beach';
 pierStop=spot('pier',-18,61.32,2.28,1.32);pierStop.placeName='Pearl Pier';
 for(let i=0;i<10;i++){
  const g=group(seaGroup),c=[0xf27768,0xffac65,0xc888ba,0xf7de99][i%4];
  for(let j=-3;j<=3;j++){
   const slat=group(g);slat.rotation.y=j*.31;
   oval(slat,j%2?0xffe8ce:c,0,.147,.203,.197,.238,.561)
  }
  box(g,c,0,.108,-.087,.31,.157,.186);
  const s=spot('shell',0,0,1.22,.47,i);s.model=bake(g);s.placeName='Seashell';shellStops.push(s)
 }
 refreshShore()
}

function refreshShore(){
 const log=farm.shore,r=brushSeed(farm.day*41389);
 if(log.day!==farm.day){log.day=farm.day;log.found=[]}
 shellStops.forEach((s,i)=>{
  s.x=(i<5?-37.26:-15.51)+(i%5)*3.41+r()*1.35;
  s.z=tideLine(s.x)-1.13-((i+farm.day)%2)*2.41-r()*1.79;
  s.model.visible=!log.found.includes(i);s.model.position.set(s.x,.054,s.z);
  s.model.rotation.y=r()*tau
 })
}
function shoreMotion(t){
 seaGroup.visible=!!voyage||pos.z> -31&&pos.x<55&&pos.x> -86;
 if(!seaGroup.visible)return;
 moveHarbour(t);
 if(quietMotion.matches)return;
 surf.forEach((o,i)=>o.position.z=.245*Math.sin(t*1.53+i));
 sails.forEach((o,i)=>{o.position.y=.106+.073*Math.sin(t*1.7+i*2);o.rotation.z=.087*Math.cos(t+i)})
}
function nextShell(){
 let best=null;
 for(const s of shellStops)if(s.model.visible&&(!best||dist(s,pos)<dist(best,pos)))best=s;
 return best
}
function tapCoast(x,y){
 if(pos.z<28)return false;
 let best=null,r=Infinity;
 for(const s of shellStops){
  if(!s.model.visible||dist(s,pos)>15)continue;
  const p=project(s.x,.24,s.z),d=Math.hypot(x-p.x,y-p.y);
  if(p.visible&&d<r&&d<Math.max(24,innerHeight*.05)){r=d;best=s}
 }
 if(!best)return false;
 travel(best,true);return true
}
function takeShell(s){
 const log=farm.shore;
 if(!s.model.visible||log.found.includes(s.index)||!nearby(s))return;
 log.found.push(s.index);s.model.visible=false;active=null;pack('Seashell');
 const rare=Math.random()<.05;
 if(rare){log.pearls++;pack('Pearl')}
 saveFarm();
 celebrate(s,.46,rare?'pearl':'shell');
 if(rare){
  dialog('A pearl!','pearl','kit outing');
  fieldBanner('pearl','You found a pearl!','Shell Beach  ·  Rare find',true);
  note('You kept the shell too. A pearl sells for 85 coins at Harvest Market.');
  option('shell','Keep exploring',log.pearls+' pearls found so far',closePanel)
 }else tell('Seashell  ·  '+log.found.length+' of 10 today','shell')
}
function shoreLink(){
 option('shell','Shell Beach','Hunt for pearls  ·  Fish from Pearl Pier',beachPanel)
}
function beachPanel(){
 dialog('Shell Beach','shell','kit outing');
 const log=farm.shore;
 fieldBanner('shell',10-log.found.length+' shells left today',log.pearls+' pearls found');
 note('New shells wash ashore every morning. Each has a 5% chance of hiding a pearl. Sell both at Harvest Market.');
 boatLink();
 option('seaRod','Fish from Pearl Pier','Follow the long dock out to sea',()=>goTo('pier'));
 const next=nextShell();
 if(next)option('shell','Find a shell','Go to the nearest uncollected shell',()=>{closePanel();if(room)leaveRoom();travel(next,true)});
 option('compass','Explore the beach','South of Honey Meadow',()=>{
  closePanel();if(room)leaveRoom();travel({x:beachStop.x,z:beachStop.z,overview:true,view:pi},true)
 });
 option('basket','Fish journal',fishCount(),()=>fishBook(true))
}
