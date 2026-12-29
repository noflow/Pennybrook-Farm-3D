'use strict';
const barnClub=(()=>{
 const {register,page,change,menu,get,data,layer,point}=ownWorld;
 const {trail}=living;
 const pens=[['Pine edge',-13,13],['Clover lawn',-2,10],['Meadow bend',-19.5,20.65]];
 const penBox=i=>rectAt(pens[i][1],pens[i][2],3.53,2.1);
 const name=id=>safeName(farm.pals[id]?.name)||'Friend';
 const pair=()=>get().pair?.filter(id=>ranch.ids().includes(id))||[];
 const hasEgg=()=>!!get().incubate;
 const runaway=()=>chapter()>=5&&farm.day%3===1&&get().rescued!==farm.day?ranch.ids()[farm.day%ranch.ids().length]:null;
 function book(msg=''){
  page('Animal club','pawPrint',menu,msg);
  option('pawPrint','Pet school','Tricks, jumps and medals',()=>training());
  if(chapter()>=4&&!ranch.owns('hen'))return ranch.link();
  if(chapter()<4)return option('barn','Build Sunny Barn','More animal games open here',()=>growing.path());
  option('hen','Chick incubator',hasEgg()?'Keep the nest warm':'Hatch an egg from your hen',()=>eggs());
  if(chapter()>=5){
   option('fence','Build a pen',get().pen?pens[get().pen.where][0]:'Pick a lawn and fittings',()=>builder());
   option('heart','Pasture friends',pair().length===2?pair().map(name).join(' and '):'Pair two animals',()=>choose());
   if(pair().length===2&&get().pen)option('cow','Visit your pen','Walk over for playtime',()=>ownWorld.go('pastureClub'));
   const id=runaway();
   if(id)option('boot','Find '+name(id),'Follow the fence tracks',()=>rescue(id));
   else option('boot','Practise a rescue','Follow the tracks · For fun',()=>rescue(ranch.ids()[0],true))
  }
 }
 function eggs(msg=''){
  page('Chick incubator','hen',book,msg);
  const egg=get().incubate;
  if(!egg){
   note('Set one collected egg in the warm nest. Check it on two different days. Hatch after two nights.');
   const count=farm.pals.hen.count;
   option('hen','Set an egg',count+' eggs · '+ranch.space(),()=>change(d=>{
    if(d.incubate||!ranch.free()||farm.pals.hen.count<1)return false;
    farm.pals.hen.count--;d.incubate={start:farm.day,warm:0,day:0}
   },()=>eggs('Tap to warm the egg.'),eggs),!count||!ranch.free());return
  }
  const done=egg.warm>=2&&farm.day>=egg.start+2;
  note(egg.warm+' / 2 warm days · '+Math.min(2,farm.day-egg.start)+' / 2 nights');
  if(done){
   option('hen','Hatch chick',ranch.free()?'A new baby for the herd!':'Make space in the barn first',()=>change(d=>{
    if(!ranch.free()||d.incubate!==egg)return false;
    const id=ranch.arrive('hen');Object.assign(farm.pals[id],{born:farm.day,grown:farm.day+3});
    delete d.incubate;d.hatched=id
   },()=>book(name(get().hatched)+' hatched! Look in My herd.'),eggs),!ranch.free())
  }else if(egg.warm<2)option('sun','Warm the egg',egg.day===farm.day?'Already warm today':'Turn it gently',()=>trail({title:'Nest check',art:'hen',back:()=>eggs(),
   steps:[[-2,1,'Gather straw','Soft and cosy.'],[1,-1,'Turn egg','A little wobble!']],
   build(a){a.object(-2,1,g=>box(g,honey,0,.36,0,1.41,.671,1.16));a.object(1,-1,g=>{
    tube(g,0x9e5a28,0,.32,0,1,.73,.59);oval(g,honey,0,.63,0,1.88,.31,1.84);oval(g,cream,0,1,0,.67,.982,.68)
   })},record:(_,n)=>{if(n===2){if(egg.day===farm.day)return false;egg.day=farm.day;egg.warm++}},finish:()=>eggs('Warm and safe!')
  }),egg.day===farm.day);
  else note('Time for sleep. Check the shell in the morning.');
  option('bag','Return egg','Stop incubating and return one egg',()=>change(d=>{if(d.incubate!==egg)return false;delete d.incubate;farm.pals.hen.count++},()=>eggs(),eggs))
 }
 function training(){
  const key=petCentre.active()||'dog',medals=get().tricks?.[key]||[];
  page('Pet school','pawPrint',book);
  note(petCentre.name(key)+' · '+medals.length+' / 3 medals. Walk with another pet to train them too.');
  ['Spin','Leap','Obstacle course'].forEach((word,i)=>option('star',word,medals.includes(i)?'✓ Medal · Play again':i===2?'Learn both tricks first':'Earn a medal',()=>run(key,i),i===2&&(!medals.includes(0)||!medals.includes(1))))
 }
 function run(key,i){
  const steps=[[-2,2,'Spin','Round and round!'],[2,0,'Leap','Over the rail!'],[-2,-2,'Weave','Around the poles!'],[2,-4,'Through!','A perfect finish!']];
  let pet,mark=0,phase=0,from=V();
  trail({title:'Pet school',art:'pawPrint',back:training,steps:i===2?steps:[steps[i]],
   build(a){
    pet=key==='dog'?puppy():petCentre.model(key);
    a.scene.add(pet.root);pet.root.position.set(0,0,3);a.sh=contact(a.scene,0,3,1.2,1.2,.053);
    a.object(0,0,g=>{
     for(const s of [-1,1])box(g,0x2c8b7f,2+s*.92,.59,0,.14,1.18,.14);
     box(g,0xe66744,2,.45,0,2,.126,.14);
     for(let j=0;j<4;j++)tube(g,j%2?honey:0x237563,-3.4+j*.86,.5,-2,.095,.095,1);
     ring(g,0xfcb334,2,1,-4,.98,.112);
     tube(g,0xf9d86c,-2,.086,2,.92,.92,.076)
    })
   },
   draw(a){
    if(a.n){mark=a.n;phase=0;from.copy(pet.root.position)}
   },
   update(a,t,dt){
    const v=pet.root.position,k=i===2?mark-1:i;
    if(mark){
     phase=Math.min(1,phase+dt*.76);
     const u=t?phase:1,[x,z]=steps[k];
     v.set(mix(from.x,x,u),0,mix(from.z,z-.83,u));pet.root.rotation.y=0;
     if(k===0)pet.root.rotation.y=tau*u;
     if(k===1||k===3)v.y=1.18*Math.sin(u*pi);
     if(k===2)v.z+=.65*Math.sin(4*pi*u)
    }else{v.x=mix(v.x,a.p.x+.74,dt*5);v.z=mix(v.z,a.p.z+.47,dt*5)}
    a.sh.position.set(v.x,.054,v.z);pet.animate(t,t&&phase<1?3:0,false)
   },
   record:(_,n)=>{
    if(n!==(i===2?4:1))return;
    const medals=(data().tricks??={})[key]??=[];if(!medals.includes(i))medals.push(i)
   },finish:training,end:'My medals'
  })
 }
 function builder(draft={...{where:0,shelter:true,water:true,rail:0},...get().pen},msg=''){
  page('Build a pen','fence',book,msg);
  pens.forEach(([label],i)=>option('sprout',label,!freeSite(penBox(i))?'Something is already here':draft.where===i?'✓ Here':'Move here',()=>builder({...draft,where:i}),draft.where===i||!freeSite(penBox(i))));
  for(const [k,ic,n] of [['shelter','home','Shelter'],['water','drop','Water trough'],['rail','fence','Painted rails']])
   option(ic,n,draft[k]?'✓ Included':'Add it',()=>builder({...draft,[k]:!draft[k]}));
  option('build','Save pen',get().pen?'Move and redecorate free':'4 wood',()=>change(d=>{
   if(!freeSite(penBox(draft.where))||!d.pen&&!paySupplies({wood:4}))return false;
   d.pen=draft
  },()=>{movePen();book('Saved at '+pens[draft.where][0]+'. Choose pasture friends!')},m=>builder(draft,m)),!freeSite(penBox(draft.where))||!get().pen&&owned('wood')<4)
 }
 function fence(g,p){
  const paint=p.rail?0xe8745c:honey;
  for(let j=-3;j<=3;j++){
   for(const z of [-2,2])if(z<0||Math.abs(j)>1)box(g,paint,j,.46,z,.97,.175,.129);
   if(j%2)for(const z of [-2,2])box(g,timber,j,.422,z,.129,.89,.133)
  }
  for(const x of [-3.45,3.45])box(g,paint,x,.46,0,.113,.172,4);
  if(p.water){box(g,0x47627c,2.43,.283,-1.22,1.31,.48,.83);box(g,0x54d3f4,2.43,.531,-1.22,1.18,.043,.714)}
  if(p.shelter){
   for(const x of [-3,-1])for(const z of [-1.82,-.41])box(g,timber,x,1,z,.124,2,.124);
   box(g,0x25786f,-2,2,-1.11,2.57,.177,2.127)
  }
 }
 let marker;
 function movePen(){
  if(!marker||!get().pen)return;
  const [,x,z]=pens[get().pen.where];marker.x=x;marker.z=z+1.6
 }
 function choose(first){
  page('Pasture friends','heart',book);
  note(first?'Choose a playmate for '+name(first)+'.':'Pick two animals to spend time together.');
  for(const id of ranch.ids())if(id!==first)option('heart',name(id),pair().includes(id)?'Pasture friend':'Choose me',()=>{
   if(!first)return choose(id);
   change(d=>{d.pair=[first,id];d.friendDays??={}},()=>book('Play together on three days to become best friends!'),book)
  })
 }
 function model(a,id,x,z){
  const pet=herdArt.make(ranch.breed(id),a.scene,id);
  pet.root.scale.setScalar(herdArt.size(id));pet.root.position.set(x,.06,z);return pet
 }
 function together(){
  const ids=pair();if(ids.length!==2)return choose();
  const key=ids.slice().sort().join('-'),f=get().friendDays?.[key];
  page('Pasture play','heart',book);note(ids.map(name).join(' + ')+' · '+(f?.n||0)+' / 3 days'+(f?.n>=3?' · Best friends!':''));
  option('heart','Roll a ball',f?.last===farm.day?'Play again':'Grow their friendship',()=>{
   let pets,ball;
   trail({title:'Pasture play',art:'heart',back:together,steps:[[-2,0,'Pass ball','Here it comes!'],[2,0,'Pass back','Two happy friends!']],
    build(a){a.object(0,0,g=>fence(g,get().pen));pets=ids.map((id,i)=>model(a,id,i?2:-2,0));ball=a.object(-2,.66,g=>oval(g,0xe64436,0,.29,0,.57))},
    update(a,t){
     ball.position.x=a.n===0?-2:a.n===1?2:1.6*Math.cos(3*t);
     pets.forEach((p,i)=>{p.root.rotation.y=(i?-1:1)*1.26;p.root.position.x=(i?1:-1)*(1.93+(a.n?.41*Math.cos(t*3):0));herdArt.animate(p,t,t*7,a.n?.45:0,0)})
    },record:(_,n)=>{if(n===2&&f?.last!==farm.day)data().friendDays[key]={last:farm.day,n:Math.min(3,(f?.n||0)+1)}},finish:together
   })
  })
 }
 function rescue(id,practice=false){
  let pet;
  trail({title:'Fence tracks',art:'boot',back:book,steps:[[-2,2,'Check tracks','Toward the trees!'],[3,-3,'Call back',name(id)+' follows you!'],[0,2,'Close gate','Safe at home!']],
   build(a){pet=model(a,id,3,-3);a.object(0,0,g=>{fence(g,{});for(let i=0;i<9;i++)oval(g,0x774828,-2+i*.54,.055,2-i*.5,.188,.044,.26)})},
   update(a,t,dt){
    const p=pet.root.position;if(a.n>=2){p.x=mix(p.x,a.p.x+.79,dt*3);p.z=mix(p.z,a.p.z-.7,dt*3)}
    herdArt.animate(pet,t,t*8,a.n===2?.7:0,0)
   },record:(_,n)=>{if(!practice&&n===3)data().rescued=farm.day},finish:()=>book('Safe and sound. No animal is ever lost.')
  })
 }
 ownWorld.builders.push(()=>{
  pens.forEach((_,i)=>extraSites.push({box:penBox(i),active:()=>get().pen?.where===i}));
  marker=point('pastureClub','Pasture play','heart',-13,14.6,together,()=>!!get().pen);movePen();
  pens.forEach(([,x,z],i)=>layer(x,z,()=>get().pen?.where===i?JSON.stringify([get().pen,pair(),farm.day]):'',g=>{
   fence(g,get().pen);
   pair().forEach((id,j)=>{
    const pet=model({scene:g},id,j?1.54:-1.54,.52);
    pet.root.rotation.y=j?-1.07:1.07
   });
   if(pair().length===2)oval(g,0xdf4436,0,.26,.64,.49)
  }))
 });
 register('pawPrint','Animal club','Chicks, pens, pet school and rescues',book);
 return {book,eggs}
})();
