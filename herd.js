'use strict';
Object.assign(art,{
 pig:'<path fill="#f89087" d="M5 16 2 3Q9 3 13 8H19Q26 3 30 3L27 16Z"/><rect fill="#ffb4ac" x="4" y="6" width="24" height="23" rx="10"/><path d="M10 15v1m12-1v1" stroke-width="3.2"/><ellipse fill="#f57c82" cx="16" cy="22" rx="8" ry="5.6"/><path d="M13 21v2m6-2v2"/>',
 duck:'<path fill="#fff8d4" d="M2 14q6 5 11 1C6-4 32-2 26 17Q34 29 16 29 1 29 2 14"/><path fill="#f9a434" d="M22 12h9q-1 6-9 5Z"/><path fill="#ffde82" d="M6 19q6 0 10-1c9 2-2 12-10 1Z"/><circle cx="19" cy="10" r="1.1" fill="#423129"/>',
 goat:'<path fill="#cc8344" d="M9 10 6 1l8 8h5l7-8-2 10Q35 7 29 17l-6-2H9l-6 2Q-3 7 9 10Z"/><path fill="#fff8d9" d="M7 13q2-9 9-6 9-2 9 7l-4 10-5 7-6-7Z"/><path stroke-width="3" d="M11 14v1m10-1v1"/><ellipse cx="16" cy="21" rx="6.8" ry="4.5" fill="#d89077"/><path d="M14 21h.2m4 0h.2"/>',
 jersey:art.cow.replaceAll('#fff9df','#e3a665').replaceAll('#54403a','#8e4c28').replaceAll('#ffaba0','#b8745b'),
 truffle:'<path fill="#79513b" d="M5 23Q0 19 5 11L14 5q11-2 14 8 4 11-7 14-11 4-16-4Z"/><path stroke="#c59467" d="m8 15 4-3m6 0 3-2m-6 10 2-2m4 4 2-3"/>'
});
const herdArt=(()=>{
 // Each breed shares its geometry across the barn, shop and pastures.
 const templates=new Map(),portraits=new Map();
 // Hens balance over the toes with the broad end of each primary feather
 // directed back. Keep the neck, folded wings, hocks and tail independent.
 function chicken(sun){
  const root=group(null),body=group(root),head=group(root,0,.581,.222);
  const back=sun?0xed971e:0xb65429,breast=sun?0xffdc62:0xf2b469;
  const hackle=sun?0xffef9a:0xffd18a,tip=sun?0xc66d19:0x3f3732;
  const red=0xd82426,comb=0xf3342b,leg=0xe49322;
  oval(body,back,0,.497,-.036,.684,.627,.904,15).rotation.x=-.16;
  oval(body,breast,0,.486,.139,.623,.596,.616,13);
  oval(body,hackle,0,.626,.218,.475,.488,.435,12);
  for(const s of [-1,1]){
   oval(body,back,s*.135,.329,-.026,.224,.281,.271,9);
   for(let n=0;n<5;n++){
    const u=(n-2)*.51;
    oval(body,n%2?0xe58a37:hackle,s*(.144+.066*Math.cos(u)),.634-.03*n,.245+.157*Math.sin(u),.079,.227,.121,7).rotation.z=-s*.26
   }
  }
  // Short pointed upper and lower mandibles, red earlobes and paired wattles.
  oval(head,hackle,0,.096,.026,.323,.422,.321,13).rotation.x=.23;
  oval(head,breast,0,.277,.111,.418,.432,.406,15);
  oval(head,hackle,0,.237,.133,.366,.311,.393,12);
  for(const s of [-1,1]){
   oval(head,red,s*.174,.262,.167,.073,.146,.164,9);
   oval(head,0xffddae,s*.18,.201,.119,.056,.066,.067,8);
   oval(head,0xca2323,s*.043,.111,.286,.074,.166,.083,9).rotation.x=.24;
   oval(head,0x7e371d,s*.135,.314,.247,.102,.103,.068,10);
   oval(head,0xf7aa32,s*.145,.315,.256,.094,.092,.072,10);
   oval(head,0x221b1b,s*.155,.314,.269,.071,.076,.053,10);
   oval(head,white,s*.159,.332,.294,.023,.024,.016,7)
  }
  const bill=tube(head,0xffb319,0,.263,.372,.005,.093,.209,7);
  bill.rotation.x=pi*.5+.183;bill.scale.z*=.74;
  const lower=tube(head,0xe28418,0,.217,.363,.006,.071,.184,7);
  lower.rotation.x=pi*.5-.032;lower.scale.z*=.47;
  for(const s of [-1,1])oval(head,0x954212,s*.049,.297,.333,.015,.013,.035,6).rotation.x=.4;
  oval(head,red,0,.45,.101,.12,.173,.382,10).rotation.x=-.13;
  for(let i=0;i<5;i++){
   const r=i-2;
   oval(head,comb,0,.483+.019*r,.123+.07*r,.081,.205-.022*r*r,.105,9).rotation.x=-.43+.088*i
  }
  for(const s of [-1,1]){
   const wing=group(root,s*.28,.609,-.017);
   oval(wing,back,s*.011,-.075,-.084,.189,.37,.663,12).rotation.x=-.24;
   for(let j=0;j<5;j++){
    const shade=sun?[0xffd93d,0xffb328]:[0x6b352b,0x8b4026];
    oval(wing,shade[j%2],s*.056,-.164+.038*j,-.281+.055*j,.075,.145,.438,8).rotation.x=-.26
   }
   for(let j=0;j<5;j++){
    const z=-.202+j*.086;
    oval(wing,j%2?0xe68a32:breast,s*(.082-.38*z*z),-.074+.021*j,z,.067,.205,.145,8).rotation.x=.56
   }
   const foot=group(root,s*.128,.289,0);
   rod(foot,leg,[0,0,0],[0,-.103,-.052],.036,7,.027);
   rod(foot,leg,[0,-.103,-.052],[0,-.258,.027],.029,7,.022);
   for(const j of [-1,0,1]){
    const z=.223-.052*Math.abs(j);
    rod(foot,leg,[0,-.258,.027],[j*.085,-.276,z],.022,6,.012);
    rod(foot,cream,[j*.085,-.276,z],[j*.092,-.284,z+.027],.013,5,.002)
   }
   rod(foot,leg,[0,-.258,.027],[0,-.279,-.071],.017,5,.008)
  }
  const tail=group(root,0,.572,-.34);
  for(let j=-3;j<=3;j++){
   const feather=oval(tail,j%2?tip:sun?0xf88a19:0x31514d,j*.048,.16-.012*j*j,-.145,.123,.528-.017*j*j,.141,9);
   feather.rotation.x=-.692-.046*j*j;feather.rotation.z=-.164*j
  }
  for(const part of root.children)if(part!==head)bake(part,false,coatPaint);
  pasture.face(head,.15,.314,0);
  return root
 }
 function model(type,rare=''){
  if(type==='hen')return chicken(rare==='hen');
  const highland=rare==='cow',prism=rare==='sheep';
  const rainbow=[0xff797b,0xfeb565,0xffe36d,0x91d177,0x58b6de,0x8685e1,0xe690ce];
  const root=group(null),body=group(root),head=group(root),feet=[];
  const pig=type==='pig',goat=type==='goat',duck=type==='duck',bird=duck;
  const wool=type==='sheep',cow=type==='cow'||type==='jersey',jersey=type==='jersey';
  const coat=highland?0xb85325:prism?0xffded2:pig?0xff9d95:goat?0xd29357:jersey?0xd89049:wool?0xffedcb:0xfff9df;
  const trim=highland?0x833a21:prism?0x63516c:pig?0xb35353:jersey?0x813824:goat?0x66351e:0x433136;
  const nose=pig?0xf16876:jersey?0xbf7460:0xf99e8c;
  const height=cow?1.04:bird?.42:pig?.593:.81;
  if(duck){
   oval(body,coat,0,.389,0,.665,.62,.946,14);
   for(let j=-1;j<=1;j++)oval(body,cream,j*.118,.526,-.365,.194,.437,.24).rotation.x=-.88;
   for(const s of [-1,1])for(let k=0;k<3;k++)
    oval(body,k===0?0x694128:0x965d3c,s*(.086+.046*k),.528-k*.074,.301-k*.012,.118,.189,.102,7).rotation.z=s*.53;
   head.position.set(0,.56,.234);
   oval(head,coat,0,.147,.057,.307,.563,.318);
   oval(head,0x317669,0,.364,.147,.53,.534,.524);
   oval(head,0xd96b1c,0,.239,.411,.317,.109,.363);
   oval(head,0xffb231,0,.272,.414,.346,.102,.373);
   tube(head,cream,0,.151,.107,.201,.182,.055,14);
   for(const s of [-1,1]){
    oval(head,0xb65526,s*.061,.316,.468,.022,.013,.033,6);
    oval(head,ink,s*.138,.396,.351,.079,.091,.07);
    oval(head,white,s*.138,.413,.384,.027);
    const wing=group(root,s*.282,.556,0);
    oval(wing,0xc69e77,s*.019,-.158,-.045,.188,.382,.603).rotation.x=-.432;
    for(let n=0;n<4;n++){
     const shade=[0x174f62,0x24799a,cream,0x965437];
     oval(wing,shade[n],s*(.071+n*.009),-.223+n*.022,-.263+n*.109,.082,.194,.298,6).rotation.x=-.61
    }
    bake(wing,false,coatPaint);
    const foot=group(root,s*.122,.24,0);
    tube(foot,0xe68a18,0,-.108,0,.042,.036,.217,7);
    oval(foot,0xffac29,0,-.19,.07,.185,.084,.26,7);
    for(let j=-1;j<=1;j++)rod(foot,0xe28423,[0,-.202,.077],[j*.084,-.213,.221-.03*Math.abs(j)],.018,4,.011);
    bake(foot,false,coatPaint)
   }
  }else{
   const w=cow?1.16:goat?.834:1.055,d=cow?1.96:pig?1.48:1.41;
   if(wool)oval(body,coat,0,height,0,w,1.09,d,14);
   else pasture.flank(body,coat,goat?cream:trim,height,w,cow?1.09:pig?.923:.86,d,!pig&&!highland);
   if(pig)for(const s of [-1,1])for(let k=0;k<3;k++)
    oval(body,0xe97876,s*(.447-.013*k),.658+.079*k,-.324+.058*k,.14,.103,.119,7)
   if(wool)for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    const a=tau*(i+j*.35)/8;
    oval(body,prism?rainbow[(i+2*j)%7]:coat,Math.sin(a)*.373,height+Math.cos(a)*.376,(j-1)*.411,.453,.464,.405,8)
   }
   if(cow||goat){
    if(highland){
     for(const s of [-1,1])for(let j=-4;j<=4;j++){
      const x=s*(.465-.009*j*j),z=j*.179;
      oval(body,j%2?0xcc6c37:0xac4d25,x,1+.055*Math.cos(3*j),z,.289,.922+.139*Math.cos(j),.344).rotation.x=.104*Math.cos(j);
      gem(body,0xc45f29,x,.638,z,.225,.534,.239,1)
     }
    }
    tube(body,jersey?0xa03f36:0x117564,0,height+.174,d*.345,.395,.353,.128);
    tube(body,0xffb827,0,height-.017,d*.513,.076,.134,.18);
    tube(body,0x9e5329,0,height-.105,d*.513,.135,.14,.031,10);
    oval(body,0xe09533,0,height-.14,d*.513,.079,.092,.079,6);
    for(let s of [-1,1]){
     oval(body,highland?0xc05a2a:goat?trim:jersey?0xf1b67d:0x604336,s*w*.409,height+.156,-s*d*.242,.176,.30,.31,7)
    }
   }
   for(let a of [-1,1])for(let b of [-1,1]){
    const y=height*.741;
    const foot=group(root,a*w*.268,y,b*d*.264);feet.push(foot);
    pasture.shin(foot,wool?trim:coat,trim,w,y,b);
    bake(foot,false,coatPaint)
   }
   head.position.set(0,height+(cow?.345:goat?.371:pig?.105:.239),d*.441);
   const size=cow?1:pig?.914:.788;
   head.scale.setScalar(size);
   oval(head,wool?trim:goat?cream:coat,0,.012,0,1,.991,.933,14);
   if(highland){
    for(const s of [-1,1]){
     rod(head,cream,[s*.344,.326,0],[s*.7,.433,.038],.104,9,.071);
     rod(head,cream,[s*.7,.433,.038],[s*.887,.678,.098],.072,9,.013);
     oval(head,cream,s*.701,.431,.038,.144)
    }
    for(let j=-4;j<=4;j++){
     const tip=oval(head,j%2?0xca6126:0xe27d36,j*.093,.389,.343-.008*j*j,.184,.495-.022*Math.abs(j),.197);
     tip.rotation.z=-j*.127+.131
    }
    oval(head,0xe39147,-.04,.323,.418,.186,.554,.157).rotation.z=-.31
   }else if(cow||goat)oval(head,trim,.225,.156,.349,.4,.41,.188);
   for(let s of [-1,1]){
    const ear=oval(head,wool||goat||cow?trim:coat,s*.474,pig?.328:.233,.018,pig?.292:.423,pig?.435:.199,.212);ear.rotation.z=s*(pig?-.363:.32);
    oval(head,nose,s*.485,pig?.34:.243,.091,pig?.161:.243,pig?.271:.104,.095).rotation.z=ear.rotation.z;
    if(!highland&&(goat||cow))rod(head,goat?0x99765c:cream,[s*.249,.358,0],[s*.323,goat?.905:.687,goat?-.236:0],.128,8,.022);
    oval(head,ink,s*.219,.095,.428,.116,.146,.082,9);
    oval(head,0x834934,s*.219,.087,.453,.093,.118,.061,8);
    oval(head,0x291d24,s*.219,.093,.467,.072,.089,.041,8);
    oval(head,white,s*.219-.012,.123,.486,.035,.035,.017,6);
    oval(head,white,s*.219+.018,.077,.487,.016,.016,.012,6);
    oval(head,wool?0x28171d:trim,s*.219,.199,.409,.111,.027,.028,6).rotation.z=-s*.26;
    if(pig)oval(head,0xf17d73,s*.305,-.034,.371,.12,.051,.042,7)
    if(wool)oval(head,prism?rainbow[s<0?0:4]:coat,s*.174,.336,.191,.36,.36,.36)
   }
   if(wool){
    oval(head,prism?rainbow[2]:coat,0,.409,.185,.352);
    for(let j=-2;j<=2;j++)oval(head,prism?rainbow[j+2]:j%2?0xfff5dd:coat,j*.119,.383-.014*j*j,.329-.019*j*j,.182,.163,.206,8)
   }
   if(!highland&&(cow||goat))for(let j=-1;j<=1;j++){
    oval(head,j===0?cream:coat,j*.09,.408,.252,.155,.241,.165,7).rotation.z=.41
   }
   if(goat)tube(head,cream,0,-.536,.292,.152,.024,.353,8);
   oval(head,pig?0xff838c:goat?0xc37861:nose,0,-.148,.431,cow?.844:pig?.632:.494,pig?.459:.351,.355);
   for(const s of [-1,1]){
    oval(head,pig?0x952d43:trim,s*(cow?.191:.128),-.141,.602,pig?.096:.082,pig?.162:.088,.066,8).rotation.z=s*.19;
    if(!pig)oval(head,0xffc8ab,s*.089,-.082,.587,.057,.018,.014,6)
   }
   if(cow)pasture.muzzle(head,0xce705c,.581);
   const smile=pig?-.242:-.214;
   threadLine(head,pig?0x9c3d4a:0x7c3f3c,[[-.103,smile,.59],[0,smile-.031,.581],[.103,smile,.59]],.011,5);
  }
  const tail=group(root,0,height+.075,bird?-.328:cow?-.918:-.665);
  if(pig)ring(tail,nose,0,.064,-.093,.131,.037).rotation.x=-.39;
  else if(cow){rod(tail,coat,[0,0,0],[0,-.498,-.221],.051);oval(tail,trim,0,-.549,-.225,.145,.251,.161)}
  else oval(tail,coat,0,.052,0,.248,.293,.253);
  bake(body,false,wool?fleecePaint:coatPaint);bake(tail,false,coatPaint);
  if(bird)bake(head,false,coatPaint);
  else pasture.face(head,.219,.095);
  return root
 }
 function make(type,parent,id,preview=''){
  const rare=id?familyAlbum.rare(id):preview,key=type+':'+rare;
  if(!templates.has(key))templates.set(key,model(type,rare));
  const root=templates.get(key).clone();parent.add(root);
  const [body,head,...parts]=root.children,tail=parts.pop(),bird=type==='hen'||type==='duck';
  const feet=bird?[parts[1],parts[3]]:parts,wings=bird?[parts[0],parts[2]]:[];
  if(id){
   const p=farm.pals[id];
   if(!bird&&ranch.waiting(id))body.scale.x=1.17;
   if(p.coat){const col=[0,0x955533,0x332d39,0xf5bc43][p.coat];
    for(const s of [-1,1])oval(body,col,s*(bird?.258:.418),bird?.423:.861,-.132,bird?.13:.264,bird?.18:.411,bird?.18:.466);
    oval(head,col,0,bird?.17:.334,bird?.163:.243,.21,.16,.231)
   }
  }
  if(id){
   familyAlbum.markings(id,body,head,bird);
   breedShow.decorate(id,head)
  }
  let offset=0;for(const c of String(id||type))offset=(offset*31+c.charCodeAt(0))%443;
  return {root,head,body,feet,wings,tail,bird,type,neck:head.position.y,offset:offset*.071}
 }
 function size(id){return (['hen','duck'].includes(ranch.breed(id))?1.33:1.05)*(ranch.adult(id)?1:.49+.105*(farm.day-farm.pals[id].born))}
 function animate(rig,t,phase=0,pace=0,nibble=0){
  const {feet,wings,head,tail,bird,neck}=rig;
  feet.forEach((part,i)=>pasture.step(part,phase,pace,i===0||i===3?1:-1,bird));
  const pulse=quietMotion.matches?0:t+rig.offset;
  if(rig.type!=='duck')pasture.flick(head,t,rig.offset);
  wings.forEach((wing,i)=>wing.rotation.z=(i?1:-1)*(.165+pace*(.298+Math.sin(t*8)*.243)));
  head.rotation.x=(bird?1.33:.762)*nibble;
  head.position.y=neck-nibble*neck*(bird?.198:.285);
  const breath=quietMotion.matches?0:Math.sin(t*2.54+neck*7);
  rig.body.scale.y=1+.008*breath;
  head.position.y+=breath*(bird?.007:.011)*(1.-nibble);
  head.rotation.z=.055*breath*(1.-nibble);
  head.rotation.y=.148*Math.sin(1.53*pulse)+.209*Math.sin(.83*pulse)*(1-pace)*(1-nibble);
  if(!quietMotion.matches){
   head.position.y+=nibble*.021*Math.sin(pulse*7)+pace*.022*Math.cos(phase*2);
   if(bird)head.rotation.z+=.16*Math.sin(pulse*2.1)*Math.max(0,Math.cos(pulse*1.74))**4
  }
  if(rig.type==='hen'){
   // A short dip, a quick second peck, then an alert pause.
   const moving=quietMotion.matches?0:pace;
   const dip=nibble*(.67+.33*Math.cos(10.2*pulse));
   head.rotation.x=.038+1.74*dip;
   head.position.y=neck-.101*dip+.025*moving*Math.sin(phase*2);
   head.position.z=.222+.052*moving*Math.sin(phase*2-.64)+.029*dip;
   const shake=Math.max(0,Math.sin(pulse*.87))**27;
   wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.079+.19*moving+shake*(.43+.36*Math.cos(pulse*22))));
   tail.rotation.x=.096*Math.sin(2.7*pulse)-.283*dip;
   tail.rotation.z=.09*Math.sin(pulse*3.5)
  }else tail.rotation.z=pasture.swish(pulse)
 }
 function preview(type){
  const pic=document.createElement('canvas');pic.width=720;pic.height=322;pic.className='herdPortrait';
  const ctx=pic.getContext('2d');
  if(portraits.has(type)){ctx.drawImage(portraits.get(type),0,0);content.append(pic);return}
  const display=new T.Scene(),lens=new T.PerspectiveCamera(30,720/322,.05,44);
  display.background=new T.Color(0xafe5f4);
  const sun=new T.DirectionalLight(0xffefc5,2.54);sun.position.set(-4,6,4);
  display.add(sun,new T.HemisphereLight(0xffffff,0xffdda4,2.21));
  const rig=make(type,display),big=type==='cow'||type==='jersey';
  rig.root.scale.setScalar(big?1:type==='hen'?1.73:rig.bird?1.62:type==='pig'?1.38:1.19);
  rig.root.rotation.y=-.81;rig.head.rotation.y=.44;
  contact(display,0,0,3.54,2.4);
  box(display,0x99c862,0,-.08,0,24,.16,14);
  for(let i=-3;i<=3;i++){
   oval(display,0x76ae77,i*2,.242,-5.6,6,3.8,4.7);
   box(display,0xab6b40,i*2,.589,-3.14,.182,1.19,.154);
   box(display,cream,i*2,1.21,-3.14,.228,.126,.186);
   for(const y of [.487,.938])box(display,0xe8b270,i*2,y,-3.17,2.09,.125,.105)
  }
  for(let i=0;i<42;i++){
   const x=1.49+i%6*.46,z=-1.8+Math.cos(i*8)*2.73;
   oval(display,i%3?0xffcf48:cream,(i%2?-1:1)*x,.128,z,.109);
   tube(display,0x599849,(i%2?-1:1)*x,.067,z,.031,.035,.13,6)
  }
  lens.position.set(0,2.038,5.29);lens.lookAt(0,1.006,0);
  const w=canvas.width,h=canvas.height,s=Math.min(w/pic.width,h/pic.height),r=renderer.getPixelRatio();
  renderer.setViewport(0,0,s*pic.width/r,s*pic.height/r);
  const previous=surface.contactMap.value;surface.contactMap.value=null;
  try{
   renderer.render(display,lens);
   ctx.drawImage(canvas,0,h-s*pic.height,s*pic.width,s*pic.height,0,0,pic.width,pic.height);
   portraits.set(type,pic)
  }finally{surface.contactMap.value=previous;renderer.setViewport(0,0,innerWidth,innerHeight);renderer.render(scene,camera)}
  content.append(pic)
 }
 // The rear wall and two flanks of each stall leave the original friend in front.
 const rigs=new Map(),bays=['cow','sheep','hen'];
 // The existing rail signs share a target with their small care badges.
 function signs(root){
  const badges=bays.map((_,j)=>{
   const x=(j-1)*5.2+.93,ask=group(root,x,.75,-1.09),done=group(root,x,.75,-1.09);
   for(const b of [ask,done])b.rotation.x=-.48;
   box(ask,0xffc13a,0,0,0,.63,.69,.09);
   box(ask,0x572c18,0,.1,.06,.115,.29,.06);
   box(ask,0x572c18,0,-.17,.06,.115,.109,.06);
   box(done,0x116851,0,0,0,.63,.69,.09);
   box(done,0xfff7d4,-.129,-.064,.06,.243,.103,.06,-.79);
   box(done,0xfff7d4,.071,.019,.06,.443,.106,.06,.92);
   return [bake(ask,false),bake(done,false)]
  });
  return pens=>badges.forEach(([ask,done],i)=>{
   if(chapter()===4||!pens[bays[i]].length){ask.visible=done.visible=false;return}
   done.visible=pens[bays[i]].every(farmlife.settled);ask.visible=!done.visible
  })
 }
 function tapStall(x,y){
  let best=null,distance=Infinity;
  for(const [id,rig] of rigs){
   const p=rig.root.position,h=rig.root.scale.x*(rig.bird?.56:.95);
   const top=project(p.x,p.y+h,p.z),foot=project(p.x,p.y,p.z);
   const d=Math.hypot(x-top.x,y-top.y);
   if(top.visible&&d<Math.max(22,Math.abs(top.y-foot.y)*1.29)&&d<distance){
    best=id;distance=d
   }
  }
  for(const [i,pen] of bays.entries()){
   const cx=(i-1)*5.2,p=project(cx,.7,-1.1),q=project(cx+.94,.75,-1.09);
   const dx=Math.max(p.x-x,0,x-q.x),dy=y-p.y;
   if((p.visible||q.visible)&&dx<Math.max(24,(q.x-p.x)*.69)&&dy>=-Math.max(13,(q.x-p.x)*.47)&&dy<Math.max(35,(q.x-p.x)*.54)&&Math.hypot(dx,dy)<distance){
    if(!ranch.pens()[pen].length)ranch.visit();
    else if(chapter()<6)travel(places.find(s=>s.kind===pen),true);else farmlife.rounds(pen);
    return true
   }
  }
  if(!best)return false;
  const gate=places.find(s=>s.kind===ranch.yard(best));
  travel({...gate,resident:best},true);return true
 }
 function stalls(root){
  const live=group(root),showSigns=signs(root);
  let previous='',pens;
  function refresh(){
   live.clear();rigs.clear();
   pens=ranch.pens();
   for(const [i,pen] of bays.entries()){
    const slots=[[-1.54,-4.99],[1.54,-4.99],[-1.54,-2.71],[1.54,-2.71]];
    if(!ranch.owns(pen))slots.unshift([0,-3.71]);
    for(const [j,id] of pens[pen].filter(k=>k!==pen).entries()){
     const rig=make(ranch.breed(id),live,id),[x,z]=slots[j],s=size(id)*.816;
     const px=(i-1)*5.18+x;
     rig.root.position.set(px,.056,z);
     rig.stance=x<0?.286:-.286;rig.root.scale.setScalar(s);
     contact(live,px,z,2.1*s,1.84*s,.062);rigs.set(id,rig)
    }
   }
  }
  return t=>{
   const stamp=farm.day+':'+ranch.ids().join(',');
   if(stamp!==previous){refresh();previous=stamp}
   showSigns(pens);
   let i=0;
   for(const [id,rig] of rigs){
    rig.root.rotation.y=rig.stance;
    const phase=t+i++*1.16;
    const nap=farm.minutes>=1140;
    rig.root.scale.y=rig.root.scale.x*(nap?.71+.023*Math.sin(phase*1.9):1);
    const m=steward.nature(id),excited=!nap&&farm.pals[id].treat===farm.day;
    animate(rig,nap?phase*.09:phase*(m==='Playful'?1.6:m==='Gentle'?.72:1),0,0,nap?.85:excited?.57:.215+.188*Math.sin(phase*.876));
    if(!nap&&dist(pos,rig.root.position)<2.8)rig.head.rotation.y+=m==='Shy'?-.44:m==='Curious'?.45:0;
    barnBuddies.greet(id,rig.root,rig.head,t,i)
   }
  }
 }
 // Render a transparent portrait once per species for the SVG chore board.
 const sprites=new Map();
 function sprite(type){
  if(sprites.has(type))return sprites.get(type);
  const pixels=384,stage=new T.Scene(),eye=new T.PerspectiveCamera(30,1,.05,30);
  const rig=make(type,stage);
  rig.root.rotation.y=.78;rig.head.rotation.y=-.53;
  rig.root.scale.setScalar(rig.bird?1.62:type==='goat'?1.09:.962);
  const key=new T.DirectionalLight(0xfff4dd,2.26);key.position.set(-3,6,5);
  stage.add(key,new T.HemisphereLight(0xfffafa,0xffdda6,2.14));
  eye.position.set(0,1.84,4.73);eye.lookAt(0,1.024,0);
  const target=new T.WebGLRenderTarget(pixels,pixels,{colorSpace:T.SRGBColorSpace});
  const prev=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),contact=surface.contactMap.value;
  const bytes=new Uint8Array(4*pixels*pixels);
  try{
   surface.contactMap.value=null;renderer.setRenderTarget(target);renderer.setClearAlpha(0);
   renderer.render(stage,eye);
   renderer.readRenderTargetPixels(target,0,0,pixels,pixels,bytes)
  }finally{
   renderer.setRenderTarget(prev);renderer.setClearAlpha(alpha);surface.contactMap.value=contact;target.dispose()
  }
  const pic=document.createElement('canvas');pic.width=pic.height=pixels;
  const ctx=pic.getContext('2d'),image=ctx.createImageData(pixels,pixels);
  for(let y=0;y<pixels;y++){
   const from=(pixels-y-1)*pixels*4;
   image.data.set(bytes.subarray(from,from+pixels*4),y*pixels*4)
  }
  ctx.putImageData(image,0,0);
  const uri=pic.toDataURL();sprites.set(type,uri);return uri
 }
 return {size,make,animate,preview,stalls,sprite,tapStall}
})();

// Brush time shares the main renderer and the animal's own rig. Keep one small yard
// between visits, including the brush and bubbles, instead of rebuilding it every frame.
const grooming=(()=>{
 let yard,active;
 function build(){
  const {scene}=valleyWorks.world(),cam=new T.OrthographicCamera(-2,2,2,-2,.1,48);
  const decor=group(scene),brush=group(scene),turf=group(scene),rand=brushSeed(10385);
  box(turf,0x95c460,0,-.12,5,48,.24,24);
  for(let i=-6;i<=6;i++){
   const z=-9+(i%2);
   oval(decor,0x80b77e,3*i,-.54,z,6,1.94,2.8,12);
   for(let j=-1;j<2;j++)oval(decor,0xfffcef,4*i+.36*j,1.13+.24*Math.sin(i*5)-Math.abs(j)*.09,-10,.87,.38,.66,10)
  }
  oval(turf,0xe4b573,0,.004,0,5,.04,3.79,32);
  bake(turf,false,paintMaterial(new T.MeshLambertMaterial({vertexColors:true}),'meadow'));
  // Keep faces against a low hedge. Reuse the valley spruce and hay bales.
  for(let i=0;i<76;i++){
   const x=rand()*19-9.5,y=.36+rand()*.79,z=-4-rand()*1.3;
   oval(decor,[0x599955,0x85ad58,0x69a951][i%3],x,.15,z,.7+rand()*.58,1.15*y,.98,8)
  }
  for(let x=-12;x<=12;x+=2){
   box(decor,0xa76842,x,.69,-2.9,.19,1.4,.2);
   box(decor,cream,x,1.39,-2.9,.23,.15,.24);
   for(const y of [.49,1.02])box(decor,0xebbb79,x+1,y,-2.93,2.04,.17,.11);
   for(const y of [.49,1.02])oval(decor,0x613d2d,x,y,-2.79,.044);
   if(x)horizonPine(decor,x+.11,-6.1,.47+.14*Math.cos(x),x*12)
  }
  for(const side of [-1,1]){
   const hay=group(decor,side*2.68,0,-1.71);hay.rotation.y=-side*.22;
   hay.scale.setScalar(.78);bale(hay,0,0);
   contact(scene,side*2.68,-1.71,3.24,1.78);
   for(let i=0;i<156;i++){
    const x=side*(1.06+rand()*2.2),z=rand()*10-3.2,h=.07+rand()*.12;
    if(x*x*.58+z*z<3.41)continue;
    for(const j of [-1,1])gem(decor,j===1?0x58a148:0xa4cb52,x+j*.03,h*.36,z,.064,h,.04).rotation.z=-j*.44
   }
   for(let j=0;j<19;j++){
    const x=side*(1.47+rand()*.9),z=-.8+rand()*4.13;
    const y=.09+rand()*.17;
    tube(decor,0x488240,x,y/2,z,.016,.023,y,5);
    const flower=group(decor,x,y,z);flower.rotation.set(-.41,rand()-.5,j);
    for(let k=0;k<5;k++)gem(flower,[0xff8362,cream,0xffe155][j%3],Math.sin(k*tau/5)*.047,Math.cos(k*tau/5)*.047,0,.08,.08,.04);
    gem(flower,0xf49825,0,0,.022,.056)
   }
  }
  const shadow=contact(scene,0,0,2.75,1.66,.032);
  box(brush,0x1d796b,0,0,0,.48,.13,.15);
  box(brush,0xf19439,0,.1,0,.28,.11,.12);
  for(let i=-3;i<=3;i++)box(brush,0xffdb7b,i*.063,-.12,0,.052,.16,.13);
  bake(decor,false);bake(brush,false);
  const bubbles=Array.from({length:7},(_,i)=>oval(scene,i%2?0xaaf3ff:white,0,0,0,.095,.095,.095,8));
  const foam=Array.from({length:3},()=>{
   const g=group(scene);
   for(const [x,y,s] of [[-.087,0,.115],[.083,0,.11],[0,.067,.17],[.08,.118,.06]])oval(g,y?white:0xaaf3ff,x,y,0,s,s,s,8);
   return bake(g,false)
  });
  cam.position.set(-.13,3.3,10);cam.lookAt(-.13,1.02,0);cam.updateMatrixWorld();
  return {scene,cam,brush,bubbles,foam,shadow}
 }
 // A handful is just for this friend. Herd rations and chore rewards are separate.
 function handful(grain){
  const g=group(yard.scene);
  if(grain){
   tube(g,0xc27c40,0,-.05,0,.224,.14,.132,14);
   ring(g,0xf7c85e,0,.013,0,.219,.021).rotation.x=pi/2;
   for(let i=0;i<24;i++){
    const r=Math.sqrt(i/24)*.179;
    oval(g,[0xffdf75,0xf39831,cream][i%3],r*Math.sin(i*2.4),.069-r*.29,r*Math.cos(i*2.4),.09,.062,.11,6)
   }
  }else{
   for(let i=-6;i<=6;i++){
    const x=i*.027;
    rod(g,[0xe89e27,0xbcd259,0xffdd61][(i+6)%3],[0,-.2,x*.6],[x,.23-.12*Math.abs(x),-x],.024,5);
    oval(g,0xffdb6c,x,.21,x*-.91,.062,.16,.062,6).rotation.z=-x*2
   }
   tube(g,0xc45c30,0,-.061,0,.106,.087,.063,8)
  }
  return bake(g,false)
 }
 function offer(a,type,family,pal,finish,exit){
  const {el}=croft,grain=a.rig.bird||type==='pig';
  a.food=yard[grain?'grain':'hay']??=handful(grain);
  a.food.visible=false;
  const aim=el(a.pad,'feedRing');aim.setAttribute('aria-hidden','true');
  const food=el(a.pad,'handFood','','button');
  food.innerHTML=icon(grain?'wheat':'hay');
  food.setAttribute('aria-label','Offer '+(grain?'grain':'hay')+' to '+pal.name);
  const card=el(content,'brushCard'),text=el(card,'brushText'),name=el(text,'',pal.name,'strong'),hint=el(text,'','Tap the food or drag it to the ring.');
  text.setAttribute('role','status');
  const action=el(card,'brushAct','Offer food','button');
  const mouth=a.rig.bird?V(0,.24,type==='duck'?.59:.51):V(0,-.25,.62);
  a.muzzle=()=>a.rig.head.localToWorld(mouth.clone());
  a.spot=aim;
  let drag=null;
  function serve(){
   if(a!==active||!food.isConnected||!panel.open||play.paused)return;
   if(a.result)return exit(a.result);
   a.result=finish();
   if(!a.result){hint.textContent='Could not save. Free space and try again.';return}
   a.stamp=a.t;a.update=true;
   food.hidden=aim.hidden=true;
   name.textContent=pal.name+' '+({cow:'licks her lips!',goat:'wags a little tail!',sheep:'goes baa!',pig:'snuffles!',hen:'pecks happily!',duck:'flaps with joy!'})[family];
   hint.textContent=a.result;action.textContent='Back to care';action.focus({preventScroll:true})
  }
  function release(){
   food.style.transform='';drag=null
  }
  food.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||a.result)return;
   e.preventDefault();food.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
  };
  food.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const x=e.clientX-drag.x,y=e.clientY-drag.y;
   if(Math.hypot(x,y)>10)drag.moved=true;
   food.style.transform='translate('+x+'px,'+y+'px)'
  };
  food.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const b=aim.getBoundingClientRect(),hit=Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)<b.width*1.12;
   const tap=!drag.moved;
   release();
   if(hit||tap)serve();else hint.textContent='Try a little closer, or tap Offer food.'
  };
  food.onlostpointercapture=release;
  food.onclick=e=>{if(!e.detail)serve()};
  action.onclick=serve;action.focus({preventScroll:true})
 }
 function open(id,finish,exit,feeding=false){
  const type=ranch.breed(id),pal=farm.pals[id],family=ranch.kind(id).family;
  yard??=build();
  yard.shadow.position.set(0,.032,0);
  yard.shadow.scale.set(2.75,1.66,1);
  if(active){
   yard.scene.remove(active.rig.root);
   if(active.food)active.food.visible=false
  }
  const rig=herdArt.make(type,yard.scene,id),{el}=croft;
  rig.root.rotation.y=-1.09;
  rig.root.scale.setScalar((rig.bird?1.57:family==='cow'?.98:type==='pig'?1.35:1.1)*(ranch.adult(id)?1:.8));
  const h=rig.bird?.425:family==='cow'?1.04:type==='pig'?.59:.84,r=rig.bird?.35:type==='goat'?.42:.54;
  const points=[[.75,.42,.76],[.71,.62,-.76],[1,-.16,.05]].map(([x,y,z])=>rig.root.localToWorld(V(x*r,h+y*r,z*r)));
  dialog(feeding?'Feed time':'Brush time',type,'brushing');simpleUI.returnTo(()=>exit());
  const pad=el(content,'brushPad');
  const a=active={rig,pad,points,t:0,stamp:-2,paint:1,i:0,update:true};
  if(feeding)return offer(a,type,family,pal,finish,exit);
  const spot=a.spot=el(pad,'brushSpot','','button');
  const card=el(content,'brushCard'),text=el(card,'brushText'),name=el(text,'',pal.name,'strong'),hint=el(text,'','Tap the circle or slide over it.');
  text.setAttribute('role','status');
  const action=el(card,'brushAct','Brush 1 / 3','button');
  const spots=rig.bird?['chest','tail feathers','wing']:['shoulder','back','side'];
  function mark(){
   spot.textContent=a.i+1;spot.setAttribute('aria-label','Brush '+pal.name+' · '+spots[a.i]);
   action.textContent='Brush '+(a.i+1)+' / 3';a.update=true
  }
  function stroke(){
   if(a!==active||!spot.isConnected||!panel.open||play.paused)return;
   if(a.result)return exit(a.result);
   a.stamp=a.t;a.update=true;
   if(a.i===2){
    a.result=finish();
    if(!a.result){hint.textContent='Could not save. Free space and try again.';return}
    spot.hidden=true;action.textContent='Back to care';
    name.textContent=pal.name+' '+({cow:'nuzzles you!',goat:'wiggles!',sheep:'says baa!',pig:'says oink!',hen:'clucks!',duck:'flaps!'})[family];
    hint.textContent=a.result;action.focus({preventScroll:true});return
   }
   a.i++;mark();
   hint.textContent=(a.i===1?'Nice work! ':'Almost there! ')+'Brush the '+spots[a.i]+'.'
  }
  let drag=null;
  pad.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||a.result)return;
   e.preventDefault();pad.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY};
   if(e.target===spot)stroke()
  };
  pad.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId||a.result||Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<14)return;
   const b=spot.getBoundingClientRect();
   if(Math.hypot(b.x+b.width/2-e.clientX,b.y+b.height/2-e.clientY)<=b.width*.63){
    drag.x=e.clientX;drag.y=e.clientY;stroke()
   }
  };
  pad.onlostpointercapture=()=>{drag=null};
  spot.onclick=e=>{if(!e.detail)stroke()};
  action.onclick=stroke;mark();action.focus({preventScroll:true})
 }
 function tick(dt){
  const a=active;if(!a)return false;
  const {cam,scene,brush,bubbles}=yard;
  if(!panel.open||!a.pad.isConnected){scene.remove(a.rig.root);if(a.food)a.food.visible=false;active=null;dirty=true;return false}
  const calm=quietMotion.matches;
  a.t+=dt;a.paint+=dt;
  if(!a.update&&a.w===innerWidth&&a.h===innerHeight&&a.calm===calm&&(calm||a.paint<1/30))return true;
  a.paint=0;
  if(a.update||a.w!==innerWidth||a.h!==innerHeight||a.calm!==calm){
   a.w=innerWidth;a.h=innerHeight;a.update=false;a.calm=calm;
   const b=a.pad.getBoundingClientRect(),scale=Math.max(1,Math.min(b.width/3.73,b.height/2.46));
   const x=b.left+b.width/2,y=b.top+b.height/2;
   Object.assign(cam,{left:-x/scale,right:(a.w-x)/scale,top:y/scale,bottom:(y-a.h)/scale});
   cam.updateProjectionMatrix();
   if(a.food)a.rig.head.rotation.set(.14,.64,0);
   const p=(a.food?a.muzzle():a.points[a.i].clone()).project(cam);
   a.spot.style.left=((p.x+1)*a.w/2-b.left)+'px';
   a.spot.style.top=((1-p.y)*a.h/2-b.top+(a.food?18:0))+'px';
   yard.foam.forEach((g,i)=>{
    g.visible=!a.food&&!a.result&&i>=a.i;
    g.position.copy(a.points[i]);g.position.z+=.33;g.position.y+=.04
   })
  }
  const elapsed=a.t-a.stamp,stroke=calm?0:Math.min(1,elapsed/.58),lift=Math.sin(stroke*pi);
  const t=calm?0:a.t;
  const chew=a.food&&a.result&&!calm?Math.max(0,1-elapsed/2)*(.48-.34*Math.cos(elapsed*(a.rig.bird?17:10))):0;
  herdArt.animate(a.rig,t,0,0,.08+.12*lift+chew);
  a.rig.head.rotation.y=.64+.09*Math.sin(t*1.4)+lift*.21;
  a.rig.head.rotation.z=.06+.19*lift;
  a.rig.tail.rotation.z+=Math.sin(t*14)*lift*.49;
  a.rig.wings.forEach((wing,i)=>wing.rotation.z+=(i?1:-1)*lift*.68);
  const point=a.points[a.result?2:Math.max(0,a.i-1)];
  brush.visible=!a.food&&!calm&&elapsed<.58;
  if(a.food){
   a.food.visible=!!a.result&&!calm&&elapsed<1.52;
   if(a.food.visible){
    a.food.position.copy(a.muzzle());a.food.position.y-=.12;a.food.position.z+=.1;
    a.food.scale.setScalar(Math.min(1,1.52-elapsed));a.food.rotation.z=-.17+chew*.24
   }
  }
  if(brush.visible){
   brush.position.copy(point);brush.position.z+=.44;brush.position.y+=.24-.4*stroke;
   brush.position.x+=.17*Math.sin(stroke*tau);brush.rotation.z=-.23+.31*lift
  }
  bubbles.forEach((o,i)=>{
   const k=(elapsed-i*.036)/.85;
   o.visible=!a.food&&!calm&&k>=0&&k<1;
   if(o.visible){
    o.position.set(point.x+Math.sin(i*2.4)*(.1+k*.56),point.y+k*(.8+i*.096),point.z+.36);
    o.scale.setScalar((1-k)*(.076+i*.014))
   }
  });
  valleyWorks.draw(scene,cam);return true
 }
 function paddock(){
  yard??=build();
  yard.brush.visible=false;
  for(const obj of [...yard.bubbles,...yard.foam])obj.visible=false;
  return yard
 }
 return {open,tick,paddock}
})();
