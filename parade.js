'use strict';
// The ride runs in its own scene. Only an explicit Keep or Replace writes a photo.
const ribbonRides=(()=>{
 const {d}=waters,ids=['tulip','jam','jack','bell'],gate=()=>waters.visits();
 const design=n=>textiles.design(ids[n]),won=n=>textiles.owned(design(n));
 const ride=n=>['Flower cart','Farm tour','Hayride','Sleigh ride'][n];
 const guest=i=>waters.request(i).name;
 // Static fairground decorations are folded into the yard's single scenery mesh.
 function decorate(g,n){
  const colours=[[0xe95183,0xffba48,0xfff4e0],[0xd9433c,0xf8edd3,0x069078],
    [0xe56022,0xf7b231,0x8a3342],[0xd33e46,0xffe9aa,0x12675b]][n];
  const r=brushSeed(8302+n),ice=n===3;
  for(let j=-7;j<=7;j++){
   const x=j*3.8,s=.53+r()*.53,z=-15-r()*4;
   horizonPine(g,x,z,s,j);
   if(ice)for(let k=0;k<4;k++)tube(g,0xf3ffff,x,(2.28+k*1.12)*s,z,.036,(1.05-k*.19)*s,1.52*s,9)
  }
  for(const x of [-10,0,10]){
   for(const s of [-1,1]){
    const u=x+4.52*s;
    tube(g,0x935134,u,2.17,-9.78,.076,.124,4.33,8);
    oval(g,0xffce58,u,4.42,-9.78,.34);
    tube(g,0x67402d,u,.28,-9.78,.32,.39,.61,9);
    for(let j=0;j<9;j++){
     const a=j*2.37,h=.62+r()*.37;
     oval(g,colours[j%3],u+Math.sin(a)*.28,h,-9.78+.27*Math.cos(a),.29,.38,.29,6)
    }
   }
   const point=j=>[x-4.52+9.04*j/15,4.28-.34*Math.sin(pi*j/15),-9.78];
   for(let j=0;j<15;j++){
    const [u,y,z]=point(j+.5);
    rod(g,0x8a5539,point(j),point(j+1),.027,5);
    const flag=tube(g,colours[(j+1)%3],u,y-.243,z,.31,.016,.52,4);
    flag.scale.z*=.12;flag.rotation.z=-.25*Math.cos(j/15*pi);
    if(j%2)oval(g,0xfff8c6,u,y+.053,z,.142)
   }
  }
 }
 function patch(g,n,k,x,z){
  if(n===0){
   const y=.6+Math.sin(k*7)*.11;
   tube(g,0x338439,x,y/2,z,.038,.061,y,5);
   for(const s of [-1,1])gem(g,s>0?0x82bd3c:0x449849,x+s*.15,.28,z,.206,.69,.13).rotation.z=-s*.55;
   const c=[0xf74662,0xffb516,0xfff7dc,0xfe86b8][k%4];
   for(let j=-1;j<=1;j++)oval(g,c,x+j*.093,y,z+j*.023,.269,.409,.334,6).rotation.z=-j*.32
  }else if(n===1){
   for(let j=0;j<5;j++)gem(g,j%2?0x31743e:0x6aaa42,x+.181*Math.sin(j*1.26),.252,z+.18*Math.cos(j*1.26),.55,.382,.49);
   for(const s of [-1,1]){
    const u=x+s*.13,y=.41+.043*s;
    oval(g,s===1?0xd52735:0xf7403e,u,y,z+.14,.244,.299,.261,7);
    gem(g,0x6fad36,u,y+.119,z+.14,.24,.116,.23);
    for(let j=-1;j<2;j++)gem(g,0xffcd52,u+.052*j,y+.029*Math.cos(j*3),z+.264,.022,.043,.014)
   }
  }else{
   for(let j=0;j<6;j++)oval(g,j%2?0xe96417:0xf6861e,x+.16*Math.sin(j*pi/3),.337,z+.16*Math.cos(j*pi/3),.417,.61,.417,7);
   rod(g,0x5b7331,[x,.53,z],[x+.077,.765,z],.069,6);
   gem(g,0x648a32,x-.086,.679,z+.037,.276,.132,.19).rotation.z=-.32
  }
 }
 const valid=q=>Number.isInteger(q?.i)&&q.i>=0&&q.i<3&&Number.isInteger(q.day)&&q.day>0&&
   typeof q.pic==='string'&&q.pic.length<=24000&&/^data:image\/(webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(q.pic);
 function snap(a){
  const i=a.i.passenger,friend=a.people[i],n=seasonIndex();
  if(!friend||i>=d.visitors||d.festival!==farm.day||d.seen!==3||!d.hostRibbons?.[n])return;
  const camera=new T.PerspectiveCamera(39,1.5,.1,98),seat=a.ride.position;
  const oldViewport=renderer.getViewport(new T.Vector4()),visible=a.people.map(p=>p.root.visible);
  try{
   // Pose on the parked wagon. Both actors resume walking on the same frame.
   a.people.forEach((p,j)=>p.root.visible=i===j);
   a.actor.rotation.y=-.13;
   friend.root.position.set(seat.x-.61,1.04,seat.z);
   friend.root.rotation.y=.19;
   a.person.animate(.25,1.3,0,false,{seated:true,wave:1,portrait:true});
   friend.animate(.25,1.4,0,false,{seated:true,portrait:true});
   camera.position.set(seat.x+.57,2.73,seat.z+5.98);
   camera.lookAt(seat.x,1.48,seat.z);
   const ratio=renderer.getPixelRatio(),w=Math.min(732,canvas.width,canvas.height*1.5),h=w/1.5;
   renderer.setViewport(0,0,w/ratio,h/ratio);
   valleyWorks.draw(a.scene,camera);
   const frame=document.createElement('canvas');frame.width=570;frame.height=380;
   const ctx=frame.getContext('2d');ctx.imageSmoothingQuality='high';
   ctx.drawImage(canvas,0,canvas.height-h,w,h,0,0,570,380);
   const pic=postcards.compress(frame);
   return {n,i,pic,day:farm.day}
  }catch{
   return {n,i,day:farm.day}
  }finally{
   renderer.setViewport(oldViewport);
   a.people.forEach((p,j)=>p.root.visible=visible[j])
  }
 }
 function picture(n,q){
  const frame=croft.el(content,'ridePrint');
  const photo=croft.el(frame,'','','img');
  photo.alt='My farmer and '+guest(q.i)+' · '+ride(n);
  photo.src=q.pic;
  croft.el(frame,'',guest(q.i)+' & me · '+seasons[n]+' · Day '+q.day,'strong')
  return photo
 }
 function review(q){
  const {n,day,i,pic}=q;
  if(day!==farm.day||n!==seasonIndex()||!d.hostRibbons?.[n])return gate();
  if(!valid(q))return waters.visits('We missed the picture! Try another ride.');
  croft.page(ride(n),'wagon',gate);
  picture(n,q);
  const replace=valid(d.ridePhotos?.[n]),print=design(n);
  let kept=false;
  estate.pay('atlas',replace?'Replace photo':'Keep photo',0,replace?'Replace only your '+seasons[n]+' ride picture':'Unlock '+print.name+' for your clothes',()=>{
   kept=false;
   if(day!==farm.day||n!==seasonIndex()||!d.hostRibbons?.[n])return 'Try another ride.';
   const size=JSON.stringify(farm).length-(replace?d.ridePhotos[n].pic.length:0);
   if(size+pic.length>2499000)return 'Free some space in your farm save first.';
   if(!d.ridePhotos||typeof d.ridePhotos!=='object'||Array.isArray(d.ridePhotos))d.ridePhotos={};
   d.ridePhotos[n]={day,i,pic};
   const first=!won(n);
   if(first)textiles.learn(print);
   kept=true;
   return first?print.name+' unlocked!':'New picture saved!'
  },msg=>{
   if(!kept||!canSave){
    const log=content.querySelector('.rideError')||croft.el(content,'cfNotice rideError');
    log.setAttribute('role','status');log.textContent=msg;log.scrollIntoView({block:'nearest'});return
   }
   show(n,gate,msg)
  });
  option('exit','Back to the gates','Leave this picture behind',gate);
  note('This picture stays in your farm save.')
 }
 function show(n,back,msg=''){
  const print=design(n),photo=d.ridePhotos?.[n];
  croft.page(ride(n),'wagon',()=>album(back),msg);
  if(valid(photo))postcards.keepsake(picture(n,photo),ride(n),photo.day,guest(photo.i)+' & me · '+seasons[n]);
  if(won(n))option('hat','Try '+print.name,'You earned this print on day '+farm.patternBook[print.id],()=>textiles.preview(print,3,'',undefined,dressPanel,()=>show(n,back)));
  else note('Prize · '+print.name+'. '+print.note);
  if(n===seasonIndex()){
   const task=!d.hostRibbons?.[n]?'Finish the tour and guide three visitors to earn the ribbon.':
    d.festival!==farm.day||d.seen!==3?'You have the ribbon! Finish today’s tour to invite a guest.':'Invite a guest for a full lap. Tap Photo at the end.';
   option('sun',waters.fest[n][0],task,gate)
  }else note('Come back in '+seasons[n]+' for this ride.');
  option('atlas','Ribbon rides','See all four pictures',()=>album(back))
 }
 function album(back){
  croft.page('Ribbon rides','wagon',back);
  note('Earn the season’s ribbon, invite a guest on a ride and keep the picture. Each season wins a new print. Ribbons from earlier years count too!');
  for(const n of ids.map((_,j)=>(seasonIndex()+j)%4)){
   const print=design(n),photo=d.ridePhotos?.[n];
   const tag=valid(photo)?'✓ '+guest(photo.i)+' · Day '+photo.day:d.hostRibbons?.[n]?'Ribbon won':'Win the '+seasons[n]+' ribbon';
   const b=option('hat',ride(n)+' · '+print.name,tag,()=>show(n,back));
   b.replaceChild(textiles.swatch(b,print),b.firstChild)
  }
 }
 function link(back){
  const count=ids.filter((id,n)=>won(n)).length;
  option('wagon','Ribbon rides',count+' / 4 prints · Seasonal photos with friends',()=>album(back))
 }
 return {link,snap,review,decorate,patch}
})();
