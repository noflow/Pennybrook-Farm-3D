'use strict';
// Letters are independent of the three friendship chapters. All five can run together.
const stitchClub=(()=>{
 const cards=[
  {title:'A paw for Pip',print:'paw',what:'Pet your puppy',how:'A pat today counts too.',icon:'dog',
   words:'I found little footprints in the flower bed! Give your puppy a pat, then show me your best beret.',
   thanks:'Look at the tiny toes! Now you can take your puppy’s paw prints everywhere.',
   count:()=>farm.pals.dog.petted||0,go:()=>petPanel('dog'),look:['cap',4,'Beret']},
  {title:'Set sail with Finn',print:'boat',what:'Catch a fish',how:'Try Willow Bend.',icon:'fish',
   words:'Grandpa and I used to race little paper boats under the bridge. Catch a fish, then bring your raincoat for a splash test!',
   thanks:'That coat could sail through a storm. I drew these boats for you.',
   count:()=>storyActivities.fishing[2](),go:()=>goTo('fish'),look:['cut',1,'Raincoat']},
  {title:'Hazel’s tiny sprouts',print:'sprig',what:'Harvest two crops',how:'Pick two ripe plots. Keep your crops.',icon:'sprout',need:2,
   words:'Every harvest starts with one little sprout. Pick two crops, then visit me in a garden smock.',
   thanks:'Your seedlings made it! Here are two little leaves for good luck.',
   count:()=>farm.harvest,go:()=>goTo('garden'),look:['cut',3,'Smock']},
  {title:'Rosie’s picnic',print:'pie',what:'Cook a meal',how:'Use your farmhouse stove.',icon:'cookpot',
   words:'Let’s test a recipe for our picnic. Cook something tasty and show me a Picnic check outfit. Your meal is yours to keep!',
   thanks:'Now the whole square smells delicious. Take this pie print for the picnic.',
   count:()=>storyActivities.cooking[2](),go:()=>homeTrip('stove'),look:['print','picnic','Picnic check']},
  {title:'Gus and the missing thread',print:'gear',what:'Find two spools',how:'Earlier finds count. Look under Find.',icon:'spool',need:2,
   words:'My thread rolled off the cart. Solve two spool riddles, then meet me in your trail hat.',
   thanks:'You tracked them down! Have a print inspired by my favourite clock.',
   count:()=>textiles.finds(),go:()=>textiles.open(2),look:['cap',3,'Trail hat']}
 ];
 const prize=q=>textiles.design(q.print);
 const complete=q=>textiles.owned(prize(q));
 const started=q=>farm.sewing?.[q.print];
 const dressed=q=>farm.look[q.look[0]]===q.look[1];
 function total(q){
  const a=started(q);
  if(!a)return 0;
  if(q.print==='paw')return Number(q.count()>=a.day);
  return clamp(q.count()-a.start,0,q.need||1)
 }
 function ready(id){
  const q=cards[id];
  return !!q&&!!started(q)&&!complete(q)&&dressed(q)&&total(q)===(q.need||1)
 }
 function progress(q){
  if(complete(q))return 'Earned '+prize(q).name+' · Day '+farm.patternBook[q.print];
  if(!started(q))return 'New quest · Win '+prize(q).name;
  const n=total(q),goal=q.need||1;
  return n<goal?q.what+' · '+n+'/'+goal:dressed(q)?'Ready to show':'Wear '+q.look[2]
 }
 const finished=()=>cards.filter(complete).length;
 function list(back=dressPanel){
  const n=finished();
  const quests=()=>textiles.open(3,back);
  postcards.link(quests);
  ribbonRides.link(quests);
  fetchTrail.link(quests);
  note('Sewing Circle · '+n+' of 5. Read a letter to start. There’s no time limit. Finish all five for the Valley quilt print.');
  const order=cards.map((q,id)=>({q,id,rank:ready(id)?0:complete(q)?3:started(q)?1:2}));
  for(const {q,id} of order.sort((a,b)=>a.rank-b.rank)){
   const b=option(portraitKey(id),q.title,progress(q),()=>page(id,false,'',quests));
   if(ready(id))b.classList.add('sewReady')
  }
  if(n===5)option('star','Valley quilt','Your Sewing Circle prize',()=>textiles.preview(textiles.design('quilt'),3));
  option('hat','My farmer','',back)
 }
 function link(){
  const n=cards.filter((q,id)=>ready(id)).length;
  option('spool','Sewing Circle',(n?n+' ready to show · ':'')+finished()+' of 5 clothing quests finished',()=>textiles.open(3))
 }
 function conversationLink(id){
  const q=cards[id];if(!q||complete(q))return;
  const b=option('spool',q.title,progress(q),()=>page(id,true));
  if(ready(id))b.classList.add('sewReady')
 }
 function page(id,visiting=false,msg='',quests=()=>textiles.open(3)){
  const q=cards[id],d=prize(q),name=villagers[id].name;
  const earned=complete(q),a=started(q);
  dialog('Sewing Circle',portraitKey(id),'wardrobe fabricBook');
  simpleUI.returnTo(visiting?()=>conversation(id):quests);
  const label=wardrobeElement(content,'fabricLabel');textiles.swatch(label,d);
  const tag=wardrobeElement(label,'');wardrobeElement(tag,'',q.title,'strong');
  wardrobeElement(tag,'',(earned?'You earned ':'Win ')+d.name,'small');
  note('“'+(earned?q.thanks:q.words)+'” — '+name);
  if(msg)wardrobeElement(content,'fittingStatus',msg).setAttribute('role','status');
  const refresh=m=>{if(!canSave)updateQuestBadge();page(id,visiting,m,quests)};
  if(earned){
   option('hat','Try '+d.name,'Yours to wear any time',()=>textiles.preview(d,3,'',undefined,dressPanel,()=>page(id,visiting,'',quests)));
   if(finished()===5)option('star','Valley quilt','You finished all five letters!',()=>textiles.preview(textiles.design('quilt'),3))
  }else if(!a){
   note(q.how);
   estate.pay('spool','Start quest',0,'No time limit. Your items stay in your bag.',()=>{
    if(!farm.sewing||typeof farm.sewing!=='object'||Array.isArray(farm.sewing))farm.sewing={};
    farm.sewing[q.print]={day:farm.day,start:q.print==='gear'?0:q.count()};
    return 'Quest saved in your pattern book.'
   },refresh)
  }else{
   const n=total(q),goal=q.need||1,done=n===goal;
   const action=option(q.icon,(done?'✓ ':'')+q.what+' · '+n+'/'+goal,done?'Done!':q.how,q.go,done);
   if(done)action.classList.add('sewDone');
   if(dressed(q))option('hat','✓ '+q.look[2],'You’re wearing it',()=>{},true).classList.add('sewDone');
   else estate.pay('hat','Wear '+q.look[2],0,'Change now for free',()=>{
    farm.look[q.look[0]]=q.look[1];return 'Looking good!'
   },m=>{if(canSave){changeLook();dirty=true}refresh(m)});
   if(visiting&&ready(id)){
    const hand=estate.pay('star','Show '+name,0,'Finish quest · Earn '+d.name,()=>{
     if(!ready(id))return 'Check your outfit.';
     textiles.learn(d);delete farm.sewing[q.print];
     if(finished()===5)textiles.learn(textiles.design('quilt'));
     return d.name+' unlocked!'
    },m=>{if(canSave&&complete(q))celebrate(pos,2.32,'star');refresh(m)});
    hand.classList.add('sewReady')
   }else if(!visiting){
    const b=option('compass','Find '+name,ready(id)?'Show your outfit · '+nowAt(id):'Finish both steps to show your outfit',()=>visitNeighbour(id),!ready(id));
    if(ready(id))b.classList.add('sewReady')
   }
  }
  if(visiting)option('talk','Back to '+name,'',()=>conversation(id));
  option('spool','All clothing quests','',quests)
 }
 return {list,link,conversationLink,ready}
})();
