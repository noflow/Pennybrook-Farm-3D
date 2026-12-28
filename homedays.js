'use strict';
const homeDays=(()=>{
 const {book,get,save,page,person,flower,trail,register}=living;
 const meadowSteps=[[-2,2,'Pull weeds','Roots and all!'],[2,1,'Break stone','A smooth patch!','pickaxe'],[0,-2,'Chop sapling','Sunlight for your seeds!','axe']];
 const boardSteps=[[-3,2,'Lift boards','Carry them to the posts.'],[-1.7,-1,'Fit boards','The walls are up!'],[1.68,-1,'Hammer nails','Tap tap! Nice and straight.','hammer'],[0,-1,'Fix roof','All snug and dry!','hammer']];
 function site(id,title,back,done,practice=false){
  const clear=id.startsWith('field'),steps=clear?meadowSteps:boardSteps;
  const stage=practice?0:clamp(get().jobs?.[id]|0,0,steps.length);
  if(!practice)return option(clear?'sprout':'build',stage===steps.length?'Finish by hand':clear?'Clear by hand':'Build by hand',
   (stage?stage+' / '+steps.length+' · ':'')+(clear?'Weeds, rock and sapling':'Boards, nails and roof'),stage===steps.length?done:launch);
  launch();
  function launch(){
   const parts=[];
   trail({title,art:clear?'sprout':'build',back,index:stage,steps,end:practice?'Done':clear?'Open field':'Finish build',finish:done,
    record:(d,n)=>{if(!practice)(d.jobs??={})[id]=n;else if(n===steps.length)d.practice=true},
    build(a){
     if(clear){
      a.object(0,0,g=>{for(let i=0;i<6;i++)box(g,0x98643b,(i%3-1)*2,.05,i<3?-1.8:1.5,1.91,.063,2.91)});
      parts.push(a.object(-2,2,g=>{for(let i=0;i<11;i++)gem(g,i%2?0x51742b:0x889933,.34*Math.sin(i),.3,.27*Math.cos(i),.22,.72,.18).rotation.z=.6*Math.cos(i)}),
       a.object(2,1,g=>{gem(g,0x897f81,0,.48,0,1.58,1.29,1.37);gem(g,0xc0b9a8,-.37,.31,.48,.66,.7,.82)}),
       a.object(0,-2,g=>valleyWorks.pine(g,0,0,.92)));
      return
     }
     const c=id==='barn'?0xbe4638:id==='mill'?0xd2ac76:0xa46738;
     a.object(0,-2.64,g=>{for(const x of [-2,2])for(const z of [-1.5,1.5])box(g,0x79432b,x,1.19,z,.21,2.39,.21)});
     parts.push(a.object(-3,2,g=>{for(let j=0;j<4;j++)box(g,j%2?honey:0xcd8739,0,.16+.14*j,0,2.38,.139,.56)}),
      a.object(0,-2.64,g=>{
       for(let j=0;j<8;j++){
        for(const s of [-1,1]){
         box(g,c,s*1.34,.182+j*.3,1.5,1.39,.284,.13);
         box(g,c,s*2,.182+j*.3,0,.14,.284,3.06)
        }
        box(g,c,0,.182+j*.3,-1.51,4.1,.284,.13)
       }
      }),a.object(0,-1,g=>{
       for(const s of [-1,1]){
        box(g,0xffecbe,1.33*s,1.16,0,.139,2.57,.125,-s*.46);
        for(const y of [.29,2.16])oval(g,0x373943,s*(y<1?.88:1.77),y,.083,.112)
       }
      }),a.object(0,-2.64,g=>{for(const s of [-1,1])box(g,0x30546b,1.15*s,2.82,0,2.67,.23,3.86,-s*.4)}))
    },
    draw:a=>parts.forEach((p,i)=>p.visible=clear||!i?a.n<=i:a.n>i)
   })
  }
 }
 function ornament(g,k){
  if(k==='gardenGate'){
   for(const s of [-1,1]){
    const m=group(g,s*.92,0,0);m.rotation.y=s*.79;
    box(m,0x7b4531,0,.57,0,.163,1.17,.18);gem(m,0xfac947,0,1.21,0,.23,.27,.23);
    for(const y of [.44,.86])box(m,0xffefc8,-s*.39,y,0,.85,.134,.09);
    for(let j=1;j<=3;j++)box(m,0xe67b51,-s*.24*j,.65,0,.108,.83,.088)
   }
  }else if(k==='posies'){
   box(g,0xad6139,0,.132,0,.959,.235,.86);box(g,0x794834,0,.25,0,.85,.07,.78);
   for(let j=0;j<6;j++)flower(g,(j%3-1)*.31,j<3?-.189:.19,[0xff8065,0xffd561,0xb785ef][j%3],j<3?.82:.59)
  }else if(k==='parasol'){
   tube(g,0x613629,0,1,0,.055,.077,2);tube(g,0xee9642,0,.658,0,.675,.676,.109);
   tube(g,0x278f86,0,1.91,0,.11,.99,.55,10);tube(g,0xffe5ab,0,1.626,0,1,1,.096,10);
   oval(g,0xffbe53,0,2.224,0,.171)
  }else return false;
  return true
 }
 let gate;
 const paint=[0xe45241,0x218997,0x894fb9],road=[0xeebc78,0xa0a3a1,0x964e39];
 function move(){if(gate)gate.position.set(homeSite.x,0,homeSite.z+3.64)}
 function update(){
  if(gate){gate.removeFromParent();gate.children[0]?.geometry.dispose();gate=null}
  const {mail=0,path=0}=get();if(!paint[mail-1]&&!road[path-1])return;
  gate=group(world);move();
  if(paint[mail-1]){
   const g=group(gate,1.83,0,.34);
   box(g,0x85472a,0,.535,0,.149,1.072,.14);box(g,paint[mail-1],0,1.138,0,.55,.45,.68);
   box(g,0xffeed2,0,1.132,.352,.427,.343,.026);box(g,ink,0,1.18,.372,.31,.062,.024);
   box(g,honey,.31,1.398,0,.052,.57,.044);box(g,0xff622f,.31,1.64,.126,.045,.137,.232);
   flower(g,.31,0,0xffde60)
  }
  if(road[path-1])for(let j=0;j<5;j++)for(let s of [-1,1])box(gate,road[path-1],s*.49,.04,-.59+j*.55,.938,.058,.506);
  bake(gate,false);dirty=true
 }
 function porch(msg=''){
  page('Front gate','home',home,msg);
  for(const [k,ic,choices] of [['mail','home',['No mailbox','Apple red','Lagoon blue','Plum purple']],['path','stone',['No driveway','Sandstone','Silver stone','Brick red']]]){
   note(k==='mail'?'Mailbox':'Driveway');
   choices.forEach((word,i)=>option(ic,word,(get()[k]||0)===i?'✓ Here':'',()=>save(d=>d[k]=i,()=>{update();porch()},porch),(get()[k]||0)===i))
  }
  farmSign.link()
 }
 function home(){
  page('Around home','home',book);
  option('home','Front gate','Mailbox, driveway and farm sign',()=>porch());
  option('build','Timber practice','Try building with spare wood',()=>site('barn','Timber practice',home,home,true));
  option('sprout','Clear a patch','Practise before adding beds',()=>site('field','Clear a patch',home,home,true));
  if(chapter()>=4&&ranch.ids().length)option('cow','Play pasture','Find a favourite playmate',()=>pals());
  if(chapter()>=9)option('fence','Farm designer','Try the open gate, flower bed and sun table',openStudio);
  option('build','Farm path','Find your next real project',()=>growing.path())
 }
 const moods=['Bouncy','Shy','Curious','Sleepy'];
 const seed=id=>Array.from(String(id)).reduce((x,c)=>x+c.charCodeAt(0),0);
 function pals(){
  page('Play pasture','cow',home);
  for(const id of ranch.ids()){
   const n=seed(id),pal=farm.pals[id];
   option('heart',moods[n%4]+' · '+living.name(n%5),farmlife.tip(id),()=>play(id,n)).querySelector('span').prepend(pal.name+' · ')
  }
  if(chapter()>=5)option('wagon','Breakfast cart','Feed, brush and check on friends',()=>breakfastCart.book())
 }
 function play(id,n){
  const pal=farm.pals[id],m=n%4,f=n%5,s=herdArt.size(id),well=farmlife.settled(id);
  let pet,friend,ball,shade;
  trail({title:'Play pasture',art:'heart',back:pals,steps:[
   [1,2,'Say hello',pal.name+(well?' nuzzles you!':' wants some care.')],
   [-2,-1,'Call '+living.name(f),living.name(f)+' is a favourite!'],
   [2,-3,['Race!','Hide ball','Roll ball','Rest'][m],well?'Happy wiggles!':farmlife.tip(id)]],
   label:a=>pal.name+' · '+moods[m],
   record:(d,i)=>{if(i===3)(d.played??={})[id]=farm.day},
   build(a){
    pet=herdArt.make(ranch.breed(id),a.scene,id);pet.root.position.set(1,.06,2);pet.root.scale.setScalar(s);
    shade=contact(a.scene,1,2,2*s,2*s,.049);
    friend=person(a,f,-2,-1);
    ball=a.object(2,-3,g=>{oval(g,0xed4e38,0,.35,0,.72);tube(g,0xffeaa9,0,.35,0,.36,.36,.11)})
   },
   update(a,t,dt){
    const v=pet.root.position;
    if(a.n===2){
     const p=friend.position;
     p.x=mix(p.x,.76,dt*1.46);p.z=mix(p.z,-2.98,dt*1.46);friend.userData.pace=p.x<.62?2:0
    }
    const target=[v,a.p,friend.position,ball.position][a.n],x=target.x-v.x,z=target.z-v.z,r=Math.hypot(x,z);
    const speed=well?[4,2.45,3,2][m]:1.81;
    const step=clamp(r-(m===1?1.48:.95),0,speed*dt);
    if(step){v.x+=x*step/r;v.z+=z*step/r;pet.root.rotation.y=Math.atan2(x,z)}
    const bounce=t&&well&&m!==3&&a.n===3?.22*Math.abs(Math.sin(t*7)):0;
    v.y=.06+bounce;shade.position.set(v.x,.049,v.z);
    if(t&&a.n===3){
     if(m===2)ball.position.x=2+Math.sin(t*2);
     if(m===0){ball.position.x=1.6*Math.cos(t*2);ball.position.z=-2.4+Math.sin(t*2)}
     if(m===1)ball.visible=Math.sin(t*3)<0;
     if(m===3)v.y=.052
    }
    herdArt.animate(pet,t,t*8,step&&t?1:bounce*4,m===3?.63:0)
   }
  })
 }
 register('home','Around home','Build, decorate and play',home);
 return {site,ornament,move,update,pals}
})();
