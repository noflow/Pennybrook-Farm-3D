'use strict';
// Keep the existing five hearts, today's gift flag and the original story arcs.
const frontPorch=(()=>{
 const {page}=valleyBook;
 const likes=[['flower','Carrot'],['berryWild','wood'],['flower','Corn'],['mushroom','Egg'],['rock','quartz']];
 const tales=[
  ['Clover’s big stage','The garden parade is about to start, but Clover is hiding in my hat. How do we help?','Make a quiet path','We laid petals along the fence. He hopped right up front!','Walk beside him','He stayed beside your boots the whole way.','Clover’s getting brave. He waved both ears at the visitors!','flower'],
  ['The little ferry','Two ducklings keep trying to board my toy boat. What shall we build for them?','A landing ramp','They waddled up to the dock and flopped right in.','A shady pier','They fell asleep together underneath it.','The ducklings brought their whole family to our dock today.','fish'],
  ['A seed for everyone','I have a whole bag of tiny seeds with no labels. How can we tell what they are?','Plant a sample','A row of little carrot tops! I’ll draw one on the bag.','Ask Grandma','She showed me a sketch. They’re carrots!','The first mystery carrots went to the neighbours for supper.','sprout'],
  ['The crooked pie','My new pie leans to one side. What could we turn it into?','A volcano','We poured berry sauce down the crater. Everyone wanted lava!','A mountain','A dusting of sugar made the sweetest snowy peak.','Everyone wants another crooked pie. That was a good idea!','cookpot'],
  ['Wind in the forge','I have five old metal spoons and a breezy doorway. What could they become?','A wind chime','Listen to them sing whenever the door opens.','A weather vane','The handles point north when the warm wind blows.','The spoon project is still the talk of Copper Tools!','build']
 ];
 const f=id=>farm.friends[id];
 const story=id=>Number.isInteger(f(id)?.porch?.choice)&&[0,1].includes(f(id).porch.choice);
 const told=()=>villagers.filter((_,i)=>story(i)).length;
 const present=id=>f(id)?.present===farm.day;
 const memory=id=>{
  const m=f(id)?.rememberReply;
  if(!m||farm.day<=m.day||farm.day>m.day+3||!Number.isInteger(m.i)||!Number.isInteger(m.answer))return '';
  const row=neighbourChats[id]?.[m.i];
  if(!row||![2,4].includes(m.answer))return '';
  return 'I remember you said ‘'+row[m.answer]+'’. '+row[m.answer+1]
 };
 function remember(id,n,answer){
  const who=f(id);
  if(!who)return false;
  return estate.saveChange(()=>{
   who.chatTurn=(n+1+neighbourChats[id].length-(farm.day+id)%neighbourChats[id].length)%neighbourChats[id].length;
   who.rememberReply={i:n,answer,day:farm.day};return true
  })
 }
 function link(id){
  if(!openBeds()||!f(id))return;
  const tale=tales[id],h=f(id).hearts;
  option('heart','Friend time',present(id)?'Gift given · Read a story':h>=2&&!story(id)?'New story · '+tale[0]:'Choose a gift or see a memory',()=>visit(id));
  townClub.delivery(id)
 }
 function visit(id,msg=''){
  const p=f(id),s=tales[id],back=()=>conversation(id);
  page(who(id),portraitKey(id),back,msg||p.hearts+' / 5 hearts · '+friendshipRank(p.hearts));
  if(story(id))note('“'+s[6]+'”');
  if(p.hearts>=2)option(s[7],s[0],story(id)?'Read our memory':'Choose what happens',()=>chapterPage(id));
  else note('Come back at 2 hearts for “'+s[0]+'”.');
  option('talk','Small talk','Friends remember your answer',()=>startChat(id));
  if(present(id))return note('One gift a day. Come back tomorrow!');
  note('Bring a favourite for half a heart. A liked gift earns half a heart the first time you share each kind.');
  const fav=neighbourStories[id].favourite;
  for(const key of [fav,...likes[id]]){
   const it=storyItem(key),loved=key===fav,bonus=loved||!p.tried?.[key];
   option(it.icon,it.name+' · '+(loved?'Loves':'Likes'),it.count()?it.count()+' in bag'+(bonus&&p.hearts<5?' · +½ heart':' · Thank you!'):it.hint,()=>confirm(id,key),!it.count())
  }
 }
 function confirm(id,key){
  const item=storyItem(key),p=f(id),fav=key===neighbourStories[id].favourite;
  const back=()=>visit(id);
  page('A gift for '+who(id),item.icon,back);
  note('Give one '+item.name.toLowerCase()+' from your bag? This is today’s gift.');
  const yes=option('heart','Give one',item.name,()=>{
   if(!yes.isConnected||!p||present(id)||!item.count())return;
   const ok=estate.saveChange(()=>{
    if(present(id)||!item.count())return false;
    item.take(1);p.present=farm.day;
    if(fav||!p.tried?.[key])p.hearts=Math.min(5,p.hearts+.5);
    const sent=p.tried??={};sent[key]=farm.day;return true
   });
   visit(id,!ok?estate.retry():fav?neighbourStories[id].giftLine:'“You remembered I like '+item.name.toLowerCase()+'! Thank you!”')
  });
  option('exit','Keep it','Choose something else',back)
 }
 function chapterPage(id,reading=false){
  const p=f(id),s=tales[id],back=()=>reading?album():visit(id);
  if(!p||p.hearts<2)return;
  page(s[0],portraitKey(id),back);
  note('“'+s[1]+'”');
  if(story(id)){
   const a=p.porch.choice*2;
   note('You chose “'+s[2+a]+'”.');note('“'+s[3+a]+'”');note(s[6]);
   option(s[7],'Friendship album',told()+' / 5 pictures',album);
   storyParade.link();return
  }
  for(const choice of [0,1]){
   const pick=option(s[7],s[2+2*choice],'',()=>{
    if(!pick.isConnected||story(id)||reading)return;
    const done=estate.saveChange(()=>{
     p.porch={choice,day:farm.day};earnSkill(5);return true
    });
    if(!done)return visit(id,estate.retry());
    chapterPage(id);note('Picture earned · +5 XP')
   })
  }
 }
 function album(){
  page('Friendship album','heart',()=>valleyBook.shelf('friends'));
  note(told()+' / 5 pictures · Talk or bring gifts to grow your friendships.');
  storyParade.link();
  for(const [id,v] of villagers.entries()){
   const p=f(id),s=tales[id];
   if(!p){adventures.meetLink(id);continue}
   if(story(id))option(s[7],s[0],who(id)+' · Day '+p.porch.day+' · Read again',()=>chapterPage(id,true));
   option(portraitKey(id),'Visit '+v.name,p.hearts+' / 5 hearts · '+(p.hearts>=2&&!story(id)?'Story ready':'Loves '+neighbourStories[id].favourite.toLowerCase()),()=>visitNeighbour(id))
  }
 }
 valleyBook.add('friends','heart','Friendship album',()=>told()+' / 5 · Gifts and stories',album,()=>openBeds()>0,()=>villagers.some((_,id)=>f(id)?.hearts>=2&&!story(id)));
 return {memory,remember,link,album,confirm,tales,story,told}
})();
