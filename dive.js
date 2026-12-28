'use strict';
// Inside the aquarium, Finn's submarine camera works independently of a rod.
// A print stores its exposure time and heading, never a large image in the save.
const subSafari=(()=>{
 const el=wardrobeElement;
 const sites=[
  ['Coral arch',['clown','tang','sunRay'],0x177791,0x79e3d7,0xe5bc77],
  ['Lost ship',['sword','sail','hammer'],0x165574,0x69bfd3,0xb38e5a],
  ['Midnight rift',['anglerfish','oarfish','starlight'],0x0d2048,0x316090,0x4c516e],
  ['Giant passage',['meg'],0x124262,0x38a0b5,0x847e61]
 ];
 const list=sites.flatMap(s=>s[1]),index=id=>sites.findIndex(s=>s[1].includes(id));
 const home=()=>room?.id==='aquarium';
 const known=id=>list.includes(id)&&farm.subPhotos?.[id]?.day>0;
 const taken=()=>list.filter(known).length;
 const unlocked=()=>classic.ids.some(id=>aquarium.displayed(id));
 const opened=k=>k===0||sites[k-1][1].every(known);
 const degrees=180/pi;
 const wrap=n=>Math.atan2(Math.sin(n),Math.cos(n));
 const gold=0xffb521,foam=0xb3effc,navy=0x183952;
 let prize;
 function model(root){
  const g=group(root);
  oval(g,gold,0,0,0,2.6,1.49,1.28,16);
  oval(g,0xe57a20,0,-.246,0,2.52,1.068,1.23,16);
  box(g,gold,-.196,.754,0,.835,.354,.49);
  tube(g,navy,-.37,1,0,.102,.108,.47);
  tube(g,navy,-.494,1.215,0,.112,.112,.394).rotation.z=pi/2;
  for(const s of [-1,1])for(let j=-1;j<2;j++){
   const a=group(g,j*.674,.06,s*(.613-.091*j*j));
   a.rotation.y=s>0?0:pi;
   ring(a,navy,0,0,0,.225,.053);oval(a,0x35afe9,0,0,.045,.403,.403,.13);
   oval(a,foam,-.059,.083,.102,.125,.08,.032)
  }
  for(const s of [-1,1]){
   oval(g,0xc94b34,1.188,.287*s,0,.339,.728,.136).rotation.z=-s*.61;
   oval(g,navy,1.56,s*.2,0,.142,.58,.235)
  }
  rod(g,navy,[1,0,0],[1.66,0,0],.11);oval(g,0xffe689,-1.244,-.071,0,.196,.432,.416);
  return bake(g,false)
 }
 function trophy(parent){
  const base=group(parent,3.19,0,3.997);
  tube(base,navy,0,.529,0,.551,.82,1.037,12);
  tube(base,gold,0,1.066,0,.658,.654,.12,12);
  const sub=model(base);sub.scale.setScalar(.71);sub.position.y=1.631;sub.rotation.y=.26;
  base.name='Finn’s submarine';prize=base;prize.visible=taken()===list.length
 }
 const at=(g,a,r,h=0)=>{
  const p=group(g,r*Math.sin(a),h,-r*Math.cos(a));p.rotation.y=-a;return p
 };
 function wreck(g){
  const h=at(g,0,14,-3.2);
  h.rotation.y=.36;h.rotation.z=.23;
  const wood=0x804331;
  for(let i=0;i<8;i++){
   const y=i*.311,w=8+i*.689;
   for(const s of [-1,1]){
    const p=group(h,0,y,s*(1.5+.16*i));
    box(p,i%2?wood:0xab6940,0,0,0,w,.297,.209);
    box(p,wood,s*w*.45,.9,-.08,.186,2.4,.173,-s*.281)
   }
  }
  box(h,0x80472e,0,2.08,0,12.46,.113,5.15);
  for(let i=-3;i<=3;i++){
   const p=group(h,i*1.397,1.72,2.61);
   ring(p,0xd08b38,0,0,0,.321,.067);oval(p,navy,0,0,0,.527,.506,.16)
  }
  box(h,wood,-3.84,3,-.15,3.46,1.963,4.23);
  for(let j=0;j<3;j++)box(h,navy,-4.95+j*1.12,3.26,2,.95,.734,.113);
  for(const [x,y] of [[1.34,7.59],[-4.17,6.66]]){
   tube(h,0x6c3f2a,x,2+y*.5,0,.097,.166,y);
   box(h,0xbd8651,x,1+y,0,5.67,.133,.121);
   for(const s of [-1,1])rod(h,0x493630,[x,1+y,.15],[x+s*2.68,2,1.934],.032)
  }
  for(let i=0;i<7;i++){
   const drop=1.5+.697*Math.cos(i*.893);
   box(h,0xe6d5a1,1.47+.65*(i-3),8.55-drop/2,.169,.653,drop,.076)
  }
 }
 function coral(p,rng,c,depth,size){
  const r=size*.14;
  tube(p,c,0,size/2,0,r*.64,r,size,7);
  if(depth===0){oval(p,c,0,size,0,r*1.53);return}
  for(const s of [-1,1]){
   const b=group(p,0,size*(.62+rng()*.37),0);
   b.rotation.z=s*(.32+rng()*.57);b.rotation.y=rng()*.94-.47;
   coral(b,rng,c,depth-1,size*.746)
  }
 }
 function habitat(k){
  const rng=brushSeed(8522+k),deep=k===2;
  const g=group(null),bottom=sites[k][4];
  box(g,bottom,0,-3.94,0,68,.36,68);
  for(let i=0;i<39;i++){
   const u=at(g,tau*i/39,18+5*rng(),-3.761);
   const h=7+10*rng();
   gem(u,deep?0x34335b:0x44858d,0,0,0,6+rng()*6,h,9,1);
   if(deep)tube(u,0x21264b,1,4.1,-1,.64,1.74,11,6)
  }
  if(k===1||k===3)wreck(g);
  if(k===0){
   for(let i=0;i<15;i++){
    const a=pi*i/14,p=at(g,0,13);
    gem(p,i%2?0x58877f:0x488d88,6.58*Math.cos(a),-3+8.37*Math.sin(a),1.4*rng(),3.81,3.89,3.238,1);
    if(i%2)coral(group(p,6.58*Math.cos(a),-1.719+8.37*Math.sin(a),.87),rng,0xff7e65,2,.61)
   }
  }
  const tones=deep?[0xb451d3,0x5ffafa,0x6378ff]:[0xff7c67,0xffb545,0xe7547d,0xe89afa];
  for(let j=0;j<31;j++){
   const p=at(g,tau*j/31,8.62+4*rng(),-3.735);
   gem(p,deep?0x2d406c:0x8e9977,.33,-.016,0,2.57,1.76+rng()*1.6,3.6,1);
   if(j%2)coral(group(p,.16,.62,0),rng,tones[j%tones.length],3,.907+rng()*.63);
   for(let t=0;t<5;t++){
    const a=group(p,rng()*1.39-1.18,0,1.02+.54*rng());a.rotation.z=(rng()-.5)*.724;
    const len=1.45+rng()*(k===1?3.11:1.53);
    oval(a,deep?0x56b9dd:t%2?0x348d62:0x88b83a,0,len*.391,0,.41,len,.172,7)
   }
   if(deep)for(let t=-1;t<2;t++)oval(p,0x56f9ef,t*.41,1.34+rng(),1,.115)
  }
  for(let j=0;j<127;j++){
   const p=at(g,rng()*tau,2+rng()*9,-3.722);
   oval(p,j%3?0xe7b87e:0xf8e999,0,0,0,rng()*.48,.075,.117,6)
  }
  return bake(g,false)
 }
 let bay,active;
 function pool(k){
  if(!bay){
   const {scene,cam}=valleyWorks.world();
   const uniforms={surface:{value:new T.Color()},water:{value:new T.Color()},t:{value:0}};
   const sky=new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`varying vec3 ray;
     uniform vec3 surface;
     uniform vec3 water;
     uniform float t;
     void main(){
      vec3 p=normalize(ray);
      float y=smoothstep(-.22,.85,p.y);
      float line=sin(43.*p.x+26.*p.z+14.*p.y+t*.9)+.7*sin(61.*p.x-18.*p.z+t*.54);
      float bands=smoothstep(.36,1.6,line)*(.21+.65*y);
      gl_FragColor=vec4(mix(water,surface,clamp(y+bands*.42,0.,1.)),1.);
      #include <colorspace_fragment>
     }`
   });
   const dome=new T.Mesh(new T.SphereGeometry(47,32,16),sky);dome.renderOrder=-1;scene.add(dome);
   const rng=brushSeed(35419),bubbles=[];
   for(let i=0;i<23;i++){
    const p=group(scene);
    ring(p,foam,0,0,0,.061,.008);
    oval(p,0xfffff3,.019,.032,0,.026);
    bubbles.push({p:bake(p,false),u:rng(),h:rng(),r:2.47+rng()*6.19})
   }
   const dust=[];
   for(let i=0;i<310;i++)dust.push((rng()-.5)*27,rng()*14-6,(rng()-.5)*27);
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(dust,3));
   const specks=new T.Points(geo,new T.PointsMaterial({size:.022,color:0xa0f7f5,transparent:true,opacity:.61,depthWrite:false}));
   scene.add(specks);bay={scene,cam,uniforms,bubbles,specks}
  }
  if(k!==bay.k){
   const {scene,uniforms,ground}=bay;
   if(ground){ground.removeFromParent();ground.children[0].geometry.dispose()}
   bay.ground=habitat(k);scene.add(bay.ground);bay.k=k;
   scene.background.setHex(sites[k][2]);
   uniforms.surface.value.setHex(sites[k][3]);uniforms.water.value.copy(scene.background);
   scene.fog=new T.Fog(scene.background,5.94,k===2?18:23)
  }
  return bay
 }
 const shoals=[['clown','tang'],['snapper','mackerel'],['lanternfish','anglerfish'],['mahi','tuna']];
 function dive(id){
  const k=index(id),{scene}=pool(k);
  const hero=angling.model(id),school=[];
  scene.add(hero.root);
  for(let i=0;i<10;i++){
   const f=angling.model(shoals[k][Number(i>4)]);
   f.root.scale.setScalar(.31+.117*Math.cos(3*i));
   scene.add(f.root);school.push(f)
  }
  return {id,k,hero,school}
 }
 function clean(a){
  a.hero.root.removeFromParent();
  for(const f of a.school)f.root.removeFromParent()
 }
 function stop(){
  if(!active)return;
  clean(active);active=null;dirty=true
 }
 function swim(a,t){
  const {hero,school,id,k}=a;
  const {specks,bubbles,uniforms}=bay;
  uniforms.t.value=t*.57;specks.position.y=.43*Math.sin(t*.91);
  for(const [j,f] of school.entries()){
   const side=j<5?1:-1,l=j%5,theta=side*(.21*t+2.337+l*.14);
   const r=7+j%3*.61;
   f.root.position.set(r*Math.sin(theta),1.46*side+.22*Math.sin(l*2+t*.59)+.317*(l%3),-r*Math.cos(theta));
   f.root.rotation.y=-theta+(side>0?pi:0);f.tail.rotation.y=.44*Math.sin(t*5+j)
  }
  for(const {p,r,u,h} of bubbles){
   const y=(h+t*.093)%1,theta=tau*u+Math.sin(t+u*41)*.018;
   p.position.set(r*Math.sin(theta),-3.57+y*9.68,-r*Math.cos(theta));
   p.rotation.y=-theta;p.scale.setScalar((.59+u)*Math.sin(y*pi))
  }
  const scale=id==='meg'?2.46:id==='sunRay'?1.85:['sail','sword'].includes(id)?1.34:id==='oarfish'?2.38:id==='hammer'?1.87:1.57;
  const turn=t*.43,theta=[-.47,.258,.9,-.211][k]+sites[k][1].indexOf(id)*1.991+.217*Math.sin(turn);
  const r=6.77+.32*Math.cos(turn);
  const f=hero.root;f.scale.setScalar(scale);
  f.position.set(r*Math.sin(theta),.114+.237*Math.sin(t*.75),-r*Math.cos(theta));
  f.rotation.set(id==='sunRay'?.912:id==='hammer'?.42:-.06,-theta+.24*Math.cos(turn),.066*Math.sin(t*.834),'YXZ');
  hero.tail.rotation.y=Math.sin(t*tau/hero.motion[0])*hero.motion[1]*.037;
  return theta
 }
 function look(angle,photo=false){
  const {cam,scene}=bay,r=photo?1.5:innerWidth/innerHeight;
  cam.position.set(0,.248,0);cam.rotation.set(-.02,-angle,0,'YXZ');
  cam.fov=photo?38:clamp(47/Math.sqrt(r),42,81);
  cam.clearViewOffset();cam.aspect=r;
  if(!photo){
   const a=active;
   if(a.w!==innerWidth||a.h!==innerHeight){
    const rect=a.pad.getBoundingClientRect();
    a.offset=(innerHeight-rect.height)/2-rect.top;a.w=innerWidth;a.h=innerHeight
   }
   cam.setViewOffset(innerWidth,innerHeight,0,a.offset,innerWidth,innerHeight)
  }
  cam.updateProjectionMatrix();valleyWorks.draw(scene,cam)
 }
 function postcard(id){
  const a=dive(id),cut=farm.subPhotos[id];
  const {cam}=bay,c=document.createElement('canvas');
  c.width=660;c.height=440;
  const prior=renderer.getViewport(new T.Vector4());
  try{
   const w=Math.min(990,canvas.width,canvas.height*1.5),h=w/1.5,ratio=renderer.getPixelRatio();
   renderer.setViewport(0,0,w/ratio,h/ratio);
   const theta=swim(a,clamp(Number(cut.t)||0,0,86400));
   look(theta+clamp(Number(cut.offset)||0,-.14,.14),true);
   c.getContext('2d').drawImage(canvas,0,canvas.height-h,w,h,0,0,c.width,c.height);
   return c.toDataURL('image/png')
  }finally{renderer.setViewport(prior);cam.clearViewOffset();clean(a);dirty=true}
 }
 function entry(back){
  const ready=unlocked();
  option('aquarium','Submarine safari',ready?'Finn’s camera · '+taken()+' / 10 fish':'Donate one fish to start diving',()=>album(back),!ready)
 }
 function album(back){
  if(!home()||!unlocked())return;
  stop();
  dialog('Submarine safari','aquarium','farmBook eoPage');
  simpleUI.returnTo(back);
  const open=()=>album(back),next=list.find(id=>!known(id));
  fieldBanner('aquarium',taken()+' / 10 pictures',next?'Finn’s yellow submarine':'Golden sub · Look by the exit!');
  if(next){
   option('atlas','Dive for '+classic.fish[next].name,sites[index(next)][0]+' · Turn the camera to find it',()=>start(next,back));
   note('Drag to look around. Tap Photo when the fish is in the circle. Use Guide for help. You can dive any day without using bait or catches.')
  }else note('You found all ten! Visit your pictures to print a postcard or plan a fishing trip.');
  for(const [i,[name,ids]] of sites.entries()){
   note(name+' · '+(opened(i)?ids.filter(known).length+' / '+ids.length:'Finish '+sites[i-1][0]+' to dive here.'));
   for(const id of ids){
    const day=farm.subPhotos?.[id]?.day;
    const f=classic.fish[id],own=known(id);
    const b=option('fish',(own?'✓ ':'')+f.name,own?'Photo · Day '+day:opened(i)?'Take a picture':'Locked',()=>own?picture(id,back):start(id,back),!opened(i)&&!own);
    b.dataset.dive=id;
    if(own||opened(i)){
     const img=document.createElement('img');img.src=valleyArt[id][2];img.alt='';
     img.className='subThumb';b.replaceChild(img,b.firstChild)
    }
   }
  }
  option('exit','Aquarium desk','',back)
 }
 function picture(id,back,today=false){
  if(!home()||!known(id))return;
  stop();
  const name=classic.fish[id].name,day=farm.subPhotos[id].day;
  const next=list.find(x=>!known(x)),look=()=>picture(id,back);
  const go=()=>album(back);
  dialog(name,'aquarium','picturePage rootsPage');
  simpleUI.returnTo(go);
  const img=el(content,'showPhoto','','img');img.alt=name+' at '+sites[index(id)][0];
  img.src=postcard(id);
  if(today)note(next?'Picture saved · '+taken()+' / 10':'Ten pictures! Your golden submarine is on display by the aquarium exit.');
  if(next)option('atlas','Next dive · '+classic.fish[next].name,sites[index(next)][0],()=>start(next,back));
  option('fish','Find this fish','Bite forecast · '+(farm.fishBest[id]?'Best catch '+farm.fishBest[id]+' cm':'No catch yet'),()=>angling.plan(id,look));
  postcards.keepsake(img,name,day,sites[index(id)][0]+' · Submarine safari');
  option('aquarium','Dive album','See every picture',go);
  option('compass','Dive again','Look around · Keep your original picture',()=>start(id,back))
 }
 function valid(a){
  return active===a&&a.pad.isConnected&&panel.open&&!play.paused&&home()&&farm.day===a.day
 }
 function pose(a){
  if(!valid(a))return;
  a.auto=false;
  const goal=swim(a,a.t),delta=wrap(a.angle-goal);
  if(Math.abs(delta)>.141){
   a.help=a.elapsed+1.35;a.hint.textContent='Move closer to the fish.';return
  }
  if(!known(a.id)){
   estate.saveChange(()=>{
    const saved=farm.subPhotos??={};
    saved[a.id]={day:a.day,t:+a.t.toFixed(3),offset:+delta.toFixed(4)}
   });
   if(!canSave){
    a.help=a.elapsed+5;a.hint.textContent=estate.retry();
    a.still=true;return
   }
   if(prize)prize.visible=taken()===list.length
  }
  picture(a.id,a.back,true)
 }
 function start(id,back){
  if(!home()||!unlocked()||!list.includes(id)||!opened(index(id)))return;
  stop();
  const a=active={...dive(id),day:farm.day,back,t:0,elapsed:0,help:0,draw:3};
  const n=sites[a.k][1].indexOf(id),name=classic.fish[id].name;
  a.angle=swim(a,0)+(n===1?.716:-.642);a.offset=0;
  dialog(sites[a.k][0],'aquarium','brushing showVisit diveVisit');
  simpleUI.returnTo(()=>album(back));
  a.pad=el(content,'brushPad subPad');a.pad.tabIndex=0;
  a.pad.setAttribute('role','group');
  a.pad.setAttribute('aria-label','Look for '+name+'. Swipe or use the left and right arrow keys. Press Enter to take a picture.');
  a.scope=el(a.pad,'subScope');
  const board=el(content,'showBar');
  const info=el(board,'showText');
  el(info,'',name,'strong');
  a.hint=el(info,'','Look around','span');
  a.hint.setAttribute('role','status');
  const buttons=el(board,'showActions');
  function btn(label,fn){
   const b=el(buttons,'',label,'button');
   b.onclick=()=>{if(valid(a))fn()};return b
  }
  btn('Left',()=>turn(a,-.203));a.snap=btn('Photo',()=>pose(a));
  btn('Right',()=>turn(a,.203));btn('Guide',()=>{a.help=0;a.auto=true;a.draw=.08});
  a.pad.onpointerdown=e=>{
   if(!valid(a))return;
   a.pad.focus({preventScroll:true});a.pad.setPointerCapture(e.pointerId);
   a.drag={id:e.pointerId,x:e.clientX,s:0}
  };
  a.pad.onpointermove=e=>{
   if(!valid(a)||a.drag?.id!==e.pointerId)return;
   const m=a.drag,dx=m.x-e.clientX;
   m.x=e.clientX;m.s+=Math.abs(dx);
   if(m.s>3)turn(a,dx/Math.min(innerWidth,innerHeight)*1.83)
  };
  a.pad.onpointerup=e=>{
   if(!valid(a)||a.drag?.id!==e.pointerId)return;
   if(a.drag.s<7){
    const dir=e.clientX/innerWidth-.5;
    if(Math.abs(dir)<.126)pose(a);else turn(a,dir*.86)
   }
   a.drag=null
  };
  a.pad.onpointercancel=a.pad.onlostpointercapture=()=>{a.drag=null};
  a.pad.focus({preventScroll:true})
 }
 function turn(a,step){
  a.still=a.auto=false;a.help=0;a.draw=3;
  a.angle=wrap(a.angle+step)
 }
 addEventListener('keydown',e=>{
  const a=active;
  if(!a||!valid(a)||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();turn(a,e.key==='ArrowRight'?.141:-.141)
  }else if(e.target===a.pad&&['Enter',' '].includes(e.key)&&!e.repeat){e.preventDefault();pose(a)}
 });
 function tick(dt){
  const a=active;if(!a)return false;
  if(!a.pad.isConnected||!panel.open||!home()){stop();return false}
  const calm=quietMotion.matches;
  a.elapsed+=dt;a.draw+=dt;
  if(!calm&&!a.still)a.t+=dt;
  if(a.w===innerWidth&&a.h===innerHeight&&a.calm===calm&&a.draw<(calm&&!a.auto?.45:1/26))return true;
  const goal=swim(a,a.t),delta=wrap(goal-a.angle);
  if(a.auto)a.angle=wrap(a.angle+(calm?delta:clamp(delta,-Math.min(.14,a.draw),Math.min(.14,a.draw))));
  const gap=wrap(goal-a.angle),ready=Math.abs(gap)<=.141;
  const hint=ready?'In focus! Tap Photo.':(gap>0?'Look right →':'← Look left')+' · '+Math.max(1,Math.round(Math.abs(gap)*degrees/10))*10+'°';
  if(a.elapsed>=a.help&&a.hint.textContent!==hint)a.hint.textContent=hint;
  if(a.ready!==ready){
   a.ready=ready;
   a.scope.classList.toggle('inSight',ready);a.snap.classList.toggle('inSight',ready)
  }
  a.calm=calm;a.draw=0;
  look(a.angle);return true
 }
 return {entry,trophy,tick}
})();
