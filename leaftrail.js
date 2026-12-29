'use strict';
// Pip's three scrap hunts lead to a woodland door beyond Pine Hollow.
const leafTrail=(()=>{
 const {page,shelf}=valleyBook;
 const sites=[2,0,1],critters=[
  ['Sunspot ladybird','lady',0xe44128,'My spots help birds remember to leave me alone.'],
  ['Honey skipper','wing',0xf6a839,'I taste leaves with my feet.'],
  ['Jade tree frog','frog',0x69ca55,'Sticky toes help me climb.'],
  ['Stream dancer','dragon',0x33bede,'My long wings can fly backwards.'],
  ['Pine stag beetle','stag',0x86553b,'My pincers look like antlers.'],
  ['Dusk moth','wing',0xc299fe,'A feathery nose helps me find flowers.'],
  ['Pearl frog','frog',0x78e0c8,'My pale throat puffs up to sing.'],
  ['Moonlace','wing',0x68cbff,'Look for the blue moons on my wings.']
 ];
 const record=()=>farm.leafTrail||{};
 function book(){
  const d=farm.leafTrail??={};
  d.seen??={};d.scraps??={};return d
 }
 const marked=i=>!!record().scraps?.[i];
 const total=()=>sites.filter(marked).length;
 const seen=i=>!!record().seen?.[i];
 const count=()=>critters.filter((_,i)=>seen(i)).length;
 const here=i=>!room&&!voyage&&dist(pos,landmarks[i])<3.35;
 const ready=()=>openBeds()>0;
 const status=()=>record().fox?'Silver fox · '+count()+' / 8 tiny friends':record().chest?'Secret Forest · Follow the silver tracks':total()===3?'Dig at Pine Hollow':total()+' / 3 pieces of the map';
 const tips=['Look for tall yellow flowers.','Look where the water bubbles.','Try the old tent under the trees.'];
 function link(i){
  if(!sites.includes(i)||!ready())return;
  option('atlas',i===1&&record().chest?'Secret Forest':'Pip’s treasure map',status(),()=>home())
 }
 function home(msg=''){
  page('Treasure map','atlas',()=>shelf('trails'),msg);
  const d=record();
  note(d.chest?'A little gate clicks open behind the pines. Follow the fox tracks to Grandma’s hidden garden.':total()===3?'The three pictures fit! Find the X near the tent at Pine Hollow.':'Pip found a torn envelope. Find the three scraps, then put Grandma’s picture back together.');
  const map=wardrobeElement(content,'ltMap');
  map.setAttribute('aria-label',status());
  for(const [j,i] of sites.entries()){
   const b=wardrobeElement(map,marked(i)?'ltFound':'','','button');
   b.innerHTML=(marked(i)?icon(['sunflower','pool','tent'][j]):'?')+'<small>'+(marked(i)?['Petals','Drops','Pines'][j]:'Piece '+(j+1))+'</small>';
   b.onclick=()=>start(i)
  }
  if(d.chest)option('pawPrint','Secret Forest',d.fox?'Visit the silver fox':'Follow three pawprints',()=>start(3));
  if(total()===3&&!d.chest)option('diamond','Dig for treasure','Pine Hollow · Match the pictures',()=>start(4));
  for(const [j,i] of sites.entries()){
   const amount=+seen(2*j)+seen(2*j+1);
   option(trailIcons[i],landmarks[i].title+(marked(i)?' ✓':''),marked(i)?amount+' / 2 tiny friends':tips[j],()=>start(i))
  }
  option('frog','Tiny friends',count()+' / 8 · Field guide',()=>album())
 }
 function album(){
  page('Tiny friends','frog',()=>home());
  note('Use the net for a quick look. Every little visitor goes straight back to the wild.');
  for(const [i,[name,type,,story]] of critters.entries()){
   const k=i>=6?3:sites[i>>1],open=k!==3||record().chest;
   option(type==='frog'?'frog':type==='wing'?'flower':'bee',seen(i)?name:'? '+(k===3?'Secret Forest':landmarks[k].title),seen(i)?'Day '+record().seen[i]+' · '+story:open?'Take a net walk':'Find Grandma’s chest',()=>start(k),!open)
  }
 }
 function start(mode){
  const i=mode>=3?1:mode;
  if(!ready()||mode===3&&!record().chest||mode===4&&total()!==3)return;
  if(!here(i))return adventures.trip('trail'+i);
  if(mode===4)return puzzle();
  const forest=mode===3,d=record();
  page(forest?'Secret Forest':landmarks[i].title,forest?'pawPrint':trailIcons[i],()=>home());
  note(forest?'Your dog can sniff out silver tracks. Follow the trail together.':'Walk to a tiny friend and tap the net. Tap a picture on the map to revisit it.');
  if(forest)option('pawPrint',d.fox?'Visit the fox':'Follow the scent',d.fox?'Look for rare frogs and moths':'Follow your dog to a hidden gate',()=>hunt(3));
  else option('atlas',marked(i)?'Take a net walk':'Find a map scrap',marked(i)?'Meet two tiny friends':tips[sites.indexOf(i)],()=>hunt(i));
  option('frog','Field guide',count()+' of 8 spotted',album)
 }
 function puzzle(step=0,msg=''){
  if(!here(1)||total()!==3||record().chest)return home();
  const labels=['Petals','Drops','Pines'],answers=[2,0,1];
  page('The old lock','diamond',()=>home(),msg);
  note('Grandma wrote, “Pines shelter the petals. Water drops come last.”');
  note('Lock · '+answers.map((n,i)=>i<step?labels[n]:'○').join('  ›  '));
  for(const [i,name] of labels.entries()){
   const row=option(['sunflower','pool','tent'][i],name,'',()=>{
    if(!row.isConnected)return;
    if(answers[step]!==i)return puzzle(step,'Try '+labels[answers[step]].toLowerCase()+' next.');
    if(step<2)return puzzle(step+1);
    hunt(4)
   },answers.slice(0,step).includes(i))
  }
 }
 function clearing(a,k){
  const g=group(a.scene),r=brushSeed(941+k),deep=k===3,honey=k===2;
  a.scene.background.set(deep?0x90acbd:0x94d6ef);a.scene.fog=new T.Fog(deep?0x86aebb:0xcdeadc,13,35);
  box(g,deep?0x568863:honey?0x91c55a:0x75ac66,0,-.2,0,44,.4,44);
  for(let j=0;j<63;j++){
   const x=r()*34-17,z=r()*28-19;
   if(Math.abs(x)<8.35&&z>-8.6||z>3&&Math.abs(x)<11||deep&&Math.abs(x)<3.2&&z>-14)continue;
   valleyWorks.pine(g,x,z,.78+r()*1.47)
  }
  for(let j=0;j<55;j++){
   const x=r()*17-8.5,z=r()*14-8;
   if(Math.abs(x)<5.6&&z>-5.5)continue;
   const h=.22+r()*(honey?.86:.38);
   tube(g,0x3e7e49,x,h*.5,z,.033,.05,h,5);
   for(let n=0;n<6;n++){
    const m=n*pi/3;
    gem(g,deep?0x8af9f1:honey?0xffcc2c:0xfff5cb,x+Math.cos(m)*.14,h+Math.sin(m)*.14,z,.18,.18,.093)
   }
   gem(g,0x97502c,x,h,z+.045,.193,.193,.147)
  }
  const path=new T.Shape(),sway=z=>Math.sin(z*.753)*.42;
  for(let j=0;j<=64;j++){
   const z=7-j*.22;
   if(!j)path.moveTo(sway(z)-1,z);
   else path.lineTo(sway(z)-1+r()*.128,z)
  }
  for(let j=64;j>=0;j--){const z=7-j*.22;path.lineTo(sway(z)+1-r()*.147,z)}
  const strip=new T.ShapeGeometry(path);
  shape(g,strip,deep?0x849178:0xc9b57e,0,.014,0).rotation.x=-pi/2;
  for(let j=0;j<170;j++){
   const z=r()*15-7.5,x=sway(-z)+(r()-.5)*2.47;
   oval(g,deep?0xa1a47f:j%2?0xdccc9a:0xbda370,x,.025,z,.043+r()*.11,.012,.067)
  }
  for(let j=0;j<150;j++){
   const z=r()*14-7,x=(1.47+r()*6)*(j%2?1:-1);
   for(const s of [-1,1])gem(g,deep?0x3b7b66:j%2?0x689633:0xacd56a,x+s*.042,.083,z,.068,.152+r()*.21,.11).rotation.z=-s*.46;
   if(j%3===0)gem(g,honey?0xffdd6b:deep?0xa4eee5:0xf3eea5,x,.176,z,.13)
  }
  for(let j=0;j<32;j++){
   const x=(j%2?1:-1)*(6.72+r()*1.5),z=4-r()*12;
   oval(g,deep?0x2f6c60:0x649539,x,.37,z,1.68,.93,1.65,8);
   gem(g,deep?0x408973:0x80ab45,x-.1,.74,z,.98,.72,1.23);
   if(j%2===0)gem(g,0xf39073,x,.98,z+.368,.19)
  }
  if(k===0){
   for(let i=-5;i<=5;i++)gem(g,0x637980,i*1.4,1.15,-9,3.16,4+r()*4,2.96,1);
   for(let i=-3;i<=3;i++)box(g,i%2?0x9ce8ff:0x54bcff,i*.49,2.26,-7.52,.53,4.7,.38);
   oval(g,0x45a7ca,0,.042,-7.42,11,.03,2.45);
   for(let j=0;j<18;j++)gem(g,0xbff6ff,r()*4-2,.094,-6.89+r()*.86,.79,.21,.52)
  }else if(deep){
   for(const x of [-1.72,1.72]){
    tube(g,0x694c39,x,1.69,-6.35,.186,.237,3.38);
    for(let i=0;i<4;i++)gem(g,0x55a378,x,1.26+i*.51,-6.2,.63,.61,.53)
   }
   rod(g,0x96683d,[-1.88,3.31,-6.35],[1.88,3.31,-6.35],.19);
   for(let i=-5;i<=5;i++)gem(g,i%2?0x626ca7:0xff9eae,i*.34,3.34,-6.1,.41,.43,.24);
   for(let i=0;i<6;i++)oval(g,0xbc7954,0,.06,-7.2-i*.7,3.72,.18,.6)
  }else if(!honey){
   for(const s of [-1,1]){
    box(g,0xef9142,4+s*.85,1.12,-6.59,.135,2.93,3.44,s*.63);
    rod(g,0x74422a,[4+s*1.83,.05,-5.02],[4-s*.27,2.89,-5.02],.077)
   }
  }
  a.pack(g);strip.dispose()
 }
 function tiny(a,i,x,z){
  const [,kind,c]=critters[i],legs=0x392b40,green=kind==='frog',flutter=kind==='wing'||kind==='dragon';
  const core=group(a.scene,x,green?.3:flutter?1.26:.32,z),g=group(core),wings=[];
  if(green){
   oval(g,c,0,0,0,.79,.51,.78);
   oval(g,0xfff4bb,0,-.03,.21,.62,.382,.51);
   oval(g,c,0,.238,.237,.84,.451,.616);
   for(const s of [-1,1]){
    oval(g,c,s*.35,-.071,-.08,.306,.35,.49);
    oval(g,0xfff8db,s*.224,.433,.33,.248);
    oval(g,legs,s*.224,.44,.414,.153);gem(g,white,s*.204,.47,.495,.04);
    for(let n=0;n<3;n++)rod(g,c,[s*.26,-.143,.215],[s*(.17+n*.112),-.23,.46],.043)
   }
   rod(g,legs,[-.165,.18,.53],[.165,.18,.53],.014)
  }else{
   oval(g,flutter?legs:c,0,0,0,flutter?.23:.7,flutter?.25:.464,kind==='dragon'?1.36:.827);
   oval(g,legs,0,.026,.358,.426,.356,.34);
   for(const s of [-1,1]){
    oval(g,white,s*.106,.074,.492,.114);oval(g,legs,s*.106,.08,.543,.06);
    rod(g,legs,[s*.117,.159,.37],[s*.29,.362,.51],.019);
    if(flutter){
     const wing=group(core);
     oval(wing,c,s*.346,.041,.18,.774,.126,.59);
     oval(wing,kind==='dragon'?0x81e6ef:c,s*.32,.04,-.186,.58,.101,.576);
     oval(wing,0xfff5ca,s*.519,.102,.207,.19,.036,.211);
     oval(wing,legs,s*.52,.125,.207,.109,.045,.117);
     a.pack(wing);wings.push([wing,s])
    }else{
     for(let n=0;n<3;n++){
      rod(g,legs,[s*.15,-.028,n*.194-.253],[s*.49,-.222,n*.28-.3],.039);
      if(kind==='lady')oval(g,legs,s*.165,.187,n*.197-.21,.138,.087,.113)
     }
     if(kind==='stag'){
      rod(g,legs,[s*.12,0,.44],[s*.24,.191,.72],.047);
      rod(g,legs,[s*.24,.191,.72],[s*.066,.234,.829],.041)
     }
    }
   }
  }
  a.pack(g);const shade=contact(a.scene,x,z,1.18,.93,.05);
  return {root:core,animate:t=>{
   const n=t*2.4+i;
   shade.visible=core.visible;core.rotation.y=Math.sin(n*.68)*.437;
   core.position.y=green?.3+Math.pow(Math.max(0,Math.sin(n)),5)*.72:flutter?1.23+Math.sin(n)*.21:.3;
   for(const [w,s] of wings)w.rotation.z=s*(.74+.622*Math.sin(n*5))
  }}
 }
 function fox(a,x,z,shade=true){
  const coat=0xb1c4d4,cream=0xfff5e6,tip=0x383c59;
  const f=a.object(x,z,g=>{
   oval(g,coat,0,.58,0,.72,.74,1.26);
   oval(g,cream,0,.614,.349,.694,.739,.73);
   for(const s of [-1,1]){
    oval(g,tip,s*.205,.267,.254,.154,.52,.176);
    oval(g,coat,s*.24,.338,-.288,.365,.627,.533);
    tube(g,tip,s*.293,1.429,.456,.032,.218,.619,4).rotation.z=-s*.28;
    gem(g,0xf4a296,s*.325,1.461,.566,.213,.377,.121)
   }
   oval(g,coat,0,1.17,.464,.991,.761,.735,14);
   oval(g,cream,0,1.019,.713,.753,.428,.53);
   for(const s of [-1,1]){
    oval(g,tip,s*.197,1.22,.791,.108,.13,.105);
    oval(g,white,s*.199,1.24,.833,.037)
   }
   oval(g,tip,0,1.077,.961,.163,.145,.14);
   oval(g,coat,-.539,.282,-.046,1.323,.509,.549).rotation.z=-.2;
   oval(g,cream,-1.066,.418,-.046,.595,.404,.41).rotation.z=-.28
  });
  if(shade)contact(a.scene,x,z,1.71,1.46,.043);return f
 }
 function hunt(k){
  const i=k>=3?1:k;
  if(!ready()||!here(i)||k===3&&!record().chest||k===4&&(record().chest||total()!==3))return home();
  const forest=k===3,dig=k===4,back=()=>home();
  fieldTrip.launch({title:forest?'Secret Forest':dig?'The big dig':'Net walk',art:forest?'pawPrint':dig?'diamond':'frog',back,
   build:a=>clearing(a,dig?1:k),setup:a=>{
    const crits=[],points=[[-3.63,1.43],[3.62,-2.81]];
    const guide=a.dog();
    if(dig){
     let depth=0;
     const x=-1.87,z=-3.46;
     const mound=a.object(x,z,g=>{
      oval(g,0xbf814c,0,.17,0,2.41,.54,1.92);
      for(const s of [-1,1])box(g,0xe45730,0,.46,0,1.19,.126,.147).rotation.y=s*.82
     });
     const chest=a.object(x,z,g=>{
      box(g,0x995336,0,.478,0,1.41,.86,.912);
      for(const s of [-1,1])box(g,0xffc555,s*.457,.52,0,.124,.908,.943);
      box(g,0xffb637,0,.54,.46,.276,.34,.077);
      gem(g,0x3be1af,0,.556,.536,.182)
     });
     chest.visible=false;
     a.labelText=()=>depth<3?'Dig · '+depth+' / 3':'Grandma’s chest';
     a.clue=()=> 'Follow the dog to the red X';
     guide.target={x:x+1.18,z:z+.39};
     a.point(x,z,()=>depth<3?'Dig':'Open chest',()=>{
      if(depth<3){
       depth++;mound.scale.y=1-depth*.308;chest.visible=true;chest.position.y=-(3-depth)*.24;
       return a.praise(['','A corner!','A golden clasp!','You did it!'][depth])
      }
      a.save(()=>{
       if(record().chest)return false;
       book().chest=farm.day;earnSkill(8);return true
      },()=>a.finish('Forest key! +8 XP',()=>home('Grandma left a key and a silver pawprint.')))
     },{name:'X'});
     return
    }
    const net=a.object(0,0,g=>{
     rod(g,0x95532d,[0,0,0],[.83,.19,0],.048);
     ring(g,0xffc64d,1.25,.19,0,.42,.04).rotation.y=0;
     for(let n=0;n<12;n++){
      const u=n*pi/6;
      rod(g,0xfffbcb,[1.25+Math.cos(u)*.42,.19+Math.sin(u)*.42,0],[1.24,-.057,-.53],.015)
     }
    });net.visible=false;
    let cast=-10;
    const first=forest?6:sites.indexOf(k)*2;
    const found=new Set();
    let trail=0;
    function change(){
     const t=a.target();
     guide.target=t?{x:t.x+1.1,z:t.z+.17}:null;
     if(!t)return a.finish('All found! '+count()+' / 8 in your guide');
     a.refresh()
    }
    if(!forest&&!marked(k)){
     const x=.62,z=-4.59;
     const page=a.object(x,z,g=>{
      box(g,0x734735,0,.53,0,.191,1.07,.185);
      box(g,0xffecbd,0,1.19,0,1.15,.849,.113);
      for(const s of [-1,1])box(g,0xd75d3d,0,1.17,.079,.679,.113,.027,s*.79);
      for(const y of [.81,1.59])rod(g,0xc99251,[-.679,y,0],[.679,y,0],.096)
     });
     a.point(x,z,'Take scrap',()=>a.save(()=>{
      if(marked(k))return false;
      book().scraps[k]=farm.day;earnSkill(2);return true
     },()=>{page.visible=false;a.praise('Piece '+total()+' / 3 · +2 XP');change()}),{name:'scrap',ready:()=>!marked(k),height:1.65})
    }
    if(forest){
     const silver=fox(a,0,-5.34);
     const steps=[[-1.9,2.9],[2,.02],[-2.4,-2.85]];
     for(const [j,[x,z]] of steps.entries()){
      const pad=a.object(x,z,g=>{
       oval(g,0xecd9a9,0,.05,0,1.32,.02,1.27);
       oval(g,0x724a40,0,.079,.146,.66,.02,.483);
       for(const n of [-1,0,1])oval(g,0x723e45,n*.289,.079,-.225+Math.abs(n)*.072,.224,.02,.297)
      });
      a.point(x,z,'Sniff here',()=>{
       if(dist2Dog(guide)>1.1)return a.praise('Wait for your dog');
       trail++;pad.visible=false;a.praise(trail===3?'A silver tail!':'Woof! Another track!');change()
      },{name:'tracks',ready:()=>trail===j})
     }
     a.point(0,-5.34,'Say hello',()=>{
      if(record().fox){trail++;a.praise('The fox remembers you!');change();return}
      a.save(()=>{book().fox=farm.day;earnSkill(12);return true},()=>{
       trail++;a.praise('Silver fox · +12 XP');change()
      })
     },{name:'fox',height:1.74,ready:()=>trail===3});
     crits.push({animate:t=>{silver.rotation.y=Math.sin(t)*.24}})
    }
    const set=[0,1].sort((u,v)=>+seen(first+u)-+seen(first+v));
    for(const j of set){
     const id=first+j,[x,z]=points[j],c=tiny(a,id,x,z);crits.push(c);
     const release=fresh=>{
      cast=a.time;net.position.copy(a.p);net.position.y=.93;net.rotation.y=Math.atan2(a.p.z-z,x-a.p.x);
      found.add(id);c.root.visible=false;
      a.praise(critters[id][0]+(fresh?' · +3 XP':' ✓'));change()
     };
     a.point(x,z,'Sweep net',()=>{
      if(seen(id))return release(false);
      a.save(()=>{book().seen[id]=farm.day;earnSkill(3);return true},()=>release(true))
     },{name:critters[id][1]==='frog'?'frog':'bug',ready:()=>!found.has(id)&&(!forest||trail===4),hint:'Gently catch and release'})
    }
    a.labelText=()=>forest&&trail<4?'Fox trail · '+Math.min(3,trail)+' / 3':!marked(k)&&!forest?'Map · '+total()+' / 3':'Net walk · '+found.size+' / 2';
    a.clue=()=>forest&&trail<4?'Follow your dog':'Drag to walk to the star';
    a.animate=t=>{
     const u=(a.time-cast)/.67;net.visible=u<1&&!quietMotion.matches;
     if(net.visible)net.rotation.z=.9-1.61*Math.sin(u*pi);
     crits.forEach(c=>c.animate(t))
    };
    change()
   }
  })
 }
 function dist2Dog({dog,target}){return dist(dog.root.position,target)}
 valleyBook.add('trails','atlas','Treasure map',status,()=>home(),ready,()=>!record().fox);
 valleyBook.add('keepsakes','frog','Tiny friends',()=>count()+' / 8 in your guide',album,ready);
 return {link,home,album,count,critters,seen,fox,clearing,tiny}
})();
