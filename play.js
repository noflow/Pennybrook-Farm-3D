'use strict';
// Difficulty belongs to the individual save, independent of career progression.
const play=(()=>{
 const prefs=farm.play??={};
 const mode=()=>[0,1,2].includes(prefs.mode)?prefs.mode:1;
 const names=['Little Farmer','Family Farmer','Farm Simulator'];
 const help=[
  'Grandma helps you. Auto steering, free fuel and service, healthy crops, no new bank fees and slower games.',
  'Choose how to steer. Normal crop care, fuel, repairs, bank fees and game timing.',
  'Start in Manual. More pests and weather damage, faster games, higher running costs and a 12% fee on new bank loans.'
 ];
 const sys=document.createElement('dialog');sys.id='system';sys.setAttribute('aria-label','System');document.body.append(sys);
 const make=(p,tag,cls,txt='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=txt;p.append(e);return e};
 function btn(p,txt,fn,cls=''){
  const e=make(p,'button',cls,txt);e.type='button';e.onclick=()=>fn();return e
 }
 const sync=()=>document.documentElement.classList.toggle('leftHand',!!prefs.left);
 sync();
 function close(){
  sys.close();lastFrame=0;dirty=true;sync();helpingHands.apply();
  if(panel.open&&$('#title').textContent==='System'){
   const desc=content.querySelector('.choice small');if(desc)desc.textContent=names[mode()]+' · Speed, controls and backups'
  }
 }
 sys.oncancel=e=>{e.preventDefault();close()};
 function sheet(label,back){
  sys.replaceChildren();sys.scrollTop=0;
  sys.setAttribute('aria-label',label);
  const h=make(sys,'div','titlebar');
  if(back)btn(h,'‹',back,'sysX').setAttribute('aria-label','Back');
  make(h,'h2','',label);
  btn(h,'×',close,'sysX').setAttribute('aria-label','Resume game');
  const main=make(sys,'div','sysPage');
  if(!sys.open)sys.showModal();return main
 }
 function open(quick=false){
  releaseControls();if(classic.active)classic.pauseButtons();sound.motor(null);
  const a=machinery.zone;
  if(a){a.stick=null;$('#acStick i').style.transform=''}
  if(quick&&littleMenu.active()){
   const menu=sheet('Pause');
   for(const [ic,name,fn] of [['boot','Keep playing',close],['menu','Kids & controls',helpingHands.settings],['build','Grown-ups',()=>open()]]){
    const b=btn(menu,'',fn,'sysMode');
    b.innerHTML=icon(ic);make(b,'span','',name)
   }
   return
  }
  const main=sheet('System');
  function change(apply,after){
   // Save the new steering choice before handing over a live pass.
   const ok=estate.saveChange(()=>{apply();return true});
   if(ok)after?.();
   open();
   if(!ok){
    const out=make(sys.querySelector('.sysPage'),'p','',estate.retry());
    out.setAttribute('role','status');sys.querySelector('.sysPage').prepend(out)
   }
  }
  make(main,'strong','sysLead','Choose your difficulty');
  names.forEach((name,i)=>{
   const b=btn(main,'',()=>{
    if(i===mode())return;
    change(()=>{
     prefs.mode=i;
     if(i!==1)farm.machinery.autoPass=i===0;
     if(i===0){estate.d.fuel=100;estate.d.wear=0;estate.d.dirt=0}
    },()=>{if(i!==1)machinery.assist(i===0)})
   },'sysMode');
   b.setAttribute('aria-pressed',String(i===mode()));
   b.innerHTML=icon(['sprout','home','tractor'][i]);
   const span=make(b,'span','',name+(i===mode()?'  ✓':''));make(span,'small','',help[i])
  });
  make(main,'strong','sysLead','Farm clock');
  const row=make(main,'div','sysRow');
  for(const n of [.5,1,2]){
   const b=btn(row,['Relaxed ½×','Normal 1×','Quick 2×'][[.5,1,2].indexOf(n)],()=>change(()=>{prefs.rate=n}));
   b.setAttribute('aria-pressed',String((prefs.rate||1)===n))
  }
  for(const [key,name] of [['left','Left-handed controls'],['plan','Morning checklist']]){
   const b=btn(main,name+' · '+(prefs[key]!==false&&(key==='plan'||prefs[key])?'On':'Off'),()=>{
    change(()=>{prefs[key]=!(prefs[key]??(key==='plan'))},()=>{sync();helpingHands.apply()})
   });b.setAttribute('aria-pressed',String(prefs[key]??(key==='plan')))
  }
  btn(main,'Kids & controls',helpingHands.settings);
  btn(main,'Backups & transfer',()=>backups());
  make(main,'small','',canSave?'Changes save with this farm. You can switch any time.':'Storage is unavailable. Download a backup before leaving.');
  btn(main,'Resume game',close,'goGreen')
 }
 // Separate modal keeps the current game, room, dialog and machinery job in place.
 const cog='<svg class="ico" viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4"><circle cx="16" cy="16" r="9"/><path d="M16 1v6m0 18v6M1 16h6m18 0h6M5 5l5 5m12 12 5 5M5 27l5-5m12-12 5-5"/></g><circle cx="16" cy="16" r="3" fill="currentColor"/></svg>';
 for(const el of [$('#angler'),$('#barnPlay'),$('#designer'),$('#roomEditor'),$('#panel .titlebar')]){
  if(!el)continue;
  const e=btn(el,'',()=>open(true),'sysCog');e.setAttribute('aria-label','System');e.innerHTML=cog;
  if(el.classList.contains('titlebar'))el.insertBefore(e,$('#close'));
  for(const type of ['pointerdown','touchstart','pointerup','touchend'])e.addEventListener(type,ev=>ev.stopPropagation())
 }
 addEventListener('keydown',ev=>{
  if(sys.open){ev.stopImmediatePropagation();return}
  if(ev.code==='KeyP'&&!ev.repeat&&!ev.altKey&&!ev.ctrlKey&&!ev.metaKey&&!ev.target.closest('input,select,textarea')){
   ev.preventDefault();ev.stopImmediatePropagation();open(true)
  }
 },true);
 const yesterday=saveKey+'.yesterday';
 function snapshot(){
  if(!canSave||!slotReady())return;
  const raw=JSON.stringify(farm);
  keepSafe.night(raw);
  try{localStorage.setItem(yesterday,raw)}catch{tell('No room for a daily backup.','bag')}
 }
 function download(data=farm){
  downloadText(JSON.stringify({game:'Pennybrook 3D',version:1,farm:data}),'Pennybrook-Farm-'+(activeSlot+1)+'-Day-'+data.day+'.json')
 }
 function downloadText(raw,name){
  const blob=new Blob([raw],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=make(sys,'a','');
  a.href=url;a.download=name;a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000)
 }
 function read(raw){
  if(!raw||raw.length>2500000)throw Error();
  const d=JSON.parse(raw,(key,v)=>{
   if(/[<>]/.test(key)||['__proto__','prototype','constructor'].includes(key)||typeof v==='string'&&/[<>]/.test(v)||typeof v==='number'&&!Number.isFinite(v))throw Error();
   return v
  });
  const count=n=>Number.isSafeInteger(n)&&n>=0;
  if(!d||!count(d.day)||!d.day||!count(d.coins)||!Array.isArray(d.beds)||![6,12,18,24].includes(d.beds.length)||
   !d.beds.every(b=>b===null||count(b.id)&&seeds[b.id]&&count(b.age))||
   ![d.stock,d.goods].every(a=>Array.isArray(a)&&a.length===seeds.length&&a.every(count))||
   ![d.x,d.z,d.minutes,d.angle,d.yaw].every(Number.isFinite)||!d.look||!d.pals?.dog||!d.horizon||
   !Array.isArray(d.machinery?.long)||!Array.isArray(d.yard?.items)||!Array.isArray(d.deliveries?.active)||
   !Array.isArray(d.ranch?.ids)||!d.ranch.ids.every(id=>d.pals[id])||!Array.isArray(d.cottage?.pieces))throw Error();
  if(d.play&&(![undefined,0,1,2].includes(d.play.mode)||![undefined,.5,1,2].includes(d.play.rate)))throw Error();
  if(d.townFair&&(!Array.isArray(d.townFair.shelf)||d.townFair.shelf.length!==3||!d.townFair.shelf.every(v=>v===null||typeof v.code==='string'&&[100,125,160].includes(v.rate))))throw Error();
  return d
 }
 function recovery(main){
  if(saveIssue==='invalid'){
   make(main,'p','','We couldn’t open Farm '+(activeSlot+1)+'. Your original save is untouched. Restore a copy in another slot or tap × to play without saving.');
   btn(main,'Download original save',()=>downloadText(openedSave,'Pennybrook-original-'+(activeSlot+1)+'.json'));
   try{
    const old=read(localStorage.getItem(saveKey+'.previous'));
    btn(main,'Restore previous copy · Day '+old.day,()=>chooseSlot(old))
   }catch{}
   let spare;
   for(let i=0;i<4;i++){
    if(i===activeSlot)continue;
    const key=slotName(i);
    try{
     const raw=localStorage.getItem(key),data=JSON.parse(raw);
     if(raw===null)spare??=i;
     if(!readableFarm(data))continue;
     btn(main,'Open Farm '+(i+1)+' · Day '+data.day,()=>{
      try{
       if(localStorage.getItem(key)!==raw)return backups('That farm changed. Check again.');
       localStorage.setItem(rootSlot+'.active',String(i));location.reload()
      }catch{backups('Could not switch farms. Check device storage.')}
     },'goGreen')
    }catch{}
   }
   if(spare!==undefined)btn(main,'Start fresh in Farm '+(spare+1),()=>{
    try{
     if(localStorage.getItem(slotName(spare))!==null)return backups('That slot changed. Check again.');
     localStorage.setItem(rootSlot+'.active',String(spare));location.reload()
    }catch{backups('Could not switch farms. Check device storage.')}
   })
  }else if(saveIssue==='changed'){
   make(main,'p','','This slot changed, perhaps in another tab. Download this farm before refreshing. You can import it into a different slot.')
  }else{
   make(main,'p','','The browser can’t save here. Download your farm before leaving. Check your device storage and browser settings.');
   if(openedSave!==undefined)btn(main,'Try saving again',()=>{saveFarm();backups(canSave?'Farm saved!':'Still unable to save here.')})
  }
 }
 function backups(msg=''){
  const main=sheet(canSave?'Farm backups':'Saving paused',open);
  if(farmSign.name())make(main,'strong','sysLead',farmSign.name()+' Farm');
  if(msg)make(main,'p','',msg).setAttribute('role','status');
  if(!canSave)recovery(main);
  btn(main,'Last seven nights',()=>{
   const book=sheet('Last seven nights',()=>backups());
   make(book,'p','','Choose a night to copy into another slot. Your current farm stays here.');
   keepSafe.list(book,btn,make,read,chooseSlot)
  });
  if(canSave)btn(main,'Cloud folder & iCloud',()=>keepSafe.cloud(sheet('Cloud copies',()=>backups()),btn,make,backups));
  try{
   const raw=localStorage.getItem(yesterday);
   if(raw){const d=read(raw);btn(main,'Restore bedtime · Day '+d.day,()=>chooseSlot(d),'goGreen')}
   else if(canSave)make(main,'small','','Your first bedtime creates a safety copy here.')
  }catch{make(main,'small','','Bedtime copy unavailable.')}
  make(main,'strong','sysLead',(saveIssue==='invalid'?'Temporary farm':'Farm '+(activeSlot+1))+' · Day '+farm.day+' · '+farm.coins+' coins');
  make(main,'p','','Save a copy to Files. On another device, open this menu and choose that file. Only use your own Pennybrook backups.');
  btn(main,'Download my farm',()=>{saveFarm();download()},'goGreen');
  const file=make(main,'input','');file.type='file';file.accept='.json,application/json';file.hidden=true;
  btn(main,'Import from Files',()=>file.click());
  file.onchange=async()=>{
   const f=file.files[0];if(!f)return;
   try{
    if(f.size>2500000)throw Error();
    const pack=JSON.parse(await f.text());
    if(!sys.open||!file.isConnected)return;
    if(pack.game!=='Pennybrook 3D'||pack.version!==1)throw Error();
    chooseSlot(read(JSON.stringify(pack.farm)))
   }catch{backups('This file could not be opened. No farms were changed.')}
  };
 }
 function chooseSlot(data){
  const main=sheet('Restore a copy',()=>backups());
  if(farmSign.name(data))make(main,'strong','sysLead',farmSign.name(data)+' Farm');
  make(main,'strong','sysLead','Day '+data.day+' · '+data.coins+' coins');
  make(main,'p','','Your current farm stays in slot '+(activeSlot+1)+'. Pick another slot, then open it from Display & saves.');
  for(let i=0;i<4;i++){
   if(i===activeSlot)continue;
   const key=slotName(i),name='Farm '+(i+1);
   let old;
   try{old=localStorage.getItem(key)}catch{return backups('Storage is unavailable. No farms changed.')}
   const write=()=>{
    try{
     if(localStorage.getItem(key)!==old)return backups('That slot changed. Please try again.');
     if(old!==null)localStorage.setItem(key+'.previous',old);
     localStorage.setItem(key,JSON.stringify(data));backups('Saved to '+name+'. '+(saveIssue==='invalid'?'Tap Open '+name+' below.':'Open it in Display & saves → Farm slots.'))
    }catch{backups('Could not save this copy. Check your device storage.')}
   };
   btn(main,name+(old!==null?' · Occupied':' · Empty'),()=>{
    if(old===null)return write();
    const check=sheet('Replace '+name+'?',()=>chooseSlot(data));
    make(check,'p','','This replaces the other farm in that slot. Keep its file first if you want to play it again.');
    btn(check,'Keep existing farm',()=>chooseSlot(data));
    btn(check,'Download existing farm',()=>{
     try{download(read(old))}catch{downloadText(old,'Pennybrook-original-'+(i+1)+'.json')}
    });
    btn(check,'Replace '+name,write)
   });
   try{
    const prior=localStorage.getItem(key+'.previous');
    if(prior)btn(main,'Recover previous '+name,()=>{
     try{chooseSlot(read(prior))}catch{backups('This previous copy couldn’t open. No farms changed.')}
    })
   }catch{}
  }
 }
 return {prefs,mode,names,open,sheet,resume:close,backups,snapshot,read,get paused(){return sys.open},
  get clockRate(){return prefs.rate||1},get timing(){return [.79,1,1.19][mode()]},
  get costs(){return [0,1,1.55][mode()]},get pressure(){return [0,4,2][mode()]}}
})();
