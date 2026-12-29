'use strict';
// Share the four saved jobs with the guided building lesson. Supplies are
// checked at each step and spent by the usual project transaction only once.
const raising=(()=>{
 const jobs=['Lay stones','Lift frame','Fit walls','Fix roof','Finish'];
 const praise=['Solid foundations!','The frame is up!','Walls fitted!','Roof on!'];
 const models=[],rising=[];
 let plan;
 const stage=kind=>clamp(living.get().jobs?.[kind]|0,0,4);
 function unfinished(kind){return kind==='barn'?chapter()===3:kind==='workshop'?chapter()===6&&!craft.built:chapter()===8&&!growing.hasMill()}
 const current=s=>plan&&plan.site===s&&!room&&plan.day===farm.day&&unfinished(plan.kind)&&nearby(s);
 const label=s=>current(s)?jobs[stage(plan.kind)]:null;
 function link(kind,site,cost,back,finish){
  const n=stage(kind);
  if(!unfinished(kind))return;
  option('build',n===4?'Finish on site':'Build here · '+jobs[n],(n===4?'Ready':n+' of 4')+' · Use supplies at the finish',()=>{
   if(room||!nearby(site)||!unfinished(kind))return;
   plan={kind,site,cost,back,finish,day:farm.day};closePanel();
   // Leave the farmer on the public side of the future wall.
   if(canWalk(site.x,site.z))warp(site.x,site.z,pi,yaw);
   active=site;advance(site)
  })
 }
 function advance(s){
  if(!current(s))return false;
  if(work)return true;
  const {kind,back,cost,finish}=plan,n=stage(kind);
  if(!canMake(cost)){plan=null;back();return true}
  if(n>=4){plan=null;finish();ownWorld.sync();return true}
  const building=models.find(m=>m.kind===kind);
  autoYaw=-.46;pitch=.33;zoom=9;helpUntil=0;
  perform({x:building.x,z:building.z},'raise');
  work.complete=()=>{
   if(!current(s)||stage(kind)!==n||!canMake(cost))return;
   const ok=estate.saveChange(()=>{
    (living.data().jobs??={})[kind]=n+1;
    return true
   });
   if(!ok){tell(estate.retry(),'bag');return}
   ownWorld.sync();
   const node=building.parts[n];
   if(!quietMotion.matches){node.scale.y=.035;rising.push({node,start:clock})}
   celebrate({x:s.x,z:s.z-.9},1.83,'star');
   tell(praise[n]+' · '+jobs[n+1]+' next','build')
  };
  return true
 }
 function blocked(x,z){
  for(const m of models)if(m.parts[0].visible&&Math.abs(x-m.x)<2.54&&Math.abs(z-m.z)<1.96)return true;
  return false
 }
 function tick(){
  for(let i=rising.length-1;i>=0;i--){
   const {node,start}=rising[i],f=easeInto(0,.57,clock-start);
   node.scale.y=.035+.965*f;
   if(f===1)rising.splice(i,1)
  }
  if(plan&&!current(plan.site))plan=null
 }
 function place(kind,needed,x,z){
  const parts=[];
  const paint=kind==='barn'?0xbe4639:kind==='mill'?0xffe5ae:0xe99942;
  const roof=kind==='barn'?0x435676:kind==='mill'?0xc65138:0x287d73;
  function layer(n,draw){
   parts.push(ownWorld.layer(x,z,()=>needed()&&stage(kind)>=n,draw))
  }
  layer(1,g=>{
   box(g,0xb17446,0,.11,0,4.38,.22,3.17);
   for(let i=-3;i<=3;i++)for(const s of [-1,1])
    box(g,i%2?0xa39b92:0xc1b8a4,i*.68,.181,s*1.62,.65,.36,.34);
   for(let i=-2;i<=2;i++)for(const s of [-1,1])
    box(g,i%2?0x938e85:0xafa392,s*2.21,.177,i*.598,.336,.351,.565);
   for(let i=-5;i<=5;i++)box(g,i%2?0xcf8c48:0xe3a664,i*.39,.268,0,.37,.087,2.97)
  });
  layer(2,g=>{
   for(const s of [-1,1]){
    for(const side of [-1,1]){
     box(g,timber,2.2*s,1.49,1.6*side,.24,2.71,.24);
     box(g,honey,.87*s,1.46,1.6*side,.174,2.63,.18)
    }
    box(g,timber,0,2.73,1.6*s,4.67,.19,.23);
    box(g,timber,2.19*s,2.73,0,.22,.19,3.49);
    for(const z of [-1.6,0,1.6])rod(g,0xb37641,[2.29*s,2.71,z],[0,3.96,z],.123,6);
    rod(g,honey,[2.19*s,1.78,1.59],[1.27*s,2.69,1.59],.105,6)
   }
   box(g,timber,0,3.94,0,.19,.18,3.62)
  });
  layer(3,g=>{
   for(let i=0;i<7;i++){
    const y=.51+i*.327;
    box(g,paint,0,y,-1.58,4.34,.306,.165);
    for(const s of [-1,1]){
     box(g,paint,2.17*s,y,0,.16,.31,3.22);
     box(g,paint,1.54*s,y,1.61,1.17,.311,.16)
    }
   }
   for(const s of [-1,1]){
    for(let i=0;i<5;i++)box(g,paint,0,2.91+.21*i,1.59*s,3.82-i*.74,.23,.16);
    box(g,cream,1.54*s,1.63,1.74,.8,.92,.105);
    box(g,0x6dacc1,1.54*s,1.63,1.81,.64,.75,.057);
    box(g,cream,1.54*s,1.63,1.86,.074,.78,.059);
    box(g,cream,1.54*s,1.63,1.86,.68,.074,.059)
   }
  });
  layer(4,g=>{
   for(const s of [-1,1]){
    for(let j=0;j<6;j++)box(g,roof,s*(.18+.42*j),3.98-j*.229,0,.557,.146,3.89,-s*.5);
    box(g,cream,1.24*s,3.36,1.96,2.88,.17,.17,-s*.5)
   }
   box(g,roof,0,4.08,0,.29,.18,4.03)
  });
  models.push({kind,x,z,parts})
 }
 return {link,place,advance,blocked,tick,label}
})();
