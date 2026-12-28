'use strict';
art.star='<path fill="#ffcd38" d="m16 2 4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z"/><path stroke="white" d="m12 15 3-1"/>';
const birthdays=[4,11,18,23,26],festivals=['Blossom Fair','Sunshine Picnic','Harvest Fair','Lantern Night'];
const fairDay=()=>farm.day%7===0;
const birthday=id=>(farm.day-1)%28+1===birthdays[id];
const birthdayName=id=>dateOf(birthdays[id]);
const fairName=()=>festivals[seasonIndex()];
let festivalDecor;
function fairGround(){
 festivalDecor=group(scene,townX,0,townZ);
 for(let k of [-1,1])for(let j=0;j<4;j++){
  const g=group(festivalDecor,k*3.3,0,(j-1.5)*2.18);
  rod(g,ink,[0,2.79,0],[0,3.35,0],.024);
  if(j<3)rod(g,ink,[0,3.35,0],[0,3.35,2.18],.033);
  if(j===0||j===3)rod(g,honey,[0,0,0],[0,3.35,0],.052);
  tube(g,j%2?0xef5242:0xffbd28,0,2.52,0,.297,.297,.492,10);
  for(let y of [2.239,2.787])tube(g,timber,0,y,0,.233,.231,.079);
  tube(g,cream,0,2.539,0,.302,.302,.083)
 }
 for(let j=0;j<14;j++){
  const a=tau*j/14;
  const bunch=group(festivalDecor,Math.sin(a)*1.467,.66,Math.cos(a)*1.467);bunch.rotation.y=a;
  daisy(bunch,0,0,0,.186,j%2?0xff7254:0xffeb6f)
 }
 bake(festivalDecor,false);
 spot('festival',townX-2.24,townZ,1.77,2.054);decorateSquare()
}
function decorateSquare(){festivalDecor.visible=fairDay()}
function villageNews(){
 const i=birthdays.findIndex((n,i)=>birthday(i));
 const fair=fairDay()?fairName()+' today!':fairName()+' on '+seasons[seasonIndex()]+' 7';
 note(fair+(i>=0?'  ·  '+who(i)+' has a birthday!':''));
 option('star','Village calendar','Friends, requests and events',villagePanel)
}
function villagePanel(){
 dialog('Village calendar','star');
 if(chapter()<9)simpleUI.returnTo(()=>adventures.show('friends'));
 note(dateOf(farm.day)+'  ·  Visit on a birthday for an extra heart.');
 if(farm.ribbons){
  const shelf=document.createElement('div');shelf.className='townRibbonShelf';content.append(shelf);
  for(let k=0;k<4;k++){
   const tile=document.createElement('span'),name=festivals[k],won=!!farm.ribbons[name];
   tile.innerHTML=icon(['flower','sun','apple','star'][k])+(won?'✓ ':'')+name;
   if(won)tile.className='ribbonWon';
   shelf.append(tile)
  }
 }
 if(fairDay())option('star',fairName(),'Walk to the fountain and play',()=>goTo('festival'));
 else note(fairName()+' in '+(7-farm.day%7)+' days at the fountain.');
 if(openBeds())option('star','Village fair','Photos, food and the riding school',()=>ownWorld.go('fairlife'));
 fairFun.link();
 villagers.forEach((v,i)=>{
  const f=farm.friends[i];
  const loc=routine(i).label;
  const task=chapter()>=5&&f&&f.requestWeek!==Math.floor((farm.day-1)/7)?'  ·  Wants '+requestItem(i).name.toLowerCase():'';
  option(portraitKey(i),(f?who(i):'Meet '+v.name)+(f?'  ·  '+(f.hearts||1)+'/5 ♥':''),
    loc+'  ·  Birthday '+(birthday(i)?'today!':birthdayName(i))+task,()=>visitNeighbour(i))
 })
}
function greet(id){
 const f=farm.friends[id];
 f.hearts??=1;
 if(birthday(id)&&f.birthday!==farm.day){
  const day=f.birthday,hearts=f.hearts,crop=seasonCrop();
  f.birthday=farm.day;f.hearts=Math.min(5,hearts+1);
  farm.stock[crop]+=2;saveFarm();
  if(canSave)return true;
  farm.stock[crop]-=2;f.hearts=hearts;
  if(day==null)delete f.birthday;else f.birthday=day;
 }
 return false
}
function requestItem(id){
 const k=(id+Math.floor((farm.day-1)/7))%5;
 if(k<2){
  const name=k?'Milk':'Egg';
  return {name,icon:k?'milk':'egg',price:k?14:4,has:()=>foodCount(name)>0,take:()=>changeFood(name,-1)}
 }
 const i=k===4?seasonCrop():k-2;
 return {...seeds[i],has:()=>soilCare.count(i)>0,take:()=>soilCare.use(i)}
}
function weeklyRequest(id){
 const f=farm.friends[id],v=villagers[id],week=Math.floor((farm.day-1)/7);
 if(!f||f.requestWeek===week)return;
 const item=requestItem(id),coins=item.price+9;
 const reason=['For a picnic','For the walking club','For the garden club','For a village supper','For the workshop'][id];
 const detail=reason+' · '+coins+' coins'+(f.hearts<5?' + 1 heart':'');
 estate.pay(item.icon,v.name+' needs 1 '+item.name.toLowerCase(),0,detail,()=>{
  if(!item.has()||f.requestWeek===week)return;
  f.requestWeek=week;f.hearts=Math.min(5,(f.hearts||1)+1);item.take();farm.coins+=coins
 },msg=>{
  if(!canSave||f.requestWeek!==week)return conversation(id,msg);
  dialog(v.name,'heart');note('Just what I needed! You earned '+coins+' coins. Friendship · '+f.hearts+'/5 hearts.');
  option('heart','See you soon','New request next season',closePanel)
 },item.has()?'':detail+' · Bring one in your bag')
}
function festivalPanel(){
 dialog(fairName(),'star');
 simpleUI.returnTo(villagePanel);
 if(!fairDay()){note('Come back on the seventh day of the season.');return}
 fairFun.link();
 if(farm.fair===farm.day){
  note('You won the '+fairName()+' ribbon! Come back next season.');
  option('star','Village calendar','View your ribbons',villagePanel);return
 }
 const day=farm.day;
 note('Remember the four lanterns. Light them in order to win 25 coins and a ribbon.');
 const game=document.createElement('section');game.className='lanterns';content.append(game);
 const palette=['Coral','Gold','Blue','Green'],pictures=['heart','sun','drop','sprout'],controls=[];
 const seq=[seasonIndex(),(day+2)%4,(seasonIndex()+2)%4,(seasonIndex()+1)%4];
 const line=document.createElement('p');line.setAttribute('role','status');game.append(line);
 const pattern=document.createElement('div');pattern.className='lanternOrder';game.append(pattern);
 for(const i of seq){
  const bulb=document.createElement('span');bulb.innerHTML=icon(pictures[i])+palette[i];pattern.append(bulb)
 }
 let n=0,playing=false;
 function preview(text){
  playing=false;n=0;
  line.textContent=text+' '+seq.map(k=>palette[k]).join(' · ');
  pattern.hidden=false;start.hidden=false;hint.hidden=true;
  controls.forEach(b=>b.disabled=true)
 }
 function light(i){
  if(!playing||!panel.open||!game.isConnected||farm.day!==day||farm.fair===day)return;
  if(i!==seq[n])return preview('Try again!');
  line.textContent=++n+' of 4 lit!';
  if(n<4)return;
  const previous=farm.fair,name=fairName(),had=farm.ribbons?.[name];
  farm.fair=day;(farm.ribbons??={})[name]=true;farm.coins+=25;
  saveFarm();
  if(!canSave){
   farm.coins-=25;
   if(previous==null)delete farm.fair;else farm.fair=previous;
   if(had==null)delete farm.ribbons[name];else farm.ribbons[name]=had;
   return preview('Prize not saved. Check your storage, then try again.')
  }
  dialog('Festival winner!','star');note(name+' ribbon · +25 coins. You have '+festivals.filter(k=>farm.ribbons[k]).length+' of 4 seasonal ribbons.');
  option('star','Village calendar','See your ribbons',villagePanel);
  option('town','Back to the square','',closePanel)
 }
 palette.forEach((colour,i)=>{
  const b=document.createElement('button');b.className='lantern';b.innerHTML=icon(pictures[i])+colour;
  b.style.background=['#ff9983','#ffd765','#8ddaf7','#a6e678'][i];game.append(b);controls.push(b);
  b.onclick=()=>light(i)
 });
 const start=option('star','I’m ready!','Hide the pattern and start',()=>{
  playing=true;n=0;pattern.hidden=true;start.hidden=true;hint.hidden=false;
  line.textContent='Light the first lantern';controls.forEach(b=>b.disabled=false);
  controls[0].focus({preventScroll:true})
 });
 const hint=option('star','Show me again','Look at the pattern and try from the start',()=>preview('Remember this order.'));
 preview('Read from left to right.')
}
