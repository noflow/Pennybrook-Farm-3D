'use strict';
const familyHome=(()=>{
 const h=farm.rooms??={fire:true,channel:0,lights:{}};
 const names={home:'Farmhouse',den:'Family room',loft:'Upstairs bedroom',guest:'Guest bedroom',bath:'Bathroom'};
 const here=()=>room?.section||'home';
 const on=()=>h.lights[here()]!==false;
 const tasks={
  hall:['home','Rooms'],hearth:['sun','Fireplace'],screen:['compass','Watch TV'],switchLight:['hearthLamp','Lights'],
  bathTap:['drop','Bath'],shelfRead:['shelf','Read'],sofaRest:['sofa','Rest'],upstairs:['home','Upstairs'],dream:['moon','Sleep'],mirror:['hat','Outfit']
 };
 Object.assign(offers,tasks);
 function move(k){
  closePanel();
  if(room?.id!=='home')return homeTrip('room-'+k);
  selectRoom('home',k);warp(0,2.35,pi,0);sound.play('door');saveFarm();tell(names[k],'home')
 }
 function menu(){
  dialog('House rooms','home','picturePage');
  for(const [k,ic,txt] of [['home','cookpot','Kitchen, furniture and fireplace'],['den','sofa','Television, stairs and sofa'],['loft','bed','Sleep or read by the window'],['guest','shelf','Twin beds and a story shelf'],['bath','drop','Bubble bath and mirror']]){
   option(ic,names[k],txt,()=>move(k),room?.id==='home'&&here()===k)
  }
  if(room?.id==='home'){
   option('hearthLamp',on()?'Turn off lights':'Turn on lights',names[here()],()=>action('switchLight'));
   if(here()==='home')option('sun',h.fire?'Put out fireplace':'Light fireplace','Kitchen hearth',()=>action('hearth'))
  }
 }
 function action(k){
  if(k==='hall')return menu();
  if(k==='upstairs')return move('loft');
  if(k==='dream')return sleepPanel();
  if(k==='mirror')return dressPanel();
  if(k==='screen'){
   dialog('Pennybrook TV','compass','dayBook');
   note(['Choose a channel.',estate.climate(farm.day+1)+' tomorrow · '+horizon.outlook(farm.day+1),trading.headline(),'Today’s animal · '+farm.pals[produce[farm.day%3]].name][h.channel]);
   for(const [i,n] of ['Power off','Weather report','Market news','Animal corner'].entries())
    option(['exit','sun','coin','cow'][i],n,h.channel===i?'Now showing':'',()=>{h.channel=i;saveFarm();closePanel();tell(i?[null,estate.climate(farm.day+1)+' tomorrow',trading.headline(),'Meet '+farm.pals[produce[farm.day%3]].name][i]:'TV off','compass')});
   return
  }
  if(k==='shelfRead'){
   dialog('The story shelf','shelf','dayBook');
   note(['Grandma planted an acorn on her first morning. By the time the barn needed a new roof, that oak shaded the whole picnic table.','Biscuit buried a carrot to grow a carrot tree. The next morning he found a rabbit, a leaf and a brand-new friend.','Poppy sat on a blue pebble all week. When it never hatched, she painted it yellow and gave it a name.'][farm.day%3]);
   option('moon','Read tomorrow’s chapter','A new story each morning',closePanel);return
  }
  closePanel();
  if(k==='hearth'){h.fire=!h.fire;tell(h.fire?'Fire crackling':'Fire out','sun')}
  if(k==='switchLight'){h.lights[here()]=!on();tell(on()?'Lights on':'Lights out','hearthLamp')}
  if(k==='bathTap'){
   h.bubbles=!h.bubbles;
   const bonus=h.bubbles&&h.washed!==farm.day;
   if(bonus){h.washed=farm.day;horizon.add(1)}
   tell(h.bubbles?'Bubble bath!'+(bonus?' · +1 XP':''):'Tub drained','drop')
  }
  if(k==='sofaRest'){
   dialog('Rest on the sofa','sofa');
   option('sun','Rest for 30 minutes','Move the farm clock ahead',()=>{farm.minutes=Math.min(1320,farm.minutes+30);saveFarm();closePanel()});
   option('compass','Watch TV','Choose a channel',()=>action('screen'))
  }
  saveFarm()
 }
 function add(root,g,k){
  const teal=0x297f78,wood=0x975434,oak=0xe89f57,rose=0xeb695e;
  const model=(id,x,z,a=0,s=1)=>{
   const o=furnitureModel(id);o.position.set(x,.08,z);o.rotation.y=a;o.scale.setScalar(s);root.add(o)
  };
  const use=(type,x,z,height,atX=x,atZ=z)=>{
   const s=spot(type,x,z,1.34,height);s.placeName=tasks[type][1];s.fixture=true;s.anchor={x:atX,z:atZ}
  };
  const lit=lightSprite(root,0,2.6,-.4,5,4,0xffd88a);
  let screen,figures,bubbles,tub;
  if(k==='home'){
   // The entry mat is reserved by the existing furniture editor.
   use('hall',0,2.25,.4,-.88,3.49);
   use('hearth',0,2.25,1.03,0,-3.09);
   use('switchLight',0,2.25,1.22,1.19,3.6);
   for(let j=0;j<3;j++)box(g,teal,-.86,.097+j*.072,3.72-j*.18,.48,.084,.21)
  }else{
   use('hall',0,2.95,.56,0,3.58);
   use('switchLight',1.2,3,1.2,1.26,4);
   for(const s of [-1,1])windowBox(g,s*3,2.57,-4,1.8,1.38,false);
   rug(g,0,.56,3.4,2.58,k==='guest'?rose:teal);
   if(k==='den'){
    box(g,wood,0,.58,-3.29,3.86,1.13,1.03);box(g,oak,0,1.17,-3.29,4.03,.12,1.18);
    for(let i=-1;i<=1;i++){box(g,teal,i*1.24,.6,-2.76,1.16,.84,.064);oval(g,honey,i*1.24,.66,-2.68,.13)}
    box(g,ink,0,2.19,-3.37,3.59,2.01,.27);block(0,-3.29,4.03,1.16);use('screen',0,-1.9,2.28,0,-3.12);
    screen=box(root,0x74c6fc,0,2.2,-3.21,3.27,1.68,.07);
    figures=group(root,0,2.22,-3.1);
    oval(figures,0xffd757,.84,.29,0,.51,.51,.09);
    for(const s of [-1,1])oval(figures,0xfef5cf,-.68+s*.2,.25,.024,.72,s===1?.44:.58,.16);
    for(let x=-1;x<=1;x++)oval(figures,x?0x6fbf55:0x329574,x*.94,-.56,.06,1.37,.52,.11);
    bake(figures,false);
    model('sofa',-3.91,.14,pi/2,1.23);block(-3.91,.14,1.34,3.16);use('sofaRest',-2.51,.14,1,-3.78,.14);
    model('fern',-3.82,-2.84);model('hearthLamp',-4,2.58);
    for(let i=0;i<10;i++){
     const y=(i+1)*.299,z=1.18-i*.48;
     box(g,wood,3.51,y/2,z,2.16,y,.48);box(g,oak,3.51,y,z,2.26,.098,.484);
     if(i%2===0)tube(g,cream,2.49,y+.49,z,.065,.065,.96)
    }
    rod(g,teal,[2.49,1.25,1.24],[2.49,3.95,-3.18],.092);block(3.52,-1.02,2.24,4.81);use('upstairs',3.46,2.01,1,3.42,1)
   }else if(k==='bath'){
    for(let x=-5;x<=5;x++)for(let z=-4;z<=4;z++)box(g,(x+z)%2?0xbce9df:0xfdf7da,x*.91,.045,z*.93,.897,.06,.91);
    oval(g,cream,-2.44,.6,-1.37,4.04,1.41,2.46,22);
    tub=oval(root,0x60cfda,-2.44,1.19,-1.37,3.32,.23,1.76,20);
    ring(g,cream,-2.44,1.175,-1.37,1,.15).rotation.x=pi/2;g.children.at(-1).scale.set(1.76,.98,1);
    tube(g,honey,-4.39,1,-1.33,.092,.11,2);rod(g,honey,[-4.39,1.96,-1.33],[-3.84,1.96,-1.33],.093);
    block(-2.44,-1.37,3.98,2.34);use('bathTap',-2.19,.72,1.34,-2.44,-1.1);
    bubbles=group(root,-2.44,1.36,-1.37);
    for(let i=0;i<22;i++)oval(bubbles,i%2?0xb7ffff:0xf5fcff,Math.cos(i*4)*1.19,Math.sin(9*i)*.15+.12,Math.sin(4*i)*.54,.29+(i%4)*.063);
    bake(bubbles,false);
    box(g,teal,2.83,.57,-3.08,2.66,1.13,1.43);oval(g,cream,2.83,1.22,-3.08,1.81,.31,1.24);
    oval(g,wood,2.83,2.41,-3.77,1.76,2.07,.17);oval(g,0xbaeef4,2.83,2.41,-3.65,1.56,1.86,.12);
    block(2.83,-3.08,2.66,1.43);use('mirror',2.83,-1.88,2.35,2.83,-3.08);
    model('fern',4.18,2.83);model('shelf',4.38,.25,-pi/2)
   }else{
    for(let x of k==='guest'?[-2.8,2.8]:[-2.86]){
     model('bed',x,-1.6,0,k==='loft'?1.08:.86);block(x,-1.6,2.81,3.61);use('dream',x,.94,1.19,x,-1.25)
    }
    model('shelf',0,-3.41);block(0,-3.41,1.73,.66);use('shelfRead',0,-2.26,1.45,0,-3.2);
    model('hearthLamp',-4.42,-2.48);model('fern',4.13,2.73);
    if(k==='loft'){model('chair',2.38,-1.62,-.6);model('dining',3.63,-2.47);block(3.63,-2.47,1.87,1.87)}
   }
  }
  box(g,teal,1.28,1.02,4.06,.34,.37,.2);box(g,cream,1.28,1.09,3.93,.17,.17,.11);
  return t=>{
   lit.material.opacity=on()?.21:0;
   if(screen){
    screen.visible=figures.visible=!!h.channel;
    screen.material=mat([ink,0x54ade3,0xff9f4d,0x8aca63][h.channel]);
    figures.position.x=Math.sin(t*.8)*.1
   }
   if(tub){tub.visible=bubbles.visible=!!h.bubbles;bubbles.position.y=1.37+.07*Math.sin(t*4)}
  }
 }
 function tap(x,y){
  if(fishFrames.tap(x,y))return true;
  for(const s of places.filter(s=>s.fixture)){
   const a=project(s.anchor.x,s.h,s.anchor.z);
   if(a.visible&&Math.hypot(a.x-x,a.y-y)<26){travel(s,true);return true}
  }
  return here()==='home'&&tapFitting(x,y)
 }
 return {menu,move,action,tasks,here,names,on,add,tap,h}
})();
