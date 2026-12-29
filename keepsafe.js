'use strict';
// Bedtime copies use separate storage from the active slot and never replace it.
const keepSafe=(()=>{
 let folder=null,lastError='',pending=Promise.resolve();
 const key=saveKey+'-history';
 function transaction(update){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('pennybrook-night-copies',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('farms');
   req.onblocked=req.onerror=()=>reject(Error('Open failed'));
   req.onsuccess=()=>{
    const db=req.result,tx=db.transaction('farms',update?'readwrite':'readonly'),store=tx.objectStore('farms');
    const get=store.get(key);let rows;
    get.onsuccess=()=>{
     rows=get.result||[];
     if(update)store.put(update(rows),key)
    };
    tx.oncomplete=()=>{db.close();resolve(rows)};
    tx.onabort=()=>{db.close();reject(Error('Backup failed'))}
   }
  })
 }
 function pack(raw){
  return new File(['{"game":"Pennybrook 3D","version":1,"farm":',raw,'}'],
   'Pennybrook-'+(activeSlot+1)+'-day-'+JSON.parse(raw).day+'-'+Date.now()+'-'+crypto.getRandomValues(new Uint32Array(1))[0]+'.json',
   {type:'application/json'})
 }
 async function send(handle,raw){
  const file=pack(raw),entry=await handle.getFileHandle(file.name,{create:true}),out=await entry.createWritable();
  try{await out.write(file);await out.close()}catch(e){try{await out.abort()}catch{}throw e}
 }
 function night(raw){
  const day=farm.day,handle=folder;
  pending=pending.then(async()=>{
   try{
    await transaction(rows=>[{day,raw},...rows.filter(r=>r.day!==day)].slice(0,7));
    lastError=''
   }catch{lastError='Night history is unavailable on this device.'}
   if(handle)try{await send(handle,raw)}catch{
    if(folder===handle)folder=null;
    tell('Folder paused. Check Backups & transfer.','bag')
   }
  })
 }
 async function list(main,btn,make,read,choose){
  const box=make(main,'div','nightCopies');
  await pending;
  try{
   const rows=await transaction();
   if(!box.isConnected)return;
   for(const row of rows){
    try{
     const data=read(row.raw);
     btn(box,'Day '+data.day+' · '+data.coins+' coins',()=>choose(data))
    }catch{make(box,'small','','Damaged copy skipped.')}
   }
   if(lastError||!rows.length)make(box,'small','',lastError||'Sleep to save your first night.')
  }catch{make(box,'small','','History unavailable. Try the bedtime copy.')}
 }
 function cloud(main,btn,make,back){
  make(main,'strong','sysLead','Cloud folder');
  make(main,'p','','Choose your own synced folder, such as OneDrive. On another device, use Import from Files. Each copy is separate. Use only private folders.');
  const problem=e=>{if(e.name!=='AbortError'&&main.isConnected)back('Couldn’t write that copy. Try Download my farm.')};
  if(window.showDirectoryPicker){
   if(folder)btn(main,'Stop nightly copies to '+folder.name,()=>{folder=null;back('Folder disconnected.')});
   else btn(main,'Choose folder for this session',async()=>{
    try{
     const h=await window.showDirectoryPicker({mode:'readwrite'});
     if(!main.isConnected||!canSave||!slotReady())return;
     const raw=JSON.stringify(farm);
     await send(h,raw);
     if(main.isConnected){folder=h;back('First copy written. A new copy will go to this folder at bedtime.')}
    }catch(e){problem(e)}
   })
  }
  if(navigator.canShare?.({files:[pack(JSON.stringify(farm))]})){
   btn(main,'Save to Files or iCloud Drive',async()=>{
    try{await navigator.share({files:[pack(JSON.stringify(farm))]})}catch(e){problem(e)}
   })
  }else make(main,'small','','You can also download a copy and save it to cloud storage in Files.')
 }
 return {night,list,cloud}
})();
