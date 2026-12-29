'use strict';
const secretWild=(()=>{
 const {marks,text,sheet,animals}=secrets;
 function camp(a){
  const x=-8,z=2,step=()=>marks().campDay===farm.day?3:marks().fireDay===farm.day?2:marks().pitchDay===farm.day?1:0;
  const tent=a.object(x-.53,z-1.79,g=>{
   box(g,0xa54b39,0,.112,0,2.44,.13,2.48);
   for(const s of [-1,1]){
    box(g,0xe97839,s*.61,.923,0,.13,2.13,2.81,s*.622);
    rod(g,0xffdc95,[0,1.79,1.38],[s*1.76,.1,1.79],.025);
    tube(g,0x623f2b,s*1.76,.18,1.79,.065,.065,.39)
   }
   rod(g,0x713b21,[0,1.79,-1.53],[0,1.79,1.54],.084);
   box(g,0x2ebbb4,0,.22,.45,1.21,.132,1.81);
   oval(g,0xffebc2,0,.36,-.077,1.04,.27,.54);
   secretLand.lantern(g,-1.27,.54,1.28)
  });
  a.solid(x-.53,z-1.79,1.38,1.41);
  a.object(x,z,g=>{
   for(let j=0;j<11;j++)oval(g,0x715d50,.59*Math.cos(j*tau/11),.15,.59*Math.sin(j*tau/11),.37,.27,.31);
   for(const s of [-1,1])rod(g,0x703c1a,[-.38,.23,-.28*s],[.38,.23,.28*s],.127)
  });
  const stove=a.object(x,z,g=>{
   for(const s of [-1,1])rod(g,0x463122,[.77*s,.1,0],[0,1.36,0],.062);
   rod(g,0x302d2c,[0,.85,0],[0,1.34,0],.037);
   tube(g,0x3c4150,0,.725,0,.34,.256,.334);
   tube(g,0xe4ac4f,0,.9,0,.31,.31,.032);
   for(let j=0;j<4;j++)oval(g,j%2?0x8fa337:0xed5531,.16*Math.sin(j*2),.92,.17*Math.cos(j*2),.126,.07,.11)
  });
  const flames=Array.from({length:7},(_,j)=>gem(a.scene,j%2?0xffb82a:0xff6817,x+.32*Math.cos(j),.42,z+.27*Math.sin(j),.32,.56,.27));
  const sky=a.scene.background.clone(),mist=a.scene.fog.color.clone(),lights=a.scene.children.filter(l=>l.isLight).map(l=>[l,l.intensity,l.color.clone(),l.groundColor?.clone()]);
  const lamp=new T.PointLight(0xffac42,8,7);lamp.position.set(x,1.31,z+.43);a.scene.add(lamp);
  let dawn=false,dim;
  const night=()=>step()>=1&&!dawn;
  const moths=Array.from({length:36},(_,j)=>gem(a.scene,0xfffa7e,-9+18*(j*.34%1),1.14,-6+12*(j*.67%1),.085,.115,.085));
  const owl=wildModel(4);a.scene.add(owl.root);
  owl.root.position.set(x-.59,1.85,z-1.12);
  a.effects.push(t=>{
   const n=step(),dark=night();
   if(dim!==dark){
    dim=dark;
    a.scene.background.copy(sky);a.scene.fog.color.copy(mist);
    if(dark){a.scene.background.setHex(0x112652);a.scene.fog.color.setHex(0x353164)}
    a.scene.fog.near=dark?8:24;a.scene.fog.far=dark?32:70;
    for(const [l,v,c,g] of lights){
     l.intensity=v*(dark?.326:1);l.color.copy(c);if(g)l.groundColor.copy(g);
     if(dark){l.color.setHex(0x8faaff);l.groundColor?.setHex(0x8674da)}
    }
   }
   tent.visible=n>0;stove.visible=lamp.visible=n>=2;
   owl.root.visible=dark;owl.units.head.rotation.y=.65*Math.sin(t);
   for(const [j,f] of flames.entries()){f.visible=n>=2;f.scale.y=.53+.16*Math.sin(t*6+j)}
   for(const [j,m] of moths.entries()){m.visible=dark;m.position.y=1.37+.64*Math.sin(j+t*1.6);m.scale.setScalar(.133+.06*Math.cos(j+t*2))}
  });
  const seenTrack=()=>a.stops.tracks.ready()?a.stops.tracks:a.stops.camera;
  function meal(carrot){
   a.job('kneel',1.33,()=>a.commit((d,m)=>{
    if(step()!==2||carrot&&!farm.goods[0])return false;
    if(carrot)farm.goods[0]--;
    m.campDay=farm.day;d.meals=(d.meals||0)+1;living.data().camp=true;
    farm.coins+=carrot?12:4
   },'Dinner under the stars!',()=>sheet(a,'Dinner is ready',(p,row)=>{
    text(p,(carrot?'Carrot stew · +12 coins':'Wild herb soup · +4 coins')+' and one meal toward your cooking star.');
    text(p,'An owl has landed on the tent! Fireflies are lighting the way to the stag.');
    row('pawPrint','Track the stag',()=>a.follow(seenTrack()),'Look for prints on the east path',true);
    row('wood','Old oak treehouse',()=>wildPaths.oak(),'See what you can build');
    row('sun','Bring back daylight',()=>{dawn=true},'Stay on day '+farm.day)
   })))
  }
  a.stop('camp',x,z,'tent',()=>['Pitch tent','Light campfire','Cook dinner',night()?'Bring back daylight':'Explore at night'][step()],
   ()=>['Stay for sunset · No time passes','Stack the logs inside the stone circle','The pot is warm!','Next meal tomorrow'][step()],()=>{
    const n=step();
    if(n===3){dawn=!dawn;return}
    if(n===2)return sheet(a,'Campfire cooking',(p,row)=>{
     row('cookpot','Wild herb soup',()=>meal(false),'Use the herbs by the tent · +4 coins',true);
     if(farm.goods[0])row('carrot','Carrot stew',()=>meal(true),'Use one carrot · +12 coins');
     else text(p,'Bring a carrot from home to make stew.')
    });
    a.job('kneel',.98,()=>a.commit((d,m)=>{m[n?'fireDay':'pitchDay']=farm.day},n?'Time for soup!':'Watch the fireflies!'))
   },()=>true,{where:'camp'})
 }
 function tracks(a){
  const i=a.i,name=animals[i],bit=1<<i;
  const [x,z,bx,bz]=[[4.6,3.4,7,.42],[6.74,5.4,8.69,1.29],[4.54,4.35,7.12,1.28]][i];
  const pet=wildModel([1,3,4][i]);a.scene.add(pet.root);
  pet.rig.traverse(m=>{
   if(!m.isMesh)return;
   m.geometry=m.geometry.clone();a.baked.push(m.geometry);
   const rgb=m.geometry.attributes.color;
   if(rgb)for(let j=0;j<rgb.count;j++)if(rgb.getX(j)>.12)rgb.setXYZ(j,1,i===1?.58:.97,i===1?.052:.88)
  });
  if(!i)for(const s of [-1,1])for(let j=0;j<3;j++)rod(pet.units.head,0xe4ba71,[s*.19,.22,0],[s*(.22+j*.16),.85-j*.14,0],.035);
  pet.root.position.set(bx,i===2?1.05:.135,bz-1.39);pet.root.rotation.y=-.42;
  if(i===2)a.object(bx,bz-1.39,g=>tube(g,0x986137,0,.46,0,.41,.54,1.12));
  const trail=a.object(x,z,g=>{
   for(let j=0;j<8;j++){
    const u=(bx-x)*j/8+(j%2?.11:-.11),v=(bz-z)*j/8,c=i===1?0xa5ffeb:0x673a25;
    oval(g,c,u,.121,v,.219,.043,.27);
    for(let k=-1;k<=1;k++)oval(g,c,u+k*.1,.122,v-.162+.045*Math.abs(k),.073,.033,.091)
   }
  });
  let seen=false;
  a.effects.push(t=>{
   trail.visible=!seen||a.focus===a.stops.camera;
   pet.root.visible=seen;pet.units.head.rotation.y=.46*Math.sin(t*1.55)
  });
  a.stop('tracks',x,z,'pawPrint','Find prints',name+' · '+['East path','Crystal shore','Coconut grove'][i],()=>{
   seen=true;a.follow(a.stops.camera);a.praise('Quiet steps… '+name+' ahead!')
  },()=>!seen,{where:'prints'});
  a.stop('camera',bx,bz,'compass','Take photo',name+' · Watch for a good pose',()=>{
   const cam=a.cam.clone(),frame=document.createElement('canvas');
   cam.position.set(bx+.69,1.67,bz+2.29);cam.lookAt(bx,[1.55,.81,1.46][i],bz-1.39);
   cam.fov=2*Math.atan((i===0?.532:.312)*Math.max(1,16/9/cam.aspect))*180/pi;cam.updateProjectionMatrix();
   frame.width=288;frame.height=162;
   const hide=[a.shadow,a.mark,a.farmer.root,trail,...a.burst].map(o=>[o,o.visible]);
   try{
    for(const [o] of hide)o.visible=false;
    pet.root.visible=true;valleyWorks.draw(a.scene,cam);
    const w=Math.min(canvas.width,canvas.height*16/9),h=w*9/16;
    frame.getContext('2d').drawImage(canvas,(canvas.width-w)/2,(canvas.height-h)/2,w,h,0,0,288,162)
   }finally{for(const [o,v] of hide)o.visible=v}
   const shot={day:farm.day,pic:frame.toDataURL('image/jpeg',.74),subject:'Wildlife'};
   const bonus=life.read().tracks&bit?0:7;
   const keep=fair=>a.commit((d,m)=>{
    if(!(d.tracks&bit))farm.coins+=7;
    d.tracks=(d.tracks||0)|bit;(m.photos??={})[i]=shot;
    if(fair)d.pic=shot
   },name+' saved in Grandma’s map!',()=>{a.pinned=a.main()});
   sheet(a,name,(p,row)=>{
    const img=text(p,'','img');img.src=shot.pic;img.alt=name;
    row('orders','Keep photo',()=>keep(false),(marks().photos?.[i]?'Replace this animal’s picture':'Add to Grandma’s map')+(bonus?' · +7 coins':''),true);
    row('star','Use for the fair',()=>keep(true),'Also replace your Valley camera picture');
    row('compass','Try again',()=>{a.pinned=a.stops.camera},'Wait for a different pose')
   })
  },()=>seen,{where:name})
 }
 return {camp,tracks}
})();
