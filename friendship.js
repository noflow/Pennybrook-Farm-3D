'use strict';
// Story progress belongs to the existing friendship record. An accepted task
// never expires. Deliveries come out of the bag only at hand-in.
const neighbourStories=[
 {role:'Flower gardener',favourite:'Berries',giftLine:'Clover heard the berry bag rustle from across the square!',reward:'Clover plush',piece:'plush',size:[1.05,.88],
  chats:['Clover dug a tunnel under the daisies. Now I have a rabbit-sized shortcut.','Try pressing a flower between two pages. Open the book next week for a surprise.','When I count butterflies, I always lose track of the yellow one.','Clover saved you the best seat in our little garden.'],
  quests:[
   ['A treat for Clover','Clover is nervous around new people. Could you bring a crunchy carrot?','Carrot',1,18,'Look at those wiggly ears! Clover knows your scent now.'],
   ['A crown of petals','Clover thinks he’s king of the garden. Help me make him a crown from meadow flowers.','flower',3,32,'He wore it for ten whole seconds. Then he ate the crown!'],
   ['Rabbit hideaway','Can we build a little shelter under the daisies? Clover needs a dry spot for rainy days.','wood',5,45,'He’s asleep in his new house! I stitched a tiny Clover for yours.']
  ]},
 {role:'Bridge keeper',favourite:'Egg',giftLine:'Just like the eggs Grandpa packs for our fishing trips!',reward:'Pond sailboat',piece:'sailboat',size:[1.38,.86],
  chats:['Grandpa says you can tell how fast the river flows by racing two leaves.','See those ripples? Something big just swam under the bridge.','Our first model boat went in circles. I kept the crooked little rudder.','I always pack a second sandwich now. The river is more fun with you.'],
  quests:[
   ['Bridge picnic','Grandpa is coming for lunch. All our sandwiches need is one ripe tomato.','Tomato',1,18,'Two perfect sandwiches! Grandpa says you’re welcome at our picnic any time.'],
   ['River detectives','What’s swimming under our bridge? Catch two fish at Willow Bend and tell me what you saw.','fishing',2,35,'Two catches! I’m drawing them in Grandpa’s old river journal.'],
   ['The little launch','Help me finish a boat for Grandpa. I need some copper for the keel so it won’t tip over.','copper',2,52,'It sailed straight to the bend! I made a second boat for your mantel.']
  ]},
 {role:'Seed keeper',favourite:'Carrot',giftLine:'What a fine root! I’ll save the seeds for our garden.',reward:'Sunbeam soup',
  chats:['The smallest seed on my shelf grew into the tallest sunflower.','My first garden was one bean in an old teacup.','I sing to the seedlings before opening time. They’re a very polite audience.','I saved you a spot in the garden club. You’ve got a gift for growing things.'],
  quests:[
   ['Seed library','I’m making seed packets for new gardeners. Can you bring two wildflowers for the labels?','flower',2,22,'They look lovely! Even our youngest gardeners can find the right packet.'],
   ['First green thumbs','The garden club needs growing tips. Harvest three crops after we talk and come tell us how it went.','growing',3,36,'Three more harvests! I’ll put your tips on the back of each packet.'],
   ['Sunshine in a bowl','It’s our first garden club supper! Bring me an ear of corn and I’ll share my sunny soup recipe.','Corn',1,50,'You grew sunshine! Try my soup with a carrot and an ear of corn.']
  ]},
 {role:'Market cook',favourite:'Tomato',giftLine:'Such a juicy tomato! This will be the star of tonight’s salad.',reward:'Orchard pancakes',
  chats:['My market rule is to taste the berries before selling them. Sometimes I taste a few extra.','The name of my very first recipe was Oops. I forgot the lid.','I know which basket belongs to which farmer by the weave.','I’ve kept a seat for you at our Sunday table. Bring your appetite!'],
  quests:[
   ['A colourful stall','Will you help me fill the new berry basket? Look for ripe berries in Cedar Woods.','Berries',2,23,'Look at that colour! Everyone’s stopping to try a berry.'],
   ['A cook in training','I need a second cook for the village brunch. Make two dishes in your kitchen for practice.','cooking',2,34,'Two dishes already? I’d trust you with my favourite frying pan.'],
   ['Breakfast for everyone','Could you bring a tomato omelette to brunch? You’ll need a fresh egg and a tomato.','Tomato omelette',1,68,'The plates are empty! Here’s my secret recipe for apple pancakes.']
  ]},
 {role:'Toolmaker',favourite:'Corn',giftLine:'Roasted corn after a day at the forge is the best.',reward:'Star clock',piece:'starClock',size:[1.06,.74],
  chats:['Hear that squeak? A wheelbarrow somewhere needs a little oil.','My first hammer was a stone on a stick. It lasted one nail.','Every tool I make has a tiny star stamped under the handle.','If you ever need a hand fixing something, you know who to call.'],
  quests:[
   ['The wobbly bench','The bench rocks every time Finn sits down. Could you bring a couple of stones to steady it?','rock',2,24,'There. Solid as a mountain. Finn can draw his maps in peace.'],
   ['Time for repairs','I’m building a clock for the square. I need dry wood to carve a strong case.','wood',4,35,'That wood grain looks like a starry sky. I have an idea!'],
   ['A star for your home','I’ve made a smaller clock for you. Bring me two bits of iron to make the hands.','iron',2,60,'Tick, tock! A little bit of Pennybrook time for your farmhouse.']
  ]}
];
const storyActivities={
 fishing:['Catch fish','fish',()=>Object.values(farm.catches).reduce((a,b)=>a+b,0),'Fish at Willow Bend',()=>goTo('fish')],
 growing:['Harvest crops','sprout',()=>farm.harvest,'Walk to the garden',()=>goTo('garden')],
 cooking:['Cook meals','cookpot',()=>Object.values(farm.cooked).reduce((a,b)=>a+b,0),'Go to the kitchen',()=>homeTrip('stove')]
};
const portraitKey=id=>'portrait'+id;
art.storyStar='<circle cx="16" cy="16" r="15" fill="#238668"/><g transform="translate(3 3) scale(.81)">'+art.star+'</g>';
art.plush='<g fill="#fff1d3"><ellipse cx="10" cy="10" rx="5" ry="9"/><ellipse cx="22" cy="10" rx="5" ry="9"/><ellipse cx="16" cy="20" rx="13" ry="10"/></g><path d="M10 18v1m12-1v1m-8 3h4l-2 2Z" fill="#ec837b"/>';
art.sailboat='<path fill="#78bdd2" d="M2 22h28l-6 7H8Z"/><path fill="#fff1c6" d="M15 2v17H3Z"/><path fill="#ef7356" d="M19 7v12h10Z"/>';
art.starClock='<path fill="#c5763e" d="M4 29V14a12 12 0 0 1 24 0v15Z"/><circle fill="#fff6cd" cx="16" cy="15" r="9"/><path d="M16 9v6l5 2"/>';
function portraitArt(v){
 const color=c=>'#'+c.toString(16).padStart(6,'0');
 const skin=color(skins[v.skin]),hair=color(hairColors[v.hair]),hat=color(v.hat);
 const glasses=v.name==='Hazel'||v.name==='Kit';
 const cap=v.style?
  '<ellipse cx="16" cy="5.7" rx="6" ry="4" fill="'+hair+'"/><path d="M5 11Q16 -2 27 11L26 13Q16 4 6 13Z" fill="'+hat+'"/><path d="M9 7Q1 0 4 10L9 8Q15 11 13 4Z" fill="'+hat+'"/><circle fill="#ffce6c" cx="8.4" cy="7" r="1.6"/>':
  '<path d="M5 11C5 0 26-1 27 11Z" fill="'+hat+'"/><rect x="3" y="9" width="26" height="3.2" rx="1.8" fill="'+hat+'"/><path stroke="#fff1bc" stroke-width="1.6" d="M15 6l1 1 1-1"/>';
 return '<circle cx="16" cy="16" r="15.5" fill="#ffe4a6" stroke="none"/><path d="M6 31q1-10 10-10t10 10" fill="'+color(clothColors[v.shirt])+'" stroke-width="1"/>'+
 '<path d="M10 27l6 2 6-2" stroke="'+hat+'" stroke-width="3"/>'+
 '<g stroke="#513226" stroke-width=".9" fill="'+hair+'">'+(v.style?'<path d="M6 18q-5 5 0 6-3 3 1 4l2-6m17-4q5 5 0 6 3 3-1 4l-2-6"/>':'')+
 '<rect x="5" y="6" width="22" height="17" rx="8"/><path d="M6 17q0-10 10-10t10 10c0 12-20 12-20 0Z" fill="'+skin+'"/><path d="M6 17V9h20v7q-4-1-6-5-1 4-6 3l1-1q-3 2-6 1Z"/>'+cap+
 '<path d="M10 16q1-1 3-.6m6 0q2-.4 3 .6"/><path d="M12 18v1m8-1v1" stroke-width="2.35" stroke="#321e24"/><path stroke="#fff9dd" d="M11.7 17.8h.2m7.8 0h.2"/>'+
 '<path d="M14 22q2 2 4 0" fill="none"/><path stroke="#ec7d62" stroke-width="1.5" d="M9 21h1m12 0h1"/>'+
 (glasses?'<g fill="none" stroke="#432c23"><circle cx="11.8" cy="18.5" r="3.3"/><circle cx="20.2" cy="18.5" r="3.3"/><path d="M15 18h2"/></g>':'')+
 (v.name==='Gus'?'<path d="M12 22q2-3 4-1 2-2 4 1l-4-.5Z"/>':'')+'</g>'
}
function keepsakeModel(p,type){
 const gold=0xffc34b,mint=0x388a86,red=0xeb7052;
 if(type==='plush'){
  oval(p,cream,0,.43,0,.78,.87,.67);
  oval(p,cream,0,.98,0,.93,.82,.76);
  for(const s of [-1,1]){
   oval(p,cream,s*.23,1.51,-.04,.26,.76,.22).rotation.z=-.18*s;
   oval(p,0xffac95,s*.23,1.52,.044,.14,.55,.085).rotation.z=-.18*s;
   oval(p,ink,s*.179,.999,.36,.08,.098,.067);oval(p,cream,s*.26,.16,.242,.36,.31,.396);
   oval(p,0x9477d4,s*.105,.62,.348,.224,.16,.102).rotation.z=.23*s;
   oval(p,cream,s*.39,.446,.074,.2,.376,.287).rotation.z=s*.28
  }
  oval(p,red,0,.91,.386,.116,.084,.075);oval(p,gold,0,.62,.4,.103)
 }else if(type==='sailboat'){
  box(p,timber,0,.09,0,1.24,.18,.61);box(p,mint,0,.24,0,1.1,.18,.48);
  box(p,red,0,.355,0,1.29,.088,.55);tube(p,honey,0,.94,0,.028,.041,1.31,8);
  for(const s of [-1,1]){
   const height=s===1?.7:.99;
   for(let j=0;j<10;j++){
    const w=(1-j*.091)*.52;
    box(p,s===1?0x5aa8bb:cream,s*(.05+w/2),.47+j*height/10,.028,w,height*.104,.07)
   }
  }
  box(p,red,.122,1.55,0,.267,.147,.064)
 }else if(type==='starClock'){
  box(p,timber,0,.109,0,1.02,.211,.691);box(p,mint,0,.749,0,.88,1.22,.58);
  box(p,honey,0,1.39,0,1,.126,.666);
  tube(p,gold,0,.946,.315,.375,.375,.091,24).rotation.x=pi/2;
  tube(p,cream,0,.946,.37,.316,.316,.053,24).rotation.x=pi/2;
  rod(p,ink,[0,.946,.41],[.183,1.044,.41],.022);rod(p,ink,[0,.946,.41],[-.124,1.16,.41],.023);
  oval(p,red,0,.946,.435,.071);
  for(let i=0;i<5;i++){
   const a=i*tau/5;
   box(p,gold,Math.sin(a)*.078,.418+Math.cos(a)*.078,.321,.073,.18,.066,-a)
  }
 }
}
function unlockKeepsake(id){
 const story=neighbourStories[id];
 if(story.piece)furnishings[story.piece]=[story.reward,...story.size]
}
villagers.forEach((v,id)=>{
 art[portraitKey(id)]=portraitArt(v);
 const f=farm.friends[id];
 if(!f)return;
 f.hearts??=1;
 f.chapter??=f.gifted&&id<2?1:0;
 if(f.chapter===3)unlockKeepsake(id)
});
const storyOf=id=>neighbourStories[id].quests[farm.friends[id]?.chapter||0];
const friendshipRank=h=>h>=5?'Best friends':h>=4?'Close friends':h>=2?'Friends':'New friends';
function storyItem(k){
 if(storyActivities[k]){
  const [name,icon,count,hint,go]=storyActivities[k];return {name,icon,count,hint,go,activity:true}
 }
 if(resources[k])return {name:resources[k][0],icon:k,count:()=>owned(k),take:n=>craft.bag[k]-=n,hint:'Find in '+resources[k][1],go:()=>findMaterial(k)};
 if(foodBins[k]){
  const field=k!=='Berries'&&k!=='Egg';
  return {name:k,icon:foodBins[k].icon,count:()=>foodCount(k),take:n=>changeFood(k,-n),
   hint:field?'Grow on your farm':k==='Egg'?'Visit the hen':'Pick in Cedar Woods',go:()=>field?goTo('garden'):k==='Egg'?goTo('barn'):findMaterial('berryWild')}
 }
 return {name:k,icon:extras[k].icon,count:()=>farm.crate[k]||0,take:n=>farm.crate[k]-=n,hint:'Cook in your kitchen',go:()=>homeTrip('stove')}
}
function objective(id){
 const f=farm.friends[id],q=storyOf(id),item=storyItem(q[2]),n=q[3];
 const count=item.activity?f.quest?Math.max(0,item.count()-f.quest.start):0:item.count();
 const progress=item.name+'  '+Math.min(count,n)+' / '+n;
 return {...item,progress,n,ready:count>=n}
}
function storyReady(id){return !!(farm.friends[id]?.quest&&storyOf(id)&&objective(id).ready)}
function storyLock(f){
 if(f.quest)return '';
 if(f.lastStory===farm.day)return 'Next chapter tomorrow';
 const hearts=[1,2,4][f.chapter];
 return f.hearts<hearts?'Reach '+hearts+' hearts to start':''
}
function storySummary(id){
 const f=farm.friends[id];
 if(!f)return 'Introduce yourself';
 if(!storyOf(id))return 'All 3 quests done';
 return storyLock(f)||(storyReady(id)?'Ready to finish':f.quest?objective(id).progress:'New quest')
}
function friendshipPanel(id,title){
 dialog(title||who(id),portraitKey(id),'kit friends');
 const f=farm.friends[id],story=neighbourStories[id],banner=document.createElement('div');
 banner.className='palBanner';banner.innerHTML=icon(portraitKey(id))+'<div><strong>'+story.role+'</strong><small>'+nowAt(id)+'</small></div>';
 content.append(banner);
 if(f){
  bondBar({bond:2*f.hearts});const hearts=content.lastElementChild;
  hearts.insertAdjacentHTML('beforeend','<b>'+friendshipRank(f.hearts)+'</b>')
 }
}
function updateQuestBadge(){
 if(chapter()<9){$('#bag').classList.remove('hasQuest');return}
 const ready=villagers.some((v,id)=>storyReady(id)||stitchClub.ready(id)),bag=$('#bag');
 const orders=deliveries.badge();
 bag.classList.toggle('hasQuest',ready||orders);
 bag.setAttribute('aria-label',orders?'Backpack, check deliveries':ready?'Backpack, quest ready':'Backpack')
}
function friendsLink(){
 const count=Object.values(farm.friends).filter(f=>f.quest).length;
 const ready=villagers.filter((v,i)=>storyReady(i)).length;
 option('heart','Neighbours',Object.keys(farm.friends).length+' of 5 met  ·  '+(ready?ready+' ready to finish':count?count+' active quests':'Daily routines and quests'),()=>friendBook())
}
function friendBook(page='people'){
 dialog('Neighbours','heart','kit friends');
 tabRow({people:'Friends',quests:'Quests',farms:'Farms'},page,friendBook);
 if(page==='farms')return farmDirectory();
 const total=Object.values(farm.friends).reduce((n,f)=>n+(f.chapter||0),0);
 note(page==='people'?formatTime()+'  ·  Tap a neighbour to see their day or find them.':total+' of 15 finished  ·  Visit a neighbour to start or finish a quest.');
 if(page==='people')visitingCard();
 const ids=[0,1,2,3,4];
 if(page==='quests'){
  stitchClub.link();
  const weight=id=>storyReady(id)?3:farm.friends[id]?.quest?2:storyOf(id)?1:0;
  ids.sort((a,b)=>weight(b)-weight(a))
 }
 for(const id of ids){
  const f=farm.friends[id],story=neighbourStories[id],quest=storyOf(id),ready=storyReady(id),person=page==='people';
  const name=f?who(id):story.role;
  const title=person?name:f?(quest?quest[0]:story.reward):'Meet the '+story.role.toLowerCase();
  const b=option(portraitKey(id),title,person?nowAt(id):(f?name+' · ':'')+storySummary(id),()=>person?friendProfile(id):f&&quest?questPage(id,false):friendProfile(id));
  b.classList.add('palCard');
  if(person){
   const tag=document.createElement('em');
   tag.textContent=(f?f.hearts+' ♥  ·  ':'')+(f&&birthday(id)?'Birthday today':storySummary(id));
   b.querySelector('span').append(tag)
  }
  if(ready)b.classList.add('palReady')
 }
 if(page==='people')option('star','Village calendar','Birthdays and seasonal requests',villagePanel)
}
function findFriendButton(id){
 const f=farm.friends[id];
 option('compass',f?'Find '+who(id):'Go say hello',nowAt(id),()=>visitNeighbour(id)).classList.add('palReady')
}
const routineTime=t=>(Math.floor(t/60)%12||12)+':'+String(t%60).padStart(2,'0')+(t<720?' am':' pm');
function friendProfile(id){
 const f=farm.friends[id],story=neighbourStories[id],q=storyOf(id);
 friendshipPanel(id,f?who(id):'New neighbour');
 findFriendButton(id);
 if(f){
  note('Met day '+f.day+'  ·  Birthday '+birthdayName(id)+'  ·  Loves '+story.favourite.toLowerCase());
  if(q)option('star',q[0],storySummary(id)+'  ·  Quest '+(f.chapter+1)+' of 3',()=>questPage(id,false));
  else rewardButton(id);
  inviteLink(id)
 }
 if(friendFarms[id])farmLink(friendFarms[id]);
 option('sun','Daily routine','See today’s stops and activities',()=>showRoutine(id));
 option('heart','All neighbours','',()=>friendBook())
}
function showRoutine(id){
 dialog(who(id),portraitKey(id),'kit friends');findFriendButton(id);
 const list=document.createElement('div');list.className='palStops';
 const route=townTracks[id];
 route.forEach((r,i)=>{
  const now=farm.minutes>=r.at&&(!route[i+1]||farm.minutes<route[i+1].at);
  list.insertAdjacentHTML('beforeend','<div class="'+(now?'palNow':'')+'"><b>'+routineTime(r.at)+'</b><span>'+r.label+'<small>'+r.activity+'</small></span></div>')
 });
 content.append(list);
 option('heart','Back to neighbours','',()=>friendBook());
 const row=list.querySelector('.palNow');
 if(row)list.scrollTop=Math.max(0,row.offsetTop-48)
}
function storyPrize(id){
 const f=farm.friends[id],story=neighbourStories[id];
 return storyOf(id)[4]+' coins'+(id<2&&!f.chapter?' + 2 corn seeds':f.chapter===2?' + '+story.reward:'')+(f.hearts<5?' + 1 ♥':'')
}
function rewardButton(id){
 const {reward,piece}=neighbourStories[id];
 option(piece||'cookpot',reward,piece?'Place your gift in the farmhouse':'New recipe  ·  Visit your kitchen',()=>homeTrip(piece?piece+'Design':'stove'))
}
function questPage(id,visiting){
 const f=farm.friends[id],q=storyOf(id),goal=objective(id),lock=storyLock(f);
 dialog(q[0],'star','kit friends');
 note(who(id)+'  ·  Quest '+(f.chapter+1)+' of 3');
 note('“'+q[1]+'”');
 if(!f.quest&&visiting){
  const chapter=f.chapter;
  option('star',lock||'Accept quest',goal.name+' × '+goal.n+'  ·  '+storyPrize(id),()=>{
   if(f.quest||chapter!==f.chapter||storyLock(f))return;
   f.quest={start:goal.activity?goal.count():0};saveFarm();questPage(id,true)
  },!!lock)
 }else{
  note('Reward  ·  '+storyPrize(id));
  if(f.quest)option('compass',life.read().pin==='friend'+id?'Unpin quest':'Pin quest',goal.progress+' · '+(goal.ready?'Find '+who(id):goal.hint),()=>life.pin(life.read().pin==='friend'+id?'farm':'friend'+id));
  if(f.quest&&!goal.ready)option(goal.icon,goal.progress,goal.hint+'  ·  No time limit',goal.go);
  if(visiting&&goal.ready){
   const current=f.quest;
   option(goal.icon,goal.activity?'Share the news':'Give '+goal.n+' × '+goal.name,'Finish quest  ·  '+goal.progress,()=>{
    if(!current||current!==f.quest||!storyReady(id))return;
    if(!goal.activity)goal.take(goal.n);
    const prize=storyPrize(id);
    farm.coins+=q[4];if(!f.chapter&&id<2){f.gifted=true;farm.stock[2]+=2}
    f.hearts=Math.min(5,f.hearts+1);f.chapter++;f.lastStory=farm.day;delete f.quest;
    if(f.chapter===3)unlockKeepsake(id);
    saveFarm();friendshipPanel(id,'Quest complete!');
    note('“'+q[5]+'”');note(prize);
    if(f.chapter===3)rewardButton(id);
    else note('Come back tomorrow for the next chapter.');
    option('heart','Thanks, '+who(id)+'!','',closePanel)
   }).classList.add('palReady')
  }else if(!visiting){
   if(lock)note(lock);
   if(f.quest&&goal.ready)note(goal.progress+'  ·  Ready to finish');
   findFriendButton(id)
  }
 }
 if(visiting)option('talk','Back to '+who(id),f.quest?'Saved in your quest journal':'',()=>conversation(id));
 else option('star','All quests','',()=>friendBook('quests'))
}
function talk(id,personal=false){
 const first=!farm.friends[id];
 if(first)farm.friends[id]={day:farm.day,hearts:1,chapter:0};
 if(first&&farm.visit.id==null&&farm.minutes<690)planToday();
 const f=farm.friends[id],party=greet(id);
 if(roomType(room?.id)&&!personal&&!first&&!party)return openShop(id);
 const fresh=f.chat!==farm.day;
 if(fresh){f.chat=farm.day;if(!first&&f.day!==farm.day)f.hearts=Math.min(5,f.hearts+.5);saveFarm()}
 const intro=party?'You remembered my birthday! Here are two '+seeds[seasonCrop()].name.toLowerCase()+' seeds.':first?villagers[id].line:'';
 conversation(id,intro,first)
}
function conversation(id,line='',first=false){
 const f=farm.friends[id],story=neighbourStories[id],q=storyOf(id);
 friendshipPanel(id,first?'Meet '+who(id):who(id));
 const lines=story.chats;
 note('“'+(line||highStreet.memory(id)||brook.remember(id)||villagePost.memory(id)||frontPorch.memory(id)||(f.hearts>=4&&farm.day%2?lines[3]:lines[(farm.day+id+f.chapter)%3]))+'”');
 villagePost.hello(id);
 if(chapter()>=3)highStreet.news(id);
 beaconStory.meet(id);
 frontPorch.link(id);
 const choices=()=>littleMenu.shelf(['talk',id>=2&&shops[id-2]?.icon,'storyStar','star','heart']);
 if(chapter()<9){adventures.hello(id);return choices()}
 adventures.pinOffer(id);
 if(id===0)ranger.link();
 if(id===4)farmSign.link();
 deliveries.customerLinks('pal'+id);
 visitorActions(id);
 option('talk','Small talk','Pick a question or share a story',()=>startChat(id));
 stitchClub.conversationLink(id);
 if(id>=2&&roomType(room?.id)){
  const d=shops[id-2];option(d.icon,'Visit '+d.title,'Browse the counter',()=>openShop(id))
 }
 if(q)option(storyReady(id)?'storyStar':'star',q[0],storySummary(id)+'  ·  Quest '+(f.chapter+1)+' of 3',()=>questPage(id,true));
 else rewardButton(id);
 const fav=storyItem(story.favourite),given=f.present===farm.day;
 option(fav.icon,given?'Gift given today':'Give '+fav.name.toLowerCase()+' as a gift',given?'Come back tomorrow':fav.count()?'Uses 1 from your bag'+(f.hearts<5?'  ·  +½ heart':''):fav.hint,()=>{
  if(f.present===farm.day||!fav.count())return;
  frontPorch.confirm(id,story.favourite)
 },given||!fav.count());
 weeklyRequest(id);
 const yard=friendFarms[id];
 option(yard.icon,'Today’s chore',f.helpDay===farm.day?'All done at '+yard.name:dailyJob(yard).name+'  ·  '+yard.name,()=>farmBoard(id));
 if(!cottageAt(room?.id))farmLink(yard);
 if(id>=2&&!roomType(room?.id)){
  const d=shops[id-2];option(d.icon,'Walk to '+d.title,'The counter is always open',()=>goTo(d.id))
 }
 option('sun','Daily routine','Birthday '+birthdayName(id)+'  ·  Chat each day to grow closer',()=>showRoutine(id));
 option('heart','See you later','',closePanel);
 choices()
}
function counterName(id){return routine(id).inside?who(id):'Self-service'}
function counterLink(id){
 if(routine(id).inside){
  option(portraitKey(id),'Chat with '+who(id),storySummary(id)+'  ·  Gifts and friendship',()=>talk(id,true));
  weeklyRequest(id)
 }else option('compass',farm.friends[id]?'Find '+who(id):'Meet the shopkeeper',nowAt(id),()=>visitNeighbour(id))
}
