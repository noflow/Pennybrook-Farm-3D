'use strict';
// The square is the entrance for community projects. A stopped walk never opens a desk.
const townVisits=(()=>{
 const near=()=>openBeds()>0&&!room&&!voyage&&dist(pos,townCentre)<2.4;
 function arrive(desk){
  if(!near())return tell('Move closer to the fountain.','town');
  adventures.discover('square');desk()
 }
 function go(name,art,desk){
  if(!openBeds())return growing.later('fish');
  if(near())return desk();
  closePanel();if(voyage)endVoyage();if(room)leaveRoom();
  travel({...townCentre,routeArt:art,routeTitle:name,townDesk:desk},true)
 }
 return {go,near,arrive}
})();
const valleyMuseum=(()=>{
 const {page,shelf}=valleyBook;
 const rooms={fossils:['pickaxe','Dinosaur hall'],rocks:['diamond','Mineral cases'],nature:['frog','Nature gallery'],artifacts:['atlas','Valley history']};
 const {bones,gems}=crystalCart;
 const relics=[
  ['atlas','Grandma’s map','Open the old chest at Pine Hollow',()=>!!farm.leafTrail?.chest],
  ['pawPrint','Silver paw cast','Befriend the silver fox',()=>!!farm.leafTrail?.fox],
  ['mineLift','Brass rail token','Find three fossils',()=>crystalCart.total()>=3],
  ['compass','Island compass','Restore Grandma’s hidden garden',()=>!!farm.beaconBook?.garden],
  ['fish','Shipwreck picture','Photograph a fish at the Lost ship',()=>['sword','sail','hammer'].some(k=>farm.subPhotos?.[k]?.day)]
 ];
 const seen=(room,i)=>!!farm.museumWall?.[room]?.[i];
 const rows=id=>id==='fossils'?bones.map((b,i)=>['pickaxe',b,'Hidden chamber · Level '+(i+1),()=>crystalCart.has(i)]):
  id==='rocks'?gems.map(k=>[k,minerals[k].name,'Starfall Mine · '+owned(k)+' in your bag',()=>owned(k)>0]):
  id==='nature'?leafTrail.critters.map(([name,kind],i)=>[kind==='frog'?'frog':'bee',name,'Spot it on a net walk',()=>leafTrail.seen(i)]):relics;
 const count=id=>rows(id).filter((_,i)=>seen(id,i)).length;
 const full=id=>count(id)===rows(id).length;
 const status=id=>count(id)+' / '+rows(id).length+(full(id)?' ✓':'');
 const total=()=>Object.keys(rooms).reduce((v,k)=>v+count(k),0);
 const near=townVisits.near;
 function open(id,msg=''){
  if(!near())return townVisits.go('Museum','diamond',()=>open(id));
  if(rooms[id])return desk(id,msg);
  page('Pennybrook Museum','diamond',()=>shelf('town'),msg);
  note(total()+' exhibits · Every new display earns 3 XP. Finish a room for 10 more.');
  option('town','Walk the museum','See your displays in 3D',()=>tour());
  for(const [k,[ic,name]] of Object.entries(rooms))option(ic,name,status(k),()=>desk(k))
 }
 function desk(id,msg=''){
  if(!near())return;
  const [ic,name]=rooms[id];
  page(name,ic,()=>open(),msg||status(id));
  option('town','See in 3D','Walk to this display',()=>tour(id));
  if(id==='fossils'){
   if(chapter()>=7)option('pickaxe','Fossil field','Sailfin and Sky glider',()=>oldBranch.museum());
   note(full(id)?'The long-necked Leafasaur is standing tall!':'Bring bones from the six mine carts. Fit each one to build the Leafasaur.');
   option('mineLift','Search for fossils',chapter()>=7?'Choose a mine cart':'Build the workshop to enter the mine',()=>crystalCart.list(),chapter()<7)
  }
  if(id==='nature')option('frog','Open field guide','We display sketches. Animals stay free.',leafTrail.album);
  if(id==='rocks')note('Donate one real stone from your bag. You keep your discovery.');
  if(id==='artifacts')note('Display copies of your keepsakes. You keep the originals.');
  rows(id).forEach(([art,name,hint,ok],i)=>{
   const done=seen(id,i);
   option(art,name+(done?' ✓':''),done?'On display':ok()?id==='fossils'?'Fit this bone':id==='rocks'?'Donate one':'Share a copy':hint,()=>offer(id,i),done||!ok())
  })
 }
 function offer(id,i,msg=''){
  const [art,name,,ok]=rows(id)[i];
  if(!near()||seen(id,i)||!ok())return desk(id);
  page(name,art,()=>desk(id),msg);
  const bone=id==='fossils',mineral=id==='rocks';
  note(bone?'Where does this bone go?':mineral?'Give one '+name+' to the museum forever?':'Share a copy of '+name+' with everyone?');
  function place(){
   if(!near()||seen(id,i)||!ok())return;
   const saved=estate.saveChange(()=>{
    if(seen(id,i)||!ok())return false;
    if(mineral)craft.bag[gems[i]]--;
    const wall=farm.museumWall??={};
    (wall[id]??={})[i]=farm.day;
    earnSkill(full(id)?13:3);return true
   });
   desk(id,!saved?estate.retry():full(id)?'Room complete! +13 XP':name+' on display! +3 XP')
  }
  if(bone){
   const slots=['Long end behind the hips','Pelvis above the back legs','Row along the back','Curved cage around the lungs','Four supports to stand on','Head with teeth and eyes'];
   const picks=[i,(i+2)%6,(i+3)%6].sort((a,b)=>a-b);
   for(const j of picks){
    const row=option('pickaxe',slots[j],'',()=>{if(row.isConnected){if(i===j)place();else offer(id,i,'Try “'+slots[i]+'”.')}})
   }
  }else{
   const yes=option(art,mineral?'Donate one':'Share copy',name,()=>{if(yes.isConnected)place()})
  }
  option('exit','Keep it','Come back later',()=>desk(id))
 }
 function skeleton(a,x,z){
  const c=0xffedc4;
  const mount=a.object(x,z,g=>{
   box(g,0xb89060,0,.144,0,6,.28,1.66);
   box(g,0x52443e,0,.306,0,5.93,.1,1.6);
   for(const k of [-.84,.84])rod(g,0x9d8163,[k,.32,0],[k,1.51,0],.029);
   if(seen('fossils',0))for(let j=0;j<10;j++){
    const t=j/9;gem(g,c,-.8-t*1.96,1.59-.57*Math.sin(t*1.87),0,.297-t*.087,.263-t*.16,.27-t*.17,1)
   }
   if(seen('fossils',1)){
    for(const s of [-1,1])oval(g,c,-.755,1.461,s*.211,.612,.514,.198);
    rod(g,c,[-.78,1.51,-.29],[-.78,1.51,.29],.131)
   }
   if(seen('fossils',2)){
    for(let j=0;j<=10;j++)gem(g,c,-.84+j*.19,1.59+.154*Math.sin(j*.31),0,.218,.223,.23);
    for(let j=0;j<=8;j++)gem(g,c,1.198+j*.113,1.645+j*.147,0,.213,.219,.205)
   }
   if(seen('fossils',3)){
    for(let j=0;j<6;j++)for(const s of [-1,1]){
     const x=-.45+j*.228,y=1.66+.027*Math.sin(j*.74);
     rod(g,c,[x,y,0],[x-.093,1.36,s*.434],.053);
     rod(g,c,[x-.093,1.36,s*.434],[x-.119,.97,s*.19],.043)
    }
   }
   if(seen('fossils',4)){
    for(const s of [-1,1])for(const x of [-.78,.885]){
     const z=s*.35;
     rod(g,c,[x,1.54,z],[x+.19,.859,z],.102);
     oval(g,c,x+.19,.86,z,.236);
     rod(g,c,[x+.19,.84,z],[x,.423,z],.076);
     for(let j=-1;j<2;j++)oval(g,c,x+.074,.39,z+.091*j,.315,.15,.105)
    }
   }
   if(seen('fossils',5)){
    oval(g,c,2.23,2.97,0,.703,.536,.573);
    oval(g,c,2.54,2.88,0,.615,.277,.435);
    box(g,c,2.49,2.666,0,.618,.083,.324);
    for(const s of [-1,1]){
     oval(g,0x564841,2.33,3.039,s*.245,.139,.148,.096);
     for(let j=0;j<5;j++)tube(g,white,2.416+j*.075,2.742,s*.132,.027,.006,.098,5)
    }
   }
  });
  mount.scale.setScalar(.84)
 }
 function tour(first='fossils'){
  if(!near())return;
  const areas={fossils:[0,-4.66],rocks:[-4.18,-.96],nature:[4.38,-1.22],artifacts:[2.74,3.27]};
  const [x,z]=areas[first];
  fieldTrip.launch({title:'Museum tour',art:'diamond',width:5.7,depth:5.9,back:()=>open(),start:first==='fossils'?[-.12,-1.67]:[x-.26,z+1.8],setup:a=>{
   panel.classList.add('museumTour');
   const g=group(a.scene),r=brushSeed(825),critters=[];
   a.scene.background.set(0x325565);
   for(let i=0;i<19;i++)box(g,i%2?0xc79466:0xc18c5f,0,-.114,-7.4+i*.866,16,.22,.86);
   for(const s of [-1,1])box(g,0x406466,s*7.42,2.51,0,.3,5.1,18);
   box(g,0x368578,0,2.49,-7.54,15,5.1,.31);
   for(let j=-3;j<=3;j++){
    box(g,0x90552f,j*2.2,2.52,-7.26,.253,5.17,.27);
    if(j===3)break;
    const x=j*2.2+1.1;
    box(g,0xf5c57c,x,3.39,-7.3,1.66,2.691,.24);
    box(g,0xb6eaf1,x,3.39,-7.138,1.47,2.51,.116);
    box(g,0xf5c57c,x,3.39,-7.042,.085,2.554,.132);
    box(g,0xf5c57c,x,3.5,-7.042,1.517,.088,.132)
   }
   box(g,0x237973,0,.003,1.92,3.17,.041,9.48);
   for(const s of [-1,1]){
    box(g,0xeebb68,s*1.44,.026,1.92,.092,.01,9.44);
    for(let j=0;j<26;j++)box(g,0xd29d51,s*1.28,.029,6.41-j*.36,.089,.012,.089).rotation.y=pi/4
   }
   for(const s of [-1,1])for(const z of [-5,3.8]){
    const x=s*5.65;
    tube(g,0xb95838,x,.443,z,.487,.34,.886);
    for(let k=0;k<11;k++)gem(g,k%2?0x54b66e:0x218265,x+r()*.81-.41,1.19,z+r()*.55-.29,.339,r()*1.69+.86,.424).rotation.z=r()-.5
   }
   a.pack(g);skeleton(a,...areas.fossils);
   for(const id of ['rocks','nature','artifacts']){
    const [x,z]=areas[id];
    a.object(x,z,g=>{
     box(g,0x704532,0,.563,0,3.09,1.126,1.14);
     box(g,0xffda8a,0,1.09,0,3.23,.147,1.23);
     box(g,0x26535b,0,1.16,0,3.132,.072,1.148);
     box(g,0xf5c376,0,.704,.576,.98,.267,.045);
     if(id==='nature'){
      box(g,0x704532,0,1.519,-.369,3.055,.69,.461);
      box(g,0x407767,0,1.831,-.323,3.06,.093,.581)
     }
     for(const s of [-1,1])box(g,0xf5c376,s*1.44,.763,.55,.108,.681,.05)
    });
    if(id==='rocks')for(const [i,k] of gems.entries()){
     if(!seen(id,i))continue;
     a.object(x+(i-2.5)*.474,z,g=>gem(g,minerals[k].color,0,1.59,0,.431,.776,.575))
    }
    if(id==='artifacts')for(let i=0;i<relics.length;i++){
     if(!seen(id,i))continue;
     a.object(x+(i-(relics.length-1)/2)*.623,z,g=>{
      box(g,0xb33f36,0,1.65,0,.56,.92,.08);box(g,0xfff5ba,0,1.648,.068,.49,.789,.05);
      gem(g,[0xf39c44,0x8299bc,0x57accc,0xe6b750,0x55c7bd][i],0,1.692,.13,.391,.391,.13)
     })
    }
    if(id==='nature')for(let i=0;i<8;i++)if(seen(id,i)){
     const c=leafTrail.tiny(a,i,x+(i%4-1.5)*.721,z+(i<4?-.26:.22));
     c.root.scale.setScalar(.448);critters.push([c,i])
    }
   }
   a.animate=t=>{
    a.mark.visible=false;
    critters.forEach(([c,i])=>{c.animate(t);c.root.position.y=1.43+(i<4?.68:0)})
   };
   for(const id of [first,...Object.keys(areas).filter(k=>k!==first)]){
    const [x,z]=areas[id],name=rooms[id][1];
    a.point(x,z,'View case',()=>desk(id),{name:'display',radius:id==='fossils'?3.25:1.97,hint:name+' · '+status(id),height:1.8})
   }
   a.labelText=()=>total()+' exhibits';
   a.clue=()=> 'Walk to a display';
   a.blocked=p=>Object.entries(areas).some(([id,[x,z]])=>Math.abs(p.x-x)<(id==='fossils'?3:1.52)&&Math.abs(p.z-z)<.68)
  }})
 }
 function link(){
  if(openBeds())option('diamond','Museum',total()+' exhibits · Dinosaur, gems and nature',()=>open())
 }
 valleyBook.add('town','diamond','Museum',()=>total()+' exhibits · Build a dinosaur',()=>open(),()=>!!openBeds(),()=>crystalCart.total()>count('fossils'));
 valleyBook.add('keepsakes','pickaxe','Dinosaur hall',()=>status('fossils')+' fossils on display',()=>open('fossils'),()=>chapter()>=7);
 return {link,open,total,count}
})();
