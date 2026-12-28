'use strict';
// Pip is the wildlife guide. The clinic team looks after the animals while
// the player prepares their space. Visits do not replace wildlife sightings.
const vetClub=(()=>{
 const {page,shelf}=valleyBook;
 const jobs=[
  [0,'A rabbit in the rain','Dry the meadow','A storm blew loose leaves over the grassy shelter.','Rake leaves','meadow','carrot',0x78a952],
  [8,'The windy nest','Mend the nest','A gust knocked three twigs from a little nest.','Gather twig','nest','wood',0xe79348],
  [7,'The missing lily pads','Fix the frog pond','Three lily pads drifted away from the little pool.','Lift a pad','pool','frog',0x4ab9b6],
  [1,'A fawn at dusk','Light the trail','The last three trail lamps are dark. Help the ranger lead the fawn to its family.','Light lamp','grove','pawPrint',0xc09ac9]
 ];
 const care=()=>farm.clinic||{};
 const stamps=()=>jobs.filter((_,i)=>care().badges?.[i]).length;
 const open=()=>!voyage&&chapter()>=3;
 const credit=()=>care().tickets||0;
 const go=()=>townVisits.go('Wildlife clinic','heart',()=>desk());
 const donkeys=[];
 function donkey(walk=false){
  const j=Number(walk);
  if(!donkeys[j]){
   const rig=makeHorse({name:'Thimble',hide:0x8d9099,mane:0x4d4544,trim:0xffdfc4,rug:0xb84736},group(null));
   const {neck,chest}=rig;
   const fur=group(neck),bags=group(chest);
   for(const s of [-1,1]){
    oval(fur,0x555865,s*.258,1.428,.414,.241,.81,.168,12).rotation.z=-s*.311;
    oval(fur,0xee998f,s*.258,1.428,.469,.139,.685,.123,12).rotation.z=-s*.311;
    box(bags,0x95562d,s*.517,1.258,-.208,.314,.555,.718);
    box(bags,0xeea949,s*.556,1.403,-.2,.311,.205,.74);
    box(bags,0x74422c,s*.712,1.285,-.161,.069,.288,.107);
    oval(bags,0xffd467,s*.749,1.257,-.161,.071,.113,.111)
   }
   const medal=oval(neck,0xffb321,0,.332,.41,.276,.264,.107);
   bake(fur,false);bake(bags,false);
   const root=group(null);root.add(rig.root);rig.root.scale.setScalar(.499);
   let last=0;
   donkeys[j]={root,animate(t,speed=0,joy=false){
    const dt=clamp(t-last,0,.116);last=t;
    animateMount(rig,dt,quietMotion.matches?0:t,quietMotion.matches?0:Math.min(1,speed*.435),0,false,true);
    if(joy)rig.neck.rotation.x-=.229;
    medal.visible=petCentre.pet('thimble')?.bond>=6
   }}
  }
  const buddy=donkeys[j];
  buddy.root.scale.setScalar(1);buddy.root.position.set(0,0,0);buddy.root.rotation.set(0,0,0);
  return buddy
 }
 function desk(msg=''){
  if(!open()||!townVisits.near())return;
  page('Wildlife clinic','heart',()=>shelf('friends'),msg);
  note(stamps()+' / 4 stamps · '+credit()+' vet tickets. '+(care().paid===farm.day?'Your next ticket comes tomorrow.':'Your first rescue today earns a ticket for a farm vet visit.'));
  if(petCentre.pet('thimble'))option('horse','Meet '+petCentre.name('thimble'),'Miniature donkey · A new walking buddy',()=>petCentre.card('thimble'));
  else note('Fill the stamp card to welcome Thimble, the miniature donkey.');
  jobs.forEach((q,i)=>option(q[6],q[1]+(care().badges?.[i]?' ✓':''),q[2]+(care().stars?.[i]?' · ★ Perfect packing':''),()=>brief(i)));
  if(chapter()>=5)option('barn','My herd','Use a ticket in Care check when health is below 100%',()=>ranch.book())
 }
 function brief(i,msg=''){
  const q=jobs[i];
  if(!townVisits.near()||!open())return;
  page(q[1],q[6],()=>desk(),msg);
  note(q[3]);
  note('The vet will look after our wild friend. Help Pip prepare a route, sort supplies and watch the animal go home.');
  option('pawPrint','Go with Pip',q[2]+' · No timer',()=>outdoors(i,false));
  if(care().badges?.[i])note('Stamp earned on day '+care().badges[i]+'. You can always play again.')
 }
 function ticket(id,again){
  if(!credit()||farmlife.condition(id).health>=100)return;
  const button=option('heart','Use vet ticket','Restore health · '+credit()+' left · Free visit',()=>{
   if(!button.isConnected||!ranch.ids().includes(id)||!credit()||farmlife.condition(id).health>=100)return;
   const ok=estate.saveChange(()=>{farm.clinic.tickets--;farmlife.condition(id).health=100;return true});
   again(ok?'The vet checked '+farm.pals[id].name+'. Full health!':estate.retry())
  })
 }
 const kits={
  hay:['hay','Soft hay'],flower:['flower','Flowers'],water:['drop','Water'],log:['wood','Sticks'],rope:['rope','Rope'],cloth:['wool','Wool'],star:['star','Star badge'],light:['sun','Lights']
 };
 const lists=[['cloth','hay','flower'],['log','rope','hay'],['water','flower','log'],['light','rope','star']];
 function sorting(i){
  const q=jobs[i],list=lists[i],tray=[...list];
  const first=tray.splice(0,1+(i+farm.day)%2);tray.push(...first);
  const day=farm.day;
  page('Pip’s supply table',q[6],()=>brief(i));
  note('Help Pip pack. Tap the pictures in order, starting with the star marker.');
  const row=wardrobeElement(content,'vetList');
  row.setAttribute('aria-label','Packing list');
  const slots=list.map(k=>{
   const [art,label]=kits[k],b=wardrobeElement(row,'');
   b.innerHTML=icon(art)+'<span>'+label+'</span><b></b>';
   return b
  });
  const status=wardrobeElement(content,'vetHint');status.setAttribute('role','status');
  let n=0,bonus=true;
  function update(hint=''){
   slots.forEach((s,j)=>{
    s.classList.toggle('packed',j<n);s.classList.toggle('nextItem',j===n);
    s.lastChild.textContent=j<n?'✓':j===n?'★':String(j+1)
   });
   status.textContent=hint+(n===3?'Packed! The vet has good news.':'Next · '+kits[list[n]][1])
  }
  const buttons=wardrobeElement(content,'vetChoices');
  for(const k of tray){
   const [art,label]=kits[k],b=wardrobeElement(buttons,'','','button');
   b.innerHTML=icon(art)+'<span>'+label+'</span>';
   b.onclick=()=>{
    if(!b.isConnected||b.disabled||day!==farm.day||n>=3)return;
    if(list[n]!==k){bonus=false;return update('Try the star. ')}
    b.disabled=true;n++;update();
    if(n===3){
     const next=option('heart','Watch the return','Pip will show you where to look',()=>outdoors(i,true,bonus));
     next.focus()
    }
   }
  }
  update()
 }
 function habitat(a,i){
  const rng=brushSeed(781+i),dusk=i===3;
  if(dusk){
   a.scene.background=new T.Color(0x824879);a.scene.fog.color.copy(a.scene.background);
   const sky=a.scene.children.find(v=>v.isHemisphereLight);sky.groundColor.setHex(0xc49bb1);
   sky.intensity=1.09
  }
  a.object(0,0,g=>{
   box(g,[0x90c85f,0xb9ce67,0x78b383,0x669468][i],0,-.189,0,54,.357,54);
   tube(g,dusk?0xd39f6d:0xecc87c,0,-.055,-3.1,3.271,3.171,.142,26);
   if(i===2){
    tube(g,0x308eb7,0,.052,-3.11,2.817,2.8,.102,22);
    for(let j=0;j<8;j++){
     const u=j*.781;gem(g,0x73957f,Math.cos(u)*2.821,.162,-3.11+Math.sin(u)*2.821,.574,.552,.51)
    }
   }else if(i===1){
    tube(g,0x8a573a,0,.378,-3.526,1.069,1.196,.72,17);
    tube(g,0xd8a875,0,.762,-3.526,.996,.998,.074);
    for(let j=0;j<4;j++)ring(g,0xa67538,0,.796,-3.526,.194*j+.097,.022).rotation.x=-pi/2
   }
   for(let j=0;j<55;j++){
    const t=tau*j/55,s=8.2+rng()*4.69,x=Math.cos(t)*s,z=Math.sin(t)*s;
    valleyWorks.pine(g,x,z,.826+rng()*1.154,false);
    for(let n=0;n<3;n++){
     const u=x*.819+rng(),v=z*.819+rng();
     gem(g,j%2?0x75b453:0x498454,u,.368,v,.91,.951,1.14,1);
     oval(g,dusk?0xffdb7a:j%2?0xf49c54:0xffeeed,u,.815,v,.218)
    }
   }
   for(let j=0;j<38;j++){
    const x=rng()*13-6.5,z=rng()*14-7;
    if(z<-1&&Math.abs(x)<3.48)continue;
    if(dusk)gem(g,0xffdf71,x,.769+.29*rng(),z,.082);
    else for(let s=-1;s<=1;s++)oval(g,0x6aa64a,x+s*.09,.101,z,.072,.29,.094).rotation.z=-.41*s
   }
  })
 }
 function find(a,i,x,z){
  return a.object(x,z,g=>{
   if(i===0){
    for(let j=0;j<9;j++){
     const u=Math.sin(j*1.17),v=Math.cos(j*1.17);
     oval(g,j%2?0xde7224:0xfdbc36,.47*u,.139+.082*Math.sin(j*2),.44*v,.494,.131,.746).rotation.y=j
    }
   }else if(i===1){
    rod(g,0x8b4226,[-.552,.222,-.456],[.598,.228,.385],.123);
    rod(g,0x8b4226,[.077,.223,.039],[.38,.266,-.34],.086);
    oval(g,0xaacc5c,.46,.279,-.462,.189,.096,.432).rotation.y=-.56
   }else if(i===2){
    tube(g,0x41a3cc,0,.068,0,1.21,1.172,.141,16);
    pad(g,0,.173,0)
   }else{
    tube(g,0x82553d,0,.654,0,.108,.139,1.295);
    box(g,0x6e5843,0,1.39,0,.591,.827,.553);
    tube(g,0x383e62,0,1.909,0,0,.593,.362,4)
   }
  })
 }
 function pad(g,x,y,z){
  tube(g,0x5cc95a,x,y,z,.698,.68,.068,12);
  for(let j=0;j<6;j++)oval(g,j%2?0xff9cc6:0xffebe9,x+.166*Math.cos(j),y+.144,z+.164*Math.sin(j),.284,.311,.204)
 }
 function repair(a,i,n,x,z){
  if(i===3){
   a.object(x,z,g=>{
    box(g,0xffe579,0,1.462,0,.634,.691,.624);
    gem(g,0xffd640,0,2.119,0,.257);
    tube(g,0xf3be67,0,.034,0,.698,.685,.049,14)
   });
   return
  }
  if(i===2)return a.object((n-1)*1.397,-3.246,g=>pad(g,0,.151,0));
  if(i===1)return a.object(0,-3.526,g=>{
   const c=[0xe2bc6d,0xa36a3f,0x7a4c27][n];
   ring(g,c,0,.845+n*.119,0,.534+n*.088,.096).rotation.x=pi/2;
   for(let j=0;j<7;j++){
    const u=tau*j/7+n*.338;
    oval(g,c,.591*Math.cos(u),.83+n*.127,.587*Math.sin(u),.126,.138,.717,8).rotation.y=-u
   }
  });
  a.object((n-1)*.746,-3.941,g=>{
   for(let j=0;j<6;j++)oval(g,j%2?0xeeb94a:0xffdf7c,-.369+j*.123,.098,0,.349,.166,1.671).rotation.y=Math.sin(j)*.46
  })
 }
 function animal(a,id,x,y,z,size){
  const w=wildModel(id);
  a.scene.add(w.root);w.root.scale.setScalar(size);w.root.position.set(x,y,z);
  return {w,animate(t){
   w.units.head.rotation.y=.381*Math.sin(t*1.513);
   w.units.head.rotation.x=.164*Math.sin(t*2.85);
   if(w.units.tail)w.units.tail.rotation.y=Math.sin(t*2.634)*.282;
   for(const s of [-1,1]){
    const wing=w.units['wing'+s];
    if(wing)wing.rotation.z=s*(.149+.196*Math.sin(t*4.44))
   }
   if(id===0||id===7)w.rig.position.y=Math.max(0,Math.sin(t*3.31))*.198
  }}
 }
 function signOff(a,i,bonus){
  if(!townVisits.near()||!open())return;
  const first=!care().badges?.[i],paid=care().paid!==farm.day;
  const earned=!petCentre.pet('thimble')&&first&&stamps()===3;
  a.save(()=>{
   const d=farm.clinic??={};
   if(first){(d.badges??={})[i]=farm.day;earnSkill(5)}
   if(paid){d.paid=farm.day;d.tickets=credit()+1}
   if(bonus)(d.stars??={})[i]=true;
   if(earned)(farm.petHouse??={}).thimble={name:'Thimble',home:farm.day,bond:1};
   return true
  },()=>{
   const msg=(first?'Rescue stamp! +5 XP. ':'A happy return. ')+(paid?'One vet ticket! ':'')+(bonus?'Perfect packing! ':'')+(earned?'Thimble joined your farm!':'');
   a.finish(earned?'Meet Thimble!':paid?'One vet ticket!':first?'Stamp! +5 XP':'Welcome home!',()=>desk(msg))
  })
 }
 function outdoors(i,release,bonus){
  if(!townVisits.near()||!open())return;
  const q=jobs[i],spots=[[-3.78,3.98],[3.98,1.667],[-3.6,-1.93]];
  fieldTrip.launch({title:release?'Home again':q[2],art:q[6],back:()=>brief(i),start:release?[0,-1.53]:[0,4.96],width:5.88,depth:6,build:a=>habitat(a,i),setup:a=>{
   a.view=release?{up:3.986,away:6.27,look:1.06}:{up:6.423,away:7.485,look:1.3};
   if(release){
    if(i===3)for(const s of [-1,1])find(a,3,s*2.453,-4.13);
    for(let n=0;n<3;n++)repair(a,i,n,[-2.453,2.453,4.67][n],-4.13);
    a.farmer.root.visible=a.shadow.visible=false;a.blocked=()=>true;
    const level=[.189,1.108,.202,.029][i],z=i===1?-3.526:-3.19;
    const patient=animal(a,q[0],0,level,z,[1.82,1.487,1.916,1.114][i]);
    patient.w.root.rotation.y=-.45;
    const older=animal(a,q[0],1.897,i===1?.076:level,z-1.001,[1.95,1.28,1.86,1.643][i]);
    older.w.root.rotation.y=-.897;
    a.labelText=()=>[ 'Dry and cosy','Back in the nest','Pond party','Family found'][i];
    a.point(0,-2.862,'Sign card',()=>signOff(a,i,bonus),{height:2.95,hint:'The vet says all clear!'});
    a.animate=t=>{a.mark.visible=false;patient.animate(t);older.animate(t?t+.881:0)};
    return
   }
   const marks=spots.map(([x,z])=>find(a,i,x,z)),found=new Set();
   const buddy=animal(a,q[0],.996,i===1?.837:.084,-4.531,[1.584,1.059,1.467,.997][i]);
   buddy.w.root.visible=i!==1;
   a.labelText=()=>found.size+' / 3 · '+['Leaves','Sticks','Pads','Lights'][i];
   a.clue=()=>found.size<3?'Follow the star':'Back to the clinic';
   a.blocked=p=>p.z<-2.74&&Math.abs(p.x)<2.98;
   spots.forEach(([x,z],j)=>{
    a.point(x,z,q[4],()=>{
     if(found.has(j))return;
     const n=found.size;found.add(j);
     marks[j].visible=i===3;
     repair(a,i,n,x,z);
     if(found.size===3)return a.finish('Ready for Pip!',()=>sorting(i),'Pack bag');
     a.praise(['Looking better!','Good twig!','A safe landing!','All aglow!'][i])
    },{name:['leaves','twig','pad','lamp'][i],ready:()=>!found.has(j),height:i===3?1.786:.66,approach:{x:x*.732,z:z+.78},hint:q[4]})
   });
   a.animate=t=>buddy.animate(t)
  }})
 }
 valleyBook.add('friends','heart','Wildlife clinic',()=>stamps()+' / 4 stamps · '+credit()+' vet tickets',go,open,()=>!stamps());
 return {go,credit,ticket,donkey,stamps}
})();
