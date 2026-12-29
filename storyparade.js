'use strict';
// The Hall keeps a colour for each lantern. The drawing comes from the
// original friendship choice, including memories from before the parade.
const storyParade=(()=>{
 const {near,go}=townVisits,{page}=valleyBook;
 const names=['Flower','Boot','Ramp','Umbrella','Carrot','Book','Volcano','Mountain','Chimes','Arrow'];
 const colours=[['Peach',0xff9176],['Mint',0x66eabc],['Sky',0x75cfff],['Lilac',0xd098fc],['Honey',0xffc33e]];
 const record=()=>farm.townClub?.parade||{};
 function data(){return (farm.townClub??={}).parade??={}}
 const drawing=id=>2*id+farm.friends[id].porch.choice;
 const colour=id=>record().paper?.[id];
 const made=id=>frontPorch.story(id)&&Number.isInteger(colour(id))&&!!colours[colour(id)];
 const total=()=>villagers.filter((_,i)=>made(i)).length;
 const open=()=>!!openBeds()&&!voyage&&(townClub.project()>0||!!frontPorch.told());
 const ready=()=>open()&&total()===5&&townClub.project()===4;
 const status=()=>total()+' / 5 lights · '+(record().day?'Choose a charm':ready()?'Gather at dusk':'Tell a story');
 const gold=0xffc638,red=0xb53a4c,navy=0x202750,cream=0xfff2be;
 function badge(g,i){
  const blue=0x216890,leaf=0x288459;
  if(i===0){
   for(let j=0;j<6;j++){
    const t=j*tau/6;oval(g,0xd64167,.116*Math.sin(t),.116*Math.cos(t),0,.145,.204,.04).rotation.z=-t
   }
   oval(g,gold,0,0,.024,.159,.159,.047)
  }else if(i===1){
   box(g,blue,-.058,.039,0,.182,.269,.061);box(g,red,-.058,.172,0,.225,.061,.082);
   oval(g,blue,.047,-.088,0,.351,.178,.077);box(g,navy,.021,-.152,0,.365,.047,.068);
   box(g,gold,-.054,.079,.041,.063,.054,.02)
  }else if(i===2){
   for(let j=0;j<4;j++)box(g,0x974222,-.154+j*.101,-.076+j*.062,0,.107,.154,.045);
   box(g,0x208498,0,-.153,.024,.36,.052,.044);box(g,0x66331c,0,.092,.015,.474,.039,.062,.542)
  }else if(i===3){
   rod(g,navy,[0,.084,0],[0,-.161,0],.016);oval(g,red,0,.081,0,.43,.226,.062);
   oval(g,0xff8752,0,.081,.021,.191,.232,.045);oval(g,navy,-.029,-.166,0,.087,.057,.036)
  }else if(i===4){
   tube(g,0xe55f21,0,-.064,0,.105,.013,.304);
   for(const d of [-1,0,1])oval(g,leaf,d*.072,.134,0,.075,.168,.048).rotation.z=-.668*d
  }else if(i===5){
   for(const s of [-1,1]){
    box(g,leaf,.106*s,.002,0,.203,.289,.039,.13*s);
    for(let j=-1;j<2;j++)box(g,cream,.107*s,.024+.066*j,.023,.136,.026,.016,.13*s)
   }
  }else if(i<8){
   tube(g,0x5b4c82,0,-.043,0,.038,.216,.24,5);
   tube(g,i===6?0xff4824:0x89e1fc,0,.064,0,.032,.135,.128,5);
   if(i===6)for(const s of [-1,0,1])gem(g,red,s*.1,.159-.044*Math.abs(s),0,.058,.071,.035)
  }else if(i===8){
   box(g,navy,0,.121,0,.355,.051,.047);
   for(let j=-1;j<=1;j++)box(g,j===0?red:blue,j*.128,-.031,0,.066,j===0?.307:.193,.047)
  }else{
   rod(g,navy,[-.132,-.143,0],[.099,.091,0],.034);
   gem(g,red,.097,.094,0,.262,.262,.09);gem(g,blue,-.124,-.137,0,.114,.106,.086)
  }
 }
 function lantern(g,id,shade=colour(id),symbol=drawing(id),small=false){
  const paper=colours[shade][1];
  tube(g,paper,0,0,0,.41,.41,.793,12);
  for(const d of [-1,1]){
   tube(g,red,0,.402*d,0,.467,.45,.087);
   tube(g,gold,0,.349*d,0,.428,.429,.038);
   if(!small)for(const x of [-.307,.307])rod(g,0x963944,[x,-.352,d*.289],[x,.359,d*.289],.019)
  }
  ring(g,gold,0,.44,0,.183,.024);
  gem(g,gold,0,-.523,0,.179,.19,.171);tube(g,red,0,-.655,0,.044,.121,.197,8);
  oval(g,navy,0,0,.418,.622,.639,.047,16);
  oval(g,cream,0,0,.439,.563,.577,.041,16);
  badge(group(g,0,0,.468),symbol);
  if(!small)for(let j=0;j<5;j++){
   const t=j*tau/5;
   gem(g,gold,.124*Math.sin(t),.124*Math.cos(t),-.411,.165,.287,.045).rotation.z=-t
  }
  return g
 }
 function charm(chest,id){
  if(!record().day||!Number.isInteger(id)||id<0||id>4||!made(id))return;
  const at=group(chest,.212,.119,-.413);at.rotation.y=pi;at.rotation.z=-.136;
  lantern(at,id,colour(id),drawing(id),true).scale.setScalar(.169)
 }
 function rack(g){
  if(!total())return;
  for(const id of villagers.keys())if(made(id)){
   const x=(id-2)*1.183,y=2.718+x*x*.094;
   rod(g,gold,[x,y+.41,-2.23],[x,4.91,-2.23],.027);
   lantern(group(g,x,y,-2.23),id).scale.setScalar(.765)
  }
 }
 function link(){
  if(open())option('lamp','Story parade',status(),()=>book())
 }
 function book(msg=''){
  if(!open())return;
  if(!near())return go('Story parade','lamp',()=>book());
  page('Story parade','lamp',()=>townClub.hall(),msg);
  note(total()+' / 5 lanterns · '+townClub.project()+' / 4 hall jobs. Make a light from each friend’s story. Then lead the parade!');
  if(ready()){
   if(farm.minutes>=1080)option('moon','Lead the parade','Gather all five friends at the fountain',procession);
   else beaconStory.sunset(book,near);
   if(record().day)option('star','Parade charms','First parade on day '+record().day+' · Pick one for your bag',()=>prizes())
  }
  const ids=Array.from(villagers.keys()).sort((a,b)=>(made(a)?2:frontPorch.story(a)?0:1)-(made(b)?2:frontPorch.story(b)?0:1));
  for(const id of ids){
   const name=villagers[id].name,f=farm.friends[id];
   if(!f){adventures.meetLink(id);continue}
   if(!frontPorch.story(id)){
    option(portraitKey(id),'Find '+name,(f.hearts>=2?'Ready!':f.hearts+' / 2 hearts')+' · Choose Friend time, then the story',()=>visitNeighbour(id));continue
   }
   option(portraitKey(id),name+'’s light',made(id)?'✓ '+colours[colour(id)][0]+' · '+names[drawing(id)]+' · Change':'Make it · '+frontPorch.tales[id][0],()=>plan(id))
  }
  option('town',townClub.project()===4?'See the lights':'Help finish the hall',townClub.project()===4?'Walk inside':'Visit the Community Hall',townClub.project()===4?townClub.tour:()=>townClub.hall())
 }
 function plan(id){
  const t=frontPorch.tales[id],k=farm.friends[id].porch.choice*2;
  page(villagers[id].name+'’s light',portraitKey(id),()=>book());
  note(t[0]+' · You chose “'+t[2+k]+'”.');
  note('“'+t[3+k]+'”');
  option('lamp','Choose paper','Use the arrows. Then look for the '+names[drawing(id)].toLowerCase()+' picture.',()=>build(id));
  if(made(id))option('town','See the lights','Look inside the hall',townClub.tour)
 }
 function prizes(msg=''){
  if(!near()||!ready()||!record().day)return;
  page('Parade charms','lamp',()=>book(),msg);
  note('“I can see your whole town shining from the hill. You built this together.” — Grandma');
  for(const [id,v] of villagers.entries()){
   const worn=farm.look.storyCharm===id;
   const use=option(portraitKey(id),(worn?'Put away ':'Wear ')+v.name+'’s light',colours[colour(id)][0]+' · '+names[drawing(id)],()=>{
    if(!use.isConnected||!near())return;
    const ok=estate.saveChange(()=>{
     if(worn)delete farm.look.storyCharm;else farm.look.storyCharm=id;
     return true
    });
    if(ok)changeLook();
    prizes(ok?worn?'Charm tucked away.':'On your backpack!':estate.retry())
   })
  }
  option('town','Community Hall','See the lights',townClub.tour)
 }
 function dusk(a){
  a.scene.background.setHex(0x262246);a.scene.fog.color.copy(a.scene.background);
  for(const l of a.scene.children){
   if(l.isHemisphereLight){l.color.setHex(0xffe4fe);l.groundColor.setHex(0x9f9bd1);l.intensity=1.47}
   if(l.isDirectionalLight){l.color.setHex(0xffe5b5);l.intensity=1.81}
  }
 }
 function build(id){
  if(!near()||!frontPorch.story(id))return;
  const symbol=drawing(id),back=()=>plan(id),name=villagers[id].name;
  fieldTrip.launch({title:name+'’s light',art:'lamp',back,start:[0,0],setup:a=>{
   dusk(a);a.farmer.root.visible=a.shadow.visible=false;a.blocked=()=>true;
   const at=group(a.scene,0,1.798,0),tools=[],choices=[(symbol+3)%10,(symbol+7)%10,symbol];
   let shade=made(id)?colour(id):id,stage=0,j=id%2,spin=0;
   const preview=()=>{
    at.clear();lantern(at,id,shade,stage?choices[j]:symbol);
    spin=quietMotion.matches?0:.57;a.busy=true
   };
   function turn(d){
    if(a.won)return;
    if(stage)j=(j+3+d)%3;else shade=(shade+colours.length+d)%colours.length;
    preview();spin*=d;a.message='';a.refresh()
   }
   for(const d of [-1,1]){
    const b=wardrobeElement(a.pad,'storyTurn',d<0?'‹':'›','button');
    b.setAttribute('aria-label',d<0?'Previous choice':'Next choice');b.onclick=()=>turn(d);tools.push(b)
   }
   a.shortcut=k=>{
    if(k==='arrowleft'||k==='arrowright'){turn(k==='arrowleft'?-1:1);return true}
   };
   a.tap=()=>turn(1);
   a.theme='night';
   a.flat=(b,t)=>{
    const {cx,cy,size,dot,box,sprite,tag,path}=b,r=size*.295;
    path([[cx,0],[cx,cy]],'#ffdd9e',3);dot(cx,cy,r*1.24,'#ffba4c26');
    box(cx-r*.43,cy-r*1.06,r*.86,r*2.12,'#793e38',8);
    dot(cx,cy,r*.86,'#'+colours[shade][1].toString(16),r);
    for(let s of [-1,1])dot(cx+s*r*.56,cy,r*.07,'#fff2b35c',r*.65);
    const k=stage?choices[j]:symbol;
    sprite(['flower','boot','ramp','umbrella','carrot','book','volcano','mountain','bell','next'][k],cx,cy,r);
    tag(stage?names[k]:colours[shade][0]+' paper',cx,cy+size*.4)
   };
   a.labelText=()=>a.won?name+'’s light':stage?names[choices[j]]:colours[shade][0]+' paper';
   a.point(0,0,()=>stage?'Stick it on':'Use paper',()=>{
    if(!stage){stage=1;preview();return}
    if(choices[j]!==symbol){a.message='Try '+names[symbol]+' ›';return}
    a.save(()=>{
     (data().paper??={})[id]=shade;
     return true
    },()=>{
     if(farm.look.storyCharm===id)changeLook();
     tools.forEach(b=>b.remove());
     a.finish(total()+' / 5 lit!',()=>book(),ready()?'Parade':'Next light')
    })
   },{noStar:true,hint:()=>stage?'Find '+names[symbol]:'Try the arrows'});
   a.object(0,0,g=>{
    tube(g,0x723849,0,.786,0,1.01,1.219,.37,24);
    tube(g,gold,0,.993,0,1.041,1.014,.065,24);
    for(let i=0;i<25;i++){
     const t=i*2.411,x=1.291+i%7*.23;
     gem(g,i%3===0?0x86eaff:gold,x*Math.sin(t),1.7+x*Math.cos(t),-1.3,.112,.192,.078)
    }
   });
   a.placeCamera=cam=>{
    cam.position.set(0,1.97,3.26+1.06*Math.max(0,1/cam.aspect-1)+(innerHeight<410?.63:0));
    cam.lookAt(0,1.726,0)
   };
   a.animate=(t,dt)=>{
    spin*=Math.exp(-dt*8);a.busy=Math.abs(spin)>.009;
    at.rotation.y=spin+.157*Math.sin(t*1.29);
    at.position.y=1.802+.041*Math.sin(t*2.16)
   };
   preview()
  }})
 }
 function square(a){
  dusk(a);
  const g=group(a.scene),teal=0x32647e,purple=0x37335b,brick=0x93556a;
  box(g,0x365564,0,-.267,0,52,.47,52);
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
   if(Math.hypot(i,j)>7.56)continue;
   box(g,(i+3*j)%3?0x66537d:0x77567b,i*1.21,-.076,j*1.211,1.201,.148,1.203)
  }
  const month=seasonIndex(),canopy=[0x785382,0x297059,0xa64f43,0x315589][month];
  for(let j=0;j<30;j++){
   const t=j*tau/30,x=Math.sin(t)*9.36,z=Math.cos(t)*9.36;
   if(z>5)continue;
   rod(g,purple,[x,0,z],[x,2.52,z],.145);
   for(let k=0;k<3;k++){
    const y=1.97+k*.59+.217*Math.cos(2.34*j),r=1.347-.231*k;
    tube(g,k%2?0x25416a:canopy,x,y,z,.134,r,1.651,8);
    if(month===3)tube(g,0x9eb8ea,x,y+.327,z,.097,r*.653,1.223,8)
   }
   for(const d of [-1,0,1])gem(g,d?0xffdb8a:0xff895d,x*.819+d*.38,1.993+.46*Math.cos(d+8*t),z*.819,.144,.238,.146)
  }
  for(let j=-2;j<=2;j++){
   const x=4.61*j,y=1.846+.437*(j%2);
   box(g,j%2?brick:purple,x,y,-11.77,4.39,2*y,3.81);
   tube(g,0x282754,x,2*y+.929,-11.69,.65,3.64,1.921,4).rotation.y=pi/4;
   for(const d of [-1,0,1]){
    box(g,0xffb567,x+d*1.32,2.39,-9.829,.733,1.24,.082);
    box(g,navy,x+d*1.32,2.39,-9.764,.775,.106,.081)
   }
  }
  const rand=brushSeed(3253+month);
  for(let j=0;j<84;j++){
   const x=rand()*41-20,y=rand()*10+4.1;
   gem(g,j%4===0?0xffcd6f:0xcfecff,x,y,-12.46-rand()*8,.146,.239,.197)
  }
  oval(g,0xfff4bb,-6.839,7.47,-14.98,2.806,2.806,.829,22);
  // A stepped fountain with a crown of stars.
  const z=-5.71;
  tube(g,teal,0,.245,z,1.29,1.39,.489,24);
  tube(g,0x6bdecf,0,.484,z,1.182,1.182,.043,24);
  ring(g,cream,0,.511,z,1.233,.122).rotation.x=pi/2;
  tube(g,teal,0,1.08,z,.187,.381,1.24);
  tube(g,0x64b9dc,0,1.71,z,.755,.212,.314);
  for(let j=0;j<8;j++){
   const t=tau*j/8,x=Math.cos(t),s=Math.sin(t);
   rod(g,0x95ebff,[.68*x,1.812,z+.68*s],[.92*x,.521,z+.92*s],.041);
   gem(g,gold,x*1.223,.274,z+s*1.224,.236,.309,.242)
  }
  for(let i=0;i<5;i++){
   const r=i*tau/5;gem(g,gold,.309*Math.sin(r),2.521+.309*Math.cos(r),z,.472,.899,.482).rotation.z=-r
  }
  for(const side of [-1,1])for(let j=-2;j<=2;j++){
   const f=group(g,side*6.74,0,j*2.94);
   tube(f,navy,0,1.127,0,.071,.131,2.36);tube(f,red,0,2.31,0,.489,.314,.297,8);
   tube(f,0xffd176,0,2.794,0,.401,.337,.721,8);
   tube(f,red,0,3.328,0,.117,.619,.439,8);gem(f,gold,0,3.623,0,.22)
  }
  a.pack(g)
 }
 const cast=[];
 function procession(){
  if(!ready()||!near()||farm.minutes<1080)return;
  const back=()=>book();
  fieldTrip.launch({title:'Story parade',art:'lamp',back,start:[0,5.25],width:5.52,depth:5.73,build:square,setup:a=>{
   const spots=[[-3.66,4.14],[-4.17,-.27],[-3.41,-4.22],[3.48,-3.82],[4.21,2.38]];
   const line=[],actors=[],finale=[[-2.26,-.42],[2.21,-.42],[-3.46,-3.25],[-1.16,-3.25],[1.33,-3.25]];
   const lights=a.object(0,0,g=>{
    for(let i=0;i<24;i++){
     const y=4.71+1.33*Math.sin(1.45*i),z=-7.13-1.33*Math.cos(i*3.12);
     const l=group(g,-12+i*1.073,y,z);
     tube(l,colours[colour(i%5)][1],0,0,0,.145,.162,.351,8);
     for(const d of [-1,1])tube(l,gold,0,d*.196,0,.175,.171,.06,8)
    }
   });
   lights.visible=false;
   a.speed=3.91;
   for(const [id,[x,z]] of spots.entries()){
    const npc=cast[id]??=farmer({...villagers[id],npc:true,visitor:true});
    npc.can.visible=false;npc.root.position.set(x,0,z);npc.root.rotation.y=-Math.sign(x)*.621;
    a.scene.add(npc.root);
    const shade=contact(a.scene,x,z,1.486,1.26,.046);
    const pole=a.object(x,z,g=>{
     rod(g,0xffdf97,[0,-.212,0],[0,1.482,0],.039);
     rod(g,0xf9cf81,[0,1.46,0],[.42,1.46,0],.036);
     gem(g,gold,0,1.534,0,.144,.182,.152);
     const l=lantern(group(g,.398,1.084,0),id);l.scale.setScalar(.569)
    });
    const lit=a.object(x,z,g=>{
     for(let j=0;j<6;j++){
      const t=j*tau/6;
      gem(g,j%2?cream:gold,.398+.399*Math.sin(t),1.077+.45*Math.cos(t),0,.078,.158,.068)
     }
    });
    lit.visible=false;
    const who={npc,shade,pole,lit};
    actors.push(who);
    const name=villagers[id].name;
    a.point(x,z,'Invite '+name,()=>{
     if(who.joined)return;
     who.joined=lit.visible=true;line.push(who);
     a.praise(name+' joined!')
    },{name,ready:()=>!who.joined,hint:names[drawing(id)]+' light',height:1.46,
     approach:{x:x-Math.sign(x)*1.208,z:z+.593}})
   }
   a.point(0,-5.71,'Shine!',()=>{
    if(line.length!==5)return;
    a.save(()=>{data().day??=farm.day;return true},()=>{
     a.p.set(0,0,-.184);a.farmer.root.rotation.y=0;lights.visible=true;
     a.finish('Town aglow!',()=>prizes(),'Bag charms')
    })
   },{ready:()=>line.length===5,name:'star',radius:2.34,hint:'Raise the lights',height:2.41,approach:{x:0,z:-3.71}});
   a.labelText=()=>a.won?'All together':line.length+' / 5 friends';
   a.clue=()=>line.length===5?'To the fountain!':'Follow the star';
   a.blocked=p=>p.z< -4.058;
   a.placeCamera=(cam,c,narrow)=>{
    if(a.won){
     cam.position.set(0,4.67,narrow?Math.max(7.32,6.887/cam.aspect-.674):Math.max(innerHeight<410?9.1:7.9,9.142/cam.aspect));
     cam.lookAt(0,1.39,-1.74)
    }else{
     cam.position.set(c.x,6.73,c.z+(narrow?8.153:7.939));
     cam.lookAt(c.x,1.29,c.z-.826)
    }
   };
   const palm=V();
   a.animate=(t,dt)=>{
    if(a.won)lights.position.y=quietMotion.matches?0:.32*Math.sin(t*1.45)-2.116*Math.exp(-3*(a.time-a.fx));
    let last=a.p;
    for(const [index,who] of line.entries()){
     const r=who.npc.root,p=r.position,[x,z]=a.won?finale[index]:[last.x,last.z];
     const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),gap=a.won?0:1.546;
     const step=Math.min(Math.max(0,d-gap),a.won?(quietMotion.matches?d:dt*8.92):dt*5.33);
     if(step>.002){
      r.rotation.y=Math.atan2(dx,dz);p.x+=step*dx/d;p.z+=step*dz/d
     }else if(a.won)r.rotation.y=0;
     who.walk=step>.002;last=p
    }
    a.busy=false;
    for(const {npc,shade,pole,lit,walk} of actors){
     const r=npc.root;
     npc.animate(dt,t,t&&walk?3.5:0,false,{hold:1});
     if(walk)a.busy=true;
     npc.arms[1].elbow.localToWorld(palm.set(.043,-.244,.049));
     pole.position.copy(palm);pole.rotation.y=r.rotation.y;
     pole.rotation.z=.049*Math.sin(3*t+r.position.x);
     lit.position.copy(palm);lit.rotation.copy(pole.rotation);
     shade.position.set(r.position.x,.049,r.position.z)
    }
   };
   a.dispose=()=>actors.forEach(({npc})=>npc.root.removeFromParent())
  }})
 }
 valleyBook.add('town','lamp','Story parade',status,()=>book(),open,()=>ready()&&!record().day);
 return {book,link,rack,charm}
})();
