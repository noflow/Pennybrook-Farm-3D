'use strict';
// Playwright driver only. Walk the avatar via the same input axes as the
// thumbstick. Arriving does not press the action button. Tests do that next.
module.exports = function installWalk(){
 // Instrument the isolated test page only. Clues and prompts never steer.
 window.addEventListener('load',()=>{
  const start=fieldTrip.launch;
  fieldTrip.launch=opts=>start({...opts,setup:a=>{window.activity=a;opts.setup(a)}})
 });
 window.dragToActivity=()=>{
  const a=window.activity;
  if(!a?.pad.isConnected||a.riding||a.won||a.locked)return;
  const it=a.focus;
  if(!it||a.close)return;
  const before=a.p.clone();
  for(let i=0;i<5;i++)fieldTrip.tick(.045);
  if(a.to||dist(a.p,before)>.0001)throw Error('A clue moved the farmer');
  const p=it.approach||it;
  let leg=a.routeTo?a.routeTo({x:p.x,z:p.z}):p;
  for(let i=0;i<300&&leg&&!a.won;i++){
   if(a.focus===it&&a.close&&(!it.approach||dist(a.p,it.approach)<.38))break;
   if(dist(a.p,leg)<.05){leg=leg.next;continue}
   const dx=leg.x-a.p.x,dz=leg.z-a.p.z;
   a.drag={moved:true,dx,dz};fieldTrip.tick(.074)
  }
  a.drag=null;
  if(!a.close&&!a.won)throw Error('Cannot reach '+it.name+' in '+panel.innerText.slice(0,90))
 };
 window.activityInput=(btn=document.querySelector('.ridgeAct'))=>{
  const a=window.activity,walk=a&&!a.close&&!a.riding&&!a.won&&!a.locked;
  btn.click();
  if(walk&&a===window.activity)dragToActivity()
 };
 window.stepTo=(s,range=s?.r||1.2)=>{
  if(!s||panel.open||!Number.isFinite(s.x))throw Error('No walking target '+s?.kind+' '+panel.innerText.slice(0,70));
  const here=()=>dist(pos,s)<=range&&clearPath(pos,s);
  const before=room;
  let t=0;
  try{
   for(let pass=0;pass<4&&!here();pass++){
    const way=findPath(s,Math.min(range*(pass===0?.72:.4),1.15));
    for(const p of [...way,s]){
     let n=0;
     while(!here()&&dist(pos,p)>.08&&n++<580){
      const a=Math.atan2(p.x-pos.x,p.z-pos.z)-yaw;
      axisX=Math.sin(a);axisY=Math.cos(a);
      const prev={x:pos.x,z:pos.z};
      update(Math.min(.063,dist(pos,p)/6));
      if(doorMotion||room!==before||panel.open)throw Error('Interrupted walk to '+s.kind+' at '+pos.x+','+pos.z+' '+panel.innerText.slice(0,74));
      if(dist(prev,pos)<.0001||++t>2400)break
     }
     if(here())break
    }
   }
  }finally{axisX=axisY=0}
  if(!here())throw Error('Cannot reach '+(s.kind||s.id)+' '+[s.x,s.z,range]+' from '+[pos.x,pos.z,room?.id]);
  update(.04)
 };
 window.useAt=(s,range)=>{
  stepTo(s,range);
  freeWalk.request(s,true)
 };
 window.walkOut=()=>{
  if(!room)return;
  useAt(places.find(p=>p.kind==='exit'))
 };
 window.goInside=id=>{
  if(room?.id===id)return;
  walkOut();useAt(doors[id]);
  for(let i=0;i<48&&doorMotion;i++)update(.07);
  if(room?.id!==id)throw Error('Failed to enter '+id);
 };
};
