'use strict';
// The town club uses real crops, friendships, birthdays and the 28-day farm calendar.
const townLife=(()=>{
 const {get,save,page,book,person,flower,cabin,trail,name,register}=living;
 const colour=[0xf384a0,0x419cdb,0x8fce52,0xf67445,0xffbf37];
 const designs=['Daisy','Sailboat','Sprout','Sundae','Sunburst'];
 const friends=()=>villagers.map((_,i)=>i).filter(i=>farm.friends[i]);
 const go=fn=>()=>townVisits.go('Valley square','town',fn);
 const partyId=()=>birthdays.findIndex((day,i)=>birthday(i));
 function square(msg=''){
  page('Valley square','town',book,msg);
  const i=partyId();
  townShow.link();
  if(i>=0)option('star',name(i)+'’s surprise',get().party===farm.day?'✓ Party finished':'Decorate together',()=>birthdayPlan(i));
  option('basket','My market stall',served()+' / 3 customers today',go(()=>market()));
  option('build','Mend the square',repairs()+' / 4 landmarks',go(()=>restore()));
  option('sprout','Schoolhouse',classes()+' / 4 farm puzzles',go(()=>school()));
  option('sun',fairDay()?'Fair picnic':'Lunch with friends','Follow the neighbours through town',go(lunch));
  option('heart','Friend stories','Choose a two-day adventure',()=>tales());
  option('moon','Star sleepover','Invite a friend after 6 pm',()=>night());
  option('sun','Village calendar','Birthdays and fairs',villagePanel)
 }
 function table(g){
  makeOrnament(g,'picnic',0,0,0);
  for(let j=0;j<3;j++){oval(g,0xffedd3,j*.54-.54,.852,0,.42,.067,.42);oval(g,colour[j],j*.54-.54,.951,0,.28,.23,.28)}
 }
 function awning(g,empty=false){
  for(const s of [-1,1])box(g,timber,1.61*s,1.47,0,.154,3,.154);
  for(let i=-4;i<=4;i++)box(g,i%2?0xffe4bf:0xe44d32,i*.416,2.89,0,.418,.177,1.93).rotation.x=.134;
  box(g,0x84512b,0,.57,.13,3.4,1.08,1.12);
  if(!empty)for(let i=-4;i<=4;i++)oval(g,colour[(i+6)%5],i*.36,1.224,.28,.332,.31,.365)
 }
 function crowd(a,ids){
  ids.forEach((i,j)=>{
   const p=person(a,i,3.76-j*1.46,-.24+1.24*(j%2));
   p.rotation.y=-.8;p.userData.wave=.8
  })
 }
 function lunch(){
  const who=farm.day%5,guest=(who+1)%5;
  trail({title:fairDay()?'Fair picnic':'Square lunch',art:'basket',back:square,
   steps:[[-3,1,'Shop together',name(who)+' picked apples!'],[2,-1,'Set plates',name(guest)+' brought bread.'],[3,1,'Have lunch','Come again tomorrow!']],
   build(a){
    person(a,who,-2,2);person(a,guest,3,-3);
    a.object(-3,0,awning);a.object(2,0,table);
    a.object(0,-5,g=>cabin(g));
    if(fairDay()){
     a.object(0,-1,g=>flags(g,[0,1,2,3,4]));
     for(let j=2;j<=4;j++)person(a,(who+j)%5,j-4,-2.4)
    }
    a.apples=[0,1].map(()=>a.object(0,0,g=>oval(g,0xe84438,0,0,0,.223)))
   },
   update(a,t,dt){
    for(let i=0;i<2;i++){
     const p=a.people[i].rig.root,v=p.position,x=a.n?i?3.2:.8:i?-4.2:-2,z=a.n?0:1.43;
     const dx=x-v.x,dz=z-v.z,r=Math.hypot(dx,dz),f=Math.min(1,dt*3/Math.max(.01,r));
     v.x+=f*dx;v.z+=f*dz;p.rotation.y=r>.1?Math.atan2(dx,dz):a.n?(i?-1:1)*pi/2:pi;
     p.userData.pace=r>.1?3:0;
     const apple=a.apples[i];apple.visible=a.n>0;
     const bite=a.n===3&&t?.5+.5*Math.sin(3*t+i):0;
     apple.position.set(v.x+(i?-1:1)*(.54-.18*bite),.89+.62*bite,v.z+.14)
    }
   },
   record:(d,n)=>{if(n===3)d.lunch=farm.day},finish:()=>square('Lunch with '+name(who)+' and '+name(guest)+'!')
  })
 }
 const served=()=>get().salesDay===farm.day?get().sold||0:0;
 const buyer=()=>((farm.day+served()*2)%5);
 function market(msg=''){
  page('My market stall','basket',square,msg);
  if(served()>=3)return note('Sold out! Three new shoppers will visit tomorrow.');
  note(name(buyer())+' is next. Pick one crop to sell.');
  let any=false;
  seeds.forEach((s,i)=>{
   if(farm.goods[i]>0){
    any=true;option(s.icon,s.name+' × '+farm.goods[i],'Set a price',()=>price(i))
   }
  });
  if(!any)option('sprout','Grow something','Bring one harvested crop',()=>growing.garden())
 }
 function price(i,msg=''){
  const s=seeds[i],base=silos.price(i),who=buyer(),limit=base+(farm.day+i+who)%4;
  page('Name a price',s.icon,()=>market(),msg);
  note(name(who)+' has '+limit+' coins for one '+s.name.toLowerCase()+'.');
  for(const p of [base,base+1,base+3])option('coin',p+' coins',p>limit?'Try asking':'Serve '+name(who),()=>{
   if(p>limit)return price(i,'A little too much for me. Could you go lower?');
   const count=served();
   trail({title:'Market morning',art:s.icon,back:()=>price(i),steps:[[-2,-2,'Pack one','All wrapped!'],[2,1,'Sell · '+p,'Thank you! +'+p+' coins']],
    build(a){
     a.object(-2,-2,awning);person(a,who,2,1);
     a.object(3,-3,table);person(a,(who+1)%5,3,-4);person(a,(who+2)%5,4.56,-3).rotation.y=-pi/2
    },
    record:(d,n)=>{
     if(n!==2)return;
     if(count!==served()||farm.goods[i]<1||!townVisits.near())return false;
     farm.goods[i]--;farm.coins+=p;d.salesDay=farm.day;d.sold=count+1;d.customers=(d.customers||0)+1;
     if(chapter()===2&&farm.harvest>0)farm.beginning.sold=true
    },finish:()=>market('Sold one '+s.name.toLowerCase()+' to '+name(who)+' for '+p+' coins.')
   })
  })
 }
 const places=['Creek bridge','Butterfly garden','Playground','Old tea room'];
 const repairs=()=>Math.min(4,get().fixed|0);
 function landmark(g,i){
  if(i===0){
   for(let j=-4;j<=4;j++)box(g,j%2?0xbf7236:0xeaab5e,j*.413,.208,0,.401,.17,1.91);
   for(const s of [-1,1]){
    for(const x of [-1.71,0,1.71])box(g,timber,x,.624,s*.93,.133,1.11,.128);
    box(g,honey,0,1.03,s*.93,3.76,.15,.13)
   }
  }else if(i===1){
   for(let j=0;j<12;j++)flower(g,j%4*.61-.94,Math.floor(j/4)*.51-.59,colour[j%5],.5+j%3*.23)
  }else if(i===2){
   for(const s of [-1,1]){
    for(const u of [-1,1])rod(g,0x137680,[s*1.64,0,u*.86],[s*1.64,2.56,0],.094);
    rod(g,timber,[s*.56,.642,0],[s*.56,2.56,0],.037)
   }
   box(g,honey,0,2.56,0,3.82,.22,.24);box(g,0xf26248,0,.65,0,1.4,.136,.65)
  }else cabin(g,0xdb8d52,0x308d7b)
 }
 const loc=[[-3,1],[2.8,2],[-3,-3],[3,-4]];
 function restore(msg=''){
  const k=repairs();
  page('Mend the square','build',square,msg);
  for(const [i,n] of places.entries())option(['plank','sunflower','star','home'][i],n,i<k?'✓ Explore':i===k?'Help the builders':'Finish '+places[i-1],()=>work(i),i>k);
  function work(i){
   const [x,z]=loc[i],built=i<k;
   const verbs=[['Lay planks','Fix railing'],['Plant seeds','Water beds'],['Tie ropes','Fit swing'],['Patch wall','Paint roof']][i];
   let fresh,old;
   trail({title:places[i],art:'build',back:()=>restore(),steps:built?[[x,z+1,['Cross bridge','Smell roses','Try swing','Order tea'][i],'Look what we built!']]:
    [[0,3,'Get supplies','Follow the star.'],[x-1,z+1,verbs[0],'Almost there!',i===1?null:'hammer'],[x+1,z+1,verbs[1],places[i]+' restored!',i===1?null:'hammer']],
    build(a){
     a.object(-3,1,g=>box(g,0x409dcb,0,.04,0,2.34,.088,6.68));
     loc.forEach(([x,z],j)=>{
      if(j<k||j===k&&j===i){
       const m=a.object(x,z,g=>landmark(g,j));if(j===i)fresh=m
      }
     });
     if(!built)old=a.object(x,z,g=>{for(let j=-2;j<=2;j++)box(g,timber,j*.42,.29,0,.32,.91,.148,j*.23)});
     a.object(0,3,g=>box(g,honey,0,.356,0,.92,.664,.79));
     person(a,(i+1)%5,-.28,0)
    },
    draw:a=>{fresh.visible=built||a.n===3;if(old)old.visible=!fresh.visible},
    record:(d,n)=>{if(!built&&n===3)d.fixed=k+1},finish:()=>restore(places[i]+' is open!')
   })
  }
 }
 const quiz=[
  ['Mina','Three beds need one drink each. How many full 3-drop cans?',['One','Three'],0,'A single full can covers all three beds.'],
  ['Ollie','Four tomato seeds sprout. One plant is dry. How many are watered?',['Four','Three'],1,'Four minus one makes three.'],
  ['Mina','Which visitor moves pollen from flower to flower?',['Bee','Trout'],0,'Bees carry pollen on their fuzzy bodies.'],
  ['Ollie','Two baskets hold three carrots each. How many carrots?',['Five','Six'],1,'Three plus three makes six.']
 ];
 const classes=()=>get().lessons|0;
 function school(msg=''){
  page('Schoolhouse','sprout',square,msg);
  const n=classes();
  if(n>=4)return note('✓ Farm teacher badge! Mina and Ollie can run their own garden now.');
  option('home','Meet '+quiz[n][0],'Puzzle '+(n+1)+' of 4',()=>trail({title:'School garden',art:'home',back:()=>school(),steps:[[n%2?2:-2,0,'Say hello','Can you help me?']],
   build(a){a.object(0,-4,g=>cabin(g,0xd35b43));person(a,5,-2,0,.74);person(a,6,2,0,.79);a.object(0,1,g=>landmark(g,1))},
   finish:()=>ask(n),end:'Puzzle'
  }))
 }
 function ask(n,msg=''){
  const [kid,q,answers,right,why]=quiz[n];
  page(kid+' asks','sun',()=>school(),msg);note(q);
  answers.forEach((s,i)=>option('star',s,'',()=>i!==right?ask(n,'Try again! '+why):save(d=>d.lessons=n+1,()=>school('✓ '+why),()=>school(estate.retry()))))
 }
 const stories=[
  ['A nest for Clover','Hide in daisies','Make a leaf tent','Clover has three tiny visitors!'],
  ['The runaway boat','Follow the ducks','Watch the reeds','Grandpa’s boat is back at the dock!'],
  ['A mystery seed','Sunny window','Warm greenhouse','A purple sunflower! Let’s save the seeds.'],
  ['A picnic for two','Make jam','Bake rolls','The whole square came for a taste!'],
  ['Grandma’s chimes','Copper bells','Wooden pipes','The lost tune rings out again!']
 ];
 const talesDone=()=>friends().filter(i=>get().tales?.[i]?.done).length;
 function tales(msg=''){
  page('Friend stories','heart',square,msg);
  if(friends().length<5)option('town','Meet neighbours','Unlock their stories',()=>adventures.show('friends','',tales));
  for(const i of friends()){
   const t=get().tales?.[i],s=stories[i];
   option(portraitKey(i),s[0],name(i)+' · '+(!t?'Pick a plan':t.done?'✓ '+designs[i]+' pennant':t.day<farm.day?'Time for a visit':'Come back tomorrow'),()=>story(i))
  }
 }
 function story(i){
  const t=get().tales?.[i],s=stories[i];
  page(s[0],portraitKey(i),()=>tales());
  if(!t){
   note(name(i)+' needs an idea. What should we try tomorrow?');
   for(const j of [1,2])option('star',s[j],'Choose this plan',()=>save(d=>(d.tales??={})[i]={day:farm.day,j},()=>tales('Plan saved. Meet again tomorrow!'),tales));
   return
  }
  note(name(i)+' · '+s[t.j]);
  if(t.done)return note(s[3]+' Your '+designs[i]+' pennant is up at the sleepover.');
  if(t.day>=farm.day)return note('We’ll see how it goes tomorrow!');
  option('home','Invite '+name(i),'Meet at the cottage',()=>trail({
   title:s[0],art:'heart',back:()=>story(i),steps:[[-2,1,'Welcome','Let’s try your idea!'],[t.j===1?3:-3,-1,s[t.j],s[3]],[1,1,'Share lunch',designs[i]+' pennant!']],
   build(a){
    a.object(0,-5,g=>cabin(g));a.object(1,1,table);person(a,i,-2,1);
    a.object(t.j===1?3:-3,-1,g=>{if(t.j===1)landmark(g,1);else makeOrnament(g,'tent',0,0)})
   },
   update(a,t,dt){
    const p=a.people[0].rig.root;
    if(a.n>=2){p.position.x=mix(p.position.x,1,dt*2);p.position.z=mix(p.position.z,.08,dt*2);p.userData.pace=p.position.x<.83?2:0}
   },
   record:(d,n)=>{if(n===3&&!d.tales[i].done){d.tales[i].done=true;const f=farm.friends[i];f.hearts=Math.min(5,(f.hearts||1)+.5)}},
   finish:()=>tales(s[3]+' +½ heart up to five.')
  }))
 }
 function birthdayPlan(i,msg='',onStage=false){
  page(name(i)+'’s surprise','star',square,msg);
  if(!farm.friends[i])return adventures.meetLink(i);
  if(get().party===farm.day)return note('✓ A very happy birthday!');
  const item=storyItem(neighbourStories[i].favourite),f=farm.friends[i];
  note(designs[i]+' party · Favourite gift is '+item.name+'.');
  const begin=fn=>onStage?fn:go(()=>{
   if(!panel.open)page(name(i)+'’s surprise','star',square);
   fn()
  });
  const start=gift=>begin(()=>trail({title:'Surprise!',art:'star',back:()=>birthdayPlan(i,'',onStage),steps:[[-2,1,'Hang flags',designs[i]+' colours!'],[1,-1,'Surprise!',name(i)+' is here!'],[2,2,gift?'Give '+item.name:'Share cake','Best birthday ever!']],
   build(a){
    a.flags=a.object(0,0,g=>flags(g,Array(5).fill(i)));crowd(a,[i,(i+1)%5,(i+2)%5]);a.object(2,2,table)
   },
   draw:a=>{a.flags.visible=a.n>0;a.people[0].rig.root.visible=a.n>=2},
   record:(d,n)=>{
    if(n!==3)return;
    if(d.party===farm.day||gift&&(!item.count()||f.present===farm.day))return false;
    if(gift){item.take(1);f.present=farm.day;f.hearts=Math.min(5,(f.hearts||1)+.5)}
    d.party=farm.day;d.parties=(d.parties||0)+1
   },finish:()=>square('Happy birthday, '+name(i)+'!')
  }));
  option(item.icon,'Bring one '+item.name,'+½ heart up to five',start(true),!item.count()||f.present===farm.day);
  option('star','Bring a song','Free party with friends',start(false))
 }
 function flags(g,ids){
  for(const s of [-1,1])box(g,timber,s*3.8,1.71,-2,.11,3.41,.13);
  box(g,timber,0,3.3,-2,7.61,.06,.06);
  ids.forEach((id,i)=>tube(g,colour[id],(i-2)*1.21,2.96,-2,.419,.03,.695,4))
 }
 function fire(g){
  for(let j=0;j<9;j++)gem(g,0x796865,.82*Math.cos(j*.699),.13,.82*Math.sin(j*.699),.458,.31,.47);
  for(const s of [-1,1])box(g,timber,0,.22,0,1.33,.26,.21).rotation.y=s*.75;
  for(let j=0;j<5;j++)gem(g,j%2?0xff7424:0xffcd46,.26*Math.sin(j*4),.578,.24*Math.cos(j*4),.52,.972,.51)
 }
 function dusk(a){
  a.scene.background.setHex(0x182047);a.scene.fog.color.copy(a.scene.background);
  for(const o of a.scene.children)if(o.isLight)o.intensity*=.52;
  const light=new T.PointLight(0xffae52,2.9,8);light.position.set(0,1.43,0);a.scene.add(light);
  a.object(0,0,fire);
  a.object(0,0,g=>{for(let i=0;i<26;i++)gem(g,0xffeb98,6*Math.sin(i*4.87),.56+i%7*.39,5*Math.cos(i*3.4),.09,.129,.077)})
 }
 function night(){
  page('Star sleepover','moon',square);
  if(!friends().length)return option('heart','Meet a friend','Visit town',()=>adventures.show('friends','',night));
  if(farm.minutes<1080)return note('Invite a friend after 6 pm. Look for a shooting star before bedtime.');
  if(get().night===farm.day)return note('Your friends are tucked in. Sleep at home to start tomorrow.');
  for(const i of friends())option(portraitKey(i),'Invite '+name(i),'Marshmallows under the stars',()=>trail({title:'Star sleepover',art:'moon',back:night,
   steps:[[0,0,'Toast treat','Golden brown!'],[-3,-1,'Find spark','A shooting star!'],[3,-2,'Tuck in','Sweet dreams!']],
   build(a){
    dusk(a);person(a,i,1.45,-.32);a.object(3,-2,g=>makeOrnament(g,'tent',0,0));
    a.object(0,-2,g=>flags(g,friends().filter(id=>get().tales?.[id]?.done)));
    a.object(0,0,g=>{rod(g,timber,[-1.41,.44,0],[0,1.31,0],.036);oval(g,white,0,1.31,0,.32,.368,.36)});
    a.star=a.object(-3,-1,g=>gem(g,0xffea48,0,1.35,0,.56,.92,.57))
   },
   update(a,t){if(a.n>=2&&t){a.star.position.y=Math.min(6,(a.time-a.fx)*4);a.star.position.x=-3+a.star.position.y*.7}},
   record:(d,n)=>{if(n===3)d.night=farm.day},finish:()=>homeTrip('bed'),end:'Bedtime'
  }))
 }
 register('town','Valley square','Friends, school, repairs and market',()=>square());
 return {birthdayPlan,square,restore,repairs,classes,talesDone,dusk,awning}
})();
