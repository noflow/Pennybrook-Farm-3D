'use strict';
const islandLife=(()=>{
 const {read}=life,{found,marks,sheet,text}=secrets;
 const stage=()=>read().island||0;
 const timberCount=()=>owned('wood'),rockCount=()=>owned('rock');
 const enough=()=>timberCount()>=2&&rockCount()>=1;
 function build(a){
  a.object(0,-4.04,g=>{
   for(const s of [-1,1]){
    box(g,0x965529,s*1.04,1.47,0,.235,2.94,.25);
    box(g,0xffedb4,s*1.04,1.26,0,.276,.19,.293)
   }
   box(g,0x226e70,0,3.06,0,2.97,.31,.56);
   for(let i=-3;i<=3;i++)box(g,i%2?0x258d89:0x1c787b,i*.39,3.26,0,.415,.163,.91);
   gem(g,0xf67649,0,3.61,0,.44,.56,.44)
  });
  const bell=a.object(0,-4.03,g=>{
   tube(g,0xe68c22,0,-.53,0,.262,.54,.96);
   tube(g,0xffd448,0,-1.03,0,.61,.61,.14);
   oval(g,0xb57327,0,-1.12,0,.266);rod(g,cream,[0,-1.1,0],[0,-2.21,0],.034)
  },2.94);
  const page=a.object(.26,-3.24,secretLife.paper,.05);
  let ringAt=-10;
  a.effects.push(t=>{
   const d=a.time-ringAt;
   bell.rotation.z=quietMotion.matches?0:d<2?.68*(1-d*.5)*Math.sin(d*10):Math.sin(t)*.04;
   page.visible=!!marks().bell&&!found(2)
  });
  a.stop('bell',0,-3.37,'star','Ring the bell','Grandma’s last crossing',()=>a.commit((d,m)=>{m.bell=true},'Something fell from the bell!',()=>{ringAt=a.time}),()=>!found(2)&&!marks().bell,{where:'brass bell'});
  a.stop('leaf',0,-3.37,'orders','Read page','A note from the last boat',a.take,()=>!!marks().bell&&!found(2),{where:'page'});
  a.stop('travel',1.38,8.9,'sailboat','Return by boat','Back to the great oak',()=>a.leave(0),()=>true,{where:'ferry'});
  a.stop('cave',-2.4,7.82,'diamond','Row to the lake','Take the underground passage',()=>a.leave(1),()=>true,{where:'cave boat'});
  a.object(-3.46,8.32,g=>secretLand.boat(g));
  // Each beach cache is one set of building supplies, available just once.
  for(let j=0;j<2;j++){
   const x=j?7.25:-7.25,z=5.7;
   const bundle=a.object(x,z,g=>{
    for(let q=0;q<2;q++)rod(g,0xac6034,[-.67,.23,.4*q],[.67,.23,.4*q],.183);
    gem(g,0x899099,.1,.583,.23,.71,.55,.61)
   });
   const visible=()=>stage()<2&&!(marks().wrack&(1<<j));
   a.effects.push(()=>bundle.visible=visible());
   a.stop('supply'+j,x,z,'wood','Gather driftwood','Two wood and one stone',()=>a.job('kneel',.71,()=>a.commit((d,m)=>{
    if(!visible())return false;
    m.wrack=(m.wrack||0)|(1<<j);
    craft.bag.wood=timberCount()+2;craft.bag.rock=rockCount()+1
   },'Found building supplies!')),visible,{where:j?'east beach':'west beach'})
  }
  for(let j=0;j<2;j++){
   const x=j?6:-6,z=-4.76,name=j?'Nico':'Uma',place=j?'bakery':'cottage';
   const site=a.object(x,z,g=>{
    for(const s of [-1,1])for(const k of [-1,1])box(g,timber,1.49*s,.91,1.18*k,.19,1.83,.19);
    for(const i of [-1,0,1])box(g,i?0xc88e48:0xb27542,0,.34+i*.19,-1.22,3.56,.17,.38);
    for(const i of [-1,0,1])box(g,0xe4a24b,.56,.12+i*.08,.84+i*.33,1.94,.118,.31,i*.07)
   });
   const roof=a.object(x,z,g=>{
    const base=group(g);base.scale.setScalar(.82);
    living.cabin(base,j?0xe7a45f:0x38a399,j?0xaa4041:0x326384);
    for(let k=-3;k<=3;k++)box(g,k%2?cream:j?0xca4743:0x419a7d,k*.38,1.96,1.79,.389,.116,.82).rotation.x=.21;
    for(const s of [-1,1])for(let k=0;k<3;k++)living.flower(g,1.28*s+.16*k,1.93,k%2?0xff7592:0xffcd33,.47)
   });
   a.solid(x,z,2.12,1.77);
   const villager=living.person(a,j?7:6,x,-1.83,1);
   let built=-8;
   a.effects.push(t=>{
    const live=stage()>j;
    roof.visible=live;site.visible=!live;villager.visible=live;
    roof.scale.y=quietMotion.matches?1:clamp((a.time-built)*1.54,.064,1);
    const angle=t*.76+j;
    villager.position.x=x+.73*Math.sin(angle);
    villager.rotation.y=dist(villager.position,a.p)<3.5?Math.atan2(a.p.x-villager.position.x,a.p.z-villager.position.z):.54*Math.cos(angle)
   });
   a.stop('build'+j,x,-2.31,'build','Rebuild '+place,'Bring 2 wood and 1 stone',()=>sheet(a,name+'’s '+place,(p,row)=>{
    text(p,'Building supplies · '+timberCount()+'/2 wood · '+rockCount()+'/1 stone');
    if(enough())row('build','Hammer the boards',()=>a.job('hammer',1.25,()=>a.commit(d=>{
     if(stage()!==j||!paySupplies({wood:2,rock:1}))return false;
     d.island=j+1
    },'Welcome home, '+name+'!',()=>{built=a.time})),'Spend 2 wood and 1 stone',true);
    for(const k of [0,1])if(a.stops['supply'+k].ready())row('wood','Search the '+(k?'east':'west')+' beach',()=>a.follow(a.stops['supply'+k]),'Free driftwood and stone');
    if(!enough())text(p,'You can bring wood and stone from the farm, too.')
   }),()=>stage()===j,{where:place});
   a.stop('resident'+j,x,-1.82,j?'wheat':'talk','Meet '+name,'Say hello to '+name,()=>j?bakery(a):uma(a),()=>stage()>j,{where:name})
  }
  a.main=()=>{
   if(!found(2))return a.stops[marks().bell?'leaf':'bell'];
   if(read().pages===7&&!read().chest)return a.stops.travel;
   if(stage()<2)return (!enough()&&a.items.find(t=>t.key.startsWith('supply')&&t.ready()))||a.stops['build'+stage()];
   return a.stops[read().loaf===farm.day?'travel':'resident1']
  }
 }
 function uma(a){
  sheet(a,'Uma’s boatyard',(p,row)=>{
   text(p,'“I saved your grandma’s oars. She rowed here every spring with a basket of seeds.”');
   if(stage()===1)row('build','Help Nico',()=>a.follow(a.stops.build1),'He needs a roof for his bakery.',true);
   row('sailboat','Sail to the old oak',()=>a.follow(a.stops.travel),'Look for the crossed roots');
   row('fish','Take the river tunnel',()=>a.follow(a.stops.cave),'Fish by lantern light')
  })
 }
 function bakery(a){
  sheet(a,'Nico’s bakery',(p,row)=>{
   text(p,'“A warm loaf for you! If you have wheat I’ll help bake a batch for your shop.”');
   if(read().loaf!==farm.day)row('wheat','Collect bread',()=>a.commit(d=>{
    if(d.loaf===farm.day)return false;d.loaf=farm.day;pack('Bread')
   },'One warm loaf in your bag!'),'Free once a day',true);
   else text(p,'You picked up today’s loaf.');
   if(farm.goods[7]>0&&marks().batch!==farm.day)row('cookpot','Bake together',()=>a.job('kneel',1,()=>a.commit((d,m)=>{
    if(!farm.goods[7]||m.batch===farm.day)return false;
    farm.goods[7]--;pack('Bread');pack('Bread');m.batch=farm.day
   },'Two loaves ready for the farm shop!')),'Use one wheat · Bake two loaves');
   else text(p,'Bring one wheat for a baking lesson each day.')
  })
 }
 return {build}
})();
