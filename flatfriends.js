'use strict';
const flatFriends=(()=>{
 const time=a=>quietMotion.matches?0:a.t;
 function lawn(b){
  const {w,h,box,dot}=b;
  for(let i=0;i<12;i++){
   const x=i*w/10;
   box(x-5,h*.22,10,h*.17,'#a76c41',4);dot(x,h*.22,8,'#f7cb87',4)
  }
  for(const y of [.259,.32])box(0,h*y,w,9,'#d28b54',2,'#975b32');
  for(let i=0;i<8;i++)b.sprite('flower',w*(i+.45)/8,h*.88+Math.sin(i)*h*.042,22)
 }
 function care(a,buddy){
  const b=flatPlay.board(a.pad),{cy,size,sprite,dot}=b,r=Math.min(size*.7,320);
  const cx=b.cx+(buddy&&a.side?a.side*r*.21:0);
  const t=time(a),k=a.rig.type;
  lawn(b);
  dot(cx,cy+r*.432,r*.51,'#42471948',r*.082);
  sprite(k,cx,cy+Math.sin(2*t)*2,r,false,Math.sin(t*2.4)*.027);
  if(buddy){
   if(a.step)sprite(a.step===1?['redBall','sprout','heart','basket'][a.n]:a.step===2?['carrot','apple','corn'][a.food]:'heart',cx+r*.42,cy-r*.26,r*.39)
  }else{
   const pts=a.food?[a.rig.bird?[-.195,-.104]:[-.24,-.05]]:[[.23,-.14],[-.21,-.15],[.02,.23]];
   if(!a.result){
    const [x,y]=pts[a.i];
    a.spot.style.left=(cx+x*r)+'px';a.spot.style.top=(cy+y*r)+'px';
    if(!a.food)for(let j=a.i;j<3;j++){
     const [u,v]=pts[j];dot(cx+u*r,cy+v*r,23,'#88502dba');dot(cx+u*r+10,cy+v*r+12,12,'#774729de')
    }
   }
   if(a.result||t-a.stamp<.7)for(const s of [-1,1])sprite(a.result?'heart':'star',cx+s*r*.44,cy-r*.39+5*Math.sin(5*t+s),39)
  }
 }
 function show(a,b=flatPlay.board(a.pad)){
  const {w,h,cx,cy,size,box,dot,sprite,token}=b,r=size*.32;
  for(const s of [-1,1]){
   const x=cx+s*w*.28;
   for(const j of [-1,1])box(x+j*r*.4-6,cy-r*.57,12,r*1.06,'#af6336',4);
   box(x-r*.49,cy-r*.57,r*.98,15,'#ffde8b',4,'#824121');
   token(s<0?'flower':'snow',x,cy-r*.57,r*.46)
  }
  const u=a.busy&&!quietMotion.matches?clamp((a.t-a.begin)/a.busy,0,1):0;
  const x=cx+(a.stage===0?u:a.stage===1?1:0)*w*.28*a.side,y=cy+r*.49;
  const phase=Math.sin(u*pi);
  dot(x,y+r*.4,r*.57,'#45351433',r*.1);
  sprite(a.rig.type,x+r*.21,y,r*.88,a.stage===1&&u>.25&&u<.75,a.stage===1&&a.turn==='Bow'?.4*phase:0);
  flatPlay.farmer(b,x-r*.39,y-r*.11-phase*16,r*.71);
  if(a.stage>=2)for(let j=-1;j<=1;j++)sprite('star',cx+j*r*.61,cy-r*.84-Math.cos(j)*8,r*.36);
  if(a.stage>=3)b.tag(a.p.name,cx,h*.91)
 }
 function mix(a){
  const b=flatPlay.board(a.pad,'house'),{cx,cy,size,dot,path,sprite}=b,r=size*.358;
  dot(cx,cy,r+7,'#794633');dot(cx,cy,r,'#f9d78f');dot(cx,cy,r*.89,'#965635');
  if(a.i)for(let j=0;j<32;j++){
   const u=tau*j/32+a.angle,rr=r*(j%3+1)*.235;
   dot(cx+Math.sin(u)*rr,cy+Math.cos(u)*rr,r*.123,a.i>1&&j%2?'#e58632':'#f4c353')
  }
  if(a.i>=2){
   const x=cx+Math.cos(a.angle)*r*.81,y=cy+Math.sin(a.angle)*r*.81;
   path([[cx,cy],[x,y]],'#633820',17);path([[cx,cy],[x,y]],'#ffcc75',10);dot(x,y,18,'#98442c');dot(x,y,12,'#ffaf6a')
  }else sprite(a.i?flatPlay.token(a.item,'carrot'):'wheat',cx,cy,r)
 }
 function wreath(a,names){
  const b=flatPlay.board(a.pad,'house'),{cx,cy,size,dot,token,tag}=b,r=size*.35;
  const keys=[['flower','posies','bee'],['berry','sun','berryWild'],['pumpkin','sprout','apple'],['star','sunLamp','snow']][a.i];
  for(let j=0;j<36;j++){const u=j*tau/36;dot(cx+Math.cos(u)*r,cy+Math.sin(u)*r,r*.21,j%2?'#367653':'#275c48')}
  for(let j=0;j<4;j++)for(const s of [-1,1]){
   const u=(j+.5)*pi/4,x=cx+s*Math.sin(u)*r,y=cy-Math.cos(u)*r;
   if(s<0||j<a.j)token(keys[a.pairs[j]],x,y,r*.45,j===a.j);
   else{dot(x,y,r*.204,'#fff7d7');b.text('?',x,y,r*.27)}
  }
  if(a.j===4){
   for(const s of [-1,1])dot(cx+s*r*.17,cy,r*.21,['#de4840','#ffbc39','#318be2'][a.bow],r*.27);
   dot(cx,cy,r*.12,'#f4d993')
  }else tag(names[a.i][a.pairs[a.j]],cx,cy)
 }
 function cart(b,x,y,r,n,i){
  const {box,dot,sprite}=b,trim=['#d44d78','#45956a','#d7752c','#dc4040'][n];
  for(const sign of [-1,1]){
   dot(x+r*.32*sign,y+r*.125,r*.105,'#714529');
   dot(x+r*.32*sign,y+r*.125,r*.065,'#f3b456');
   flatPlay.farmer(b,x+sign*r*.18,y-r*.2,r*.37,sign<0?'#ffcb58':['#f292ac','#63b5ae','#b8cc66'][i%3]||'#76cdce')
  }
  box(x-r*.49,y-r*.085,r*.98,r*.22,trim,r*.031,'#70381d');
  for(let j=-2;j<3;j++)sprite(['flower','apple','hay','snow'][n],x+j*r*.185,y+r*.025,r*.151)
 }
 function train(a,leg){
  const b=flatPlay.board(a.pad),{cx,cy,size,w,h,box,dot,sprite,path}=b;
  const k=a.angle||0,p=clamp(1-(a.end-a.distance)/leg,0,1),x=a.building?cx:w*(.135+p*.65);
  const y=h*.65,scale=Math.min(w*.28,size*.45)*(k===1?1.28:k===2?.8:1);
  box(0,0,w,h*.46,'#a2dff1');sprite('sun',w*.25,h*.16,size*.23);
  for(let i=-1;i<=10;i++)dot(i*w/8-(a.distance*4)%(w/8),h*.47,w*.16,'#71b668',h*.17);
  if(!a.building||a.plan>=1){
   for(let j=0;j<w;j+=22)box(j,y+8,8,29,'#935637',2);
   for(const i of [11,29])path([[0,y+i],[w,y+i]],'#526062',5)
  }
  sprite('home',w*.82,h*.32,size*.29);
  if(!a.building||a.plan===2){
   sprite('railway',x,y-scale*.29,scale);
   if(!a.gran)sprite('parcel',x-scale*.61,y-scale*.21,scale*.49)
  }else sprite('build',cx,y,scale);
  if(a.phase==='ride')b.tag(a.end-a.distance<=6?'Brake!':'On the way',cx,h*.86)
 }
 function sky(a){
  const b=flatPlay.board(a.pad,a.day?'water':'night'),{cx,cy,w,h,dot,sprite}=b;
  if(!a.free)return;
  const x=cx-w*Math.sin(a.yaw)*.38,y=h*(.33+(a.tilt-.36)*.56);
  sprite(a.day?'sun':'moon',x,y,b.size*.32);
  if(a.day&&horizon.h.quality)for(const [i,color] of ['#ed7c70','#ffd04b','#8de48b','#81b6ee','#ab81ea'].entries()){
   b.c.beginPath();b.c.arc(x+w*.28,h*.82,w*.48-6*i,pi,2*pi);b.c.strokeStyle=color;b.c.lineWidth=6;b.c.stroke()
  }
  for(let i=-1;i<=12;i++)dot((i/10+Math.sin(a.yaw)*.09)*w,h*.99,w*.14,a.day?'#4c935c':'#202e48',h*(.22+.06*Math.sin(i)))
 }
 function sea(b,id,gap,t){
  const {cx,cy,w,h,dot,sprite,size}=b;
  for(let i=0;i<17;i++){
   const u=(i*.382+t*.03)%1;
   dot(u*w,h*((i*.141+1-t*.02%1)%1),5+i%5,'#f8fffe99')
  }
  for(let i=0;i<7;i++)sprite('fish',((i*.38+.039*t)%1)*w,(i%2?.2:.82)*h,size*.12,true);
  const r=size*(id==='meg'?.94:.56);
  sprite(id,cx+gap*w*.98,cy+Math.sin(t*1.27)*h*.025,r);
  if(Math.abs(gap)>.48)sprite('next',gap>0?w-29:29,cy,43,gap<0)
 }
 function photo(paint,w=660,h=440,theme='grass'){
  const b=flatPlay.board(document.createElement('div'),theme,w,h);
  paint(b);return b.el
 }
 function family(a,b=flatPlay.board(a.pad)){
  lawn(b);const {cx,cy,size,sprite}=b;
  sprite('home',cx,cy-size*.23,size*.49);
  sprite('portrait4',cx+size*.155,cy+size*.15,size*.44);
  flatPlay.farmer(b,cx-size*.19,cy+size*.15,size*.32);
  sprite(['carrot','dog','fish'][a.topic]||'heart',cx,cy+size*.3,size*.18)
 }
 // Decode common sprites before still frames or reduced-motion previews are requested.
 window.addEventListener('load',()=>{
  for(const key of 'critter0 caveBat critter1 critter3 critter4 flower heart egg basket cow hen sheep goat pig duck dog wheat hay apple corn carrot snow berry pumpkin sun sunLamp posies bee sprout portrait4 lamp star tent railway fish moon home clown tang sunRay sword sail hammer anglerfish oarfish starlight meg'.split(' '))flatPlay.image(key)
 });
 return {cart,care,show,mix,wreath,train,sky,sea,photo,family,lawn}
})();
