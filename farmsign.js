'use strict';
// The four small indices are local to this save. Names always come from
// these lists, including after importing a farm on another device.
const farmSign=(()=>{
 const words=['Clover','Sunny','Honey','Willow','Cedar','Maple','Otter','Daisy','Little','Starry','Fox','Apple'];
 const lands=['Creek','Meadow','Hill','Hollow','Bay','Grove','Springs','Valley'];
 const paints=[['Teal','#134e50','#5ab9a1'],['Berry','#852649','#ef7583'],['Sky','#17579a','#60b2d8'],['Plum','#543487','#b28bdf'],['Forest','#316139','#93be49'],['Amber','#8b421c','#efad44']];
 const marks=['Sunrise','Heart','Sprout','Rainbow','Star','Apple'];
 const lists=[words,lands,paints,marks],price={wood:1,rock:1};
 function read(data=farm){
  const a=data?.gateSign;
  return Array.isArray(a)&&a.length===4&&lists.every((l,i)=>Number.isInteger(a[i])&&a[i]>=0&&a[i]<l.length)?a:null
 }
 const label=a=>words[a[0]]+' '+lands[a[1]];
 function name(data=farm){const a=read(data);return a?label(a):''}
 const repaired=()=>farm.journeyMode!=='career'||!!horizon.h.fixed;
 const skilled=()=>adventures.has('axe')&&adventures.has('pickaxe');
 const location=()=>({x:homeSite.x-2.53,z:homeSite.z+3.48});
 const atGate=()=>!room&&!voyage&&dist(pos,location())<3.1;
 let board,paint;
 function draw(surface,a){
  const c=surface.getContext('2d'),[,base,accent]=paints[a[2]],gold='#ffda72',paper='#fff9db';
  const dot=(ink,x,y,rx,ry=rx,tilt=0)=>{
   c.fillStyle=ink;c.beginPath();c.ellipse(x,y,rx,ry,tilt,0,tau);c.fill()
  };
  const panel=(x,y,w,h,ink,r)=>{
   c.fillStyle=ink;c.beginPath();c.moveTo(x+r,y);
   c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
   c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.fill()
  };
  const poly=(ink,...p)=>{
   c.fillStyle=ink;c.beginPath();
   p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
   c.fill()
  };
  const ink='#482b20';
  c.fillStyle='#744122';c.fillRect(0,0,800,300);
  panel(4,4,792,292,'#bf7541',21);
  panel(13,13,774,274,paper,17);
  panel(19,19,762,262,base,13);
  for(const y of [24,90,158,224])for(let j=0;j<5;j++){
   c.strokeStyle='#ffffff0d';c.lineWidth=3;c.beginPath();c.moveTo(24,y+j*10);c.quadraticCurveTo(381,y+Math.sin(y+j)*18+j*10,775,y+10*j);c.stroke()
  }
  for(const x of [37,763])for(const y of [38,262]){
   dot(ink,x,y+2,8);dot(gold,x,y,7);dot(paper,x-1,y-2,2.7)
  }
  c.save();c.translate(151,150);
  dot(accent,0,5,111);dot(gold,0,0,106);dot(paper,0,0,97);
  switch(a[3]){
   case 0:
    for(let j=0;j<9;j++){
     const t=j*tau/9;dot('#f89b32',68*Math.sin(t),68*Math.cos(t),5,14,-t)
    }
    dot('#ffa332',0,0,51);dot('#ffda54',0,-6,44);
    for(let j of [-1,1])dot(ink,j*19,-3,4.5,7);
    c.strokeStyle=ink;c.lineWidth=5;c.beginPath();c.arc(0,6,15,.3,pi-.3);c.stroke();
    break;
   case 1:
    c.fillStyle='#e14759';c.beginPath();c.moveTo(0,68);c.bezierCurveTo(-137,-26,-46,-91,0,-43);c.bezierCurveTo(46,-91,137,-26,0,68);c.fill();
    dot('#ffb2b0',-39,-37,18,8,-.62);break;
   case 2:
    panel(-6,-8,12,67,'#34683a',6);dot('#80b33b',-31,-23,41,21,.62);dot('#418446',30,-31,45,20,-.89);
    dot('#935431',0,57,56,14);dot('#c88b51',-12,50,30,9);break;
   case 3:
    c.lineWidth=16;
    for(const [i,color] of ['#eb5760','#ffad35','#93be43','#478acc'].entries()){
     c.strokeStyle=color;c.beginPath();c.arc(0,17,76-i*16,pi,tau);c.stroke()
    }
    for(const j of [-1,1]){dot('#bbe4e5',54*j,23,34,19);dot('#d9f3fa',44*j,14,18)}
    break;
   case 4:
    poly('#f5a121',...Array.from({length:10},(_,i)=>{const t=i*pi/5,r=i%2?41:83;return [r*Math.sin(t),-r*Math.cos(t)]}));
    dot('#ffcf4a',0,0,33);dot(paper,-7,-12,12,5,-.5);break;
   case 5:
    for(let j of [-1,1])dot('#df3740',23*j,14,43,57,j*.28);
    dot(ink,0,-41,7,32,.23);dot('#559038',26,-55,30,13,-.46);dot('#ffb28d',-29,-10,9,17,.55)
  }
  c.restore();
  c.textAlign='center';c.textBaseline='middle';c.font='900 78px Georgia, serif';
  c.fillStyle=ink;c.fillText(label(a),504,131,474);
  c.fillStyle=paper;c.fillText(label(a),504,126,474);
  for(let s of [-1,1]){
   panel(504+s*150-47,211,94,5,accent,2);
   dot(gold,504+s*93,213,6)
  }
  c.font='900 36px Trebuchet MS, sans-serif';c.fillStyle=gold;c.fillText('F A R M',504,215)
 }
 function move(){
  homeDays.move();
  if(board)board.position.set(homeSite.x-2.53,0,homeSite.z+3.48)
 }
 function update(){
  const a=read();
  if(!a)return;
  if(!board){
   board=group(world);board.name='Farm name sign';move();
   const frame=group(board);
   for(const s of [-1,1]){
    box(frame,0x744029,s*1.14,.82,0,.16,1.64,.16);
    box(frame,0xf0ac49,s*1.14,1.59,0,.196,.079,.2);
    box(frame,0x824628,s*1.14,1.68,0,.227,.107,.23)
   }
   box(frame,0x814c33,0,1.12,.104,2.32,.87,.081);
   bake(frame);
   const art=document.createElement('canvas');art.width=800;art.height=300;
   paint=new T.CanvasTexture(art);paint.colorSpace=T.SRGBColorSpace;paint.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
   const face=new T.Mesh(new T.PlaneGeometry(2.32,.87),new T.MeshBasicMaterial({map:paint}));
   face.position.set(0,1.12,.15);board.add(face)
  }
  draw(paint.image,a);paint.needsUpdate=true;dirty=true
 }
 function tap(x,y,hit){
  if(!board||room||dist(pos,board.position)>14)return false;
  const a=board.position;
  if(camera.position.z<=a.z+.15)return false;
  const p=project(a.x,1.12,a.z+.15);
  if(!hit(a.x,1.12,a.z+.15,2.4,.98,.13)&&(!p.visible||Math.hypot(x-p.x,y-p.y)>24))return false;
  projectPage();return true
 }

 function preview(a){
  const pic=wardrobeElement(content,'gatePreview','','canvas');
  pic.width=800;pic.height=300;pic.setAttribute('role','img');
  refresh(pic,a);return pic
 }
 function refresh(pic,a){
  draw(pic,a);
  pic.setAttribute('aria-label',label(a)+' Farm · '+paints[a[2]][0]+' · '+marks[a[3]])
 }
 const back=()=>chapter()<9?growing.path():horizon.career();
 function link(){
  if(!openBeds())return;
  const title=name();
  option('build',title?'Farm sign · '+title:'Make a farm sign',title?'Repaint or rename it for free':'An optional project with Gus',projectPage)
 }
 function go(){
  if(voyage)endVoyage();closePanel();if(room)leaveRoom();
  const p=location();
  travel({x:p.x+1.68,z:p.z+1.59,gateSign:true},true)
 }
 function projectPage(message=''){
  dialog('Your farm sign','build','picturePage rootsPage');
  simpleUI.returnTo(back);
  const built=read();
  if(message)note(message);
  if(built){
   preview(built);
   note('Welcome to '+label(built)+' Farm!');
   option('build','Change the sign','Keep the board and use fresh paint for free',()=>edit(built));
   option('boot','Visit the sign','Walk to the cottage',go);
   option('orders',chapter()<9?'Farm path':'Farm career','Back to your farm plans',back);
   return
  }
  note('Gus can help you make a name sign beside the farmhouse. Choose two words, a paint colour and a picture. You can repaint it any time.');
  if(!farm.friends[4]){adventures.meetLink(4);return}
  if(!repaired()){
   option('build','Fix Grandma’s fence',chapter()===0?'Grow a crop overnight to start the repair':'Fit all three rails beside the cottage',()=>chapter()===0?growing.path():horizon.repair());
   return
  }
  if(!skilled()){
   option('axe','Visit Copper Tools','You need an axe and a pickaxe',()=>room?.id==='tools'?toolsPanel():goTo('tools'));
   return
  }
  if(canMake(price)){
   if(atGate())option('build','Design your sign','Try every design for free',()=>edit());
   else option('boot','Walk to the fence','Bring 1 wood and 1 stone',go)
  }
  note('This project uses 1 wood and 1 stone. You can save them for other buildings if you like.');
  for(const [k,word] of [['wood','wood'],['rock','stone']]){
   option(resources[k][2],(owned(k)?'✓ ':'Find ')+word,owned(k)+' in your bag',()=>findMaterial(k),!!owned(k))
  }
 }
 function arrive(){
  if(!atGate())return projectPage('Walk closer to the cottage to put up your sign.');
  aim(location());autoYaw=.012;pitch=.26;zoom=clamp(4.2/camera.aspect-.75,5.55,9.5);
  if(read()){tell('Welcome to '+name()+' Farm!','home');return}
  projectPage()
 }
 function edit(built=null){
  if(!built&&(!atGate()||!canMake(price)||!skilled()||!repaired()||!farm.friends[4]))return projectPage();
  const a=built?[...built]:[0,0,0,0];
  dialog('Paint your sign','build','picturePage rootsPage gatePage');
  simpleUI.returnTo(projectPage);
  const pic=preview(a);
  const buttons=wardrobeElement(content,'gatePaint');
  const values=[];
  const drawValues=()=>{
   refresh(pic,a);
   for(let i=0;i<4;i++)values[i].textContent=i===2?paints[a[i]][0]:lists[i][a[i]]
  };
  for(const [i,title] of ['First word','Second word','Colour','Picture'].entries()){
   const row=wardrobeElement(buttons,'gateWord');
   function step(delta){
    const b=wardrobeElement(row,'',delta===1?'›':'‹','button');
    b.setAttribute('aria-label',(delta===1?'Next ':'Previous ')+title.toLowerCase());
    b.onclick=()=>{
     const size=lists[i].length;
     a[i]=(a[i]+delta+size)%size;drawValues()
    }
   }
   step(-1);
   const text=wardrobeElement(row,'');
   wardrobeElement(text,'',title,'small');
   const val=wardrobeElement(text,'','','strong');val.setAttribute('aria-live','polite');values.push(val);
   step(1)
  }
  drawValues();
  estate.pay('build',built?'Save new design':'Put up my sign',0,built?'Free repaint':'Use 1 wood and 1 stone',()=>{
   if(!built&&!paySupplies(price))return 'Find your supplies first.';
   farm.gateSign=[...a];
   return built?'✓ Your new paint is dry.':'✓ Gus hung the sign on your gate!'
  },message=>{
   if(canSave&&read()){
    update();
    if(!built)celebrate(location(),2,'star')
   }
   projectPage(message)
  }).classList.add('rootsAction');
  option('exit','Cancel','Leave everything as it was',projectPage)
 }
 return {name,link,projectPage,arrive,update,move,tap}
})();
