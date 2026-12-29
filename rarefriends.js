'use strict';
// The clue book reads the same animal records as the nursery, pet centre,
// riding school, clinic and field trips. It owns no extra progress flags.
const rareFriends=(()=>{
 const {page,shelf}=valleyBook;
 const list=[
  ['fox','pawPrint','Silver fox','Treasure map','Find three scraps. Dig at Pine Hollow, then follow the pawprints through the little gate.',()=>farm.leafTrail?.fox,()=>leafTrail.home(),0],
  ['pony','horse','Spotted pony','Riding school','Earn a rosette in each of the three riding lessons to meet Dapple.',()=>rideSchool.mastered()&&Math.max(...[0,1,2].map(i=>farm.pony.school.medals[i])),rideSchool.go,3],
  ['ink','pawPrint','Black rabbit','Adoption centre','Make three hearts with an adopted pet. Come back to the centre and give Inky a home.',()=>petCentre.pet('ink')?.home,()=>petCentre.pet('ink')?petCentre.card('ink'):petCentre.go(),3],
  ['thimble','horse','Miniature donkey','Wildlife clinic','Finish four different rescues. The stamps bring Thimble to your farm.',()=>petCentre.pet('thimble')?.home,()=>petCentre.pet('thimble')?petCentre.card('thimble'):vetClub.go(),3],
  ['pearl','duck','White peacock','My pond','Help three ducklings find home on three different days. Look on the little island!',()=>farm.duckClub?.peacock,()=>pondClub.visit(),5],
  ...[['hen','Golden chicken','hens'],['cow','Highland cow','cows'],['sheep','Rainbow sheep','sheep']].map(([k,name,pair])=>[
   k,k,name,'Family album','In the nursery choose two unrelated adult '+pair+' with two hearts each. Pick the rare baby picture.',()=>familyAlbum.discovery(k),()=>familyAlbum.album(),7
  ])
 ];
 const known=e=>!!e[5]();
 const count=()=>list.filter(known).length;
 const complete=()=>count()===list.length;
 const open=()=>openBeds()>0&&!voyage;
 const summary=()=>count()+' / 8 · '+(complete()?'Wild crown unlocked':'Collect the meadow picture');
 function book(){
  if(!open())return;
  page('Rare friends','pawPrint',()=>shelf('keepsakes'));
  const n=count();
  note(n+' / 8 found · '+(n===8?'You filled the meadow! Pick your crown in Outfit.':'Tap a picture for a clue. Meet all eight to earn the Wild crown.'));
  if(n)option('sun','Meadow picture','Pose with '+(n===1?'one friend':n+' friends'),photo,machinery.active);
  if(n===8)option('hat','Wild crown',farm.look.cap===6?'Wearing it!':'Look under Hat in Outfit',()=>dressPanel());
  const grid=wardrobeElement(content,'rfGrid');
  for(const e of list){
   const [id,,name]=e,found=known(e);
   const b=wardrobeElement(grid,'rfStamp'+(found?' rfFound':''),'','button');
   b.innerHTML=portrait(id);
   wardrobeElement(b,'',found?'✓':'?','b');
   wardrobeElement(b,'',name,'span');
   b.setAttribute('aria-label',name+(found?' · Found':' · Find a clue'));
   b.onclick=()=>clue(e)
  }
 }
 function clue(e){
  const [id,art,name,where,text,when,go,n]=e,day=when();
  page(name,art,book);
  const available=chapter()>=n||id==='pearl'&&pondClub.open();
  if(day)note('Found!'+(Number.isInteger(day)?' · Day '+day:'')+' · '+count()+' of 8');
  note(text);
  if(available){
   const pet=petCentre.pet(id);
   option(art,pet?'Meet '+safeName(pet.name):where,pet?'Visit your friend':day?'Play again':'Show me where to start',go)
  }else{
   note(n===3?'Sell your first harvest to visit.':n===5?'Care for your hen and gather eggs to open My pond.':'Build the workshop to open the nursery.');
   option('orders','Farm path','See your next farm step',()=>growing.path())
  }
  if(day)option('sun','Meadow picture','Pose together',photo,machinery.active)
 }
 // Portraits use the colours and markings from the 3D friends.
 function portrait(key){
  const dots=(points,r,fill)=>points.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="none"/>').join('');
  const eyes=(x,y,light=false)=>{
   const centres=[[x,y],[48-x,y]];
   return (light?dots(centres,3.48,'#fff5d5'):'')+dots(centres,2.47,'#2a2234')+dots([[x+.7,y-1],[48-x+.7,y-1]],.84,'#fff')
  };
  const ears=(f,h)=>'<path fill="'+f+'" d="'+(h?'M11 22Q1 3 9 2Q15 1 20 17M37 22Q47 3 39 2Q33 1 28 17':'M6 23L6 4L21 14M42 23L42 4L27 14')+'"/><path stroke="#ee9b89" stroke-width="3" d="M11 10l4 8M37 10l-4 8"/>';
  let s='';
  if(key==='fox'){
   s=ears('#8299ab')+'<path fill="#bdd2df" d="M3 31Q6 12 24 12Q42 12 45 31L24 44Z"/><path fill="#fffbe5" d="M3 30Q12 26 24 37Q36 26 45 30L24 44Z"/>'+eyes(15.5,25)+'<path fill="#423344" d="M20 36q4-2 8 0l-4 4Z"/>'
  }else if(key==='ink'){
   s=ears('#43445a',true)+'<ellipse cx="24" cy="30" rx="17" ry="14" fill="#45435a"/>'+eyes(15.5,28,true)+dots([[24,34]],2.5,'#f88f96')+'<path stroke="#fff4d4" d="M9 33L3 32M10 36l-6 3M39 33l6-1M38 36l6 3"/>'
  }else if(key==='pearl'){
   s='<path fill="#f6ffff" d="M14 40C-6 36 1 19 5 19C5 9 14 6 17 8Q24-2 31 8Q43 6 43 19C49 20 52 37 34 40Z"/>';
   const p=[[9,27],[13,16],[24,10],[35,16],[39,27]];
   s+=dots(p,3.8,'#65b7ac')+dots(p,1.65,'#ffd83f')+'<path fill="white" d="M14 43Q15 37 19 33C6 19 42 19 29 33Q33 37 34 43Z"/><path fill="#f4a237" d="M20 32h8l-4 5Z"/>'+eyes(20,28)
  }else if(key==='hen'){
   s='<path fill="#ef6334" d="M14 19C-1 10 10 5 17 9C17-1 29 0 29 9Q45 3 34 19Z"/><ellipse fill="#ffca27" cx="24" cy="28" rx="18" ry="15"/><path fill="#f08323" d="M17 32l7-4 7 4-7 6Z"/>'+eyes(15,25)
  }else if(key==='sheep'){
   s='<path fill="#6c5393" d="M14 24C0 17 1 31 11 33M34 24C48 17 47 31 37 33"/><ellipse cx="24" cy="28" rx="14" ry="16" fill="#665476"/>'+eyes(17,28,true)+dots([[24,36]],2,'#ffadb1');
   ['#ff8081','#ffab35','#ffde41','#82d769','#67d2ea','#9996fa'].forEach((fill,i)=>{
    const angle=i*pi/5;
    s+='<circle cx="'+(24-16*Math.cos(angle))+'" cy="'+(19-10*Math.sin(angle))+'" r="6.3" fill="'+fill+'"/>'
   })
  }else{
   const cow=key==='cow',pony=key==='pony',fur=cow?'#be5832':pony?'#ffedca':'#8b90a0';
   s=(cow?'<path fill="#fff0bc" d="M16 14Q4 13 2 5Q0 24 18 22M32 14Q44 13 46 5Q48 24 30 22"/>':ears(fur,!pony))+
    '<path fill="'+fur+'" d="M10 26Q6 10 24 10Q42 10 38 26L34 40Q24 47 14 40Z"/>';
   s+=cow?'<path fill="#de7437" d="M7 21Q11 5 19 9Q23 4 29 9Q40 10 41 22L32 18L28 23L23 18L17 23L15 18Z"/>':
    '<path fill="'+(pony?'#85432a':'#4f4854')+'" d="M15 14Q16 5 35 10L31 13L35 18L24 17L16 22L18 15Z"/>';
   if(pony)s+=dots([[33,20],[12,29],[34,30]],2.59,'#b96235');
   s+=eyes(17,25)+'<ellipse cx="24" cy="37" rx="12" ry="7" fill="'+(cow?'#f6b274':'#fff1ca')+'"/>'+dots([[19,37],[29,37]],1.9,'#704332')
  }
  return '<svg aria-hidden="true" class="ico" viewBox="0 0 48 48" stroke="#493032" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.1">'+s+'</svg>'
 }
 let spotted;
 function guest(a,k){
  if(k==='pearl'){
   const {bird,tail}=pondClub.peacock(a,0,0);
   const root=group(a.scene);root.add(bird,tail);bird.position.y=tail.position.y=0;
   return {root,animate(t,dt,pose){
    bird.rotation.y=.224*Math.sin(t*1.81);
    tail.scale.x=.91+.08*Math.sin(2.7*t)+pose*.136;tail.rotation.z=pose*.163*Math.sin(5*t)
   }}
  }
  if(k==='pony'){
   const rig=spotted??=makeHorse(rideSchool.spotted,group(null));
   a.scene.add(rig.root);
   return {root:rig.root,animate(t,dt,pose){
    animateMount(rig,dt,t,0,0,false,true);rig.neck.rotation.x+=pose*.46
   }}
  }
  if(k==='fox'){
   const root=leafTrail.fox(a,0,0,false);
   return {root,animate(t,dt,pose){root.rotation.z=.037*Math.sin(2*t)-.17*pose}}
  }
  if(k==='ink'||k==='thimble'){
   const m=petCentre.model(k);a.scene.add(m.root);
   return {root:m.root,animate(t,dt,pose){m.animate(t,0,pose>.05)}}
  }
  const m=herdArt.make(k,a.scene,null,k);
  return {root:m.root,animate:(t,dt,pose)=>herdArt.animate(m,t,1.87,0,pose*.58)}
 }
 function meadow(a){
  const g=group(a.scene),rng=brushSeed(331);
  box(g,0x93c868,0,-.22,0,58,.438,55);
  for(let j=0;j<17;j++){
   const x=(j-8)*1.61;
   valleyWorks.pine(g,x,-10-rng()*5,.94+rng(),false);
   gem(g,0x4d9763,x,.1,-8.1-rng(),3.2,2.6,3.2,1);
   for(const y of [.42,.89])box(g,0xffd484,x,y,-5.522,1.62,.178,.14);
   box(g,0x9b592d,x, .662,-5.48,.197,1.32,.191);
   for(const z of [-4.546,2.947]){
    for(let k=0;k<5;k++){
     const x1=x+.66*rng(),z1=z+(rng()-.5)*1.25;
     tube(g,0x3b8755,x1,.134,z1,.026,.033,.35,5);
     gem(g,[0xfff8cf,0xf99170,0xffcb31,0xffeb9a,0xcb8cdb][k],x1,.296,z1,.193,.12,.201)
    }
   }
  }
  for(const s of [-1,1]){
   for(let j=0;j<4;j++)valleyWorks.pine(g,s*(5.45+.62*j),-4.22+1.44*j,1.62,false);
   box(g,0xa66932,4.23*s,2.1,-3.007,.152,4.2,.144);gem(g,0xffd459,4.23*s,4.27,-3,.28)
  }
  for(let j=-8;j<=8;j++){
   const y=3.84+.0055*j*j;
   rod(g,0x624326,[j*.5-.25,y-.006*j,-3],[j*.5+.25,y+.006*j,-3],.019);
   tube(g,[0xff8649,0xffda46,0x1e907f,0xef6071][(j+8)%4],j*.5,y-.206,-3,.179,.01,.391,4)
  }
  for(let j=0;j<54;j++){
   const x=12*rng()-6,z=rng()*8-4;
   oval(g,j%2?0x85bb5c:0x9ccc6a,x,.014,z,.8+rng(),.021,.28+rng())
  }
  a.pack(g)
 }
 function photo(){
  if(!open()||!count()||machinery.active)return;
  fieldTrip.launch({title:'Meadow picture',art:'sun',back:book,start:[0,0],width:.01,depth:.01,build:meadow,setup:a=>{
   a.blocked=()=>true;
   a.farmer.root.rotation.y=0;
   // A tier of wildflowers behind the farmer keeps little faces in view.
   const spots={
    pearl:[0,-1.89,.682,0,1.224],pony:[-1.734,0,.68,.478],cow:[1.744,0,.927,-.582],
    thimble:[1.704,-1.947,1.12,-.286,1.08],sheep:[-1.78,-1.951,.926,.349,1.08],
    ink:[1.244,1.286,.887,-.448],hen:[0,1.306,1.13,.122],fox:[-1.265,1.311,.746,.237]
   };
   const found=list.filter(known),cast=[];
   for(const [j,[key]] of found.entries()){
    let [x,z,scale,turn,h=0]=spots[key];
    if(found.length<=2){
     x=(key==='pearl'?1.882:1.31)*(j?-1:1);z=.02;turn=(j?1:-1)*.238;h=0;
     if(key==='pearl')scale=.526
    }
    if(h)a.object(x,z,g=>{
     tube(g,0xc1894c,0,h*.46,0,.96,1.038,h*.92,18);
     tube(g,0x6fae46,0,h*.938,0,.941,.994,h*.124,18);
     for(let i=0;i<9;i++)gem(g,i%3?0x80b652:0xffd769,.93*Math.sin(i*1.4),.36,.878*Math.cos(i*1.4),.442,.71,.465)
    });
    const m=guest(a,key);
    m.root.scale.setScalar(scale);
    m.root.position.set(x,h,z);m.root.rotation.y=turn;
    contact(a.scene,x,z,1.45,1.32,h+.048);
    cast.push({...m,key,h,turn})
   }
   let start=-9,poses=0;
   a.labelText=()=>found.length+' / 8 friends';
   a.point(0,0,'Pose',()=>{poses++;start=a.time;a.praise(['Big smiles!','Say carrots!','Best friends!'][poses%3])},{noStar:true,hint:'Ready for a picture?'});
   a.step=()=>{a.busy=a.time-start<1.714};
   a.mountPose=()=>({wave:quietMotion.matches?0:clamp(1.516-a.time+start,0,1)});
   a.placeCamera=cam=>{
    const y=found.length<3?1.187:1.364;
    const height=found.length<3?3.72:4.76,wide=found.length<3?5.59:6.68;
    const d=1.14+Math.max(height/Math.min(.86,Math.max(.38,1-168/innerHeight)),wide/cam.aspect)*1.179;
    cam.fov=46;
    cam.position.set(found.length===1?.641:0,y+.349*d,d);
    cam.lookAt(found.length===1?.641:0,y,0)
   };
   a.animate=(t,dt)=>{
    const progress=clamp((a.time-start)/1.616,0,1);
    const pose=quietMotion.matches?0:Math.sin(progress*pi);
    for(const {root,key,h,turn,animate} of cast){
     root.rotation.y=turn+pose*.276*Math.sin(3.6*t);
     root.position.y=h+(key==='fox'||key==='hen'?pose*.227*Math.abs(Math.sin(t*6.32)):0);
     animate(t,dt,pose)
    }
   }
  }})
 }
 valleyBook.add('keepsakes','pawPrint','Rare friends',summary,book,open);
 return {complete,book}
})();
