'use strict';
// This is a keepsake. It never gates the tractor, travel or ordinary sleep.
const memoryQuilt=(()=>{
 const story=()=>farm.beginning?.v===1&&farm.journeyMode==='career';
 const day=()=>Number.isSafeInteger(farm.quilt?.day)&&farm.quilt.day>0&&farm.quilt.day<=farm.day?farm.quilt.day:0;
 const title=()=> (farmSign.name()||'Pennybrook')+' Farm';
 // Directions clockwise from north. Only the heart and cottage have dead ends.
 const ports=[[1],[1,3],[2,3],[1,2],[1,3],[0,3],[0,1],[1,3],[3]];
 const order=[0,1,2,5,4,3,6,7,8],initial=[0,1,3,3,0,2,2,1,1];
 const period=i=>i===1||i===4||i===7?2:4;
 const rotations=()=>{
  const a=farm.quilt?.turns;
  return Array.isArray(a)&&a.length===9&&ports.every((_,i)=>Number.isInteger(a[i])&&a[i]>=0&&a[i]<period(i))?[...a]:[...initial]
 };
 const exits=(i,r)=>ports[i].map(n=>(n+r)%4);
 function thread(turns){
  const path=[0];
  let last=-1,i=0;
  while(i!==8){
   const dir=exits(i,turns[i]).find(v=>v!==last);
   if((dir===1&&i%3===2)||(dir===3&&i%3===0))break;
   last=(dir+2)%4;
   i+=[-3,1,3,-1][dir];
   if(!ports[i]||path.includes(i)||!exits(i,turns[i]).includes(last))break;
   path.push(i)
  }
  return path
 }
 const palette=['#a83757','#377268','#30628f','#70518e','#ba512d','#2c6e74','#327253','#51599b','#bc4a44'];
 const names=['Heart','Carrot','Fish','Apple','Hammer','Hen','Tractor','Compass','Cottage'];
 function patches(){
  const n=chapter(),m=adventures.milestones(),farmTask=()=>growing.path();
  const goal=(key,icon,name,value,max)=>[value>=max,icon,name+' · '+Math.min(value,max)+'/'+max,()=>adventures.show(key,'',book)];
  return [
   goal('friends','heart','Earn neighbour pins',m.pins,5),
   [n>=3,'carrot','Sell your first crop',farmTask],
   goal('fishing','fish','Claim fishing quests',m.fishing,3),
   [n>=8,'apple','Pick an orchard fruit',farmTask],
   [n>=7,'workshop','Build the workshop',farmTask],
   [n>=5,'hen','Gather your first eggs',farmTask],
   [n>=9,'tractor','Finish Big wheels',farmTask],
   goal('trails','compass','Collect trail stamps',m.stamps,11),
   [!!farmSign.name(),'home','Make a farm sign',farmSign.projectPage]
  ]
 }
 const count=()=>patches().filter(p=>p[0]).length;
 const byBed=()=>room?.id==='home'&&room.interior&&places.some(p=>p.kind==='bed'&&nearby(p));
 const toBed=()=>{if(voyage)endVoyage();homeTrip('sewing')};
 function link(){
  if(chapter()<3)return;
  const n=count();
  option('quilt','Grandma’s quilt',day()?'Day '+day()+' · Read the letter again':n<9?n+' / 9 patches · Your farm memories':'All nine patches! Join the thread at home',book)
 }
 // The puzzle, souvenir and 3D blanket use the same stitched illustrations.
 function patch(c,i,r,lit,locked=false,check=true){
  const paper='#fff6d7',gold='#ffdc59',ink='#362332',water='#4596bd',green='#398657',red='#e44346';
  const oval=(color,x,y,w,h=w,t=0)=>{
   c.beginPath();c.ellipse(x,y,w,h,t,0,tau);c.fillStyle=color;c.fill()
  };
  const poly=(color,...xy)=>{
   c.beginPath();for(let a=0;a<xy.length;a+=2)c.lineTo(xy[a],xy[a+1]);c.closePath();c.fillStyle=color;c.fill()
  };
  function line(color,w,...xy){
   c.lineWidth=w;c.strokeStyle=color;c.beginPath();
   for(let a=0;a<xy.length;a+=2)c.lineTo(xy[a],xy[a+1]);
   c.stroke()
  }
  const square=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  c.save();c.translate(100,100);
  square(locked?'#9b8877':palette[i],-100,-100,200,200);
  for(let t=-96;t<100;t+=9){
   square('#ffffff0c',t,-100,3,200);square('#2215330d',-100,t,200,3)
  }
  c.lineCap='round';c.lineJoin='round';
  for(const x of [-72,72])for(const y of [-72,72]){
   poly('#ffefad80',x,y-8,x+7,y,x,y+8,x-7,y)
  }
  c.setLineDash([7,7]);c.lineWidth=2.6;c.strokeStyle='#fff4c1b3';c.strokeRect(-93,-93,186,186);
  c.setLineDash([]);
  if(!locked)for(const dir of exits(i,r)){
   c.save();c.rotate(dir*pi/2);
   line(ink,24,0,-42,0,-104);line(lit?gold:paper,16,0,-42,0,-104);
   c.setLineDash([5,8]);line(lit?'#a95217':'#935c4c',3,0,-45,0,-100);c.restore()
  }
  oval(ink,0,3,59);oval(!locked&&lit?gold:'#e7cea3',0,0,58);oval(paper,0,0,51);
  if(locked){
   oval('#655043',0,-13,21,23);oval(paper,0,-13,12,14);
   square('#655043',-28,-10,56,40);oval(gold,0,6,6);square(gold,-3,7,6,12)
  }else switch(i){
   case 0:
    c.fillStyle=red;c.beginPath();c.moveTo(0,35);c.bezierCurveTo(-68,-10,-24,-51,0,-22);c.bezierCurveTo(24,-51,68,-10,0,35);c.fill();
    oval('#ff9b92',-20,-18,10,4,-.62);break;
   case 1:
    for(let j=-1;j<=1;j++)oval(green,20+j*12,-23+j*6,6,16,.68+j*.74);
    poly('#e46422',-33,33,0,-20,23,1);oval('#f98925',11,-10,16,14);
    line('#b54f29',4,-9,-3,-2,3);line('#b54f29',4,-8,16,-4,19);break;
   case 2:
    poly('#d85c36',-19,0,-39,-17,-39,18);
    oval(water,5,0,31,21);
    poly('#235982',-9,1,3,-5,-2,12);oval(paper,20,-3,8);oval(ink,21,-4,4);
    oval(water,29,-23,5);oval(water,16,-32,4);break;
   case 3:
    for(let s of [-1,1])oval(red,s*11,7,21,28,.3*s);
    line('#753a29',6,0,-15,6,-35);oval(green,-10,-25,6,15,-1);
    oval('#ffb69b',-18,-3,5,10,.43);break;
   case 4:
    c.rotate(.73);line('#7c391f',16,0,35,0,-20);line('#bd6b35',7,3,33,3,-19);
    poly('#446075',-31,-30,11,-30,32,-14,8,-15,6,-6,-31,-6);
    square('#759da8',-31,-30,10,24);break;
   case 5:
    oval('#efad3f',-4,9,28,21);oval('#c36a37',-11,8,15,10,.56);
    poly('#da822b',21,-15,42,-9,21,-2);
    for(let j=0;j<3;j++)oval(red,3+j*9,-30,6,8);
    oval('#fff4b2',12,-9,17,18);oval(ink,19,-12,4);oval(red,22,7,6,8);break;
   case 6:
    square(green,-29,-5,64,19);square(green,-28,-27,32,28);square('#b9e1df',-21,-22,18,19);
    line(ink,5,23,-6,23,-18);line('#235c3a',6,-31,-28,7,-28);
    for(const [x,y,s] of [[-19,11,19],[24,16,12]]){oval(ink,x,y,s);oval(gold,x,y,s*.54)}
    break;
   case 7:
    oval('#96582a',0,0,40);oval('#367b94',0,0,35);
    for(let a=0;a<8;a++){c.rotate(pi/4);line(paper,3,0,26,0,30)}
    c.rotate(.62);poly(red,0,-34,12,0,-12,0);poly(paper,0,34,12,0,-12,0);oval(gold,0,0,6);break;
   case 8:
    square('#dca25a',-29,-7,58,35);square('#743025',15,-29,10,21);
    poly(red,-40,-5,0,-37,40,-5);square('#275669',-9,3,18,25);
    oval(gold,4,16,2.5);square(paper,-24,3,10,11);square(paper,14,3,10,11);break
  }
  if(check&&!locked&&lit){
   oval('#164634',70,68,21);line(paper,6,60,68,67,75,81,60)
  }
  c.restore()
 }
 function board(locked=null){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=648;
  const c=canvas.getContext('2d');c.fillStyle='#60303a';c.fillRect(0,0,648,648);
  for(let j=0;j<4;j++){
   c.save();c.translate(324,324);c.rotate(j*pi/2);c.translate(-324,-324);
   c.fillStyle='#f7bf56';
   for(let k=0;k<27;k++){
    c.beginPath();c.moveTo(k*24,4);c.lineTo(k*24+12,18);c.lineTo(k*24+24,4);c.fill()
   }
   c.restore()
  }
  ports.forEach((_,i)=>{
   c.save();c.translate(24+i%3*200,24+Math.floor(i/3)*200);
   patch(c,i,0,true,!!locked&&!locked[i][0],!!locked);c.restore()
  });
  return canvas
 }
 let fabric;
 function blanket(bed,index){
  if(!day())return;
  if(!fabric){
   const map=new T.CanvasTexture(board());map.colorSpace=T.SRGBColorSpace;
   map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
   fabric=new T.Mesh(new T.PlaneGeometry(2.55,1.88),new T.MeshBasicMaterial({map}));
   fabric.name='Grandma’s memory quilt';fabric.rotation.x=-pi/2;fabric.position.set(0,1.114,.688)
  }
  const piece=fabric.clone();piece.userData.piece=index;bed.add(piece)
 }
 function art(canvas,label){
  canvas.className='quiltArt';canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label);content.append(canvas)
 }
 function certificate(){
  const canvas=document.createElement('canvas');canvas.width=960;canvas.height=1232;
  const c=canvas.getContext('2d');
  c.fillStyle='#fffae3';c.fillRect(0,0,960,1232);
  c.lineWidth=10;c.strokeStyle='#204948';c.strokeRect(8,8,944,1216);
  c.lineWidth=5;c.strokeStyle='#bf533c';c.setLineDash([14,12]);c.strokeRect(26,26,908,1180);
  c.textAlign='center';c.fillStyle='#93402e';c.font='bold 32px Trebuchet MS, sans-serif';
  c.fillText('P E N N Y B R O O K    •    F A R M    3 D',480,99);
  c.fillStyle='#1e5146';c.font='bold 74px Georgia, serif';c.fillText(title(),480,191,815);
  c.drawImage(board(),114,231,732,732);
  c.font='bold 39px Georgia, serif';c.fillStyle='#204948';c.fillText('Nine patches, one big adventure',480,1037);
  c.fillStyle='#9b3b2c';c.font='italic 43px Georgia, serif';c.fillText('With love, Grandma',480,1100);
  c.font='bold 28px Trebuchet MS, sans-serif';c.fillStyle='#62442d';c.fillText(dateOf(day())+'  ·  Day '+day(),480,1161);
  const a=document.createElement('a');a.href=canvas.toDataURL('image/png');
  a.download=title().replace(/ /g,'-')+'-Quilt.png';content.append(a);a.click();a.remove()
 }
 const back=()=>story()?growing.scrapbook():horizon.career();
 function keepsake(fresh){
  dialog('With love, Grandma','heart','picturePage rootsPage quiltLetter');
  simpleUI.returnTo(back);
  const letter=wardrobeElement(content,'quiltNote');
  wardrobeElement(letter,'',title()+' · Day '+day(),'strong');
  wardrobeElement(letter,'',story()?'You started with three little carrot seeds. Look at your farm now! When you cross the bridge, there are five friends who know your name.':'What a journey! Your land is full of stories, and five friends are only a short walk away.');
  wardrobeElement(letter,'','I sewed a heart in the first square. Follow the gold thread. See where it ends? Right at your own front door.');
  wardrobeElement(letter,'','I’m proud of you. Love, Grandma','em');
  art(board(),'A heart joined by golden thread to a carrot, fish, hen, hammer, apple, tractor, compass and cottage.');
  if(fresh)letter.classList.add('quiltOpen');
  if(byBed())option('bed','See my quilt','Look at your bed',closePanel).classList.add('rootsAction');
  else option('bed','See my quilt','Walk to your bed',toBed);
  option('atlas','Save quilt picture','A keepsake for this device',certificate);
  option('compass','Keep exploring','Your farm and friends are waiting',()=>adventures.show())
 }
 function book(){
  if(day())return keepsake(false);
  const list=patches(),n=list.filter(p=>p[0]).length;
  dialog('Grandma’s quilt','quilt','picturePage rootsPage');
  simpleUI.returnTo(back);
  if(n===9){
   if(byBed())return sew();
   option('bed','Sew at home','Walk to your farmhouse bed',toBed).classList.add('rootsAction')
  }
  const line=wardrobeElement(content,'rootsWin',n+' / 9 patches · '+(n<9?'Tap a lock to find its patch.':'Your last patch is ready!'));
  line.setAttribute('role','status');
  const frame=wardrobeElement(content,'quiltMap'),image=board(list);
  image.setAttribute('aria-hidden','true');frame.append(image);
  const grid=wardrobeElement(frame,'quiltHits');
  const memories=['Five friends saved you a place at the picnic.','Your first basket made it to town.','Finn kept a page in his logbook for you.','A little sapling grew into an orchard.','Now you have a place to build.',farm.pals.hen.name+' had a hearty breakfast!','The fields are waiting for your wheels.','You know all eleven stops by heart.','Your sign says “'+title()+'”.'];
  list.forEach(([got,,task,go],i)=>{
   const b=wardrobeElement(grid,'','','button');
   b.setAttribute('aria-label',names[i]+(got?' patch earned. Read memory.':' patch. '+task));
   b.onclick=()=>{if(got)line.textContent='✓ '+(story()||![1,3,4,5,6].includes(i)?memories[i]:'Your farm came with this patch.');else go()}
  });
  note('“I saved a scrap of fabric from each adventure. Join them with gold thread and you’ll have a quilt for your bed.” — Grandma');
  for(const [done,key,task,go] of list)if(!done)option(key,task,'Find this patch',go)
 }
 function sew(){
  if(day()){closePanel();return tell('Your memory quilt · Day '+day(),'quilt')}
  if(!byBed()||count()!==9)return book();
  dialog('Join the thread','quilt','picturePage rootsPage quiltPage');
  simpleUI.returnTo(back);
  const status=wardrobeElement(content,'quiltStatus');status.setAttribute('role','status');
  const grid=wardrobeElement(content,'quiltGrid'),tiles=[];
  let turns=rotations();
  for(let i=0;i<9;i++){
   const b=wardrobeElement(grid,'','','button'),a=wardrobeElement(b,'','','canvas');
   a.width=a.height=200;a.setAttribute('aria-hidden','true');
   tiles.push({a,b});b.onclick=()=>move(i,false)
  }
  const actions=wardrobeElement(content,'quiltActions');
  wardrobeElement(actions,'','Tap a square to turn its thread. Join all nine from the heart to the cottage. Gold means connected.');
  const help=option('talk','Help me sew','Turn one patch for me',()=>move(order.find(i=>turns[i]!==0),true));
  actions.append(help);
  const done=estate.pay('quilt','Finish my quilt',0,'Put it on my bed',()=>{
   farm.quilt={day:farm.day};
   return 'Sewn!'
  },msg=>{
   if(!day()){status.textContent=msg;return}
   showPieces(room.interior.layer,farm.cottage);
   keepsake(true)
  });
  done.classList.add('rootsAction');actions.append(done);
  function move(i,hint){
   if(i==null||!grid.isConnected||!done.disabled||day())return;
   const previous=farm.quilt,copy=[...turns];
   copy[i]=hint?0:(copy[i]+1)%period(i);
   farm.quilt={turns:copy};saveFarm();
   if(!canSave){
    if(previous===undefined)delete farm.quilt;else farm.quilt=previous;
    status.textContent='Turn paused. Check Backups & transfer to save.';return
   }
   turns=copy;redraw(hint?names[i]+' turned. ':'')
  }
  function redraw(msg=''){
   const path=thread(turns),n=path.length,ready=n===9;
   status.textContent=msg+(ready?'All 9 joined! Finish your quilt.':n+' / 9 joined · Start at the heart');
   tiles.forEach(({a,b},i)=>{
    const lit=path.includes(i);
    patch(a.getContext('2d'),i,turns[i],lit);
    const sides=exits(i,turns[i]).map(d=>['top','right','bottom','left'][d]).join(' and ');
    b.setAttribute('aria-label',names[i]+', '+sides+(lit?', joined':', loose')+(ready?'':'. Turn patch'));
    b.setAttribute('aria-disabled',String(ready))
   });
   done.disabled=done.hidden=!ready;help.hidden=ready;
   if(ready)done.focus({preventScroll:true})
  }
  redraw()
 }
 return {link,book,blanket,sew,ready:()=>!day()&&chapter()===9&&count()===9}
})();
