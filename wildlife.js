'use strict';
// One entry per species. The first six IDs are the Pine Hollow print IDs.
farm.sightings??={};
const wildNotes=[
 ['Rabbit','Pine Hollow','Watch the long back feet push off together.',1],
 ['Deer','Pine Hollow','A deer can turn its ears separately to follow two sounds.',1],
 ['Duck','Lily Lake','A duck spreads its webbed toes to push water behind it.',3],
 ['Fox','Pine Hollow','That thick tail works like a blanket on cold nights.',1],
 ['Owl','Firefly Grove','Soft fringes on the wings help an owl fly quietly.',4],
 ['Bear','Bramble Wood','Watch for a brown bear sniffing for berries west of camp.',1],
 ['Squirrel','Sunpetal Glen','Squirrels bury seeds. The ones they forget can grow into trees.',5],
 ['Frog','Fern Falls','Frogs blink when they swallow. Watch for one on the riverbank.',0],
 ['Robin','Honey Meadow','Robins tilt their heads to spot worms in the grass.',2],
 ['Raccoon','Lily Lake','Raccoons use their sensitive front paws to feel for food.',3]
];
const wildName=i=>wildNotes[i][0],sightCount=()=>wildNotes.filter((_,i)=>farm.sightings[i]).length;
art.critter6='<path fill="#d67232" d="M20 20C36 6 10-2 14 8 0 0 14 24 20 20Z"/><path fill="#e59747" d="M6 17 5 8l8 5 6-5v9c9 13-20 15-13 0Z"/><ellipse fill="#ffe4af" cx="13" cy="23" rx="8" ry="5"/><path d="M9 18h1m6 0h1m-5 4h2"/>';
art.critter7=art.frog;
art.critter8='<ellipse cx="15" cy="17" rx="12" ry="13" fill="#875941"/><ellipse cx="18" cy="21" rx="9" ry="8" fill="#ff813e"/><path fill="#ffdd63" d="m23 12 8 3-8 3z"/><circle fill="#fff" cx="19" cy="10" r="3"/><path d="M19 10h1"/>';
art.critter9='<path fill="#94959a" d="M4 14Q0-3 11 8h10Q32-3 28 14q8 13-12 16Q-4 27 4 14Z"/><path fill="#49464e" d="M3 20Q9 11 16 17q7-6 13 3l-6 4-7-5-7 5Z"/><path stroke="white" d="M9 19h1m12 0h1"/><path d="M14 24h4l-2 2Z"/>';
const animalsWild=[],wildLayer=group(scene);
const speciesSize=[.98,1.43,.94,1.12,1.01,1.37,.8,.76,.75,.99];
// Build the body, head, tail, legs and wings as separate rigid groups.
// Reuse the finished geometry for animals of the same species.
const wildModels=new Map();
function wildModel(id){
 let base=wildModels.get(id);
 if(!base){
  const body=group(null),parts=[];
  const part=(n,x,y,z)=>{const g=group(null,x,y,z);g.name=n;parts.push(g);return g};
  const rabbit=id===0,deer=id===1,duck=id===2,fox=id===3,owl=id===4,bear=id===5,squirrel=id===6,frog=id===7,robin=id===8,coon=id===9;
  const bird=duck||owl||robin,hopping=rabbit||frog||squirrel;
  const dark=0x402727,ivory=0xffeed0,beak=0xff9b1f;
  const fur=[0xe4b389,0xc47a3b,0x865538,0xdf6024,0x98582e,0x864327,0xc45724,0x70c642,0x765137,0x90888a][id];
  const height=deer?.706:bear?.551:bird?.363:hopping?.265:.393;
  const span=deer||bear?.327:fox?.247:.189;
  const width=bear?.773:deer?.551:fox?.438:.528;
  const chest=bird||hopping?.026:.148;
  const head=part('head',0,height+(deer?.524:bird?.345:frog?.147:bear?.214:.205),deer?.461:bird?duck?.27:.109:hopping?.202:span+.151);
  const tail=part('tail',0,height+.05,-span-.068);
  const eyes=(x,y,z,w=.084)=>{
   for(let s of [-1,1]){
    oval(head,dark,x*s,y,z,w,w*1.27,w*.91,9);
    oval(head,white,x*s-.012,y+w*.26,z+w*.385,w*.34,w*.32,w*.32,6)
   }
  };
  const limb=(s,f,h,x,z,shoe,slim)=>{
   const p=part('leg'+s+','+f,x*s,h,z);
   const foot=bird?beak:frog?0x569234:deer||fox||coon?dark:bear?0x66351f:fur;
   const thick=slim?.055:bear?.185:.128;
   rod(p,slim?foot:fur,[0,0,0],[0,-h*.66,-.032*f],thick,8,slim?.042:thick*.79);
   rod(p,foot,[0,-h*.57,-.032*f],[0,-h+.066,.012],thick*.76,8,thick*.63);
   oval(p,foot,0,-h+.072,shoe*.26,thick*1.64+.051,.148,shoe,8)
  };
  if(bird){
   oval(body,duck?0x9d6a43:fur,0,height,0,duck?.595:.557,owl?.71:.542,duck?.872:.522,10);
   oval(body,robin?0xff782a:ivory,0,height-.029,.111,.472,.487,duck?.623:.432,10);
   oval(tail,duck?dark:fur,0,.043,-.115,.29,.148,.473,8).rotation.x=.45;
   const faceColor=duck?0x196b5a:fur;
   oval(head,faceColor,0,0,0,owl?.78:.527,owl?.618:.506,owl?.568:.499,12);
   if(duck){
    tube(body,ivory,0,.567,.228,.172,.18,.125,10);
    oval(head,beak,0,-.081,.263,.366,.133,.363,10);
    oval(head,0xce631e,0,-.117,.269,.332,.069,.341,8)
   }else{
    rod(head,beak,[0,-.026,.234],[0,-.134,.393],.091,7,.012)
   }
   for(const s of [-1,1]){
    if(owl){
     oval(head,ivory,s*.145,.005,.181,.342,.38,.192,10);
     oval(head,0xffbb30,s*.141,.021,.266,.234,.245,.068,9);
     const tuft=tube(head,fur,.228*s,.244,0,.012,.129,.261,7);tuft.rotation.z=-s*.485;
     for(let k=0;k<2;k++)oval(body,0xb9874c,s*.094,.321+.104*k,.325,.072,.099,.05,6)
    }
    const wing=part('wing'+s,s*.215,height+.09,0);
    oval(wing,duck?0xb29778:owl?0x824022:0x60402f,.049*s,-.094,-.076,.19,.362,duck?.624:.412,9);
    for(let k=0;k<3;k++)oval(wing,k===1&&duck?0x166786:k%2?0xb26a3b:ivory,.121*s,-.117-.05*k,-.17+k*.05,.066,.07,.232,7);
    limb(s,1,.246,.118,.046,duck?.309:.213,true)
   }
   eyes(owl?.14:.151,owl?.025:.043,owl?.306:.198,owl?.149:.083)
  }else if(frog){
   oval(body,fur,0,.192,0,.632,.381,.552,9);oval(body,0xdaee81,0,.145,.072,.547,.232,.488,9);
   oval(head,fur,0,-.026,0,.703,.301,.49,10);
   for(let s of [-1,1]){
    oval(head,fur,.204*s,.084,.02,.241,.251,.23);
    oval(head,0xffedb1,.204*s,.112,.077,.178,.173,.166);
    for(let f of [-1,1])limb(s,f,.157,.238,.169*f,.201,true);
    oval(body,0x529c3a,s*.286,.141,-.161,.286,.251,.298,8)
   }
   eyes(.207,.119,.146,.109);
   rod(head,dark,[-.12,-.069,.217],[.12,-.069,.217],.012,5)
  }else{
   const scale=bear?1.26:deer?.87:1;
   head.scale.setScalar(scale);
   oval(body,fur,0,height,0,width,bear?.811:deer?.586:.463,2*span+.447,12);
   oval(body,bear?0xb76435:ivory,0,height-.039,chest+.105,width*.811,bear?.572:.394,2*span+.007,9);
   if(deer){
    const neck=part('neck',0,height,.277);
    rod(neck,fur,[0,0,0],[0,.54,.196],.222,10,.146);
    oval(neck,ivory,0,.318,.257,.241,.423,.122,9).rotation.x=.32;
    for(const s of [-1,1]){
     oval(body,fur,s*.127,height+.016,-.264,.304,.493,.466,9);
     gem(neck,0xf9cf8e,s*.109,.177,.202,.133,.268,.105).rotation.z=s*-.29
    }
    for(let s of [-1,1])for(let j=0;j<5;j++)oval(body,0xffedba,s*.225,.858+.045*(j%2),-.287+j*.093,.069,.072,.064,6)
   }
   oval(head,fur,0,0,0,fox?.691:deer?.512:.617,fox?.497:.544,.552,12);
   const tan=bear?0xe1a361:ivory;
   for(let s of [-1,1]){
    if(fox||coon)oval(head,ivory,s*.147,-.091,.098,.392,.256,.337,9);
    if(coon)oval(head,0x433b3d,s*.174,.008,.222,.29,.179,.118,9).rotation.z=s*.399;
    const ear=group(head,s*(deer?.229:.185),.218,-.021);
    ear.rotation.z=-s*(deer?1.08:rabbit?.178:.379);
    if(fox){
     tube(ear,0x783629,0,.101,0,.01,.148,.336,6);
     tube(ear,0xffc699,0,.084,.051,.005,.102,.245,6)
    }else{
     const h=rabbit?.604:deer?.319:squirrel?.251:.191;
     oval(ear,fur,0,h*.346,0,.217,h,.128,9);
     oval(ear,bear||deer?0x6f3423:0xf39c91,0,h*.346,.042,.125,h*.736,.071,9)
    }
    for(let f of [-1,1]){
     const h=height-(deer?.09:.051);
     limb(s,f,h,width*.27,f*span,bear?.327:rabbit&&f<0?.331:.223,deer)
    }
   }
   eyes(fox||coon?.18:.157,.039,coon?.276:.223,.086);
   oval(head,tan,0,-.075,.243,deer?.32:.337,.242,deer||fox?.321:.244,9);
   oval(head,rabbit?0xdb7968:dark,0,-.038,deer||fox?.398:.362,.128,.081,.082,8);
   if(rabbit||deer||fox||coon){
    oval(head,0xffe2be,-.021,-.017,deer||fox?.429:.394,.047,.017,.022,6);
    for(const s of [-1,1]){
     oval(head,0xb66037,s*.158,.027,.261,.054,.037,.018,7);
     if(rabbit||coon)for(const k of [-1,1])rod(head,0xffefce,[s*.079,-.056+.017*k,.334],[s*.329,-.083+.062*k,.321],.006,4,.003)
    }
   }
   if(fox||coon){
    for(let k=0;k<6;k++){
     const y=.04*k,z=-.083-.137*k;
     oval(tail,coon?k%2?0x524345:0xb6a9a5:k<4?fur:ivory,0,y,z,.25+.041*Math.sin(k*.75),.264,.256,8)
    }
   }else if(squirrel){
    oval(tail,fur,0,.265,-.142,.309,.72,.35,10);
    oval(tail,0xe57636,0,.568,-.05,.336,.335,.476,9);
    oval(tail,0xffcf81,0,.48,.095,.245,.183,.201,8)
   }else oval(tail,bear?fur:white,0,.04,-.146,.189,.198,.235,8)
  }
  const skin=frog?solid:coatPaint;
  bake(body,false,skin);body.name='body';base=group(null);base.add(body);
  for(const g of parts)if(g.children.length)base.add(bake(g,false,skin));
  if(deer||rabbit)pasture.ears(head,deer?.24:.156);
  wildModels.set(id,base)
 }
 const root=group(wildLayer),rig=base.clone();
 root.add(rig);
 const units=Object.fromEntries(rig.children.map(o=>[o.name,o]));
 const legs=rig.children.filter(o=>o.name.startsWith('leg'));
 const size=speciesSize[id];
 root.scale.setScalar(size);
 const shade=contact(root,0,0,1.46,1.44,.048);
 const feet=legs.map(leg=>{const [s,f]=leg.name.slice(3).split(',').map(Number);return {leg,s,f}});
 return {root,rig,shade,units,feet}
}

// Loops have a home range, resting spots and a speed in world units per second.
// Route around solid scenery once at load, then check the next step for moved farm props.
function buildWildlife(){
 function add(id,way,speed,mode='walk',scale=1,seasons=15){
  const a=wildModel(id),legs=[];
  const points=way.map(([x,z])=>({x,z})).filter(p=>mode!=='walk'||canWalk(p.x,p.z));
  if(points.length<2){a.root.removeFromParent();return}
  const first=points[0];
  let cur=first;
  const leg=p=>{
   const len=dist(cur,p);if(len<.016)return;
   legs.push({from:cur,to:p,len,angle:Math.atan2(p.x-cur.x,p.z-cur.z)});cur=p
  };
  for(const p of [...points.slice(1),first]){
   if(mode==='walk'&&!clearPath(cur,p)){
    const steps=walkingLeg(cur,p,.14,true);
    if(!steps.length||!clearPath(steps[steps.length-1],p))continue;
    for(const step of steps)leg({x:step.x,z:step.z})
   }
   leg(p)
  }
  if(!legs.length||dist(cur,first)>.016){a.root.removeFromParent();return}
  const phase=animalsWild.length*1.573;
  a.root.scale.multiplyScalar(scale);
  Object.assign(a,{id,seasons,mode,legs,speed,phase,x:first.x,z:first.z,h:[.84,1.99,.88,1,1.12,1.37,.68,.434,.64,.936][id]*scale,
   progress:0,stage:0,step:phase,wait:0,stride:0,turn:legs[0].angle,stops:points,hop:0});
  a.root.visible=false;animalsWild.push(a)
 }
 add(0,[[-42,-3.4],[-41,-6.6],[-44.5,-5.1],[-43.8,-2.5]],.889);
 add(1,[[-44,-9.64],[-41.4,-12.6],[-39.8,-7.63],[-42.7,-6.7]],.815);
 add(3,[[-49.72,-2.26],[-51.5,-7.6],[-47.45,-8.3],[-49.6,-6]],1.18);
 add(5,[[-54.7,.63],[-59,3.85],[-56.85,6.49],[-52.73,3.42]],.78);
 perch(4,-44,-4.3);
 add(2,[[-70,-22.2],[-74,-25],[-68,-28],[-64,-25.9],[-65,-22]],.95,'swim');
 add(2,[[-65.4,-23.1],[-70,-24.2],[-71.55,-26.22],[-65,-26.7]],.68,'swim',.74);
 add(9,[[-63.9,-18.16],[-67,-16.92],[-66,-14.1],[-62.88,-14.82]],.864);
 add(7,[[-22.47,-32.36],[-20.4,-32.08],[-18.96,-31.24],[-21.7,-30.64]],.676);
 perch(4,-83,-2);
 add(6,[[-64.1,19.1],[-62.25,15.13],[-67.1,17.44],[-67.29,19.62]],1.2);
 add(1,[[-77,10.54],[-80,13.5],[-75.16,16.78],[-73,12]],.945);
 add(5,[[-83,-18.53],[-85,-22.89],[-80,-24.25],[-79.36,-19.6]],.751);
 add(3,[[-37.52,8.65],[-34,9.65],[-34.86,14.6],[-37.3,13.68]],1.17);
 perch(8,-19,26);
 add(9,[[-36.7,-25.9],[-33,-24.54],[-31,-21.53],[-33,-24.1]],.84);
 add(6,[[-18.7,1.51],[-18.08,-1],[-17.6,-3.41],[-17.41,3.8]],1.16);
 add(0,[[-32.6,8.08],[-33.58,6.16],[-34.11,6],[-32.49,5.86]],.873);
 perch(8,24,.47);
 add(7,[[6.76,4.26],[7.295,1.369],[6.45,.44],[6.22,3.32]],.686);
 add(2,[[10.8,5.78],[11.43,10.5],[10.4,14.85],[9.61,12.6],[10.8,9.15]],.835,'swim');
 add(0,[[23.63,-24.12],[26.35,-23.43],[28,-26],[24.89,-26.36]],.87);
 perch(8,59,16);
 // Ducklings follow the warm river in spring and summer, then move to Lily Lake.
 for(let i=0;i<3;i++){
  const t=.36*i;
  add(2,[[10.8,6.12+t],[11.43,10.83+t],[10.4,15.2+t],[9.61,12.94+t],[10.8,9.52+t]],.835,'swim',.53,3);
  add(2,[[-70,-22.5-t],[-74,-25.3-t],[-68,-28.3-t],[-64,-26.2-t],[-65,-22.3-t]],.95,'swim',.79,12)
 }
 // Drink on the shore just south of the landing. Keep the dock free
 // for fishing and refills while the fawn grazes alongside its parent.
 add(1,[[5.34,4.1],[7.34,4.15],[riverX(4.15)-2.14,4.15],[7.69,4.817],[4.99,4.45]],.61,'walk',.65,7);
 perch(8,5,5);
 add(0,[[-9.4,5.6],[-11.7,5.4],[-9.3,6.72],[-7.2,5.35]],.72);
 add(1,[[5.6,5.86],[7.78,5.75],[riverX(5.75)-2.18,5.75],[7.816,6.74],[5.24,6.31]],.61);
 add(1,[[-60.34,-32.4],[-66,-33.4],[-69,-35.08],[-64.4,-36.6]],.915);
 add(6,[[20,-1.25],[20,-5.84],[18,-4.05],[19,-2]],1.06)
}
// Perches are part of the wildlife layer so a tree can be felled, regrow
// and fade past the camera without leaving a branch on its stump.
function perch(id,x,z){
 const a=wildModel(id),branch=group(wildLayer);
 a.shade.visible=a.root.visible=branch.visible=false;
 Object.assign(a,{id,branch,home:{x,z},mode:'perch',phase:animalsWild.length*1.573,x,z,h:id===4?1.12:.72});
 animalsWild.push(a)
}
let nestRevision=-1;
function seatBirds(){
 nestRevision=treeRevision;
 const birds=animalsWild.filter(a=>a.mode==='perch'),used=new Set();
 for(const a of birds){
  if(a.tree?.age===4)used.add(a.tree);
  else {a.tree=null;a.root.visible=a.branch.visible=false}
 }
 for(const a of birds){
  if(a.tree)continue;
  let range=16;
  for(const s of forest){
   if(s.age!==4||used.has(s))continue;
   const d=dist(s.anchor,a.home);
   if(d<range){a.tree=s;range=d}
  }
  if(!a.tree)continue;
  const s=a.tree,{x,z}=s.anchor,g=a.branch;
  used.add(s);
  const reach=(s.pine?1.6:2.15)*s.size+.28,y=1.65+s.size*.52;
  const angle=Math.atan2(a.home.x-x,a.home.z-z);
  a.x=x+Math.sin(angle)*reach;a.z=z+Math.cos(angle)*reach;a.turn=angle;
  a.root.position.set(a.x,y+.067+s.root.position.y,a.z);a.root.rotation.y=angle;
  if(g.children.length){g.children[0].geometry.dispose();g.clear()}
  g.position.set(x,s.root.position.y,z);g.rotation.y=angle;
  if(a.id===8){
   oval(g,0x875333,0,y+.011,reach,.72,.19,.57);
   for(let j=0;j<3;j++)oval(g,0xaddfe8,j*.133-.133,y+.11,reach,.12,.17,.12)
  }
  const fork=[0,y-.084,reach*.7];
  rod(g,0x795038,[0,1.25*s.size,0],fork,.163,8,.104);
  rod(g,0x835840,fork,[0,y,reach+.21],.102,7,.046);
  rod(g,0x825136,[-.33,y,reach],[.35,y,reach],.069,8,.058);
  for(const side of [-1,1]){
   rod(g,0x73442d,fork,[side*.55,y+.07,reach-.18],.06,6,.023);
   for(let i=0;i<3;i++)gem(g,[0x568237,0x82ad43,0xb7d75b][i],side*(.43+i*.105),y+.08+.049*i,reach-.19+.092*i,.31,.146,.249).rotation.z=.41*side
  }
  bake(g,false,foliage)
 }
}
function onBranch(a,near){
 const {tree,units,rig}=a;
 const visible=near<32&&!!tree&&tree.model.visible&&tree.root.visible&&tree!==work?.s&&!(tree.cover.fade>.29);
 a.root.visible=a.branch.visible=visible;
 if(!visible||near>21)return;
 const t=quietMotion.matches?0:clock+a.phase,owl=a.id===4;
 const angle=Math.atan2(pos.x-a.x,pos.z-a.z)-a.turn;
 const gaze=near<5.4?clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-1.1,1.1):0;
 units.head.rotation.y=.74*gaze+.42*Math.sin(t*(owl?.89:1.65));
 units.head.rotation.z=(owl?.19:.29)*Math.sin(t*2.3)*Math.pow(Math.max(0,Math.cos(t*1.14)),3);
 units.head.rotation.x=.12*Math.cos(t*1.92)+.12;
 units.tail.rotation.x=.16*Math.sin(t*3.42);
 rig.scale.y=1+.017*Math.sin(t*2.83);
 for(const side of [-1,1])units['wing'+side].rotation.z=side*(.086+.028*Math.sin(t*2.83))
}
function roamWildlife(dt){
 if(nestRevision!==treeRevision)seatBirds();
 for(const a of animalsWild){
  const {id,root,rig,units,mode}=a,swim=mode==='swim',hop=id===0||id===6||id===7;
  const near=dist(a,pos);
  if(mode==='perch'){onBranch(a,near);continue}
  // Wildlife outside the fog stays in its home range without updating joints.
  root.visible=near<32&&!!(a.seasons&(1<<seasonIndex()));
  if(!root.visible)continue;
  const t=clock+a.phase,leg=a.legs[a.stage];
  a.wait-=dt;
  const drinking=id===1&&Math.abs(a.x-riverX(a.z))<2.29&&a.z>3&&a.wait>0;
  const walking=a.wait<=0,rest=walking?0:Math.sin(pi*clamp(a.wait/a.pause,0,1));
  a.stride=mix(a.stride,walking?1:0,1-Math.exp(-dt*10));
  a.step+=dt*a.speed*(hop?9.6:id===1?5.02:7.96)*a.stride;
  a.hop=hop?Math.max(0,Math.sin(a.step))*a.stride:0;
  if(walking){
   const pace=hop?.28+2.27*Math.max(0,Math.sin(a.step)):1;
   a.progress=Math.min(leg.len,a.progress+dt*pace*a.speed);
   const u=a.progress/leg.len,x=mix(leg.from.x,leg.to.x,u),z=mix(leg.from.z,leg.to.z,u);
   if(mode==='walk'&&!canWalk(x,z)){
    // If a new yard item blocks the route, turn back along the traversed segment.
    a.legs=a.legs.reverse().map(l=>({from:l.to,to:l.from,len:l.len,angle:l.angle+pi}));
    a.stage=a.legs.length-1-a.stage;a.progress=leg.len-a.progress;
    a.pause=a.wait=1.28
   }else{
    a.x=x;a.z=z;
    if(u>=1){
     a.stage=(a.stage+1)%a.legs.length;a.progress=0;
     if(a.stops.includes(leg.to))a.pause=a.wait=id===1&&Math.abs(a.x-riverX(a.z))<2.29?3.8:1.68+.765*Math.sin(t*.84)
    }
   }
  }
  const y=swim?(a.x>0?-.109:-.022)+.024*Math.cos(t*3.43):ground(a.x,a.z);
  root.position.set(a.x,y,a.z);
  a.turn=nearAngle(a.turn,drinking?pi/2:leg.angle,dt?1-Math.exp(-dt*6):1);
  root.rotation.y=a.turn;
  a.shade.visible=!swim;a.shade.position.y=.047/root.scale.x;
  a.shade.scale.setScalar(1.52);
  if(near>21)continue;
  const swing=Math.sin(a.step)*a.stride;
  if(!swim){
   const acrossX=uplands.height(a.x+.23,a.z)-uplands.height(a.x-.23,a.z);
   const acrossZ=uplands.height(a.x,a.z+.23)-uplands.height(a.x,a.z-.23);
   const c=Math.cos(a.turn),s=Math.sin(a.turn);
   a.shade.quaternion.setFromUnitVectors(localFront,floorNormal.set(acrossZ*s-acrossX*c,.46,-acrossX*s-acrossZ*c).normalize());
  }
  rig.position.y=a.hop*(id===7?.48:.289)+.014*Math.sin(t*2.61)+.041*Math.abs(swing);
  rig.rotation.z=(id===2?.099:.046)*swing;
  rig.rotation.x=hop?-.15*Math.cos(a.step)*a.hop:.022*Math.sin(t*2);
  // Dabbling ducks tip forward to forage along the banks.
  if(swim&&id===2&&!quietMotion.matches){
   const dip=Math.max(0,Math.cos(.91*t))**8;
   rig.rotation.x+=dip*.86;
   rig.position.y-=dip*.133
  }
  const turn=Math.atan2(pos.x-a.x,pos.z-a.z)-a.turn;
  if(units.head){
   units.head.rotation.y=near<3.65?clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-.93,.93):.32*Math.sin(1.51*t);
   if(id===0||id===1)pasture.flick(units.head,t,a.phase);
   const lower=drinking?easeInto(0,.71,rest):0;
   if(id===1){
    const a=lower*1.93+(drinking?0:rest*.876);
    units.neck.rotation.x=a;
    units.head.position.set(0,.706+.524*Math.cos(a)-.184*Math.sin(a),.277+.184*Math.cos(a)+.524*Math.sin(a));
    units.head.rotation.y*=1-lower
   }
   units.head.rotation.x=.042*Math.sin(3.12*t)+(drinking?lower*1.21:rest*(id===1?.77:.43))+.07*swing
  }
  if(units.tail){
   units.tail.rotation.y=(id===3||id===9?.41:.16)*Math.sin(t*4.63);
   units.tail.rotation.x=(id===6?.28:.086)*Math.sin(t*4.4)
  }
  for(const {leg,s,f} of a.feet){
   leg.rotation.x=swim?.61+swing*.26:hop?f*a.hop*.786:s*f*swing*.64
  }
  for(const s of [-1,1]){
   const wing=units['wing'+s];
   if(wing){
    wing.rotation.z=s*(.104+.114*rest)
   }
  }
 }
}
function visibleAnimal(a){
 if(room||!a.root.visible||dist(pos,a)>10.5)return false;
 const top=a.root.position.y+a.h*.58+a.rig.position.y;
 const p=project(a.x,top,a.z);
 return p.visible&&!pinObscured({x:a.x,z:a.z,h:top-.42,root:a.tree?.root})?p:null
}
function watchableAnimal(){
 if(room||work||doorMotion||panel.open)return null;
 for(const a of animalsWild){
  if(farm.sightings[a.id]||dist(a,pos)>5.4)continue;
  const p=visibleAnimal(a);
  if(p&&p.y>innerHeight*.15&&p.y<innerHeight*.8)return a
 }
 return null
}
function spotAnimal(x,y){
 let best,score=Infinity;
 for(const a of animalsWild){
  const p=visibleAnimal(a);if(!p)continue;
  const foot=project(a.x,a.root.position.y,a.z),r=Math.max(21,Math.abs(foot.y-p.y)*1.18);
  const d=Math.hypot(p.x-x,p.y-y);
  if(d<r&&d<score){best=a;score=d}
 }
 if(!best)return false;
 observeAnimal(best);return true
}
function recordSighting(id){
 if(farm.sightings[id])return true;
 const coins=farm.coins,xp=farm.skillXP;
 farm.sightings[id]=farm.day;earnSkill(5);saveFarm();
 if(canSave)return true;
 delete farm.sightings[id];farm.coins=coins;farm.skillXP=xp;return false
}
function observeAnimal(a){
 if(!visibleAnimal(a))return;
 const i=a.id,first=!farm.sightings[i],k='critter'+i;
 if(first&&!recordSighting(i))return tell('Not saved. Check your storage, then try again.','bag');
 dialog(wildName(i),k,'kit outing');
 fieldBanner(k,first?'New sighting!':'Spotted on day '+farm.sightings[i],sightCount()+' of '+wildNotes.length+' species');
 note(wildNotes[i][2]);
 if(first)note('You earned 5 farm XP. Your sighting is saved in the wildlife journal.');
 if(i<6){
  const both=farm.tracks.seen.includes(i);
  note((both?'Tracks matched! ':'Pine Hollow clue  ·  ')+trackBook[i][1])
 }
 option('pawPrint','Wildlife journal','Find more animals around the valley',wildJournal);
 option('compass','Keep exploring','',closePanel)
}
function wildJournal(msg=''){
 dialog('Wildlife journal','pawPrint','picturePage rootsPage');
 simpleUI.returnTo(()=>adventures.show('friends'));
 note(sightCount()+' of '+wildNotes.length+' species spotted. Tap an animal outdoors or choose a walk. Tap a tick to see a field card.');
 ranger.badges(msg);lostVale.keepsake();
 for(const [id,[name,area,,home]] of wildNotes.entries()){
  const day=farm.sightings[id],print=id<6&&farm.tracks.seen.includes(id);
  const row=option('critter'+id,name+(day?'  ✓':''),area+([4,8].includes(id)?'  ·  Look in the trees':'')+(day?'  ·  Seen day '+day:'')+(print?'  ·  Tracks matched':''),()=>day?ranger.card(id):ranger.seek(id));
  row.dataset.species=id;
  if(day)row.classList.add('recorded')
 }
 option('compass','Explore the valley','Walk to a landmark',chapter()===9?trailPanel:()=>adventures.show())
}
