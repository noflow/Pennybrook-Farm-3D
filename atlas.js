'use strict';
// North is -Z. Roads, trees, crops, doors and routines all use world coordinates.
let openValleyMap,leaveValleyMap,updateMiniMap;
(()=>{
const bounds={x:-112,z:-45,w:191,h:116};
const paint=n=>'#'+n.toString(16).padStart(6,'0');
function valleyDrawing(){
 const season=seasonIndex(),snow=season===3;
 const land=['#bade83','#add472','#ebcb73','#e2f3ed'][season];
 const moss=['#93c877','#87bb60','#d8a765','#c5ded8'][season];
 const leaf=['#55ae65','#459756','#ee9544','#80b9ae'][season];
 const pine=snow?'#498e86':'#388262';
 let svg='<defs>'+
 '<g id="vFir"><ellipse cy=".5" rx="1.52" ry=".67" fill="#3e673c" opacity=".24"/><path fill="#895a3f" d="M-.25 0h.5v1h-.5z"/><path d="M0-4.6-1.33-2h.54L-1.68-.2Q0 .52 1.68-.2L.79-2h.54Z" fill="'+pine+'" stroke="#316c53" stroke-width=".17"/><path fill="'+(snow?'#f3fffb':'#70bb73')+'" d="M0-4.53-1.28-2 0-2.37 1.25-2Z"/></g>'+
 '<g id="vOak"><ellipse cy=".52" rx="1.7" ry=".81" fill="#477943" opacity=".28"/><path fill="#895a3f" d="M-.22-.58h.44V1h-.44z"/><circle cy="-1.68" r="1.82" fill="'+leaf+'" stroke="#497b40" stroke-width=".23"/><circle cx="-.43" cy="-2.23" r="1.08" fill="#ffffc8" opacity=".33"/></g>'+
 '<g id="vPeak" stroke-linejoin="round"><path fill="#849394" stroke="#697f83" stroke-width=".45" d="M-5 0 0-8 5 0Z"/><path fill="#536f78" d="M0-8 5 0H1Z"/><path fill="#fffce5" d="M0-8-2.65-3.75-1-4.62 0-3.45 1.01-4.9 2.68-3.75Z"/></g>'+
 '<pattern id="vWave" patternUnits="userSpaceOnUse" width="5" height="2.6"><path d="M.4 1.3q.8.66 1.6 0t1.6 0" fill="none" stroke="#ceffff" stroke-width=".29" opacity=".72"/></pattern></defs>';
 const rect=(x,z,w,h,c,r=.55)=>svg+='<rect x="'+x+'" y="'+z+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const disc=(x,z,w,h,c)=>svg+='<ellipse cx="'+x+'" cy="'+z+'" rx="'+w+'" ry="'+h+'" fill="'+c+'"/>';
 const line=(d,c,w,more='')=>svg+='<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+more+'/>';
 const stamp=(id,x,z,n=1)=>svg+='<use href="#v'+id+'" transform="translate('+x.toFixed(2)+' '+z.toFixed(2)+') scale('+n.toFixed(2)+')"/>';
 const lake=(x,z,w,h)=>{
  disc(x,z,w+.61,h+.61,'#fce398');disc(x,z,w,h,'#67ccd5');
  disc(x,z,w-.59,h-.54,'#42acc3');disc(x,z,w-.59,h-.54,'url(#vWave)')
 };
 const cabin=(x,z,color,s=1)=>{
  svg+='<g transform="translate('+x+' '+z+') scale('+s+')" stroke="#704829" stroke-width=".31" stroke-linejoin="round">'+
   '<ellipse cy="1.78" rx="3.66" ry="1.07" fill="#405930" opacity=".22" stroke="none"/>'+
   '<path fill="#fff3c6" d="M-2.64 1.9v-3.2L0-3.5l2.64 2.2v3.2Z"/><path d="M-3.3-.7 0-3.86 3.3-.7l-.5.72L0-2.39-2.8.02Z" fill="'+color+'"/>'+
   '<path fill="'+color+'" d="M-.62 1.9V.13H.62V1.9Z"/><path stroke="#54a7bb" stroke-width=".97" d="M-1.6.14v.87M1.6.14v.87"/></g>'
 };
 rect(-250,-160,500,320,moss);
 rect(-106.5,-38.9,119,70.8,land,4);
 rect(10,-13,12,26,land);
 rect(17,-37.54,54.68,68.08,land,2);
 for(const [x,z,w,h] of [[-82,-28,6,8],[-74,7,8,5],[-53,-2,7,7],[-41,7,4,8],[-28,-12,7,9],[-51,27,10,4],[-13,18,6,4],[-3,-28,4,6]])disc(x,z,w,h,moss);
 for(const f of friendFarms)rect(f.x-8.2,f.z-7.45,16.4,14.9,snow?'#ebfaf4':'#d1e58a',2.4);
 rect(-31.1,-23.75,36.65,42.26,snow?'#eef9ee':'#cee888',2);
 rect(20.9,-12.7,10.2,17.65,'#edc28d',1);
 for(const d of farm.yard.items)if(pathTile(d.type))rect(d.x-.5,d.z-.5,1.01,1.01,'#d0a672',.06);
 const river='M'+Array.from({length:225},(_,i)=>riverX(i-112).toFixed(2)+' '+(i-112)).join('L');
 for(const [color,w] of [['#f9dc92',5.35],['#7cdddb',4.24],['#39b0c8',3.22],['url(#vWave)',2.6]])line(river,color,w);
 rect(-240,44,480,170,'#47abc5');
 rect(-240,44,480,170,'url(#vWave)');
 rect(-53,30,56,15,'#f6d58b',2);
 for(const [offset,color,w] of [[1.6,'#65d9d4',3],[0,'#d7ffff',1.4]]){
  line('M'+Array.from({length:58},(_,i)=>[i-53,tideLine(i-53)+offset].join(' ')).join('L'),color,w)
 }
 for(const [x,z] of [[-49,35],[-41,34.43],[-35,37],[-28,34],[-6,38],[-2,34]])stamp('Oak',x,z,1.04);
 rect(-19.75,43,3.5,19.8,'#994d30',.18);rect(-21.11,57,6.22,5.92,'#994d30',.16);
 for(let i=0;i<23;i++)rect(-18-(i<17?1.44:2.77),43.15+i*.84,i<17?2.88:5.54,.703,'#f7c177',.1);
 lake(-68,-25,9,5.5);lake(-21,-36.1,3.21,3.15);lake(31.26,friendFarms[1].z+.934,2.5,2.43);
 const roads=valleyRoads.filter(r=>!r.ready||r.ready()).map(({points,width})=>{
  const curve=new T.CatmullRomCurve3(points.map(([x,z])=>V(x,0,z)));
  return {width,d:'M'+curve.getPoints(points.length*4).map(p=>p.x.toFixed(2)+' '+p.z.toFixed(2)).join('L')}
 });
 for(const {d,width} of roads)line(d,'#c8a464',width+.39);
 for(const {d,width} of roads)line(d,'#ffe4a6',width);
 for(const [x,z,w] of [[riverX(bridgeZ),bridgeZ,5.04],[-68,-18.65,2.24],[8.94,2.21,3.1]]){
  rect(x-w/2,z-1.33,w,2.66,'#875338',.22);
  for(let i=.2;i<w-.4;i+=.68)rect(x-w/2+i,z-1.08,.53,2.16,'#f3b563',.14)
 }
 for(let i=0;i<39;i++){
  const x=-99+4.5*i;
  if(Math.abs(x-10.5)>6){
   stamp('Peak',x,-45+Math.sin(i*2.3)*2,1.6+Math.cos(i*5)*.53);
   if(x> -54&&x<5)continue;
   stamp('Fir',x,39.4+Math.sin(i*9)*1.4,1.39);
   stamp('Oak',x+1.4,43.7+Math.cos(i*3.3)*1.3,1.6);
   stamp('Fir',x-1,48+Math.cos(i*3.8)*1.4,1.7)
  }
 }
 for(let i=0;i<39;i++){
  const x=i*4.5-99;
  stamp('Peak',x,-40+Math.sin(i*6.09)*1.59,.71+(i%4)*.102);
  for(let j=0;j<2;j++){
   stamp('Fir',x+2*j,-39.7+Math.sin(i*7+j)*.49,.82+(i%4)*.127);
   if(x+2*j> -54&&x+2*j<5)continue;
   stamp(j?'Oak':'Fir',x+2*j,35+Math.sin(i*7+j)*1.36,1.13+(i%3)*.18)
  }
 }
 for(let i=0;i<25;i++)for(const x of [-109,74])stamp('Fir',x+Math.sin(i*9)*1.08,i*3-36,1.4);
 for(const t of gathered){
  if(!t.timber)continue;
  const {x,z}=t.anchor;
  if(t.age===0)disc(x,z,.54,.42,'#9b673d');
  else stamp(t.pine?'Fir':'Oak',x,z,(.59+t.size*.28)*(.25+.1875*(t.age??4)))
 }
 for(const [x,z] of [[-16,22],[-20,24],[-23,27],[-67,21],[-60,20],[-62,22],[-68,17],[-71,22],[22,-29],[30,-30],[65,23]]){
  for(let j=0;j<5;j++)disc(x+.72*Math.cos(j*tau/5),z+.72*Math.sin(j*tau/5),.55,.55,'#fff3c1');
  disc(x,z,.54,.54,'#ee992d')
 }
 stamp('Peak',-36,-32,1.21);stamp('Peak',-31.4,-32,.76);
 for(let k=-1;k<2;k++)line('M'+(-21+1.1*k)+' -41v4.7',k?'#5acde1':'#beffff',1.15);
 for(let i=0;i<3;i++){
  const x=-86+3.22*i,z=-5.6+Math.cos(3*i);
  rect(x-.75,z-1,1.5,2.7,'#fff7b9');disc(x,z-1.4,2.16,1.59,i===1?'#ab6bb9':'#d98693');
  disc(x-.37,z-2,.64,.43,'#ffefc6')
 }
 if(growing.hasOrchard())rect(-30.6,-5.8,10.2,11.4,'#9ac663',1.3);
 if(growing.hasOrchard())for(const [i,{x,z}] of grove.entries()){
  const a=farm.orchard[i];
  if(a&&(!a.cut||a.age))stamp('Oak',x,z,.35+.109*a.age);
  else disc(x,z,.6,.5,a?'#8d6442':'#b79d60')
 }

 for(const d of farm.yard.items)if(fenceTile(d.type)){
  const side=d.rot%2;
  rect(d.x-(side?.21:.5),d.z-(side?.5:.21),side?.42:1.02,side?1.02:.42,'#976342',.09)
 }
 for(const s of hiveSpots)rect(s.anchor.x-.44,s.anchor.z-.48,.88,.96,'#e29b17',.16);
 for(const p of plots)if(p.index<openBeds())rect(p.x-.73,p.z-.73,1.46,1.46,'#b87b43',.28);
 for(const f of friendFarms)cabin(f.x,f.z-4.67*f.dir,paint(f.paint),1.12);
 for(const shop of shops)cabin(doors[shop.id].x+3.09,doors[shop.id].z,paint(shop.paint),.95);
 cabin(42.62,6.51,'#28817d',.65);cabin(-99,-7,'#b64c3a',.65);
 cabin(19.23,-10.43,'#0f8ea3',.77);
 lake(26,townZ,1.94,1.94);
 cabin(sites.home.x,sites.home.z,'#da5548',1.31);
 if(stableStop)cabin(stableStop.anchor.x,stableStop.anchor.z,'#238579',.93);
 if(chapter()>=4)cabin(sites.barn.x,sites.barn.z,'#af453a',1.35);
 if(craft.built)cabin(shedAt.x,shedAt.z,'#5886ab',1.13);
 if(!growing.hasMill())return svg;
 const m=sites.mill;
 svg+='<g transform="translate('+m.x+' '+m.z+')" stroke="#845931" stroke-width=".36"><path d="M-1.94 1.7H1.94L1-3H-1Z" fill="#ffdc9b"/><path d="m-1-3 1-1 1 1" fill="#d35b4a"/></g>';
 for(const a of [-1,1])line('M'+(m.x-2.21)+' '+(m.z-1-2.21*a)+'l4.42 '+4.42*a,'#fff9df',.77);
 return svg
}

function directory(){
 const list=[];
 function add(key,name,art,at,group,go=()=>goTo(key),rank=1){
  if(chapter()<9){
   if(key==='workshop'&&!craft.built){if(chapter()<6)return}
   else if(key!=='farm'&&!(adventures.onMap(key)??growing.allowed({kind:key})))return;
   if(key==='barn'&&chapter()===3){name='Barn site';art='build'}
   if(key==='mill'&&!growing.hasMill()){name='Windmill site';art='build'}
   if(key==='orchard'&&!farm.land){name='Orchard site';art='build'}
   if(key==='produce')go=()=>growing.market();
   if(key==='fields'){
    if(!openBeds()){name='Garden site';art='sprout'}
    go=()=>growing.garden()
   }
  }
  if(at)list.push({key,name,art,x:at.x,z:at.z,group,go,rank})
 }
 const spot=k=>exterior.places.find(s=>s.kind===k);
 add('farm',farmSign.name()?farmSign.name()+' Farm':chapter()<9?'Home path':'Your farm',chapter()<9?'boot':'home',{x:farmX,z:4.95},'Farm',undefined,0);
 if(chapter()===1)list.push({key:'fence',x:homeSite.x-2.53,z:homeSite.z+3.48,name:'Broken fence',art:'build',group:'Farm',rank:0,go:growing.fence});
 add('square','Town square','town',townCentre,'Town',undefined,0);
 for(const [key,name,art,x,z,group] of [['garden','Garden pavilion','town',42.62,6.51,'Town'],['rest','Woodland shelter','axe',-99,-7,'Trails'],['cove','West cove','shell',-45,38,'Trails']]){
  const outing=picnic.onMap(key);
  add(key,outing?name+' · Picnic':name,outing?'basket':art,{x,z},group,outing||(()=>{closePanel();if(room)leaveRoom();travel({x,z},true)}),2)
 }
 landmarks.forEach((s,i)=>add('trail'+i,s.title,trailIcons[i],s,'Trails',undefined,0));
 for(const p of deliveries.placesInfo)add(p.id,p.name,p.icon,p.stop,'Town',undefined,2);
 add('aquarium','Pennybrook Aquarium','aquarium',doors.aquarium,'Town');
 add('stall','My market stall','basket',spot('stall'),'Town');
 add('showTent','County fair','star',spot('showTent'),'Town');
 add('derby','Pennybrook Derby','raceFlag',derbyStop,'Town');
 add('beach','Shell Beach','shell',beachStop,'Trails',undefined,0);
 add('pier',fleet.owned?'Pearl Pier & boat':'Pearl Pier',fleet.owned?'skiff':'seaRod',pierStop,'Trails',undefined,0);
 add('mine','Starfall Mine','mine',doors.mine,'Trails');
 add('woods','Cedar Woods','wood',spot('woods'),'Trails',undefined,2);
 for(const f of friendFarms)add(f.house,f.name,f.icon,{x:f.x,z:f.z+3.49*f.dir},'Farms',()=>visitFarm(f));
 for(const shop of shops)add(shop.id,shop.title,shop.icon,doors[shop.id],'Town',undefined,2);
 if(fairDay())add('festival',fairName(),'star',spot('festival'),'Town');
 add('home','Farmhouse','home',doors.home,'Farm',undefined,2);
 add('barn','Sunny Barn','barn',doors.barn,'Farm',undefined,2);
 if(stableStop)add('stable','Your stable','stable',stableStop.anchor,'Farm',undefined,2);
 const hive=hiveSpots.find(s=>hiveReady(s.anchor))||hiveSpots[0];
 if(hive)add('apiary','Farm hives','bee',hive.anchor,'Farm',()=>visitHive(hive),2);
 add('orchard','West Orchard','apple',spot('orchard'),'Farm');
 add('fish','Willow Bend','fish',spot('fish'),'Farm');
 add('acres','Farmstead lane','tractor',{x:5.55,z:-11.35},'Farm',greenroads.toGate,0);
 add('fields','Crop fields','sprout',spot('fields'),'Farm',undefined,2);
 add('mill','Windmill','mill',spot('mill'),'Farm',undefined,2);
 add('water','River landing','can',spot('water'),'Farm',undefined,2);
 add('workshop',craft.built?'Workshop':'Workshop lot','workshop',craft.built?doors.workshop:spot('site'),'Farm',workshopTrip);
 return list
}
function neighbours(){
 return villagers.map((v,id)=>{
  const r=routine(id),where=neighbourRoom(id),at=where?doors[where]:r;
  return {key:'pal'+id,name:farm.friends[id]?v.name:neighbourStories[id].role,art:portraitKey(id),
   x:at.x,z:at.z,group:'Neighbours',go:()=>visitNeighbour(id),detail:nowAt(id),person:true}
 })
}
const make=(parent,tag,cls,html='')=>{
 const el=document.createElement(tag);el.className=cls;el.innerHTML=html;parent.append(el);return el
};
function button(parent,cls,label,html,go){
 const b=make(parent,'button',cls,html);
 b.title=label;b.setAttribute('aria-label',label);b.onclick=go;return b
}
const locateIcon='<svg viewBox="0 0 24 24" class="ico" stroke="currentColor" stroke-width="2" fill="none"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/></svg>';
let dispose;
leaveValleyMap=()=>{dispose?.();dispose=null};
openValleyMap=(region='all',firstTab,drop)=>{
 if(doorMotion||requiredSleep||classic.active||studio||interiorEdit)return;
 const learning=chapter()<9;
 if(learning&&region==='all'&&!openBeds())region='farm';
 const defaultHint=learning?'Tap a pin to walk. Explore to earn more pins.':simpleUI.on?'Tap a pin or a path to '+(riding?'ride':'walk')+' there.':'Tap a place, neighbour or path to '+(riding?'ride':'walk')+' there.';
 const way=riding?'Ride to ':'Walk to ';
 const here=room?doors[room.id]:pos;
 const location=room?roomTitle(room.id):districts.at(pos.x,pos.z).name;
 const stops=directory(),friends=learning&&!openBeds()?[]:neighbours(),trips=adventures.travelPins();
 const items=[...friends,...stops,...trips,...ownWorld.pins(),...valleyBook.marks()];
 dialog('Valley map','atlas','atlas');
 make($('#title'),'small','atlasTime',formatTime());
 const left=make(content,'div','atlasLeft');
 const toolbar=make(left,'div','atlasBar');
 const board=make(left,'div','atlasBoard');
 const tip=make(left,'div','atlasTip');
 const side=make(content,'div','atlasSide');
 const tabs=make(side,'div','atlasTabs');
 const rows=make(side,'div','atlasRows');
 make(tip,'strong','atlasLocation','<i></i>'+location);
 const hint=make(tip,'span','',defaultHint);hint.setAttribute('role','status');
 const svg=make(board,'div','atlasLandscape','<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" aria-hidden="true">'+valleyDrawing()+'</svg>').firstChild;
 const links=make(board,'div','atlasLines','<svg aria-hidden="true"></svg>').firstChild;
 const pins=make(board,'div','atlasPins');
 const avatar=make(board,'span','atlasHere','<i></i><b></b>');
 avatar.title='You · '+location;avatar.setAttribute('role','img');avatar.setAttribute('aria-label',avatar.title);
 avatar.style.setProperty('--turn',(room?0:pi-heading)+'rad');
 if(destination&&!room&&route.length){
  const trail='M'+[pos,...route].map(p=>p.x+','+p.z).join('L');
  svg.insertAdjacentHTML('beforeend','<path d="'+trail+'" fill="none" stroke="#fff9df" stroke-width="1.29"/><path d="'+trail+'" fill="none" stroke="#1a68b0" stroke-width=".8" stroke-dasharray="1.25 .61"/>');
  button(tip,'atlasStop',riding?'Stop riding':'Stop walking','Stop',()=>{stopMoving();closePanel()})
 }
 function walk(it){
  if(!it){hint.textContent='Keep building your farm to open this place.';return}
  if(learning||it.action)closePanel();
  it.go();
  if(destination&&!panel.open)tell((riding?'Riding to ':'Walking to ')+it.name,it.art)
 }
 const localGroup={farm:'Farm',town:'Town',east:'Farms',west:'Trails',coast:'Trails'};
 let listing,selected=region;
 function showList(group){
  listing=group;
  rows.replaceChildren();rows.scrollTop=0;
  for(const b of tabs.children)b.setAttribute('aria-pressed',b.dataset.tab===group);
  hint.textContent=group==='trips'?'? Walk to find it. ✓ Ride for free.':defaultHint;
  const groups=group==='trips'?['Free rides','Follow a clue']:group==='people'?['Neighbours']:['Farm','Town','Trails','Farms'];
  if(group==='places'&&localGroup[selected])groups.unshift(...groups.splice(groups.indexOf(localGroup[selected]),1));
  if(group==='places'&&openBeds()){
   button(rows,'atlasRow vbPins','My pins',icon('atlas')+'<span>My pins<small>'+(drop==null?'Mark a special spot':'Cancel placing pin')+'</small></span>'+icon('next'),()=>{closePanel();valleyBook.pins()});
   groups.unshift('My pins')
  }
  if(drop!=null)hint.textContent='Tap grass or a path to place your pin.';
  for(const g of groups){
   if(!items.some(it=>it.group===g))continue;
   if(group!=='people')make(rows,'div','atlasGroup',g);
   for(const item of items.filter(p=>p.group===g)){
    const sub=item.detail?'<small>'+item.detail+'</small>':'';
    const b=button(rows,'atlasRow',(item.action||way)+item.name+(item.detail?' · '+item.detail:''),icon(item.art)+'<span>'+item.name+sub+'</span>'+icon('next'),()=>walk(item));
    b.dataset.go=item.key;
    if(item.action)b.dataset.trip=g==='Free rides'?'ride':'find';
    b.onpointerenter=()=>item.pin.classList.add('lit');
    b.onpointerleave=()=>item.pin.classList.remove('lit')
   }
  }
 }
 const sections=[['people','Friends'],['places','Places']];
 if(trips.length)sections.push(['trips','Trails']);
 for(const [id,title] of sections){
  if(learning&&!openBeds()){
   if(id==='places')button(tabs,'','Farm path','Farm path',()=>{closePanel();growing.path()});
   continue
  }
  button(tabs,'',title,title,()=>{
   showList(id);
   // A neighbour may be far outside the current region.
   if(id==='trips'||(simple||learning)&&id==='people')jumpTo('all');else draw()
  }).dataset.tab=id
 }
 for(const item of items){
  const pin=item.pin=button(pins,'atlasPin'+(item.person?' atlasPortrait':''),(item.action||way)+item.name+(item.detail?' · '+item.detail:''),icon(item.art)+'<span>'+item.name+'</span>',e=>{if(e.detail===0)walk(item)});
  if(item.action)pin.dataset.trip=item.group==='Free rides'?'ride':'find';
  if(item.mine)pin.classList.add('vbPin');
  pin.dataset.point=item.key;pin.tabIndex=-1
 }
 const simple=simpleUI.on;
 showList(firstTab==='trips'&&trips.length?'trips':firstTab==='people'&&friends.length?'people':learning||simple?'places':'people');
 const views={all:['Valley',-16.5,13,191,116],west:['Woods',-68,-3,88,77],farm:['Farm',-11,-2,50,70],town:['Town',29,-4,43,36],east:['Farms',44,-4,65,76],coast:['Coast',-24,46,65,40]};
 let W,H,sx,sy,zoom=1,cx,cz,baseX,baseZ;
 selected=views[region]?region:'all';
 const projectPoint=p=>({x:W/2+(p.x-cx)*sx,y:H/2+(p.z-cz)*sy});
 const groundPoint=(x,y)=>({x:cx+(x-W/2)/sx,z:cz+(y-H/2)/sy});
 const anchor=(el,x,y)=>{el.style.left=x+'px';el.style.top=y+'px'};
 const jumpTo=k=>{
  const [,x,z,w,h]=views[k];
  if(k!==selected){selected=k;if(listing==='places')showList(listing)}
  cx=x;cz=z;zoom=k==='all'?1:Math.max(1,Math.min(W/(baseX*w),H/(baseZ*h)));
  if(k!=='all'&&districts.at(here.x,here.z).view===k){
   // Allow for the player marker near the edge, including a narrow phone.
   const halfX=Math.max(0,W/2-24)/(baseX*zoom),halfZ=Math.max(0,H/2-24)/(baseZ*zoom);
   cx=clamp(cx,here.x-halfX,here.x+halfX);cz=clamp(cz,here.z-halfZ,here.z+halfZ)
  }
  
  draw()
 };
 const zones=make(toolbar,simple?'select':'div',simple?'regionPick':'atlasZones');
 if(simple){
  zones.setAttribute('aria-label','Map area');
  make(zones,'option','','Map area').disabled=true;
  for(const [k,[label]] of Object.entries(views))make(zones,'option','',label).value=k;
  zones.onchange=()=>jumpTo(zones.value)
 }else for(const [k,[label]] of Object.entries(views))button(zones,'','Show '+label,label,()=>jumpTo(k)).dataset.zone=k;
 const zoomer=make(toolbar,'div','atlasZoom');
 button(zoomer,'','Zoom out','−',()=>magnify(zoom/1.52));
 button(zoomer,'','Zoom in','+',()=>magnify(zoom*1.52));
 const locate=button(zoomer,'atlasLocate','Centre on me',locateIcon,()=>{cx=here.x;cz=here.z;selected='';zoom=Math.max(2.6,zoom);draw()});
 function magnify(n,x=W/2,y=H/2,lock=groundPoint(x,y)){
  selected='';zoom=clamp(n,1,8);
  cx=lock.x-(x-W/2)/(baseX*zoom);cz=lock.z-(y-H/2)/(baseZ*zoom);
  if(zoom===1)return jumpTo('all');
  draw()
 }
 function layout(){
  W=board.clientWidth;H=board.clientHeight;if(!W||!H)return;
  baseX=Math.min(W/bounds.w,1.15*H/bounds.h);
  baseZ=Math.min(H/bounds.h,1.34*baseX);
  if(selected)jumpTo(selected);else draw()
 }

 function draw(){
  sx=baseX*zoom;sy=baseZ*zoom;
  const dx=W/(2*sx),dz=H/(2*sy);
  const limit=(v,min,max,r)=>2*r>=max-min?(min+max)/2:clamp(v,min+r,max-r);
  cx=limit(cx,bounds.x,bounds.x+bounds.w,dx);cz=limit(cz,bounds.z,bounds.z+bounds.h,dz);
  svg.setAttribute('viewBox',[cx-dx,cz-dz,dx*2,dz*2].join(' '));
  if(simple)zones.value=selected||'Map area';
  else for(const b of zones.children)b.setAttribute('aria-pressed',b.dataset.zone===selected);
  zoomer.children[0].disabled=zoom<=1;zoomer.children[1].disabled=zoom>=8;
  const player=projectPoint(here),busy=[],shown=[];
  const compact=W<650||H<303;
  board.classList.toggle('compact',compact);
  const fit=(x,y,w,h,gap=2)=>x>=w/2+2&&x<=W-w/2-2&&y>=h/2+2&&y<=H-h/2-2&&
   busy.every(b=>Math.abs(b.x-x)>=(w+b.w)/2+gap||Math.abs(b.y-y)>=(h+b.h)/2+gap);
  avatar.hidden=player.x<0||player.x>W||player.y<0||player.y>H;
  if(!avatar.hidden){
   anchor(avatar,player.x,player.y);busy.push({...player,w:easyTap.on?40:23,h:easyTap.on?40:23});
   shown.push({x:player.x,y:player.y,r:13,tag:avatar.lastChild,label:'You'})
  }
  let lines='';
  const ordered=[...items].sort((a,b)=>priority(a)-priority(b));
  function priority(it){
   if(it.action)return it.group==='Follow a clue'?-3:it.key==='stamp-farm'?-2:0;
   if(compact&&zoom<1.25&&['farm','square'].includes(it.key))return -2;
   if(it.person)return listing==='places'?6:selected==='town'||selected==='east'?1:-1;
   if(selected==='town'&&it.group==='Town'||selected==='farm'&&it.group==='Farm'||selected==='east'&&it.group==='Farms')return 0;
   return it.rank+1
  }
  for(const it of ordered){
   const el=it.pin,p=projectPoint(it);
   el.hidden=true;
   if(p.x<0||p.x>W||p.y<0||p.y>H)continue;
   // Match the visible pins to the chosen tab. The list still offers every stop.
   if(!!it.action!==(listing==='trips'))continue;
   if(simple&&!it.mine&&!it.action&&!it.person&&selected==='town'&&it.group!=='Town')continue;
   if(simple&&selected==='town'&&compact&&H<260&&['square','orderBoard','showTent','stall','garden'].includes(it.key))continue;
   if(simple&&!!it.person!==(listing==='people'))continue;
   if(simple&&!it.mine&&!it.action&&!it.person&&zoom<1.25&&!['square','farm','beach','mine','fish','trail0','trail1'].includes(it.key))continue;
   // At phone scale leave room for regional landmarks and all five portraits.
   if(!it.person&&compact&&zoom<1.25&&it.rank>0&&listing==='people'&&it.key!=='mine')continue;
   if(!it.person&&it.rank===2&&zoom<1.45&&listing==='people')continue;
   const d=easyTap.on||learning||it.action||it.valleyStop?(compact?44:50):compact?(it.person?33:30):(it.person?40:35);
   // Leaders keep crowded friends and shops separate while marking exact positions.
   let nearest=null,best=Infinity;
   const max=it.person?d*3.4:it.rank===0||priority(it)===0?d*1.64:it.rank===1?d*1.1:d*.72;
   for(let ring=0;ring<=max&&!nearest;ring+=5){
    const count=ring?Math.max(8,Math.ceil(ring/2)):1;
    for(let j=0;j<count;j++){
     const theta=j*tau/count,x=p.x+ring*Math.sin(theta),y=p.y-ring*Math.cos(theta);
     if(!fit(x,y,d,d,3))continue;
     const bias=Math.abs(x-p.x)*.2+y*.021;
     if(bias<best){nearest={x,y};best=bias}
    }
   }
   if(!nearest)continue;
   const {x,y}=nearest;
   if(Math.hypot(x-p.x,y-p.y)>d/2){
    const color=it.person?'#934338':'#714823';
    lines+='<path d="M'+x+' '+y+'L'+p.x+' '+p.y+'" stroke="'+color+'" stroke-width="2"/><circle cx="'+p.x+'" cy="'+p.y+'" r="3.25" fill="'+color+'" stroke="#fff6d6" stroke-width="1.35"/>'
   }
   it.screen={x,y,r:d/2};
   anchor(el,x,y);el.style.width=el.style.height=d+'px';el.hidden=false;
   busy.push({x,y,w:d,h:d});
   const short=compact&&zoom<1.25?({square:'Town',farm:'Farm','stamp-square':'Town'})[it.key]:null;
   shown.push({x,y,r:d/2,tag:el.lastChild,label:short||it.name})
  }
  links.innerHTML=lines;
  for(const {x,y,r,tag,label} of shown){
   tag.hidden=true;
   const w=label.length*(compact?6.42:7.18)+13,h=compact?17:19;
   for(const [xx,yy] of [[x,y+r+h/2+3],[x,y-r-h/2-3],[x+r+w/2+3,y],[x-r-w/2-3,y]]){
    if(!fit(xx,yy,w,h))continue;
    tag.hidden=false;tag.textContent=label;anchor(tag,xx-x+r-2,yy-y+r-2);
    busy.push({x:xx,y:yy,w,h});break
   }
  }
 }
 // Free taps use the same terrain and obstacle checks as normal walking.
 function pickGround(x,y){
  const p=groundPoint(x,y);
  const pin=projectPoint(here);
  if(!avatar.hidden&&Math.hypot(x-pin.x,y-pin.y)<(easyTap.on?23:13))return locate.click();
  if(easyTap.on){
   let best=null,miss=7;
   for(const item of items){
    if(item.pin.hidden||!item.screen)continue;
    const p=item.screen,d=Math.hypot(x-p.x,y-p.y)-p.r;
    if(d<miss){best=item;miss=d}
   }
   if(best)return walk(best)
  }
  if(listing==='trips'){
   hint.textContent='Choose a pin, or open Places to walk on a path.';return
  }
  // The illustrated roofs stay tappable even if their labels don't fit.
  const roof=[
   ['garden',{x:42.62,z:6.51}],['rest',{x:-99,z:-7}],['aquarium',{x:19.23,z:-10.43}],['home',sites.home],...(chapter()>=4?[['barn',sites.barn]]:[]),...(stableStop?[['stable',stableStop.anchor]]:[]),
   ...friendFarms.map(f=>[f.house,{x:f.x,z:f.z-4.67*f.dir}]),
   ...shops.map(d=>[d.id,{x:doors[d.id].x+3.09,z:doors[d.id].z}]),
   ...(craft.built?[['workshop',shedAt]]:[])
  ].find(([,at])=>Math.abs(p.x-at.x)<3.12&&Math.abs(p.z-at.z+.75)<2.87);
  if(roof)return walk(stops.find(it=>it.key===roof[0]));
  if(!valleyWalkable(p.x,p.z)){
   hint.textContent='Try a path or an open patch of grass.';return
  }
  closePanel();if(room)leaveRoom();
  travel(p,true);
  if(dist(route.at(-1)||pos,p)>.5){
   stopMoving();tell('No clear path there. Try a nearby trail.','boot')
  }else if(route.length)tell(riding?'Riding there':'Walking there',riding?farm.horse:'boot')
 }
 const contacts=new Map();
 let start,drag,spread;
 function local(e){
  const r=board.getBoundingClientRect();
  return {x:e.clientX-r.left-board.clientLeft,y:e.clientY-r.top-board.clientTop}
 }
 function pair(){
  const [a,b]=contacts.values(),x=(a.x+b.x)/2,y=(a.y+b.y)/2;
  return {x,y,zoom,length:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),lock:groundPoint(x,y)}
 }
 easyTap.consumeClick(board);
 board.onpointerdown=e=>{
  if(e.button!==0)return;
  const p=local(e);
  board.setPointerCapture(e.pointerId);contacts.set(e.pointerId,p);
  if(contacts.size===1){
   drag=false;hint.textContent=defaultHint;
   start={...p,cx,cz,key:e.target.closest('[data-point]')?.dataset.point}
  }else{drag=true;spread=pair()}
 };
 board.onpointermove=e=>{
  if(!contacts.has(e.pointerId))return;
  const p=local(e);contacts.set(e.pointerId,p);
  if(contacts.size>=2){
   const now=pair();magnify(spread.zoom*now.length/spread.length,now.x,now.y,spread.lock);return
  }
  const dx=p.x-start.x,dz=p.y-start.y;
  if(!drag&&Math.hypot(dx,dz)<easyTap.slop(e,7))return;
  drag=true;if(zoom===1)return;
  selected='';cx=start.cx-dx/sx;cz=start.cz-dz/sy;draw()
 };
 board.onpointerup=board.onpointercancel=board.onlostpointercapture=e=>{
  if(!contacts.delete(e.pointerId))return;
  if(contacts.size){
   drag=true;start={...contacts.values().next().value,cx,cz};
   if(contacts.size>1)spread=pair();return
  }
  if(e.type!=='pointerup'||drag)return;
  const p=local(e);if(Math.hypot(start.x-p.x,start.y-p.y)>easyTap.slop(e,9))return;
  if(drop!=null){
   const mark=groundPoint(p.x,p.y);
   if(!valleyWalkable(mark.x,mark.z)){hint.textContent='Try a path or grass for your pin.';return}
   closePanel();valleyBook.place(drop,mark);return
  }
  const it=items.find(i=>i.key===start.key);
  if(it)walk(it);else if(easyTap.assisted(e))pickGround(start.x,start.y);else pickGround(p.x,p.y)
 };
 board.onwheel=e=>{e.preventDefault();const p=local(e);magnify(zoom*Math.exp(-e.deltaY*.002),p.x,p.y)};
 const resize=new ResizeObserver(layout);resize.observe(board);
 const key=e=>{if(e.key.toLowerCase()==='m'&&!e.repeat&&!e.metaKey&&!e.ctrlKey){e.preventDefault();e.stopPropagation();closePanel()}};
 panel.addEventListener('keydown',key);
 dispose=()=>{resize.disconnect();panel.removeEventListener('keydown',key)};
 layout()
};
updateMiniMap=createMiniMap(valleyDrawing,bounds);
$('#showMap').onclick=()=>openValleyMap(room||voyage?'all':districts.at(pos.x,pos.z).view)
})();
