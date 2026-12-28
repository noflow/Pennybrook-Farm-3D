'use strict';
// The fairground sample and the cottage ornament are made from the same parts.
const wreaths=(()=>{
 const el=wardrobeElement,cream=0xfff6da,dark=0x254338,green=0x33904f,red=0xd82e41,gold=0xffb930;
 const themes=['Blossom','Berry','Harvest','Snow'];
 const bands=['Scarlet','Sunshine','Sky blue'];
 const paints=[red,gold,0x37a7ef];
 const names=[['Daisy','Tulip','Bee'],['Berry','Lemon','Plum'],['Pumpkin','Acorn','Apple'],['Star','Bell','Snow']];
 const ready=i=>farm.waters?.hostRibbons?.[i]>0;
 const chosen=()=>farm.fairCraft?.display;
 const record=i=>farm.fairCraft?.pieces?.[i];
 const made=i=>!!record(i)?.day;
 const sets=()=>themes.filter((_,i)=>made(i)).length;
 const match=(i,j)=>([0,2,1,0][j]+i)%3;
 const valid=n=>Number.isInteger(n)&&n>=0&&n<3?n:0;
 const title=i=>themes[i]+' wreath';
 const point=(i,s=1)=>{
  const angle=(i+.5)*pi/4;
  return [s*1.6*Math.sin(angle),1.6*Math.cos(angle)]
 };
 function twig(g,x=0,y=.254,z=.07){
  rod(g,0x784023,[x,y-.149,z],[x+.07,y+.112,z],.048);
  oval(g,0x8cc247,x+.182,y+.061,z,.327,.177,.115).rotation.z=.548
 }
 function charm(g,season,n){
  const type=season*3+n;
  if(type===0){
   for(let j=0;j<8;j++){
    const p=group(g);p.rotation.z=tau*j/8;
    oval(p,cream,0,.245,.016,.228,.33,.175)
   }
   oval(g,gold,0,0,.157,.344,.344,.171)
  }else if(type===1){
   for(const s of [-1,1]){
    oval(g,0x8bd768,.128*s,-.209,0,.176,.448,.135).rotation.z=-s*.706;
    oval(g,0xef4774,.16*s,.103,0,.306,.549,.28).rotation.z=-s*.368
   }
   oval(g,0xff7292,0,.102,.109,.312,.463,.205)
  }else if(type===2){
   for(const s of [-1,1])oval(g,0xe9feff,.151*s,.193,-.05,.251,.452,.163).rotation.z=-s*.515;
   oval(g,gold,0,-.1,.101,.741,.484,.332);
   for(const s of [-1,1])oval(g,black,.093*s,-.106,.106,.102,.486,.363);
   oval(g,black,.292,-.095,.15,.268,.328,.341);
   oval(g,cream,.317,-.051,.306,.076,.076,.05)
  }else if(type===3){
   oval(g,red,0,-.018,.04,.611,.659,.4);
   tube(g,red,0,-.232,.044,.237,.064,.377,10);
   for(let i=0;i<5;i++)oval(g,0x81c34e,.253*Math.sin(i*1.25),.253+.071*Math.cos(i*1.25),.119,.277,.177,.221).rotation.z=Math.sin(i*1.25)*.33;
   for(let i=-1;i<2;i++)for(const y of [-.018,.117])oval(g,cream,i*.144,y-.076,.24-i*i*.026,.041,.077,.045,6)
  }else if(type===4){
   oval(g,0xffdb36,0,0,0,.759,.572,.392).rotation.z=.46;
   twig(g,.027,.218)
  }else if(type===5){
   oval(g,0x7745ae,0,-.06,.061,.557,.673,.512);
   oval(g,0xd2b6ff,-.119,.063,.284,.085,.173,.058).rotation.z=-.46;twig(g,.004,.21)
  }else if(type===6){
   twig(g,-.048,.256);
   for(let i=-2;i<=2;i++)oval(g,i%2?0xe55b10:0xff8919,i*.138,-.05,.155-i*i*.035,.297,.665-.042*i*i,.323)
  }else if(type===7){
   oval(g,0xde843d,0,-.064,0,.536,.668,.443);
   oval(g,0x87442f,0,.176,.025,.665,.362,.49);
   tube(g,0xbb6e42,0,.358,0,.068,.081,.154)
  }else if(type===8){
   twig(g,0,.255);
   for(const s of [-1,1])oval(g,red,s*.127,-.052,0,.441,.625,.443).rotation.z=-s*.27;
   oval(g,0xffadb5,-.178,.068,.201,.093,.167,.081)
  }else if(type===9){
   for(let j=0;j<5;j++){
    const p=group(g);p.rotation.z=tau*j/5;
    tube(p,0xffd040,0,.177,.066,.014,.179,.54,5)
   }
   oval(g,cream,0,0,.174,.189,.189,.135)
  }else if(type===10){
   ring(g,red,0,.331,0,.11,.04);
   tube(g,gold,0,.028,0,.173,.303,.53);
   oval(g,0xffd966,0,-.21,0,.738,.172,.717);
   oval(g,0xcd5936,0,-.306,0,.203)
  }else{
   for(let i=0;i<6;i++){
    const p=group(g);p.rotation.z=i*pi/3;
    box(p,0xd3f5ff,0,.167,0,.072,.445,.109);
    oval(p,cream,0,.36,0,.142)
   }
   oval(g,0x58d3ef,0,0,.081,.369,.37,.197)
  }
 }
 function bough(g){
  ring(g,0x994729,0,0,-.047,1.646,.23);ring(g,0x165844,0,0,.025,1.584,.251);
  for(let j=0;j<36;j++){
   const a=group(g);a.rotation.z=j*pi/18;
   for(const s of [-1,1]){
    oval(a,s>0?0x37814c:0x1b764c,0,1.607+s*.164,.082,.36,.746,.27,8).rotation.z=s*.65;
    oval(a,j%2?0x5fa443:green,.108,1.629+s*.131,.172,.225,.483,.213,7).rotation.z=s*.923
   }
   if(j%9===0||j%9===4)for(const x of [-.131,.09])oval(a,gold,x,1.63+.5*x,.308,.144)
  }
 }
 function bow(g,i){
  const c=paints[i];
  for(const s of [-1,1]){
   box(g,c,.199*s,-1.876,.235,.284,.606,.151,s*.364);
   oval(g,c,.237*s,-1.561,.382,.549,.422,.336).rotation.z=s*.293;
   oval(g,cream,.303*s,-1.539,.544,.118,.06,.05).rotation.z=s*.293
  }
  oval(g,gold,0,-1.565,.526,.353,.321,.242)
 }
 const black=0x322940;
 function ornament(i,pairs,style,stage=4){
  const g=group(null);bough(g);
  for(let j=0;j<4;j++)for(const s of [-1,1]){
   const [x,y]=point(j,s);
   const p=group(g,x,y,.44);
   if(s<0||j<stage)charm(p,i,valid(pairs?.[j]));
   else{
    oval(p,dark,0,0,0,.593,.593,.17);
    ring(p,j===stage?gold:0x8fc6a2,0,0,.091,.289,j===stage?.059:.027)
   }
  }
  if(stage>=4)bow(g,style);
  return bake(g,false)
 }
 let mount,installed;
 function dispose(g){
  if(!g)return;
  g.removeFromParent();
  for(const mesh of g.children)mesh.geometry.dispose()
 }
 function refresh(){
  if(!mount)return;
  dispose(installed);installed=null;
  const i=chosen(),piece=record(i);
  if(!Number.isInteger(i)||!themes[i]||!made(i))return;
  installed=ornament(i,piece.pairs,valid(piece.bow));
  installed.name='Open farm wreath';
  installed.position.set(0,3.547,2.814);installed.scale.setScalar(.39);
  mount.add(installed)
 }
 let lights;
 function porch(){
  if(!mount)return;
  if(!lights&&sets()===4&&farm.fairCraft?.bulbs){
   const g=group(mount);g.name='Four seasons lights';
   const lamp=new T.MeshBasicMaterial({vertexColors:true});
   for(let i=-6;i<=6;i++){
    const x=i*.193,y=2.42-.114*Math.cos(i*.71);
    rod(g,0x815134,[x,2.56,3.247],[x,y,3.282],.021);
    oval(g,[0xff9681,0xffed8a,0x81fff3,0xffd391][(i+6)%4],x,y,3.283,.126,.137,.118,8)
   }
   lights=bake(g,false,lamp)
  }
  if(lights)lights.visible=sets()===4&&!!farm.fairCraft?.bulbs
 }
 function hang(house){mount=house;refresh();porch()}
 function updateHome(){refresh();porch();dirty=true}
 function tap(x,y,hit){
  if(!installed||!mount.visible||room||dist(pos,homeSite)>17)return false;
  if(pos.z<homeSite.z+2)return false;
  const p=project(homeSite.x,3.55,homeSite.z+2.82);
  if(!hit(homeSite.x,3.55,homeSite.z+2.82,1.5,1.38,.39)&&(!p.visible||Math.hypot(p.x-x,p.y-y)>23))return false;
  album(()=>closePanel());return true
 }
 const count=i=>clamp(Math.trunc(farm.fairCraft?.work?.[i])||0,0,4);
 function link(back){
  if(chapter()<9)return;
  const n=seasonIndex(),go=ready(n)&&!made(n);
  option('flower','Wreath workshop',go?'Make the '+title(n):sets()+' / 4 · Win ribbons to decorate home',()=>album(back))
 }
 function save(act){
  estate.saveChange(()=>{
   const d=farm.fairCraft??={};
   d.work??={};d.pieces??={};
   act(d)
  });
  return canSave
 }
 function album(back,msg=''){
  const n=seasonIndex(),again=m=>album(back,m);
  dialog('Wreath workshop','flower','farmBook eoPage');
  simpleUI.returnTo(back);
  if(msg)note(msg);
  note('Help all three visitors for a ribbon. Use it here any day. Match four pairs for a wreath around your attic window.');
  if(sets()===4){
   const on=!!farm.fairCraft?.bulbs;
   option('star',on?'Take down lights':'Hang porch lights','Four wreaths · A garland from your guests',()=>{
    if(!save(d=>{d.bulbs=!on}))return again(estate.retry());
    updateHome();again(on?'Lights stored.':'Your porch lights are on!')
   })
  }else note(sets()+' / 4 wreaths · Make all four for porch lights.');
  for(const i of [n,...[0,1,2,3].filter(k=>k!==n)]){
   const done=made(i),start=!!count(i);
   const status=done?'Day '+record(i).day+(chosen()===i?' · Hanging at home':' · Try it on'):ready(i)?start?'Continue · '+count(i)+' / 4':'Gus, Bea and Finn are ready!':'Earn the '+themes[i]+' ribbon';
   option(['flower','berry','pumpkin','snow'][i],(done?'✓ ':ready(i)?'Make ':'')+title(i),status,()=>open(i,back,done?'show':'match'),!ready(i)&&!done)
  }
  option('exit','Back','',back)
 }
 let booth,active;
 function background(){
  const {scene,cam}=valleyWorks.world();
  scene.background.setHex(0x184346);
  const g=group(scene);
  for(let j=-14;j<=14;j++){
   box(g,j%2?0x985031:0xb96038,j*.69,0,-1.3,.673,13,.11);
   for(let s of [-1,1]){
    const y=s*(3.66+.18*Math.cos(j*1.36));
    const dot=group(g,j*.69,y,-.96);
    box(dot,[0xfdc84c,0xee5345,0x1d8b81,cream][Math.abs(j)%4],0,0,0,.66,.645,.2);
    oval(dot,cream,0,0,.16,.244)
   }
  }
  for(const [r,c,z] of [[2.629,0xe3a54d,-1],[2.517,0xffe4a3,-.82],[2.41,0x285855,-.69]])tube(g,c,0,0,z,r,r,.22,60).rotation.x=pi/2;
  for(let i=0;i<32;i++){
   const a=tau*i/32;oval(g,cream,2.49*Math.cos(a),2.49*Math.sin(a),-.63,.121)
  }
  bake(g,false);
  return {scene,cam}
 }
 function stop(){
  if(!active)return;
  dispose(active.work);active=null;dirty=true
 }
 const guest=['Gus','Bea','Finn','All three'];
 function open(i,back,phase){
  if(!(ready(i)||made(i)))return;
  stop();booth??=background();
  const piece=record(i);
  let j=phase==='match'?count(i):phase==='show'?4:0;
  const pairs=phase==='match'?[0,1,2,3].map(k=>match(i,k)):Array.from({length:4},(_,k)=>valid(piece?.pairs?.[k]));
  const a=active={i,back,j,pairs,phase,bow:valid(piece?.bow),stamp:farm.day,t:0,draw:1};
  dialog(title(i),'flower','brushing showVisit wreathVisit');
  simpleUI.returnTo(()=>album(back));
  a.pad=el(content,'brushPad');a.pad.setAttribute('role','img');
  const board=el(content,'showBar');
  a.info=el(board,'showText');a.info.setAttribute('role','status');a.info.setAttribute('aria-atomic','true');
  a.choices=el(board,'showActions');draw(a)
 }
 function draw(a,message=''){
  const {i,j,pairs,phase,info,back}=a;
  dispose(a.work);
  a.work=ornament(i,pairs,a.bow,j);booth.scene.add(a.work);a.draw=2;a.t=0;
  info.replaceChildren();a.choices.replaceChildren();
  const mirror=phase==='match',show=phase==='show',symbols=names[i];
  function button(name,go){
   const b=el(a.choices,'',name,'button');
   b.setAttribute('aria-label',name);
   b.onclick=()=>{
    if(a===active&&b.isConnected&&panel.open&&!play.paused&&farm.day===a.stamp)go()
   }
  }
  const explain=(title,help)=>{
   el(info,'',title,'strong');el(info,'',message||help,'span')
  };
  a.pad.setAttribute('aria-label',title(i)+'. '+pairs.map(n=>symbols[n]).join(', ')+'. '+(j===4?bands[a.bow]+' bow.':'Pair '+(j+1)+' on the right needs a match.'));
  if(show){
   const wearing=chosen()===i;
   explain(bands[a.bow]+' bow',wearing?'Hanging at home.':'Made on day '+record(i).day);
   button(wearing?'Take down':'Hang up',()=>{
    if(!save(d=>{d.display=wearing?null:i}))return draw(a,estate.retry());
    updateHome();album(back,wearing?'Wreath stored.':title(i)+' on the cottage!')
   });
   button('Remix',()=>open(i,back,'free'));button('Back',()=>album(back))
  }else if(j===4){
   explain('Bow · '+bands[a.bow],mirror?'All pairs match! Pick a bow.':'Your old design stays until you save.');
   button('Next bow',()=>{a.bow=(a.bow+1)%3;draw(a)});
   button(mirror?'Keep':'Replace',()=>{
    if(!save(d=>{
     d.pieces[i]={pairs:pairs.slice(),bow:a.bow,day:record(i)?.day||a.stamp};delete d.work[i]
    }))return draw(a,estate.retry());
    updateHome();open(i,back,'show')
   });
   button('Back',()=>album(back))
  }else{
   const target=symbols[pairs[j]];
   explain((mirror?guest[j]:'Remix')+' · '+(j+1)+' / 4',mirror?'Match the '+target.toLowerCase()+' on the left.':'Pick a pair for your wreath.');
   for(const [k,name] of symbols.entries())button(name,()=>{
    if(mirror){
     if(k!==pairs[j])return draw(a,'Try “'+target+'”.');
     if(!save(d=>{d.work[i]=j+1}))return draw(a,estate.retry())
    }else pairs[j]=k;
    a.j++;draw(a)
   })
  }
  a.choices.firstChild.focus({preventScroll:true})
 }
 function tick(dt){
  const a=active;if(!a)return false;
  if(!a.pad.isConnected||!panel.open){stop();return false}
  const {cam,scene}=booth,calm=quietMotion.matches;
  a.t+=dt;a.draw+=dt;
  if(a.w===innerWidth&&a.h===innerHeight&&calm===a.calm&&a.draw<(calm||a.t>.79?2:.036))return true;
  a.calm=calm;a.w=innerWidth;a.h=innerHeight;a.draw=0;
  const r=a.w/a.h,gap=clamp((a.pad.getBoundingClientRect().height||a.h*.55)/a.h,.24,.94);
  const dist=Math.max(5.7/r,5.92/gap);
  cam.fov=50;cam.aspect=r;
  const y=a.pad.getBoundingClientRect().top+a.pad.clientHeight/2;
  cam.position.set(0,dist*(y/a.h-.5)*.933,dist);cam.rotation.set(0,0,0);cam.updateProjectionMatrix();
  a.work.rotation.y=calm?0:.137*Math.sin(Math.min(pi,a.t*5.11));
  valleyWorks.draw(scene,cam);return true
 }
 return {tick,link,hang,tap}
})();
