'use strict';
const skins=[0xffc68d,0xe7995f,0xa75c37,0x714532],hairColors=[0x5b3327,0xef9f36,0x2b2121,0x9a4727];
const clothColors=[0xf35838,0x14947f,0x7961c6,0xf3a224,0xd34870];
function farmer(look){
 const root=group(scene),body=group(root,0,.64,0),chest=group(body),head=group(body,0,.807,.02);
 const skin=skins[look.skin],hair=hairColors[look.hair],shirt=clothColors[look.shirt],jeans=look.npc?0x664235:0x225884,boot=0x7d3b21;
 oval(chest,jeans,0,.041,0,.591,.399,.422);
 tube(chest,shirt,0,.323,0,.234,.264,.475);
 box(chest,jeans,0,.242,.197,.362,.31,.074);
 box(chest,0x3275a1,0,.218,.241,.209,.12,.041);
 for(const s of [-1,1]){
  box(chest,jeans,s*.151,.432,.184,.091,.273,.062,-s*.198);
  box(chest,jeans,s*.14,.423,-.191,.098,.302,.055,s*.191);
  oval(chest,0xffcd32,s*.149,.348,.237,.058)
 }
 oval(chest,shirt,0,.549,0,.523,.155,.5);oval(chest,cream,0,.559,0,.383,.127,.351);
 if(look.npc){
  box(chest,cream,0,.189,.247,.426,.325,.029);
  box(chest,shirt,0,.228,.271,.267,.127,.031);
 }else{
 // Small leather pack with straps, a folded map, and a brass clasp.
 softBox(chest,0x633b34,0,.284,-.265,.464,.426,.215,.067);
 softBox(chest,0xca7436,0,.291,-.307,.439,.369,.19,.061);
 softBox(chest,0x914327,0,.374,-.401,.454,.178,.067,.032);
 for(let k of [-1,1]){
  box(chest,0x713d2b,.151*k,.207,-.409,.039,.149,.026);
  oval(chest,0xffcf60,.151*k,.212,-.428,.035,.035,.016,7);
  for(let i=1;i<=3;i++)box(chest,0xffb465,k*(.036+.044*i),.317,-.439,.026,.012,.008)
 }
 box(chest,0x60322a,0,.289,-.438,.102,.128,.024);
 softBox(chest,0xffc646,0,.303,-.46,.078,.086,.028,.012);
 oval(chest,0xffeb91,-.01,.325,-.479,.034,.019,.011,6);
 rod(chest,0x58a99b,[-.272,.498,-.31],[.272,.498,-.31],.075);
 for(let k of [-1,1])rod(chest,timber,[k*.123-.025,.498,-.31],[k*.123+.025,.498,-.31],.079);
 }
 bake(chest,false);
 oval(head,skin,0,.063,.035,.836,.791,.799,20);
 oval(head,hair,0,.148,-.067,.897,.886,.859,16);
 const eyes=group(root,0,.051,0);
 for(let s of [-1,1]){
  oval(head,skin,.417*s,.027,.055,.136,.176,.121);
  oval(head,hair,.349*s,.185,.222,.163,.344,.191);
  oval(eyes,0x372528,s*.159,0,.404,.084,.118,.053,12);
  oval(eyes,white,s*.159-.014,.025,.434,.029);
  oval(head,0xf28969,s*.249,-.038,.342,.104,.054,.055);
  rod(head,hair,[s*.108,.163,.412],[s*.202,.171,.382],.015)
 }
 oval(head,skin,0,-.006,.442,.081,.059,.06);
 for(let s of [-1,1])rod(head,0x7d3928,[0,-.099,.403],[s*.066,-.078,.405],.012);
 for(let j=-2;j<=2;j++)oval(head,hair,j*.132,.302,.326,.225,.193+Math.abs(j)*.031,.161);
 for(let j=-2;j<=2;j++)oval(head,hair,j*.144,-.007,-.272,.219,.342,.247);
 if(look.style===1)for(let s of [-1,1]){
  oval(head,hair,s*.375,-.23,-.182,.248,.4,.273);oval(head,shirt,s*.386,-.387,-.191,.169,.121,.174);
  oval(head,hair,s*.391,-.462,-.173,.195,.175,.19)
 }
 const hat=group(head,0,.354,0);hat.rotation.x=-.084;
 if(look.npc){
  const cap=look.hat;
  if(look.style){
   oval(head,hair,0,.527,-.123,.507,.409,.483);
   for(let s of [-1,1])oval(head,cap,s*.152,.473,.304,.331,.232,.166).rotation.z=.33*s;
   oval(head,white,0,.451,.36,.127);
  }else{
   oval(head,cap,0,.311,-.029,.987,.555,.962,14);
   oval(head,cap,0,.293,.349,1.082,.103,.596);
   oval(head,white,0,.41,.401,.127)
  }
 }else{
 const straw=0xffc15a;
 tube(hat,straw,0,.049,0,.68,.737,.075,32);
 ring(hat,0xc67c29,0,.026,0,.725,.031).rotation.x=pi/2;
 for(let r of [.564,.634])ring(hat,0xdf962f,0,.091,0,r,.009).rotation.x=pi/2;
 tube(hat,straw,0,.234,0,.387,.495,.346,24);
 oval(hat,0xffcc6d,0,.391,0,.777,.157,.777,20);
 tube(hat,shirt,0,.164,0,.483,.518,.148,24);
 for(const [y,r] of [[.245,.468],[.276,.457],[.308,.447],[.342,.436],[.374,.427]]){
  tube(hat,0xe9a23d,0,y,0,r-.004,r,.011,32)
 }
 for(let j=0;j<32;j++){
  const a=j*tau/32;
  const stitch=oval(hat,0xffdd91,.513*Math.sin(a),.116,.513*Math.cos(a),.054,.016,.017,6);
  stitch.rotation.y=a
 }
 const flower=group(hat,-.398,.214,-.306);flower.rotation.y=.83;
 for(let j=0;j<6;j++)oval(flower,white,Math.cos(j*pi/3)*.092,Math.sin(j*pi/3)*.092,-.035,.123,.126,.077);
 oval(flower,0xffac10,0,0,-.077,.132);
 }
 bake(head,false);bake(eyes,false);head.add(eyes);
 const legs=[],arms=[];
 for(let s of [-1,1]){
  const l=group(body,s*.151,-.02,0),a=group(body,s*.277,.476,.004);
  const thigh=group(l);
  tube(thigh,jeans,0,-.153,0,.149,.129,.335,10);
  oval(thigh,jeans,0,-.282,0,.249,.235,.263);bake(thigh,false);
  const foot=group(l,0,-.269,0);
  tube(foot,boot,0,-.164,0,.137,.125,.287,10);tube(foot,0xc27131,0,-.059,0,.157,.152,.089,10);
  oval(foot,0x904627,0,-.245,.045,.277,.204,.401);
  oval(foot,0x503239,0,-.31,.042,.282,.08,.403);
  bake(foot,false);
  oval(a,shirt,s*.036,-.107,0,.245,.31,.277);
  tube(a,cream,s*.049,-.21,0,.115,.107,.044);bake(a,false);
  const elbow=group(a,s*.047,-.228,0);
  rod(elbow,skin,[0,0,0],[s*.039,-.2,.023],.086);
  oval(elbow,skin,s*.043,-.239,.045,.196,.217,.216);bake(elbow,false);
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
  bake(can,false)
 }
 const surface=look.npc&&!look.visitor?null:tube(can,0x75effa,0,.029,0,.15,.15,.005,16);
 const heroTool=look.npc?null:group(root);
 if(heroTool)heroTool.visible=false;
 grip.visible=false;
 let phase=0,pace=0,run=0;
 return {root,body,head,can,leftHand:arms[0].elbow,animate(dt,t,speed,running,pose={}){
  const {kneel=0,dip=0,pour=0,hold=0,air=0,land=0,reach=0,pat=0,wave=0,throwing=0,pick=0,fill=0}=pose;
  const ease=1-Math.exp(-dt*17);
  pace=mix(pace,clamp(speed/2.28,0,1),ease);
  run=mix(run,running?1:0,ease);
  phase+=dt*Math.min(14.4,3*speed);
  const stride=pace*(1-air),swing=Math.sin(phase)*stride,squat=kneel+land*.63;
  const lean=.08*stride+.12*run*stride+.58*kneel+.33*dip+.19*pour+.28*land+.14*air+.12*reach;
  const bounce=(1-Math.abs(Math.cos(phase)))*(.054+.045*run)*stride;
  body.position.set(.027*swing,.643+bounce+.012*Math.sin(3.4*t)-.21*squat-.148*dip,.084*dip);
  body.rotation.set(lean,.14*swing-.13*pour-.13*pat+.22*throwing,.06*swing-.076*dip-.08*pat);
  head.rotation.x=.026*Math.sin(t*2.1)-lean*.56+.29*kneel+.17*pour+.104*wave*Math.sin(8*t);
  head.rotation.y=-.117*swing+.1*Math.sin(1.42*t)*(1-pace)-.1*hold;
  eyes.scale.y=1-.95*Math.max(0,1-Math.abs((t+1.26)%4.17-2.1)*12);
  for(let i=0;i<2;i++){
   const {l,foot,s}=legs[i],{a,elbow}=arms[i];
   const trail=Math.max(0,s*Math.cos(phase))*stride;
   l.rotation.z=foot.rotation.z=0;
   l.rotation.x=s*swing*(.56+.26*run)-.18*trail-.83*squat-.16*dip-lean-air*(.67+.38*s);
   foot.rotation.x=trail*(.74+.43*run)+1.63*squat+.36*dip+air*(1-.26*s);
   a.rotation.set(-s*swing*(.52+.18*run)-.1+air*.24-lean*.48,0,s*(.074+.06*stride+.89*air));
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
  if(pose.helm){
   body.rotation.x=.095;head.rotation.y*=.37;
   for(const {a,elbow,s} of arms){
    a.rotation.set(-.97,0,-s*.153);elbow.rotation.set(-.77,0,-s*.11)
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
 oval(core,gold,0,.387,0,.5,.514,.815,14);
 oval(core,0xffe0a6,0,.374,.207,.436,.417,.502);
 tube(core,0xe14332,0,.557,.264,.212,.229,.128);oval(core,0xffc935,0,.516,.487,.117);bake(core,false);
 const h=group(p,0,.763,.343);oval(h,0xffb651,0,0,0,.674,.608,.605,16);
 for(let s of [-1,1]){
  oval(h,ear,s*.293,-.046,-.026,.21,.473,.341).rotation.z=s*.201;
  oval(h,ink,s*.137,.026,.272,.076,.092,.057);
  oval(h,white,s*.137-.012,.047,.301,.026)
 }
 oval(h,cream,0,-.099,.283,.379,.226,.223);
 oval(h,ink,0,-.047,.395,.131,.09,.084);
 oval(h,0xf8676c,0,-.196,.349,.113,.097,.087);
 bake(h,false);
 const tail=group(p,0,.414,-.318);rod(tail,gold,[0,0,0],[0,.28,-.234],.059,8,.086);oval(tail,cream,0,.305,-.255,.155,.187,.151);bake(tail,false);
 const paws=[];
 for(let x of [-1,1])for(let z of [-1,1]){
  const a=group(p,x*.144,.356,z*.235);
  tube(a,gold,0,-.12,0,.091,.07,.24,8);
  oval(a,0xffe1a3,0,-.261,.011,.17,.172,.218,8);
  paws.push([bake(a,false),x*z])
 }
 let stride=0,blend=0,last=0;
 return {root,animate(t,speed,joy){
  const dt=clamp(t-last,0,.09);last=t;
  blend=mix(blend,Math.min(1,speed/2.12),1-Math.exp(-dt*13));
  stride=(stride+dt*speed*4.38)%tau;
  tail.rotation.y=Math.sin(t*10)*(joy?1.28:.67);
  h.rotation.z=Math.sin(t*3)*.063+(joy?.245:0);h.rotation.x=Math.sin(t*4)*.07;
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
 oval(body,milk,0,1,0,1.16,1.12,1.99,16);oval(body,spots,-.32,1.018,-.159,.722,1.015,.972);
 oval(body,spots,.309,.961,.205,.676,.9,.93);
 const legs=[];
 for(let s of [-1,1])for(let j of [-1,1]){
  const leg=group(cow,s*.328,.75,j*.527);
  tube(leg,milk,0,-.319,0,.157,.104,.66,8);
  tube(leg,spots,0,-.63,0,.126,.156,.205,8);legs.push([bake(leg,false),s*j])
 }
 tube(body,0x268779,0,1.205,.664,.419,.388,.142);
 tube(body,0xf4b72b,0,1.045,1.05,.077,.139,.19);
 oval(body,0x984418,0,.938,1.052,.075);
 bake(body,false);
 const tail=group(cow,0,1.236,-.908);
 rod(tail,milk,[0,0,0],[0,-.495,-.229],.045);oval(tail,spots,0,-.557,-.224,.16,.28,.15);
 bake(tail,false);
 const h=group(cow,0,1.378,.887);
 oval(h,milk,0,.038,0,1.031,.971,.992,14);
 oval(h,spots,.216,.119,.384,.443,.476,.19);
 for(let s of [-1,1]){
  oval(h,spots,s*.523,.288,0,.416,.196,.219).rotation.z=.39*s;
  tube(h,cream,s*.289,.507,0,.016,.117,.337);
  oval(h,0x2f2932,s*.202,.117,.456,.094,.123,.077);
  oval(h,white,s*.202-.014,.142,.492,.034);oval(h,0xfaa097,s*.526,.287,.063,.254,.09,.085).rotation.z=.39*s
 }
 oval(h,0xf29882,0,-.147,.423,.843,.442,.464);
 for(let s of [-1,1])oval(h,0x9a5645,.18*s,-.114,.627,.099,.086,.068);
 bake(h,false);
 const hen=group(both),plumes=group(hen),neck=group(hen,0,.444,.146);
 oval(plumes,white,0,.355,0,.575,.569,.711);
 for(let j=-1;j<=1;j++)oval(plumes,j?cream:0xffdea1,j*.108,.54,-.317,.139,.44,.19).rotation.x=-.48;
 const wings=[];
 for(let s of [-1,1]){
  const wing=group(hen,s*.222,.524,0);
  oval(wing,cream,s*.043,-.144,0,.176,.313,.455).rotation.x=-.32;
  wings.push([bake(wing,false),s]);
  rod(plumes,honey,[s*.103,0,0],[s*.103,.248,0],.03);
  oval(plumes,0xff9426,s*.103,.055,.06,.135,.072,.22)
 }
 bake(plumes,false);
 oval(neck,white,0,.226,.115,.411,.445,.42);
 for(let j=-1;j<=1;j++)oval(neck,0xe44632,0,.463,.094+j*.084,.123,.186-j*j*.07,.123);
 oval(neck,0xe44632,0,.117,.295,.096,.154,.096);
 tube(neck,0xff9d17,0,.201,.363,.01,.094,.16,6).rotation.x=pi/2;
 for(let j of [-1,1]){
  oval(neck,ink,j*.122,.249,.277,.073);
  oval(neck,white,j*.122,.26,.308,.024)
 }
 bake(neck,false);hen.scale.setScalar(1.18);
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
  both.visible=inside||!sleepy;
  c.away=b.away=flock.s.away=!both.visible;
  flock.tick(t,sleepy);
  eggs.visible=both.visible&&dining&&farm.pals.hen.collected!==farm.day;
  if(!both.visible)return;
  const small=inside?.41:1,calm=sleepy?.08:1,pace=t*.355;
  const stroll=small*calm*Math.sin(pace);
  const approach=dining?.22:0;
  cow.position.set(cx+stroll*.521,.018*Math.abs(Math.sin(t*3))*calm,cz+.162*Math.cos(pace*2)+approach);
  cow.rotation.y=inside?.33+.21*stroll:-.534+.382*Math.cos(pace);
  cowShadow.position.x=cow.position.x;cowShadow.position.z=cow.position.z;
  for(const [leg,s] of legs)leg.rotation.x=Math.sin(t*3)*s*.213*calm*Math.abs(Math.cos(pace));
  tail.rotation.z=Math.sin(t*2.385)*.61;
  h.rotation.y=Math.sin(.72*t)*.314;h.rotation.x=sleepy?.76:.084+.539*Math.max(0,Math.sin(t*.91));
  h.position.y=sleepy?1.09:1.347-.184*Math.max(0,Math.sin(t*.91));
  const flap=Math.max(0,Math.cos(t*.797))**9*calm;
  for(const [wing,s] of wings)wing.rotation.z=s*(.261+flap*(.71+.31*Math.sin(t*19)));
  hen.position.set(hx+small*calm*.613*Math.sin(t*.711),calm*.061*Math.abs(Math.sin(t*5)),hz+.432*calm*Math.cos(t*.654));
  hen.rotation.y=(inside?-.51:.45)+calm*.94*Math.cos(t*.711);
  neck.rotation.x=sleepy?.54:1.479*Math.max(0,Math.sin(t*3.57))**3;
  henShadow.position.x=hen.position.x;henShadow.position.z=hen.position.z
 }
 tick(0);return tick
}
