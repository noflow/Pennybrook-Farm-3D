'use strict';
// Both activities pause the farm clock. Only a finished round can put produce in the bag.
function startChore(id){
 const p=farm.pals[id],day=farm.day;
 if(farm.feed!==day||p.collected===day)return petPanel(id);
 const cow=id==='cow',amount=dailyYield(id);
 dialog(cow?'Milking time':'Egg hunt',animalTypes[id].product,'chorePage');
 const game=document.createElement('section');game.className='choreGame';
 content.append(game);
 function finish(){
  if(!game.isConnected||!panel.open||p.collected===day||farm.day!==day||farm.feed!==day)return;
  const full=p.bond===10;
  p.collected=day;p.count+=amount;p.bond=Math.min(10,p.bond+1);saveFarm();
  dialog('Great work!',animalTypes[id].product,'petPage');
  bondBar(p);note('You added '+productText(id,amount)+' to your bag. '+p.name+(full?' loves you!':' earned half a heart!'));
  const other=cow?'hen':'cow';
  if(room?.id==='barn'&&farm.pals[other].collected!==day)option(other,'Visit '+farm.pals[other].name,other==='hen'?'Gather eggs':'Milk the cow',()=>petPanel(other));
  option('basket','Keep playing','The farm stand and town market buy milk and eggs.',closePanel)
 }
 if(cow)milkRound(game,finish);else eggRound(game,amount,finish)
}
function milkRound(game,finish){
 game.innerHTML=`<p>Aim for the green band. Tap Squeeze as the pointer passes through.</p>
 <div class="milkScene">
  <div class="barnWindow"></div>
  <div class="cowFace">${icon('cow')}</div>
  <div class="rail"></div>
  <div class="pail"><div class="milkLevel"></div></div>
  <div class="milkStream"></div>
  <div class="score"></div>
 </div>
 <div class="milkTrack"><div class="target"></div><div class="needle"></div></div>
 <div class="pumpRow"><strong role="status">Fill the pail</strong><button class="pump">${icon('milk')}Squeeze</button></div>`;
 const needle=game.querySelector('.needle'),target=game.querySelector('.target'),bar=game.querySelector('.milkLevel');
 const stream=game.querySelector('.milkStream'),hint=game.querySelector('strong'),pump=game.querySelector('.pump');
 const score=game.querySelector('.score');
 let elapsed=0,last=performance.now(),x=0,aim=.5,width=.215,hits=0,lock=0;
 function layout(){
  target.style.left=(aim-width)*100+'%';target.style.width=width*200+'%';
  score.textContent=hits+' / 5';bar.style.height=hits*19+'%'
 }
 function sweep(t){
  if(!game.isConnected||!panel.open)return;
  elapsed+=Math.min(.06,(t-last)/1000);last=t;
  x=.5-.485*Math.cos(elapsed*(quietMotion.matches?1.25:1.76));
  needle.style.left=x*100+'%';
  needle.classList.toggle('onTarget',Math.abs(x-aim)<=width);
  requestAnimationFrame(sweep)
 }
 layout();requestAnimationFrame(sweep);
 pump.onclick=()=>{
  if(performance.now()<lock||hits===5)return;
  lock=performance.now()+320;
  if(Math.abs(x-aim)>width){
   hint.textContent=x<aim?'A little right →':'← A little left';
   width=Math.min(.285,width+.034);layout();return
  }
  hits++;aim=[.5,.697,.332,.641,.421,.5][hits];width=.19;
  hint.textContent=['','Nice!','Well timed!','Keep going!','One more!','Pail full!'][hits];
  stream.classList.remove('pour');void stream.offsetWidth;stream.classList.add('pour');
  layout();
  if(hits===5)finish()
 };
 pump.focus({preventScroll:true})
}
function eggRound(game,amount,finish){
 game.innerHTML=`<p>Drag each egg to the basket, or tap an egg and then the basket.</p>
 <div class="coop"></div>
 <div class="gatherRow"><span role="status">Find ${amount} eggs</span><button class="trug" aria-label="Put egg in basket"><span></span></button></div>`;
 const floor=game.querySelector('.coop'),basket=game.querySelector('.trug'),hint=game.querySelector('[role=status]');
 let selected=null,collected=0,drag=null;
 const order=[0,1,2,3,4,5],r=brushSeed(farm.day*731);
 for(let i=order.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 function choose(nest){
  if(nest.disabled)return;
  if(selected)selected.classList.remove('picked');
  selected=nest;nest.classList.add('picked');basket.classList.add('waiting');
  hint.textContent='Into the basket!'
 }
 function putAway(){
  if(!selected||selected.disabled||drag||!game.isConnected)return;
  selected.disabled=true;selected.classList.remove('picked');
  selected.querySelector('.ico').remove();selected.setAttribute('aria-label','Empty nest');
  selected=null;basket.classList.remove('waiting');collected++;
  basket.firstElementChild.insertAdjacentHTML('beforeend',icon('egg'));
  hint.textContent=collected+' of '+amount+' safe!';
  if(collected===amount)finish()
 }
 basket.onclick=()=>{if(selected)putAway();else hint.textContent='Pick an egg first'};
 order.forEach((n,i)=>{
  const egg=n<amount,nest=document.createElement('button');
  nest.className='nest'+(egg?' hasEgg':'');
  nest.setAttribute('aria-label',(egg?'Egg':n===5?'Hen':'Straw')+' in nest '+(i+1));
  nest.innerHTML='<span class="straw"></span>'+(egg?icon('egg'):n===5?icon('hen'):'');
  floor.append(nest);
  if(!egg){nest.onclick=()=>{hint.textContent=n===5?'Let her rest!':'Just straw here.'};return}
  nest.onclick=()=>{if(!drag)choose(nest)};
  nest.onpointerdown=e=>{
   if(drag||e.button!==0||nest.disabled)return;
   choose(nest);nest.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,svg:nest.querySelector('.ico'),nest};
   nest.classList.add('carried')
  };
  nest.onpointermove=e=>{
   if(drag?.id!==e.pointerId||drag.nest!==nest)return;
   drag.svg.style.transform='translate('+(e.clientX-drag.x)+'px,'+(e.clientY-drag.y)+'px) scale(1.2)'
  };
  nest.onpointerup=nest.onpointercancel=nest.onlostpointercapture=e=>{
   if(drag?.id!==e.pointerId||drag.nest!==nest)return;
   drag.svg.style.transform='';nest.classList.remove('carried');drag=null;
   const rect=basket.getBoundingClientRect();
   if(e.type==='pointerup'&&e.clientX>=rect.left-12&&e.clientX<=rect.right+12&&e.clientY>=rect.top-14&&e.clientY<=rect.bottom+12)putAway()
  }
 })
}

