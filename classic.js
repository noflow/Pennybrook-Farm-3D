'use strict';
// Mirror Lake & Sunny Barn. Adapted from Pennybrook Farm's original SVG scenes and controls.
// Only one clock runs at a time. The 3D scene stays paused behind the active dialog.
const classic=(()=>{
 // The lesson has its own clock and line, never a cast on the farm.
 let lesson=null;
 const ART=valleyArt,save=()=>{if(!lesson)saveFarm()};
 const tapReeling=()=>!!play.prefs.tapReel,tapMilk=()=>!!play.prefs.tapMilk,tapWool=()=>!!play.prefs.tapWool;
 const LAKE=[1550,872,'mirror-lake.jpg'],BARNSTAGE='sunny-barn.jpg';
 const F=Math.floor,M=Math.min,X=Math.max;
 const N=x=>Math.round(x*100)/100;
 const attr=(id)=>'xlink:href="#tex-'+id+'"';
function tile(name,x,y,w,h,more=''){
 return '<use '+attr(name)+' transform="translate('+N(x)+' '+N(y)+') scale('+N(w)+' '+N(h)+')" '+more+'/>'
}
function art(name,x,b,w,h=w,more=''){
 const [aw,ah]=ART[name],k=M(w/aw,h/ah);
 return tile(name,x-aw*k/2,b-ah*k,aw*k,ah*k,more)
}
const group=(x,y,p,rest='')=>'<g transform="translate('+N(x)+' '+N(y)+')" '+rest+'>'+p+'</g>';
const ellipse=(x,y,w,h,col,o=1)=>'<ellipse cx="'+N(x)+'" cy="'+N(y)+'" rx="'+N(w)+'" ry="'+N(h)+'" fill="'+col+'" opacity="'+N(o)+'"/>';
const rect=(x,y,w,h,r,fill,more='')=>'<rect x="'+N(x)+'" y="'+N(y)+'" width="'+N(w)+'" height="'+N(h)+'" rx="'+N(r)+'" fill="'+fill+'" '+more+'/>';
const path=(d,fill,more='')=>'<path d="'+d+'" fill="'+fill+'" '+more+'/>';
const gradient=(name,list,radial=false)=>{
 let tag=radial?'radialGradient':'linearGradient';
 return '<'+tag+' id="'+name+'" '+(radial?'':'x1="0" x2="0" y1="0" y2="1"')+'>'+list.map(([offset,color,o=1])=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+o+'"/>').join('')+'</'+tag+'>'
}
 const animals={hen:{item:'egg'},cow:{item:'milk'},sheep:{item:'wool'}};
 const goods={egg:{name:'Egg'},milk:{name:'Milk'},wool:{name:'Wool'}};
 const lakeSpots=['Lily Cove','Deep Water','The Reeds','Coral Reef','Open Sea','The Trench','Kelp Banks','Blue Shelf','Midnight Rift'];
 const S={
  get rod(){return farm.rod},get day(){return farm.day},get minute(){return farm.minutes},
  get fish(){return lesson?lesson.line:farm.line},set fish(v){if(lesson)lesson.line=v;else farm.line=v},
  get slow(){return play.mode()===0||farm.gentle},get calm(){return quietMotion.matches},
  get found(){return Object.fromEntries(speciesIds.map(id=>[id,farm.catches[goods[id].name]]))},
  get elapsed(){return lesson?lesson.time:farm.fishTime||0},
  get starDue(){return farm.starDue},set starDue(v){farm.starDue=v},
  legendYears:farm.legendYears??={},fishBest:farm.fishBest??={}
 };
 farm.skillXP??=0;farm.barnBest??={};
 const sky=(day=farm.day)=>['sun','rain','storm','snow'][forecast(day)];
 const daylight=()=>clamp((1200-farm.minutes)/142,0,1);
 const snowed=()=>forecast(farm.day)===3;
 const dateInfo=(day=farm.day)=>({index:seasonIndex(day),year:1+F((day-1)/28),rise:420,set:1080,name:dateOf(day)});
 const weatherNames={sun:'Sunny',rain:'Rain',storm:'Storm',snow:'Snow'};
 const timeString=()=>formatTime();
 const totalCaught=()=>Object.values(farm.catches).reduce((sum,v)=>sum+v,0);
const lakeFish={
 trout:{min:22,range:40,pace:20,cycle:2.95,where:'All spots · Any time'},
 goldfish:{min:12,range:19,pace:23,cycle:3.7,where:'Lilies or reeds · Daylight'},
 starfish:{min:44,range:49,pace:17,cycle:2.2,where:'All spots · Every few catches'},
 koi:{name:'Petal koi',value:44,min:23,range:34,pace:21,cycle:3.4,spot:0,seasons:[0,1],hours:[7,14],where:'Spring or summer · 7 AM to 2 PM'},
 bass:{name:'Largemouth bass',value:42,min:26,range:36,pace:19,cycle:2.4,spot:2,seasons:[1],hours:[7,20],skies:['sun'],where:'Summer · 7 AM to 8 PM · Sunny'},
 catfish:{name:'Blue catfish',value:55,min:34,range:51,pace:17,cycle:3.6,spot:1,night:true,where:'All seasons · Sunset to sunrise'},
 perch:{name:'Yellow perch',value:40,min:14,range:24,pace:23,cycle:2.8,spot:2,skies:['rain','storm','snow'],where:'Rain, storms or snow · Any time'},
 sockeye:{name:'Sockeye salmon',value:65,min:36,range:43,pace:16,cycle:2.4,spot:1,seasons:[2],skies:['rain','storm'],where:'Autumn · Rain or storms'},
 carp:{name:'Mirror carp',value:48,min:28,range:50,pace:19,cycle:3.3,spot:0,seasons:[0,2],hours:[14,22],where:'Spring or autumn · 2 PM to 10 PM'},
 whitefish:{name:'Lake whitefish',value:46,min:18,range:33,pace:21,cycle:3,spot:0,seasons:[3],hours:[7,17],where:'Winter · 7 AM to 5 PM'},
 pike:{name:'Northern pike',value:68,min:43,range:55,pace:16,cycle:2.15,spot:2,seasons:[3],skies:['snow'],where:'Winter · Snow'},
 bloom:{name:'Bloom Queen',value:180,min:68,range:41,pace:15,cycle:2.65,spot:0,legend:true,seasons:[0],hours:[7,12],skies:['rain'],where:'Spring · Rain · 7 AM to noon'},
 thunderfin:{name:'Thunderfin',value:220,min:82,range:44,pace:15,cycle:1.85,spot:1,legend:true,seasons:[1],hours:[12,17],skies:['storm'],where:'Summer · Thunderstorm · Noon to 5 PM'},
 emberhart:{name:'Emberhart',value:195,min:73,range:46,pace:14,cycle:2.9,spot:2,legend:true,seasons:[2],hours:[16,22],skies:['sun'],where:'Autumn · Sunny · 4 PM to 10 PM'},
 aurora:{name:'Aurora Crown',value:240,min:90,range:40,pace:15,cycle:2.1,spot:1,legend:true,seasons:[3],hours:[17,22],skies:['snow'],where:'Winter · Snow · 5 PM to 10 PM'}
};
// Match original fishing to 3D market prices, keeping previous catches and inventory sellable.
const classicValues=[12,10,28,15,14,19,12,24,16,15,22,48,52,53,56];
const native=Object.keys(lakeFish);
native.forEach((id,i)=>{
 const f=lakeFish[id];
 f.name??=['Rainbow trout','Sunfish','Starfin'][i];f.value=classicValues[i];
});
const statModels=['trout','trout','goldfish','carp','perch','goldfish','catfish','whitefish','whitefish','pike','koi','thunderfin','emberhart','aurora'];
const habitats=[1,0,2,0,2,0,1,2,0,1,0,1,2,1];
const hints=['Any time',...seasons,'Before 10 AM','After 6 PM','Rain','Snow','Thunderstorms',...seasons.map(n=>n+' · Star rod at dawn, after 6 PM or in bad weather')];
fishTypes.forEach(([name,value],n)=>{
 if(n===1)return;
 const id='river'+n,ref=lakeFish[statModels[n]];
 lakeFish[id]={name,value,min:ref.min,range:ref.range,cycle:ref.cycle,pace:ref.pace,spot:habitats[n],local:n,legend:n>=10,where:hints[n]};
});
Object.assign(lakeFish,oceanFish);
const speciesIds=Object.keys(lakeFish),legends=speciesIds.filter(k=>lakeFish[k].legend);
for(const [id,f] of Object.entries(lakeFish)){
 ART[id]=[260,144,shoal.uri(id)];
 goods[id]=f;extras[f.name]={price:f.value,icon:'fish'}
}
function fishActive(id,spot,day=S.day,minute=S.minute){
 const f=lakeFish[id],d=dateInfo(day),light=minute>=d.rise&&minute<d.set;
 if(!!f.ocean!==(spot>=3)||f.spot!=null&&f.spot!==spot)return false;
 if(id==='meg'&&(S.rod<2||seaCount()<3))return false;
 if(f.local!=null){
  if(f.legend&&S.legendYears[id]===d.year)return false;
  return fishPool(day,minute).includes(f.local)
 }
 if(id==='goldfish')return spot!==1&&light;
 if(id==='starfish')return (totalCaught()+1)%(5-S.rod)===0||!!S.starDue;
 if(f.legend&&S.legendYears[id]===d.year)return false;
 if(f.seasons&&!f.seasons.includes(d.index))return false;
 if(f.night&&light)return false;
 if(f.hours&&(minute<f.hours[0]*60||minute>=f.hours[1]*60))return false;
 return !f.skies||f.skies.includes(sky(day,minute))
}
function lakeLegend(spot,day=S.day,minute=S.minute){
 return legends.find(id=>fishActive(id,spot,day,minute))
}
// The forecast and the actual draw share the same priority rules. Never sample a cast for a preview.
function bitePool(spot,day=S.day,minute=S.minute){
 if(spot<3&&fishActive('starfish',spot,day,minute))return ['starfish'];
 const pool=speciesIds.filter(k=>!lakeFish[k].legend&&k!=='starfish'&&fishActive(k,spot,day,minute));
 if(spot>=3)return pool;
 const fresh=pool.filter(k=>lakeFish[k].spot!=null&&!farm.catches[lakeFish[k].name]);
 return fresh.length?fresh:pool
}
function canHook(id,spot,day=S.day,minute=S.minute){
 if(!fishActive(id,spot,day,minute))return false;
 return lakeFish[id].legend?lakeLegend(spot,day,minute)===id:bitePool(spot,day,minute).includes(id)
}
function pickFish(spot,good){
 const legend=lakeLegend(spot);
 if(spot>=3)return seaPick(spot,good,legend);
 if(good&&legend)return legend;
 const pool=bitePool(spot);
 if(pool[0]==='starfish')return 'starfish';
 const found=S.found;
 if(pool.every(k=>lakeFish[k].spot!=null&&!found[k]))return pool[F(Math.random()*pool.length)];
 const choices=[];
 for(const k of pool){
  let weight=lakeFish[k].spot!=null?5:k==='goldfish'?3:2;
  if(!found[k])weight+=4;
  for(let i=0;i<weight;i++)choices.push(k)
 }
 return choices[F(Math.random()*choices.length)]
}

function castZone(spot){const z=baseZone(spot);z.half+=angling.aimBonus();return z}
function baseZone(spot){
 if(spot>=6)return {centre:[.29,.64,.5][spot-6],half:(spot===8?.094:.118)+.012*S.rod+(S.slow?.04:0)};
 if(spot===5&&lakeLegend(spot)==='meg')return {centre:.71,half:S.slow?.115:.077};
 return {centre:[.36,.62,.48][spot%3],half:.124+.027*S.rod+(S.slow?.032:0)}
}
function cast(i,aim=0){
 if(catchLimit()<=0||S.fish||!Number.isInteger(i)||i<0||i>=lakeSpots.length||!Number.isFinite(aim))return false;
 const z=castZone(i);
 const good=Math.abs(aim-z.centre)<=z.half;
 const id=pickFish(i,good);
 if(i<3&&lakeFish[id].legend&&fishActive('starfish',i))S.starDue=true;
 S.fish={spot:i,id,good,bankName:fishingPlace(),dusk:farm.minutes>=1080,year:dateInfo().year,stage:'wait',castTime:S.elapsed,at:S.elapsed+3.45-S.rod*.58-(good?.88:0)};
 angling.cast(S.fish,aim);
 return true
}
function hookFish(){
 const f=S.fish;
 if(!f||f.stage==='fight'||S.elapsed<f.at)return false;
 Object.assign(f,{stage:'fight',quick:S.elapsed-f.at<=(S.slow?2.6:1.75)+(f.hook||0),progress:f.good?14:0,
   tension:10,time:0,slips:0,rest:false});
 return true
}
// Keep the camera pulse and tension changes on the same three beats.
const megPulls=[[.91,1.62],[2.19,2.79],[3.85,4.86]];
function megPulse(time){
 const t=time%5.2;
 for(const [a,b] of megPulls)if(t>a&&t<b)return Math.sin(Math.PI*(t-a)/(b-a));
 return 0
}
function fishPull(f){
 const cycle=lakeFish[f.id].cycle;
 if(f.id==='meg')return megPulse(f.time)>0
 const phase=f.time%cycle;
 return phase>cycle*.48&&phase<cycle*.78
}
function stepFish(dt,held){
 const f=S.fish;
 if(!f||f.stage!=='fight'||!(dt>0))return false;
 if(f.progress>=100)return held&&reel();
 dt=M(dt,.1);
 f.time+=dt*(S.slow?.78:1);
 const pulling=fishPull(f),easy=(S.slow?.8:1)*(f.drag||1),mega=f.id==='meg';
 if(!held){
  f.tension=X(0,f.tension-dt*(88+S.rod*8+(!lesson&&trained('fish',1)?20:0)));
  if(f.tension<36)f.rest=false
 }else if(!f.rest){
  f.tension=M(100,f.tension+dt*(mega?(pulling?127:51):31-3*S.rod+(pulling?44:0))*easy);
  if(lesson&&f.tension>=69){
   // Pause the pull until the learner releases. Give them time to read.
   f.rest=true
  }else if(f.tension>=100){
   f.slips++;f.rest=true;f.progress=X(0,f.progress-(mega?17:8))
  }else{
   const speed=lakeFish[f.id].pace;
   f.progress=M(100,f.progress+dt*(speed+S.rod*1.6+(f.reel||0))*(pulling?(mega?0:.57):1));
   if(f.progress>=100)return reel()
  }
 }
 return false
}
function reel(){
 const f=S.fish;
 if(!f||f.stage!=='fight'||!(f.progress>=100))return false;
 if(lesson){S.fish=null;return {id:f.id,stars:3,lesson:true}}
 const id=f.id,stars=1+Number(!!f.good)+Number(f.quick);
 const xp=(id==='meg'?65:lakeFish[id].legend?24:id==='starfish'?10:lakeFish[id].spot!=null?7:4)+(stars-1)*2+(f.slips===0?1:0);
 const {min:low,range}=lakeFish[id];
 // Keep the same length on a failed write, even after a successful pause.
 const cm=f.pendingLength??=low+F(Math.random()*range)+(stars-1)*2;
 if(catchLimit()<=0)return false;
 return estate.saveChange(()=>{
  const previous=S.fishBest[id]||0,record=cm>previous;
  if(record)S.fishBest[id]=cm;
  if(farm.reelDay!==farm.day){farm.reelDay=farm.day;farm.casts=0}
  const name=goods[id].name;
  farm.casts++;farm.catches[name]=(farm.catches[name]||0)+1;pack(name);
  const rations=farm.casts===1&&trained('fish',2);
  if(rations)waters.d.food+=2;
  const spotBest=angling.record(id,cm,stars,record,f.spot,previous);
  if(id==='starfish')S.starDue=false;
  if(lakeFish[id].legend)S.legendYears[id]=f.year;
  const quest=adventures.caught(f,stars,record,previous);
  const leveled=earnSkill(xp);S.fish=null;
  return {id,cm,stars,xp,record,spotBest,quest,rations,leveled,good:!!f.good,quick:f.quick,clean:!f.slips}
 })
}

function newTask(id){
 const order=[0,1,2,3,4,5];
 for(let i=5;i>0;i--){let k=F(Math.random()*(i+1));[order[i],order[k]]=[order[k],order[i]]}
 return {id,order,done:[],misses:0,hits:0,strokes:0}
}
function startTask(id,key){
 if(farm.feed!==farm.day||farm.pals[key].collected===farm.day||!ranch.adult(key))return null;
 if(farm.choreDay!==farm.day){farm.choreDay=farm.day;farm.rounds={}}
 return (farm.rounds??={})[key]??=newTask(id)
}
function taskTotal(id){return id==='hen'?3:id==='cow'?6:7}
function taskCount(t){return t.id==='hen'?t.done.filter(i=>t.order.indexOf(i)<3).length:t.done.length}
function milkZone(t){
 const mid=[.42,.68,.52,.74,.48,.6][t.hits+t.misses]??.56;
 return {mid,half:S.slow?.19:.147}
}
function barnMove(t,n,first=false){
 if(!t||taskCount(t)>=taskTotal(t.id)||!Number.isFinite(n))return false;
 if(t.id==='cow'){
  const {mid,half}=milkZone(t);
  const hit=Math.abs(n-mid)<=half;
  if(hit)t.hits++;else t.misses++;
  const fill=M(6-t.done.length,hit?2:1);
  for(let i=0;i<fill;i++)t.done.push(hit);
  return hit?'perfect':'splash'
 }
 if(!Number.isInteger(n)||n<0||n>=(t.id==='hen'?6:7)||t.done.includes(n))return false;
 t.done.push(n);
 if(t.id==='hen'&&t.order.indexOf(n)>=3){t.misses++;return 'empty'}
 if(t.id==='sheep'&&first)t.strokes++;
 t.hits++;return t.id==='hen'?'egg':'wool'
}
function taskStars(t){
 return t.id==='sheep'?(t.strokes<=3?3:t.strokes<=5?2:1):t.misses===0?3:t.misses<=2?2:1
}
function finishTask(t){
 const key=t.key||t.id;
 if(farm.choreDay!==farm.day||farm.rounds[key]!==t||taskCount(t)!==taskTotal(t.id))return false;
 return ranch.give(key,taskStars(t))
}
// Bedtime can settle a finished score after a failed write, but can’t
// advance a paused game or change the stars or length.
function waitingCatch(f){
 return !lesson&&f===farm.line&&f?.stage==='fight'&&f.progress>=100&&f.pendingLength>0&&catchLimit()>0
}
function waitingRound(key,t){
 return t&&farm.choreDay===farm.day&&t===farm.rounds?.[key]&&(t.key||t.id)===key&&
  Array.isArray(t.done)&&['hen','sheep','cow'].includes(t.id)&&taskCount(t)===taskTotal(t.id)
}
const lakeGame=(()=>{
 const dialog=$('#angler'),pond=$('#pond'),scene=$('#fishScene'),play=$('#fishPlay'),
  press=$('#fishPress'),leave=$('#fishLeave'),live=$('#fishLive');
 const {sin,cos,PI}=Math,ink='#522a1c',ivory='#fff8dc',ocean='#073958';
 const spots=lakeSpots;
 let W,H,left,right,top,bottom,minHit,wide,cx,deck,exitBox,actionBox,gauge,spot=1,phase=0,local=0,
  owner=null,held=false,prize=null,info='',mode='',calm=false;
 const edge=(color,n,more='')=>'stroke="'+color+'" stroke-width="'+n+'" stroke-linejoin="round" stroke-linecap="round" '+more;
 const wire=(d,color,n,more='')=>path(d,'none',edge(color,n,more));
 const cap=(x,y,t,size,fill=ink,extra='')=>'<text x="'+N(x)+'" y="'+N(y+size*.345)+'" text-anchor="middle" font-size="'+size+'" fill="'+fill+'" '+extra+'>'+t+'</text>';
 const ring=(x,y,rx,ry,color,w=1,alpha=1)=>'<ellipse cx="'+N(x)+'" cy="'+N(y)+'" rx="'+N(rx)+'" ry="'+N(ry)+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" opacity="'+N(alpha)+'"/>';
 const spin=(x,y,angle,body,k=1)=>'<g transform="translate('+N(x)+' '+N(y)+') rotate('+N(angle)+') scale('+N(k)+')">'+body+'</g>';
 const fishArt=(key,x,base,w,h=w)=>art(key,x,base,w,h).replace('#tex-','#angler-');
 function showFish(id){
  if(scene.querySelector('#angler-'+id))return;
  // Only the current species needs an articulated rig and a status icon.
  scene.querySelector('#fishRig')?.remove();
  scene.querySelector('#fishIcon')?.remove();
  scene.insertAdjacentHTML('beforeend',shoal.rig(id)+'<defs id="fishIcon"><image id="angler-'+id+'" width="1" height="1" preserveAspectRatio="none" xlink:href="'+ART[id][2]+'"/></defs>')
 }
 const url=k=>'url(#angler-'+k+')';
 function background(){
  let defs='';
  const grad=(id,cols)=>gradient('angler-'+id,cols.map((c,i)=>[i/(cols.length-1),c]));
  defs+=grad('paper',['#fff8ce','#ffd78c'])+grad('blue',['#2185a2','#07496b'])+grad('wood',['#e89142','#a34424'])+
   grad('leaf',['#55e8b6','#0eac89','#008875'])+grad('hot',['#ffad43','#e34423'])+grad('gold',['#fff589','#ffb117'])+
   grad('green',['#bafc59','#42c631'])+grad('float',['#ff8057','#e42319']);
  defs+=gradient('angler-aura',[[0,'#fff8bd',1],[.45,'#a0fff7',.79],[1,'#55f3fb',0]],true);
  for(let k of ['rod','trophy'])defs+='<image id="angler-'+k+'" width="1" height="1" preserveAspectRatio="none" xlink:href="'+ART[k][2]+'"/>';
  if(angling.enabled){scene.innerHTML='<defs>'+defs+'</defs>';return}
  if(spot>=3){scene.innerHTML='<defs>'+defs+'</defs>'+oceanView(W,H,spot);return}
  let width=X(W,H*1.63),height=X(H,W/2.03),x=(W-width)*[.018,.49,.982][spot];
  scene.innerHTML='<defs>'+defs+'</defs><image x="'+N(x)+'" y="0" width="'+N(width)+'" height="'+N(height)+'" preserveAspectRatio="none" xlink:href="'+LAKE[2]+'"/>'
 }
 function position(el,b){
  let value=b.join(',');
  if(el._box===value)return;
  el._box=value;
  if(b[3]<minHit)b=[b[0],clamp(b[1]-(minHit-b[3])/2,top,bottom-minHit),b[2],minHit];
  el.setAttribute('style','left:'+b[0]*100/W+'%;top:'+b[1]*100/H+'%;width:'+b[2]*100/W+'%;height:'+b[3]*100/H+'%')
 }
 function layoutView(){
  const box=dialog.getBoundingClientRect(),safe=$('#fishSafe').getBoundingClientRect();
  let w=box.width||innerWidth,h=box.height||innerHeight;
  wide=w/h>=1.12;
  let scale=wide?M(w/695,h/401):M(w/390,h/615);
  W=w/scale;H=h/scale;minHit=44/scale;
  left=safe.width?X(10,(safe.left-box.left)/scale):14;right=W-(safe.width?X(10,(box.right-safe.right)/scale):14);
  top=safe.height?X(9,(safe.top-box.top)/scale):14;bottom=H-(safe.height?X(12,(box.bottom-safe.bottom)/scale):17);
  dialog.querySelector('.sysCog').style.top=(top*scale+Math.max(44,45*scale)+7)+'px';
  cx=(left+right)/2;
  const width=M(right-left,wide?772:446),x=cx-width/2,d=wide?94:159,y=bottom-d-4;
  deck=[x,y,width,d];
  gauge=wide?[x+23,y+55,width-246]:[x+22,y+53,width-44];
  actionBox=wide?[x+width-204,y+14,188,61]:[x+15,y+84,width-30,57];
  exitBox=[left,top,86,44];
  press._box=leave._box=null;
  pond.setAttribute('viewBox','0 0 '+W+' '+H);background();paint()
 }
 function slab(x,y,w,h,r=23){
  return rect(x,y+6,w,h,r,'#271115','opacity=".35"')+rect(x,y+3,w,h,r,url('wood'),edge(ink,3))+
   rect(x+1,y,w-2,h-3,r-1,'#ffa549',edge(ink,2.8))+rect(x+5,y+4,w-10,h-11,r-5,url('paper'),edge('#bd6a2d',1.5))+
   wire('M'+(x+r)+' '+(y+6)+' h'+(w-r*2),'#fffde1',2)
 }
 function pill(x,y,w,h,color='blue'){
  return rect(x,y+3,w,h,h/2,'#183044','opacity=".36"')+rect(x,y,w,h,h/2,url(color),edge('#52291a',2.8))+
   rect(x+2,y+1.8,w-4,h-4,h/2-1,'none',edge('#ffe998',1.9))
 }
 function glint(x,y,r){
  return spin(x,y,0,path('M0 -1 Q.09 -.1 .8 0 Q.09 .1 0 1 Q-.09 .1 -.8 0 Q-.09 -.1 0 -1','#fffdea'),r)
 }
 function burstStar(x,y,r,on){
  let d='';
  for(let i=0;i<10;i++){let a=PI*i/5,k=r*(i%2?.51:1);d+=(i?' L':'M')+N(k*sin(a))+' '+N(-k*cos(a))}
  return group(x,y,path(d+'Z',on?url('gold'):'#dbb37b',edge(on?'#96401c':'#ae7744',2.5))+
   (on?wire('M-8 -3 L-3 -4 L0 -11','#ffffbc',2):''))
 }
 function button(b,label,tone,down=false){
  const [x,y,w,h]=b,r=M(18,h*.33),dep=down?4:0;
  let o=rect(x,y+4,w,h,r,tone==='hot'?'#932812':'#015a55',edge(ink,3));
  o+=rect(x,y+dep,w,h,r,url(tone),edge(ink,3))+rect(x+3,y+3+dep,w-6,h-7,r-3,'none',edge(tone==='hot'?'#ffc575':'#94f6c8',2));
  o+=cap(x+w/2,y+h/2+dep+1,label,wide?22:24,'#ffffff','paint-order="stroke" '+edge(tone==='hot'?'#9d3317':'#055b55',2.7));
  return o
 }
 function status(f,stage){
  let x=left,y=top,o=pill(x,y+2,86,40,'paper')+wire('M'+(x+21)+' '+(y+16)+' l-7 6 7 6',ink,3.6)+cap(x+52,y+22,spot>=6?'Boat':spot>=3?'Pier':'Lake',17);
  o+=pill(right-83,y+2,83,40,'paper')+fishArt('rod',right-60,y+38,31)+cap(right-25,y+22,'Lv '+(S.rod+1),14);
  const w=M(245,right-left-186),fight=stage==='fight',idx=stage==='aim'?0:fight?2:1;
  if(fight){
   o+=pill(cx-w/2,y+1,w,42)+fishArt(f.id,cx-w/2+25,y+38,37,31);
   const l=cx-w/2+47,a=w-103;
   o+=rect(l,y+16,a,13,6,'#002b47',edge('#72bdc7',1.5));
   if(f.progress>0)o+=rect(l+1,y+17,X(3,(a-2)*f.progress/100),11,5,url('green'));
   o+=cap(cx+w/2-30,y+22,F(f.progress)+'%',16,ivory)
  }else{
   o+=pill(cx-w/2,y+2,w,40);
   const dw=(w-12)/3;
   for(let j=0;j<3;j++){
    x=cx+(j-1)*dw;
    if(j===idx)o+=rect(x-dw/2,y+8,dw,28,14,url('gold'));
    o+=cap(x,y+22,['Cast','Hook','Reel'][j],w<187?13:16,idx===j?ink:ivory)
   }
  }
  return o
 }
 // The tip and the metal guides follow the same bent curve, including during a surge.
 function pole(bx,by,t,force,air,mega=false){
  const dy=deck[1]-top,tipX=cx+(right-left)*(mega?.398:.17)+sin(t*3)*2+air*29-force*13,
   tipY=top+(mega?55:dy*(.32+.09*force))-air*25,
   tailX=W+26,tailY=deck[1]+(wide?4:47),ctrlX=W*(mega?.983:.91),ctrlY=tipY-29+force*10;
  function p(a){
   const v=1-a;
   return [N(v*v*tipX+2*v*a*ctrlX+a*a*tailX),N(v*v*tipY+2*v*a*ctrlY+a*a*tailY)]
  }
  let cord='M'+p(0)+' Q'+N((tipX+bx)/2-12*(1-force))+' '+N((tipY+by)/2+(1-force)*35)+' '+N(bx)+' '+N(by);
  let o=wire(cord,'#073550',3,'opacity=".55"')+wire(cord,'#fffee4',1.5);
  const shaft='M'+p(0)+' Q'+[ctrlX,ctrlY]+' '+p(1)+' L'+[tailX-20,tailY+16]+' Q'+[ctrlX-10,ctrlY+7]+' '+[tipX,tipY+2]+' Z';
  o+=path(shaft,'#b65528',edge('#341c1c',3))+wire('M'+p(0)+' Q'+[ctrlX,ctrlY]+' '+p(1),'#ffbf56',2.6);
  for(let a of [0,.2,.42,.65,.84,.9,.96]){
   const [x,y]=p(a),q=p(a+.01),angle=Math.atan2(q[1]-y,q[0]-x)*180/PI,h=6+a*18;
   let b=rect(-3,-2,7+a*4,h,1.5,'#253148',edge('#321c17',1.5))+rect(-1,-1,2,h-3,1,'#ffdf73');
   if(a<.7)b+=ring(0,h+1,3+a*2,3+a*2,'#172337',2)+ring(.5,h+1,2,2,ivory,1);
   o+=spin(x,y,angle,b)
  }
  return o
 }
 function float(x,y,t,k){
  let o=rect(-2.6,-32,5.2,34,2.5,'#ffdf58',edge('#60351f',1.5))+ellipse(0,-32,4,4,'#eb3d24');
  o+=ellipse(0,-6,13,13,'#54221b')+ellipse(0,-6,11.5,11.5,'#fffbd2')+path('M-11.4 -7 A11.5 11.5 0 0 1 11.4 -7 Q0 -2 -11.4 -7',url('float'));
  o+=ellipse(-4,-13,3,2,'#fff9d9',.93)+path('M-10 0 Q0 3 10 0 Q0 11 -10 0','#ff7134');
  return spin(x,y,sin(t*3)*9,o,k)
 }
 function splashes(x,y,t,k){
  let o='';
  for(let j=0;j<14;j++){
   const p=(t*1.41+j*.339)%1,dx=(j%2?1:-1)*(22+(j*13)%49);
   o+=spin(x+dx*(.35+.9*p)*k,y-(4*p*(1-p)*(12+(j*23)%48)-6)*k,dx*.75,
    ellipse(0,0,2.7,5,'#ccfcff',1-p)+ellipse(0,-2,1.7,2,'white',1-p),k)
  }
  return o
 }
 // Project a rig and its line attachment with the same scale and rotation.
 function breach(f,x,y,size,angle,t,pull,mega){
  const k=N(size/260),rad=angle*PI/180,[u,v]=shoal.lip(f.id),h=130-u,dy=v-72;
  const bx=x+k*(h*cos(rad)-dy*sin(rad)),by=y+k*(h*sin(rad)+dy*cos(rad));
  const fig=shoal.pose(f.id,t,calm,pull);
  let o=spin(x,y,angle,'<g transform="scale(-1 1) translate(-130 -72)">'+fig+'</g>',k);
  o+=pole(bx,by-15,t,f.tension/100||0,0,mega)+float(bx,by,t,mega?.47:.52);
  return o
 }
 function giant(f,bite,t){
  const w=right-left,h=deck[1]-top-90,mid=top+48+h/2;
  const pull=!bite&&fishPull(f),clock=calm||bite?0:f.time;
  // The camera pushes in on the hook and surges with the three actual pulls.
  const entry=calm||bite?0:X(0,1-clock/.82),rush=megPulse(clock);
  const lift=entry*sin(entry*PI),tilt=wide?6:M(52,Math.atan(h/w)*45);
  const angle=-tilt+(calm?0:sin(t*2.5)*3-9*lift-4*rush);
  const size=M(w*(wide?.84:1.07),h*(wide?2.10:1.12))*(bite?.73:1+.39*lift+.094*rush+.04*f.progress/100);
  const x=M(cx-(wide?.028:.061)*w+sin(t*1.9)*w*.024-lift*w*.065,right-size*.49*cos(angle*PI/180)-24);
  const y=mid+h*(.025+entry*.14-.15*lift+sin(t*3)*.024);
  const foam=mid+h*.32;
  let o=rect(0,0,W,H,0,'#031536','opacity=".26"');
  o+=ellipse(cx,foam,w*.47,h*.107,'#00112f',.48);
  for(let j=0;j<4;j++){
   const p=(j*.25+t*.71)%1;
   o+=ring(cx,foam,w*(.17+p*.45),h*(.04+p*.11),'#baf8ff',4,1-p)
  }
  o+=ellipse(x,y,size*.52,size*.215,url('aura'),.78);
  if(!calm){
   for(let j=0;j<22;j++){
    const p=(j*.27+t*.88)%1,r=(j*37%11+1)/12,xx=cx+w*(j%2?1:-1)*(.12+r*.3+p*.1);
    const yy=foam-4*p*(1-p)*h*(.07+r*.34+lift*.42);
    o+=spin(xx,yy,(j%2?1:-1)*30,ellipse(0,0,3,7,'#c5ffff',1-p)+ellipse(1,-2,2,3,'white',1-p),.8+r)
   }
  }
  o+=breach(f,x,y,size,angle,t,pull,true);
  if(!calm)o+=splashes(x-size*.24,foam,t,1.2+lift)+splashes(cx+w*.22,foam,t+.3,.92);
  if(bite)o+=pill(cx-46,top+52,92,32,'hot')+cap(cx,top+68,'Bite!',20,ivory);
  return o
 }
 function water(f,stage){
  const aim=stage==='aim',bite=stage==='bite',fight=stage==='fight',wait=stage==='wait';
  const t=calm?0:local,d=deck[1]-top,a=fight?f.progress/100:0,force=fight?f.tension/100:0,
   air=wait&&!calm?clamp(1-(S.elapsed-(f.castTime??-5))/.63,0,1):0;
  const mx=M((right-left)*.21,130),bend=fight&&!calm?sin(f.time*1.8)*.76*(1-a):0;
  const x=cx+mx*((spot%3-1)*.44*(1-a)+bend)-mx*.23;
  const y=top+d*(.59+(spot%3===1?0:.034)+a*.105)+sin(t*3)*2;
  let o='',wet=['rain','storm','showers'].includes(sky()),dark=1-daylight(),snow=snowed();
  if(snow&&!calm)for(let i=0;i<47;i++)o+=ellipse(((i*.618)%1)*W+sin(t+i)*9,((t*.141+.382*i)%1)*H,1.4+i%3*.5,1.4+i%3*.5,'white',.8);
  if(wet||dark>0||snow)o+=rect(0,0,W,H,0,wet?'#152939':'#08244f','opacity="'+N(dark*.5+(wet?.23:.03))+'"');
  if(sky()==='mist')o+=rect(0,0,W,H,0,'#b2e7eb','opacity=".18"');
  if(wet&&!calm)for(let j=0;j<23;j++){
   let dx=(j*137.7)%W,dy=H*((t*1.24+j*.127)%1);
   o+=wire('M'+dx+' '+dy+'l-3 8','#c9fcff',1.4,'opacity=".58"')
  }
  for(let j=0;j<12;j++){
   let p=(t*.49+j*.19)%1,xx=(W*(.105+j*.37))%W,yy=H*(.308+((j*13)%22)*.018);
   if(p>.35)o+=glint(xx,yy,4.7*sin((p-.35)/.65*PI))
  }
  const swim=path('M-27 0 Q-6 -16 26 -3 L39 -10 L36 1 L41 11 L24 3 Q-9 13 -27 0','#012f49','opacity=".42"');
  for(let j=0;j<3;j++){
   let u=t*.39+2*j;
   o+=spin(cx+sin(u)*W*.37,top+d*(.45+j*.151+.027*cos(4*u)),cos(u)>0?173:7,swim,.58+j*.17)
  }
  o+=ellipse(x,y+3,40,8,'#003b4b',.31);
  if(air===0)for(let i=0;i<3;i++){
   const p=(t*(fight?.96:.54)+i/3)%1,r=(fight||bite?38:12)+p*(fight?62:45);
   o+=ring(x,y,r,r*.245,'#dffeff',2.4-p,1-p)+ring(x,y+1,r+3,r*.245,'#19f0ef',1,.61-p*.6)
  }
  let bx=x+air*(W*.81-x),by=y-air*(d*.31)-sin(PI*air)*d*.29;
  if(f?.id==='meg'){
   if(fight||bite)return o+giant(f,bite,t);
   const p=calm?.5:clamp(1-(f.at-S.elapsed)/X(.1,f.at-(f.castTime??f.at-4)),0,1);
   const sx=cx+(right-left)*(.82-p*1.15);
   o+=spin(sx,y+24,4,'<g transform="scale(1 .48) translate(-130 -72)" opacity=".57">'+
    path('M4 72Q55 12 190 67L251 13L229 73L246 123L190 79Q145 99 112 96L151 141L76 101Q22 99 4 72','#001531')+'</g>',(right-left)/246);
   o+=spin(sx,y,0,path('M-39 0Q-29-44 21-59Q9-32 37 0','#0c3049',edge('#1f5362',3))+wire('M-46 1Q-15-3 42 0','#dcffff',3),.57+p*.47)
  }
  if(fight||bite){
   const profile=lakeFish[f.id],pull=fight&&fishPull(f);
   const [dx,dy,angle]=shoal.swim(f.id,t,calm);
   const size=M((right-left)*.44,d*.54,233)*(.84+a*.29)*(profile.legend?1.15:1);
   const xx=clamp(x+dx,left+size*.46,right-size*.5-12);
   const yy=clamp(y-size*.17+dy,top+59+size*.28,deck[1]-47-size*.27);
   o+=ellipse(xx,y+6,size*.47,11,'#00354e',.56);
   if(profile.legend||profile.rare){
    o+=ellipse(xx,yy,size*.65,size*.4,url('aura'),.9);
    for(let i=0;i<6;i++)o+=glint(xx+cos(i*1.04+t)*size*.51,yy+sin(i*1.04+t)*size*.26,4+sin(i+t*4)*2)
   }
   o+=breach(f,xx,yy,size,-11+angle,t,pull,false);
   if(!calm)o+=splashes(xx,yy+size*.2,t,wide?.78:1)
  }else{
   o+=pole(bx,by-31,t,force,air)+float(bx,by,t,1);
   if(!air)o+=wire('M'+N(bx-18)+' '+N(by+1)+' q17 4 36 0','#e9ffff',2.6)
  }
  if(aim||wait||bite){
   let text=aim?spots[spot]:bite?'Bite!':lakeFish[f.id].legend?'Legend!':f.good?'Great cast!':'Line out!';
   let w=bite?89:139,yy=aim||wait?y-80:y-M((right-left)*.3,d*.4,147)-39;
   yy=X(top+53,yy);
   if(!wait||!air)o+=pill(x-w/2,yy,w,32,bite?'hot':'blue')+cap(x,yy+16,text,bite?20:16,ivory)
  }
  return o
 }

 function dial(value,zone){
  const [x,y,w]=gauge,h=18;
  let o=rect(x-3,y-3,w+6,h+6,12,ink);
  if(zone){
   const l=w*(zone.centre-zone.half),r=w*zone.half*2;
   o+=rect(x,y,w,h,9,url('gold'))+rect(x+l,y,r,h,2,url('green'),edge('#22752e',1.8));
   o+=wire('M'+(x+l+r*.5-6)+' '+(y+9)+' l4 4 8 -9','#fffbdc',3)
  }else{
   o+=rect(x,y,w,h,9,url('hot'))+rect(x,y,w*.81,h,8,url('gold'))+rect(x,y,w*.61,h,8,url('green'));
   for(let j=0;j<4;j++)o+=wire('M'+(x+w*(.816+.039*j))+' '+(y+15)+'l6 -12','#ffcb86',3,'opacity=".83"')
  }
  o+=rect(x+4,y+2,w-8,4,2,'white','opacity=".38"');
  const pos=x+(w-2)*value+1;
  return o+rect(pos-2,y-1,4,h+3,2,ivory,edge(ink,1.6))+group(pos,y,path('M-9 -9 H9 L0 5Z','#fffbf3',edge(ink,2.4)))
 }
 function aimValue(){return 1-Math.abs(phase%2-1)}
 function control(f,stage){
  const [x,y,w,h]=deck,[gx,gy,gw]=gauge,mid=gx+gw/2;
  const aiming=stage==='aim',reeling=stage==='fight',bite=stage==='bite',waiting=stage==='wait';
  let label='Cast!',hint='Cast when the arrow hits green',tone='leaf',o=slab(...deck,23);
  if(aiming){
   const zone=castZone(spot);o+=dial(aimValue(),zone);
   if(lesson){
    const ready=aimValue()>=zone.centre-zone.half;
    hint=ready?'On the tick! Tap Cast.':'Wait for the arrow to reach green';
    if(!ready){label='Aim…';tone='blue'}
   }else if(Math.abs(aimValue()-zone.centre)<=zone.half)hint='On the tick! Tap Cast.';
   else if(lakeLegend(spot))hint='Cast in green for a legend!'
  }
  if(waiting||bite){
   hint=bite?'A bite! Tap Hook now!':'Watch the float…';
   label=bite?'Hook!':'Waiting…';tone=bite?'hot':'blue';
   const p=waiting?clamp(1-(f.at-S.elapsed)/X(.1,f.at-(f.castTime??f.at-4)),0,1):1;
   o+=rect(gx,gy-2,gw,20,10,ocean,edge(ink,2));
   if(p>0)o+=rect(gx+2,gy, X(3,(gw-4)*p),16,8,url(bite?'gold':'leaf'));
   o+=fishArt(f.id,gx+11+(gw-22)*p,gy+21,34,26)
  }
  if(reeling){
   const danger=f.tension>=70||f.rest,pull=fishPull(f);
   if(f.rest)hint=held?'Fish slipped! Let go!':'Wait for green…';
   else if(danger)hint=held?'Let go! The line is tight!':'Let the line cool…';
   else if(pull)hint='Fish pulling! Ease off';
   else hint=held?'Let go before red!':'Hold to reel · Let go before red';
   label=f.rest&&!held?'Cooling…':(danger||pull)&&held?'Let go!':pull?'Wait…':held?'Reeling…':'Hold to reel';
   if(tapReeling()){
    label=held?'Tap to stop':f.rest?'Cooling…':'Tap to reel';
    hint=held?danger?'Tap to loosen the line!':'Tap again before red!':f.rest?'Wait for green…':pull?'Wait for the fish to rest':'Tap to start reeling'
   }
   if(lesson&&f.rest&&held){
    label=tapReeling()?'Tap to stop':'Let go!';
    hint=tapReeling()?'Tap to loosen the line!':'Let go to loosen the line!'
   }
   tone=danger||pull?'hot':'leaf';
   o+=dial(f.tension/100,null)
  }
  if(reeling&&f.progress>=100||aiming&&missed){
   label=reeling?'Retry save':'Cast again';
   tone='hot';
   hint=saveIssue==='changed'?'Newer farm! Reopen in System':canSave?'Ready to save now':'Free storage and try again';
   if(aiming&&saveIssue!=='changed')hint='Cast not saved · Bait kept'
  }
  o+=cap(mid,y+27,hint,wide?19:17,tone==='hot'?'#9b2615':ink);
  o+=button(actionBox,label,tone,held||waiting);
  setControls(actionBox,exitBox,label,hint,waiting||!!(lesson&&aiming&&label==='Aim…'));
  return o
 }
 function result(){
  const {id,cm,xp,stars,record,clean}=prize;
  const w=342,h=416,k=M((right-left)/w,(bottom-top-6)/h,1.26),x=cx-w*k/2,y=top+(bottom-top-(h+6)*k)/2;
  let o=slab(0,0,w,h,29);
  o+=cap(171,lakeFish[id].legend?41:37,goods[id].name,goods[id].name.length>14?23:26);
  if(lakeFish[id].rare)o+=cap(171,18,'★  RARE  ★',13,'#286680');
  if(lakeFish[id].legend)o+=cap(171,18,'★  LEGENDARY  ★',13,'#92391d');
  o+=rect(16,60,310,163,19,url('blue'),edge(ink,3));
  let rays='';
  for(let i=0;i<14;i++)rays+=spin(171,141,360*i/14,path('M0 0 L-8 -77 Q0 -87 8 -77Z','#8cfff3','opacity=".14"'));
  if(angling.enabled&&angling.photo)o+='<image x="18" y="62" width="306" height="159" preserveAspectRatio="xMidYMid slice" xlink:href="'+angling.photo+'"/>';
  else o+=rays+ellipse(171,190,78,10,'#052642',.48)+'<image width="'+(id==='meg'?282:213)+'" height="151" x="'+(id==='meg'?30:64.5)+'" y="58" xlink:href="'+shoal.uri(id,!calm)+'"/>';
  for(let [x,y,r] of [[84,105,9],[263,129,10],[65,162,5],[279,95,5]])o+=glint(x,y,r);
  for(let j=0;j<3;j++)o+=burstStar(171+49*(j-1),213-(j===1?9:0),j===1?26:21,j<stars);
  let hint;
  if(prize.lesson){
   o+=cap(171,260,'Cast, hook and reel!',25,'#076744');
   o+=cap(171,294,'The practice fish swam away.',18);
   o+=cap(171,319,'No bait or catches used.',17);
   hint='Practice complete. No bait or catches used. Tap Done to return.'
  }else{
   let detail=record?'New best!':prize.spotBest?'Spot best!':'Best '+S.fishBest[id]+' cm';
  o+=cap(85,259,cm+' cm',25)+fishArt('trophy',155,272,30)+cap(236,259,detail,19,'#7e3a10');
  const tag=prize.quest||prize.rations&&'+2 fish rations for your pond';
  o+=cap(171,tag?283:294,'Harvest Market · '+(goods[id].value+3)+' coins',17);
  o+=cap(171,tag?306:321,'+'+xp+' XP'+(prize.leveled?' · Level up! +10 coins':clean?' · No slips!':''),19,'#076744');
  if(tag)o+=cap(171,331,tag,17,'#854413');
   hint=goods[id].name+', '+cm+' cm. '+detail+' Added to your bag. '+stars+' stars. '+xp+' XP. '+(prize.quest||'')+(prize.rations?' Two pond rations packed.':'')
  }
  const done=[17,347,97,49],again=[124,347,200,49];
  const againText=prize.lesson?'Practice again':catchLimit()?'Cast again':'Back to pier';
  o+=button(done,'Done','blue')+button(again,againText,'leaf');
  const map=b=>[x+k*b[0],y+k*b[1],b[2]*k,b[3]*k];
  setControls(map(again),map(done),againText,hint,false);
  return rect(0,0,W,H,0,'#001729','opacity=".48"')+spin(x,y,0,o,k)
 }
 function setControls(b,back,label,hint,waiting){
  position(press,b);position(leave,back);
  if(info!==hint||mode!==label){
   info=hint;mode=label;
   press.setAttribute('aria-label',label);press.setAttribute('aria-disabled',String(waiting));
   leave.setAttribute('aria-label',prize?'Done':'Back to '+fishingPlace());
   live.textContent=hint
  }
 }
 function current(){
  const f=S.fish;
  return prize?'landed':!f?'aim':f.stage==='fight'?'fight':f.at<=S.elapsed?'bite':'wait'
 }
 function paint(){
  if(!dialog.open)return;
  const stage=current(),f=S.fish;
  if(prize||f)showFish(prize?.id||f.id);
  if(angling.enabled)angling.render({stage,f,spot,prize,t:local,elapsed:S.elapsed,pull:f?.stage==='fight'&&fishPull(f),held,calm,aim:aimValue()});
  let view=prize?result():(angling.enabled?'':water(f,stage))+status(f,stage)+control(f,stage);
  if(!prize){const k=stage==='aim'?lakeLegend(spot):lakeFish[f.id].legend?f.id:null;
   let desc=lesson?'Finn’s lesson · '+(stage==='aim'?'1. Cast':stage==='fight'?'3. Reel':'2. Hook'):k?'Legendary · '+goods[k].name:dateInfo().name+' · '+weatherNames[sky()]+' · '+timeString();
   view+=pill(cx-139,deck[1]-40,278,31,k||lesson?'gold':'blue')+cap(cx,deck[1]-24,desc,15,k||lesson?ink:ivory)
  }
  play.innerHTML='<g font-family="Trebuchet MS, Arial, sans-serif" font-weight="bold">'+view+'</g>'
 }
 let missed=false;
 function start(i,practice=false){
  if(dialog.open||!Number.isInteger(i)||i<0||i>=lakeSpots.length||!canFishSpot(i))return;
  if(practice&&(farm.line||voyage||i!==0&&i!==3))return;
  missed=false;lesson=practice?{time:0,line:null}:null;
  spot=S.fish?.spot??i;local=phase=0;held=false;prize=owner=null;info=mode='';
  calm=S.calm||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  dialog.setAttribute('aria-label',lesson?'Finn’s fishing lesson':fishingPlace()+' fishing');
  if(angling.enabled)angling.start(spot);
  dialog.showModal();layoutView();press.focus({preventScroll:true});lastFrame=0
 }
 function stop(){
  if(!dialog.open)return;
  owner=null;held=false;prize=null;dialog.close();angling.stop();
  play.innerHTML='';scene.innerHTML='';lastFrame=0;save();lesson=null;fishPanel()
 }
 function activate(token){
  if(!dialog.open||owner!==null)return;
  switch(current()){
   case 'landed':if(!lesson&&!catchLimit())return stop();prize=null;phase=local=0;if(angling.enabled){angling.stop();angling.start(spot)}break;
   case 'aim':
    if(lesson){
     const zone=castZone(spot);
     if(aimValue()<zone.centre-zone.half)return;
     S.fish={spot,id:spot===3?'clown':'trout',aim:aimValue(),good:true,stage:'wait',castTime:S.elapsed,at:S.elapsed+2.1}
    }else{
     missed=!estate.saveChange(()=>cast(spot,aimValue()));
     if(missed)break
    }
    sound.play("water",.48);break;
   case 'wait':return;
   case 'bite':hookFish();if(S.fish?.id==='meg')sound.play('water',.75);save();break;
   case 'fight':
    if(S.fish.progress>=100){
     prize=reel()||null;
     if(prize)sound.play('water',.47)
    }else{owner=token;held=true}
    break
  }
  paint()
 }
 function release(token){
  if(owner===null||token!==undefined&&owner!==token)return;
  owner=null;held=false;save();paint()
 }
 function tick(dt){
  if(!dialog.open||prize)return;
  local+=dt;
  if(!S.fish)phase=lesson?M(castZone(spot).centre,phase+dt*.22):(phase+dt*(S.slow?.48:.68))%2;
  else if(S.fish.stage==='fight'){
   const got=stepFish(dt,held);
   if(got){
    prize=got;held=false;owner=null;sound.play("water",.47)
   }else if(S.fish.progress>=100){held=false;owner=null}
  }
  paint()
 }
 press.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  e.preventDefault();
  if(tapReeling()&&current()==='fight'){
   if(owner==='tap')release('tap');else activate('tap');
   return
  }
  press.setPointerCapture?.(e.pointerId);activate(e.pointerId)
 });
 for(let event of ['pointerup','pointercancel','lostpointercapture'])press.addEventListener(event,e=>release(e.pointerId));
 press.addEventListener('keydown',e=>{
  if(e.key!==' '&&e.key!=='Enter')return;
  e.preventDefault();if(e.repeat)return;
  if(tapReeling()&&current()==='fight'){
   if(owner==='tap')release('tap');else activate('tap')
  }else activate('keys')
 });
 press.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();release('keys')}});
 press.addEventListener('blur',()=>release());
 // Switch Control and screen readers can send a standalone activation without a pointer.
 press.addEventListener('click',e=>{
  if(e.detail!==0||e.pointerType)return;
  if(owner==='switch'||owner==='tap')release();else activate('switch')
 });
 leave.addEventListener('click',stop);
 dialog.addEventListener('close',()=>{if(!dialog.open){if(owner!==null)release();lesson=null;angling.stop()}});
 dialog.addEventListener('cancel',e=>{e.preventDefault();stop()});
 window.addEventListener('blur',()=>release());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
 window.addEventListener('resize',()=>{if(dialog.open){release();layoutView()}});
 return {get active(){return !!dialog.open},start,stop,tick,release}
})();




// Barn games share one stage. Button hit areas stay in place while the sprites animate.
const barnGame=(()=>{
 const dialog=$('#barnPlay'),svg=$('#barnBoard'),stage=$('#barnStage'),sprites=$('#barnSprites'),
  targets=$('#barnTargets'),exit=$('#barnExit'),action=$('#barnAction'),hint=$('#barnHint');
 const titles={hen:'Egg hunt',cow:'Milking time',sheep:'Shearing time'};
 const brown='#542a1a',blue='#064a61',ivory='#fff7d9',gold='#ffe298';
 const {sin,cos,PI}=Math;
 let t,practice,reward,calm,peek,charge,owner,trail,trailChanged,fx,tipText,firstEggs,anchor=null;
 let W,H,l,r,u,b,c,wide,hit,back,primary,spots=[],buttons=[],pen,sill,deck;
 const penLine=(color,n)=>'stroke="'+color+'" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+n+'"';
 const line=(d,color,n)=>path(d,'none',penLine(color,n));
 const label=(x,y,s,n=17,fill=brown)=>'<text x="'+N(x)+'" y="'+N(y+n*.35)+'" font-size="'+n+'" text-anchor="middle" fill="'+fill+'">'+s+'</text>';
 const move=(x,y,k,angle,markup)=>'<g transform="translate('+N(x)+' '+N(y)+') rotate('+N(angle)+') scale('+N(k)+')">'+markup+'</g>';
 function artAt(k,x,y,w,h=w){
  if(k===t.id&&ranch.breed(t.key)!==k){
   const size=M(w,h)*1.12;
   return '<use xlink:href="#chore-pet" x="'+N(x-size/2)+'" y="'+N(y-size*.924)+'" width="'+N(size)+'" height="'+N(size)+'"/>'
  }
  return art(k,x,y,w,h).replace('#tex-','#chore-')
 }
 const g=k=>'url(#chore-'+k+')';
 const shine=(x,y,s)=>move(x,y,s,0,path('M0 -1 Q.12 -.1 .81 0 Q.12 .1 0 1 Q-.12 .1 -.81 0 Q-.12 -.1 0 -1','#fffacc'));
 function location(el,a){
  const [x,y,width,height]=a;
  const h=X(height,hit),w=X(width,hit),val='left:'+clamp(x+(width-w)/2,l,r-w)*100/W+'%;top:'+clamp(y+(height-h)/2,u,b-h)*100/H+'%;width:'+w*100/W+'%;height:'+h*100/H+'%';
  if(el._position!==val){el.setAttribute('style',val);el._position=val}
 }
 function stageArt(){
  let defs='';
  const shades={wood:['#ffbf59','#c8632a','#93421c'],paper:['#fffbdf','#ffe29b'],ocean:['#157c8b','#065068'],mint:['#61edba','#02a586','#00726b'],gold:['#fff383','#ffba21','#ed7c0e'],shelf:['#fbb563','#b25f23','#7e3b20'],foam:['#fffef6','#fff2cd','#fffef0']};
  for(let [id,colors] of Object.entries(shades))defs+=gradient('chore-'+id,colors.map((c,i)=>[i/(colors.length-1),c]));
  for(let k of ['cow','hen','sheep','egg','milk','wool','basket','heart','trophy','nest','hiddenNest','pail','fullPail'])defs+='<image id="chore-'+k+'" width="1" height="1" preserveAspectRatio="none" xlink:href="'+ART[k][2]+'"/>';
  if(t.id!==ranch.breed(t.key))defs+='<symbol id="chore-pet" viewBox="0 0 384 384"><image width="384" height="384" xlink:href="'+herdArt.sprite(ranch.breed(t.key))+'"/></symbol>';
  let w=X(W,H*1.5),h=X(H,W/2.08);
  stage.innerHTML='<defs>'+defs+'</defs><image x="'+N((W-w)*.5)+'" y="'+N((H-h)*.58)+'" width="'+N(w)+'" height="'+N(h)+'" preserveAspectRatio="none" xlink:href="'+BARNSTAGE+'"/>'+rect(0,0,W,H,0,'#351108','opacity=".12"')
 }
 function card(x,y,w,h,rad=20){
  return rect(x,y+6,w,h,rad,'#351412','opacity=".37"')+rect(x,y+3,w,h,rad,'#83391d',penLine(brown,3))+
   rect(x,y,w,h,rad,g('wood'),penLine(brown,3))+rect(x+5,y+4,w-10,h-10,rad-4,g('paper'),penLine('#bb6126',1.6))+
   line('M'+(x+rad)+' '+(y+6)+' h'+(w-rad*2),'#ffffea',2)
 }
 function tag(x,y,w,h,shade='ocean'){
  return rect(x,y+3,w,h,h/2,'#361809','opacity=".43"')+rect(x,y,w,h,h/2,g(shade),penLine(brown,2.7))+
    rect(x+2.4,y+2.4,w-4.8,h-4.8,h/2-1,'none',penLine('#ffdb88',1.9))
 }
 function key(a,title,pushed=false){
  let [x,y,w,h]=a,off=pushed?4:0;
  return rect(x,y+5,w,h,17,'#095252',penLine(brown,3))+rect(x,y+off,w,h,17,g('mint'),penLine(brown,3))+
   rect(x+3,y+off+3,w-6,h-7,14,'none',penLine('#b2ffe3',1.8))+label(x+w/2,y+h/2+off+2,title,21,'#00534e')+label(x+w/2,y+h/2+off,title,21,'white')
 }
 function starToken(x,y,size,on){
  let d='';
  for(let j=0;j<10;j++){let a=PI*j/5,q=size*(j%2?.514:1);d+=(j?'L':'M')+N(q*sin(a))+' '+N(-q*cos(a))}
  return group(x,y,path(d+'Z',on?g('gold'):'#cb9a69',penLine(on?'#943b14':'#875838',2.6))+(on?line('M-10 -3l6 -1 4 -10','#ffffad',3):''))
 }
 function layoutBoard(){
  const box=dialog.getBoundingClientRect(),safe=$('#barnInset').getBoundingClientRect();
  const width=box.width||innerWidth,height=box.height||innerHeight;
  wide=width/height>1.16;
  const s=wide?M(width/735,height/415):M(width/390,height/625);
  W=width/s;H=height/s;hit=44/s;
  l=safe.width?X(11,(safe.left-box.left)/s):14;r=W-(safe.width?X(11,(box.right-safe.right)/s):14);
  u=safe.height?X(10,(safe.top-box.top)/s):14;b=H-(safe.height?X(14,(box.bottom-safe.bottom)/s):17);
  dialog.querySelector('.sysCog').style.top=(u*s+Math.max(44,45*s)+7)+'px';
  c=(l+r)/2;
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  back=[l,u,87,43];spots=[];
  const w=M(r-l,wide?781:465),h=t.id==='cow'?(wide?94:150):75;
  deck=[c-w/2,b-h-5,w,h];
  pen=u+56;sill=deck[1]-7;
  stageArt();draw()
 }
 function topBar(){
  const q=taskCount(t),max=taskTotal(t.id);
  const width=M(255,r-l-188),x=c-width/2;
  let o=tag(l,u+1,87,41,'paper')+line('M'+(l+20)+' '+(u+15)+'l-7 7 7 7',brown,3.4)+label(l+53,u+21,'Barn',17);
  o+=tag(x,u,width,44)+label(c,u+22,titles[t.id],width<178?16:19,ivory);
  o+=tag(r-83,u+1,83,41,'paper')+artAt(animals[t.id].item,r-60,u+37,32,31)+label(r-25,u+22,q+'/'+max,16);
  if(practice)o+=tag(c-52,u+49,104,26,'gold')+label(c,u+62,'Practice',14);
  return o
 }
 function ground(x,y,size){return ellipse(x,y,size*.45,size*.067,'#381a10',.33)+ellipse(x,y,size*.33,size*.041,'#341505',.27)}
 function straw(x,y,k,state,num){
  let o=ground(0,29,90)+artAt(state==='hidden'?'hiddenNest':'nest',0,33,93,74);
  if(state==='hidden')o+=tag(-14,-15,28,28)+label(0,-1,num,15,ivory);
  else if(state==='look')o+=artAt('egg',0,17,70,67)+shine(24,-33,8);
  else if(state==='found')o+=ellipse(0,-6,15,15,'#027752')+line('M-7 -6l5 5 9 -11','#fff7a6',4);
  else if(state==='empty')o+=line('M-8 -7h16','#f9bf74',4);
  if(state==='look'||state==='plain')o+=tag(-45,-31,24,24)+label(-33,-19,num,14,ivory);
  return move(x,y,k,0,o)
 }


 function eggs(){
  const space=sill-pen,span=r-l,base=wide?c+span*.18:c;
  const gap=wide?M(span*.195,(space-33)/1.65,141):M(span*.323,space*.229,151);
  const hor=wide?c-span*.294:c-36;
  const side=wide?M(space*.80,span*.28):M(space-gap*1.75-(practice?26:4),span*.446,214);
  const centerY=wide?(sill+pen)/2+(practice?16:9):sill-gap*.805;
  const ay=wide?sill-14:centerY-gap*.79;
  let o=ground(hor,ay,side)+'<g class="barnIdle">'+artAt('hen',hor,ay,side)+'</g>';
  let bx=hor+side*.46,by=ay+5;
  o+=ground(bx,by,side*.6)+artAt('basket',bx,by,side*.64);
  for(let j=0;j<taskCount(t);j++)o+=artAt('egg',bx+((j%2)-.5)*side*.18+(j===2?side*.1:0),by-side*(j===2?.22:.139),side*.226);
  spots=[];
  const planks=rect(-150,-5,300,12,4,'#5d260e',penLine('#472115',2))+
   rect(-151,-7,302,11,4,g('shelf'),penLine('#773b1a',1.5))+line('M-147 -5H147','#ffde8b',2)+
   ellipse(-143,0,2.2,2.2,'#502915')+ellipse(143,0,2.2,2.2,'#502915');
  for(let row=0;row<2;row++)o+=move(base,centerY+(row-.5)*gap*.757+gap*.32,gap/102,0,planks);
  for(let i=0;i<6;i++){
   let x=base+(i%3-1)*gap,y=centerY+(F(i/3)-.5)*gap*.757,has=t.order.indexOf(i)<3;
   const state=t.done.includes(i)?has?'found':'empty':peek>0?has?'look':'plain':'hidden';
   o+=straw(x,y,gap/102,state,i+1);spots.push([x,y,gap*.48,gap*.35])
  }
  return o
 }
 function fleece(){
  const room=sill-pen-(practice?26:0),s=M(room*.978,(r-l)*.817,416),ax=c,ay=sill-s*.06;
  let o=ground(ax,ay,s)+artAt('sheep',ax,ay,s);
  const pattern=[[-.242,-.238],[-.333,-.439],[-.242,-.726],[0,-.826],[.242,-.726],[.333,-.439],[.242,-.238]];
  spots=[];
  for(let [i,[x,y]] of pattern.entries()){
   const px=c+x*s,py=ay+y*s,k=M(100,s*.27);
   spots.push([px,py,k*.49,k*.49]);
   if(t.done.includes(i)){o+=shine(px,py,7);continue}
   o+=ellipse(px,py+3,k*.474,k*.47,'#532810',.46)+ellipse(px,py,k*.464,k*.46,'#ffdb66')+ellipse(px,py,k*.418,k*.416,'#1b937b');
   o+='<g class="barnIdle woolIdle" style="animation-delay:-'+(i/3)+'s">'+artAt('wool',px,py+k*.38,k*.805)+shine(px+k*.266,py-k*.246,5)+'</g>'
  }
  if(anchor!==null){
   const [x,y,rx]=spots[anchor];
   o+=ellipse(x,y,rx*.93,rx*.93,'#12274d',.71);
   o+=line('M'+(x-11)+' '+y+'l8 9 17 -20','#17433c',9)+line('M'+(x-11)+' '+y+'l8 9 17 -20','white',4)
  }
  if(!calm&&trail.length>1)o+=line('M'+trail.map(p=>p.join(' ')).join(' L'),'#fffacc',4);
  return o
 }
 function bucket(x,y,k,f){
  let o=ground(0,-2,163)+artAt('pail',0,0,147,155);
  if(f>0){
   let rx=42+f*16,ry=7+f*13,cy=-114-f*13;
   o+=ellipse(0,cy,rx,ry,g('foam'))+ellipse(-18,cy-2,20,4,'white',.75);
   for(let j=0;j<6;j++)o+=ellipse(20+j*4,cy+sin(j*2)*4,1+j%3,1+j%3,'white',.92)
  }
  return move(x,y,k,0,o)
 }
 function cow(){
  const s=M((sill-pen-(practice?26:0))*.945,(r-l)*.715,372),by=sill-12;
  const ax=c-s*.18,px=c+s*.332,k=s/300;
  let o=ground(ax,by,s)+'<g class="barnIdle">'+artAt('cow',ax,by,s)+'</g>';
  o+=bucket(px,by+6,k,taskCount(t)/6);
  if(fx&&fx.ttl>0){
   const age=1-fx.ttl/.63;
   if(!calm)for(let j=0;j<3;j++){
    const y=-217+M(96,X(0,(age-j*.07)*190));
    if(y<-121)o+=move(px,by+6+y*k,k*(1-j*.16),0,path('M0 -11 Q-6 -2 -6 2 A6 6 0 0 0 6 2 Q6 -2 0 -11','#fffdf3',penLine('#aae2ee',1.5)))
   }
   for(let j=0;j<7;j++)o+=ellipse(px+(j-3)*k*11,by-k*(119+sin(PI*age)*(j%3+1)*14),3*k,5*k,'white')
  }
  return o
 }


 function milkDial(){
  const [x,y,w,h]=deck,{mid,half}=milkZone(t),gx=x+22,gy=y+52,gw=wide?w-250:w-44;
  primary=wide?[x+w-205,y+14,189,60]:[x+16,y+81,w-32,53];
  const value=1-Math.abs(charge%2-1),xx=gx+gw*value;
  const two=tapMilk()||owner==='switch';
  const now=owner!==null&&Math.abs(value-mid)<=half;
  const title=two?(owner===null?'Tap to start':now?'Tap now!':'Tap again in green'):now?'Let go now!':owner!==null?'Release in green!':'Hold, then release in green';
  let o=label(gx+gw/2,y+26,title,18)+rect(gx-3,gy-3,gw+6,25,13,brown)+rect(gx,gy,gw,19,10,g('gold'))+
    rect(gx+gw*(mid-half),gy,2*half*gw,19,3,g('mint'),penLine('#056746',1.5))+
    line('M'+(gx+mid*gw-6)+' '+(gy+10)+'l4 4 8 -9','white',3)+
    rect(xx-2,gy-1,4,21,2,'white',penLine(brown,1.5))+group(xx,gy,path('M-9 -9H9L0 6Z','white',penLine(brown,2)));
  const text=two?(owner===null?'Start':'Stop'):owner===null?'Squeeze':'Let go!';
  o+=key(primary,text,owner!==null);tell(title,two?(owner===null?'Tap to start milking':'Tap to stop milking'):owner===null?'Hold to milk':'Release in green');
  return o
 }
 function lower(){
  let [x,y,w,h]=deck,o=card(x,y,w,h);
  if(t.id==='cow')return o+milkDial();
  let title=t.id==='hen'?(peek>0?'Remember the eggs!':'Tap the nests with eggs'):'Swipe across the wool';
  let desc=t.id==='hen'?(peek>0?'The straw will cover them soon':t.misses?'Keep looking. Three are hidden!':'Find all three without a miss'):'Use 3 swipes for a bonus, or tap each puff';
  if(t.id==='sheep'&&tapWool()){
   title=anchor===null?'Tap a puff to start':'Tap the other end';
   desc=anchor===null?'Join two puffs. Try just 3 lines!':'Same puff again for one snip'
  }
  const spoken=peek>0?' Eggs in nests '+t.order.slice(0,3).map(n=>n+1).join(', ')+'.':
   ' '+taskCount(t)+' of '+taskTotal(t.id)+(t.id==='hen'?' eggs found.':' puffs clipped.');
  tell(title+(peek>0?'':'.')+spoken+' '+desc,'');
  return o+label(c,y+24,title,20)+label(c,y+50,desc,wide?17:14,blue)
 }
 function feedback(){
  if(!fx||fx.ttl<=0)return '';
  let pos=t.id==='cow'?c+M((r-l)*.23,181):fx.x,py=t.id==='cow'?pen+(sill-pen)*.29:fx.y-40;
  const age=1-fx.ttl/.63;
  if(!calm)py-=age*23;
  pos=clamp(pos,l+61,r-61);
  const note={egg:'Found it!',wool:'Snip!',empty:'Just hay',perfect:'Perfect! +2',splash:'+1 splash'}[fx.kind];
  let o=tag(pos-57,py-17,114,34,fx.kind==='empty'?'paper':'gold')+label(pos,py,note,17);
  if(fx.kind!=='empty'&&!calm)for(let i=0;i<6;i++){
   const a=i*PI/3;o+=shine(pos+cos(a)*(50+age*30),py+sin(a)*(19+age*26),8-age*6)
  }
  return o
 }


 function result(){
  const {item,stars,amount,bonus,xp}=reward;
  const w=330,h=385,k=M((r-l)/w,(b-u-6)/h,1.31),x=c-k*w/2,y=u+(b-u-k*(h+6))/2;
  let o=card(0,0,w,h,26);
  o+=label(165,36,reward.leveled?'Level up! +10 coins':stars===3?'Barn star!':'Good work!',reward.leveled?22:27);
  o+=rect(15,60,300,142,18,g('ocean'),penLine(brown,3))+ground(165,177,146)+artAt(t.id,141,176,113)+artAt(t.id==='cow'?'fullPail':item,200,181,78,76);
  for(let j=0;j<3;j++)o+=starToken(165+(j-1)*49,199-(j===1?10:0),j===1?27:21,j<stars);
  o+=shine(68,138,9)+shine(253,107,12);
  const title=practice?'Practice complete':'+'+amount+' '+reward.name+' · +'+xp+' XP';
  const sub=practice?'No goods used or earned':reward.grain?'Grain mix +1 for tomorrow':bonus?'Perfect round! +1 bonus included':'Your goods are in your bag';
  o+=label(165,248,title,title.length>22?16:20)+label(165,279,sub,17,blue);
  o+=key([19,307,292,55],'Back to barn');
  primary=[x+19*k,y+307*k,292*k,55*k];
  tell(title+'. '+stars+(stars===1?' star. ':' stars. ')+sub,'Back to barn');
  return rect(0,0,W,H,0,'#140b19','opacity=".49"')+move(x,y,k,0,o)
 }
 function tell(message,caption){
  if(tipText!==message){tipText=message;hint.textContent=message}
  if(caption&&action.getAttribute('aria-label')!==caption)action.setAttribute('aria-label',caption)
 }
 const pending=()=>!practice&&!reward&&taskCount(t)===taskTotal(t.id);
 function pendingCard(){
  const w=M(356,r-l),h=175,x=c-w/2,y=(u+b-h)/2;
  primary=[x+16,y+95,w-32,62];
  const title=saveIssue==='changed'?'A newer farm is open':canSave?'Ready to collect':'Finished · Saving paused';
  const sub=saveIssue==='changed'?'Reopen it in System':canSave?'Your score is safe':'Free up storage, then try again';
  tell(title+'. '+sub,'Retry save');
  return topBar()+card(x,y,w,h)+label(c,y+34,title,21)+label(c,y+69,sub,17,blue)+key(primary,'Retry save')
 }
 function collect(){
  if(!pending()||!dialog.open)return;
  reward=finishTask(t);
  if(!reward){
   // The transaction put the scored round back. Reconnect to that copy.
   const round=farm.rounds?.[t.key];
   if(!round){stop();return}
   t=round
  }else sound.play(t.id);
  draw();action.focus({preventScroll:true})
 }
 function draw(){
  if(!dialog.open)return;
  trailChanged=false;
  const image=reward?result():pending()?pendingCard():topBar()+(t.id==='hen'?eggs():t.id==='cow'?cow():fleece())+lower()+feedback();
  sprites.innerHTML='<g font-family="Trebuchet MS,Arial,sans-serif" font-weight="bold">'+image+'</g>';
  action.hidden=!reward&&!pending()&&t.id!=='cow';exit.hidden=!!reward;targets.hidden=!!reward||pending();
  if(!exit.hidden)location(exit,back);
  if(!action.hidden)location(action,primary);
  if(!reward&&!pending())buttons.forEach((el,i)=>{
    const [x,y,rx,ry]=spots[i];
    location(el,[x-rx,y-ry,2*rx,2*ry]);
    const done=t.done.includes(i),off=done||peek>0;
    if(t.id==='sheep'&&tapWool())el.setAttribute('aria-pressed',String(anchor===i));
    else el.removeAttribute('aria-pressed');
    if(el.getAttribute('aria-disabled')!==String(off)){
     el.setAttribute('aria-disabled',String(off));el.tabIndex=off?-1:0
    }
    if(done&&!el.dataset.found){
     el.dataset.found='1';
     el.setAttribute('aria-label',el.getAttribute('aria-label')+(t.id==='hen'?t.order.indexOf(i)<3?' · Egg found':' · Empty':' · Clipped'))
    }
  })
 }
 function open(id,trial,key){
  if(dialog.open||!Object.hasOwn(animals,id))return;
  firstEggs=chapter()===4&&id==='hen'&&!trial;
  practice=trial;
  t=practice?newTask(id):startTask(id,key);if(!t)return;t.key=key;
  calm=S.calm||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  action._done=null;reward=owner=fx=anchor=null;charge=0;trail=[];tipText='';
  peek=id==='hen'&&!t.done.length?(S.slow?4:2.65):0;
  targets.innerHTML='';buttons=[];
  const n=id==='hen'?6:id==='sheep'?7:0;
  for(let i=0;i<n;i++){
   const el=document.createElement('button');el.type='button';
   el.setAttribute('aria-label',(id==='hen'?'Nest ':'Wool puff ')+(i+1));
   el.addEventListener('click',e=>{if(e.detail===0&&!e.pointerType)pick(i)});
   el.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||peek>0||owner!==null||reward||t.done.includes(i))return;
    e.preventDefault();
    if(id==='sheep'&&!tapWool()){owner=e.pointerId;trail=[pointerXY(e)];dialog.setPointerCapture?.(owner)}
    pick(i)
   });
   buttons.push(el);targets.append(el)
  }
  if(!practice)save();
  dialog.showModal();layoutBoard();lastFrame=0;
  (pending()||id==='cow'?action:exit).focus({preventScroll:true})
 }
 function stop(){
  if(!dialog.open)return;
  owner=null;trail=[];dialog.close();targets.innerHTML='';stage.innerHTML='';sprites.innerHTML='';
  lastFrame=0;if(!practice)save();
  if(firstEggs)return chapter()===5?growing.friends():growing.hen();
  ranch.animal(t.key)
 }
 // The first tap marks a start. Both input styles use the same hit radius
 // and each completed line counts as a single stroke.
 function crossed([ox,oy],[x,y]){
  const dx=x-ox,dy=y-oy,ids=[];
  for(let i=0;i<spots.length;i++){
   const [px,py,rx]=spots[i],a=clamp(((px-ox)*dx+(py-oy)*dy)/(dx*dx+dy*dy||1),0,1);
   if(Math.hypot(px-ox-dx*a,py-oy-dy*a)<=X(rx,hit*.5)&&!t.done.includes(i))ids.push(i)
  }
  return ids
 }
 function pick(i){
  if(!dialog.open||reward||pending()||peek>0||t.done.includes(i))return;
  if(t.id!=='sheep'||!tapWool())return tap(i,true);
  if(anchor===null){anchor=i;draw();return}
  const from=anchor;anchor=null;
  const along=from===i?[]:crossed(spots[from],spots[i]).filter(j=>j!==i);
  tap(i,true,along)
 }
 function tap(n,first,along=[]){
  if(!dialog.open||peek>0||reward)return;
  const kind=barnMove(t,n,first);if(!kind)return;
  for(const id of along)barnMove(t,id,false);
  const point=spots[n]||[c,sill];
  fx={kind,x:point[0],y:point[1],ttl:.63};
  if(taskCount(t)===taskTotal(t.id)){
   owner=null;trail=[];
   if(practice){
    const stars=taskStars(t);
    reward={id:t.id,item:animals[t.id].item,stars}
   }else return collect();
   sound.play(t.id);
   draw();action.focus({preventScroll:true});return
  }
  if(!practice)save();draw()
 }
 function milkStart(token){
  if(!dialog.open||t.id!=='cow'||owner!==null||reward)return;
  charge=0;owner=token;draw()
 }
 function release(token,commit){
  if(!dialog.open||owner===null||(token!=null&&token!==owner))return;
  owner=null;trail=[];
  const n=1-Math.abs(charge%2-1);charge=0;
  if(commit&&t.id==='cow'&&!reward)tap(n,false);else draw()
 }
 function tick(dt){
  if(!dialog.open||reward||pending())return;
  // Static boards stay mounted. Keep the timing meter at full game speed.
  let repaint=trailChanged&&!calm;
  if(peek>0){peek=X(0,peek-dt);if(!peek)repaint=true}
  if(fx?.ttl>0){fx.ttl-=dt;if(fx.ttl<=0||!calm)repaint=true}
  if(t.id==='cow'&&owner!==null){charge=(charge+dt*(S.slow?.56:.87))%2;repaint=true}
  if(repaint)draw()
 }
 function pointerXY(e){
  const box=dialog.getBoundingClientRect();
  return [N((e.clientX-box.left)*W/(box.width||innerWidth)),N((e.clientY-box.top)*H/(box.height||innerHeight))]
 }
 function swipe(e){
  if(e.pointerId!==owner||t.id!=='sheep'||reward)return;
  const [x,y]=pointerXY(e),[ox,oy]=trail.at(-1)||[x,y];
  if(x===ox&&y===oy)return;
  trail.push([x,y]);trailChanged=true;if(trail.length>8)trail.shift();
  for(const i of crossed([ox,oy],[x,y]))tap(i,false)
 }
 function milkTap(){
  if(owner==='tap'||owner==='switch')release(owner,true);
  else milkStart('tap')
 }
 dialog.addEventListener('pointermove',swipe);
 action.addEventListener('pointerdown',e=>{
  if(reward||pending()){action._done=e.pointerId;return}
  if(!e.isPrimary||e.button!==0||t.id!=='cow')return;
  e.preventDefault();if(tapMilk())return milkTap();
  action.setPointerCapture?.(e.pointerId);milkStart(e.pointerId)
 });
 // Ignore the release click of the final squeeze. A new press is needed to leave.

 dialog.addEventListener('pointerup',e=>{swipe(e);release(e.pointerId,true)});
 for(const name of ['pointercancel','lostpointercapture'])dialog.addEventListener(name,e=>release(e.pointerId,false));
 action.addEventListener('keydown',e=>{
  if(e.key!=='Enter'&&e.key!==' ')return;
  e.preventDefault();if(e.repeat)return;
  if(reward)stop();else if(pending())collect();else if(tapMilk())milkTap();else milkStart('key')
 });
 action.addEventListener('keyup',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();release('key',true)}});
 action.addEventListener('click',e=>{
  if(reward||pending()){
   if(action._done!=null||e.detail===0){
    action._done=null;
    if(reward)stop();else collect()
   }
   return
  }
  if(e.detail!==0||e.pointerType)return;
  if(tapMilk())milkTap();else if(owner==='switch')release('switch',true);else milkStart('switch')
 });
 action.addEventListener('blur',()=>release(null,false));
 exit.addEventListener('click',stop);
 dialog.addEventListener('cancel',e=>{e.preventDefault();stop()});
 window.addEventListener('blur',()=>release(null,false));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release(null,false)});
 function pause(){
  if(!dialog.open)return;
  anchor=null;release(null,false);draw()
 }
 window.addEventListener('resize',()=>{if(dialog.open){pause();layoutBoard()}});
 return {get active(){return !!dialog.open},open,stop,tick,pause}
})();
return {
 get active(){return lakeGame.active||barnGame.active},
 pauseButtons(){if(lakeGame.active)lakeGame.release();if(barnGame.active)barnGame.pause()},
 get line(){return farm.line},
 waitingCatch,waitingRound,
 collectCatch(f){return !this.active&&waitingCatch(f)&&reel()},
 collectRound(key,t){return !this.active&&waitingRound(key,t)&&finishTask(t)},
 fishName:id=>goods[id]?.name||id,ids:speciesIds,fish:lakeFish,spots:lakeSpots,available:fishActive,legend:lakeLegend,bitePool,canHook,
 startLake(i){if(catchLimit()<1||!canFishSpot(S.fish?.spot??i))return;stopMoving();lakeGame.start(i)},
 practiceCast(){
  if(farm.line||voyage||lakeGame.active||barnGame.active)return;
  stopMoving();lakeGame.start(onOceanPier()?3:0,true)
 },
 startBarn(id,practice=false,key=id){stopMoving();barnGame.open(id,practice,key)},
 tick(dt){
  dt*=play.timing;
  if(lakeGame.active){if(lesson)lesson.time+=dt;else farm.fishTime=S.elapsed+dt;lakeGame.tick(dt)}
  else if(barnGame.active)barnGame.tick(dt)
 }
}
})();
