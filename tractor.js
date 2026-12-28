'use strict';
// Broad Acres shares the farm clock, crops and inventory with the garden.
const machinery=(()=>{
 const kit=farm.machinery??={plowed:{},long:[],seed:0};
 const fleet=createFleet(kit);
 const gear={
  tractor:['Rowan tractor',180,'Steer around Broad Acres. Attachments sold separately.'],
  plow:['Plow',25,'Cut furrows in empty soil for the seed drill.'],
  drill:['Seed drill',45,'Plant one seed per plowed plot. Choose seeds from your bag.'],
  header:['Harvester',75,'Pick all ripe crops. Younger plants keep growing.'],
  spreader:['Spreader',55,'Spread compost or fertilizer across a field. One portion adds 40 nutrients per plot.']
 };
 const basics=['plow','drill','header'],crops=[...basics,'spreader'],hay=haymaking,tools=[...crops,...hay.tools];
 Object.assign(gear,hay.gear);
 function equipment(id){
  if(id==='tractor'&&kit.tractor)return fleet.current('tractor');
  if(id==='header'&&fleet.combined())return fleet.current('header');
  return gear[id]
 }
 const toolbar=f=>f.hay?hay.tools:crops;
 const owned=id=>!!kit[id];
 const sections=[...fields.map(f=>({name:f.name})),{name:'Foxglove Flat',price:240},{name:'Sunset Ridge',price:360}];
 const gardenSize=24,original=48,maxPasses=5,stripWidth=6;
 // Keep the first strip's IDs intact. Reserve one block of 48 per extra strip
 // so expanding any field never changes another field's crops or soil.
 kit.extra??={};kit.expansions??={};
 const open=f=>f.remote?!!kit.deeds?.[f.index]:f.custom?f.count>0:f.estate?!!kit.deeds?.[f.index]:f.hay||(f.first<gardenSize?f.first<farm.beds.length:f.first-gardenSize<kit.long.length);
 const beds=i=>i<gardenSize?farm.beds:i<original?kit.long:kit.extra;
 const slot=i=>i<gardenSize||i>=original?i:i-gardenSize;
 const plantAt=i=>beds(i)[slot(i)];
 const tilled=i=>!!kit.plowed[i]&&!plantAt(i);
 const cropFields=sections.slice();
 const ownedFields=()=>cropFields.filter(open);
 const plotCount=()=>ownedFields().reduce((n,f)=>n+f.count,0);
 const allCrops=()=>ownedFields().flatMap(f=>f.ids.map(plantAt));
 const rowOf=i=>i>=240?Math.floor(i%12/3):Math.floor((i%original<gardenSize?i%6:i%12)/3);
 const laneOf=i=>i>=360?Math.floor((i-360)%60/12):i>=240?Math.floor((i-240)/24):Math.floor(i/original);
 const laneX=(f,l)=>f.hay?f.x:f.start+l*stripWidth;
 const center=(f,i)=>f.south-2.4-4.8*rowOf(i);
 function layout(f){
  f.passes=3+(kit.expansions[f.index]||0);
  f.half=f.passes*stripWidth/2;
  f.x=f.start+f.half-stripWidth/2;
  f.count=f.size*f.passes;
  f.ids=Array.from({length:f.count},(_,k)=>f.first+k%f.size+(f.estate?24:original)*Math.floor(k/f.size));
  for(const i of f.ids)if(i>=original)kit.extra[i]??=null
 }
 cropFields.forEach((f,n)=>{
  f.index=n;f.size=n<4?6:12;f.first=n<4?n*6:24+(n-4)*12;
  f.start=[17,-21,55,-21,17,55][n];
  f.south=n<3?4:40;f.north=f.south-f.size*1.6;
  layout(f)
 });
 for(const f of hay.meadows){f.index=sections.length;f.south=4;f.half=3;sections.push(f)}
 // The two new holdings start after the five old 48-slot blocks.
 for(let n=0;n<2;n++){
  const f={estate:true,name:n?'Alder Vale':'Willow Bank',index:sections.length,price:n?625:475,first:240+n*12,size:12,start:n?17:-21,south:76,north:56.8};
  layout(f);sections.push(f);cropFields.push(f)
 }
 // Keep the 360 existing addresses stable. Each new parcel reserves 60
 // addresses, including any turf the player leaves between rows.
 const strip=(f,l)=>f.custom?f.ids.filter(i=>laneOf(i)===l):f.ids.slice(l*f.size,(l+1)*f.size);
 function surveySouth(){
  for(const f of cropFields.filter(f=>f.custom)){
   const tiles=farm.country?.lots?.[f.index]?.field||[];
   f.ids=Array.from({length:60},(_,k)=>k).filter(k=>tiles.includes(Math.floor(k/3))).map(k=>k+f.first);
   f.count=f.ids.length;
   for(const i of f.ids)kit.extra[i]??=null
  }
 }
 for(let n=0;n<3;n++){
  const start=[-21,17,55][n],f={custom:true,name:['Birch Flats','Maple Bend','Cedar Reach'][n],index:sections.length,first:360+n*60,size:12,passes:5,half:15,x:start+12,start,south:115.2,north:96};
  sections.push(f);cropFields.push(f)
 }
 fieldPaint.push('#537e95','#237661','#ac604a');
 for(let n=0;n<3;n++){
  const start=-23,first=540+n*60,s=250+n*69;
  const f={remote:true,index:sections.length,first,start,south:s,north:s-19.2,x:start+6,half:9,size:12,count:36,passes:3,price:420+n*110,name:['Granite Meadow','Delta Bend','Shell Hill'][n],ids:Array.from({length:36},(_,i)=>first+i)};
  f.ids.forEach(i=>kit.extra[i]??=null);sections.push(f);cropFields.push(f)
 }
 surveySouth();
 function sow(i,id,drill=false){
  if(plantAt(i)||(drill?!croft.feedDrill(id):!(farm.stock[id]>0)))return false;
  farmworks.mulch(i);if(!drill)farm.stock[id]--;delete kit.plowed[i];soilCare.sow(i,id);
  beds(i)[slot(i)]={id,age:0,wet:horizon.wet(i,farm.day),strain:farm.country?.variety||'standard',early:!!croft.d.cross[id],prolific:croft.d.cross[id]===2};return true
 }
 function morning(){
  for(const f of ownedFields())for(const i of f.ids){
   if(i<gardenSize)continue;
   const b=plantAt(i);
   if(!b)continue;
   if(b.wet&&!ready(b)&&!b.stress)b.age+=b.early&&b.age===seeds[b.id].days-2?2:1;
   b.wet=horizon.wet(i,farm.day+1)&&!ready(b)
  }
 }
 Object.assign(art,{
  cabWheel:'<circle cx="16" cy="16" r="13" fill="#fff2cb"/><circle cx="16" cy="16" r="10" fill="#9bd6d2"/><path fill="#495367" d="M5 13h22v3l-7 3-2 8h-4l-2-8-7-3Z"/><circle cx="16" cy="16" r="4" fill="#ffb535"/>',
  acresCamera:'<path d="M3 9h6l3-4h8l3 4h6v18H3Z" fill="#f9aa44"/><path d="M3 13h26v10H3z" fill="#187766"/><circle cx="16" cy="18" r="7" fill="#fff3c7"/><circle cx="16" cy="18" r="4" fill="#328ba5"/><path d="M15 17l1-1" stroke="#fff"/>',
  tractor:'<g fill="#d84a32"><path d="M4 5h13v3H4zM6 8v8h11l-2-8z" fill="#b3eceb"/><path d="M14 14h13l2 7-3 3H5v-9H15L13 8H4V5h13v3h-1l2 6Z"/><path d="M23 14V8h-2" stroke-width="2.6"/></g><path d="M20 17h6" stroke="#ffdf66"/><g fill="#384653"><circle cx="9" cy="22" r="7.8"/><circle cx="24.5" cy="25" r="5.2"/></g><g fill="#ffc95b"><circle cx="9" cy="22" r="4"/><circle cx="24.5" cy="25" r="2.5"/></g>',
  plow:'<path d="M3 8h26v5H3z" fill="#df5933"/><path d="M8 13v7m8-7v7m8-7v7" stroke-width="3"/><path fill="#93b6c6" d="M9 17 2 26h8l2-9zm8 0-7 9h8l2-9zm8 0-7 9h8l2-9z"/>',
  drill:'<path d="M3 6h26l-5 13H8Z" fill="#30a192"/><path d="M2 5h28v4H2Z" fill="#ffc842"/><path d="M10 19v4m6-4v4m6-4v4"/><g fill="#ffc842" stroke-width="1.5"><circle cx="10" cy="27" r="2"/><circle cx="16" cy="27" r="2"/><circle cx="22" cy="27" r="2"/></g>',
  header:'<path fill="#fcb62f" d="M2 9h28v14l-3 5-3-5-4 5-4-5-4 5-4-5-3 5-3-5Z"/><path fill="#df4d30" d="M2 8h28v10H2z"/><path d="M6 12h20m-10-7v16M8 6v14M24 6v14" stroke="#683f32"/>'
 });
 let area;
 function visit(destination='fields'){
  if(chapter()<9)return growing.later();
  closePanel();
  if(room?.id==='barn'&&destination==='barn'){
   leaveRoom();enter('barn');return
  }
  greenroads.toGate(destination)

 }
 function dealer(){
  if(chapter()<8)return growing.later();
  if(!growing.hasMill())return growing.path('Build your windmill before buying a tractor.');
  if(area)leave();
  closePanel();if(voyage)endVoyage();
  if(room?.id==='tools')return showroom();
  if(room)leaveRoom();
  travel({...places.find(s=>s.kind==='tools'),homeTask:{tractor:true}},true)
 }
 function shopLink(){
  if(!growing.hasMill())return option('mill','Windmill plans','Build the mill to open the tractor showroom',()=>growing.path());
  option('tractor','Tractors & attachments',kit.tractor?equipment('tractor')[0]+'  ·  '+tools.filter(owned).length+' of 7 attachments':'Rowan tractor  ·  180 coins',dealer)
 }
 function wideLink(){
  option('plow','Wide attachments','6 or 9 rows · Plows, seed drills and headers',()=>room?.id==='tools'?fleet.wideShop(preview):dealer()).classList.add('acresLink')
 }
 function tradeLink(){
  option('combine','Machinery & trade-ins','Bigger tractors, combines and grain trailers',tradeIn).classList.add('acresLink')
 }
 function tradeIn(){
  if(room?.id!=='tools')return dealer();
  fleet.catalogScreen(preview,()=>showroom(),()=>{model=null})
 }
 function fieldLink(){
  const n=allCrops().filter(ready).length;
  option('tractor','Enter Broad Acres',kit.tractor?plotCount()+' plots  ·  '+(n?n+' ripe':'Drive your tractor'):'Explore the big fields on foot',visit).classList.add('acresLink');
  hayLink();
  if(!kit.tractor)option('town','Shop for a tractor','Walk to Copper Tools in town',dealer)
 }
 function showroom(message=''){
  if(!growing.hasMill())return growing.path('Build your windmill to open the tractor showroom.');
  if(room?.id!=='tools')return dealer();
  dialog('Copper Tools','tractor','farmBook');
  if(chapter()===9)option('tractor','Outdoor showroom','Test drives, restoration & auctions',()=>waters.dealer());
  const total=tools.filter(owned).length;
  note(farm.coins+' coins  ·  '+(message||(kit.tractor?total+' of 7 attachments owned':'Buy a tractor first, then choose your tools.')));
  if(chapter()===9){preview(kit.tool||'plow');wideLink();tradeLink()}
  else preview('tractor');
  for(const id of Object.keys(gear)){
   if(chapter()===8&&id!=='tractor')continue;
   const [name,cost,detail]=equipment(id);
   const locked=id!=='tractor'&&!kit.tractor;
   if(id==='mower')note('Hay equipment · A full set costs 200 coins.');
   const gearChoice=option(id,name+'  ·  '+(owned(id)?'Owned':cost+' coins'),detail,()=>{
    dialog(name,id,'farmBook');preview(id);
    note(detail);
    if(id==='drill'&&!kit.plow)note('You will also need the plow to prepare the soil.');
    const purchase=option('coin','Buy for '+cost+' coins',farm.coins-cost+' coins left after purchase',()=>{
     if(room?.id!=='tools'||owned(id)||farm.coins<cost||id!=='tractor'&&!kit.tractor)return;
     const previous=kit.tool,graduating=chapter()===8;
     farm.coins-=cost;kit[id]=true;if(id!=='tractor'&&!kit.parked)kit.tool=id;
     saveFarm();
     if(!canSave){farm.coins+=cost;delete kit[id];kit.tool=previous;return showroom('Saving unavailable. Purchase cancelled.')}
     if(graduating)return growing.finish();
     showroom(name+' delivered to Broad Acres!')
    });
    if(id==='tractor')guidebook.mark(purchase,'tractor');
    option('exit','Back to machinery','',()=>showroom())
   },owned(id)||locked||farm.coins<cost);
   if(id==='tractor')guidebook.mark(gearChoice,'tractor')
  }
  if(chapter()===9){
   hayLink();
   option('sprout','Go to Broad Acres','Walk to the Fields sign on your farm',visit).classList.add('acresLink')
  }
  option('can','Other equipment','Watering upgrades, horses and more',()=>toolsPanel())
 }
 // The tractor faces local +Z. Its running gear and hitch stay independent
 // so the same model can be posed in the shop and driven in the fields.
 const red=0xe64427,berry=0x9b2a23,cream=0xffedbb,ink=0x283747,black=0x202936,
  gold=0xffb72e,brass=0xffdb76,steel=0x9ab2ba,pine=0x15776d;
 let model;
 const tractors={};
 function buildTractor(tier=fleet.level('tractor')||1){
  const key=tier+':'+(kit.paint||0);if(tractors[key])return tractors[key];
  const root=group(null),frame=group(root),body=group(frame),wheels=[],implementsById={};
  const red=kit.paint||[0,0xe64427,0x118875,0x265ab6][tier];
  const metal=(x,y,z,w,h,d,c=red)=>box(body,c,x,y,z,w,h,d);
  metal(0,.68,.1,1.24,.45,3,ink);
  metal(0,1.12,.92,1.23,.83,1.67);
  metal(0,1.564,.95,1.21,.146,1.63,tier===1?0xff6141:red);
  metal(0,1.126,1.773,1.018,.64,.085,black);
  for(let i=-3;i<=3;i++)metal(i*.112,1.15,1.825,.041,.51,.04,steel);
  metal(0,.673,1.85,1.54,.24,.32,ink);
  metal(0,.75,-.52,1.58,.19,1.36,berry);
  metal(0,1.071,-.52,.69,.17,.6,black);
  metal(0,1.288,-.865,.684,.56,.158,0x674038);
  metal(0,1.283,-.96,.58,.23,.069,ink);
  metal(0,.841,-1.313,1.56,.309,.17);
  metal(0,1.008,-1.413,.544,.216,.035,cream);
  for(let s of [-1,1]){
   metal(.59*s,1.324,.96,.099,.085,1.61,brass);
   metal(.49*s,1.397,1.806,.233,.202,.153,steel);
   oval(body,cream,.49*s,1.397,1.888,.191,.156,.061,8);
   for(let j=-1;j<=1;j++)metal(.49*s+j*.044,1.397,1.917,.009,.103,.009,0xfedc8e);
   for(let j=0;j<6;j++)metal(.619*s,1.125,.83+j*.121,.022,.219,.057,black);
   metal(.96*s,1.544,-.767,.65,.137,1.41);
   metal(.71*s,1.27,-.72,.147,.58,1.25);
   metal(.965*s,1.52,-1.495,.32,.153,.096,ink);
   metal(1.041*s,1.524,-1.549,.12,.124,.032,gold);
   metal(.911*s,1.524,-1.549,.117,.124,.032,0xe0331a);
   rod(body,steel,[s*.709,.92,-.083],[s*.709,1.704,-.083],.023,6);
   for(let n=-2;n<=2;n++)metal(s*.947,.527,n*.073+.066,.39,.016,.023,steel);
   metal(s*.947,.476,.072,.534,.088,.46,ink);
   metal(s*.668,2.008,-1.077,.081,1.803,.106,ink);
   metal(s*.69,2.838,-1.164,.305,.143,.109,cream);
   for(const [r,z] of [[.672,-.789],[.467,1.159]]){
    const x=s*(r>.5?1.012:.889),y=r+.045;
    const hub=group(frame,x,y,z);
    const drum=(c,dx,rad,w)=>rod(hub,c,[s*(dx-w/2),0,0],[s*(dx+w/2),0,0],rad,20);
    drum(black,0,r,.443);drum(ink,.18,r*.88,.15);drum(gold,.249,r*.641,.076);
    drum(0xd48824,.291,r*.457,.046);drum(brass,.316,r*.312,.089);drum(ink,.381,r*.13,.057);
    for(let i=0;i<16;i++){
     let a=tau*i/16;
     const tread=group(hub);tread.rotation.x=a;
     for(let side of [-1,1])box(tread,0x344051,side*.115,r,0,.26,.076,r*.21).rotation.y=side*.38;
     if(i%4===0)box(tread,cream,s*.33,r*.401,0,.063,.06,.06)
    }
    bakeEquipment(hub);wheels.push({hub,r})
   }
  }
  metal(0,2.904,-1.077,1.546,.125,.149,ink);
  metal(0,2.995,-1.077,1.739,.098,.341,red);
  const top=tier===1?1.637:1.699;
  for(const s of [-1,1]){
   metal(s*.356,top+.003,1.003,.047,.009,1.41,brass);
   metal(s*.4,top+.003,1.003,.012,.009,1.41,cream)
  }
  metal(0,top+.006,.982,.286,.018,1.51,red);
  for(let i=0;i<5;i++)metal(0,top+.018,.815+i*.122,.199,.009,.044,ink);
  tube(body,ink,-.554,2.048,.582,.061,.072,.86);
  tube(body,black,-.554,2.46,.582,.099,.081,.079);
  tube(body,steel,-.554,2.396,.582,.072,.074,.044);
  tube(body,ink,.638,3.087,-1.078,.13,.152,.099);
  tube(body,gold,.638,3.212,-1.078,.094,.126,.164);
  const dash=fleet.cockpit(frame,1.62,-.012,red);
  fleet.tractorTrim(body,wheels,frame,tier);
  bakeEquipment(body);
  contact(frame,0,.1,4.5,5.9,.17);
  for(let id of crops){
   const mount=group(root,0,0,-2.22),p=group(mount);
   implementsById[id]=mount;
   for(let s of [-1,1])rod(p,ink,[s*.27,.618,1],[s*.94,.574,0],.08);
   box(p,ink,0,.56,0,5.83,.187,.26);
   if(id==='plow'){
    box(p,red,0,.726,0,5.9,.218,.4);
    for(let i=-5;i<=5;i++){
     const x=i*.519;box(p,ink,x,.433,0,.084,.58,.139);
     let blade=group(p,x,.29,-.069);blade.rotation.y=.53;
     rod(blade,steel,[-.058,0,0],[.058,0,0],.273,10);
     rod(blade,ink,[-.077,0,0],[.077,0,0],.101,10)
    }
   }else if(id==='spreader'){
    for(let side of [-1,1]){
     const x=side*1.38;
     tube(p,0x145452,x,.735,0,.553,.345,.44,10);
     tube(p,0x2faaa3,x,1.153,0,1.053,.54,.574,10);
     tube(p,gold,x,1.438,0,1.083,1.083,.093,10);
     tube(p,0x764429,x,1.499,0,.99,.99,.043,10);
     for(let i=0;i<11;i++)gem(p,i%2?0xae7341:0x915534,x+.56*Math.sin(i*1.9),1.513,.52*Math.cos(i*1.9),.45,.219,.421);
     tube(p,ink,x,.44,0,.098,.098,.28,8);
     box(p,cream,x,1.28,-.891,.4,.188,.061)
    }
   }else if(id==='drill'){
    for(let i=-1;i<=1;i++){
     let x=i*1.912;
     box(p,pine,x,.937,0,1.83,.528,.69);
     box(p,gold,x,1.224,0,1.88,.11,.752);
     box(p,cream,x,.939,-.362,.456,.253,.035);
     gem(p,pine,x,.941,-.389,.183,.151,.06);
     for(let j=-1;j<=1;j++)tube(p,ink,x+j*.552,.366,0,.102,.06,.543)
    }
   }else{
    box(p,red,0,.485,.233,5.78,.56,.415);
    box(p,gold,0,.247,-.29,5.924,.182,1.13);
    for(let i=-12;i<=12;i++)box(p,brass,i*.235,.229,-.95,.12,.096,.429);
    for(let s of [-1,1])box(p,berry,2.915*s,.599,-.247,.142,.888,1.411)
   }
   bakeEquipment(p);contact(mount,0,0,7.92,2.15,.163)
  }
  const reel=group(implementsById.header,0,.736,-.492);
  rod(reel,ink,[-2.9,0,0],[2.9,0,0],.085,12);
  for(let i=0;i<5;i++){
   const g=group(reel);g.rotation.x=i*tau/5;
   box(g,red,0,.358,0,5.64,.081,.066);
   for(let x of [-2.69,0,2.69])box(g,black,x,.191,0,.076,.378,.065)
  }
  bake(reel,false);
  const spinners=[-1,1].map(side=>{
   const r=group(implementsById.spreader,side*1.38,.317,0);
   tube(r,steel,0,0,0,.881,.881,.067,12);
   for(let j=0;j<3;j++){const arm=group(r);arm.rotation.y=j*pi/3;box(arm,gold,0,.067,0,1.65,.115,.076)}
   bake(r,false);return r
  });
  const rig=hay.machines(root,implementsById);
  // Only the active vehicle and hitch are drawn. Workshop previews share
  // the same geometry but never touch saved equipment or inventory.
  const wings={};
  const fan=group(frame,.639,1.113,.79);
  rod(fan,ink,[-.011,0,0],[.06,0,0],.272,14);
  for(let j=0;j<6;j++){
   const blade=group(fan);blade.rotation.x=tau*j/6;
   box(blade,steel,.072,.147,0,.034,.174,.055)
  }
  rod(fan,brass,[.069,0,0],[.113,0,0],.064,8);bake(fan,false);
  const rollers={};
  for(const id of ['drill','plow']){
   const r=rollers[id]=group(implementsById[id],0,.272,-.478);
   rod(r,ink,[-2.89,0,0],[2.89,0,0],.054);
   for(let k=-5;k<=5;k++){
    const x=k*.518;
    rod(r,id==='plow'?0x526579:0x333938,[x-.074,0,0],[x+.074,0,0],.238,10);
    box(r,steel,x,.195,0,.168,.062,.072)
   }
   bake(r,false);
   for(const s of [-1,1])rod(implementsById[id],ink,[s*2.83,.58,0],[s*2.83,.269,-.47],.049)
  }
  const m={root,frame,dash,wheels,implementsById,reel,spinners,hay:rig,fan,rollers};
  m.extend=(id,n,dt)=>{
   if(id==='header')m.combine?.extend(n,dt);
   if(id!=='plow'&&id!=='drill')return;
   if(n>1)wings[id]??=fleet.extensions(implementsById[id],id,red,pine);
   wings[id]?.(n,0,dt)
  };
  m.attach=(id,tow=false)=>{
   m.usingCombine=!!m.combine&&id==='header'&&!tow;
   frame.visible=!m.usingCombine;
   if(m.combine)m.combine.root.visible=m.usingCombine;
   for(let key of tools)implementsById[key].visible=!m.usingCombine&&!tow&&key===id
  };
  return tractors[key]=m
 }
 function preview(id,tier,rows=tier?1:fleet.width(id)){
  const photo=document.createElement('canvas');photo.width=760;photo.height=236;photo.className='acresPreview';
  const display=new T.Scene(),lens=new T.PerspectiveCamera(29,photo.width/photo.height,.05,55);
  display.background=new T.Color(0xc7e8db);
  const sun=new T.DirectionalLight(0xfff3ce,2.32);sun.position.set(3,7,4);
  const m=buildTractor(id==='tractor'?tier:undefined);
  const combine=id==='header'&&(tier||fleet.combined()),wagon=id==='wagon';
  let subject=m.root;
  if(combine||wagon){
   const machine=fleet.machine(id,tier);
   if(combine)machine.extend(rows);
   subject=machine.root.clone();
   subject.visible=true
  }else{
   m.attach(id);m.extend(id,rows);if(tools.includes(id))m.implementsById[id].position.y=.09;
   for(let i=0;i<4;i++)m.hay.cargo[i].visible=id==='trailer';
   m.implementsById.trailer.rotation.y=0;m.hay.press.visible=false
  }
  subject.position.set(0,0,0);subject.rotation.y=0;
  display.add(subject,sun,new T.HemisphereLight(0xfffafa,0xffdda4,2.25));
  if(rows>1){
   if(combine){
    lens.position.set(4.25,rows===3?8.45:7.3,rows===3?15.75:14.1);
    lens.lookAt(0,1.04,1.34)
   }else{
    lens.position.set(4.8,rows===3?8.4:7.2,rows===3?-14.75:-12.78);
    lens.lookAt(0,1.19,-.7)
   }
  }else if(combine){lens.position.set(11.4,6.92,8.36);lens.lookAt(0,1.45,.52)}
  else if(wagon){const extra=Math.max(0,tier-2);lens.position.set(8.98+extra*1.75,5.19+extra*.65,1.58);lens.lookAt(0,1.189,-2.95-extra*.84)}
  else if(hay.tools.includes(id)){lens.position.set(9.05,5.16,3.36);lens.lookAt(0,1.285,-1.86)}
  else if(id==='tractor'){lens.position.set(7.68,4.69,6.114);lens.lookAt(0,1.698,.18)}
  else{lens.position.set(8.6,4.54,4.66);lens.lookAt(0,1.46,-.42)}
  const w=canvas.width,h=canvas.height,s=Math.min(w/photo.width,h/photo.height),r=renderer.getPixelRatio();
  renderer.setViewport(0,0,s*photo.width/r,s*photo.height/r);
  renderer.render(display,lens);
  photo.getContext('2d').drawImage(canvas,0,h-s*photo.height,s*photo.width,s*photo.height,0,0,photo.width,photo.height);
  renderer.setViewport(0,0,innerWidth,innerHeight);renderer.render(scene,camera);display.remove(subject);
  content.append(photo)
 }
 // One ground drawing for the whole field district. The same world
 // coordinates drive the tracks, signposts, tractor approaches and beds.
 function meadowFloor(a,season,grass){
  const r=brushSeed(904),snow=season===3;
  const page=document.createElement('canvas');
  page.width=2048;page.height=2560;
  const ctx=page.getContext('2d');
  ctx.setTransform(2048/160,0,0,2560/252,768,2560*35/252);
  const dot=(x,z,w,d,color)=>{
   ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,z,w,d,0,0,tau);ctx.fill()
  };
  ctx.fillStyle='#'+grass.toString(16);ctx.fillRect(-60,-35,160,252);
  // Soft patches of meadow and cut grass, with variation kept away from
  // the field markings so the working rows are easy to follow.
  for(let i=0;i<1100;i++){
   const x=r()*160-60,z=r()*252-35,w=1+r()*5;
   const tint=ctx.createRadialGradient(x,z,0,x,z,w);
   tint.addColorStop(0,i%2?'#fff5ae2d':snow?'#6591ad23':'#2468392e');
   tint.addColorStop(1,'transparent');
   ctx.fillStyle=tint;ctx.fillRect(x-w,z-w,2*w,2*w)
  }
  const lane=snow?'#d5bfa1':'#d9ad76';
  function road(x,z,length,w,rotate){
   ctx.save();ctx.translate(x,z);if(rotate)ctx.rotate(pi/2);
   const g=ctx.createLinearGradient(0,-w,0,w);
   for(const [stop,c] of [[0,'transparent'],[.09,'#8d703e94'],[.16,lane],[.3,'#eac18e'],[.49,lane],[.7,'#edc795'],[.86,lane],[.94,'#ac803ba3'],[1,'transparent']])g.addColorStop(stop,c);
   ctx.fillStyle=g;ctx.fillRect(-length/2,-w,length,2*w);
   for(const s of [-1,1])for(let t=-length/2;t<length/2;t+=.32){
    const tyre=s*(.99+.11*Math.sin(.61*t));
    ctx.fillStyle='#90532f30';ctx.fillRect(t,tyre-.17,.33,.33);
    ctx.fillStyle='#7743241a';ctx.fillRect(t,tyre-.19,.09,.38);
    dot(t,s*w*(.79+.18*r()),.15+r()*.27,.08+r()*.18,lane+'84')
   }
   for(let i=0;i<length*6;i++)dot((r()-.5)*length,(r()-.5)*w*1.77,.04+.13*r(),.03+.05*r(),i%2?'#fff1ba80':'#85442746');
   ctx.restore()
  }
  for(const f of sections){
   if(f.hay||!open(f)||f.custom||f.remote)continue;
   const depth=f.south-f.north;
   // Soft turf bank around each raised bed. Leave both entrances clear.
   for(let k=8;k>0;k--){
    const w=k*.109;
    ctx.fillStyle=snow?'#53738a16':'#3449151b';
    ctx.beginPath();(ctx.roundRect||ctx.rect).call(ctx,f.x-f.half-.18-w,f.north-.16-w,f.half*2+.36+2*w,depth+.32+2*w,w+.14);ctx.fill()
   }
   for(const s of [-1,1]){
    for(const t of [-1,1]){
     const x=f.x+s*(f.half+1.1+t*.37);
     ctx.fillStyle=snow?'#d0c3b2a1':'#c7b06c7a';ctx.fillRect(x-.122,f.north,.244,depth)
    }
    const end=s>0?f.south:f.north,stop=end+s*5;
    for(let l=0;l<f.passes;l++)for(const side of [-1,1]){
     const x=laneX(f,l)+side*.99;
     for(let i=0;i<22;i++)dot(x+.08*Math.sin(i/6),mix(end,stop,i/22),.18+r()*.12,.24,'#b3894d54')
    }
   }
  }
  for(const z of [-22.7,12.4,47,83,124,166,193])road(19,z,144,3.4,false);
  road(29,-12,114,2.7,false);
  road(-9,24,38,2.45,false);
  for(const x of [-28,10,48,86])road(x,50.5,147,2.44,true);
  road(10,158.5,69,2.44,true);
  for(const z of [141.5,156.5])road(19,z,137,2.6,false);
  for(let i=0;i<23500;i++){
   const x=r()*160-60,z=r()*252-35;
   ctx.fillStyle=i%2?'#ffffff18':'#302e1117';ctx.fillRect(x,z,.064+r()*.18,.065+r()*.069)
  }
  const map=new T.CanvasTexture(page);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  const ground=paintMaterial(new T.MeshLambertMaterial({map}),'meadow');
  a.fieldMaterials.push(ground);
  const sheet=shape(a.scene,geo('plane',()=>new T.PlaneGeometry()),ground,20,.002,91,160,252,1);
  sheet.rotation.x=-pi/2
 }
 function fieldSign(a,g,f){
  const id=sections.indexOf(f),color=fieldPaint[id],x=f.x+f.half+1.23,z=f.south-.08;
  const trim=parseInt(color.slice(1),16);
  const label=fieldLabel(id);a.fieldMaterials.push(label);
  const plane=geo('plane',()=>new T.PlaneGeometry());
  for(const s of [-1,1]){
   const side=shape(a.scene,plane,label,x,1.16,z+.112*s,1.36,1.19,1);
   side.userData.field=f;a.signs.push(side);
   if(s<0)side.rotation.y=pi
  }
  box(g,0x995737,x,.79,z,.225,1.58,.19);
  box(g,0x733e26,x,1.15,z,1.49,1.34,.198);
  box(g,0xffd389,x,1.843,z,1.61,.129,.288);
  for(const dir of [-1,1]){
   const u=f.x+dir*(f.half+.82);
   box(g,0x965535,u,.59,f.north,.14,1.18,.14);
   box(g,cream,u,1.19,f.north,.155,.113,.155);
   box(g,trim,u+dir*.397,1.02,f.north,.688,.32,.067);
   box(g,cream,u+dir*.64,1.02,f.north,.074,.326,.071)
  }
  // The opposite post marks the left edge when looking over the hood.
  box(g,0x985333,f.x-f.half-.68,.376,z,.18,.752,.18);
  box(g,trim,f.x-f.half-.68,.74,z,.212,.264,.212);
  box(g,cream,f.x-f.half-.68,.893,z,.23,.066,.23)
 }
 function borders(a,ground,g,season){
  const snow=season===3,r=brushSeed(718);
  function daisies(x,z,n){
   for(let j=0;j<n;j++){
    const px=x+(r()-.5)*.53,pz=z+(r()-.5)*.45,h=.156+r()*.185;
    gem(g,snow?0xd5ecef:j%2?0x4a883d:0x62963a,px,h*.38,pz,.32,h,.26);
    if(!snow){
     const flower=[0xffd75e,0xfff6da,0xff9c64,0xe8c0f7][Math.floor(r()*4)];
     gem(g,flower,px,h*.87,pz,.167,.123,.174)
    }
   }
  }
  for(const f of sections){
   if(f.hay)continue;
   if(f.custom||f.remote){if(open(f))fieldSign(a,g,f);continue}
   const z=f.north,m=(z+f.south)/2,d=f.south-z;
   if(!open(f)){
    // Future land stays meadow until it is bought.
    for(let i=0;i<f.count*4;i++){
     const x=f.x+(r()-.5)*(2*f.half-.6),pz=z+.3+r()*(d-.6);
     if(i%8===0)daisies(x,pz,3);
     for(let s of [-1,1])box(g,snow?0xafd4cf:i%2?0x75a545:0x649446,x+s*.069,.117,pz,.08,.19+r()*.22,.071,s*-.32)
    }
    continue
   }
   fieldSign(a,g,f);
   box(ground,0x603f29,f.x,.039,m,f.half*2+.28,.097,d+.28);
   for(let l=1;l<f.passes;l++){
    const x=laneX(f,l)-stripWidth/2;
    // Flush furrows divide the passes without blocking a wheel or cutter.
    box(ground,0x613b26,x,.15,m,.096,.025,d);
    for(const end of [z,f.south])box(ground,0xffe6a2,x,.174,end,.144,.03,.53)
   }
   // Small survey pegs show exactly where the next strip will go.
   if(f.passes<maxPasses)for(const end of [z,f.south]){
    const x=f.x+f.half+stripWidth;
    box(g,0x915533,x,.39,end,.167,.78,.167);
    box(g,cream,x,.77,end,.185,.16,.185);
    box(g,0xf47a38,x-.35,.65,end,.62,.26,.069)
   }
   for(const side of [-1,1]){
    const x=f.x+side*(f.half+.116);
    box(ground,0x896040,x,.085,m,.216,.181,d+.33);
    box(ground,0xc89560,x,.178,m,.18,.043,d+.28);
    for(let k=0;k<=f.size/3;k++){
     const end=z+4.8*k;
     box(g,0x935832,x,.128,end,.284,.292,.283);
     box(g,0xefbc78,x,.279,end,.236,.028,.24);
     if(k>0&&k<f.size/3){
      daisies(x+side*.445,end-.21,5);
      daisies(x+side*.392,end+.23,3)
     }
    }
    for(const end of [z,f.south]){
     daisies(x+side*.55,end-.18,7);
     daisies(x+side*1.18,end-.06,5)
    }
    // Compact, bevelled earth ramp where the tyres enter the field.
    box(ground,0x976138,f.x,.056,side>0?f.south+.048:z-.048,f.half*2+.08,.12,.21)
   }
  }
 }
 function bedSurface(p,wet,rows,i){
  const r=brushSeed(310+37*(i%3)),soil=wet?0x63402f:rows?0x8a4f32:0xa45d39;
  box(p,soil,0,.095,0,1.995,.079,4.787);
  if(rows){
   // Continuous ridges with lit shoulders and darker channels.
   for(const edge of [-1,1])box(p,wet?0x44281f:0x693720,.322*edge,.144,0,.094,.018,4.766);
   for(let n=-1;n<=1;n++){
    const x=n*.643;
    box(p,wet?0x77503a:0xb66d43,x,.147,0,.495,.079,4.758);
    for(const s of [-1,1])box(p,wet?0x704631:0xa05c37,x+s*.252,.148,0,.122,.051,4.759,-s*.39);
   }
  }
  for(let k=0;k<(rows?18:29);k++){
   const x=r()*1.77-.885,z=(r()-.5)*4.53;
   const tint=wet?(k%2?0x573725:0x956850):(k%3?0x824529:0xd7945b);
   gem(p,tint,x,rows?.19:.137,z,.069+r()*.15,.039+r()*.047,.069+r()*.1)
  }
 }
 // Scenery is local to this valley. Batch static details and reuse one crop
 // geometry per growth stage, even across the widest fields.
 function landscapeHere(a){
  const land=a.scene,g=group(land),season=seasonIndex(),snow=season===3;
  const grass=[0x8abb5b,0x9ebf52,0xc99c50,0xe2f3ed][season];
  const wood=0x965834;
  const strip=(color,x,y,z,w,h,d)=>shape(g,geo('cube',()=>new T.BoxGeometry()),color,x,y,z,w,h,d);
  const ground=group(land);
  box(ground,grass,20,-.29,184,266,.36,569);
  meadowFloor(a,season,grass);
  for(let x=-54;x<93;x+=3){
   if(x>3&&x<17)continue;
   strip(wood,x,.69,210,.24,1.46,.24);strip(cream,x,1.45,210,.24,.17,.24);
   for(let y of [.49,1.07])strip(0xce8d4d,x+1.5,y,210,2.98,.18,.115)
  }
  for(let x of [-54,93]){
   for(let z=-53;z<=209;z+=3){
    
    strip(wood,x,.69,z,.24,1.46,.24);
    for(let y of [.49,1.07])strip(0xce8d4d,x,y,z+1.5,.115,.18,3)
   }
  }
  for(let i=0;i<33;i++){
   const x=-76+i*5.94,z=-66-Math.sin(i*8)*3,h=2+Math.sin(i*73)*.65;
   oval(g,i%2?0x659d78:0x78ad77,x,0,z-14,33,19+h*4,25,8);
   for(let j=0;j<2;j++){
    const X=x+j*3,Z=z+Math.sin(i+j)*6+3;
    if(X>-18&&X<3)continue;
    tube(g,wood,X,1,Z,.19,.39,3,6);
    for(let k=0;k<3;k++)tube(g,snow&&k===2?cream:[0x216956,0x38875c,0x65a544][k],X,h*(k*.72+1),Z,.08,h*(1.2-.19*k),h*1.89,8)
   }
  }
  // The south and side views open onto the other side of the valley.
  // Keep the distant tree line outside the fence and off the game RNG.
  const random=brushSeed(513);
  for(const side of [-1,0,1]){
   for(let i=0;i<(side?29:18);i++){
    const x=side?19+side*(86+random()*4):i*10-66;
    const z=side?i*10-56:478+random()*5;
    const shade=snow?0xe4f4f8:i%2?0x66957a:0x83aa70;
    oval(g,shade,x+side*11,-1,side?z:z+12,28,10+random()*12,26,8);
    for(let j=0;j<3;j++){
     const X=x+(side?random()*4:j*3),Z=z+(side?j*3:random()*5),h=3+random()*4;
     tube(g,wood,X,1,Z,.13,.31,2.4,6);
     const color=snow?0xeaf8ff:season===2?0xb8823d:0x508555;
     tube(g,0x356950,X,1.1+h*.39,Z,.12,h*.46,h*.84,7);
     tube(g,color,X,1.1+h*.73,Z,.05,h*.36,h*.72,7)
    }
   }
  }
  // Wind pump at the end of the grazing lane.
  tube(g,cream,64,4,-42,.81,1.67,8,9);
  tube(g,red,64,8.69,-42,.08,1.19,1.49,9);
  a.mill=group(land,64,7.7,-40.66);
  for(let i=0;i<4;i++){
   const blade=group(a.mill);blade.rotation.z=pi*i/2;
   box(blade,wood,0,2,0,.18,4,.24);
   box(blade,cream,.43,2.62,0,.78,2.79,.15)
  }
  oval(a.mill,gold,0,0,.15,.96,.96,.56);bake(a.mill,false);
  for(let i=0;i<124;i++){
   const x=i%2?-52.5:91.4,z=-28+i*.65;
   
   const k=.5+Math.sin(i*43)*.35;
   oval(g,0x599446,x+k,0,z,k*3,k*1.85,2.1);
   gem(g,i%3?cream:gold,x+k,k*.76,z,.31);
   if(i%7<2){
    const h=k*3+3;
    tube(g,wood,x,h*.37,z,.24,.41,h*.751,7);
    gem(g,[0x77b23c,0x72a538,0xe08a24,0xebf6ff][season],x,h,z,4.9,5,4.8,1)
   }
  }
  for(const [x,z] of [[-38,29],[57,54],[74,54]]){
   for(let i=0;i<3;i++){
    const X=x+(i===2?0:i*1.62-.81),y=i===2?2.125:.72;
    rod(g,0xf1b838,[X,y,z-.94],[X,y,z+.94],.79,12);
    for(let s of [-1,1])rod(g,wood,[X,y,z+s*.48],[X,y,z+s*.58],.811,12)
   }
  }
  borders(a,ground,g,season);acresPlus.scenery(a,g,season);
  bake(ground,false);bake(g,false,farmstead.scenery);a.batched=[ground,g,a.mill,a.ridge]
 }
 function fieldCrop(p,b,i){
  if(acresPlus.crop(p,b,i))return;
  // Use the original botanical models for the foreground and light stalks
  // for infill. Each plot still costs a single seed and a single draw.
  const grain=!b||[7,13,14,17].includes(b.id);
  if(b){
   const small=b.id<7&&b.age>0;
   for(const z of (small?[-1.52,0,1.52]:[-1.16,1.16])){
    const plants=group(p,small?.15*Math.cos(2*z):0,0,z);
    plants.scale.set(small?1.02:1.29,small?1.12:1.27,small?1.11:b.id===7?1.47:1.55);
    crop(plants,b.id,b.age)
   }
  }
  if(!grain||b&&!b.age)return;
  const rnd=brushSeed(359+(i%3)*37),mature=!b||ready(b),height=b?Math.min(1,b.age/seeds[b.id].days):0;
  const stalks=horizon.h.quality?18:12;
  for(let x=-2;x<=2;x++)for(let n=0;n<stalks;n++){
   const h=(b?.age?height*(b.id===13?1.39:1.55):.142)*(.8+rnd()*.31);
   const px=x*.369+.093*(rnd()-.5),pz=(n/(stalks-1)-.5)*4.47+(rnd()-.5)*.18;
   const c=mature?(n%2?0xd4a340:0xffcf62):n%2?0x7caa36:0x558d2f;
   box(p,c,px,.138+h*.5,pz,.031,h,.03,(rnd()-.5)*.057);
   if(b&&height>.45)gem(p,mature?(n%2?0xffcf56:0xf5b130):0xabce45,px,.158+h,pz,.082,.244,.083).rotation.z=.18*x;
   if(!b&&n%4===0)box(p,c,px,.15,pz,.032,.031,.27).rotation.y=rnd()*pi
  }
 }
 function redraw(i){
  const a=area,b=plantAt(i),wet=b?.wet||rains(farm.day),prepared=tilled(i);
  const cut=!b&&!prepared&&!!farmworks.d.stubble?.[i];
  const key=(b?b.id+'-'+b.age+'-'+wet+'-'+b.stress:(prepared?'rows':cut?'stubble':'empty')+(i%3))+'-'+soilCare.tier(i)+'-'+soilCare.weeds(i)+'/'+(i%3)+'/'+Number(!!croft.d.marks[i])+'/'+Number(!!south.drained(i));
  if(!a.tiles.has(key)){
   const p=group(null);
   bedSurface(p,wet,b||prepared,i);if(b&&!b.age)valleyWorks.seed(p);yards.terrain(p,i,wet,b||prepared);
   if(b||cut)fieldCrop(p,b,i);
   if(b){
    if(ready(b))for(const s of [-1,1])for(const t of [-1,1]){
     box(p,brass,s*.88,.203,t*2.047,.083,.035,.59);
     box(p,brass,s*.705,.203,t*2.305,.397,.035,.079)
    }
   }
   soilCare.decorate(p,i,true);if(b?.stress)estate.warning(p,b.stress);
   bake(p,false,horizon.leaves);a.tiles.set(key,p.children[0])
  }
  a.cells[i]?.removeFromParent();
  const mesh=a.cells[i]=a.tiles.get(key).clone();
  const f=a.fieldOf[i];
  mesh.position.set(laneX(f,laneOf(i))+(1-i%3)*2,0,center(f,i));a.scene.add(mesh);
  if(a.country)farmroutes.row(a,i)
 }
 const ui=document.createElement('section');
 ui.id='acres';ui.hidden=true;
 ui.innerHTML='<div class="acTop"><div class="acLeft"><button id="acBack">'+icon('exit')+' Farm</button><button id="acView">'+icon('acresCamera')+'<span>Follow</span></button></div>'+
  '<button id="acMap"><span></span><small></small></button><div class="acNav"><button id="acCab" hidden>'+icon('cabWheel')+'<span>Cab</span></button><button id="acYard" aria-label="Farmstead">'+icon('barn')+'<span>Farmstead</span></button><button id="acGuide" aria-label="How to play">?</button></div></div>'+
  '<div id="acNotice" role="status"></div>'+
  '<div id="acStick" aria-label="Steer"><i></i></div>'+
  '<div id="acSide"><div id="acMode" hidden role="group" aria-label="Field work (F)"><button id="acWidth" hidden title="Change working width"></button><button id="acManual" title="Steer the tractor yourself (F)">'+icon('cabWheel')+'Manual</button><button id="acAuto" title="Drive all remaining passes (F)">Auto</button></div>'+
  '<button id="acGrain"></button><button id="acHaul"></button><button id="acRide"></button><button id="acWater"></button></div>'+
  '<div id="acBar"><div id="acTools">'+tools.map(k=>'<button id="ac'+k+'">'+icon(k)+'<span>'+equipment(k)[0]+'</span></button>').join('')+'</div>'+
  '<button id="acNext" hidden>Next pass</button><button id="acRun"></button></div>';
 document.body.append(ui);
 const button=id=>$('#ac'+id);
 const moveKeys=new Set();
 function notice(msg,seconds=3){
  const el=button('Notice');if(msg)$('#roadName').hidden=true;el.textContent=msg;el.hidden=!msg;area.timer=seconds
 }
 function status(f,compact=false){
  if(f.hay)return hay.status(f);
  let plants=f.ids.map(plantAt),ripe=plants.filter(ready).length,thirst=plants.filter(dry).length,
   empty=plants.filter(b=>!b).length,prepared=f.ids.filter(tilled).length;
  const weeds=f.ids.filter(soilCare.weeds).length;
  const stressed=plants.filter(b=>b?.stress).length;
  const details=[stressed&&stressed+' need care',weeds&&weeds+' weedy',ripe&&ripe+' ripe',thirst&&thirst+' dry',prepared&&prepared+' plowed',empty>prepared&&(empty-prepared)+' empty',
   f.count>empty+ripe+thirst&&(f.count-empty-ripe-thirst)+' growing'].filter(Boolean);
  return compact&&details.length>3?details.slice(0,2).join(' · ')+' …':details.join(' · ')
 }
 // A guided trip always goes through the wide lane before entering a gate.
 // A parked tractor is a saved location. Standing beside it never checks it out.
 const sites={silo:'Grain silos',barn:'Sunny Barn',cow:'Clover pasture',sheep:'Cloud pasture',hen:'Hen run',shed:'Farm garage'};
 const nighttime=()=>farm.minutes>=1140;
 function farmMenu(){
  if(!area||area.job||area.trip)return;
  if(area.utility==='country')return farmroutes.menu(area);
  if(area.utility){area.utility=null;halt();paint();saveFarm()}
  if(area.operator)return harvestDesk();
  halt();dialog('Farmstead','barn','farmBook');
  note('Broad Acres  ·  '+formatTime()+'  ·  '+(nighttime()?'Animals are in for the night.':'Tap an animal to say hello.'));
  option('tractor','Farm garage',!kit.tractor?'Step inside and see where your tools go':(kit.parked?'Tractor parked':'Tractor out')+'  ·  '+tools.filter(k=>kit[k]&&kit.tool!==k).length+' tools stored',()=>journey('shed'));
  option('barn','Sunny Barn','Visit the stalls  ·  '+ranch.choreText(),()=>journey('barn'));
  for(const id of produce)option(id,sites[id],ranch.pens()[id].map(i=>farm.pals[i].name).join(', ')+(nighttime()?' · In the barn':''),()=>journey(id));
  option('sprout','Walk to field',area.field.name+'  ·  '+status(area.field),()=>{closePanel();target(area.field)});
  option('cow','My herd',ranch.space()+' · Care & nursery',()=>ranch.book());
  if(kit.tractor&&!kit.parked)option('tractor','Park tractor','Drive into the garage and store the attachment',park);
  option('orders','Farm office','Field map, planning and yard design',fieldDesk.office);
  estate.link();horizon.link();workers.link();silos.farmLink();grainLink();hayLink();
  soilCare.compostLink();
  option('compass','How to play','Driving and animal care',guide);
  option('wheat','All fields & land','Choose a field or expand the farm',overview)
 }
 function shed(){
  const a=area;
  if(!a||a.trip||a.job)return;
  const size=id=>fleet.widest(id)>1?' · '+fleet.width(id)*3+' rows':'';
  halt();dialog('Farm garage','tractor','farmBook');
  if(!a.driving&&a.site==='shed')option('boot','Back inside','Walk around the garage',()=>garage.enter(a));
  if(a.driving&&a.site==='shed')option('boot','Walk inside','Leave your tractor at the door',()=>{closePanel();ride();garage.enter(a)});
  option('tractor','Service','Repairs, tyres, paint and fuel',steward.shop);
  garage.inventoryLink();
  note(kit.tractor?(kit.parked?equipment('tractor')[0]+' is parked in the garage.':'Your tractor is out.')+' '+(kit.tool?equipment(kit.tool)[0]+' attached'+size(kit.tool):'Hitch empty.'):'Your garage is ready. Buy a tractor and tools in town.');
  if(kit.tractor){
   if(kit.parked)option('tractor','Drive out','Leave the garage and drive to '+a.field.name,()=>{closePanel();driveOut(a.field)});
   else option('tractor','Park tractor','Store the attached tool and park inside',park);
   if(kit.tool)option(kit.tool,'Store '+equipment(kit.tool)[0].toLowerCase(),'Put it back in the garage',()=>hitch(null));
   for(const id of tools)if(kit[id]&&id!==kit.tool&&id!==kit.dropped?.id){
    option(id,'Attach '+equipment(id)[0].toLowerCase(),'In the garage'+size(id)+(kit.tool?'  ·  Swaps with '+equipment(kit.tool)[0].toLowerCase():''),()=>garage.couple(a,id))
   }
  }
  grainLink();hayLink();
  option('town','Visit Copper Tools','Shop for a tractor or more attachments',dealer);
  option('barn','Around the farmstead','Barn, animals and fields',farmMenu)
 }
 function hitch(id){
  if(!kit.tractor||id&&!kit[id])return;
  motor.equip(area,id);area.tow=false;kit.tool=id;paint();saveFarm();closePanel();
  notice(id?equipment(id)[0]+' attached'+(fleet.widest(id)>1?' · '+toolSpan()*3+' rows':''):'Tool stored in the garage.')
 }
 function trip(points,label,done){
  const a=area;
  closePanel();halt();a.trip={points,label,done};a.goal=points.shift();notice('');paint()
 }
 function routeLane(a){
  const p=a.p;
  if(p.z>=-26.9)return [];
  const id=farmstead.site(p),x=id==='cow'||id==='sheep'?-25:id==='hen'?0:p.x;
  return [V(x,0,p.z),V(x,0,-25.7)]
 }
 // Return from the southern fields by the wheel tracks between the blocks.
 function toYard(a,z=-25.7){
  const p=a.p;
  if(p.z< -26.9)return routeLane(a);
  if(p.z>193)return county.route(p,V(10,0,z));
  if(p.z>=85)return [...south.exit(p),V(roadNear(p.x),0,z)];
  if(p.z<5||p.x< -28)return [V(p.x,0,z)];
  const x=roadNear(p.x),cross=p.z>67?83:p.z>32?47:12.4;
  return [V(p.x,0,cross),V(x,0,cross),V(x,0,z)]
 }
 const roadNear=x=>clamp(10+38*Math.round((x-10)/38),-28,86);
 function journey(id){
  if(!area||area.job||area.trip)return;
  const a=area,[x,z]=farmstead.stops[id];
  a.tow=false;
  if(id!=='shed'&&a.driving)ride();
  if(id===a.site&&dist(a.p,{x,z})<.72){closePanel();return siteAction(id)}
  const path=toYard(a);
  a.view.orbit=false;
  path.push(V(x,0,-25.7),V(x,0,z));
  trip(path,sites[id],()=>{
   a.yaw=pi;
   if(id==='shed')return siteAction(id);
   notice(id==='silo'?'Tap Silos to store grain or check prices.':id==='barn'?'Tap Enter barn to visit the stalls.':nighttime()?'The animals are in Sunny Barn.':'Tap an animal or choose Care.')
  })
 }
 function park(){
  const a=area;
  if(!a||!kit.tractor||kit.parked||a.trip||a.job)return;
  if(!a.driving)ride();
  a.tow=false;
  const path=a.site==='shed'?[V(a.p.x,0,-31)]:[...toYard(a),V(14,0,-25.7)];
  path.push(V(14,0,-33.5),V(14,0,-42));
  trip(path,'Parking',()=>{
   a.driving=false;kit.parked=true;kit.tool=null;motor.equip(a);
   model.root.position.set(14,.138,-42);model.root.rotation.y=0;
   a.p.set(14,0,-34);a.yaw=pi;sound.motor(null);saveFarm();
   notice('Tractor and tools stored in the garage.')
  });
  a.trip.parking=true
 }
 function driveOut(f){
  const a=area;if(!kit.parked||!kit.tractor||a.job||a.trip)return;
  a.p.set(14,0,-42);a.yaw=0;a.driving=true;a.view.orbit=false;
  const points=[V(14,0,-34),V(14,0,-25.7)];
  if(f){select(f);points.push(...(f.hay?[V(-28,0,-21),V(-28,0,12.4),V(f.x,0,12.4),V(f.x,0,8)]:approach(a,f,true)))}
  trip(points,'Driving out',()=>f&&!f.hay?linedUp(a,f):notice(kit.tool?equipment(kit.tool)[0]+' attached.':'Choose a tool when you reach a field.'));
  a.trip.exiting=true;kit.parked=false;saveFarm()
 }
 function nextLeg(a){
  const t=a.trip;
  if(t.points.length){
   a.goal=t.points.shift();
   if(t.parking&&a.goal.z===-42){
    t.label='Reversing';kit.tool=null;paint();saveFarm()
   }
   return
  }
  a.trip=null;a.goal=null;t.done?.();if(a===area)paint()
 }
 function siteAction(id){
  if(!id||area.job||area.trip)return;
  if(id==='silo'){halt();return silos.open()}
  if(id==='shed')return area.driving?shed():garage.enter(area);
  if(id==='barn'||nighttime()){
   leave();farm.fromAcres=true;enterRoom('barn');sound.play('door');return
  }
  halt();sound.motor(null);ranch.pen(id)
 }
 function pet(id){
  const a=area;
  if(!a)return;
  if(produce.includes(id))sound.play(id);notice(farm.pals[id].name+'  ·  '+farm.pals[id].bond/2+' of 5 hearts');
  if(a.ranch.animals[id]){
   const at=a.ranch.animals[id].rig.root.position;
   if(!a.driving&&dist(a.p,at)<3){
    a.yaw=Math.atan2(at.x-a.p.x,at.z-a.p.z);a.pat=1
   }
  }
 }
 function atLane(a){
  return !a.driving&&!a.utility&&!a.job&&!a.trip&&!a.operator&&a.p.z< -16&&Math.abs(a.p.x-25.6)<4.3
 }
 function updateSite(a){
  const lane=atLane(a);
  if(a.byLane!==lane){a.byLane=lane;paint()}
  const site=a.utility?null:farmstead.site(a.p);
  if(site!==a.site){a.site=site;paint()}
 }
 function hayLink(){
  option('hay','Hay meadows',hay.summary(),hayMenu).classList.add('acresLink')
 }
 function hayMenu(){
  if(area){if(area.job||area.trip||area.unloading)return;halt()}
  dialog('Hay meadows','hay','farmBook');
  const card=document.createElement('div');card.className='hayCard';
  card.innerHTML='<div>'+icon('trailer')+'<span>Trailer<small>'+hay.load()+' of 4 bales</small></span></div><div>'+icon('barn')+'<span>Hayloft<small>'+hay.words(farm.hay.loft)+'</small></span></div>';
  content.append(card);
  option('baler','Forage yard','Tedding, raking, wrapping and straw',()=>farmworks.forage());
  if(hay.load())option('trailer','Haul to Sunny Barn','Take '+hay.words(hay.load())+' to the loading area',haul).classList.add('acresLink');
  if(farm.hay.loft||hay.served())option('cow','Feed the herd',hay.served()?'Meadow hay served today':'One bale feeds everyone for a day',()=>ranch.book('care'));
  for(const f of hay.meadows){
   const k=hay.next(f);
   option('hay',f.name,status(f)+(k?' · '+(owned(k)?'Use ':'Buy ')+equipment(k)[0].toLowerCase():''),()=>meadow(f))
  }
  note('Mow the tall grass, bale the cut rows, then load your trailer. Haul the bales to Sunny Barn and tap Unload. Grass grows back three nights after mowing.');
  option('tractor','Visit Copper Tools',kit.tractor?hay.tools.filter(owned).length+' of 3 hay tools · '+farm.coins+' coins':'Rowan tractor required · 180 coins',dealer);
  if(area)option('sprout','All fields & land','Return to the crop fields',overview)
 }
 function meadow(f){
  closePanel();
  if(area)area.tow=false;
  const id=hay.next(f);
  if(id&&owned(id))kit.tool=id;
  kit.field=sections.indexOf(f);
  if(!area)return visit('meadow');
  if(kit.parked)return driveOut(f);
  if(kit.tractor&&!area.driving)ride();
  target(f);saveFarm()
 }
 const atLoft=a=>a.driving&&kit.tool==='trailer'&&a.site==='barn'&&a.p.z< -21.55&&a.p.z>=-26.86;
 function haul(){
  if(!hay.load()||!kit.trailer||!kit.tractor)return;
  closePanel();
  if(!area)return visit('haul');
  const a=area;
  if(a.trip||a.job||a.unloading)return;
  if(!a.driving&&!kit.parked)ride();
  a.tow=false;kit.tool='trailer';
  const path=[];
  if(kit.parked){
   kit.parked=false;a.driving=true;a.p.set(14,0,-42);a.yaw=0;
   path.push(V(14,0,-33),V(14,0,-24.4))
  }else if(a.p.z< -26.85||a.p.z> -20){
   // Approach along the end of the meadow or a crop lane.
   path.push(...toYard(a,-24.4))
  }
  path.push(V(-20,0,-24.4),V(-10.44,0,-24.4));
  trip(path,'Sunny Barn',()=>notice('Tap Unload to put your hay in the loft.',5));
  a.trip.exiting=true;saveFarm()
 }
 function unload(){
  const a=area;
  if(!atLoft(a)||!hay.load()||a.unloading||a.trip||a.job)return;
  halt();notice('');
  a.unloading={start:a.time,total:hay.load()};paint()
 }
 function atSilo(){return area?.site==='silo'}
 function refreshSilos(){if(area)paint()}
 function backToField(){
  closePanel();if(!area)return;
  if(kit.parked)return driveOut(area.field);
  if(kit.tractor&&!area.driving)ride();
  target(area.field)
 }
 function siloLink(){
  const a=area,n=fleet.count();if(!a||!n||!kit.wagon)return;
  const at=a.tow&&atSilo(),qty=Math.min(n,silos.free());
  const detail=qty?qty+' to storage · +'+qty*3+' coins'+(qty<n?' · '+(n-qty)+' stay loaded':''):'Take out grain or expand first. Your load is safe.';
  option('wagon',!qty?'Silos full':at?'Unload into silos':'Haul to grain silos',detail,()=>at?tipGrain(true):haulGrain(true),!qty).classList.add('acresLink')
 }
 function grainLink(){
  if(!kit.wagon)return;
  option('wagon',fleet.current('wagon')[0]+' · '+fleet.count()+'/'+fleet.capacity(),
   fleet.count()?'Haul to silos or barn · +'+fleet.fee()+' coins':kit.directGrain?'Grain goes straight to your bag':'Loads all eight grain crops',grainPanel)
 }
 function grainPanel(){
  const a=area;
  if(!a||a.job||a.trip||a.unloading)return;
  if(a.operator||!kit.wagon)return harvestDesk();
  halt();dialog(fleet.current('wagon')[0],'wagon','farmBook');
  if(fleet.combined())option('combine','Harvest crew',harvest.status(),harvestDesk);
  const n=fleet.count();
  const card=document.createElement('div');card.className='hayCard';
  card.innerHTML='<div>'+icon('wagon')+'<span>'+n+' / '+fleet.capacity()+'<small>Grain loaded</small></span></div><div>'+icon('coin')+'<span>+'+fleet.fee()+' coins<small>Hauling bonus</small></span></div>';
  content.append(card);
  if(n){
   note(fleet.stacks().map(x=>x.name+' × '+x.n).join(' · '));
   siloLink();
   option('barn',atGrainBay(a)?'Unload grain':'Haul to Sunny Barn','Tip the load into your bag. Keep every grade and earn 3 coins per grain.',()=>atGrainBay(a)?tipGrain():haulGrain()).classList.add('acresLink')
  }
  silos.farmLink();
  if(a.tow)option('wagon','Unhitch trailer','Keep your load and return to your tools',()=>{a.tow=false;closePanel();paint()});
  else if(!kit.parked)option('tractor','Tow it myself','Blue marks for silos, yellow for Sunny Barn. Tap Grain to unhitch.',()=>{
   closePanel();if(!a.driving)ride();a.tow=true;paint();
   notice('Blue marks west for silos · Yellow marks for Sunny Barn',5)
  });
  note('Combines fill a tank. Use Harvest crew to unload. Basic harvesters fill the trailer, with overflow in your bag.');
  option(kit.directGrain?'wagon':'wheat',kit.directGrain?'Load trailer again':'Send new grain to bag',kit.directGrain?'Now sending new grain straight to your bag':'Now loading the trailer at harvest',()=>{
   kit.directGrain=!kit.directGrain;saveFarm();grainPanel()
  });
  option('sprout','Back to fields',a.field.name,()=>{closePanel();paint()})
 }
 function haulGrain(silo=false){
  const a=area;
  if(!a||!fleet.count()||a.trip||a.job||a.unloading)return;
  if(silo&&!silos.free())return silos.open('Your silos are full.');
  closePanel();
  if(!a.driving&&!kit.parked)ride();
  const path=[];
  if(kit.parked){
   kit.parked=false;a.driving=true;a.p.set(14,0,-42);a.yaw=0;
   path.push(V(14,0,-33),V(14,0,-24))
  }else path.push(...toYard(a,-24));
  // Approach from the west so the tipping bed stops over the intake.
  if(silo)path.push(V(-49.4,0,-24),V([-40,-39.47,-38.28,-36.8,-35.21][kit.wagon],0,-24));
  else path.push(V(-21,0,-24),V(-8,0,-24));
  a.tow=false;
  trip(path,silo?'Grain silos':'Hauling grain',()=>{a.yaw=pi/2;tipGrain(silo)});
  a.trip.silo=silo;a.trip.grain=true;a.trip.exiting=true;paint();saveFarm()
 }
 const hauling=a=>!!(a.tow||a.trip?.grain||a.unloading?.grain);
 const atGrainBay=a=>a.tow&&a.site==='barn'&&fleet.count()>0;
 function tipGrain(silo=false){
  const a=area;
  if(!a||!fleet.count()||a.unloading||a.trip||a.job)return;
  closePanel();halt();a.tow=false;notice('');
  const total=fleet.count(),qty=silo?Math.min(total,silos.free()):total;
  if(!qty){a.tow=true;paint();return silos.open('Your silos are full.')}
  a.unloading={grain:true,silo,start:a.time,total,qty};paint()
 }
 function showGrain(a,locked){
  const bar=button('Grain');
  bar.hidden=!kit.wagon||!!a.trip||!!a.unloading||(!a.tow&&(a.job?a.job.id!=='header':(!a.driving||a.field.hay||!!a.site)&&!fleet.count()));
  if(!kit.wagon)return;
  const amount=fleet.count();
  bar.disabled=locked;bar.innerHTML=icon('wagon')+' Grain '+amount+'/'+fleet.capacity();
  const trailer=model?.wagon;
  if(!trailer)return;
  if(hauling(a)){
   trailer.root.visible=true;
   if(a.unloading){
    button('Run').textContent='Tipping…';$('#acMap small').textContent=(a.unloading.silo?'To silos':'To bag')+' · +'+a.unloading.qty*3+' coins'
   }else if(a.tow&&!a.trip){
    for(const key of ['Tools','Haul','Ride','Water'])button(key).hidden=true;
    button('Run').classList.remove('idle');
    button('Run').textContent=atSilo()&&amount?(silos.free()?'Store':'Silos full'):atGrainBay(a)?'Unload':amount?'Haul…':'Unhitch';
    $('#acMap small').textContent=atSilo()?silos.summary():atGrainBay(a)?'Ready to tip · +'+fleet.fee()+' coins':'Grain trailer · '+amount+'/'+fleet.capacity()
   }else if(a.trip?.grain)$('#acMap small').textContent=amount+' grain · '+(a.trip.silo?'Silos':'Sunny Barn');
  }else{
   a.trailYaw=undefined;
   trailer.root.visible=!a.field.hay&&!!a.driving&&!a.site&&kit.tool==='header'&&(!kit.directGrain||!!amount);
   trailer.root.position.set(a.field.x-a.field.half-2.23,.029,a.field.south-1.6);
   trailer.root.rotation.y=0;
   trailer.fill(amount/fleet.capacity());trailer.spill(0)
  }
 }
 function towGrain(a,dt,speed){
  const w=model.wagon;
  const heading=motor.trailer(a.trailYaw,a.yaw,speed,dt,a.backing);
  a.trailYaw=a.yaw+clamp(Math.atan2(Math.sin(heading-a.yaw),Math.cos(heading-a.yaw)),-.824,.824);
  w.root.position.set(a.p.x-1.45*Math.sin(a.yaw),model.root.position.y,a.p.z-1.45*Math.cos(a.yaw));
  w.root.rotation.y=a.trailYaw;
  for(const {hub,r} of w.wheels)hub.rotation.x+=(a.backing?-1:1)*speed*dt/r;
  const t=a.unloading?(a.time-a.unloading.start)/2.45:0;
  w.spill(t);
  const remaining=fleet.count()-(a.unloading?.qty||0)*clamp(t*3-1.04,0,1);
  w.fill(remaining/fleet.capacity(),.607*clamp(Math.min(t,1-t)*3,0,1));
  if(t>=1){
   const msg=fleet.unload(a.unloading.silo);a.unloading=null;if(a.operator)a.tow=true;paint();notice(msg,5)
  }
 }
 function paintHay(a,btn,locked){
  const f=a.field,n=hay.load(),bar=button('Haul');
  bar.hidden=locked||!n||atLoft(a)||(!a.driving&&a.site!=='shed');
  bar.innerHTML=icon('trailer')+(kit.wagon?' Hay ':' Haul ')+n+'/4';
  btn.disabled=!!a.unloading;
  if(a.unloading){
   btn.classList.remove('stop','idle');btn.textContent='Unloading…';
   $('#acMap small').textContent='Filling the hayloft';return
  }
  if(locked)return;
  if(atLoft(a)&&n){
   btn.classList.remove('idle');btn.textContent='Unload '+n;
   $('#acMap small').textContent=hay.summary()
  }else if(!a.site&&a.driving&&f.hay){
   btn.classList.remove('idle');btn.textContent=hay.action(f,kit.tool,owned);
   if(btn.textContent==='Haul hay')bar.hidden=true;
   if(kit.tool==='trailer')$('#acMap small').textContent=hay.status(f)+' · '+n+'/4 loaded'
  }else if(!a.site&&a.driving&&hay.tools.includes(kit.tool)){
   btn.classList.remove('idle');btn.textContent='Meadows'
  }
 }
 // Each strip is three plots wide. Mirror the on-ground order within each
 // strip, keeping west on the left even when the tractor heads south.
 function plotMap(f,job){
  let strips='';
  for(let l=0;l<f.passes;l++){
   let cells='';
   const line=f.custom?Array.from({length:12},(_,k)=>f.first+l*12+k):strip(f,l);
   for(const i of line.reverse()){
    if(f.custom&&!f.ids.includes(i)){cells+='<i style="opacity:0"></i>';continue}
    const b=plantAt(i);
    const state=job?job.hit.has(i)?'done':job.ids.includes(i)?'todo':'skip':
     soilCare.weeds(i)?'weedy':!b?tilled(i)?'plowed':'bare':ready(b)?'ripe':dry(b)?'dry':'growing';
    cells+='<i class="'+state+'"></i>'
   }
   strips+='<b class="acStrip'+(job&&Math.floor(l/job.span)===job.lane?' active':'')+'">'+cells+'</b>'
  }
  return '<b class="acGrid lanes'+f.passes+'" aria-hidden="true">'+strips+'</b>'
 }
 function fieldCards(a){
  const group=document.createElement('div');
  group.className='acFields';
  for(const f of sections){
   if(f.hay||!open(f))continue;
   const n=sections.indexOf(f),current=f===a.field,card=document.createElement('button');
   const kinds=[...new Set(f.ids.map(plantAt).filter(Boolean).map(b=>b.id))];
   const crop=kinds.length?seeds[kinds[0]].name+(kinds.length>1?' +'+(kinds.length-1):''):'Soil';
   const label=kinds.length?icon(seeds[kinds[0]].icon)+crop:icon('sprout')+crop;
   const action=a.driving?'Line up':'Walk here';
   card.className='acField';
   card.style.setProperty('--paint',fieldPaint[n]);
   if(current)card.setAttribute('aria-current','true');
   card.setAttribute('aria-label',[f.name,'Field '+(n+1),countText(passCount(f)),f.count+' plots',...kinds.map(id=>seeds[id].name),status(f),action].join(', '));
   card.innerHTML='<strong><b>'+(n+1)+'</b>'+f.name+'</strong>'+
    '<span class="acCrop">'+label+'</span>'+plotMap(f)+
    '<span class="acPassCount">'+countText(passCount(f))+' · '+f.count+' plots</span>'+
    '<small>'+status(f)+'</small><em>'+action+' '+icon('next')+'</em>';
   card.onclick=()=>{closePanel();target(f)};
   group.append(card)
  }
  content.append(group)
 }
 const priceOf=f=>f.size*(f.passes===3?15:25);
 function landOffice(){
  if(!area||area.job||area.trip||area.unloading)return;
  halt();dialog('Buy land','sprout','farmBook acLand');
  option('build','South Plains','Custom fields and buildings',()=>south.plan());
  option('barn','Neighbouring farms','Willow Bank and Alder Vale',estate.business);
  note(farm.coins+' coins · '+plotCount()+' of '+648+' plots');
  const lots=ownedFields().sort((a,b)=>Number(b===area.field)-Number(a===area.field));
  for(const f of lots){
   if(f.remote){option('atlas',f.name,'Regional holding · 36 plots',()=>county.map());continue}
   if(f.custom){option('sprout',f.name+' · '+f.count+' plots','Change field shape in South Plains',()=>south.plan(f.index));continue}
   const full=f.passes===maxPasses;
   const row=option('sprout',f.name+' · '+(full?'Full size':priceOf(f)+' coins'),
    full?f.count+' plots · '+maxPasses+' strips':f.count+' → '+(f.count+f.size)+' plots · Add strip '+(f.passes+1),()=>survey(f),full);
   row.dataset.expand=f.index;
   row.style.setProperty('--paint',fieldPaint[f.index]);
   row.firstElementChild.outerHTML='<b class="acLot">'+(f.index+1)+'</b>'
  }
  if(lots.some(f=>!f.custom&&!f.remote&&f.passes<maxPasses))note('Orange flags mark the next strip. Use a tractor or hire workers to farm it.');
  if(lots.length<cropFields.length)note('New fields');
  for(const f of cropFields){
   if(open(f)||f.estate||f.custom||f.remote)continue;
   if(f.first<gardenSize){
    if(f.first===farm.beds.length)option('coin',f.name+' · '+fields[f.index].price+' coins','Add 6 garden plots and open an 18-plot field at the garden',()=>{leave();fieldPanel()})
   }else if(f.first===gardenSize+kit.long.length){
    const need=!kit.tractor||!basics.every(owned)?'Tractor, plow, drill & harvester required':farm.level!==2?'Install irrigation at Copper Tools':'';
    option('coin',f.name+' · '+f.price+' coins','36 plots · '+(need||'3 strips with irrigation'),()=>survey(f),!!need)
   }
  }
  option('exit','Back to fields','',overview)
 }
 function survey(f){
  const adding=open(f),passes=adding?f.passes:0,cost=adding?priceOf(f):f.price;
  const after=adding?passes+1:3;
  if(!area||f.custom||f.remote||passes>=maxPasses||greenroads.busy(area))return;
  dialog(f.name,'sprout','farmBook acLand');
  const preview=document.createElement('div');preview.className='acSurvey';
  preview.innerHTML=Array.from({length:after},(_,l)=>'<div class="'+(l<passes?'owned':'new')+'"><strong>'+(l<passes?l+1:'+')+'</strong></div>').join('');
  preview.setAttribute('aria-hidden','true');content.append(preview);
  note((adding?'Add '+f.size+' plots along the east edge. Your crops stay in place.':'Open a new irrigated field south of the main road.')+' You’ll have '+after*f.size+' plots across '+after+' strips.');
  const balance=farm.coins-cost;
  option('coin','Buy for '+cost+' coins',balance<0?'Save '+(-balance)+' more coins':balance+' coins left after purchase',()=>{
   if(!area||area.job||area.trip||area.unloading||open(f)!==adding||farm.coins<cost)return;
   if(adding?f.passes!==passes:f.first!==gardenSize+kit.long.length||!kit.tractor||!basics.every(owned)||farm.level!==2)return;
   const previous=kit.field;
   if(adding){kit.expansions[f.index]=after-3;layout(f)}
   else kit.long.push(...Array(f.size).fill(null));
   kit.field=f.index;farm.coins-=cost;saveFarm();
   if(!canSave){
    farm.coins+=cost;kit.field=previous;
    if(adding){
     for(const i of f.ids.slice(-f.size))delete kit.extra[i];
     kit.expansions[f.index]=passes-3;layout(f)
    }else kit.long.length-=f.size;
    landOffice();note('Could not save. No coins were spent.');return
   }
   closePanel();leave();enter();
   notice(f.name+' · '+f.count+' plots · '+f.passes+' strips',4)
  },balance<0);
  option('exit','Back to land','',landOffice)
 }
 function overview(){
  const a=area;
  if(a.job||a.trip)return;
  if(a.operator)return harvestDesk();
  halt();dialog('Broad Acres','sprout','farmBook acresBook');
  note(dateOf(farm.day)+'  ·  '+formatTime()+'  ·  '+farm.coins+' coins  ·  '+plotCount()+' / '+648+' plots');
  if(toolSpan()>1)note(fleet.label(kit.tool,toolSpan())+' · Pass counts use the fitted width.');
  greenroads.links();option('compass','Drive help','Cruise and turning',greenroads.assist);estate.link();fieldCards(a);
  option('coin','Buy land','Widen a field or open new land',landOffice).classList.add('acBuy');
  option('earth','Soil health',soilCare.summary(),()=>soilCare.book(a.field.hay?sections[0]:a.field)).classList.add('acresLink');
  workers.link();
  option('barn','Farmstead','Farm garage, Sunny Barn and pastures',farmMenu);
  silos.farmLink();grainLink();hayLink();

  option('tractor','Visit Copper Tools','Shop for machinery, wide attachments and irrigation',dealer)
 }
 function guide(){
  halt();dialog('Driving at Broad Acres','tractor','farmBook');
  option('menu','System','Difficulty, speed and controls',play.open);
  note(simpleUI.on?'Open Menu for the farmstead, GPS, camera and machine controls. Pick Walk to hop out. Tap Tools to change attachments.':'Tap the barn icon to visit the farmstead. Park at the shed, or tap a pasture animal for daily care.');
  note('Tap the ground to move, drag the stick or use the arrow keys. Tap the field name for a crop map or to buy land.');
  note('Tap a numbered sign or field card to line up. Each strip is 3 rows wide. Gold marks the plots still to do. The outlined strips show your pass. The map faces north.');
  note('Buy wide attachments at Copper Tools. '+(simpleUI.on?'Tap Tools, then Width':'Tap the row count beside Manual')+' to change width before a job. The wings retract on the last pass if needed.');
  note('Tap Cab or press V to sit behind the wheel. Tap Outside or press V again to switch back, even during a pass.');
  note('In the cab, push up to drive, down to reverse and left or right to steer. Drag to look around. '+(simpleUI.on?'Tap Menu, then Camera':'Tap Centre')+' or press C to look ahead. The Road camera follows from behind and uses cab steering too.');
  note('Outside, drag left or right to look all the way around. Drag up or down to tilt. Pinch or scroll to zoom. The stick and arrow keys follow your view.');
  note(simpleUI.on?'Tap Auto to switch to Manual. Tap Manual to go back to Auto. You can switch while working.':'Tap Reset or press C to face north again. Tap the camera to switch between Follow, High and Near.');
  note('Manual · Pick a crop tool, tap the green button, then steer over the gold markers. The plow and seed drill work behind you. A combine cuts in front.');
  note('At the end, turn yourself or tap Next pass (N). Line up brings you back for missed plots. Buy land adds up to two strips to each field.');
  note('Auto · The tractor steers and turns for you. Switch with F or tap either mode during a pass. Stop lifts the tool and keeps your work. Hay meadows use Auto.');
  note('Tap Tank to unload your combine or hire a driver. Tap Grain to haul a trailer. Blue marks at the west silos store grain. Yellow marks at Sunny Barn put it in your bag.');
  estate.link();
  silos.farmLink();
  grainLink();hayLink();
  for(const k of tools)option(k,equipment(k)[0]+'  ·  '+(owned(k)?'Owned':equipment(k)[1]+' coins'),equipment(k)[2],owned(k)?()=>{closePanel();choose(k)}:dealer);
  note('Your garden plots are shared. Use your can in Broad Acres, hire help or use rain or irrigation. Crops grow overnight. The clock pauses while you are here.');
  option('tractor','Visit Copper Tools','Walk to the town showroom',dealer);
  option('sprout','Fields & land','Choose your next field',overview)
 }
 // Manual and guided passes share the same field, stock and rewards.
 // Limited supplies cap the count, never which end you can start from.
 function eligible(f,id,zone=area?.routeZone){
  if(f.hay)return hay.available(f,id);
  if(id==='spreader')return f.ids.filter(soilCare.canFeed);
  return f.ids.filter(i=>(!zone||!f.custom||croft.section(i)===zone)&&(id==='plow'?!plantAt(i)&&!tilled(i):id==='drill'?tilled(i):id==='header'&&ready(plantAt(i))))
 }
 function available(f,id){
  const ids=eligible(f,id);
  if(f.hay)return ids;
  const stock=id==='drill'?croft.supply(kit.seed):id==='spreader'?soilCare.stock(kit.mix):ids.length;
  return ids.slice(0,stock||0)
 }
 const canSteer=a=>!a.transfer&&a.utility!=='wash'&&(!a.job||a.job.manual&&a.job.working)&&!a.trip&&!a.unloading;
 function setPassMode(auto){
  const a=area;
  if(!a||panel.open||button('Mode').hidden||auto===!!kit.autoPass)return;
  if(!estate.saveChange(()=>{kit.autoPass=auto;return true}))return notice(estate.retry(),5);
  if(a.job)startPass(a,a.job);
  else{
   paint();
   notice(auto?'Auto · Start a pass and the tractor will steer.':'Manual · Start a pass, then steer over the markers.')
  }
 }
 function assist(auto){
  kit.autoPass=auto;
  if(!area)return;
  if(area.job&&!area.field.hay&&area.job.manual===auto)startPass(area,area.job);
  else paint()
 }
 button('Manual').onclick=()=>setPassMode(false);
 button('Auto').onclick=()=>setPassMode(true);
 // Strips are permanent land records. Passes group them for this implement.
 // A partial eastern pass gets its own centre line and working width.
 const toolSpan=()=>fleet.width(kit.tool);
 const passCount=(f,w=toolSpan())=>Math.ceil(f.passes/w);
 const passWidth=(f,l,w=toolSpan())=>Math.min(w,f.passes-l*w);
 const passOf=(i,w)=>Math.floor(laneOf(i)/w);
 const passX=(f,l,w=toolSpan())=>f.hay?f.x:laneX(f,l*w+(passWidth(f,l,w)-1)/2);
 const countText=n=>n+(n===1?' pass':' passes');
 function workingWidth(a){
  const f=a.field,j=a.job;
  if(f.hay||a.site||a.trip||a.tow||toolSpan()===1||j?.turn?.length>2)return 1;
  if(j)return passWidth(f,j.lane,j.span);
  if(Math.abs(a.p.x-f.x)>f.half+1.5||a.p.z<f.north-6||a.p.z>f.south+6)return 1;
  return passWidth(f,nearPass(f,a.p.x,toolSpan()))
 }
 function nearPass(f,x,w){
  let best=0;
  for(let l=1;l<passCount(f,w);l++)if(Math.abs(passX(f,l,w)-x)<Math.abs(passX(f,best,w)-x))best=l;
  return best
 }
 function pendingLanes(j){
  return [...new Set(j.ids.filter(i=>!j.hit.has(i)).map(i=>passOf(i,j.span)))]
 }
 function pickLane(f,x,lanes){
  return lanes.reduce((best,l)=>Math.abs(passX(f,l)-x)<Math.abs(passX(f,best)-x)?l:best,lanes[0])
 }
 function entryLane(f){
  if(f.hay||!crops.includes(kit.tool))return 0;
  const ids=eligible(f,kit.tool);
  return ids.length?passOf(ids[0],toolSpan()):0
 }
 // Lift the implement before moving sideways. A half circle in the turning
 // lane keeps the cutter clear of crops, even for a return trip from the cab.
 function alignPass(a,j,l){
  const f=a.field,x=passX(f,l,j.span),p=a.p;
  const north=p.z<(f.north+f.south)/2,sign=north?-1:1;
  const z=north?f.north-3.6:f.south+3.6;
  const path=[],dx=x-p.x;
  j.lane=l;j.direction=-sign;j.working=false;
  if(Math.abs(dx)>.05){
   path.push(V(p.x,0,z));
   const r=Math.min(3,Math.abs(dx)/2),dir=Math.sign(dx);
   for(let i=1;i<=10;i++){
    const angle=i*pi/10;
    path.push(V((i<=5?p.x+r*dir:x-r*dir)-r*dir*Math.cos(angle),0,z+sign*r*Math.sin(angle)))
   }
  }else if((p.z-z)*sign<-.05)path.push(V(x,0,z+sign*1.95));
  path.push(V(x,0,z));
  j.turn=path;a.goal=path.shift()
 }
 function nextPass(){
  const a=area,j=a?.job;
  if(!j?.manual||!j.working||panel.open)return;
  const lanes=pendingLanes(j);
  if(!lanes.length)return;
  halt();notice('');
  alignPass(a,j,pickLane(a.field,a.p.x,lanes));paint()
 }
 button('Next').onclick=nextPass;
 function startPass(a,j){
  const f=a.field,handingOver=j.manual&&j.working;
  // Re-evaluate remaining plots on handover, retaining the original supply
  // limit and every hit. The width is locked until this job ends.
  j.ids=eligible(f,j.id,j.zone).filter(i=>!j.hit.has(i));
  j.manual=!f.hay&&!kit.autoPass;
  if(!j.manual){a.gearbox.raised=false;a.gearbox.down=true}
  j.working=j.manual;j.turn=null;
  a.job=j;
  if(j.done>=j.total||!j.ids.length)return finish(false);
  halt();notice('');
  if(f.hay){
   j.direction=a.p.z>(f.north+f.south)/2?-1:1;
   a.goal=V(f.x,0,j.direction===-1?7:f.north-3)
  }else if(j.manual){
   const lanes=pendingLanes(j),l=pickLane(f,a.p.x,lanes);
   j.lane=nearPass(f,a.p.x,j.span);
   const onEnd=a.p.z>=f.south-1||a.p.z<=f.north+1;
   if(j.span>1&&onEnd&&(Math.abs(a.p.x-passX(f,l))>.5||Math.cos(a.yaw)*(a.p.z-(f.south+f.north)/2)>0)){
    alignPass(a,j,l)
   }else{
    const tool=j.id==='header'&&model.usingCombine?'Front cutter':'Rear tool';
    notice(tool+' · Follow the gold markers. Turn or tap Next pass.',3.5)
   }
  }else{
   const l=pickLane(f,a.p.x,pendingLanes(j)),heading=Math.cos(a.yaw),dir=Math.sign(heading);
   const edge=a.p.z+dir*toolReach(j.id);
   if(handingOver&&Math.abs(a.p.x-passX(f,l))<.5&&Math.abs(heading)>.99&&
      j.ids.every(i=>passOf(i,j.span)!==l||(center(f,i)-edge)*dir>=0)){
    j.lane=l;j.direction=dir;beginRow(a,j)
   }else alignPass(a,j,l)
  }
  paint()
 }
 function beginRow(a,j){
  j.working=true;
  const f=a.field,pad=f.hay?3:3.6;
  a.goal=V(passX(f,j.lane,j.span),0,j.direction===-1?f.north-pad:f.south+pad)
 }
 function reachWaypoint(a,j){
  if(!j.working){
   if(j.turn?.length){a.goal=j.turn.shift();return}
   j.turn=null;
   if(!j.hay)a.yaw=j.direction===-1?pi:0;
   if(j.manual){
    j.working=true;
    if(a.view.cab)centreCab(a.view);
    notice('Pass '+(j.lane+1)+' ready · '+(a.view.cab?'Drive forward':a.view.orbit?'Follow the arrows':j.direction===1?'Drive down':'Drive up'),2.5)
   }else beginRow(a,j)
  }else{
   applyRow();if(!a.job)return;
   if(j.hay||j.done>=j.total)return finish(false);
   const lanes=pendingLanes(j);
   if(!lanes.length)return finish(false);
   alignPass(a,j,pickLane(a.field,a.p.x,lanes))
  }
  paint()
 }
 // One reusable mesh per target. Keep markers on the soil, clear of
 // the two plants in each plot, and remove them as the tool passes.
 function markPlots(a){
  const j=a.job;
  if(j?.manual&&!a.marks){
   const marker=group(a.scene);
   for(const s of [-1,1]){
    box(marker,0x784822,.58*s,0,0,.64,.028,.241);
    box(marker,0xffc53f,.58*s,.022,0,.56,.036,.168)
   }
   box(marker,0xffee90,0,.042,0,.351,.056,.351).rotation.y=pi/4;
   bake(marker,false);a.batched.push(marker);
   const count=Math.max(...sections.map(f=>f.count));
   a.marks=Array.from({length:count},(_,n)=>n?marker.clone():marker);
   for(const m of a.marks.slice(1))a.scene.add(m)
  }
  if(!a.marks)return;
  for(let n=0;n<a.marks.length;n++){
   const m=a.marks[n],i=j?.manual?j.ids[n]:undefined;
   m.visible=i!==undefined&&!j.hit.has(i);
   if(m.visible){m.position.copy(a.cells[i].position);m.position.y=.202}
  }
 }
 // One pair of entrance arrows per planned pass. Reuse the same arrows
 // as tools change, including the narrower pass along the east boundary.
 function guides(a,f){
  if(f.hay){for(const g of a.arrows||[])g.visible=false;return}
  if(!a.arrows){
   a.arrows=Array.from({length:maxPasses*2},(_,i)=>{
    const g=group(a.scene),side=i%2?1:-1;
    for(const dir of [-1,1])for(const k of [0,.54]){
     const z=side*(.68+k);
     box(g,0x956129,dir*.306,.025,z,.825,.023,.257).rotation.y=-dir*side*.52;
     box(g,0xffe576,dir*.306,.048,z,.805,.025,.182).rotation.y=-dir*side*.52
    }
    bake(g,false);a.batched.push(g);return g
   })
  }
  a.arrows.forEach((g,i)=>{
   const pass=Math.floor(i/2);
   g.visible=pass<passCount(f);
   if(g.visible)g.position.set(passX(f,pass),0,i%2?f.south:f.north)
  })
 }
 function widthMenu(){
  const a=area,id=kit.tool;
  if(!a||panel.open||button('Width').hidden)return;
  halt();dialog('Working width',id==='header'?'combine':id,'farmBook');
  note(a.field.name+' · '+a.field.passes*3+' rows across. Choose how many to work at once.');
  for(let n=fleet.widest(id);n>0;n--){
   const num=passCount(a.field,n),last=passWidth(a.field,num-1,n);
   const fitted=n===toolSpan();
   option(id==='header'?'combine':id,fleet.label(id,n)+(fitted?' · Fitted':''),countText(num)+(last<n?' · '+last*3+' rows on the last pass':''),()=>{
    if(a.job||a.trip||kit.tool!==id)return;
    if(!fleet.fit(id,n))return note('Could not save. Your width stayed the same.');
    closePanel();paint();notice(n*3+' rows · '+countText(num)+' for '+a.field.name)
   },fitted)
  }
  option('exit','Back to fields','',closePanel)
 }
 button('Width').onclick=widthMenu;
 function paint(){
  if(area.county)area.county.label=null;
  const {field:f,driving,job}=area,id=kit.tool,count=available(f,id).length;
  const {site,trip}=area;
  const locked=!!job||!!trip||!!area.unloading||!!area.transfer;
  const map=button('Map'),number=sections.indexOf(f);
  map.querySelector('b')?.remove();
  const show=!f.hay&&!site&&!trip&&!area.unloading&&!area.tow;
  map.classList.toggle('acWithMark',show);
  if(show){
   map.style.setProperty('--paint',fieldPaint[number]);
   map.insertAdjacentHTML('afterbegin',job?plotMap(f,job):'<b class="acNumber">'+(number+1)+'</b>')
  }
  $('#acMap span').textContent=job&&!f.hay?'Pass '+(job.lane+1)+' of '+passCount(f,job.span):f.name+(job?'':' ▾');
  const action=job?.turn?'Turning':job?.working?(job.hay?'Working':({plow:'Plow',drill:'Plant',header:'Harvest',spreader:'Spread'})[id]):'Lining up';
  $('#acMap small').textContent=job?(job.span>1&&job.working?passWidth(f,job.lane,job.span)*3+' rows · ':action+' · ')+job.done+' / '+job.total:status(f,true);
  button('Map').toggleAttribute('data-work',!!job);
  button('Mode').hidden=!driving||!!site||!!trip||!!area.unloading||!!area.tow||!!f.hay||hay.tools.includes(id);
  const widthBtn=button('Width');
  widthBtn.hidden=locked||button('Mode').hidden||fleet.widest(id)<2;
  widthBtn.textContent=toolSpan()*3+' rows';
  widthBtn.setAttribute('aria-label','Change working width · '+toolSpan()*3+' rows');
  button('Manual').setAttribute('aria-pressed',String(!kit.autoPass));
  button('Auto').setAttribute('aria-pressed',String(!!kit.autoPass));
  for(let k of ['Map','Guide','Back','Yard'])button(k).disabled=locked;
  if(!driving&&area.view.cab)setCab(false);
  button('Cab').hidden=!driving;
  button('Ride').hidden=!kit.tractor||locked;
  button('Ride').innerHTML=driving?icon('boot')+' Walk':icon('tractor')+' Drive';
  const watering=!f.hay&&f.ids.some(i=>dry(plantAt(i)));
  button('Water').hidden=locked||!watering;
  button('Water').innerHTML=icon('drop')+' Water · '+farm.water;
  button('Tools').hidden=!driving||locked;
  button('Stick').hidden=!canSteer(area);
  button('Next').hidden=!job?.manual||!job.working;
  button('Next').textContent=job?.manual&&job.working&&pendingLanes(job).includes(job.lane)?'Line up':'Next pass';
  for(let k of tools){
   let el=button(k);
   el.hidden=!toolbar(f).includes(k);
   el.setAttribute('aria-pressed',k===id);
   if(k==='header'&&fleet.combined()&&!el.dataset.combine){el.querySelector('.ico').outerHTML=icon('combine');el.dataset.combine='yes'}
   el.querySelector('span').textContent=k==='header'&&fleet.combined()?'Combine':k==='drill'&&k===id?seeds[kit.seed].name+' ×'+croft.supply(kit.seed):k==='spreader'&&k===id?(kit.mix==='compost'?'Compost':kit.mix?'Fertilizer':'Spreader'):equipment(k)[0];
   el.setAttribute('aria-label',equipment(k)[0]+(owned(k)?'':' at Copper Tools'));
   el.classList.toggle('unowned',!owned(k))
  }
  const btn=button('Run');
  btn.classList.toggle('stop',locked);
  btn.classList.toggle('idle',!locked&&driving&&!!id&&!count);
  btn.innerHTML=locked?'Stop':!kit.tractor||!id?icon('tractor')+' Shop':!driving?'Fields & land':
    count?({plow:'Plow',drill:'Plant',header:'Harvest',spreader:'Spread'})[id]+' '+count:
    id==='drill'&&!croft.supply(kit.seed)?'Fill drill':({plow:'No bare soil',drill:'No furrows',header:'None ripe',spreader:'Load'})[id];
  if(kit.tractor){
   model.attach(id,hauling(area)||!!kit.parked);
   if(model.combine){
    const grain=model.combine.harvest;
    grain.visible=!!job&&job.id==='header'&&job.grainPicked>0;
    grain.scale.y=.26+.74*(job?job.done/job.total:0)
   }
  }
  farmstead.sync(area);hay.sync(area,kit.tractor?model:null);
  if(site||trip){
   $('#acMap span').textContent=trip?trip.label:sites[site]+' ▾';
   $('#acMap small').textContent=trip?'On the way…':site==='silo'?silos.summary():site==='shed'?(kit.parked?'Parked inside':'Tools & parking'):site==='barn'?'Lv '+farm.barnTier+' · '+ranch.choreText():nighttime()?'In the barn':ranch.pens()[site].length>1?ranch.pens()[site].length+' animals':farm.pals[site].name;
   button('Water').hidden=button('Tools').hidden=true;
   btn.classList.remove('idle');btn.classList.toggle('stop',!!trip);
   btn.innerHTML=trip?'Stop':site==='silo'?icon('silo')+' Silos':site==='shed'?(area.driving?'Park & tools':'Enter garage'):site==='barn'||nighttime()?'Enter barn':icon(site)+' Care'
  }
  if(kit.parked)button('Ride').innerHTML=icon('tractor')+' Drive out';
  if(!site&&!locked){
   if(kit.tractor&&!driving)btn.innerHTML='Fields & land';
   else if(!id&&crops.some(owned))btn.innerHTML='Pick tool'
  }
  if(atLane(area)){
   btn.innerHTML=icon('barn')+' Farmstead';
   $('#acMap span').textContent='Field map ▾';
   $('#acMap small').textContent='Choose a field';
   map.querySelector('b')?.remove();map.classList.remove('acWithMark')
  }
  paintHay(area,btn,locked);showGrain(area,locked);markPlots(area);
  for(const [field,frame] of area.frames)frame.visible=field===f;
  guides(area,f);
  fieldwork.sync(area,model);harvest.sync(area,model,fleet,locked);farmroutes.sync(area,model);motor.sync(area);
  simpleUI.tractor(area)
 }
 function loadSpreader(){
  halt();dialog('Fill the spreader','spreader','farmBook');
  const f=area.field,n=f.hay?0:f.ids.filter(soilCare.canFeed).length;
  note(f.name+' · '+n+' plots can use more nutrients. The spreader skips ripe crops and plots at 85 or above.');
  for(const k of ['compost','fertilizer']){
   const have=soilCare.stock(k),qty=Math.min(n,have);
   option(k,soilCare.kind(k)+' × '+have,qty?'Feed '+qty+(qty===1?' plot':' plots')+' · +40 each':have?'Choose a field with hungry soil':'None in store',()=>{
    kit.mix=k;closePanel();paint();saveFarm();notice('Tap Spread to use '+qty+' portions of '+k+'.')
   },!qty)
  }
  option('earth','Soil health','Inspect your plots and pull weeds',()=>soilCare.book(f.hay?sections[0]:f));
  soilCare.compostLink();
  option('fertilizer','Clover Seeds','Leave Broad Acres to buy fertilizer',()=>{leave();goTo('seeds')})
 }
 function choose(id){
  if(!area||area.job||area.trip||area.unloading||area.operator||area.transfer||area.utility||kit.parked)return;
  halt();
  if(!kit[id]){
   dialog(equipment(id)[0],id,'farmBook');
   note(equipment(id)[2]);option('tractor','Visit Copper Tools',equipment(id)[1]+' coins  ·  Walk to the showroom',dealer);return
  }
  if(!motor.allow(area,id))return;
  motor.equip(area,id);area.tow=false;kit.tool=id;paint();saveFarm();
  if(hay.tools.includes(id))return notice(area.field.hay?equipment(id)[2]:'Open the field menu to visit the hay meadows.');
  if(id==='spreader')return loadSpreader();
  if(id!=='drill')return notice(equipment(id)[2]);
  drillMenu()
 }
 function drillMenu(){
  dialog('Fill the seed drill','drill','farmBook');
  const ids=area.field.hay?[]:eligible(area.field,'drill');
  const load=id=>{
   if(!area||area.job||!croft.loadPlan(id).total)return;
   kit.seed=id;croft.fill(id);closePanel();saveFarm();paint();notice(seeds[id].name+' · '+croft.supply(id)+' seeds ready.')
  };
  note(ids.length?ids.length+' plowed plots. One seed per plot.':'Plow empty soil first. Choose a seed for your next pass.');
  if(ids.length&&seeds.some((_,id)=>croft.loadPlan(id).total))option('earth','Compare seeds','Harvest, soil and drill coverage',()=>husbandry.compare(ids,area.field.name,drillMenu,load));
  seeds.forEach(({name,icon},id)=>{
   const {ready,total}=croft.loadPlan(id);if(!total)return;
   const bonus=ids.filter(i=>husbandry.bonus(i,id)).length;
   const label=husbandry.nights(id)+' nights'+(ready<total?' · '+ready+' per load':'')+(ids.length>ready?' · '+(ids.length-ready)+' plots short':'')+(bonus&&ready>=ids.length?' · +'+bonus+' rotation bonus':'');
   option(icon,name+'  × '+total,label,()=>load(id))
  });
  option('drill','Seed shed','Bulk sacks, storage and new varieties',()=>croft.seedList());
  option('town','Get more seeds','Leave Broad Acres for Clover Seeds',()=>{leave();goTo('seeds')})
 }
 function run(){
  if(!area||panel.open||area.unloading||area.transfer)return;
  const a=area,f=a.field,id=kit.tool;
  if(a.job)return finish(true);
  if(a.trip)return stopTrip();
  if(a.utility)return fieldwork.action(a);
  if(motor.intercept(a))return;
  if(a.operator&&!(a.tow&&fleet.count()&&(atSilo()||atGrainBay(a))))return harvestDesk();
  if(a.tow){
   if(atSilo()&&fleet.count())return silos.free()?tipGrain(true):silos.open('Your silos are full.');
   if(atGrainBay(a))return tipGrain();
   if(fleet.count())return grainPanel();
   a.tow=false;paint();return notice('Trailer unhitched.')
  }
  if(atLoft(a)&&hay.load())return unload();
  if(a.site)return siteAction(a.site);
  if(atLane(a))return farmMenu();
  if(kit.parked)return overview();
  if(!kit.tractor)return dealer();
  if(!a.driving)return overview();
  if(f.hay&&!hay.available(f,id).length){
   const k=hay.next(f);
   if(!k)return hay.load()?haul():hayMenu();
   return choose(k)
  }
  if(!f.hay&&hay.tools.includes(id))return hayMenu();
  if(!id)return crops.some(owned)?notice(simpleUI.on?'Tap Tools to pick an attachment.':'Tap a tool to attach it.'):dealer();
  if((a.p.z>205||f.remote)&&(a.p.z<f.north-8||a.p.z>f.south+8||Math.abs(a.p.x-f.x)>f.half+6))return target(f);
  const ids=available(f,id);
  if(!ids.length){
   if(id==='spreader')return loadSpreader();
   if(id==='drill'&&!croft.supply(kit.seed))return choose('drill');
   return notice({plow:'Choose the seed drill to plant or the harvester to pick ripe crops.',drill:'Plow some empty plots first.',header:'No ripe crops here yet. Water and sleep to grow them.'}[id])
  }
  startPass(a,{id,zone:a.routeZone,span:f.hay?1:toolSpan(),total:ids.length,hay:!!f.hay,done:0,saved:0,items:0,hit:new Set(),seed:kit.seed})
 }
 // Width is measured across the implement. Test plot centres against
 // the strip swept this frame, even when the tractor crosses at an angle.
 function toolReach(id){
  return id==='header'?(model.usingCombine?3:-2.71):id==='trailer'?-4.48:id==='baler'?-4.85:-2.22
 }
 function workedOver(a,i,reach,old,fromYaw,halfWidth){
  const centre=a.cells[i].position;
  const x=centre.x-a.p.x,z=centre.z-a.p.z,s=Math.sin(a.yaw),c=Math.cos(a.yaw);
  const across=x*c-z*s,along=x*s+z*c-reach;
  const ox=centre.x-old.x,oz=centre.z-old.z,os=Math.sin(fromYaw),oc=Math.cos(fromYaw);
  const before=ox*os+oz*oc-reach;
  const t=Math.abs(before-along)<1e-6?1:clamp(before/(before-along),0,1);
  return Math.abs(mix(before,along,t))<=.36&&Math.abs(mix(ox*oc-oz*os,across,t))<=halfWidth-.03
 }
 function applyRow(old,fromYaw){
  const a=area,j=a.job,reach=toolReach(j.id);
  const halfWidth=j.hay?3:passWidth(a.field,j.lane,j.span)*stripWidth/2;
  for(const i of j.ids){
   if(j.done>=j.total)break;
   if(j.hit.has(i))continue;
   if(j.manual){
    if(!workedOver(a,i,reach,old,fromYaw,halfWidth))continue
   }else if(!j.hay&&passOf(i,j.span)!==j.lane)continue;
   else if((a.p.z+j.direction*reach-(j.hay?hay.center(i):center(a.field,i)))*j.direction<0)continue;
   j.hit.add(i);
   if(!j.hay&&(j.id==='plow'&&(plantAt(i)||tilled(i))||j.id==='drill'&&!tilled(i)||j.id==='header'&&!ready(plantAt(i)))){j.total--;continue}
   if(j.hay){
    if(hay.change(i,j.id)){hay.drawRow(a,i);j.done++}
    continue
   }
   if(j.id==='plow'){delete croft.d.marks[i];kit.plowed[i]=true;farmworks.mulch(i)}
   else if(j.id==='drill'){if(!sow(i,j.seed,true))continue}
   else if(j.id==='spreader'){if(!soilCare.feed(i,kit.mix))continue}
   else{
    if(!ready(plantAt(i)))continue;
    const isGrain=fleet.isGrain(plantAt(i).id);
    if(!harvest.fits(i,fleet,true)){
     finish(true);return notice('Tank full · Tap Tank to unload, then resume harvesting.',6)
    }
    const picked=husbandry.collect(i,true,beds(i),slot(i),fleet);
    if(isGrain)j.grainPicked=(j.grainPicked||0)+picked.amount;
    j.grain=(j.grain||0)+picked.grain;j.loaded=(j.loaded||0)+picked.loaded;
    j.items+=picked.amount;
    j[picked.quality]=(j[picked.quality]||0)+picked.amount
   }
   if(i<gardenSize)drawBed(i);
   redraw(i);valleyWorks.turn(a,i,j.id);j.done++
  }
  if(j.manual&&j.done===j.total)return finish(false);
  if(j.saved!==j.done){j.saved=j.done;saveFarm();paint()}
 }
 function finish(stop){
  const a=area,j=a.job;
  greenroads.remember(a,j,stop&&j.done<j.total);a.job=null;halt();saveFarm();paint();
  if(j.hay){
   if(stop)return notice('Stopped · '+j.done+' of '+j.total+' rows finished'+(canSave?'':' · Save unavailable'),4);
   const message=j.id==='mower'?'Mowed '+j.done+' · Next, fit the baler':j.id==='baler'?'Tied '+hay.words(j.done)+' · Fit the trailer':'Loaded '+hay.load()+'/4 · Haul to Sunny Barn';
   return notice(message+(canSave?'':' · Save unavailable'),4)
  }
  const reward=j.id==='spreader'?'Fed '+j.done+' plots · '+soilCare.stock(kit.mix)+' '+kit.mix+' left':
   j.id==='header'?'Picked '+j.items+' crops'+(j.grain?' (+'+j.grain+' bonus)':'')+(j.loaded?' · '+j.loaded+' loaded':'')+(j.Gold?' · '+j.Gold+' gold':'')+(j.Silver?' · '+j.Silver+' silver':''):j.id==='plow'?'Plowed '+j.done+' plots':'Planted '+j.done+' × '+seeds[j.seed].name;
  const out=j.id==='drill'&&!croft.supply(j.seed)&&a.field.ids.some(tilled);
  const next=j.done<j.total?'':out?' · Out of seeds':j.loaded?(fleet.combined()?' · Tap Tank to unload':' · Tap Grain to haul'):j.id==='plow'&&kit.drill?' · Choose Seed drill':j.id==='drill'?horizon.wet(a.field.first,farm.day)?' · Sleep to grow':' · Tap Water':'';
  notice((stop?'Stopped · ':'')+reward+(canSave?stop?'':next:' · Save unavailable'))
 }
 function stopTrip(){
  const a=area;
  if(a.driving&&a.p.z< -35.54&&Math.abs(a.p.x-14)<5)a.p.set(14,0,-34);
  a.trip=null;if(a.utility!=='country')a.utility=null;if(a.operator)a.tow=true;halt();paint();notice('Stopped.')
 }
 function halt(){
  moveKeys.clear();if(!area)return;
  if(area.gearbox)area.gearbox.velocity=0;
  area.cruise=false;area.goal=null;area.stick=null;$('#acStick i').style.transform=''
 }
 // The north and south blocks share x coordinates, but have separate headlands.
 function fieldNear(p){
  return sections.find(f=>open(f)&&Math.abs(f.x-p.x)<f.half+1.7&&p.z>f.north-7&&p.z<f.south+7)
 }
 function select(f){
  area.field=f;kit.field=sections.indexOf(f);paint()
 }
 // Reach the correct block via a headland, then face the first unfinished strip.
 function approach(a,f,fromYard=false){
  const p=a.p,north=fromYard||p.z<(f.north+f.south)/2;
  const x=passX(f,entryLane(f)),start=north?f.north-4:f.south+4;
  const lane=f.custom?(north?83:124):f.estate?(north?47:83):north?(f.south===4?-12:12.4):f.south===4?12.4:47;
  const path=fromYard?[]:routeLane(a);
  if(f.remote||p.z>193)return [...path,...county.route(path.at(-1)||p,V(x,0,start))];
  if(p.z>=83||f.custom){
   const road=roadNear(p.x);if(p.z< -26.85)path.push(V(road,0,-25));else path.push(...south.exit(p));path.push(V(road,0,lane),V(x,0,lane),V(x,0,start));return path
  }
  if((fromYard||p.z< -8)&&f.south>4){
   const via=roadNear(x);
   path.push(V(via,0,-12),V(via,0,lane))
  }else if(!fromYard&&p.z>32&&lane===12.4){
   const via=roadNear(p.x);
   path.push(V(p.x,0,47),V(via,0,47),V(via,0,lane))
  }else if(!fromYard&&Math.abs(p.x-x)>.05&&p.z>=-26.9)path.push(V(p.x,0,lane));
  path.push(V(x,0,lane),V(x,0,start));
  return path
 }
 function linedUp(a,f){
  const north=a.p.z<(f.north+f.south)/2;
  a.yaw=north?0:pi;
  if(a.view.cab)centreCab(a.view);
  saveFarm();
  if(a.driving&&!kit.tool)return notice('Choose an attachment to start work.');
  if(a.driving&&north&&!a.view.cab&&!a.view.orbit)notice('Lined up · The rows are below you.',2.5)
 }
 function target(f){
  const a=area;
  halt();a.utility=null;a.tow=false;select(f);
  if(!f.hay)return trip(approach(a,f),f.name,()=>linedUp(a,f));
  const path=a.p.z< -8?[...routeLane(a),V(-28,0,-21)]:[];
  if(a.p.z>193)path.push(...county.route(a.p,V(10,0,47)));
  else if(a.p.z>83)path.push(...south.exit(a.p),V(roadNear(a.p.x),0,47));
  else if(a.p.z>32)path.push(V(a.p.x,0,47),V(roadNear(a.p.x),0,47));
  path.push(V(path.at(-1)?.x??a.p.x,0,12.4),V(f.x,0,12.4),V(f.x,0,8));
  trip(path,f.name,()=>{a.yaw=pi})
 }
 function ride(){
  if(!kit.tractor||area.job||area.trip||area.unloading)return;
  if(kit.parked)return driveOut(area.field);
  area.tow=false;
  halt();
  const a=area,m=model.root;
  if(a.driving){
   // Step down beside the seat, using the opposite side near the fence.
   for(const side of [1,-1]){
    const space=model.usingCombine||fleet.level('tractor')===3?3.12:2.13;
    const x=a.p.x+side*space*Math.cos(a.yaw),z=a.p.z-side*space*Math.sin(a.yaw);
    const [X,Z]=farmstead.limit(a.p,x,z,false,false);
    if(!fieldwork.blocked(a,X,Z)&&Math.hypot(X-a.p.x,Z-a.p.z)>1.7){a.p.set(X,0,Z);break}
   }
   a.yaw=pi;sound.motor(null);
  }else{
   a.p.set(m.position.x,0,m.position.z);a.yaw=m.rotation.y
  }
  a.driving=!a.driving;updateSite(a);paint()
 }
 function steer(e){
  const a=area,pad=button('Stick'),r=pad.getBoundingClientRect();
  let x=(e.clientX-r.left-r.width/2)/(r.width*.36),z=(e.clientY-r.top-r.height/2)/(r.height*.36);
  const cap=Math.max(1,Math.hypot(x,z));x/=cap;z/=cap;
  a.goal=null;a.stick={id:e.pointerId,x,z};$('#acStick i').style.transform='translate('+x*67+'%,'+z*67+'%)'
 }
 button('Stick').onpointerdown=e=>{
  if(!area||!canSteer(area))return;
  button('Stick').setPointerCapture(e.pointerId);steer(e)
 };
 button('Stick').onpointermove=e=>{if(area?.stick?.id===e.pointerId)steer(e)};
 button('Stick').onlostpointercapture=e=>{
  if(area?.stick?.id!==e.pointerId)return;
  // Let a released accelerator brake naturally. Menus and cancellation stop immediately.
  area.stick=null;$('#acStick i').style.transform=''
 };
 const views=['Follow','High','Near','Road','Overhead'];
 // Keep the exterior framing intact for the return trip out of the cab.
 function centreCab(v){
  v.cab={look:0,tilt:0,zoom:1}
 }
 function setCab(on){
  const v=area.view,el=button('Cab');
  if(on)centreCab(v);
  else{v.cab=null;v.focus=null}
  v.ready=v.tap=false;
  el.querySelector('span').textContent=on?'Outside':'Cab';
  el.title=(on?'Switch to outside view':'Drive from inside the cab')+' (V)';
  el.setAttribute('aria-label',el.title);
  el.setAttribute('aria-pressed',String(on));
  viewLabel()
 }
 button('Cab').onclick=()=>{
  if(area?.driving&&!panel.open)setCab(!area.view.cab)
 };
 function viewLabel(){
  const v=area.view,el=button('View');
  const name=v.cab?'Centre':v.custom?'Reset':views[v.mode],next=v.custom?0:(v.mode+1)%views.length;
  el.querySelector('span').textContent=name;
  el.title=(v.cab?'Look straight ahead':v.custom?'Reset camera':'Camera · '+name+' → '+views[next])+' (C)';
  el.setAttribute('aria-label',el.title)
 }
 button('View').onclick=()=>{
  if(!area||panel.open)return;
  const v=area.view;
  if(v.cab)return centreCab(v);
  v.mode=v.custom?0:(v.mode+1)%views.length;
  v.custom=false;v.orbit=false;v.tilt=0;v.zoom=1;
  viewLabel()
 };
 function adjust(v,scale,tilt){
  if(v.cab){
   v.cab.zoom=clamp(v.cab.zoom*scale,.69,1.18);
   v.cab.tilt=clamp(v.cab.tilt+tilt,-33,26);
   return
  }
  v.zoom=clamp(v.zoom*scale,.74,1.53);
  const base=v.pitch??45;
  v.tilt=clamp(v.tilt+tilt,25-base,79-base);
  if(!v.custom){v.custom=true;viewLabel()}
 }
 ui.addEventListener('wheel',e=>{
  if(!area||panel.open||e.target!==ui)return;
  e.preventDefault();adjust(area.view,Math.exp(clamp(e.deltaY*(e.deltaMode?.04:.001),-.22,.22)),0)
 },{passive:false});
 // Wait for a completed tap so a camera drag cannot start a journey.
 ui.onpointerdown=e=>{
  if(!area||panel.open||e.target!==ui||e.button!==0)return;
  const v=area.view,points=v.points;
  ui.setPointerCapture(e.pointerId);
  v.ready=false;points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  v.tap=!area.stick&&!area.job&&!area.trip&&!area.unloading&&points.size===1;
  v.pinching=v.drag=points.size>1;
  if(v.tap&&!garage.active)inspections.wait(e,points,area)
 };
 ui.onpointermove=e=>{
  if(!area)return;
  const v=area.view,points=v.points,p=points.get(e.pointerId);
  if(!p)return;
  const x=e.clientX,y=e.clientY;
  if(!v.drag&&Math.hypot(x-p.x,y-p.y)<easyTap.slop(e,8))return;
  v.tap=false;v.drag=true;if(garage.active)return;
  if(points.size===2){
   const q=[...points.values()].find(point=>point!==p);
   const span=(x,y)=>Math.max(18,Math.hypot(x-q.x,y-q.y));
   adjust(v,span(p.x,p.y)/span(x,y),0)
  }else if(!v.pinching&&points.size===1){
   // Use the same horizontal drag distance and direction as the valley.
   if(v.cab)v.cab.look=clamp(v.cab.look-(x-p.x)*.0068,-2.48,2.48);
   else if(x!==p.x){
    v.orbit=true;
    v.yaw=T.MathUtils.euclideanModulo(v.yaw-(x-p.x)*.0068+pi,tau)-pi
   }
   adjust(v,1,(y-p.y)*100/innerHeight)
  }
  p.x=x;p.y=y
 };
 ui.onpointercancel=ui.onlostpointercapture=e=>{
  const v=area?.view;
  if(v?.points.delete(e.pointerId))v.tap=false
 };
 ui.onpointerup=e=>{
  const v=area?.view,p=v?.points.get(e.pointerId);
  if(!p||!v.points.delete(e.pointerId)||v.points.size||!v.tap)return;
  v.tap=false;
  if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>easyTap.slop(e,8))return;
  // Mobile browsers can suppress click after a small finger wobble.
  if(easyTap.assisted(e)){
   if(!area.job&&!area.trip&&!area.unloading&&!area.stick&&!panel.open){
    easyTap.pulse(p.x,p.y);groundTap({clientX:p.x,clientY:p.y,assist:true})
   }
  }else v.ready=true
 };
 // Opening a menu during pointerup can let the subsequent touch click
 // activate its first option. Consume that click on the ground itself.
 ui.onclick=e=>{
  if(!area||e.target!==ui||!area.view.ready)return;
  area.view.ready=false;
  if(!area.job&&!area.trip&&!area.unloading&&!area.stick&&!panel.open)groundTap(e)
 };
 function groundTap(e){
  if(garage.active)return garage.tap(e);
  if(area.transfer||area.utility==='wash')return;
  if(area.operator||area.utility){
   const ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},area.camera);
   const target=ray.ray.intersectPlane(new T.Plane(up,0),V());
   if(target){
    if(area.operator)area.operator.follow=false;
    halt();area.goal=V(clamp(target.x,-49.8,89),0,clamp(target.z,-26.7,448))
   }
   return
  }
  const ray=new T.Raycaster();
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-2*e.clientY/innerHeight},area.camera);
  if(area.view.cab){
   // A tap on a dial, window post or bonnet is not a destination.
   ray.far=4;
   if(ray.intersectObject(model.usingCombine?model.combine.root:model.frame,true).length)return
  }
  ray.far=area.view.cab?36:112;
  if(inspections.acres(e.clientX,e.clientY))return;
  if(county.hit(area,ray))return;
  if(south.hit(area,ray))return;
  if(fieldwork.buildingHit(area,ray)){halt();return estate.business()}
  const sign=ray.intersectObjects(area.signs,false)[0];
  if(sign)return target(sign.object.userData.field);
  ray.far=area.view.cab?4:Infinity;
  const hit=farmstead.hit(area,ray,e.assist?e:null);
  if(hit){
   if(hit==='barn'&&area.tow&&fleet.count())return atGrainBay(area)?tipGrain():haulGrain();
   if(hit==='barn'&&!area.tow&&atLoft(area)&&hay.load())return unload();
   if(hit==='barn'||hit==='shed')return area.site===hit?siteAction(hit):journey(hit);
   if(hit==='compost'||hit==='silo'){halt();return hit==='silo'?silos.open():soilCare.bin()}
   if(hit==='trough'){halt();return ranch.book('care')}
   if(!nighttime()){halt();sound.motor(null);return ranch.animal(hit)}
  }
  if(e.assist&&!area.view.cab){
   let closest=null,r=27;
   for(const sign of area.signs){
    if(!sign.visible||sign.position.distanceTo(area.camera.position)>42)continue;
    const p=sign.position.clone().project(area.camera);
    if(p.z<=0||p.z>=1||Math.abs(p.x)>1||Math.abs(p.y)>1)continue;
    const d=Math.hypot((1+p.x)*innerWidth/2-e.clientX,(1-p.y)*innerHeight/2-e.clientY);
    if(d<r){closest=sign.userData.field;r=d}
   }
   if(closest)return target(closest)
  }
  const point=ray.ray.intersectPlane(new T.Plane(up,0),V());if(!point)return;
  halt();
  if(!area.tow&&point.x>=-48.1&&point.x<=-25.6&&point.z>=96&&point.z<=116)return steward.orchard();
  const f=sections.find(f=>Math.abs(point.x-f.x)<f.half+.43&&point.z>=f.north&&point.z<=f.south);
  if(f?.remote&&!open(f))return county.property(f);
  if(f?.custom&&!open(f))return south.plan(f.index);
  if(f&&!open(f))return landOffice();
  const lot=ownedFields().find(t=>!t.custom&&!t.remote&&t.passes<maxPasses&&Math.abs(point.x-(t.x+t.half+stripWidth-.35))<1.5&&
   Math.min(Math.abs(point.z-t.north),Math.abs(point.z-t.south))<1.8);
  if(lot&&!area.tow)return survey(lot);
  if(f)select(f);
  const to=farmstead.site(point);
  if(to&&point.z< -27.2&&to!==area.site&&!area.tow)return journey(to);
  if(!to&&area.p.z< -27.2&&point.z> -27.2)return trip([...routeLane(area),V(clamp(point.x,-49.8,89),0,Math.min(point.z,448))],'Fields');
  area.goal=V(clamp(point.x,-49.8,89),0,clamp(point.z,-51.6,448))
 };
 button('Run').onclick=run;
 button('Back').onclick=()=>greenroads.home();
 button('Guide').onclick=guide;
 button('Yard').onclick=farmMenu;
 button('Map').onclick=()=>{
  if(area.utility==='country')return farmroutes.menu(area);
  if(area.utility){area.utility=null;halt();paint();saveFarm();return notice('Unhitched · Equipment stored.')}
  if(area.operator)return harvestDesk();
  return atLane(area)?fieldDesk.open():area.site?farmMenu():overview()
 };
 button('Map').setAttribute('title','Choose a field or buy land');
 button('Haul').onclick=haul;
 button('Grain').onclick=()=>area.operator||fleet.combined()&&(!area.tow||!kit.wagon)?harvestDesk():grainPanel();
 button('Ride').onclick=ride;
 button('Water').onclick=()=>{
  if(!area||area.job||area.trip||area.unloading)return;
  const f=area.field,dryPlots=f.ids.filter(i=>dry(plantAt(i)));
  if(!dryPlots.length)return;
  halt();
  if(!farm.water){leave();riverPanel();return}
  const qty=Math.min(farm.water,dryPlots.length);
  dialog('Water '+f.name,'drop','farmBook');
  note(dryPlots.length+' dry plots · '+farm.water+' in your can. Watered crops grow when you sleep.');
  option('can','Water '+qty+(qty===1?' plot':' plots'),'Use '+qty+' from your can, starting with the first dry plot',()=>{
   if(!area||farm.water<qty)return;
   for(const i of dryPlots.slice(0,qty)){
    const b=plantAt(i);if(!dry(b))continue;
    farm.water--;b.wet=true;if(b.stress==='Wilt')delete b.stress;
    if(i<gardenSize)drawBed(i);
    redraw(i)
   }
   closePanel();saveFarm();paint();notice('Watered '+qty+' · '+farm.water+' left in your can')
  });
  option('drop','Refill at the river','Return to the main farm',()=>{leave();riverPanel()});
  workers.link()
 };
 for(let k of tools)button(k).onclick=()=>choose(k);
 addEventListener('keydown',e=>{
  if(!area||panel.open||classic.active||e.metaKey||e.altKey||e.ctrlKey)return;
  const k=e.key.toLowerCase();
  if(garage.active){
   if(k==='escape')garage.exit();
   else if(k==='e'&&!e.repeat)garage.use();
   else if(/^(arrow(up|down|left|right)|[wasd])$/.test(k)){e.preventDefault();moveKeys.add(k)}
   return
  }
  if(k==='f'){if(!e.repeat)setPassMode(!kit.autoPass);return}
  if(k==='n'){if(!e.repeat)nextPass();return}
  if(k==='v'){if(!e.repeat)button('Cab').click();return}
  if(k==='c'){if(!e.repeat)button('View').click();return}
  if(area.unloading)return;
  if(['arrowup','arrowdown','arrowleft','arrowright','a','d','w','s'].includes(k)){
   e.preventDefault();if(canSteer(area)){if(area.operator)area.operator.follow=false;moveKeys.add(k);area.goal=null}
   return
  }
  if(k===' '||k==='e'){e.preventDefault();if(!e.repeat)run();return}
  if(e.repeat)return;
  if(k==='escape')return area.job?finish(true):area.trip?stopTrip():leave();
  if(area.job||area.trip||area.operator||area.utility)return;
  if(k==='m')button('Map').click();if(k==='h')ride();
  if(area.driving&&!area.site&&['1','2','3','4'].includes(k)&&toolbar(area.field)[+k-1])choose(toolbar(area.field)[+k-1])
 });
 addEventListener('keyup',e=>moveKeys.delete(e.key.toLowerCase()));
 addEventListener('blur',()=>{if(area){area.view.points.clear();area.view.ready=false;if(canSteer(area))halt()}});
 function drive(a,dt){
  const pressed=(k,l)=>Number(moveKeys.has(k)||moveKeys.has(l));
  const j=a.job,p=a.p,old=p.clone(),fromYaw=a.yaw;
  let dx=pressed('d','arrowright')-pressed('a','arrowleft'),dz=pressed('s','arrowdown')-pressed('w','arrowup');
  const link=greenroads.carry();
  if(a.stick||link)({x:dx,z:dz}=a.stick||link);
  if(dx||dz||!j?.manual||a.gearbox.raised||a.gearbox.reverse)a.cruise=false;
  // Only rotate manual input. Tapped destinations and guided passes
  // already have world coordinates, including while backing into a bay.
  const manualCab=!a.goal&&!a.cruise&&(!!a.view.cab||a.driving&&a.view.mode===3&&!a.view.orbit&&!quietMotion.matches||a.driving&&!!a.gearbox?.reverse);
  const backing=manualCab&&(a.gearbox?.reverse?Math.abs(dz)>=.08:dz>=.08);
  a.backing=backing;
  if(!manualCab&&!a.goal&&(dx||dz)){
   const c=Math.cos(a.view.yaw),s=Math.sin(a.view.yaw);
   const right=dx;
   dx=right*c+dz*s;dz=dz*c-right*s
  }
  if(a.cruise&&j?.working&&!a.goal){dx=Math.sin(a.yaw);dz=Math.cos(a.yaw)}
  const reversing=a.trip?.parking&&a.goal?.z===-42;
  if(j?.manual&&j.working&&!j.hay&&estate.d.gps&&!a.goal&&Math.abs(dz)>.1&&Math.abs(dx)<.3){
   const delta=passX(a.field,j.lane,j.span)-p.x;
   if(Math.abs(delta)<2.9)dx=clamp(delta*.95,-.35,.35)*Math.abs(dz)*(manualCab?-Math.cos(a.yaw):1)
  }
  const power=fleet.speed(hauling(a)?null:kit.tool)*(a.driving?fieldwork.power(a)*farmroutes.speed(a)*motor.power(a,dt,dx,dz):1);
  const speed=reversing?3.69:backing?5*power:j?.working?4.25*power:j?.turn?6.8:a.driving?8.7*power:5.15;
  if(a.goal){
   dx=a.goal.x-p.x;dz=a.goal.z-p.z;
   if(Math.hypot(dx,dz)<.035){
    p.copy(a.goal);a.goal=null;
    if(a.trip){nextLeg(a);return 0}
    if(!j&&!a.utility){
     const local=fieldNear(p);
     if(local&&local!==a.field)select(local)
    }
    if(j)reachWaypoint(a,j);
    return 0
   }
  }
  const free=a.driving&&!a.goal;
  if(free)[dx,dz]=acresPlus.steer(a,dt,dx,dz,manualCab,backing,speed);
  else if(a.gearbox){a.gearbox.velocity=0;a.gearbox.steer=0}
  const length=Math.hypot(dx,dz);
  if(length<.03)return 0;
  const angle=Math.atan2(dx,dz)+(reversing||backing?pi:0);
  if(!free)a.yaw=nearAngle(a.yaw,angle,1-Math.exp(-dt*(a.driving?7.5:16)));
  const step=free?dt*length:Math.min(dt*speed*(a.goal?1:Math.min(1,length)),length);
  if(free||Math.cos(a.yaw-angle)>.56){
   const [x,z]=farmstead.limit(p,p.x+dx*step/length,p.z+dz*step/length,a.driving,a.trip?.parking||a.trip?.exiting);
   const hit=fieldwork.blocked(a,x,z);
   if(!hit){p.x=x;p.z=z}
   else if(!fieldwork.blocked(a,x,p.z))p.x=x;
   else if(!fieldwork.blocked(a,p.x,z))p.z=z;
   if(a.goal&&p.distanceTo(old)<.0001){if(a.trip)stopTrip();else if(j)finish(true);else halt()}
  }
  if(j?.manual&&j.working&&!a.gearbox.raised){
   const f=a.field,l=nearPass(f,p.x,j.span);
   if(l!==j.lane){j.lane=l;paint()}
   if(Math.abs(p.x-f.x)>f.half+4||p.z<f.north-7.5||p.z>f.south+7.5)finish(true);
   else if(p.distanceToSquared(old)>1e-10){
    applyRow(old,fromYaw);
    // A held stick stops on the headland, leaving room to steer a U-turn.
    if(a.job&&((old.z>=f.north-3.6&&p.z<f.north-3.6)||(old.z<=f.south+3.6&&p.z>f.south+3.6))){
     if(!greenroads.turn(a))notice(pendingLanes(j).includes(j.lane)?'Missed a spot? Tap Line up.':'Turn around or tap Next pass.',3)
    }
   }
  }else if(j?.working&&!j.manual)applyRow();
  if(!a.job&&!a.goal&&!a.site&&!a.trip&&!a.operator&&!a.utility&&!a.transfer){
   const next=fieldNear(p);
   if(next&&next!==a.field)select(next)
  }
  return p.distanceTo(old)/dt
 }
 // Both machines face local +Z. Mount the lens just behind the steering
 // column, below the roof. Use the same projection for drawing and taps.
 function frameCab(a,aspect){
  const lens=a.camera,c=a.view.cab,combo=model.usingCombine;
  const size=model.frame.scale;
  const truck=a.truck?.visible||a.country?.job?.truck;
  const eye=truck?2.37:combo?3.32:2.46*size.y,seat=truck?0:combo ? .994 : -.699*size.z;
  c.reverse=mix(c.reverse||0,a.backing&&greenroads.reverse&&!quietMotion.matches?pi:0,.25);
  const yaw=a.yaw+c.look+c.reverse,down=((combo?19:14)+c.tilt)*pi/180;
  // Limit the base angle before zooming so pinching still works on a tall phone.
  const span=clamp(1.058/aspect,.794,1.245);
  const fov=2*Math.atan(span*c.zoom)*180/pi;
  if(lens.aspect!==aspect||lens.fov!==fov){
   lens.aspect=aspect;lens.fov=fov;lens.updateProjectionMatrix()
  }
  lens.position.set(a.p.x+Math.sin(a.yaw)*seat,model.root.position.y+eye,a.p.z+Math.cos(a.yaw)*seat);
  lens.rotation.set(-down,yaw+pi,0,'YXZ');
  lens.updateMatrixWorld();
  a.scene.fog.near=28;a.scene.fog.far=82;
  return lens
 }
 function frameAcres(a,dt){
  const lens=a.camera,v=a.view,p=a.p,f=a.field,aspect=innerWidth/innerHeight;
  if(v.cab)return frameCab(a,aspect);
  const first=!v.focus,resize=lens.aspect!==aspect;
  const lane=a.road?.entry;
  const blend=v.mode===0&&!v.custom?1-T.MathUtils.smoothstep(Math.hypot(p.x-25.6,p.z+39),1,17):0;
  const fov=mix(51,lane?.fov||camera.fov,blend);
  if(resize||lens.fov!==fov){lens.aspect=aspect;lens.fov=fov;lens.updateProjectionMatrix()}
  const smooth=T.MathUtils.smoothstep;
  const high=v.mode===1,near=v.mode===2,driving=a.driving,grain=hauling(a);
  const towing=driving&&(grain||a.utility==='country'||a.utility==='stock'||kit.tool==='trailer'||kit.tool==='baler');
  const combine=driving&&model.usingCombine;
  const rig=towing?2.61:combine?-.53:0;
  const yard=smooth(-p.z,18,29);
  const shed=yard*(1-smooth(Math.abs(p.x-14),5,9)),silo=yard*smooth(-p.x,31,39);
  const barn=yard*smooth(-p.x,3,8)*(1-smooth(-p.x,14,20));
  // Ease towards the active rows on the approach from either headland.
  // Do not swing the camera on every turn of the steering wheel.
  const row=(1-yard)*(1-smooth(Math.abs(p.x-f.x),f.half+.6,f.half+5))*
   (1-smooth(Math.max(f.north-p.z,p.z-f.south),7,13));
  const lead=clamp((p.z-(f.north+f.south)/2)*.34,-2.25,2.35);
  const along=grain?(a.trailYaw??a.yaw):a.yaw;
  let x=p.x-rig*Math.sin(along);
  let z=p.z-rig*Math.cos(along)-mix(driving?0:1.65,lead,row*(towing?.58:1));
  let y=driving?.58:.38;
  let pitch=driving?49:42;
  let range=towing?22.6:combine?21.6:driving?19.5:14.75;
  let width=towing?15.8:combine?14:driving?12.9:10.6;
  if(a.operator&&!a.trip&&!a.unloading&&a.operator.follow){
   const q=model.combine.root.position;
   x=mix(x,q.x,.46);z=mix(z,q.z,.45);
   width=Math.max(width,a.operator.offset*2+7);range=Math.max(range,24+a.operator.offset*.48)
  }
  if(a.transfer){x+=2.55*Math.cos(a.yaw);width=Math.max(18,width)}
  if(!towing){
   // Keep the garage door and the approaching farmer together.
   // When the farmer hops down, both endpoints stay in the same frame.
   const apron=clamp((38+p.z)/6,0,1);
   const dock=Math.max(shed,barn,silo);
   const parking=a.trip?.parking||a.trip?.exiting;
   const bay=parking?mix(p.z,-38.8,smooth(-p.z,29,37)):clamp(-39.35,p.z-(driving?4.6:5.35),p.z-1.85);
   z=mix(z,bay,shed);
   z=mix(z,p.z-clamp((p.z+41)*.48,1,5.3),barn);
   z=mix(z,p.z-4.25,silo);
   x+=silo*clamp(-42-p.x,-3,3);
   y+=.42*shed+1.58*barn+1.88*silo;
   pitch=mix(pitch,39+7*shed-9*silo-9*barn,dock);
   range=mix(range,Math.max(driving?21.7:0,15.4+4.4*apron)+silo*3.6,dock);
   width=mix(width,15.4+4.8*silo,dock)
  }else if(atLoft(a)||a.unloading){
   z-=2.3;y+=.7;pitch=39
  }
  if(driving&&!towing&&!a.site&&toolSpan()>1&&!f.hay){
   const full=toolSpan()*stripWidth;
   width=Math.max(width,full+7);
   range=Math.max(range,22+toolSpan()*1.5);
   // Leave the steering controls below the wings on short phones.
   if(!high&&!near&&!v.orbit)z+=aspect<.9?clamp((740-innerHeight)*.043,0,8):clamp((463-innerHeight)*.026,0,4)
  }
  if(high){
   pitch=69;range=Math.max(range*1.28,24);width=Math.max(width*1.35,19);
   // Frame both headlands and leave room at either end for the header
   // and toolbar. Keep the centre steady while crossing the middle rows.
   const pad=towing?7:driving?4:1.2;
   const north=Math.min(f.north,p.z-pad),south=Math.max(f.south,p.z+pad);
   const fit=clamp(1.13+160/innerHeight,1.29,1.68);
   range=mix(range,Math.max(range,(south-north)*fit+1.6),row);
   x=mix(x,f.x,row);width=Math.max(width,(f.half*2+8)*row);
   z=mix(z,(north+south)/2+1.2,row)
  }else if(near){
   pitch=Math.min(33,pitch);range*=.78;width*=.79;
   z=mix(z,p.z,driving?.24:.12)
  }else if(f.south-f.north>14){
   // Give long crop strips and hay meadows more room on a headland.
   const end=row*smooth(Math.abs(p.z-(f.north+f.south)/2),5,13);
   range+=end*(towing?3:5.4);
   z-=end*Math.sign(lead)*(towing?1:1.6)
  }
  if(v.mode===3&&!v.orbit){
   // Look into bends while using cab-style steering.
   const look=quietMotion.matches?0:driving?4.1:2.5;
   x=p.x+look*Math.sin(a.yaw);z=p.z+look*Math.cos(a.yaw);
   range=driving?17:12;width=driving?12:8;pitch=yard>0?47:28;
  }
  // The horizontal field of view shrinks in portrait. Enforce a minimum
  // visible span across the rows independently of the vertical framing.
  const half=Math.tan(lens.fov*pi/360);
  if(driving&&toolSpan()>1&&!near){range=Math.max(range,16+3*toolSpan());width=Math.max(width,toolSpan()*6+5)}
  v.back=mix(v.back||0,a.backing&&greenroads.reverse?1:0,1-Math.exp(-dt*6));
  if(v.back>.001&&!v.orbit&&!quietMotion.matches){x=mix(x,p.x-Math.sin(a.yaw)*4,v.back);z=mix(z,p.z-Math.cos(a.yaw)*4,v.back);pitch=mix(pitch,66,v.back);range+=v.back*5}
  if(v.mode===4){x=p.x;z=p.z;pitch=87;range=Math.max(24,range);width=Math.max(width,17)}
  if(blend){
   pitch=mix(pitch,(lane?.tilt||.3)*180/pi,blend);
   y=mix(y,2.17,blend)
  }
  const target=mix(Math.min(high?89:58,Math.max(range,width/(2*half*aspect))*v.zoom),lane?.range||7.6,blend);
  if(high&&!v.orbit){
   // At the portrait zoom limit keep the outermost pass and its wheels in frame.
   const margin=Math.max(0,target*half*aspect*.86-(towing?6:driving?toolSpan()*3+1:4));
   x=clamp(x,p.x-margin,p.x+margin)
  }
  // Keep close-ups centred even when the player also tilts straight down.
  if(v.zoom<1||near){
   const span=driving?Math.max(target*.12,target*.30-3.3):target*.26;
   z=p.z+clamp(z-p.z,-span,span)
  }
  const ease=first||quietMotion.matches?1:1-Math.exp(-dt*6);
  if(v.orbit){
   // Orbit the active subject, not the centre of the field or shed.
   x=p.x-rig*Math.sin(along);z=p.z-rig*Math.cos(along);
   y=mix(driving?(combine?1.52:1.14):.98,2.17,blend)
  }else{
   // yaw is bounded to ±pi. Reset takes the shorter way round.
   v.yaw=v.mode===3&&!quietMotion.matches?nearAngle(v.yaw,a.yaw+pi,1-Math.exp(-dt*4)):mix(v.yaw,0,ease);
   if(Math.abs(v.yaw)<.001)v.yaw=0
  }
  // Mounting a distant tractor should not pan across unrelated fields.
  if(first||Math.hypot(v.focus.x-p.x,v.focus.z-p.z)>17)v.focus=V(x,y,z);
  const at=v.focus,follow=first||quietMotion.matches?1:1-Math.exp(-dt*10);
  at.x=mix(at.x,x,follow);at.y=mix(at.y,y,ease);at.z=mix(at.z,z,follow);
  v.distance=mix(v.distance??target,target,resize?1:ease);
  v.pitch=pitch;v.angle=mix(v.angle??pitch,clamp(pitch+v.tilt,blend?11:20,88),ease);
  const angle=v.angle*pi/180,boom=v.distance*Math.cos(angle);
  lens.position.set(at.x+Math.sin(v.yaw)*boom,at.y+v.distance*Math.sin(angle),at.z+Math.cos(v.yaw)*boom);
  lens.lookAt(at);lens.updateMatrixWorld();
  a.scene.fog.near=Math.max(23,v.distance+6);
  a.scene.fog.far=a.scene.fog.near+52;
  return lens
 }
 function tick(dt,draw=true){
  const a=area;
  if(!a||panel.open){sound.motor(null);if(a)a.dialogWasOpen=true;return}
  if(garage.active)return garage.tick(a,dt,draw);
  if(a.dialogWasOpen){paint();a.dialogWasOpen=false}
  const lastYaw=a.yaw;
  harvest.before(area,model,fleet,dt);
  const speed=a.unloading||a.transfer||a.utility==='wash'?0:a.matchDistance?a.matchDistance/dt:drive(a,dt),p=a.p;
  a.matchDistance=0;
  if(a!==area||garage.active||greenroads.step(a,dt))return;
  if(kit.tractor)model.root.visible=!kit.parked;
  sound.update(dt);
  if(!a.nextMotor||a.time>=a.nextMotor){
   sound.motor(a.driving?speed:null,!!a.job?.working,motor.voice(a));a.nextMotor=a.time+.09
  }
  a.time+=dt;acresPlus.tick(a,dt,speed);croft.worldTick(dt,a);farmstead.animate(a,dt);updateSite(a);workers.tick(dt,a);
  surface.windClock.value=quietMotion.matches?0:a.time*horizon.wind(farm.day);
  a.mill.rotation.z=-a.time*.48*horizon.wind(farm.day);
  fieldwork.tick(a,model,dt,speed);if(a!==area)return;
  harvest.tick(a,model,fleet,dt);
  farmroutes.tick(a,model,dt,speed);if(area!==a)return;
  county.tick(a,dt,speed);motor.tick(a,model,dt,speed);
  if(a.driving&&(a.autosave=(a.autosave||0)+dt)>6){a.autosave=0;saveFarm()}
  if(a.timer>0&&(a.timer-=dt)<=0)button('Notice').hidden=true;
  let height=0;
  for(const f of sections)if(open(f)&&Math.abs(f.x-p.x)<f.half+.46)height=Math.max(height,.138*clamp(Math.min(f.south+1-p.z,p.z-f.north+1),0,1));
  if(p.x>7&&p.x<21&&p.z< -39)height=.131;
  if(p.z>208)height=Math.max(height,p.z>269&&p.z<279?.181:.082);
  if(a.driving){
   const m=model;
   m.root.position.set(p.x,height+.014+speed*.0016*Math.sin(16*a.time),p.z);m.root.rotation.y=a.yaw;
   const reverse=a.backing||(a.trip?.parking&&a.goal?.z===-42);
   const combo=m.usingCombine;
   const dash=combo?m.combine.dash:m.dash;
   const turn=clamp((a.yaw-lastYaw)/Math.max(dt,.001),-2.2,2.2);
   dash.wheel.rotation.z=mix(dash.wheel.rotation.z,(reverse?1:-1)*turn*.76,1-Math.exp(-dt*10));
   dash.dial.rotation.z=-2+3.98*clamp(speed/15,0,1);
   const ride=combo?m.combine.root:m.frame,ease=1-Math.exp(-dt*7);
   const throttle=clamp(speed-(a.prevSpeed??speed),-1,1);a.prevSpeed=speed;
   const road=quietMotion.matches?0:Math.min(speed*.004,.035);
   ride.rotation.z=mix(ride.rotation.z,road*(.25*Math.sin(a.time*9)-turn*.72),ease);
   ride.rotation.x=mix(ride.rotation.x,road*.58*Math.sin(a.time*14)-throttle*.026,ease);
   for(const {hub,r} of combo?m.combine.wheels:m.wheels){
    hub.rotation.order='YXZ';acresPlus.suspension(a,hub,speed,dt);
    if(combo?hub.position.z<0:hub.position.z>0)hub.rotation.y=mix(hub.rotation.y,turn*(reverse?-1:1)*(combo?-.207:.207),ease);
    hub.rotation.x+=(reverse?-1:1)*dt*speed/r
   }
   if(!combo)m.fan.rotation.x+=dt*(6+speed);
   if(m.rollers[kit.tool]&&!a.gearbox.raised)m.rollers[kit.tool].rotation.x+=(reverse?-1:1)*dt*speed*4;
   if(kit.tool&&!hauling(a)){
    const tool=m.implementsById[kit.tool];
    const width=a.gearbox.folded?1:workingWidth(a);
    tool.position.y=mix(tool.position.y,(a.gearbox.raised?.83:a.job?.working||a.gearbox.down||kit.tool==='trailer'||kit.tool==='baler'?.011:.27),1-Math.exp(-dt*10));
    if(a.job?.working&&kit.tool==='spreader')for(let n=0;n<2;n++)m.spinners[n].rotation.y+=(n?1:-1)*dt*12;
    if(a.job?.working&&!a.gearbox.raised&&kit.tool==='header'){
     if(combo)m.combine.reel.rotation.x-=dt*10;else m.reel.rotation.x+=dt*9
    }
    m.extend(kit.tool,width,a.job?.working||a.time<=dt?0:dt)
   }
   if(hauling(a))towGrain(a,dt,speed);
   else hay.animate(a,m,dt,speed);
   if(!a.unloading?.grain&&hay.stow(a,m)){
    a.unloading=null;
    const n=hay.unload();paint();
    notice(hay.words(n)+' stored · My herd → Care to feed',5)
   }
   const seat=combo?1.22:-.447*m.frame.scale.z;
   hero.root.position.set(p.x+seat*Math.sin(a.yaw),m.root.position.y,p.z+seat*Math.cos(a.yaw));
   hero.animate(dt,a.time,0,false,{riding:true,saddleY:combo?2.26:1.224*m.frame.scale.y,saddleLean:.074});
  }else{
   hero.root.position.set(p.x,height,p.z);a.pat=Math.max(0,(a.pat||0)-dt);
   const pat=Math.sin(a.pat*pi);hero.animate(dt,a.time,speed,false,{pat,kneel:pat})
  }
  a.shadow.visible=!a.driving;a.shadow.position.set(p.x,height+.046,p.z);
  hero.root.rotation.y=a.yaw;
  const job=a.job,reach=job?.working?toolReach(job.id):0;
  const s=Math.sin(a.yaw),c=Math.cos(a.yaw);
  for(let i=0;i<a.dust.length;i++){
   const d=a.dust[i],u=(a.time*1.67+i*.379)%1;
   d.visible=!!a.job?.working&&!a.gearbox.raised&&speed>0&&!quietMotion.matches&&(!rains(farm.day)||i%4===0||job.id==='header');
   if(d.visible){
    const spreading=job.id==='spreader';
    const across=spreading?(i%2?1:-1)*(1.38+u*Math.cos(i*3.73)*1.47):Math.sin(i*7)*(job.hay?2.58:passWidth(a.field,job.lane,job.span)*3-.42);
    const along=(job.id==='header'?-2.38:reach)-u*(spreading?1.476:1.29);
    d.position.set(p.x+across*c+along*s,height+(spreading?.31:.16)+Math.sin(u*pi)*(spreading?.49:.7),p.z-across*s+along*c);
    const straw=job.id==='header'||job.hay,drill=job.id==='drill';
    d.material=mat(straw?(i%2?0xfed169:0xe1ac36):drill?0xffdc86:i%2?0xa36337:0x713921);
    d.rotation.set(u*8,i+u*7,5*u+i);
    if(straw)d.scale.set(.054,.32*(1-u*.61),.059);
    else d.scale.setScalar(drill?.074:spreading?.144:(1-u)*.27)
   }
  }
  greenroads.guides(a);
  const lens=frameAcres(a,dt);
  farmstead.sightline(a);
  const fadeTractor=!a.driving&&(a.view.orbit||a.view.yaw!==0);
  if(kit.tractor&&!!a.walkingView!==fadeTractor){
   a.walkingView=fadeTractor;
   model.root.traverse(m=>{
    if(m.material===solid||m.material===enamelPaint||m.material===farmstead.scenery)
     m.material=a.walkingView?farmstead.scenery:m.userData.enamel?enamelPaint:solid
   })
  }
  const night=clamp((farm.minutes-990)/212,0,1);
  if(night&&a.lamp)a.lamp.position.set(p.x,4,p.z);
  if(draw){

   // The garden contact atlas projects the valley's buildings and paths
   // onto shared materials. Restore it immediately after this render.
   const previous=surface.contactMap.value;
   surface.contactMap.value=null;
   const visible=hero.root.visible;
   if(a.view.cab)hero.root.visible=false;
   a.skylight.material.uniforms.clockSky.value=quietMotion.matches?0:clock+a.time;
   a.skylight.position.copy(lens.position);
   try{valleyWorks.mirrors(a,lens);renderer.render(a.scene,lens)}finally{
    hero.root.visible=visible;surface.contactMap.value=previous
   }
  }
 }
 // Prepare the expensive terrain atlas and shaders while the player is still
 // in the valley. Consume this scene once, keeping live crops and actors fresh.
 let prepared=null,queued=false;
 const groundKey=()=>[seasonIndex(),rains(farm.day),farm.roads.office,JSON.stringify(farm.roads.parcels),...ownedFields().map(f=>f.index+'-'+f.passes+'-'+f.count)].join('/');
 function dropTerrain(a){
  for(const g of a.batched)g.children[0].geometry.dispose();
  for(const material of a.fieldMaterials){material.map.dispose();material.dispose()}
  a.scene.clear()
 }
 function prepare(){
  if(chapter()<9||area||queued||prepared?.key===groundKey())return;
  queued=true;
  (window.requestIdleCallback||((fn)=>setTimeout(fn,100)))(()=>{
   queued=false;if(area||document.hidden)return;
   if(prepared)dropTerrain(prepared);
   const a=prepared={scene:new T.Scene(),key:groundKey(),fieldMaterials:[],signs:[]};
   const sky=a.scene;sky.fog=new T.Fog(0x98ddff,23,75);
   landscapeHere(a);
   // Prepare verge geometry and materials before reaching the lane.
   a.road={};fieldDesk.refreshYard(a);
   const direct=new T.DirectionalLight(),hemi=new T.HemisphereLight();
   sky.add(direct,hemi);
   const lens=new T.PerspectiveCamera(51,1,.1,132);
   lens.position.set(25.6,5,-46);lens.lookAt(25.6,1,-31);
   // These programs use the farm's linear fog and a different shadow setup.
   try{
    for(const mat of a.fieldMaterials)if(mat.map)renderer.initTexture?.(mat.map);
    // Only start compilation. Three's compileAsync keeps polling materials
    // that may already be disposed if the player changes season or fields.
    renderer.compile(sky,lens)
   }catch(e){/* The normal draw path can compile on older WebGL drivers. */}
   a.previewLights=[direct,hemi]
  },{timeout:950})
 }
 // One shared sky texture and shader across the valley and Broad Acres.
 // Its radius fits inside the cab camera. The shorter mirror frustum
 // sees the same horizon tint as its background.
 function fieldDome(a,sun){
  if(!room)light();
  const dome=sky.clone();
  dome.scale.setScalar(1.206);a.scene.add(dome);a.skylight=dome;
  const u=dome.material.uniforms;
  a.scene.fog.color.copy(u.low.value);a.scene.background.copy(u.low.value);
  sun.position.copy(sunOffset);
 }
 function enter(destination='fields'){
  if(chapter()<9)return growing.later();
  if(area)return;
  closePanel();stopMoving();work=null;messageBox.classList.remove('show');
  const chosen=sections[kit.field],f=chosen&&open(chosen)?chosen:sections[0];
  if(kit.tractor&&!kit.parked&&kit.tool===undefined)kit.tool=(f.hay?hay.tools:['header','drill','plow']).find(id=>owned(id)&&available(f,id).length);
  const p=V(passX(f,entryLane(f)),0,f.south+4),sky=new T.Scene(),night=clamp((farm.minutes-990)/212,0,1);
  const where=Object.hasOwn(sites,destination)?destination:kit.parked&&destination!=='visitField'?'shed':null;
  if(where)p.set(farmstead.stops[where][0],0,farmstead.stops[where][1]);
  const a=area={scene:sky,field:f,site:where,driving:!!kit.tractor&&!where&&!kit.parked,cells:[],fieldOf:[],frames:new Map(),signs:[],fieldMaterials:[],tiles:new Map(),dust:[],
   camera:new T.PerspectiveCamera(51,1,.1,132),p,view:{points:new Map(),mode:0,zoom:1,tilt:0,yaw:0,orbit:false},yaw:pi,time:0};
  setCab(false);
  sky.background=new T.Color(forecast(farm.day)?0xb6d4e3:0x98ddff).lerp(new T.Color(0x363d76),night);
  sky.fog=new T.Fog(sky.background,23,75);
  const sun=new T.DirectionalLight(0xffebc1,2.28-night*1.41);sun.position.set(-15,27,9);
  if(forecast(farm.day)){sun.intensity*=.78;sun.color.setHex(0xdce7fb)}
  else sun.color.lerp(new T.Color(0xffae73),Math.sin(night*pi)*.74);
  surface.wetSky.value=rains(farm.day)?1:0;
  sky.add(sun,new T.HemisphereLight(0xfff8ff,0xffe8d8,2-night*.62));
  fieldDome(a,sun);
  if(night){a.lamp=new T.PointLight(0xffdb89,night*29,10);a.lamp.position.set(p.x,4,p.z);sky.add(a.lamp)}
  if(prepared&&prepared.key===groundKey()){
   prepared.scene.remove(...prepared.previewLights);
   const yard=prepared.road.yard;
   yard.removeFromParent();yard.children[0].geometry.dispose();
   prepared.batched=prepared.batched.filter(g=>g!==yard);
   for(const name of ['mill','fieldMaterials','signs','batched'])a[name]=prepared[name];
   for(const child of [...prepared.scene.children])sky.add(child)
  }else{if(prepared)dropTerrain(prepared);landscapeHere(a)}
  prepared=null;hay.build(a);
  for(const field of sections)if(open(field)){
   const frame=group(sky);a.frames.set(field,frame);
   for(let side of [-1,1]){
    if(field.hay){
     box(frame,brass,field.x+side*3.16,.082,(field.north+4)/2,.093,.037,4.18-field.north);
     box(frame,brass,field.x,.085,side<0?field.north:4,6.41,.039,.12)
    }else{
     const edge=side<0?field.north:field.south;
     box(frame,0xffe166,field.x+side*(field.half+.116),.212,(field.north+field.south)/2,.159,.032,field.south+.19-field.north);
     for(let l=0;l<field.passes;l++)for(const dir of [-1,1])
      box(frame,brass,laneX(field,l)+dir*2.73,.144,edge,.52,.045,.169);
    }
   }
   bake(frame,false);a.batched.push(frame);
   if(!field.hay)for(let i of field.ids){a.fieldOf[i]=field;redraw(i)}
  }
  if(kit.tractor){
   model=buildTractor();sky.add(model.root);
   if(fleet.combined()){
    model.combine?.root.removeFromParent();model.combine=fleet.machine('header');model.root.add(model.combine.root)
   }
   if(kit.wagon){
    model.wagon=fleet.machine('wagon');sky.add(model.wagon.root)
   }
   model.root.rotation.y=kit.parked?0:pi;
   if(kit.parked)model.root.position.set(14,.138,-42);
   else model.root.position.set(passX(f,entryLane(f)),0,f.south+4)
  }
  // Fold wide tools before making garage display copies.
  if(kit.tractor)for(const id of basics)model.extend(id,1);
  a.ranch=farmstead.ranch(a,kit.tractor?model:null);
  a.ops={shed,hitch,driveOut,setCab,target,select,ride,park,run,finish,nextPass,toolSpan,toolReach,pendingLanes,eligible,toYard,viewLabel,choose,equipment,routeLane,paint,redraw,notice,halt,passX,passCount,passWidth,passOf,nearPass,trip,haulGrain,grainPanel,harvestDesk,special,leave};
  fieldwork.mount(a,model);harvest.mount(a,model);south.mount(a);farmroutes.mount(a,model);county.mount(a);motor.mount(a,model,fleet);
  for(let i=0;i<18;i++)a.dust.push(gem(sky,i%2?0xebaf64:0xad6237,0,0,0,.1));
  a.shadow=contact(sky,0,0,1.9,1.39);
  sky.add(hero.root);$('#hud').hidden=true;ui.hidden=false;
  greenroads.mount(a,kit.tractor?model:null,destination,moveKeys);yards.mount(a);acresPlus.mount(a);steward.mount(a);
  paint();tick(.016);
  if(destination==='gate'){notice('');saveFarm();return}
  if(destination==='haul')return haul();
  if(destination==='load')return grainPanel();
  if(destination==='silo'){saveFarm();return notice('Tap Silos for bulk storage and crop prices.')}
  if(destination==='meadow'&&kit.parked)return driveOut(f);
  notice(!where&&f.hay?'Mow, bale, load, then haul to Sunny Barn.':produce.includes(where)?'Tap an animal or choose Care.':where==='barn'?simpleUI.on?'Tap Menu for pastures, the garage and fields.':'Tap the barn icon for pastures, the garage and fields.':kit.parked?'Your tractor is parked. Enter the garage to choose a tool.':!kit.tractor?'Explore on foot or shop for a tractor in town.':!kit.tool?(tools.some(owned)?'Choose a tool to attach.':'Visit the shop for attachments.'):simpleUI.on?'Tap Tools to change equipment.':'Steer or tap a tool. Tap the field name to change fields.',4);
  saveFarm()
 }
 function leave(){
  const a=area;if(!a||a.job)return;
  if(garage.active)garage.exit();
  acresPlus.clear(a);yards.clear(a);greenroads.unmount(a);halt();closePanel();sound.motor(null);
  scene.add(hero.root);hero.root.position.copy(pos);hero.root.rotation.y=heading;
  hero.animate(.09,clock,0,false,{});
  if(a.walkingView)model.root.traverse(m=>{if(m.material===farmstead.scenery)m.material=m.userData.enamel?enamelPaint:solid});
  motor.clear(a);county.clear(a);farmroutes.clear(a);harvest.clear(a,model);fieldwork.clear(a);model?.root.removeFromParent();
  for(let g of a.batched)g.children[0].geometry.dispose();
  for(let tile of a.tiles.values())tile.geometry.dispose();
  for(const material of a.fieldMaterials){material.map.dispose();material.dispose()}
  for(let item of a.scene.children)if(item.isSprite)item.material.dispose();
  a.scene.clear();area=null;ui.hidden=true;$('#hud').hidden=false;
  active=places.find(s=>s.kind==='fields'&&nearby(s))||null;
  dirty=true;view(.016);saveFarm()
 }
 function soilChanged(i){if(area&&area.fieldOf[i]){redraw(i);paint()}}
 function harvestDesk(){
  const a=area;if(!a||a.job||a.trip||a.unloading)return;
  halt();harvest.desk(a,model,fleet)
 }
 function repaint(){
  if(!area||area.job||area.trip||area.utility)return;
  const pos=area.p.clone(),angle=area.yaw,field=area.field,driving=area.driving,mode=area.view.mode;
  const parked=!driving&&kit.tractor&&!kit.parked&&{pos:model.root.position.clone(),yaw:model.root.rotation.y};
  leave();enter();area.p.copy(pos);if(south.blocked(area,pos.x,pos.z))area.p.z=pos.z>205?193:142.5;
  area.yaw=angle;area.driving=driving&&!!kit.tractor&&!kit.parked;if(parked){model.root.position.copy(parked.pos);model.root.rotation.y=parked.yaw}
  area.view.mode=mode;viewLabel();
  if(open(field)){area.field=field;kit.field=sections.indexOf(field)}paint()
 }
 function special(f,kind){
  if(!kit.tractor)return;
  if(!area){
   closePanel();if(voyage)endVoyage();if(room)leaveRoom();
   kit.field=f.index;kit.parked=false;enter()
  }
  const a=area;
  if(a.job||a.trip||a.unloading||a.operator||a.transfer)return;
  closePanel();halt();kit.parked=false;kit.tool=null;a.tow=false;a.site=null;
  a.driving=true;a.utility=kind;a.serviceField=f;a.field=f;kit.field=f.index;
  a.yaw=pi;a.p.set(kind==='stock'?10:kind==='wash'?38:(f.start??f.x),0,kind==='stock'?47:kind==='wash'?-25:f.south+4);
  if(kind==='wash')a.washStart=a.time;
  if(kind==='spray')a.sprayed=0;
  if(kind==='country')return a;
  paint();saveFarm();notice(({stock:'Drive to Sunny Barn or tap Deliver',wash:'Washing at the pressure station',spray:'Drive over pests or tap Auto spray',snow:'Drive through snow or tap Auto plow'})[kind],4)
 }
 function roadModel(){
  const m=buildTractor(),root=m.frame.clone();
  for(const {hub,r} of m.wheels){
   const wheel=root.children[m.frame.children.indexOf(hub)];
   if(wheel){wheel.userData.roadWheel=r*.6;if(farm.steward?.tyres)wheel.scale.x*=1.25}
  }
  root.scale.multiplyScalar(.6);return root
 }
 return {get preview(){return prepared},survey,prepare,buildTractor,roadModel,assist,dealer,get zone(){return area},strip,laneOf,surveySouth,currentField:()=>area&&!area.field.hay?area.field:null,refreshEstate:()=>{if(area)paint()},goField:f=>{kit.field=f.index;saveFarm();if(area){closePanel();target(f)}else visit()},repaint,special,harvestDesk,sections,ownedFields,beds,slot,plantAt,plotCount,allCrops,siloLink,refreshSilos,atSilo,backToField,soilChanged,hayMenu,journey,leave,pet,shopLink,fieldLink,wideLink,tradeIn,showroom,visit,enter,tick,tilled,sow,morning,tradeLink,get active(){return !!area}}
})();
