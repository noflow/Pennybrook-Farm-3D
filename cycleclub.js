'use strict';
const cycleClub=(()=>{
 const {get,change,data,page,menu,point,layer,register}=ownWorld;
 const paints=[0xe54332,0x1cb787,0x8756cc,0x2967bd];
 let ridingBike=false,bike,turn=0,finish='';
 const on=()=>ridingBike&&!riding&&!greenroads.driving&&!room&&!voyage;
 function park(){ridingBike=false;if(bike)bike.root.visible=false}
 function model(parent,style){
  const root=group(parent),c=paints[style.colour||0],wheels=[];
  for(const z of [-.706,.706]){
   const w=group(root,0,.446,z);wheels.push(w);
   for(const [r,t,shade] of [[.403,.047,ink],[.352,.023,cream]])ring(w,shade,0,0,0,r,t).rotation.y=pi/2;
   for(let j=0;j<6;j++)rod(w,0xb9ced8,[0,-.34*Math.sin(pi*j/6),-.34*Math.cos(pi*j/6)],[0,.34*Math.sin(pi*j/6),.34*Math.cos(pi*j/6)],.009,5);
   box(w,honey,0,.31,0,.046,.096,.041)
  }
  const axle=[0,.47,0],rear=[0,.45,-.71],seat=[0,1,-.21],front=[0,1.04,.51];
  for(const [a,b] of [[axle,rear],[axle,seat],[axle,front],[rear,seat],[seat,front],[front,[0,.45,.71]],[front,[0,1.34,.45]]])rod(root,c,a,b,.041);
  oval(root,ink,0,1.036,-.21,.41,.161,.424);
  rod(root,ink,[-.441,1.34,.45],[.441,1.34,.45],.039);
  oval(root,honey,.293,1.398,.45,.109);
  ring(root,honey,0,.47,0,.13,.029).rotation.y=pi/2;
  if(style.basket){
   box(root,0xac663b,0,1.09,.856,.685,.42,.499);
   for(let j=-2;j<=2;j++)box(root,honey,j*.144,1.11,1.117,.099,.446,.05);
   for(let j=-1;j<=1;j++)living.flower(root,j*.182,.873,0xff8ead,1.49)
  }
  return {root,wheels}
 }
 function move(dt,pose){
  if(!ridingBike)return;
  if(!on()||work){park();return}
  const style=get().bike;
  if(!bike||finish!==JSON.stringify(style)){
   if(bike)bike.root.removeFromParent();bike=model(world,style);finish=JSON.stringify(style)
  }
  const b=bike.root;b.visible=true;b.position.copy(pos);b.rotation.y=heading;
  turn+=dt*moveSpeed/.435;
  for(const w of bike.wheels)w.rotation.x=turn;
  pose.pedal=quietMotion.matches?0:turn*.52
 }
 function ride(){
  if(ridingBike){park();return book('Bicycle parked.')}
  if(room||work||lift||rise||doorMotion||voyage)return book('Step outside and finish your chore first.');
  closePanel();stopMoving();greenroads.onFoot();dismount();ridingBike=true;
  tell('Pedal with the stick · Run to speed up','boot')
 }
 function shop(msg=''){
  page('Bicycle shop','boot',book,msg);
  const b=get().bike;
  if(!b)return estate.pay('coin','Buy bicycle',35,'Paint, basket and bell included',()=>{data().bike={colour:0,basket:false}},shop);
  option('boot',ridingBike?'Park bike':'Ride now','Use your usual movement controls',ride);
  ['Cherry','Meadow','Grape','Ocean'].forEach((label,i)=>option('flower',label,b.colour===i?'✓ Selected':'Paint frame',()=>change(()=>{b.colour=i},()=>shop(label+' frame.'),shop),b.colour===i));
  option('basket',b.basket?'Remove basket':'Add basket','Flowers included',()=>change(()=>{b.basket=!b.basket},()=>shop(),shop))
 }
 function book(msg=''){
  page('Ride & play','boot',menu,msg);
  if(get().bike)option('boot',ridingBike?'Park bike':'Ride bicycle','Park automatically for farm work',ride);
  option('town','Bicycle shop','Walk to the square',()=>ownWorld.go('bikes'));
  note(seasons[seasonIndex()]+' · Earn a medal in season. Practise any time.');
  sports.forEach(([title,s,art],i)=>{
   const score=get().scores?.[i];
   option(art,title,(score?.medal?'✓ ':'')+seasons[s]+(score?' · Best '+(score.time/10).toFixed(1)+' s':''),()=>intro(i))
  })
 }
 const sports=[
  ['Kite flying',0,'windFlower','Catch three gusts. Follow the flags and let out the line.'],
  ['Canoe race',1,'drop','Paddle between the buoys. Try to beat the red boat in 20 seconds.'],
  ['Ice skating',3,'star','Glide around three hoops. Finish the loop with a spin.'],
  ['Sled run',3,'tent','Steer down the snowy track and through the flags.']
 ];
 function intro(i){
  const [name,s,art,hint]=sports[i];
  page(name,art,book,hint);
  option('boot','Start course','Drag to steer or tap the star. No time limit.',()=>course(i))
 }
 function boat(g,c){
  oval(g,c,0,.32,0,1.27,.581,3.19);oval(g,0xd9893e,0,.46,0,.962,.364,2.84);
  for(const z of [-.924,.924])box(g,honey,0,.613,z,.919,.094,.23)
 }
 function course(i){
  const [title,s,art]=sports[i],back=()=>intro(i),kite=i===0,canoe=i===1,skate=i===2,sled=i===3;
  const path=skate?[[-3,1],[0,-3],[3,1],[0,4]]:[[-2.4,2],[2.4,-.24],[-1.71,-3.19],[1,-5]];
  fieldTrip.launch({title,art,back,ice:i>=2,start:[0,5.23],setup(a){
   living.meadow(a,i>=2);
   let k=0,complete=false;
   const slope=z=>sled?.17*(z+7.5):0;
   if(sled){
    a.object(0,0,g=>{
     const hill=group(g,0,slope(0),0);hill.rotation.x=-Math.atan(.17);
     box(hill,0xe7f6ff,0,-.18,1.5,18,.36,19);
     for(let j=-6;j<=6;j++)for(const side of [-1,1]){
      box(hill,0xc8e6ef,side*(2.8+.63*Math.sin(j)),.016,j,.064,.016,.95);
      gem(hill,0xf7fbff,side*5.81,.063,j,1.55,.68,1.65)
     }
    });
    a.placeCamera=(cam,c)=>{cam.position.y+=slope(c.z);cam.lookAt(c.x,slope(c.z)+.54,c.z-1.27)}
   }
   if(canoe||skate)a.object(0,0,g=>{
    box(g,skate?0x91dced:0x308cc5,0,.072,0,14,.16,16);
    for(let j=0;j<68;j++)box(g,skate?0xd7efff:0x69b6d3,5.9*Math.sin(j*3),.156,6.4*Math.cos(j*5),.579,.01,.052).rotation.y=.236*Math.sin(j)
   });
   const gear=a.object(0,0,g=>{
    if(canoe)boat(g,0x29b892);
    if(sled){
     for(const u of [-1,1])rod(g,0xa93429,[u*.49,.15,-.9],[u*.49,.15,.98],.068);
     for(let j=-2;j<=2;j++)box(g,honey,j*.246,.325,0,.228,.188,1.91)
    }
    if(skate)for(const side of [-1,1]){
     box(g,0x415965,side*.17,.127,.063,.04,.15,.54);
     box(g,0xfee5c7,side*.17,.231,.063,.24,.173,.48)
    }
    if(kite){
     rod(g,cream,[.38,1,.07],[1.216,3.64,-1.5],.014);
     gem(g,0xff4e42,1.216,3.91,-1.5,1.38,1.66,.139);
     gem(g,honey,1.23,3.91,-1.39,.74,.97,.079);
     for(let j=0;j<5;j++)gem(g,0xffbe40,1.27+.08*Math.sin(j),3.14-j*.25,-1.5,.25,.221,.073)
    }
   });
   const rival=canoe&&a.object(2.64,5,g=>boat(g,0xeb493b));
   const challenger=canoe&&valleyWorks.person(11);
   if(canoe){a.scene.add(challenger.root);challenger.root.rotation.y=pi}
   const paddle=canoe&&a.object(0,0,g=>{rod(g,timber,[-1.21,-.53,0],[1.21,.53,0],.046);for(const s of [-1,1])oval(g,honey,s*1.1,s*.48,0,.726,.21,.17).rotation.z=.411});
   const outcome=()=>{
    const time=Math.max(1,Math.round(a.time*10)),medal=s===seasonIndex()&&(!canoe||time<=200);
    a.save(()=>{
     const scores=data().scores??={},last=scores[i];
     scores[i]={time:Math.min(last?.time||time,time),medal:medal||!!last?.medal};return true
    },()=>{
     complete=true;a.finish((time/10).toFixed(1)+' s · '+(medal?'Medal!':canoe&&time>200?'Red wins · Try again!':'Practice complete'),()=>book())
    })
   };
   path.forEach(([x,z],j)=>{
    const flag=a.object(x,z,g=>{
     for(const side of [-1,1]){
      if(canoe)oval(g,honey,side*1.144,.313,0,.49,.67,.49);
      else{box(g,timber,side*1.21,.89,0,.088,1.82,.094);box(g,j%2?0x117c6b:0xeb6144,side*1.36,1.68,0,.59,.379,.096)}
     }
     if(skate)ring(g,0xfac242,0,1.24,0,1.098,.069)
    });
    flag.position.y=slope(z);
    a.point(x,z,kite?'Catch gust':skate?'Spin':canoe?'Paddle':'Push',()=>{
     if(j!==k)return;
     if(j===3)return outcome();
     flag.visible=false;k++;a.praise(kite?'Higher!':skate?'Nice turn!':'Go!')
    },{name:'flag',badgeHeight:slope(z)+1.35,ready:()=>j===k,approach:{x,z},radius:1.19,hint:'Tap to score'})
   });
   a.labelText=()=>complete?'Finish!':(k+1)+' / 4 · '+Math.floor(a.time)+' s';
   a.clue=()=>kite?'Follow the wind':'Go through the flags';
   a.speed=skate?5.3:canoe?3.73:4.62;
   if(kite)a.view={up:6.76,away:8.63,look:1.87};
   a.mountPose=t=>canoe?{seated:true,paddle:Math.sin(6*t)}:sled?{seated:true}:skate?{wave:.49}:undefined;
   a.animate=(t,dt,speed)=>{
    const r=a.farmer.root,p=a.p;
    if(!kite)r.position.y=canoe?.374:slope(p.z)+(skate?.147:.165);
    if(sled){
     a.shadow.position.y=slope(p.z)+.034;
     if(a.focus)a.mark.position.y=slope(a.focus.z)+.107;
     a.speed=4.25+.22*(6-p.z)
    }
    if(skate&&t&&a.time-a.fx<.75)r.rotation.y=(a.time-a.fx)*tau/.75;
    gear.position.copy(p);gear.rotation.y=kite?0:r.rotation.y;
    if(kite&&t)gear.rotation.z=.075*Math.sin(t*2);
    if(canoe){
     rival.position.z=Math.max(-5,5-.5*a.time);
     challenger.root.position.copy(rival.position);challenger.root.position.y=.374;
     challenger.animate(dt,t,0,false,{seated:true,paddle:Math.sin(5*t)});
     paddle.position.set(p.x,1.21,p.z);paddle.rotation.order='YXZ';
     paddle.rotation.y=r.rotation.y+.23*Math.sin(t*6);paddle.rotation.z=-.41+.71*Math.sin(t*6)
    }
    if(sled){gear.position.y=slope(p.z);gear.rotation.order='XYZ';gear.rotation.x=-Math.atan(.17)}
    if(sled&&speed&&!quietMotion.matches)gear.rotation.z=.048*Math.sin(t*5);
    if(a.second!==Math.floor(a.time)){a.second=Math.floor(a.time);a.refresh()}
    if(skate||canoe)a.mark.position.y=.174
   }
  }})
 }
 ownWorld.builders.push(()=>{
  point('bikes','Bicycle shop','boot',19.22,2.11,()=>shop());
  layer(19.22,2.11,()=>openBeds()&&JSON.stringify(get().bike||{}),g=>{
   const m=model(g,get().bike||{});m.root.rotation.y=pi/2;m.root.position.z=-.68;
   for(const side of [-1,1])box(g,timber,side*1.24,1.04,-1.35,.15,2.09,.15);
   box(g,0x30776a,0,2,-1.35,2.82,.51,.166);
   for(let j=-4;j<=4;j++)box(g,j%2?cream:0xe55335,j*.309,2.29,-1.001,.305,.131,1.02).rotation.x=.147;
   for(const side of [-1,1])ring(g,cream,side*.306,1.96,-1.227,.145,.034);
   rod(g,cream,[-.29,1.96,-1.227],[.22,2.11,-1.227],.033)
  })
 });
 register('boot','Ride & play','Bicycles and four sports',book);
 return {on,move,park,book,model}
})();
