'use strict';
// Topics rotate independently of quests. A reply is remembered for the next
// conversation so the same exchange doesn't always open the menu.
const neighbourChats=[
 [
  ['Does Clover know tricks?','He comes when I whistle. Unless there’s a carrot nearby. What should I teach him next?','Jump over a pot','I’ll start with an empty one. My last tulip is still recovering.','Ring a bell','I can already hear him asking for breakfast at sunrise!'],
  ['What are you making?','A crown for the garden parade. Pick a colour for me?','Yellow like sunshine','I’ll tuck some buttercups in by the ears.','Pink like blossoms','Clover can wear the matching rose ribbon.'],
  ['Have you seen any bugs?','A ladybird just landed on my sleeve. Where shall we let it go?','On a leaf','Look, it’s already patrolling the garden.','By the flowers','There it goes, straight to the daisies!']
 ],[
  ['Where should we sail?','My little boat is ready. You pick the first stop!','Under the bridge','Mind the current by the second post. That’s where my hat went.','Around the pond','The goldfish will follow us in a little parade.'],
  ['What’s in your pocket?','Two skipping stones. Want the round one or the flat one?','The flat one','Three skips! Grandpa will want to see that.','The round one','Plop! You made a perfect ring.'],
  ['What’s that whistle?','I can copy a river bird. Want to try calling one back?','Whistle softly','Shh… hear the answer in the reeds?','Flap my arms','Ha! Now the ducks think you’re their captain.']
 ],[
  ['Can tiny seeds grow giants?','My tallest sunflower needs a name. Any ideas?','Sky High','That suits a flower I need a ladder to visit.','Tiny Tim','I love it. I’ll write it in tiny letters too.'],
  ['Do you sing to plants?','Every morning. What shall I sing to the seedlings today?','A lullaby','Maybe just for the ones still tucked in the soil.','A marching song','Left, right, sprout! Look at that perfect row.'],
  ['What’s in that old pot?','My first bean grew here. What would you plant in a teacup?','A little fern','It could shade the saucer like a tiny forest.','A strawberry','One berry in a cup. Breakfast for a mouse!']
 ],[
  ['What smells so good?','Berry muffins! I have one tray left. What should go on top?','Apple slices','I’ll lay them out like flower petals.','Extra berries','Purple fingers for everyone!'],
  ['Can I name a recipe?','My new soup is bright orange and full of carrots. What shall we call it?','Sunset soup','Perfect for the evening menu!','Clover’s carrot soup','Carrots only. Clover can be our first taste tester.'],
  ['Do you ever burn toast?','Once I got distracted counting jam jars. Guess what happened?','Black toast?','Black as night. Even the crows left it alone.','You invented crunchy bread!','That’s exactly what I told Gus. He asked for a second slice.']
 ],[
  ['What are you building?','A new clock. What should it do when it strikes noon?','Chime like a bell','A little copper bell should carry all the way to the river.','Pop out a bird','A cuckoo! I’ve got just the right piece of oak.'],
  ['Why put stars on tools?','My grandpa taught me to leave a mark. What would yours be?','A little leaf','I can picture it on the handle of your watering can.','A paw print','We’d better ask your dog to sign it!'],
  ['Can you fix a squeak?','Depends. Is it coming from a wheel or my lunch box?','A wheel','One drop of oil and it’ll roll as quiet as a cloud.','Your lunch box','Oh! A little mouse has found my corn.']
 ]
];
const skyChats=[
 ['Butterflies are sunning their wings today.','I saw my reflection all the way from the bridge.','My sprouts are leaning into the sunshine.','Perfect weather for a picnic basket.','Every tool on the rack is shining today.'],
 ['Raindrops look like pearls on the daisies.','I count the rings on the pond when it rains.','The rain is doing the watering for me.','Rainy days call for a pot of soup.','I can hear every drop on my tin roof.'],
 ['Clover likes to hide under a blanket during thunder.','My boats are tied up tight until the storm passes.','I brought the little seedlings inside before the thunder.','I’m baking something warm until the storm passes.','The thunder sounds like a giant hammer!'],
 ['Clover’s tracks look like little hearts in the snow.','I drew a boat in the snow. It stayed put for once.','There’s a whole garden asleep beneath that snow.','It’s a hot pancake kind of day.','I made a little wooden sled for the snow.']
];
function startChat(id){
 const f=farm.friends[id],stories=neighbourChats[id],i=(farm.day+id+(f.chatTurn||0))%stories.length;
 friendshipPanel(id);
 const weather=skyChats[forecast(farm.day)][id];
 const greeting=f.helpDay===farm.day?'Thanks again for helping today!':routine(id).home?'Make yourself at home!':farm.minutes<720?'Good morning!':farm.minutes>=1080?'Good evening!':'Nice to see you!';
 note('“'+greeting+' '+weather+'”');
 for(let j=0;j<2;j++){
  const n=(i+j)%stories.length,[topic,prompt,a,lineA,b,lineB]=stories[n];
  option('talk',topic,'',()=>{
   friendshipPanel(id);note('“'+prompt+'”');
   for(const [reply,response] of [[a,lineA],[b,lineB]])option('talk',reply,'',()=>{
    f.chatTurn=(n+1+stories.length-(farm.day+id)%stories.length)%stories.length;
    saveFarm();friendshipPanel(id);note('“'+response+'”');
    option('talk','Keep chatting','',()=>startChat(id));
    option('heart','Back to '+who(id),'Quests and gifts',()=>conversation(id));
    option('exit','See you later','',closePanel)
   });
   option('heart','Another question','',()=>startChat(id))
  })
 }
 option('heart','Back to '+who(id),'Quests and gifts',()=>conversation(id))
}
