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
  {id:'stars',name:'Starry night',price:28,note:'Gold stars in a deep purple sky.',col:['#42296c','#ffdb5e','#bba6ff']}
 ];
 const design=id=>designs.find(d=>d.id===id);
 const owned=d=>!!d&&(!d.price||Number.isInteger(farm.patternBook?.[d.id])&&farm.patternBook[d.id]>0);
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
   if(d.id==='daisy'){
    for(let k=0;k<7;k++){
     const a=k*tau/7;dot(ink,Math.cos(a)*12,Math.sin(a)*12,10,5.4,a)
    }
    dot('#c97923',0,1,8);dot(light,0,-1,7)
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
  if(d.id==='picnic'||d.id==='sailor'){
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
 function open(tab=0){
  heading('Pattern book');
  const count=designs.filter(d=>d.col&&owned(d)).length;
  const stats=wardrobeElement(content,'fabricStats');
  wardrobeElement(stats,'',count+' / '+(designs.length-1)+' prints','strong');
  wardrobeElement(stats,'',farm.coins+' coins','strong');
  const tabs=wardrobeElement(content,'wearTabs');
  ['My prints','Shop'].forEach((name,n)=>{
   const b=wardrobeElement(tabs,'',name,'button');b.setAttribute('aria-pressed',n===tab);b.onclick=()=>open(n)
  });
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
  }else{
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
 return {link,open,piece,sew}
})();
