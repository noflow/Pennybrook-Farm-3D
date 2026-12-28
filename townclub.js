'use strict';
// A daily board, a shared building project and a visiting stall at the town fountain.
const townClub=(()=>{
 const {near,go}=townVisits,{page,shelf}=valleyBook;
 const state=()=>farm.townClub||{},data=()=>farm.townClub??={};
 const active=()=>!!openBeds()&&!voyage;
 const boardDay=()=>state().jobs?.day===farm.day?state().jobs:{};
 const jobs=()=>{
  const v=data();
  if(v.jobs?.day!==farm.day)v.jobs={day:farm.day};return v.jobs
 };
 const villagersToday=()=>[(farm.day+1)%5,(farm.day+3)%5];
 const stamps=()=>Math.max(0,state().stamps|0);
 const round=()=>['Seed swap','Cake tasting','The kite club','Lost mitten','Picnic plans','Story hour','Berry day'][(farm.day-1)%7];
 const errands=['A packet of striped seeds','A slice of berry cake','A tail for the town kite','A mitten from the bridge','A checked picnic cloth','Grandma’s favourite book','A basket of berries'];
 const goods=['flower','berryWild','rock','mushroom','wood','flower','berryWild'];
 const wanted=()=>goods[(farm.day-1)%7];
 const fishTotal=()=>Object.values(farm.catches||{}).reduce((n,v)=>n+(+v||0),0);
 const points=()=>['post','fish','goods'].filter(k=>boardDay()[k]===true).length;
 const projectNames=['Patch the roof','Open the reading room','Open the kitchen','Raise the bunting'];
 const bundles=[
  [['wood',2],['rock',1],['flower',1]],
  [['Seashell',1],['quartz',1],['sketch',2]],
  [['Carrot',1],['Tomato',1],['Egg',1]],
  [['wood',3],['Honey',1],['Milk',1]]
 ];
 const project=()=>clamp(state().project|0,0,bundles.length);
 const piece=(k,n)=>{
  if(k==='sketch')return {name:'Tiny friend sketches',icon:'frog',count:leafTrail.count,take:()=>{},hint:'Copy two sketches from the field guide',go:leafTrail.album};
  const obj=storyItem(k);
  if(k==='Seashell'){obj.hint='Look at Shell Beach';obj.go=()=>adventures.trip('beach')}
  if(k==='quartz'){obj.hint='Play Lily pad hop at Fern Falls';obj.go=()=>adventures.trip('trail0')}
  if(k==='Milk'){obj.hint='Milk your cow';obj.go=()=>goTo('barn')}
  if(k==='Honey'){obj.hint='Visit the hives';obj.go=()=>adventures.trip('trail2')}
  return obj
 };
 const name=()=>project()===4?'Hall complete!':projectNames[project()];
 function link(){
  if(active())option('town','Community Hall',name()+' · '+points()+' / 3 jobs',()=>hall())
 }
 function hall(msg=''){
  if(!near())return go('Community Hall','town',()=>hall());
  page('Community Hall','town',()=>shelf('town'),msg);
  const h=project();
  note(h+' / 4 projects · '+stamps()+' helper stamps. Everyone can help.');
  option('orders','Noticeboard',points()+' / 3 today · Fresh jobs every morning',()=>board());
  option('build',name(),h===4?'See what you helped build':'Choose one thing to give',h===4?tour:()=>projectPage());
  storyParade.link();
  if(growing.hasMill())option('cookpot','Supper club',production.served()+' / 3 recipes',()=>production.supper());
  if(h<4)option('home','Walk inside','Look around the hall',tour);
  option('basket','Marigold’s cart',marketInfo(),()=>cart());
  option('diamond','Museum','Visit the galleries next door',()=>valleyMuseum.open())
 }
 function projectPage(msg=''){
  const h=project();
  if(h===4)return hall(msg);
  page(name(),'build',()=>hall(),msg);
  const rewards=['Everyone has shelter','Books arrive from town','Rosie opens the stove','Party lights and a big picnic'];
  note(rewards[h]+'. Finish the project for '+(h===3?'20 XP and a gold star.':'8 XP.'));
  for(const [i,[k,n]] of bundles[h].entries()){
   const given=!!state().gifts?.[i],it=piece(k,n),have=it.count();
   const title=n+' × '+it.name;
   option(it.icon,title+(given?' ✓':''),given?'Already given':have>=n?'Ready · Review donation':have+' / '+n+' · '+it.hint,()=>{
    if(h!==project()||!near()||state().gifts?.[i])return;
    if(it.count()<n){
     if(['Milk','Egg'].includes(k)&&chapter()<4)return growing.path();
     if(k==='Carrot'||k==='Tomato')return growing.garden();
     return it.go()
    }
    page('Help the hall',it.icon,()=>projectPage());
    note((k==='sketch'?'Copy these sketches?':'Give '+title+' from your bag?')+' Donations stay in the hall.');
    const yes=option(it.icon,'Give to hall',title,()=>{
     if(!yes.isConnected||!near()||h!==project()||state().gifts?.[i]||it.count()<n)return;
     const saved=estate.saveChange(()=>{
      const d=data();it.take(n);(d.gifts??={})[i]=true;
      if(bundles[h].every((_,j)=>d.gifts[j])){
       d.project=h+1;d.gifts={};earnSkill(h===3?20:8)
      }
      return true
     });
     if(!saved)return projectPage(estate.retry());
     if(h===project())return projectPage('Thank you for '+it.name.toLowerCase()+'!');
     hall(h===3?'★ Grand opening! +20 XP':'Project complete! +8 XP · Walk inside to see your work.')
    });
    option('exit','Keep it','Come back later',()=>projectPage())
   },given)
  }
 }
 function board(msg=''){
  if(!near())return go('Noticeboard','orders',()=>board());
  page('Noticeboard','orders',()=>hall(),msg);
  const d=boardDay(),[id,other]=villagersToday(),item=piece(wanted(),1);
  note(dateOf(farm.day)+' · '+points()+' / 3 today · Each job earns a stamp, 2 coins and 3 XP. No penalty for leaving one.');
  option(portraitKey(id),round()+(d.post===true?' ✓':''),d.post===true?'Delivered':d.post?'Bring the parcel to '+villagers[id].name:'Deliver a little parcel to '+villagers[id].name,()=>{
   if(d.post)return visitNeighbour(id);
   const ok=estate.saveChange(()=>{jobs().post='carrying';return true});
   board(ok?errands[(farm.day-1)%7]+'! Choose '+round()+' to walk to '+villagers[id].name+'.':estate.retry())
  },d.post===true);
  const fishing=Number.isInteger(d.before),done=fishing&&fishTotal()>d.before,limit=catchLimit()<=0&&!done;
  option('fish','Fin count'+(d.fish?' ✓':''),d.fish?'Reported':limit?'No catches left today':done?'Report your catch · Keep your fish':fishing?'Cast anywhere · Go to Willow Bend':'Count your next catch for Finn',()=>{
   if(done)return reward('fish',()=>fishTotal()>boardDay().before);
   if(fishing)return adventures.trip('fish');
   const saved=estate.saveChange(()=>{jobs().before=fishTotal();return true});
   board(saved?'Now catch one fish and come back here.':estate.retry())
  },!!d.fish||limit);
  const desc={flower:'a wildflower',berryWild:'some berries',wood:'a piece of wood',rock:'a stone',mushroom:'a mushroom'}[wanted()];
  option(item.icon,villagers[other].name+'’s request'+(d.goods?' ✓':''),d.goods?'Thank you!':'Bring '+desc+' · '+item.count()+' in bag',()=>{
   if(!item.count())return item.go();
   page('A small favour',portraitKey(other),()=>board());
   note('Give '+desc+' for today’s request?');
   const yes=option(item.icon,'Hand it in','Bring one from your bag',()=>{
    if(yes.isConnected)reward('goods',()=>item.count()>0,()=>item.take(1))
   });
   option('exit','Keep it','Back to today’s jobs',()=>board())
  },!!d.goods);
  option('town','Visit the hall',name(),()=>hall())
 }
 function delivery(id){
  const [to]=villagersToday();
  if(id!==to||boardDay().post!=='carrying')return;
  const row=option('orders','Deliver parcel',round()+' · Hand the parcel to '+villagers[id].name,()=>{
   if(row.isConnected)reward('post',()=>id===villagersToday()[0]&&boardDay().post==='carrying',null,id)
  })
 }
 function reward(k,ready,take,id){
  if(boardDay()[k]===true||!ready()||id==null&&!near())return;
  const ok=estate.saveChange(()=>{
   take?.();jobs()[k]=true;data().stamps=stamps()+1;
   earnSkill(3);farm.coins+=2;return true
  });
  const msg=ok?'Stamp '+stamps()+'! +2 coins · +3 XP':estate.retry();
  if(id==null)board(msg);else conversation(id,msg)
 }
 const visiting=day=>[2,5].includes((day-1)%7+1);
 const marketInfo=()=>{
  if(visiting(farm.day))return 'In the square today · Three offers';
  let d=farm.day+1;while(!visiting(d))d++;
  return 'Returns '+dateOf(d)+' · Days 2 and 5 each week'
 };
 const chimes=['Sea blue','Wild rose','Sunbeam','Moon mist'];
 const colours=[0x65c8ef,0xe26489,0xffbd37,0xbd92fe];
 function cart(msg=''){
  if(!near())return go('Marigold','basket',()=>cart());
  page('Marigold’s cart','basket',()=>hall(),msg||marketInfo());
  const bought=i=>state().stall?.[i]===farm.day;
  const v=Math.floor((farm.day-1)/7)*2+Number((farm.day-1)%7===4);
  const today=visiting(farm.day),c=v%4;
  note('I visit twice a week. Each deal is available once per visit. Collect my glass chimes to hang in the hall.');
  note(farm.coins+' coins · '+stamps()+' stamps · '+chimes.filter((_,i)=>state().chimes?.[i]).length+' / 4 chimes');
  if(!today)return;
  const k=['flower','berryWild','mushroom'][v%3],s=chapter()<2?0:[0,1,2][v%3];
  const deals=[
   [k,resources[k][0]+' × 2',5,()=>craft.bag[k]=owned(k)+2],
   [seeds[s].icon,seeds[s].name+' seeds × 2',Math.max(1,2*seeds[s].cost-1),()=>farm.stock[s]+=2],
   ['diamond',chimes[c]+' chime',8,()=>{const d=data();(d.chimes??={})[c]=true}]
  ];
  for(const [i,[ic,title,cost,apply]] of deals.entries()){
   const gone=bought(i)||i===2&&state().chimes?.[c];
   option(ic,title,gone?'Sold ✓':cost+(cost===1?' coin':' coins')+(i===2?' · Or earn 3 stamps':''),()=>{
    page('Marigold’s cart',ic,()=>cart());
    note(title+' · '+farm.coins+' coins in your bag');
    function buy(free){
     if(!near()||!visiting(farm.day)||bought(i)||i===2&&state().chimes?.[c])return;
     if(free?(i!==2||stamps()<3):farm.coins<cost)return;
     const ok=estate.saveChange(()=>{
      if(!free)farm.coins-=cost;
      const d=data();(d.stall??={})[i]=farm.day;apply();return true
     });
     cart(ok?'Enjoy your '+title+'!':estate.retry())
    }
    option('coin','Buy for '+cost+(cost===1?' coin':' coins'),title,()=>buy(false),farm.coins<cost);
    if(i===2)option('star','Stamp club gift','Show 3 stamps to take this free. Keep your stamps.',()=>buy(true),stamps()<3);
    option('exit','Keep looking','',()=>cart())
   },!!gone)
  }
 }
 function snack(step=0,msg=''){
  if(!near()||project()<3)return;
  page('Hall kitchen','cookpot',()=>hall(),msg);
  if(state().picnic===farm.day)return note('You cooked for the neighbours today. Come back tomorrow.');
  const steps=['Wash the vegetables','Chop the vegetables','Simmer the soup'];
  note(['The carrots are muddy!','The carrots are too big for the pot.','The little pieces are ready to cook.'][step]);
  for(const i of [2,0,1]){
   const row=option(['drop','carrot','cookpot'][i],steps[i],'Rosie supplies the ingredients',()=>{
    if(!row.isConnected||state().picnic===farm.day)return;
    if(i!==step)return snack(step,'Try this · '+steps[step]);
    if(i<2)return snack(i+1);
    const ok=estate.saveChange(()=>{data().picnic=farm.day;earnSkill(2);return true});
    hall(ok?'Soup for everyone! +2 XP':estate.retry())
   },i<step)
  }
 }
 let marigold;
 function tour(){
  if(!near())return;
  fieldTrip.launch({title:'Community Hall',art:'town',back:()=>hall(),start:[0,4.77],setup:a=>{
   a.view={up:5.35,away:7.38,look:1.51};
   const g=group(a.scene),h=project(),cream=0xffe2af,oak=0x915337,green=0x306552;
   for(let j=0;j<19;j++)box(g,j%2?0xb07a4a:0xb28054,0,-.15,-7+j*.869,16,.297,.859);
   for(const s of [-1,1]){
    box(g,cream,s*7.48,2,0,.147,4.6,16);
    for(let j=0;j<4;j++)box(g,oak,s*7.31,2,3.77*j-6,.278,4.51,.32)
   }
   box(g,cream,0,1.95,-7.24,15,4,.29);
   for(let j=-3;j<=3;j++){
    const x=j*2.11;
    box(g,oak,x,2.1,-6.92,.26,4.26,.46);
    if(j<3){
     box(g,green,x+1.055,2.21,-6.947,1.666,2.16,.183);
     box(g,0xb7ebff,x+1.055,2.21,-6.837,1.489,1.968,.17);
     box(g,green,x+1.055,2.21,-6.707,1.526,.115,.095)
    }
   }
   if(h){
    for(let i=-8;i<=8;i++){
     box(g,i%2?0x925e39:0xad6439,i*.902,4.733,-6.64,.898,.19,3.39);
     if(i%4===0)box(g,0x6c3d2f,i*.902,4.37,-6.75,.273,.53,3.34)
    }
    box(g,0x904835,0,4.24,-5.04,15.6,.55,.26)
   }else{
    for(let i=0;i<8;i++)box(g,oak,3.45,1.33,.477*i,.56,2.53,.442).rotation.z=.98
   }
   storyParade.rack(g);
   const chimesOn=[];
   for(let j=0;j<4;j++)if(state().chimes?.[j]){
    const at=a.object((j-1.5)*1.146,-4.831,g=>{
     rod(g,oak,[0,4.33,0],[0,3.52,0],.026);
     gem(g,colours[j],0,3.35,0,.461,.563,.374);
     for(const s of [-1,0,1])tube(g,0xf2cf7b,s*.116,2.988,0,.028,.028,.411+(s+1)*.096)
    });
    chimesOn.push(at)
   }
   function table(x,z){
    contact(a.scene,x,z,5.18,2.76,.041);
    box(g,oak,x,1.03,z,3.157,.23,1.49);
    for(const s of [-1,1])for(const t of [-1,1])box(g,0x734330,x+1.274*s,.48,z+.526*t,.19,.96,.19)
   }
   if(h>=2){
    for(let j=0;j<4;j++){
     for(let i=0;i<12;i++)box(g,[0xbb5740,green,0x256aa4,0xd3a038][(i+j)%4],-5.53+i*.19,.442+j*.783,-3.488,.176,.476+(i%4)*.063,.487);
     box(g,oak,-4.44,j*.783+.123,-3.595,2.76,.13,.877)
    }
    for(const s of [-1,1])box(g,oak,-4.44+s*1.36,1.59,-3.595,.149,3.167,.918)
   }
   if(h>=3){
    table(4.23,-3.49);
    for(let i=0;i<8;i++)oval(g,0xeab257,3.24+(i%4)*.63,1.32,-3.64+(i>>2)*.566,.556,.372,.394);
    box(g,0x263542,5.95,.926,-4.972,1.69,1.84,1.26);
    tube(g,0x374859,5.95,2.56,-4.972,.27,.286,1.896)
   }
   if(h===4){
    for(let n=0;n<5;n++){
     const t=tau*n/5;
     gem(g,0xffcd3e,.206*Math.sin(t),2.574+.206*Math.cos(t),-4.093,.364,.662,.233).rotation.z=-t
    }
    table(0,-3.11);box(g,0xf6bd74,0,1.122,-3.11,3.183,.123,1.554);
    for(const x of [-1,1]){
     tube(g,white,x,1.229,-3.11,.438,.334,.089);
     for(let i=0;i<5;i++)oval(g,i%2?0xf14323:0x86c81f,x+.191*Math.sin(i*2.7),1.401+.047*i,-3.11+.17*Math.cos(i*2.7),.241)
    }
    for(let j=-9;j<=9;j++){
     const x=j*.733;
     tube(g,colours[(j+12)%4],x,3.59+x*x*.024,-4.14,.278,.009,.547,4)
    }
   }
   for(const s of [-1,1])box(g,oak,-4+s*1.31,1.39,1.79,.174,2.79,.214);
   box(g,green,-4,1.688,1.79,2.93,1.84,.187);
   for(let j=0;j<3;j++)box(g,cream,-4.83+j*.833,1.709,1.913,.637,1.04,.042,(j-1)*.11);
   if(visiting(farm.day)){
    marigold??=farmer({name:'Marigold',npc:true,skin:1,hair:2,hat:0xf87731,shirt:2,style:1});
    const host=marigold.root;
    a.scene.add(host);host.position.set(2.13,0,1.72);host.rotation.y=-.51;
    contact(a.scene,2.13,1.72,1.46,1.39,.049);
    table(4.12,1.66);
    for(let j=0;j<7;j++)box(g,j%2?cream:0xe1654c,2.62+j*.496,2.55,1.66,.491,.149,1.86);
    for(const s of [-1,1])box(g,oak,4.12+s*1.46,1.544,1.66,.14,1.99,.175);
    for(let j=0;j<5;j++)gem(g,colours[j%4],3.09+j*.5,1.42,1.64,.445,.593,.428)
   }
   a.pack(g);
   a.animate=(t,dt)=>{
    if(marigold?.root.parent===a.scene)marigold.animate(dt,t,0,false,{wave:t%8<1?Math.sin(t%8*pi):0});
    chimesOn.forEach((m,i)=>m.rotation.z=.033*Math.sin(2.5*t+i))
   };
   a.labelText=()=>h+' / 4 projects';a.clue=()=> 'Tap the board or a table';
   a.point(-4,1.79,'See jobs',()=>board(),{name:'board',hint:'Noticeboard'});
   a.point(0,-3.11,h===4?'Celebrate':'Help build',()=>h===4?a.finish('You brought the town together!'):projectPage(),{name:'project',hint:name(),radius:2.51,approach:{x:-.83,z:-1.07}});
   if(h>=2)a.point(-4.44,-3.49,'Read stories',frontPorch.album,{name:'books'});
   if(h>=3)a.point(4.23,-3.49,'Cook soup',()=>snack(),{name:'kitchen'});
   if(visiting(farm.day))a.point(4.12,1.66,'Shop',()=>cart(),{name:'cart',radius:2.24,approach:{x:3.79,z:3.45}})
  }})
 }
 valleyBook.add('town','town','Community Hall',name,()=>hall(),active);
 valleyBook.add('town','orders','Noticeboard',()=>points()+' / 3 jobs today · '+stamps()+' stamps',()=>board(),active,()=>active()&&points()===0);
 valleyBook.add('town','basket','Marigold’s cart',marketInfo,()=>cart(),active,()=>active()&&visiting(farm.day));
 valleyBook.add('farm','cookpot','Supper club',()=>production.served()+' / 3 recipes · '+(farm.production.supper?'Tiny chefs ✓':'Share in town'),()=>production.supper(),()=>growing.hasMill()&&!voyage,()=>!farm.production.supper&&production.served()===3);
 return {link,hall,board,cart,delivery,project,tour}
})();
