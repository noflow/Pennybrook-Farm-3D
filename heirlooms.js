'use strict';
// A reputation star is earned once. Old farms get credit for the work they did before the journal.
const heirlooms=(()=>{
 const {get,book,page,register,save,trail,person,cabin,flower}=living;
 const story=[
  ['The first seed','Grandma saved one seed from every spring. Find her seed box and plant the last one.','Find tin','Plant seed','I put down roots here with three carrots and a borrowed spade.'],
  ['Water for two','The old stream dried up. Share a pail with a thirsty garden.','Fill pail','Share water','My first neighbour brought water every day. We dug a stream together.'],
  ['The long table','Grandma kept one chair free at harvest. Find the missing stool.','Find stool','Set table','Farms grow food. Tables grow friendships. Always leave a place for one more.'],
  ['A light in snow','Follow old footprints and light the lantern by the cottage.','Find trail','Light lamp','That night I found a tiny puppy on the step. I named her Crumb. Biscuit has her ears!']
 ];
 const pages=()=>story.filter((_,i)=>get().year?.[i]).length;
 const tests=()=>[
  ['Green thumb','sprout','Pick your first crop',farm.harvest>0||chapter()>=3],
  ['Kind neighbour','heart','Meet all five neighbours',villagers.every((v,i)=>!!farm.friends[i])],
  ['Market grower','basket','Serve three customers · '+Math.min(3,get().customers||0)+'/3',get().customers>=3],
  ['Valley builder','build','Restore all four landmarks',townLife.repairs()===4],
  ['Story keeper','star','Collect four seasonal letters',pages()===4]
 ];
 const stars=()=>tests().filter(t=>t[3]).length;
 const awards=()=>[
  ['Valley cup','Five reputation stars',stars()===5,0x48aa7e],
  ['Explorer cup','Three photos and three antiques',wildPaths.snaps()===3&&wildPaths.finds()===3,0x379ade],
  ['Friendship cup','Finish five friend stories',townLife.talesDone()===5,0xc94375],
  ['Oak cup','Finish the treehouse and four lessons',wildPaths.level()===3&&townLife.classes()===4,0x9a5aca],
  ['Festival cup','Win two fair ribbons',farm.life?.ribbons>=2,0xe7702f],
  ['Master Farmer','Finish the five chapters',farm.life?.chapter===5,0xf6d63e],
  ['Woodland champion','Finish all three riding events',!!farm.life?.trail?.cup,0x267668],
  ['Playground pals','Play tag, hide-and-seek and finish the bike race',farm.life?.trail?.games===7,0x68cced]
 ];
 function legacy(msg=''){
  page('Grandma’s legacy','star',book,msg);
  option('sun','A year of letters',pages()+' / 4 seasons · '+seasons[seasonIndex()]+' today',()=>year());
  option('star','Farm reputation',stars()+' / 5 stars',rank);
  option('diamond','Golden trophies',awards().filter(a=>a[2]).length+' / '+awards().length+' cups',()=>cups());
  option('axe','Legendary tools','The old forge trials',()=>trials());
  option('home','The last secret',get().legacy?'✓ Read again':'Four letters and a brass compass',secret,!get().legacy&&(pages()<4||wildPaths.finds()<3))
 }
 function rank(){
  page('Farm reputation','star',legacy);
  note('★'.repeat(stars())+'☆'.repeat(5-stars())+' · '+stars()+' of 5');
  option('sprout','Shop speciality',farmPride.banner(),()=>farmPride.home());
  const route=[()=>growing.garden(),()=>adventures.show('friends','',rank),()=>townLife.square(),()=>townLife.square(),()=>year()];
  tests().forEach(([title,art,tip,ok],i)=>option(art,(ok?'✓ ':'')+title,tip,route[i]))
 }
 function year(msg=''){
  page('A year of letters','sun',legacy,msg);
  story.forEach(([title],i)=>{
   const own=get().year?.[i],live=seasonIndex()===i;
   option(['sprout','drop','basket','lamp'][i],title,seasons[i]+(own?' · Read letter':live?' · Start today':' · Comes around again'),()=>letter(i),!live&&!own)
  })
 }
 function letter(i){
  const [title,intro,first,last,ending]=story[i];
  page(title,'home',()=>year());
  if(get().year?.[i]){
   note('“'+ending+'”  — Grandma');
   if(pages()===4)option('compass','Open Grandma’s box','Find the three antiques on Wild paths',wildPaths.finds()===3?secret:()=>wildPaths.map());
   return
  }
  if(i!==seasonIndex())return year();
  note(intro);
  option('boot','Follow her steps',seasons[i],()=>trail({
   title,art:'home',back:()=>letter(i),ice:i===3,
   steps:[[-3,1,first,'A note with your name!'],[2,-2,last,'A letter from Grandma!']],
   build(a){
    a.object(2,-4.7,g=>cabin(g,0xaf6440,i===3?white:0x257978));
    a.object(-3,1,g=>{
     if(i===1)oval(g,0x428fc7,0,.055,0,3.23,.119,2.82);
     else if(i===2)makeOrnament(g,'bench',0,0);
     else if(i===3)for(let j=0;j<8;j++)oval(g,0x93c2dc,j*.58,.065,-.36*j+.19*(j%2),.233,.057,.339);
     else box(g,honey,0,.323,0,.923,.608,.604)
    });
    a.gift=a.object(2,-2,g=>{
     if(i<2)for(let j=-2;j<=2;j++)flower(g,j*.38,0,i?0xff8035:0xed5398,.72);
     else makeOrnament(g,i===2?'picnic':'lamp',0,0)
    });
    person(a,i,3.5,-1)
   },
   draw:a=>a.gift.visible=a.n===2,
   record:(d,n)=>{if(n===2&&seasonIndex()===i)(d.year??={})[i]=farm.day},
   finish:()=>letter(i),end:'Read letter'
  }))
 }
 function secret(){
  if(pages()<4||wildPaths.finds()<3)return legacy();
  page('The last secret','compass',legacy);
  if(get().legacy)return note('“My old compass always points home. The farm was never meant to be finished. It was meant to be yours.”  — Grandma. A little compass now hangs above your hearth.');
  note('A spoon for the latch. A key for the lock. Where does the compass point?');
  option('home','Home','Turn the key',()=>save(d=>d.legacy=true,secret,legacy));
  option('wood','Woods','Follow a path',()=>wildPaths.map('Look for a place with a warm hearth.'))
 }
 function cups(msg=''){
  page('Golden trophies','diamond',legacy,msg);
  awards().forEach(([name,hint,won],i)=>{
   const shown=get().display===i;
   option('star',name,won?shown?'✓ On the mantel · Put away':'Display above the fire':hint,()=>save(d=>d.display=shown?-1:i,()=>cups(shown?'Back in your trophy case.':'Look above the cottage fire.'),cups),!won)
  })
 }
 function mantel(root){
  const prize=group(root,-.683,1.24,-3.239);prize.scale.setScalar(.84);prize.visible=false;
  tube(prize,0x66372b,0,.081,0,.219,.266,.145);
  tube(prize,0xf8bd2a,0,.249,0,.074,.136,.28);
  tube(prize,0xffd532,0,.472,0,.332,.129,.344);
  tube(prize,0xffec8e,0,.652,0,.351,.351,.044);
  for(const s of [-1,1])ring(prize,0xffbf23,.323*s,.479,0,.153,.038);
  const jewels=awards().map((a,i)=>gem(prize,a[3],0,.516,.287,.149,.179,.136));
  const emblem=group(root,0,3.116,-3.206);
  ring(emblem,0xffd235,0,0,0,.369,.052);
  for(const s of [-1,1])gem(emblem,s>0?0xeb483a:white,s*.048,s*.155,0,.162,.357,.107).rotation.z=-.35;
  let last;
  return ()=>{
   const k=get().display;
   if(k!==last){prize.visible=!!awards()[k]?.[2];jewels.forEach((o,i)=>o.visible=i===k);last=k}
   emblem.visible=!!get().legacy
  }
 }
 const has=k=>!!get().legends?.[k];
 function trials(msg=''){
  page('Legendary tools','axe',legacy,msg);
  note('Bring a Starlight tool to the old forge. A legendary tool gathers one extra item each time you gather.');
  for(const k of ['axe','pickaxe']){
   const axe=k==='axe',ready=craft[k]===5&&(axe?wildPaths.level()===3&&townLife.repairs()===4:wildPaths.finds()===3&&wildPaths.snaps()===3);
   const title=axe?'Heartwood axe':'Moonstone pickaxe';
   option(k,title,has(k)?'✓ Legendary · Equipped':craft[k]<5?'Reach Starlight at the workshop':ready?'Begin trial':axe?'Finish the treehouse and town repairs':'Find three antiques and take three photos',()=>trial(k,title),!ready||has(k))
  }
  if(craft.built)option('workshop','Workshop','Check your tools',()=>craftBook('tools'))
 }
 function trial(k,title){
  trail({title,art:k,back:()=>trials(),steps:[[-2,2,'Heat metal','It glows!'],[2,0,'Shape edge','Nice and even!','hammer'],[0,-3,'Test tool','Legendary! +1 each gather',k]],
   build(a){
    person(a,4,-2,-2);a.object(0,0,g=>{
     box(g,ink,-2,.346,2,1.43,.71,1.27);gem(g,0xff6c2b,-2,1,2,.924,.94,.89);
     box(g,0x47546c,2,.616,0,1.48,.765,.82);box(g,honey,2,1.061,0,.845,.181,.221);
     if(k==='axe')valleyWorks.pine(g,0,-3,.86);else gem(g,0x64dbde,0,.61,-3,1.53,1.63,1.51)
    })
   },
   record:(d,n)=>{if(n===3)(d.legends??={})[k]=true},finish:()=>trials(title+' equipped!')
  })
 }
 register('star','Grandma’s legacy',()=>stars()+' / 5 stars · Letters and trophies',()=>legacy());
 return {stars,pages,has,mantel,legacy,cups}
})();
