'use strict';
// Outdoor jobs alternate with tabletop chores. Each basket contains the
// neighbour's own supplies. The farmer's bag only changes on completion.
const yardJobs=[
 [
  ['Water flowers','help','can','water','The daisies are thirsty. My little can is full.','flower',2],
  ['Make a bouquet','desk','flower','plant','Pick a flower, a fern and a bow of rope for my bouquet.','berryWild',2,'flower fern rope'],
  ['Feed Clover','extra','carrot','throw','Clover’s nose is twitching! Toss a crunchy carrot into the hutch.','wood',2],
  ['Pack a picnic','desk','picnic','plant','Pack the hamper with berries, an apple and an egg for our hilltop picnic.','flower',2,'berryWild apple egg']
 ],[
  ['Feed the fish','help','fish','throw','The goldfish are waiting at the dock. Use the scoop by the bucket.','wood',2],
  ['Rig a sailboat','desk','sailboat','plant','Start with a wooden hull. Add a rope and a wool sail.','rock',2,'wood rope wool'],
  ['Stock the boats','extra','hamper','plant','Put the picnic crates beside my boats for our next river trip.','berryWild',2],
  ['Paint a map','desk','sailboat','plant','Mark the rocks, the bridge logs and the best fishing spot on my map.','wood',2,'rock wood fish']
 ],[
  ['Sow carrots','help','carrot','plant','Tuck a row of carrot seeds into the soft soil beside my greenhouse.','flower',2],
  ['Sort seeds','desk','sprout','plant','Match the pictures on the seed packets to fill my orders.','mushroom',2,'carrot tomato corn'],
  ['Water seedlings','extra','can','water','Give the young sunflowers a drink. The blue can is already full.','berryWild',2],
  ['Pot a fern','desk','fern','plant','Add pebbles to the pot, nestle in a fern and give it a drink.','flower',2,'rock fern can']
 ],[
  ['Pick berries','help','berryWild','harvestFruit','Pick the purple berries before the birds beat us to them!','berryWild',2],
  ['Mix a fruit bowl','desk','apple','plant','Let’s try three colours of fruit in today’s salad.','flower',2,'apple berryWild berry'],
  ['Pack the cart','extra','basket','plant','Stack the vegetable boxes under the canopy. Market day is coming!','wood',2],
  ['Bake muffins','desk','supper','plant','Stir milk, egg and wild berries into my muffin batter.','berryWild',2,'milk egg berryWild']
 ],[
  ['Stack firewood','help','wood','plant','Stack the dry logs under the rack to keep them out of the rain.','wood',2],
  ['Mend a clock','desk','starClock','plant','A wooden case, a copper gear and a star. That should get it ticking.','rock',2,'wood copper star'],
  ['Oil the sails','extra','workshop','plant','Give the little wind pump a drop of oil. It squeaks all night!','rock',2],
  ['Wrap a handle','desk','axe','plant','Make a soft grip for my axe with wool and a little rope.','wood',2,'axe wool rope']
 ]
];
function dailyJob(f){
 const [name,site,icon,motion,line,key,count,items]=yardJobs[f.id][(farm.day-1+[0,0,1,2,3][f.id])%4];
 return {name,site,icon,motion,line,key,count,items,prize:count+' '+resources[key][0].toLowerCase()}
}
function jobSpot(f){
 const job=dailyJob(f);
 return job.site==='desk'?room?.id===f.house?f.desk:null:room?null:f[job.site]
}
function walkToJob(f){
 if(doorMotion||requiredSleep)return;
 if(!adventures.choresOpen(f.id))return adventures.visitSign(f.id);
 const indoor=dailyJob(f).site==='desk';
 closePanel();
 if(room&&(!indoor||room.id!==f.house))leaveRoom();
 if(indoor&&!room)return travel({...f.door,homeTask:{job:f.id}},true);
 travel(jobSpot(f),true)
}
function farmBoard(id,at=null){
 if(!adventures.choresOpen(id))return adventures.visitSign(id);
 const f=friendFarms[id],friend=farm.friends[id],job=dailyJob(f),inside=room?.id===f.house;
 dialog(f.name,f.icon,'kit friends');
 if(!friend){
  note('Meet the '+neighbourStories[id].role.toLowerCase()+' before helping here.');
  findFriendButton(id)
 }else{
  const place=job.site==='desk'?'Cottage table':'Outside';
  note(who(id)+'  ·  '+friend.hearts+' / 5 hearts  ·  '+nowAt(id));
  if(friend.helpDay===farm.day)note('“Thanks for helping! I’ll have a different job for you tomorrow.”');
  else{
   note('“'+job.line+'”');
   const here=at&&at===jobSpot(f)&&nearby(at);
   option(job.icon,here?job.name:'Go help · '+job.name,place+'  ·  '+job.prize+(friend.hearts<5?'  ·  +½ heart':'')+'  ·  Supplies provided',()=>{
    if(!panel.open||friend.helpDay===farm.day)return;
    if(!here||!nearby(at))return walkToJob(f);
    if(job.items)return tableGame(f,job);
    beginHelp(f,job)
   }).classList.add('palReady')
  }
  findFriendButton(id)
 }
 if(!inside)option('home','Enter cottage',f.name+'  ·  Chore table',()=>goTo(f.house));
 else option(f.icon,'Go outside','Back to the farmyard',()=>{closePanel();leaveRoom()});
 if(chapter()===9)option('heart','Friends’ farms','Open the map',()=>friendBook('farms'));
 else option('heart','My neighbours','Trail pins and farm jobs',()=>adventures.show('friends'));
 option('home','Walk home','Return across the bridge',()=>goTo('farm'))
}
function tableGame(f,job){
 dialog(job.name,job.icon,'kit friends');
 note('“'+job.line+'”');
 const words={fern:'Fern',flower:'Flower',rope:'Rope',berryWild:'Wild berries',berry:'Strawberry',apple:'Apple',egg:'Egg',wood:'Wood',wool:'Wool',rock:'Stone',fish:'Fish',carrot:'Carrot',tomato:'Tomato',corn:'Corn',can:'Water',milk:'Milk',copper:'Copper',star:'Star',axe:'Axe'};
 const order=job.items.split(' '),choices=[...order];
 const extra=Object.keys(words).filter(k=>!choices.includes(k));
 while(choices.length<6)choices.push(extra.splice((farm.day*7+f.id*5+choices.length)%extra.length,1)[0]);
 let i=0;
 for(let j=5;j>0;j--){const k=(f.id+farm.day*3+j*7)%(j+1);[choices[j],choices[k]]=[choices[k],choices[j]]}
 const list=document.createElement('div'),tray=document.createElement('div'),hint=document.createElement('p');
 list.className='jobList';tray.className='jobTray';hint.setAttribute('aria-live','polite');
 content.append(list,hint,tray);
 const refresh=()=>{
  list.innerHTML=order.map((k,j)=>'<span class="'+(j<i?'packed':i===j?'needed':'')+'">'+icon(k)+(j<i?'✓ ':j+1+'. ')+words[k]+'</span>').join('');
  hint.textContent='Tap '+words[order[i]].toLowerCase()+' next.'
 };
 refresh();
 for(const k of choices){
  const b=document.createElement('button');b.innerHTML=icon(k)+words[k];tray.append(b);
  b.onclick=()=>{
   if(!tray.isConnected||!panel.open||b.disabled)return;
   if(order[i]!==k){hint.textContent='Try the '+words[order[i]].toLowerCase()+' first.';return}
   b.disabled=true;i++;
   if(i===order.length)return beginHelp(f,job);
   refresh()
  }
 }
 option('exit','Back to chores','',()=>farmBoard(f.id,f.desk))
}
function beginHelp(f,job){
 const at=jobSpot(f);
 if(!at||!nearby(at)||farm.friends[f.id]?.helpDay===farm.day)return;
 closePanel();perform(at.anchor,job.motion);work.help=f.id;work.startFill=1;
 if(!room){viewFarm(f);autoYaw+=job.site==='extra'?.52:-.62;zoom=6.03;pitch=.565}
}
function finishFarmHelp(id){
 const f=friendFarms[id],friend=farm.friends[id],s=jobSpot(f),job=dailyJob(f);
 if(!friend||!s||!nearby(s)||friend.helpDay===farm.day||!adventures.choresOpen(id))return;
 const previous=friend.helpDay,stock=craft.bag[job.key];
 friend.helpDay=farm.day;
 const before=friend.hearts;friend.hearts=Math.min(5,before+.5);
 craft.bag[job.key]=owned(job.key)+job.count;
 saveFarm();
 if(!canSave){
  if(previous==null)delete friend.helpDay;else friend.helpDay=previous;
  if(stock==null)delete craft.bag[job.key];else craft.bag[job.key]=stock;
  friend.hearts=before;
  return tell('Job not saved. Check System → Backups & transfer.','bag')
 }
 if(job.site==='help')f.thanks=clock;
 active=null;celebrate(s.anchor,1.433,job.key);
 tell(who(id)+' thanks you!  +'+job.prize+(before<5?'  ·  +½ heart':''),job.key)
}
