'use strict';
// Recorded ambience and a procedurally generated motor. Wait for a user gesture before loading or resuming audio.
// Wikimedia Commons source pages, authors and licenses are also available in the sound menu.
const sound=(()=>{
 const files={
  birds:['2f','Birds_chirping_in_a_garden','Akum20','zero'],
  river:['26','Flowing-water-100019','Fg2','pd'],
  door:['74','Door_handle_creaking','stephan','pd'],
  water:['15','Pouring_water_in_mug_in_sink','earthcalling','pd'],
  hen:['57','Hen_cluck','Edo.pt2','zero'],
  cow:['48','Mudchute_cow_1','Secretlondon','by-sa/3.0'],
  dog:['1c','Perro_ladrando','Armartinell','by-sa/4.0'],
  rain:['3d','Rain','ジダネ','pd'],
  thunder:['93','Thunder','Bidgee','by/3.0'],
  crickets:['0d','Field_cricket_unedited','Thatcher','by-sa/3.0']
 };
 const names={birds:'Birds',crickets:'Crickets',river:'River',rain:'Rain',thunder:'Thunder',dog:'Dog',cow:'Cow',hen:'Hen',door:'Door',water:'Watering can'};
 let audition=null;
 const clips={},loading=new Map(),unavailable=new Set(),loops=new Map(),lastPlayed={},key='pennybrook.3d.sound';
 let ctx,master,enabled=true,soft=false,nextCall=4,lastFlash=-1,checkIn=0,active=false;
 try{const setting=localStorage.getItem(key);enabled=setting!=='off';soft=setting==='soft'}catch{}
 const preferOgg=!!document.createElement('audio').canPlayType('audio/ogg; codecs="vorbis"');
 function status(){
  const message=$('#soundState');
  const retry=$('#retryClips');if(retry)retry.hidden=!enabled||!unavailable.size;
  for(const button of content.querySelectorAll('[data-clip]'))button.disabled=!enabled||!clips[button.dataset.clip];
  if(message)message.textContent=!enabled?'Muted on this device.':!ctx?'Tap to enable audio on this device.':
   unavailable.size?'Couldn’t load '+Array.from(unavailable).join(', ')+'. Check your connection and tap Retry.':
   loading.size?'Loading valley sounds…':Object.keys(clips).length+' of '+Object.keys(files).length+' recordings ready';
 }
 async function get(name){
  const [prefix,title]=files[name],file=title+'.ogg',path=prefix[0]+'/'+prefix+'/'+file;
  const base='https://upload.wikimedia.org/wikipedia/commons/';
  const urls=[base+path,base+'transcoded/'+path+'/'+file+'.mp3'];
  for(const url of preferOgg?urls:urls.reverse()){
   const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),13500);
   try{
    const res=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'force-cache'});
    if(!res.ok)continue;
    const data=await res.arrayBuffer();
    const clip=await new Promise((done,fail)=>ctx.decodeAudioData(data,done,fail));
    if(clip.duration>.05){clips[name]=clip;return clip}
   }catch{}finally{clearTimeout(timer)}
  }
  unavailable.add(name)
 }
 function request(name){
  if(clips[name])return Promise.resolve(clips[name]);
  if(!loading.has(name))loading.set(name,get(name).finally(()=>{loading.delete(name);status()}));
  return loading.get(name)
 }
 function level(){
  if(master)master.gain.setTargetAtTime(!enabled||document.hidden?0:soft?.26:.61,ctx.currentTime,.035)
 }
 function unlock(){
  if(!enabled||document.hidden)return;
  try{
   if(!ctx){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    ctx=new Audio();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
    for(const name of Object.keys(files))request(name);
    level()
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   active=true
  }catch{active=false}
 }
 for(const type of ['pointerdown','touchend','keydown','click'])addEventListener(type,unlock,{capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{
  if(!ctx)return;
  level();
  if(document.hidden){active=false;ctx.suspend().catch(()=>{})}
  else unlock()
 });
 function source(clip){
  const node=ctx.createBufferSource(),gain=ctx.createGain();
  node.buffer=clip;node.connect(gain);gain.connect(master);
  node.onended=()=>{node.disconnect();gain.disconnect()};
  return {node,gain:gain.gain}
 }
 // Start and fade recordings at the actual walking distance from their source.
 function blend(name,value){
  const clip=clips[name];
  if(!clip)return;
  let voice=loops.get(name);
  if(!voice&&value<.003)return;
  const t=ctx.currentTime;
  if(!voice){
   voice=source(clip);voice.node.loop=true;
   voice.gain.value=0;voice.node.start();loops.set(name,voice)
  }
  if(Math.abs((voice.level||0)-value)>.002||!value&&voice.level){
   voice.level=value;voice.gain.setTargetAtTime(value,t,.42)
  }
  if(!value&&voice.gain.value<.0005){voice.node.stop();loops.delete(name)}
 }
 const cues={birds:[.46,4],river:[.43,3],rain:[.39,3],crickets:[.28,3],door:[.51,.79],water:[.74,.96],hen:[.44,2.42],dog:[.28,1.55],cow:[.52,3.78],thunder:[.45,5.4]};
 function play(name,volume=1,button=null){
  if(!active||!enabled||!ctx||!cues[name]||unavailable.has(name))return;
  const now=ctx.currentTime;
  if(!button&&now-(lastPlayed[name]??-5)<.47)return;
  lastPlayed[name]=now;
  request(name).then(clip=>{
   if(!clip||!enabled||!active||ctx.currentTime-now>.48)return;
   const {node,gain}=source(clip),t=ctx.currentTime,[strength,len]=cues[name];
   const duration=Math.min(len,clip.duration);
   // Select the first clear section of the longer door and water recordings.
   let start=0;
   if(name==='water'||name==='door'){
    const samples=clip.getChannelData(0);
    while(start<samples.length&&Math.abs(samples[start])<.04)start++;
    start=clamp(start/clip.sampleRate-.042,0,clip.duration-duration);
   }
   gain.value=0;gain.setValueAtTime(0,t);gain.linearRampToValueAtTime(strength*volume,t+.024);
   gain.setValueAtTime(strength*volume,t+duration*.72);gain.linearRampToValueAtTime(0,t+duration);
   if(button){
    stopPreview();
    const previous=node.onended;
    audition={node,button};button.setAttribute('aria-pressed','true');
    node.onended=()=>{previous();button.setAttribute('aria-pressed','false');if(audition?.node===node)audition=null}
   }
   node.start(t,start,duration)
  })
 }
 function stopPreview(){
  if(!audition)return;
  audition.button.setAttribute('aria-pressed','false');audition.node.stop();audition=null
 }
 panel.addEventListener('close',stopPreview);
 // Filtered noise for footfalls and quiet vowel-like chatter. Use the
 // existing master bus, including Quiet, mute and page visibility.
 let stepDistance=0,voicesAt=0,noise;
 function foley(dt){
  if(!active||!enabled||!ctx||ctx.state!=='running'||document.hidden||voyage)return;
  const t=ctx.currentTime;
  if(!room&&inTown()&&farm.minutes<1200&&t>voicesAt){
   voicesAt=t+4+Math.random()*7;
   const strength=.012*(1-easeInto(3,14,Math.hypot(pos.x-townX,pos.z-townZ)));
   if(strength)for(let j=0;j<7;j++){
    const tone=ctx.createOscillator(),volume=ctx.createGain(),start=t+j*.14+(j>3?.24:0);
    tone.type='triangle';tone.frequency.setValueAtTime((j<4?167:238)+Math.random()*42,start);
    tone.frequency.linearRampToValueAtTime(j%2?155:222,start+.125);
    volume.gain.setValueAtTime(0,start);volume.gain.linearRampToValueAtTime(strength,start+.045);volume.gain.linearRampToValueAtTime(0,start+.147);
    tone.connect(volume);volume.connect(master);tone.start(start);tone.stop(start+.15)
   }
  }
  if(greenroads.driving||cycleClub.on()||lift||!moveSpeed)return;
  stepDistance+=Math.min(moveSpeed,10)*dt;
  if(stepDistance<(riding?1.07:.93))return;
  stepDistance=0;
  const boards=room?room.id!=='mine':bridgeHeight(pos.x,pos.z)>0;
  const hard=room?.id==='mine'||inTown(),wet=!room&&rains(farm.day);
  if(!noise){
   noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.19),ctx.sampleRate);
   const s=noise.getChannelData(0);for(let i=0;i<s.length;i++)s[i]=2*Math.random()-1
  }
  const tap=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain();
  const hz=riding?280:boards?395:hard?1080:wet?2100:1540;
  tap.buffer=noise;f.type='bandpass';f.Q.value=boards?5:.9;
  f.frequency.setValueAtTime(hz*(.94+.12*Math.random()),t);f.frequency.exponentialRampToValueAtTime(hz*.33,t+.11);
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(boards||riding?.18:hard?.091:.049,t+.012);
  v.gain.exponentialRampToValueAtTime(.0001,t+(wet?.18:.124));
  tap.connect(f);f.connect(v);v.connect(master);tap.start()
 }
 function update(dt){
  if(!active||!enabled||document.hidden||ctx.state!=='running'||(checkIn-=dt)>0)return;
  checkIn=.117;
  const acres=machinery.zone,at=acres?.p,now=clock+(acres?.time||0);
  const indoors=!!room,barn=room?.id==='barn',weather=forecast(farm.day);
  const wet=weather===1||weather===2,evening=easeInto(1050,1140,farm.minutes);
  const river=1-easeInto(1.6,7.1,Math.min(Math.abs(pos.x-riverX(pos.z)),Math.hypot(pos.x+21,pos.z+34),Math.abs(Math.hypot((pos.x+68)*.62,pos.z+25)-5.5)));
  const fountain=1-easeInto(1.48,6,Math.hypot(pos.x-townX,pos.z-townZ));
  const garden=voyage?0:(indoors?.073:inTown()?.19:.32)*(wet?.15:1)*(seasonIndex()===3?.31:1);
  blend('birds',garden*(1-evening));
  blend('crickets',seasonIndex()===3?0:garden*evening*.62);
  const coast=at?Math.max(1-easeInto(3,15,Math.abs(at.z-274)),at.z>=379?1-easeInto(4,40,58-at.x):0,horizon.h.pond?1-easeInto(5,17,Math.hypot(at.x+41,at.z-105)):0):0;
  blend('river',at?.38*coast:voyage?.17+Math.min(.28,moveSpeed*.025):indoors?0:.36*river+.215*fountain);
  blend('rain',wet?(indoors?.092:weather===2?.415:.278):0);
  const flash=Math.floor((now-1.65)/10);
  if(weather===2&&lastFlash!==flash&&now>1.65){
   lastFlash=flash;play('thunder',indoors?.37:.84)
  }
  if(now>=nextCall||now+20<nextCall){
   nextCall=now+9+Math.random()*11;
   const id=Math.random()>.5?'hen':'cow';
   if(barn)play(id,.77);
   else if(at){const v=1-easeInto(3,16,dist(at,{x:id==='hen'?0:-25,z:-34}));if(v>.05)play(id,.78*v)}

  }
 }
 function choose(setting){
  stopPreview();
  enabled=setting!=='off';soft=setting==='soft';
  try{localStorage.setItem(key,setting)}catch{}
  if(enabled)unlock();
  level();checkIn=0;
  show()
 }
 function label(){return enabled?soft?'Quiet':'On':'Off'}
 function show(){
  dialog('Valley sounds','speaker');
  if(requiredSleep)option('moon','Back to bedtime','',()=>{stopPreview();sleepPanel(true)});
  const p=document.createElement('p');p.id='soundState';content.append(p);status();
  for(const [mode,title,subtitle] of [['on','On','Birds, animals, weather and the river'],['soft','Quiet','A softer mix of all the sounds'],['off','Off','Mute the game']]){
   const row=option(mode==='off'?'mute':'speaker',title+(label()===title?'  ✓':''),subtitle,()=>choose(mode));
   row.setAttribute('aria-pressed',String(label()===title))
  }
  const pads=document.createElement('div');pads.className='soundSamples';
  for(const [name,label] of Object.entries(names)){
   const button=document.createElement('button');button.textContent=label;
   button.dataset.clip=name;button.setAttribute('aria-pressed','false');
   button.onclick=()=>{if(audition?.button===button)stopPreview();else play(name,1,button)};
   pads.append(button)
  }
  note('Tap a sound to listen. Tap again to stop.');
  content.append(pads);
  const retry=option('drop','Retry sounds','Reload missing recordings',()=>{
   unlock();if(!enabled||!ctx)return;
   for(const name of [...unavailable]){unavailable.delete(name);request(name)}
   status()
  });
  retry.id='retryClips';status();
  const credits=document.createElement('details'),summary=document.createElement('summary');
  summary.textContent='Recording credits';credits.append(summary);
  const info=document.createElement('p');
  info.textContent='Wikimedia Commons recordings play as loops or short excerpts with volume fades. Each recording retains its listed license.';
  credits.append(info);credits.style.padding='12px';
  for(const [,title,author,license] of Object.values(files)){
   const line=document.createElement('p');
   const link=(text,url)=>{const a=document.createElement('a');a.textContent=text;a.href=url;a.target='_blank';a.rel='noreferrer';line.append(a)};
   link(title.replaceAll('_',' '),'https://commons.wikimedia.org/wiki/File:'+title+'.ogg');
   line.append(' · '+author+' · ');
   if(license==='pd')line.append('Public domain');
   else if(license==='zero')link('CC0','https://creativecommons.org/publicdomain/zero/1.0/');
   else link('CC '+license.toUpperCase().replace('/',' '),'https://creativecommons.org/licenses/'+license+'/');
   credits.append(line)
  }
  content.append(credits)
 }
 // Short filtered bursts of noise repeat at engine speed, through the
 // existing volume control. Disconnect the looping source when parked.
 let engine;
 function motor(speed,working=false,voice=1){
  if(speed==null){
   if(engine){
    const t=ctx.currentTime,old=engine;
    old.gain.gain.setTargetAtTime(0,t,.04);old.node.stop(t+.21);engine=null
   }
   return
  }
  if(!active||!enabled||!ctx||document.hidden||ctx.state!=='running')return;
  if(engine&&engine.voice!==voice)motor(null);
  if(!engine){
   const size=Math.floor(ctx.sampleRate*.4),buffer=ctx.createBuffer(1,size,ctx.sampleRate),samples=buffer.getChannelData(0);
   const random=brushSeed(3275+voice),pulse=[0,7,9,12,8][voice]||7;
   for(let i=0;i<size;i++){
    const angle=i*2*Math.PI/size,phase=(i*pulse/size)%1;
    const thump=Math.exp(-phase*6)*Math.min(1,phase*70);
    samples[i]=(random()-.5)*(.16+thump*.82)+(.09+.113*thump)*Math.sin(angle*(14+voice*3)+.29*Math.sin(angle*pulse))+.061*Math.sin(angle*pulse*3)+.024*Math.sin(angle*46)
   }
   const node=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
   node.buffer=buffer;node.loop=true;gain.gain.value=0;
   filter.type='lowpass';filter.frequency.value=520;
   node.connect(filter);filter.connect(gain);gain.connect(master);
   node.onended=()=>{node.disconnect();filter.disconnect();gain.disconnect()};
   node.start();engine={node,gain,filter,voice}
  }
  const load=clamp(speed*.079+(working?.35:0),0,1);
  engine.filter.frequency.setTargetAtTime(395+voice*65+load*165,ctx.currentTime,.11);
  engine.node.playbackRate.setTargetAtTime(1.02-voice*.085+load-(speed>9?.17:speed>5?.1:0),ctx.currentTime,.14);
  engine.gain.gain.setTargetAtTime(.18+load*.21,ctx.currentTime,.1)
 }
 // One short drum impact per player gesture. Same volume and mute as footsteps.
 function drum(rim){
  if(!active||!enabled||!ctx||ctx.state!=='running'||document.hidden)return;
  const tap=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime;
  tap.type=rim?'triangle':'sine';
  tap.frequency.setValueAtTime(rim?510:184,t);
  tap.frequency.exponentialRampToValueAtTime(rim?236:64,t+.095);
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.16,t+.005);
  gain.gain.exponentialRampToValueAtTime(.0001,t+.21);
  tap.connect(gain);gain.connect(master);tap.start();tap.stop(t+.22)
 }
 return {update,play,label,show,motor,foley,drum}
})();
