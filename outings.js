'use strict';
farm.apiary??={jars:0};
farm.tracks??={seen:[]};
const outingOffer=i=>[trailIcons[i],['Frog hop','Tracks','Honey','Fish','Fireflies','Seeds'][i]];
function outingHint(i){
 if(i===0)return farm.frogDay===farm.day?'Frog home  ·  More tomorrow':'Guide a frog to the quartz spring';
 if(i===1)return farm.tracks.day===farm.day?'Tracks found  ·  Try again tomorrow':'Match animal tracks';
 if(i===2)return farm.apiary.meadow===farm.day?'Honey collected  ·  More tomorrow':'Collect wildflower honey';
 return landmarks[i].hint
}
const homeHives=()=>farm.yard.items.filter(it=>it.type==='bee').length;
const hiveYield=key=>key==='home'?Math.min(2,homeHives()):1;
let hiveSpots=[];
function placeHives(){
 for(const s of hiveSpots){
  s.pin?.remove();
  if(active===s)active=null;
  if(destination===s)stopMoving();
  const i=exterior.places.indexOf(s);if(i>=0)exterior.places.splice(i,1)
 }
 hiveSpots=[];
 for(const it of farm.yard.items){
  if(it.type!=='bee')continue;
  // A hive itself is solid. Try the entrance, sides, then diagonals.
  for(const offset of [0,1,-1,2,.5,-.5,1.5,-1.5]){
   const angle=((it.rot||0)+offset)*pi/2,d=Number.isInteger(offset)?.86:1.1;
   const x=it.x+d*Math.sin(angle),z=it.z+d*Math.cos(angle);
   if(obstaclesNear(x,z).some(b=>Math.abs(x-b.x)<b.w+.3&&Math.abs(z-b.z)<b.d+.3))continue;
   const s={kind:'hive',x,z,anchor:it,r:1.5,h:1.67,placeName:'Farm beehive'};
   hiveSpots.push(s);exterior.places.push(s);break
  }
 }
}
function nearestHive(){
 let best=null,d=Infinity;
 for(const s of hiveSpots){const n=dist(s.anchor,pos);if(n<d){best=s;d=n}}
 return best
}
function tapOuting(x,y){
 function hit(s,at,h,w){
  if(dist(at,pos)>15||pinObscured(s))return false;
  const a=project(at.x,h,at.z),b=project(at.x,.08,at.z);
  if(!(a.visible||b.visible)||Math.abs(a.x-x)>Math.max(19,Math.abs(a.y-b.y)*w)||y<a.y-6||y>b.y+6)return false;
  travel(s,true);return true
 }
 for(const i of [0,3,4,5]){
  const s=landmarks[i].place;
  if(hit(s,s.anchor,i===0?4.6:i===3?1.65:3.9,i===0?.93:i===3?1.52:.61))return true
 }
 const camp=landmarks[1].place,meadow=landmarks[2].place;
 if(hit(camp,camp.anchor,2.8,.54))return true;
 for(const i of [-1,0,1])if(hit(meadow,{x:-19+i*2.15,z:28.65},2.33,.33))return true;
 for(const s of hiveSpots)if(hit(s,s.anchor,1.6,.32))return true;
 return false
}
function outingOptions(i){
 if(i===0)return fallsOptions();
 if(i>=3)return westernOptions(i);
 if(i===2)return honeyLink('meadow');
 const done=farm.tracks.day===farm.day;
 if(!done)option('pawPrint','Follow the tracks','Find three animals for berries and mushrooms',startTracks);
 else note('Today’s trail is complete. Come back after you sleep.');
 option('pawPrint','Look for wildlife','Tap an animal in the woods to record a sighting',wildJournal);
 option('tent','Field journal',farm.tracks.seen.length+' of '+trackBook.length+' animals found',trackJournal)
}
function hivePanel(s){
 heading=Math.atan2(s.anchor.x-pos.x,s.anchor.z-pos.z);
 dialog('Farm beehives','bee','kit outing');
 const n=homeHives();
 note(n===1?'Your hive makes one jar each day. Add a second hive for another jar.':'Your '+n+' hives share a daily harvest of two jars. Collect both from any hive.');
 honeyLink('home');
 option('compass','Honey Meadow',outingHint(2),()=>goTo('trail2'))
}
function honeyLink(key){
 const done=farm.apiary[key]===farm.day,n=hiveYield(key);
 option('honeyJar',done?'Honey collected':'Collect honey',done?'More after you sleep':n+(n===1?' jar':' jars')+'  ·  Fill the jar from the comb',()=>startHoney(key),done);
 if(farm.apiary.jars)note('Collected '+farm.apiary.jars+' jars so far  ·  '+foodCount('Honey')+' in your bag')
}
function shuffledDeck(list){
 const a=list.slice();
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
art.hiveWorker='<g fill="#e1fbff"><ellipse cx="10" cy="9" rx="5" ry="7" transform="rotate(-27 10 9)"/><ellipse cx="20" cy="8" rx="5" ry="7" transform="rotate(27 20 8)"/></g><path fill="#f9b928" d="M2 19q6-12 19-7 12 7 1 14-15 5-20-7Z"/><path d="M11 13q-4 7 .5 13M17 13q-4 7 0 13" stroke-width="4"/><circle fill="#815039" cx="24" cy="18" r="6"/><circle fill="white" stroke="none" cx="26" cy="17" r="1.3"/>';
art.drip='<path fill="#ffab17" d="M16 2C12 10 5 15 6 21a10 10 0 0 0 20 0c1-6-6-11-10-19Z"/><path d="M11 21q0 3 3 4" stroke="white" stroke-width="3"/>';
function startHoney(key){
 const n=hiveYield(key);
 if(!n||farm.apiary[key]===farm.day)return;
 dialog('Honey harvest','honeyJar','kit outing');
 const board=document.createElement('div'),progress=document.createElement('div'),hint=document.createElement('p');
 progress.className='fieldProgress amberProgress';
 progress.innerHTML=icon('honeyJar')+'<b>0 / 5</b><div><i></i></div>';
 board.className='waxFrame';hint.className='fieldHint';hint.setAttribute('aria-live','polite');
 hint.textContent='Tap five golden drops. Leave the pale cells and bees alone.';
 content.append(progress,board,hint);
 const deck=shuffledDeck([...Array(7).fill('gold'),...Array(4).fill('worker'),...Array(7).fill('young')]);
 let count=0;
 for(const size of [5,4,5,4]){
  const row=document.createElement('div');row.className='waxRow';board.append(row);
  for(let i=0;i<size;i++){
   const type=deck.pop(),b=document.createElement('button');
   b.className='waxCell '+type;b.setAttribute('aria-label',type==='young'?'Unripe honey':type==='worker'?'Busy bee':'Golden drop');
   b.innerHTML='<span>'+(type==='young'?'':icon(type==='worker'?'hiveWorker':'drip'))+'</span>';
   row.append(b);
   b.onclick=()=>{
    if(!panel.open||!b.isConnected||b.disabled||farm.apiary[key]===farm.day)return;
    if(type!=='gold'){
     hint.textContent=type==='worker'?'A bee is busy here. Try a golden drop.':'This honey needs more time. Look for a drop!';
     b.classList.remove('wobble');void b.offsetWidth;b.classList.add('wobble');return
    }
    b.disabled=true;b.classList.add('emptied');b.setAttribute('aria-label','Collected');b.firstChild.textContent='✓';
    count++;progress.querySelector('b').textContent=count+' / 5';progress.querySelector('i').style.width=count*20+'%';
    hint.textContent=count===4?'One more golden drop!':'Sweet! '+(5-count)+' more drops to fill the jar.';
    if(count<5)return;
    const first=!farm.apiary.jars;
    farm.apiary[key]=farm.day;farm.apiary.jars+=n;pack('Honey',n);saveFarm();
    dialog('Sweet success!','honeyJar','kit outing');
    fieldBanner('honeyJar',n===1?'One jar of honey':'Two jars of honey',key==='home'?'Farm beehives':'Honey Meadow',true);
    note('Honey is in your bag. Sell each jar for 18 coins at Harvest Market or save it for the kitchen.');
    if(first)note('New recipe! Roast one carrot with a jar of honey at your stove.');
    option('bag','Keep exploring','More honey after you sleep',closePanel);
    if(key==='meadow')option('build','Place a farm hive','Find Beehive in Decor',openStudio);
    option('basket','Walk to Harvest Market','Sell your harvest in town',()=>goTo('produce'))
   }
  }
 }
}
function fieldBanner(key,title,subtitle,amber=false){
 const banner=document.createElement('div');banner.className='fieldBanner'+(amber?' honeyLight':'');
 banner.innerHTML='<span>'+icon(key)+'</span><div><small>'+subtitle+'</small><strong>'+title+'</strong></div>';content.append(banner)
}

// Each clue pairs an animal portrait with the shape of its tracks.
const trackBook=[
 ['Rabbit','Two long hind feet land in front of two little paws.','I hop through clover. My ears twitch at the tiniest sound.',
  '<ellipse cx="10" cy="9" rx="3.4" ry="8"/><ellipse cx="22" cy="9" rx="3.4" ry="8"/><ellipse cx="12" cy="24" rx="3" ry="4"/><ellipse cx="20" cy="26" rx="3" ry="4"/>',
  '<g fill="#fff5da"><ellipse cx="10" cy="10" rx="4" ry="9"/><ellipse cx="22" cy="10" rx="4" ry="9"/><ellipse cx="16" cy="21" rx="12" ry="10"/></g><path stroke="#ef9692" d="M10 6v5m12-5v5"/><path d="m15 23 1 1 1-1"/>'],
 ['Deer','Two pointed halves of a hoof make a heart.','I nibble leaves. Some of us grow a new set of antlers each year.',
  '<path d="M13 2Q-3 26 10 28q9 2 3-26ZM19 2q16 24 3 26-9 2-3-26Z"/>',
  '<path d="M12 13 7 6V2M7 7 2 5m18 8 5-7V2m0 5 5-2"/><path fill="#d18b47" d="M10 12 2 10q0 9 6 9l2 7q6 9 12 0l2-7q6 0 6-9l-8 2q-6-4-12 0Z"/><ellipse cx="16" cy="25" rx="5" ry="4" fill="#fff2cb"/><path d="M15 24h2"/>'],
 ['Duck','Webs join the three front toes like a little fan.','My feet work like paddles on Minnow Pond.',
  '<path d="m15 29-13-17 9 2 5-12 5 12 9-2-13 17Z"/>',
  '<path fill="#48aa86" d="M6 23Q1 8 14 6L10 3q5-2 8 3c11 0 12 25 0 24Q8 30 6 23Z"/><path fill="#ffb83c" d="M5 23q11-6 22 0-1 9-11 7T5 23Z"/>'],
 ['Fox','Four toes and a small pad make a narrow oval.','My bushy red tail has a white tip.',
  '<ellipse cx="5" cy="15" rx="3" ry="4"/><ellipse cx="27" cy="15" rx="3" ry="4"/><ellipse cx="12" cy="8" rx="3" ry="5"/><ellipse cx="20" cy="8" rx="3" ry="5"/><path d="M8 25q8-16 16 0 1 5-8 3-9 2-8-3Z"/>',
  '<path fill="#ef7b36" d="M4 17 2 3l10 7h8L30 3l-2 14 2 5-14 9-14-9Z"/><path fill="#fff7dd" d="M3 21q7-3 13 6 7-9 13-6l-13 9Z"/><path d="M14 26h4l-2 2Z"/>'],
 ['Owl','Two toes point forward and two point back.','My big eyes help me hunt in the dark. Whooo am I?',
  '<path d="m5 3 11 13L27 4M4 28l12-12 9 13" fill="none" stroke-width="4"/><circle cx="16" cy="16" r="4"/>',
  '<path fill="#bc8359" d="M4 13 2 4l10 4h8l10-4-2 9q4 17-12 17T4 13Z"/><circle cx="10" cy="18" r="6" fill="#fff7d6"/><circle cx="22" cy="18" r="6" fill="#fff7d6"/><path fill="#ffbd37" d="M13 23h6l-3 4Z"/>'],
 ['Bear','Five toes sit above a wide paw pad.','I have a big, round body and a very good nose for honey.',
  '<path d="M4 22Q15 9 28 22q5 9-12 7Q-1 31 4 22Z"/>'+[4,10,16,22,28].map((x,i)=>'<ellipse cx="'+x+'" cy="'+(6+3*Math.abs(2-i))+'" rx="2.4" ry="3.5"/>').join(''),
  '<g fill="#ae6a38"><circle cx="6" cy="9" r="5"/><circle cx="26" cy="9" r="5"/><ellipse cx="16" cy="18" rx="13" ry="12"/></g><ellipse cx="16" cy="24" rx="6" ry="5" fill="#f4cca0"/><path d="M14 22h4l-2 2Z"/>']
];
trackBook.forEach((a,i)=>{
 art['track'+i]='<g fill="#704629" stroke="#704629" stroke-width=".8">'+a[3]+'</g>';
 art['critter'+i]=a[4]+'<g fill="#432d23" stroke="none"><circle cx="10.5" cy="18" r="1.6"/><circle cx="21.5" cy="18" r="1.6"/></g>'
});
art.pawPrint=art.track3;
function trackJournal(){
 dialog('Field journal','tent','kit outing');
 note('Pine Hollow  ·  '+farm.tracks.seen.length+' of '+trackBook.length+' tracks identified');
 trackBook.forEach(([name,clue],i)=>{
  const known=farm.tracks.seen.includes(i),spotted=!!farm.sightings[i];
  const row=document.createElement('div');row.className='animalEntry'+(known?'':' undiscovered');
  row.innerHTML=icon('track'+i)+'<div><b>'+(known?name+(spotted?'  ·  Spotted ✓':''):'Unknown tracks')+'</b><small>'+(known?clue:'Watch the trail for these prints.')+'</small></div>'+(known?icon('critter'+i):'');
  content.append(row)
 });
 option('pawPrint','Wildlife journal','Sightings, habitats and field notes',wildJournal);
 option('tent','Back to camp','',()=>visitLandmark(1))
}
function startTracks(){
 if(farm.tracks.day===farm.day)return;
 const ids=trackBook.map((_,i)=>i),targets=ids.map(x=>(x+farm.day-1)%ids.length).slice(0,3);
 let step=0;
 function round(){
  const id=targets[step],a=trackBook[id];
  dialog('Pine Hollow','tent','kit outing');
  const banner=document.createElement('div');banner.className='pineScene';
  banner.innerHTML='<b>Track '+(step+1)+' / 3</b><i></i>'+[0,1,2].map(k=>'<div class="trailPrint p'+k+'">'+icon('track'+id)+'</div>').join('');
  content.append(banner);
  const clue=document.createElement('p');clue.className='fieldHint';clue.textContent=a[1];clue.setAttribute('aria-live','polite');content.append(clue);
  const grid=document.createElement('div');grid.className='guessGrid';content.append(grid);
  const choices=shuffledDeck([id,...shuffledDeck(ids.filter(k=>k!==id)).slice(0,2)]);
  for(const k of choices){
   const button=document.createElement('button');button.innerHTML=icon('critter'+k)+trackBook[k][0];grid.append(button);
   button.onclick=()=>{
    if(!button.isConnected||!panel.open||button.disabled||farm.tracks.day===farm.day)return;
    if(k!==id){button.disabled=true;clue.textContent='Try again! '+a[2];return}
    const fresh=!farm.tracks.seen.includes(k);
    if(fresh)farm.tracks.seen.push(k);
    step++;
    const last=step===targets.length;
    if(last){
     farm.tracks.day=farm.day;
     for(const key of ['berryWild','mushroom'])craft.bag[key]=owned(key)+2
    }
    saveFarm();
    dialog(last?'Trail complete!':'You found it!','pawPrint','kit outing');
    fieldBanner('critter'+id,a[0],fresh?'New journal stamp':'Tracks recognised');
    note(a[1]+' '+a[2]);
    if(!last)option('pawPrint','Next tracks','Keep exploring',round);
    else{
     note('You found 2 berries and 2 mushrooms on the trail. Look for fresh tracks tomorrow.');
     option('tent','Field journal',farm.tracks.seen.length+' of '+trackBook.length+' stamps',trackJournal);
     option('bag','Back to the trail','Your finds are in Materials',closePanel)
    }
   }
  }
 }
 round()
}
