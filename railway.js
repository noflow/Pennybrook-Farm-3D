'use strict';
// A single closed railway. All distances (including wheel travel and carriage
// spacing) are in metres along the same centre line.
art.railway='<path fill="#206f77" d="M3 6h13v8h9v-4h4v12H3Z"/><path fill="#ffe5a5" d="M6 9h7v6H6Z"/><path fill="#cc4336" d="M1 4h17v4H1ZM1 20h29v4H1ZM22 8h8v3h-8Z"/><g fill="#ffc244" stroke="#223a40" stroke-width="2.3"><circle cx="8" cy="25" r="4"/><circle cx="22" cy="25" r="4"/></g>';
const valleyRail=(()=>{
 const el=wardrobeElement, R=18, leg=R*tau/4;
 const gold=0xffc149,black=0x243748,red=0xc83a32,cream=0xffedc7,mint=0x138589,wood=0x9e5c3b;
 const stops=['Pennybrook','Willow Quay','Honey Hill','Pine Valley'];
 const tint=[red,0x347eab,0xf7a820,mint];
 const anchor=(root,s,y=0,r=R)=>{
  const theta=s/R;
  root.position.set(r*Math.cos(theta),y,r*Math.sin(theta));
  root.rotation.y=-theta;return root
 };
 const circle=(g,s,r,y=0)=>anchor(group(g),s,y,r);
 function grove(g,x,z,scale,winter,fall=false){
  const u=group(g,x,0,z);u.scale.setScalar(scale);
  tube(u,wood,0,1,0,.13,.25,2,7);
  const fir=(x+z)%3>0;
  if(fir){
   for(let i=0;i<3;i++)tube(u,winter?0xfafffe:[0x1b5848,0x277450,0x419260][i],0,1.65+i*.84,0,.027,1.22-i*.221,2,8)
  }else{
   for(let i=-1;i<2;i++)gem(u,winter?0xe4f5fd:fall?[0xca5936,0xf28831,0xffb831][i+1]:[0x559345,0x73b854,0x9dc95a][i+1],i*.63,2.05-.47*i,.42*i*i,2,2.5,2.2,1)
  }
 }
 function cabin(g,x,z,color,winter){
  const u=group(g,x,.035,z);
  box(u,cream,0,1.4,0,3.43,2.8,4.05);
  for(const s of [-1,1]){
   const a=group(u,0,0,2.029*s);a.rotation.y=s===1?0:pi;
   box(a,0xe4ad66,0,2.64,0,2.3,2.3,.15,.785);
   for(const k of [-1,1]){
    box(a,wood,k,1.37,.037,.91,1.22,.11);
    box(a,0xffd460,k,1.37,.12,.71,.92,.087);
    box(a,cream,k,1.37,.18,.06,.96,.07)
   }
   box(u,wood,s*1.73,1,0,.12,2,1.3);
   box(u,winter?0xf2fbfe:color,1*s,3.39,0,2.71,.25,4.61,-s*.648)
  }
  box(u,0xb25239,.67,4.02,-1.31,.58,1.38,.65);
  box(u,cream,.67,4.71,-1.31,.76,.22,.86)
 }
 function station(g,i,snow){
  const u=circle(g,i*leg-1,14.29);
  box(u,wood,0,.3,0,3.86,.63,8.4);
  for(let j=0;j<15;j++)box(u,j%2?0xe3a773:0xdd995e,0,.669,.55*(j-7),4,.122,.539);
  box(u,gold,1.81,.74,0,.17,.038,8.21);
  for(const s of [-1,1]){
   for(const x of [-1.54,1.34]){
    if(x>0&&s>0)continue;
    box(u,mint,x,2.46,s*3.7,.209,3.58,.2);
    for(const h of [1,4])box(u,cream,x,h,s*3.7,.283,.4,.289)
   }
   box(u,snow?0xfff9ed:tint[i],s,4.81,0,2.4,.256,8.86,-.32*s);
   box(u,wood,-1.34,1.11,s*2.65,1.07,.75,1.397);
   box(u,0xc48653,-1.34,1.43,s*2.65,1.133,.12,1.5)
  }
  for(let k=-6;k<=6;k++){
   const c=k%2?tint[i]:cream;
   box(u,c,2.05,4.28,k*.66,.183,.394,.651);
   oval(u,c,2.052,4.084,k*.66,.196,.258,.65)
  }
  const sign=group(u,1.84,3.66,0);sign.rotation.y=pi/2;
  box(sign,0x26434a,0,0,0,3.3,.89,.14);
  for(let k=0;k<=i;k++)oval(sign,gold,(k-i/2)*.69,0,.106,.474,.474,.113);
  // A striped marker in the station colour, visible from the bridge.
  const pole=circle(g,i*leg-6.46,16.34);
  tube(pole,black,0,1.64,0,.101,.144,3.28);
  for(let j=0;j<4;j++)tube(pole,cream,0,.76*j+.38,0,.158,.158,.305);
  oval(pole,tint[i],0,3.42,0,.81,.81,.81)
 }
 function landscape(season){
  const snow=season===3,fall=season===2,rng=brushSeed(54721);
  const g=group(null),green=snow?0xdbecf9:fall?0xbead50:0x87be58;
  box(g,snow?0x78c1d6:0x409fb2,0,-1.96,0,143,.18,143);
  tube(g,green,0,-1.63,0,14,15,3.29,60);
  for(let i=0;i<4;i++){
   const land=circle(g,i*leg,16.45);
   tube(land,green,0,-1.43,0,6.95,7.8,2.9,24);
   const block=circle(g,i*leg,10.3);
   cabin(block,-.92,0,tint[i],snow);
   for(const s of [-1,1]){
    grove(block,-3,s*1.71,1.66,snow,fall);
    grove(block,-.55,s*4.02,.85,snow,fall);
    for(let j=0;j<6;j++){
     const n=group(block,1.48,.02,(4.66+.375*j)*s);
     for(let h=0;h<4;h++)gem(n,h%2?0x568f48:0x79b251,h*.32,.347,0,.65,.77,.73);
     oval(n,snow?cream:season===0?0xff9eb3:gold,rng(),.732,0,.32)
    }
   }
   for(let j=0;j<3;j++)grove(circle(g,i*leg+11+j*2,10+j),0,0,1.34-rng()*.63,snow,fall);
   for(let j=0;j<10;j++){
    const a=circle(g,i*leg+j*leg/10,rng()*5+37,-2);
    const h=6+rng()*10;
    gem(a,[0x579588,0x76aba1,0x87aebb][j%3],0,0,0,14,h*1.6,14,1);
    tube(a,0xf5fbf7,0,.697*h,0,.31,3.87,h*.4,7);
    oval(a,0xfffcf7,0,h+1,0,6,2.2,7)
   }
  }
  for(let i=0;i<130;i++){
   const p=circle(g,i*leg/32.5,14+rng()*14,-1.849);
   oval(p,0x93d6da,0,0,0,.15+rng()*.46,.04,1+rng()*1.84,6)
  }
  return bake(g,false)
 }
 function track(){
  const g=group(null),n=152,step=4*leg/n;
  for(let i=0;i<n;i++){
   const a=circle(g,i*step,R);
   box(a,wood,0,.169,0,2.41,.174,.299);
   for(const s of [-1,1]){
    box(a,black,s*.694,.336,0,.131,.163,step*1.08);
    box(a,0x9da9ae,s*.694,.426,0,.137,.036,step*1.08);
    box(a,wood,s*.855,.013,0,.248,.19,step*1.08);
    if(i%4===0){
     box(a,0x804e36,s*.855,-1,0,.39,2.36,.342);
     box(a,cream,s*.855,-.43,0,.418,.16,.38);
     rod(a,wood,[s*.848,-1.5,0],[s*.848,0,1.36],.12)
    }
   }
  }
  return bake(g,false)
 }
 function stock(g){
  const train=group(g),car=group(g),axles=[],gilt=group(train),cargo=group(car);
  function wheels(root,z,r){
   const set=group(root,0,.443+r,z);
   for(const s of [-1,1]){
    const x=s*.716;
    const part=group(set,x,0,0);part.rotation.y=s*pi/2;
    tube(part,black,0,0,0,r,r,.22,20).rotation.x=pi/2;
    ring(part,gold,0,0,.112,r*.791,.038);
    for(let i=0;i<4;i++)box(part,red,0,0,.128,r*1.32,.086,.077,i*pi/4);
    oval(part,cream,0,0,.174,.215,.215,.134);
    oval(part,red,0,-r*.46,.182,.122,.135,.135)
   }
   axles.push({set:bake(set,false),r})
  }
  for(const rear of [false,true]){
   const u=group(rear?car:train);
   box(u,red,0,1.47,0,1.96,.208,rear?3.48:4.46);
   box(u,black,0,1.32,0,1.75,.137,rear?3.48:4.41);
   for(const s of [-1,1]){
    const z=s*(rear?1.62:2.18);
    box(u,black,0,1.19,z*1.163,.18,.16,.77);
    for(const h of [-1,1])oval(u,black,h*.59,1.34,z+s*.113,.343,.33,.277)
   }
   if(rear){
    for(const s of [-1,1]){
     for(let i=0;i<4;i++)box(u,i%2?0x23a3a2:mint,s*.901,1.66+.207*i,0,.137,.188,3.43);
     box(u,cream,s*.91,2.427,0,.183,.126,3.49);
     box(u,wood,0,1.957,s*1.633,1.753,.802,.122);
     wheels(car,s*1.05,.432)
    }
    for(let i=0;i<5;i++){
     box(cargo,i%2?0xcc8145:0xeaa653,0,2.269,(i-2)*.62,1.54,1.26,.53);
     box(cargo,cream,0,2.748,(i-2)*.62,1.556,.117,.548)
    }
   }else{
    for(let i=-1;i<=1;i++)wheels(train,i*1.4,.537);
    for(const s of [-1,1]){
     box(u,mint,s*.882,1.902,-1.181,.148,.717,1.895);
     box(u,gold,s*.882,2.26,-1.181,.166,.108,1.93);
     for(const z of [-2.03,-.315])box(u,red,s*.88,2.84,z,.123,2.65,.136);
     box(u,red,s*.535,4.116,-1.21,1.258,.205,2.43,-s*.133);
     box(u,cream,s*1.119,4.04,-1.21,.126,.173,2.395);
     rod(u,gold,[s*.657,2.487,.019],[s*.657,2.487,1.62],.041);
     rod(u,black,[s*.814,1.27,2.264],[s*.852,.708,2.77],.083)
    }
    for(let i=-4;i<=4;i++)rod(u,red,[i*.19,1.32,2.274],[i*.21,.751,2.77],.053);
    box(u,black,0,.75,2.77,1.97,.107,.17);
    const barrel=(c,z,r,length)=>tube(u,c,0,2.152,z,r,r,length,24).rotation.x=pi/2;
    barrel(mint,.86,.648,2.29);
    barrel(black,1.914,.669,.52);
    for(const z of [-.06,.48,1.186,1.7,2.187])barrel(gold,z,.678,.062);
    barrel(red,2.225,.375,.086);barrel(gold,2.279,.215,.045);
    tube(u,gold,0,2.896,.409,.29,.304,.451);
    oval(u,gold,0,3.112,.409,.575,.231,.566);
    tube(u,black,0,3.115,1.55,.249,.204,.89);
    tube(u,black,0,3.677,1.55,.464,.238,.464);
    tube(u,gold,0,3.88,1.55,.468,.468,.112);
    tube(u,black,0,3.992,1.55,.409,.409,.108);
    tube(u,red,0,2.973,2.039,.266,.266,.338).rotation.x=pi/2;
    oval(u,0xffef8e,0,2.973,2.209,.423,.423,.135)
   }
   bake(u,false)
  }
  const steam=Array.from({length:6},()=>oval(g,0xfffefa,0,0,0,1,1,1,7));
  tube(gilt,0xe29717,0,2.152,.86,.661,.661,1.87,24).rotation.x=pi/2;
  for(const s of [-1,1]){
   box(gilt,0xe29717,s*.96,1.902,-1.181,.064,.621,1.888);
   const sign=group(gilt,s*1.011,1.916,-1.193);
   sign.rotation.y=s*pi/2;
   for(let i=0;i<5;i++){
    const branch=group(sign);branch.rotation.z=tau*i/5;
    tube(branch,cream,0,.122,0,.015,.103,.315,5)
   }
  }
  return {train,car,axles,steam,gilt:bake(gilt,false),cargo:bake(cargo,false)}
 }
 let view,active;
 function scenery(s){
  if(!view){
   const {scene,cam}=valleyWorks.world();
   const rails=track();scene.add(rails);
   view={scene,cam,rails,...stock(scene)}
  }
  if(view.season!==s){
   const {scene,terrain,stations}=view;
   for(const item of [terrain,stations])if(item){
    item.removeFromParent();item.children[0].geometry.dispose()
   }
   view.terrain=landscape(s);
   const platforms=group(null);
   for(let i=0;i<4;i++)station(platforms,i,s===3);
   view.stations=bake(platforms,false);view.season=s;
   scene.add(view.terrain,view.stations);
   scene.background.setHex([0x98d9f4,0x90d5f5,0xffd599,0xc7e5fc][s]);
   scene.fog.color.copy(scene.background)
  }
  return view
 }
 function stop(){
  if(!active)return;
  const {driver,host}=active;
  if(driver.root.parent===view.train)driver.root.removeFromParent();
  if(active.gran?.root.parent===view.car)active.gran.root.removeFromParent();
  view.cargo.visible=true;
  if(host.root.parent===view.scene)host.root.removeFromParent();
  active=null;dirty=true
 }
 function render(a,dt){
  const {driver,host,phase,distance:d,angle,building}=a;
  const {cam,train,car,axles,steam,rails,scene}=view;
  const step=building?a.plan+1:3;
  rails.visible=step>=2;car.visible=train.visible=step>=3;
  view.gilt.visible=mark()===4&&!farm.railway.teal;
  anchor(train,d);anchor(car,d-4.57);
  const focus=a.gran?(phase==='done'?4.57:3.1):0;
  const th=(d-focus)/R,r=innerWidth/innerHeight,calm=quietMotion.matches;
  if(a.gran)a.gran.animate(dt,calm?0:a.t,0,false,{wave:1});
  driver.animate(dt,calm?0:a.t,0,false,{wave:phase==='done'?1:0});
  anchor(host.root,a.end,.73,14.88);
  host.animate(dt,calm?0:a.t,0,false,{wave:phase==='ride'?.91:0});host.root.rotation.y+=phase==='parcel'?.125:pi/2;
  for(const {set,r} of axles)set.rotation.x=d/r;
  for(let i=0;i<steam.length;i++){
   const puff=steam[i];puff.visible=!calm&&train.visible;
   if(!puff.visible)continue;
   const q=(a.t*.53+i/steam.length)%1,y=4.14+q*2.9;
   anchor(puff,d+1.56-q*q*(a.speed*.81+1.59),y,R+q*.43);
   puff.scale.setScalar(.146+.824*Math.sin(pi*q))
  }
  if(phase==='parcel'){
   // Look along the platform at the waiting neighbour and the engine nose.
   const rx=Math.cos(th),rz=Math.sin(th);
   const range=r<.85?6.37:5.2;
   cam.fov=50;cam.aspect=r;
   cam.position.set(15.67*rx-range*rz,2.47,15.67*rz+range*rx);
   cam.lookAt(15.68*rx,2.09,15.68*rz);
   cam.updateProjectionMatrix();valleyWorks.draw(scene,cam);return
  }
  const along=angle===1,high=angle===2;
  const span=a.gran?(phase==='done'?6.35:10.74):high?15:along?8.44:7.48,zoom=Math.max(span*(high?1.12:r>1.47?1.16:.99),span*.815/r);
  const eye=a.gran?(phase==='done'?-.184:-.45):along?-.59:high?.39:.847,lens=th-eye;
  const x=(R-(step<3?2.06:0))*Math.cos(th),z=(R-(step<3?2.06:0))*Math.sin(th);
  cam.fov=54;cam.aspect=r;
  cam.position.set(x+Math.cos(lens)*zoom,(high?1.08:along?.463:.292)*zoom+1.99,z+Math.sin(lens)*zoom);
  cam.lookAt(x,a.gran?2.46:high?.61:1.92,z);
  cam.updateProjectionMatrix();valleyWorks.draw(scene,cam)
 }
 const phases=[
  ['Raise the platforms',55,{wood:4,rock:2},'Four little stations need a place for our friends to wait.'],
  ['Lay the tracks',45,{wood:3,rock:3},'Rails bend around the hills and cross the water on stilts.'],
  ['Restore the engine',90,{},'Give the little steam engine a second life. I saved the brass lamp!']
 ];
 const stopsDone=()=>farm.railway?.delivered||0;
 const built=()=>farm.railway?.phase||0;
 const tickets=()=>farm.railway?.tickets||{};
 const mark=()=>Object.keys(tickets()).length;
 const ready=()=>built()===3;
 const available=()=>chapter()===9&&!voyage&&!valleyWorks.active&&!machinery.active&&!requiredSleep;
 const supplies=plan=>[costLabel(plan[2]),plan[1]+' coins'].filter(Boolean).join(' · ');
 function link(back){
  if(!available())return;
  const hint=ready()?stopsDone()?'Resume · '+stopsDone()+' of 4 stops':mark()+' / 4 season tickets · Drive the train':built()===0?'A new project with Gus':built()+' / 3 · '+phases[built()][0];
  option('railway','Valley Railway',hint,()=>depot(back))
 }
 function depot(back=almanac,msg=''){
  if(!available())return;
  const open=()=>depot(back),n=built(),plan=phases[n],week=seasonIndex();
  dialog('Valley Railway','railway','farmBook eoPage');
  option('railway','The missing railway','Look for a forgotten branch line',()=>oldBranch.book());
  simpleUI.returnTo(back);
  if(msg)note(msg);
  if(n<3){
   fieldBanner('build','Gus · Step '+(n+1)+' / 3',plan[0]);
   note(plan[3]+' We can finish one part each farm day.');
   note('You have '+owned('wood')+' wood · '+owned('rock')+' stone · '+farm.coins+' coins.');
   option('railway','Preview in 3D',supplies(plan),()=>start(back,true));
   if(!canMake(plan[2]))for(const k of Object.keys(plan[2])){
    const short=plan[2][k]-owned(k);
    if(short>0)option(k==='wood'?'axe':'pickaxe','Find '+short+' '+resources[k][0].toLowerCase(),'Walk to the nearest supply',()=>findMaterial(k))
   }
   if(farm.railway?.day===farm.day)note('Finished for today! Come back tomorrow to build again.');
   for(const [i,p] of phases.entries())note((i<n?'✓ ':i+1+'. ')+p[0]+' · '+supplies(p))
  }else{
   const count=stopsDone(),print=textiles.design('engine');
   fieldBanner('railway',stops[count]+' → '+stops[(count+1)%4],count+' / 4 parcels · '+(farm.railway.loops||0)+' full trips');
   option('railway',count?'Continue deliveries':'Drive the train','Four friends · Match a parcel at each stop',()=>start(back,false));
   if(farm.railway.loops)homecoming.link(open);
   note('Tap Go to start. Brake at a platform or let the train stop itself. Gus packs the parcels. Your first trip earns the Little engines print.');
   if(textiles.owned(print))option('hat','Little engines ✓','Try your train print',()=>textiles.preview(print,0,'',undefined,open,open));
   const row=el(content,'railTickets');
   for(let i=0;i<4;i++){
    const day=tickets()[i],tile=el(row,day?'punched':'');
    el(tile,'',seasons[i],'strong');el(tile,'',day?'Day '+day:i===week?'Today':'—')
   }
   note('The day you finish a trip decides your ticket. Collect all four seasons for a golden engine. Your stops stay saved all year.');
   if(mark()===4)estate.pay('star',farm.railway.teal?'Use gold paint':'Use teal paint',0,'Choose your engine colour',()=>{
    farm.railway.teal=!farm.railway.teal;return 'Fresh paint!'
   },m=>depot(back,m))
  }
  option('exit','Back','',back)
 }
 function start(back,building,gran=null){
  if(!available()||building===ready()||play.paused)return;
  stop();const {scene,train}=scenery(seasonIndex());
  const driver=valleyWorks.person();
  train.add(driver.root);driver.root.position.set(.29,1.56,-1.174);driver.root.rotation.y=.694;
  driver.root.scale.setScalar(1.01);
  const index=gran?3:building?0:stopsDone(),end=building?0:(index+1)*leg+(gran?4.57:0);
  const a=active={driver,index,back,end,distance:index*leg,speed:0,t:0,draw:1,building,stamp:farm.day,plan:built(),loops:farm.railway?.loops||0,phase:building?'plan':'wait',angle:0};
  guest(a);
  if(gran){
   a.gran=gran;a.distance+=4.57;a.phase='ride';
   view.cargo.visible=false;view.car.add(gran.root);
   gran.root.position.set(.057,1.58,-.013);gran.root.rotation.set(0,1.174,0);gran.root.scale.setScalar(1.17)
  }
  dialog(gran?'Homecoming':building?'Build with Gus':'Valley Railway','railway','brushing showVisit railVisit');
  simpleUI.returnTo(gran?back:()=>depot(back));
  a.pad=el(content,'brushPad');a.pad.setAttribute('role','img');
  const board=el(content,'showBar');
  a.info=el(board,'showText');a.info.setAttribute('role','status');a.info.setAttribute('aria-atomic','true');
  a.choices=el(board,'showActions');
  controls(a)
 }
 function current(a){
  return active===a&&a.pad.isConnected&&panel.open&&!play.paused&&available()&&a.stamp===farm.day&&a.plan===built()&&
   (a.building||a.gran||a.phase==='done'||(a.index===stopsDone()&&a.loops===(farm.railway.loops||0)))
 }
 function action(a,name,go,disabled=false){
  const b=el(a.choices,'',name,'button');
  b.disabled=disabled;
  b.onclick=()=>{if(b.isConnected&&current(a))go()};
  return b
 }
 function confirm(a){
  const n=a.plan,plan=phases[n],back=a.back;
  if(!current(a))return;
  dialog(plan[0],'build','farmBook eoPage');
  const cancel=()=>depot(back);
  simpleUI.returnTo(cancel);
  note('Use '+supplies(plan)+'? You’ll have '+(farm.coins-plan[1])+' coins left.');
  estate.pay('railway','Build now',plan[1],costLabel(plan[2])||'Put the engine on the track',()=>{
   if(!available()||a.stamp!==farm.day||built()!==n||farm.railway?.day===farm.day||!paySupplies(plan[2])){
    farm.coins+=plan[1];return 'Check your supplies and try again.'
   }
   farm.railway={phase:n+1,day:farm.day};
   return n===2?'All aboard! Take your first trip.':['All four platforms are ready!','Track complete!'][n]
  },m=>depot(back,m));
  option('exit','Cancel','Keep my supplies',cancel)
 }
 const requests=[
  [1,'Finn',['Hook','Map','Apple'],['I need to catch a fish.','Which way is the river?','I’d love some crunchy fruit.']],
  [2,'Hazel',['Water','Jar','Seed'],['My roses are thirsty.','What can hold my honey?','I need to grow a new flower.']],
  [3,'Rosie',['Brush','Lamp','Scarf'],['I’m painting a picture.','Can you light up my tent?','My neck feels chilly.']],
  [4,'Gus',['Saw','Nails','Tape'],['I need to cut a plank.','What can I hammer in?','How long is this beam?']]
 ];
 const hosts=new Map();
 function guest(a){
  if(a.host?.root.parent===view.scene)a.host.root.removeFromParent();
  const id=a.building?4:requests[a.index][0];
  if(!hosts.has(id))hosts.set(id,farmer({...villagers[id],npc:true,visitor:true}));
  a.host=hosts.get(id);view.scene.add(a.host.root);
  a.host.root.scale.setScalar(1.11)
 }
 function deliver(a){
  const finish=a.index===3,first=!a.loops;
  estate.saveChange(()=>{
   const d=farm.railway;
   d.delivered=finish?0:a.index+1;
   if(finish){
    d.loops=a.loops+1;
    const labels=d.tickets??={};
    labels[seasonIndex()]??=farm.day;
    if(first)textiles.learn(textiles.design('engine'))
   }
  });
  if(!canSave)return controls(a,estate.retry());
  if(finish){
   a.phase='done';a.angle=1;
   return controls(a,first?'Little engines print!':seasons[seasonIndex()]+' ticket ✓')
  }
  a.index++;a.end+=leg;a.phase='wait';guest(a);
  controls(a,'Parcel delivered! '+a.index+' / 4')
 }
 function controls(a,msg=''){
  const {info,choices,plan:n,phase,back}=a;
  info.replaceChildren();choices.replaceChildren();a.draw=1;
  const card=(title,words)=>{
   el(info,'',title,'strong');el(info,'',msg||words,'span')
  };
  const leave=()=>depot(back);
  const camera=()=>action(a,'View',()=>{a.angle=(a.angle+1)%3;a.draw=1});
  const dest=stops[(a.index+1)%4];
  if(a.gran){
   a.pad.setAttribute('aria-label','Grandma waves from the train as you pull into Pennybrook.');
   if(phase==='done'){
    card('Welcome home!','“I saw your pinwheel!”');
    action(a,'Walk home together',()=>{stop();homecoming.atHome(back)})
   }else{
    card('Here comes Grandma!','Last stop · Pennybrook');
    action(a,'Skip ride',()=>arrive(a))
   }
  }else if(a.building){
   const p=phases[n],later=farm.railway?.day===farm.day,short=!canMake(p[2])||farm.coins<p[1];
   card(p[0],later?'Build tomorrow':supplies(p));
   a.pad.setAttribute('aria-label','Gus shows the next railway project. '+p[0]);
   action(a,later?'Tomorrow':short?'Need supplies':'Review',()=>confirm(a),later||short);
   camera();action(a,'Back',leave)
  }else if(phase==='done'){
   card('Four parcels delivered!','Tickets · '+mark()+' / 4');
   a.pad.setAttribute('aria-label','Your farmer waves from the engine at Pennybrook');
   action(a,'Depot',leave);camera()
  }else if(phase==='parcel'){
   const [,name,items,clues]=requests[a.index];
   const k=(a.index+a.loops+seasonIndex())%3;
   card((a.exact?'★ ':'')+name+' · '+dest,clues[k]);
   a.pad.setAttribute('aria-label',name+' is waiting for a parcel.');
   for(let i=0;i<3;i++){
    const j=(i+2*a.index+1)%3;
    action(a,items[j],()=>j===k?deliver(a):controls(a,'Try “'+items[k]+'”.'))
   }
  }else{
   a.pad.setAttribute('aria-label','Your farmer drives a steam train to '+dest);
   if(phase==='wait'){
    card('Next · '+dest,quietMotion.matches?'Go straight to the platform.':'Brake in the last 6 m!');
    action(a,'Go',()=>{
     a.phase='ride';a.metres=0;
     if(quietMotion.matches)return arrive(a);
     controls(a)
    });
    camera();action(a,'Depot',leave)
   }else{
    card('Next · '+dest,'Look for the platform.');
    a.sign=info.lastChild;
    action(a,'Brake',()=>{
     if(a.end-a.distance<=6){
      a.braking={from:a.distance,duration:Math.min(1.77,(a.end-a.distance)*2/a.speed),start:a.t};
      a.phase='braking';a.sign.textContent='Perfect stop!';
      a.choices.firstChild.disabled=true;return
     }
     a.phase='wait';a.speed=0;controls(a,'Early stop! Go to keep moving.')
    });
    camera();action(a,'Skip',()=>arrive(a))
   }
  }
  choices.firstChild?.focus({preventScroll:true})
 }
 function arrive(a,exact=false){
  a.distance=a.end;a.speed=0;a.phase=a.gran?'done':'parcel';
  a.exact=exact;
  controls(a)
 }
 function tick(dt){
  const a=active;if(!a)return false;
  if(!a.pad.isConnected||!panel.open){stop();return false}
  const calm=quietMotion.matches;
  a.t+=dt;a.draw+=dt;
  if(a.phase==='braking'){
   const b=a.braking,q=clamp((a.t-b.start)/b.duration,0,1);
   a.distance=a.end-(a.end-b.from)*(1-q)**2;
   if(q===1||calm)arrive(a,true)
  }
  if(a.phase==='ride'){
   const left=a.end-a.distance;
   a.speed=Math.min(a.speed+dt*4.7,6,1.72+left*.7);
   a.distance+=dt*a.speed;
   if(calm||a.distance>=a.end)arrive(a);
   else{
    const metres=Math.ceil(a.end-a.distance);
    if(!a.gran&&a.metres!==metres){
     a.metres=metres;
     a.sign.textContent=metres<=6?'Brake now! · '+metres+' m':metres+' m to go'
    }
   }
  }
  if(a.w===innerWidth&&a.h===innerHeight&&a.calm===calm&&a.draw<(calm?1:1/(a.phase==='ride'||a.phase==='braking'?30:15)))return true;
  render(a,Math.min(.13,a.draw));a.draw=0;a.w=innerWidth;a.h=innerHeight;a.calm=calm;
  return true
 }
 return {link,tick,depot,welcome:(back,gran)=>start(back,false,gran)}
})();
