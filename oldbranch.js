'use strict';
// Grandma's second farm is part of the current slot and shares its clock, stock and harvest.
const oldBranch=(()=>{
 const {get,change,page,menu,register,point,layer}=ownWorld;
 const {trail,cabin,flower,person}=living;
 const town=()=>get().junction||{},land=()=>get().vale||{};
 const active=()=>chapter()>=7;
 function book(msg=''){
  page('The missing railway','railway',menu,msg);
  if(!active())return option('build','Build the workshop','Gus needs tools to open the old line',()=>growing.path());
  const j=town();
  if(!j.mark)return option('boot','Find old tracks','Follow the broken rails west of the orchard',()=>ownWorld.go('spur'));
  if(!j.switch)return lever();
  option('railway','Mothlight Junction','Visit the old mining settlement',()=>settlement());
  option('pickaxe','Fossil field','Brush and assemble two creatures',()=>museum());
  if(j.key)option('home','Grandma’s second farm',land().level?'Visit Lantern Farm':'Open the gate with the brass key',()=>farmPage());
  else option('compass','A folded letter',j.platform?'Look in the fossil field for a key':'Repair the old platform',()=>j.platform?museum():settlement())
 }
 function rails(g){
  for(let j=0;j<13;j++)box(g,timber,0,.105,5-j*.86,2.51,.119,.29);
  for(const s of [-1,1])box(g,0x536372,s*.783,.198,0,.115,.123,11.04)
 }
 function spur(){
  if(town().switch)return settlement();
  if(town().mark)return lever();
  let signal;
  trail({title:'Forgotten tracks',art:'railway',back:book,
   steps:[[2,2,'Read sign','Two red lamps…'],[-2,-1,'Clean plate','…and one blue.'],[1,-4,'Pull lever','A picture lock!','hammer']],
   build(a){a.object(0,0,rails);a.object(2,2,g=>{box(g,timber,0,1,0,.16,2,.22);box(g,honey,0,1.81,0,1.66,.75,.19);for(const s of [-1,1])oval(g,0xf03535,s*.35,1.82,.16,.411)});
    a.object(-2,-1,g=>box(g,0x198fd4,0,.524,0,1.09,1.054,.21));
    signal=a.object(1,-4,g=>{rod(g,ink,[0,0,0],[0,1.5,0],.063);oval(g,honey,0,1.5,0,.336)})
   },draw:a=>signal.rotation.z=a.n===3?-.6:.39,record:(_,n)=>{if(n===3)(ownWorld.data().junction??={}).mark=true},finish:()=>lever()
  })
 }
 function lever(msg=''){
  page('Signal lock','lamp',menu,msg);note('Two red lamps and one blue. Which signal do we need?');
  for(const [i,title] of ['One red, two blue','Two red, one blue','All red'].entries())option('lamp',title,'',()=>i===1?change(d=>d.junction.switch=true,()=>settlement('The old line is open!'),book):lever('Count the two red lights on the sign first.'))
 }
 function junction(a){
  a.object(0,0,g=>{
   rails(g);cabin(group(g,-4,.04,-4.22),0x97623d,0x5a5252);
   cabin(group(g,4.19,.04,-4.52),0xbf8860,0x55404e);
   for(let j=-2;j<=2;j++)gem(g,0x706576,j*4.1,0,-8.5,6.7,9+Math.cos(j*4)*3,5.2);
   for(const s of [-1,1])box(g,timber,4+s*.89,1.3,1.52,.24,2.6,.265);
   box(g,timber,4,2.63,1.52,2.31,.31,.254);
   box(g,ink,4,1.22,1.38,1.68,2.44,.09)
  });
  person(a,4,-2,2)
 }
 function settlement(msg=''){
  if(!town().switch)return book();
  page('Mothlight Junction','railway',book,msg);
  const fixed=town().platform;
  option('build',fixed?'Visit the station':'Repair the platform',fixed?'Meet Gus':'Find the stationmaster’s letter',()=>trail({
   title:'Mothlight Junction',art:'railway',back:()=>settlement(),
   steps:[[-2,2,'Meet Gus','The stationmaster knew Grandma.'],[3,1,'Search mine','A bundle of old planks!'],[-2,-2,fixed?'Read letter':'Fix boards','Look for a key under the bones.',fixed?null:'hammer']],
   build(a){junction(a);a.platform=a.object(-2,-1,g=>{for(let j=-3;j<=3;j++)box(g,honey,0,.282,j*.487,2,.397,.464)})},
   draw:a=>a.platform.visible=!!fixed||a.n===3,record:(_,n)=>{if(n===3)town().platform=true},finish:()=>settlement('“Where the sea once was, a fin points home.”')
  }));
  option('pickaxe','Fossil field','Dig in the ancient lake bed',()=>museum());
  if(town().key)option('home','Lantern Farm','Grandma’s hidden fields',()=>farmPage())
 }
 const fossils=['Sailfin','Sky glider'],pieces=['Spine','Skull','Ribs','Fins','Wings'];
 const exhibit=i=>town().bones?.[i]||{dug:0,fit:0};
 const sequence=i=>[0,2,i?4:3,1];
 function skeleton(g,i,stage){
  const bone=0xffe3af;
  if(stage>=1)for(let j=-5;j<=5;j++)oval(g,bone,j*.283,1.02+.042*Math.cos(j),0,.324,.227,.249);
  if(stage>=2)for(let j=-2;j<=2;j++){
   const rib=ring(g,bone,j*.324,.768,0,.312-.027*Math.abs(j),.037);rib.rotation.y=pi/2
  }
  if(stage>=3)for(const s of [-1,1]){
   if(i){
    rod(g,bone,[.49,1,0],[0,1.512,1.23*s],.071);rod(g,bone,[0,1.512,1.23*s],[-1,1.102,2.63*s],.067);
    for(let j=0;j<5;j++)rod(g,bone,[0,1.512,1.23*s],[-1.18+j*.263,.967,(1.19+j*.273)*s],.031)
   }else for(let j=0;j<6;j++)rod(g,bone,[-1.42,1,0],[-1.84,s*(.19+j*.128)+1,0],.043)
  }
  if(stage>=4){
   oval(g,bone,1.62,1.14,0,.737,.709,.633);gem(g,bone,2,1.02,0,.91,.37,.419);
   for(const s of [-1,1])oval(g,ink,1.68,1.22,.27*s,.156,.171,.085)
  }
 }
 function museum(msg=''){
  if(!town().switch)return book('Find the old branch line first.');
  page('Fossil field','pickaxe',book,msg);
  fossils.forEach((f,i)=>{
   const {dug,fit}=exhibit(i);
   option('diamond',f,dug<4?'Brush soil · '+dug+' / 4':fit<4?'Fit bones · '+fit+' / 4':!i&&town().platform&&!town().key?'Search for the key':'✓ See skeleton',()=>dug<4?dig(i):fit<4?assemble(i):display(i))
  });
  if(exhibit(0).fit===4&&!town().platform)option('build','Junction platform','Find the letter about this key',()=>settlement());
  if(town().key)option('home','Use the key','Find Lantern Farm',()=>farmPage())
 }
 function dig(i){
  const sites=[[-2,2],[2,2],[-2,-2],[2,-2]];
  const samples=[];
  trail({title:fossils[i]+' dig',art:'pickaxe',back:()=>museum(),index:exhibit(i).dug,steps:sites.map(([x,z],k)=>[x,z,'Brush dust',pieces[sequence(i)[k]]+' uncovered!']),
   build(a){
    a.object(0,0,g=>box(g,0xe9ba77,0,.029,0,10,.076,10));
    sites.forEach(([x,z],j)=>{
     a.object(x,z,g=>{rod(g,cream,[-.67,.15,0],[.68,.15,0],.094);for(const s of [-1,1])oval(g,cream,s*.653,.14,0,.32,.187,.333)});
     samples.push(a.object(x,z,g=>{for(let k=0;k<9;k++)gem(g,k%2?0xb0763f:0xd79d5d,.736*Math.cos(k),.211,.367*Math.sin(k),.919,.53,.914)}))
    });
    a.brush=a.object(0,0,g=>{box(g,honey,0,.71,0,.17,1.02,.177,.42);box(g,cream,.225,.224,0,.549,.336,.238)})
   },draw:a=>samples.forEach((m,j)=>m.visible=j>=a.n),
   update(a,t){
    const p=sites[a.n];a.brush.visible=!!p&&a.close;
    if(p)a.brush.position.set(p[0]+.52*Math.sin(7*t),0,p[1])
   },
   record:(_,n)=>{const r=town().bones??={};(r[i]??={dug:0,fit:0}).dug=n},finish:()=>assemble(i),end:'Fit bones'
  })
 }
 function assemble(i,msg=''){
  const e=exhibit(i),order=sequence(i);
  if(e.fit===4)return display(i);
  page('Assemble '+fossils[i],'diamond',()=>museum(),msg);
  note(['Start with the backbone.','What protects the chest?',i?'What helps it fly?':'What helps it swim?','Finish with the head.'][e.fit]);
  for(const k of [1,i?4:3,0,2])if(!order.slice(0,e.fit).includes(k))option('rock',pieces[k],'',()=>{
   if(k!==order[e.fit])return assemble(i,'That piece fits somewhere else. Try again.');
   change(()=>{e.fit++},()=>assemble(i,'Click! '+e.fit+' of 4.'),m=>assemble(i,m))
  });
  if(e.fit)option('compass','Check model','See your work',()=>display(i))
 }
 function display(i){
  const complete=exhibit(i).fit===4,found=!i&&complete&&town().platform&&!town().key;
  trail({title:fossils[i],art:'diamond',back:()=>museum(),steps:[[0,0,found?'Take key':'Inspect',found?'Grandma’s key!':'A piece of prehistory!']],
   build(a){
    a.object(0,0,g=>{box(g,0x915038,0,.25,0,4.91,.41,1.27);skeleton(group(g,0,.59,0),i,exhibit(i).fit);if(found)ring(g,honey,-1.92,.769,.49,.19,.064)});
    a.view={up:4.14,away:7.35,look:1.34}
   },record:()=>{if(found)town().key=true},finish:()=>complete?museum(found?'A brass key marked Lantern Farm!':''):assemble(i)
  })
 }
 const projects=[['Open gate',{}],['Mend well',{rock:3}],['Restore cottage',{wood:4,rock:2}],['Build henhouse',{wood:4}]];
 const spots=[[-2.3,2],[2.23,2],[-2.23,-2],[2.23,-2]];
 function farmPage(msg=''){
  if(!town().key)return book();
  const d=land(),n=d.level||0;
  page('Lantern Farm','home',book,msg);
  if(!n)note('“I left a second garden above the mines. Open the gate and bring it back to life.”  — Grandma');
  if(n<4){
   const [title,cost]=projects[n];
   option('build',title,n?costLabel(cost):'Use the key',()=>restore(n,cost),!canMake(cost))
  }
  if(!n)return;
  option('sprout','Walk Lantern Farm',n<2?'Fix the well to grow crops':'Care for four extra beds',()=>visit());
  if(n>=2)for(const [i,label] of ['Carrot','Tomato','Corn'].entries())option(seeds[i].icon,'Plant '+label,(d.seed||0)===i?'✓ Selected · '+farm.stock[i]+' left':'Choose for empty beds',()=>change(()=>{d.seed=i},()=>farmPage(),farmPage));
  if(n>=4)option('hen','Check the henhouse','One corn or wheat seed for a fresh egg each day',()=>hen());
  if(n>=3)note('Rain waters the beds. On dry days, use your new well.')
 }
 function sceneAt(a,n){
  return a.object(0,0,g=>{
   for(const x of [-1,1])box(g,timber,x*1.7,.77,4, .172,1.49,.181);
   for(const [x,z] of spots)box(g,0x8d512c,x,.063,z,1.82,.079,1.73);
   if(!n)for(let j=-4;j<=4;j++)box(g,timber,j*.352,.55,4,.31,1.1,.11);
   if(n>=1)for(let j=-3;j<=3;j++)flower(g,j*.84,-3.46,0xffe164,.763);
   if(n>=2){tube(g,0x908b86,0,.48,0,.723,.704,.9);tube(g,0x51bfe3,0,.965,0,.594,.613,.069)}
   if(n>=3){cabin(group(g,0,0,-6),0xf1bd61,0x317274);makeOrnament(g,'lamp',1.56,-3.91)}
   if(n>=4){const m=group(g,4.94,0,-.26);m.scale.setScalar(.47);cabin(m)}
  })
 }
 function restore(n,cost){
  trail({title:'Lantern Farm',art:'build',back:()=>farmPage(),
   steps:[[0,3,'Turn latch','There are flowers under the weeds.'],[0,0,projects[n][0],n===3?'Farm restored!':'Another light comes on.',n?'hammer':null]],
   build(a){a.before=sceneAt(a,n)},
   draw(a){if(a.n===2){a.before.visible=false;sceneAt(a,n+1)}},
   record:(_,k)=>{
    if(k!==2)return;
    const d=ownWorld.data().vale??={level:0,beds:[null,null,null,null]};
    if(d.level!==n||!canMake(cost))return false;
    if(n&&!paySupplies(cost))return false;
    d.level++
   },finish:()=>farmPage('✓ '+projects[n][0])
  })
 }
 function hen(){
  const d=land(),id=farm.stock[7]?7:2;
  if(d.egg===farm.day||!farm.stock[id])return farmPage(d.egg===farm.day?'Already collected today.':'Bring wheat or corn seed.');
  trail({title:'Lantern hen',art:'hen',back:()=>farmPage(),steps:[[2,0,'Feed '+seeds[id].name,'Cluck!'],[4,1,'Take egg','One egg for your bag.']],
   build(a){sceneAt(a,4);const p=herdArt.make('hen',a.scene,'hen');p.root.position.set(2,.11,0);p.root.scale.setScalar(.94)},
   record:(_,n)=>{if(n===2){if(!farm.stock[id]||d.egg===farm.day)return false;farm.stock[id]--;farm.pals.hen.count++;d.egg=farm.day}},finish:()=>farmPage('One egg collected!')
  })
 }
 function visit(){
  const d=land(),back=()=>farmPage();
  fieldTrip.launch({title:'Lantern Farm',art:'sprout',back,setup(a){
   living.meadow(a);sceneAt(a,d.level);
   const beds=d.beds,seed=d.seed||0;
   const can=i=>d.level>=2&&(!beds[i]?farm.stock[seed]>0:beds[i].age>=seeds[beds[i].id].days||!beds[i].wet);
   a.labelText=()=>d.level<2?'Repair the well':seeds[seed].name+' · '+farm.stock[seed]+' seeds';
   a.clue=()=>beds.some((_,i)=>can(i))?'Follow the star':d.level<2?'Back to repairs':'Return after sleep';
   spots.forEach(([x,z],i)=>{
    let last;
    const draw=()=>{
     if(last){last.removeFromParent();const geo=last.children[0]?.geometry;if(geo){a.baked.splice(a.baked.indexOf(geo),1);geo.dispose()}}
     const b=beds[i];last=a.object(x,z,g=>{
      if(b){crop(g,b.id,b.age);if(b.wet)oval(g,0x60c5fd,.674,.173,.678,.166,.168,.166)}
      else for(const s of [-1,1])box(g,cream,0,.133,0,s===1?.54:.123,.08,s===1?.129:.54)
     })
    };
    draw();
    a.point(x,z,()=>!beds[i]?'Plant':beds[i].age>=seeds[beds[i].id].days?'Pick':'Water',()=>{
     let text;
     a.save(()=>{
      if(!can(i))return false;
      const b=beds[i];
      if(!b){farm.stock[seed]--;beds[i]={id:seed,age:1,wet:rains(farm.day)};text='Planted!'}
      else if(b.age>=seeds[b.id].days){farm.goods[b.id]++;beds[i]=null;text='Picked '+seeds[b.id].name+'!'}
      else{b.wet=true;text='Watered from the well!'}
      return true
     },()=>{draw();if(beds.some((_,j)=>can(j)))a.praise(text);else a.finish(text,back)})
    },{name:'bed',ready:()=>can(i),hint:'Bed '+(i+1)})
   });
   if(!beds.some((_,i)=>can(i)))a.finish(a.clue(),back)
  }})
 }
 function dawn(){
  const d=land();
  if(d.beds)for(const b of d.beds)if(b){
   if(b.wet&&b.age<seeds[b.id].days)b.age++;
   b.wet=rains(farm.day)
  }
 }
 ownWorld.builders.push(()=>{
  point('spur','Old railway','railway',-35,14,spur,active);
  layer(-35,14,active,g=>{rails(g);box(g,honey,1.63,.816,0,.219,1.64,.215);box(g,0xad4937,1.63,1.49,0,1.661,.533,.244)})
 });
 register('railway','The missing railway','Gus, two fossils and a hidden farm',book);
 return {book,dawn,museum}
})();
