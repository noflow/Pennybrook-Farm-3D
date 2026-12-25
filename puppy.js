'use strict';
// The original puppy puzzles are available alongside free play in the 3D yard.
const pupGames={
 play:['Fetch the ball','Tap each red ball as it moves.','playball'],
 brush:['Brush time','Brush away the three muddy patches.','buddy1'],
 dig:['Buried treasure','Find the little golden sparkle in the flowers.','treasure'],
 glove:['The missing glove','Look for blue peeking through the flowers.','mitten'],
 chicks:['Three little chicks','Find chicks 1, 2 and 3 in order.','chick'],
 runes:['Crystal code','Match the four stones in the order shown.','crystal']
};
function puppyGames(){
 const pet=farm.pals.dog;
 dialog('Puppy games','dog');
 note(pet.name+'  ·  Each puzzle earns 5 XP once a day. Fetch and brushing also build friendship.');
 option('star','Trick school',('Best  ·  '+(pet.best||0)+' of 7 moves')+(pet.lessonDay===farm.day?'  ✓':'  ·  Win 10 coins'),()=>trickLesson());
 for(const [mode,[title,copy,img]] of Object.entries(pupGames)){
  const btn=option('dog',title+(farm.pupWins?.[mode]===farm.day?'  ✓':''),copy,()=>puppyRound(mode));
  const art=document.createElement('img');art.className='toyPreview';art.alt='';art.src=valleyArt[img][2];btn.firstChild.replaceWith(art)
 }
 option('dog','Back to '+pet.name,'',()=>petPanel('dog'))
}
function puppyRound(mode){
 const pet=farm.pals.dog,[title,question,token]=pupGames[mode];
 const brush=mode==='brush',code=mode==='runes',seek=['dig','glove'].includes(mode);
 const order=[0,1,2,3,4,5],done=new Set();
 for(let i=5;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 const seq=code?[2,0,1,2]:order.slice(0,seek?1:3),symbols=['rock','crystal','shell'];
 let step=0;
 dialog(title,'dog','pupPage');
 note(question);
 const stage=document.createElement('section'),bar=document.createElement('p'),grid=document.createElement('div'),key=document.createElement('div');
 stage.className='pupField '+mode;grid.className='toyGrid';key.className='gemKey';
 const dog=document.createElement('img');dog.src=valleyArt.buddy1[2];dog.className='gamePup';dog.alt=pet.name;
 stage.append(dog,key,grid);bar.setAttribute('role','status');content.append(stage,bar);
 const image=id=>'<img alt="" src="'+valleyArt[id][2]+'">';
 function draw(message='Take your time!'){
  bar.textContent=step+' / '+seq.length+'  ·  '+message;
  grid.replaceChildren();
  if(code)key.innerHTML=seq.map((id,k)=>'<span class="'+(k===step?'need':k<step?'done':'')+'">'+image(symbols[id])+'</span>').join('');
  for(let i=0;i<(brush||code?3:6);i++){
   const button=document.createElement('button'),needed=i===seq[step],n=seq.indexOf(i)+1;
   let label='Flowers',face=image('daisies');
   if(brush){label='Brush patch '+(i+1);face='✦'}
   else if(code){label=symbols[i];face=image(label)}
   else if(mode==='chicks'&&n){label='Chick '+n;face=image('chick')+'<b>'+n+'</b>'}
   else if(needed&&mode==='play'){label='Red ball';face=image(token)}
   else if(needed&&seek){label=mode==='dig'?'Sparkling flowers':'Blue glove';face='<i>'+(mode==='dig'?'✦':image('mitten'))+'</i>'+face}
   button.disabled=done.has(i);button.setAttribute('aria-label',label);button.innerHTML=face;
   button.onclick=()=>{
    if(!grid.isConnected||step>=seq.length||button.disabled)return;
    if(!brush&&!needed){
     bar.textContent=code?'Match the highlighted stone.':mode==='chicks'?'Look for chick '+(step+1)+'!':question;
     button.classList.add('miss');return
    }
    if(brush||mode==='chicks')done.add(i);
    step++;if(!brush&&!code)dog.style.left=[21,50,79][i%3]+'%';
    if(step<seq.length){draw(brush?'That’s cleaner!':'Nice work!');return}
    const wins=farm.pupWins??={},first=wins[mode]!==farm.day;
    wins[mode]=farm.day;
    const leveled=first&&earnSkill(5);
    const care=mode==='play'?'played':brush?'brushed':null;
    const bond=care&&pet[care]!==farm.day&&pet.bond<10;
    if(bond)pet.bond++;
    if(care)pet[care]=farm.day;
    saveFarm();sound.play('dog',.73);
    stage.className='pupField win';dog.style.left='50%';grid.replaceChildren();key.replaceChildren();
    bar.textContent='Well done, '+pet.name+'!'+(first?'  +5 XP':'')+(bond?'  +½ heart':'')+(leveled?'  Level up! +10 coins':'');
    option('ball','Play again','',()=>puppyRound(mode))
   };
   grid.append(button)
  }
 }
 draw();option('dog','Puppy games','',puppyGames)
}

// Trick school uses the original three moves, with longer routines unlocked by practice.
function trickLesson(n=3){
 const pet=farm.pals.dog,moves=['Hop','Bow','Twirl'];
 const steps=Array.from({length:n},()=>Math.floor(Math.random()*3));
 if(steps.every(v=>v===steps[0]))steps[n-1]=(steps[0]+1)%3;
 dialog('Trick school','dog','pupPage');
 const stage=document.createElement('div'),dog=document.createElement('img');
 dog.src=valleyArt.buddy1[2];dog.alt=pet.name;dog.className='gamePup';
 stage.className='pupField lesson';stage.append(dog);
 const tiles=document.createElement('div'),status=document.createElement('p'),pad=document.createElement('div');
 tiles.className='trickOrder';pad.className='trickPad';status.setAttribute('role','status');
 content.append(stage,tiles,status,pad);
 let index=0,peek=true;
 function action(label,callback){
  const el=document.createElement('button');el.textContent=label;el.onclick=callback;pad.append(el)
 }
 function drawLine(msg){
  tiles.innerHTML=steps.map((v,i)=>'<span class="'+(i<index?'learned':i===index&&!peek?'current':'')+'">'+(peek||i<index?moves[v]:'?')+'</span>').join('');
  status.textContent=msg
 }
 function show(){
  peek=true;drawLine('Remember the moves in order, then tap Ready.');pad.replaceChildren();
  action('Ready!',()=>{
   peek=false;pad.replaceChildren();drawLine(index?'What comes next?':'Which trick comes first?');
   moves.forEach((move,i)=>action(move,()=>play(i)));action('Peek again',show)
  })
 }
 function play(i){
  if(peek||index===n||!pad.isConnected)return;
  if(i!==steps[index]){drawLine('Almost! Try '+moves[steps[index]]+' next.');return}
  index++;
  if(!quietMotion.matches){
   const motion=[['translateY(0)','translateY(-26%)','translateY(0)'],['rotate(0)','rotate(-24deg)','rotate(0)'],['rotateY(0)','rotateY(180deg)','rotateY(360deg)']];
   for(const anim of dog.getAnimations())anim.cancel();
   dog.animate(motion[i].map(m=>({transform:'translateX(-50%) '+m})),{duration:470,easing:'ease-in-out'})
  }
  if(index<n){drawLine(pet.name+' got it!  '+index+' of '+n+' moves.');return}
  const first=pet.lessonDay!==farm.day;
  pet.best=Math.max(pet.best||0,n);
  if(first){pet.lessonDay=farm.day;farm.coins+=10;pet.bond=Math.min(10,pet.bond+1)}
  saveFarm();sound.play('dog',.7);
  drawLine('Great teamwork! All '+n+' moves.'+(first?' +10 coins':''));pad.replaceChildren();
  action('Play again',()=>trickLesson(n));if(n<7)action('Try '+(n+1)+' moves',()=>trickLesson(n+1))
 }
 show();option('dog','Puppy games','',puppyGames)
}

