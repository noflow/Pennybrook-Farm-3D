'use strict';
// The paper, map and plaza all read the same local calendar, including on reload.
const townShow=(()=>{
 const x=28.54,z=-7.48,drop={x:19.54,z:-.58};
 const party=()=>birthdays.findIndex((d,i)=>birthday(i));
 const visitor=()=>['Lark','Rowan','Cora'][Math.floor(farm.day/3)%3];
 const today=()=>party()>=0?3:(farm.day-1)%3;
 const labels=()=>['Kit’s street drums','Outdoor seed swap',visitor()+'’s lost parcel',who(Math.max(0,party()))+'’s birthday'];
 const icons=['star','sprout','parcel','heart'];
 const show=()=>ownWorld.go('streetShow');
 const available=()=>chapter()>=2;
 const done=()=>today()===3?living.get().party===farm.day:life.read().showDay===farm.day;
 const find=()=>today()===2&&life.read().looking===farm.day&&life.read().found!==farm.day;
 const clue=()=>done()?'✓ Come back tomorrow':find()?'By the bridge path':'Meet beside the fountain';
 function link(){if(available())option(icons[today()],labels()[today()],clue(),find()?seek:show)}
 function tile(add){if(available())add(icons[today()],labels()[today()],find()?seek:show,clue())}
 let spot,actor,modelDay,root;
 const kit=()=>farmer({...farm.look,...villagers[1],shirt:4,hair:3,hat:0xea634e,name:'Kit',npc:true});
 const hosts=new Map();
 function host(){
  const role=today(),name=role===0?'Kit':role===1?'Sage':visitor();
  if(!hosts.has(name)){
   const i=role===1?0:1+Math.floor(farm.day/3)%3;
   hosts.set(name,role===0?kit():farmer({...farm.look,...villagers[i],shirt:[2,0,3,1][i],hat:[0x279779,0x9663c3,0xffac40,0x295473][i],name,npc:true}))
  }
  return hosts.get(name)
 }
 function drum(g,rim){
  tube(g,rim?0x228c9a:0xcc482e,0,.59,0,.44,.34,.83);
  for(let i=0;i<10;i++){
   const a=i*pi*.2;
   rod(g,0xffc75d,[.37*Math.sin(a),.24,.37*Math.cos(a)],[.43*Math.sin(a+.31),.95,.43*Math.cos(a+.31)],.022)
  }
  tube(g,cream,0,1.03,0,.46,.46,.09);
  for(const h of [.25,.94])tube(g,0x613829,0,h,0,h<.3?.39:.46,h<.3?.39:.46,.083)
 }
 function parcel(g){
  box(g,0xffae47,0,.28,0,.76,.55,.58);
  box(g,0xffe796,0,.28,0,.12,.57,.612);box(g,0xffe796,0,.28,0,.78,.57,.11);
  for(const s of [-1,1])ring(g,0xeb573b,.116*s,.64,0,.119,.037)
 }
 function stage(g,k){
  const n=k-1,b=group(g);b.rotation.y=-pi/2;
  tube(b,0x934931,0,.063,0,1.37,1.41,.139,24);
  tube(b,0xe7ac60,0,.151,0,1.33,1.33,.052,24);
  for(const s of [-1,1])box(b,0xa96532,1.26*s,1.55,-.66,.091,3.11,.096);
  for(let j=-4;j<5;j++){
   const h=2.94+.014*j*j;
   box(b,0x6e4b32,j*.286,h,-.66,.32,.031,.048,j*.089);
   gem(b,[0xec5c4f,0xffc946,0x49bdaa,0xf080ac][(j+4)%4],j*.286,h-.143,-.66,.243,.32,.071)
  }
  if(!n){
   for(const s of [-1,1])drum(group(b,.49*s,.17,.5),s===1)
  }else if(n===1){
   const stand=group(b,0,.17,.36);stand.scale.setScalar(.65);townLife.awning(stand)
  }else if(n===2){
   for(const s of [-1,1]){
    const suitcase=group(b,.83*s,.18,.29);suitcase.rotation.y=s*-.34;
    box(suitcase,0x794030,0,.34,0,.75,.68,.59);
    for(const j of [-1,1])box(suitcase,0xd98d47,.22*j,.34,0,.063,.7,.62);
    ring(suitcase,0x684435,0,.69,0,.14,.034)
   }
  }else{
   tube(b,0x336e77,0,.59,.5,.26,.54,.82);
   tube(b,cream,0,1.02,.5,.82,.79,.12);
   tube(b,0xfd7972,0,1.26,.5,.59,.59,.39);
   tube(b,cream,0,1.48,.5,.61,.61,.08);
   for(let i=-1;i<=1;i++){
    tube(b,0x39aca8,i*.27,1.68,.5,.038,.038,.34);
    gem(b,0xffb622,i*.27,1.94,.5,.124,.24,.115)
   }
   for(const s of [-1,1])oval(b,s===1?0xee654c:0x5ac6cd,s*1.18,2.42,-.33,.651,.82,.651)
  }
 }
 function build(){
  spot=ownWorld.point('streetShow','Town stage','star',x,z,()=>visit(),available);
  root=group(world,x+1.22,outdoorGround(x,z)+.179,z);
  root.rotation.y=-pi/2;
  ownWorld.layer(x+1.03,z,()=>available()?1+today():0,stage,[2.02,2.64,3.32]);
  const packageStop=ownWorld.point('parcelTrail','Lost parcel','parcel',drop.x,drop.z,recover,find);
  packageStop.local=true;
  ownWorld.layer(drop.x,drop.z,find,parcel);
  tick(0);ownWorld.sync()
 }
 function tick(dt){
  if(modelDay!==farm.day){
   modelDay=farm.day;
   spot.title=labels()[today()];spot.art=icons[today()];
   if(actor)actor.root.removeFromParent();
   actor=null;
  }
  root.visible=available()&&today()!==3&&dist(pos,spot)<37;
  if(!root.visible)return;
  if(!actor){actor=host();root.add(actor.root)}
  const t=quietMotion.matches?0:clock;
  const beat=.5+.5*Math.sin(t*7);
  actor.root.rotation.y=today()===0?.26*Math.sin(3.5*t):.15*Math.sin(t);
  actor.animate(dt,t,0,false,today()===0?{reach:.46+.42*beat,kneel:.14*beat}:{wave:dist(pos,spot)<4?.6+.3*Math.sin(t*3):0})
 }
 function seek(){ownWorld.go('parcelTrail')}
 function recover(){
  if(!find())return;
  life.change(d=>{d.found=farm.day},()=>{
   valleyBook.page('Found it!','parcel',()=>porchClub.paper());
   option('boot','Return the parcel','Walk back to '+visitor(),show)
  },()=>porchClub.paper())
 }
 function visit(msg=''){
  const n=today(),seed=seasonCrop();
  if(n===3)return townLife.birthdayPlan(party(),msg,true);
  valleyBook.page(labels()[n],icons[n],()=>porchClub.paper(),msg);
  if(done()){
   note('✓ Thank you! There’ll be something new here tomorrow.');
   if(n===1&&life.read().swap?.day===farm.day){
    const s=life.read().swap;
    if(!s.trade)life.refund(visit);
    else if(farm.stock[s.i]===s.left)option('carrot','Undo · Seed swap','Return both packets for your carrot',()=>life.change(d=>{
     if(d.swap!==s||farm.stock[s.i]!==s.left)return false;
     farm.stock[s.i]-=2;farm.goods[0]++;delete d.swap;delete d.showDay
    },()=>visit('Your carrot is back!'),visit))
   }
   if(!n)option('star','Play again','Try the drums for fun',play);
   return
  }
  if(!n){
   note('“I’m Kit. Can you help me play my drums? Red goes BOOM. Blue goes TAP.”');
   option('star','Join Kit','Play together · Earn 4 coins',play)
  }else if(n===1){
   note('“I’m Sage. Trade a carrot or pay 3 coins for two packets.”');
   for(const i of [...new Set([seed,(farm.day+2)%5,1])]){
    const s=seeds[i];
    for(const trade of [true,false]){
     const cost=trade?'one carrot':'3 coins';
     option(s.icon,'2 '+s.name+' seeds','Trade '+cost,()=>life.change(d=>{
      if(done()||(trade?!farm.goods[0]:farm.coins<3))return false;
      if(trade)farm.goods[0]--;else farm.coins-=3;
      farm.stock[i]+=2;d.showDay=farm.day;d.swap={day:farm.day,i,trade,left:farm.stock[i]}
     },()=>{
      const left=farm.stock[i];
      if(!trade)life.bought('Seed swap',3,()=>done()&&farm.stock[i]===left,()=>{
       farm.stock[i]-=2;delete life.data().showDay;delete life.data().swap
      });
      visit('Two '+s.name.toLowerCase()+' packets packed!')
     },visit),trade?!farm.goods[0]:farm.coins<3)
    }
   }
  }else if(life.read().found!==farm.day){
   note('“I’m '+visitor()+'. My present fell off the cart near the bridge. Look for a red bow!”');
   option('compass','Look for the parcel','Follow the path · Earn 2 seeds',()=>life.change(d=>{d.looking=farm.day},seek,visit))
  }else option('parcel','Give it back','Two '+seeds[seed].name+' seeds',()=>life.change(d=>{
   if(done()||d.found!==farm.day)return false;
   d.showDay=farm.day;farm.stock[seed]+=2
  },()=>visit('You saved the day! Two seed packets in your bag.'),visit))
 }
 function play(){
  const pattern=farm.day%2?[0,1,0,0]:[1,0,1,1];
  const steps=pattern.map((side,i)=>[side?1.03:-1.03,0,side?'blue drum':'red drum',side?'Tap blue':'Boom red',i<3?'Great! Find '+(pattern[i+1]?'blue.':'red.'):'Great show!',.55]);
  handsOn({title:'Kit’s drums',art:'star',back:()=>visit(),steps,start:[-1.73,1],finish(a,retry,complete){
   const won=!done();
   if(won&&!estate.saveChange(()=>{life.data().showDay=farm.day;farm.coins+=4;return true}))return retry(estate.retry());
   complete();a.finish(won?'Great show! +4 coins':'Great show!',()=>visit(),'Take a bow')
  },build(a){
   living.meadow(a);
   const host=kit();a.scene.add(host.root);host.root.position.z=-1.34;
   const pots=[0,1].map(s=>a.object(s?1.03:-1.03,0,g=>drum(g,s)));
   a.onAction=n=>sound.drum(pattern[n]);
   return (n,f,t,dt)=>{
    host.animate(dt,t,0,false,{wave:.56+.34*Math.sin(5*t)});
    pots.forEach((g,i)=>g.scale.y=(pattern[n]===i?1.08+.08*Math.sin(t*6):1)-(pattern[n]===i?.27*Math.sin(f*pi):0))
   }
  }})
 }
 return {build,tick,link,tile}
})();
