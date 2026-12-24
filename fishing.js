'use strict';
Object.assign(art,{
 fish:'<path fill="#5ed0cd" d="M9 15Q18 1 31 15 21 32 9 18l-7 6V8Z"/><path fill="#48a2c0" d="m13 10 6-7 5 6M12 16l7 5-5 1Z"/><circle cx="24" cy="14" r="1.5" fill="#34384d"/>',
 apple:'<path fill="#e85836" d="M16 10C-1 2 0 31 14 29l3-1C30 34 35 1 16 10Z"/><path fill="#75c351" d="M16 9 14 2m2 7q0-7 10-7-2 9-10 7Z"/><path d="M9 14 7 18" stroke="white"/>'
});
const fishTypes=[
 ['Silver minnow',6],['Rainbow trout',12],['Bluegill',9],['Copper carp',14],['Ice perch',16],
 ['Sunrise dace',11],['Moonfin',16],['Rain loach',17],['Snow char',20],['Thunder pike',22],
 ['Crown koi',46],['Sunscale',48],['Ember sturgeon',51],['Frost monarch',55]
];
const rodNames=['Willow rod','Maple rod','Star rod'];
const extras={};
for(const [name,price] of fishTypes)extras[name]={price,icon:'fish'};
farm.crate??={};farm.catches??={};farm.rod??=0;farm.casts??=0;farm.reelDay??=0;
const packed=()=>Object.keys(extras).filter(n=>farm.crate[n]>0);
const extraCount=()=>packed().reduce((n,key)=>n+farm.crate[key],0);
const extraValue=()=>packed().reduce((n,key)=>n+farm.crate[key]*extras[key].price,0);
function pack(name,n=1){farm.crate[name]=(farm.crate[name]||0)+n}
function gearOption(){
 if(farm.rod>=2)return note('Star rod equipped. Watch for legendary fish!');
 const price=farm.rod?145:65;
 option('fish',rodNames[farm.rod+1]+'  ·  '+price+' coins',farm.rod?'Reel in legends and keep up to 6 fish a day':'Wider catch zone and 5 fish a day',()=>{
  if(farm.coins<price||farm.rod===2)return;
  farm.coins-=price;farm.rod++;saveFarm();toolsPanel('New rod equipped!')
 },farm.coins<price)
}
function fishingPier(){
 const x=riverX(4.56)-2.66,z=4.56;
 const p=group(scene,x,0,z);
 for(let j=-3;j<=3;j++)box(p,j%2?honey:0xe4a860,.488,.057,.238*j,2.319,.121,.226);
 for(let j of [-1,1])tube(p,timber,1.44,.214,.753*j,.078,.086,.43);
 const pole=group(p,0,.096,-.575);
 tube(pole,0x558d98,0,.267,0,.259,.18,.51);tube(pole,cream,0,.531,0,.277,.26,.046);
 rod(pole,timber,[0,.27,0],[.827,2.3,0],.046,7,.017);
 rod(pole,white,[.827,2.3,0],[.827,1.19,0],.013);
 oval(pole,0xff482f,.827,1.19,0,.162,.216,.166);
 bake(p);
 spot('fish',x-.289,z,1.66,1.18)
}
function catchLimit(){return 4+farm.rod-(farm.reelDay===farm.day?farm.casts:0)}
function fishPool(){
 const s=seasonIndex(),w=forecast(farm.day);
 const ids=[0,s+1,s+1];
 if(farm.minutes<600)ids.push(5,5);
 if(farm.minutes>=1080)ids.push(6,6);
 if(w)ids.push([0,7,9,8][w],[0,7,9,8][w]);
 if(farm.rod===2&&(w||farm.minutes>=1080||farm.minutes<600))ids.push(10+s,10+s);
 return ids
}
function fishBook(){
 dialog('Fish journal','fish');
 note(Object.keys(farm.catches).length+' of '+fishTypes.length+' species caught. The star rod attracts legends before 10 AM, after 6 PM and in wet or snowy weather.');
 const hints=['Any time',...seasons,'Before 10 AM','After 6 PM','Rain','Snow','Thunderstorms',...seasons.map(n=>n+' legend')];
 fishTypes.forEach(([name],i)=>note((farm.catches[name]?'✓ '+name+' × '+farm.catches[name]:'?  '+hints[i])));
 option('fish','Walk to the fishing pier','Downstream from the water landing',()=>goTo('fish'))
}
function fishPanel(){
 dialog('Willow Bend','fish');
 note(rodNames[farm.rod]+'  ·  '+dateOf(farm.day)+'  ·  '+skies[forecast(farm.day)]+'  ·  '+formatTime());
 option('fish','Cast your line',catchLimit()?catchLimit()+' catches left today':'Leave the fish to rest until morning',castLine,!catchLimit());
 option('basket','Fish journal',Object.keys(farm.catches).length+' of '+fishTypes.length+' caught',fishBook);
 option('can','Visit Copper Tools','Upgrade your rod in town',()=>goTo('tools'))
}
function castLine(){
 if(catchLimit()<=0)return;
 const pool=fishPool(),index=pool[Math.floor(Math.random()*pool.length)],legend=index>=10;
 const [name,price]=fishTypes[index];
 dialog('Willow Bend','fish','chorePage');
 const game=document.createElement('section');game.className='choreGame angling';
 game.innerHTML=`<p role="status">Wait for a bite. Tap Hook when the float dips!</p>
 <div class="lake"><div class="float"></div><div class="swimmer">${icon('fish')}</div><div class="net"></div></div>
 <div class="catchBar"><div></div></div><button class="reel" disabled>Waiting…</button>`;
 content.append(game);
 const button=game.querySelector('button'),line=game.querySelector('p'),float=game.querySelector('.float'),fish=game.querySelector('.swimmer'),net=game.querySelector('.net'),meter=game.querySelector('.catchBar div');
 let time=0,mode=0,dip=1.05+Math.random()*1.4,held=false,lastInput=-5,centre=.5,score=0,last=performance.now();
 const radius=.18+.04*farm.rod-(legend?.077:0);
 function hold(){
  if(mode===1){
   mode=2;time=0;line.textContent='Keep the fish in the green zone. Hold to raise it, let go to lower it.';
   float.hidden=true;fish.style.display=net.style.display='block';net.style.height=radius*200+'%';
   button.textContent='Hold to reel';button.focus({preventScroll:true})
  }else if(mode===2){held=true;lastInput=time}
 }
 button.onpointerdown=e=>{if(e.button===0){button.setPointerCapture(e.pointerId);hold()}};
 button.onpointerup=button.onpointercancel=button.onlostpointercapture=button.onblur=()=>{if(held)lastInput=time;held=false};
 button.onkeydown=e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat)hold()}};
 button.onkeyup=()=>{if(held)lastInput=time;held=false};
 button.onclick=e=>{if(e.detail===0&&mode===1)hold()};
 function tick(t){
  if(!game.isConnected||!panel.open)return;
  const dt=Math.min(.08,(t-last)*.001);last=t;time+=dt;
  if(mode===0&&time>dip){
   mode=1;button.disabled=false;button.textContent='Hook!';float.classList.add('biting');line.textContent=legend?'A golden flash! Hook it!':'A bite! Tap Hook!';button.focus({preventScroll:true})
  }else if(mode===1&&time>dip+3.6){
   dip=time+1.5;mode=0;button.disabled=true;button.textContent='Waiting…';float.classList.remove('biting');line.textContent='It swam away. Watch for the next bite!'
  }else if(mode===2){
   const u=time*(legend?1.514:1.058);
   const y=.5+.307*Math.sin(u)+.092*Math.sin(2.7*u);
   centre=clamp(centre+dt*(held?-.56:.396),radius,1-radius);
   const caught=Math.abs(y-centre)<radius&&time-lastInput<1.5;
   score=clamp(score+dt*(caught?.276:-.032),0,1);
   meter.style.width=score*100+'%';fish.style.top=y*100+'%';net.style.top=(centre-radius)*100+'%';
   net.classList.toggle('caught',caught);
   const prompt=held?'Release to lower ↓':time-lastInput>1.5?'Press and hold ↑':'Hold to reel ↑';
   if(button.textContent!==prompt)button.textContent=prompt;
   if(score===1){
    if(farm.reelDay!==farm.day){farm.casts=0;farm.reelDay=farm.day}
    farm.casts++;farm.catches[name]=(farm.catches[name]||0)+1;pack(name);saveFarm();
    dialog(legend?'Legendary catch!':'You caught one!','fish');note(name+'  ·  '+(price+3)+' coins in town. Saved to your bag and journal.');
    if(catchLimit())option('fish','Cast again',catchLimit()+' catches left',castLine);
    option('basket','Keep exploring','',closePanel);return
   }
  }
  requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}

