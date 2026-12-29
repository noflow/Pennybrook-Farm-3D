'use strict';
// Cache one illustrated sheet. Only the small window and its live markers
// move while walking. Opening the full map still uses its own vector view.
function createMiniMap(drawing,bounds){
 const hud=$('#hud'),dial=$('#miniMap'),ctx=dial.getContext('2d');
 if(!ctx)return ()=>{};
 const sheet=document.createElement('canvas'),pad=17,scale=9;
 const x0=bounds.x-pad,z0=bounds.z-pad,w=bounds.w+pad*2,h=bounds.h+pad*2;
 const radius=21.5,unit=64/radius;
 let outside=false,lastX,lastZ,lastYaw,lastHeading,lastRoute;
 const beam=ctx.createRadialGradient(0,0,4,0,0,59);
 beam.addColorStop(0,'#1178cc6b');beam.addColorStop(1,'#1178cc00');
 let layout,season,count,built,trees,orchard,stage,mill,loading,ready=false,last=-1;
 const orchardStage=()=>farm.orchard.reduce((n,a)=>n*8+(!a?0:a.cut&&!a.age?1:2+a.age),0);
 function prepare(){
  layout=farm.yard;season=seasonIndex();count=openBeds();built=craft.built;stage=chapter();mill=growing.hasMill();
  trees=treeRevision;orchard=orchardStage();
  const img=loading=new Image();
  img.onload=()=>{
   if(img!==loading)return;
   sheet.width=w*scale;sheet.height=h*scale;
   const paper=sheet.getContext('2d');
   if(!paper){img.onerror();return}
   paper.drawImage(img,0,0);
   loading=null;ready=true;last=-1;
   if(!room)draw()
  };
  // A browser that blocks embedded images keeps the regular map button.
  img.onerror=()=>{if(img===loading){loading=null;ready=false;outside=false;hud.classList.remove('hasMap')}};
  const svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w*scale+'" height="'+h*scale+'" viewBox="'+[x0,z0,w,h].join(' ')+'">'+drawing().replaceAll('<use href=','<use xlink:href=')+'</svg>';
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
 }
 function paint(fill,stroke,width){
  ctx.fillStyle=fill;ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
 }
 function dot(x,y,r,fill,stroke,width){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);paint(fill,stroke,width)
 }
 function draw(){
  const d=dial.width/128;
  ctx.setTransform(d,0,0,d,d*64,d*64);ctx.lineJoin=ctx.lineCap='round';
  ctx.clearRect(-64,-64,128,128);
  ctx.save();ctx.rotate(yaw);
  // An extra pixel on the edge protects the circle against rounding.
  const span=(radius+.5)*scale,edge=(radius+.5)*unit;
  ctx.drawImage(sheet,(pos.x-x0)*scale-span,(pos.z-z0)*scale-span,2*span,2*span,-edge,-edge,2*edge,2*edge);
  // Trail landmarks share the same anchors as the full map.
  if(stage===9)for(const p of landmarks){
   if(dist(p,pos)>radius)continue;
   ctx.save();ctx.translate((p.x-pos.x)*unit,(p.z-pos.z)*unit);ctx.rotate(-yaw);
   ctx.beginPath();
   for(let i=0;i<10;i++){
    const a=i*pi/5,r=i%2?3.45:7.25;
    ctx.lineTo(r*Math.sin(a),-r*Math.cos(a))
   }
   ctx.closePath();paint('#ffda46','#85411b',1.6);ctx.restore()
  }
  let end;
  const route=freeWalk.legs;
  if(route.length){
   ctx.beginPath();ctx.moveTo(0,0);
   for(const p of route){
    const x=(p.x-pos.x)*unit,y=(p.z-pos.z)*unit;
    ctx.lineTo(x,y);end={x,y}
   }
   ctx.strokeStyle='#fffbe1';ctx.lineWidth=6;ctx.stroke();
   ctx.strokeStyle='#1267b3';ctx.lineWidth=3.6;ctx.setLineDash([4.2,4]);ctx.stroke();ctx.setLineDash([])
  }
  if(stage===9)for(const {s} of activePeople){
   const p=s.away?doors[neighbourRoom(s.index)]:s;
   if(!p||dist(pos,p)>radius)continue;
   const x=(p.x-pos.x)*unit,y=(p.z-pos.z)*unit;
   dot(x,y,5,'#fff9e3','#7e3451',1.2);dot(x,y,3.45,'#e44475')
  }
  if(end&&Math.hypot(end.x,end.y)<59){
   dot(end.x,end.y,5.6,'#fb6637','#fff9e6',2);
   dot(end.x,end.y,1.9,'white')
  }
  ctx.restore();
  // Forward in camera space is always up. The farmer can face another way.
  ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,59,-pi/2-.61,-pi/2+.61);paint(beam);
  ctx.save();ctx.rotate(yaw+pi-heading);
  ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(9,9);ctx.lineTo(0,5.6);ctx.lineTo(-9,9);ctx.closePath();
  ctx.strokeStyle='#18456c';ctx.lineWidth=5;ctx.stroke();paint('#0877d2','#fffff8',2.7);
  ctx.restore();
  // Tuck north inside the rim as it passes the folded-map badge.
  const r=52-12*clamp((Math.sin(yaw-pi/4)-.85)/.15,0,1);
  const nx=r*Math.sin(yaw),ny=-r*Math.cos(yaw);
  dot(nx,ny,9.2,'#204c43','#fff7cf',1.6);
  ctx.fillStyle='#fffbe1';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('N',nx,ny+.8);
  if(!outside){hud.classList.add('hasMap');outside=true}
 }
 return t=>{
  if(room){
   if(outside){hud.classList.remove('hasMap');outside=false;last=-1}
   return
  }
  if(t-last<.033)return;
  if(layout!==farm.yard||season!==seasonIndex()||count!==openBeds()||built!==craft.built||stage!==chapter()||mill!==growing.hasMill()||trees!==treeRevision||orchard!==orchardStage())prepare();
  if(!ready)return;
  const moved=pos.x!==lastX||pos.z!==lastZ||yaw!==lastYaw||heading!==lastHeading||freeWalk.legs!==lastRoute;
  if(!moved&&t-last<.20)return;
  draw();last=t;lastX=pos.x;lastZ=pos.z;lastYaw=yaw;lastHeading=heading;lastRoute=freeWalk.legs
 }
}
