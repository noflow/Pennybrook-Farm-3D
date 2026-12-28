'use strict';
art.frog='<path fill="#a4de55" d="M5 13Q0 1 13 6h6Q30 1 27 13c10 16-17 21-24 10q-2-5 2-10Z"/><path d="M9 20q7 7 14 0"/><g fill="white"><circle cx="10" cy="11" r="4.7"/><circle cx="22" cy="11" r="4.7"/></g><path d="M10 11v1m12-1v1" stroke-width="3"/>';
function fallsOptions(){
 const done=farm.frogDay===farm.day;
 option('frog',done?'Frog home safe':'Lily pad hop',done?'Fresh pads after you sleep':'Guide a frog across the pool for 2 quartz',startFrog,done);
 const full=farm.water>=capacity();
 option('can','Fill watering can',full?'Already full':farm.water+' / '+capacity()+' pours left',()=>{
  if(!nearby(landmarks[0].place)||farm.water>=capacity())return;
  closePanel();travel({kind:'water',x:-21,z:-32.76,r:1.1,h:.42,falls:true},true)
 },full)
}

// The spring is always connected. Pads can be revisited, even after a wrong turn.
const lilyRuns=[
 ['~.Q~*','*.~..','~...~','..~.*','.~S.~'],
 ['*.Q.~','~.~..','..~.*','.~..~','*.S.~'],
 ['~.Q.*','..~.~','*...~','~.~..','~.S~*'],
 ['*.Q.~','~.~.*','....~','.~~..','*.S.~']
];
function startFrog(){
 if(room||!nearby(landmarks[0].place)||farm.frogDay===farm.day)return;
 const day=farm.day;
 const cells=lilyRuns[(day-1)%lilyRuns.length].map(row=>day%8<4?row:[...row].reverse().join('')).join('');
 let here=cells.indexOf('S'),home=cells.indexOf('Q');
 const sparks=new Set([...cells].flatMap((v,i)=>v==='*'?[i]:[]));
 const beside=i=>[i+1,i-1,i-5,i+5].filter(j=>cells[j]&&cells[j]!=='~'&&Math.abs(i%5-j%5)<=1);
 dialog('Lily pad hop','frog','kit outing frogGame');
 const pond=document.createElement('div'),info=document.createElement('div');
 pond.className='frogGrid';info.className='frogInfo';info.setAttribute('aria-live','polite');
 content.append(pond,info);
 const pads=[...cells].map((c,i)=>{
  const pad=document.createElement(c==='~'?'span':'button');
  pond.append(pad);
  if(c==='~')return pad;
  pad.onclick=()=>{
   if(!panel.open||!pad.isConnected||day!==farm.day||farm.frogDay===day)return;
   if(!beside(here).includes(i))return show('Hop to a pad with a white ring.');
   const from=here;here=i;
   const lit=sparks.delete(i);
   if(!sparks.size&&here===home){
    farm.frogDay=day;craft.bag.quartz=owned('quartz')+2;mining.found.quartz=true;
    earnSkill(8);saveFarm();
    dialog('Fern Falls','frog','kit outing');
    fieldBanner('quartz','2 quartz  ·  8 XP','Frog home safe!');
    note('Three fireflies light the spring. Your frog friend left two pink crystals in your bag.');
    adventures.reportLink(4);
    option('compass','Back to the trail','New lily pads tomorrow',closePanel);
    return
   }
   show(here===home?'Find all three fireflies first.':lit?'Caught a twinkle!':'');
   if(!quietMotion.matches&&token.animate)token.animate([
    {transform:'translate('+((from%5-here%5)*100)+'%,'+((Math.floor(from/5)-Math.floor(here/5))*100)+'%)'},
    {scale:1.28,offset:.52},{transform:'translate(0,0)',scale:1}
   ],{duration:235,easing:'ease-out'})
  };
  return pad
 });
 const token=document.createElement('div');token.className='pondFrog';token.innerHTML=icon('frog');pond.append(token);
 function show(tip){
  const next=beside(here);
  for(const [i,pad] of pads.entries()){
   if(cells[i]==='~')continue;
   const spark=sparks.has(i);
   pad.className=(next.includes(i)?'hopHere ':'')+(i===home?'springPad':'');
   pad.innerHTML=i===here?'':i===home?icon('quartz'):spark?'<i></i>':'';
   pad.setAttribute('aria-label',(i===here?'Frog':i===home?'Quartz spring':spark?'Firefly':'Pad')+', row '+(1+Math.floor(i/5))+', column '+(i%5+1)+(next.includes(i)?', can hop here':''))
  }
  token.style.left=here%5*20+'%';token.style.top=Math.floor(here/5)*20+'%';
  info.innerHTML='<b>'+ (3-sparks.size)+' / 3 fireflies</b><span>'+(tip||(sparks.size?'Hop on the white rings to catch the golden lights.':'Hop to the pink crystals to get home!'))+'</span>'
 }
 show();
 option('compass','Show my next hop','',()=>{
  const queue=[{p:here}],seen=new Set([here]);
  for(const {p,first} of queue){
   if(sparks.size?sparks.has(p):p===home){
    show('Follow the golden ring.');pads[first].classList.add('hintPad');break
   }
   for(const j of beside(p))if(!seen.has(j)){queue.push({p:j,first:first??j});seen.add(j)}
  }
 })
}
