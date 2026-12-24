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
 note(dateOf(farm.day)+'  ·  Visit on a birthday for an extra heart.');
 if(farm.ribbons)note('Ribbons  ·  '+Object.keys(farm.ribbons).join('  ·  '));
 if(fairDay())option('star',fairName(),'Walk to the fountain and play',()=>goTo('festival'));
 else note(fairName()+' in '+(7-farm.day%7)+' days at the fountain.');
 villagers.forEach((v,i)=>{
  const f=farm.friends[i];
  const loc=i<2?'Square':shops[i-2].title;
  const task=f&&f.requestWeek!==Math.floor((farm.day-1)/7)?'  ·  Wants '+requestItem(i).name.toLowerCase():'';
  option(i<2?'talk':shops[i-2].icon,who(i)+(f?'  ·  '+(f.hearts||1)+'/5 ♥':''),
    loc+(f?'  ·  Birthday '+(birthday(i)?'today!':birthdayName(i)):'')+task,()=>goTo(i<2?i:shops[i-2].id))
 })
}
function greet(id){
 const f=farm.friends[id];
 f.hearts??=1;
 if(birthday(id)&&f.birthday!==farm.day){
  f.birthday=farm.day;f.hearts=Math.min(5,f.hearts+1);
  farm.stock[seasonCrop()]+=2;
  saveFarm();return true
 }
 return false
}
function requestItem(id){
 const k=(id+Math.floor((farm.day-1)/7))%5;
 if(k<2){
  const p=farm.pals[k?'cow':'hen'];
  return {name:k?'Milk':'Egg',icon:k?'milk':'egg',price:k?14:4,has:()=>p.count>0,take:()=>p.count--}
 }
 const i=k===4?seasonCrop():k-2;
 return {...seeds[i],has:()=>farm.goods[i]>0,take:()=>farm.goods[i]--}
}
function weeklyRequest(id){
 const f=farm.friends[id],v=villagers[id],week=Math.floor((farm.day-1)/7);
 if(!f||f.requestWeek===week)return;
 const item=requestItem(id),coins=item.price+9;
 option(item.icon,v.name+' needs 1 '+item.name.toLowerCase(),['For a picnic','For the walking club','For the garden club','For a village supper','For the workshop'][id]+'  ·  '+coins+' coins + 1 heart',()=>{
  if(!item.has()||f.requestWeek===week)return;
  f.requestWeek=week;f.hearts=Math.min(5,(f.hearts||1)+1);item.take();farm.coins+=coins;saveFarm();
  dialog(v.name,'heart');note('Just what I needed! You earned '+coins+' coins. Friendship  ·  '+f.hearts+'/5 hearts.');
  option('heart','See you soon','New request next season',closePanel)
 },!item.has())
}
function festivalPanel(){
 dialog(fairName(),'star');
 if(!fairDay()){note('Come back on the seventh day of the season.');return}
 if(farm.fair===farm.day){note('You won the '+fairName()+' ribbon! Come back next season.');return}
 note('Remember the four lantern colours. Light them in the same order to win 25 coins and a ribbon.');
 const game=document.createElement('section');game.className='lanterns';content.append(game);
 const palette=['Coral','Gold','Blue','Green'],controls=[];
 const seq=[seasonIndex(),(farm.day+2)%4,(seasonIndex()+2)%4,(seasonIndex()+1)%4];
 const line=document.createElement('p');line.setAttribute('role','status');game.append(line);
 function preview(){
  line.textContent=seq.map(k=>palette[k]).join('  ·  ');
  controls.forEach((btn,i)=>btn.disabled=true);
  start.hidden=false
 }
 let n=0;
 palette.forEach((colour,i)=>{
  const b=document.createElement('button');b.className='lantern';b.textContent=colour;
  b.style.background=['#ff9983','#ffd765','#8ddaf7','#a6e678'][i];game.append(b);controls.push(b);
  b.onclick=()=>{
   if(!game.isConnected||farm.fair===farm.day)return;
   if(i!==seq[n]){preview();line.textContent='Try again! '+line.textContent;return}
   line.textContent=++n+' of 4 lit!';
   if(n===4){
    farm.fair=farm.day;(farm.ribbons??={})[fairName()]=true;farm.coins+=25;saveFarm();
    dialog('Festival winner!','star');note(fairName()+' ribbon  ·  +25 coins. You have '+Object.keys(farm.ribbons).length+' of 4 seasonal ribbons.');
    option('town','Back to the square','',closePanel)
   }
  }
 });
 const start=option('star','I’m ready!','Hide the pattern and start',()=>{
  n=0;start.hidden=true;line.textContent='Light the first lantern';controls.forEach(b=>b.disabled=false)
 });
 preview()
}
