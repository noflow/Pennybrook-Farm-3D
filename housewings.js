'use strict';
// Family rooms share the usual indoor walk, door, camera, pins and save.
const homeWings=(()=>{
 const {page,shelf}=valleyBook;
 const h=familyHome.h;
 const projects={artRoom:['flower','Art room','Paint a mosaic to hang above your easel'],patio:['sprout','Garden patio','A feeder for visiting birds'],balcony:['compass','Loft balcony','Look for landmarks and stars']};
 const fixtures={easel:['flower','Paint'],trayBird:['sprout','Bird feeder'],spyglass:['compass','Look out']};
 Object.assign(familyHome.tasks,fixtures);Object.assign(offers,fixtures);
 for(const [k,[,name]] of Object.entries(projects))familyHome.names[k]=name;
 const deck=k=>k==='patio'||k==='balcony';
 const enabled=k=>k==='library'?!!farm.ownWorld?.loft:!Object.hasOwn(projects,k)||chapter()>=7&&(k==='artRoom'?!!h.studio:farm.houseTier>=(k==='patio'?2:3));
 const inWing=k=>room?.id==='home'&&room.section===k;
 const colours=['#ffefc0','#173d54','#32959d','#689634','#efbf39','#ea6044','#ac679f','#7fc6ee'];
 const inks=['Cream','Ink','Teal','Leaf','Honey','Poppy','Plum','Sky'];
 const patterns=[
  '000000055550501005550555050050005500',
  '000000005500005500000300003300000300',
  '777777777447770447773377333333333333',
  '000000000000000000000000000000000000'
 ];
 const current=()=>typeof h.masterpiece==='string'&&/^[0-7]{36}$/.test(h.masterpiece)?h.masterpiece:patterns[0];
 const roomMenu=()=>familyHome.menu();
 const cost={wood:4,flower:1};
 function options(){
  if(chapter()<7)return;
  for(const [k,[ic,name,detail]] of Object.entries(projects))if(enabled(k)){
   if(!inWing(k))option(ic,name,detail,()=>familyHome.move(k));
   else{
    const kind={artRoom:'easel',patio:'trayBird',balcony:'spyglass'}[k];
    const here=places.find(s=>s.kind===kind);
    if(here)option(ic,fixtures[kind][1],detail,()=>{closePanel();travel(here,true)})
   }
  }
  option('build','House additions','Add an art room, patio or balcony',()=>book('',roomMenu))
 }
 function book(msg='',back=()=>shelf('farm')){
  if(chapter()<7||voyage)return;
  page('House additions','home',back,msg);
  note('Your farmhouse · Level '+farm.houseTier+' · '+farm.coins+' coins');
  for(const [k,[ic,name,desc]] of Object.entries(projects)){
   if(enabled(k)){
    option(ic,name,desc,()=>familyHome.move(k));continue
   }
   if(k==='artRoom'){
    const b=option('build','Build art room','4 wood and a wildflower · You have '+owned('wood')+' and '+owned('flower'),()=>{
     if(!b.isConnected||h.studio||!canMake(cost))return;
     const ok=estate.saveChange(()=>{if(!paySupplies(cost))return false;h.studio=farm.day;return true});
     book(ok?'Your easel is waiting!':estate.retry(),back)
    },!canMake(cost));
    if(owned('wood')<4)option('axe','Find more wood','Chop a tree in the woods',()=>findMaterial('wood'));
    if(!owned('flower'))option('flower','Find a wildflower','Honey Meadow',()=>findMaterial('flower'))
   }else note(name+' opens with the '+(k==='patio'?'Garden porch.':'Loft cottage.'))
  }
  if(farm.houseTier<3){
   if(chapter()>=9)option('build','Farm projects','Upgrade the farmhouse',projectPanel);
   else note('Finish the farm path for porch and loft upgrades.')
  }
  option('home','All rooms','Go inside your farmhouse',roomMenu)
 }
 function picture(root){
  const c=document.createElement('canvas');c.width=c.height=192; // One texture per cached room;
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  tex.magFilter=T.NearestFilter;
  const mat=new T.MeshBasicMaterial({map:tex});
  const panel=shape(root,new T.PlaneGeometry(2.23,2.23),mat,0,2.46,-3.726);
  panel.receiveShadow=false;
  let last='';
  return ()=>{
   if(last===current())return;
   last=current();
   const g=c.getContext('2d');
   g.fillStyle='#66492e';g.fillRect(0,0,192,192);
   for(let i=0;i<36;i++){
    g.fillStyle=colours[+last[i]];g.fillRect(i%6*32,Math.floor(i/6)*32,31,31)
   }
   tex.needsUpdate=true
  }
 }
 function art(){
  if(!inWing('artRoom'))return;
  page('Paint a mosaic','flower',roomMenu);
  const el=wardrobeElement,work=el(content,'mosaicBoard'),status=el(work,'mosaicHint'),grid=el(work,'mosaicCells'),row=el(work,'mosaicInks'),buttons=el(work,'mosaicTools');
  let ink=5,pixels=current(),template=-1;const stack=[];
  status.setAttribute('role','status');
  const undo=el(buttons,'','Undo','button'),pattern=el(buttons,'','Pattern','button'),hang=el(buttons,'','Hang it','button');
  function draw(){
   for(const [i,b] of [...grid.children].entries()){
    const value=+pixels[i];
    b.style.backgroundColor=colours[value];
    b.setAttribute('aria-label','Row '+(Math.floor(i/6)+1)+', column '+(i%6+1)+' · '+inks[value])
   }
   for(const [i,b] of [...row.children].entries())b.setAttribute('aria-pressed',String(ink===i));
   undo.disabled=!stack.length;
   status.textContent='Brush · '+inks[ink]+' · Tap a tile to paint'
  }
  function change(next){
   if(next===pixels)return;
   stack.push(pixels);if(stack.length>60)stack.shift();
   pixels=next;draw()
  }
  for(let i=0;i<36;i++){
   const b=el(grid,'','','button');
   b.onclick=()=>change(pixels.slice(0,i)+ink+pixels.slice(i+1))
  }
  for(const [i,name] of inks.entries()){
   const b=el(row,'',name,'button');b.style.borderBottom='8px solid '+colours[i];
   b.onclick=()=>{ink=i;draw()}
  }
  undo.onclick=()=>{if(stack.length){pixels=stack.pop();draw()}};
  pattern.onclick=()=>{
   do{template=(template+1)%patterns.length}while(pixels===patterns[template]);
   change(patterns[template])
  };
  hang.onclick=()=>{
   if(!hang.isConnected||!inWing('artRoom'))return;
   if(!estate.saveChange(()=>{h.masterpiece=pixels;return true})){status.textContent=estate.retry();return}
   closePanel();room.tick(clock);dirty=true;tell('Your picture is on the wall!','flower')
  };
  draw();note('Pattern tries another design. Undo brings back your last tiles. Choose Hang it to save your picture.')
 }
 const birds=[
  ['Robin','Rusty orange chest and a grey back','I run, then stop to listen. I love worms in the grass.',0x695c59,0xe57631],
  ['Chickadee','Black cap and white cheeks','I can hang upside down to get seeds off a branch.',0x303134,0xffebce],
  ['Goldfinch','Yellow coat and black wings','I ride swaying thistles to reach the tiny seeds.',0xf8cd31,0xffea58],
  ['Blue jay','Blue crest and striped wings','I hide acorns for later. Forgotten acorns can grow into trees!',0x519fe7,0xe5effa]
 ];
 const bird=()=>(farm.day-1)%4;
 const found=()=>birds.filter((_,i)=>h.birds?.[i]).length;
 function feeder(msg=''){
  if(!inWing('patio'))return;
  const k=bird(),[name,clue,fact]=birds[k];
  page('Bird feeder','sprout',roomMenu,msg);
  note('Patio sketchbook · '+found()+' / 4 birds');
  if(h.birds?.[k]){
   note(name+' · “'+fact+'”');
   if(found()===4)note('Every bird found! Your patio has a new garland of golden flowers.');
   option('flower','Bird sketches','Read what you’ve discovered',album);
   option('sprout','Watch the feeder','Another visitor tomorrow',closePanel);
   return
  }
  note('Who is at the feeder? Look for this clue.');
  fieldBanner('flower','Today’s clue',clue);
  for(let j=0;j<4;j++){
   const i=(j+farm.day*3)%4;
   const answer=option('sprout',birds[i][0],birds[i][1],()=>{
    if(!answer.isConnected||!inWing('patio')||bird()!==k||h.birds?.[k])return;
    if(i!==k)return feeder('Look again · '+clue);
    const ok=estate.saveChange(()=>{
     (h.birds??={})[k]=farm.day;
     craft.bag.flower=owned('flower')+1;earnSkill(3);return true
    });
    if(ok)room.tick(clock);
    feeder(ok?'That’s it! A wildflower and 3 XP.':estate.retry())
   })
  }
 }
 function album(){
  page('Bird sketches','sprout',()=>feeder());
  for(const [i,[name,clue,fact]] of birds.entries())note(h.birds?.[i]?name+' · '+clue+'. '+fact:'? · '+clue)
 }
 function sky(){
  if(!inWing('balcony'))return;
  page('Loft lookout','compass',roomMenu);
  note('From here the clouds look close enough to catch. '+skyWatch.report());
  option('moon','Look through telescope','Turn and tilt · Try night and morning',()=>skyWatch.viewer(sky));
  skyWatch.entry(sky);
  for(let i=0;i<3;i++){
   const day=farm.day+i;
   option(weatherIcon(day),dateOf(day),estate.climate(day)+' · '+(rains(day)?'Rain waters the garden':'Check your watering can'),()=>{if(i)estate.calendar();else riverPanel()})
  }
 }
 function handle(k){
  if(!Object.hasOwn(fixtures,k))return false;
  ({trayBird:feeder,easel:art,spyglass:sky})[k]();return true
 }
 function birdModel(root,i){
  const [, , ,c,chest]=birds[i],g=group(root,0,1.596,-2.48),wing=i===2?0x303440:c;
  for(const s of [-1,1])rod(g,0x725438,[s*.156,.04,.188],[s*.107,.308,.013],.037);
  oval(g,c,0,.48,0,.76,.818,.921,14);
  oval(g,chest,0,.473,.204,.649,.728,.671);
  for(const s of [-1,1]){
   oval(g,wing,s*.339,.543,-.066,.213,.477,.869).rotation.x=-.41;
   if(i===3)for(let n=0;n<3;n++)box(g,0x153d66,s*.428,.533,-.121+n*.117,.026,.191,.044).rotation.x=-.4;
   gem(g,wing,.114*s,.497,-.717,.248,.137,.843).rotation.x=.21
  }
  oval(g,c,0,.918,.219,.756,.666,.732,13);
  if(i===3)gem(g,c,0,1.223,.125,.41,.52,.344).rotation.x=-.496;
  for(const s of [-1,1]){
   if(i===1)oval(g,white,s*.212,.855,.438,.289,.21,.231);
   oval(g,ink,s*.207,.99,.494,.121);
   oval(g,white,s*.207,1.021,.55,.048)
  }
  gem(g,0xffa52d,0,.879,.636,.293,.217,.32);
  bake(g,false);return g
 }
 function deckFloor(g,k){
  const high=k==='balcony';
  box(g,0x704931,0,-.244,0,10.92,.315,8.96);
  for(let j=-9;j<=9;j++)box(g,j%2?0xd09a64:0xe3b17a,j*.562,-.061,0,.55,.136,8.86);
  box(g,0x326357,0,1.01,-4.233,10.82,.158,.147);
  for(let j=-8;j<=8;j++)box(g,cream,j*.656,.508,-4.231,.114,1.024,.117);
  const last=high?-2.31:-.44;
  box(g,high?0x6a9a69:0x87b760,0,last,-7.55,61,.19,55);
  for(const s of [-1,1]){
   for(const t of [-1,1])box(g,0x67412a,s*5.12,last/2,t*4.17,.246,-last,.246);
   if(high)rod(g,timber,[s*3.82,last,4.19],[s*5.12,-.31,4.19],.093)
  }
  for(let i=0;i<6;i++)box(g,i%2?0xc8a579:0xd2ad7b,0,last+.103,4.91+i*.842,1.76,.063,.799);
  for(let j=-6;j<=6;j++){
   const x=j*3.462;
   gem(g,0x789c96,x,high?-.76:-.62,-14-Math.cos(j),8,6+Math.sin(j*7)*3,7,1);
   valleyWorks.pine(group(g,0,last,0),x,-8.34-Math.cos(j*4.1),.783+.16*Math.sin(j*3),seasonIndex()===3)
  }
  for(const s of [-1,1]){
   for(let i=-5;i<=5;i++)box(g,cream,s*5.212,.518,i*.815,.147,1.03,.145);
   box(g,0x336551,s*5.208,1.057,0,.17,.16,8.849);
   box(g,0x336551,s*3.176,.41,4.254,4.07,.822,.151);
   for(let j=0;j<3;j++)valleyWorks.pine(group(g,0,last,0),s*(7.768+j*.7),3.21-j*3,.94+j*.091,seasonIndex()===3);
   const x=s*4.264;
   tube(g,0xb6613e,x,.49,-3.13,.598,.44,.911);
   for(let j=0;j<9;j++){
    const z=-3.13+.367*Math.cos(j*1.631),a=x+.369*Math.sin(j*1.631),y=1.19+.69*(j%4)/3;
    rod(g,0x2d773d,[x,.91,-3.13],[a,y,z],.039);
    gem(g,j%2?0xf98caa:0xffe595,a,y,z,.41,.28,.363,1)
   }
  }
  rug(g,0,3.61,1.84,1.014,0x317263);spot('exit',0,3.92,1.042,.46)
 }
 function add(root,g,k,use,model,lit){
  use('hall',0,2.95,.56,0,3.58);use('switchLight',1.2,3,1.2,1.26,4);
  box(g,0x366755,1.28,1.02,4.06,.34,.37,.2);box(g,cream,1.28,1.09,3.93,.17,.17,.11);
  let update=()=>{};
  if(k==='artRoom'){
   const oak=0xbb713a;
   for(const s of [-1,1]){
    windowBox(g,s*3,2.57,-4,1.76,1.48,false);
    rod(g,oak,[s*.58,3.33,-3.837],[s*1.17,.09,-3.382],.075);
    const x=3.648*s;
    box(g,0x2d786d,x,.61,-1.28,2.09,1.24,1.377);box(g,oak,x,1.23,-1.28,2.162,.149,1.445);
    for(let j=-1;j<=1;j++){
     tube(g,cream,x+j*.55,1.458,-1.184,.232,.174,.371);
     tube(g,parseInt(colours[j+3+(s===1?2:0)].slice(1),16),x+j*.55,1.661,-1.184,.224,.23,.057);
     rod(g,0x83411b,[x+j*.55,1.61,-1.18],[x+j*.55+.171,2.08,-1.23],.041)
    }
    block(x,-1.28,2.19,1.46);model('fern',4.16*s,2.69)
   }
   box(g,0x86513d,0,2.46,-3.822,2.52,2.52,.15);box(g,0xffc849,0,2.46,-3.757,2.36,2.36,.048);
   box(g,oak,0,1.226,-3.593,2.86,.106,.424);
   block(0,-3.56,2.81,.483);use('easel',0,-2.36,2.41,0,-3.56);places.at(-1).badgeX=1.97;
   rug(g,0,.52,3.82,2.446,0x2b8375);update=picture(root)
  }else{
   deckFloor(g,k);
   model('sofa',-3.988,.042,pi/2,1.23);block(-3.988,.042,1.34,3.16);
   use('sofaRest',-2.51,.05,1,-3.78,.042);
   model('dining',3.46,.96);model('chair',3.42,2.33,pi);block(3.46,1.44,1.91,3.02);
   if(k==='patio'){
    box(g,0x8d522e,0,.77,-2.47,.22,1.55,.22);
    box(g,0xc0773b,0,1.51,-2.47,2.23,.174,1.47);
    for(let i=0;i<14;i++)gem(g,0xf6c45f,Math.sin(i)*.863,1.607,-2.46+Math.cos(i*2)*.601,.093,.087,.097);
    for(const s of [-1,1])box(g,0x25635f,s*1.023,1.623,-2.47,.105,.158,1.478);
    block(0,-2.47,2.188,1.521);use('trayBird',0,-1.16,2.43,0,-2.44);places.at(-1).badgeX=1.88;
    const guests=birds.map((b,i)=>birdModel(root,i));
    const vine=group(root);
    for(let i=-8;i<=8;i++)daisy(vine,i*.64,1.34+.12*Math.cos(i*1.76),-4.073,.211,0xffce33);
    bake(vine,false);
    update=t=>{
     const i=bird();
     for(const [j,o] of guests.entries())o.visible=i===j;
     guests[i].rotation.y=.46+.58*Math.sin(t*1.23);
     guests[i].rotation.x=.157*Math.max(0,Math.sin(t*2.4));
     vine.visible=found()===4
    }
   }else{
    for(let j=0;j<3;j++)rod(g,0xb36e3a,[.893*Math.cos(j*tau/3),0,-2.266+.92*Math.sin(j*tau/3)],[0,1.357,-2.266],.094);
    const glass=group(g,0,1.788,-2.266);glass.rotation.x=.29;glass.rotation.y=.41;
    for(const [c,z,r,l] of [[0x27838d,0,.325,1.73],[0xfdd570,-.871,.357,.147],[0x65c9db,-.948,.293,.04],[0xfab94d,.931,.171,.371],[0x2b3645,1.122,.184,.133]])
     tube(glass,c,0,0,z,r,r,l,16).rotation.x=pi/2;
    block(0,-2.266,1.958,2.156);use('spyglass',0,-.736,1.816,0,-2.16);places.at(-1).badgeX=1.82
   }
  }
  return t=>{lit.material.opacity=familyHome.on()?.174:0;update(quietMotion.matches?0:t)}
 }
 valleyBook.add('farm','home','House additions','Art room, garden patio and loft balcony',()=>book(),()=>chapter()>=7&&!voyage);
 return {options,book,deck,enabled,add,handle}
})();
