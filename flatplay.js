'use strict';
// Only flat story art is painted here. Games retain their own rules, clocks and saves.
art.caveBat='<path fill="#9276c5" d="M15 14Q4 0 1 17q6-2 6 4 6-3 9 6 4-9 9-6 0-6 6-4-4-16-14-3Z"/><path fill="#bba4eb" d="m10 14-1-7 5 3h4l5-3-1 7a6 6 0 1 1-12 0Z"/><path d="M13 15v1m6-1v1"/>';
const flatPlay=(()=>{
 const images=new Map();
 function image(key){
  const original=valleyArt[key]?.[2];
  if(!art[key]&&!original)key='star';
  if(images.has(key))return images.get(key);
  const img=new Image();
  img.src=original||'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(icon(key).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="192" height="192" '));
  images.set(key,img);return img
 }
 const themes={
  grass:['#dff5bd','#9cd776','#559856','#418356'],
  wood:['#b3dda4','#6cb58a','#39765b','#2d6455'],
  water:['#a0e8f2','#559ecd','#def8eb','#35759e'],
  ice:['#fffafb','#abdced','#73adc9','#377295'],
  sand:['#ffedb9','#f3c478','#d69855','#b87947'],
  night:['#303961','#58537b','#ffe089','#343354'],
  field:['#e8c993','#c68954','#915333','#763d20'],
  house:['#ffe8ba','#e6af7d','#c68355','#995533']
 };
 function terrain(title){
  if(/moon|starlight|night|light|camp|dream|star|lantern|firefl|sky|evening/i.test(title))return 'night';
  if(/river|boat|fish|sail|pond|beach|pool|water|jetty|duck|harbour|lake|canoe|sea|ferry/i.test(title))return 'water';
  if(/tree|oak|forest|glade|wood|ruin|wild|clearing|hollow/i.test(title))return 'wood';
  if(/snow|winter|skate|ice rink/i.test(title))return 'ice';
  if(/mine|dig|chamber|cave|cavern|rock|crystal/i.test(title))return 'field';
  if(/bread|cake|kitchen|cook|bake|tea|pie|soup|room|museum|breakfast|house|clean|table|mixer|cart/i.test(title))return 'house';
  return 'grass'
 }
 function board(parent,theme='grass',width=0,height=0){
  let el=parent.querySelector(':scope > .pbFlat');
  if(!el){
   el=document.createElement('canvas');el.className='pbFlat';el.setAttribute('aria-hidden','true');
   parent.prepend(el)
  }
  const w=width||Math.max(1,parent.clientWidth),h=height||Math.max(1,parent.clientHeight),d=width?1:Math.min(2,devicePixelRatio||1);
  if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d)}
  const c=el.getContext('2d');c.setTransform(d,0,0,d,0,0);
  const size=Math.min(w,h),cx=w/2,cy=h/2;
  const box=(x,y,b,h,fill,r=0,stroke='',weight=2)=>{
   c.beginPath();c.roundRect(x,y,b,h,r);c.fillStyle=fill;c.fill();
   if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke()}
  };
  const dot=(x,y,r,fill,ry=r)=>{
   c.beginPath();c.ellipse(x,y,Math.max(0,r),Math.max(0,ry),0,0,tau);c.fillStyle=fill;c.fill()
  };
  const path=(points,col,weight,dash=[])=>{
   if(!points.length)return;
   c.beginPath();c.lineJoin=c.lineCap='round';c.setLineDash(dash);c.moveTo(...points[0]);
   for(const pt of points.slice(1))c.lineTo(...pt);
   c.strokeStyle=col;c.lineWidth=weight;c.stroke();c.setLineDash([])
  };
  const sprite=(id,x,y,r,flip=false,tilt=0)=>{
   const img=image(id);
   if(!img.naturalWidth)return;
   c.save();c.translate(x,y);c.rotate(tilt);if(flip)c.scale(-1,1);
   const scale=r/Math.max(img.naturalWidth,img.naturalHeight),sw=img.naturalWidth*scale,sh=img.naturalHeight*scale;
   c.drawImage(img,-sw/2,-sh/2,sw,sh);c.restore()
  };
  const text=(str,x,y,px=15,ink='#473121',max=w-12)=>{
   c.font='850 '+px+'px ui-rounded,system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;
   c.fillText(String(str),x,y,max)
  };
  const tag=(str,x,y,max=134,ink='#50311e',fill='#fff6d9')=>{
   if(!str)return;
   c.font='850 14px ui-rounded,system-ui,sans-serif';
   const b=Math.min(max,c.measureText(str).width+22,w-6);
   x=clamp(x,b/2+2,w-b/2-2);y=clamp(y,14,h-14);
   box(x-b/2,y-13,b,26,fill,13,'#794725',1.5);text(str,x,y,14,ink,b-13)
  };
  const token=(key,x,y,r,selected=false)=>{
   dot(x,y+r*.13,r*.56,'#44290028',r*.49);
   dot(x,y,r*.56,selected?'#a0501b':'#714529');
   dot(x,y,r*.51,selected?'#ffbd37':'#fff9dd');
   dot(x,y,r*.44,selected?'#ffec94':'#ffebba');sprite(key,x,y,r*.79)
  };
  const point=(x,z,rx,rz,m=40,top=m,bot=m)=>[cx+x*(w-2*m)/(2*rx),top+(z+rz)*(h-top-bot)/(2*rz)];
  const [hi,lo,light,leaf]=themes[theme]||themes.grass;
  const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,hi);grad.addColorStop(1,lo);c.fillStyle=grad;c.fillRect(0,0,w,h);
  // Fixed positions keep the paper texture still and leave the gameplay RNG alone.
  for(let i=0;i<46;i++){
   const x=(i*.618034%1)*w,y=((i*i*7+51)%97)/97*h;
   if(theme==='night'){dot(x,y,1+i%2,'#ffeaaf');if(i%7===2)dot(x,y,5,'#fff1c022')}
   else if(theme==='water'||theme==='ice')path([[x-9,y],[x,y+2],[x+8,y]],'#ffffff69',2);
   else if(theme==='house'||theme==='field')dot(x,y,7,'#74471112',2);
   else{
    path([[x-4,y-4],[x,y+1],[x+3,y-6]],light+'72',2.1);
    if(i%7===0){dot(x+4,y-7,4,'#fffed2');dot(x+4,y-7,2,'#ffb521')}
   }
  }
  if(theme==='house')for(let y=26;y<h;y+=50)path([[0,y],[w,y]],'#843c1418',2);
  return {c,w,h,cx,cy,size,el,box,dot,path,sprite,text,tag,token,point,leaf}
 }
 function farmer(b,x,y,r=42,hat='#ffcb58'){
  const {dot,path,box}=b;
  const dark='#683b26',tone=['#ffd096','#e89d6e','#b87746','#814e37','#ffbc81'][farm.look.skin]||'#d5875a';
  b.c.save();b.c.translate(x,y);b.c.scale(r/48,r/48);
  dot(0,17,20,'#44291140',6);
  for(const s of [-1,1]){box(6*s-5,13,10,7,dark,3);dot(12*s,9,5,tone)}
  box(-11,1,22,15,'#247e94',6,dark);
  for(const x of [-6,6])dot(x,6,2,'#ffe066');
  dot(0,-4,16,dark);dot(0,-3,14,tone,13);
  for(const s of [-1,1]){dot(6*s,-3,1.9,'#382421',2.7);dot(10*s,1,2.7,'#e98762',1.8)}
  path([[-3,2],[0,4],[3,2]],dark,1.8);
  dot(0,-12,23,dark,7);dot(0,-13,21,hat,6);
  box(-13,-24,26,13,hat,5,dark);box(-13,-16,26,5,'#e55a32',2);
  b.c.restore()
 }
 const symbols=[
  [/plank|log|wood|lumber|tree stump/,'wood'],[/hen|chick|rooster/,'hen'],[/egg|nest|spots|stripes|zigzag/,'egg'],
  [/lamb|sheep|wool/,'sheep'],[/cow|calf/,'cow'],[/horse|pony|saddle/,'horse'],[/jump|fence|race|flag|finish|hurdle|bikes?/,'raceFlag'],
  [/pup|dog|biscuit/,'dog'],[/goat/,'goat'],[/fish|koi|reel|cast|hook/,'fish'],[/duck/,'duck'],[/plant|seed|soil|sprout/,'sprout'],
  [/hay|straw/,'hay'],[/kg|pumpkin/,'pumpkin'],[/berry/,'berry'],[/apple/,'apple'],[/flower|petal|bloom|rose/,'flower'],
  [/picnic|basket/,'basket'],[/lamp|light|lantern/,'lamp'],[/heart|hug|cuddle/,'heart'],[/home|hut|lodge|cabin/,'home'],
  [/boat|sail|canoe|row/,'sailboat'],[/dig|rock|stone/,'rock'],[/gem|jewel|diamond|crystal/,'diamond'],[/water|drink|pond|pour/,'drop'],
  [/ball/,'redBall'],[/feed|corn/,'corn'],[/carrot/,'carrot'],[/tent/,'tent'],[/mail|parcel|pack/,'parcel'],
  [/clue|map|explore/,'atlas'],[/track|paw|footprint/,'pawPrint'],[/hat/,'hat'],[/photo|camera/,'acresCamera'],
  [/build|fix|mend|repair/,'build'],[/bell/,'sunLamp'],[/snow/,'snow'],[/cook|bake|soup/,'cookpot'],[/moon/,'moon'],
  [/mushroom/,'mushroom'],[/bread|wheat/,'wheat'],[/shell/,'shell'],[/visit|invite|talk|tag |meet /,'talk']
 ];
 function symbol(word,fallback){
  return symbols.find(([r])=>r.test(String(word).toLowerCase()))?.[1]||(art[fallback]?fallback:'star')
 }
 function pond(b,t,phase,word,offset=0,aim=true){
  const {cx,cy,w,h,size,path,dot,sprite,tag}=b,r=size*.27;
  const x=cx+offset*size*.18,y=cy+Math.sin(3*t)*r*.08;
  for(let j=0;j<4;j++){
   const u=(t*.71+j*.25)%1;
   b.c.globalAlpha=1-u;dot(cx,cy,r*u*1.65,'#e6ffff66',r*u*.76)
  }
  b.c.globalAlpha=1;
  if(phase===0){
   dot(cx,cy,r*.62,aim?'#fef2a6':'#fffce0');dot(cx,cy,r*.55,'#3797b2');
   sprite('fish',x,y,r*1.09)
  }else{
   sprite('fish',cx,cy+r*.55,phase>=2?r*1.28:r*.83,false,Math.sin(t*4)*.12);
   const f=cy-r*(phase===2?.44:.9)+Math.sin(t*3)*4;
   path([[w*.88,0],[cx,f]],'#523933',2);
   dot(cx,f,r*.22,'#583c35');dot(cx,f,r*.19,'#fffde7');dot(cx,f-r*.082,r*.163,'#ef5545',r*.12);
   if(phase===2)for(let i of [-1,1])path([[cx+i*r*.3,f],[cx+i*r*.48,f-r*.16]],'#fff',4)
  }
  tag(word,cx,cy+size*.414,190)
 }
 function place(parent,boardX,boardY){
  const rect=parent.getBoundingClientRect();
  return {x:boardX-rect.left,y:boardY-rect.top}
 }
 function read(v){return typeof v==='function'?v():v}
 function trip(a,speed){
  const {pad,title,art:key}=a,b=board(pad,a.theme||terrain(title)),{cx,cy,w,h,c,dot,path,tag,sprite,token}=b;
  const t=quietMotion.matches?0:a.time,size=clamp(b.size*.166,39,76);
  a.tiles=[];
  const closeUp=!a.won&&a.items.length===1&&a.items[0].noStar&&!a.items[0].clickable;
  if(a.flat&&!a.won)a.flat(b,t);
  else if(closeUp){
   const r=Math.min(230,b.size*.58);
   dot(cx,cy,r*.63,'#fff9d65c');dot(cx,cy+r*.48,r*.45,'#60341430',r*.075);
   sprite(key,cx,cy+Math.sin(t*2.7)*4,r,false,.05*Math.sin(t*3))
  }else if(a.won){
   const r=Math.min(185,b.size*.51);
   token(key,cx,cy,r,true);
   for(let j=0;j<3;j++)sprite('star',cx+(j-1)*r*.47,cy-r*(j===1?.77:.59),r*.35)
  }else{
   const top=pad.querySelector('.trailTabs:not([hidden]),.hideSpots:not([hidden])')?Math.min(h*.29,92):size*.73;
   const margin=size*.78,foot=Math.min(h*.25,size*.91);
   const rx=Math.max(.01,a.width),rz=Math.max(.01,a.depth);
   const pt=(x,z)=>b.point(clamp(x,-rx,rx),clamp(z,-rz,rz),rx,rz,margin,top,foot);
   const [fx,fy]=pt(a.p.x,a.p.z);
   const scene=a.items.filter(o=>o.ready?.()!==false);
   const motion=!direct(a);
   const cards=scene.map((it,i)=>{
    const [x,y]=pt(it.x,it.z),how=read(it.how),name=read(it.name);
    const title=it.short||(!name||['star','clue'].includes(name)?how:name);
    const key2=it.art||it.ic||symbol(name+' '+how,key);
    return {it,x,y,key:key2,text:title}
   });
   if(motion&&a.items.length>1&&a.riding)path(a.items.map(o=>pt(o.x,o.z)),'#fff7cb9e',Math.min(45,w*.08));
   if(motion&&a.focus&&!a.focus.noStar)path([[fx,fy],pt(a.focus.x,a.focus.z)],'#fff7cb',4,[3,10]);
   if(!motion&&h>320&&['grass','wood'].includes(a.theme||terrain(title))){
    for(let i=0;i<7;i++){
     const x=(i%2?w*.936:w*.064),y=h*(.12+.132*i),r=size*.39;
     if(cards.some(q=>Math.hypot(q.x-x,q.y-y)<size*1.4))continue;
     dot(x,y+r*.6,r,'#33553538',r*.32);
     b.box(x-r*.16,y-r*.56,r*.32,r*1.18,'#8f522d',3);
     dot(x,y-r*.6,r*.97,'#36704d');dot(x,y-r*.87,r*.86,'#528d48');
     dot(x-r*.26,y-r*1.26,r*.47,'#87b94d')
    }
   }
   if(!a.riding&&h>230){
    const fill=terrain(title)==='wood'?'#1b674e':terrain(title)==='night'?'#303060':'#578f43';
    for(const side of [0,1])for(let j=0;j<7;j++){
     const y=h*(j+.4)/7,x=side?w+5:-5;
     if(['water','ice','house'].includes(terrain(title)))dot(x,y,13,'#fff4c48a',10);
     else{dot(x,y,18+j%3*4,fill+'75');dot(x,y-5,13+j%3*4,fill+'88')}
    }
   }
   if(!motion&&cards.length===1&&a.items.length>1){
    path(a.items.map(o=>pt(o.x,o.z)),'#fff5bc9e',5,[4,10]);
    for(const it of a.items)if(it!==cards[0].it){
     const [x,y]=pt(it.x,it.z);dot(x,y,7,'#fff5dcaa');dot(x,y,4,'#864b2044')
    }
   }
   // Make adjacent small props individually tappable, even on a narrow phone.
   const sz=cards.length>8?Math.min(size,40):cards.length>4?Math.min(52,size):size;
   for(const item of cards){
    for(let pass=0;pass<5;pass++){
     const other=a.tiles.find(q=>Math.hypot(item.x-q.x,item.y-q.y)<sz*.92);
     if(!other)break;
     item.x=clamp(item.x+(item.x>w/2?-1:1)*sz*.82,sz*.6,w-sz*.6);
     if(pass%2)item.y=clamp(item.y+(item.y>cy?-1:1)*sz,sz*.6,h-sz*.6)
    }
    item.labelY=sz*.55+10;a.tiles.push(item);
    const focus=a.focus===item.it&&!item.it.noStar;
    if(a.waypoint===item.it)dot(item.x,item.y,sz*.82,'#fff9ce88');
    if(focus)dot(item.x,item.y,sz*(.69+.04*Math.sin(t*4)),'#fff7b687');
    if(a.chase){
     dot(item.x,item.y,sz*.56,focus?'#ffe767':'#fff1b1');
     farmer(b,item.x,item.y,sz*.92,item.text==='Mina'?'#cd4889':'#418eac')
    }else token(item.key,item.x,item.y,sz,focus);
    if(cards.length<=6||focus)tag(item.text,item.x,item.y+sz*.55+10,Math.min(145,w*.44))
   }
   if(motion||cards.length!==1||a.items.length>1){
    const actor=a.riding?(/patrol|canoe/i.test(title)?'skiff':/harbour|sail/i.test(title)?'sailboat':/bike|cycle/i.test(title)?'cabWheel':'horse'):null;
    const crowded=cards.some(o=>Math.hypot(o.x-fx,o.y-fy)<sz*.84);
    const px=crowded?clamp(fx+(fx>cx?-1:1)*sz*.94,21,w-21):fx;
    const py=fy-(speed?Math.abs(Math.sin(t*9))*4:0)-Math.max(0,a.farmer.root.position.y)*20;
    if(actor)sprite(actor,px,py-a.p.y*15,sz*.95);
    else farmer(b,px,py,clamp(sz*.75,33,49));
    if(a.puppy&&!a.look)sprite('dog',px+(px>cx?-1:1)*32,py+11,30)
   }
   if(a.look){
    const r=sz*.56,u=a.orbit||0;
    dot(fx,fy,r+3,'#fff5a036');
    if(a.close&&a.focus?.noStar)tag(read(a.focus.how)==='Turn'?'↔  Swipe to look':'↑  Jump',cx,28);
    const arrow=(x,y)=>[fx+x*Math.cos(u)+y*Math.sin(u),fy+x*Math.sin(u)-y*Math.cos(u)];
    path([arrow(-7,r+2),arrow(0,r+10),arrow(7,r+2)],'#8a4522',4);
   }
   a.overlay?.(b,t,pt)
  }
  a.aim.hidden=true;
  const fx=a.time-a.fx;
  if(fx>=0&&fx<.85&&!quietMotion.matches)for(let i=0;i<9;i++){
   const angle=tau*i/9,r=fx*b.size*.64;
   sprite('star',cx+Math.sin(angle)*r,cy+Math.cos(angle)*r,24*(1-fx))
  }
 }
 function pick(a,x,y){
  const p=place(a.pad,x,y);
  let hit=null,best=clamp(Math.min(a.pad.clientWidth,a.pad.clientHeight)*.123,31,55);
  for(const o of a.tiles||[]){
   const d=Math.min(Math.hypot(o.x-p.x,o.y-p.y),Math.hypot(o.x-p.x,o.y+o.labelY-p.y));
   if(d<best){hit=o.it;best=d}
  }
  return hit
 }
 function direct(a){return !(a.riding||a.look||a.blocked||a.puppy||a.routeTo||a.chase||a.focusOnly)}
 return {board,farmer,pond,image,token:symbol,trip,pick,direct,place,terrain}
})();
