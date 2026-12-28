'use strict';
// The ranger keeps drawings of the valley sky. A child can explore the
// night view in daylight or bad weather without changing the farm clock.
const skyWatch=(()=>{
 const el=wardrobeElement;
 const pictures=[
  ['sprout','Seedling','Pip','My first bean plant had two leaves smaller than my thumbs. Now it’s taller than me!',
   [[2,4],[2,2],[0,2],[0,1],[2,1],[3,0],[5,0],[5,1],[3,2]],[[1,4],[8,1]],['Fish','Barn']],
  ['ball','Kite','Rosie','One windy spring I chased my kite all the way to the falls. Grandma caught it!',
   [[3,0],[5,1],[3,3],[1,1],[2,4],[0,4]],[[0,3]],['Boot','Boat']],
  ['fish','Fish','Finn','Can you spot the tail? The first fish I ever caught was no bigger than my little finger.',
   [[1,2],[3,0],[5,2],[3,4],[0,1],[0,3]],[[5,0]],['Apple','Tent']],
  ['skiff','Sailboat','Finn','I used to fold boats out of paper. One sailed right under the town bridge.',
   [[0,3],[1,4],[4,4],[5,3],[2,3],[2,0],[5,2],[2,2]],[[0,4]],['Pumpkin','Cottage']],
  ['apple','Apple','Hazel','I always save the crispest apple in my basket for Grandma.',
   [[2,1],[1,0],[0,2],[1,4],[3,4],[5,2],[4,1],[3,1],[3,0]],[[0,7]],['Bird','Hammer']],
  ['axe','Axe','Gus','My first axe was bright red. That way I could see it in the long grass.',
   [[0,4],[3,1],[2,0],[5,0],[5,3],[4,2],[1,4]],[[1,5],[6,0]],['Flower','Kite']],
  ['home','Cottage','Gus','That little light in the window? Grandma left it on so we could find our way home.',
   [[0,2],[2.5,0],[5,2],[4,2],[4,4],[1,4],[1,2]],[[0,6],[3,6]],['Sailboat','Fish']],
  ['star','Star','Grandma','Eight pictures, a whole year of sky. From here I can see your farm shining.',
   [[2.5,0],[3.4,1.45],[5,1.45],[3.8,2.56],[4.16,4],[2.5,3.15],[.84,4],[1.2,2.56],[0,1.45],[1.6,1.45]],[[9,0]],['Apple','Axe']]
 ];
 const home=()=>!!farm.cloudbell?.home&&farm.cloudbell.pals===7;
 const done=i=>Number.isInteger(farm.starsBook?.pages?.[i])&&farm.starsBook.pages[i]>0;
 const total=()=>pictures.reduce((s,_,i)=>s+Number(done(i)),0);
 const seen=i=>done(i)||Math.floor(i/2)===seasonIndex()||progress(i)>0;
 const progress=i=>clamp(farm.starsBook?.traced?.[i]|0,0,pictures[i][4].length);
 function entry(leave){
  if(!home())return;
  option('moon','Sky watch',total()+' / 8 pictures · Cloudbell telescope',()=>journal(leave))
 }
 const phases=['Full moon','Waning moon','Last quarter','Waning crescent','New moon','Waxing crescent','First quarter','Waxing moon'];
 const moon=d=>phases[Math.round((d-1)*8/28)%8];
 function report(){
  const d=farm.day,s=seasonIndex();
  if(forecast(d))return 'Cloudy tonight · The telescope has a clear view.';
  if(s===3)return 'Northern lights after dark · Look above the hills.';
  if(d>1&&rains(d-1))return 'Morning rainbow · Look away from the sun.';
  return moon(d)+' tonight · Look up after 8 pm.'
 }
 function journal(leave){
  if(!home())return;
  dialog('Sky watch','moon','picturePage rootsPage skyBook');
  simpleUI.returnTo(leave);
  const n=total(),back=()=>journal(leave);
  fieldBanner('star',n+' / 8 pictures',seasons[seasonIndex()]+' · '+moon(farm.day));
  note(report());
  option('moon','Look around','Turn the telescope · Preview day and night',()=>viewer(back));
  note('Find two star pictures each season. The ranger saved a clear night for you. You can finish any picture you’ve started.');
  const prize=textiles.design('stargazer');
  if(textiles.owned(prize))option('hat','Stargazer ✓','Try the print you earned',()=>textiles.preview(prize,0,'',undefined,back,back));
  else note('Trace all eight for a Stargazer print and a golden star on the lookout roof.');
  for(let k=0;k<4;k++){
   const s=(seasonIndex()+k)%4;
   const row=el(content,'skyShelf');
   for(let j=0;j<2;j++){
    const i=s*2+j,p=pictures[i],ok=done(i),open=seen(i);
    const btn=el(row,'','','button');
    btn.setAttribute('aria-label',seasons[s]+' '+(j+1)+(ok?' · '+p[1]:' · '+(open?'Trace stars':'Opens in '+seasons[s])));
    btn.disabled=!open;
    btn.innerHTML=icon(ok?p[0]:open?'star':'moon');
    el(btn,'',ok?p[1]+' ✓':seasons[s]+' '+(j+1),'strong');
    el(btn,'',ok?'Read again':open?progress(i)?progress(i)+' / '+p[4].length+' stars':'Trace stars':'Opens in '+seasons[s],'small');
    btn.onclick=()=>{if(btn.isConnected&&seen(i))show(i,back)}
   }
  }
  option('exit','Back','',leave)
 }
 let current,place;
 function observatory(){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(69,1,.05,126);
  const dome=sky.clone(),shader=sky.material.clone();
  shader.uniforms.haze=sky.material.uniforms.haze;
  // The valley dome follows its own camera. Centre this copy on the
  // telescope so its far side never passes the lens clipping plane.
  dome.position.copy(cam.position);
  dome.material=shader;scene.add(dome);
  scene.fog=new T.Fog(0x2b3d6b,16,65);
  const base=new T.HemisphereLight(0xc8ecff,0xb89684,.56),sun=new T.DirectionalLight(0xd5ebff,.48);
  sun.position.set(-6,9,-2);scene.add(base,sun);
  const rng=brushSeed(11037),stone=group(scene);
  for(let i=0;i<48;i++){
   const theta=i*tau/48,r=32+rng()*17;
   const peak=group(stone,r*Math.sin(theta),-15,r*Math.cos(theta));
   const h=13+rng()*8,w=5+rng()*7;
   peak.rotation.y=theta;
   tube(peak,0x707789,0,h/2,0,.034*w,w,h,7);
   tube(peak,0xe0f5ff,0,h*.89,0,.036*w,w*.272,h*.227,7);
   gem(stone,0x3f5658,21*Math.sin(theta),-4.82,21*Math.cos(theta),8,6+rng()*2.7,8,1);
   if(i%4!==1){
    const hill=group(stone,16.9*Math.sin(theta),-5,16.9*Math.cos(theta));
    horizonPine(hill,0,0,.68+rng()*.38,i)
   }
  }
  bake(stone,false);
  const coords=[];
  for(let i=0;i<1250;i++){
   const a=rng()*tau,h=.025+rng()*.965,r=76*Math.sqrt(1-h*h);
   coords.push(Math.cos(a)*r,76*h,Math.sin(a)*r)
  }
  const stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(coords,3)),new T.PointsMaterial({color:0xfff9cf,map:soft,transparent:true,fog:false,size:.45,depthWrite:false}));
  scene.add(stars);
  return {cam,scene,dome,u:shader.uniforms,stars,base,sun}
 }
 function exposure(a){
  const {u,stars,scene,base,sun}=place,day=a.day;
  u.skyDetail.value=horizon.h.quality;
  u.lunarPhase.value=((farm.day-1)%28)*tau/28;
  u.rainbow.value=day&&horizon.h.quality?1:0;
  u.northern.value=!day&&a.season===3?1:0;
  u.top.value.setHex(day?0x2475cd:0x090d32);
  u.low.value.setHex(day?0xbce8ff:0x324384);
  u.orb.value.set(day?0:-.315,day?.152:.465,day?1:-1).normalize();
  u.twilight.value=day?.16:0;u.moon.value=day?0:1;u.clearSky.value=1;
  u.cloudCover.value=day?.32:.005;u.stormLight.value=0;
  stars.visible=!day;
  stars.material.size=mobile?.68:.48;
  sun.intensity=day?2.29:.37;base.intensity=day?1.67:.58;
  scene.fog.color.copy(u.low.value);a.draw=1
 }
 function open(title,style,back){
  place??=observatory();
  dialog(title,'moon','brushing skyLens '+style);simpleUI.returnTo(back);
  const pad=el(content,'brushPad skyPad'),bar=el(content,'skyBar');
  const info=el(bar,'skyText');info.setAttribute('role','status');info.setAttribute('aria-atomic','true');
  const a=current={pad,bar,info,row:el(bar,'skyBtns'),back,yaw:0,tilt:.362,t:0,draw:1,season:seasonIndex()};
  exposure(a);return a
 }
 function live(a){return a===current&&panel.open&&a.pad.isConnected&&!play.paused}
 function message(a,title,hint=''){
  a.info.replaceChildren();
  el(a.info,'',title,'strong');
  if(hint)el(a.info,'',hint,'span')
 }
 function button(a,txt,fn,aria){
  const b=el(a.row,'',txt,'button');if(aria)b.setAttribute('aria-label',aria);
  b.onclick=()=>{if(live(a)&&b.isConnected)fn()};return b
 }
 function viewer(back){
  const a=open('Telescope','skyView',back),pad=a.pad;
  a.free=true;
  const turn=k=>{a.yaw+=k*.51;a.draw=1};
  const note=()=>message(a,a.day?horizon.h.quality?'Rainbow preview':'Morning sky':moon(farm.day)+(a.season===3&&horizon.h.quality?' · Northern lights':''),'Drag to look around.');
  pad.tabIndex=0;pad.setAttribute('aria-label','Sky panorama. Arrow keys turn and tilt.');
  button(a,'‹',()=>turn(-1),'Look left');
  const toggle=button(a,'Morning',()=>{
   a.day=!a.day;a.yaw=0;a.tilt=.36;toggle.textContent=a.day?'Night':'Morning';exposure(a);note()
  });
  button(a,'›',()=>turn(1),'Look right');
  pad.onpointerdown=e=>{
   if(!live(a)||!e.isPrimary||e.button!==0)return;
   pad.setPointerCapture(e.pointerId);
   a.drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:a.yaw,tilt:a.tilt}
  };
  pad.onpointermove=e=>{
   if(e.pointerId!==a.drag?.id||!live(a))return;
   a.yaw=a.drag.yaw+(a.drag.x-e.clientX)*.0051;
   a.tilt=clamp(a.drag.tilt+(e.clientY-a.drag.y)*.0045,.075,1.42);a.draw=1
  };
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=()=>a.drag=null;
  pad.onkeydown=e=>{
   if(!e.key.startsWith('Arrow'))return;
   e.preventDefault();
   if(e.key==='ArrowRight'||e.key==='ArrowLeft')turn(e.key==='ArrowRight'?1:-1);
   else{a.tilt=clamp(a.tilt+(e.key==='ArrowUp'?.1:-.1),.075,1.42);a.draw=1}
  };
  note();pad.focus({preventScroll:true})
 }
 function inkLine(g,from,to){
  const line=document.createElementNS('http://www.w3.org/2000/svg','line');
  for(const [key,x] of Object.entries({x1:from[0]*20,y1:from[1]*25,x2:to[0]*20,y2:to[1]*25})){
   line.setAttribute(key,x+'%')
  }
  g.append(line)
 }
 function show(i,back){
  if(!home()||!seen(i))return;
  const [art,name,pal,story,points,ties,others]=pictures[i],n=points.length;
  const a=open(seasons[Math.floor(i/2)]+' stars','starTrace',back);
  a.tilt=.68;a.yaw=1.56;a.season=Math.floor(i/2);exposure(a);
  const box=el(a.pad,'starGlass'),pattern=el(box,'starPattern');
  const lines=document.createElementNS('http://www.w3.org/2000/svg','svg');
  lines.setAttribute('aria-hidden','true');pattern.append(lines);
  const number=()=>done(i)?n:progress(i);
  const taps=points.map(([x,y],j)=>{
   const b=el(pattern,'starPoint',j+1,'button');
   b.style.left=x*20+'%';b.style.top=y*25+'%';
   b.setAttribute('aria-label','Star '+(j+1)+' of '+n);
   b.onclick=()=>{
    if(!live(a)||!b.isConnected||done(i))return;
    const k=number();
    if(j!==k)return hint('Try star '+(k+1)+'.');
    estate.saveChange(()=>{
     const book=farm.starsBook??={};
     book.traced??={};book.traced[i]=k+1
    });
    if(!canSave)return message(a,'Star '+(k+1),estate.retry());
    draw()
   };return b
  });
  function hint(txt='Follow the golden ring.'){
   if(number()>=n)return;
   taps[number()].classList.add('guide');message(a,'Star '+(number()+1)+' of '+n,txt);
   taps[number()].focus({preventScroll:true})
  }
  function draw(){
   const k=number(),finished=k===n;
   lines.replaceChildren();a.row.replaceChildren();
   for(let j=1;j<k;j++)inkLine(lines,points[j-1],points[j]);
   if(finished)for(const [u,v] of ties)inkLine(lines,points[u],points[v]);
   for(let j=0;j<n;j++){
    const t=taps[j];t.classList.remove('guide');
    t.disabled=j<k;t.classList.toggle('lit',j<k);
    t.textContent=j<k?'✦':String(j+1)
   }
   if(done(i)){
    a.pad.setAttribute('aria-label',name+' constellation');
    message(a,name+' · '+pal,story);
    if(total()===8)button(a,'My prize',()=>prize(back));
    button(a,'Journal',back);
    const other=i^1;
    if(!done(other)&&seen(other))button(a,'Next',()=>show(other,back))
   }else if(finished){
    message(a,'What did you draw?');
    const choices=others.slice();choices.splice((i*7+1)%3,0,name);
    for(const answer of choices){
     const b=button(a,answer,()=>{
      if(answer!==name){
       b.disabled=true;
       message(a,'Look again.',art==='home'?'Look for a roof.':art==='sprout'?'What grows from a seed?':art==='axe'?'What can chop a log?':'Try another picture.');
       return
      }
      estate.saveChange(()=>{
       const book=farm.starsBook??={};book.pages??={};
       book.pages[i]=farm.day;
       if(total()===8)textiles.learn(textiles.design('stargazer'))
      });
      if(!canSave)return message(a,name,estate.retry());
      draw()
     })
    }
   }else{
    message(a,'Star '+(k+1)+' of '+n,'Tap the numbers in order.');
    button(a,'Hint',()=>hint());
    if(k===0)taps[0].classList.add('guide')
   }
   const focus=finished?a.row.querySelector('button'):taps[k];
   if(focus)focus.focus({preventScroll:true})
  }
  draw()
 }
 function prize(back){
  dialog('Eight pictures','star','kit outing');
  simpleUI.returnTo(back);
  note('Grandma hung a golden star above the lookout bell. Your Stargazer print is in the pattern book.');
  option('hat','Try Stargazer','A silver telescope under tiny stars',()=>textiles.preview(textiles.design('stargazer'),0,'',undefined,back,()=>prize(back)));
  option('moon','Sky journal','Read your stories',back)
 }
 function tick(dt){
  const a=current;if(!a)return false;
  if(!panel.open||!a.pad.isConnected){current=null;dirty=true;return false}
  const {scene,cam,u}=place;
  a.t+=dt;a.draw+=dt;
  const calm=quietMotion.matches;
  if(a.draw<(calm?1:.083)&&a.width===innerWidth&&a.height===innerHeight&&a.calm===calm)return true;
  a.draw=0;a.width=innerWidth;a.height=innerHeight;a.calm=calm;
  cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.91?82:61;
  cam.updateProjectionMatrix();
  cam.lookAt(Math.sin(a.yaw)*Math.cos(a.tilt),Math.sin(a.tilt),-Math.cos(a.yaw)*Math.cos(a.tilt));
  u.clockSky.value=calm?0:a.t;u.skyDetail.value=horizon.h.quality;
  valleyWorks.draw(scene,cam);return true
 }
 return {entry,tick,viewer,report,earned:()=>total()===8}
})();
