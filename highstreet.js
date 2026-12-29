'use strict';
// The line is transient. Stock, receipts and conversations belong to the save.
// Borrow the neighbours' actual rigs so nobody is in two places at once.
const highStreet=(()=>{
 let day=-1,line=[],leaving=[],stall;
 const open=()=>day===farm.day&&line.length>0;
 const nearby=()=>stall&&!room&&dist(pos,stall)<3.7;
 const {shop,shelf,sold,price,produceList,transfer}=homemade;
 function memory(id){
  const d=life.read(),m=d.news?.[id],p=d.purchases?.[id],r=routine(id);
  if(!r.walking&&r.key.startsWith('picnic'))return id===farm.day%2?'I put the kettle on for '+who(1-id)+'. Want a cup?':'I brought honey for '+who(1-id)+'’s tea. The bees made extra!';
  if(p&&p.day>=farm.day-1&&(!m||m.day<p.day))return 'I told my friends about the '+p.name.toLowerCase()+' I bought at your shop. Save me some next time!';
  if(m&&m.day>=farm.day-3&&m.day<farm.day)return m.reply
 }
 function news(id){
  if(life.read().news?.[id]?.day===farm.day)return;
  option('talk','Share farm news','Tell '+who(id)+' a story',()=>stories(id))
 }
 function stories(id,error=''){
  valleyBook.page('My news','talk',()=>conversation(id),error);
  note('“What’s happening on your farm?”');
  const idea=['I’ll bring wildflowers.','Let’s go fishing afterwards!','I saved you a spot in my seed book.','I’ll pack a picnic.','I can bring my tool box.'][id];
  function say(icon,topic,answer,reply){
   option(icon,topic,'Share with '+who(id),()=>life.change(d=>{
    if(d.news?.[id]?.day===farm.day||!farm.friends[id])return false;
    (d.news??={})[id]={day:farm.day,reply};
    const f=farm.friends[id];f.hearts=Math.min(5,f.hearts+.5)
   },()=>conversation(id,answer+' '+idea),msg=>stories(id,msg)))
  }
  const i=farm.goods.findIndex((n,j)=>n>0&&seeds[j]),b=farm.beds.find(b=>b?.id!=null);
  if(i>=0){
   const n=seeds[i].name.toLowerCase();
   say(seeds[i].icon,'I picked '+n+'!','You did it! Let’s taste it together.','Did you save any of that '+n+' you picked? I found a new recipe.')
  }
  if(b&&seeds[b.id]){
   const n=seeds[b.id].name.toLowerCase();
   say(seeds[b.id].icon,'My '+n+' is growing!',b.wet?'You gave it a drink already!':'Remember to check the soil.','How is that '+n+' growing? I was thinking about it this morning.')
  }
  if(farm.barnTier)say('cow','Come see the barn!','How about a visit to your animals?','You told me about your barn. Did the animals sleep well?');
  if(shelf().length)say('basket','I stocked my shop!','I love a market day!','How did your shop do? I remember you filling the shelves.');
  say('home','Let’s have a farm picnic!','It’s a date!','I remembered our picnic idea! What shall we put in the basket?')
 }
 function reset(){line=[];leaving=[];temporaryStop=null;day=-1}
 function start(){
  if(!nearby())return ownWorld.go('dairy');
  if(!shelf().length||sold()>=3)return shop();
  reset();closePanel();day=farm.day;
  autoYaw=-.63;pitch=.47;zoom=7.3;
  const ids=villagers.map((_,i)=>(i+day+sold())%villagers.length).filter(i=>i!==farm.visit?.id);
  for(const id of ids.slice(0,3-sold())){
   // Enter from the lane, out of view of the till, with a little space between families.
   const n=line.length,r=routine(id);
   const entry=!r.inside&&!r.home&&dist(r,stall)<8?r:{x:26.05+n*.54,z:-10.65+n*.63};
   line.push({id,x:entry.x,z:entry.z,delay:n*.75,face:0,key:'stall',label:'Farm shop',activity:'Coming to shop',walking:true,speed:2.65})
  }
  temporaryStop=id=>line.find(c=>c.id===id)||leaving.find(c=>c.id===id);
  tell(who(line[0].id)+' is coming down the lane!','basket')
 }
 function walkTo(c,p){
  c.path=walkingLeg(c,p,.21,true,valleyWalkable);c.walking=!!c.path.length;c.pose=null;
  c.activity=c.out?'Heading to the square':'Walking to the shelf'
 }
 function tick(dt){
  if(day<0)return;
  if(day!==farm.day||room||dist(pos,stall)>14||farm.minutes>=1300)return reset();
  for(const c of [...line,...leaving]){
   if((c.delay-=dt)>0)continue;
   const n=line.indexOf(c);
   if(c.place!==n){
    c.place=n;c.wait=0;
    walkTo(c,c.out?{x:26,z:-9.35}:{x:stall.x+.46+.88*n,z:stall.z+.84+n*.67})
   }
   if(c.walking){
    const p=c.path[0],d=dist(c,p),t=Math.min(1,c.speed*dt/(d||1));
    c.face=Math.atan2(p.x-c.x,p.z-c.z);
    c.x=mix(c.x,p.x,t);c.z=mix(c.z,p.z,t);
    if(d<=c.speed*dt)c.path.shift();
    if(!c.path.length)c.walking=false;
    continue
   }
   if(c.out){leaving=leaving.filter(x=>x!==c);if(!leaving.length&&!line.length)reset();continue}
   c.face=Math.atan2(stall.x-c.x,stall.z-c.z);
   c.wait+=dt;
   c.pose={reach:.32+.26*Math.sin(clock*3+c.id),kneel:n?0:.16};
   c.activity=n?'Waiting in line':c.wait<1.6?'Choosing a treat':'Ready to pay';
   if(n===0&&c.wait>=1.6&&!c.ready){c.ready=true;tell(who(c.id)+' is ready. Tap them to sell!','coin')}
  }
 }
 function readyHere(s){
  if(!open()||!line[0].ready||!nearby())return null;
  return s===stall||s?.kind==='friend'&&s.index===line[0].id?line[0]:null
 }
 function link(){
  stall=exterior.places.find(s=>s.id==='dairy');
  if(!open()&&(!shelf().length||sold()>=3))return;
  if(farm.minutes>=1280&&!open())return note('The neighbours are heading home. Open again tomorrow.');
  const c=line[0];
  if(!open())return option('basket',nearby()?'Open for shoppers':'Walk to my shop','Meet customers at your counter',start);
  option('talk',who(c.id)+' · '+c.activity,line.length+' in line',()=>customer(c.id));
  option('exit','Close the stall','Keep unsold goods on the shelf',()=>{reset();shop()})
 }
 function customer(id){
  if(!open()||!line.some(c=>c.id===id))return false;
  const c=line[0],before=sold();
  if(!nearby()||id!==c.id||!c.ready){
   closePanel();tell(!nearby()?'Meet me at the farm shop.':who(c.id)+' is first · '+c.activity,'basket');return true
  }
  valleyBook.page('Serve '+who(id),'basket',shop);
  if(!shelf().length){note('I’d love to see some more treats!');option('shelf','Stock shelf','Pick something to sell',shop);return true}
  const first=shelf()[(id+farm.day)%shelf().length];
  const [pick]=produceList()[first.i];
  note('“That '+pick.toLowerCase()+' looks good! What would you pick for me?”');
  for(const [j,item] of shelf().entries()){
   const [name,ic,,,base]=produceList()[item.i],budget=base+(farm.day+item.i+id)%6;
   const affordable=item.p<=budget;
   option(ic,(affordable?'Sell ':'Reprice ')+name+' · '+item.p+' coins','I have '+budget+' coins'+(affordable?'':' · A little less?'),()=>{
    if(!affordable)return price(item.i,j);
    life.change(()=>open()&&line[0]===c&&transfer(j,item,before,id),()=>{
     line.shift();c.out=true;leaving.push(c);
     if(!shelf().length){for(const next of line){next.out=true;leaving.push(next)}line=[]}
     closePanel();tell('Thank you! +'+item.p+' coins'+(!line.length?' · Stall closed':''),'coin')
    },shop)
   })
  }
  option('shelf','My shelves','Stock up or change prices',()=>shop());
  return true
 }
 function display(g){
  const rack=group(g,0,0,-.72);rack.scale.setScalar(.67);
  townLife.awning(rack,true);
  for(let j=0;j<3;j++){
   const boxX=(j-1)*1.06,item=shelf()[j];
   box(rack,0xce7d39,boxX,1.165,.12,.98,.13,.82);
   for(const s of [-1,1])box(rack,0xe9a052,boxX,1.273,.12+s*.38,.98,.18,.09);
   if(!item)continue;
   const [name,ic,obj,key]=produceList()[item.i];
   if(obj===farm.goods){
    const bundle=group(rack,boxX,1.22,.14);
    crop(bundle,key,seeds[key].days);bundle.scale.setScalar(.69)
   }else{
    tube(rack,name==='Bread'?0xd99240:name==='Jam'?0xb53252:0xffcb4c,boxX,1.439,.13,.316,.32,.445);
    if(name==='Jam')tube(rack,0xfff1ca,boxX,1.69,.13,.33,.33,.08)
   }
  }
 }
 return {display,link,tick,open,customer,memory,news,reset,readyHere}
})();
