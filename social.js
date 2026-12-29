'use strict';
// A visitor follows the bridge path both ways. Meetings take place outside visit hours.
townStops.myFarm=[-5.24,3.5,'Your farm',-pi/2];
const meetups=[
 {ids:[1,3],at:552,end:[610,612],x:24.16,z:1.6,where:'South bench',lines:[
  ['I saw a fish jump this high!','Higher than my picnic basket?','It nearly landed in it!','Good thing I packed a lid.'],
  ['Any crumbs for the ducks?','Just oats. They love those.','Even the shy little one?','She eats out of my hand now!']]},
 {ids:[0,2],at:631,end:[679,667],x:23.26,z:-8.51,where:'North garden',lines:[
  ['Clover dug up my carrots.','Did she leave you any?','Just the leafy bits.','Let’s plant a row for her.'],
  ['My sunflowers keep bowing.','Are their heads full of seeds?','Yes! Shall we save a few?','And leave some for the birds.']]},
 {ids:[4,1],at:1023,end:[1081,1070],x:26.84,z:-.69,where:'Market lane',lines:[
  ['I fixed your little boat.','Is that a new sail?','Cut it from my old apron!','First race is at sunset.'],
  ['Found this by the bridge.','Grandpa’s old fishing bell!','Hear that? Still rings.','He’ll be so happy!']]}
];
for(const [i,m] of meetups.entries())for(const k of [0,1])
 townStops['chat'+i+k]=[m.x+1.75*k,m.z,m.where,k?-pi/2:pi/2];

// Every evening Pip and Finn take turns hosting a porch picnic.
for(const host of [0,1]){
 const f=friendFarms[host];
 for(const guest of [0,1])townStops['picnic'+host+guest]=[f.x+(guest?1:-1),f.z+f.dir*3,f.name+' porch',guest?-pi/2:pi/2]
}
function planToday(){
 const known=villagers.map((_,i)=>i).filter(i=>farm.friends[i]);
 if(farm.visit?.day!==farm.day){
  const asked=farm.invitation;
  farm.visit={day:farm.day,id:asked?.day===farm.day&&known.includes(asked.id)?asked.id:null}
 }
 const v=farm.visit;
 if(v.id==null&&known.length&&farm.minutes<690)v.id=known[(farm.day-1)%known.length];
 const plans=dayPlans.map((base,id)=>{
  let route=base.slice();
  if(farm.day%2===0&&id===0)route.push([977,'patio','Sharing tea with Finn']);
  if(farm.day%2===0&&id===1)route.push([977,'cafe','Visiting Pip']);
  if(farm.day%2&&id===2)route.push([773,'patio','Eating lunch']);
  if(id===4)route.push([760,'market','Shopping for lunch']);
  for(const [i,m] of meetups.entries()){
   const k=m.ids.indexOf(id);
   if(k<0)continue;
   route=route.filter(([at])=>at<m.at-(id===2?2:0)||at>=m.end[k]);
   route.push([m.at,'chat'+i+k,'Talking with '+villagers[m.ids[1-k]].name]);
   if(id===3)route.push([612,'produce','Buying produce'])
  }
  if(v.id===id){
   const leave=Math.max(900,Math.ceil(v.job?.end||0));
   route=route.filter(([at,key])=>at<690||at>leave+(id>=2?83:54)||key.startsWith('chat'));
   route.push([690,'gate','Getting ready to visit'],[710,'myFarm','Visiting your fields'],[leave,'gate','Back from your farm']);
   if(id>=2&&!route.some(([at])=>at>leave&&at<=leave+83))route.push([Math.ceil(leave+55),shops[id-2].id,'Helping shoppers'])
  }
  if(id<2&&v.id!==id){
   route=route.filter(([at])=>at<720||at>=785);
   route.push([720,id?'cafe':'patio','Having lunch together'],[821,id?'lane':'market','Shopping for supper'])
  }
  if(id<2&&v.id!==id&&farm.day%2)route.push([964,id?'booth':'fair','Visiting the seasonal fair']);
  if(id<2){
   const host=farm.day%2;
   route=route.filter(([at])=>at<1090||at>=1185);
   route.push([1090,'picnic'+host+id,(host===id?'Hosting ':'Visiting ')+villagers[1-id].name+' for tea'],[1164,host?'lilies':'pots','Taking the cups back'])
  }
  return route.sort((a,b)=>a[0]-b[0])
 });
 compilePlans(plans)
}
planToday();
function townChat(id){
 const r=routine(id);
 if(!r.key.startsWith('chat')||r.walking)return null;
 const i=Number(r.key[4]),m=meetups[i],other=routine(m.ids[1-Number(r.key[5])]);
 if(other.walking||!other.key.startsWith('chat'+i))return null;
 const lines=m.lines[(farm.day+i-1)%m.lines.length],n=Math.floor((farm.minutes-Math.max(r.arrive,other.arrive))/9)%lines.length;
 return {m,lines,n,speaker:m.ids[n%2]}
}
const speech=document.createElement('button');
speech.onclick=()=>visitNeighbour(speech.person);
speech.className='squareChat';speech.hidden=true;$('#markers').append(speech);
function showTownChat(){
 speech.hidden=true;
 if(chapter()<9)return;
 if(!speech.isConnected)$('#markers').append(speech);
 if(room||doorMotion||pos.x<15)return;
 for(const m of meetups){
  if(farm.minutes<m.at||farm.minutes>=Math.min(...m.end))continue;
  const chat=townChat(m.ids[0]);if(!chat)continue;
  const {s}=exterior.people[chat.speaker],a=project(s.x,2.15,s.z);
  a.y-=72;
  if(!a.visible||a.y<115||a.y>innerHeight*.74||dist(pos,s)>10||pinObscured(s))continue;
  const x=clamp(a.x,111,innerWidth-111);
  speech.style.transform='translate('+Math.round(x)+'px,'+Math.round(a.y)+'px) translate(-50%,-100%)';
  speech.style.setProperty('--tail',clamp(a.x-x,-88,88)+'px');
  if(speech.textContent!==chat.lines[chat.n])speech.textContent=chat.lines[chat.n];
  speech.person=chat.speaker;speech.hidden=false;return
 }
}
function listenIn(id,chat){
 dialog(chat.m.where,'talk','kit friends');
 chat.lines.forEach((line,i)=>{
  const other=chat.m.ids[i%2],b=document.createElement('div');
  b.className='heardLine';b.innerHTML=icon(portraitKey(other))+'<span><b>'+who(other)+'</b>'+line+'</span>';content.append(b)
 });
 option('talk','Back to '+who(id),'',()=>conversation(id))
}
function visitingCard(){
 const v=farm.visit;
 if(v.id==null)return note(farm.minutes<690?'Meet a neighbour before 11:30 am for a visit today.':'Invite someone from their profile for tomorrow.');
 const r=routine(v.id),here=r.key==='myFarm'&&(!r.walking||r.job);
 const title=here?who(v.id)+' is at your fields':who(v.id)+(farm.minutes<710?' will visit today':r.key==='myFarm'?' is on the way':' visited today');
 const sub=here?v.job?jobStatus(v.job):farm.friends[v.id].hearts>=2?'Ask for help before 3 pm':'Chat by the fields':farm.minutes<900?'By the fields around 12:40 pm':'Invite a friend for tomorrow';
 option(portraitKey(v.id),title,sub,()=>here?visitNeighbour(v.id):friendProfile(v.id)).classList.add('palReady')
}
function inviteLink(id){
 const asked=farm.invitation,booked=asked?.day===farm.day+1,selected=booked&&asked.id===id;
 option('home',selected?'Invited for tomorrow':'Invite for tomorrow',selected?'Tap to cancel  ·  By the fields around 12:40 pm':booked?'Replaces your invite to '+who(asked.id):'One visitor each day  ·  Help starts at 2 hearts',()=>{
  farm.invitation=selected?null:{id,day:farm.day+1};saveFarm();friendProfile(id)
 });
 note('2 ♥ Water crops or bring supplies  ·  3 ♥ Feed animals  ·  4 ♥ Pick crops  ·  5 ♥ Help with more beds')
}
function visitingNow(id){
 const r=routine(id);
 return !room&&farm.visit.id===id&&r.key==='myFarm'&&!r.walking
}
function visitorActions(id){
 const chat=townChat(id);
 if(chat)option('talk','Listen in','Hear both sides of the conversation',()=>listenIn(id,chat));
 if(!visitingNow(id))return;
 const job=farm.visit.job;
 if(job)return note(jobStatus(job));
 if(farm.friends[id].hearts<2)return note('“I love visiting! At two hearts I can help with a chore.”');
 option('heart','Ask for help','Choose one chore for today',()=>helpMenu(id)).classList.add('palReady')
}
const visitJobs={water:['can','Water crops'],feed:['barn','Feed the animals'],pick:['basket','Pick ripe crops'],bring:['bag','Bring supplies']};
const supplyFor=['flower','berryWild','mushroom','berryWild','wood'];
function visitChoices(id){
 const h=Math.floor(farm.friends[id].hearts),choices=[];
 const beds=(test,n)=>farm.beds.map((b,i)=>test(b)?i:-1).filter(i=>i>=0).slice(0,n);
 const thirsty=beds(dry,h===5?6:h),ripe=beds(ready,h===5?6:3);
 const count=n=>n+' bed'+(n===1?'':'s');
 if(h>=2)choices.push(['water',thirsty,thirsty.length?count(thirsty.length)+'  ·  I brought my own can':'No dry crops']);
 if(h>=3)choices.push(['feed',farm.feed===farm.day?[]:[0],farm.feed===farm.day?'Already fed':estate.d.milkhouse?'The parlour collects milk once troughs are full':'You still get to milk, gather eggs and shear']);
 if(h>=4)choices.push(['pick',ripe,ripe.length?count(ripe.length)+' into your bag  ·  Saves meal bonuses':'Nothing ripe yet']);
 if(h>=2)choices.push(['bring',[0],'+'+(h===5?3:2)+' '+resources[supplyFor[id]][0].toLowerCase()+' for your bag']);
 return choices
}
function helpMenu(id){
 friendshipPanel(id,'A helping hand');
 note('“I have time for one job. What do you need?”');
 for(const [kind,beds,label] of visitChoices(id)){
  const [key,name]=visitJobs[kind];
  option(kind==='bring'?supplyFor[id]:key,name,label,()=>startVisitorJob(id,kind),!beds.length)
 }
 const hearts=Math.floor(farm.friends[id].hearts);
 if(hearts<5)note(['','','3 ♥ Feed animals','4 ♥ Pick crops','5 ♥ Up to six beds or extra supplies'][hearts]);
 option('talk','Back to '+who(id),'',()=>conversation(id))
}
// Persist the route and each completed stop. Reopening a save cannot repeat a pickup.
function startVisitorJob(id,kind){
 if(!visitingNow(id)||farm.visit.job)return;
 const targets=visitChoices(id).find(c=>c[0]===kind)?.[1];if(!targets?.length)return;
 const [x,z]=townStops.myFarm,steps=[];
 let from={x,z},t=farm.minutes;
 function step(x,z,face,index,wait){
  const arrive=t+Math.hypot(x-from.x,z-from.z)*1.42;
  steps.push({x,z,face,index,seed:index!=null?farm.beds[index]?.id:null,from,start:t,arrive,end:arrive+wait});
  from={x,z};t=arrive+wait
 }
 if(kind==='bring')step(x,z,pi/2,null,4);
 else if(kind==='feed'){
  const barn={x:doors.barn.x,z:doors.barn.z+.41};
  const path=walkingLeg(from,barn,.25,true,valleyWalkable);
  for(const [i,p] of path.entries())step(p.x,p.z,pi,null,i===path.length-1?5:0);
  for(const p of path.slice(0,-1).reverse())step(p.x,p.z,0,null,0)
 }
 else{
  const todo=targets.slice();
  while(todo.length){
   todo.sort((a,b)=>dist(from,plots[a])-dist(from,plots[b]));
   const i=todo.shift();
   step(plots[i].x+.67,plots[i].z,-pi/2,i,3.6)
  }
 }
 step(x,z,-pi/2,null,0);
 // Speed up a late trip just enough to get back for the evening meeting.
 if(t>950){
  const start=farm.minutes,scale=(950-start)/(t-start);
  for(const s of steps)for(const k of ['start','arrive','end'])s[k]=start+(s[k]-start)*scale;
  t=950
 }
 farm.visit.job={kind,steps,end:t,done:0,amount:0,bundle:farm.friends[id].hearts===5?3:2};
 planToday();closePanel();saveFarm();tell(who(id)+'  ·  '+visitJobs[kind][1],visitJobs[kind][0])
}
function helperPose(stop,minutes){
 const j=farm.visit.job,s=j?.steps.find(s=>minutes>=s.start&&minutes<s.end);
 if(!s)return stop;
 const walking=minutes<s.arrive,p=walking?(minutes-s.start)/(s.arrive-s.start):1;
 const bend=walking?0:Math.sin(pi*(minutes-s.arrive)/(s.end-s.arrive)),can=j.kind==='water';
 return {...stop,job:true,activity:visitJobs[j.kind][1],walking,speed:walking?3*dist(s,s.from)/(s.arrive-s.start):0,
  x:mix(s.from.x,s.x,p),z:mix(s.from.z,s.z,p),face:walking?Math.atan2(s.x-s.from.x,s.z-s.from.z):s.face,
  pose:{hold:can?1:0,pour:can?bend:0,fill:1,kneel:can?.3*bend:bend,pick:can?0:bend,reach:0}}
}
function jobStatus(j){
 return visitJobs[j.kind][1]+'  ·  '+(j.finished?(j.amount?'Done today ✓'+(j.kind==='feed'?'':'  ×'+j.amount):'Already taken care of'):'Helping now')
}
function tickVisit(sleep=false){
 const v=farm.visit,j=v.job,id=v.id;
 if(id==null)return;
 if(!v.arrived&&routine(id).key==='myFarm'&&!routine(id).walking){
  v.arrived=true;
  tell(who(id)+' is by your fields!'+(farm.friends[id].hearts>=2?' Ask for help.':''),'heart')
 }
 if(!j||j.finished)return;
 const time=sleep?Infinity:farm.minutes;
 while(j.done<j.steps.length-1){
  const s=j.steps[j.done];if(time<(s.arrive+s.end)/2)break;
  const i=s.index,b=farm.beds[i];let amount=0;
  if(j.kind==='bring'){
   const k=supplyFor[id];amount=j.bundle;craft.bag[k]=owned(k)+amount
  }else if(j.kind==='feed'){
   if(s.end>s.arrive&&farm.feed!==farm.day){farm.feed=farm.day;amount=1;estate.milk()}
  }else if(b&&b.id===s.seed){
   if(j.kind==='water'&&dry(b)){b.wet=true;amount=1}
   if(j.kind==='pick'&&ready(b))amount=husbandry.collect(i,false).amount;
   if(amount)drawBed(i)
  }
  if(amount&&!room&&!sleep)celebrate(s,1.55,j.kind==='water'?'drop':j.kind==='bring'?supplyFor[id]:visitJobs[j.kind][0]);
  j.amount+=amount;j.done++;
  if(j.done===j.steps.length-1){
   j.finished=true;
   if(!sleep)tell(who(id)+'  ·  '+jobStatus(j),visitJobs[j.kind][0])
  }
  saveFarm()
 }
}
