'use strict';
// Touch and reading aids are per farm and independent of the difficulty preset.
const helpingHands=(()=>{
 const p=play.prefs,hud=$('#hud'),sys=$('#system'),title=$('#title');
 const keys=['stick','action','jump','run'],labels=['Move','Use','Jump','Run'];
 const el=(root,tag,cls,txt='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=txt;root.append(n);return n};
 function button(root,txt,fn,pressed){
  const b=el(root,'button','',txt);b.type='button';b.onclick=fn;
  if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));
  return b
 }
 const active=()=>!!p.kids,smart=()=>p.autoView??(active()||simpleUI.on),speech=()=>p.readPage??active();
 const pace=()=>[.72,1,1.18].includes(p.walkPace)?p.walkPace:active()?.72:1;
 let heldUntil=-1,clearAt=0,raised=0;
 function manualView(){heldUntil=clock+6}
 // The first three beds are a single tap target area. Keep the whole row in
 // view while changing tools, even when the nearest bed changes.
 function firstRow(s){
  return s?.kind==='plot'&&s.index<3&&openBeds()===3&&smart()&&
   clock>=heldUntil&&!riding&&!greenroads.driving&&dist(pos,plots[1])<3.05
 }
 // Keep camera changes gentle. Let the player override them with a drag or pinch.
 function view(target,dt=.016){
  if(!smart()||clock<heldUntil||greenroads.driving||riding||lift||doorMotion)return;
  const tending=destination?gardenFocus>.5:moveSpeed<.24||gardenFocus>.5&&(panel.open||work);
  if(tending&&firstRow(destination||work?.s||target))return [.59,clamp(3.79/camera.aspect,6.15,11),true];
  if(touches.size||quietMotion.matches)return;
  if(work&&['water','plant','harvest','pet','feed'].includes(work.type))return [.55,5.45];
  if(work)return;
  // Hold through a gap between two crowns. Otherwise lifting the camera
  // clears the obstruction and immediately sends it back into the leaves.
  // Test the unassisted angle so a stationary camera cannot get stuck
  // in a loop of lifting over a tree then falling back into it.
  const span=zoom*Math.cos(pitch),dx=span*Math.sin(yaw),dz=span*Math.cos(yaw);
  const dy=1.196+zoom*Math.sin(pitch);
  if(occluders.some(o=>!o.sign&&coverAmount(o,dx,dy,dz)>.24)){
   clearAt=clock+1.15;raised=Math.max(raised,.77)
  }
  if(clock<clearAt)return [Math.max(raised,pitch),Math.min(zoom,6.5)];
  if(raised>0){
   raised=Math.max(0,raised-dt*.51);
   if(raised>pitch)return [raised,Math.min(zoom,6.5)];
   raised=0
  }
  if(moveSpeed<.24&&target){
   if(target.livestock||['hen','cow','sheep','friend','host'].includes(target.kind))return [.39,5.65];
   if(target.kind==='plot')return [.57,6.12];
   if(doors[target.kind]||target.kind==='tree'||target.mat==='wood')return [Math.max(.54,pitch),Math.min(zoom,6.45)]
  }
 }
 // A note reader uses only voices installed on the device. Large type still
 // works where speech is unavailable or the device has no matching voice.
 let utter=null,resetVoice=null;
 function stopVoice(){
  if(!utter)return;
  utter=null;resetVoice?.();resetVoice=null;
  try{window.speechSynthesis.cancel()}catch{}
 }
 // Short phrases fit a phone in either orientation. Display the same
 // words that the local voice receives so its word positions line up.
 function phrases(text){
  const chunks=[];
  const material=text.replace(/→/g,' then ').replace(/✓/g,' done ').replace(/★+/g,s=>' '+s.length+(s.length===1?' star ':' stars '))
   .replace(/(\d)\s*\/\s*(\d)/g,'$1 of $2').replace(/ *· */g,', ').replace(/♥/g,' hearts ');
  for(const part of material.split(/\n+|(?<=[.!?])\s+/)){
   let line='';
   for(const w of part.trim().split(/\s+/)){
    if(!w)continue;
    if(line&&line.length+w.length>=72){chunks.push(line);line=''}
    line+=(line?' ':'')+w
   }
   if(!line)continue;
   const last=chunks.at(-1);
   if(last&&last.length+line.length<74&&last.split('\n').length<4)chunks[chunks.length-1]+='\n'+line;
   else chunks.push(line)
  }
  return chunks
 }
 function reader(){
  if(!panel.open||!speech())return;
  const chunks=phrases(title.innerText+'\n'+content.innerText);
  if(!chunks.length)return;
  releaseControls();stopVoice();
  const page=play.sheet('Read together',play.resume);
  page.classList.add('listenPage');
  const article=el(page,'div','listenStory'),controls=el(page,'div','listenControls');
  const progress=el(article,'strong','sysLead'),copy=el(article,'p','listenCopy');
  copy.tabIndex=0;
  const row=el(controls,'div','sysRow');
  let i=0,all=false,slow=false;
  const prev=button(row,'Previous',()=>step(-1)),next=button(row,'Next',()=>step(1));
  const speak=button(controls,'Listen',()=>utter?silence():read());speak.className='goGreen';
  const more=el(controls,'div','sysRow');
  const through=button(more,'Read to end',()=>{
   all=!all;through.setAttribute('aria-pressed',String(all));
   if(all&&!utter)read()
  },false);
  const pace=button(more,'Slower',()=>{
   slow=!slow;pace.setAttribute('aria-pressed',String(slow));
   if(utter){silence();read()}
  },false);
  const help=el(controls,'p','listenHelp');help.setAttribute('role','status');
  const close=button(controls,'Back to game',play.resume);close.classList.add('listenBack');
  const visible=()=>sys.open&&page.isConnected&&!document.hidden;
  function plain(){if(copy.childElementCount)copy.textContent=chunks[i]}
  function silence(){stopVoice();plain();speak.textContent='Listen'}
  function step(d,auto=false){
   const reading=auto||!!utter;
   silence();i=clamp(i+d,0,chunks.length-1);progress.textContent='Part '+(i+1)+' of '+chunks.length;
   copy.textContent=chunks[i];copy.scrollTop=0;prev.disabled=!i;next.disabled=i===chunks.length-1;help.textContent='';
   sys.scrollTop=0;
   if(reading&&visible())read()
  }
  function mark(u,e){
   if(utter!==u||!visible()||e.name&&e.name!=='word')return;
   const text=chunks[i],at=e.charIndex;
   if(!Number.isInteger(at)||at<0||at>=text.length)return;
   const word=text.slice(at).match(/^\S+/)?.[0];
   if(!word)return;
   const span=document.createElement('mark');span.textContent=word;
   copy.replaceChildren(text.slice(0,at),span,text.slice(at+word.length));
   const r=span.getBoundingClientRect(),c=copy.getBoundingClientRect();
   if(r.bottom>c.bottom-5||r.top<c.top+5)copy.scrollTop+=r.top-c.top-12
  }
  function read(){
   if(!visible())return;
   const fallback=()=>{
    silence();all=false;through.setAttribute('aria-pressed','false');
    help.textContent='No local English voice ready. Read here or try Listen again.'
   };
   try{
    const synth=window.speechSynthesis;
    const voices=synth?.getVoices().filter(v=>v.localService&&/^en(-|_|$)/i.test(v.lang))||[];
    const voice=voices.find(v=>v.default)||voices[0];
    if(!voice)return fallback();
    const u=new SpeechSynthesisUtterance(chunks[i]);
    u.voice=voice;u.lang=voice.lang;u.rate=slow?.67:.86;utter=u;
    resetVoice=()=>{plain();speak.textContent='Listen'};
    u.onboundary=e=>mark(u,e);
    u.onend=()=>{
     if(utter!==u)return;
     utter=null;resetVoice=null;plain();speak.textContent='Listen again';
     if(all&&i<chunks.length-1&&visible())step(1,true)
    };
    u.onerror=()=>{if(utter===u)fallback()};
    speak.textContent='Stop reading';help.textContent='';synth.speak(u)
   }catch{fallback()}
  }
  step(0);read()
 }
 function readerTitle(){
  title.classList.toggle('readTitle',speech());
  if(speech()){
   title.setAttribute('role','button');title.tabIndex=0;
   title.setAttribute('aria-description','Read the page in large type or listen');
   title.onclick=reader;
   title.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();reader()}}
  }else{
   for(const k of ['role','tabindex','aria-description'])title.removeAttribute(k);
   title.onclick=title.onkeydown=null
  }
 }
 sys.addEventListener('close',stopVoice);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()});
 // Positions are saved relative to the usable HUD. Different screens never
 // share absolute screen pixels. A too-small device falls back to safe corners.
 const orient=()=>innerWidth>innerHeight?'wide':'tall';
 function geometry(size){
  const rect=hud.getBoundingClientRect();
  const w=rect.width||innerWidth,h=rect.height||innerHeight;
  const tiny=w<385||h<410,phone=w<685||h<540;
  const tool=tiny?50:phone?55:64,act=tiny?88:phone?100:121;
  const pad=Math.min([tiny?94:104,tiny?106:phone?122:146,tiny?124:phone?143:174][size]||106,w-tool-act-46,h-168);
  const dims=[Math.max(80,pad),act,tool,tool];
  return {w,h,rect,dims,top:Math.min(Math.max(157,h*.37),h-Math.max(pad,act,2*tool+12)-15)}
 }
 function defaults(g){
  const {w,h,dims:[m,a,j]}=g;
  return [[14+m/2,h-14-m/2],[w-14-a/2,h-14-a/2],[w-26-a-j/2,h-14-j/2],[w-26-a-j/2,h-24-j*1.5]]
 }
 function limit(g,i,x,y){
  const half=g.dims[i]/2;
  return [clamp(x,half+8,g.w-half-8),clamp(y,half+g.top,g.h-half-9)]
 }
 function overlap(g,spots){
  return spots.some(([x,y],i)=>spots.some(([u,v],j)=>i<j&&Math.max(Math.abs(x-u),Math.abs(y-v))<(g.dims[i]+g.dims[j])/2+6))
 }
 function positions(g,saved){
  if(!Array.isArray(saved)||saved.length!==4||saved.some(a=>!Array.isArray(a)||a.length!==2||!a.every(Number.isFinite)))return defaults(g);
  const spots=saved.map(([x,y],i)=>limit(g,i,x*g.w,y*g.h));
  return overlap(g,spots)?defaults(g):spots
 }
 function style(b,g,spots,i){
  const [x,y]=spots[i],d=g.dims[i];
  b.style.setProperty('--grip-x',(p.left?g.w-x:x)-d/2+'px');
  b.style.setProperty('--grip-y',y-d/2+'px');
  b.style.setProperty('--grip-d',d+'px')
 }
 // Fit short messages and the horse button around the four grips once per
 // layout. The same gap works while Run is briefly hidden and after mirroring.
 function gaps(g,spots){
  const {w,h}=g,rects=spots.map(([x,y],i)=>{
   const d=g.dims[i]/2;
   return {l:x-d,r:x+d,t:y-d,b:y+d}
  });
  function find(width,height,x,y){
   const l=8,r=w-width-8,t=Math.min(h-height-7,Math.max(157,.32*h)),b=h-height-7;
   const xs=[x,l,r],ys=[y,t,b];
   for(const box of rects){
    xs.push(box.l-width-9,box.r+9);
    ys.push(box.t-height-9,box.b+9)
   }
   let best=null,score=Infinity;
   for(const i of xs)for(const j of ys){
    const left=clamp(i,l,r),top=clamp(j,t,b);
    if(rects.some(q=>left<q.r+8&&left+width>q.l-8&&top<q.b+8&&top+height>q.t-8))continue;
    const d=Math.hypot(left-x,top-y);
    if(d<score){best={l:left,r:left+width,t:top,b:top+height};score=d}
   }
   return best
  }
  const centre=b=>p.left?w-(b.l+b.r)*.5:(b.l+b.r)*.5;
  const set=(k,n)=>hud.style.setProperty('--'+k,Math.round(n)+'px');
  const ride=find(100,50,rects[0].l,rects[0].t-62)||find(50,50,rects[0].l,rects[0].t-62);
  hud.classList.toggle('compactRide',!ride||ride.r-ride.l<90);
  if(ride){
   set('saddle-x',centre(ride));set('saddle-y',ride.t)
  }else{
   set('saddle-x',w*.5);set('saddle-y',66)
  }
  for(const withHorse of [false,true]){
   if(withHorse&&ride)rects.push(ride);
   let gap;
   for(const width of [Math.min(272,w-16),218,185,158]){
    if(width>w-16)continue;
    gap=find(width,66,(w-width)/2,h-76);
    if(gap)break
   }
   const prefix=withHorse?'mounted-':'walk-';
   set(prefix+'x',gap?centre(gap):w/2);
   set(prefix+'bottom',gap?h-gap.b:Math.max(6,h-138));
   set(prefix+'width',gap?gap.r-gap.l:Math.min(182,w-20))
  }
 }
 function axis(base,thumb,e){
  const r=base.getBoundingClientRect(),x=e.clientX-r.left-r.width*.5,y=e.clientY-r.top-r.height*.5;
  const length=Math.max(r.width*.35,Math.hypot(x,y)),dx=x/length,dy=y/length;
  thumb.style.transform='translate('+dx*r.width*.26+'px,'+dy*r.height*.26+'px)';
  return [dx,dy]
 }
 function rehearsal(controls){
  const config=p.grips?.[orient()],g=geometry(config?.size??1),spots=positions(g,config?.points);
  controls.forEach((b,i)=>style(b,g,spots,i))
 }
 function apply(){
  readerTitle();
  document.documentElement.classList.toggle('youngHands',active());
  const show=active()||!!p.grips;
  hud.classList.toggle('grips',show);
  if(show){
   const config=p.grips?.[orient()],g=geometry(config?.size??1),spots=positions(g,config?.points);
   keys.forEach((key,i)=>style($('#'+key),g,spots,i));
   gaps(g,spots)
  }
  requestAnimationFrame(()=>easyTap.remeasure())
 }
 function adjust(){
  releaseControls();const cfg=p.grips?.[orient()];
  const page=play.sheet('Move buttons',settings);page.classList.add('gripPage');
  let size=cfg?.size??1,g=geometry(size),spots=positions(g,cfg?.points),drag=null;
  const hint=el(page,'small','gripHelp','Drag the circles or use arrow keys.');
  const group=el(page,'div','sysRow');
  const smaller=button(group,'Smaller',()=>reset(size-1)),larger=button(group,'Bigger',()=>reset(size+1));
  button(group,'Reset',()=>reset(1,true));const keep=button(group,'Save',save);keep.className='goGreen';
  const dots=labels.map((name,i)=>{
   const b=button(page,name,()=>{});b.className='gripDot';
   b.onpointerdown=e=>{
    if(drag)return;
    const r=b.getBoundingClientRect();drag={i,id:e.pointerId,prior:spots[i],dx:r.left+r.width/2-e.clientX,dy:r.top+r.height/2-e.clientY};
    b.setPointerCapture(e.pointerId)
   };
   b.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const box=sys.getBoundingClientRect(),x=e.clientX-box.left+drag.dx,y=e.clientY-box.top+drag.dy;
    spots[i]=limit(g,i,p.left?g.w-x:x,y);draw()
   };
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
    if(drag?.id!==e.pointerId)return;
    const bad=overlap(g,spots);
    if(bad||e.type==='pointercancel')spots[i]=drag.prior;
    drag=null;draw(bad?'Leave a gap between buttons.':'')
   };
   b.onkeydown=e=>{
    const d={ArrowLeft:[-9,0],ArrowRight:[9,0],ArrowUp:[0,-9],ArrowDown:[0,9]}[e.key];
    if(!d)return;
    e.preventDefault();const prev=spots[i];
    spots[i]=limit(g,i,prev[0]+d[0]*(p.left?-1:1),prev[1]+d[1]);
    if(overlap(g,spots))spots[i]=prev;
    draw()
   };
   return b
  });
  function draw(msg=''){
   const bad=overlap(g,spots);keep.disabled=bad;smaller.disabled=size===0;larger.disabled=size===2;
   hint.textContent=msg||(bad?'Leave a gap between buttons.':(orient()==='wide'?'Wide':'Tall')+' · Drag a circle. Resize the stick.');
   dots.forEach((b,i)=>style(b,g,spots,i))
  }
  function reset(n,clear=false){
   const old=spots;size=clamp(n,0,2);g=geometry(size);
   spots=clear?defaults(g):old.map(([x,y],i)=>limit(g,i,x,y));
   if(overlap(g,spots))spots=defaults(g);
   draw()
  }
  function save(){
   if(drag||overlap(g,spots))return;
   estate.saveChange(()=>{p.grips={...p.grips,[orient()]:{size,points:spots.map(([x,y])=>[x/g.w,y/g.h])}}});
   if(!canSave)return draw(estate.retry());
   apply();settings()
  }
  draw()
 }
 function settings(){
  releaseControls();
  const page=play.sheet('Kids & controls',play.open);
  const update=fn=>{
   const y=sys.scrollTop;
   estate.saveChange(fn);
   if(canSave){simpleUI.apply();easyTap.apply();apply();settings();sys.scrollTop=y}
   else{const msg=el(page,'p','',estate.retry());msg.setAttribute('role','alert');msg.scrollIntoView({block:'nearest'})}
  };
  const toggle=(txt,is,fn)=>button(page,txt+' · '+(is?'On':'Off'),()=>update(fn),is);
  toggle('Kids mode',active(),()=>{p.kids=!active()});
  el(page,'p','','Big buttons, picture menus and a gentle walk. Your difficulty and tractor controls stay the same.');
  button(page,'Move buttons & resize stick',adjust);
  toggle('Left-handed controls',!!p.left,()=>{p.left=!p.left});
  if(p.grips)button(page,'Restore button positions',()=>update(()=>{delete p.grips}));
  el(page,'strong','sysLead','Walking speed');
  const row=el(page,'div','sysRow');
  for(const [i,s] of [.72,1,1.18].entries())button(row,['Gentle','Normal','Brisk'][i],()=>update(()=>{p.walkPace=s}),pace()===s);
  toggle('Smart camera',smart(),()=>{p.autoView=!smart()});
  el(page,'strong','sysLead','Play with taps');
  toggle('Tap reeling',!!p.tapReel,()=>{p.tapReel=!p.tapReel});
  toggle('Tap milking',!!p.tapMilk,()=>{p.tapMilk=!p.tapMilk});
  toggle('Tap shearing',!!p.tapWool,()=>{p.tapWool=!p.tapWool});
  el(page,'p','','Reel or squeeze with one tap, then tap again to stop. For wool, tap both ends of a line. Tap the same puff twice for a single snip.');
  toggle('Read together',speech(),()=>{p.readPage=!speech()});
  el(page,'p','','Tap a menu title with a speaker for big writing. Listen uses an English voice on this device.');
  button(page,'Done',play.resume).className='goGreen'
 }
 addEventListener('resize',()=>{if(sys.open&&sys.querySelector('.gripPage'))settings();apply()});
 // A short-lived instruction follows the scoop and the walk back.
 // It never overwrites a garden round or continues after opening a menu.
 function refill(i){
  if(!Number.isInteger(i)||!dry(farm.beds[i])||i>=openBeds()||room||voyage||farm.water)return;
  const dock=places.find(s=>s.kind==='water'&&!s.falls);
  if(!dock)return;
  closePanel();travel({...dock,fillFor:{i,day:farm.day,bed:farm.beds[i]}},true)
 }
 function valid(q){
  return q&&q.day===farm.day&&q.i<openBeds()&&farm.beds[q.i]===q.bed&&dry(q.bed)&&
   !q.bed.stress&&!soilCare.weeds(q.i)&&!room&&!voyage&&!panel.open&&!document.hidden
 }
 function pour(q){
  if(!valid(q)||!canSave||!farm.water)return;
  travel({...plots[q.i],pourFor:q},true)
 }
 function cancel(){
  if(!work?.fillFor)return false;
  work=null;stopMoving();tell('Watering stopped','can');return true
 }
 let lastTarget=null,tag;
 function routeHint(t){
  const s=destination;
  if(!s||!adventures.guiding()){
   lastTarget=null;
   return t<helpUntil?(mobile?'Tap to walk  ·  Drag to look':'WASD to walk  ·  Drag to look'):''
  }
  if(s!==lastTarget){
   lastTarget=s;
   let pic='boot',name='Walk';
   const k=s.kind;
   if(s.routeTitle){pic=s.routeArt||'compass';name=s.routeTitle}
   else if(k==='plot'){[pic,name]=offer(s);name+=' · '+(s.index+1)}
   else if(k==='gather'){[pic]=offer(s);name=resources[s.mat][0]}
   else if(k==='friend'){pic='talk';name=villagers[s.index].name}
   else if(s.visitMailbox){pic='orders';name='Farm letters'}
   else if(k==='water'){pic='can';name='Refill'}
   else if(s.fixFence){pic='build';name='Fence'}
   else if(s.digGarden||s.fieldSite){pic='sprout';name='Garden'}
   else if(s===townCentre){name='Town square';pic='town'}
   else if(k==='trail'){name=landmarks[s.index]?.title;pic='compass'}
   else if(k){
    const pair=offer(s);pic=pair[0];
    name=({home:'Home',tools:'Copper Tools',fish:'Willow Bend',barn:'Sunny Barn',mine:'Mine',produce:'Market',seeds:'Clover Seeds',beach:'Shell Beach',pier:'Pearl Pier',woods:'Cedar Woods',site:'Workshop',orchard:'Orchard',workshop:'Workshop',aquarium:'Aquarium'})[k]||pair[1]
   }
   const label=document.createElement('span');label.className='toGo';label.textContent=name||'Walk';
   tag=icon(pic)+label.outerHTML
  }
  const speed=(cycleClub.on()?(running?8.64:5.82):riding?(running?10.7:6.65):running?(farm.boots?7.38:5.85):3.18)*pace();
  return tag+'<b>'+Math.max(1,Math.ceil(adventures.remaining))+' m · ~'+Math.max(1,Math.ceil(adventures.remaining/speed))+'s</b>'
 }
 return {active,smart,manualView,firstRow,view,pace,axis,rehearsal,apply,settings,refill,pour,valid,cancel,routeHint}
})();
