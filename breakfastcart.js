'use strict';
// A herd meal fills the troughs. Hand feeding, brushing and health still
// belong to individual animals. All pages read the same saved care meters.
const breakfastCart=(()=>{
 const {page,shelf}=valleyBook;
 const active=()=>chapter()>=5&&!voyage;
 const bells=()=>Math.max(0,Math.min(7,farm.ranch.breakfast?.days|0));
 const today=()=>farm.ranch.breakfast?.last===farm.day;
 const fed=()=>farm.feed===farm.day,water=()=>ranch.watered();
 const status=id=>farmlife.condition(id);
 const hungry=id=>status(id).food<30;
 const sick=id=>status(id).health<50;
 const needsFeed=id=>status(id).food<100;
 const needsBrush=id=>farm.pals[id].petted!==farm.day||status(id).clean<100;
 const step=id=>needsFeed(id)?1:needsBrush(id)?2:0;
 const first=id=>hungry(id)?0:status(id).clean<30?1:step(id)?2:3;
 const ordered=()=>ranch.ids().sort((a,b)=>first(a)-first(b)||(hungry(a)?status(a).food-status(b).food:0));
 const ready=()=>ranch.ids().every(farmlife.settled);
 const noteFor=id=>needsFeed(id)?status(id).food+'% full':needsBrush(id)?status(id).clean<100?'Needs a brush':'Ready for a hug':sick(id)?'Vet check':farmlife.tip(id);
 const count=ids=>ids.filter(farmlife.settled).length+' / '+ids.length+' settled';
 const message=()=>{
  const ids=ordered(),id=ids[0];
  if(id&&hungry(id))return farm.pals[id].name+' needs a bite';
  if(!fed()||!water())return !fed()?'Fill feeders':'Fill troughs';
  if(!today()&&ready())return 'Ring the bell!';
  return count(ids)
 };
 const bonus=id=>ranch.adult(id)&&farm.pals[id].collected!==farm.day&&homelands.feedBonus(id);
 const colours=[0xd68048,0xd6edfe,0xffcf43];
 const grade=()=>bells()>=7?2:bells()>=3?1:0;
 const progress=()=>!bells()?'First bell at 1 day':bells()<3?'Bronze · '+bells()+' / 3 for silver':bells()<7?'Silver · '+bells()+' / 7 for gold':'Gold bell earned!';
 function link(){
  if(active())option('wagon','Breakfast cart',message()+' · Help by hand',()=>book())
 }
 function book(msg=''){
  if(!active())return;
  page('Breakfast cart','wagon',()=>shelf('farm'),msg);
  const ids=ordered(),low=ids.filter(hungry),care=ids.filter(sick),done=ready();
  note(count(ids)+' · '+(fed()?'Feeders full':'Feeders empty')+' · '+(water()?'Water ready':'Need water'));
  if(low.length)note(low.map(id=>farm.pals[id].name).join(', ')+' · Hungry! Hand-feed even when the herd has breakfast.');
  const kit=horizon.h.feed;
  if(kit?.day===farm.day){
   const list=ids.filter(bonus);
   note(kit.name+' blend · '+(list.length?'Extra '+kit.unit+' waiting for '+list.map(id=>farm.pals[id].name).join(', ')+'.':'No extra '+kit.unit+' left to collect.'))
  }
  if(done&&!today()){
   const b=option('star','Ring the bell',progress()+' · Just once a day',()=>{
    if(!b.isConnected||today()||!ready())return;
    const ok=estate.saveChange(()=>{
     farm.ranch.breakfast={days:Math.min(7,bells()+1),last:farm.day};
     return true
    });
    if(ok)dirty=true;
    book(ok?'Ding! All your animals are well, fed, watered and loved. '+progress():estate.retry())
   })
  }
  if(!fed()||!water())note('Cuddle your dairy friends before the parlour collects milk.');
  option('wagon',ids.some(step)?'Roll the cart':'Visit the herd',ids.some(step)?'Fill each belly, brush and cuddle · Free':'See the animals up close',()=>roll(ids));
  if(!fed()||!water()){
   if(chapter()>=6&&kit?.day!==farm.day)option('corn','Feed mixer','Choose a blend first for a bonus',()=>homelands.mixer());
   ranch.supplies(book,true)
  }
  for(const id of care)option('heart','Check '+farm.pals[id].name,'Health '+status(id).health+'% · See care choices',()=>farmlife.visit(id));
  if(today())note('Bell rung today · '+progress());
  else if(!done)note('Get everyone settled to ring the bell. '+progress()+'. Days can be apart.');
  option('barn','Care rounds','Check a friend or collect produce',()=>farmlife.rounds())
 }
 function makeBell(g,c){
  tube(g,c,0,.089,0,.135,.281,.446,14);
  tube(g,c,0,-.115,0,.278,.347,.072,14);
  oval(g,c,0,.298,0,.281,.187,.278);
  oval(g,0x683322,0,-.176,0,.14,.152,.14);
  ring(g,0x543527,0,.404,0,.097,.026);
  for(const side of [-1,1])oval(g,0xec5149,side*.131,.421,.098,.299,.156,.103).rotation.z=side*.37;
  oval(g,0xffb53c,0,.42,.131,.154);
  gem(g,0xffefb3,0,.071,.228,.145,.223,.079)
 }
 // This trolley stays by the bales inside Sunny Barn. Its three bell colours
 // share static meshes. The room checks visibility without changing the save.
 const parking={x:-6.54,z:1.39};
 function trolley(g){
  const oak=0x723f2b,honey=0xefab54,paint=0x197767;
  for(const side of [-1,1]){
   const rim=group(g,.419*side,.243,0);rim.rotation.z=pi/2;
   tube(rim,oak,0,0,0,.249,.249,.083,14);
   tube(rim,honey,0,0,0,.176,.176,.094,14);
   tube(rim,0x462e2a,0,0,0,.078,.078,.13,10);
   box(g,paint,side*.357,.527,0,.112,.369,.851);
   box(g,honey,side*.363,.743,0,.115,.082,.944);
   rod(g,oak,[side*.326,.393,.281],[side*.326,.872,.803],.051);
   box(g,paint,0,.527,side*.397,.748,.362,.071)
  }
  rod(g,oak,[-.41,.872,.803],[.41,.872,.803],.054);
  box(g,honey,0,.386,0,.738,.093,.863);
  box(g,0xffbd3d,0,.68,.382,.748,.071,.095);
  oval(g,0xd4862a,0,.68,0,.691,.257,.714);
  for(let j=0;j<17;j++){
   const x=.221*Math.sin(2.39*j),z=.251*Math.cos(1.12*j);
   gem(g,j%3?0xffdb5c:0xe7a533,x,.788-Math.abs(x*z),z,.136,.13,.129)
  }
  for(let i=-1;i<2;i++){
   const h=group(g,i*.171,.819,.04);h.rotation.z=-.633*i;
   tube(h,0xff6438,0,.011,0,.076,.031,.241);
   for(const d of [-1,1])oval(h,0x72b54b,.049*d,.172,0,.091,.219,.068).rotation.z=-d*.48
  }
 }
 function park(root){
  const at=group(root,parking.x,.018,parking.z),base=group(at);
  trolley(base);base.scale.setScalar(1.32);base.rotation.y=pi*.85;
  rod(base,0x75492c,[.367,.416,-.39],[.367,1.79,-.39],.044);
  rod(base,0x75492c,[.367,1.766,-.39],[-.081,1.766,-.39],.039);
  bake(base,false);
  const set=colours.map(c=>{
   const l=group(at,.356,1.872,.419);makeBell(l,c);return bake(l,false)
  });
  return t=>{
   at.visible=chapter()>=5;
   for(let i=0;i<set.length;i++){
    const b=set[i];b.visible=bells()>0&&grade()===i;
    if(b.visible)b.rotation.z=!quietMotion.matches&&today()?.117*Math.sin(3.44*t):0
   }
  }
 }
 function tap(x,y){
  if(!active()||room?.id!=='barn')return false;
  const p=project(parking.x,.833,parking.z),q=project(parking.x,0,parking.z);
  if(!p.visible||Math.hypot(x-p.x,y-p.y)>Math.max(25,Math.abs(p.y-q.y)*1.12))return false;
  book();return true
 }
 function lane(a,g,n){
  const honey=0xe9ac63,beam=0x754932,cream=0xffe3ab,teal=0x257b73;
  const w=n*3.14;
  box(g,beam,0,-.276,.24,w+8,.413,21);
  for(let j=-7;j<=14;j++)box(g,j%2?0xcb8950:0xc87f4b,0,-.075,j*.887,w+8,.146,.873);
  box(g,0xaf4433,0,2.74,-5.23,w+7,6.74,.271);
  for(let j=0;j<n;j++){
   const x=(j-(n-1)/2)*3.14;
   box(g,0xe2aa40,x,.017,-2.59,3.04,.027,3.177);
   box(g,beam,x,2.61,-5.001,2.118,2.14,.176);
   box(g,0xbeeeff,x,2.61,-4.889,1.88,1.96,.097);
   box(g,cream,x,2.61,-4.777,.107,1.97,.153);
   box(g,cream,x,2.66,-4.701,1.98,.128,.132);
   box(g,cream,x,1.58,-4.819,2.294,.163,.472);
   for(let k=0;k<2;k++)box(g,honey,x,1.016+.309*k,-4.176,2.97,.124,.136);
   for(let k=0;k<15;k++){
    const t=k*2.46,u=x+1.37*Math.cos(t),z=-2.621+1.33*Math.sin(t);
    box(g,k%2?0xfad076:0xca8137,u,.041,z,.201,.016,.043).rotation.y=t
   }
   for(const s of [-1,1]){
    const r=x+s*1.131;
    box(g,beam,r,.467,-1.21,.157,.943,.193);
    tube(g,0xffc558,r,.959,-1.21,.149,.153,.152,8);
    for(const y of [.324,.708])box(g,honey,r,y,-2.386,.121,.121,2.29)
   }
   const b=group(g,x+.725,0,-1.482);
   tube(b,teal,0,.179,0,.321,.223,.362,10);
   tube(b,cream,0,.356,0,.331,.322,.083,10);
   tube(b,water()?0x64def6:0x483534,0,.398,0,.274,.274,.038,10)
  }
  for(let i=0;i<=n;i++){
   const x=(i-n/2)*3.14;
   box(g,beam,x,2.543,-4.071,.261,5.21,.258);
   rod(g,beam,[x,3.327,-4.07],[x,5.21,-2.3],.138);
   oval(g,0xffdb7e,x,2.915,-3.956,.303,.486,.338)
  }
  for(const s of [-1,1]){
   box(g,0xa73c31,s*(w/2+2.07),1.721,0,.212,4.31,14);
   for(let j=0;j<3;j++){
    const b=group(g,s*(w/2+.902),.42+.814*j,-1.697);
    box(b,0xf8bb49,0,0,0,1.58,.788,1.228);
    for(const k of [-1,1])box(b,beam,.37*k,0,0,.087,.823,1.242)
   }
  }
  if(bells())makeBell(group(g,0,4.01,-4.638),colours[grade()])
 }
 function sign(a,x,z,y,pal){
  const apple=0xff5552,gold=0xffb832;
  const b=a.object(x,z,g=>{
   if(bonus(pal))for(let j=0;j<5;j++){
    const r=tau*j/5;
    gem(g,gold,.163*Math.sin(r),.163*Math.cos(r),0,.277,.444,.172).rotation.z=-r
   }else{
    for(const s of [-1,1])oval(g,apple,.09*s,.139,0,.293,.356,.186).rotation.z=-s*.611;
    gem(g,apple,0,.012,0,.321,.338,.162)
   }
  },y);
  return b
 }
 function roll(ids){
  if(!active()||!panel.open)return;
  const keep=ids.some(step),back=()=>book();
  const count=ids.length,x0=-(count-1)*1.57,finish=()=>ready()?'All settled!':'Check the list';
  fieldTrip.launch({title:'Breakfast cart',art:'wagon',back,start:[x0,2.816],width:-x0+1.388,depth:3.4,setup:a=>{
   const barn=group(a.scene);
   lane(a,barn,count);a.pack(barn);
   const tray=a.object(0,0,trolley),shade=contact(a.scene,0,0,1.658,1.415,.051);
   const animals=[],mark=new Set();
   let act=-4,feed=false;
   const left=()=>keep?ids.filter(step).length:ids.length-mark.size;
   a.speed=4.861;
   a.blocked=p=>p.z<-.116;
   const brief=()=>left()+' to visit';
   a.labelText=()=>a.won?'Well done!':a.focus?.title||brief();
   a.clue=brief;
   a.placeCamera=(cam,c,portrait)=>{
    cam.position.set(c.x+.679,portrait?5.61:5.31,c.z+(portrait?4.982:5.928));
    cam.lookAt(c.x+.247,1.178,c.z-1.511)
   };
   for(const [index,id] of ids.entries()){
    const x=x0+index*3.14,z=-2.412,pal=farm.pals[id],name=pal.name;
    const rig=herdArt.make(ranch.breed(id),a.scene,id);
    const s=herdArt.size(id);
    rig.root.position.set(x,.056,z);rig.root.scale.setScalar(s);
    const sh=contact(a.scene,x,z,2.47*s,2.36*s,.049);
    const badge=sign(a,x,-2.326,rig.neck*s+(rig.bird?.977:1.265),id);
    const food=a.object(x,-1.356,g=>{
     tube(g,0x824638,0,.081,0,.317,.241,.151,12);
     tube(g,0xf6a23a,0,.164,0,.344,.326,.066,12);
     for(let j=0;j<8;j++)gem(g,j%2?0xfedd58:0xd68525,.214*Math.cos(2.44*j),.207,.183*Math.sin(2.44*j),.157,.153,.134);
     oval(g,0xfdda72,0,.224,0,.309,.138,.296)
    });
    const animal={rig,sh,x,z,badge,food,when:-5,ate:false};
    animals.push(animal);
    const after=what=>{
     act=animal.when=a.time;feed=animal.ate=what===1;
     mark.add(id);
     const text=what===1?'100% full!':what===2?'All clean!':bonus(id)?'+1 '+ranch.kind(id).unit:ranch.mood(id);
     if(!left())a.finish(finish(),back,ready()&&!today()?'Bell time':'Care list');
     else a.praise(text)
    };
    const btn=()=>!keep?'Say hello':needsFeed(id)?'Offer food':'Brush';
    a.point(x,-1.318,btn,()=>{
     if(!keep)return after(0);
     const what=step(id);
     if(!what||!ranch.ids().includes(id))return;
     a.save(()=>{
      if(what===1)status(id).food=100;
      else{status(id).clean=100;ranch.cuddle(id)}
      return true
     },()=>after(what))
    },{title:name,name:'friend',height:1.27,badgeSide:1,badgeHeight:1.964,radius:2.079,approach:{x:x-1.188,z:.226},
     ready:()=>keep?!!step(id):!mark.has(id),
     hint:()=>bonus(id)&&!step(id)?'+1 '+ranch.kind(id).unit:noteFor(id)})
   }
   a.mountPose=()=>{
    const f=quietMotion.matches?0:Math.sin(pi*clamp((a.time-act)/.842,0,1));
    return {reach:f,pat:feed?0:f,kneel:f*.38}
   };
   a.animate=(t,dt,speed)=>{
    const p=a.p;
    tray.position.set(p.x+1.142,.014,p.z+.424);tray.rotation.y=pi-.321;
    tray.rotation.z=quietMotion.matches?0:Math.sin(t*11)*speed*.006;
    shade.position.set(p.x+1.142,.051,p.z+.424);
    for(const [i,r] of animals.entries()){
     const {rig,x,z,badge,food,sh}=r,id=ids[i];
     const visible=Math.abs(x-p.x)<Math.max(5.4,a.cam.aspect*5.5);
     rig.root.visible=sh.visible=visible;
     food.visible=visible&&!needsFeed(id);
     const passed=a.time-r.when,reply=quietMotion.matches?0:Math.max(0,1-passed/1.81);
     badge.visible=visible&&(bonus(id)||!step(id)||reply>.01);
     if(!visible)continue;
     const nibble=r.ate&&passed<1.73?reply*(.744+.238*Math.cos(t*16)):0;
     const hop=r.ate?0:reply*.204*Math.abs(Math.sin(passed*8));
     rig.root.position.y=.055+hop;rig.root.position.z=z+.159*nibble;
     rig.root.rotation.y=clamp((p.x-x)*.21,-.45,.45);
     badge.rotation.y=t?.41*Math.sin(2.16*t):0;
     badge.scale.setScalar(.93+reply*.426);
     herdArt.animate(rig,t?i*1.152+t:0,passed*11,hop*2.36,nibble)
    }
   }
  }})
 }
 valleyBook.add('farm','wagon','Breakfast cart',message,()=>book(),active,()=>active()&&!today()&&(ready()||ranch.ids().some(hungry)));
 return {book,link,park,tap}
})();
