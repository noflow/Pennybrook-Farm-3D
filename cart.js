'use strict';
// A side tunnel for each existing lift stop. Never changes the lift's gates.
const crystalCart=(()=>{
 const {page,shelf}=valleyBook;
 const routes=[
  [4,5,9,10,11],
  [4,0,1,5,6,10,11],
  [4,8,12,13,9,5,6,7,11],
  [4,5,1,2,6,10,9,13,14,15,11],
  [4,0,1,2,3,7,6,5,9,13,14,10,11],
  [4,8,12,13,9,5,1,2,6,10,14,15,11]
 ];
 const bones=['Tail','Hips','Spine','Ribs','Legs','Skull'];
 const gems=['quartz','silver','amethyst','ruby','sapphire','diamond'];
 const data=()=>farm.railFinds||{};
 const has=n=>!!data()[n]?.bone,looted=n=>!!data()[n]?.gem;
 const ready=()=>chapter()>=7&&adventures.has('pickaxe');
 const inside=n=>ready()&&room?.id==='mine'&&mining.level===n&&floorOpen(n);
 const total=()=>bones.filter((_,n)=>has(n)).length;
 function link(){
  if(ready())option('mineLift','Mine carts',total()+' of 6 fossils · Turn the tracks',()=>list())
 }
 function list(msg=''){
  if(!ready())return growing.later('mine');
  page('Mine carts','mineLift',()=>shelf('trails'),msg);
  note('Take the lift to a level you know. Turn the rails to reach its hidden chamber.');
  mineFloors.forEach((f,n)=>{
   const open=floorOpen(n),text=has(n)&&looted(n)?'Complete ✓':has(n)?'Look for the gem':bones[n]+' fossil';
   option(open?gems[n]:'mineLock',(n+1)+' · '+f.name,open?(inside(n)?'Play here':room?.id==='mine'?'Ride lift':'Walk to mine')+' · '+text:mineHint(n),()=>{
    if(!floorOpen(n))return list();
    if(inside(n))return puzzle(n);
    if(room?.id==='mine'){rideLift(n);return list()}
    closePanel();if(room)leaveRoom();travel({...doors.mine,homeTask:{mineLevel:n,tracks:true}},true)
   },!open)
  });
  option('diamond','Museum fossils',total()+' of 6 found',()=>valleyMuseum.open('fossils'))
 }
 const direction=(i,j)=>j-i===1?1:j-i===-1?3:j>i?2:0;
 function puzzle(n){
  if(!inside(n))return;
  const route=routes[n],tiles=[],goal=[],deltas=[-4,1,4,-1];
  page('Rail switch','mineLift',()=>list());
  note(mineFloors[n].name+' · Tap a rail to turn it. Connect the cart on the left to the gem on the right.');
  const board=wardrobeElement(content,'ccTrack');
  const live=wardrobeElement(content,'ccLive');live.setAttribute('role','status');
  const send=option(gems[n],'Send the cart','',run);
  const tip=option('star','Help with one rail','Turn the first broken piece',assist);
  const masks=[5,10,3,6,12,9],names=['up','right','down','left'];
  const rotate=v=>((v<<1)&15)|(v>>3);
  const r=brushSeed(1148+n);
  for(let i=0;i<16;i++){
   const j=route.indexOf(i),b=wardrobeElement(board,'ccTile','','button');
   const need=j<0?masks[Math.floor(r()*masks.length)]:(1<<(j===0?3:direction(i,route[j-1])))|(1<<(j===route.length-1?1:direction(i,route[j+1])));
   goal[i]=need;
   let v=need;
   for(let k=0,max=i===4?1:Math.floor(r()*4);k<max;k++)v=rotate(v);
   const t={b,v};
   tiles.push(t);
   b.onclick=()=>{if(!busy){t.v=rotate(t.v);draw()}}
  }
  let busy=false;
  function trace(){
   let i=4,from=3;
   const path=[];
   while(i>=0&&i<16&&!path.includes(i)){
    const v=tiles[i].v;
    if(!(v&(1<<from)))break;
    path.push(i);
    const d=Math.log2(v^(1<<from));
    if(i===11&&d===1)return {path,won:true};
    if(i%4===0&&d===3||i%4===3&&d===1)break;
    i+=deltas[d];from=(d+2)%4
   }
   return {path,won:false}
  }
  function draw(tipAt=-1){
   const {path,won}=trace();
   tiles.forEach(({b,v},i)=>{
    const ends=names.filter((_,j)=>v&(1<<j));
    b.setAttribute('aria-label','Row '+(1+(i>>2))+', column '+(1+i%4)+' · '+ends.join(' to ')+(i===4?' · start':i===11?' · end':'')+(path.includes(i)?' · connected':''));
    b.className='ccTile'+(path.includes(i)?' ccOn':'')+(i===tipAt?' ccHelp':'');
    const [p,q]=['24 -1','49 24','24 49','-1 24'].filter((_,j)=>v&(1<<j));
    const track='M'+p+' Q24 24 '+q;
    b.innerHTML='<svg aria-hidden="true" viewBox="0 0 48 48"><path d="'+track+'" stroke="#3e2b2a" stroke-width="19"/><path d="'+track+'" stroke="#c89157" stroke-width="17" stroke-dasharray="4 4"/><path d="'+track+'" stroke="#fff5c7" stroke-width="11"/><path d="'+track+'" stroke="#725143" stroke-width="6"/></svg>'+(i===4?'<i>➜</i>':i===11?'<i>'+icon(gems[n])+'</i>':'')
   });
   live.textContent=won?'Connected! Send the cart.':tipAt>=0?'Turned the outlined rail for you.':!path.length?'Start at the arrow.':'Keep going from the blue rails.';
   send.disabled=!won;tip.disabled=won
  }
  function assist(){
   if(busy||trace().won)return;
   const i=route.find(i=>tiles[i].v!==goal[i]);
   if(i!=null){tiles[i].v=goal[i];draw(i)}
  }
  function run(){
   const {path,won}=trace();
   if(busy||!won||!inside(n)||!board.isConnected)return;
   const day=farm.day;
   busy=true;send.disabled=true;
   const next=j=>{
    if(!panel.open||!board.isConnected||!inside(n)||farm.day!==day)return;
    if(j>=path.length)return chamber(n);
    if(j)tiles[path[j-1]].b.classList.remove('ccCar');
    tiles[path[j]].b.classList.add('ccCar');
    if(quietMotion.matches)return chamber(n);
    setTimeout(()=>next(j+1),117)
   };
   next(0)
  }
  draw()
 }
 function cavern(a,n){
  const f=mineFloors[n],g=group(a.scene),r=brushSeed(650+n);
  a.scene.background.set(f.sky);a.scene.fog=new T.Fog(f.sky,9,26);
  box(g,f.ground,0,-.22,0,34,.44,34);
  for(let i=0;i<72;i++){
   const x=18*r()-9,z=16*r()-9;
   if((Math.abs(x)<7.5&&z>-7.25)||z>2)continue;
   gem(g,f.rock,x,1.4,z,2.6+r()*2,5+7*r(),2.42+r(),0);
   for(let j=0;j<4;j++)gem(g,j%2?f.tint:f.rock,x*.87+r()*.65,.53,z*.83,.64,.64+2*r(),.66).rotation.z=r()-.5
  }
  for(let i=0;i<58;i++){
   const x=r()*14-7,z=r()*12-6;
   if(Math.abs(x)>1.2)gem(g,i%7===0?f.tint:f.rock,x,.023,z,.32,.18,.26)
  }
  for(let j=0;j<12;j++)box(g,0x754836,0,.036,6.4-j*.5,1.73,.077,.22);
  for(const s of [-1,1]){
   box(g,0xbcb6b0,s*.611,.121,3.65,.084,.094,6.11);
   for(const x of [-5.54,5.54]){
    box(g,0x905133,x,.69,s*3,.185,1.38,.192);
    box(g,0xffdf75,x,1.48,s*3,.379,.54,.38);
    for(const y of [1.21,1.79])box(g,0x473f4a,x,y,s*3,.493,.089,.49);
    contact(a.scene,x,s*3,1.2,.88,.036)
   }
  }
  a.pack(g)
 }
 function chamber(n){
  if(!inside(n))return;
  const key=gems[n],m=minerals[key],back=()=>list();
  fieldTrip.launch({title:'Hidden chamber',art:key,back,build:a=>cavern(a,n),setup:a=>{
   let brush=0;
   a.labelText=()=>mineFloors[n].name;
   a.clue=()=>!has(n)?'Dust the fossil gently':'Pick up the gem';
   function grant(id,after){
    a.save(()=>{
     const d=farm.railFinds??={},row=d[n]??={};
     if(row[id]||!inside(n))return false;
     row[id]=farm.day;
     if(id==='gem'){
      craft.bag[key]=owned(key)+1;mining.found[key]=true
     }
     earnSkill(4);return true
    },()=>{
     after();
     const msg=(id==='gem'?m.name:bones[n]+' fossil')+' · +4 XP';
     if(has(n)&&looted(n))a.finish(msg,()=>list('Both finds are safe. Visit the museum to display the fossil.'));
     else a.praise(msg)
    })
   }
   const bone=a.object(-3,-2,g=>{
    for(const x of [-.49,.49])for(const z of [-.097,.097])oval(g,0xffefba,x,.184,z,.34,.3,.28);
    rod(g,0xfff5de,[-.49,.185,0],[.49,.185,0],.133)
   });
   const pile=a.object(-3,-2,g=>{
    for(let j=0;j<7;j++)gem(g,j%2?0xad775c:0xcda982,Math.cos(j*2.4)*.47,.149,Math.sin(j*2.4)*.425,.74,.68,.73)
   });
   bone.visible=pile.visible=!has(n);
   a.point(-3,-2,()=>brush===2?'Lift fossil':'Brush dust',()=>{
    if(brush<2){pile.scale.y=1-(++brush)*.439;a.praise(brush===1?'A bone! Keep brushing.':'Ready to lift.');return}
    grant('bone',()=>{bone.visible=pile.visible=false})
   },{ready:()=>!has(n),name:'fossil'});
   const gemCut=a.object(3,-3,g=>{
    gem(g,m.color,0,.91,0,.87,1.37,.931);
    for(const s of [-1,1])gem(g,m.color,s*.47,.47,0,.48,.86,.43).rotation.z=-s*.32
   });
   gemCut.visible=!looted(n);
   contact(a.scene,3,-3,2.18,1.76);
   a.point(3,-3,'Take '+m.name,()=>grant('gem',()=>{gemCut.visible=false}),{name:'gem',ready:()=>!looted(n)});
   a.animate=t=>gemCut.rotation.y=.67*t;
   if(has(n)&&looted(n))a.finish('Both finds collected. No need to dig again.')
  }})
 }
 valleyBook.add('trails','mineLift','Mine carts',()=>total()+' / 6 fossils · Find hidden chambers',()=>list(),ready,()=>ready()&&total()<6);
 return {link,list,bones,gems,has,total}
})();
