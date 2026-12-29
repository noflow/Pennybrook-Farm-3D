'use strict';
const flatSports=(()=>{
 function ponyRun(b,m,x,y,size,t,air,stumble,player){
  const {c,dot,path,box}=b,coat='#'+m.hide.toString(16).padStart(6,'0'),mane='#'+m.mane.toString(16).padStart(6,'0');
  const stride=Math.sin(t*13),ink='#4d2b26';
  c.save();c.translate(x,y);c.scale(size/80,size/80);c.rotate(stumble?.19:-air*.25);
  path([[-15,0],[-27,-5],[-35,4+stride*4],[-42,2+stride*6]],mane,7);
  for(const leg of [1,-1])for(const s of [-1,1]){
   const k=leg*stride*s*10,foot=s*13+k+air*s*6;
   path([[s*12,4],[s*14+k*.35,15-air*7],[foot,27-Math.max(0,k)*.5-air*7]],leg<0?coat:mane,6);
   dot(foot,28-Math.max(0,k)*.5-air*7,4,ink,3)
  }
  dot(-2,1,22,ink,13);dot(-2,0,21,coat,12);
  path([[8,0],[16,-17]],mane,17);path([[13,1],[21,-16]],coat,14);
  box(-11,-11,19,12,player?'#18a59d':'#ed5744',4,ink);
  path([[18,-21],[16,-30],[23,-24]],mane,4);dot(24,-17,12,coat,10);
  dot(32,-13,8,'#f6c78c',6);dot(24,-19,2.6,ink);dot(34,-14,1.55,ink);
  path([[16,-21],[20,-25],[27,-23]],mane,5);
  dot(-2,-18,7,player?'#207982':'#ae5e33',9);dot(1,-29,8,'#ffcd97');
  dot(-1,-34,10,player?'#ffbe36':'#62436e',5);dot(2,-32,13,player?'#ffbe36':'#62436e',2);
  dot(5,-28,1.4,ink);path([[1,-17],[9,-10],[17,-12]],'#ffcc96',4);
  c.restore()
 }
 function race(r,fences,end){
  const lineup=[myHorse(),...mounts.filter(m=>m!==myHorse())];
  const b=flatPlay.board(panel,'grass'),{c,w,h,dot,box,path,tag,sprite}=b;
  const me=r.racers[0],lane=Math.min(119,(h-(h<480?149:210))/3.1),base=(h-3*lane)/2+14;
  const px=Math.min(25,w/24),anchor=w*.27,t=quietMotion.matches?0:Math.max(0,r.time);
  box(0,0,w,base,'#96dbed');
  for(let i=-1;i<=10;i++){
   const x=i*w/8-(me.distance*px*.18)%(w/8);
   dot(x,base,w*.16,'#69ae6a',Math.min(78,w*.11));
   box(x,base-34,7,34,'#936337');dot(x+4,base-39,20,'#287b53')
  }
  for(let i=0;i<=w/24;i++)box(i*24,base-17,5,29,'#fff6cb',2);
  box(0,base-12,w,6,'#fff6cb');
  for(const [j,a] of r.racers.entries()){
   const y=base+lane*([1,0,2][j]+.5),x=anchor+(a.distance-me.distance)*px;
   box(0,y-lane/2,w,lane,j?'#d9a365':'#f4c984');
   path([[0,y+lane/2-1],[w,y+lane/2-1]],'#fff4ca',3,[9,8]);
   for(const v of fences){
    const u=anchor+(v-me.distance)*px;
    if(u< -20||u>w+25)continue;
    box(u-5,y-3,10,lane*.38,'#8b4a32',2);
    for(let k=0;k<4;k++)box(u-11+k*5.5,y-7,6,10,k%2?'#fff9ed':'#d83d36',1);
    dot(u,y+lane*.37,13,'#85481d44',4)
   }
   for(let k=0;k<10;k++)box(anchor+(end-me.distance)*px,y-lane/2+k*lane/10,12,lane/10+.5,k%2?'#fff':'#483b34');
   const u=Math.max(0,a.jump)/1.1,air=4*u*(1-u),s=Math.min(76,lane*.75),lift=lane*air*.61;
   const sy=y-lift+Math.sin(t*17)*1.8;
   if(!j)dot(x,sy,s*.66,'#fff0a86b');
   dot(x,y+s*.38,s*.48,'#66340d55',s*.09);
   ponyRun(b,lineup[j],x,sy,s,t+j*.27,air,a.stumble,j===0);
   if(!j){sprite('star',x,sy-s*.67,s*.34);if(r.boost>0)sprite('star',x-s*.7,sy,18)}
  }
 }
 function ridge(a,targets,eligible){
  const b=flatPlay.board(a.pad),{w,h,cx,cy,path,box,token,sprite,size}=b;
  const r=clamp(size*.095,32,58),pt=a.plan=(x,z)=>b.point(x,z,10,17,r*.68);
  const z1=pt(0,-3.6)[1],z2=pt(0,3.6)[1],rail=w*.065;
  box(0,z1,w,z2-z1,'#53bada');
  for(let j=0;j<12;j++)path([[w*j/12,cy-12],[w*j/12+12,cy-13]],'#b8f3eb',3);
  if(a.d.repair)for(let k=0;k<7;k++)box(cx-rail,z1+(z2-z1)*k/7,rail*2,(z2-z1)/7,'#db964d',2,'#713911');
  if(a.d.repair===3)for(const s of [-1,1])box(cx+s*rail-2,z1,5,z2-z1,'#ffdf90');
  for(const [i,p] of targets.entries()){
   if(!eligible(a.d,i)&&i<7)continue;
   const [x,y]=pt(...p);token(i<3?'plank':i===3?'build':i===7?'barn':'goat',x,y,r,a.target===i);
   if(i===a.target){a.aim.style.left='0';a.aim.style.top='0';a.aim.style.transform='translate('+clamp(x+3,0,w-48)+'px,'+clamp(y-44,0,h-48)+'px)'}
  }
  for(const i of a.followers){
   const q=a.w.herd[i].rig.root.position;sprite('goat',...pt(q.x,q.z),r*.78)
  }
  flatPlay.farmer(b,...pt(a.p.x,a.p.z),r*.94)
 }
 function yard(a,hud,maze){
  const b=flatPlay.board(hud,a.k==='fest'&&seasonIndex()===3?'ice':'grass'),{w,h,size,box,dot,path,sprite,token}=b;
  const m=w*.08,top=Math.min(100,h*.21),bot=Math.min(h*.25,130);
  const pt=(x,z)=>b.point(x,z,15,11,m,top,bot),p=a.actor.position;
  a.unmap=(x,y)=>V((x-w/2)*30/(w-2*m),0,22*(y-top)/(h-top-bot)-11);
  if(a.k==='pond'||a.k==='land'){
   dot(...pt(-8,-5),5.2*(w-2*m)/30,'#55b8d2',4.2*(h-top-bot)/22);
   for(const fish of a.swim){const q=fish.root.position;sprite(fish.egg?'egg':'fish',...pt(q.x,q.z),25)}
  }
  const points=a.maze?maze:a.points;
  if(points.length>1)path(points.map(t=>pt(...t)),'#fff5cfaa',9,[6,12]);
  for(const [i,t] of points.entries()){
   const [x,y]=pt(...t),key=a.k==='fest'?['flower','basket','sun','star'][i%4]:a.k==='feed'?'barn':a.k==='lot'?'tractor':a.k==='test'?'raceFlag':'build';
   const target=a.marker.visible&&dist({x:t[0],z:t[1]},a.target)<.01;
   if(target)token(key,x,y,clamp(size*.116,34,64),true);else sprite(key,x,y,clamp(size*.081,17,42))
  }
  if(a.rideTime>0)flatFriends.cart(b,...pt(p.x,p.z),Math.min(size*.28,140),seasonIndex(),a.i.passenger??0);
  else if(a.person)flatPlay.farmer(b,...pt(p.x,p.z),44);
  else sprite('tractor',...pt(p.x,p.z),56);
  if(a.busy)sprite('star',...pt(p.x,p.z-1.3),25)
 }
 function herdTouch(e){
  return {x:20*e.clientX/innerWidth-10,z:(e.clientY/innerHeight-.5)*27}
 }
 function herd(b,p,target,animals,open){
  const {w,h,path,box,sprite,dot}=b,pt=(x,z)=>b.point(x,z,10,13.5,0);
  const gy=pt(0,-5)[1];
  box(0,0,w,gy,'#e8cc80');
  for(const sign of [-1,1]){
   const x=pt(2.6*sign,-5)[0];
   path([[x,gy],[sign<0?0:w,gy]],'#885731',11);
   path([[x,gy],[sign<0?0:w,gy]],'#ffebaa',5,[6,12]);
   path([[x,gy],open?[x,gy-46]:[w/2,gy]],open?'#af7c46':'#c54433',7)
  }
  for(const a of animals){
   const q=a.rig.root.position;sprite(a.rig.type,...pt(q.x,q.z),48)
  }
  dot(...pt(target.x,target.z),10,'#fff7aa9c');sprite('dog',...pt(p.x,p.z),50)
 }
 function rows(b,x,z,marks,index,n){
  const {w,h,box,token,sprite}=b,px=v=>w*(.5+v/12),py=v=>h*.72+(v-z)*h*.043;
  for(let j=0;j<3;j++)box(j*w/3+3,0,w/3-6,h,'#bd814f');
  for(const [i,m] of marks.entries()){
   if(i<index||py(m.z)<-50)continue;
   const key=['sprout','wheat','hay','rock','soilGrade0_1'][n];
   token(key,px(m.x),py(m.z),Math.min(h*.09,w*.15),i===index)
  }
  sprite('tractor',px(x),py(z),Math.min(80,h*.15))
 }
 function drone(b,f,x,z,seen,alt){
  const {w,h,box,sprite,dot}=b,dx=w/(f.passes*6-2);
  for(let i=0;i<f.passes;i++){
   const q=dx*(2+6*i);
   box(q-dx*2,0,dx*4,h,seen.has(i)?'#568c53':'#93653d');
   for(let j=1;j<9;j++)sprite('sprout',q,h*j/10,clamp(420/alt,15,42))
  }
  const u=(x-f.start+2)*dx,v=h*(z-f.north)/(f.south-f.north);
  dot(u,v,27,'#ffffff99');sprite('acresCamera',u,v,44)
 }
 return {race,ridge,yard,rows,drone,herd,herdTouch}
})();
