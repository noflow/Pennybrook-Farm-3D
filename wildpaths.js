'use strict';
// The explorer album stores framing and date, never image data in the farm save.
const wildPaths=(()=>{
 const {get,page,book,register,trail,person,cabin,flower,save}=living;
 const far=['Snowbell','Pine camp','Echo grotto'];
 const creatures=['Snow hare','Night owl','Crystal bat'];
 const relics=['Clock key','Silver spoon','Brass compass'];
 const icon=['home','tent','diamond'];
 const snaps=()=>far.filter((_,i)=>get().shots?.[i]).length;
 const finds=()=>relics.filter((_,i)=>get().finds?.[i]).length;
 const level=()=>clamp(get().tree|0,0,3);
 function map(msg=''){
  page('Wild paths','compass',book,msg);
  option('home','Snowbell village','Snow hare, cabins and shops',()=>village());
  option('tent','Pine camp','Pitch a tent and cook by firelight',camp);
  option('diamond','Echo grotto','Waterfall and hidden lake',cave);
  option('atlas','Treasure detector',finds()+' / 3 antiques',()=>detector());
  option('pawPrint','Wildlife camera',snaps()+' / 3 portraits',()=>album());
  if(get().camp)option('wood','Old oak',level()?'Treehouse · '+level()+' / 3':'A ladder in the branches',()=>oak())
 }
 function hare(a,x,z){
  return a.object(x,z,g=>{
   for(const s of [-1,1]){
    oval(g,white,s*.202,1.39,.168,.227,.915,.158).rotation.z=-s*.245;
    oval(g,0xf29094,s*.21,1.455,.242,.128,.661,.079).rotation.z=-s*.245;
    oval(g,white,s*.278,.185,.091,.374,.301,.6)
   }
   oval(g,white,0,.57,-.11,.88,.971,.93);oval(g,white,0,1.01,.29,.814,.735,.773);
   for(const s of [-1,1]){
    oval(g,ink,s*.179,1.06,.624,.105,.135,.085);oval(g,white,s*.181,1.09,.66,.042);
    oval(g,0xffbfb4,s*.235,.966,.596,.119,.063,.086)
   }
   gem(g,0xbd6049,0,.961,.682,.091,.072,.071);tube(g,0x209e9d,0,.741,0,.422,.484,.175)
  })
 }
 function wings(a,i,x,z){
  const bat=i===2,c=bat?0x473666:0xa25731;
  return a.object(x,z,g=>{
   oval(g,c,0,.869,0,.93,1.111,.72);oval(g,bat?0x9387d3:0xffdea1,0,.776,.17,.732,.82,.55);
   for(const s of [-1,1]){
    gem(g,c,s*.374,1.549,0,.356,.672,.277).rotation.z=-s*.368;
    const wing=oval(g,c,s*(bat?.96:.52),1.006,0,bat?1.37:.36,.674,.409);wing.rotation.z=s*.391;
    if(bat)for(let j=0;j<3;j++)gem(g,c,s*(.803+j*.272),.817+j*.074,0,.384,.53,.156)
   }
   oval(g,c,0,1.28,0,1.22,.883,.84);
   for(const s of [-1,1]){
    oval(g,0xffe193,s*.266,1.32,.362,.472,.47,.247);
    oval(g,ink,s*.26,1.32,.434,.269,.29,.183);
    oval(g,white,s*.208,1.39,.504,.081)
   }
   gem(g,bat?0xed8f98:honey,0,1.104,.467,.21,.268,.264)
  })
 }
 const animal=(a,i,x,z)=>i?wings(a,i,x,z):hare(a,x,z);
 function mountain(a){
  a.object(0,0,g=>{
   for(let j=-3;j<=3;j++){
    const h=6+3*Math.cos(j*3);
    tube(g,0x6d87a5,j*6,h*.46,-15,.23,6,h,6);tube(g,white,j*6,h*.802,-15,.151,2.54,h*.39,6)
   }
   for(const s of [-1,1])cabin(group(g,s*3.25,.04,-4.81),s>0?0xa55042:0x327884,0xe2edf5);
   townLife.awning(group(g,-3.45,0,1.25))
  })
 }
 function village(msg=''){
  page('Snowbell village','home',map,msg);
  option('pawPrint','Return the hare','Follow its tracks to the red cabin',snowWalk);
  option('basket','Seed cabin','Buy three carrot seeds for 6 coins',()=>shop(0));
  option('lamp','Lantern shop',get().lamp?'✓ Owned · See it in the treehouse':'Treehouse lantern · 8 coins',()=>shop(1),!!get().lamp);
  option('pawPrint','Hare portrait','Frame a snowy picture',()=>focus(0))
 }
 function snowWalk(){
  trail({title:'Snowbell',art:'home',ice:true,back:()=>village(),
   steps:[[-2,2,'Ask for tracks','By the spruce!'],[3,1,'Find hare','A little blue scarf!'],[3,-2.66,'Guide home','Scarf and all!']],
   build(a){
    mountain(a);person(a,6,-2,2);a.hare=hare(a,3,1);
    a.object(0,0,g=>{for(let j=0;j<9;j++)oval(g,0x93bfd4,-1.27+j*.495,.056,1.53+.17*Math.sin(j*4),.16,.039,.261)})
   },
   update(a,t,dt){if(a.n>=2){
    const v=a.hare.position;
    v.x=mix(v.x,a.p.x+1,dt*3);v.z=mix(v.z,a.p.z-.33,dt*3);v.y=t&&a.n===2?.211*Math.abs(Math.sin(8*t)):0
   }},
   record:(d,n)=>{if(n===3)d.hare=true},finish:()=>village('The hare is safe. Try taking its photo!')
  })
 }
 function shop(j){
  const cost=j?8:6;
  page(j?'Lantern shop':'Seed cabin',j?'lamp':'basket',()=>village());
  note('You have '+farm.coins+' coins.');
  estate.pay(j?'lamp':'carrot',j?'Buy lantern':'Buy 3 carrot seeds',cost,j?'Hang in the old oak':'Plant at home',()=>{
   if(j)living.data().lamp=true;else farm.stock[0]+=3
  },village,j&&get().lamp?'Already owned':'')
 }
 function camp(){
  let tent,pot;
  trail({title:'Pine camp',art:'tent',back:map,steps:[[-3,1,'Pitch tent','Home for the night.'],[0,0,'Cook soup','Mmm, wild herbs!'],[3,-2,'Look up','An owl guards a rope ladder!']],
   build(a){
    townLife.dusk(a);
    tent=a.object(-3,1,g=>makeOrnament(g,'tent',0,0));
    pot=a.object(0,0,g=>{tube(g,ink,0,1,0,.51,.368,.49);tube(g,0xfb8a2c,0,1.251,0,.46,.46,.031)});
    a.owl=wings(a,1,3,-2);a.owl.position.y=1.15;
    a.object(3,-2,g=>tube(g,timber,0,.68,0,.32,.5,1.37))
   },
   draw:a=>{tent.visible=a.n>0;pot.visible=a.n>1},
   record:(d,n)=>{if(n===3)d.camp=true},finish:()=>oak('A secret treehouse!')
  })
 }
 function cavern(a){
  a.scene.background.setHex(0x191632);a.scene.fog.color.setHex(0x282646);
  for(const o of a.scene.children)if(o.isLight)o.intensity*=.47;
  a.object(0,0,g=>{
   box(g,0x464064,0,.026,0,65,.069,65);
   for(let j=0;j<21;j++){
    const ang=j*.299;
    const x=Math.cos(ang)*8,z=Math.sin(ang)*8;
    gem(g,0x433964,x,.084,z,5,6+4*Math.sin(ang*5),4);
    if(z<2&&j%2)for(let k=-1;k<=1;k++)gem(g,k?0xa771ff:0x4bffde,x*.67+k*.48,.834,z*.68,.91,3.82-Math.abs(k),1.022).rotation.z=-k*.32
   }
   oval(g,0x18aabf,0,.059,-2.12,4.96,.086,4.8);
   for(let j=-3;j<=3;j++)box(g,j%2?0x60dfec:0xafeaff,j*.36,2.13,-4.03,.365,4.26,.315)
  });
  a.foam=a.object(0,-3.68,g=>{for(let i=0;i<16;i++)oval(g,0xaffffc,1.43*Math.sin(i*5),.21,.52*Math.cos(i),.614,.46,.673)});
  const light=new T.PointLight(0x56edff,3,9);light.position.set(0,1.61,-2);a.scene.add(light)
 }
 function cave(){
  let wall,chest;
  trail({title:'Echo grotto',art:'diamond',back:map,steps:[[-3,1,'Tap crystal','It sings a high note.','hammer'],[3,-1,'Tap echo','A wall slides away!','hammer'],[3,-4,'Open chest','A brass detector dial!']],
   build(a){
    cavern(a);
    for(const [x,z] of [[-3,1],[3,-1]])a.object(x,z,g=>gem(g,0x4efad9,0,.86,0,.75,2.1,.848));
    wall=a.object(3,-4,g=>gem(g,0x65508a,0,1.1,0,3.4,4.98,2.7));chest=a.object(3,-4,boxOfGold)
   },
   draw:a=>{wall.visible=a.n<2;chest.visible=!wall.visible},
   update(a,t){a.foam.position.y=.07*Math.sin(8*t)},
   record:(d,n)=>{if(n===3)d.dial=true},finish:()=>detector('Detector ready!')
  })
 }
 function boxOfGold(g){
  box(g,0x924825,0,.47,0,1.43,.83,.86);
  for(const s of [-1,1])box(g,honey,s*.498,.47,0,.128,.89,.898);
  for(let j=-1;j<=1;j++)gem(g,j===0?0xffb522:0xffe433,j*.38,.951,0,.424,.479,.564)
 }
 const habitats=[mountain,townLife.dusk,cavern];
 function detector(msg=''){
  page('Treasure detector','atlas',map,msg);
  if(!get().dial)return option('diamond','Find the dial','Behind the waterfall',cave);
  far.forEach((where,i)=>option(icon[i],where,get().finds?.[i]?'✓ '+relics[i]:'Search for a signal',()=>sweep(i)));
  if(finds()===3)note('All three pieces click together. Grandma’s initials are inside the compass!')
 }
 function sweep(i){
  const [x,z]=[[-3,-2],[2.5,-2.4],[-3.42,1]][i];
  let disc,prize;
  trail({title:'Treasure hunt',art:'atlas',ice:!i,back:()=>detector(),steps:[[x,z,'Dig here',relics[i]+' found!','pickaxe']],
   build(a){
    habitats[i](a);disc=a.object(0,0,g=>{tube(g,ink,0,.14,0,.339,.32,.054);rod(g,0xdca961,[0,.09,0],[-.41,.89,0],.047)});
    prize=a.object(x,z,boxOfGold);a.signal=a.object(0,0,g=>gem(g,0xffc343,0,1.47,0,.215,.34,.23))
   },
   label:a=>{
    const r=Math.hypot(a.p.x-x,a.p.z-z);
    return a.n?relics[i]:r<1.73?'Beep beep!':r<4?'Warmer · '+Math.ceil(r)+' m':'Cold · '+Math.ceil(r)+' m'
   },
   draw:a=>{prize.visible=!!a.n;disc.visible=!a.n;a.signal.visible=!a.n},
   update(a,t){
    const r=Math.hypot(a.p.x-x,a.p.z-z);
    disc.position.set(a.p.x+.76,.045,a.p.z+.28*Math.sin(t*4));a.signal.position.copy(disc.position);
    a.signal.scale.setScalar(1+Math.sin(t*(r<3?10:3))*.21+1/(1+r));
    if(a.metres!==Math.ceil(r)){a.metres=Math.ceil(r);a.refresh()}
   },
   record:d=>{(d.finds??={})[i]=farm.day},finish:()=>detector('You found the '+relics[i]+'!')
  })
 }
 function album(msg=''){
  page('Wildlife camera','pawPrint',map,msg);
  creatures.forEach((name,i)=>{
   const shot=get().shots?.[i];
   option(icon[i],name,far[i]+(shot?' · '+dateOf(shot.day):' · Take photo'),()=>shot?show(i):focus(i))
  })
 }
 function studioSet(a,i){
  if(i===1){
   // Keep the bird on its branch above an empty patch of forest.
   a.scene.background.setHex(0x192349);a.scene.fog.color.setHex(0x263066);
   a.object(0,0,g=>{
    rod(g,timber,[-1.81,.14,0],[1.59,.173,0],.16);
    for(let j=0;j<11;j++)gem(g,0xffdc62,3*Math.sin(j*3.7),j*.22,-1.8,.069,.078,.068)
   })
  }else habitats[i](a);
  const subject=animal(a,i,0,0);subject.rotation.y=.085;
  if(i===1)subject.position.y=.037;
  return subject
 }
 function focus(i,angle=0){
  const frame=angle;
  trail({title:creatures[i],art:'pawPrint',ice:!i,back:()=>album(),start:[0,1],steps:[[0,0,'Snap photo','Saved to your album!']],
   build(a){
    a.subject=studioSet(a,i);a.farmer.root.visible=a.shadow.visible=false;
    a.placeCamera=(cam,c,portrait)=>{
     const z=portrait?4.16:3.81;cam.position.set(frame*1.86,1.55,z);cam.lookAt(0,.975,0)
    };
    a.mark.visible=false;
     a.width=a.depth=.14
   },
   label:()=>far[i],update:a=>{a.mark.visible=false;a.aim.hidden=true},
   record:d=>{(d.shots??={})[i]={day:farm.day,frame}},finish:()=>show(i),end:'View photo'
  })
 }
 function show(i){
  const shot=get().shots?.[i];
  page(creatures[i],'pawPrint',()=>album());
  const w=valleyWorks.world(!i);
  const a={...w,baked:[],object:fieldObject};
  function fieldObject(x,z,fn){
   const g=group(a.scene,x,0,z);fn(g);bake(g,false);
   if(g.children[0])a.baked.push(g.children[0].geometry);return g
  }
  living.meadow(a,!i);studioSet(a,i);
  const cam=a.cam;cam.position.set(shot.frame*1.86,1.55,3.92);cam.lookAt(0,.975,0);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<.9?58:47;cam.updateProjectionMatrix();
  const pic=document.createElement('canvas'),side=Math.min(canvas.width,canvas.height);
  pic.width=pic.height=480;pic.className='showPhoto';pic.style.aspectRatio='1';pic.style.maxWidth='min(360px,55dvh)';pic.setAttribute('role','img');pic.setAttribute('aria-label',creatures[i]+' at '+far[i]);
  try{valleyWorks.draw(a.scene,cam);pic.getContext('2d').drawImage(canvas,(canvas.width-side)/2,(canvas.height-side)/2,side,side,0,0,480,480)}
  finally{for(const geo of a.baked)geo.dispose();dirty=true}
  content.append(pic);note(far[i]+' · '+dateOf(shot.day));
  option('pawPrint','New angle','Replace this photo on Snap',()=>focus(i,shot.frame===1?-1:shot.frame+1))
 }
 function oak(msg=''){
  const n=level();
  page('Old oak','wood',map,msg);
  if(n)option('tent','Treehouse club','Invite Mina and Ollie',()=>loftWorks.club());
  if(n<3)option('build',['Mend ladder','Build balcony','Add a lookout'][n],'Step '+(n+1)+' of 3',()=>climb(n,true));
  if(n){
   option('home','Visit treehouse','Climb into your hideout',()=>climb(n,false));
   for(let j=0;j<3;j++)option(['sunflower','tent','bench'][j],['Wildflowers','Camping nook','Reading bench'][j],(get().decor||0)===j?'✓ On the deck':'Decorate',()=>save(d=>d.decor=j,()=>oak(),oak))
  }
 }
 function climb(n,build){
  let ladder,deck,roof;
  trail({title:'Old oak',art:'wood',back:()=>oak(),steps:build?[[-2,2,'Get wood','Spare boards under the oak.'],[0,-1,['Fix ladder','Add rails','Fit roof'][n],'Up we go!','hammer']]:[[0,-1,'Climb up','Your own little hideaway!']],
   build(a){
    a.object(0,-3,g=>{
     tube(g,0x75542d,0,2,0,.77,1.05,5);
     for(let i=-2;i<=2;i++)oval(g,i%2?0x428645:0x609e36,1.65*i,5.86-i*i*.35,-1.8,4.4,4,4);
     box(g,timber,0,2.66,.75,5.15,.22,2.68)
    });
    a.object(-2,2,g=>box(g,honey,0,.22,0,1.93,.39,.61));
    ladder=a.object(0,-.88,g=>{for(const s of [-1,1])box(g,honey,s*.444,1.41,0,.12,2.86,.141);for(let j=0;j<7;j++)box(g,honey,0,.34+j*.37,0,.92,.108,.151)});
    deck=a.object(0,-1,g=>{for(const s of [-1,1]){
     box(g,timber,s*1.52,3.55,0,1.92,.16,.17);for(let j=0;j<4;j++)box(g,timber,s*(.64+j*.59),3.15,0,.12,.94,.13)
    }});
    roof=a.object(0,-2,g=>{for(const s of [-1,1])box(g,0x247b79,s*1.37,5.32,0,3.14,.175,3.2,-s*.34)});
    a.object(1.43,-2,g=>makeOrnament(g,['posies','tent','bench'][get().decor||0],0,0,.82),2.76);
    if(get().lamp)a.object(-1.77,-2,g=>makeOrnament(g,'lamp',0,0,.89),2.76);
    a.view={up:6.64,away:9.62,look:2.75}
   },
   draw(a){
    const top=a.n===(build?2:1),lvl=n+(build&&top?1:0);
    ladder.visible=lvl>=1;deck.visible=lvl>=2;roof.visible=lvl>=3;
    if(top){a.p.set(-.63,2.78,-1.65);a.shadow.visible=false;a.view={up:4.74,away:6.05,look:3.39};a.farmer.root.rotation.y=0}
   },
   record:(d,k)=>{if(build&&k===2)d.tree=n+1},finish:()=>oak()
  })
 }
 register('compass','Wild paths','Mountains, caves and wildlife',()=>map());
 return {cavern,finds,snaps,level,map,album,snowWalk,camp,cave,oak}
})();
