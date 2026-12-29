'use strict';
// Two peers exchange an invitation privately. No directory, relay, chat,
// microphone or camera. A visit can draw crops but cannot write to a farm.
const familyVisit=(()=>{
 const {page}=living;
 let session;
 function stop(){
  const s=session;session=null;
  if(s){clearTimeout(s.timer);s.conn?.close();s.pc?.close();s.guard?.disconnect()}
 }
 function menu(msg=''){
  stop();
  page('Family visits','heart',porchClub.menu,msg);
  note('With a grown-up, use two devices on the same home Wi-Fi. Each player needs the game open. Only exchange codes privately with someone you know.');
  note('A code includes connection details. Visitors can walk and wave in a little copy of your garden. Your saved farm stays private.');
  option('flower','Garden postcard','Send a little garden or open one offline',()=>postcard());
  if(!window.RTCPeerConnection)return note('This browser does not support family visits.');
  option('home','Host a visit','Give your guest an invitation',()=>start(true));
  option('boot','Join a visit','Bring a fresh invitation',()=>start(false))
 }
 const bedsHere=()=>farm.beds.slice(0,12).map(b=>b?[b.id,b.age]:null);
 const valid=beds=>Array.isArray(beds)&&beds.length<=12&&beds.every(b=>b===null||
   Array.isArray(b)&&b.length===2&&Number.isInteger(b[0])&&seeds[b[0]]&&Number.isInteger(b[1])&&b[1]>=0&&b[1]<=128);
 function postcard(msg=''){
  page('Garden postcard','flower',menu,msg);
  note('Share this garden with family. The postcard has only crops and growth stages. You can walk around it on your own.');
  const digits=bedsHere().map(b=>b?String.fromCharCode(65+b[0])+b[1].toString(36):'_').join('.');
  const out=code('G1-'+digits,'My postcard');
  option('orders','Copy postcard','Send privately to a friend',async()=>{
   out.select();try{await navigator.clipboard.writeText(out.value);tell('Postcard copied!','flower')}catch{out.focus();out.select()}
  });
  const field=code('','Paste a garden postcard');
  const show=raw=>{
   if(!/^G1-(?:[A-Z][a-z0-9]{1,2}|_)(?:[.](?:[A-Z][a-z0-9]{1,2}|_)){0,11}$/.test(raw))return postcard('Try another postcard.');
   const beds=raw.slice(3).split('.').map(t=>t==='_'?null:[t.charCodeAt(0)-65,parseInt(t.slice(1),36)]);
   if(!valid(beds))return postcard('This postcard needs different seeds.');
   visit(session={solo:true,other:{x:-2,z:2,yaw:0,wave:true}},beds)
  };
  option('boot','Open postcard','Walk in the garden',()=>show(field.value.trim()));
  option('flower','See mine','Preview your own postcard',()=>show(out.value))
 }
 function error(s){
  if(session===s&&s.playing)return menu('Your guest room closed. Both farms stayed safe.');
  if(session===s)menu('That visit couldn’t connect. Try a new invitation or open a garden postcard.')
 }
 const live=s=>s===session&&panel.open&&s.screen?.isConnected;
 function watch(s,screen){
  s.screen=screen;
  if(!s.guard){
   s.guard=new MutationObserver(()=>{if(!live(s)&&s===session)stop()});
   s.guard.observe(content,{childList:true,subtree:true})
  }
 }
 function chat(s,title){
  page(title,'heart',menu);const status=wardrobeElement(content,'','Preparing a code…','p');watch(s,status);return status
 }
 function code(value,placeholder){
  const area=wardrobeElement(content,'visitCode','','textarea');
  area.placeholder=placeholder;area.setAttribute('aria-label',placeholder);area.spellcheck=false;
  area.autocapitalize='off';area.maxLength=16000;
  if(value){area.value=value;area.readOnly=true;area.onclick=()=>area.select()}
  return area
 }
 async function make(s){
  const pc=s.pc;
  await pc.setLocalDescription(await (s.host?pc.createOffer():pc.createAnswer()));
  if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
   const done=()=>{clearTimeout(timeout);pc.onicegatheringstatechange=null;resolve()};
   const timeout=setTimeout(done,3500);
   pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')done()}
  });
  if(!live(s)||s.playing)return;
  const label=s.host?'Invitation':'Reply';
  const status=chat(s,label);
  status.textContent=s.host?'Give this code to your guest. Keep this screen open.':'Give this reply to your host. Stay here while they start the visit.';
  const area=code('PB1-'+btoa(pc.localDescription.sdp),label);
  option('orders','Copy '+label.toLowerCase(),'Private · expires in five minutes',async()=>{
   area.select();
   try{await navigator.clipboard.writeText(area.value);status.textContent='Copied. Send it only to your family.'}
   catch{status.textContent='The code is selected. Choose Copy on your device.'}
  });
  if(s.host)receive(s)
 }
 function receive(s){
  const field=code('',s.host?'Paste guest reply':'Paste host invitation');
  const btn=option('heart',s.host?'Start visit':'Make my reply','Use a code from your family',async()=>{
   if(!live(s))return;
   btn.disabled=true;
   try{
    const str=field.value.trim();
    if(!str.startsWith('PB1-')||str.length>16000)throw Error();
    const sdp=atob(str.slice(4));
    if(!/^v=0\r?\n/.test(sdp)||!/^m=application \d+ UDP\/DTLS\/SCTP webrtc-datachannel\r?$/m.test(sdp)||
      (sdp.match(/^m=/gm)||[]).length!==1||/^a=candidate:.* typ (?!host)/m.test(sdp))throw Error();
    await s.pc.setRemoteDescription({type:s.host?'answer':'offer',sdp});
    if(!s.host&&live(s))await make(s);
    else if(live(s)&&!s.playing){
     btn.textContent='Connecting…';
     clearTimeout(s.timer);s.timer=setTimeout(()=>error(s),25000)
    }
   }catch{error(s)}
  })
 }
 async function start(host){
  stop();let pc;
  try{pc=new RTCPeerConnection({iceServers:[]})}catch{return menu('This device can’t start a visit.')}
  const s=session={pc,host,other:{x:host?2:-2,z:2,yaw:0,wave:false}};
  const status=chat(s,host?'Make an invitation':'Join a visit');
  s.timer=setTimeout(()=>error(s),300000);
  pc.onconnectionstatechange=()=>{if(pc.connectionState==='failed')error(s)};
  try{
   if(host){bind(s,pc.createDataChannel('garden'));await make(s)}
   else{
    status.textContent='Paste a private invitation from your host.';
    pc.ondatachannel=e=>{if(!s.conn&&e.channel.label==='garden')bind(s,e.channel);else e.channel.close()};
    receive(s)
   }
  }catch{error(s)}
 }
 function bind(s,c){
  s.conn=c;
  const opened=()=>{
   if(!live(s))return;
   if(s.host){
    const beds=bedsHere();
    c.send(JSON.stringify({beds}));visit(s,beds)
   }
  };
  c.onclose=()=>{if(live(s))menu('Your guest room closed. Both farms stayed safe.')};
  c.onerror=()=>error(s);
  c.onmessage=e=>{
   if(!live(s)||typeof e.data!=='string'||e.data.length>512)return;
   try{
    const v=JSON.parse(e.data);
    if(!s.host&&!s.playing&&valid(v?.beds)){
     visit(s,v.beds);return
    }
    if(s.playing&&Array.isArray(v)&&v.length===4&&v.every(Number.isFinite)){
     s.other={x:clamp(v[0],-6,6),z:clamp(v[1],-6,6),yaw:v[2]%tau,wave:v[3]===1}
    }
   }catch{}
  };
  if(c.readyState==='open')opened();else c.onopen=opened
 }
 function visit(s,beds){
  if(s.playing)return;
  clearTimeout(s.timer);s.playing=true;
  fieldTrip.launch({title:s.solo?'Garden postcard':'Family garden',art:'heart',back:menu,start:[s.host?-2:2,2],setup(a){
   watch(s,a.pad);living.meadow(a);a.people=[];a.busy=true;
   a.object(0,0,g=>{
    living.cabin(group(g,0,0,-6.3));
    for(const [j,b] of beds.entries()){
     const bed=group(g,(j%4-1.5)*1.41,0,-3.34+Math.floor(j/4)*1.36);
     box(bed,0x90492c,0,.116,0,1.31,.23,1.27);
     if(b)crop(bed,b[0],b[1])
    }
    for(let i=0;i<9;i++)living.flower(g,3.66,4-i,0xff9490)
   });
   living.person(a,s.host?1:2,s.other.x,s.other.z);
   const {rig,shade}=a.people[0];let wave=0,next=0;
   a.labelText=()=>s.solo?'Postcard · playing alone':s.host?'Guest connected':'Visiting family';
   a.point(0,0,'Wave!',()=>{wave=a.time+1.52;a.praise('Hello!')},{radius:20,noStar:true,hint:'Walk together or wave'});
   a.step=()=>{
    if(s.solo||a.time<next||s.conn.readyState!=='open'||s.conn.bufferedAmount>1024)return;
    next=a.time+.086;
    s.conn.send(JSON.stringify([a.p.x,a.p.z,a.farmer.root.rotation.y,Number(wave>a.time)]))
   };
   a.mountPose=()=>({wave:wave>a.time?1:0});
   a.animate=(t,dt)=>{
    const o=s.other,p=rig.root.position,f=1-Math.exp(-dt*16);
    const speed=Math.min(4,dist(o,p)*8);
    p.x=mix(p.x,o.x,f);p.z=mix(p.z,o.z,f);
    shade.position.set(p.x,.055,p.z);rig.root.rotation.y=nearAngle(rig.root.rotation.y,o.yaw,f);
    rig.animate(dt,t,speed,false,{wave:s.solo?Math.max(0,Math.sin(t*2))**4:o.wave?1:0})
   };
   a.dispose=()=>{if(s===session)stop()}
  }})
 }
 addEventListener('pagehide',stop);
 return {menu}
})();
