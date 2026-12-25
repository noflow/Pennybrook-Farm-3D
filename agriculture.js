'use strict';
// Field history and the mill order live alongside the rest of each farm.
// Crop IDs are shared with inventory, neighbours, the pantry and the seed shop.
const husbandry=(()=>{
 const data=farm.agriculture??={plots:{},picked:{},milled:0};
 const family=['Carrot family','Nightshades','Grasses','Brassicas','Rose family','Gourds','Brassicas','Grasses','Legumes','Daisies','Nightshades','Onion family'];
 const products=[
  {id:7,product:'Flour',icon:'flour',price:32,verb:'Grind',use:'Bake a country loaf or honey rolls'},
  {id:9,product:'Sunflower oil',icon:'sunOil',price:48,verb:'Press',use:'Roast crispy potatoes'}
 ];
 Object.assign(art,{
  wheat:'<g transform="rotate(31 16 16)"><path stroke="#925320" stroke-width="3" d="M16 15v16"/><path fill="#ffc849" d="M16 2Q9 7 16 12Q23 7 16 2ZM16 15Q8 15 8 7Q16 8 16 15ZM16 15Q24 15 24 7Q16 8 16 15ZM16 22Q8 22 8 14Q16 15 16 22ZM16 22Q24 22 24 14Q16 15 16 22Z"/><path stroke="#fff3af" stroke-width="1.4" d="m16 5v3m-5 2 2 2m-2 5 2 2"/></g>',
  peas:'<path d="M22 8Q25 1 30 5" stroke="#40843c" stroke-width="3"/><path fill="#53ac43" d="M3 27Q3 14 20 7Q27 3 26 12Q23 29 3 27Z"/><path d="M4 27Q17 26 25 9" stroke="#ddf57d"/><g fill="#b5e853" stroke="#397931" stroke-width="1.6"><circle cx="10" cy="21" r="4"/><circle cx="16" cy="16" r="4"/><circle cx="22" cy="11" r="4"/></g>',
  potato:'<path fill="#df9843" d="M7 12C14 3 29 3 29 13Q30 23 22 23L12 24Z"/><path fill="#fac066" d="M3 23C0 16 9 8 17 12C26 17 17 28 9 28Q4 28 3 23Z"/><path d="M6 19Q8 15 11 15" stroke="#ffebae"/><path d="m14 19 1 1m-7 3h1m13-13 1 1m1 5h1"/>',
  leek:'<g transform="rotate(33 16 16)"><path fill="#409258" d="M13 18 6 5l5-1 5 7L15 2l5 1-1 9 4-7 4 2-8 12Z"/><path fill="#a2dc57" d="m13 20-3-9 5 2 4-5 1 10-1 4Z"/><path fill="#fff6d1" d="M13 18q4 3 7 0v9q-3 5-7 0Z"/><path stroke="#fff9d2" d="M15 21v5"/></g>',
  flour:'<path fill="#fffcdf" d="M10 10 7 4l7 1 4-2 7 2-4 6q9 9 5 17H6q-4-10 4-18Z"/><path fill="#e4853d" d="M9 9h14v4H9z"/><path fill="#4eac92" d="M6 19h20v6H6Z" stroke="none"/><circle fill="#ffdb69" cx="16" cy="21" r="5"/><path d="M16 18v6m-2-4 2 2 2-2" stroke-width="1.3"/>',
  sunOil:'<path fill="#e6faf7" d="M12 4h8v6q5 3 5 6v11q-8 4-18 0V16q1-4 5-6Z"/><path d="M10 15h12v11H10Z" stroke="none" fill="#ffb30c"/><rect fill="#b86a30" x="11" y="2" width="10" height="5" rx="1.5"/><path d="M10 16v7" stroke="white"/><circle fill="#ffef80" cx="17" cy="21" r="4"/>'
 });
 function bakedIcon(name){
  const rolls=name==='Honey rolls';
  return '<ellipse fill="#7ccbbf" cx="16" cy="21" rx="15" ry="8"/>'+
   (rolls?[[16,13],[10,19],[22,19]].map(([x,y])=>'<g transform="translate('+x+' '+y+')"><ellipse fill="#ea8b32" rx="7" ry="6"/><path d="M-4-1q1-3 5-2" stroke="#ffdf79"/></g>').join(''):
   '<path fill="#df822e" d="M4 17C6 6 24 6 28 15Q31 25 16 25T4 17Z"/><path d="m10 12 3 4m3-6 3 4m3-3 2 3" stroke="#ffdea5" stroke-width="3"/>')
 }
 const gift=()=>!data.claimed;
 const history=i=>data.plots[i]||[];
 function bonus(i,id){
  const recent=history(i);
  return recent.length===2&&recent.every(prev=>family[prev]!==family[id])
 }
 function collect(i,manual,beds=farm.beds,slot=i){
  const b=beds[slot];
  if(!ready(b))return {amount:0};
  const {id}=b,extra=bonus(i,id),meal=manual&&farm.fullHarvests>0;
  const amount=1+Number(meal)+Number(extra);
  if(meal)farm.fullHarvests--;
  const last=history(i).at(-1);
  data.plots[i]=extra?[]:last!=null&&family[last]!==family[id]?[last,id]:[id];
  data.picked[id]=(data.picked[id]||0)+1;
  farm.harvest++;farm.goods[id]+=amount;beds[slot]=null;
  return {amount,meal,extra}
 }
 function rotationFlag(root){
  rod(root,0x734429,[-.608,.19,.578],[-.608,.625,.578],.02,5);
  box(root,0x0a7469,-.516,.533,.578,.218,.158,.055);
  for(const s of [1,-1]){
   box(root,0xffec85,-.513,.536,.578+s*.034,.107,.032,.015);
   box(root,0xffec85,-.513,.536,.578+s*.034,.032,.103,.015)
  }
 }
 // Deterministic geometry keeps the valley's random stream unchanged on reload.
 // Four watered nights for wheat, peas and leeks. Sunflowers and potatoes take five.
 function drawCrop(root,id,age){
  const ripe=age>=seeds[id].days;
  function leaf(p,x,y,z,angle,length,color,bend=.34,wide=1){
   const g=group(p,x,y,z);g.rotation.y=angle;
   shape(g,leafBlade(id===7||id===11?2:1),color,0,0,0,length,length,length*wide).rotation.z=bend
  }
  function bloom(p,x,y,z,r,col,heart){
   const g=group(p,x,y,z);g.rotation.x=-.69;
   for(let j=0;j<5;j++){
    const a=j*tau/5;
    gem(g,col,r*Math.sin(a),r*Math.cos(a),0,1.47*r,1.52*r,r,1)
   }
   oval(g,heart,0,0,.035,r*1.36,r*1.36,r*.89,7)
  }
  if(id===7){
   for(let j=0;j<16;j++){
    const a=j*2.41,x=(j%4-1.5)*.28+.039*Math.cos(a),z=(Math.floor(j/4)-1.5)*.294+.043*Math.sin(a);
    const p=group(root,x,.168,z);p.rotation.y=a;
    const h=[0,.164,.481,.76,.952][age]*(.926+.098*Math.sin(2*a));
    p.rotation.z=.086*Math.sin(a);
    const straw=ripe?0xe7992e:age===3?0x9ab739:0x63a738;
    rod(p,straw,[0,0,0],[0,h,0],.019,5);
    for(let k=0;k<(age===1?2:3);k++)leaf(p,0,h*k*.21,0,pi*k,.133+.048*age,ripe?0xeabd47:0x7ebc31,.491,.515);
    if(age<3)continue;
    const ear=group(p,0,h-.053,0);ear.rotation.z=ripe?-.42:-.09;
    for(let k=0;k<5;k++){
     const s=k%2?-1:1;
     gem(ear,ripe?(k%2?0xffc136:0xffdf72):0xb4d557,.033*s,.046*k,0,.096,.155,.101,1).rotation.z=-s*.397
    }
    for(let k=-1;k<=1;k++)rod(ear,ripe?0xffdf80:0xa6c237,[0,.18,0],[k*.067,.34-.035*Math.abs(k),0],.009,4)
   }
   return
  }
  if(id===8&&age>1){
   for(let s of [-1,1]){
    rod(root,0xb47635,[s*.49,.17,0],[s*.46,1.31,0],.036,6);
    rod(root,0xebca7e,[s*.46,1.22,0],[s*.46,1.27,0],.042,6)
   }
   for(let j=0;j<3;j++)rod(root,0xb87d43,[-.48,.525+.342*j,0],[.48,.525+.342*j,0],.022,5)
  }
  const n=id===8?3:id===11?6:4;
  for(let j=0;j<n;j++){
   const x=id===8?(j-1)*.383:id===11?(j%3-1)*.355:(j%2?1:-1)*.293;
   const z=id===8?.12:(j<n/2?1:-1)*.284;
   const p=group(root,x,.167,z);
   if(age===1){
    for(let s of [-1,1])leaf(p,0,.022,0,s*1.57+j,.226,s>0?0x89c936:0x559b35,id===11?.733:.36);
    continue
   }
   if(id===8){
    const h=age===2?.442:age===3?.819:1.074;
    for(let i=1;i<=5;i++){
     const off=k=>.048*Math.sin(k*1.84+j);
     rod(p,0x43792e,[off(i-1),h*(i-1)/5,0],[off(i),h*i/5,0],.022,5);
     const s=i%2?-1:1;
     leaf(p,off(i),h*i/5,0,s>0?.227:2.77,.204,i%2?0x83c748:0x3a9a45,.067,1.21);
     if(i<3||age<3)continue;
     if(!ripe)bloom(p,s*.079,h*i/5,.122,.059,i%2?0xfff6ed:0xe99ee4,0xffc837);
     else{
      const pod=group(p,s*.094,h*i/5,.128);pod.rotation.z=.277*s;
      oval(pod,0x388d34,0,-.139,0,.146,.367,.095,8);
      for(let k=0;k<3;k++)oval(pod,0xbfe94b,0,-.049-k*.094,.036,.096,.099,.077,7)
     }
    }
   }else if(id===9){
    const h=[0,0,.444,.824,1.124,1.268][age]+.093*Math.sin(j*11);
    rod(p,0x48742f,[0,0,0],[0,h,0],.041,7);
    for(let k=0;k<age+1;k++)leaf(p,0,.051+k*h/(age+2),0,k*2.87+j*.461,.33,ripe?0x599e40:k%2?0x3b9236:0x7fba3c,.04,1.39);
    if(age===2)continue;
    const head=group(p,0,h,0);head.rotation.y=.28*Math.sin(j*4);head.rotation.x=ripe?.087:-.315;
    oval(head,0x699c2b,0,0,0,.35,.35,.207,9);
    if(age===3)continue;
    const r=ripe?.215:.163;
    for(let i=0;i<14;i++){
     const a=tau*i/14;
     gem(head,i%2?0xffc426:0xffdf44,r*Math.sin(a),r*Math.cos(a),.07,.131,r*1.17,.084,1).rotation.z=-a
    }
    oval(head,ripe?0x743b1a:0xb56c26,0,0,.103,r*1.5,r*1.5,.11,10);
    if(ripe)for(let i=0;i<11;i++)gem(head,0xd78c29,.103*Math.cos(i*tau/11),.103*Math.sin(i*tau/11),.149,.039,.041,.028)
   }else if(id===10){
    oval(p,0x9e5028,0,.026,0,.53,.241,.565,8);
    const h=ripe?.16:age===2?.182:.345;
    rod(p,0x5c8d2d,[0,0,0],[0,h,0],.038,5);
    for(let k=0;k<7;k++)leaf(p,0,.07+k*h/8,0,2.4*k+j,.302,ripe?(k%2?0xa49b39:0x7d8e34):k%2?0x548a32:0x79af35,ripe?-.589:.131,1.5);
    if(age===3||age===4)for(const s of [-1,1])bloom(p,s*.127,h+.106,s*.085,.071,age===3?0xc2a1fe:0xffffff,0xffbd32);
    if(ripe)for(let k=0;k<3;k++){
     const a=j+tau*k/3,v=group(p,.175*Math.sin(a),.103,.178*Math.cos(a));v.rotation.y=a;
     oval(v,0xf2b455,0,0,0,.266,.205,.244,8);
     for(const s of [-1,1])gem(v,0xb2672f,.061*s,.08,.039,.036,.029,.041)
    }
   }else{
    const h=age*.106;
    tube(p,ripe?0xf6f4c3:0xbddd76,0,h/2,0,age*.018,.022*age,h,8);
    for(let k=0;k<6;k++)leaf(p,0,h*(.78+.032*k),0,2.68*k+j*.381,age*(.137+.023*Math.sin(k)),k%2?0x3d8962:0x83ba4a,.446+.236*Math.sin(k),.58)
   }
  }
 }
 // The counter and its ready signal are part of the existing movable windmill.
 let millSpot,signal;
 function dressMill(m){
  for(const [y,r,c] of [[.144,1.969,0x876447],[.32,1.951,0xb6875a],[2.254,1.706,0xa15b32],[4.282,1.516,0x9c5533],[5.892,1.469,0xcd5531]])
   tube(m,c,0,y,0,r-.023,r,.179,12);
  const shop=group(m,0,0,1.88);
  box(shop,0x5d3626,0,1.112,-.058,1.522,2.21,.174);
  for(let i=-3;i<=3;i++)box(shop,0x207865,i*.183,.961,.047,.173,1.84,.106);
  for(let s of [-1,1]){
   box(shop,cream,s*.734,1.013,.042,.136,2.015,.21);
   box(shop,timber,0,.878+s*.561,.122,1.342,.136,.086);
   lantern(shop,1.028*s,1.602,-.417);
   const sack=group(shop,1.11*s,0,-.263);sack.rotation.y=.2*s;
   oval(sack,0xe0ac64,0,.32,0,.576,.725,.526,9);
   tube(sack,0x89502b,0,.614,0,.126,.17,.075,8);
   tube(sack,0xf3d59d,0,.705,0,.226,.114,.147,8);
   oval(sack,0xffc461,0,.773,0,.361,.12,.349,8);
   box(sack,0xffedbf,0,.332,.236,.271,.249,.043);
   for(let j=-1;j<=1;j++)oval(sack,0x9d5d28,j*.054,.332,.266,.04,.109,.029,6).rotation.z=-.31*j
  }
  oval(shop,0xf6bd43,.398,1.088,.193,.161);
  for(let i=-4;i<=4;i++)box(shop,i%2?0x138777:cream,i*.233,2.316,-.021,.23,.113,.902).rotation.x=.226
 }
 function attachMill(m){
  board(m,'WINDMILL',0,1.919,2.031,1.644,.474,0x286056);
  signal=group(m,0,1.038,2.073);
  box(signal,0xffdb54,0,0,0,.613,.49,.048);
  box(signal,0x077467,-.103,-.031,.038,.202,.074,.071,-.728);
  box(signal,0x077467,.054,.023,.038,.339,.074,.071,.819);
  bake(signal,false);
  millSpot=spot('mill',millSite.x,millSite.z+2.58,1.62,2.28);
  Object.assign(millSpot,{model:m,placeName:'Windmill'});
  refreshMill()
 }
 function refreshMill(){signal.visible=millReady()}
 function approach(site,access,live=false){
  // Prefer the counter, then look on all sides of older, decorated farms.
  for(const d of [2.58,2.28,2.98])for(const lateral of [0,1,-1,1.85,-1.85]){
   for(const [dx,dz] of [[lateral,d],[-d,lateral],[d,lateral],[lateral,-d]]){
    const x=site.x+dx,z=site.z+dz;
    if(access(x,z)===2&&(!live||valleyWalkable(x,z)))return {x,z}
   }
  }
 }
 function positionMill(){
  const at=approach(millSite,yardAccess(farm.yard),true);
  Object.assign(millSpot,at||{x:millSite.x,z:millSite.z+2.58},{blocked:!at})
 }
 function blockedMill(){
  dialog('Windmill path','mill','farmBook');
  note('Leave a clear path to one side of the windmill. Any order inside will wait for you.');
  option('build','Design farm','Move the windmill or clear a path',openStudio);
  option('sprout','Crop fields','Check your farm',fieldPanel)
 }
 function tapMill(x,y){
  if(room||dist(pos,millSite)>14||pinObscured(millSpot)||!millSpot.model.visible)return false;
  const q=project(millSite.x,1.92,millSite.z+2.04);
  const side=project(millSite.x+.85,1.92,millSite.z+2.04);
  if(!q.visible||pos.z<millSite.z+1.8||Math.abs(q.x-x)>Math.max(19,Math.abs(q.x-side.x))||Math.abs(q.y-y)>Math.max(16,.39*Math.abs(q.x-side.x)))return false;
  travel(millSpot,true);return true
 }
 const millReady=()=>!!data.job&&farm.day>=data.job.due;
 function millStatus(){
  if(!data.job)return 'Crop guide and windmill';
  const p=products.find(p=>p.id===data.job.id);
  return p.product+(millReady()?' ready to collect':' ready tomorrow')
 }
 function el(parent,tag,cls,html){
  const node=document.createElement(tag);node.className=cls;node.innerHTML=html;parent.append(node);return node
 }
 function action(parent,cls,html,click,disabled=false){
  const node=el(parent,'button',cls,html);node.disabled=disabled;
  node.onclick=()=>{if(node.isConnected&&panel.open&&!node.disabled)click()};
  return node
 }
 function millArt(){
  // A little windmill in the same colours as the building in the valley.
  return '<svg class="grainMill" viewBox="0 0 116 115" aria-hidden="true">'+
   '<path fill="#9ec65b" d="M0 104Q71 76 116 96V115H0Z"/><path fill="#6ea650" d="M0 95Q80 95 116 110V115H0Z"/>'+
   '<path fill="#f8db96" d="M39 46H77L87 106H29Z"/><path fill="#dba462" d="M67 46H77L87 106H74Z"/>'+
   '<path fill="#b34e29" d="M29 46Q58-1 87 46Z"/><path fill="#ed7542" d="M29 46Q58-1 69 46Z"/>'+
   '<path stroke="#654631" stroke-width="4" d="M30 46H86M33 76H82"/><path fill="#1d7567" d="M49 106V91a9 9 0 0 1 18 0v15"/><circle fill="#ffe6a3" cx="62" cy="96" r="1.8"/>'+
   '<g class="grainSails">'+[0,90,180,270].map(a=>'<g transform="rotate('+a+' 58 45)"><rect x="57" y="1" width="3" height="44" rx="1" fill="#613b2d"/><path fill="#fffadf" d="M60 2h10l-3 30h-7Z" stroke="#995b32" stroke-width="1.5"/><path d="M60 12h9m-9 10h8" stroke="#cf964a" stroke-width="2"/></g>').join('')+
   '<circle fill="#d65432" stroke="#723923" stroke-width="2" cx="58" cy="45" r="6"/></g></svg>'
 }
 function millPanel(status=''){
  if(room||!nearby(millSpot))return goTo('mill');
  dialog('Windmill','mill','farmBook');
  const job=data.job,done=millReady(),limit=data.milled>=6?6:3;
  const title=done?'Your order is ready!':job?'Working overnight':'From field to kitchen';
  const sub=job?(done?'Take your order home or sell it in town.':'Come back after you sleep.'):
   'Pick up to '+limit+' wheat or sunflowers. Collect your order tomorrow morning.';
  el(content,'div','grainHead','<div><strong>'+title+'</strong><p>'+sub+'</p></div>'+millArt());
  if(status)el(content,'p','grainSuccess',status);
  for(const p of products){
   if(job&&job.id!==p.id)continue;
   const seed=seeds[p.id],have=farm.goods[p.id],n=job?.qty||1;
   const card=el(content,'section','grainCard','<div class="grainFlow"><span>'+icon(seed.icon)+seed.name+'</span><b>→</b><span>'+icon(p.icon)+p.product+'</span></div>');
   el(card,'p','',p.use+' or sell for '+p.price+' coins each.');
   if(job){
    el(card,'p','grainTime',n+' × '+p.product+'  ·  '+(done?'Ready':dateOf(job.due)+' at 7 AM'));
    if(done)action(card,'grainBtn',icon('bag')+'Collect '+n+' × '+p.product,()=>{
     if(data.job!==job||!millReady()||!nearby(millSpot))return;
     pack(p.product,n);data.milled+=n;data.job=null;saveFarm();
     if(!canSave){farm.crate[p.product]-=n;data.milled-=n;data.job=job;return millPanel('Couldn’t save. Your order is still here.')}
     refreshMill();millPanel('Packed '+n+' × '+p.product+' in your bag.')
    })
   }else{
    el(card,'p','grainTime',have?'In your bag  ·  '+have+' '+seed.name.toLowerCase()+(p.id===9&&have!==1?'s':''):'Grow '+seed.name.toLowerCase()+' first. '+(p.id===7?'Sold all year.':'Buy seeds in summer.'));
    if(have){
     const row=el(card,'div','grainButtons grainQty','');
     for(let qty=1;qty<=Math.min(limit,have);qty++)action(row,'grainBtn',p.verb+' '+qty,()=>{
      if(data.job||farm.goods[p.id]<qty||!nearby(millSpot))return;
      farm.goods[p.id]-=qty;data.job={id:p.id,qty,due:farm.day+1};saveFarm();
      if(!canSave){farm.goods[p.id]+=qty;data.job=null;return millPanel('Couldn’t save. Your crops are still in your bag.')}
      refreshMill();millPanel()
     }).setAttribute('aria-label',p.verb+' '+qty+' '+seed.name)
    }
   }
  }
  const progress=el(content,'div','grainProgress','<span>'+(limit===6?'Large hopper unlocked · 6 per night':'Collect 6 items to double mill capacity')+'</span><b>'+Math.min(6,data.milled)+' / 6</b>');
  for(let j=0;j<6;j++)el(progress,'i',j<data.milled?'filled':'','');
  if(products.some(p=>foodCount(p.product)>0))option('cookpot','Go to the kitchen','Cook with your milled ingredients',()=>homeTrip('stove'));
  option('sprout','Crop fields','Plant, check your crops or buy land',fieldPanel);
  if(!job)option('town','Clover Seeds','Buy seeds in town',()=>goTo('seeds'))
 }
 function claimPack(back){
  if(!gift())return;
  const seasonal=8+seasonIndex();
  data.claimed=true;farm.stock[7]+=2;farm.stock[seasonal]++;
  saveFarm();
  if(!canSave){
   data.claimed=false;farm.stock[7]-=2;farm.stock[seasonal]--;
   note('Couldn’t save. You can try claiming the pack again.');return
  }
  back()
 }
 function giftLink(back){
  if(!gift())return;
  const crop=seeds[8+seasonIndex()],name=crop.name==='Peas'?'pea':crop.name.toLowerCase();
  action(content,'grainGift',icon('wheat')+'<span>Free seed pack<small>2 wheat + 1 '+name+' seed</small></span><b>Claim</b>',()=>claimPack(back))
 }
 function marketLink(){
  if(data.job)return;
  const crops=products.filter(p=>farm.goods[p.id]).map(p=>p.id===7?'flour':'oil');
  if(crops.length)option('mill','Visit the windmill','Make '+crops.join(' or ')+' before you sell',()=>goTo('mill'))
 }
 function fieldLinks(){
  giftLink(()=>fieldPanel('New seeds in your bag. Tap an empty plot to plant.'));
  const row=el(content,'div','grainButtons','');
  action(row,'grainBtn',icon('wheat')+'Crop guide',()=>guide());
  action(row,'grainBtn'+(millReady()?' gold':''),icon('mill')+(millReady()?'Collect':'Windmill'),()=>goTo('mill'));
  if(data.job)el(content,'p','grainTime',millStatus())
 }
 function seedChoices(i){
  if(farm.beds[i])return;
  dialog('Choose a seed','sprout','farmBook');
  const recent=history(i);
  const streak=recent.map(k=>icon(seeds[k].icon)+seeds[k].name).join(' → ');
  const detail=recent.length===2?'Pick a seed marked +1 for a bonus crop.':recent.length?'Pick a different plant family to keep your streak.':'Harvest three different plant families here in a row to earn an extra crop.';
  el(content,'div','grainHint','<strong>Plot '+(i+1)+'  ·  '+(streak||'Fresh soil')+'</strong><p>'+detail+'</p>');
  giftLink(()=>seedChoices(i));
  const grid=el(content,'div','grainSeeds','');
  seeds.forEach((s,id)=>{
   if(!availableSeed(id))return;
   const extra=bonus(i,id);
   const b=action(grid,'grainSeed'+(extra?' rotateCrop':''),icon(s.icon)+'<span>'+s.name+'<small>'+s.days+' nights'+(extra?' · +1':'')+'</small></span><b>×'+farm.stock[id]+'</b>',()=>plant(i,id),!farm.stock[id]);
   b.dataset.seed=id;
   b.setAttribute('aria-label',s.name+', '+farm.stock[id]+' seeds, '+s.days+' watered nights'+(extra?', one extra at harvest':''))
  });
  const row=el(content,'div','grainButtons','');
  action(row,'grainBtn',icon('town')+'Clover Seeds',()=>goTo('seeds'));
  action(row,'grainBtn',icon('wheat')+'Crop guide',()=>guide(i))
 }
 function guide(plot){
  dialog('Crop guide','wheat','farmBook');
  const n=seeds.filter((_,id)=>data.picked[id]).length;
  el(content,'div','grainHead','<div><strong>'+n+' / '+seeds.length+' crops grown</strong><p>Harvest three different plant families in a row on one plot. The third gives an extra crop, then you start again.</p></div>'+millArt());
  const back=()=>plot==null?fieldPanel():seedChoices(plot);
  const row=el(content,'div','grainButtons','');
  action(row,'grainBtn',icon('sprout')+(plot==null?'Crop fields':'Back to seeds'),back);
  action(row,'grainBtn',icon('mill')+'Windmill',()=>goTo('mill'));
  note('Try carrot → peas → wheat. Repeating a family still gives the usual harvest. Each crop needs water and sleep. Saved seeds work all year.');
  const uses=['Roast a carrot','Make salsa','Cook chowder','Make slaw','Blend a shake','Cook pumpkin soup','Make slaw','Mill into flour','Make pea soup','Press into oil','Roast crispy potatoes','Make leek chowder'];
  for(const [j,list] of [[-1,[0,1,2,7]],[0,[3,8]],[1,[4,9]],[2,[5,10]],[3,[6,11]]]){
   el(content,'h2','grainHeading',(j===-1?'All year':seasons[j])+(seasonIndex()===j?'  ·  In season':''));
   const grid=el(content,'div','grainGuide','');
   for(const id of list){
    const s=seeds[id],picked=data.picked[id]||0;
    el(grid,'div','grainEntry','<div>'+icon(s.icon)+'<strong>'+s.name+'</strong>'+(picked?'<b title="Harvested">✓</b>':'')+'</div><p>'+family[id]+'</p><small>'+s.days+' nights · '+(s.price+3)+' coins</small><small>'+uses[id]+'</small>')
   }
  }
  note('Prices are for one crop at Harvest Market. This guide counts crops you pick from now on.');
  option('town','Clover Seeds','Buy seeds in town',()=>goTo('seeds'))
 }
 return {approach,blockedMill,tapMill,products,bakedIcon,drawCrop,rotationFlag,bonus,collect,dressMill,attachMill,positionMill,refreshMill,millReady,millPanel,millStatus,gift,marketLink,fieldLinks,seedChoices,guide}
})();
