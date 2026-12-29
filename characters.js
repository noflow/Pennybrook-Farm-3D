'use strict';
const skins=[0xffc68d,0xe7995f,0xa75c37,0x714532],hairColors=[0x5b3327,0xef9f36,0x2b2121,0x9a4727];
const clothColors=[0xf35838,0x14947f,0x7961c6,0xf3a224,0xd34870,0x264e85,0x5098b7,0xfceac5,0x7c933d,0x4e4157];
const trouserColors=[0x235980,0x386351,0xa95335,0x473a64,0x49424a,0xa3845b];
const bootColors=[0x753e2e,0x273b43,0xc57b28,0x944054,0x336051];
const neckColors=[0x1c8d86,0xb8313b,0xfde297,0x303a70,0xf4afca];
const cuts=['Overalls','Raincoat','Quilt vest','Smock','Sweater','Sun dress','Ranch jacket'];
const clothTone=(c,t)=>new T.Color(c).multiplyScalar(t).getHex();
// Sewn around the torso joint, with a little extra room above the moving legs.
function sewCoat(p,cut,dye,trim,brass){
 const coat=cut===1,quilt=cut===2,smock=cut===3,dress=cut===5,ranch=cut===6;
 const shade=clothTone(dye,.58),bright=clothTone(dye,1.24);
 const y=dress?-.238:coat?-.123:smock?-.174:quilt?.041:-.012,w=smock?.358:coat?.323:.285;
 const cloth=dress?[[-.24,.287,.23,0,shade],[-.232,.401,.322,0,dye],[-.192,.399,.312,0,bright],
  [-.168,.387,.306,0,dye],[-.091,.353,.274,0,dye],[.022,.298,.226,0,dye]]:
  [[y,.23,.16,0,shade],[y+.008,w,.219,.004,shade],[y+.021,w,.221,.004,bright],
  [y+.032,w-.003,.219,.004,dye]];
 if(quilt){
  for(let n=0;n<4;n++){
   const h=.078+n*.112,r=n===0?.278:n===1?.27:.282;
   cloth.push([h,r-.014,.21,0,shade],[h+.026,r+.007,.229,0,dye],[h+.076,r+.008,.234,0,bright],[h+.107,r-.011,.212,0,dye])
  }
 }else{
  cloth.push([.074,.279,.21,.004,dye],[.156,.253,.198,.004,clothTone(dye,.84)],
   [.245,.257,.202,.006,dye],[.437,.276,.203,.006,dye])
 }
 cloth.push([.534,.274,.181,0,dye],[.597,.167,.137,0,bright],[.61,.085,.087,0,shade]);
 textiles.piece(tailoring(p,cloth,32,(v,c,a)=>{
  const fold=Math.cos(9*a+v.y*2)+.47*Math.sin(15*a-v.y*3);
  if(dress&&v.y<.074){
   const flare=1.+Math.cos(12*a)*(.074-v.y)*.17;
   v.x*=flare;v.z*=flare
  }
  v.z+=fold*.005;v.x+=fold*.004;c.multiplyScalar(.97+.067*fold)
 }),dress?'dress':'top',dye);
 if(dress){
  tailoring(p,[[.113,.274,.213,.005,shade],[.123,.275,.214,.005,trim],[.184,.269,.215,.005,trim]],32);
  for(const s of [-1,1])oval(p,trim,s*.066,.157,.228,.136,.099,.071,9).rotation.z=s*.25;
  oval(p,brass,0,.157,.252,.068,.068,.058,8);
  for(const s of [-1,1])threadLine(p,cream,[[s*.22,.465,.126],[s*.124,.416,.198],[0,.432,.218]],.019)
 }else if(ranch){
  // Contrast yoke, double stitching, cuff snaps and a brass placket.
  tailoring(p,[[.003,.296,.234,0,shade],[.013,.297,.235,0,trim],[.073,.287,.224,0,trim]],28);
  tailoring(p,[[.399,.281,.219,.005,shade],[.412,.286,.223,.005,cream],
   [.532,.282,.198,.003,cream],[.59,.188,.151,0,cream]],28,(v,c,a)=>{v.y+=.046*Math.cos(a*4)*(.59-v.y)*5});
  softBox(p,shade,0,.274,.214,.048,.46,.032,.008);
  for(let j=0;j<4;j++)oval(p,brass,0,.425-.115*j,.239,.032,.036,.018,7);
  for(const s of [-1,1]){
   const pocket=group(p,s*.139,.307,.176);pocket.rotation.y=s*.45;
   softBox(pocket,shade,0,0,0,.135,.133,.047,.014);
   softBox(pocket,bright,0,.037,.025,.138,.057,.014,.008);
   oval(pocket,brass,0,.031,.038,.031,.033,.021,7);
   for(let j=-2;j<=2;j++)box(pocket,cream,.022*j,-.047,.025,.012,.006,.004)
  }
 }else if(coat||quilt){
  // A storm flap on the raincoat and a brass centre zip on the vest.
  softBox(p,shade,0,(y+.5)/2,.213,coat?.064:.036,.5-y,quilt?.069:.035,.012);
  if(coat){
   for(let j=0;j<4;j++)oval(p,brass,0,.395-.139*j,.237,.036,.036,.019,8);
   oval(p,shade,0,.519,-.119,.632,.231,.376,16);
   oval(p,dye,0,.544,-.108,.634,.216,.378,16)
  }else{
   box(p,0xefc98b,0,.277,.25,.013,.414,.012);
   softBox(p,brass,0,.394,.266,.038,.064,.013,.006)
  }
  for(const s of [-1,1]){
   const flap=group(p,s*.147,coat?.081:.184,coat?.182:.202);
   flap.rotation.y=s*.38;flap.rotation.z=s*.24;
   softBox(flap,shade,0,0,0,.139,coat?.13:.045,.041,.015);
   softBox(flap,bright,0,coat?.052:.013,.016,.143,.034,.026,.009);
   if(coat)oval(flap,brass,0,.037,.033,.025,.026,.013,7)
  }
 }else if(smock){
  tailoring(p,[[.18,.265,.207,.005,shade],[.19,.269,.21,.005,trim],[.238,.272,.212,.005,trim]],24);
  for(const s of [-1,1]){
   const pocket=group(p,s*.159,.034,.185);pocket.rotation.y=s*.41;
   softBox(pocket,bright,0,0,0,.157,.146,.049,.018);
   box(pocket,trim,0,.056,.022,.154,.022,.019)
  }
 }else{
  tailoring(p,[[-.028,.27,.199,0,shade],[-.022,.296,.237,0,trim],[.048,.298,.235,0,trim],
   [.06,.28,.216,0,shade]],48,(v,c,a)=>c.multiplyScalar(.84+.16*Math.cos(24*a)));
  for(const s of [-1,1])threadLine(p,trim,[[s*.232,.451,.116],[s*.142,.4,.192],[0,.372,.222]],.012)
 }
}
// Curved profiles for faces, cloth and the hat. Bake each moving part once,
// with the highlights, seams and contact shadows in its vertex colours.
function tailoring(parent,rows,segments=24,tint=null){
 const pos=[],rgb=[],idx=[];
 for(let j=0;j<rows.length;j++){
  const [y,w,d,z,c]=rows[j],base=new T.Color(c);
  for(let i=0;i<segments;i++){
   const a=i*tau/segments,x=w*Math.sin(a),v=d*Math.cos(a)+z;
   const p=V(x,y,v),color=base.clone();
   if(tint)tint(p,color,a,j);
   pos.push(p.x,p.y,p.z);rgb.push(color.r,color.g,color.b);
   const k=j*segments+i,n=j*segments+(i+1)%segments;
   if(j)idx.push(k-segments,n-segments,k,k,n-segments,n)
  }
 }
 return shape(parent,geometry(pos,idx,rgb),white,0,0,0)
}
function threadLine(p,c,coords,r=.009,n=5){
 for(let i=1;i<coords.length;i++)rod(p,c,coords[i-1],coords[i],r,n)
}
function strawHat(hat,shirt){
 hat.rotation.x=-.072;hat.rotation.z=-.037;
 const straw=0xf3b955,rim=0xc07831,lit=0xffda85;
 // Shallow dips at the front and back of a woven, bound brim.
 const bend=(p,c,a)=>{
  p.y+=Math.max(0,p.x*p.x+p.z*p.z-.184)*(.134-.206*Math.cos(2*a)+.043*Math.sin(3*a));
  c.multiplyScalar(.978+.033*Math.cos(22*a))
 };
 tailoring(hat,[
  [.015,.34,.35,0,0x985227],[.006,.538,.51,0,0xb87935],[.002,.687,.646,0,straw],
  [.012,.697,.656,0,rim],[.043,.699,.66,0,lit],[.055,.687,.646,0,straw],
  [.061,.666,.63,0,0xe9a645],[.065,.623,.592,0,lit],[.069,.568,.543,0,straw],
  [.068,.472,.47,0,0xd38731],[.063,.417,.415,0,rim]
 ],48,bend);
 tailoring(hat,[
  [.056,.493,.473,0,rim],[.086,.492,.476,0,shirt],[.178,.463,.451,0,shirt],
  [.19,.462,.449,0,rim],[.199,.452,.44,0,straw],[.246,.431,.42,0,lit],
  [.305,.404,.395,0,straw],[.348,.369,.365,0,lit],[.36,.32,.324,0,straw],
  [.351,.255,.261,0,0xe69e43],[.327,.197,.192,0,straw],[.328,.002,.002,0,straw]
 ],40,(p,c,a)=>{p.y+=.017*Math.cos(2*a)*clamp((p.y-.2)*8,0,1);c.multiplyScalar(.96+.046*Math.cos(19*a))});
 for(const [r,y] of [[.67,.058],[.614,.067],[.553,.071],[.425,.258],[.405,.303]]){
  const w=.005;
  tailoring(hat,[[y-w,r,r*.95,0,rim],[y+w,r,r*.95,0,r> .5?0xe19836:0xcf8732]],40,r>.5?bend:null)
 }
 for(let i=0;i<32;i++){
  const a=i*tau/32;
  const bar=box(hat,0xffdd94,.489*Math.sin(a),.104,.479*Math.cos(a),.051,.009,.009);
  bar.rotation.y=a
 }
 const flower=group(hat,-.357,.168,-.304);flower.rotation.order='YXZ';flower.rotation.y=.882;flower.rotation.z=.19;
 for(const s of [-1,1])oval(flower,0x598338,s*.105,.065,-.036,.086,.186,.034,8).rotation.z=-s*.86;
 for(let j=0;j<8;j++)oval(flower,white,Math.cos(j*pi/4)*.083,Math.sin(j*pi/4)*.083,-.061,.147,.075,.047,8).rotation.z=j*pi/4;
 oval(flower,0xffb323,0,0,-.096,.131,.13,.064)
}
// Use a separate, very small mesh for changing brows and smile. No face
// geometry is uploaded or rebuilt while walking or talking.
function expressionRig(lines){
 bake(lines,false,figurePaint);
 const mesh=lines.children[0],g=mesh.geometry,p=g.attributes.position;
 g.morphTargetsRelative=true;
 g.morphAttributes.position=['delight','intent','curious'].map((name,n)=>{
  const offsets=[];
  for(let k=0;k<p.count;k++){
   const x=p.getX(k),y=p.getY(k),edge=clamp(Math.abs(x)*11,0,1);
   let dx=0,dy=0,dz=0;
   if(y>0){
    dy=[.021+.008*Math.sign(x),-.015+.17*(Math.abs(x)-.149),x<0?.037:.008][n];
    dz=-.22*dy
   }else{
    dx=x*[.23,-.37,-.29][n];
    dy=[.031*edge-.008,-.026*edge+.009,-.016*edge][n];
    dz=.42*dy-.18*Math.abs(dx)+.006
   }
   offsets.push(dx,dy,dz)
  }
  const attr=new T.Float32BufferAttribute(offsets,3);attr.name=name;return attr
 });
 mesh.updateMorphTargets();
 return mesh.morphTargetInfluences
}
function farmer(look){
 const root=group(scene),body=group(root,0,.675,0),chest=group(body),head=group(body,0,.941,.014);
 const gran=look.npc&&look.name==='Grandma';
 const skin=skins[look.skin],hair=gran?0xddd8cf:hairColors[look.hair],shirt=clothColors[look.shirt],npc=!!look.npc;
 const name=look.name,workshop=name==='Gus',shop=gran||name==='Rosie'||name==='Hazel'||workshop;
 const jeans=npc?[0x655179,0x245a64,0x644238,0x425481,0x534457][look.shirt]:trouserColors[look.denim]??trouserColors[0];
 const cut=!npc&&Number.isInteger(look.cut)&&cuts[look.cut]?look.cut:0;
 const print=npc?null:look.print;
 const longSleeve=cut===1||cut===4||cut===6;
 const boot=!npc&&bootColors[look.shoes]||bootColors[0],leather=boot===bootColors[0]?0xa6582f:clothTone(boot,1.48),brass=0xf6b74c,stitch=0xffdda0;
 const tone=clothTone;
 const darkHair=tone(hair,.56),glint=tone(hair,1.39),fold=tone(jeans,.66);
 const scarf=npc?look.hat:neckColors[look.scarf]??neckColors[0];
 const bib=shop?workshop?0x915134:0xffe4b8:jeans;
 const hem=tone(bib,.65);
 const salt=(look.shirt*3+look.hair*7+look.skin*5)*.23;
 // Shaped overalls, cotton shirt, turned collar and bandanna.
 tailoring(chest,[
  [-.116,.12,.106,0,fold],[-.073,.234,.17,0,fold],[.027,.262,.195,0,jeans],
  [.16,.238,.174,0,jeans],[.17,.226,.17,0,tone(shirt,.65)],
  [.263,.223,.178,.005,shirt],[.436,.258,.188,.006,shirt],
  [.53,.266,.167,0,shirt],[.592,.158,.122,0,shirt],[.61,.085,.08,0,fold]
 ]);
 tube(chest,tone(skin,.78),0,.638,.012,.117,.125,.18,14);
 const over=group(chest);
 if(cut)sewCoat(chest,cut,shirt,scarf,brass);
 else{
 textiles.piece(softBox(over,bib,0,.261,.172,shop?.43:.364,.323,.074,.03),'bib',bib);
 if(shop)softBox(over,bib,0,.074,.157,.47,.29,.104,.04);
 for(const s of [-1,1]){
  const strap=[[s*.141,.384,.196],[s*.177,.53,.128],[s*.177,.558,.016],[s*.168,.534,-.125],[s*.106,.154,-.17]];
  for(let j=1;j<strap.length;j++){
   const [x,y,z]=strap[j-1],[u,v,w]=strap[j],h=Math.hypot(u-x,v-y,w-z);
   const band=softBox(chest,j===4&&!npc?boot:bib,(x+u)/2,(y+v)/2,(z+w)/2,.078,h+.027,.041,.012);
   band.rotation.order='ZXY';band.rotation.x=Math.atan2(w-z,v-y);band.rotation.z=-Math.atan2(u-x,Math.hypot(v-y,w-z))
  }
  softBox(over,hem,s*.14,.389,.205,.074,.107,.018,.009);
  oval(over,brass,s*.14,.374,.222,.052,.052,.023,8);
  oval(over,0xffef9c,s*.144,.384,.235,.022,.018,.009,6);
 }
 softBox(over,shop?shirt:tone(bib,1.31),0,.252,.219,.209,.122,.036,.017);
 box(over,shop?tone(shirt,.68):fold,0,.298,.239,.207,.013,.012);
 for(let j=-3;j<4;j++)box(over,stitch,j*.027,.21,.239,.014,.006,.004);
 gem(over,brass,0,.263,.241,.038,.04,.012);
 }
 for(const s of [-1,1])softBox(chest,cream,.085*s,.531,.164,.138,.098,.055,.016,.49*s);
 oval(chest,scarf,0,.587,.014,.411,.097,.332,14);
 oval(chest,tone(scarf,1.22),-.035,.54,.184,.107,.089,.079,9);
 for(let s of [-1,1])oval(chest,scarf,-.04+s*.04,.497,.193,.075,.109,.041,8).rotation.z=s*.52;
 if(!npc){
  // Enamel pins sit proud of the flap. They bake into the same chest
  // mesh as the straps, so collecting five adds no per-frame draw calls.
  if(farm.rambles?.display!==false&&farm.rambles?.pins){
   const enamel=[0xcd5681,0x2188b3,0xf2a322,0x9855b2,0x439358];
   for(let i=0;i<5;i++)if(farm.rambles.pins[i]){
    const [x,y]=[[-.15,.36],[-.054,.38],[.054,.38],[.15,.36],[0,.158]][i];
    const z=i===4?-.385:-.411;
    oval(chest,brass,x,y,z,.095,.095,.022,10);
    oval(chest,enamel[i],x,y,z-.01,.077,.077,.018,10);
    gem(chest,0xfff6d8,x,y,z-.022,.045,.053,.01)
   }
  }
  if(Number.isInteger(look.storyCharm))storyParade.charm(chest,look.storyCharm);
  // Leather satchel with piped edges, rolled blanket and a brass latch.
  softBox(chest,0x54322a,0,.274,-.224,.461,.43,.195,.062);
  softBox(chest,0xc4753c,0,.258,-.272,.44,.387,.202,.055);
  textiles.piece(softBox(chest,0xa14d29,0,.352,-.364,.456,.175,.064,.031),'pack',0xa14d29);
  softBox(chest,0x713725,0,.289,-.399,.132,.116,.028,.013);
  for(let s of [-1,1]){
   softBox(chest,0x773c26,.145*s,.225,-.376,.044,.231,.028,.01);
   oval(chest,brass,.145*s,.176,-.398,.031,.031,.018,7);
   for(let i=1;i<=4;i++)box(chest,0xffc77b,s*(.051+.034*i),.3,-.398,.018,.009,.006);
   softBox(chest,leather,s*.217,.207,-.256,.078,.154,.142,.024)
  }
  softBox(chest,brass,0,.276,-.427,.087,.093,.031,.012);
  softBox(chest,0x94512d,0,.28,-.445,.058,.054,.011,.006);
  box(chest,stitch,0,.302,-.451,.011,.043,.009);
  rod(chest,scarf,[-.267,.489,-.266],[.267,.489,-.266],.076,14);
  for(let s of [-1,1]){
   rod(chest,tone(scarf,1.6),[s*.245,.489,-.266],[s*.269,.489,-.266],.077,12);
   rod(chest,boot,[s*.115,.489,-.266],[s*.157,.489,-.266],.081,14);
   oval(chest,brass,s*.135,.489,-.344,.027,.033,.015,6)
  }
 }else{
  const patch=group(over,.071,.251,.239);
  for(const s of [-1,1])oval(patch,0xffefa8,.019*s,.01,.008,.029,.052,.013,7).rotation.z=-s*.82;
  rod(patch,0xffefa8,[0,-.024,.009],[0,.015,.009],.005,4)
 }
 textiles.sew(chest,print);
 // Rounded cheeks narrow into a chin. Blush and the shadow below the
 // fringe are painted into the face so they stay soft from the side.
 const face=group(head),eyes=group(head,0,.034,0),lines=group(head),ties=[];
 head.scale.setScalar(workshop?.937:.894);
 const blush=new T.Color([0xfa7762,0xe65d4d,0xb13d2e,0xa7413c][look.skin]);
 tailoring(face,[
  [-.315,.008,.014,.104,skin],[-.297,.134,.169,.101,skin],[-.261,.224,.242,.079,skin],
  [-.209,.289,.302,.054,skin],[-.148,.339,.345,.032,skin],[-.084,.375,.367,.023,skin],
  [-.035,.386,.372,.019,skin],[.024,.388,.374,.018,skin],[.104,.386,.37,.017,skin],
  [.19,.381,.36,.014,skin],[.258,.365,.341,.014,skin],[.347,.296,.275,.014,skin],
  [.398,.161,.158,0,skin],[.423,.005,.005,0,skin]
 ],32,(p,c,a)=>{
  const x=Math.abs(p.x);
  if(p.z>0)c.lerp(blush,.56*Math.exp(-((x-.23)**2/.0055+(p.y+.057)**2/.0026)));
  const shade=clamp((p.y-.118)*3.1,0,.4)+clamp((-.138-p.y)*1.94,0,.36);
  c.multiplyScalar(1-shade)
 });
 const iris=[null,0x4798ce,0x48994c,0x9f6331,0x695097][look.iris]||[0x68412b,0x337167,0x493647,0x724738][look.hair];
 if(!npc&&look.fit===1)head.scale.set(1.06,1.04,1.06);
 if(!npc&&look.fit===2)head.scale.set(.91,.94,.91);
 if(!npc&&look.badge){
  const c=[0,0xfee776,0x94f0eb,0xff6d92][look.badge];
  for(let j=0;j<5;j++)oval(chest,c,.142+.034*Math.cos(j*tau/5),.368+.034*Math.sin(j*tau/5),.252,.049,.052,.021,6);
  oval(chest,white,.142,.368,.269,.04,.04,.02,7)
 }
 const line=0x291c26;
 for(const s of [-1,1]){
  oval(face,skin,s*.379,.012,.021,.118,.161,.121,12);
  oval(face,blush.getHex(),s*.399,.016,.065,.065,.093,.042,9);
  const eye=group(eyes,s*.149,0,.363);eye.rotation.y=.375*s;
  oval(eye,0xfff1dc,0,-.004,0,.135,.142,.042,14);
  oval(eye,line,-.005*s,.001,.012,.104,.137,.044,14);
  oval(eye,iris,-.005*s,-.009,.023,.093,.106,.034,12);
  oval(eye,0x1e1820,-.006*s,.006,.037,.069,.089,.021,12);
  oval(eye,0xfffef6,-.023,.028,.049,.033,.034,.012,8);
  oval(eye,0xffe9c7,.017,-.032,.039,.015,.015,.013,7);
  threadLine(eye,line,[[-.06*s,.029,.011],[-.034*s,.058,.015],[.008*s,.066,.019],[.049*s,.055,.011],[.069*s,.034,.006]],.009);
  if(look.style)rod(eye,line,[.045*s,.052,.014],[.079*s,.069,.01],.009,5,.003);
  threadLine(lines,darkHair,[[s*.093,.154,.376],[s*.133,.164,.359],[s*.171,.164,.338],[s*.212,.144,.314]],workshop?.018:.011);
  if(!workshop)for(const [x,y,r] of [[.214,-.056,.012],[.246,-.041,.01],[.236,-.076,.009]]){
   oval(face,tone(skin,.5),s*x,y,.021+.37*Math.sqrt(1-(x/.381)**2),r*2,r*2,r*2,7)
  }
 }
 const lip=look.skin>1?0x451e22:0x843728;
 oval(face,tone(skin,.93),0,-.038,.394,.083,.065,.069,14);
 oval(face,tone(skin,1.16),-.009,-.031,.42,.043,.027,.019,8);
 threadLine(lines,lip,[[-.084,-.103,.374],[-.054,-.122,.377],[-.014,-.13,.378],[.026,-.129,.378],[.065,-.115,.375],[.089,-.092,.373]],.011,7);
 if(workshop)for(let s of [-1,1])oval(face,hair,s*.058,-.085,.386,.14,.062,.047).rotation.z=-s*.251;
 if((!npc||gran)&&[1,2,3].includes(look.specs)){
  const frame=[0,0x543126,0x9e2450,0x135958][look.specs];
  for(const s of [-1,1]){
   const rim=group(face,s*.158,.005,.427);rim.rotation.y=s*.301;
   if(look.specs===3){
    const outline=[];
    for(let i=0;i<=16;i++){
     const t=tau*i/16,f=x=>Math.sign(x)*Math.pow(Math.abs(x),.59);
     outline.push([.118*f(Math.cos(t)),.094*f(Math.sin(t)),0])
    }
    threadLine(rim,frame,outline,.014,5)
   }else ring(rim,frame,0,0,0,.117,.013);
   oval(rim,brass,s*.109,.024,.006,.037,.032,.023,7);
   rod(face,frame,[s*.263,.031,.398],[s*.398,.052,.024],.014);
   threadLine(rim,0xffe6b1,[[-.071,.067,.002],[-.04,.089,.002],[-.025,.089,.002]],.005)
  }
  threadLine(face,frame,[[-.052,.024,.461],[0,.046,.463],[.052,.024,.461]],.013)
 }else if(name==='Hazel'||name==='Kit'){
  for(let s of [-1,1]){
   ring(face,0x4f3329,s*.15,.035,.403,.103,.012).rotation.y=.25*s;
   rod(face,0x4f3329,[s*.246,.039,.38],[s*.383,.051,.023],.011)
  }
  rod(face,brass,[-.046,.046,.426],[.046,.046,.426],.011)
 }
 // Swept locks, reflected light along the part, and a layered nape.
 const curly=look.style===2||name==='Finn'||name==='Bea';
 oval(face,darkHair,0,.131,-.083,.857,.797,.786,20);
 for(let s of [-1,1]){
  const lock=oval(face,hair,s*.344,.159,.192,.127,.298,.154,12);
  lock.rotation.z=-s*.163;
  oval(face,glint,s*.36,.175,.231,.038,.169,.051,8).rotation.z=-s*.171
 }
 for(let j=-3;j<=3;j++){
  const x=j*.104,z=.36-.017*j*j;
  const side=j>=2?-1:1;
  const fringeY=npc?(look.style?.267:.247):.305;
  const lock=oval(face,curly&&j%2?glint:hair,x,fringeY+(j===1?.018:0),z,curly?.173:.152,npc?.134:curly?.201:.232,.117,12);
  lock.rotation.z=side*(.621+j*.082);
  if(!curly)oval(face,glint,x-.025,fringeY,z+.054,.026,npc?.062:.133,.019,7).rotation.z=lock.rotation.z
 }
 for(let i=-4;i<=4;i++){
  const a=i*.346,dx=Math.sin(a),dz=-Math.cos(a);
  const lock=oval(face,i%2?hair:tone(hair,.81),dx*.344,.054+.054*Math.abs(dx),dz*.339-.078,.196,.42,.213,12);
  lock.rotation.order='YXZ';lock.rotation.y=-a;lock.rotation.z=.235;
  if(!npc&&!curly&&look.style!==5){
   const cord=group(face,dx*.344,.054+.054*Math.abs(dx),dz*.339-.078);
   cord.rotation.copy(lock.rotation);cord.rotation.order='YXZ';
   threadLine(cord,tone(hair,1.56),[[.021,.145,-.072],[.044,.064,-.096],[.042,-.022,-.098],[.024,-.121,-.084],[-.005,-.189,-.051]],.006,4)
  }
  const line=oval(face,glint,dx*.438,.091+.052*Math.abs(dx),dz*.434-.078,.036,.197,.045,8);
  line.rotation.order='YXZ';line.rotation.y=-a;line.rotation.z=.244;
  if(curly)for(let j=0;j<3;j++){
   const t=a+.137*(j%2)+.052*Math.sin(3*i+j),w=.217+.023*Math.cos(i*2+j);
   const height=.132-.119*j+.045*Math.abs(dx)+.028*Math.sin(2.3*i+j);
   oval(face,tone(hair,.877+.156*Math.sin(i*5+j)),Math.sin(t)*(.404-j*.01),height,-Math.cos(t)*.396-.059,w,.211,w,10)
  }
 }
 if(look.style===1){
  for(let s of [-1,1]){
   const plait=group(npc?face:head,s*.347,-.034,-.127);plait.rotation.z=s*.144;
   for(let j=0;j<5;j++){
    const k=j%2?1:-1;
    oval(plait,j%2?hair:tone(hair,.85),k*.024,-.084*j,0,.195-.014*j,.19-.009*j,.18-.009*j,10).rotation.z=k*.54
   }
   oval(plait,scarf,0,-.411,0,.129,.083,.123);
   oval(plait,hair,0,-.49,.008,.125,.149,.13);
   if(!npc){
    for(const k of [-1,1])oval(plait,scarf,k*.071,-.413,-.044,.103,.067,.072,7).rotation.z=k*.47;
    oval(plait,brass,0,-.414,-.064,.047,.051,.036,7);
    ties.push({lock:bake(plait,false,figurePaint),side:s})
   }
  }
 }
 if(!npc&&look.style===3){
  // The fall curves out behind the satchel and follows the head joint.
  const fall=group(head,0,.068,-.469);fall.rotation.x=.25;
  oval(fall,scarf,0,0,-.04,.244,.251,.223,12);
  for(let j=-3;j<=3;j++){
   const lock=group(fall,.039*j,-.042,-.145+.009*j*j);lock.rotation.z=.088*j;
   oval(lock,tone(hair,1.1-.09*Math.abs(j)),0,-.147,0,.119,.503-.023*Math.abs(j),.178,10);
   oval(lock,glint,0,-.126,-.087,.021,.22,.017,7)
  }
  ties.push({lock:bake(fall,false,figurePaint),side:0})
 }else if(!npc&&look.style===4){
  for(const s of [-1,1]){
   const bun=group(face,.357*s,.045,-.293);
   oval(bun,scarf,0,0,0,.263,.29,.266,10);
   for(let i=0;i<7;i++){
    const a=tau*i/7;
    oval(bun,i%2?hair:tone(hair,1.24),s*.065+Math.sin(a)*.094,.095*Math.cos(a),-.108,
     .149,.195,.226,9).rotation.z=a
   }
   oval(bun,hair,s*.066,.009,-.156,.218,.211,.19,10)
  }
 }
 if(!npc&&look.style===5){
  for(let i=0;i<=14;i++){
   const t=(i-7)*.28,x=.391*Math.sin(t),z=-.39*Math.cos(t)-.044;
   const lock=oval(face,i%3?hair:glint,x,-.054,z,.184,.589+.076*Math.cos(t),.179);
   lock.rotation.z=x*.33;lock.rotation.x=-z*.25
  }
  for(const s of [-1,1])for(const j of [0,1])
   softBox(face,j?brass:scarf,.41*s,.089-.056*j,.205,.103,.039,.113,.016).rotation.z=.24*s
 }
 const hat=group(face,0,.347,-.012);
 if(gran){
  const bun=group(face,.03,.427,-.224);
  oval(bun,hair,0,.038,0,.643,.557,.546,18);
  for(let j=0;j<10;j++){
   const a=tau*j/10;
   oval(bun,j%2?0xc8c3bd:0xf4eedf,Math.sin(a)*.231,.056,Math.cos(a)*.161,.163,.496,.229).rotation.z=-.096
  }
  ring(bun,scarf,0,-.095,0,.303,.035).rotation.x=pi/2;
  for(let j=0;j<6;j++)oval(face,cream,-.313+.084*Math.sin(j*pi/3),.297+.084*Math.cos(j*pi/3),.261,.093,.093,.074);
  oval(face,brass,-.313,.297,.292,.109,.107,.062);
  for(const s of [-1,1]){
   oval(face,0xf0e3d5,s*.35,.015,.206,.081,.243,.095).rotation.z=s*.16;
   oval(face,0xffce52,s*.39,-.093,.144,.062,.096,.064)
  }
 }else if(npc){
  const cap=look.hat;
  if(look.style){
   oval(face,hair,0,.457,-.119,.495,.415,.477,16);
   oval(face,cap,0,.359,-.016,.944,.184,.988,20);
   const bow=group(face,-.216,.43,.389);bow.rotation.y=-.46;bow.rotation.z=.28;
   for(let s of [-1,1]){
    oval(bow,cap,s*.097,0,0,.194,.162,.096,12).rotation.z=s*.35;
    oval(bow,tone(cap,.58),s*.085,-.011,.037,.094,.048,.024,8).rotation.z=s*.29
   }
   oval(bow,brass,0,.001,.041,.099)
  }else{
   oval(face,cap,0,.393,-.036,.961,.431,.984,22);
   oval(face,tone(cap,.78),0,.284,.325,.928,.077,.602,18).rotation.x=.064;
   oval(face,cap,0,.303,.328,.927,.067,.592,16).rotation.x=.064;
   oval(face,cap,0,.611,-.041,.109,.067,.111);
   oval(face,cream,0,.437,.449,.157,.128,.04);
   for(const s of [-1,1])oval(face,scarf,s*.023,.437,.473,.043,.073,.017,7).rotation.z=-s*.75
  }
 }else if(look.cap===1){
  oval(hat,shirt,0,.061,-.044,.975,.53,1.023,22);
  oval(hat,tone(shirt,.7),0,-.069,.339,.96,.073,.716,18).rotation.x=.12;
  oval(hat,cream,0,.055,.459,.159,.164,.048);
  oval(hat,cream,0,.326,-.053,.105,.074,.111)
 }else if(look.cap===2){
  oval(hat,shirt,0,.137,-.065,.97,.642,1.049,20);
  oval(hat,tone(shirt,.75),0,.003,-.052,1.03,.233,1.124,20);
  for(let i=0;i<14;i++)oval(hat,shirt,.493*Math.sin(i*.449),.011,-.052+.535*Math.cos(i*.449),.048,.161,.046);
  oval(hat,cream,0,.498,-.079,.239,.242,.243)
 }else if(look.cap===3){
  // Oilskin trail hat, pinched crown and rolled sides.
  const hide=0x975c39;
  tailoring(hat,[[-.032,.41,.42,0,0x512b26],[-.04,.656,.626,0,0x804427],
   [-.02,.663,.633,0,0xb87b44],[.004,.649,.612,0,hide],[.015,.46,.45,0,hide],
   [.031,.476,.47,0,0x402727],[.127,.456,.451,0,scarf],[.146,.451,.448,0,0x613327],
   [.224,.421,.42,0,hide],[.377,.331,.364,0,0xc38654],[.319,.171,.214,0,hide],[.305,.001,.001,0,hide]
  ],40,(v,c,a)=>{v.y+=Math.max(0,Math.abs(v.x)-.48)**2*3.85;if(v.y>.19)v.y-=.047*Math.cos(2*a)});
  for(let j=-2;j<=2;j++)gem(hat,brass,.46*Math.sin(j*.39),.08,.464*Math.cos(j*.39),.044,.061,.032)
 }else if(look.cap===4){
  const wool=group(hat,0,.035,-.054);wool.rotation.z=.146;
  tailoring(wool,[[-.102,.392,.399,0,tone(shirt,.51)],[-.091,.482,.503,0,scarf],
   [-.023,.494,.512,0,scarf],[.002,.553,.56,0,tone(shirt,.73)],[.09,.582,.564,0,shirt],
   [.192,.52,.501,0,shirt],[.287,.33,.319,0,tone(shirt,1.14)],[.316,.001,.001,0,shirt]
  ],36,(v,c,a)=>{v.x-=.07*Math.max(v.y*4,0);c.multiplyScalar(.96+.05*Math.cos(8*a))});
  tube(wool,scarf,-.073,.337,0,.036,.021,.074,9)
 }else if(look.cap===5){
  // A loop of daisies with a leafy stem tucked into the hair.
  ring(hat,0x41683d,0,-.029,-.052,.412,.028).rotation.x=pi/2;
  for(let j=0;j<16;j++){
   const a=tau*j/16,bloom=group(hat,.426*Math.sin(a),-.041+.016*Math.cos(a*5),.433*Math.cos(a)-.052);
   bloom.rotation.order='YXZ';bloom.rotation.y=a;bloom.rotation.x=-.31;
   for(let k=0;k<6;k++){
    const b=k*pi/3;
    gem(bloom,j%3?cream:shirt,.049*Math.sin(b),.049*Math.cos(b),.022,.047,.082,.046).rotation.z=-b
   }
   oval(bloom,0xffaf20,0,0,.043,.073,.073,.054,7);
   gem(bloom,0x609341,.079,-.048,0,.053,.136,.038).rotation.z=-.81
  }
 }else if(look.cap===6){
  // Eight enamel animal tracks around a fluted, gold-edged leaf crown.
  const gold=0xffc445,jade=0x106b58,band=group(hat,0,.035,-.052);
  tube(band,jade,0,0,0,.492,.469,.162,32);
  for(const y of [-.071,.067])ring(band,gold,0,y,0,y>0?.492:.471,.021).rotation.x=pi/2;
  for(let j=0;j<8;j++){
   const t=tau*j/8,leaf=group(band,.476*Math.sin(t),.048,.476*Math.cos(t));
   leaf.rotation.y=t;
   gem(leaf,gold,0,.092,0,.323,.384,.13);
   gem(leaf,j%2?0x088267:0x164f61,0,.091,.025,.26,.317,.119);
   oval(leaf,j%2?cream:gold,0,.075,.089,.113,.082,.025,8);
   for(const x of [-1,0,1])oval(leaf,cream,.051*x,x?.129:.148,.079,.033,.042,.028,7);
   oval(leaf,[0xe7493d,0x80cce9,0xef9fec,0x6fce88][j%4],0,.271,0,.079)
  }
 }else strawHat(hat,shirt);
 // A tiny rosette is baked into the player's hat. Guests have their own headwear.
 const sash=look.hostRibbon;
 if(!npc&&Number.isInteger(sash)&&sash>=0&&sash<4&&farm.waters?.hostRibbons?.[sash]){
  const color=[0xd73f74,0x18866c,0xd05c1a,0x346cd4][sash],badge=group(hat,.266,look.cap===5?.042:look.cap===1?.115:.191,look.cap===4?.46:look.cap===2?.431:.395);
  badge.rotation.y=.57;badge.rotation.x=-.22;
  for(const s of [-1,1])box(badge,color,s*.068,-.106,.012,.072,.169,.03,s*.4);
  for(let j=0;j<10;j++){
   const a=tau*j/10;
   oval(badge,color,.09*Math.sin(a),.09*Math.cos(a),.034,.091,.119,.056,8).rotation.z=-a
  }
  oval(badge,0xffcc4c,0,0,.077,.177,.177,.074,12);
  oval(badge,cream,0,0,.111,.106,.106,.035,10)
 }
 bake(face,false,figurePaint);bake(eyes,false,figurePaint);
 const expression=expressionRig(lines);
 const legs=[],arms=[];
 for(let s of [-1,1]){
  const l=group(body,s*.136,-.013,0),a=group(body,s*.265,.486,.004);
  const thigh=group(l);
  tailoring(thigh,[[-.348,.099,.102,0,fold],[-.305,.122,.119,.01,jeans],
   [-.273,.127,.133,.009,jeans],[-.157,.122,.129,0,jeans],[-.042,.136,.148,0,jeans],
   [.027,.12,.123,0,fold]],12);
  rod(thigh,tone(jeans,1.32),[s*.134,-.057,0],[s*.121,-.27,0],.009,5);
  oval(thigh,jeans,0,-.293,0,.241,.219,.245);
  bake(thigh,false,figurePaint);
  const foot=group(l,0,-.299,0);
  tailoring(foot,[[-.313,.118,.126,0,boot],[-.21,.111,.116,0,boot],
   [-.117,.127,.131,0,leather],[-.101,.139,.142,0,boot],
   [-.053,.14,.144,0,leather],[-.045,.111,.115,0,boot],[-.013,.122,.125,0,jeans],[.021,.117,.127,0,jeans]],12);
  oval(foot,boot,0,-.251,.045,.25,.192,.366,14);
  oval(foot,leather,0,-.25,.15,.242,.149,.225,14);
  for(let i=0;i<2;i++)box(foot,0xf9cc7c,0,-.143-i*.028,.129+i*.013,.132,.014,.019);
  oval(foot,0x40272b,0,-.318,.057,.263,.082,.414,14);
  softBox(foot,0x45272a,0,-.339,-.042,.197,.051,.158,.022);
  if(!npc){
   // A welt around each toe, rivets at the pull straps and stitched cuffs.
   threadLine(foot,stitch,[[-.109,-.274,.181],[-.079,-.282,.238],[0,-.286,.265],[.079,-.282,.238],[.109,-.274,.181]],.006,4);
   box(foot,boot,s*.126,-.111,-.042,.024,.127,.061);
   oval(foot,brass,s*.138,-.11,-.04,.021,.041,.038,6);
   for(let j=0;j<5;j++){
    const t=j*.57-1.14;
    oval(a,stitch,.048*s+.106*Math.sin(t),-.21,.106*Math.cos(t),.023,.012,.017,6)
   }
  }
  bake(foot,false,figurePaint);
  textiles.piece(oval(a,shirt,s*.023,-.091,0,.237,.319,.255,14),'sleeve',shirt);
  rod(a,tone(shirt,.78),[s*.043,-.152,0],[s*.048,-.208,0],.112,12,.1);
  rod(a,longSleeve?shirt:cream,[s*.045,-.186,0],[s*.048,-.239,0],.111,12,.105);
  textiles.sew(a,print);
  const elbow=group(a,s*.047,-.228,0);
  rod(elbow,skin,[0,.011,0],[s*.039,-.193,.024],.082,12,.063);
  oval(elbow,skin,s*.043,-.246,.042,.159,.204,.177,12);
  oval(elbow,skin,-s*.006,-.226,.107,.089,.112,.081);
  if(longSleeve){
   textiles.piece(rod(elbow,shirt,[0,.025,0],[s*.043,-.181,.022],.111,14,.084),'sleeve',shirt);
   rod(elbow,scarf,[s*.033,-.124,.018],[s*.043,-.187,.024],.094,14,.085);
   rod(elbow,stitch,[s*.037,-.147,.021],[s*.04,-.155,.022],.093,14,.092)
   if(cut===6)oval(elbow,brass,s*.126,-.161,.029,.023,.043,.043,7)
  }else if(s===-1){
   rod(elbow,boot,[s*.03,-.14,.016],[s*.039,-.184,.021],.077,9,.075);
   oval(elbow,brass,s*.108,-.157,.027,.027,.069,.068)
  }
  textiles.sew(elbow,print);
  legs.push({l,foot,s});arms.push({a,elbow,s})
 }
 const grip=group(arms[1].elbow,.043,-.244,.049),can=group(grip,0,-.15,.035);
 if(!look.npc||look.visitor){
  const teal=0x2daaba;
  tube(can,teal,0,-.138,0,.177,.19,.307);
  tube(can,0x176077,0,.021,0,.161,.16,.011,20);
  for(let y of [.022,-.247])ring(can,0xffbf41,0,y,0,y>0?.17:.19,.017).rotation.x=pi/2;
  ring(can,teal,0,.005,-.035,.168,.028).rotation.y=pi/2;
  rod(can,teal,[0,-.229,.132],[0,.012,.435],.062,10,.037);
  rod(can,0xffca52,[0,.012,.429],[0,.056,.51],.054,12,.105);
  for(let s of [-1,1]){
   oval(can,cream,.181*s,-.119,0,.021,.132,.132);
   oval(can,0xffb522,.191*s,-.119,0,.018,.081,.081)
  }
  bake(can,false,figurePaint)
 }
 const surface=look.npc&&!look.visitor?null:tube(can,0x75effa,0,.029,0,.15,.15,.005,16);
 const heroTool=look.npc?null:group(root);
 if(heroTool)heroTool.visible=false;
 grip.visible=false;
 let phase=0,pace=0,run=0,turn=0,previousYaw,lag=0,velocity=0,glance=0;
 return {root,body,head,can,arms,legs,expression,leftHand:arms[0].elbow,animate(dt,t,speed,running,pose={}){
  const {kneel=0,dip=0,pour=0,hold=0,air=0,land=0,reach=0,pat=0,wave=0,throwing=0,pick=0,fill=0}=pose;
  const ease=1-Math.exp(-dt*17);
  pace=mix(pace,clamp(speed/2.28,0,1),ease);
  run=mix(run,running?1:0,ease);
  const yawStep=root.rotation.y-(previousYaw??root.rotation.y);
  previousYaw=root.rotation.y;
  const bend=quietMotion.matches||!speed||pose.riding||pose.seated?0:clamp(Math.atan2(Math.sin(yawStep),Math.cos(yawStep))/Math.max(.05,dt*6),-1,1);
  turn=mix(turn,bend,1-Math.exp(-dt*9));
  phase+=dt*Math.min(14.4,3*speed);
  const stride=pace*(1-air),swing=Math.sin(phase)*stride,squat=kneel+land*.63;
  const lean=.08*stride+.12*run*stride+.58*kneel+.33*dip+.19*pour+.28*land+.14*air+.12*reach;
  const bounce=Math.sin(phase)**2*(.054+.045*run)*stride;
  body.position.set(.027*swing,.675+bounce+.008*Math.sin(3.15*t+salt)-.237*squat-.148*dip,.084*dip);
  body.rotation.set(lean,.114*swing-.13*pour-.13*pat+.22*throwing,.06*swing-.076*dip-.08*pat-.119*turn*stride);
  head.rotation.x=.02*Math.sin(t*2.1+salt)-lean*.56+.29*kneel+.17*pour+.104*wave*Math.sin(8*t);
  head.rotation.y=.207*turn*stride-.117*swing+.1*Math.sin(1.42*t)*(1-pace)-.1*hold;
  const still=quietMotion.matches||pose.portrait;
  const blink=still?0:clamp(1-Math.abs((t+1.26+salt)%4.17-2.1)*10,0,1);
  eyes.scale.y=1-.96*blink;
  head.rotation.z=.026*Math.sin(1.53*t+salt)*(1-pace)+.041*wave;
  face.rotation.x=.018*swing;
  eyes.rotation.x=face.rotation.x;
  const joy=Math.max(wave,pat,pose.cheer||0,pick*.42);
  const intent=Math.max(hold,kneel,pose.tool?1:0)*(1-joy);
  const curious=(pose.interest||0)*(1-joy)*(1-intent);
  const relax=still?1:1-Math.exp(-dt*9);
  expression[0]=mix(expression[0],joy,relax);
  expression[1]=mix(expression[1],intent,relax);
  expression[2]=mix(expression[2],curious,relax);
  lines.rotation.x=face.rotation.x;
  const easeLook=still?0:(pose.gaze||0)+.081*Math.sin(1.7*t+salt)*curious;
  glance=mix(glance,easeLook,relax);
  eyes.rotation.y=glance*.17;head.rotation.y+=glance;
  eyes.scale.y*=1-.18*expression[0]-.11*expression[1];
  head.rotation.z+=.098*expression[2]-.06*expression[0];
  head.rotation.x-=.097*expression[0];
  chest.rotation.y=-.053*swing;
  chest.rotation.z=-.034*swing;
  chest.scale.y=1+(still?0:.014*Math.sin(2.8*t+salt))*(1-pace);
  if(ties.length){
   const goal=still?0:.22*stride+.113*swing+.146*air-.125*land+.03*Math.sin(t*2.73);
   const h=Math.min(.052,dt);
   if(still)velocity=lag=0;
   else{velocity+=(goal-lag)*86*h;velocity*=Math.exp(-h*8);lag=clamp(lag+velocity*h,-.17,.4)}
   for(const {lock,side} of ties){
    lock.rotation.x=(side?0:.25)+lag*(side?.55:1);
    lock.rotation.z=side*.144-.23*turn+.084*swing+.17*side*lag
   }
  }
  for(let i=0;i<2;i++){
   const {l,foot,s}=legs[i],{a,elbow}=arms[i];
   const trail=Math.max(0,s*Math.cos(phase))*stride;
   l.rotation.z=foot.rotation.z=0;
   l.rotation.x=s*swing*(.56+.26*run)-.18*trail-.83*squat-.16*dip-lean-air*(.67+.38*s);
   foot.rotation.x=trail*(.74+.43*run)-.135*Math.max(0,-s*Math.cos(phase))*stride+1.63*squat+.36*dip+air*(1-.26*s);
   a.rotation.set(-s*swing*(.5+.18*run)-.079+air*.24-lean*.48,0,s*(.094+.055*stride+.89*air+.017*Math.sin(3.15*t+salt)));
   elbow.rotation.set(-.12-.45*run*stride-.19*stride-.33*air,0,0);
   if(i===0){
    a.rotation.x-=reach*1.11+kneel*.61+pour*.47;
    a.rotation.z+=.42*kneel+.31*pour;
    elbow.rotation.x-=.27*reach+.74*pick+.48*pour
   }else{
    a.rotation.x-=.64*kneel+.32*pat*Math.cos(t*13)+1.74*throwing;
    elbow.rotation.x-=.84*pick+.52*throwing;
    a.rotation.z+=wave*(1.87+.24*Math.sin(11*t));
    elbow.rotation.z+=wave*(.76+.29*Math.sin(11*t));
    if(hold){
     a.rotation.x=mix(a.rotation.x,-.56-lean*.665-.34*pour,hold);
     a.rotation.z=mix(a.rotation.z,.145+.13*pour,hold);
     elbow.rotation.x=mix(elbow.rotation.x,-.31+.16*dip-.22*pour,hold)
    }
   }
  }
  if(pose.carry){
   const f=pose.carry;
   for(const {a,elbow,s} of arms){
    a.rotation.x=mix(a.rotation.x,-.64,f);a.rotation.z=mix(a.rotation.z,-.04*s,f);
    elbow.rotation.x=mix(elbow.rotation.x,-1.13,f)
   }
   head.rotation.x+=.098*f
  }
  if(pose.helm){
   body.rotation.x=.095;head.rotation.y*=.37;
   for(const {a,elbow,s} of arms){
    a.rotation.set(-.97,0,-s*.153);elbow.rotation.set(-.77,0,-s*.11)
   }
  }
  if(pose.seated){
   body.position.set(0,.488,0);body.rotation.set(.046,0,0);
   for(const {l,foot} of legs){
    l.rotation.set(-1.405,0,0);foot.rotation.set(1.43,0,0)
   }
   for(const {a,elbow,s} of arms){
    if(wave&&s===1)continue;
    a.rotation.set(-.32,0,s*.097);elbow.rotation.set(-.91,0,-s*.06)
   }
  }
  if(pose.riding){
   body.position.set(0,pose.saddleY,-.084);body.rotation.set(pose.saddleLean,0,0);
   head.rotation.x=-pose.saddleLean*.65;head.rotation.y*=.26;
   for(let i=0;i<2;i++){
    const {l,foot,s}=legs[i],{a,elbow}=arms[i];
    l.rotation.set(-.79,0,s*1.13);foot.rotation.set(.94,0,-s*.91);
    a.rotation.set(-.84,0,s*.06);elbow.rotation.set(-.49,0,-s*.28)
   }
  }
  if(pose.swim!=null){
   const stroke=pose.swim*5;
   body.rotation.set(.54,.16*Math.sin(stroke),0);
   head.rotation.x=-.46;
   for(let i=0;i<2;i++){
    const {l,foot,s}=legs[i],{a,elbow}=arms[i];
    const sweep=s*Math.sin(stroke);
    a.rotation.set(-1.28+.65*sweep,0,s*(1.04+.6*Math.cos(stroke)));
    elbow.rotation.set(-.54-.33*sweep,0,0);
    l.rotation.set(.67+.34*sweep,0,s*.15);foot.rotation.set(.36-.21*sweep,0,0)
   }
  }
  if(pose.paddle!=null){
   const beat=pose.paddle;
   body.rotation.y=.25*beat;
   for(const {a,elbow,s} of arms){
    a.rotation.set(-1+s*.4*beat,0,s*.27);elbow.rotation.set(-.46,0,-.32*s)
   }
  }
  if(pose.pedal!=null){
   body.position.set(0,1.055,-.164);body.rotation.set(.269,0,-.083*turn);head.rotation.x=-.218;
   for(let i=0;i<2;i++){
    const {l,foot,s}=legs[i],{a,elbow}=arms[i],angle=pose.pedal+i*pi;
    l.rotation.set(-.56+.515*Math.cos(angle),0,s*.196);foot.rotation.set(.46-.284*Math.cos(angle),0,-s*.15);
    a.rotation.set(-.924,0,s*.134);elbow.rotation.set(-.426,0,0)
   }
  }
  if(heroTool)gatherPose(pose,heroTool,arms,body);
  grip.visible=hold>.01;
  if(grip.visible){
   grip.scale.setScalar(Math.min(1,hold*1.38));
   grip.rotation.x=1.12*pour-.45*dip-lean-arms[1].a.rotation.x-arms[1].elbow.rotation.x;
   grip.rotation.z=-.14+.15*pour+.29*dip;
   surface.scale.x=surface.scale.z=.15*Math.max(.01,fill)
  }
 }}
}
function puppy(){
 const root=group(scene),p=group(root),gold=0xe49138,ear=0x9d4921;
 const core=group(p);
 oval(core,gold,0,.387,-.014,.5,.505,.862,14);
 for(let s of [-1,1]){
  oval(core,0xce682c,s*.136,.473,-.196,.213,.286,.389,11).rotation.x=.28;
  for(let i=0;i<3;i++)gem(core,i%2?0xffdb91:0xfdcc75,s*(.069+i*.051),.352,.413-.055*i,.094,.203,.082).rotation.z=s*.29
 }
 oval(core,0xffe0a6,0,.374,.207,.436,.417,.502);
 oval(core,0xf9b951,0,.487,-.018,.482,.337,.624,12);
 tube(core,0xe14332,0,.557,.264,.212,.229,.128);oval(core,0xffc935,0,.516,.487,.117);bake(core,false,coatPaint);
 const h=group(p,0,.767,.343),ears=[];oval(h,0xf6a142,0,0,0,.638,.573,.621,18);
 oval(h,0xffde9d,0,.043,.265,.13,.291,.116,12);
 for(let s of [-1,1]){
  const flap=group(h,s*.248,.147,-.009);
  oval(flap,ear,0,-.185,0,.182,.474,.296,14);
  oval(flap,0xae5521,.011*s,-.264,-.071,.199,.317,.222);
  oval(flap,0xc9672b,.057*s,-.117,.033,.069,.228,.121);
  ears.push([bake(flap,false,coatPaint),s]);
  oval(h,0xffd988,s*.146,.113,.237,.104,.044,.045).rotation.z=-s*.29;
  oval(h,0x35232a,s*.138,.026,.276,.084,.103,.062,12);
  oval(h,white,s*.138-.012,.047,.303,.028);
  oval(h,cream,s*.072,-.097,.32,.224,.172,.192,12)
 }
 oval(h,0x4a2825,0,-.154,.347,.218,.103,.087);
 for(const side of [-1,1]){
  for(let j=0;j<3;j++){
   const tuft=gem(h,j%2?0xffdc97:0xf09c4a,side*(.197+.032*j),-.087+.036*j,.207-.025*j,.087,.161,.104);
   tuft.rotation.z=side*(.81+j*.066)
  }
  oval(h,0x965326,side*.138,.008,.303,.055,.031,.014,7);
  oval(h,0xffe9ac,side*.145,.011,.311,.014,.012,.008,6)
 }
 oval(h,0x291c22,0,-.043,.414,.132,.092,.081);
 oval(h,0x99766e,-.019,-.027,.448,.046,.023,.014);
 oval(h,0xf26a6e,0,-.19,.393,.104,.108,.072);
 for(let s of [-1,1])for(let n of [0,1,2])oval(h,0x9e6239,s*(.071+n*.026),-.099-(n%2)*.023,.414-.001*n*n*3,.016,.016,.015,6);
 bake(h,false,coatPaint);
 const tail=group(p,0,.414,-.318);rod(tail,gold,[0,0,0],[0,.28,-.234],.059,8,.086);oval(tail,cream,0,.305,-.255,.155,.187,.151);bake(tail,false,coatPaint);
 const paws=[];
 for(let x of [-1,1])for(let z of [-1,1]){
  const a=group(p,x*.144,.356,z*.235);
  oval(a,gold,0,-.01,-.014,.199,.334,.216);
  rod(a,gold,[0,-.052,-.014],[0,-.241,.014],.084,8,.064);
  oval(a,0xffe1a3,0,-.261,.011,.168,.172,.209,10);
  for(let i=-1;i<2;i++)oval(a,cream,i*.045,-.304,.069,.063,.076,.108,7);
  paws.push([bake(a,false,coatPaint),x*z])
 }
 const dress=fetchTrail.accessory(p);
 let stride=0,blend=0,last=0;
 return {root,dress,animate(t,speed,joy){
  dress();
  const dt=clamp(t-last,0,.09);last=t;
  blend=mix(blend,Math.min(1,speed/2.12),1-Math.exp(-dt*13));
  stride=(stride+dt*speed*4.38)%tau;
  const idle=quietMotion.matches?0:1-blend;
  const sniff=idle*Math.max(0,Math.sin(.79*t-.38))**9*(joy?0:1);
  core.scale.y=1+idle*.018*Math.cos(t*3.44);
  tail.rotation.y=quietMotion.matches?0:Math.sin(t*(joy?13:8.7))*(joy?1.12:.46+.21*blend);
  tail.rotation.x=sniff*-.46;
  h.position.y=.767-.269*sniff+.043*sniff*Math.sin(t*12)+.022*blend*Math.cos(stride*2);
  h.position.z=.343+.066*sniff;
  h.rotation.z=Math.sin(t*2.4)*.059+(joy?.245:0);h.rotation.x=sniff*.61+idle*Math.sin(t*3.4)*.058;
  h.rotation.y=.21*Math.sin(1.36*t)*(1-blend);
  for(const [flap,s] of ears){
   flap.rotation.z=s*(.215+blend*.23*Math.max(0,Math.sin(stride*2))+(joy?.27:0));
   flap.rotation.x=.25*blend*Math.cos(stride*2)+.27*idle*Math.max(0,Math.sin(t*2.29+s*3.85))**14
  }
  for(const [a,s] of paws){
   const swing=Math.sin(stride)*s*blend;
   a.rotation.x=swing*.68;
   a.position.y=.356-.055*swing*swing+.074*blend*Math.max(0,s*Math.cos(stride))
  }
  p.position.y=blend*.032*Math.sin(stride)**2+(joy?Math.abs(Math.sin(10*t))*.29:0)
 }}
}
function livestock(parent=scene,inside=false,meadow=false){
 const both=group(parent),cow=group(both),milk=0xfffcdd,spots=0x473437;
 const body=group(cow);
 pasture.flank(body,milk,spots,1,1.16,1.12,1.99,true);
 const legs=[];
 for(let s of [-1,1])for(let j of [-1,1]){
  const leg=group(cow,s*.328,.75,j*.527);
  pasture.shin(leg,milk,spots,1.16,.75,j);
  legs.push([bake(leg,false,coatPaint),s*j])
 }
 tube(body,0x268779,0,1.205,.664,.419,.388,.142);
 tube(body,0xf4b72b,0,1.045,1.05,.077,.139,.19);
 oval(body,0x984418,0,.938,1.052,.075);
 bake(body,false,coatPaint);
 const tail=group(cow,0,1.236,-.908);
 rod(tail,milk,[0,0,0],[0,-.495,-.229],.045);oval(tail,spots,0,-.557,-.224,.16,.28,.15);
 bake(tail,false,coatPaint);
 const h=group(cow,0,1.378,.887);
 oval(h,milk,0,.038,0,1.031,.971,.992,14);
 oval(h,spots,.216,.119,.384,.443,.476,.19);
 for(let s of [-1,1]){
  oval(h,spots,s*.523,.288,0,.416,.196,.219).rotation.z=.39*s;
  tube(h,cream,s*.289,.507,0,.016,.117,.337);
  oval(h,0x2f2932,s*.202,.117,.456,.103,.136,.084,12);
  oval(h,0x392225,s*.206,.125,.475,.076,.099,.056);
  oval(h,0x825141,s*.217,.236,.409,.118,.036,.036).rotation.z=-s*.275;
  oval(h,white,s*.202-.014,.142,.492,.034);oval(h,0xfaa097,s*.526,.287,.063,.254,.09,.085).rotation.z=.39*s
 }
 for(let i=-1;i<=1;i++)oval(h,i===0?0xffe7b4:milk,i*.117,.421,.261,.186,.275,.207,10).rotation.z=.36;
 oval(h,0xf39d88,0,-.147,.423,.843,.442,.464,18);
 threadLine(h,0x9f4842,[[-.115,-.239,.624],[0,-.269,.621],[.115,-.239,.624]],.012);
 for(let s of [-1,1])oval(h,0x944838,.18*s,-.114,.627,.093,.078,.061).rotation.z=s*.34;
 pasture.muzzle(h,0xb85756,.609);
 bake(h,false,coatPaint);pasture.ears(h,.424);
 const hen=group(both),plumes=group(hen),neck=group(hen,0,.444,.146);
 oval(plumes,white,0,.355,0,.575,.569,.711);
 for(let j=-1;j<=1;j++)oval(plumes,j?cream:0xffdea1,j*.108,.54,-.317,.139,.44,.19).rotation.x=-.48;
 const wings=[];
 for(let s of [-1,1]){
  const wing=group(hen,s*.222,.524,0);
  oval(wing,cream,s*.043,-.144,0,.176,.313,.455).rotation.x=-.32;
  for(let i=-1;i<2;i++)oval(wing,i?white:0xffdb9f,s*.091,-.164,-.05+i*.109,.097,.218,.126,8).rotation.x=.49;
  wings.push([bake(wing,false,coatPaint),s]);
  rod(plumes,honey,[s*.103,0,0],[s*.103,.248,0],.03);
  oval(plumes,0xff9426,s*.103,.055,.06,.135,.072,.22);
  for(let k=-1;k<=1;k++)rod(plumes,0xf5911d,[s*.103,.036,.058],[s*.103+.064*k,.025,.19-.026*k*k],.024,5,.015);
  for(let k=0;k<3;k++)oval(plumes,k%2?0xffd170:0xe89451,s*(.08+.039*k),.497-.072*k,.297-k*.014,.089,.141,.078,7).rotation.z=s*.48
 }
 bake(plumes,false,coatPaint);
 oval(neck,white,0,.226,.115,.411,.445,.42);
 for(let j=-1;j<=1;j++)oval(neck,0xe44632,0,.463,.094+j*.084,.123,.186-j*j*.07,.123);
 oval(neck,0xe44632,0,.117,.295,.096,.154,.096);
 tube(neck,0xff9d17,0,.201,.363,.01,.094,.16,6).rotation.x=pi/2;
 for(let j of [-1,1]){
  oval(neck,ink,j*.122,.249,.277,.073);
  oval(neck,white,j*.122,.26,.308,.024)
 }
 bake(neck,false,coatPaint);hen.scale.setScalar(1.18);
 const flock=woollyFriend(both,inside,meadow);
 if(meadow)return {cow:{root:cow,h,tail,legs},hen:{root:hen,neck,wings},sheep:flock};
 const cx=inside?-5.12:.761,cz=inside?-3.83:-1.111,hx=inside?5.19:-2.124,hz=inside?-3.21:-.905;
 const cowShadow=contact(both,cx,cz,2.58,2.74),henShadow=contact(both,hx,hz,1.27,1.22);
 const c=spot('cow',cx,inside?-.45:1.56,1.74,2.029);
 const b=spot('hen',hx,inside?-.45:1.56,1.74,1.18);
 c.anchor=cow.position;b.anchor=hen.position;
 c.livestock=b.livestock=true;
 const nest=group(parent,inside?6.53:-2.895,inside?.043:.068,inside?-2.38:-.194);
 for(let i=0;i<17;i++){
  let a=i*tau/17;
  const straw=box(nest,i%2?0xf6b63e:0xffdb79,.333*Math.sin(a),.098,.33*Math.cos(a),.26,.153,.141);
  straw.rotation.y=a;straw.rotation.z=.24*Math.cos(a*3)
 }
 oval(nest,0x9c5c2b,0,.081,0,.76,.15,.76);bake(nest,false);
 const eggs=group(nest);
 for(let i=0;i<3;i++)oval(eggs,white,.137*Math.sin(i*tau/3),.218,.137*Math.cos(i*tau/3),.189,.264,.195);
 bake(eggs,false);
 function tick(t){
  const sleepy=farm.minutes>=1140,dining=farm.feed===farm.day;
  both.visible=chapter()>=4&&(inside||!sleepy);
  cow.visible=cowShadow.visible=flock.root.visible=flock.shade.visible=chapter()>=5;
  c.away=flock.s.away=!both.visible||!cow.visible;b.away=!both.visible;
  flock.tick(t,sleepy);
  eggs.visible=both.visible&&dining&&farm.pals.hen.collected!==farm.day;
  if(!both.visible)return;
  const small=inside?.41:1,calm=sleepy?.08:1,pace=t*.355;
  const stroll=small*calm*Math.sin(pace);
  cow.scale.y=cow.scale.x*(sleepy?.72+.021*Math.sin(2*t):1);
  hen.scale.y=hen.scale.x*(sleepy?.78+.028*Math.sin(2*t+.9):1);
  const approach=dining?.22:0;
  cow.position.set(cx+stroll*.521,.018*Math.abs(Math.sin(t*3))*calm,cz+.162*Math.cos(pace*2)+approach);
  cow.rotation.y=inside?.33+.21*stroll:-.534+.382*Math.cos(pace);
  cowShadow.position.x=cow.position.x;cowShadow.position.z=cow.position.z;
  for(const [leg,s] of legs)leg.rotation.x=Math.sin(t*3)*s*.213*calm*Math.abs(Math.cos(pace));
  tail.rotation.z=pasture.swish(t)*calm;pasture.flick(h,t,0);
  h.rotation.y=Math.sin(.72*t)*.314*calm;h.rotation.x=sleepy?.76:.084+.539*Math.max(0,Math.sin(t*.91));
  h.position.y=sleepy?1.09:1.347-.184*Math.max(0,Math.sin(t*.91));
  const flap=Math.max(0,Math.cos(t*.797))**9*calm;
  for(const [wing,s] of wings)wing.rotation.z=s*(.261+flap*(.71+.31*Math.sin(t*19)));
  hen.position.set(hx+small*calm*.613*Math.sin(t*.711),calm*.061*Math.abs(Math.sin(t*5)),hz+.432*calm*Math.cos(t*.654));
  hen.rotation.y=(inside?-.51:.45)+calm*.94*Math.cos(t*.711);
  neck.rotation.x=sleepy?.54:1.479*Math.max(0,Math.sin(t*3.57))**3;
  henShadow.position.x=hen.position.x;henShadow.position.z=hen.position.z;
  if(inside){
   barnBuddies.greet('cow',cow,h,t,0);
   barnBuddies.greet('hen',hen,neck,t,1);
   barnBuddies.greet('sheep',flock.root,flock.face,t,2)
  }
 }
 tick(0);return tick
}
