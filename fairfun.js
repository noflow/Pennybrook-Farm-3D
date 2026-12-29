'use strict';
// One purse and one village ribbon per fair day, shared with the lantern game.
const fairFun=(()=>{
 const {page,shelf}=valleyBook;
 const names=['Painted egg hunt','Splash derby','Pumpkin patch','Snowball toss'];
 const arts=['egg','fish','pumpkin','snow'];
 const clues=[
  'Look for three eggs. Check the pattern before you pick one up.',
  'Cast at the pond. Wait for the float to dip, then hook and reel three fish. Practice fish swim away.',
  'Choose pumpkins for the wagon. Make the exact weight on the sign.',
  'Knock down the three snow targets. Tap Aim and choose how hard to throw.'
 ];
 const dayGame=k=>fairDay()&&seasonIndex()===k;
 const near=()=>townVisits.near()||!room&&!voyage&&openBeds()>0&&dist(pos,{x:townX-2.24,z:townZ})<=4.81;
 const won=i=>!!farm.funFair?.[i];
 const count=()=>names.filter((_,i)=>won(i)).length;
 function link(){
  if(!openBeds()||voyage)return;
  const i=seasonIndex();
  option(arts[i],fairDay()?names[i]:'Festival games',fairDay()?'Play today’s game':'Practise all year',()=>menu())
 }
 function menu(msg=''){
  if(!openBeds())return;
  if(!near())return townVisits.go('Festival games','star',()=>menu());
  const k=seasonIndex();
  page('Festival games','star',()=>shelf('town'),msg);
  note(count()+' / 4 badges · Practise for free. On fair days, play the season’s game or light the lanterns for one ribbon and 25 coins.');
  for(let j=0;j<4;j++){
   const i=(k+j)%4;
   option(arts[i],names[i]+(won(i)?' ✓':''),dayGame(i)?farm.fair===farm.day?'Ribbon won · Play again':'Today · Win a ribbon':seasons[i]+' · Practise',()=>intro(i))
  }
  if(fairDay())option('star','Lantern game',fairName(),()=>goTo('festival'));
  if(chapter()===9)option('sun','Open Farm','Host visitors and set up a picnic tent',()=>waters.visits());
  option('sun','Village calendar','View your ribbons',villagePanel)
 }
 function intro(i){
  page(names[i],arts[i],()=>menu());
  note(clues[i]);
  const prize=dayGame(i)&&farm.fair!==farm.day;
  if(i===1)note('Your derby record · '+(farm.derbyBest||0)+' cm. Your usual rod and catch limit stay the same.');
  option(arts[i],prize?'Play for the ribbon':'Practise now',prize?'One prize for today’s fair':'No coins or ribbon',()=>start(i));
  if(i===1)option('fish','Slow fishing','The fish will wait for you',()=>start(i,true))
 }
 function start(i,slow=false){
  if(!near())return;
  const winter=i===3;
  fieldTrip.launch({title:names[i],art:arts[i],ice:winter,back:()=>intro(i),width:5,depth:5,start:i===1?[0,3.46]:[0,4.62],
   build:a=>green(a,i),setup:a=>{
    a.win=(score=0)=>{
     if(a.won)return;
     const prize=dayGame(i)&&farm.fair!==farm.day,was=won(i);
     const round=()=>{
      if(!near()||farm.day!==a.day||!panel.open)return;
      const saved=estate.saveChange(()=>{
       if(prize){
        if(farm.fair===farm.day||!dayGame(i))return false;
        farm.fair=farm.day;(farm.ribbons??={})[fairName()]=true;farm.coins+=25
       }
       if(dayGame(i))(farm.funFair??={})[i]=farm.day;
       if(i===1)farm.derbyBest=Math.max(score,farm.derbyBest||0);
       return true
      });
      if(!saved){a.finish('Save paused · Try again',round,'Retry save');return}
      const text=prize?fairName()+' ribbon · +25 coins':dayGame(i)&&!was?'Badge earned!':i===1?'Best this round · '+score+' cm':'Well played!';
      a.finish(text,()=>menu(text))
     };
     if(!prize&&!dayGame(i)&&i!==1)return a.finish('Practice complete!');
     round()
    };
    [eggs,fish,pumpkins,snow][i](a,slow)
   }
  })
 }
 function green(a,k){
  const g=group(a.scene),r=brushSeed(k+44),cold=k===3;
  const colour=[0xeb7fab,0x276aa3,0xb75031,0x38978e][k],cloth=0xffefa3;
  box(g,[0x91be63,0x77b367,0xc48952,0xe8f5f7][k],0,-.263,0,38,.512,38);
  for(let i=0;i<41;i++){
   const x=r()*28-14,z=r()*20-13;
   if(Math.abs(x)<8.63&&z>-8||z>1&&Math.abs(x)<10)continue;
   valleyWorks.pine(g,x,z,.651+r(),cold)
  }
  for(let j=0;j<3;j++){
   const x=j*5.04-5.04,z=-7.21;
   for(let n=0;n<8;n++)box(g,n%2?cloth:colour,x+(n-3.5)*.502,2.391,z,.512,.14,2.113).rotation.x=.19;
   for(const s of [-1,1])box(g,0x76412e,x+s*1.77,1.26,z,.153,2.4,.123);
   box(g,0xa45736,x,.472,z,3.755,1.02,1.29);
   for(let n=0;n<9;n++)oval(g,n%3?colour:cloth,x+(n-4)*.397,1.223,z,.347,.339,.362)
  }
  for(const s of [-1,1]){
   const x=s*5.975;
   for(let j=-3;j<4;j++)box(g,0x876242,x,.56,1.937*j,.182,1.13,.214);
   for(const y of [.37,.821])box(g,0xbf8446,x,y,0,.139,.147,12.44);
   for(let j=0;j<45;j++){
    const z=r()*11-5;
    if(cold)oval(g,white,x-s*r()*.49,.079,z,.991,.42,.88,9);
    else{
     const px=x-s*r()*.731;
     tube(g,0x508342,px,.177,z,.034,.041,.33);
     gem(g,j%2?colour:cloth,px,.401,z,.26)
    }
   }
  }
  a.pack(g)
 }
 function eggs(a){
  const coords=[[-3.33,1.15],[3.36,-.49],[-.44,-3.57]],colours=[0xf36b80,0x5aaefd,0xffd558],patterns=['Spots','Stripes','Zigzags'];
  let found=0;
  a.overlay=b=>{
   for(const item of a.tiles){
    const {x,y}=item,i=patterns.indexOf(item.text),r=clamp(b.size*.055,13,25);
    b.dot(x,y,r,'#'+colours[i].toString(16),r*1.31);
    if(i===0)for(let j of [-1,0,1])b.dot(x+(j?4:-4),y+j*r*.71,r*.21,'#fff');
    else for(let j of [-1,1])b.path([-1,-.5,0,.5,1].map((v,k)=>[x+v*r*.85,y+j*r*.43+(i===2?(k%2?1:-1)*r*.21:0)]),'#fff',3)
   }
  };
  const order=[0,1,2].map(n=>(farm.day+n)%3);
  a.labelText=()=>found+' / 3 eggs';a.clue=()=> 'Find '+patterns[order[found]];
  for(let j=0;j<3;j++){
   const i=order[j],[x,z]=coords[i];
   a.object(x,z,g=>{
    for(let k=0;k<9;k++)gem(g,k%2?0x2b9058:0x6fb547,rnd(k),.213,-.376+.42*Math.cos(k),.56,.66,.59,1)
   });
   function rnd(k){return Math.sin(k)*.68}
   const egg=a.object(x,z,g=>{
    oval(g,colours[i],0,.692,0,.854,1.23,.847,16);
    for(let k=0;k<12;k++){
     const t=k*pi/6;
     if(!i)oval(g,white,.41*Math.cos(t),.62+.193*(k%2),.41*Math.sin(t),.132);
     if(i===2){
      const p=n=>[.427*Math.cos(n*pi/6),.526+.222*(n%2),.427*Math.sin(n*pi/6)];
      rod(g,white,p(k),p(k+1),.043)
     }
    }
    if(i===1)for(const h of [.56,.834])ring(g,white,0,h,0,.406,.052).rotation.x=pi/2
   });
   a.point(x,z,'Pick egg',()=>{
    if(found!==j){a.praise('Find '+patterns[order[found]]+' first');return}
    egg.visible=false;found++;
    if(found===3)return a.win();
    a.praise('Next · '+patterns[order[found]])
   },{ready:()=>egg.visible,name:patterns[i],hint:()=>found<3?'Find '+patterns[order[found]]:''})
  }
 }
 function fish(a,slow){
  const water=oval(a.scene,0x3da7cd,0,.028,-1.68,10.8,.019,8.71);
  const school=[],g=group(a.scene);
  for(let j=0;j<34;j++){
   const t=j*tau/34;
   gem(g,j%3?0x758f7f:0x5f825b,Math.cos(t)*5.26,.142,-1.68+Math.sin(t)*4.21,.891,.46,.77)
  }
  for(let i=0;i<7;i++)box(g,0xc68046,0,.146,1.12+i*.434,3.137,.226,.415);
  for(let i=0;i<4;i++){
   const o=a.object(0,0,g=>{
    const c=[0xffaf31,0xe66044,0x1b6486,0xfde48e][i];
    oval(g,c,0,.064,0,.357,.227,.874);
    gem(g,c,0,.069,-.465,.452,.14,.362);
    for(const s of [-1,1])oval(g,0x2e303d,s*.112,.136,.205,.082)
   });
   school.push(o)
  }
  a.pack(g);
  const float=a.object(0,-.64,g=>{
   oval(g,0xd94128,0,.188,0,.391,.49,.385);
   tube(g,white,0,.169,0,.211,.216,.137);
   rod(g,0xe94816,[0,.28,0],[0,.617,0],.037)
  });
  const rodRig=a.object(0,3.46,g=>{
   rod(g,0x79442e,[.39,.83,-.19],[.568,1.859,-2.364],.046);
   rod(g,white,[.568,1.859,-2.364],[0,.583,-4.1],.012)
  });
  let phase=0,n=0,when=0,best=0;
  a.blocked=()=>true;
  a.labelText=()=> 'Derby · '+n+' / 3';
  a.clue=()=> 'Cast at the float';
  function reset(){phase=0;float.visible=rodRig.visible=false}
  function cast(){
   if(!phase){
    phase=1;when=a.time+1.15+.38*((n+farm.day)%3);float.visible=rodRig.visible=true;a.praise('Watch the float…');return
   }
   if(phase===1)return a.praise('Almost! Wait for Hook.');
   if(phase===2){phase=3;a.praise('It’s on the line!');return}
   const size=15+(farm.day*7+n*23)%35+(a.time-when<2.38?10:0);
   n++;best=Math.max(best,size);reset();
   if(n===3)return a.win(best);
   a.praise(size+' cm · Best '+best+' cm')
  }
  reset();a.busy=true;a.theme='water';
  a.flat=(b,t)=>flatPlay.pond(b,t,phase,['Cast','Wait…','Hook!','Reel in'][phase]);
  a.point(0,-.64,()=>['Cast','Wait…','Hook!','Reel in'][phase],cast,{radius:10,height:.994,hint:()=>['Cast at the pond','Watch the float','Hook now!','Bring it in'][phase]});
  a.step=()=>{
   a.mark.visible=false;a.aim.hidden=true;a.farmer.root.rotation.y=pi;
   if(phase===1&&a.time>=when){phase=2;a.praise('Bite! Hook now.')}
   if(phase===2&&!slow&&!farm.play?.kids&&!quietMotion.matches&&a.time-when>3.8){reset();a.praise('It swam off. Cast again!')}
  };
  a.animate=t=>{
   float.position.y=phase===2?-.234:phase===3?.39:Math.sin(t*4)*.064;
   water.rotation.z=.018*Math.sin(t);
   school.forEach((o,i)=>{
    const u=t*.67+i*1.56;
    if(i===n&&phase>=2){
     o.position.set(0,phase===3?.52:.078,-.68);o.rotation.x=phase===3?-.849:0;o.rotation.y=0
    }else{
     o.position.set(Math.cos(u)*(3.28-i*.31),.039,-1.78+Math.sin(u)*1.96);
     o.rotation.x=0;o.rotation.y=Math.atan2(-3.1*Math.sin(u),1.96*Math.cos(u))
    }
   })
  }
 }
 function pumpkins(a){
  const target=7+farm.day%3;
  const pairs=[[3,4],[2,6],[4,5]][target-7];
  const weights=[...pairs,...[2,3,4,5,6].filter(x=>!pairs.includes(x)).slice(0,2)];
  const pos=[[-3.48,1.6],[2.76,-2.36],[3.34,1.34],[-2.8,-2.64]];
  const wagon=a.object(0,-4.51,g=>{
   box(g,0x9b4632,0,.53,0,3.35,.764,1.41);
   for(const s of [-1,1])for(const t of [-1,1]){
    oval(g,0x482c27,s*1.17,.392,t*.674,.796,.758,.235);
    oval(g,0xffc462,s*1.17,.384,t*.799,.268,.274,.121)
   }
  });
  let sum=0;const selected=[];
  a.labelText=()=>sum+' / '+target+' kg';
  a.clue=()=> 'Find '+(target-sum)+' kg more';
  for(const [i,kg] of weights.entries()){
   const [x,z]=pos[(i+farm.day)%4];
   const p=a.object(x,z,g=>{
    for(let j=0;j<9;j++){
     const t=j*tau/9;
     oval(g,j%2?0xee6c19:0xf88224,.339*Math.cos(t),.437,.34*Math.sin(t),.668,.92,.672)
    }
    rod(g,0x44813f,[0,.768,0],[.123,1.181,.08],.092);
    for(let j=0;j<kg;j++)oval(g,0xffffa4,.153*(j-(kg-1)*.5),.423,.668,.117)
   });
   p.scale.setScalar(.61+.081*kg);
   const item={p,x,z,k:i};
   a.point(x,z,'Load '+kg+' kg',()=>{
    if(sum+kg>target){
     for(const it of selected)it.p.position.set(it.x,0,it.z);
     selected.length=0;sum=0;return a.praise('Too heavy! Try '+pairs.join(' + ')+'.')
    }
    p.position.set(selected.length*1.244-.628,.91,wagon.position.z);
    selected.push(item);sum+=kg;
    if(sum===target)return a.win();
    if(!weights.some((n,j)=>n===target-sum&&!selected.some(it=>it.k===j)))return a.praise('Try another. Overweight resets the wagon.');
    a.praise((target-sum)+' kg left')
   },{ready:()=>!selected.includes(item),name:kg+' kg',hint:'Aim for '+target+' kg'})
  }
 }
 function snow(a){
  const spots=[[-3.22,2.53],[.14,1.88],[3.43,2.71]],powers=[2,0,1],labels=['Soft','Medium','Strong'];
  const thrower=wardrobeElement(a.pad,'ffPower');thrower.hidden=true;
  const ball=oval(a.scene,0xffffff,0,.82,0,.44);ball.visible=false;
  let shots=0,active=-1,toss=null;
  a.theme='ice';
  a.overlay=(b,t,pt)=>{
   const i=shots;if(i>=3)return;
   const [x,y]=pt(...spots[i]),r=Math.min(37,b.size*.107),cy=Math.max(r+22,y-b.h*.42);
   for(let j=0;j<5;j++)b.dot(x,cy,r*(1-.19*j),j%2?'#fff7da':'#ca392b');
   for(let j=0;j<=powers[i];j++)b.dot(x+(j-powers[i]*.5)*16,cy-r-11,6,'#885103');
   if(toss){
    const u=clamp((a.time-toss.start)/.78,0,1);
    b.dot(x,y+(cy-y)*u-4*r*u*(1-u),11,'#fff')
   }
  };
  a.labelText=()=>shots+' / 3 snow targets';
  a.clue=()=> 'Tap Aim at the next target';
  for(const [i,[x,z]] of spots.entries()){
   const length=3.46+powers[i]*1.28;
   const board=a.object(x,z-length,g=>{
    box(g,0x85512e,0,.82,0,.166,1.65,.168);
    for(let n=0;n<3;n++)oval(g,n===1?white:0xd64444,0,1.611,.117*n,1.73-.54*n,1.73-.54*n,.185,18);
    for(let j=0;j<=powers[i];j++)gem(g,0xffbc32,(j-powers[i]/2)*.452,2.716,0,.302)
   });
   a.object(x,z,g=>{
    box(g,0x85522e,0,.62,0,.085,1.24,.085);
    box(g,0x24a989,.336,1.06,0,.63,.423,.062)
   });
   a.point(x,z,'Aim',()=>{
    if(toss)return;
    active=i;thrower.hidden=false;thrower.replaceChildren();
    a.praise(labels[powers[i]]+' throw · '+(powers[i]+1)+' dots');
    for(let power=0;power<3;power++){
     const b=wardrobeElement(thrower,'',labels[power],'button');
     b.onclick=()=>{
      if(!b.isConnected||active!==i||toss||(!flatPlay.direct(a)&&Math.hypot(a.p.x-x,a.p.z-z)>1.9))return;
      const from=a.p.clone();from.y=1.279;
      thrower.hidden=true;active=-1;
      const to=V(x,power===powers[i]?1.61:.157,z-3.46-1.28*power);
      toss={from,to,board,hit:power===powers[i],start:a.time};
      ball.visible=true;a.busy=true
     }
    }
   },{ready:()=>i===shots,name:'flag',short:'Aim',hint:'Aim at the rings'})
  }
  a.step=(dt,speed)=>{
   if(speed&&active>=0){thrower.hidden=true;active=-1}
   if(!toss)return;
   const {start,from,to,hit,board}=toss;
   const u=quietMotion.matches?1:clamp((a.time-start)/.78,0,1);
   ball.position.lerpVectors(from,to,u);ball.position.y+=5.9*u*(1-u);
   if(u<1)return;
   ball.visible=false;a.busy=false;toss=null;
   if(!hit)return a.praise('Try a '+labels[powers[shots]].toLowerCase()+' throw.');
   board.rotation.x=-1.46;
   if(++shots===3)return a.win();
   a.praise('Bullseye!')
  }
 }
 valleyBook.add('town','star','Festival games',()=>count()+' / 4 badges · '+(fairDay()?names[seasonIndex()]:'Practise today'),()=>menu(),()=>!!openBeds()&&!voyage,()=>fairDay()&&farm.fair!==farm.day);
 return {link,menu}
})();
