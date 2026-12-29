'use strict';
// Small walkable clearings share the farmer, renderer and controls. A clearing
// owns only its baked scenery. Shared primitives, outfits and shadows stay live.
const fieldTrip=(()=>{
 const el=wardrobeElement;
 let current,tracker;
 const valid=a=>a&&a===current&&a.pad.isConnected&&panel.open&&a.day===farm.day&&!play.paused;
 function release(){
  if(!current)return;
  const a=current;current=null;
  for(const mesh of a.baked)mesh.dispose();
  a.dispose?.();
  dirty=true
 }
 const dist2=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
 function ground(a,x,z){
  return {x:clamp(x,-a.width,a.width),z:clamp(z,-a.depth,a.depth)}
 }
 function launch({title,art,back,build,setup,start=[0,5],width=6,depth=6,ice=false}){
  if(!panel.open||requiredSleep||play.paused||classic.active||valleyWorks.active||studio||interiorEdit)return;
  release();
  const w=valleyWorks.world(ice),farmer=valleyWorks.person();
  w.scene.add(farmer.root);farmer.root.rotation.y=pi;
  dialog(title,art,'brushing ridgeVisit ftVisit');simpleUI.returnTo(back);
  const pad=el(content,'brushPad ridgePad');pad.tabIndex=0;
  pad.setAttribute('role','group');pad.setAttribute('aria-label','Drag to walk or use the arrow keys. Tap a nearby object to use it.');
  const aim=el(pad,'ridgeAim','','button');
  const bar=el(content,'ridgeBar'),live=el(bar,'ridgeLive');live.setAttribute('role','status');
  const label=el(live,'','', 'strong'),hint=el(live,'','','span'),action=el(bar,'ridgeAct','','button');
  const a=current={...w,farmer,width,depth,pad,aim,label,hint,action,back,keys:new Set(),day:farm.day,
   p:V(start[0],0,start[1]),shadow:contact(w.scene,0,0,1.38,1.22,.048),time:0,draw:1,baked:[],items:[],pixel:V(),camera:V(start[0],0,start[1]),fx:-8};
  a.pack=g=>{
   if(!g.children.length)return g;
   bake(g,false);if(g.children.length)a.baked.push(g.children[0].geometry);return g
  };
  a.object=(x,z,fn,y=0)=>{
   const m=group(a.scene,x,y,z);
   fn(m);return a.pack(m)
  };
  a.point=(x,z,how,use,data={})=>{
   const pt={x,z,how,use,...data};a.items.push(pt);return pt
  };
  a.mark=ring(a.scene,0xffe663,0,.074,0,.82,.061);a.mark.rotation.x=-pi/2;
  a.burst=Array.from({length:12},(_,i)=>gem(a.scene,[0xfff6cd,0xffb621,0xff824e][i%3],0,0,0,.136,.23,.125));
  a.praise=msg=>{a.fx=a.time;a.message=msg;refresh(a)};
  a.save=(act,then)=>{
   if(!valid(a))return;
   if(estate.saveChange(act))then();
   else{a.message=canSave?'Try another spot.':estate.retry();refresh(a)}
  };
  a.finish=(text,fn=back,label='Continue')=>{
   a.finishLabel=label;
   a.to=null;a.items.length=0;a.won=fn;a.praise(text)
  };
  a.target=()=>a.items.find(it=>it.ready?.()!==false);
  a.go=it=>go(a,it);a.refresh=()=>refresh(a);
  a.dog=()=>{
   const dog=farmDogs.partnerRig()||(tracker??=puppy());farmDogs.wear(dog);
   a.scene.add(dog.root);dog.root.position.set(a.p.x-.83,0,a.p.z-.7);
   const shade=contact(a.scene,0,0,1.39,1.13,.044);
   a.puppy={dog,shade};
   return a.puppy
  };
  build?.(a);setup(a);
  if(a.riding)pad.setAttribute('aria-label','Steer with the arrow keys or choose a riding target.');
  controls(a);refresh(a);render(a,0,0);action.focus({preventScroll:true})
 }
 function go(a,it){
  if(!valid(a)||!it||a.won)return;
  a.message='';a.keys.clear();a.beforeWalk?.(it);
  // On foot a clue can point out a target, never move the farmer.
  if(!a.riding){
   a.to=null;a.waypoint=it;
   a.message=a.look?'Use the stick to walk closer.':'Drag to walk closer. Then tap.';
   return refresh(a)
  }
  const p=it.approach||{x:it.x-1.17,z:it.z+(it.z>a.depth-1?-.75:.75)};
  const goal={...ground(a,p.x,p.z),item:it};
  a.to=a.routeTo?a.routeTo(goal):goal;refresh(a)
 }
 function near(a){
  const p=a.p;
  if(a.focusOnly){const it=a.target();return it&&dist2(p,it)<(it.radius||1.72)?it:null}
  let best=null,d=1e4;
  for(const it of a.items){
   if(it.ready?.()===false)continue;
   const r=dist2(p,it);
   if(r<d&&r<(it.radius||1.72)){best=it;d=r}
  }
  return best
 }
 function refresh(a){
  if(!valid(a))return;
  if(a.waypoint&&(!a.items.includes(a.waypoint)||a.waypoint.ready?.()===false))a.waypoint=null;
  const at=near(a),t=at||a.waypoint||a.target();
  a.focus=t;
  const close=!!at&&!a.to;
  const say=(n,v)=>{if(n.textContent!==v)n.textContent=v};
  const what=t&&(typeof t.how==='function'?t.how():t.how);
  say(a.label,a.labelText?.()||'Look around');
  say(a.hint,a.message||(a.to?(a.walkWord?'On the way':'Follow the trail'):close?(typeof t.hint==='function'?t.hint():t.hint)||'You found it!':a.clue?.()||(a.riding?'Follow the star':'Drag to walk')));
  say(a.action,a.won?a.finishLabel:a.to?(a.enRoute?.()||'Stop'):close?what:t?a.riding?(a.walkWord||'Ride to')+' '+(t.name||'clue'):'Move closer':'Look around');
  a.aim.hidden=!t||!!a.to||!!a.won||!!a.locked||!!t?.noStar;
  if(t){
   a.aim.classList.toggle('ready',close);a.aim.setAttribute('aria-label',a.action.textContent);
   a.mark.position.set(t.x,.074,t.z)
  }
  a.mark.visible=!!t&&!t.noStar&&!a.won;
  a.close=close
 }
 function use(a){
  if(!valid(a)||a.locked)return;
  if(a.won)return a.won();
  if(a.to){if(a.queue?.())return;a.manual?.();a.to=null;return refresh(a)}
  a.keys.clear();a.message='';
  const it=near(a);
  if(it){a.waypoint=null;it.use();if(valid(a))refresh(a)}
  else a.go(a.waypoint||a.target())
 }
 function controls(a){
  const {pad,cam}=a;
  a.aim.onclick=a.action.onclick=()=>use(a);
  pad.onpointerdown=e=>{
   if(!valid(a)||a.locked||e.target!==pad||e.button!==0||!e.isPrimary||a.won)return;
   a.manual?.();a.to=null;a.message='';a.keys.clear();pad.focus({preventScroll:true});pad.setPointerCapture(e.pointerId);
   a.drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dz:0};refresh(a)
  };
  pad.onpointermove=e=>{
   const t=a.drag;if(t?.id!==e.pointerId)return;
   t.dx=e.clientX-t.x;t.dz=e.clientY-t.y;t.moved||=Math.hypot(t.dx,t.dz)>10;
   if(t.moved&&a.look)a.look(t.dx,t.dz)
  };
  pad.onlostpointercapture=pad.onpointercancel=e=>{if(e.pointerId===a.drag?.id)a.drag=null};
  pad.onpointerup=e=>{
   if(!valid(a)||e.pointerId!==a.drag?.id)return;
   const d=a.drag;a.drag=null;
   if(d.moved)return;
   if(a.tap){a.tap();return}
   const pixel=a.pixel;
   let pick=a.pick?.(e.clientX,e.clientY),miss=pick?0:45;
   for(const it of a.items)if((!it.noStar||it.clickable)&&it.ready?.()!==false){
    pixel.set(it.x,it.height||.75,it.z).project(cam);
    const delta=Math.hypot(e.clientX-(1+pixel.x)*innerWidth/2,e.clientY-(1-pixel.y)*innerHeight/2);
    if(pixel.z<1&&delta<miss){pick=it;miss=delta}
   }
   if(pick){
    if(near(a)===pick)use(a);else go(a,pick);
    return
   }
   if(!a.riding)return;
   const ray=new T.Raycaster();ray.setFromCamera({x:e.clientX*2/innerWidth-1,y:1-e.clientY*2/innerHeight},cam);
   if(ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),pixel)){
    a.resetStick?.();const goal=ground(a,pixel.x,pixel.z);a.to=a.routeTo?a.routeTo(goal):goal;refresh(a)
   }
  }
 }
 addEventListener('keydown',e=>{
  const a=current;if(!valid(a)||a.locked||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(a.shortcut?.(k,e)){e.preventDefault();return}
  if(['w','a','s','d','arrowup','arrowleft','arrowright','arrowdown'].includes(k)){
   e.preventDefault();a.manual?.();a.keys.add(k);a.to=null;a.message='';refresh(a)
  }else if((k==='e'||(k==='enter'||k===' ')&&e.target===a.pad)&&!e.repeat){e.preventDefault();use(a)}
 });
 addEventListener('keyup',e=>current?.keys.delete(e.key.toLowerCase()));
 addEventListener('blur',()=>{if(current){current.keys.clear();current.to=null;current.drag=null;current.resetStick?.();refresh(current)}});
 function move(a,dt){
  const {to,p,drag,keys:k}=a;
  let dx=0,dz=0;
  if(a.won||a.locked)return 0;
  if(k.size){
   const down=(x,y)=>+(k.has(x)||k.has(y));
   dx=down('d','arrowright')-down('a','arrowleft');dz=down('s','arrowdown')-down('w','arrowup')
  }else if(a.steer){dx=a.steer[0];dz=a.steer[1]}
  else if(drag?.moved&&!a.look){dx=drag.dx;dz=drag.dz}
  else if(to&&a.riding){dx=to.x-p.x;dz=to.z-p.z}
  const n=Math.hypot(dx,dz),speed=(a.speed||4.5)*(a.steer?Math.min(1,n):1),step=Math.min(n,dt*speed);
  if(!to&&a.orbit){
   const angle=Math.atan2(dx,dz)+a.orbit;
   dx=Math.sin(angle)*n;dz=Math.cos(angle)*n
  }
  if(n>0){
   const g=ground(a,p.x+dx*step/n,p.z+dz*step/n);
   if(!a.blocked?.(g)){p.x=g.x;p.z=g.z}
   else{a.to=null;a.message='Try another path.'}
   a.farmer.root.rotation.y=nearAngle(a.farmer.root.rotation.y,Math.atan2(dx,dz),quietMotion.matches?1:1-Math.exp(-dt*21))
  }
  if(to&&a.to===to&&n<=step+.001){
   if(to.next){a.to=to.next;return speed}
   if(to.item)a.farmer.root.rotation.y=Math.atan2(to.item.x-p.x,to.item.z-p.z);
   a.to=null;refresh(a)
  }
  else if(n&&(!to||!a.to))refresh(a);
  return n?speed:0
 }
 function follow(a,dt,t){
  const {dog,shade,target}=a.puppy,p=dog.root.position,to=target||{x:a.p.x-.95,z:a.p.z+.4};
  const d=dist2(p,to),s=Math.min(d,dt*5.6);
  if(d>.08){
   dog.root.rotation.y=Math.atan2(to.x-p.x,to.z-p.z);
   p.x+=(to.x-p.x)*s/d;p.z+=(to.z-p.z)*s/d
  }
  dog.animate(t,d>.08?4:0,d<=.15);
  shade.position.set(p.x,.045,p.z)
 }
 function render(a,dt,speed){
  const {p,cam,farmer,aim}=a,still=quietMotion.matches,t=still?0:a.time;
  farmer.root.position.copy(p);
  const pose=a.mountPose?.(t,dt,speed);
  farmer.animate(dt,t,still||a.riding?0:speed,!a.riding&&speed>4,pose||{wave:still?0:clamp(1-a.time+a.fx,0,1)});
  a.shadow.position.set(p.x,.052,p.z);
  if(a.puppy)follow(a,dt,t);
  a.animate?.(t,dt,speed);
  const c=a.camera,portrait=innerWidth/innerHeight<.9;
  const focus=a.close&&!a.won?a.focus:null;
  const centre=a.pixel.copy(p);
  if(focus)centre.x+=.48*(focus.x-p.x);
  c.lerp(centre,still?1:1-Math.exp(-dt*13));
  cam.aspect=innerWidth/innerHeight;cam.fov=portrait?58:47;
  cam.position.set(c.x,a.view?.up??(portrait?7.18:6.2),c.z+(a.view?.away??(portrait?7.32:6.86)));
  if(a.placeCamera)a.placeCamera(cam,c,portrait);
  else cam.lookAt(c.x,a.view?.look??.86,c.z-.88);
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  a.afterCamera?.(cam);
  if(!aim.hidden&&a.focus){
   const it=a.focus,pix=a.pixel.set(it.x,it.badgeHeight??(it.height||1.35),it.z).project(cam),box=a.pad.getBoundingClientRect();
   const x=(1+pix.x)*innerWidth/2-box.left,y=(1-pix.y)*innerHeight/2-box.top;
   const tx=clamp(x+42*(it.badgeSide||1),25,box.width-25),ty=clamp(y-14,25,box.height-25);
   aim.style.transform='translate('+Math.round(tx-24)+'px,'+Math.round(ty-24)+'px)';
   const s=a.close?'✓':Math.hypot(x-tx,y-ty)<54?'★':['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(Math.atan2(y-ty,x-tx)*4/pi)+8)%8];
   if(s!==aim.textContent)aim.textContent=s
  }
  a.burst.forEach((o,i)=>{
   const f=a.time-a.fx;o.visible=!still&&f<1;
   if(o.visible){
    o.position.set(p.x+Math.sin(i*2.4)*f*2,1+f*(3+i%3)-5*f*f,p.z+Math.cos(i*2.4)*f);
    o.rotation.z=t*4+i;o.scale.setScalar(.16*(1-f))
   }
  });
  valleyWorks.draw(a.scene,cam)
 }
 function tick(dt){
  const a=current;if(!a)return false;
  if(!a.pad.isConnected||!panel.open){release();return false}
  if(!valid(a)){release();return false}
  a.draw+=dt;a.time+=dt;
  const speed=move(a,dt);a.step?.(dt,speed);
  if(!valid(a))return true;
  if(speed)a.lastMove=a.time;
  const idle=!(speed||a.busy||a.time-(a.lastMove||0)<1.2||a.time-a.fx<1.2);
  const fps=idle?(quietMotion.matches?2:horizon.h.quality===0?8:15):horizon.h.quality===0?24:30;
  if(a.draw>=1/fps||innerWidth!==a.w||innerHeight!==a.h){
   a.w=innerWidth;a.h=innerHeight;
   render(a,Math.min(a.draw,.15),speed);a.draw=0
  }
  return true
 }
 return {launch,tick}
})();
