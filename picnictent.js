'use strict';
// Three guests bring samples to decorate. Only home cooking uses farm stock.
// The order book belongs to each season, so missed days never reset it.
const picnicTent=(()=>{
 const d=waters.d,el=wardrobeElement,{page}=valleyBook;
 const active=()=>chapter()===9&&!voyage;
 const recipes=dishes.filter(e=>Number.isInteger(e.tent));
 const guest=i=>waters.request(i).name;
 const names=['Bunny','Kitten','Owl','Bear'],faces=['long ears','pointed ears','big eyes','round ears'];
 const helped=(s,i)=>!!d.sweets?.[s]?.[i];
 const count=s=>[0,1,2].filter(i=>helped(s,i)).length;
 const known=s=>count(s)===3;
 const earned=()=>recipes.filter(e=>known(e.tent)).length;
 const open=()=>d.festival===farm.day&&d.seen===3;
 const present=i=>open()&&i<d.visitors;
 const status=()=>waters.fest[seasonIndex()][0]+' · '+(open()?'Picnic '+count(seasonIndex())+' / 3':'Welcome visitors');
 const plan=(s,i)=>[(i+s)%3,(2*i+s+1)%3,(i+2*s+2)%3];
 const rows=[['Berry','Cream','Cocoa'],['Dots','Stripes','Stars'],['Blossom','Bow','Leaf']];
 const wishes=(s,i)=>plan(s,i).map((v,j)=>rows[j][v]);
 function link(){
  if(active())option('supper','Picnic tent',open()?count(seasonIndex())+' / 3 · '+recipes[seasonIndex()].name:'Tour the three stops · '+earned()+' / 4 recipes',()=>book())
 }
 function book(msg=''){
  if(!active())return;
  const s=seasonIndex(),dish=recipes[s];
  page('Picnic tent','supper',()=>waters.visits(),msg);
  note(seasons[s]+' · '+dish.name+' · '+count(s)+' / 3. Decorate a sample for each guest to learn the recipe. The stall brings the food.');
  if(!open()||d.visitors<3)option('sun','Welcome more guests',open()?'Visit the grounds for new arrivals':'Open the gates and finish today’s tour',()=>waters.visits());
  if(open())for(const i of [0,1,2].sort((a,b)=>Number(helped(s,a))-Number(helped(s,b)))){
   option(['build','flower','fish'][i],guest(i)+(helped(s,i)?' ✓':''),present(i)?wishes(s,i).join(' · '):'On the way',()=>order(s,i),!present(i))
  }
  note('Farmhouse recipes · '+earned()+' / 4. Keep them every year.');
  for(let j=0;j<4;j++){
   const n=(s+j)%4,r=recipes[n];
   if(known(n))option(r.key,r.name+' ✓',Object.keys(r.cost).join(' + ')+' · Cook at home',()=>inReach('stove')?dishPage(r):homeTrip('stove'));
   else note(seasons[n]+' · '+r.name+' · '+count(n)+' / 3')
  }
 }
 function order(s,i){
  if(seasonIndex()!==s||!present(i))return book();
  const [cream,pattern,top]=wishes(s,i),dish=recipes[s];
  page(guest(i)+'’s treat',dish.key,()=>book());
  note('“A '+names[s].toLowerCase()+' with '+faces[s]+' for me, please! I’d like '+cream.toLowerCase()+' icing, '+pattern.toLowerCase()+' and a '+top.toLowerCase()+'. Think you can make one?”');
  option(dish.key,'Decorate',helped(s,i)?'Already served · Try again for fun':'Tap the picture that matches each clue',()=>decorate(s,i));
  option('exit','Another order','No timer · Come back this season',()=>book())
 }
 const berry=0xec4e73,cream=0xfff1cd,cocoa=0x693626,gold=0xfbbd39,leaf=0x59a749;
 const icing=[0xfa709b,cream,0x995442],glaze=[0xf2ad5c,0xfb91b4,0xff8a37,0xc88648];
 const ink=0x40222a;
 function cake(g,s){
  tube(g,0x157773,0,.028,0,1.163,1.094,.102,40);
  tube(g,0xfff3cb,0,.092,0,1.112,1.112,.044,40);
  ring(g,0x54b59f,0,.112,0,1.089,.031).rotation.x=pi/2;
  for(let j=0;j<32;j++){
   const t=tau*j/32;
   oval(g,0xfaab5d,.988*Math.sin(t),.125,.988*Math.cos(t),.083,.023,.048).rotation.y=t
  }
  const base=glaze[s];
  if(s===1){
   box(g,0xffcc76,0,.178,.695,.181,.106,.624);
   oval(g,0xebb46d,0,.178,1.018,.183,.103,.151)
  }
  for(let i=0;i<3;i++)tube(g,i===1?cream:base,0,.188+.091*i,.081,.706,.706,i===1?.048:.131,32);
  if(s===2)for(let j=0;j<22;j++){
   const t=j*tau/22;oval(g,0xe7a44d,.692*Math.cos(t),.382,.081+.692*Math.sin(t),.148,.13,.213).rotation.y=-t
  }
  for(const k of [-1,1]){
   if(s===0){
    const p=group(g,k*.293,.339,-.561);p.rotation.y=-k*.27;
    oval(p,base,0,0,0,.326,.273,.91,16);oval(p,0xff8391,0,.128,0,.164,.093,.724,14)
   }
   if(s===1){
    for(const [c,w,z,y] of [[base,.446,-.541,.367],[berry,.269,-.533,.428]]){
     const tri=tube(g,c,k*.452,y,z,w*.62,w*.622,.146,3);
     tri.rotation.y=pi-.217*k
    }
   }
   if(s===3){
    oval(g,base,k*.479,.38,-.464,.494,.206,.521,14);
    oval(g,0xf3bd93,k*.479,.453,-.464,.291,.166,.291,14)
   }
  }
 }
 function face(g,s,c){
  const tone=icing[c],dark=c===2;
  oval(g,tone,0,.402,.074,1.372,.256,1.346,28);
  if(s===3)for(let j=-2;j<=2;j++){
   const length=Math.sqrt(.393-.039*j*j);
   for(const d of [-1,1]){
    const xy=d>0;
    box(g,0xd08538,xy?j*.201:0,.491,.074+(xy?0:j*.201),xy?.041:length*1.96,.058,xy?length*1.96:.041)
   }
  }
  for(const k of [-1,1]){
   const x=k*.267;
   if(s===2||dark)oval(g,cream,x,.537,.055,s===2?.518:.241,.143,s===2?.531:.268,18);
   const w=s===2?.232:.134;
   oval(g,ink,x,.611,.035,w,.117,w*1.16,16);
   oval(g,0xfffaff,x-.023,.676,.003,.058,.051,.06,10);
   oval(g,0xff9c86,x*1.41,.517,.218,.169,.094,.106,14);
   if(s===1)for(let j=0;j<2;j++)rod(g,ink,[k*.353,.567,.213+j*.071],[k*.652,.529,.193+j*.158],.017)
  }
  if(s===2){
   const beak=tube(g,0xffac2f,0,.591,.214,.128,.138,.108,3);beak.rotation.y=0
  }else{
   for(const k of [-1,1])oval(g,0xffdda2,.113*k,.541,.275,.278,.105,.246,14);
   oval(g,ink,0,.631,.213,.155,.094,.122,14);
   oval(g,berry,0,.536,.369,.121,.117,.136);
   for(const k of [-1,1])rod(g,ink,[0,.608,.301],[k*.092,.607,.347],.014)
  }
 }
 function topper(g,i){
  if(i===0){
   for(let j=0;j<6;j++){
    const t=j*tau/6;
    oval(g,berry,.156*Math.sin(t),0,.156*Math.cos(t),.157,.156,.246).rotation.y=t
   }
   oval(g,gold,0,.062,0,.212,.154,.212)
  }else if(i===1){
   for(const side of [-1,1]){
    const b=oval(g,0xf1584d,side*.163,.028,0,.381,.186,.304);b.rotation.y=side*.22;
    oval(g,cream,side*.222,.126,-.041,.072,.062,.072)
   }
   oval(g,0xffc34f,0,.087,0,.207,.163,.219)
  }else{
   for(const side of [-1,1]){
    const l=oval(g,leaf,.137*side,.028,0,.234,.134,.459);l.rotation.y=-side*.719;
    rod(g,0xffec9e,[0,.102,.152],[.231*side,.094,-.121],.015)
   }
  }
 }
 function sprinkles(g,i){
  for(let j=0;j<12;j++){
   const t=j*tau/12,x=1.001*Math.sin(t),z=1.001*Math.cos(t);
   const c=[0xf1545a,0x18aa8f,0xffaa22][j%3];
   if(i===0)oval(g,c,x,0,z,.153,.112,.153);
   else if(i===1)box(g,c,x,0,z,.085,.068,.226).rotation.y=t+.4;
   else for(let k=0;k<5;k++){
    const r=tau*k/5;
    gem(g,c,x+.054*Math.cos(r),0,z+.054*Math.sin(r),.117,.089,.079).rotation.y=-r
   }
  }
 }
 function pic(j,n){
  const red='#e2495d',gold='#ffb62c',leaf='#318853';
  let p='';
  if(j===0)p='<path fill="'+['#ee749a','#ffe8c1','#a45736'][n]+'" d="M5 23c-6-11 10-10 9-20 7 7 15 7 13 20-5 6-17 6-22 0Z"/><path d="M11 21q-1-4 4-5" fill="none" stroke="#fff4d9" stroke-width="3"/>';
  if(j===1)for(let i=0;i<3;i++){
   const x=[9,23,16][i],y=i===2?23:9;
   p+='<g transform="translate('+x+' '+y+')" fill="'+[red,leaf,gold][i]+'">'+(n===0?'<circle r="5"/>':n===1?'<rect x="-2" y="-6" width="5" height="13" rx="2" transform="rotate(29)"/>':'<path d="M0-7 2-2 7-2 3 1 4 6 0 3-4 6-3 1-7-2-2-2Z"/>')+'</g>'
  }
  if(j===2){
   if(n===0)return icon('flower');
   if(n===1)p='<path fill="'+red+'" d="M16 14Q-1-6 3 25L16 19 29 25Q33-6 16 14Z"/><circle cx="16" cy="16" r="5" fill="'+gold+'"/>';
   if(n===2)p='<path fill="'+leaf+'" d="M15 26Q-1 26 4 5Q19 8 15 26ZM18 26Q15 6 28 4Q34 23 18 26Z"/>'
  }
  return '<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="#6b3b27" stroke-width="1.4" stroke-linejoin="round">'+p+'</svg>'
 }
 function setting(a,s){
  const winter=s===3,petals=[0xfc7f95,0xee3b4e,0xf79222,0x328cb3][s],grass=[0x84ba42,0x69ac52,0xf1bc51,0xf3fafd][s];
  a.scene.background.setHex(winter?0xbce1f1:0xa1dffa);a.scene.fog.color.copy(a.scene.background);
  a.object(0,0,g=>{
   box(g,grass,0,-.797,0,80,.271,82);
   box(g,winter?0xdcecf2:0xc79954,0,-.67,0,2.841,.067,21);
   for(let j=-4;j<=4;j++){
    if(!j)continue;
    const x=j*2.8,z=-8-.711*Math.sin(j*7.88);
    tube(g,0x87542b,x,.621,z,.275,.364,2.629);
    if(winter){
     for(let k=0;k<3;k++){
      tube(g,0x22645a,x,1.331+k*1.155,z,.11,1.702-k*.291,2.561);
      tube(g,0xdaf6ff,x,1.727+k*1.155,z,.11,1.186-k*.222,1.882)
     }
    }else{
     gem(g,s===2?0xd76a2e:0x418853,x,1.944,z,3.856,2.746,3.971,1);
     gem(g,s===2?0xeb9835:0x559d41,x,3.436,z,3.279,2.896,3.443,1);
     for(let i=0;i<11;i++)oval(g,petals,x+Math.sin(i*1.3)*1.278,2.942+.739*Math.cos(i*1.996),z+1.27,.222)
    }
   }
   for(const k of [-1,1]){
    for(let j=0;j<6;j++){
     const x=k*(1.79+j*1.709);
     box(g,0xd3965c,x,.014,-4.93,.189,1.339,.171);
     for(const y of [-.34,.295])box(g,0xf6deb0,x+k*.85,y,-4.97,1.751,.191,.119);
     oval(g,petals,x,-.297,-4.211,.761,.697,.718)
    }
    for(const z of [1.556,-1.58])box(g,0x77482a,k*3.757,-.374,z,.281,.749,.28);
    box(g,0x934b2e,k*2.71,1.377,-2.67,.136,4.121,.173);
    for(const y of [.536,1.564,2.41])tube(g,0xffc260,k*2.71,y,-2.67,.134,.134,.071);
    const b=group(g,k*2.689,.026,-.861);
    tube(b,0x137575,0,.159,0,.514,.28,.309,20);
    for(let i=0;i<11;i++){
     const t=i*2.399;
     oval(b,i%2?petals:gold,.311*Math.sin(t),.33+(i%3)*.081,.319*Math.cos(t),.276)
    }
   }
   for(let j=-11;j<=11;j++){
    const y=2.847+.021*j*j,x=j*.406;
    rod(g,0x76412a,[x-.232,y,-2.973],[x+.232,y+.042*j,-2.973],.021);
    tube(g,j%2?petals:cream,x,y-.152,-2.967,.242,.026,.332,4);
    oval(g,0xffdd72,x,y-.366,-2.967,.102)
   }
  })
 }
 function decorate(s,i){
  if(!present(i)||seasonIndex()!==s)return;
  const dish=recipes[s],mix=plan(s,i),list=wishes(s,i),name=guest(i);
  fieldTrip.launch({title:dish.name,art:dish.key,start:[0,0],back:()=>order(s,i),setup:a=>{
   a.blocked=()=>true;a.farmer.root.visible=a.shadow.visible=false;
   setting(a,s);
   a.object(0,0,g=>{
    const cloth=[0x5bbe85,0xe87885,0xd16739,0x4193ad][s];
    box(g,0x88422a,0,-.123,0,8,.202,3.727);
    box(g,cloth,0,-.016,0,7.93,.041,3.699);
    for(let n=-10;n<=10;n++)box(g,0xffdeb4,n*.39,.012,0,.05,.008,3.7);
    for(let k=-4;k<=4;k++)box(g,0xffdeb4,0,.019,k*.39,7.95,.008,.052);
    for(const d of [-1,1]){
     const at=group(g,d*1.62,.025,.23);at.rotation.y=d*.17;
     box(at,0xfff2d1,0,.016,0,.491,.051,1.661);
     tube(at,0xf8ca5e,0,.09,.521,.195,.195,.05);
     oval(at,0x7a4e2b,0,.112,.111,.136,.099,1.197);
     oval(at,0xffae41,0,.116,-.465,.38,.132,.551)
    }
   });
   const who=valleyWorks.person(i);
   who.root.position.set(0,-.64,-2.214);who.root.scale.setScalar(1.42);a.scene.add(who.root);
   a.dispose=()=>who.root.removeFromParent();
   const counter=group(a.scene,0,.036,0);
   const layers=[];
   function layer(fn,y){
    const g=group(counter,0,y,0);fn(g);a.pack(g);layers.push({g,y})
   }
   layer(g=>cake(g,s),0);
   layer(g=>face(g,s,mix[0]),0);
   layer(g=>sprinkles(g,mix[1]),.178);
   layer(g=>{g.position.x=-.352;g.position.z=-.402;topper(g,mix[2])},.594);
   const bar=el(a.pad,'ptChoices');
   bar.setAttribute('role','group');bar.setAttribute('aria-label','Toppings');
   let part=0,at=-2,view='',safe=1,centre=0;
   const buttons=[0,1,2].map(n=>{
    const pick=el(bar,'','','button');pick.onclick=()=>choose(n);return pick
   });
   const clue=()=>part<3?'Add '+list[part]:'All set!';
   a.labelText=()=>a.won?name+' says':name+' · '+Math.min(part+1,3)+' / 3';
   function controls(){
    for(const [n,b] of buttons.entries()){
     b.classList.remove('ptHelp');
     if(part<3)b.innerHTML=pic(part,n)+rows[part][n]
    }
    if(part===3){
     bar.hidden=true;
     if(a.pad.contains(document.activeElement))a.action.focus({preventScroll:true})
    }
    view='';a.message='';a.refresh()
   }
   function help(){
    const b=buttons[mix[part]];
    b.classList.add('ptHelp');b.focus({preventScroll:true});a.message='Try '+list[part];a.refresh()
   }
   function choose(n){
    if(part>=3||!bar.isConnected||a.won||play.paused)return;
    if(n!==mix[part])return help();
    part++;at=a.time;controls()
   }
   function serve(){
    if(!present(i)||seasonIndex()!==s)return book();
    const repeat=helped(s,i);
    const done=()=>a.finish(repeat?'Yummy again!':known(s)?'Recipe learned!':['Just right!','So pretty!','My favourite!'][i],()=>book(known(s)?dish.name+' is in your cookbook.':name+' loved the '+list[2].toLowerCase()+'!'),'Orders');
    if(repeat)return done();
    a.save(()=>{
     const all=d.sweets??={};
     (all[s]??={})[i]=farm.day;
     return true
    },done)
   }
   a.shortcut=k=>{
    if(part<3&&/^[123]$/.test(k)){choose(+k-1);return true}
   };
   a.point(0,0,()=>part===3?'Serve':'Show me',()=>part===3?serve():help(),{noStar:true,hint:clue});
   controls();
   a.animate=(t,dt)=>{
    const u=quietMotion.matches?1:clamp((a.time-at)/.411,0,1);
    for(const [j,l] of layers.entries()){
     l.g.visible=j<=part;
     l.g.position.y=l.y+(j===part?.859*(1-u)*(1-u):0)
    }
    a.busy=u<1;
    counter.rotation.y=a.won?Math.sin(t*2)*.146:0;
    who.root.visible=!!a.won;
    counter.rotation.x=a.won?.221:0;counter.position.y=a.won?.303:.036;
    if(a.won)who.animate(dt,t,0,false,{wave:quietMotion.matches?0:1})
   };
   a.placeCamera=(cam,c,portrait)=>{
    const key=[innerWidth,innerHeight,bar.hidden,!!a.won].join(',');
    if(key!==view){
     const r=a.pad.getBoundingClientRect(),limit=bar.hidden?r.bottom:bar.getBoundingClientRect().top;
     safe=Math.max(80,Math.min(innerWidth*.931,limit-r.top-4));
     centre=(r.top+limit)*.5;view=key
    }
    const dist=innerHeight/(safe*Math.tan(cam.fov*pi/360));
    if(!a.won){
     cam.position.set(0,.235+1.129*dist,.552*dist);
     cam.lookAt(0,.235,0)
    }else{
     cam.position.set(0,2.074+dist*.831,dist*1.982);
     cam.lookAt(0,.691,-.694)
    }
    cam.setViewOffset(innerWidth,innerHeight,0,innerHeight/2-centre,innerWidth,innerHeight)
   }
  }})
 }
 valleyBook.add('town','sun','Open Farm',status,()=>waters.visits(),active,()=>active()&&open()&&!known(seasonIndex()));
 return {book,link}
})();
