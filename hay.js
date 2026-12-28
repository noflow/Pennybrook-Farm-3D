'use strict';
// Keep meadow rows separate from the 48 garden plots. Each one is a single
// swath of grass, a windrow, a tied bale or bare stubble with a regrowth date.
const haymaking=(()=>{
 const gear={
  mower:['Mower',55,'Cut meadow grass into long rows. Grass grows back in three nights.'],
  baler:['Baler',85,'Gather each cut row and tie it into a bale. Use the mower first.'],
  trailer:['Hay trailer',60,'Pick up four bales, haul them to Sunny Barn and unload into the hayloft.']
 };
 const tools=Object.keys(gear);
 const meadows=['Clover Meadow','Buttercup Meadow'].map((name,i)=>({
  name,x:-34-i*11,hay:true,count:4,north:-15.2,ids:Array.from({length:4},(_,j)=>i*4+j)
 }));
 const data=farm.hay??={rows:Array.from({length:8},()=>({stage:0})),load:0,loft:0,served:0};
 const ready=i=>{
  const row=data.rows[i];
  return row.stage===3&&farm.day>=row.due?0:row.stage
 };
 const center=i=>1.6-4.8*(i%4);
 const jobs=f=>f.ids.reduce((a,i)=>{a[ready(i)]++;return a},[0,0,0,0]);
 function status(f){
  const [grass,cut,bales,rest]=jobs(f);
  if(rest===4){
   const n=Math.min(...f.ids.map(i=>data.rows[i].due))-farm.day;
   return 'Regrows in '+n+(n===1?' night':' nights')
  }
  return [grass&&grass+' tall',cut&&cut+' cut',bales&&bales+' baled'].filter(Boolean).join(' · ')
 }
 const load=()=>data.load;
 const served=()=>data.served===farm.day;
 const summary=()=>data.load+' / 4 on trailer · '+data.loft+' in loft';
 const words=n=>n+(n===1?' bale':' bales');
 function available(f,id){
  const stage=tools.indexOf(id);
  if(stage===2&&farm.country?.cargo.length)return [];
  return f.ids.filter(i=>ready(i)===stage).slice(0,stage===2?4-data.load:4)
 }
 const next=f=>data.load===4?'':tools.find(id=>available(f,id).length);
 const task={mower:'Mow',baler:'Bale',trailer:'Load'};
 function action(f,id,owned){
  const n=available(f,id).length;
  if(n&&owned(id))return task[id]+' '+n;
  const k=next(f);
  if(!k)return data.load?'Haul hay':'Meadows';
  return (owned(k)?'Fit ':'Buy ')+(k==='trailer'?'trailer':k)
 }
 function change(i,id){
  const r=data.rows[i];
  const stage=tools.indexOf(id);
  if(stage<0||ready(i)!==stage||stage===2&&data.load>=4)return false;
  r.stage=stage+1;
  if(stage===0){delete r.tedded;delete r.raked}
  if(stage===0)r.due=farm.day+3;
  if(stage===2){data.load++;if(r.raked)data.bonus=(data.bonus||0)+1}
  return true
 }
 function unload(){
  const n=data.load;
  data.loft+=n+(data.bonus||0);data.bonus=0;data.load=0;saveFarm();return n
 }
 function feed(back){
  option('hay',served()?'Meadow hay served':'Serve a hay bale',words(data.loft)+' in loft · +1 item per adult with water today',()=>{
   if(!data.loft||served())return;
   const n=estate.saveChange(()=>{
    data.loft--;data.served=farm.day;farm.feed=farm.day;
    return estate.milk(false)
   });
   if(!canSave)return back(estate.retry());
   back('One bale feeds the whole herd.'+(n?' Parlour collected '+n+' milk.':'')+(ranch.watered()?' +1 per remaining chore.':' Fill the troughs for one extra item per chore.'))
  },!data.loft||served())
 }
 Object.assign(art,{
  mower:'<path fill="#1f9e83" d="M2 12h28v10H2z"/><path fill="#ffcd55" d="M2 20h28l-3 6-3-4-3 4-3-4-3 4-3-4-3 4-3-4-3 4Z"/><path d="m6 12 9-8h2l9 8" stroke-width="3"/><path stroke="#eaffc2" d="M5 16h22"/>',
  baler:'<path fill="#ec6541" d="M2 21h5V9l5-5h12l4 5v15H6Z"/><path fill="#ffdb6b" d="M11 12h13v10H11z"/><path d="M14 13v8m7-8v8"/><circle cx="10" cy="24" r="5" fill="#354653"/><circle cx="10" cy="24" r="2" fill="#ffcb48"/>',
  hay:'<path fill="#ffdb70" d="M2 10 8 5l22 2v16l-6 4H2Z"/><path fill="#e79b31" d="M24 11l6-4v16l-6 4z"/><path d="M3 10l21 1M7 26V10l6-4m5 20V11l6-4" stroke="#a65c2a"/><path d="M11 15h4m-4 5h3" stroke="#f7a124"/>',
  trailer:'<path d="M1 21h29" stroke-width="3"/><path fill="#ffca54" d="M7 13V6h22v7"/><path fill="#39a4b7" d="M5 12h26v10H5Z"/><path d="M11 12v9m8-9v9m7-9v9"/><g fill="#344758"><circle cx="11" cy="24" r="4.5"/><circle cx="25" cy="24" r="4.5"/></g><path d="M11 24h.1M25 24h.1" stroke-width="3" stroke="#ffe18b"/>'
 });
 const jade=0x188972,mint=0x4cbe8c,blue=0x228895,red=0xe64b2f,steel=0x91adb9,
  gold=0xffb531,straw=0xffd966,iron=0x344254,rubber=0x24303c,wood=0xb46935,cream=0xffefc5;
 // A single bound bale mesh is shared between field, trailer and loft.
 let bundle;
 function bale(parent,x,y,z,s=1){
  if(!bundle){
   const g=group(null);
   box(g,0xf5b937,0,0,0,2.12,1.025,1.418);
   for(let k=0;k<14;k++){
    const px=-.964+k*.148;
    box(g,k%3?0xffcc47:straw,px,.505,.02,.118,.048,1.34);
    for(const sign of [-1,1])box(g,k%3?0xe8a42b:0xffc54d,px,0,sign*.704,.121,.924,.048)
   }
   for(const sign of [-1,1]){
    box(g,0x935930,sign*.594,0,0,.106,1.087,1.49);
    box(g,0xffecac,sign*.594,0,0,.057,1.093,1.503)
   }
   bake(g,false);bundle=g.children[0]
  }
  const b=bundle.clone();b.position.set(x,y,z);b.scale.setScalar(s);parent.add(b);return b
 }
 function machines(root,implementsById){
  const wheels=[],discs=[],cargo=[];
  const hitch=(id,z=-2.22)=>{
   const mount=implementsById[id]=group(root,0,0,z);
   const p=group(mount);
   for(let s of [-1,1])rod(p,iron,[s*.11,.64,-1.256-z],[s*.846,.61,-.215],.085);
   return [mount,p]
  };
  function wheelsFor(m,x,z,r){
   for(const sign of [-1,1]){
    const hub=group(m,x*sign,r,z);
    rod(hub,rubber,[-.192,0,0],[.192,0,0],r,14);
    rod(hub,steel,[sign*.18,0,0],[sign*.221,0,0],r*.58,12);
    rod(hub,iron,[sign*.21,0,0],[sign*.239,0,0],r*.26,10);
    for(let j=0;j<12;j++){
     const lug=group(hub);lug.rotation.x=j*tau/12;
     box(lug,iron,0,r-.01,0,.394,.066,.116)
    }
    bake(hub,false);wheels.push({hub,r,id:m===implementsById.trailer?'trailer':'baler'})
   }
  }
  const [m,bar]=hitch('mower');
  box(bar,jade,0,.532,0,6.04,.387,1.13);
  box(bar,mint,0,.744,0,5.95,.115,.94);
  box(bar,gold,0,.456,-.567,5.84,.095,.115);
  for(const sign of [-1,1]){
   rod(bar,iron,[sign*.46,.884,0],[sign*2.58,.657,0],.093);
   box(bar,red,sign*2.869,.781,.005,.255,.113,.78)
  }
  bake(bar,false);
  for(let i=0;i<5;i++){
   const rotor=group(m,(i-2)*1.174,.247,-.30);
   tube(rotor,steel,0,0,0,.519,.579,.145,14);
   for(let j=0;j<3;j++){
    const blade=group(rotor);blade.rotation.y=tau*j/3;
    box(blade,cream,0,-.068,.489,.154,.054,.278)
   }
   discs.push(bake(rotor,false))
  }
  contact(m,0,0,7.49,2.83,.096);
  const [b,body]=hitch('baler',-2.93);
  box(body,iron,0,.656,-.7,2.96,.311,2.346);
  box(body,red,0,1.46,-.763,2.63,1.56,1.998);
  box(body,0xff7642,0,2.218,-.727,2.419,.29,1.69);
  box(body,iron,0,1.25,-1.786,2.327,1.039,.141);
  box(body,steel,0,.708,-2.096,2.33,.108,.891);
  box(body,gold,0,.586,.387,3.216,.274,.52);
  for(const sign of [-1,1]){
   box(body,cream,sign*1.329,1.66,-.756,.06,.377,1.86);
   box(body,gold,sign*.935,1.955,-1.79,.342,.16,.09);
   box(body,0xaa3325,sign*1.414,1.132,-.698,.59,.119,1.29)
  }
  bake(body,false);wheelsFor(b,1.468,-.867,.49);
  const reel=group(b,0,.391,.771);
  rod(reel,jade,[-1.48,0,0],[1.48,0,0],.201,14);
  for(let k=0;k<6;k++){
   const row=group(reel);row.rotation.x=k*tau/6;
   for(let i=-5;i<=5;i++)box(row,gold,i*.264,.234,0,.059,.232,.075)
  }
  bake(reel,false);
  const press=bale(b,0,1.242,-1.354,.92);press.name='eject';press.visible=false;
  contact(b,0,-.595,4.71,4.92,.104);
  const [t,bed]=hitch('trailer',-1.48);
  for(const sign of [-1,1]){
   rod(bed,iron,[0,.617,.06],[sign*.93,.787,-1.637],.084);
   box(bed,blue,sign*1.252,.977,-2.974,.137,.437,3.68);
   for(let i=0;i<4;i++)box(bed,0x82c9c6,sign*1.255,1.235,-1.196-i*1.157,.113,.816,.153);
   box(bed,red,sign*.953,.824,-4.81,.292,.169,.072)
  }
  box(bed,iron,0,.717,-2.974,2.526,.245,3.655);
  box(bed,wood,0,.881,-2.974,2.384,.12,3.644);
  for(const z of [-4.686,-1.244]){
   box(bed,blue,0,1.047,z,2.403,.354,.13);
   box(bed,gold,0,1.269,z,2.426,.083,.114)
  }
  bake(bed,false);
  wheelsFor(t,1.328,-2.283,.454);wheelsFor(t,1.328,-3.642,.454);
  for(let i=0;i<4;i++){
   const box=bale(t,0,1.466+1.079*Math.floor(i/2),-2.12-i%2*1.691,.978);
   box.name='bale'+i;cargo.push(box)
  };
  contact(t,0,-2.891,4.789,5.839,.105);
  return {cargo,discs,reel,press,wheels}
 }
 // Meadow visuals are built once per stage and shared between rows.
 function patch(stage,age,form){
  const g=group(null),rng=brushSeed(824+stage);
  const fresh=stage===0,sprouts=stage===3&&age>0;
  const h=fresh?.876:sprouts?.214*age:.113;
  const surfaceColor=fresh?0x829f35:sprouts?0x94b947:0xbdb652;
  const cube=geo('cube',()=>new T.BoxGeometry());
  shape(g,cube,surfaceColor,0,.078,0,6.175,.126,4.81);
  for(let j=0;j<18;j++){
   const z=-2.25+j*.264;
   shape(g,cube,j%2?0x90a832:0xb6bd45,0,.136,z,6.12,.033,.18);
   for(let k=0;k<20;k++){
    const x=-2.92+k*.305+.188*rng(),y=h*(.69+rng()*.448);
    const c=fresh?[0x739b28,0x98b630,0xbed241,0xd2d254][(rng()*4)|0]:sprouts?0x91b933:0xd8bd4c;
    const blade=shape(g,cube,c,x,.14+y*.49,z+rng()*.18,.118,y,.12);
    blade.rotation.z=(rng()-.5)*.665;
    if(fresh&&(k+j)%7===0)gem(g,(j+k)%3?0xffe278:cream,x,.16+y,z,.136,.216,.151)
   }
  }
  if(stage===1){
   for(let i=0;i<20;i++){
    const z=-2.27+i*.24;
    if(form===1){
     for(let j=-2;j<=2;j++)oval(g,0xffe586,j*.85+rng()*.3,.18,z,.94,.37,.49,6);
     continue
    }
    oval(g,form===2?0xffdd68:i%3?0xc3b736:0xb1aa24,0,.266,z,(form?1.68:1.18)+rng()*.33,form?.8:.5,.594,7);
    for(let j=0;j<5;j++){
     const x=(rng()-.5)*1.229;
     const straw=shape(g,cube,j%2?0xffda54:0xffe989,x,.585-.41*x*x,z,.068,.079,.584);
     straw.rotation.y=rng()*.9-.45
    }
   }
  }
  if(stage===2)bale(g,0,.688,0);
  bake(g,false);return g.children[0]
 }
 function drawRow(a,i){
  const stage=ready(i),age=stage===3?Math.max(0,3+farm.day-data.rows[i].due):0,form=stage===1?(data.rows[i].raked?2:data.rows[i].tedded?1:0):0,key='hay'+stage+'-'+age+'-'+form;
  if(!a.tiles.has(key))a.tiles.set(key,patch(stage,age,form));
  a.hay.rows[i]?.removeFromParent();
  const mesh=a.hay.rows[i]=a.tiles.get(key).clone();
  mesh.position.set(meadows[Math.floor(i/4)].x,0,center(i));
  a.scene.add(mesh)
 }
 function build(a){
  const g=group(a.scene),hay=a.hay={rows:[],stack:[],flight:bale(a.scene,0,0,0)};
  hay.flight.visible=false;
  // Timber hay platform and painted loading guides at the barn door.
  box(g,wood,-15.33,.238,-33.26,4.67,.455,4.155);
  for(let j=0;j<9;j++)box(g,j%2?0xeaae63:0xd9944f,-17.36+j*.504,.483,-33.26,.491,.127,4.16);
  for(let i=0;i<12;i++){
   const b=bale(a.scene,-16.44+(i%2)*2.226,1.092+Math.floor(i/4)*1.1,-32.26-Math.floor(i%4/2)*1.79);
   hay.stack.push(b)
  }
  for(const x of [-17.41,-13.23]){
   box(g,wood,x,1.86,-35.25,.169,3.67,.173);
   box(g,cream,x,3.68,-35.25,.205,.126,.217)
  }
  for(const z of [-26.71,-22.195])for(let j=0;j<6;j++)box(g,0xfff3b2,-15.89+j*1.753,.061,z,1.17,.038,.226);
  for(const x of [-16,-6.96])for(let s of [-1,1])box(g,0xffdc49,x,.066,-24.38+s*.342,.248,.051,.966).rotation.y=s*.75;
  for(const f of meadows){
   for(const s of [-1,1]){
    box(g,wood,f.x+s*3.471,1.344,4,.21,2.727,.214);
    box(g,cream,f.x+s*3.471,2.691,4,.258,.168,.264);
    box(g,jade,f.x+s*3.078,2.34,4,.813,.541,.081);
    for(let i=0;i<=Number(f===meadows[1]);i++)oval(g,straw,f.x+s*(3.01+i*.203),2.34,4.05,.146,.352,.055);
   }
   for(const i of f.ids)drawRow(a,i)
  }
  bake(g,false);a.batched.push(g)
 }
 function sync(a,model){
  for(let i=0;i<a.hay.stack.length;i++)a.hay.stack[i].visible=i<data.loft;
  if(!model)return;
  for(let i=0;i<4;i++)model.hay.cargo[i].visible=i<data.load;
  const rack=a.ranch.racks.trailer;
  for(let i=0;i<4;i++)rack.getObjectByName('bale'+i).visible=i<data.load
 }
 function animate(a,m,dt,speed){
  const id=farm.machinery.tool,rig=m.hay,working=a.job?.working;
  rig.press.visible=!!working&&id==='baler';
  if(working&&id==='mower')for(const disc of rig.discs)disc.rotation.y+=dt*15;
  if(working&&id==='baler'){
   rig.reel.rotation.x+=dt*8;
   rig.press.position.z=-1.375-.664*(.5+.5*Math.cos((a.p.z-1.6)*tau/4.8))
  }
  for(const wheel of rig.wheels)if(wheel.id===id)wheel.hub.rotation.x+=speed*dt/wheel.r;
  const t=m.implementsById.trailer;
  if(id==='trailer'){
   const lag=nearAngle(a.hay.heading??a.yaw,a.yaw,1-Math.exp(-dt*3.65));
   t.rotation.y=clamp(Math.atan2(Math.sin(lag-a.yaw),Math.cos(lag-a.yaw)),-.666,.666);
   a.hay.heading=a.yaw+t.rotation.y
  }else{t.rotation.y=0;a.hay.heading=undefined}
 }
 function stow(a,model){
  const mesh=a.hay.flight;
  if(!a.unloading){mesh.visible=false;return}
  const t=(a.time-a.unloading.start)/.484,n=a.unloading.total;
  if(t>=n){
   mesh.visible=false;
   return true
  }
  const i=Math.floor(t),u=t-i;
  const slot=Math.min(11,data.loft+i),p=a.hay.stack[slot].position;
  const b=model.hay.cargo[n-1-i];
  b.getWorldPosition(mesh.position);
  mesh.position.lerp(p,u);mesh.position.y+=Math.sin(u*pi)*2.63;
  mesh.rotation.y=(1-u)*a.yaw;mesh.visible=true;
  for(let j=0;j<n;j++)model.hay.cargo[j].visible=j<n-1-i;
  for(let j=0;j<12;j++)a.hay.stack[j].visible=j<data.loft+i;
  return false
 }
 return {gear,tools,meadows,ready,center,status,summary,available,next,action,change,load,words,unload,
  served,feed,machines,build,drawRow,sync,animate,stow}
})();
