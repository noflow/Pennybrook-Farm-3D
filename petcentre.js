'use strict';
// The centre shares the outdoor trail with Biscuit. A second pet never
// changes the puppy’s name, medals, games or place on the porch.
const petCentre=(()=>{
 const {page,shelf}=valleyBook;
 const pets={
  marmalade:['Marmalade','Tabby kitten','Chases butterflies and climbs on the bed.','Yarn','Shell','Prrrr! A sunny little loaf.'],
  pepper:['Pepper','Sheepdog','Chases a red ball. Loves a job.','Ball','Yarn','Woof! Ready for work.'],
  clover:['Clover','Patch bunny','Will hop for a crunchy carrot.','Carrot','Ball','Look at that happy hop!'],
  pebble:['Pebble','Pond turtle','Follows a yellow shell in the shallows.','Shell','Yarn','A shy head pops out.'],
  thimble:['Thimble','Miniature donkey','A carrot is the perfect treat.','Carrot','Yarn','A joyful little hee-haw!'],
  ink:['Inky','Black rabbit','Finds carrots even in the dark.','Carrot','Shell','Flip! A little moon jump.']
 };
 const keys=Object.keys(pets),adoptable=keys.filter(id=>id!=='thimble');
 // Loads without this chapter have no extra pets or saved settings.
 for(const k of keys){
  const p=farm.petHouse?.[k];if(!p?.home||typeof p!=='object')continue;
  p.name=safeName(p.name)||pets[k][0];
  p.bond=Number.isInteger(p.bond)?clamp(p.bond,0,10):0
 }
 const book=()=>farm.petHouse||{};
 const pet=k=>keys.includes(k)&&book()[k]?.home?book()[k]:null;
 const name=k=>pet(k)?.name||pets[k]?.[0]||farm.pals.dog.name;
 const active=()=>pet(book().walk)?book().walk:'';
 const stay=()=>!active()&&!!farm.pals.dog.stay;
 const total=()=>adoptable.filter(pet).length;
 const inky=()=>!!pet('ink')||adoptable.some(k=>pet(k)?.bond>=6);
 const price=k=>!total()||k==='ink'?0:25;
 const cache=new Map();
 function model(k,walk=false){
  if(k==='thimble')return vetClub.donkey(walk);
  const turtle=k==='pebble',rabbit=k==='clover'||k==='ink',cat=k==='marmalade',pup=k==='pepper';
  const body=turtle?0x88bf58:k==='ink'?0x343344:cat?0xf4ab4c:pup?0x343747:0xfff3e0;
  const trim=turtle?0x348363:cat?0xb95b28:k==='ink'?0x514964:pup?0xf8f3e3:0xb7683f;
  const milk=0xfff3d5,pink=0xed9b90,coal=0x251c29;
  let base=cache.get(k);
  if(!base){
   base=group(null);cache.set(k,base);
   const part=(id,x,y,z)=>{const g=group(base,x,y,z);g.name=id;return g};
   const y=turtle?.274:rabbit?.332:pup?.505:.421;
   const trunk=part('body',0,y,0),h=part('head',0,y+(turtle?.026:rabbit?.234:.323),turtle?.46:rabbit?.241:.352);
   oval(trunk,body,0,0,0,rabbit?.634:.544,rabbit?.586:.534,rabbit?.673:.884,14);
   if(turtle){
    oval(trunk,0xffd991,0,-.085,.016,.752,.291,.974);
    oval(trunk,trim,0,.059,-.033,.861,.506,1.04,14);
    oval(trunk,0xbbe25a,0,.28,-.035,.341,.124,.417);
    for(let i=0;i<8;i++)oval(trunk,i%2?0x94c84f:0x66a943,.277*Math.sin(i*pi/4),.204,-.03+.354*Math.cos(i*pi/4),.236,.119,.24)
   }else{
    oval(trunk,milk,0,-.011,rabbit?.19:.249,.423,.441,.457);
    if(k==='clover')oval(trunk,trim,-.196,.085,-.081,.291,.391,.472);
    if(cat)for(let j=0;j<3;j++)oval(trunk,trim,0,.132,j*.146-.236,.481,.31,.065);
    tube(trunk,pup?0x39b3ad:k==='ink'?0x975fe5:0xe05752,0,.157,.303,.223,.251,.109)
   }
   const a=turtle?.379:rabbit?.522:.583;
   oval(h,body,0,0,0,a*1.096,a*.883,a,16);
   if(pup)oval(h,trim,0,0,.187,.127,.416,.265);
   for(const s of [-1,1]){
    if(rabbit){
     const outer=k==='clover'&&s<0?trim:body;
     oval(h,outer,s*.145,.357,0,.171,.562,.182).rotation.z=-s*.195;
     oval(h,pink,s*.145,.368,.058,.101,.391,.089).rotation.z=-s*.195
    }else if(cat){
     tube(h,body,s*.195,.244,-.002,.009,.146,.294,4).rotation.z=-s*.201;
     tube(h,pink,s*.195,.236,.05,.006,.092,.206,4).rotation.z=-s*.201;
     for(let j=0;j<2;j++)rod(h,milk,[s*.077,-.069+j*.042,.282],[s*.384,-.1+j*.095,.29],.009)
    }else if(pup){
     oval(h,0x272836,s*.282,.053,-.019,.17,.423,.266).rotation.z=-s*.343;
     oval(h,0xca7642,s*.138,.122,.218,.103,.053,.075)
    }
    if(!turtle)oval(h,milk,s*.067,-.079,a*.451,.176,.134,.123,12);
    const u=s*a*.247;
    oval(h,k==='ink'?0xf5c375:milk,u,.024,a*.406,.116,.134,.066);
    oval(h,coal,u,.021,a*.451,.087,.107,.067);
    oval(h,white,u-.012,.046,a*.502,.027);
    if(turtle)oval(h,0xfcc539,u,-.048,.144,.107,.041,.081)
   }
   if(!turtle)oval(h,pup?coal:pink,0,-.045,a*.568,.091,.063,.065);
   else oval(h,trim,0,-.05,.181,.089,.018,.036);
   const tail=part('tail',0,y,-(rabbit?.302:.381));
   if(rabbit||turtle)oval(tail,k==='ink'?trim:turtle?body:milk,0,.104,-.033,.222);
   else{
    rod(tail,body,[0,0,0],[0,.294,-.296],.06);
    rod(tail,body,[0,.27,-.281],[0,cat?.659:.47,-.346],.061);
    oval(tail,milk,0,cat?.666:.467,-.345,.134,.213,.132)
   }
   for(const s of [-1,1])for(const d of [-1,1]){
    const leg=part('leg'+s+','+d,s*(turtle?.264:.151),y-.051,d*(rabbit?.147:.257));
    const l=y-.127;
    oval(leg,body,0,-l*.41,0,rabbit?.242:.145,l+.11,rabbit?.244:.143);
    oval(leg,turtle?body:k==='ink'?trim:milk,0,-l,.039,.169,.146,.228)
   }
   const medal=part('badge',0,y+(turtle?.319:.046),turtle?0:.491);
   oval(medal,0xffbd1a,0,0,0,.144,.15,.063);
   gem(medal,white,0,0,.034,.057);
   for(const c of base.children)bake(c,false,coatPaint)
  }
  const root=group(null),rig=base.clone();root.add(rig);
  const {head,tail,badge}=Object.fromEntries(rig.children.map(c=>[c.name,c]));
  const feet=rig.children.filter(c=>c.name.startsWith('leg')).map(leg=>{
   const [s,d]=leg.name.slice(3).split(',').map(Number);
   return {leg,s,d}
  });
  function animate(t,speed=0,joy=false){
   t=quietMotion.matches?0:t;
   const move=quietMotion.matches?0:Math.min(1,speed*.415);
   const step=t*(6+Math.min(5,speed)),hop=Math.abs(Math.sin(step*.67))*move;
   head.rotation.z=Math.sin(t*2.1)*.119+(joy?.236:0);
   head.rotation.x=Math.sin(t*2.9)*.076+move*.12;
   head.rotation.y=.287*Math.sin(t*1.613)*(1-move);
   if(turtle)head.position.z=.411+.055*Math.sin(t*2.52)+(joy?.09:0);
   tail.rotation.y=(joy?.73:.39)*Math.sin(t*(pup?8.6:3.9));
   tail.rotation.x=.194*Math.cos(t*3.6);
   rig.position.y=(rabbit?.192:.036)*hop+(joy&&!turtle?.204*Math.abs(Math.sin(t*7.5)):0);
   for(const {leg,s,d} of feet)leg.rotation.x=rabbit?d*hop*.826:s*d*move*.587*Math.sin(step);
   badge.visible=pet(k)?.bond>=6
  }
  animate(0);
  return {root,animate}
 }
 function walker(){
  const biscuit=puppy(),root=group(scene);
  biscuit.root.removeFromParent();
  let id,chosen;
  const swap=()=>{
   const k=active();
   if(k===id)return;
   root.clear();id=k;
   chosen=k?model(k,true):biscuit;
   root.add(chosen.root);chosen.animate(0,0,false)
  };
  swap();
  return {root,biscuit,swap,dress:biscuit.dress,animate(t,s,j){swap();chosen.animate(t,s,j)}}
 }
 const canTravel=()=>!voyage&&!greenroads.driving&&!machinery.active&&!doorMotion;
 const visit=()=>chapter()>=3&&!voyage;
 const go=()=>townVisits.go('Adoption centre','pawPrint',()=>desks());
 function setWalker(k){
  if(!canTravel()||k&&!pet(k))return false;
  const ok=estate.saveChange(()=>{
   if(farm.petHouse)farm.petHouse.walk=k;
   if(!k)farm.pals.dog.stay=false;
   return true
  });
  if(ok){cancelFetch();petUntil=0;dog.swap();resetPuppy();dirty=true}
  return ok
 }
 function call(fn){
  const k=active();
  option('dog','Call '+name(''),canTravel()?(k?name(k)+' will rest at home':'Follow me'):'Hop off your vehicle first',()=>{
   if(!setWalker(''))return fn(estate.retry());
   fn(name('')+' is coming along!')
  },!canTravel())
 }
 function kennel(msg=''){
  if(!visit())return;
  page('My pets','pawPrint',()=>shelf('friends'),msg);
  note('Choose a walking buddy. The others can play with you at home.');
  const k=active();
  option('dog',name(''),k?'Puppy · Resting':stay()?'Puppy · At home':'Puppy · Walking with you',()=>petPanel('dog'));
  for(const id of keys){
   const p=pet(id);if(!p)continue;
   option('pawPrint',p.name+' · '+p.bond/2+' ♥',pets[id][1]+(id===k?' · Walking with you':''),()=>card(id))
  }
  option('town','Adoption centre',total()?total()+' of 5 adopted · Visit the square':'Visit the square · First adoption is free',go);
  peekaboo.link(()=>kennel());
  if(!inky())note('A black rabbit visits the centre once an adopted pet has three hearts.');
  littleMenu.tidy()
 }
 function desks(msg=''){
  if(!townVisits.near()||!visit())return;
  page('Adoption centre','pawPrint',()=>kennel(),msg);
  note(farm.coins+' coins · Play before you decide. '+(total()?'Every pet has their own games.':'Your first adoption is free.'));
  for(const k of adoptable){
   const own=pet(k);
   if(k==='ink'&&!inky())continue;
   option(k==='pepper'?'dog':'pawPrint',name(k)+' · '+pets[k][1],own?'At home · '+own.bond/2+' hearts':pets[k][2]+' '+(price(k)?price(k)+' coins':'Free'),()=>own?card(k):meet(k))
  }
  if(!inky())note('Three hearts with an adopted friend will bring a new face here.');
  option('home','My pets','Choose a walking buddy',()=>kennel());
  littleMenu.tidy()
 }
 function meet(k,msg=''){
  if(!townVisits.near()||pet(k)||k==='ink'&&!inky())return;
  page('Meet '+name(k),'pawPrint',()=>desks(),msg);
  note(pets[k][1]+' · '+pets[k][2]);
  note('Say hello, pick the favourite and bring it back. No timer. '+(price(k)?'Adoption costs '+price(k)+' coins.':'Adoption is free.'));
  if(!book().met?.[k])option('heart','Meet in the garden','Play together first',()=>garden(k));
  if(book().met?.[k]){
   const cost=price(k);
   option('pawPrint','Adopt '+name(k),cost?cost+' coins · You have '+farm.coins:'Free · Welcome home!',()=>{
    if(!townVisits.near()||pet(k)||!book().met?.[k]||price(k)!==cost||farm.coins<cost)return;
    const ok=estate.saveChange(()=>{
     farm.coins-=cost;
     farm.petHouse[k]={name:pets[k][0],home:farm.day,bond:1,play:farm.day};
     return true
    });
    if(!ok)return meet(k,estate.retry());
    card(k,'Welcome home, '+name(k)+'! Tap Walk together or choose a nickname.')
   },farm.coins<cost);
   option('ball','Play again','Find the favourite',()=>garden(k));
   option('exit','Maybe later','We’ll remember you',()=>desks())
  }
 }
 function card(k,msg=''){
  const p=pet(k);if(!p)return kennel();
  page(p.name,'pawPrint',()=>kennel(),msg);
  bondBar(p);
  note(pets[k][1]+' · '+pets[k][2]+(p.bond>=6?' Golden tag earned!':' At three hearts, earn a golden tag.'));
  const walking=active()===k;
  if(!walking){
   option('boot','Walk together',canTravel()?'Bring '+p.name+' with you':'Leave your vehicle first',()=>{
    if(!setWalker(k))return card(k,estate.retry());
    closePanel();tell(p.name+' is following you!','heart')
   },!canTravel())
  }else call(m=>card(k,m));
  option('heart',k==='pebble'?'Say hello':'Pet '+p.name,p.care===farm.day||p.bond===10?'Again for fun':'Daily care · +½ heart',()=>{
   if(p.care!==farm.day&&!estate.saveChange(()=>{p.care=farm.day;p.bond=Math.min(10,p.bond+1);return true}))return card(k,estate.retry());
   if(walking){
    closePanel();petUntil=clock+1.68;dirty=true;
    if(dist(pos,dogPos)<2.26)perform(dogPos,'pet');
    celebrate(dogPos,dogPos.y+1.07,'heart');tell(pets[k][5],'heart')
   }else card(k,pets[k][5])
  });
  option('ball','Pocket games','Play the six classic games',()=>schoolhouse.pets(p,()=>card(k)));
  petSchool.link(k);
  option('ball','Play together',p.play===farm.day||p.bond===10?'Again for fun':'Find the favourite · +½ heart',()=>garden(k),!canTravel());
  option('hat','Change name',p.name,()=>rename(k));
  option('pawPrint','My pets','Switch walking buddies',()=>kennel());
  littleMenu.shelf(['boot','heart','ball'])
 }
 function rename(k){
  const p=pet(k);
  dialog('Name your friend','pawPrint','petPage');simpleUI.returnTo(()=>card(k));
  note('Use a nickname. Keep personal details private.');
  const input=document.createElement('input');
  input.value=p.name;input.maxLength=14;input.autocomplete='off';
  input.setAttribute('aria-label','Pet nickname');content.append(input);
  const accept=option('heart','Save name','Up to 14 letters',()=>{
   const n=safeName(input.value);if(!n||!accept.isConnected)return;
   const ok=estate.saveChange(()=>{p.name=n;return true});
   card(k,ok?'Hello, '+n+'!':estate.retry())
  });
  input.oninput=()=>accept.disabled=!safeName(input.value);
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();accept.click()}};
  input.focus();input.select()
 }
 function toy(g,item){
  if(item==='Carrot'){
   tube(g,0xff8830,0,.254,0,.159,.015,.464);
   for(const d of [-1,0,1])oval(g,0x6dbc39,d*.093,.527,0,.096,.308,.158).rotation.z=-d*.621
  }else if(item==='Shell'){
   for(let j=-3;j<=3;j++)oval(g,j%2?0xffd463:0xffee9e,j*.079,.252,0,.147,.462,.213).rotation.z=-j*.197
  }else{
   const yarn=item==='Yarn';
   oval(g,yarn?0x8952ae:0xda4237,0,.251,0,.5);
   for(let i=0;i<(yarn?4:1);i++){
    const band=ring(g,yarn?0xfab9f6:0xffed96,0,.251,0,.247,.019);
    band.rotation.set(i*.93,.687*i+.385,.59)
   }
  }
 }
 function paddock(a,turtle){
  const r=brushSeed(122);
  a.object(0,0,g=>{
   box(g,0x8bc854,0,-.178,0,37,.35,37);
   tube(g,0xe2c277,0,.012,0,2.374,2.374,.021,24);
   if(turtle)tube(g,0x52abc3,0,.022,0,1.698,1.698,.033,24);
   else{
    tube(g,0xb84649,0,.034,0,1.297,1.297,.038,24);
    for(let j=-2;j<3;j++)for(let i=-2;i<3;i++)if((i+j)%2&&i*i+j*j<6)box(g,0xffdcc7,i*.452,.059,j*.452,.434,.021,.433)
   }
   for(const s of [-1,1]){
    for(let i=-5;i<=5;i++){
     box(g,0xffdfaf,s*7,.513,i*1.399,.22,1.04,.223);
     box(g,0xffdfaf,i*1.399,.513,s*7,.222,1.04,.223)
    }
    for(const y of [.37,.81]){
     box(g,0xc08553,s*7,y,0,.165,.176,14);
     box(g,0xc08553,0,y,s*7,14,.176,.165)
    }
    for(let j=0;j<7;j++){
     valleyWorks.pine(g,s*9.4,-10+3.19*j,.896+r()*.819,seasonIndex()===3);
     if(s<0)valleyWorks.pine(g,-10+3.19*j,-10,.97+r()*.887,seasonIndex()===3)
    }
    for(let j=0;j<17;j++){
     const x=6.2*s,z=r()*12-6;
     gem(g,0x5b9845,x,.192,z,.816,.729,.813,1);
     oval(g,j%2?0xff9993:0xffc92e,x,.517,z,.234)
    }
   }
   box(g,0xf3a859,0,1.01,-6.56,3.13,2.08,2.06);
   oval(g,0x773b2b,0,.874,-5.553,1.588,2.05,.19);
   box(g,0x773b2b,0,.461,-5.532,1.553,.94,.145);
   for(const s of [-1,1])box(g,0x2e7461,s*.897,2.285,-6.56,2.145,.192,2.711,-s*.415)
  })
 }
 function garden(k){
  const home=pet(k),turtle=k==='pebble',back=home?()=>card(k):()=>meet(k);
  if(!home&&!townVisits.near())return;
  fieldTrip.launch({title:name(k),art:'pawPrint',start:[0,3.64],back,build:a=>paddock(a,turtle),setup:a=>{
   const buddy=model(k),b=buddy.root;
   a.scene.add(b);b.position.set(0,.11,0);b.scale.setScalar(1.44);
   const shade=contact(a.scene,0,0,1.653,1.638,.095);
   const [,kind,,,other,praise]=pets[k],fav=pets[k][3],side=(farm.day+keys.indexOf(k))%2?-1:1;
   let step=0;
   a.view={up:5.11,away:6.47,look:.826};
   a.labelText=()=>[kind,'Find '+fav,'Take it back',name(k)][step];
   a.clue=()=>['Come say hello!',pets[k][2],'Play together!','Happy friend'][step];
   const objects=[fav,other].map((item,i)=>{
    const x=3.49*side*(i?-1:1);
    return a.object(x,-2.381,g=>{
     tube(g,0xf9e39c,0,.042,0,.727,.698,.084);toy(g,item)
    },.006)
   });
   a.point(0,0,'Say hello',()=>{step=1;a.praise(pets[k][2])},{ready:()=>!step,name:'friend',hint:'Tap Say hello',height:.94,approach:{x:-1.44,z:.785}});
   objects.forEach((obj,i)=>{
    const q=obj.position;
    a.point(q.x,q.z,i?other:fav,()=>{
     if(i)return a.praise('Try the '+fav.toLowerCase()+'!');
     step=2;obj.visible=false;a.praise('Found it! Bring it back.')
    },{name:'toy',ready:()=>step===1,height:.74,hint:'Pick '+fav})
   });
   const held=a.object(0,0,g=>toy(g,fav));held.visible=false;
   const end=()=>{
    step=3;
    a.finish(praise,back,home?'Continue':'Adopt?')
   };
   a.point(0,0,'Play',()=>{
    if(home?home.play===farm.day:book().met?.[k])return end();
    a.save(()=>{
     if(home){
      home.play=farm.day;home.bond=Math.min(10,home.bond+1)
     }else{
      const d=farm.petHouse??={};(d.met??={})[k]=farm.day
     }
     return true
    },end)
   },{ready:()=>step===2,name:'friend',hint:'Time for fun!',height:.93,approach:{x:-1.323,z:.69}});
   a.animate=t=>{
    const joy=step===3;
    held.visible=step>=2;
    if(!joy)held.position.set(a.p.x+.416,1.012,a.p.z);
    else{
     const u=Math.min(1,(a.time-a.fx)*1.31);
     held.position.set(quietMotion.matches?.68:.69+Math.sin(t*2.61)*.47,.076+(1-u)*1.3,.339);
     b.position.x=quietMotion.matches?0:.129*Math.sin(t*2.61)
    }
    const angle=Math.atan2(a.p.x-b.position.x,a.p.z-b.position.z);
    b.rotation.y=joy?-.39:angle;
    shade.position.x=b.position.x;
    buddy.animate(t,0,joy)
   }
  }})
 }
 valleyBook.add('friends','pawPrint','My pets',()=>total()?total()+' adopted · Choose a walking buddy':'Visit the adoption centre',()=>kennel(),visit,()=>!total());
 return {kennel,go,model,walker,active,stay,card,pet,call,name,visit,paddock}
})();
