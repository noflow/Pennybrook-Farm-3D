'use strict';
Object.assign(art,{
 build:'<path fill="#bf7933" d="M4 26 19 10l5 4L9 30q-5 1-5-4Z"/><path fill="#76b7c0" d="m13 7 4-4 9 3-1 3 5 4-5 6-5-5-2 1-3-3-7-2 2-2Z"/>',
 mill:'<path fill="#ffedaa" d="m11 12-3 17h16l-3-17-5-6Z"/><path stroke-width="4" d="m6 4 20 20M6 24 26 4"/><path stroke="#efa84e" stroke-width="3.5" d="m3 6 7 6m19 10-7-6M4 26l7-7M28 2l-7 7"/><circle cx="16" cy="14" r="3" fill="#e45628"/>',
 dirt:'<path fill="#db984c" d="M2 29Q23 18 13 3h9q11 15-4 26Z"/><path stroke="#f9cb77" d="M15 23h3m-1-12h3"/>',
 brick:'<path fill="#e57444" d="M2 5h28v22H2Z"/><path d="M2 12h28M2 20h28M16 5v7m0 8v7M8 12v8m16-8v8"/>',
 stone:'<g fill="#c3c6c1"><rect x="3" y="3" width="12" height="12" rx="4"/><rect x="17" y="3" width="12" height="12" rx="4"/><rect x="3" y="17" width="12" height="12" rx="4"/><rect x="17" y="17" width="12" height="12" rx="4"/></g>',
 plank:'<path fill="#e4ac64" d="M3 3h26v26H3Z"/><path d="M3 10h26M3 16h26M3 22h26M6 6h1m-1 13h1m18 6h1m-1-12h1"/>',
 sunflower:'<path stroke="#347543" stroke-width="3" d="M16 29V12m0 14 9-6m-9 6-8-4"/><path fill="#ffcc28" d="M16 2q5 0 5 5 9-3 6 5 6 7-4 7-6 7-8 0-9 7-8-2-9-5-1-8-2-7 6-4Z"/><circle cx="16" cy="12" r="5" fill="#a56527"/>',
 pot:'<path fill="#d8663e" d="M5 14h22l-3 15H9Z"/><path fill="#f29453" d="M3 13h26v6H3Z"/><path fill="#71bf50" d="M16 14Q4 16 4 6q8-1 12 8 3-10 12-8 0 10-12 8Z"/><circle cx="16" cy="7" r="5" fill="#ff7f86"/>',
 bench:'<path fill="#de9747" d="M3 6h26v10H3ZM2 18h28v5H2Z"/><path stroke-width="3" d="M6 23v5m20-5v5M5 16v2m22-2v2"/><path d="M3 11h26"/>',
 lamp:'<path stroke-width="4" d="M16 17v12m-4 0h8"/><path fill="#ffd85a" d="M8 7h16l-2 12H10Z"/><path fill="#267e77" d="M4 7 16 1l12 6Z"/>',
 tent:'<path fill="#eb8a33" d="M1 27 14 4l9 2 8 21Z"/><path fill="#744425" d="M7 27 14 14l6 13Z"/><path stroke="#ffe394" d="m14 6 11 20"/>',
 bee:'<path fill="#ffc335" d="M5 27q-3-22 11-24 14 2 11 24Z"/><path d="M4 27h24M6 20h20M5 14h22M8 9h16"/><path fill="#623e25" d="M13 27v-5a3 3 0 1 1 6 0v5Z"/>',
 pool:'<ellipse fill="#92aba8" cx="16" cy="22" rx="14" ry="7"/><ellipse fill="#50dcec" cx="16" cy="20" rx="12" ry="4"/><path fill="#ece2be" d="m9 9 5 5v6h4v-6l5-5Z"/><path d="M16 9q0-9-8-5m8 5q1-9 8-5" stroke="#2bbaca"/>'
});
for(const id of ['fence','rail'])art[id]='<g fill="'+(id==='fence'?'#fffdeb':'#d88740')+'"><path d="M2 10h28v5H2Zm0 10h28v5H2Z"/><path d="M4 28V6l3-3 3 3v22Zm18 0V6l3-3 3 3v22Z"/></g>';
art.gardenGate='<path fill="#fff7cb" d="M2 29V8l3-4 3 4v20Zm22-1V8l3-4 3 4v21Z"/><path fill="#f89151" d="m8 10 5 4v12l-5-2Zm16 0-5 4v12l5-2Z"/>';
art.posies='<path fill="#cd8150" d="M2 19h28l-2 10H4Z"/><path stroke="#39703a" d="M8 18V8m8 10V7m8 11v-8"/><circle fill="#ffc331" cx="8" cy="10" r="5"/><circle fill="#fc7681" cx="16" cy="7" r="5"/><circle fill="#ad85ed" cx="24" cy="10" r="5"/>';
art.parasol='<path fill="#53b799" d="M1 14Q15-8 31 14Z"/><path stroke-width="3" d="M16 14v15"/><ellipse fill="#efb65b" cx="16" cy="22" rx="11" ry="3"/>';
$('#design').innerHTML=icon('build')+'Design';$('#design').onclick=openStudio;
const designer=document.createElement('section');
designer.id='designer';designer.hidden=true;designer.setAttribute('aria-label','Farm designer');
designer.innerHTML='<div id="studioGlass" aria-label="Farm layout"></div>'+
 '<div class="toolbar bar"><b>'+icon('build')+'Farm designer</b><button id="shiftYard">Pan</button><button id="eraseYard">Erase</button><button id="turnYard">Turn</button><button id="undoYard">Undo</button><button id="redoYard">Redo</button><button id="quitYard">Cancel</button><button class="primary" id="saveYard">Save</button></div>'+
 '<div id="yardZoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button aria-label="Show whole farm">'+icon('compass')+'</button></div>'+
 '<div class="tray"><div role="status" id="yardTip"></div><div class="bar tools"><div class="tabs"></div><div id="yardSwatches"></div></div></div>';
document.body.append(designer);
const glass=$('#studioGlass'),swatches=$('#yardSwatches');
let studio=null;
function hintYard(text,bad=false){
 const tip=$('#yardTip');tip.textContent=text;tip.classList.toggle('bad',bad)
}
function toolHint(){
 const {tool,turn}=studio;
 if(tool==='stable')return stableSite()?'Tap a blue square to move your stable.':'Tap a blue square. Save to build for 8 wood and 4 stone.';
 if(tool==='bee')return 'Each hive makes one jar overnight. Leave room beside it.';
 if(tool==='pan')return 'Drag the map to look around. Tap + to zoom.';
 if(tool==='erase')return 'Tap or drag to remove your own pieces.';
 if(sites[tool])return 'Drag the '+itemNames[tool].toLowerCase()+' or tap a blue square.';
 if(fenceTile(tool))return 'Drag a fence line. Tap Turn to change direction. '+(turn%2?'↕':'↔');
 if(pathTile(tool))return 'Drag to lay a path. Use Pan to move the map.';
 return 'Tap grass to place a '+itemNames[tool].toLowerCase()+'. Facing '+['south','east','north','west'][turn]+'.'
}
function selectTool(id){
 if(!studio)return;
 if(craftPieces.includes(id)&&!craft.made[id]){hintYard('Craft this at your workshop first.',true);return}
 if(id==='stable'&&!stableSite()&&!canMake(stableCost)){selectTool('pan');hintYard('Stable needs '+owned('wood')+'/8 wood and '+owned('rock')+'/4 stone. Gather more first.',true);return}
 const prize=awards.indexOf(id);
 if(prize>=0&&!farm.discoveries.includes(prize)){hintYard('Visit '+landmarks[prize].title+' to unlock this.',true);return}
 studio.tool=id;studio.turn=0;
 for(const button of designer.querySelectorAll('[data-piece]'))button.setAttribute('aria-pressed',button.dataset.piece===id);
 $('#shiftYard').setAttribute('aria-pressed',id==='pan');$('#eraseYard').setAttribute('aria-pressed',id==='erase');
 $('#turnYard').textContent=sites[id]?'Reset':'Turn';
 $('#turnYard').disabled=['pan','erase','stone','dirt','stable'].includes(id);
 hintYard(toolHint());outlineSite();fitSquares();studio.redraw=true
}
function yardCategory(name){
 for(const tab of designer.querySelectorAll('.tabs button'))tab.setAttribute('aria-pressed',tab.textContent===name);
 swatches.replaceChildren();
 for(const id of sections[name]){
  const label=itemNames[id],el=document.createElement('button');
  el.dataset.piece=id;el.innerHTML=icon(id)+label;el.onclick=()=>selectTool(id);
  if(awards.includes(id)&&!farm.discoveries.includes(awards.indexOf(id)))el.className='locked';
  if(craftPieces.includes(id))el.className='recipe '+(craft.made[id]?'ready':'locked');
  swatches.append(el)
 }
 swatches.scrollTop=swatches.scrollLeft=0;selectTool(sections[name][0])
}
for(const name of Object.keys(sections)){
 const el=document.createElement('button');el.textContent=name;el.onclick=()=>yardCategory(name);designer.querySelector('.tabs').append(el)
}
function studioFit(reset=false){
 const s=studio,wide=innerHeight<=520&&innerWidth>innerHeight;
 const tray=designer.querySelector('.tray').getBoundingClientRect();
 const t=designer.querySelector('.toolbar').getBoundingClientRect();
 const left=wide?t.x+47:0,right=wide?tray.x-5:innerWidth,top=t.bottom+6,bottom=wide?innerHeight-44:tray.y-7;
 s.px=(left+right)/2;s.py=(top+bottom)/2;
 s.fit=Math.min((right-left)/39,(bottom-top)/42);
 if(reset){s.zoom=1;s.x=-12.5;s.z=-2.55}
 s.rate=Math.max(1,s.fit*s.zoom)
}
function pointerSpot(e){
 const s=studio;
 return {x:s.x+(e.clientX-s.px)/s.rate,z:s.z+(e.clientY-s.py)/(s.rate*.929)}
}
// Show every legal centre for the chosen building. Its own position
// does not affect the test, so this only runs when the tool or draft changes.
function fitSquares(){
 const s=studio;
 if(s.spots){s.spots.removeFromParent();s.spots.geometry.dispose();s.spots.material.dispose();s.spots=null}
 if(!sites[s.tool]&&s.tool!=='stable')return;
 const coords=[];
 for(let x=-30;x<=5;x++)for(let z=-23;z<=18;z++){
  if(yardError(s.layout,{type:s.tool,x,z}))continue;
  for(const [u,v] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]])coords.push(x+.412*u,.092,z+.412*v)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 const spots=s.spots=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x179eed,transparent:true,opacity:.73,depthWrite:false}));
 s.guides.add(spots)
}
function outlineSite(){
 const {tool,layout,edge}=studio;
 edge.visible=!!sites[tool];if(!edge.visible)return;
 const f=buildingBox(tool,layout.sites[tool]);edge.scale.set(f.w*2+.54,f.d*2+.54,1);edge.position.set(f.x,.13,f.z-.82)
}
function paintStudio(){
 const s=studio;if(!s.redraw)return;s.redraw=false;studioFit();
 const cam=s.cam;
 cam.left=-s.px/s.rate;cam.right=(innerWidth-s.px)/s.rate;cam.top=s.py/s.rate;cam.bottom=-(innerHeight-s.py)/s.rate;
 cam.position.set(s.x,58,s.z+23.1);cam.lookAt(s.x,0,s.z);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 renderer.render(scene,cam)
}
function planYard(){
 const s=studio;
 positionBuildings(s.layout.sites,false);
 s.draft.clear();
 for(const it of s.layout.items)s.draft.add(yardPiece(it));
 outlineSite();s.redraw=true;$('#undoYard').disabled=!s.history.length;$('#redoYard').disabled=!s.redo.length
}
function remember(before){
 studio.redo.length=0;$('#redoYard').disabled=true;
 studio.history.push(before);if(studio.history.length>48)studio.history.shift();$('#undoYard').disabled=false
}
function openStudio(){
 if(chapter()<9)return growing.later();
 if(studio||doorMotion||requiredSleep||classic.active)return;
 closePanel();stopMoving();
 // Use an independent draft and orthographic camera. Indoors and the save stay intact.
 const s=studio={layout:layoutClone(farm.yard),history:[],redo:[],tool:'home',turn:0,redraw:true,
  cam:new T.OrthographicCamera(-20,20,20,-20,.01,121),draft:group(scene),guides:group(scene),
  hidden:[],weather:scene.fog.density,oldBackground:scene.background};
 const hide=o=>{if(o?.visible){s.hidden.push(o);o.visible=false}};
 for(const o of [room?.root,placedYard,stallRoot,horseRig?.root,horseRig?.shade,hiveBees,wildLayer,hero.root,dog.root,footShade,pawShade,targetRing,drops,ripples,sky,pollen,env.stars,butterfly,...smoke,...windows,...world.children.filter(o=>o.isPoints||o.isLineSegments)])hide(o);
 world.visible=true;scene.background=new T.Color(0x95ce74);scene.fog.density=0;
 clearSceneryFade();chips.clear();shadeAround(-12,0);
 selectSurface(null,exterior.blockers,true);showUpgrades();
 sun.intensity=2.54;ambient.intensity=2.13;sun.color.setHex(0xfff6cf);ambient.color.setHex(0xfffbec);surface.dusk.value=0;
 $('#hud').hidden=true;designer.hidden=false;
 const pts=[];
 for(let x=-30.5;x<=5.5;x++)pts.push(V(x,.037,-23.5),V(x,.037,18.5));
 for(let z=-23.5;z<=18.5;z++)pts.push(V(-30.5,.037,z),V(5.5,.037,z));
 const grid=new T.LineSegments(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xfffcdd}));
 grid.material.transparent=true;grid.material.opacity=.29;grid.material.depthWrite=false;s.guides.add(grid);
 const border=group(s.guides);
 for(const x of [-30.5,5.5])box(border,0xffc345,x,.09,-2.5,.136,.122,42.12);
 for(const z of [-23.5,18.5])box(border,0xffc345,-12.5,.09,z,36.12,.122,.136);
 bake(border,false);
 const edge=s.edge=group(s.guides);
 edge.rotation.x=-pi/2;
 const mark=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x57ffcb,opacity:.28,transparent:true,depthWrite:false}));
 edge.add(mark);
 // Draw corners over the roof so the selected building is clear at any zoom.
 const frame=new T.MeshBasicMaterial({color:0xfffaab,depthTest:false,depthWrite:false,transparent:true});
 for(const x of [-1,1])for(const y of [-1,1]){
  for(const [u,v] of [[.18,.037],[.037,.18]]){
   const band=new T.Mesh(new T.PlaneGeometry(u,v),frame);
   band.position.set(x*(.5-u*.5),y*(.5-v*.5),0);band.renderOrder=6;edge.add(band)
  }
 }
 yardCategory('Buildings');studioFit(true);planYard();$('#saveYard').focus({preventScroll:true})
}
function finishStudio(save){
 const s=studio;if(!s)return;
 let issue='Keep every doorway and your way out clear. Try Undo.';
 if(save&&!connectedYard(s.layout,msg=>issue=msg)){hintYard(issue,true);return}
 if(save){
  const oldYard=layoutClone(farm.yard);
  const building=!stableSite()&&stableSite(s.layout);
  if(building&&!canMake(stableCost)){hintYard('You need 8 wood and 4 stone.',true);return}
  const saved=estate.saveChange(()=>{
   if(building&&!paySupplies(stableCost))return false;
   farm.yard=layoutClone(s.layout);return true
  });
  if(!saved){hintYard(estate.retry(),true);return}
  if(!building)life.moved('yard',oldYard);
  installYard();gardenShade();
  if(!room&&!canWalk(pos.x,pos.z)){warp(farmX,5.65,pi,0);saveFarm()}
 }else positionBuildings(farm.yard.sites,false);
 s.guides.removeFromParent();s.draft.removeFromParent();
 s.guides.traverse(o=>{o.geometry?.dispose();if(o.material&&o.material!==solid)o.material.dispose()});
 for(const o of s.hidden)o.visible=true;
 studio=null;designer.hidden=true;$('#hud').hidden=false;
 world.visible=!room;scene.background=s.oldBackground;scene.fog.density=s.weather;
 areas.get('designer').map.dispose();areas.delete('designer');
 selectSurface(farm.room,blockers);view(.016);light();dirty=true;lastFrame=0;
 if(save)tell(canSave?'Farm design saved!':'Layout applied. Device saving is unavailable.','build')
}
$('#saveYard').onclick=()=>finishStudio(true);$('#quitYard').onclick=()=>finishStudio(false);
$('#eraseYard').onclick=()=>selectTool('erase');$('#shiftYard').onclick=()=>selectTool('pan');
$('#turnYard').onclick=()=>{
 const s=studio,key=s.tool;
 if(sites[key]){
  const at=initialSites[key],layout=s.layout;
  const issue=yardError(layout,{...at,type:key});
  if(issue){hintYard(issue,true);return}
  remember(layoutClone(layout));layout.sites[key]={...at};
  planYard();hintYard(buildNames[key]+' back in its original spot.');return
 }
 s.turn=(s.turn+1)%4;hintYard(toolHint())
};
$('#undoYard').onclick=()=>{
 if(!studio?.history.length||studio.stroke)return;
 studio.redo.push(studio.layout);
 studio.layout=studio.history.pop();planYard();fitSquares();hintYard('Undone. '+toolHint())
};
$('#redoYard').onclick=()=>{
 if(!studio?.redo.length||studio.stroke)return;
 studio.history.push(studio.layout);
 studio.layout=studio.redo.pop();planYard();fitSquares();hintYard('Redone. '+toolHint())
};
function zoomPlan(ratio){
 studio.zoom=clamp(studio.zoom*ratio,1,6);studio.redraw=true
}
$('#yardZoom').children[0].onclick=()=>zoomPlan(1.5);
$('#yardZoom').children[1].onclick=()=>zoomPlan(1/1.5);
$('#yardZoom').children[2].onclick=()=>{studioFit(true);studio.redraw=true};
glass.onwheel=e=>{e.preventDefault();zoomPlan(e.deltaY<0?1.2:1/1.2)};
function stampYard(x,z){
 const s=studio,type=s.tool,yard=s.layout,items=yard.items;
 const i=items.findIndex(it=>it.x===x&&it.z===z);
 if(type==='erase'){
  if(i===-1)return;
  if(items[i].type==='stable'){hintYard('Choose Stable in Buildings to move it.',true);return}
  items.splice(i,1);s.stroke.changed=true;hintYard('Piece removed.');return
 }
 const piece={x,z,type,rot:s.turn};
 if(type==='bee')piece.readyDay=farm.day+1;
 const error=yardError(yard,piece);
 if(error){
  if(s.stroke.dragBuilding&&s.stroke.changed){
   yard.sites[type]={...s.stroke.before.sites[type]};s.stroke.changed=false;planYard()
  }
  hintYard(error,true);return
 }
 if(type==='stable'){
  const old=stableSite(yard);
  if(old)items.splice(items.indexOf(old),1);
  items.push(piece);
  hintYard(stableSite()?'Stable moved. Save to keep it here.':'Save to build for 8 wood and 4 stone.')
 }else if(sites[type]){
  yard.sites[type]={x,z};
  hintYard(itemNames[type]+' moved. Save to keep your changes.')
 }else{
  if(i!==-1)items.splice(i,1);
  items.push(piece);hintYard(toolHint())
 }
 s.stroke.changed=true
}
glass.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 glass.setPointerCapture(e.pointerId);studioFit();
 const s=studio,p=pointerSpot(e);
 s.stroke={id:e.pointerId,px:e.clientX,py:e.clientY,startX:s.x,startZ:s.z,start:p,before:layoutClone(s.layout)};
 if(sites[s.tool]){
  const hit=Object.entries(s.layout.sites).find(([id,at])=>{
   const b=buildingBox(id,at);return Math.abs(p.x-b.x)<b.w&&Math.abs(p.z-b.z+1.2)<b.d+.8
  });
  if(hit){if(s.tool!==hit[0])selectTool(hit[0]);s.stroke.dragBuilding=true}
 }
};
function yardMove(e,up){
 const s=studio,a=s?.stroke;if(!a||a.id!==e.pointerId)return;
 const x=e.clientX-a.px,y=e.clientY-a.py;
 if(Math.hypot(x,y)>easyTap.slop(e,5))a.drag=true;
 const p=easyTap.assisted(e)&&!a.drag?a.start:pointerSpot(e);
 if(s.tool==='pan'||a.drag&&!a.dragBuilding&&(sites[s.tool]||s.tool==='stable'||sections.Decor.includes(s.tool))){
  s.x=clamp(a.startX-x/s.rate,-30,5);s.z=clamp(a.startZ-y/(s.rate*.929),-23,18);s.redraw=true;return
 }
 if(!a.drag&&!up)return;
 if(a.dragBuilding&&!a.drag){hintYard(toolHint());return}
 const at={x:Math.round(p.x),z:Math.round(p.z)};
 if(a.last&&at.x===a.last.x&&at.z===a.last.z)return;
 if(sites[s.tool]||s.tool==='stable'){
  stampYard(at.x,at.z)
 }else{
  const from=a.last||{x:Math.round(a.start.x),z:Math.round(a.start.z)};
  const dx=at.x-from.x,dz=at.z-from.z,n=Math.max(1,Math.abs(dx),Math.abs(dz));
  if(fenceTile(s.tool)&&a.drag){
   if(!a.axis)a.axis=Math.abs(p.x-a.start.x)>Math.abs(p.z-a.start.z)?'x':'z';
   s.turn=a.axis==='x'?0:1;
   if(a.axis==='x')at.z=from.z;else at.x=from.x
  }
  for(let j=a.last?1:0;j<=n;j++)stampYard(Math.round(mix(from.x,at.x,j/n)),Math.round(mix(from.z,at.z,j/n)))
 }
 a.last=at;
 if(a.changed)planYard()
}
glass.onpointermove=e=>yardMove(e,false);
glass.onpointerup=e=>{
 const a=studio?.stroke;if(!a||a.id!==e.pointerId)return;
 yardMove(e,true);
 if(a.changed)remember(a.before);
 studio.stroke=null
};
glass.onpointercancel=glass.onlostpointercapture=e=>{
 if(studio?.stroke?.id===e.pointerId){studio.layout=studio.stroke.before;studio.stroke=null;planYard()}
};
addEventListener('keydown',e=>{
 if(!studio)return;
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finishStudio(false)}
 else if(e.key.toLowerCase()==='z'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$(e.shiftKey?'#redoYard':'#undoYard').click()}
});

