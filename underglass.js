'use strict';
// A rain-fed garden sprinkler runs after field pumps. The three-day view
// starts with the same pump forecast. Each charge can spray only one row.
const underGlass=(()=>{
 const {page,shelf}=valleyBook;
 const kit=()=>farm.gardenSpray;
 const ids=k=>[k.start,k.start+1,k.start+2];
 const label=k=>'Plots '+(k.start+1)+'–'+(k.start+3);
 const usable=()=>chapter()>=3&&!voyage;
 const capacity=k=>k.big?5:3;
 function flow(k,rain,dry){
  const fill=Number(rain&&k.tank<capacity(k)),use=Number(!k.pause&&dry.length>0&&k.tank>0&&!rain);
  return {fill,use,left:k.tank+fill-use}
 }
 function dawn(){
  const k=kit();if(!k||k.day===farm.day)return;
  const dry=ids(k).filter(i=>i<openBeds()&&farm.beds[i]&&!ready(farm.beds[i])&&!farm.beds[i].wet);
  const s=flow(k,rains(farm.day),dry);
  k.day=farm.day;k.tank=s.left;k.count=s.use?dry.length:0;k.fill=s.fill;
  if(!s.use)return;
  for(const i of dry){
   const b=farm.beds[i];b.wet=true;if(b.stress==='Wilt')delete b.stress;
   drawBed(i)
  }
 }
 function ahead(){
  const k={...kit()},row=ids(k),f=machinery.ownedFields().find(v=>v.ids.includes(k.start));
  const beds=row.map(i=>farm.beds[i]&&{...farm.beds[i]});
  return waters.outlook().map(({day,irrigated})=>{
   const rain=rains(day),dry=[];
   for(const [n,b] of beds.entries()){
    if(!b||ready(b))continue;
    if(b.wet&&!b.stress)b.age+=b.early&&b.age===seeds[b.id].days-2?2:1;
    if(ready(b))continue;
    b.wet=rain||irrigated.includes(f?.index)||horizon.wet(row[n],day);
    if(!b.wet)dry.push(b)
   }
   const s=flow(k,rain,dry);k.tank=s.left;
   if(s.use)for(const b of dry)b.wet=true;
   const how=rain?s.fill?'Rain · Catch 1':'Rain · Full':s.use?'Spray '+dry.length:dry.length?'Water by hand':'No spray needed';
   return dateOf(day)+' · '+how+' · '+s.left+' left'
  })
 }
 function marker(p,i){
  const k=kit();if(!k||i!==k.start+1)return;
  const color=k.pause?0x998684:k.tank?0x2ab5c7:0xec692b;
  tube(p,0x275657,0,.386,.652,.052,.064,.412);
  tube(p,0xffffff,0,.612,.652,.115,.072,.148);
  for(const s of [-1,1]){
   rod(p,0x275657,[0,.645,.652],[s*.184,.666,.652],.032);
   tube(p,color,s*.18,.711,.652,.052,.048,.089)
  }
  oval(p,color,0,.751,.652,.13)
 }
 function tweak(action,success){
  const last=kit().start;
  const ok=estate.saveChange(()=>{action(kit());return true});
  if(ok){
   for(const j of new Set([last+1,kit().start+1]))if(j<openBeds())drawBed(j);
   dirty=true
  }
  water(ok?success:estate.retry())
 }
 function choose(){
  page('Move sprinkler','drop',()=>water());
  note('Choose a row for tomorrow morning. Your stored water comes with you.');
  for(let i=0;i+2<openBeds();i+=3){
   const row=ids({start:i}),n=row.filter(j=>farm.beds[j]&&!ready(farm.beds[j])).length;
   option('sprout',label({start:i})+(i===kit().start?' ✓':''),n+' growing · '+fields[Math.floor(i/6)].name,()=>tweak(k=>k.start=i,'Moved for tomorrow.'),i===kit().start)
  }
 }
 function water(msg=''){
  if(!usable())return;
  page('Garden sprinkler','drop',()=>shelf('farm'),msg);
  const k=kit();
  if(!k){
   note('Set it over three garden beds. One pour from your can waters that row next morning if the crops need it. Rain adds a free pour.');
   note('Supplies · '+owned('wood')+' wood · '+owned('rock')+' stone · '+farm.coins+' coins');
   const cost={wood:1,rock:1};
   const b=option('build','Make sprinkler · 18 coins','1 wood and 1 stone · 3 pours',()=>{
    if(!b.isConnected||kit()||farm.coins<18||!canMake(cost))return;
    const ok=estate.saveChange(()=>{
     paySupplies(cost);farm.coins-=18;
     farm.gardenSpray={start:0,tank:0,day:farm.day};return true
    });
    if(ok){drawBed(1);dirty=true}
    water(ok?'Made it! Pour in water and choose your row.':estate.retry())
   },farm.coins<18||!canMake(cost));
   return
  }
  note(label(k)+' · '+k.tank+'/'+capacity(k)+' stored · '+farm.water+' in your can');
  if(k.day===farm.day&&(k.count||k.fill))note(k.fill?'Rain topped up your tank this morning.':'Watered '+k.count+' this morning.');
  const top=Math.min(capacity(k)-k.tank,farm.water);
  if(top>0)option('can','Fill tank · '+top+(top===1?' pour':' pours'),'Use water from your can',()=>tweak(t=>{t.tank+=top;farm.water-=top},'Water stored for tomorrow.'));
  else if(!farm.water)option('can','Refill your can','Walk to the river',()=>goTo('water'));
  else note('Tank full');
  option('sprout','Move sprinkler',label(k)+' · One row at a time',choose);
  option('drop',k.pause?'Switch on':'Pause spraying',k.pause?'Starts again tomorrow':'Save water for later',()=>tweak(t=>t.pause=!t.pause,k.pause?'Ready for sunrise.':'Rain still fills the tank.'));
  note('Next three mornings with these crops and today’s care');
  for(const line of ahead())note(line);
  if(!k.big)estate.pay('build','Bigger tank',32,'Store up to 5 pours',()=>{k.big=true},water)
 }
 const d=farmworks.d;
 const big=()=>!!d.sites.glass;
 const cap=()=>big()?south.powered()?10:6:farm.coldFrame?2:0;
 const readyCount=()=>d.green.filter(ready).length;
 const allowed=()=>!voyage&&(chapter()>=5||!!cap());
 const materials={wood:2,rock:1};
 const canBuild=()=>allowed()&&!cap()&&farm.coins>=30&&canMake(materials);
 function house(msg=''){
  if(!allowed())return;
  page('Under glass','sun',()=>shelf('farm'),msg);
  if(!cap()){
   note('Make a small greenhouse with two beds. Save seeds for winter. Warm glass keeps the rain in and frost out.');
   note('You have '+farm.coins+' coins · '+owned('wood')+' wood · '+owned('rock')+' stone');
   option('build','Build greenhouse · 30 coins','2 wood and 1 stone · Pay when finished',build,!canBuild())
  }else{
   note((big()?'South Plains greenhouse':'Cottage greenhouse')+' · '+d.green.filter(Boolean).length+'/'+cap()+' growing · '+readyCount()+' ready');
   option('sun','Walk inside','Plant and pick at the benches',()=>visit());
   option('apple','Tropical benches','Design a mango and pineapple garden',()=>homemade.glass());
   note('Stored seeds grow in all seasons. Mist waters every bed. '+(big()&&south.powered()&&south.water(360)?'Water and power add an extra stage every second night.':'Growth takes one stage each night.'));
   for(const [i,b] of d.green.entries())if(b){
    const s=seeds[b.id];
    option(s.icon,'Bed '+(i+1)+' · '+s.name,ready(b)?'Walk over to pick':b.age+' / '+s.days+' stages · See growth',()=>visit(i))
   }
   if(big())option('sprout','All benches','Manage from the greenhouse list',()=>farmlife.glass())
  }
  if(!big()&&chapter()>=9)option('build','Upgrade on South Plains','Carry your plants into 6 beds, or 10 with power',()=>south.plan(10,'Choose Greenhouse.','glass'))
 }
 function frame(a,z,width=3.62){
  return a.object(0,z,g=>{
   for(const s of [-1,1]){
    box(g,0x357161,width*s,1.68,0,.167,3.36,.161);
    rod(g,0x387966,[width*s,3.27,0],[0,4.78,0],.112);
    box(g,0xc29958,s*(width-.12),1.46,0,.145,.17,.124)
   }
   box(g,0x357161,0,3.21,0,width*2,.118,.114)
  })
 }
 function build(){
  if(!canBuild())return;
  fieldTrip.launch({title:'Raise the glass',art:'build',back:()=>house(),start:[0,4.78],width:5,depth:4.85,
   build:a=>{
    const g=group(a.scene);
    box(g,0x90bd60,0,-.26,0,40,.5,40);
    const r=brushSeed(729);
    for(let i=0;i<25;i++)valleyWorks.pine(g,(i%2?-1:1)*(6+r()*6),r()*15-10,.75+r()*.66,false);
    for(let i=0;i<5;i++)box(g,0xccb682,0,.001,i-2,7.43,.064,.97);
    for(const s of [-1,1])for(let i=0;i<5;i++)box(g,0xa46034,s*3.606,.094,i-2,.33,.182,.98);
    a.pack(g)
   },setup:a=>{
    const parts=[frame(a,-2),frame(a,2),a.object(0,0,g=>{
     for(const s of [-1,1]){
      box(g,0x7bd2d0,s*1.8,4.02,0,4,.085,4.389).rotation.z=-s*.396;
      for(let i=0;i<4;i++)box(g,0xb8ebdf,s*3.613,1.64,i-1.5,.109,3.07,.97);
      box(g,0x2b685b,s*3.61,3.31,0,.16,.158,4.559)
     }
     box(g,0x215948,0,4.83,0,.25,.21,4.59)
    })];
    for(const g of parts)g.visible=false;
    let n=0;const words=['Lift frame','Add door','Fit glass'];
    a.clue=()=> 'Follow the star';a.labelText=()=>n+' / 3 pieces';
    const spots=[[-3.6,-2],[3.6,2],[-3.6,2]];
    for(const [i,[x,z]] of spots.entries()){
     a.point(x,z,words[i],()=>{
      const show=()=>{parts[i].visible=true;n++;a.praise('Nice work!')};
      if(i<2)return show();
      a.save(()=>{
       if(!canBuild()||!paySupplies(materials))return false;
       farm.coins-=30;farm.coldFrame=farm.day;return true
      },()=>{show();a.finish('Greenhouse built!',()=>house('Two beds are ready.'))})
     },{name:'frame',ready:()=>n===i,approach:{x:x<0?-4.25:4.25,z:z+1.21},hint:words[i]})
    }
   }
  })
 }
 function indoor(a,rows){
  const back=3.14-rows*2.53,wall=group(a.scene),length=6.41-back;
  box(wall,0x92cb79,0,-.412,0,48,.78,48);
  const r=brushSeed(718);
  for(let i=0;i<16;i++)valleyWorks.pine(wall,(i%2?-1:1)*(5+r()*6),back-4+r()*7,.59+r()*.74,false);
  box(wall,0x71533a,0,-.106,back+length*.5,7.36,.162,length);
  for(let j=0;j<rows*3+5;j++){
   const z=back+.43+j*.849;
   box(wall,0xb48c63,0,-.085,z,7.36,.165,.813);
   for(let i=-1;i<=1;i++)box(wall,(i+j)%2?0xdbb685:0xe1c597,i*.68,.006,z,.655,.035,.813)
  }
  frame(a,back);
  for(const s of [-1,1]){
   for(let j=0;j<rows+1;j++){
    const z=back+j*2.53;
    box(wall,0x336a61,s*3.62,1.52,z,.136,3.03,.122);
    box(wall,0xa2d6cc,s*3.62,1.51,z+1.27,.095,2.88,2.46);
    for(const h of [.5,1.74,2.97])box(wall,0x366257,s*3.62,h,z+1.29,.145,.105,2.58);
    box(wall,0xe9fbde,s*3.56,2.36,z+1.53,.037,.085,1.44).rotation.x=.54;
    const x=s*3.04;
    for(let b=0;b<4;b++){
     const dx=x+.25*Math.sin(b),q=z+.38+b*.542,h=.74+.27*Math.cos(b*2+z);
     tube(wall,0xc56035,dx,.34,q,.251,.137,.46);
     rod(wall,0x358641,[dx,.57,q],[dx,h+.43,q],.034);
     for(let k=0;k<4;k++){
      const l=k*pi/2;
      oval(wall,b%2?0xf49164:0xffda45,dx+.118*Math.cos(l),h+.47,q+.117*Math.sin(l),.214,.19,.21)
     }
     oval(wall,cream,dx,h+.55,q,.191)
    }
   }
   for(let j=0;j<3;j++){
    const x=s*(j+.5)*1.16;
    box(wall,0x9bdcdb,x,1.58,back,1.126,3,.083);
    box(wall,0x2e5d50,s*1.16*j,1.6,back,.066,3.23,.102);
    box(wall,0xe2f7ee,x,2.33,back+.051,.97,.075,.04).rotation.z=.8
   }
   tube(wall,0x265d59,s*2.87,2,back+length*.5,.061,.06,length).rotation.x=pi/2;
   for(let i=0;i<rows;i++){
    const z=1.78-i*2.53;
    rod(wall,0x385749,[2.87*s,2,z],[s*2.32,2,z],.044);
    tube(wall,0xf4ae31,2.32*s,1.93,z,.06,.137,.102)
   }
  }
  box(wall,0x275f57,0,1.48,back+.04,7.16,.111,.113);
  a.pack(wall);
  const spray=Array.from({length:rows*6},()=>oval(a.scene,0xbaf6ff,0,0,0,.049,.098,.047));
  a.animate=t=>spray.forEach((o,i)=>{
   const p=(t*1.11+i*.323)%1;o.visible=t>0&&p<.85;
   o.position.set((i%2?1:-1)*(2.32-p*.58),1.83-p*p*1.458,1.78-Math.floor(i/6)*2.53+Math.cos(i*1.82)*p*.69)
  })
 }
 function visit(index=-1,back=()=>house()){
  if(!cap()||!allowed())return;
  const last=d.green.reduce((n,b,i)=>b?i+1:n,0);
  const n=Math.max(last,cap()),rows=Math.ceil(n/2);
  fieldTrip.launch({title:'Under glass',art:'sun',back,start:[0,4.56],depth:Math.max(5,rows*2.53-2.55),width:.83,
   build:a=>indoor(a,rows),setup:a=>{
    a.view={up:5.49,away:6.49,look:.936};
    a.blocked=p=>p.z<1.18-(rows-1)*2.53||p.z>4.63;
    const order=Array.from({length:n},(_,i)=>i).filter(i=>i<cap()||d.green[i]);
    const rank=i=>i===index?-1:ready(d.green[i])?0:!d.green[i]?1:2;
    order.sort((i,j)=>rank(i)-rank(j));
    a.labelText=()=>readyCount()+' ready · '+cap()+' beds';
    a.clue=()=> 'Tap a bed to walk';
    for(const i of order){
     const b=d.green[i],s=b&&seeds[b.id],side=i%2?1:-1,x=side*1.91,z=1.78-Math.floor(i/2)*2.53;
     const free=!b&&d.green.filter(Boolean).length<cap();
     const plant=b&&a.object(x,z,g=>crop(g,b.id,b.age),.307);
     a.object(x,z,g=>{
      for(const m of [-1,1]){
       box(g,0xe6a860,m*.776,.267,0,.125,.54,1.73);
       box(g,0xba6d41,0,.267,m*.798,1.58,.54,.126);
       box(g,0x7f452b,0,.48,m*.875,1.59,.058,.027)
      }
      box(g,0x69402b,0,.323,0,1.49,.275,1.51);
      if(!b)for(let j=0;j<2;j++)box(g,cream,0,.492,0,j?.52:.116,.05,j?.116:.52);
      if(ready(b))for(let j=-1;j<=1;j++)gem(g,0xffec71,j*.236,.32,.875,.125,.153,.071)
     });
     const text=ready(b)?'Pick '+(1+farmworks.extra(b))+' '+s.name:b?s.name+' · '+b.age+'/'+s.days+' stages':free?'Choose a seed':'Needs power';
     a.point(x,z,b?ready(b)?'Pick':'See growth':'Plant',()=>{
      if(ready(b)){
       a.save(()=>take(i,b),()=>{plant.visible=false;a.finish(text.replace('Pick ','Picked '),()=>visit(-1,back))});
       return
      }
      if(b){
       page(s.name,s.icon,()=>visit(i,back));
       cropView.attach(b.id,b);note('Mist waters your bed every morning.');
       option('sun','Back to the benches','Under glass',()=>visit(i,back));return
      }
      chooseSeed(i,back)
     },{name:'bed '+(i+1),hint:text,height:1.19,radius:1.49,approach:{x:side*.771,z:z+.247},ready:()=>!!b||free})
    }
    if(index>=0)a.go(a.target())
   }
  })
 }
 function take(i,b){
  if(!b||d.green[i]!==b||!ready(b))return false;
  farm.goods[b.id]+=1+farmworks.extra(b);farm.harvest++;
  farm.agriculture.picked[b.id]=(farm.agriculture.picked[b.id]||0)+1;
  d.green[i]=null;return true
 }
 function plantAt(i,id){
  if(i>=cap()||d.green[i]||!farm.stock[id]||d.green.filter(Boolean).length>=cap())return false;
  while(d.green.length<i)d.green.push(null);
  farm.stock[id]--;d.green[i]={id,age:0,strain:d.variety};return true
 }
 function chooseSeed(i,back,msg=''){
  page('Bed '+(i+1),'sprout',()=>visit(i,back),msg);
  note('Choose one seed. Every season works here.');
  seeds.forEach((s,id)=>{
   if(!farm.stock[id])return;
   const pick=option(s.icon,'Plant '+s.name,farm.stock[id]+' left · '+s.days+' stages',()=>{
    if(!pick.isConnected)return;
    const ok=estate.saveChange(()=>plantAt(i,id));
    if(!ok)return chooseSeed(i,back,canSave?'Try a free bench.':estate.retry());
    visit(i,back)
   })
  });
  if(!farm.stock.some(Boolean))note('Save a packet from Clover Seeds for this bed.');
  option('sun','Leave it empty','Back to the benches',()=>visit(i,back))
 }
 valleyBook.add('farm','drop','Garden sprinkler',()=>kit()?label(kit())+' · '+kit().tank+' pours':'Water one row at sunrise',()=>water(),usable);
 valleyBook.add('farm','sun','Under glass',()=>cap()?readyCount()+' ready · '+cap()+' beds':'Build a little greenhouse',()=>house(),allowed,()=>readyCount()>0);
 return {indoor,dawn,marker,water,ahead,house,visit,take,plantAt,cap}
})();
