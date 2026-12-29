'use strict';
// A dog's working partner setting is independent of the pet on a normal walk.
// The daily prize belongs to the farm. Switching dogs cannot pay it twice.
const farmDogs=(()=>{
 const {d}=croft,{page,shelf}=valleyBook;
 const dog=()=>petCentre.pet('pepper')&&(d.partner||(petCentre.active()==='pepper'?'pepper':'dog'))==='pepper'?'pepper':'dog';
 const pal=()=>dog()==='pepper'?petCentre.pet('pepper'):farm.pals.dog;
 const name=()=>pal().name;
 const level=()=>Math.min(4,dog()==='pepper'?pal().fieldLevel||0:d.dog);
 const found=()=>pal().finds||{};
 const cases=[
  ['Finn’s brass compass','compass','A brass compass fell from Finn’s pack near the falls.',0x3480a1,'Compass'],
  ['Hazel’s lost scarf','hat','A blue scarf blew past the tent. Follow its loose threads.',0x3663c6,'Scarf'],
  ['Pip’s picnic tin','basket','Pip left the picnic tin among the flowers.',0xce3636,'Picnic tin']
 ];
 const discoveries=()=>cases.filter((_,i)=>found()[i]).length;
 const at=i=>!room&&!voyage&&dist(pos,landmarks[i])<3.35;
 const available=()=>!voyage&&openBeds()>0;
 const kennel=()=>chapter()>=5&&!voyage;
 const partnerRig=()=>dog()==='pepper'?petCentre.model('pepper'):null;
 function choose(again){
  if(!petCentre.pet('pepper'))return;
  const alt=dog()==='pepper'?'dog':'pepper',other=alt==='dog'?farm.pals.dog:petCentre.pet(alt);
  option('pawPrint','Work with '+other.name,'Switch partners · Keep your walking buddy',()=>{
   if(!estate.saveChange(()=>{d.partner=alt;return true}))return again(estate.retry());
   again(name()+' is ready for work.')
  })
 }
 function summary(){
  return name()+' · Level '+(level()+1)+' · '+discoveries()+' / 3 finds'
 }
 function desk(msg=''){
  if(!available())return;
  page('Working dog','pawPrint',()=>shelf('friends'),msg);
  bondBar(pal());
  note(summary());
  choose(desk);
  if(kennel())option('sheep','Herding school','Whistle to guide the herd · Steer or Auto',()=>farmPlay.dogMenu());
  else note('Try herding after you gather your first eggs.');
  note('Follow the dog to solve a lost-and-found case. Finish all three with one dog for a brass trail badge.');
  cases.forEach(([label,art],i)=>option(art,label+(found()[i]?' ✓':''),landmarks[i].title+(found()[i]?' · Day '+found()[i]:at(i)?' · Start sniffing':' · Go there'),()=>go(i)));
  if(discoveries()===3)option('star','Brass trail badge',name()+' · See the badge and play again',()=>badge());
  option('atlas','Treasure map',farm.leafTrail?.chest?'Head back to the Secret Forest':'Follow the map to Grandma’s chest',()=>leafTrail.home());
  if(!petCentre.pet('pepper')&&petCentre.visit())option('pawPrint','Meet Pepper','A sheepdog at the adoption centre',()=>petCentre.go())
 }
 function link(i){
  if(available()&&cases[i])option('pawPrint','Track with '+name(),cases[i][0]+(found()[i]?' ✓':''),()=>go(i))
 }
 function go(i){
  if(!available()||!cases[i])return;
  if(!at(i))return adventures.trip('trail'+i);
  page(cases[i][0],cases[i][1],()=>desk());
  note(cases[i][2]);
  note('Watch '+name()+' sniff. Find the matching patch of ground, then dig where your dog stops. '+(found()[i]?'Play again for fun.':'The first find gives this dog a half heart and 5 XP.'));
  option('pawPrint','Start sniffing',landmarks[i].title,()=>hunt(i))
 }
 function training(mode){
  const p=pal(),old=level();
  farm.pals.dog.drills??={...d.stamps};
  if(p.drills?.[mode]===farm.day)return false;
  (p.drills??={})[mode]=farm.day;
  if(dog()==='pepper')p.fieldLevel=Math.min(4,old+1);else d.dog=Math.min(4,old+1);
  p.bond=Math.min(10,p.bond+1);return true
 }
 function report(again){
  note('Your dog gets faster with training. Each job builds friendship once per dog each day. Prizes are shared.');
  choose(again);
  if(!machinery.active)option('compass','Tracking school',summary(),()=>desk())
 }
 function badge(){
  if(discoveries()!==3)return desk();
  page('Brass trail badge','star',()=>desk());
  note(name()+' found all three treasures. Your dog earns a brass tag on scent trails and in the herding pen.');
  for(const [i,[label,art]] of cases.entries())option(art,label,'Day '+found()[i]+' · Play again',()=>go(i))
 }
 function wear(buddy){
  if(!buddy.root.userData.trailBadge){
   const tag=group(buddy.root,0,dog()==='pepper'?.592:.557,.52);
   tag.name='Trail star';
   oval(tag,0x924718,0,0,0,.197,.205,.048);
   oval(tag,0xffca44,0,.004,.027,.17,.179,.039);
   for(let j=0;j<5;j++)gem(tag,0x935029,Math.sin(tau*j/5)*.027,.003+Math.cos(tau*j/5)*.028,.053,.029,.073,.014).rotation.z=-tau*j/5;
   buddy.root.userData.trailBadge=true
  }
  buddy.root.getObjectByName('Trail star').visible=discoveries()===3
 }
 function prize(g,i){
  if(i===0){
   tube(g,0xb3682e,0,.21,0,.541,.54,.188,18);
   tube(g,0xffce4e,0,.31,0,.524,.524,.089,18);
   tube(g,0x236c79,0,.359,0,.423,.423,.036,18);
   for(let j=0;j<8;j++)box(g,white,.341*Math.sin(j*pi/4),.396,.341*Math.cos(j*pi/4),.04,.044,.086).rotation.y=j*pi/4;
   for(const s of [-1,1])gem(g,s>0?0xff6060:white,0,.423,s*.146,.158,.116,.331);
   ring(g,0xffc431,0,.244,-.611,.164,.046).rotation.x=pi/2
  }else if(i===1){
   ring(g,0x2b6199,0,.342,0,.419,.159).rotation.x=pi/2;
   for(let j=0;j<8;j++)box(g,j%3?0x4986c7:0xffe7b9,.171,.218,.183*j,.402,.171,.191)
  }else{
   box(g,0xc54737,0,.313,0,1.133,.46,.856);
   box(g,0xfbb652,0,.595,0,1.193,.189,.9);
   box(g,0xf6ddae,0,.503,.448,.235,.215,.064);
   ring(g,0x86432f,0,.626,0,.319,.047)
  }
 }
 function hunt(i){
  if(!available()||!at(i))return;
  const worker=pal(),id=dog();
  fieldTrip.launch({title:cases[i][0],art:'pawPrint',back:()=>go(i),build:a=>leafTrail.clearing(a,i),setup:a=>{
   const guide=a.dog(),signs=[],spots=[[-3.514,3.218],[3.371,2.426],[-3.644,-1.824],[3.804,-2.843],[.133,-4.882]];
   let step=0;
   const sequence=[0,1,2,3,4];
   const r=brushSeed(139+i*761+farm.day*23+level());
   for(let j=4;j>0;j--){
    const v=Math.floor(r()*(j+1));
    [sequence[j],sequence[v]]=[sequence[v],sequence[j]]
   }
   const aim=()=>{
    const [x,z]=spots[sequence[step]];
    guide.target={x:x+.731,z:z+.667}
   };
   const [tx,tz]=spots[sequence[2]],item=a.object(tx,tz,g=>prize(g,i));
   item.visible=false;
   const close=()=>dist(guide.target,guide.dog.root.position)<.24;
   const action=k=>k!==sequence[step]?'Look here':step===2?'Dig':'Check scent';
   function sniff(k){
    if(!at(i)||dog()!==id||pal()!==worker)return;
    if(!close())return a.praise('Wait for '+name());
    if(k!==sequence[step]){a.go(a.target());return a.praise(name()+' is over there!')}
    if(step<2){
     signs[k].visible=false;step++;aim();
     return a.praise(step===2?'Last clue!':'On the scent!')
    }
    function won(text){
     signs[k].visible=false;item.visible=true;
     guide.target={x:tx+.843,z:tz+.291};a.finish(text,()=>desk(cases[i][0]+' returned! '+(discoveries()===3?'Brass trail badge earned.':'Great teamwork.')))
    }
    if(found()[i])return won('Found it again!');
    a.save(()=>{
     if(found()[i])return false;
     (worker.finds??={})[i]=farm.day;worker.bond=Math.min(10,worker.bond+1);
     earnSkill(5);return true
    },()=>{wear(guide.dog);won(cases[i][4]+'! +5 XP')})
   }
   for(const [j,k] of sequence.entries()){
    const [x,z]=spots[k];
    signs[k]=a.object(x,z,g=>{
     oval(g,0xb97c48,0,.022,0,1.623,.311,1.345);
     for(const s of [-1,0,1])oval(g,0x794430,s*.243,.173,-.221+Math.abs(s)*.081,.193,.059,.21);
     oval(g,0x794430,0,.172,.135,.461,.079,.353);
     oval(g,cases[i][3],.478,.166,-.146,.149,.123,.19)
    });
    a.point(x,z,()=>action(k),()=>sniff(k),{name:'scent',height:.774,ready:()=>j>=step&&signs[k].visible,hint:()=>k!==sequence[step]?'Watch your dog':close()?'Here!':'Wait for your dog',approach:{x:x-.843,z:z+.983}})
   }
   aim();
   let last;
   a.labelText=()=>name()+' · '+step+' / 3';
   a.clue=()=>close()?'I found something!':'Watch the dog';
   a.step=()=>{a.busy=!close();if(last!==a.busy){last=a.busy;a.refresh()}}
  }})
 }
 valleyBook.add('friends','pawPrint','Working dog',summary,()=>desk(),available);
 return {desk,link,report,partnerRig,wear,level,pal,name,training}
})();
