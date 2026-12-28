'use strict';
// Saved progress is independent of scene objects and survives district changes.
const steward=(()=>{
 const d=farm.steward??={rows:[null,null,null],cups:[],badges:[],fruit:0,care:0};
 const {page,el,btn,row,K,F,B}=croft,M=machinery,{pay}=estate;
 const term=()=>Math.floor((farm.day-1)/7);
 const back=()=>croft.hub();
 const tabs=(choices,n,fn)=>{
  const bar=row();bar.classList.add('stTabs');
  choices.forEach((name,i)=>btn(bar,name,()=>fn(i),i===n))
 };
 const areaAt=z=>z>207?2:z>=86?1:0;
 function map(zone=areaAt(M.zone?.p.z||0),layer=0){
  page('Farm map','atlas',M.active?()=>$('#driveMenu').click():back);
  const a=M.zone,owned=F(),jobs=farm.croft.ops;
  const overview=el(content,'stOverview'),controls=el(overview,'stControls');
  tabs(['Farmstead','South','County'],zone,n=>map(n,layer));
  tabs(['Growth','Soil','Jobs'],layer,n=>map(zone,n));
  const legend=[
   [['Empty','#ad8050'],['Sprout','#b1dc4e'],['Growing','#37934a'],['Ready','#ffbf27']],
   [['Low','#c1503a'],['Fair','#ffba37'],['Rich','#338d64']],
   [['Till','#c39158'],['Plant','#f6dfb3'],['Water','#3789cc'],['Care','#cf4c47'],['Pick','#f9b825'],['Rest','#509863']]
  ][layer];
  const key=el(content,'stKey');
  for(const [t,color] of legend)el(key,'',t,'span').style.setProperty('--t',color);
  while(overview.nextSibling)controls.append(overview.nextSibling);
  const wrap=el(overview,'stWrap'),canvas=el(wrap,'stMap','','canvas');
  canvas.width=720;canvas.height=zone===2?630:zone===1?500:620;
  canvas.setAttribute('aria-label','Farm overview. Matching buttons follow the map.');
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const [z0,z1]=[[-57,87],[84,211],[204,452]][zone],X=x=>44+(x+50)*4.48,Y=z=>22+(z-z0)*(h-44)/(z1-z0);
  const rect=(x,y,l,b,col,r=0)=>{c.beginPath();c.roundRect(x,y,l,b,r);c.fillStyle=col;c.fill()};
  const circle=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
  const beacons=[],cards=[];
  function tag(x,z,name,colour,fn){
   const u=X(x),v=Y(z),b=Math.max(44,name.length*13+23);
   rect(u-b/2,v-18,b,36,colour,13);
   c.textAlign='center';c.font='bold 23px system-ui';c.fillStyle='#fff';c.fillText(name,u,v+8,b-10);
   if(fn)beacons.push({u,v,fn})
  }
  rect(0,0,w,h,'#c6dfa2');
  const rand=brushSeed(537);
  for(let i=0;i<220;i++)circle(w*rand(),h*rand(),rand()*5+1,'#88ae6b46');
  for(const z of [-23,11,48,83,127,193,265,334,403])rect(0,Y(z)-9,w,18,'#f7dc9e');
  rect(X(10)-9,0,18,h,'#f7dc9e');
  const openField=f=>()=>owned.includes(f)?fieldDesk.detail(f):f.custom?croft.design(f.index):f.remote?county.property(f):f.estate?estate.business():M.active?M.survey(f):M.visit('parcel'+f.index);
  for(const f of M.sections){
   if(areaAt(f.south)!==zone)continue;
   if(f.hay){
    rect(X(f.x-3),Y(f.north),27,Y(f.south)-Y(f.north),'#91ae54',4);
    const n=String(f.index+1);
    tag(f.x,-17,n,'#4d652d',M.hayMenu);
    cards.push([n+' · '+f.name,haymaking.status(f),M.hayMenu]);continue
   }
   const l=X(f.start-3),t=Y(f.north),r=X(f.start+6*f.passes-3),b=Y(f.south),active=owned.includes(f);
   rect(l-4,t-4,r-l+8,b-t+8,active?'#704a32':'#9aaf87',7);
   let due=0,soil=0;
   if(active)for(const i of f.ids){
    const plant=B(i),tier=soilCare.tier(i),job=!plant?+M.tilled(i):ready(plant)?4:plant.stress||soilCare.weeds(i)?3:dry(plant)?2:5;
    const state=layer===0?!plant?0:ready(plant)?3:plant.age>1?2:1:layer===1?tier:job;
    const x=f.start+M.laneOf(i)*6+(1-i%3)*2,z=f.south-4.8*Math.floor(((i-f.first)%f.size)/3);
    rect(X(x-1),Y(z-4.8),8.36,Y(z)-Y(z-4.8)-.55,legend[state][1]);
    soil+=farm.soil.plots[i].n;if(job!==5)due++
   }
   const action=openField(f),num=(f.index+1)+'';
   tag(f.x,zone===2?f.north-11:f.north-5,num,active?'#214c3c':'#617565',action);
   beacons.push({u:(l+r)/2,v:(t+b)/2,fn:action});
   const planned=farm.roads.plans.filter(p=>p.field===f.index).length,unfinished=farm.roads.resume?.field===f.index;
   if(layer===2&&(planned||unfinished))circle(r,t,9,'#763fa5');
   const crew=jobs.filter(j=>j.field===f.index||j.ids?.some(i=>f.ids.includes(i))).length;
   cards.push([num+' · '+f.name,active?(layer===1?Math.round(soil/f.count)+'% nutrients':layer===2?due+' plots to work':fieldDesk.summary(f))+(crew?' · Crew working':'')+(unfinished?' · Resume':'')+(planned?' · '+planned+' planned':''):f.custom?'Shape land':'Land office',action])
  }
  if(zone===0){
   const pens=ranch.pens(),inside=farm.minutes>=1140||farm.croft.shelter===farm.day;
   tag(-17,-51,'Herd '+ranch.ids().length,'#863528',()=>ranch.book('care'));
   tag(14,-51,'Garage','#345472',()=>a?a.ops.shed():M.visit('shed'));
   for(const [pen,ids] of Object.entries(pens))ids.forEach((id,i)=>{
    const pos=inside?{x:-11+i,z:-37}:a?.ranch.animals[id]?.rig.root.position;
    circle(X(pos?.x??((pen==='hen'?0:-25)+i*1.65)),Y(pos?.z??(pen==='sheep'?-43:-34)),6,'#59372a');
   });
   tag(65,65,'Orchard ↓','#276447',()=>map(1,layer))
  }
  if(zone===1){
   for(let i=0;i<3;i++)for(let z=98;z<116;z+=4)circle(X(lane(i)),Y(z),9,d.rows[i]?'#247446':'#9aae7c');
   tag(-36,121,'Orchard','#276447',()=>orchard());
   for(const [k,lot] of Object.entries(farm.country.sites)){
    const pos=south.pos(lot.slot);
    if(areaAt(pos.z)===zone){
     const [name]=south.sites[k];
     tag(pos.x,pos.z,String(lot.slot+1),'#65452f',()=>south.open(k));
     cards.push([name,'Building '+(lot.slot+1),()=>south.open(k)])
    }
   }
  }
  if(zone===2)for(const n of [5,6,8,9,11,12]){
   const [name,x,z]=county.stops[n];
   tag(x,z,name,'#376680',()=>county.visit(n));
   cards.push([name,'County stop',()=>county.visit(n)])
  }

  for(const j of jobs)if(areaAt(j.z)===zone&&Number.isFinite(j.x))circle(X(j.x),Y(j.z),10,'#764298');
  const rig=K.parked?{x:14,z:-38}:a?.road.model?.root.position||greenroads.d.park;
  if(K.tractor&&rig&&areaAt(rig.z)===zone)rect(X(rig.x)-16,Y(rig.z)-16,32,32,'#b73821',5);
  if(a&&areaAt(a.p.z)===zone){
   const u=X(a.p.x),v=Y(a.p.z);
   circle(u,v,13,'#fff');circle(u,v,9,'#1752b5')
  }
  canvas.onclick=e=>{
   const box=canvas.getBoundingClientRect(),u=(e.clientX-box.left)*w/box.width,v=(e.clientY-box.top)*h/box.height;
   const distance=p=>Math.hypot(p.u-u,p.v-v);
   const hit=beacons.sort((a,b)=>distance(a)-distance(b))[0];
   if(hit&&distance(hit)<Math.max(65,29*w/box.width))hit.fn()
  };
  el(wrap,'stFoot','Tap a field · Blue = you · Red = tractor · Purple = '+(layer===2?'work':'crew'));
  const shortcuts=row();shortcuts.classList.add('stTabs');controls.append(shortcuts);
  btn(shortcuts,'Fields',fieldDesk.open);btn(shortcuts,'Job board',fieldDesk.agenda);btn(shortcuts,'Manage',()=>waters.hub(back));
  const quick=row();quick.classList.add('stTabs');controls.append(quick);
  btn(quick,'Orchard',()=>orchard());btn(quick,'Animals',()=>ranch.book('care'));btn(quick,'Legacy',()=>legacy());
  if(farm.roads.resume)option('tractor','Finish a pass','Open your saved field work',fieldDesk.agenda);
  if(zone===0)option('tractor','Garage',K.tractor?(K.parked?'Parked':a?.driving?'Driving':'In the field')+' · '+Math.round(estate.d.fuel)+'% fuel':'Shop for your first machine',()=>a?a.ops.shed():M.visit('shed'));
  for(const [name,info,open] of cards)option('sprout',name,info,open)
 }
 function shop(msg=''){
  page('Garage workshop','build',()=>M.zone?M.zone.ops.shed():estate.garage(),msg);
  const e=estate.d;
  option('build','Service & paint','Repair, wash, refuel or repaint',()=>estate.garage());
  if(!K.tractor)return;
  if(!d.tyres)pay('tractor','Fit flotation tyres',105,'Wider tyres · About half the slip on mud',()=>{d.tyres=true;tyres(M.zone);return 'Flotation tyres fitted'},shop);
  else note('Flotation tyres fitted · More grip in the rain.');
  if(e.wear>0)option('build','Fix it yourself','Three steps · Save the repair fee',()=>repair(0));
  option('sun','Automatic headlights',K.headlamps==null?'Enabled at dusk and in rain':'Restore automatic lights',()=>{delete K.headlamps;saveFarm();shop('Lights set to automatic')});
  option('apple','Orchard equipment','Specialist tractor and fruit shaker',()=>orchard())
 }
 function repair(n){
  page('Workshop','build',()=>shop());
  const tasks=['Change filter','Grease axles','Tighten bolts'];
  el(content,'cfNotice','Step '+(n+1)+' of 3 · '+tasks[n]);
  for(let i of [1,2,0])option('build',tasks[i],i<n?'Done':'Tap to use this tool',()=>{
   if(i!==n)return repair(n);
   if(n<2)return repair(n+1);
   estate.d.wear=0;saveFarm();shop('All fixed! Your fleet is ready.')
  },i<n)
 }
 function tyres(a){
  for(const {hub} of a?.road?.model?.wheels||[]){
   hub.userData.normalWidth??=hub.scale.x;
   hub.scale.x=hub.userData.normalWidth*(d.tyres?1.25:1)
  }
 }
 const moods=['Curious','Playful','Shy','Gentle'];
 const temper=key=>moods[Array.from(String(key)).reduce((n,c)=>(n*31+c.charCodeAt(0))%97,0)%4];
 function nature(id){
  const p=farm.pals[id];if(!p)return 'Gentle';
  if(p.nature)return p.nature;
  const parent=p.parents?.[Number(id.slice(-1))%2||0];
  return p.nature=parent&&farm.pals[parent]?nature(parent):temper(id)
 }
 function palLink(id){
  const p=farm.pals[id],q=ranch.waiting(id);
  const event=q?(ranch.kind(id).unit==='egg'?'Egg hatches':'Baby due')+' in '+(q.due-farm.day)+' nights':ranch.adult(id)?'Family & care':'Growing up · Family & care';
  option('pawPrint',nature(id)+' · '+p.name,event,()=>family(id))
 }
 function family(id,message=''){
  const p=farm.pals[id],m=nature(id),pair=ranch.waiting(id);
  page(p.name,'pawPrint',()=>ranch.animal(id));
  const [activity,desc]={
   Curious:['Show a new toy','Comes closer to see you.'],
   Playful:['Play chase','Loves to bounce around the pen.'],
   Shy:['Sit quietly','Likes space to wander.'],
   Gentle:['Brush gently','Takes life slowly.']
  }[m];
  el(content,'cfNotice',m+' · '+desc);
  note('Family traits · '+(p.traits||[]).join(' & '));
  if(!ranch.adult(id))note('Grown in '+(p.grown-farm.day)+' nights · Follows a parent.');
  if(pair)note((ranch.kind(id).unit==='egg'?'Incubating':'Expecting')+' · '+pair.parents.map(k=>farm.pals[k].name).join(' + ')+' · '+(pair.due-farm.day)+' nights left');
  if(message)note(message);
  barnBuddies.link(id,()=>family(id));
  const done=p.comfort===farm.day;
  option('pawPrint',activity,done?'Happy today!':(p.bond/2)+' / 5 hearts · Once a day',()=>{
   if(p.comfort===farm.day)return;
   estate.saveChange(()=>{p.comfort=farm.day;p.bond=Math.min(10,(p.bond||0)+1);d.care++});
   family(id,canSave?'':estate.retry())
  },done);
  for(const k of ranch.ids()){
   const rel=p.parents?.includes(k)?'Parent':farm.pals[k].parents?.includes(id)?'Young':null;
   if(rel)option('pawPrint',rel+' · '+farm.pals[k].name,nature(k),()=>family(k))
  }
  option('barn','Ranch book','Breeding and care',()=>ranch.book('care'));
  option('wagon','Livestock auction','Meet today’s animal',()=>estate.auction())
 }
 const lane=i=>-44+i*7.25,fruit=[...orchardKinds,['Grapes',0x643581,14]];
 const seasons=['Spring','Summer','Autumn','Winter'],ripeSeason=[2,2,1,1,0,3,2];
 const mature=r=>farm.day-r.planted>=3,available=r=>mature(r)&&ripeSeason[r.id]===seasonIndex()&&r.picked!==term();
 function stage(r){
  if(!r)return 'Plant a row';
  if(!mature(r))return (3+r.planted-farm.day)+' nights to mature';
  if(r.picked===term())return 'Picked this season';
  return available(r)?'Ready to pick':'Fruits in '+seasons[ripeSeason[r.id]]
 }
 function orchard(msg=''){
  page('South Orchard','apple',()=>map(1),msg);
  el(content,'cfNotice',seasons[seasonIndex()]+' · '+farm.coins+' coins · South Plains');
  if(!d.grove)pay('apple','Buy South Orchard',120,'Three rows for fruit trees and grapes',()=>{d.grove=true;return 'Choose a row to plant'},orchard);
  else{
   d.rows.forEach((r,i)=>option(r?.id===6?'grapes':'apple','Row '+(i+1)+(r?' · '+fruit[r.id][0]:''),stage(r),()=>tree(i)));
   if(!d.picker)pay('tractor','Orchard tractor',315,'Drive down each row to pick 50% more',()=>{d.picker=true},orchard,!K.tractor?'Buy a tractor at Copper Tools first':'');
   else option('tractor','View orchard tractor','Choose a ripe row above to drive',()=>{if(M.active)garage.enter(M.zone,{name:'Orchard tractor',rig:()=>farmroutes.displayMachine('orchard'),open:()=>orchard()});else M.visit('shed')},!!M.zone?.driving)
  }
  option('grapes','Vineyard','Manage the original grape trellises',()=>farmlife.vineyard());
  note('Three nights to mature. Prune once per season for extra fruit. Pick once during the fruiting season.')
 }
 function tree(i,msg=''){
  const r=d.rows[i],again=m=>tree(i,m);
  page('Row '+(i+1),'apple',()=>orchard(),msg);
  if(!r)return fruit.forEach(([name,,price],id)=>pay(id===6?'grapes':'apple','Plant '+name,price*3,'Harvest in '+seasons[ripeSeason[id]]+' · Three nights to grow',()=>{
   d.rows[i]={id,planted:farm.day};return name+' planted'
  },m=>{M.repaint();orchard(m)}));
  const pruned=r.trim===term(),qty=(pruned?8:6)+waters.drip();
  el(content,'cfNotice',fruit[r.id][0]+' · '+stage(r));
  if(r.picked!==term())pay('build',pruned?'Pruned':'Prune row',0,'Shape branches for two extra fruits',()=>{r.trim=term();return 'Pruned · +2 fruit this season'},again,pruned?'Pruned for this season':'');
  if(available(r)){
   if(d.picker)option('tractor','Drive orchard tractor','Collect '+qty*1.5+' · Manual or automatic',()=>farmroutes.start('orchard',farmworks.field(),{row:i}));
   pay('apple','Pick by hand',0,'Collect '+qty,()=>pick(i,false,M.zone),again)
  }
  option('build','Change variety','Remove this row and replant',()=>{
   page('Clear row?','build',()=>tree(i));
   note('Remove all '+fruit[r.id][0]+' plants in row '+(i+1)+'? New plants cost coins.');
   option('boot','Keep plants','Go back',()=>tree(i));
   pay('build','Remove plants',0,'Only this row will be cleared',()=>{d.rows[i]=null},()=>{M.repaint();tree(i)})
  })
 }
 function pick(i,machine,a){
  const r=d.rows[i];
  if(!d.grove||!r||!available(r)||machine&&!d.picker)return 'No ripe fruit here';
  const qty=((r.trim===term()?8:6)+waters.drip())*(machine?1.5:1);
  if(r.id===6)farm.goods[20]+=qty;else pack(fruit[r.id][0],qty);
  r.picked=term();d.fruit+=qty;horizon.add(qty);
  if(a?.cropBunches?.[i])a.cropBunches[i].visible=false;
  return 'Picked '+qty+' '+fruit[r.id][0]+' · Ready for market'
 }
 function sweep(a,j){
  const row=j.buyer.row,x=lane(row),p=a.p,parts=a.cropBunches[row]?.children;
  if(Math.abs(p.x-x)>2.3||!parts)return;
  for(let n=4;n>=0;n--){
   if(j.seen.has(n)||Math.abs(p.z-(98+4*n))>1.75)continue;
   j.seen.add(n);parts[n].visible=false;j.count++;
   j.destination='Picked '+j.count+' / 5';
   for(let side of [-1,1])oval(a.country.rig,fruit[d.rows[row].id][1],side*1.2,1.62,-1.37+n*.29,.27,.26,.27,7)
  }
 }
 function picker(g,j,wheel){
  for(const s of [-1,1]){
   wheel(s*.87,-.9,.72);wheel(s*.84,1,.48);
   box(g,0x173b38,s*.83,1.99,-.56,.079,1.94,.093);
   box(g,0xd18a3e,s*1.21,1.24,-.78,.61,.68,1.61);
   box(g,0xeeb043,s*1.49,1.42,.84,.83,.22,.47);
   const arm=group(g,s*1.9,1.93,.82);j.spin.push(arm);
   tube(arm,0x5c4467,0,0,0,.22,.22,2.2,8);
   for(let n=0;n<8;n++)box(arm,0xebcc68,0,.24*n-.9,0,1.21,.11,.12).rotation.y=n*.92
  }
  box(g,0x286850,0,.85,.1,1.52,.48,3.21);
  box(g,0xc34224,0,1.27,.86,1.39,.71,1.4);
  box(g,0x173b38,0,1.65,-.83,.91,1.04,.33);
  box(g,0xffdc87,0,2.98,-.42,1.98,.16,1.86);
  for(const s of [-1,1])box(g,0xfff6b1,s*.44,1.34,1.59,.29,.22,.08)
 }
 function mount(a){
  tyres(a);
  const g=group(a.scene);a.cropBunches=[];
  d.rows.forEach((r,i)=>{
   const x=lane(i),vine=r?.id===6,clusters=group(a.scene);
   const sections=Array.from({length:5},()=>group(clusters));
   if(r)a.cropBunches[i]=clusters;
   for(const side of [-1,1]){
    const X=x+side*2.57;
    box(g,0x94704a,X,.04,106,1.48,.1,19);
    if(waters.d.drip){
     box(g,0x19505a,X+.38,.13,106,.083,.09,18);
     for(let j=0;j<5;j++)oval(g,waters.drip()?0x56ccfa:0x425957,X+.38,.18,98+j*4,.18)
    }
    if(r&&vine)for(const height of [1,1.7])box(g,0x665044,X,height,106,.079,.09,18);
    for(let n=0;n<5;n++){
     const z=98+4*n,berries=sections[n];
     if(!r){if(!n||n===4)box(g,0x8c6139,X,.57,z,.18,1.16,.18);continue}
     const s=Math.min(1,.4+(farm.day-r.planted)*.2);
     tube(g,0x795433,X,1*s,z,.115,.23,2*s,7);
     const y=vine?1.64:2.51;
     if(!vine){
      // Two forked branches, a second layer of foliage and soft ground shade.
      for(const dir of [-1,1]){
       rod(g,0x91613b,[X,1.08*s,z],[X+dir*.46*s,2.13*s,z+dir*.37*s],.086*s);
       oval(g,seasonIndex()===3&&r.id!==5?0xe4efdf:seasonIndex()===2?0xd3a341:0x7cb641,X+dir*.41*s,2.87*s,z+dir*.44*s,1.72*s,1.78*s,1.92*s,8)
      }
      oval(g,0x745338,X,.095,z,1.36*s,.023,1.66*s,9)
     }
     oval(g,r.id!==5&&seasonIndex()===3?0xbcd7bd:seasonIndex()===2?0xb49238:0x55973d,X,y*s,z,(vine?1.28:2.87)*s,(vine?1.48:2.73)*s,(vine?4.13:3.14)*s);
     if(available(r)||mature(r)&&seasonIndex()===(ripeSeason[r.id]+3)%4)
     for(let n=0;n<6;n++){
      const t=n*2.582,R=vine?.64:1.34,sz=available(r)?.36:.21;
      oval(berries,available(r)?fruit[r.id][1]:0xffd6db,X+Math.cos(t)*R,y-.24*(n%3),z+Math.sin(t)*(vine?1.72:1.42),sz,vine?.57:sz,sz,6);
      if(!vine)box(berries,0x418537,X+Math.cos(t)*R+.05,y-.24*(n%3)+.2,z+Math.sin(t)*1.42,.17,.064,.14,.43)
     }
    }
   }
   sections.forEach(b=>county.batch(a,b,horizon.leaves))
  });
  if(d.cups.length){
   box(g,0x613932,4.1,.65,-33,1.72,1.37,1.52);
   tube(g,0xfbd056,4.1,1.65,-33,.18,.56,.62,9);
   tube(g,d.champion?0xffdd44:0xe9ae52,4.1,2.27,-33,.79,.25,.81,9);
   for(const s of [-1,1])tube(g,0xffc849,4.1+s*.77,2.4,-33,.146,.061,.41,8)
  }
  county.batch(a,g,farmstead.scenery)
 }
 function dawn(){
  if(term()===d.term)return;
  d.term=term();d.start={harvest:farm.harvest,fruit:d.fruit,care:d.care};
 }
 dawn();
 function value(){
  const machinery=['tractor','header','plow','drill','wagon','mower','baler'].reduce((sum,k)=>sum+(K[k]?(k==='tractor'?425:115)*(K[k+'Tier']||1):0),0);
  return {
   'Land & crops':500+M.plotCount()*11+M.allCrops().filter(Boolean).length*5+(d.grove?120:0)+d.rows.filter(Boolean).length*45,
   'Buildings':Object.keys(farm.country.sites).length*175+(farm.land?85:0)+((farm.barnTier||1)+(farm.houseTier||1)-2)*150+Object.keys(estate.d.plants).length*420+Object.keys(estate.d.works).length*250,
   Fleet:machinery+(d.picker?315:0)+(d.tyres?105:0)+Object.keys(farm.country.owned).filter(id=>farm.country.owned[id]).reduce((s,id)=>s+(farmworks.list[id]?.[1]||0),0),
   Herd:ranch.ids().reduce((sum,id)=>sum+(ranch.adult(id)?90:50)+5*(farm.pals[id].bond||0),0)
  }
 }
 function legacy(msg=''){
  page('Farm legacy','star',back,msg);
  const assets=value(),total=Object.values(assets).reduce((s,n)=>s+n,0);
  el(content,'cfNotice','Farm value · '+total.toLocaleString()+' coins');
  note(Object.entries(assets).map(([k,v])=>k+' '+v).join(' · '));
  note('Estimated farm assets. Cash in your pocket is separate.');
  const challenges=[
   ['Willow Harvest Cup',farm.harvest-d.start.harvest,15,'crops harvested'],
   ['Sunny Barn Ribbon',d.care-d.start.care,8,'favourite activities with animals'],
   ['Cedar Orchard Prize',d.fruit-d.start.fruit,6,'fruit or grapes picked']
  ];
  const won=d.cups.some(c=>c.term===term());
  el(content,'cfNotice',seasons[seasonIndex()]+' contests · '+(7-(farm.day-1)%7)+' days left');
  note('Win one regional title per season. Earn all three different titles to become champion.');
  challenges.forEach(([name,n,target,label],i)=>{
   const status=Math.max(0,n)+' / '+target+' '+label;
   if(won||n<target)return note(name+' · '+status);
   pay('star','Enter '+name,0,status+' · Win 100 coins and 35 XP',()=>{
    if(d.cups.some(c=>c.term===term()))return 'Already judged';
    d.cups.push({term:term(),name,i});farm.coins+=100;horizon.add(35);return name+' won!'
   },m=>{M.repaint();legacy(m)})
  });
  const titles=new Set(d.cups.map(c=>c.i)).size;
  if(titles===3&&!d.champion)pay('star','Claim championship',0,'Gold trophy · 500 coins · 150 XP',()=>{
   d.champion=farm.day;farm.coins+=500;horizon.add(150);return 'Valley champion!'
  },m=>{M.repaint();legacy(m)});
  el(content,'cfNotice',(d.champion?'★ Valley champion · Day '+d.champion:'Trophy shelf · '+titles+' / 3 titles'));
  for(const c of d.cups.slice().reverse())note('★ '+c.name+' · '+seasons[c.term%4]+' year '+(1+Math.floor(c.term/4)));
  for(const [title,n,goal] of [['Heritage farm',total,5000],['Master grower',d.fruit,100],['Animal whisperer',d.care,50],['All four seasons',farm.day-1,28]]){
   if(d.badges.includes(title))note('★ '+title);
   else if(n<goal)note(title+' · '+n+' / '+goal);
   else pay('star','Claim '+title,0,'Permanent badge · 50 XP',()=>{d.badges.push(title);horizon.add(50)},legacy)
  }
  option('star','Farm career','Levels & more achievements',()=>horizon.career())
 }
 return {dawn,map,mount,orchard,picker,sweep,lane,pick,shop,palLink,nature,temper,legacy}
})();
