'use strict';
// A print is a reusable piece of the wardrobe. None of these flags change tool or movement stats.
const textiles=(()=>{
 const designs=[
  {id:'plain',name:'Plain cloth',note:'Use your own colours.'},
  {id:'picnic',name:'Picnic check',note:'A red gingham picnic blanket.',col:['#fff1cf','#c52d3c','#8a192b']},
  {id:'sailor',name:'Sailor stripe',note:'Navy cotton with a golden thread.',col:['#20395f','#fdf3de','#e2973a']},
  {id:'daisy',name:'Daisy patch',price:6,note:'Cream petals on fresh green linen.',col:['#157863','#fff9da','#ffb623']},
  {id:'cherry',name:'Cherry pie',price:12,note:'Pairs of ripe cherries on pink cotton.',col:['#ffd0bc','#bd1843','#126443']},
  {id:'bee',name:'Honey flight',price:18,note:'Tiny wings above a golden meadow.',col:['#ecab36','#392332','#f5faf6']},
  {id:'stars',name:'Starry night',price:28,note:'Gold stars in a deep purple sky.',col:['#42296c','#ffdb5e','#bba6ff']},
  {id:'trout',name:'Silver fins',note:'Little silver fish in a blue current.',col:['#155c85','#b9f6ed','#fa9142'],
   hide:[4.72,4.1],place:'Willow Bend',clue:'Follow the garden path east. Look in the grass before the fishing dock.',
   riddle:'I have scales and a tail. I love the river. Who am I?',answers:['A puppy','A trout','A bee'],answer:1},
  {id:'lantern',name:'Festival glow',note:'Paper lanterns glowing in the dusk.',col:['#223456','#f35c47','#ffe078'],
   hide:[26,-.8],place:'Pennybrook Square',clue:'Cross the bridge. Look south of the fountain.',
   riddle:'I have a little handle. Carry me after sunset and I light the path.',answers:['A lantern','A basket','A watering can'],answer:0},
  {id:'pine',name:'Evergreen',note:'Two shades of pine on warm flannel.',col:['#ffdfaa','#26513e','#578755'],
   hide:[-41.4,-3.2],place:'Pine Hollow',clue:'Walk west beyond the orchard. Search the edge of the campsite.',
   riddle:'I stay green through winter. My needles grow on branches.',answers:['A campfire','A hedgehog','A pine tree'],answer:2},
  {id:'rain',name:'Water music',note:'Sky-blue drops on midnight twill.',col:['#282967','#78cded','#fff5d7'],
   hide:[-18.4,-30.5],place:'Fern Falls',clue:'Look beside the wooden sign on the right of the waterfall.',
   riddle:'I tumble over rocks, splash into a pool and run downhill.',answers:['Smoke','Water','A sunflower'],answer:1},
  {id:'sunflower',name:'Sun seeker',note:'Golden petals with chocolate centres.',col:['#25634e','#ffcc3d','#683020'],
   hide:[-18.95,23.14],place:'Honey Meadow',clue:'Follow the south trail from the orchard to the sunflowers.',
   riddle:'I grow taller than a farmer. I have golden petals and a face full of seeds.',answers:['A sunflower','A daisy','A pumpkin'],answer:0},
  {id:'shell',name:'Pearl tide',note:'Blush shells on lagoon green cotton.',col:['#126d78','#fba49a','#ffe8b6'],
   hide:[-22.4,39.5],place:'Shell Beach',clue:'Walk down to the sand. Search just west of the beach entrance.',
   riddle:'I am a little house a snail can carry. Find me on the sand.',answers:['A feather','A leaf','A shell'],answer:2},
  {id:'paw',pal:0,name:'Muddy paws',note:'Pip traced a tiny paw in the garden.',col:['#f6bc7e','#662e32','#fff8de']},
  {id:'boat',pal:1,name:'Breezy sails',note:'Finn’s paper boats float down the brook.',col:['#2e638b','#ffdea1','#fa7446']},
  {id:'sprig',pal:2,name:'New shoots',note:'Hazel’s first seedlings, stitched in silk.',col:['#244438','#b9de70','#ffd875']},
  {id:'pie',pal:3,name:'Pie day',note:'Rosie’s berry pies with crimped edges.',col:['#933557','#f0a758','#ffdf9f']},
  {id:'gear',pal:4,name:'Clockwork',note:'Gus polished these little copper gears.',col:['#32334a','#ef9762','#fee5a9']},
  {id:'quilt',pal:5,name:'Valley quilt',note:'A piece of every friend’s design.',col:['#225965','#eb7d5a','#ffd392']}
 ];
 const design=id=>designs.find(d=>d.id===id);
 const owned=d=>!!d&&(!d.price&&!d.hide&&d.pal==null||Number.isInteger(farm.patternBook?.[d.id])&&farm.patternBook[d.id]>0);
 function learn(d){
  if(!farm.patternBook||typeof farm.patternBook!=='object'||Array.isArray(farm.patternBook))farm.patternBook={};
  farm.patternBook[d.id]=farm.day
 }
 const equipped=()=>owned(design(farm.look.print))?farm.look.print:'plain';
 const cloth=new Map();
 function material(d){
  if(cloth.has(d.id))return cloth.get(d.id);
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d'),[base,ink,light]=d.col;
  const rect=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const dot=(col,x,y,w,h=w,a=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()};
  function motif(){
   if(d.id==='daisy'||d.id==='sunflower'){
    const petals=d.id==='daisy'?7:13;
    for(let k=0;k<petals;k++){
     const a=k*tau/petals;dot(ink,Math.cos(a)*12,Math.sin(a)*12,petals===7?10:13,petals===7?5.4:4,a)
    }
    dot('#c97923',0,1,petals===7?8:12);dot(light,0,-1,petals===7?7:11);
    if(petals>7)for(let k=0;k<6;k++)dot('#ec9b46',Math.cos(k)*6,Math.sin(k)*6,1.5)
   }else if(d.id==='paw'){
    dot(ink,0,9,15,11);dot(ink,0,4,10,10);
    for(let i=0;i<4;i++)dot(ink,(i-1.5)*11,-16+Math.abs(i-1.5)*5,5,7,(i-1.5)*.28);
    dot(light,18,17,3)
   }else if(d.id==='boat'){
    rect(ink,-1,-22,3,35);
    g.fillStyle=ink;g.beginPath();g.moveTo(-4,-20);g.lineTo(-19,5);g.lineTo(-4,5);g.fill();
    g.fillStyle=light;g.beginPath();g.moveTo(4,-14);g.lineTo(18,5);g.lineTo(4,5);g.fill();
    g.beginPath();g.moveTo(-22,9);g.lineTo(22,9);g.lineTo(13,19);g.lineTo(-13,19);g.fill();
    rect(ink,-18,21,36,2)
   }else if(d.id==='sprig'){
    rect(light,-2,-12,4,34);
    for(const s of [-1,1])dot(ink,10*s,-9+s*6,13,7,-s*.59);
    dot(light,0,16,8,5)
   }else if(d.id==='pie'){
    for(let i=0;i<12;i++)dot(ink,17*Math.cos(i*pi/6),17*Math.sin(i*pi/6),6);
    dot(light,0,0,18);dot('#ad3248',0,0,15);
    for(let i=-1;i<=1;i++){rect(light,-13,i*8-2,26,4);rect(light,i*8-2,-13,4,26)}
   }else if(d.id==='gear'){
    for(let i=0;i<8;i++){g.rotate(pi/4);rect(ink,-5,12,10,11)}
    dot(ink,0,0,18);dot(light,0,0,12);dot(base,0,0,8)
   }else if(d.id==='trout'){
    if(g.getTransform().b>0)g.scale(-1,1);
    for(const s of [-1,1]){dot(light,-19,s*5,10,5,-s*.72);dot(light,1,s*9,8,6,s*.64)}
    dot(ink,4,0,18,11);dot(base,13,-2,3);dot('#fff',14,-3,1.1);dot('#fff',24,-12,3)
   }else if(d.id==='pine'){
    rect('#72462f',-3,7,6,17);
    for(let i=0;i<3;i++){
     const r=22-i*4,y=15-i*11;
     g.fillStyle=i%2?light:ink;g.beginPath();g.moveTo(-r,y);g.lineTo(0,y-23);g.lineTo(r,y);g.fill()
    }
   }else if(d.id==='rain'){
    g.fillStyle=ink;g.beginPath();g.moveTo(0,-24);g.bezierCurveTo(-6,-9,-15,-5,-15,6);
    g.arc(0,6,15,pi,0,true);g.bezierCurveTo(15,-5,6,-9,0,-24);g.fill();
    dot(light,-7,5,3,7,.23);dot(light,17,-16,3)
   }else if(d.id==='shell'){
    for(let i=-3;i<=3;i++){
     g.save();g.translate(0,15);g.rotate(i*.31);dot(i%2?ink:light,0,-18,6,20);g.restore()
    }
    dot(ink,0,17,9,5);dot(light,0,13,6)
   }else if(d.id==='lantern'){
    rect(light,-2,-26,4,52);dot(ink,0,0,19,21);
    dot(light,0,0,11,19);dot(ink,0,0,7,18);
    for(const s of [-1,1])rect(light,-11,s*19-2,22,5)
   }else if(d.id==='cherry'){
    g.strokeStyle=light;g.lineWidth=3;g.beginPath();g.moveTo(-11,8);g.quadraticCurveTo(0,-8,0,-17);
    g.quadraticCurveTo(0,-6,10,9);g.stroke();
    dot(light,10,-15,12,5,.27);dot(light,-8,-15,9,4,-.46);
    for(const s of [-1,1]){dot(ink,s*11,11+s*2,10);dot('#ffd1b6',s*11-3,7+s*2,3)}
   }else if(d.id==='bee'){
    g.rotate(-.4);
    for(const s of [-1,1])dot(light,s*6,-9,6,11,s*.6);
    dot(ink,0,4,19,12);dot('#ffd24a',-5,4,4,11);dot('#ffd24a',5,4,3,10);
    dot(light,12,2,2.2)
   }else if(d.id==='stars'){
    g.fillStyle=ink;g.beginPath();
    for(let j=0;j<10;j++){const a=j*pi/5,r=j%2?9:22;g.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}
    g.closePath();g.fill();
    dot(light,21,-16,3);dot(light,-23,14,2);dot(light,16,19,2)
   }
  }
  rect(base,0,0,256,256);
  if(d.id==='quilt'){
   const panels=[base,ink,light,'#fff6d5','#902e4b','#8bbb83'];
   for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    g.save();g.translate(i*48+24,j*48+24);g.rotate((i+2*j)*pi/2);
    rect(panels[(i+j*3)%6],-24,-24,48,48);
    g.fillStyle=panels[(i*3+j+1)%6];g.beginPath();g.moveTo(-24,-24);g.lineTo(-24,24);g.lineTo(24,24);g.fill();
    g.strokeStyle='#fff7dbba';g.lineWidth=1.5;g.setLineDash([4,3]);g.strokeRect(-20,-20,40,40);g.restore()
   }
  }else if(d.id==='picnic'||d.id==='sailor'){
   for(let i=0;i<256;i+=64){
    if(d.id==='picnic'){
     g.globalAlpha=.62;rect(ink,i,0,32,256);rect(ink,0,i,256,32);
     g.globalAlpha=.73;rect(light,i+12,0,5,256);rect(light,0,i+12,256,5)
    }else{rect(ink,0,i,256,22);rect(light,0,i+30,256,5)}
   }
   g.globalAlpha=1
  }else{
   for(let i=-1;i<=4;i++)for(let j=-1;j<=4;j++){
    g.save();g.translate(32+64*i+(j%2)*32,32+j*64);
    g.rotate(((i+j)&1)?.18:-.14);motif();g.restore()
   }
  }
  for(let i=0;i<256;i+=4){rect('#fff1',i,0,1,256);rect('#180d1b12',0,i,256,1)}
  // A neutral corner shades the buttons, leather and other unprinted vertices.
  rect('#fff',0,0,18,18);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const m=new T.MeshLambertMaterial({map:tex,vertexColors:true});
  m.customProgramCacheKey=()=> 'printedCloth';m.onBeforeCompile=figurePaint.onBeforeCompile;
  m.userData.printed=true;cloth.set(d.id,m);return m
 }
 function piece(o,section,dye){
  o.userData.fabric={section,dye};return o
 }
 // bake() preserves traversal order. Add one UV buffer to the merged part, so
 // printing a garment never adds draw calls or changes a joint's origin.
 function sew(p,id){
  const d=design(id);
  if(!d?.col)return bake(p,false,figurePaint);
  let n=0;const parts=[];
  p.traverse(o=>{
   if(!o.isMesh)return;
   const start=n;n+=o.geometry.attributes.position.count;
   if(o.userData.fabric)parts.push({start,end:n,...o.userData.fabric})
  });
  if(!parts.length)return bake(p,false,figurePaint);
  bake(p,false,material(d));
  const geom=p.children[0].geometry,{position:v,color:c}=geom.attributes;
  const uv=new T.BufferAttribute(new Float32Array(n*2),2);
  for(let i=0;i<n;i++)uv.setXY(i,.032,.968);
  for(const {start,end,section,dye} of parts){
   const base=new T.Color(dye),max=Math.max(base.r,base.g,base.b,.005);
   for(let i=start;i<end;i++){
    let x=v.getX(i),y=v.getY(i);
    if(section==='pack'){x*=-1.6;y=(y-.352)*1.72+.22}
    else if(section==='sleeve'){x+=v.getZ(i)*.54;y+=.326}
    else if(section==='bib'){x*=1.4;y=(y-.26)*1.42+.22}
    uv.setXY(i,clamp(.5+x*1.08,.09,.91),clamp(.5+y-.22,.09,.91));
    const shade=clamp(Math.max(c.getX(i),c.getY(i),c.getZ(i))/max,.37,1.29);
    c.setXYZ(i,shade,shade,shade)
   }
  }
  geom.setAttribute('uv',uv);return p
 }
 function swatch(row,d){
  const c=wardrobeElement(row,'fabricSample','','canvas');c.width=c.height=92;c.setAttribute('aria-hidden','true');
  const g=c.getContext('2d');
  if(d.col)g.drawImage(material(d).map.image,80,80,96,96,0,0,92,92);
  else{g.fillStyle='#'+clothColors[farm.look.shirt].toString(16).padStart(6,'0');g.fillRect(0,0,92,92)}
  return c
 }
 function heading(title){
  dialog(title,'hat','wardrobe fabricBook')
 }
 const reels=new Map();
 function build(){
  art.spool='<path fill="#a85632" d="M10 5h12v22H10z"/><path fill="#f9bf63" d="M5 3h22v5H5zM5 24h22v5H5z"/><path fill="#e44757" d="M7 8h18v16H7z"/><path stroke="#ffbc86" stroke-width="2" d="m9 18 14-5m-14 9 14-5"/><path stroke="#673724" d="m20 21 9-18"/>';
  for(const d of designs.filter(d=>d.hide&&!owned(d))){
   const [x,z]=d.hide,s=spot('spool',x,z,1.6,.87);
   const p=group(world,x,ground(x,z)+.032,z),g=group(p);
   const core=Number('0x'+d.col[0].slice(1)),edge=Number('0x'+d.col[1].slice(1));
   tube(g,core,0,.386,0,.244,.244,.573,18);
   for(let i=0;i<6;i++){
    const hoop=ring(g,i%3?core:edge,0,.172+i*.081,0,.24,.033);
    hoop.rotation.x=pi*.5+.08*Math.sin(i)
   }
   for(const y of [.069,.689]){
    tube(g,0x995132,0,y,0,.327,.319,.095,18);
    tube(g,0xffcc79,0,y+.03,0,.324,.33,.063,18)
   }
   tube(g,0x613320,0,.757,0,.092,.082,.018);
   rod(g,0xffedbe,[-.096,.64,0],[.186,1.07,.022],.028);
   oval(g,edge,.197,1.066,.018,.153);
   const star=group(g,-.203,.92,.07);
   for(const s of [-1,1])gem(star,0xffdf5d,0,0,0,s>0?.31:.108,s>0?.098:.366,s>0?.31:.108);
   bake(g,false,figurePaint);contact(p,0,0,1.18,1.18,.006);
   p.visible=dist(pos,s)<22;s.model=p;s.design=d;s.placeName='Lost spool · '+d.place;
   reels.set(d.id,s)
  }
 }
 function tap(x,y){
  for(const s of reels.values()){
   if(s.away||!s.model.visible||dist(pos,s)>11)continue;
   const p=project(s.x,s.h*.62,s.z);
   if(p.visible&&Math.hypot(p.x-x,p.y-y)<Math.max(25,innerHeight*.54/zoom)&&!pinObscured(s)){
    travel(s,true);return true
   }
  }
  return false
 }
 function walkTo(d){
  const s=reels.get(d.id);
  if(!s||s.away||owned(d))return open(2);
  if(voyage)endVoyage();
  closePanel();if(room)leaveRoom();
  travel(s,true)
 }
 function riddle(s,msg=''){
  const d=s.design;
  if(owned(d)||s.away)return open(2);
  if(room||!nearby(s))return walkTo(d);
  heading('Lost spool');
  wardrobeElement(content,'fabricSpot',d.place,'strong');note(d.riddle);
  if(msg)wardrobeElement(content,'fittingStatus',msg).setAttribute('role','status');
  d.answers.forEach((a,i)=>{
   if(i!==d.answer){
    const b=option('spool',a,'',()=>{if(b.isConnected)riddle(s,'Try again! A clue is hiding in the words.')});
    return
   }
   estate.pay('spool',a,0,'',()=>{
    learn(d);return 'You solved it! '+d.name+' is yours.'
   },message=>{
    if(!owned(d))return riddle(s,message);
    s.away=true;s.model.visible=false;if(s.pin)s.pin.hidden=true;
    if(active===s)active=null;
    celebrate(s,1.24,'hat');dirty=true;preview(d,2,message)
   })
  });
  option('exit','Pattern book','Come back any time',()=>open(2))
 }
 function trails(){
  const hides=designs.filter(d=>d.hide);
  note(hides.filter(owned).length+' of '+hides.length+' found. Look for giant spools and solve their riddles. You can try as often as you like.');
  for(const d of hides){
   if(owned(d)){
    const row=option('hat',d.name+' ✓',d.place+' · Found day '+farm.patternBook[d.id],()=>preview(d,2));
    const sample=swatch(row,d);row.replaceChild(sample,row.firstChild)
   }else option('spool','Walk to '+d.place,d.clue,()=>walkTo(d))
  }
  option('hat','My farmer','',dressPanel)
 }
 function open(tab=0){
  heading('Pattern book');
  const count=designs.filter(d=>d.col&&owned(d)).length;
  const stats=wardrobeElement(content,'fabricStats');
  wardrobeElement(stats,'',count+' / '+(designs.length-1)+' prints','strong');
  wardrobeElement(stats,'',farm.coins+' coins','strong');
  const tabs=wardrobeElement(content,'wearTabs');
  ['My prints','Shop','Find','Quests'].forEach((name,n)=>{
   const b=wardrobeElement(tabs,'',name,'button');b.setAttribute('aria-pressed',n===tab);b.onclick=()=>open(n)
  });
  if(tab===2)return trails();
  if(tab===3)return stitchClub.list();
  note(tab?'Hazel’s cloth counter · Try a print for free. Buy it once and keep it.':'Pick a print to try it on. Choose Plain cloth to show your own colours again.');
  const list=wardrobeElement(content,'fabricShelf');
  for(const d of designs.filter(d=>tab?d.price:owned(d))){
   const b=wardrobeElement(list,'fabricTile','','button');swatch(b,d);
   const tag=wardrobeElement(b,'');wardrobeElement(tag,'',d.name,'strong');
   const wearing=d.id===equipped();
   wardrobeElement(tag,'',wearing?'Wearing':owned(d)?'Try on':d.price+' coins','small');
   b.setAttribute('aria-pressed',wearing);b.onclick=()=>preview(d,tab)
  }
  option('hat','My farmer','Change clothes and colours',dressPanel)
 }
 function preview(d,tab,msg='',view={turn:0,close:false}){
  heading('Try it on');
  const sample={...farm.look,print:d.id};
  fittingMirror(view,sample);
  const label=wardrobeElement(content,'fabricLabel');swatch(label,d);
  const tag=wardrobeElement(label,'');wardrobeElement(tag,'',d.name,'strong');wardrobeElement(tag,'',d.note,'small');
  if(msg)wardrobeElement(content,'fittingStatus',msg).setAttribute('role','status');
  if(owned(d)){
   const wearing=d.id===equipped();
   const b=option('hat',wearing?'Wearing now':d.id==='plain'?'Remove print':'Wear this print','',()=>{
    if(!b.isConnected||!owned(d))return;
    const old=farm.look.print;
    if(d.id==='plain')delete farm.look.print;else farm.look.print=d.id;
    saveFarm();
    if(!canSave){
     if(old==null)delete farm.look.print;else farm.look.print=old;
     return preview(d,tab,'No change made. Free device storage to save.',view)
    }
    changeLook();dirty=true;dressPanel(view.turn,d.id==='plain'?'Plain cloth':d.name+' is on!',0,view.close)
   },wearing)
  }else if(d.price){
   estate.pay('coin','Buy print',d.price,'You have '+farm.coins+' coins. Keep it forever.',()=>{
    learn(d);
    return 'Yours! '+farm.coins+' coins left.'
   },msg=>preview(d,tab,msg,view))
  }
  option('exit','Pattern book','',()=>open(tab))
 }
 function link(view){
  const b=wardrobeElement(view.controls,'lookTurn fabricLink','Patterns','button');b.onclick=()=>open()
 }
 return {link,open,piece,sew,build,riddle,tap,learn,owned,preview,swatch,design,
  finds:()=>designs.filter(d=>d.hide&&owned(d)).length}
})();
