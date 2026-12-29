'use strict';
let interiorEdit=null;
const furnishButton=document.createElement('button');
furnishButton.id='furnish';furnishButton.hidden=true;furnishButton.innerHTML=icon('sofa')+'Furnish';
furnishButton.onclick=()=>editCottage();$('#hud').append(furnishButton);
const roomEditor=document.createElement('section');
roomEditor.id='roomEditor';roomEditor.hidden=true;roomEditor.setAttribute('aria-label','Furnish the house');
roomEditor.innerHTML='<div id="roomGlass" aria-label="Furniture layout"></div>'+
 '<div class="roomTools"><strong>'+icon('sofa')+'Furnish</strong><button id="spinPiece">Turn</button><button id="packPiece">Put away</button><button id="undoRoom">Undo</button><button id="quitRoom">Cancel</button><button id="keepRoom">Save</button></div>'+
 '<div class="roomTray"><div id="roomHint" role="status"></div><div class="roomCard"><div id="roomTabs"></div><div id="roomChoices"></div></div></div>';
document.body.append(roomEditor);
const roomGlass=$('#roomGlass');
const copyRoom=d=>({...d,pieces:positionsCopy(d.pieces)});
function roomHint(msg,bad=false){
 const el=$('#roomHint');el.textContent=msg;el.classList.toggle('bad',bad)
}
function editCottage(type){
 if(room?.id!=='home'||interiorEdit||studio||doorMotion||requiredSleep||classic.active)return;
 closePanel();stopMoving();work=null;targetRing.visible=false;messageBox.classList.remove('show');
 const e=interiorEdit={draft:copyRoom(farm.cottage),selected:-1,history:[],cam:new T.OrthographicCamera(-7,7,7,-7,.1,65),
  redraw:true,layer:group(room.root),grid:group(room.root),hints:group(room.root),hidden:[],tab:'Furniture'};
 for(const o of [hero.root,dog.root,footShade,pawShade,room.interior.layer,room.interior.wall])if(o.visible){o.visible=false;e.hidden.push(o)}
 $('#hud').hidden=true;roomEditor.hidden=false;
 for(let x=-4.5;x<=4.5;x+=.5)for(let z=-3.5;z<=3.5;z+=.5)oval(e.grid,0xfff6da,x,.105,z,.048,.016,.048);
 bake(e.grid,false);
 const geo=new T.EdgesGeometry(new T.BoxGeometry(1,.014,1));
 e.border=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xfff1a2,depthTest:false,transparent:true}));
 e.border.renderOrder=21;room.root.add(e.border);
 e.tint=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xffba38,depthWrite:false,transparent:true,opacity:.55}));
 e.tint.rotation.x=-pi/2;room.root.add(e.tint);
 refreshLayout(true);
 roomHint('Drag a piece, or pick one and tap the floor.');
 if(type&&homePatterns().includes(type))choosePiece(type);
 paintInterior()
}
function refreshLayout(paint=false){
 const e=interiorEdit;
 e.ghost=null;showPieces(e.layer,e.draft);
 if(paint){
  if(e.finish)disposeFinish(e.finish);
  e.finish=roomFinishes(room.root,e.draft)
 }
 e.redraw=true;roomPalette();pieceControls()
}
function disposeFinish(layer){
 layer.children[0].geometry.dispose();layer.removeFromParent()
}
function placementHints(e,p){
 const type=e.pending||p?.type,rot=e.pending?e.turn:p?.rot;
 e.hints.clear();
 if(!type){e.grid.visible=true;return}
 e.grid.visible=false;
 if(!e.dots){
  const mat=new T.MeshBasicMaterial({color:0x8affd5,transparent:true,opacity:.93,depthWrite:false});
  e.dots=new T.InstancedMesh(new T.CircleGeometry(.084,10),mat,19*15);
  e.dots.frustumCulled=false
 }
 const m=new T.Matrix4().makeRotationX(-pi/2);
 let n=0;
 for(let x=-4.5;x<=4.5;x+=.5)for(let z=-3.5;z<=3.5;z+=.5){
  if(pieceProblem(e.draft,{x,z,rot,type},e.selected))continue;
  e.dots.setMatrixAt(n++,m.setPosition(x,.139,z))
 }
 e.dots.count=n;e.dots.instanceMatrix.needsUpdate=true;e.hints.add(e.dots)
}
function pieceControls(){
 const e=interiorEdit,p=e.draft.pieces[e.selected];
 $('#spinPiece').disabled=!p&&!e.pending;
 $('#undoRoom').disabled=!e.history.length;
 $('#packPiece').disabled=!p||p.type==='bed';
 placementHints(e,p);
 e.border.visible=e.tint.visible=!!p;
 if(p){
  const b=furnishingBox(p);
  e.tint.position.set(p.x,.146,p.z);e.tint.scale.set(b.w*2+.16,b.d*2+.16,1);
  e.border.position.copy(e.tint.position);e.border.scale.set(b.w*2+.16,1,b.d*2+.16)
 }
 for(const el of $('#roomChoices').children)el.setAttribute('aria-pressed',el.dataset.kind?el.dataset.kind===(e.pending||p?.type):el.dataset.finish===String(e.draft[e.tab==='Walls'?'wall':'floor']));
 e.redraw=true
}
function roomPalette(){
 const e=interiorEdit,choices=$('#roomChoices'),tabs=$('#roomTabs');
 const scroll=choices.scrollLeft;choices.replaceChildren();tabs.replaceChildren();
 for(const name of ['Furniture','Walls','Floors']){
  const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',e.tab===name);
  b.onclick=()=>{e.tab=name;e.pending=null;e.selected=-1;roomPalette();pieceControls();choices.scrollLeft=0;roomHint(name==='Furniture'?'Choose a piece or drag one in the room.':'Tap a colour to preview it.')};
  tabs.append(b)
 }
 if(e.tab==='Furniture'){
  const unlocked=homePatterns();
  for(const t of [...unlocked,...Object.keys(furnishings).filter(t=>!unlocked.includes(t))]){
   const b=document.createElement('button'),locked=!unlocked.includes(t);
   b.dataset.kind=t;b.innerHTML=icon(t)+'<span>'+furnishings[t][0]+'</span>';
   if(locked){b.className='locked';b.innerHTML+='<small>Workshop</small>'}
   b.onclick=()=>locked?roomHint('Craft at the workbench  ·  '+costLabel(indoorRecipes[t][1])):choosePiece(t);
   choices.append(b)
  }
 }else{
  const key=e.tab==='Walls'?'wall':'floor';
  (key==='wall'?wallLooks:floorLooks).forEach(([name,c],i)=>{
   const b=document.createElement('button');b.dataset.finish=i;
   b.innerHTML='<i style="background:#'+c.toString(16).padStart(6,'0')+'"></i>'+name;
   b.onclick=()=>{if(e.draft[key]===i)return;priorRoom();e.draft[key]=i;refreshLayout(true);roomHint(name+'  ·  Save to keep this look.')};
   choices.append(b)
  })
 }
 choices.scrollLeft=scroll
}
function choosePiece(type){
 const e=interiorEdit;
 if(e.pending===type){e.pending=null;pieceControls();roomHint('Choose a piece or drag one in the room.');return}
 const unique=['bed','dining','chest','matRug'].includes(type);
 e.selected=unique?e.draft.pieces.findIndex(p=>p.type===type):-1;
 e.pending=e.selected<0?type:null;e.turn=0;
 $('#roomChoices [data-kind="'+type+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'});
 roomHint(furnishings[type][0]+'  ·  Try a mint dot or drag to position.');pieceControls()
}
function paintInterior(){
 const e=interiorEdit;if(!e.redraw)return;
 const rect=roomGlass.getBoundingClientRect();
 const w=Math.max(1,rect.width),h=Math.max(1,rect.height);
 const size=Math.max(11.4/w,10.3/h),cam=e.cam;
 const left=-(rect.x+w/2)*size,top=(rect.y+h/2)*size;
 Object.assign(cam,{left,right:left+innerWidth*size,top,bottom:top-innerHeight*size});
 cam.position.set(0,20,10.9);cam.lookAt(0,0,-.83);
 cam.updateProjectionMatrix();cam.updateMatrixWorld();renderer.render(scene,cam);
 e.redraw=false
}
function priorRoom(){
 const e=interiorEdit;e.history.push(copyRoom(e.draft));if(e.history.length>42)e.history.shift()
}
function pieceProblem(draft,item,index){
 const b=furnishingBox(item);
 if(Math.abs(b.x)+b.w>4.97||b.z-b.d< -3.91||b.z+b.d>4.06)return 'Keep the whole piece inside the walls.';
 const overlap=o=>Math.abs(o.x-b.x)<o.w+b.w+.025&&Math.abs(o.z-b.z)<o.d+b.d+.025;
 if(room.interior.fixed.some(overlap))return 'Leave space around fixed furniture and the stove.';
 if(overlap({x:0,z:3.78,w:1,d:.73}))return 'Keep the doormat clear.';
 if(!isMat(item.type)&&overlap({x:0,z:-2.98,w:1.1,d:.754}))return 'Leave the fireplace clear.';
 if(!isMat(item.type)&&overlap({x:0,z:2.88,w:.59,d:.91}))return 'Leave space to come inside.';
 if(draft.pieces.some((o,i)=>i!==index&&isMat(o.type)===isMat(item.type)&&overlap(furnishingBox(o))))return 'There’s already something there.';
 if(index<0&&draft.pieces.length>=40)return 'Put a piece away first.';
 return ''
}
function putPiece(item){
 const e=interiorEdit,i=e.selected,issue=pieceProblem(e.draft,item,i);
 if(issue){roomHint(issue,true);refreshLayout();return}
 const draft=copyRoom(e.draft);
 if(i<0)draft.pieces.push(item);else draft.pieces[i]=item;
 const {error}=indoorAccess(room.interior,draft);
 if(error){roomHint(error,true);refreshLayout();return}
 priorRoom();e.draft=draft;e.pending=null;
 if(i<0)e.selected=draft.pieces.length-1;
 refreshLayout();roomHint(furnishings[item.type][0]+'  ·  Drag to move or tap Turn.')
}
function roomPointer(event){
 const r=new T.Raycaster();r.setFromCamera({x:event.clientX/innerWidth*2-1,y:1-event.clientY/innerHeight*2},interiorEdit.cam);
 return {point:r.ray.intersectPlane(new T.Plane(up,-.062),V()),ray:r}
}
const snapRoom=n=>Math.round(n*4)/4;
roomGlass.onpointerdown=event=>{
 if(!event.isPrimary||event.button!==0)return;
 const e=interiorEdit;if(e.redraw)paintInterior();
 const {point,ray}=roomPointer(event);
 roomGlass.setPointerCapture(event.pointerId);
 let hit=ray.intersectObjects(e.layer.children,true)[0]?.object.userData.piece;
 // A rug under a selected chair or table is also a valid destination.
 if(!e.pending&&hit!==undefined){
  if(e.selected>=0&&e.selected!==hit&&isMat(e.draft.pieces[hit].type)&&!isMat(e.draft.pieces[e.selected].type))hit=undefined;
  else{
   e.selected=hit;
   if(e.tab!=='Furniture'){e.tab='Furniture';roomPalette()}
   roomHint(furnishings[e.draft.pieces[hit].type][0]+'  ·  Drag or tap the floor.');pieceControls()
  }
 }
 e.drag={id:event.pointerId,point,hit:e.pending?undefined:hit,x:event.clientX,y:event.clientY}
};
function dragPosition(ev){
 const e=interiorEdit,p=e.draft.pieces[e.selected],a=e.drag,pt=roomPointer(ev).point;
 if(a.hit!==undefined){pt.x+=p.x-a.point.x;pt.z+=p.z-a.point.z}
 return {type:e.pending||p.type,x:snapRoom(pt.x),z:snapRoom(pt.z),rot:e.pending?e.turn:p.rot}
}
roomGlass.onpointermove=ev=>{
 const e=interiorEdit,a=e?.drag;
 if(!a||a.id!==ev.pointerId||(!e.pending&&e.selected<0)||!a.moved&&Math.hypot(ev.clientX-a.x,ev.clientY-a.y)<easyTap.slop(ev,6))return;
 const p=dragPosition(ev);a.moved=true;
 let model=e.layer.children[e.selected];
 if(e.pending){
  if(!e.ghost){e.ghost=furnitureModel(e.pending);e.layer.add(e.ghost)}
  model=e.ghost;model.rotation.y=e.turn*pi/2;
  const b=furnishingBox(p);
  e.tint.scale.set(b.w*2+.16,b.d*2+.16,1);
  e.border.scale.set(b.w*2+.16,1,b.d*2+.16);e.border.visible=e.tint.visible=true
 }
 model.position.set(p.x,.24,p.z);
 e.tint.position.set(p.x,.146,p.z);e.border.position.copy(e.tint.position);
 e.tint.material.color.setHex(pieceProblem(e.draft,p,e.selected)?0xff4a44:0x5ad891);e.redraw=true
};
roomGlass.onpointerup=ev=>{
 const e=interiorEdit,a=e?.drag;if(a?.id!==ev.pointerId)return;
 if((e.pending||e.selected>=0)&&(a.hit===undefined||a.moved)){
  const tap=easyTap.assisted(ev)&&!a.moved;
  putPiece(dragPosition(tap?{clientX:a.x,clientY:a.y}:ev))
 }
 else if(e.selected<0)roomHint('Pick furniture below, then tap the floor.');
 e.drag=null;e.tint.material.color.setHex(0xffba38)
};
roomGlass.onlostpointercapture=roomGlass.onpointercancel=ev=>{
 const e=interiorEdit;if(e?.drag?.id!==ev.pointerId)return;
 e.drag=null;refreshLayout()
};
$('#spinPiece').onclick=()=>{
 const e=interiorEdit,p=e.draft.pieces[e.selected];
 if(e.pending){e.turn=(e.turn+1)%4;pieceControls();roomHint('Facing '+['down','right','up','left'][e.turn]+'  ·  Tap to place.')}
 else if(p)putPiece({...p,rot:(p.rot+1)%4})
};
$('#packPiece').onclick=()=>{
 const e=interiorEdit,p=e.draft.pieces[e.selected];
 if(!p||p.type==='bed')return;
 priorRoom();e.draft.pieces.splice(e.selected,1);e.selected=-1;refreshLayout();
 roomHint(p.type==='chest'?'Food stays safe. Place the chest to use it again.':'Put away. You can place it again anytime.')
};
$('#undoRoom').onclick=()=>{
 const e=interiorEdit;if(!e.history.length)return;
 e.draft=e.history.pop();e.selected=-1;e.pending=null;refreshLayout(true);roomHint('Last change undone.')
};
function finishCottage(save){
 const e=interiorEdit;if(!e)return;
 const data=room.interior;
 if(save){
  const {error}=indoorAccess(data,e.draft);
  if(error){roomHint(error,true);return}
  if(e.pending){roomHint('Tap the floor to place it or tap its button again to put it away.',true);return}
  const oldRoom=copyRoom(farm.cottage);
  if(!estate.saveChange(()=>{farm.cottage=e.draft;return true})){roomHint(estate.retry(),true);return}
  life.moved('cottage',oldRoom);
  disposeFinish(data.wall);data.wall=e.finish;
  installPieces(data,e.draft);porchClub.redraw('home');$('#markers').replaceChildren();
  for(let s of places)s.pin=null;
  areas.get('home')?.map.dispose();areas.delete('home');selectSurface('home',blockers);
  warp(0,2.348,pi,0);saveFarm()
 }else disposeFinish(e.finish);
 for(const o of e.hidden)o.visible=true;
 e.hints.removeFromParent();if(e.dots){e.dots.dispose();e.dots.geometry.dispose();e.dots.material.dispose()}
 e.layer.removeFromParent();e.grid.removeFromParent();e.grid.children[0].geometry.dispose();
 for(const o of [e.border,e.tint]){o.removeFromParent();o.geometry.dispose();o.material.dispose()}
 interiorEdit=null;roomEditor.hidden=true;$('#hud').hidden=false;
 lastFrame=0;view(.016);dirty=true;
 if(save)tell(canSave?'Room saved!':'Room updated. Saving unavailable.','sofa')
}
$('#keepRoom').onclick=()=>finishCottage(true);$('#quitRoom').onclick=()=>finishCottage(false);
addEventListener('keydown',ev=>{if(interiorEdit&&ev.key==='Escape'){ev.preventDefault();finishCottage(false)}});
