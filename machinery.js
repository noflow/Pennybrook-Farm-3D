'use strict';
// One saved level per machine class. Old Rowan and harvester flags still
// unlock the original tractor, land expansions and all existing attachments.
function createFleet(kit){
 const catalog={
  tractor:[null,
   ['Rowan tractor',180,'Standard speed',1],
   ['Spruce tractor',390,'30% faster driving and field work',1.3],
   ['Cedar tractor',720,'60% faster driving and field work',1.6]],
  header:[null,
   ['Harvester',75,'Picks every ripe crop',1],
   ['Amber combine',460,'35% faster than Rowan · 1 extra grain every 2 grain plots',1.35],
   ['Summit combine',850,'70% faster than Rowan · 1 extra grain per grain plot',1.7]],
  wagon:[null,
   ['Brook grain trailer',160,'18 grain · One axle',18],
   ['Valley grain trailer',390,'48 grain · Twin axles',48],
   ['Bison grain cart',690,'96 grain · Three axles',96],
   ['Highway semi-truck',1150,'160 grain · Road cab and four axles',160]]
 };
 const categories={tractor:'Tractors',header:'Combines',wagon:'Grain trailers'};
 const keys={tractor:'tractorTier',header:'headerTier',wagon:'wagon'};
 const level=k=>kit[k]?kit[keys[k]]||1:0;
 const current=k=>catalog[k][level(k)];
 const grain=silos.grain,grainName='all eight grain crops';
 const count=()=>Object.values(kit.grain||{}).reduce((a,b)=>a+b,0);
 const capacity=()=>current('wagon')?.[3]||0;
 const fee=()=>count()*3;
 const combined=()=>level('header')>1;
 const speed=id=>current(id==='header'&&combined()?'header':'tractor')?.[3]||1;
 const badge=k=>k==='header'?'combine':k;
 Object.assign(art,{
  combine:'<path fill="#ffbc30" d="M2 8h13V4h10v15H4z"/><path fill="#90dceb" d="M15 6h8l2 8H15z"/><path fill="#d9432b" d="M21 17h8l2 7H18z"/><path d="M3 11h8M1 5h13" stroke-width="2"/><circle fill="#304556" cx="7" cy="23" r="4.5"/><circle fill="#304556" cx="18" cy="22" r="7.5"/><circle fill="#ffdf72" cx="18" cy="22" r="3.7"/><path d="M22 19h7m-4-3v7"/>',
  wagon:'<path fill="#ffc444" d="M3 10q4-9 11-5 7-4 12 5Z"/><path fill="#239e91" d="M2 10h25l-3 11H4z"/><path stroke="#d4ffca" d="M8 12v7m6-7v7m6-7v7"/><path d="M4 22h26" stroke-width="3"/><circle cx="8" cy="25" r="5" fill="#28415a"/><circle cx="19" cy="25" r="5" fill="#28415a"/><path stroke="#ffdc85" d="M7 25h2m9 0h2" stroke-width="3"/>'
 });
 // A bigger chassis unlocks a choice of tools. Ownership and the selected
 // working width are separate, so you can return to a smaller setup for free.
 const fittings={
  plow:{name:'plow',prices:[0,0,90,175]},
  drill:{name:'seed drill',prices:[0,0,120,230]},
  header:{name:'header',prices:[0,0,160,310]}
 };
 const power=id=>level(id==='header'?'header':'tractor');
 const widest=id=>fittings[id]&&kit[id]?Math.max(1,Math.min(power(id),kit.extensions?.[id]||1)):1;
 const width=id=>Math.min(widest(id),kit.widths?.[id]||1);
 const label=(id,n)=>n*3+'-row '+fittings[id].name;
 function required(id,n){
  if(power(id)<n)return 'Needs '+(id==='header'?n===2?'Amber or Summit combine':'Summit combine':n===2?'Spruce or Cedar tractor':'Cedar tractor');
  if(!kit[id])return 'Buy the standard '+fittings[id].name+' first';
  return ''
 }
 const price=(id,n)=>Math.max(0,fittings[id].prices[n]-fittings[id].prices[widest(id)]);
 function fit(id,n,buy=false){
  if(!fittings[id]||![1,2,3].includes(n)||required(id,n))return false;
  const cost=buy?price(id,n):0;
  if(buy?(room?.id!=='tools'||n<=widest(id)||cost>farm.coins):n>widest(id))return false;
  const old={extensions:kit.extensions,widths:kit.widths};
  if(buy)kit.extensions={...kit.extensions,[id]:n};
  kit.widths={...kit.widths,[id]:n};
  farm.coins-=cost;saveFarm();
  if(canSave)return true;
  farm.coins+=cost;Object.assign(kit,old);return false
 }
 function wideShop(preview,msg=''){
  if(room?.id!=='tools')return;
  const again=text=>wideShop(preview,text);
  dialog('Wide attachments','plow','farmBook acDealer');
  note(farm.coins+' coins · '+(msg||'One strip is 3 rows. Choose a tool to see it on your machine.'));
  for(const id of Object.keys(fittings)){
   for(const n of [2,3]){
    const need=required(id,n),have=n<=widest(id),due=price(id,n);
    const detail=need||(have?(width(id)===n?'Fitted':'In the shed'):'Covers '+n+' strips per pass');
    const row=option(id==='header'?'combine':id,label(id,n)+(have?'':' · '+due+' coins'),detail,()=>inspect(id,n),!!need);
    row.dataset.fitting=id+n
   }
  }
  note('Changing widths is free in Broad Acres. A 9-row tool includes the 6-row setting. You get full credit for a 6-row upgrade.');
  option('tractor','Machinery & trade-ins','Upgrade tractors and combines',()=>machinery.tradeIn());
  option('plow','Tractors & attachments','Buy a standard tool',()=>machinery.showroom());
  option('exit','Back to Copper Tools','',()=>toolsPanel());
  function inspect(id,n){
   const have=n<=widest(id),due=have?0:price(id,n),balance=farm.coins-due;
   dialog(label(id,n),id==='header'?'combine':id,'farmBook acDealer');
   preview(id,undefined,n);
   const machine=current(id==='header'?'header':'tractor')[0];
   note(machine+' · '+n*3+' rows across. A 15-row field takes '+Math.ceil(5/n)+' passes. The wings retract for a narrower finish.');
   const bars=document.createElement('div');bars.className='acDemo';
   for(let j=0;j<5;j++){
    const tile=document.createElement('b');tile.dataset.pass=Math.floor(j/n)+1;tile.textContent='Pass '+tile.dataset.pass;
    if(j%n===0){tile.style.flex=Math.min(n,5-j);bars.append(tile)}
   }
   bars.setAttribute('aria-label','Pass number for each of five strips');content.append(bars);
   const credit=fittings[id].prices[widest(id)];
   if(!have&&credit)note(fittings[id].prices[n]+' coins − '+credit+' already paid = '+due+' coins');
   option(have?id:'coin',have?'Fit '+label(id,n):'Buy for '+due+' coins',balance<0?'Save '+(-balance)+' more coins':have?'Switch widths for free':balance+' coins left · Fits automatically',()=>{
    if(!fit(id,n,!have))return again('No change made. Your coins are safe.');
    again(label(id,n)+' fitted!')
   },balance<0).classList.add('acresLink');
   option('exit','Back to wide attachments','',()=>again())
  }
 }
 function quote(k){
  const old=current(k),tier=k==='header'?Math.max(2,level(k)+1):level(k)+1;
  const next=catalog[k][tier],credit=old?Math.floor(old[1]*.6):0;
  const need=next&&horizon.lock(tier>=3?4:tier===2?3:1)||(!kit.tractor&&k!=='tractor'?'Buy a Rowan tractor first':k==='wagon'&&!kit.header?'Get a harvester or combine first':'');
  return {old,next,tier,credit,need,due:next?next[1]-credit:0}
 }
 function catalogScreen(preview,back,refresh,message=''){
  if(room?.id!=='tools')return;
  const again=msg=>catalogScreen(preview,back,refresh,msg);
  dialog('Farm machinery','tractor','farmBook');
  note(farm.coins+' coins · '+(message||'Trade up for 60% of your old machine’s price. Pick a model to see it up close.'));
  for(const k of Object.keys(catalog)){
   const q=quote(k),{old,next,credit,due,need}=q;
   const label=next?next[0]+' · '+due+' coins':old[0]+' · Top model';
   const hint=next?(need||next[2])+(old?' · Trade '+old[0]+' for '+credit+' coins':''):old[2];
   const row=option(badge(k),label,hint,()=>details(k,q),!next);
   const tag=document.createElement('b');tag.className='fleetTag';tag.textContent=categories[k];row.querySelector('span').prepend(tag)
  }
  if(kit.wagon)note('Grain trailer · '+count()+' / '+capacity()+' loaded. Upgrades keep your whole load.');
  option('plow','Wide attachments','Plows, seed drills and combine headers',()=>wideShop(preview));
  option('plow','Tractors & attachments','Rowan, plow, seed drill, harvester and more',back);
  option('sprout','Go to Broad Acres','Try your machines in the fields',()=>machinery.visit()).classList.add('acresLink');
  function details(k,q){
   const {old,next,tier,credit,due,need}=q;
   dialog(next[0],badge(k),'farmBook');preview(k,tier);
   note(next[2]+'. '+(k==='tractor'?'Supports plows and drills up to '+tier*3+' rows wide. Wide tools sold separately.':k==='header'?'Fits headers up to '+tier*3+' rows wide, sold separately. Grain bonuses apply to '+grainName+'.':'Loads '+grainName+' as you harvest. Haul to the silos or Sunny Barn for 3 extra coins per grain.'));
   const receipt=document.createElement('div');receipt.className='fleetBill';
   receipt.innerHTML='<span>Price</span><b>'+next[1]+'</b>'+
    (old?'<span>Trade in '+old[0]+'</span><b>−'+credit+'</b>':'')+
    '<strong>You pay</strong><strong>'+due+' coins</strong>';
   content.append(receipt);
   const balance=farm.coins-due;
   option('coin',(old?'Trade in':'Buy')+' for '+due+' coins',need||(balance<0?'Save '+(-balance)+' more coins':balance+' coins left · Keep all other equipment'),()=>{
    if(room?.id!=='tools'||current(k)!==old||quote(k).need||farm.coins<due)return;
    const before={...kit};
    farm.coins-=due;
    if(k!=='wagon')kit[k]=true;
    kit[keys[k]]=tier;
    if(k==='header'&&!kit.parked)kit.tool=k;
    saveFarm();
    if(!canSave){
     farm.coins+=due;
     for(const key of Object.keys(kit))if(!(key in before))delete kit[key];
     Object.assign(kit,before);
     return again('Saving unavailable. Your coins and equipment are unchanged.')
    }
    refresh();again(next[0]+' delivered to Broad Acres!')
   },!!need||balance<0).classList.add('acresLink');
   option('exit','Back to trade-ins','',()=>again())
  }
 }
 // Amber's half bonus carries between fields, interrupted passes and saves.
 function extra(id){
  if(!grain.includes(id)||!combined())return 0;
  if(level('header')===3)return 1;
  kit.halfGrain=!kit.halfGrain;
  return kit.halfGrain?0:1
 }
 function store(id,grade,amount){
  if(kit.directGrain||!grain.includes(id))return 0;
  if(combined())return harvest.store(id,grade,amount);
  if(!kit.wagon)return 0;
  const n=Math.min(amount,capacity()-count());
  if(n<=0)return 0;
  const key=soilCare.stacks(id)[grade][2];
  kit.grain??={};kit.grain[key]=(kit.grain[key]||0)+n;
  return n
 }
 function stacks(){
  return grain.flatMap(id=>soilCare.stacks(id).map(([bin,key,name])=>({bin,key,name,n:kit.grain?.[name]||0,id}))).filter(x=>x.n)
 }
 function unload(toSilo=false){
  if(toSilo)return silos.receive(stacks());
  const items=stacks(),pay=fee();
  if(!pay)return '';
  const saved=kit.grain;
  for(const {bin,key,n} of items)bin[key]=(bin[key]||0)+n;
  farm.coins+=pay;kit.grain={};saveFarm();
  if(!canSave){
   kit.grain=saved;farm.coins-=pay;
   for(const {bin,key,n} of items)bin[key]-=n;
   return 'Save unavailable · Load kept on the trailer.'
  }
  return 'Grain in your bag · +'+pay+' coins for hauling!'
 }
 // Model kits face +Z. The dealer and the working farm share baked parts.
 const ink=0x233546,black=0x202834,silver=0xa3bec4,cream=0xffefd0,amber=0xffb532,
  teal=0x168d82,ruby=0xc5362b;
 function tires(root,wheels,x,z,r,width,rim){
  for(const side of [-1,1]){
   const hub=group(root,side*x,r+.038,z);
   const drum=(c,offset,radius,depth)=>rod(hub,c,[side*(offset-depth/2),0,0],[side*(offset+depth/2),0,0],radius,20);
   drum(black,0,r,width);drum(ink,width*.44,r*.88,width*.22);
   drum(rim,width*.56,r*.65,.084);drum(cream,width*.56+.045,r*.4,.075);drum(ink,width*.56+.102,r*.19,.079);
   for(let i=0;i<16;i++){
    const t=group(hub);t.rotation.x=i*tau/16;
    box(t,0x384454,0,r,0,width*1.055,.082,.208*r).rotation.y=side*(i%2?.19:-.19);
    if(i%4===0)box(t,ink,side*(width*.56+.1),r*.31,0,.065,.058,.058)
   }
   bakeEquipment(hub);wheels.push({hub,r})
  }
 }
 function cab(p,c,x,y,z,w,d){
  for(const s of [-1,1]){
   rod(p,ink,[x+s*w,y,z+d*.78],[x+s*w,y+1.78,z+d],.061);
   rod(p,ink,[x+s*w,y,z-d],[x+s*w,y+1.78,z-d],.065);
   box(p,c,x+s*w,y+.15,z,.09,.24,1.82*d);
   box(p,cream,x+s*w*.77,y+1.75,z+d+.04,.31,.16,.115);
   if(y!==1.14){box(p,ink,x+s*(w+.14),y+1.4,z+d,.32,.055,.07);
   box(p,ink,x+s*(w+.26),y+1.29,z+d,.176,.33,.084);
   box(p,silver,x+s*(w+.26),y+1.29,z+d-.049,.147,.282,.04)}
  }
  box(p,ink,x,y+1.77,z,2*w+.26,.13,2*d+.25);
  box(p,c,x,y+1.88,z,2*w+.4,.13,2*d+.38);
  box(p,cream,x,y+1.978,z,2*w-.14,.072,2*d-.1);
  tube(p,ink,x-w*.76,y+2.09,z-d*.55,.126,.14,.16);
  tube(p,amber,x-w*.76,y+2.26,z-d*.55,.091,.126,.224)
 }
 // Work in the vehicle's local frame. The wheel, gauges and bonnet stay
 // fixed to the chassis when the driver glances out of a side window.
 function cockpit(parent,y,z,trim){
  const panel=group(parent,0,y,z),base=group(panel);
  const col=0x344658,face=0x132738;
  box(base,ink,0,-.137,.186,1.24,.278,.243);
  box(base,col,0,-.021,.171,1.21,.072,.238);
  box(base,trim,0,-.086,.061,1.23,.036,.02);
  rod(base,black,[0,-.24,.136],[0,.07,0],.052,12);
  const gauge=group(base,0,.091,.087);
  gauge.rotation.x=.66;
  for(const side of [-1,1]){
   const x=.395*side;
   rod(gauge,silver,[x,0,.023],[x,0,-.036],.12,32);
   rod(gauge,face,[x,0,-.036],[x,0,-.043],.108,32);
   for(let j=-5;j<=5;j++){
    const a=j*.418;
    box(gauge,j< -3?0xff7342:j>1?0x65edbf:cream,x+Math.sin(a)*.087,Math.cos(a)*.087,-.045,.008,j%2?.017:.028,.004).rotation.z=-a
   }
   if(side>0)rod(gauge,amber,[x,0,-.049],[x-.042,.059,-.049],.007,8,.003);
   rod(gauge,silver,[x,0,-.05],[x,0,-.057],.015,12);
   for(let j=0;j<3;j++)box(gauge,[0x75dcd6,amber,0xff7850][j],side*(.143+j*.038),.012,-.028,.029,.033,.042)
  }
  const needle=group(panel,-.395,.091,.087);needle.rotation.x=.66;
  const dial=group(needle);
  rod(dial,0xff7546,[0,0,-.05],[0,.078,-.05],.008,8,.003);
  const shaft=group(panel,0,.07,0);shaft.rotation.x=.68;
  const wheel=group(shaft);
  shape(wheel,geo('rim',()=>new T.TorusGeometry(.244,.026,10,48)),black,0,0,0);
  for(const a of [pi/2,-pi/2,pi]){
   const spoke=group(wheel);spoke.rotation.z=a;
   box(spoke,col,0,.131,.002,.051,.214,.033);
   box(spoke,silver,0,.151,-.016,.023,.113,.006)
  }
  rod(wheel,ink,[0,0,.024],[0,0,-.034],.078,24);
  rod(wheel,trim,[0,0,-.034],[0,0,-.044],.057,24);
  box(wheel,amber,0,.245,0,.025,.051,.053);
  for(const s of [-1,1])oval(wheel,cream,.012*s,0,-.046,.016,.036,.006).rotation.z=s*.56;
  bakeEquipment(base);bakeEquipment(wheel);bakeEquipment(dial);
  return {wheel,dial}
 }
 function tractorTrim(body,wheels,frame,tier){
  if(tier===1)return;
  const heavy=tier===3,c=kit.paint||(heavy?0x2755b3:teal);
  cab(body,c,0,1.14,-.46,.771,.749);
  for(let s of [-1,1]){
   box(body,c,s*.977,1.53,-.79,heavy?1.35:.81,.164,1.5);
   box(body,cream,s*.665,1.393,.977,.079,.098,1.48);
   box(body,ink,s*.687,1.659,.508,.153,.51,.235);
   box(body,ink,s*.77,.675,.142,.438,.074,.342)
  }
  box(body,c,0,1.604,.963,1.367,.19,1.69);
  box(body,ink,0,.597,2.028,1.343,.41,.45);
  for(let i=-3;i<4;i++)box(body,silver,.154*i,.62,2.241,.078,.329,.104);
  if(heavy){
   tires(frame,wheels,1.638,-.789,.672,.477,amber);
   tube(body,ink,.592,2.09,.55,.065,.077,1.03);
   tube(body,silver,.592,2.658,.55,.092,.1,.118)
  }
  frame.scale.set(heavy?1.23:1.13,heavy?1.17:1.09,heavy?1.158:1.081)
 }
 // Telescoping pairs add three metres per side. The central three-row
 // frame stays on the machine, including when it is parked in a shed bay.
 function extensions(parent,id,paint,trim){
  const pairs=[];
  for(let stage=1;stage<=2;stage++){
   for(const s of [-1,1]){
    const wing=group(parent,s*3*stage,0,0),frame=group(wing),cutter=id==='header';
    const mid=s*1.5,end=s*2.94;
    const rotor=cutter?group(wing,0,.863,3.006):null;
    if(cutter){
     box(frame,trim,mid,.589,2.376,3,.745,.328);
     box(frame,ink,mid,.243,2.853,3,.184,1.069);
     box(frame,paint,end,.682,2.882,.14,.96,1.27);
     rod(frame,paint,[end,.317,3.27],[end,.162,3.856],.19,6,.02);
     for(let i=0;i<13;i++)box(frame,cream,s*(.1+i*.231),.228,3.428,.101,.075,.416);
     rod(rotor,ink,[0,0,0],[s*3,0,0],.159,12);
     for(let i=0;i<6;i++){
      const bar=group(rotor);bar.rotation.x=i*tau/6;
      box(bar,paint,mid,.482,0,2.94,.086,.083);
      for(let x of [.15,1.5,2.82])box(bar,ink,x*s,.239,0,.078,.49,.073);
      for(let j=0;j<8;j++)box(bar,ink,s*(.26+j*.354),.534,0,.032,.146,.038)
     }
     box(frame,amber,end,1.21,2.556,.156,.115,.46)
    }else{
     box(frame,ink,mid,.56,0,3.04,.187,.26);
     box(frame,paint,mid,.721,0,3,.201,.406);
     rod(frame,silver,[s*.064,.68,.063],[s*.844,.89,.04],.069);
     box(frame,amber,s*.115,.729,0,.197,.318,.471);
     if(id==='plow'){
      for(let i=0;i<6;i++){
       const x=s*(.24+i*.503);
       box(frame,ink,x,.433,0,.084,.58,.139);
       const disc=group(frame,x,.29,-.069);disc.rotation.y=.53*s;
       rod(disc,silver,[-.055,0,0],[.055,0,0],.273,10);
       rod(disc,ink,[-.076,0,0],[.076,0,0],.102,10)
      }
     }else{
      for(const x of [.795,2.196]){
       box(frame,trim,s*x,.981,0,1.324,.526,.695);
       box(frame,amber,s*x,1.24,0,1.36,.106,.752);
       box(frame,cream,s*x,.959,-.361,.444,.173,.041);
       for(let j=-1;j<=1;j++)tube(frame,ink,s*(x+j*.439),.366,0,.099,.06,.542)
      }
     }
     box(frame,ruby,end,.735,-.26,.201,.234,.139);
     box(frame,cream,end,.754,-.339,.106,.118,.025)
    }
    bake(frame,false);if(rotor)bake(rotor,false);
    wing.visible=false;pairs.push({wing,rotor,stage})
   }
  }
  let deployed=1;
  return (n,phase=0,dt=0)=>{
   // Retract outer sections first. Previews and shed racks set the width immediately.
   const travel=dt&&!quietMotion.matches?dt*6:2;
   deployed+=clamp(n-deployed,-travel,travel);
   for(const {wing,rotor,stage} of pairs){
    const open=clamp(deployed-stage,0,1);
    wing.rotation.z=Math.sign(wing.position.x)*(1-open)*1.48;wing.scale.x=open?.56+.44*open:0;
    wing.visible=wing.scale.x>.001;
    if(rotor)rotor.rotation.x=phase
   }
  }
 }
 function makeCombine(tier){
  const root=group(null),p=group(root),wheels=[],large=tier===3;
  const c=large?0xc73638:0xffb128,trim=large?0xffbf33:0x16867a;
  const block=(color,x,y,z,w,h,d)=>box(p,color,x,y,z,w,h,d);
  block(ink,0,.91,-.25,2.54,.68,4.04);
  block(c,0,1.934,-.81,2.89,1.51,3.19);
  block(trim,0,1.826,-.84,2.94,.23,3.205);
  block(ink,0,2.18,-2.433,2.32,.435,.086);
  for(let i=-6;i<=6;i++)block(silver,i*.166,2.19,-2.485,.06,.356,.045);
  block(cream,0,1.549,-2.471,.9,.212,.049);
  for(const s of [-1,1]){
   block(ruby,s*1.192,1.495,-2.45,.244,.172,.115);
   block(ink,s*1.477,2.216,-1.692,.068,.574,.927);
   for(let j=0;j<4;j++)block(silver,s*1.534,2.01+j*.127,-1.692,.056,.057,.822);
   block(cream,s*1.485,2.227,-.272,.071,.375,.88);
   block(c,s*1.79,1.98,.916,1.047,.14,1.812);
   block(ink,s*1.146,2.95,-.96,.097,.513,2.4).rotation.z=-s*.28;
   block(trim,s*1.24,3.212,-.96,.135,.122,2.53)
  }
  for(const z of [-2.155,.239])block(ink,0,2.947,z,2.48,.556,.082);
  block(c,0,1.921,1.37,2.411,.278,1.514);
  block(black,0,2.14,1.127,.699,.156,.622);
  block(ink,0,2.399,.823,.685,.617,.138);
  const dash=cockpit(root,2.53,1.624,c);
  cab(p,c,0,2.05,1.273,1.068,.803);
  for(let x of [-1.54,-.947])rod(p,ink,[x,.42,-.27],[x,2.39,-.27],.047);
  for(let j=0;j<5;j++)block(amber,-1.29,.522+j*.329,-.27,.735,.078,.148);
  // Auger along the near side of the grain tank.
  rod(p,trim,[1.258,2.52,-.246],[1.776,3.009,-.48],.211,10);
  // The moving discharge pipe is mounted with the harvest crew.
  bakeEquipment(p);
  const lift=group(root);
  const blade=(color,x,y,z,w,h,d)=>box(lift,color,x,y,z,w,h,d);
  for(let x of [-.65,.65])rod(lift,ink,[x,1.342,1.314],[x,.485,2.646],.158);
  blade(trim,0,.589,2.376,6.124,.745,.328);
  blade(ink,0,.243,2.853,6.106,.184,1.069);
  for(let x of [-2.98,2.98]){
   blade(c,x,.705,2.882,.16,.95,1.27);
   rod(lift,c,[x,.317,3.27],[x,.162,3.856],.19,6,.02)
  }
  for(let i=-12;i<=12;i++)blade(cream,i*.234,.228,3.428,.101,.075,.416);
  bakeEquipment(lift);
  const reel=group(lift,0,.863,3.006);
  rod(reel,ink,[-3,0,0],[3,0,0],.159,14);
  for(let i=0;i<6;i++){
   const slat=group(reel);slat.rotation.x=i*tau/6;
   box(slat,c,0,.482,0,5.87,.086,.083);
   for(const x of [-2.789,-.94,.94,2.789])box(slat,ink,x,.239,0,.078,.49,.073);
   for(let j=-7;j<=7;j++)box(slat,ink,j*.361,.534,0,.032,.146,.038)
  }
  bakeEquipment(reel);
  tires(root,wheels,1.641,.91,.896,large?.811:.636,trim);
  tires(root,wheels,1.361,-1.663,.598,.477,trim);
  if(large)tires(root,wheels,2.334,.91,.896,.41,amber);
  contact(root,0,0,6.31,9.12);contact(root,0,2.94,8.8,2.35);
  const harvest=group(root,0,2.696,-.975);
  oval(harvest,0xffc23c,0,.118,0,2.326,.78,2.33);
  for(let n=0;n<31;n++){
   const a=n*2.39,r=.174*Math.sqrt(n);
   gem(harvest,n%3?0xffdb74:0xf59a26,r*Math.sin(a),.515-r*r*.168,r*Math.cos(a),.142,.082,.15)
  }
  bakeEquipment(harvest);harvest.visible=false;
  let setWings;
  function extend(n,dt){
   if(n>1)setWings??=extensions(lift,'header',c,trim);
   setWings?.(n,reel.rotation.x,dt)
  }
  return {root,wheels,reel,harvest,dash,extend,lift}
 }
 function makeWagon(tier){
  const root=group(null),base=group(root),wheels=[],large=tier>=2,c=[0,teal,0x21588e,0xb84627,0x307d6e][tier];
  // Hitch origin at the rear drawbar. Bed pivots around the tailgate.
  const length=[0,3.19,4.32,5.8,7.39][tier],tail=-1.36-length,mid=tail+length*.5,h=tier>=3?1.98:large?1.63:1.26;
  for(let s of [-1,1]){
   rod(base,ink,[0,.65,0],[s*.91,.757,-1.65],.105);
   box(base,ink,s*.82,.741,mid,.199,.196,length);
   box(base,ruby,s*.88,.838,tail-.108,.348,.177,.1)
  }
  box(base,ink,0,.78,tail,2.4,.26,.17);
  bakeEquipment(base);
  const tip=group(root,0,.97,tail),p=group(tip);
  box(p,c,0,0,length/2,2.665,.15,length);
  for(let s of [-1,1]){
   box(p,c,s*1.292,h/2,length/2,.119,h,length);
   for(let j=0;j<=5;j++)box(p,cream,s*1.371,h/2,j*(length-.13)/5+.067,.075,h,.093);
   box(p,amber,s*1.326,h,length/2,.188,.122,length+.074);
   box(p,ink,s*1.369,.066,length/2,.138,.128,length)
  }
  box(p,c,0,h/2,length,2.66,h,.097);
  box(p,amber,0,h,length,2.75,.119,.136);
  bakeEquipment(p);
  const gate=group(tip,0,h,0);
  box(gate,c,0,-h/2,0,2.606,h,.099);
  for(let x of [-.97,0,.97])box(gate,cream,x,-h/2,-.075,.096,h,.082);
  box(gate,amber,0,0,0,2.79,.115,.125);bake(gate,false);
  const grain=group(tip,0,.1,length/2);
  box(grain,0xe6921d,0,h*.432,0,2.465,h*.864,length-.124);
  for(let i=-1;i<=1;i++)oval(grain,0xffc748,0,h*.864,i*length*.25,2.439,.639,length*.442);
  for(let i=0;i<32;i++)gem(grain,i%2?cream:amber,.862*Math.sin(i*2.38),h*.864+.249,length*.357*Math.cos(i*3.4),.104,.087,.169);
  bake(grain,false);
  for(const z of tier===4?[mid+1.78,mid+.52,mid-.74,mid-2]:tier===3?[mid+1.12,mid-.14,mid-1.4]:large?[mid+.467,mid-.795]:[mid-.27])tires(root,wheels,1.283,z,.528,.438,amber);
  contact(root,0,mid,4.62,1.68*length);
  function fill(amount,angle=0){
   grain.visible=amount>0;grain.scale.y=.15+amount*.85;
   tip.rotation.x=-angle;gate.rotation.x=angle*1.93
  }
  const kernels=[];
  for(let i=0;i<19;i++){
   const k=gem(root,i%2?0xffc130:0xffec9e,0,0,tail,.126,.17,.123);
   k.visible=false;kernels.push(k)
  }
  function spill(t){
   for(let i=0;i<kernels.length;i++){
    const k=kernels[i],u=(t*6+i*.379)%1;
    k.visible=t>.24&&t<.775&&!quietMotion.matches;
    if(k.visible)k.position.set(.914*Math.sin(i*2.28),1.072-u*u*.975,tail-.062-u*.646)
   }
  }
  return {root,wheels,fill,spill,mid}
 }
 const models={};
 function machine(key,tier=level(key)){
  if(!tier)return;
  return models[key+tier]??=key==='wagon'?makeWagon(tier):makeCombine(tier)
 }
 return {level,current,combined,widest,width,wideShop,fit,label,isGrain:id=>grain.includes(id),catalogScreen,extra,store,unload,count,fee,capacity,stacks,speed,tractorTrim,machine,cockpit,extensions}
}
