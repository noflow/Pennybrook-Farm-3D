'use strict';
// Practise the farm gestures on a patch of grass with the working dog.
// Nothing in the yard changes the farm clock, inventory or position.
const firstWalk=(()=>{
 const el=wardrobeElement;
 function link(back){
  if(!voyage)option('pawPrint','First walk'+(farm.play.firstWalk?' ✓':''),'Try the controls with '+farmDogs.name(),()=>intro(back))
 }
 function intro(back,msg=''){
  valleyBook.page('First walk','pawPrint',back,msg);
  note(farmDogs.name()+' lost a ball. Can you find it? You can use one finger. The farm clock waits for you.');
  option('boot','Start practice','Walk, look around, jump and play',()=>start(back));
  option('menu','Kids & controls','Bigger buttons or left-handed play',()=>helpingHands.settings());
  if(!openBeds())option('sprout','Dig three beds','Go straight to the farm',()=>{closePanel();growing.next()})
 }
 function end(back){
  valleyBook.page('First walk','star',back);
  note('You found the ball! '+farmDogs.name()+' is ready for an adventure.');
  if(!openBeds())option('sprout','Dig three beds','Try the big button on the farm',()=>{closePanel();growing.next()});
  else option('orders','My journal','Choose what to do next',()=>valleyBook.open());
  option('boot','Play again','Practise at your own pace',()=>start(back));
  option('exit','Back to the farm','Keep playing',closePanel)
 }
 function park(a){
  a.scene.background.set(0x9ae2ee);
  const r=brushSeed(85),g=group(a.scene);
  box(g,0x99c868,0,-.18,0,110,.36,110);
  for(let i=0;i<34;i++){
   const t=i*2.399,d=21+r()*13;
   gem(g,i%2?0x77b386:0x77a980,d*Math.sin(t),-1.1,d*Math.cos(t),14,6+r()*10,13,1)
  }
  for(let i=0;i<30;i++){
   const t=tau*i/30,x=Math.sin(t),z=Math.cos(t);
   const post=group(g,7*x,0,7*z);post.rotation.y=t;
   box(post,0xaf6934,0,.441,0,.216,.882,.213);
   box(post,0xffdb91,0,.91,0,.24,.071,.243);
   for(const y of [.33,.66])box(post,0xefbd7b,.73,y,-.058,1.5,.169,.128).rotation.y=.1;
   if(i%3===2){
    const h=1.6+r()*1.9;
    tube(post,0x835436,0,h*.5,9,.153,.284,h);
    for(let j=0;j<4;j++){
     const f=j*pi*.5;
     gem(post,[0x498746,0x87b943,0x6ba441,0x539347][j],Math.sin(f),h+.484*j,9+Math.cos(f),3.139,3.128,3.165,1)
    }
   }
   for(let k=0;k<3;k++)gem(post,[0xfffbd9,0xf27678,0xffcb35][k],r()-.5,.252,-.55-r()*.36,.178);
   oval(post,0x72a449,0,.011,-.414,1.947,.018,1.08)
  }
  for(let i=0;i<54;i++){
   const t=r()*tau,d=1+4.8*r();
   oval(g,i%2?0x8bbc58:0x9fcd6d,d*Math.cos(t),.009,d*Math.sin(t),.6+r(),.012,.43+r())
  }
  a.pack(g)
 }
 function start(back){
  if(!panel.open||voyage)return;
  fieldTrip.launch({title:'First walk',art:'pawPrint',back:()=>intro(back),width:4.43,depth:4.43,start:[0,3.14],build:park,setup:a=>{
   panel.classList.add('pwYard');
   const controls=el(content,'pwKeys'),stick=el(controls,'pwStick'),thumb=el(stick,'');
   const key=(cls,name,art)=>{
    const b=el(controls,cls,'','button');
    b.setAttribute('aria-label',name);b.innerHTML=icon(art);return b
   };
   const hop=key('pwHop','Jump','jump'),run=key('pwFast','Run','boot');
   controls.append(a.action);
   stick.setAttribute('aria-label','Movement stick');stick.setAttribute('role','group');
   a.pad.setAttribute('aria-label','Tap grass to walk. Drag to look. Move with arrows or WASD, jump with Space, act with E.');
   const fit=()=>helpingHands.rehearsal([stick,a.action,hop,run]);
   fit();
   const resize=()=>{if(controls.isConnected)fit()};
   addEventListener('resize',resize);
   const ball=a.object(1.08,-.426,g=>{
    oval(g,0xec453c,0,0,0,.629,.63,.629,16);
    ring(g,0xffebc1,0,0,0,.305,.042).rotation.x=pi*.5;
    oval(g,0xffedb0,-.129,.149,.243,.119,.121,.093)
   },.328);
   const shadow=contact(a.scene,1.08,-.426,1.09,.948,.042);
   const pup=a.dog(),dog=pup.dog.root,target=pup.target={x:-2.6,z:-2.38};
   dog.position.set(target.x,0,target.z);
   let stage=0,fast=false,held=null,air=0,turn=0,lastX=0,lastY=0,drop,from;
   a.orbit=0;
   let elevation=.473;
   const active=()=>controls.isConnected&&panel.open&&!play.paused;
   function pace(){
    a.speed=helpingHands.pace()*(fast?5.85:3.18);run.setAttribute('aria-pressed',String(fast))
   }
   pace();
   run.onclick=()=>{fast=!fast;pace()};
   const reset=a.resetStick=()=>{held=null;thumb.style.transform='';a.steer=null};
   const steer=e=>{
    if(held!==e.pointerId||!active()||a.won)return;
    const xy=helpingHands.axis(stick,thumb,e);
    a.steer=Math.hypot(...xy)>.1?xy:null;
    a.to=null;a.message='';a.refresh()
   };
   stick.onpointerdown=e=>{
    if(held!=null||e.button!==0)return;
    held=e.pointerId;stick.setPointerCapture(held);steer(e)
   };
   stick.onpointermove=steer;
   stick.onpointercancel=stick.onlostpointercapture=stick.onpointerup=e=>{if(held===e.pointerId)reset()};
   const pause=()=>{reset();a.keys.clear();a.to=null;a.drag=null};
   const sys=$('#system');
   const observer=new MutationObserver(()=>{if(sys.open)pause();else if(controls.isConnected){fit();pace();a.refresh()}});
   observer.observe(sys,{attributes:true,attributeFilter:['open']});
   a.dispose=()=>{observer.disconnect();removeEventListener('resize',resize)};
   a.pad.addEventListener('pointerdown',()=>{lastX=lastY=0});
   a.look=(x,y)=>{
    const dx=x-lastX,dy=y-lastY;lastX=x;lastY=y;
    a.orbit-=dx*.0068;elevation=clamp(elevation+dy*.005,.218,1.021);
    if(stage===1){
     turn+=Math.hypot(dx,dy);
     if(turn>=36){stage=2;a.praise('Good looking! Now jump.')}
    }
    a.draw=1
   };
   a.beforeWalk=it=>{
    reset();
    if(stage===3&&it?.name==='pup'){
     const side=Math.sin(a.orbit)*1.265-Math.cos(a.orbit)*1.51;
     if(Math.abs(side)<1.46)a.orbit=-.525;
     elevation=clamp(elevation,.385,.72)
    }
   };
   a.placeCamera=(cam,c,portrait)=>{
    const d=(portrait?7.91:7.55)*Math.cos(elevation);
    cam.position.set(c.x+d*Math.sin(a.orbit),1.19+Math.sin(elevation)*7.63,c.z+d*Math.cos(a.orbit));
    cam.lookAt(c.x,portrait?1.16:1.41,c.z)
   };
   function jump(){
    if(!active()||air||a.won)return;
    air=.001;a.busy=true;
    if(stage===2){
     stage=3;a.to=null;reset();
     a.praise('Find your pup!')
    }
   }
   hop.onclick=jump;
   const look=()=>{
    a.orbit=-.525;elevation=.388;
    if(stage===1){stage=2;a.praise('Now try a jump.')}
    a.draw=1
   };
   a.shortcut=(k,e)=>{
    if(![' ','e','c'].includes(k)||e.target.closest?.('button')&&k===' '&&e.target!==a.action)return false;
    if(!e.repeat){if(k===' ')jump();else if(k==='c')look();else a.action.click()}
    return true
   };
   a.point(1.08,-.426,'Pick up',()=>{
    stage=1;reset();a.praise('Drag the grass or tap Turn')
   },{height:.691,name:'ball',hint:'Tap Pick up',ready:()=>stage===0});
   a.point(0,0,'Turn',look,{noStar:true,radius:12,ready:()=>stage===1,hint:'Drag the grass to look'});
   a.point(0,0,'Jump',jump,{noStar:true,radius:12,ready:()=>stage===2,hint:'Tap the up arrow'});
   a.point(target.x,target.z,'Roll ball',()=>{
    reset();
    a.save(()=>{
     farm.play.firstWalk??=farm.day;
     return true
    },()=>{
     drop=a.time;from=ball.position.clone();stage=4;
     a.finish('Four steps done!',()=>end(back),'Next')
    })
   },{name:'pup',badgeSide:-1,height:1.17,radius:2.245,approach:{x:-1.09,z:-1.115},hint:'Share the ball'});
   a.labelText=()=>['1 · Walk','2 · Look','3 · Jump','4 · Play','Well done!'][stage];
   a.clue=()=>stage===0?'Tap grass or use the stick':stage===3?'Follow the star':'Try the big button';
   a.step=dt=>{
    if(air){air+=dt;if(air>=.782)air=0}
    a.busy=!!air||stage===4&&a.time-drop<1
   };
   a.mountPose=()=>{
    const lift=Math.max(0,air*7.82-10*air*air);
    a.farmer.root.position.y=lift;
    return {air:easeInto(0,1.15,lift),wave:stage===4&&!quietMotion.matches?.8:0}
   };
   a.animate=t=>{
    const p=a.p;
    dog.rotation.y=Math.atan2(p.x-target.x,p.z-target.z);
    if(stage===4){
     const progress=quietMotion.matches?1:clamp((a.time-drop)*1.3,0,1);
     ball.position.copy(from).lerp(V(target.x+.396,.321,target.z+.413),progress);
     ball.rotation.x=progress*-5.8
    }else if(stage){
     const turn=a.farmer.root.rotation.y;
     ball.position.set(p.x+.534*Math.cos(turn)+.354*Math.sin(turn),1.014+a.farmer.root.position.y,p.z-.534*Math.sin(turn)+.354*Math.cos(turn))
    }else ball.position.y=.379+.071*Math.cos(t*3.1);
    shadow.position.set(ball.position.x,.043,ball.position.z);shadow.visible=!stage||stage===4;
    if(stage===4)a.mark.visible=false;
   }
  }})
 }
 return {link,intro}
})();
