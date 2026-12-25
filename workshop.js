'use strict';
let buildLot,benchSpot,lotFrame,workshopShell;
function updateLot(){
 lotFrame.visible=!craft.built;workshopShell.visible=!!craft.built;
 buildLot.kind=craft.built?'workshop':'site';
 if(craft.built)doors.workshop=buildLot;
 if(buildLot.pin)buildLot.pin.dataset.symbol=''
}
function workshopOutside(){
 const {x,z}=shedAt,g=group(scene,x,0,z);
 workshopShell=group(g);lotFrame=group(g);
 const frame=group(lotFrame),shop=group(workshopShell);
 const plank=0xffc672,paint=0x187968;
 block(x,z,4.7,3.77);contact(g,0,0,6.47,5.49);
 for(const a of [-1,1]){
  for(const b of [-1,1]){
   box(frame,timber,a*2.164,.628,b*1.739,.204,1.256,.187);
   box(frame,plank,a*2.164,1.252,b*1.739,.273,.101,.242);
   box(shop,timber,a*2.224,1.388,b*1.817,.219,2.771,.188)
  }
  box(frame,plank,a*2.164,.25,0,.209,.239,3.592);
  box(frame,plank,0,.25,a*1.739,4.42,.239,.209);
  for(let j=0;j<6;j++)box(frame,honey,a*1.65,.36+j*.126,-.418,.741,.117,2.08);
  for(let j=0;j<4;j++)gem(frame,0x85959b,a*(.37+j*.31),.319,.72,.665,.635,.594,1);
  windowBox(shop,a*1.517,1.546,1.871,.888,1.1,false);
  for(let i=0;i<5;i++)box(shop,timber,a*(1.084+.188*i),.613,1.982,.168,.668,.201);
  lantern(shop,a*.934,2.032,2.063);
  const side=group(shop,2.333*a,1.561,0);side.rotation.y=pi/2*a;windowBox(side,0,0,0,1.71,1.22,false)
 }
 for(let j=-3;j<=3;j++)box(frame,timber,j*.607,.144,0,.591,.139,3.338);
 box(frame,timber,0,.968,1.845,.18,1.936,.18);
 bake(frame);board(lotFrame,'WORKSHOP LOT',0,1.562,1.914,2.461,.69,0x277665);
 box(shop,0xf2ad59,0,1.397,0,4.58,2.701,3.659);
 for(let j=-9;j<=9;j++)box(shop,j%2?0xdc883e:0xea9e4e,j*.231,1.29,1.835,.209,2.579,.045);
 for(const h of [.216,2.555])box(shop,timber,0,h,0,4.78,.231,3.78);
 roof(shop,5.01,4.37,2.651,4.06);
 box(shop,timber,0,1.265,1.936,1.578,2.53,.243);
 entryTrim(shop,2.066,1.45,2.435,paint);
 for(let i=0;i<9;i++){
  box(shop,i%2?cream:paint,(i-4)*.425,2.625,2.117,.426,.145,.971).rotation.x=.225;
  box(shop,i%2?cream:paint,(i-4)*.425,2.428,2.573,.421,.237,.106)
 }
 box(shop,0x754d44,1.47,3.082,-.766,.528,2.383,.612);
 box(shop,0x455769,1.47,4.314,-.766,.697,.296,.721);
 bake(shop);board(workshopShell,'WORKSHOP',0,3.087,1.924,2.34,.591,paint);
 hangDoors(workshopShell,'workshop',2.136,paint,0x32988c);
 hideable(g,x,z,4.86,4.04,4.41);
 buildLot=spot('site',x,z+2.86,1.78,1.36);buildLot.model=g;
 updateLot()
}
function mineOutside(){
 const {x,z}=mineAt,p=group(scene,x,0,z),g=group(p);
 for(let i=-4;i<=4;i++){
  const h=5.42-.374*Math.abs(i)+Math.cos(3.43*i)*.636;
  gem(g,i%2?0x687591:0x8286a3,i*1.198,h*.24,-1.23,3.937,h*1.69,4.8,1);
  gem(g,0x61924d,i*1.198,h*.924,-1.21,2.757,.96,2.71,1)
 }
 for(const a of [-1,1]){
  for(let j=0;j<3;j++)gem(g,j%2?0x8a8e98:0x65667f,a*(2.26+j*.936),1.176-j*.371,.87,2.036,3.896-j*.863,2.616,1);
  box(g,timber,1.228*a,1.355,1.496,.372,2.735,.381);
  box(g,honey,.977*a,2.284,1.707,.227,1.097,.224,.743*a);
  box(g,0x435766,1.244*a,.265,1.535,.453,.474,.427);
  lantern(g,1.233*a,1.947,1.837);
  box(g,0x65747d,.462*a,.083,2.858,.082,.082,3.609)
 }
 for(let j=0;j<6;j++)box(g,0x8b5738,0,.041,1.822+j*.532,1.43,.073,.216);
 box(g,0x252033,0,1.301,1.245,2.523,2.62,.369);
 box(g,honey,0,2.814,1.526,3.681,.354,.534);
 for(let j=-2;j<=2;j++)box(g,0x433950,j*.359,1.201,1.472,.063,2.39,.085);
 for(const y of [.577,1.248])box(g,0x39334a,0,y,1.481,1.911,.107,.086);
 bake(g);board(p,'STARFALL MINE',0,3.203,1.577,3.215,.779,0x25546c);
 block(x,z-.737,9.95,4.778);
 hideable(p,x,z-.557,9.77,4.285,5.94);
 doors.mine=spot('mine',x,z+2.643,1.736,1.64);doors.mine.model=p;
 hinges.mine=[];
 contact(scene,x,z,12,6.368)
}
function makerLand(){
 workshopOutside();mineOutside();
 for(const [k,coords] of Object.entries(wildSpots))coords.forEach(([x,z],i)=>drawResource(scene,k,i,x,z));
 for(const s of forest){prepareTimber(s);gathered.push(s)}
 const woods=spot('woods',-36.3,4.51,1.52,1.206);
 signpost(woods.x-1.269,woods.z-.75,.59,'CEDAR WOODS');
 signpost(-5.976,18.948,pi,'WORKSHOP');
 signpost(-29.302,-29.076,.33,'MINE');
 refreshGather()
}
function workroom(g,root){
 const sea=0x267969;
 rug(g,0,.15,3.055,2.418,0xd26a43);
 for(const s of [-1,1]){
  const r=group(g,3.934*s,0,-3.36);
  for(const a of [-1,1])box(r,timber,a*.886,1.41,0,.171,2.85,.742);
  for(let j=0;j<4;j++){
   const y=j*.796+.341;
   box(r,honey,0,y,0,1.798,.113,.793);
   if(j%2===0)for(let a of [-1,1]){
    box(r,sea,.417*a,y+.272,0,.718,.434,.586);
    box(r,cream,.417*a,y+.285,.301,.277,.164,.064)
   }
   else for(let i=0;i<5;i++)gem(r,metals[(i+j)%4],(i-2)*.295,y+.219,.12,.416,.314,.422,1)
  }
  block(s*3.934,-3.36,1.919,.79);
  box(g,timber,s*1.714,.623,-1.811,.241,1.218,.967);
  box(g,sea,s*1.718,.191,-1.808,.304,.291,1.046);
  lantern(g,s*2.434,2.324,-3.748);
  const h=group(g,s*1.339,1.872,-3.732);
  h.rotation.z=-s*.743;h.scale.setScalar(1.33);
  fieldTool(h,s===1?'axe':'pickaxe',s===1?1:2)
 }
 box(g,sea,0,.77,-1.861,3.612,.454,.89);
 box(g,honey,0,1.156,-1.827,4.019,.344,1.319);
 for(let j=-2;j<=2;j++)box(g,timber,j*.617,.765,-1.387,.361,.084,.104);
 box(g,0xe3f4e9,-.245,1.34,-1.731,1.574,.025,.811);
 for(let j=-2;j<=2;j++)box(g,0x6395a2,.209*j,1.361,-1.668,.149,.021,.425);
 box(g,0x516075,1.361,1.516,-1.798,.412,.392,.456);
 box(g,0x788594,1.361,1.766,-1.799,.913,.169,.481);
 tube(g,0xeb8242,-1.409,1.557,-1.875,.23,.183,.442);
 for(let i=-2;i<=2;i++)rod(g,i%2?0x23936c:0xffce2d,[-1.409,1.597,-1.876],[-1.409+.099*i,2.053+.117*Math.cos(i),-1.921],.044);
 board(root,'WORKBENCH',0,3.233,-3.894,2.832,.772,0x15796c);
 block(0,-1.83,4.044,1.34);
 benchSpot=spot('benchSpot',0,-.473,1.955,1.32)
}
function mineroom(g,root){
 box(g,0x54475a,0,-.178,0,10.928,.411,8.986);
 for(let j=0;j<7;j++)box(g,0x98694e,0,.047,3.465-j*.63,1.675,.07,.276);
 for(const a of [-1,1]){
  box(g,0x909ba5,.527*a,.091,1.58,.098,.072,4.509);
  for(let j=0;j<6;j++){
   const h=4.644-j*.744;
   gem(g,j%2?0x41425e:0x665e79,a*5.311,h*.377,-3.716+j*1.49,1.721,h*1.671,2.78,1)
  }
  for(const z of [-3.61,.11]){
   const x=a*(z<0?2.756:4.801);
   box(g,timber,x,1.74,z,.363,3.464,.366);
   box(g,0x4c4d60,x,.338,z,.428,.72,.441);
   lantern(g,x,2.392,z+.253);
   const light=lightSprite(root,x,2.396,z+.511,2.45,2.615,0xff9227);light.material.opacity=.68
  }
  for(let i=0;i<12;i++)gem(g,i%2?0x847696:0x7d7380,a*(2.2+1.68*Math.cos(i*1.38)),.046,3.327*Math.sin(i*1.97),.289,.105,.275,1)
 }
 for(let i=-4;i<=4;i++){
  gem(g,i%2?0x504860:0x48405d,i*1.238,1.429,-4.895,2.656,5.83+1.4*Math.cos(i),2.258,1);
  for(let j=0;j<3;j++)tube(g,j===0?0x50bfc0:0x7271d5,i*1.159+.29*j,.453,-3.997,.005,.274,2.74+.98*Math.sin(i*2.1+j),6).rotation.z=.34*(1-j)
 }
 box(g,honey,0,3.5,-3.596,6.986,.295,.365);
 board(root,'STARFALL MINE',0,3.083,-3.512,3.146,.721,0x26607c);
 for(const [k,coords] of Object.entries(veinCoords))coords.forEach(([x,z],i)=>drawResource(root,k,i,x,z));
 spot('exit',0,3.92,1.042,.46)
}
function madeOrnament(p,type){
 const sea=0x26796b;
 if(type==='rope'){
  for(const a of [-1,1]){
   box(p,sea,.5*a,.536,0,.123,1.071,.141);
   box(p,cream,.5*a,1.067,0,.169,.121,.176);
   tube(p,0xffad2a,.5*a,1.199,0,.022,.144,.163,4).rotation.y=.785
  }
  for(let j=0;j<2;j++)for(let i=-3;i<3;i++){
   const h=.263+j*.367;
   rod(p,0xefbe6c,[i/6,h+i*i*.029,0],[(i+1)/6,h+(i+1)**2*.029,0],.042)
  }
 }else if(type==='chair'){
  for(const a of [-1,1]){
   box(p,timber,a*.31,.56,-.267,.093,1.13,.091);
   box(p,timber,a*.31,.272,.256,.09,.533,.091);
   box(p,sea,0,.91+.132*a,-.27,.748,.161,.138)
  }
  box(p,honey,0,.51,0,.788,.113,.717);
  box(p,0xffc554,0,.603,.059,.633,.127,.533)
 }else if(type==='picnic'){
  for(const s of [-1,1]){
   for(const a of [-1,1])box(p,timber,s*.594,.393,a*.312,.124,.97,.148).rotation.x=-a*.543;
   box(p,honey,0,.438,s*.693,1.855,.138,.306)
  }
  box(p,honey,0,.842,0,1.94,.187,.853);
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)box(p,(i+j)%2?cream:0xe94f3d,.168*i,.943,.168*j,.169,.03,.169);
  tube(p,0x865345,.428,1.094,0,.254,.181,.292,9);
  for(let a of [-1,1])apple(p,a>0?0xef4b26:0x8cbe3f,.424+.106*a,1.247,0)
 }else if(type==='mosaic'){
  box(p,sea,0,.061,0,.973,.081,.973);
  box(p,0xf8de8f,0,.11,0,.546,.022,.546,pi/4).rotation.set(0,pi/4,0);
  box(p,0x57c0c6,0,.131,0,.389,.024,.389);
  for(const x of [-1,1])for(const z of [-1,1])box(p,cream,x*.359,.115,z*.359,.129,.028,.129)
 }else if(type==='trellis'){
  for(const s of [-1,1]){
   box(p,cream,s*.948,1.196,0,.167,2.392,.212);
   box(p,sea,s*.948,.152,0,.279,.303,.278);
   rod(p,honey,[s*.948,1.91,0],[s*.56,2.311,0],.075)
  }
  box(p,honey,0,2.365,0,2.294,.17,.369);
  for(let i=0;i<17;i++){
   const x=clamp((i-8)*.187,-.948,.948),y=2.45-.34*Math.max(0,Math.abs(i-8)-5);
   gem(p,i%2?0x318950:0x79b545,x,y,0,.43,.49,.463,1);
   if(i%2===0)for(const s of [-1,1])daisy(p,x,y,.207*s,.182,i%4?0xff6990:0xffdab4)
  }
 }
}
