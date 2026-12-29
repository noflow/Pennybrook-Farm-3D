'use strict';
// Outdoor destinations are ordinary walking targets. No separate player or slot.
const ownWorld=(()=>{
 const get=()=>farm.ownWorld||{},data=()=>farm.ownWorld??={};
 const page=living.page,sections=[],placesById=new Map(),layers=[];
 function register(ic,title,hint,show){sections.push([ic,title,hint,show])}
 function menu(msg=''){
  page('My valley','atlas',valleyBook.open,msg);
  option('boot','What should I do?','Three ideas for today',ideas);
  option('compass','Paths & shortcuts','Walk into the hills',()=>trails());
  for(const [ic,title,hint,show] of sections)option(ic,title,typeof hint==='function'?hint():hint,()=>show());
  option('bag','Picture bag','Star your favourites',()=>valleyBook.bag('All',menu))
 }
 function change(fn,next,retry=menu){
  const ok=estate.saveChange(()=>fn(data())!==false);
  if(ok){sync();next()}else retry(canSave?'Things changed. Check your supplies.':estate.retry())
 }
 function ideas(){
  page('What should I do?','star',menu);
  const [ic,title,target]=goal();
  option(ic,title,chapter()<9?'Keep building your farm':'Today on the farm',()=>{closePanel();if(chapter()<9)growing.next();else if(target)travel(target,true);else guidebook.planner()});
  const unexplored=['snow','pine','echo'].find(id=>!get().visits?.[id]);
  if(unexplored){const p=placesById.get(unexplored);option(p.art,'Find '+p.title,'Follow the path',()=>go(unexplored))}
  else option('pawPrint','Wildlife walk','Photograph a friend',()=>wildPaths.album());
  if(!villagers.every((v,i)=>farm.friends[i]))adventures.meetLink(villagers.findIndex((v,i)=>!farm.friends[i]));
  else option('basket','Lunch with friends','Visit the square',()=>townLife.square())
 }
 const enabled=s=>!!openBeds()&&!!s&&(!s.ready||s.ready());
 function point(id,title,art,x,z,show,ready,door=false){
  const s={id,title,art,x,z,show,ready,door,kind:'valleyStop',r:1.52,h:1.44,index:-1};
  placesById.set(id,s);exterior.places.push(s);
  return s
 }
 function go(id){
  const s=placesById.get(id);
  if(!enabled(s))return menu('This path is still closed.');
  closePanel();if(room)leaveRoom();travel(s,true)
 }
 function visit(s){
  if(!enabled(s)||room||voyage||!nearby(s))return;
  entered=s;
  stopMoving();dismount();
  const enter=()=>{if(!panel.open)page(s.title,s.art,menu);s.show()};
  if(!get().visits?.[s.id])change(d=>{(d.visits??={})[s.id]=farm.day},enter,menu);
  else enter()
 }
 function pins(){
  if(!openBeds()||voyage)return [];
  return [...placesById.values()].filter(s=>enabled(s)&&!s.local).map(s=>({
   name:s.title,key:'valley-'+s.id,art:s.art,x:s.x,z:s.z,rank:3,valleyStop:true,
   group:s.id==='bikes'?'Town':['pastureClub','patch','stand'].includes(s.id)?'Farm':'Trails',
   detail:get().visits?.[s.id]?'Visit again':'Explore',go:()=>go(s.id)
  }))
 }
 function tap(x,y){
  if(room||voyage||work||greenroads.driving)return false;
  let pick,r=Infinity;
  for(const s of placesById.values()){
   if(!enabled(s)||dist(s,pos)>14||pinObscured(s))continue;
   const centre=project(s.x,uplands.height(s.x,s.z)+s.h*.67,s.z);
   if(!centre.visible)continue;
   const gap=Math.hypot(x-centre.x,y-centre.y);
   if(gap<r&&gap<clamp(innerHeight/Math.max(1,dist(camera.position,s))*.68,25,61)){r=gap;pick=s}
  }
  if(!pick)return false;
  go(pick.id);return true
 }
 function layer(x,z,key,draw,cover){
  const root=group(world,x,uplands.height(x,z),z);
  const b=cover&&hideable(root,x+(cover[3]||0),z+(cover[4]||0),cover[0],cover[1],cover[2]);
  if(b&&cover[5])b.sign=true;
  layers.push({root,key,draw,cover:b});return root
 }
 let refreshAt=0;
 function sync(){
  for(const l of layers){
   const k=l.key();
   if(l.last===k)continue;
   l.last=k;
   if(l.cover?.ghosts){
    setSceneryFade(l.cover,0);
    for(const pair of l.cover.ghosts.values())pair.ghost.dispose();
    l.cover.ghosts.clear()
   }
   for(const child of l.root.children)child.geometry?.dispose();
   l.root.clear();l.root.visible=!!k;
   if(k){l.draw(l.root,k);bake(l.root,false)}
   dirty=true
  }
 }
 function tick(dt,walking){
  if(clock>=refreshAt){refreshAt=clock+.48;sync()}
  if(room||voyage||doorMotion||panel.open||!openBeds())return;
  if(walking&&moveSpeed>.2&&!destination&&!work&&!greenroads.driving){
   for(const s of placesById.values())if(s.door&&enabled(s)&&dist(pos,s)<.68&&nearby(s)&&entered!==s){
    entered=s;visit(s);return
   }
  }
  if(entered&&dist(pos,entered)>1.9)entered=null
 }
 let entered;
 const shortcuts=[
  ['Old tunnel','rock',[-32,-28],[-63,-19],'Break seal','pickaxe'],
  ['Creek stones','drop',[-23,23],[15,6],'Set stone','hammer'],
  ['Woodland cut','wood',[-35,10],[-55,3],'Trim brush','axe']
 ];
 function trails(msg=''){
  page('Paths & shortcuts','compass',menu,msg);
  const steps=!!get().steps;
  const tools=!!get().tools;
  option('axe','Smart tools · '+(tools?'On':'Off'),'Take ripe fruit and refill an empty can on tap',()=>change(d=>{d.tools=!tools},()=>trails(),trails)).setAttribute('aria-pressed',String(tools));
  option('boot','Glowing footprints · '+(steps?'On':'Off'),'Follow guided walks',()=>change(d=>{d.steps=!steps},()=>trails(),trails)).setAttribute('aria-pressed',String(steps));
  for(const key of ['snow','pine','echo']){
   const s=placesById.get(key);
   option(s.art,s.title,['Below the mine','South of Pine Hollow','Below Fern Falls'][['snow','pine','echo'].indexOf(key)],()=>go(key))
  }
  shortcuts.forEach(([name,art],i)=>option(art,name,get().links?.[i]?'✓ Open · Visit first end':'Find the marked entrance',()=>go('way'+i+0)))
 }
 function shortcut(i,j){
  const [name,art,from,to,action,tool]=shortcuts[i];
  const back=()=>trails();
  if(get().links?.[i]){
   page(name,art,back);
   return option('boot','Cross to '+[['Lily Lake','the mine'],['town','Honey Meadow'],['Bramble Wood','Cedar Woods']][i][j],'Return through the other arch',()=>{
    const [x,z]=j?from:to;if(!canWalk(x,z))return trails('The far end is blocked.');
    closePanel();warp(x,z,pi,0);tell('Shortcut · '+name,art)
   })
  }
  const need=tool==='axe'||tool==='pickaxe';
  if(need&&!adventures.has(tool))return adventures.needTool(tool);
  living.trail({title:name,art,back,steps:[[-2,2,action,'Halfway!',tool],[2,-1,action,'Shortcut open!',tool]],build(a){
   a.object(0,0,g=>{
    if(i===1)box(g,0x319fd1,0,.045,0,19,.078,3);
    for(let k=-3;k<=3;k++){
     if(i===2)valleyWorks.pine(g,k*1.6,0,.64);
     else gem(g,i?0xb0b3b4:0x716979,k*1.5,i?.09:.91,0,1.46,i?.39:3.21,1.22)
    }
   })
  },record:(_,n)=>{if(n===2)(data().links??={})[i]=true},finish:()=>shortcut(i,j)})
 }
 function arch(g,colour,kind){
  for(const side of [-1,1]){
   box(g,timber,side*.99,1.24,0,.17,2.49,.21);
   box(g,colour,side*.63,2.55,0,1.46,.239,.84,-side*.32);
   if(kind===0)oval(g,white,side*.63,2.72,0,1.61,.29,.88).rotation.z=-side*.32
  }
  box(g,honey,0,2.22,0,2.27,.22,.2);
  gem(g,0xffef66,0,2.21,.18,.36,.57,.18);
  for(let j=0;j<3;j++)oval(g,0xefd79d,(j%2-.5)*.32,.048,j*.49,.52,.071,.61)
 }
 function build(){
  const stops=[['snow','Snowbell','home',-32,-25,()=>wildPaths.snowWalk()],['pine','Pine camp','tent',-43,1,()=>wildPaths.camp()],['echo','Echo grotto','diamond',-21,-27,()=>wildPaths.cave()]];
  for(const [i,[id,name,art,x,z,fn]] of stops.entries()){
   point(id,name,art,x,z,fn,null,true);
   layer(x,z,()=>!!openBeds(),g=>arch(g,[0x3e799b,0x2d8065,0x674ca8][i],i))
  }
  shortcuts.forEach(([name,art,p,q],i)=>[p,q].forEach(([x,z],j)=>{
   point('way'+i+j,name,art,x,z,()=>shortcut(i,j),()=>!j||get().links?.[i]).local=!!j;
   layer(x,z,()=>!openBeds()?0:get().links?.[i]?2:j?0:1,(g,k)=>{
    if(k===2)arch(g,0xb4773f,2);
    else{box(g,0x865433,0,.62,0,.155,1.29,.19);box(g,honey,0,1.21,0,1.09,.54,.156);gem(g,0xf2ffbf,0,1.24,.104,.32,.4,.07)}
   })
  }));
  for(const [kind,stage,x,z] of [
   ['barn',()=>chapter()<4,barnSite.x,barnSite.z],['workshop',()=>!craft.built,buildLot.x,buildLot.z-3.4],['mill',()=>!growing.hasMill(),millSite.x,millSite.z]]){
   layer(x,z,()=>stage()&&(living.get().jobs?.[kind]||0),(g,n)=>{
    for(let i=0;i<5;i++)box(g,i%2?timber:honey,1.69,.11+i*.116,1.23,1.95,.116,.77);
    if(n>=2)for(const x of [-2.2,2.2])for(const z of [-1.6,1.6])box(g,timber,x,1.38,z,.27,2.76,.26);
    if(n>=3)for(let j=0;j<7;j++){
     box(g,0xb87637,0,.22+.346*j,-1.6,4.32,.31,.19);
     for(const x of [-2.2,2.2])box(g,honey,x,.22+.346*j,0,.144,.31,3.28)
    }
    if(n>=4)for(const s of [-1,1])box(g,0x386685,s*1.22,3,0,2.72,.219,3.82,-s*.34)
   })
  }
  fields.forEach((f,i)=>{
   layer(f.x,f.z,()=>i*6>=openBeds()&&(living.get().jobs?.['field'+i]||0),(g,n)=>{
    for(let j=0;j<6;j++)box(g,0xae734b,1.54*(1-j%3),.049,j<3?.79:-.79,1.41,.067,1.43);
    if(n<2)gem(g,0x867b73,1.5,.372,.68,1,.84,.93);
    if(n<3)valleyWorks.pine(g,-1.46,-.67,.63)
   })
  });
  for(const f of friendFarms){
   layer(f.x+(f.id%2?6.95:-6.95),f.z+f.dir*3,()=>Math.floor(farm.friends[f.id]?.hearts||0),(g,n)=>{
    for(let j=0;j<n;j++)living.flower(g,0,j*.68-1.55,f.accent,.75);
    if(n>=2)makeOrnament(g,'bench',f.id%2?1.42:-1.42,0,.83);
    if(n>=3)makeOrnament(g,'trellis',.21,-2.12,.94);
    if(n>=4)makeOrnament(g,'lamp',.69,1.83);
    if(n>=5)living.cabin(group(g,0,0,4.62),f.accent)
   })
  }
  layer(townCentre.x,townCentre.z,()=>1+seasonIndex(),(g,n)=>{
   for(const s of [-1,1])for(const z of [-4,4]){
    const p=group(g,2.89*s,0,z);
    if(n===1)for(let j=0;j<7;j++)living.flower(p,.59*Math.cos(j),.42*Math.sin(j),j%2?0xff9fbd:0xffdf92);
    if(n===2)makeOrnament(p,'parasol',0,0,.8);
    if(n===3)for(let j=0;j<3;j++){oval(p,0xec7d1b,j*.47,.26,0,.61,.58,.55);tube(p,0x517239,j*.47,.59,0,.041,.069,.19)}
    if(n===4){valleyWorks.pine(p,0,0,.88,true);for(let j=0;j<15;j++)oval(p,[0xff503b,0xffd941,0x3cc5dd][j%3],.64*Math.cos(j*1.7),.63+j*.087,.64*Math.sin(j*1.7),.167)}
   }
   for(let j=0;j<23;j++)gem(g,[0xff98be,0xffce45,0xe66024,0xffea84][n-1],-2.92+j*.266,3.29+.55*Math.cos(j*tau/22),-4,.217,.347,.171)
  });
  for(const fn of builders)fn();
  sync()
 }
 const builders=[];
 return {get,data,menu,page,change,register,point,go,pins,enabled,tap,visit,tick,sync,build,layer,builders,ideas}
})();
