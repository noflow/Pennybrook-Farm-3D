'use strict';
// One small room and a single active action at a time. Leaving a lesson
// discards the animation. Only the last completed action can spend anything.
function handsOn({title,art,back,steps,build,start=[0,2.1],finish,width=5,depth=3.9}){
 fieldTrip.launch({title,art,back,start,width,depth,setup(a){
  let n=0,hit=-1,fraction=0;
  a.view={up:4.35,away:5.6,look:1.09};
  const render=build(a);
  a.labelText=()=>title+' · '+Math.min(n+1,steps.length)+'/'+steps.length;
  a.clue=()=>steps[n]?.[3]||'Well done!';
  steps.forEach(([x,z,where,action],j)=>{
   a.point(x,z,action,()=>{
    if(a.locked||n!==j)return;
    a.farmer.root.rotation.y=Math.atan2(x-a.p.x,z-a.p.z);
    a.locked=a.busy=true;
    a.onAction?.(n);hit=a.time;a.message=action+'…'
   },{name:where,ready:()=>n===j,hint:action,approach:{x:x-.71,z:z+1.02},radius:1.68,badgeHeight:1.6})
  });
  a.mountPose=()=>hit<0?null:{reach:.73+.21*Math.sin(fraction*6*pi),kneel:.19+.1*Math.sin(fraction*pi)};
  a.animate=(t,dt)=>render(n,hit<0?0:fraction,t,dt);
  a.step=()=>{
   if(hit<0)return;
   const step=steps[n];
   fraction=quietMotion.matches?1:Math.min(1,(a.time-hit)/(step[5]||.96));
   if(fraction<1)return;
   if(n+1===steps.length){
    const retry=msg=>{hit=-1;fraction=0;a.locked=a.busy=false;a.message=msg;a.refresh()};
    hit=-1;
    finish(a,retry,()=>{a.locked=a.busy=false;n++});
   }else{
    hit=-1;n++;fraction=0;a.locked=a.busy=false;a.praise(step[4])
   }
  }
 }})
}

function cookAlong(d){
 if(!inReach('stove')||!readyDish(d))return kitchenPanel();
 const items=Object.keys(d.cost),color=Number.parseInt(d.color.slice(1),16);
 const cool=['Toss','Mix','Blend'].includes(d.verb),bake=['Roast','Bake'].includes(d.verb);
 const steps=items.map(k=>[-3,-.64,'board',(/Egg/.test(k)?'Crack ':/Milk|oil|Honey|Flour/i.test(k)?'Pour ':'Chop ')+k.toLowerCase(),k+' ready!']);
 steps.push([-.94,-.64,'bowl','Stir the bowl','All mixed!']);
 steps.push([1.19,-.64,cool?'cooler':bake?'oven':'stove',cool?'Chill the dish':bake?d.verb+' in the oven':d.verb+' at the stove',cool?'Nice and cool!':'Smells delicious!',1.45]);
 steps.push([3.28,-.64,'plate','Serve '+d.name,'Ready!',.83]);
 handsOn({title:d.name,art:d.key,back:()=>dishPage(d),steps,start:[-3.71,.38],
  finish(a,retry){serveRecipe(d,retry)},
  build(a){
   const teal=0x397977,fern=0x206560,cream=0xfff0cf,board=0xde914f;
   a.blocked=p=>p.z<.17;
   a.object(0,0,g=>{
    box(g,0xd9ad7f,0,-.1,0,38,.27,32);
    for(let z=-2;z<=9;z++)for(let x=-10;x<10;x++)box(g,(x+z)%2?0xffdfab:0xffefd0,x,.035,z,.98,.032,.98);
    box(g,0xaddfce,0,3.2,-2.42,30,6.5,.21);
    box(g,fern,0,1.09,-2.16,30,2.21,.28);
    for(const x of [-4.3,0,4.3]){
     box(g,cream,x,3,-2.16,3.19,2.46,.23);
     for(const j of [-1,1])for(const k of [-1,1])box(g,k<0?0x95ca68:0x83d5fc,x+j*.72,3+k*.53,-2,1.31,.96,.12);
     box(g,board,x,1.83,-1.91,3.42,.15,.72);
     for(const sign of [-1,1])box(g,0xf37355,x+sign*1.47,3.1,-1.82,.42,2.37,.26,-sign*.09)
    }
    for(const x of [-3,-.94,1.19,3.28]){
     box(g,teal,x,.6,-.82,2.03,1.13,1.31);
     box(g,cream,x,1.16,-.82,2.08,.17,1.5);
     for(const s of [-1,1]){
      box(g,fern,x+.48*s,.62,-.15,.89,.88,.09);
      oval(g,0xffc84b,x+.22*s,.86,-.075,.106)
     }
    }
    box(g,board,-3,1.29,-.71,1.64,.105,1.03);
    tube(g,0xb3322a,-.94,1.49,-.72,.61,.32,.51);
    tube(g,cream,-.94,1.75,-.72,.62,.62,.07);
    box(g,0x263e4a,1.19,.65,-.13,1.56,.96,.13);
    box(g,0x638695,1.19,.59,-.052,1.32,.54,.07);
    box(g,cream,1.19,1.03,.014,1.26,.09,.15);
    tube(g,0x2c4950,1.19,1.29,-.72,.67,.67,.11);
    tube(g,cream,3.28,1.29,-.72,.69,.55,.13);
    for(const s of [-1,1]){
     rod(g,0xa8bbc2,[3.28+s*.81,1.29,-1.14],[3.28+s*.81,1.29,-.37],.046);
     oval(g,0xc6d9d9,3.28+s*.81,1.3,-1.15,.187,.09,.26)
    }
   });
   const food=items.map((k,i)=>a.object(-3,-.68,g=>{
    const ix=seeds.findIndex(s=>s.name===k);
    if(ix>=0){const p=group(g);crop(p,ix,seeds[ix].days);p.scale.setScalar(.76)}
    else for(let b=-1;b<=1;b++)oval(g,/Egg|Milk|Flour/.test(k)?cream:color,.33*b,.24,0,.37,.46,.39)
   },1.34));
   const blade=a.object(-3,-.62,g=>{
    box(g,0xc9dee5,0,.11,0,.14,.27,.72);
    box(g,fern,0,.24,.57,.19,.16,.49)
   },1.4);
   const filling=a.object(-.94,-.72,g=>tube(g,color,0,0,0,.56,.53,.07),1.78);
   const spoon=a.object(-.94,-.72,g=>{
    rod(g,board,[.23,-.02,0],[.52,.91,0],.067);
    oval(g,0x96502d,.25,.12,0,.21,.27,.12)
   },1.78);
   const heat=a.object(1.19,-.012,g=>box(g,cool?0x82d8fd:0xff882b,0,.58,0,1.26,.46,.06));
   const meal=a.object(1.19,-.72,g=>{
    tube(g,cream,0,.06,0,.56,.49,.12);
    oval(g,color,0,.22,0,.97,.34,.86);
    for(let i=0;i<5;i++)gem(g,i%2?0x73ab4b:0xffdc84,.32*Math.sin(i*1.25),.36,.28*Math.cos(i*1.25),.17,.09,.17)
   },1.36);
   const wisps=Array.from({length:6},()=>oval(a.scene,cool?0xbbebfb:0xfffadf,0,0,0,.14));
   const m=items.length;
   return (n,f,t)=>{
    food.forEach((g,j)=>{
     g.visible=n===j;
     if(!g.visible)return;
     const u=clamp((f-.66)*3,0,1);
     g.position.set(-3+2.06*u,1.34+.43*u+.95*Math.sin(pi*u),-.68)
    });
    blade.visible=n<m&&f>0&&f<.66&&steps[n][3].startsWith('Chop');
    blade.position.set(-3.32+f,1.4+.36*Math.abs(Math.sin(f*5*pi)),-.66);
    spoon.visible=n<=m;spoon.rotation.y=n===m?f*pi*4:0;
    filling.visible=n>0&&n<=m;
    heat.visible=n===m+1&&f>0;
    meal.visible=n>m;
    meal.position.set(1.19+(n===m+2?f*2.09:0),1.36+(n===m+2?.91*Math.sin(pi*f):0),-.72);
    wisps.forEach((g,i)=>{
     g.visible=heat.visible;
     const u=(t+i/6)%1;
     g.position.set(1.19+.32*Math.sin(i*4+t),1.59+u*1.26,-.63+.22*Math.sin(i));g.scale.setScalar(.19*(1-u))
    })
   }
  }
 })
}
