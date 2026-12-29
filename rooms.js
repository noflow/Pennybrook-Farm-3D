'use strict';
const familyHome=(()=>{
 const h=farm.rooms??={fire:true,channel:0,lights:{}};
 const names={attic:'Attic',cellar:'Basement',bunk:'Bunk room',home:'Farmhouse',den:'Family room',loft:'Upstairs bedroom',guest:'Guest bedroom',bath:'Bathroom',library:'Upstairs library'};
 const here=()=>room?.section||'home';
 const on=()=>h.lights[here()]!==false;
 const tasks={
  tank:['fish','Aquarium'],hall:['home','Rooms'],hearth:['sun','Fireplace'],screen:['compass','Watch TV'],switchLight:['hearthLamp','Lights'],
  schoolBook:['storyBook','Play & read'],bathTap:['drop','Bath'],shelfRead:['shelf','Read'],sofaRest:['sofa','Rest'],upstairs:['home','Upstairs'],dream:['moon','Sleep'],mirror:['hat','Outfit']
 };
 Object.assign(offers,tasks);
 function move(k){
  if(!homeWings.enabled(k))return;
  closePanel();
  if(room?.id!=='home')return homeTrip('room-'+k);
  selectRoom('home',k);warp(0,2.35,pi,0);sound.play('door');saveFarm();tell(names[k],'home')
 }
 function menu(){
  dialog('House rooms','home','picturePage');
  for(const [k,ic,txt] of [['home','cookpot','Kitchen, furniture and fireplace'],['den','sofa','Television, stairs and sofa'],['loft','bed','Sleep or read by the window'],['guest','shelf','Twin beds and a story shelf'],['bath','drop','Bubble bath and mirror']]){
   option(ic,names[k],txt,()=>move(k),room?.id==='home'&&here()===k)
  }
  homeWings.options();
  if(chapter()>=7){
   option('bed','Bunk room','A spare bedroom',()=>move('bunk'));
   option('shelf','Attic','Grandma’s story shelf',()=>move('attic'));
   option('fish','Basement','Visit your aquarium',()=>move('cellar'))
  }
  if(farm.ownWorld?.loft)option('shelf','Upstairs library','Read by the fire',()=>move('library'));
  if(chapter()>=7)option('flower','Wallpaper and floors','Choose a room',()=>loftWorks.roomsPage());
  if(room?.id==='home'){
   option('hearthLamp',on()?'Turn off lights':'Turn on lights',names[here()],()=>action('switchLight'));
   if(here()==='home')option('sun',h.fire?'Put out fireplace':'Light fireplace','Kitchen hearth',()=>action('hearth'))
  }
 }
 // The TV points to existing postcards. A retake changes the programme
 // without adding another copy of the image to a farm save.
 function album(){
  const cards=[];
  function add(id,title,q){
   if(!Number.isSafeInteger(q?.day)||q.day<1||typeof q.pic!=='string'||q.pic.length>24000||
    !/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(q.pic))return;
   cards.push({id,title,day:q.day,pic:q.pic})
  }
  add('family','Grandma’s visit',farm.reunion);
  add('friends','Pennybrook picnic',farm.rambles?.picnic?.card);
  for(const [id,title] of Object.entries({berry:'Garden picnic',frog:'Lily Lake',hummer:'Fern Falls',orca:'Pearl Pier'}))
   add(id,title,farm.postcards?.[id]);
  for(const [i,title] of ['Flower cart','Farm tour','Hayride','Sleigh ride'].entries())
   add('ride'+i,title,farm.waters?.ridePhotos?.[i]);
  return cards.sort((a,b)=>b.day-a.day)
 }
 let tune=0;
 function channel(i,label,card,play=false){
  if(room?.id!=='home'||here()!=='den'||!panel.open)return;
  estate.saveChange(()=>{
   h.channel=i;
   if(card)h.postcard=card.id;else delete h.postcard;
   if(play)h.slides=true;else delete h.slides
  });
  if(!canSave){const error=content.querySelector('.rootsWin, p');if(error){error.setAttribute('role','alert');error.textContent=estate.retry()}return}
  tune++;closePanel();tell(label,card?'heart':'compass')
 }
 function photos(cards,index,focus){
  const back=()=>action('screen'),q=cards[index],el=wardrobeElement;
  dialog('Photo channel','heart','picturePage rootsPage');
  simpleUI.returnTo(back);
  if(!q){
   note('Keep your first picture to put it on TV! Try the Postcard trail in Outfit → Patterns → Quests. You can also bring home pictures from the picnic, Ribbon rides and Grandma’s visit.');
   option('exit','Channels','',back);return
  }
  panel.classList.add('tvPhotos');
  const viewer=el(content,'tvViewer');
  const text=el(content,'rootsWin',q.title+' · Day '+q.day+' · '+(index+1)+' / '+cards.length);
  text.setAttribute('role','status');
  const pic=el(viewer,'showPhoto','','img');pic.alt=q.title+' on day '+q.day;
  if(cards.length>1){
   const row=el(viewer,'wearTabs');
   for(const [d,title] of [[-1,'Previous'],[1,'Next']]){
    const b=el(row,'',title,'button');
    b.onclick=()=>photos(cards,(index+cards.length+d)%cards.length,d);
    if(d===focus)b.focus({preventScroll:true})
   }
  }
  const choose=option('heart','Show on TV','Keep this picture on the screen',()=>channel(0,q.title,q),true);
  const play=cards.length>1&&!quietMotion.matches&&option('star','Slideshow','Change pictures every 6 seconds',()=>channel(0,'Slideshow',q,true),true);
  pic.onload=()=>{choose.disabled=false;if(play)play.disabled=false};
  pic.onerror=()=>{pic.hidden=true;text.textContent='This photo couldn’t open. Try a new picture.'};
  pic.src=q.pic;
  postcards.keepsake(pic,q.title,q.day,'Family room · Pennybrook TV');
 }
 function television(){
  dialog('Pennybrook TV','compass','dayBook');
  const cards=album(),index=cards.findIndex(c=>c.id===h.postcard);
  const animal=farm.pals[produce[farm.day%3]].name;
  const report=estate.climate(farm.day+1)+' tomorrow',market=trading.headline();
  const playing=index>=0&&(h.slides&&!quietMotion.matches?'Slideshow':cards[index].title);
  note(playing||['Choose a channel.',report+' · '+horizon.outlook(farm.day+1),market,'Today’s animal · '+animal][h.channel]);
  option('heart','Photo channel',cards.length?cards.length+' / 10 pictures'+(playing?' · Now showing':''):'Find a picture for the TV',()=>photos(cards,Math.max(0,index)));
  for(const [i,n] of ['Power off','Weather report','Market news','Animal corner'].entries())
   option(['exit','sun','coin','cow'][i],n,!playing&&h.channel===i?'Now showing':'',()=>channel(i,['TV off',report,market,'Meet '+animal][i]))
 }
 function display(root){
  let panel,texture,loaded,chosen,seen=-1,cards=[],index=0,last=-1,next=0,calm;
  function paint(card){
   if(loaded===card.pic)return;
   if(!panel){
    const c=document.createElement('canvas');c.width=640;c.height=328;
    texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
    panel=new T.Mesh(new T.PlaneGeometry(3.27,1.68),new T.MeshBasicMaterial({map:texture}));
    panel.position.set(0,2.2,-3.156);panel.name='Photo channel';root.add(panel)
   }
   const img=new Image();
   loaded=card.pic;panel.visible=false;
   img.onload=()=>{
    if(loaded!==card.pic)return;
    const c=texture.image.getContext('2d');
    c.fillStyle='#145858';c.fillRect(0,0,640,328);
    c.fillStyle='#ffedb0';c.fillRect(76,0,488,328);
    c.drawImage(img,80,4,480,320);
    for(const x of [38,602])for(let y=26;y<328;y+=46){
     c.fillStyle=y===164?'#ffcd65':'#fff5d2';c.beginPath();c.arc(x,y,y===164?10:5,0,2*pi);c.fill()
    }
    panel.visible=true;texture.needsUpdate=true;dirty=true
   };
   img.src=card.pic
  }
  return t=>{
   if(!h.postcard){
    if(panel)panel.visible=false;
    chosen=loaded=null;return false
   }
   if(chosen!==h.postcard||seen!==tune||calm!==quietMotion.matches||last<0||t-last>.5){
    cards=album();chosen=h.postcard;seen=tune;calm=quietMotion.matches;
    index=cards.findIndex(c=>c.id===chosen);next=t+6
   }
   last=t;
   if(index<0){if(panel)panel.visible=false;loaded=null;return false}
   if(h.slides&&!calm&&cards.length>1&&t>=next){index=(index+1)%cards.length;next=t+6}
   paint(cards[index]);return true
  }
 }
 function action(k){
  if(homeWings.handle(k))return;
  if(k==='hall')return menu();
  if(k==='tank')return seasonsBook.tank();
  if(k==='upstairs')return move('loft');
  if(k==='dream')return sleepPanel();
  if(k==='mirror')return dressPanel();
  if(k==='screen')return television();
  if(k==='schoolBook')return schoolhouse.open();
  if(k==='shelfRead'){
   dialog('The story shelf','shelf','dayBook');
   note(['Grandma planted an acorn on her first morning. By the time the barn needed a new roof, that oak shaded the whole picnic table.','Biscuit buried a carrot to grow a carrot tree. The next morning he found a rabbit, a leaf and a brand-new friend.','Poppy sat on a blue pebble all week. When it never hatched, she painted it yellow and gave it a name.'][farm.day%3]);
   option('storyBook','Play & read','Math and stories',schoolhouse.open);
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
   option('sofa','Sit down','Move to get back up',marketDay.sit);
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
  if(k==='artRoom'||homeWings.deck(k))return homeWings.add(root,g,k,use,model,lit);
  let screen,figures,bubbles,tub,photosOnTV,tvSpot,fishTick;
  if(k==='home'){
   // A book on the mantel uses no floor space, even in a furnished save.
   const book=group(g,-.58,1.56,-3.01);
   book.rotation.x=-.24;
   box(book,0x207683,0,0,0,.86,.68,.124);
   for(const side of [-1,1]){
    const page=group(book,.19*side,0,.092);page.rotation.y=-side*.22;
    box(page,0xffedbd,0,0,0,.38,.574,.053);
    for(let j=0;j<3;j++)box(page,0x97653e,0,.173-j*.106,.039,.221,.026,.011)
   }
   box(book,0xec553a,.195,-.234,.182,.096,.27,.032);
   use('schoolBook',-.58,-2.02,1.56,-.58,-2.89);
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
    tvSpot=places.at(-1);photosOnTV=display(root);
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
   }else if(k==='cellar'){
    fishTick=seasonsBook.aquarium(root,g,use);
    model('fern',3.7,-2.32);model('chest',-3.72,-2.2);model('chair',3.6,.31)
   }else if(k==='attic'){
    for(const s of [-1,1]){
     for(const z of [-3.42,.2,3.12])rod(g,wood,[s*4.82,1.5,z],[s*2.81,4.77,z],.13);
     model('chest',s*3.42,-2.14);block(s*3.42,-2.14,1.66,.85)
    }
    model('shelf',0,-3.42);block(0,-3.42,1.74,.67);use('shelfRead',0,-2,1.42,0,-3.42);
    model('hearthLamp',1.43,-3.11);model('quilt',-2.4,1)
   }else if(k==='library'){
    loftWorks.library(g,model,use)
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
    for(let x of k==='guest'||k==='bunk'?[-2.8,2.8]:[-2.86]){
     if(k==='bunk'){const top=furnitureModel('bed');top.position.set(x,1.56,-1.6);top.scale.setScalar(.86);root.add(top);for(const sign of [-1,1])for(const z of [-3,-.22])box(g,wood,x+sign*1.04,.97,z,.12,1.85,.12)}
     model('bed',x,-1.6,0,k==='loft'?1.08:.86);block(x,-1.6,2.81,3.61);use('dream',x,.94,1.19,x,-1.25)
    }
    model('shelf',0,-3.41);block(0,-3.41,1.73,.66);use('shelfRead',0,-2.26,1.45,0,-3.2);
    model('hearthLamp',-4.42,-2.48);model('fern',4.13,2.73);
    if(k==='loft'){model('chair',2.38,-1.62,-.6);model('dining',3.63,-2.47);block(3.63,-2.47,1.87,1.87)}
   }
  }
  box(g,teal,1.28,1.02,4.06,.34,.37,.2);box(g,cream,1.28,1.09,3.93,.17,.17,.11);
  return t=>{
   fishTick?.(t);
   lit.material.opacity=on()?.21:0;
   if(screen){
    const showing=photosOnTV(t);
    tvSpot.anchor.x=showing?-1.98:0;
    screen.visible=figures.visible=!showing&&!!h.channel;
    screen.material=mat([ink,0x54ade3,0xff9f4d,0x8aca63][h.channel]);
    figures.position.x=Math.sin(t*.8)*.1
   }
   if(tub){tub.visible=bubbles.visible=!!h.bubbles;bubbles.position.y=1.37+.07*Math.sin(t*4)}
  }
 }
 function tap(x,y){
  if(fishFrames.tap(x,y))return true;
  if(here()==='den'&&h.postcard){
   const p=project(0,2.2,-3.156),edge=project(1.635,2.2,-3.156),top=project(0,3.04,-3.156);
   if(p.visible&&Math.abs(p.x-x)<=Math.max(24,edge.x-p.x)&&Math.abs(p.y-y)<=Math.max(24,p.y-top.y)){
    const tv=places.find(o=>o.kind==='screen');
    if(tv){travel(tv,true);return true}
   }
  }
  for(const s of places.filter(s=>s.fixture)){
   const a=project(s.anchor.x,s.h,s.anchor.z);
   if(a.visible&&Math.hypot(a.x-x,a.y-y)<26){travel(s,true);return true}
  }
  return here()==='home'&&tapFitting(x,y)
 }
 return {menu,move,action,tasks,here,names,on,add,tap,h}
})();
