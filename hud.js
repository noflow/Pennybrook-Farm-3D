'use strict';
const art={
 atlas:'<path fill="#ffecae" d="M2 7 11 3l10 4 9-4v22l-9 4-10-4-9 4Z"/><path fill="#85c776" stroke-width="1.3" d="M2 7 11 3l10 4 9-4v10l-10 6-8-7-10 5Z"/><path stroke="#24a8c3" stroke-width="3" d="M3 22q5-5 10 0t16-4"/><path stroke-width="1" d="M11 4v20M21 8v20"/><path fill="#f96744" d="M22 19Q11 6 22 5q11 1 0 14Z"/><circle cx="22" cy="10" r="2" fill="#fff9c9" stroke="none"/>',
 speaker:'<path fill="#51bcb5" d="M4 12h6l8-7v22l-8-7H4z"/><path d="M22 11q5 5 0 10m4-14q8 9 0 18"/>',
 mute:'<path fill="#e69a71" d="M4 12h6l8-7v22l-8-7H4z"/><path d="m22 12 7 8m0-8-7 8"/>',
 jump:'<path fill="#ffce43" d="M16 2 2 17h8v8h12v-8h8Z"/><path stroke-width="3" d="M9 30h14"/>',
 town:'<path fill="#f3c260" d="M4 14h24v15H4Z"/><path fill="#ff7451" d="M5 4h22l4 10q-3 6-7 1-4 5-8 0-4 5-8 0-4 5-7-1Z"/><path stroke="#fff3cb" stroke-width="3" d="m11 6-2 7m12-7 2 7"/><path fill="#259b8b" d="M12 29v-9h8v9Z"/>',
 talk:'<path fill="#fffcdb" d="M6 24C-5 16 3 3 16 3c18 0 21 23 0 23l-10 4Z"/><path stroke-width="3.4" d="M9 15h.2m6.8 0h.2m6.8 0h.2"/>',
 exit:'<path fill="#e59755" d="M3 3h16v26H3Z"/><path fill="#fff5d8" d="m21 6 10 10-10 10v-6H9v-8h12Z"/>',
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
const panel=$('#panel'),content=$('#content'),messageBox=$('#messages');
let requiredSleep=false,toastId,helpUntil=8;
function tell(msg,id){
 messageBox.innerHTML=(id?icon(id):'')+msg;messageBox.classList.add('show');
 clearTimeout(toastId);toastId=setTimeout(()=>messageBox.classList.remove('show'),2300)
}
function closePanel(){
 $('#panelBack').hidden=true;
 if(race)endRace();
 if(panel.classList.contains('atlas'))leaveValleyMap();
 if(panel.open)panel.close();
 requiredSleep=false;content.replaceChildren();$('#close').hidden=false;panel.className=''
}
function dialog(title,id,style=''){
 $('#panelBack').hidden=true;
 if(style==='atlas')releaseControls();else stopMoving();
 panel.className=style;panel.scrollTop=0;
 $('#title').innerHTML=icon(id)+title;content.replaceChildren();
 if(!panel.open)panel.showModal();
 content.scrollTop=0
}
function note(msg){const p=document.createElement('p');p.textContent=msg;content.append(p)}
function option(id,title,subtitle,call,disabled=false){
 const row=document.createElement('button');row.disabled=disabled;row.className='choice';row.dataset.glyph=id;
 row.innerHTML=icon(id)+'<span>'+title+(subtitle?'<small>'+subtitle+'</small>':'')+'</span>'+icon('next');
 row.onclick=()=>call();content.append(row);return row
}
function sleepPanel(forced=false){
 dialog(forced?'Bedtime!':'End the day?','moon','nightBook');
 requiredSleep=forced;$('#close').hidden=forced;
 twilight.journal(forced);
 if(chapter()===9){
  estate.bedtime();horizon.warning();
  workers.bedtime(forced);
  deliveries.bedtime();
  if(!forced&&deliveries.due())option('orders','Review deliveries','Check orders due tonight',()=>deliveries.boardPage('active'))
 }else if(play.pressure&&farm.beds.some(b=>b&&!ready(b))&&horizon.hazard(farm.day)){
  note(horizon.outlook(farm.day)+' tonight. If a crop needs care tomorrow, tap it to help it recover.')
 }
 const nextDay=option('sun','Sleep until morning','Day '+(farm.day+1)+'  ·  7 AM',morning);
 nextDay.classList.add('nightSleep');guidebook.mark(nextDay,'sleep');
 if(!forced&&memoryQuilt.ready())memoryQuilt.link();
 if(forced)option(sound.label()==='Off'?'mute':'speaker','Valley sounds  ·  '+sound.label(),'Listen or change volume',sound.show)
}
function riverPanel(bed){
 dialog('Watering can','can');note(farm.water+' of '+capacity()+' pours left. Water each plant once a day.');
 if(Number.isInteger(bed)&&!farm.water&&dry(farm.beds[bed]))option('can','Refill and return','Water bed '+(bed+1)+' after the river trip',()=>helpingHands.refill(bed));
 option('drop','Walk to the river','Refill at the wooden landing',()=>goTo('water'));
 if(!openBeds())return;
 gardenRounds.link(riverPanel);
 if(farm.gardenSpray&&!voyage)option('drop','Garden sprinkler',farm.gardenSpray.tank+' pours stored · Check row',()=>underGlass.water());
 option('fish','Go fishing','Walk to Willow Bend',()=>goTo('fish'));
 if(chapter()===9)option('fish','Ocean fishing','Walk out to the end of Pearl Pier',()=>goTo('pier'));
 option('basket','Fish journal',fishCount(),fishBook);
 if(chapter()>=8&&farm.level<2)option('coin','Walk to Copper Tools','Shop for watering upgrades',()=>goTo('tools'));
 littleMenu.tidy()
}
function items(){
 const lines=farm.goods.map((v,i)=>v?v+' × '+seeds[i].name:'');
 for(const id of produce)if(farm.pals[id].count)lines.push(farm.pals[id].count+' × '+(id==='cow'?'Milk':id==='hen'?'Egg':'Wool'));
 for(const name of packed())lines.push(farm.crate[name]+' × '+name);
 return lines.filter(Boolean).join('  ·  ')
}
function helpPanel(){
 if(chapter()<9)return growing.help();
 dialog('Pennybrook Farm 3D','home');
 guidebook.links();
 simpleUI.setting(helpPanel);easyTap.setting(helpPanel);
 horizon.link();horizon.settingsLink();
 option(sound.label()==='Off'?'mute':'speaker','Valley sounds  ·  '+sound.label(),'Change volume or mute',sound.show);
 if(easyTap.on||simpleUI.on)note('Walk up to something. Tap it or use the big round button. Nearby helps you choose when things are close together.');
 if(simpleUI.on)note('Open Menu for your bag, map and quest log. Start walking to see the running boot. The big round button changes when you get close to something.');
 note('Hold a crop, animal, tractor or building to look closer. Follow the sign south of the garden to Broad Acres.');
 note('Hold the stick to walk. Drag the view to turn. Pinch to zoom. Tap the boot to run. Use the yellow arrow to jump.');
 note('Tap the little round map to see the whole valley. Your arrow points the way you face. Pink dots show neighbours and gold stars mark places to explore. Follow the blue trail to your stop.');
 note('Build a stable in Design, then buy a horse at Copper Tools. Tap the horse to ride and the boot to gallop. Find Honey Meadow to unlock farm hives.');
 note('On a keyboard, move with WASD or the arrows. Hold Shift to run, press Space to jump and E to interact. Q opens the quest log, G opens Design and M opens the map. Press H to ride or hop off.');
 note('Walk up to a + and tap it to plant. Water once a day, refill at the landing and sleep at the cottage. Dry crops pause. Tap the puppy for a cuddle!');
 note((simpleUI.on?'Open Menu, then Farm and Crop fields':'Use Crop fields in your bag')+' to add plots. Walk west between fields to grow fruit trees. Sell at Harvest Market across the bridge. Visit Willow Bend for fishing and Sunny Barn for animal games.');
 estate.link();
 option('axe','Gather & craft',(simpleUI.on?'Open Menu, then Build':'Open the bag')+' or press R. Tap a material to find it.',()=>craftBook());
 option('build','Design farm','Move buildings and decorate',openStudio);
 option('atlas','Valley map','Tap a place or neighbour for directions',openValleyMap);
 option('compass','Explore the valley','Find six landmarks',trailPanel);
 option('town','Town guide','Shops and neighbours',townPanel);
 option('dog','My animals','Friendship and daily care',()=>carePanel(true));
 option('hat','Customize farmer','Change your look',dressPanel);
 option('compass','Return to the path','Walk again from the starting spot',()=>{closePanel();if(room)selectRoom(null);warp(farmX,5.65,pi,0);saveFarm()});
 note(canSave?'Your 3D farm saves automatically in this browser.':'Saving is unavailable in this browser session.')
}
function wardrobeElement(parent,cls,text='',tag='div'){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
}
function fittingMirror(view,sample=null){
 const photo=wardrobeElement(content,'lookPreview');
 const thumb=wardrobeElement(photo,'portrait','','canvas');thumb.width=408;thumb.height=464;
 thumb.setAttribute('aria-label','Preview of your farmer');
 const controls=wardrobeElement(photo,'mirrorTools');
 const draw=()=>previewLook(thumb,false,-.22-view.turn*pi*.5,sample,view.close);
 const spin=wardrobeElement(controls,'lookTurn','↻ Turn','button');
 const zoom=wardrobeElement(controls,'lookTurn','','button');
 const label=()=>{zoom.textContent=view.close?'Full look':'Closer';zoom.setAttribute('aria-pressed',!!view.close)};
 spin.onclick=thumb.onclick=()=>{view.turn=(view.turn+1)%4;draw()};
 zoom.onclick=()=>{view.close=!view.close;label();draw()};
 label();draw();return {controls,draw}
}
function dressPanel(turn=0,message='',tab=0,close=false){
 if(!Number.isInteger(turn))turn=0;
 dismount();
 dialog('My farmer','hat','wardrobe');
 const view={turn,close},mirror=fittingMirror(view);
 if(simpleUI.on)simpleUI.returnTo(simpleUI.menu);
 if(chapter()>=8||farm.patternBook&&Object.keys(farm.patternBook).length)textiles.link(mirror,()=>dressPanel(view.turn,'',tab,view.close));
 const status=wardrobeElement(content,'fittingStatus',message);status.setAttribute('role','status');
 const tabs=wardrobeElement(content,'wearTabs'),rows=wardrobeElement(content,'outfitRows');
 const rack=document.createElement('div');rack.className='fittingRack';
 content.prepend(rack);rack.append(content.querySelector('.lookPreview'),status,tabs);
 const names={
  shirt:['Poppy','Teal','Violet','Marigold','Rose','Indigo','Sky','Linen','Moss','Blackberry'],
  denim:['Denim','Pine','Russet','Plum','Slate','Sand'],
  shoes:['Brown','Midnight','Honey','Berry','Fern'],
  scarf:['Jade','Chilli','Butter','Ocean','Pink'],
  skin:['Peach','Honey','Chestnut','Umber'],hair:['Chestnut','Gold','Black','Auburn']
 };
 const hats=['Straw','Cap','Knit','Trail','Beret','Daisies'];
 if(rareFriends.complete()||farm.look.cap===6)hats.push('Wild crown');
 const styles=['Short','Braids','Curls','Ponytail','Twin buns','Bob & clips'];
 const frames=['No glasses','Cocoa','Rose','Sea glass'];
 const groups=[
  [['cut','Clothes',cuts],['cap','Hat',hats],['badge','Flower pin',['None','Sun','Sea','Rose']],['fit','Face shape',['Classic','Round','Slim']]],
  [['shirt','Top',clothColors],['denim','Trousers',trouserColors],['scarf','Scarf',neckColors],['shoes','Boots',bootColors]],
  [['style','Hairstyle',styles],['iris','Eyes',['Natural','Blue','Green','Hazel','Violet']],['specs','Glasses',frames],['hair','Hair',hairColors],['skin','Skin',skins]]
 ];
 // A hanger stores only clothing and styling. Hair colour, complexion,
 // earned ribbons and all farming equipment belong to the current farmer.
 function snapshot(look){
  const result={};
  for(const [key,,range] of groups.flat()){
   if(key==='skin'||key==='hair')continue;
   const i=look[key];
   result[key]=Number.isInteger(i)&&i>=0&&i<range.length?i:0
  }
  if(look.print!=='plain'&&textiles.owned(textiles.design(look.print)))result.print=look.print;
  return result
 }
 function hangers(replacing=-1){
  rows.replaceChildren();
  const slots=Array.isArray(farm.hangers)?farm.hangers.slice(0,3):[],now=snapshot(farm.look);
  const failure=()=>{status.textContent='No change made. Free device storage to save.'};
  for(let i=0;i<3;i++){
   const data=slots[i],saved=data&&typeof data==='object'&&!Array.isArray(data)?snapshot(data):null;
   const same=saved&&JSON.stringify(saved)===JSON.stringify(now);
   const row=wardrobeElement(rows,'savedSuit'),top=wardrobeElement(row,'suitTitle');
   const actions=wardrobeElement(row,'suitActions');
   const label='Look '+(i+1),confirm=replacing===i;
   row.setAttribute('role','group');row.setAttribute('aria-label',label);
   function action(text,fn){
    const b=wardrobeElement(actions,'',text,'button');
    b.onclick=()=>{if(b.isConnected)fn()}
   }
   if(saved){
    if(saved.print)textiles.swatch(top,textiles.design(saved.print));
    else{
     const chip=wardrobeElement(top,'suitChip');
     chip.style.background='#'+clothColors[saved.shirt].toString(16).padStart(6,'0')
    }
    const info=wardrobeElement(top,'');
    wardrobeElement(info,'',label+' · '+cuts[saved.cut]+(same?' ✓':''),'strong');
    wardrobeElement(info,'',[textiles.design(saved.print)?.name||names.shirt[saved.shirt],hats[saved.cap],styles[saved.style],frames[saved.specs]].join(' · '),'small');
    if(same)continue;
    if(confirm)action('Cancel',()=>hangers());
    else action('Wear',()=>{
     const old=farm.look;
     farm.look={...old,...saved};if(!saved.print)delete farm.look.print;
     saveFarm();
     if(!canSave){farm.look=old;failure();return}
     changeLook();dirty=true;mirror.draw();status.textContent='Wearing '+label;hangers()
    })
   }
   action(!saved?'Save as '+label:confirm?'Yes, replace':'Replace',()=>{
    if(saved&&!confirm){hangers(i);return}
    const old=farm.hangers;
    farm.hangers=slots.slice();farm.hangers[i]=now;saveFarm();
    if(!canSave){if(old===undefined)delete farm.hangers;else farm.hangers=old;failure();return}
    status.textContent=label+' saved!';hangers()
   })
  }
  wardrobeElement(rows,'suitInfo','Save three outfits here. Your skin, hair colour and prize ribbon stay the same when you switch.')
 }
 function show(n){
  tab=n;rows.replaceChildren();
  Array.from(tabs.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
  if(tab===3)return hangers();
  for(const [prop,title,colors] of groups[n]){
   const el=wardrobeElement(rows,'swatches');el.setAttribute('role','group');el.setAttribute('aria-label',title);
   wardrobeElement(el,'',title,'b');
   colors.forEach((c,i)=>{
    const color=typeof c==='number',name=color?names[prop][i]:c;
    const b=wardrobeElement(el,color?'colorChip':'cutChip',color?'':name,'button');
    if(color)b.style.background='#'+c.toString(16).padStart(6,'0');
    b.setAttribute('aria-label',color?title+' · '+name:name);b.title=name;
    b.setAttribute('aria-pressed',(farm.look[prop]??0)===i);
    b.onclick=()=>{
     if(!b.isConnected||i===(farm.look[prop]??0))return;
     const old=farm.look[prop];
     farm.look[prop]=i;saveFarm();
     if(!canSave){
      if(old==null)delete farm.look[prop];else farm.look[prop]=old;
      status.textContent='No change made. Free device storage to save.';return
     }
     el.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed',false);
     b.setAttribute('aria-pressed',true);changeLook();mirror.draw();dirty=true;
     status.textContent=title+' · '+name
    }
   })
  }
 }
 ;['Outfit','Colours','Hair & skin','Saved'].forEach((title,n)=>{
  const b=wardrobeElement(tabs,'',title,'button');b.onclick=()=>{status.textContent='';show(n);panel.scrollTop=0}
 });
 show(tab);
 adventures.wardrobe(msg=>dressPanel(2,msg,tab,view.close));
 if(Object.values(farm.waters?.hostRibbons||{}).some(Boolean)){
  const badge=wardrobeElement(content,'hatAwards');
  wardrobeElement(badge,'','Tap a prize ribbon to wear on your hat.');
  waters.ribbons(msg=>dressPanel(view.turn,msg,tab,view.close),badge)
 }
 option('sprout','Back to the farm','',closePanel)
}
function formatTime(){
 const m=Math.floor(farm.minutes/10)*10,h=Math.floor(m/60);
 return (h%12||12)+':'+String(m%60).padStart(2,'0')+(h>=12?' PM':' AM')
}
function offer(s){
 const sale=highStreet.readyHere(s);
 if(sale)return ['coin','Serve '+who(sale.id)];
 if(s?.kind==='keeper'&&room?.id==='seeds'&&marketDay.count())return ['basket','Pay here'];
 const building=raising.label(s);if(building)return ['build',building];
 if(s?.insideStop||s?.kind==='valleyStop')return [s.art,s.title];
 if(!s)return ['compass','Guide'];
 if(s.kind!=='plot')return townOffer(s);
 const b=farm.beds[s.index];
 if(!b)return ['sprout','Plant'];
 if(soilCare.weeds(s.index))return ['weed','Weed'];
 if(ready(b))return ['basket','Pick'];
 if(b.wet)return [seeds[b.id].icon,'Check'];
 return farm.water?['can','Water']:['drop','Refill']
}
function updateText(sel,html){
 const el=$(sel);if(el._text!==html){el.innerHTML=html;el._text=html}
}
// Reuse the action button while following a path. The circle fills as
// the distance left to walk falls, including with route arrows hidden.
const stopTripButton='<svg class="ico" viewBox="0 0 40 40" aria-hidden="true">'+
 '<circle cx="20" cy="20" r="17" fill="#174e46" stroke="#104036" stroke-width="4"/>'+
 '<circle class="walkProgress" cx="20" cy="20" r="17" fill="none" stroke="#fff398" stroke-width="4" pathLength="100" stroke-dasharray="100" transform="rotate(-90 20 20)"/>'+
 '<rect x="13" y="13" width="14" height="14" rx="2" fill="white"/></svg><span>Stop</span>';
function refresh(active,t){
 const site=freeWalk.local();
 if(site)active=site;
 const striking=work?.type==='gather'&&work.tool;
 if(!striking)strikeMeter.hidden=true;
 const [id,name]=striking?[work.tool,'Strike']:site?freeWalk.action(site):offer(active),[type,task,next]=goal();
 travelHud();updateMiniMap(t);
 updateText('#time',icon(forecast(farm.day)?weatherIcon(farm.day):farm.minutes<1120?'sun':'moon')+'<span>Day '+farm.day+'<small>'+formatTime()+'</small></span>');
 updateText('#can',icon('can')+(farm.level===2?'Auto':'<span style="--fill:'+Math.round(100*farm.water/capacity())+'%">'+farm.water+'/'+capacity()+'</span>'));
 updateText('#wallet',icon('coin')+(farm.coins>=10000&&innerWidth<551?Math.floor(farm.coins/1000)+'k':farm.coins));
 updateText('#goal',icon(type)+'<span>'+task+'</span>'+icon('next'));
 const guiding=!!work?.fillFor||!!work?.roundRun||!!destination?.roundStop||adventures.guiding();
 if(simpleUI.on)simpleUI.refresh(active,striking,id,name,type,task,next,guiding);
 if(guiding){
  updateText('#action',stopTripButton);
  const circle=$('#action .walkProgress'),left=work?.roundRun?0:100-adventures.progress;
  if(circle.left!==left){circle.left=left;circle.setAttribute('stroke-dashoffset',left)}
 }else if(!simpleUI.on)updateText('#action',icon(active||striking?id:'boot')+(active||striking?name:'Move closer'));
 updateText('#hint',helpingHands.routeHint(t));
 if(greenroads.driving)updateText('#action',icon('boot')+'<span>Get off</span>');
 $('#action').classList.toggle('near',!!active||greenroads.driving||guiding)
}
$('#close').onclick=closePanel;
panel.oncancel=e=>{e.preventDefault();if(!requiredSleep)closePanel()};
panel.onclick=e=>{if(e.target!==panel||requiredSleep)return;let r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closePanel()};
$('#time').onclick=()=>littleMenu.active()&&openBeds()?life.today():almanac();
$('#can').onclick=riverPanel;
$('#wallet').onclick=()=>littleMenu.active()&&openBeds()?valleyBook.bag('All',littleMenu.menu):chapter()<9?growing.bag():bagPanel();
$('#bag').onclick=()=>simpleUI.on?simpleUI.menu():bagPanel();
$('#menu').onclick=helpPanel;
$('#avatar').onclick=dressPanel;
$('#goal').onclick=()=>life.pins();
$('#action').onclick=()=>useNearby();
$('#center').onclick=()=>centerView();
$('#run').onclick=()=>{running=!running;$('#run').setAttribute('aria-pressed',running)};
