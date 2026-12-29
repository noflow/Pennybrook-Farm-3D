'use strict';
// A short, optional game at the hearth. No clock or cost for trying again.
art.storyBook='<path fill="#38a6a6" d="M2 6h28v21H2z"/><path fill="#fff2c2" d="M3 4q7-2 13 3 6-5 13-3v19q-7-2-13 2-6-4-13-2Z"/><path d="M16 7v17M6 10l6 1m-6 4 6 1m8-5 6-1m-6 6 6-1"/><path fill="#ef604a" d="M21 19h4v10l-2-2-2 2Z"/>';
art.redBall='<circle cx="16" cy="16" r="13" fill="#ee5642"/><path stroke="#fff5cc" stroke-width="5" d="M5 20q12 1 17-15"/>';
art.blueGlove='<path fill="#46aff4" d="M9 27v-5L3 13q-1-5 5-2l2 2V5q0-4 4-3v9-8q4-3 5 1v7-6q4-3 5 1v7-4q4-3 5 2l-3 11v5Z"/><path fill="#e0f8ff" d="M8 24h19v6H8z"/>';
const schoolhouse=(()=>{
 const el=(p,cls,txt='',tag='div')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;p.append(e);return e};
 const pic=k=>icon(art[k]?k:'star');
 const choose=list=>list[Math.floor(Math.random()*list.length)];
 const mixUp=items=>{
  const a=items.slice();
  for(let n=a.length-1;n>0;n--){const i=Math.floor(Math.random()*(n+1));[a[i],a[n]]=[a[n],a[i]]}
  return a
 };
 function button(p,label,fn,cls='sbBtn'){
  const b=el(p,cls,label,'button');b.type='button';
  b.onclick=()=>{if(panel.open&&b.isConnected&&!b.disabled&&!play.paused)fn(b)};
  return b
 }
 function page(name,key,back){
  dialog(name,key,'sbPage');
  if(back)simpleUI.returnTo(back);
  const card=el(content,'sbCard');
  return card
 }
 const names=['Farm math','Story time'],symbols=['basket','storyBook'];
 const stories=[
  ['hen','Pip is a hen. She sits on a warm egg.','What is Pip?','A hen','A duck','A dog','Find the word right after “a” in the first line.'],
  ['apple','Sam picks a red apple. He puts it in his hat.','Where is the apple now?','In a hat','In a bag','In a tree','Read what Sam does next.'],
  ['fish','A fish sees a fly. It jumps out of the pond.','What did the fish see?','A fly','A leaf','A frog','Read the first sentence again.'],
  ['dog','The pup runs to the gate. A bell rings. He runs back.','Where did he go first?','The gate','The pond','The barn','Look before the bell rings.'],
  ['cow','It starts to rain. Dot leads the cows inside. Then she hangs up her wet coat.','Why did Dot take the cows in?','It rained','It was hot','They ran away','The first sentence gives a clue.'],
  ['sprout','Jo digs a hole. She drops in a seed and covers it with soil. Then she waters it.','What comes just before watering?','Cover the seed','Dig a hole','Pick a flower','Find the step after Jo drops the seed.'],
  ['sheep','A lamb slips under the fence. Max leaves a trail of hay. The lamb follows it back to the barn.','How did Max help the lamb?','He left hay','He got a dog','He shut the gate','Look for the trail.'],
  ['moon','The moon is bright. An owl hoots as Bea carries a lantern past the sleepy barn.','When is Bea walking?','At night','At noon','At lunch','Think about why Bea needs a lantern.'],
  ['basket','Noor packs two sandwiches and a blanket. She meets Grandma under the apple tree. They spread out the blanket.','What are they planning?','A picnic','A race','A swim','What would you do with food and a blanket?'],
  ['pawPrint','Grandma finds tiny prints in the flour. A white trail leads to a puppy with a dusty nose.','Who probably stepped in the flour?','The puppy','Grandma','A bird','Follow the prints to the dusty nose.'],
  ['sun','Rain has not fallen for a week. The leaves curl. Ana fills her can twice before breakfast.','Why does Ana fill the can?','The plants are dry','The path is wet','She wants to fish','What have the leaves been missing?'],
  ['star','The farm fair ends at dusk. Lee rides home with a blue ribbon tied to the basket that carried his enormous pumpkin.','What most likely won a prize?','The pumpkin','The bike','The basket','What did Lee take to the fair?']
 ];
 const ranks=['Little sprouts','Growing strong','Big thinkers'];
 function open(){
  const card=page('Grandma’s book','storyBook'),d=farm.school||{};
  el(card,'sbTitle','What shall we play?','h2');
  const row=el(card,'sbSubjects');
  names.forEach((name,i)=>{
   const b=button(row,'',()=>start(i),'sbSubject');
   b.innerHTML=pic(symbols[i])+'<b>'+name+'</b><small>'+((d.day||[])[i]===farm.day?'Play for fun':'Earn 5 coins')+'</small>'
  });
  el(card,'sbCaption','★ '+(d.stars||0)+' book stars   ·   Three turns per game')
 }
 function math(level,i){
  const limit=[5,10,20][level],kind=choose(['apple','egg','carrot','flower']),qty=2+Math.floor(Math.random()*(limit-1));
  const count=i===0&&level===0,minus=i===2;
  const a=1+Math.floor(Math.random()*(qty-1)),b=qty-a;
  const answer=count?qty:minus?b:qty;
  const sentence=count?'How many can you count?':minus?qty+' − '+a+' = ?':a+' + '+b+' = ?';
  const other=mixUp([answer-1,answer+1,answer+2,Math.max(0,answer-2)].filter((x,j,arr)=>x>=0&&arr.indexOf(x)===j));
  return {kind,qty,a,minus,count,sentence,answer,choices:[answer,...other.slice(0,2)],hint:count?'Touch each picture and count.':minus?'Count only the ones without a cross.':'Count both groups together.'}
 }
 function read(story){
  const [kind,storyText,sentence,answer,x,y,hint]=story;
  return {kind,storyText,sentence,answer,choices:[answer,x,y],hint}
 }
 function start(subject,level=Math.min(2,Math.floor((farm.school?.wins?.[subject]||0)/2))){
  const deck=subject?mixUp(stories.slice(level*4,level*4+4)).slice(0,3).map(read):[0,1,2].map(i=>math(level,i));
  let round=0;
  function ask(){
   const q=deck[round],card=page(names[subject],symbols[subject],open);
   const head=el(card,'sbHead');el(head,'sbStars','★'.repeat(round)+'☆'.repeat(3-round));
   const band=button(head,ranks[level]+' ›',()=>start(subject,(level+1)%3),'sbBand');
   band.setAttribute('aria-label',ranks[level]+'. Change level and restart this round');
   const picture=el(card,'sbPicture'+(subject?' sbRead':''));
   if(subject){
    el(picture,'sbSpot').innerHTML=pic(q.kind);
    el(picture,'sbStory',q.storyText)
   }else{
    const display=el(picture,'sbCount');
    display.style.setProperty('--cols',Math.min(q.qty,5));
    for(let j=0;j<q.qty;j++){
     const cross=q.minus&&j>=q.qty-q.a;
     const spot=button(display,'',b=>{if(!cross)b.classList.toggle('sbTouched')},'sbItem'+(cross?' sbCross':!q.minus&&!q.count&&j>=q.a?' sbOther':''));
     spot.innerHTML=pic(q.kind);spot.disabled=cross;
     spot.setAttribute('aria-label',cross?'Taken away':'Count item '+(j+1))
    }
   }
   el(card,'sbQuestion',q.sentence,'h2');
   const answers=el(card,'sbAnswers'+(subject?' sbWords':''));
   const feedback=el(card,'sbFeedback',subject?'Read it again any time.':'Tap a picture to mark it.');
   feedback.setAttribute('role','status');
   let correct=false;
   for(const choice of mixUp(q.choices))button(answers,String(choice),b=>{
    if(correct)return;
    if(choice!==q.answer){
     feedback.textContent=q.hint;b.classList.add('sbTry');return
    }
    correct=true;
    head.firstChild.textContent='★'.repeat(round+1)+'☆'.repeat(2-round);
    b.classList.add('sbRight');for(const item of answers.children)item.disabled=true;
    sound.play('pick');
    feedback.textContent='You got it!';
    button(feedback,round===2?'Finish':'Next →',()=>{if(++round===3)prize(subject,level);else ask()},'sbNext')
   })
  }
  ask()
 }
 function prize(i,level){
  const card=page('Well done!',symbols[i],open);
  let paid=0;
  const ok=estate.saveChange(()=>{
   const d=farm.school??={};d.wins??=[0,0];d.day??=[0,0];
   if(d.day[i]!==farm.day){d.day[i]=farm.day;paid=5;farm.coins+=paid}
   d.stars=(d.stars||0)+3;
   if(level===Math.min(2,Math.floor(d.wins[i]/2)))d.wins[i]++;
   return true
  });
  if(!ok){
   el(card,'sbCaption',estate.retry());button(card,'Try saving again',()=>prize(i,level));return
  }
  el(card,'sbMedal','★★★');
  el(card,'sbTitle',paid?'3 stars and 5 coins!':'3 more book stars!','h2');
  el(card,'sbCaption',paid?'Come back tomorrow for more coins.':'Your daily coins are already in your bag.');
  button(card,'Choose a game',open);button(card,'Back to the farm',closePanel,'sbBand')
 }
 // The original pet games use six hiding places, three brush spots and a four-symbol code.
 const spots=[[0,4,2],[4,2,3],[2,3,1],[3,1,5],[1,5,0],[5,0,4]];
 const titles=['Fetch the ball','Brush time','A little sparkle','Mia’s missing glove','Three little chicks','Crystal code'];
 const keys=['redBall','heart','star','blueGlove','hen','diamond'];
 function pets(p,back,more=false){
  const card=page(p.name+'’s pocket games','pawPrint',back);
  for(let i=more?3:0;i<(more?6:3);i++){
   const b=button(card,'',()=>petRound(p,back,i),'sbBtn sbPet');
   b.innerHTML=pic(keys[i])+'<span>'+titles[i]+'</span>'
  }
  button(card,more?'← First games':'More games →',()=>pets(p,back,!more),'sbBand')
 }
 function petRound(p,back,i,done){
  const again=done?back:()=>pets(p,back,i>=3),card=page(titles[i],keys[i],again);
  const path=choose(spots),code=[2,0,1,2],need=i===5?code:i===1?[0,1,2]:i===2||i===3?path.slice(0,1):path;
  let step=0;const cleaned=new Set();
  const say=el(card,'sbQuestion',['Find the red ball for '+p.name+'.','Brush all three muddy spots.','Look for the golden sparkle.','Find a flash of blue in the flowers.','Find chicks 1, 2 and 3 in order.','Copy the crystal pattern.'][i]);
  if(i===5)el(card,'sbPattern').innerHTML=code.map(j=>pic(['rock','diamond','shell'][j])).join('');
  const grid=el(card,'sbPicks'),feedback=el(card,'sbCaption');
  feedback.setAttribute('role','status');
  function turn(){
   grid.replaceChildren();
   feedback.textContent=step+' of '+need.length;
   if(step===need.length){
    let award=false;
    if(!estate.saveChange(()=>{
     if(done||i===0)p.played=farm.day;
     if(p.pocketDay!==farm.day&&p.bond<10){p.bond++;p.pocketDay=farm.day;award=true}
     return true
    })){feedback.textContent=estate.retry();button(grid,'Retry',turn);return}
    grid.hidden=true;say.textContent='Great work!';
    feedback.textContent=p.name+' loved playing with you!'+(award?' +½ heart':'');
    button(card,'Play again',()=>petRound(p,back,i,done));button(card,done?'All done':'Other games',again,'sbBand');
    done?.();return
   }
   for(let j=0;j<(i===5||i===1?3:6);j++){
    const correct=i===1?!cleaned.has(j):j===need[step],n=path.indexOf(j)+1;
    const picked=i===1?cleaned.has(j):i===4&&n>0&&n<=step;
    const k=i===1?'dog':i===5?['rock','diamond','shell'][j]:i===4&&n?'hen':correct?keys[i]:'flower';
    const b=button(grid,'',()=>{
     if(!correct){feedback.textContent=i===4?'Look for chick '+(step+1)+'.':'Try another one.';return}
     if(i===1)cleaned.add(j);
     step++;turn()
    },'sbPick');
    b.innerHTML=pic(k)+(i===4&&n||i===1?'<b>'+(i===1?j+1:n)+'</b>':'');
    if(i===1)b.classList.add('sbMuddy');
    b.setAttribute('aria-label',(i===1?'Spot '+(j+1):i===4&&n?'Chick '+n:k));b.disabled=picked
   }
  }
  turn()
 }
 return {open,pets,fetch:(p,back,done)=>petRound(p,back,0,done)}
})();
