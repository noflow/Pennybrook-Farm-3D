'use strict';
const petSchool=(()=>{
 const buddy=k=>k?petCentre.pet(k):farm.pals.dog;
 const back=k=>()=>k?petCentre.card(k):petPanel('dog');
 const tricks=['Bow','Spin','Hop'];
 const dry=k=>['ink','clover','thimble'].includes(k);
 const bathName=k=>dry(k)?'Brush and groom':k==='pebble'?'Shell spa':'Bubble bath';
 let trick,star,when,playing;
 function link(k){
  if(!buddy(k))return;
  option('heart','Best friends',bathName(k)+' · Tricks · Fetch',()=>menu(k))
 }
 function menu(k,msg=''){
  const p=buddy(k);if(!p)return;
  valleyBook.page(p.name+' · Best friends','pawPrint',back(k),msg);
  bondBar(p);
  note('Learn each move, then try it together on your walks.');
  const hint=key=>p[key]===farm.day||p.bond===10?'Again for fun':'Today · +½ heart';
  option('drop',bathName(k),hint('washed'),()=>lesson(k,'washed'));
  option('ball','Play fetch',hint('retrieved'),()=>lesson(k,'retrieved'));
  for(const [j,name] of tricks.entries()){
   const known=p.training?.[j],here=petCentre.active()===k&&dog.root.visible&&dist(pos,dogPos)<3.4&&!fetchGame;
   option('star',known?(here?'Show ':'Practise ')+name:'Teach '+name,known?here?'See it on your walk':'Walk together to show this trick':hint('trainedAt'),()=>{
    if(!known||!here)return lesson(k,'trainedAt',j);
    closePanel();star=k;trick=j;playing=dog.root.children[0];when=clock;petUntil=clock+1.63;
    tell(p.name+' · '+name+'!','heart')
   })
  }
 }
 function pose(root,j,u){
  const wave=Math.sin(pi*u);
  root.rotation.x=j===0?.41*wave:0;
  root.rotation.y=j===1?u*tau:0;
  root.position.y=j===2?.67*wave:j===0?.093*wave:0
 }
 function perform(speed){
  if(trick==null)return;
  const r=dog.root.children[0];
  if(!r||r!==playing||star!==petCentre.active()||speed>1.2||clock-when>1.59||quietMotion.matches){
   if(playing)pose(playing,-1,0);playing=null;
   trick=null;return
  }
  pose(r,trick,(clock-when)/1.59)
 }
 function lesson(k,key,j){
  const p=buddy(k),wash=key==='washed',fetch=key==='retrieved',brush=dry(k),shell=k==='pebble';
  const title=wash?bathName(k):fetch?'Play fetch':tricks[j];
  const actions=wash?[
   [brush?'Comb gently':shell?'Splash water':'Wet fur','Nice and gentle!'],
   [brush?'Brush softly':shell?'Polish shell':'Make bubbles',brush?'Smooth coat!':'All clean!',1.42],
   [brush?'Finish grooming':shell?'Pat dry':'Rinse and dry','Sparkling!',1.38]
  ]:fetch?[
   ['Throw the ball','Off you go!',1.21],['Call '+p.name,'Good catch!',1.25],['Trade a treat','Thank you!']
  ]:[['Show the sign','Look at me!'],['Try '+title,'Good job!',1.57],['Give praise','You did it!',1.13]];
  const start=[-1.04,1.08];
  handsOn({title:p.name+' · '+title,art:wash?'drop':fetch?'ball':'heart',back:()=>menu(k),start,
   steps:actions.map(([action,message,duration])=>[0,0,p.name,action,message,duration]),
   finish(a,retry,done){
    const bonus=p[key]!==farm.day&&p.bond<10;
    if(!estate.saveChange(()=>{
     if(p!==buddy(k))return false;
     if(bonus)p.bond++;
     p[key]=farm.day;if(j!=null)(p.training??={})[j]=true;
     return true
    }))return retry(estate.retry());
    done();
    a.finish((j!=null?title+' learned!':p.name+' is happy!')+(bonus?' +½ heart':''),()=>menu(k),'All done')
   },
   build(a){
    living.meadow(a);
    const pet=k?petCentre.model(k):puppy();
    a.scene.add(pet.root);const rig=pet.root;
    rig.scale.setScalar(k==='thimble'?1:1.34);
    const shade=contact(a.scene,0,0,1.42,1.21,.054);
    a.view={up:3.63,away:4.55,look:.85};
    a.blocked=q=>Math.hypot(q.x,q.z)<.8;
    a.object(0,0,g=>{
     for(const x of [-5,5])valleyWorks.pine(g,x,-3,1.23,false);
     for(let i=-5;i<=5;i++){
      box(g,0xf4d392,i,.57,-3.39,.19,1.18,.19);
      for(let h of [.4,.89])box(g,0xffe6b5,i,h,-3.39,1,.14,.12);
      living.flower(g,i*.85,-2.77+.23*Math.sin(i*4),i%2?0xfb667f:0xffcf34,.77)
     }
     if(wash&&!brush){
      tube(g,0x298b9b,0,.21,0,1.08,.94,.37,24);
      tube(g,0xfff2c4,0,.38,0,1.11,1.11,.083,24);
      tube(g,0x72daef,0,.43,0,1.01,1.01,.058,24)
     }else{
      tube(g,0xf47d49,0,.079,0,1.19,1.18,.056,24);
      tube(g,0xffda88,0,.112,0,1.02,1.02,.032,24)
     }
    });
    const bubbles=wash?Array.from({length:22},(_,i)=>oval(a.scene,brush?0xfbec7b:i%2?0xf2ffff:0xb7eafa,0,0,0,.15)):[];
    const tool=a.object(0,0,g=>{
     if(fetch){
      oval(g,0xe94e35,0,0,0,.413);
      tube(g,0xffdf68,0,0,0,.211,.211,.085)
     }else if(wash){
      box(g,brush?0xaa703b:0xffec51,0,0,0,.49,.176,.27);
      if(brush)for(let b=-2;b<=2;b++)box(g,cream,b*.072,-.11,0,.023,.14,.19)
     }else gem(g,0xe26344,0,0,0,.33,.33,.33)
    });
    return (n,f,t)=>{
     const ease=u=>.5-.5*Math.cos(pi*clamp(u,0,1));
     const out=n===0?ease((f-.25)*1.38):n===1?1-ease(f):0;
     const moving=fetch&&out>0&&out<1;
     const x=fetch?2.93*out:0,z=fetch?-1.41*out:0;
     const u=j!=null&&n>0&&n<3?f:0;
     pose(rig,j,u);rig.rotation.y+=moving?(n===0?2.08:-1.06):-.51;
     rig.position.y+=wash&&!brush?.24:.13;
     rig.position.x=shade.position.x=x;rig.position.z=shade.position.z=z;
     pet.animate(t,moving?4:0,n===3||n===2&&!wash);
     if(fetch){
      const toss=n===0?ease(f*1.15):out;
      tool.position.set(-.39+3.66*toss,.41+(n?0:1.55*Math.sin(pi*toss)),.58-1.86*toss);
      tool.visible=n<3
     }else{
      tool.visible=f>0;
      tool.position.set(.18+.34*Math.sin(f*pi*5),wash?(shell?.87:1.34):1.72,.24);
      bubbles.forEach((g,i)=>{
       const h=(t*.63+i/22)%1;
       g.visible=n===1||n===2&&f<.72;
       g.position.set(.79*Math.sin(i*2.4),.47+h*(brush?.82:1.71),.65*Math.cos(i*2.4));
       g.scale.setScalar((brush?.1:.245)*Math.sin(pi*h)*(n===2?1-f:1))
      })
     }
    }
   }
  })
 }
 return {link,perform}
})();
