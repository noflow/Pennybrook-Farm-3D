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

 let active;
 function stop(){
  if(active){active=null;dirty=true}
 }
 function swim({k,id},t){
  return [-.47,.258,.9,-.211][k]+sites[k][1].indexOf(id)*1.991+.217*Math.sin(t*.43)
 }
 function postcard(id){
  const cut=farm.subPhotos[id];
  return flatFriends.photo(b=>flatFriends.sea(b,id,-clamp(Number(cut.offset)||0,-.14,.14),Number(cut.t)||0),660,440,'water').toDataURL('image/png')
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
  const a=active={id,k:index(id),day:farm.day,back,t:0,elapsed:0,help:0,draw:3};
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
  a.w=innerWidth;a.h=innerHeight;
  flatFriends.sea(flatPlay.board(a.pad,'water'),a.id,gap,a.t);return true
 }
 return {entry,trophy,tick}
})();
