'use strict';
const art={
 hat:'<path fill="#efa742" d="M6 18l2-9q1-6 8-6t8 6l2 9"/><path fill="#ee6943" d="M7 12q9 3 18 0l1 7H6z"/><path fill="#ffc94f" d="M6 16q10 4 20 0c8 1 6 7 0 9q-10 4-20 0c-6-2-8-8 0-9Z"/><circle cx="23" cy="16" r="3" fill="#fff9dc"/>',
 sun:'<path stroke="#b87126" stroke-width="3" d="M16 2v3m10 1-2.2 2.2M30 16h-3m-1 10-2.2-2.2M16 30v-3M6 26l2.2-2.2M2 16h3M6 6l2.2 2.2"/><circle fill="#ffc737" stroke="#c4751a" cx="16" cy="16" r="7.8"/><path stroke="#fffaba" d="M12 15q0-3 3-3"/>',
 moon:'<path fill="#ffe384" d="M21 3C2-1-3 25 14 29q11 2 15-10C16 24 10 9 21 3Z"/><path fill="#fff" d="m24 6 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>',
 can:'<path fill="none" stroke-width="3" d="M6 12V9q1-8 10-4 4 2 3 7M7 12C-1 10 0 24 7 22"/><path fill="#43b8cc" d="M6 11h14v9l7-9 2 2-9 13H6Z"/><path stroke="#ab6527" stroke-width="4" d="m25 9 5 4"/><path stroke="#b5f3fb" d="M9 15v7"/>',
 drop:'<path fill="#55c9f4" d="M16 2C14 8 5 15 6 21c2 12 18 11 20 0 1-6-8-14-10-19Z"/><path stroke="#fff" d="M11 18q-1 4 2 6"/>',
 coin:'<circle fill="#ed9513" cx="16" cy="16.6" r="13.2"/><circle fill="#ffcb32" stroke="#fff0a1" cx="16" cy="15" r="10.6"/><path fill="#ef8c1d" stroke="#c57516" d="M14 9h4v12h-4z"/>',
 bag:'<rect fill="#a95d30" x="3" y="14" width="26" height="12" rx="3"/><rect fill="none" x="11" y="2" width="10" height="8" rx="3"/><rect fill="#e29240" x="6" y="6" width="20" height="23" rx="5"/><path fill="#21a695" d="M6 12q1-6 5-6h10q4 0 5 6l-2 3H8z"/><rect fill="#ffbe56" x="10" y="18" width="12" height="8" rx="2"/><path stroke="#fff4a6" stroke-width="4" d="M16 13v3"/>',
 menu:'<path stroke-width="3.6" d="M6 8h20M6 16h20M6 24h20"/>',
 compass:'<circle cx="16" cy="16" r="13" fill="#fff6da"/><path fill="#55a6b2" d="M24 7 19 19 8 25 13 13Z"/><path fill="#fa6544" d="M24 7 19 19 13 13Z"/>',
 sprout:'<path fill="#81c543" d="M16 21Q2 21 2 8q15-1 14 13Z"/><path fill="#4cb46e" d="M16 16Q14 3 30 3 29 16 16 16Z"/><path d="M16 14v14"/><path fill="#ce8848" d="M5 29q11-9 22 0Z"/>',
 carrot:'<path fill="#69b94a" d="m16 11 1-8 4 5 6-6-1 7 5 1-9 6Z"/><path fill="#ff9129" d="M14 9q10 0 9 9L4 30Q2 29 14 9Z"/><path stroke="#b04c18" d="m12 15 3 2m-7 4 3 2"/>',
 tomato:'<circle cx="16" cy="17" r="12" fill="#f65436"/><path fill="#75b438" d="M6 6h8l2-4 3 4 8 1-7 3 1 5-6-4-6 4 3-6Z"/><path stroke="#ffe2cb" d="M8 17v3"/>',
 corn:'<ellipse cx="18" cy="14" rx="8" ry="13" transform="rotate(31 18 14)" fill="#ffc737"/><path stroke="#cb7829" d="m16 8 9 5m-12 0 9 5"/><path fill="#83bf3e" d="M4 29Q1 16 6 10l7 13 13-6q-6 14-22 12Z"/>',
 boot:'<path fill="#b86635" d="M10 4h13l-3 13c6 0 10 3 9 8H5Z"/><path fill="#ffb44d" d="M9 3h15v5H9Z"/><path fill="#72442a" d="M5 24h24v4H5Z"/><path d="M3 11h3m-5 6h4"/>',
 heart:'<path fill="#ff6a6f" d="M16 28 4 16C-4 6 9-2 16 8 23-2 36 6 28 16Z"/>',
 basket:'<path fill="none" stroke-width="3" d="M7 16Q15-9 25 16"/><path fill="#ffae38" d="M3 13h26l-4 14H7Z"/><path d="m10 17 1 6m5-6v6m6-6-1 6"/>',
 home:'<path fill="#fff1c2" d="M5 13h22v15H5Z"/><path fill="#f5613f" d="M1 14 16 2l15 12-3 3-12-9-12 9Z"/><path fill="#38a392" d="M13 28V17h7v11Z"/>',
 barn:'<path fill="#e85737" d="M3 29V14L9 6l7-3 7 3 6 8v15Z"/><path stroke="#fff5cd" d="M9 28V15h14v13L9 15m14 0L9 28"/>',
 next:'<path fill="none" stroke="currentColor" stroke-width="4" d="m12 7 9 9-9 9"/>'
};
function icon(id){return '<svg class="ico" aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="#623e25" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+art[id]+'</svg>'}
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon);
// Touch screens may suppress a click while another finger is steering.
// Resolve HUD taps on release and consume the corresponding compatibility click.
$('#hud').addEventListener('touchend',e=>{
 const button=e.target.closest('button');
 if(!button||!e.cancelable)return;
 e.preventDefault();
 const t=e.changedTouches[0],r=button.getBoundingClientRect();
 if(t&&t.clientX>=r.left-8&&t.clientX<=r.right+8&&t.clientY>=r.top-8&&t.clientY<=r.bottom+8)button.click()
},{passive:false});
const panel=$('#panel'),content=$('#content'),messageBox=$('#messages');
let requiredSleep=false,toastId,helpUntil=8;
function tell(msg,id){
 messageBox.innerHTML=(id?icon(id):'')+msg;messageBox.classList.add('show');
 clearTimeout(toastId);toastId=setTimeout(()=>messageBox.classList.remove('show'),2300)
}
function closePanel(){
 if(panel.open)panel.close();
 requiredSleep=false;content.replaceChildren();$('#close').hidden=false;panel.className=''
}
function dialog(title,id,style=''){
 stopMoving();panel.className=style;
 $('#title').innerHTML=icon(id)+title;content.replaceChildren();
 if(!panel.open)panel.showModal();
 content.scrollTop=0
}
function note(msg){const p=document.createElement('p');p.textContent=msg;content.append(p)}
function option(id,title,subtitle,call,disabled=false){
 const row=document.createElement('button');row.disabled=disabled;row.className='choice';
 row.innerHTML=icon(id)+'<span>'+title+(subtitle?'<small>'+subtitle+'</small>':'')+'</span>'+icon('next');
 row.onclick=call;content.append(row);return row
}
function seedPanel(i){
 dialog('Choose a seed','sprout');
 seeds.forEach(({icon,name,cost,days,price},id)=>option(icon,name+(cost?'  ·  '+cost+' coins':'  ·  Free'),days+' watered nights  ·  Sells for '+price,()=>plant(i,id),farm.coins<cost));
 note('The seed price comes out of your '+farm.coins+' coins when you plant.')
}
function sleepPanel(forced=false){
 dialog(forced?'Bedtime!':'End the day?','moon');
 requiredSleep=forced;$('#close').hidden=forced;
 const thirsty=farm.beds.filter(dry).length;
 note((forced?'It’s 10 PM. Time to rest. ':'')+(thirsty?thirsty+' dry '+(thirsty===1?'plot':'plots')+' will wait until you water again.':'Watered crops grow one stage while you sleep.'));
 option('sun','Sleep until morning','Day '+(farm.day+1)+'  ·  7 AM',morning)
}
function goTo(kind){
 closePanel();travel(places.find(s=>s.kind===kind),true)
}
function riverPanel(){
 dialog('Watering can','can');note(farm.water+' of '+capacity()+' pours left. Water each plant once a day.');
 option('drop','Walk to the river','Refill at the wooden landing',()=>goTo('water'));
 if(farm.level<2)option('coin','Visit the farm stand','Shop for watering upgrades',()=>goTo('market'))
}
function marketPanel(){
 dialog('Farm stand','coin');
 const total=value();
 note('You have '+farm.coins+' coins.');
 option('basket',total?'Sell harvest  ·  +'+total:'Your basket is empty',total?items():'Bring ripe crops here to sell.',()=>{
  farm.coins+=value();farm.goods.fill(0);saveFarm();marketPanel()
 },!total);
 const cost=farm.level?150:60;
 if(farm.level<2)option('can',(farm.level?'Irrigation':'Big watering can')+'  ·  '+cost+' coins',farm.level?'All plots water themselves every day.':'Holds eight pours per refill.',()=>{
  if(farm.coins<cost)return;
  farm.coins-=cost;farm.level++;farm.water=capacity();
  if(farm.level===2)plots.forEach((s,i)=>{if(dry(farm.beds[i]))farm.beds[i].wet=true;drawBed(i)});
  saveFarm();marketPanel()
 },farm.coins<cost);
 else note('Irrigation is on. Your garden waters itself every day.');
 option('sprout','Back to the garden','Check your crops',()=>{closePanel();travel(plots[0],true)})
}
function items(){return farm.goods.map((v,i)=>v?v+' × '+seeds[i].name:'').filter(Boolean).join('  ·  ')}
function bagPanel(){
 dialog('Farm bag','bag');
 note(items()||'Harvest a ripe crop to add it to your bag.');
 option('coin',farm.coins+' coins','Walk to the farm stand  ·  Sell or upgrade',()=>goTo('market'));
 option('sprout',farm.harvest+' harvested so far','Carrot seeds are always free.',()=>{closePanel();travel(plots[Math.max(0,farm.beds.indexOf(null))],true)});
 option('barn','Visit the barn',farm.feed===farm.day?'Animals fed for today':'Feed the animals  ·  Earn 4 coins',()=>goTo('barn'))
}
function helpPanel(){
 dialog('Pennybrook Farm 3D','home');
 note('Tap a spot to walk there or use the stick. Drag the view to turn. Pinch to zoom. Tap the boot to run.');
 note('On a keyboard, move with WASD or the arrows. Hold Shift to run. Use E or space to interact.');
 note('Tap a + to plant. Water once a day, refill at the landing and sleep at the cottage. Dry crops pause. Tap the puppy for a cuddle!');
 option('hat','Customize farmer','Change your look',dressPanel);
 option('compass','Return to the path','Walk again from the starting spot',()=>{closePanel();warp(0,5.65,pi,0);saveFarm()});
 note(canSave?'Your 3D farm saves automatically in this browser.':'Saving is unavailable in this browser session.')
}
function dressPanel(){
 dialog('My farmer','hat','wardrobe');
 const thumb=document.createElement('canvas');thumb.width=144;thumb.height=164;thumb.className='portrait';content.append(thumb);
 const rows=document.createElement('div');content.append(rows);
 for(let [prop,title,colors] of [['skin','Skin',skins],['hair','Hair',hairColors],['shirt','Shirt',clothColors],['style','Style',['Short','Braids']]]){
  let el=document.createElement('div');el.className='swatches';el.innerHTML='<b>'+title+'</b>';rows.append(el);
  colors.forEach((c,i)=>{
   let b=document.createElement('button');el.append(b);
   if(typeof c==='number')b.style.background='#'+c.toString(16).padStart(6,'0');else b.innerText=c;
   b.setAttribute('aria-label',title+' '+(i+1));b.setAttribute('aria-pressed',farm.look[prop]===i);
   b.onclick=()=>{farm.look[prop]=i;changeLook();saveFarm();dressPanel()}
  })
 }
 previewLook(thumb);
 option('sprout','Back to the farm','',closePanel)
}
function formatTime(){
 const m=Math.floor(farm.minutes/10)*10,h=Math.floor(m/60);
 return (h%12||12)+':'+String(m%60).padStart(2,'0')+(h>=12?' PM':' AM')
}
const offers={water:['can','Refill'],market:['coin','Shop'],home:['moon','Sleep'],barn:['heart','Feed']};
function offer(s){
 if(!s)return ['compass','Guide'];
 if(s.kind!=='plot')return s.kind==='barn'&&farm.feed===farm.day?['heart','Visit']:offers[s.kind];
 const b=farm.beds[s.index];
 if(!b)return ['sprout','Plant'];
 if(ready(b))return ['basket','Pick'];
 if(b.wet)return [seeds[b.id].icon,'Check'];
 return farm.water?['can','Water']:['drop','Refill']
}
function updateText(sel,html){
 const el=$(sel);if(el._text!==html){el.innerHTML=html;el._text=html}
}
function refresh(active,t){
 const [id,name]=offer(active),[type,task]=goal();
 updateText('#time',icon(farm.minutes<1120?'sun':'moon')+'<span>Day '+farm.day+'<small>'+formatTime()+'</small></span>');
 updateText('#can',icon('can')+(farm.level===2?'Auto':farm.water+'/'+capacity()));
 updateText('#wallet',icon('coin')+farm.coins);
 updateText('#goal',icon(type)+task+icon('next'));
 updateText('#action',icon(active?id:type)+(active?name:'Guide'));
 updateText('#hint',t<helpUntil?(mobile?'Tap to walk  ·  Drag to look':'WASD to walk  ·  Drag to look'):'');
 $('#action').classList.toggle('near',!!active)
}
$('#close').onclick=closePanel;
panel.oncancel=e=>{e.preventDefault();if(!requiredSleep)closePanel()};
panel.onclick=e=>{if(e.target!==panel||requiredSleep)return;let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()};
$('#time').onclick=()=>goTo('home');
$('#can').onclick=riverPanel;
$('#bag').onclick=$('#wallet').onclick=bagPanel;
$('#menu').onclick=helpPanel;
$('#avatar').onclick=dressPanel;
$('#goal').onclick=()=>travel(goal()[2],true);
$('#action').onclick=()=>useNearby();
$('#center').onclick=()=>centerView();
$('#run').onclick=()=>{running=!running;$('#run').setAttribute('aria-pressed',running)};
