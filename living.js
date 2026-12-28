'use strict';
// Shared journal and walkable scenes. Progress belongs to the active farm slot.
const living=(()=>{
 const data=()=>farm.living??={},get=()=>farm.living||{};
 const {page}=valleyBook;
 const groups=[];
 const register=(icon,name,hint,open)=>groups.push({icon,name,hint,open});
 const available=()=>!!openBeds()&&!voyage;
 function book(msg=''){
  page('Living Valley','sun',valleyBook.open,msg);
  panel.classList.add('lvBook');
  for(const [i,g] of groups.entries()){
   const btn=option(g.icon,g.name,typeof g.hint==='function'?g.hint():g.hint,g.open);
   const sky=['#87d8f0','#ffe3a6','#8cdbcd','#afb1ef'][i];
   const img=btn.firstChild;
   img.setAttribute('viewBox','0 0 64 50');
   img.innerHTML='<rect stroke="none" width="64" height="50" rx="10" fill="'+sky+'"/>'+
    '<path stroke="none" fill="#fffbe6" d="M4 15q-1-6 6-5Q13 1 20 9q7-1 6 6Z"/>'+
    '<path stroke="none" fill="#649657" d="M0 33Q20 13 49 34L64 23V42Q64 50 54 50H10Q0 50 0 40Z"/>'+
    '<path stroke="none" fill="#add758" d="M0 37q27-7 64 1v3q0 9-10 9H10Q0 50 0 40Z"/>'+
    '<g transform="translate(17 4) scale(1.24)">'+art[g.icon]+'</g>'
  }
 }
 const save=(fn,after,fail=book)=>estate.saveChange(()=>{fn(data());return true})?after():fail(estate.retry());
 const name=i=>villagers[i].name;
 function person(a,i,x,z,size=1){
  const rig=valleyWorks.person(i<5?10+i:i);a.scene.add(rig.root);rig.root.position.set(x,.055,z);rig.root.scale.setScalar(size);
  const shade=contact(a.scene,x,z,1.27*size,1.12*size,.053);
  a.people.push({rig,shade});return rig.root
 }
 function flower(g,x,z,c,h=.48){
  rod(g,0x337443,[x,0,z],[x,h,z],.022,5);
  for(const s of [-1,1])oval(g,0x60b948,x+s*.065,h*.52,z,.175,.08,.078,6).rotation.z=s*.43;
  for(let i=0;i<5;i++)gem(g,c,x+.079*Math.cos(i*tau/5),h+.079*Math.sin(i*tau/5),z,.119,.123,.094);
  oval(g,0xffca32,x,h,z+.04,.102,.106,.086,6)
 }
 function cabin(g,c=0xb04d38,roof=0x386080){
  box(g,c,0,1.3,0,4.6,2.6,3.6);
  for(const s of [-1,1]){
   box(g,roof,1.25*s,3,0,2.98,.28,4.2,-s*.42);
   box(g,0xffdd81,1.37*s,1.42,1.83,.94,1,.1);
   for(const j of [-1,0,1])box(g,0xffeed3,1.37*s+j*.49,1.42,1.91,.079,1.08,.09);
   for(const j of [-1,0,1])box(g,0xffeed3,1.37*s,1.42+j*.5,1.91,1.09,.08,.09)
  }
  for(let i=0;i<7;i++)box(g,c,0,2.66+i*.137,0,4.45-i*.63,.14,3.6);
  box(g,0x684037,0,.98,1.82,1.11,2,.13);oval(g,0xffc936,.34,.93,1.92,.13);
  box(g,0x904635,1.53,3.09,-.72,.54,1.84,.56)
 }
 function meadow(a,ice=false){
  a.object(0,0,g=>{
   box(g,ice?0xeaf6fc:0x96ce61,0,-.117,0,74,.31,74);
   for(let j=0;j<18;j++)valleyWorks.pine(g,12*Math.cos(j*.35),11*Math.sin(j*.35),.8+j%4*.16,ice);
   for(let j=0;j<47;j++){
    const x=8.6*Math.sin(j*18),z=7.3*Math.cos(j*3.47);
    if(Math.abs(x)+Math.abs(z)>5)gem(g,ice?0xc6deef:0x77b84e,x,.052,z,.51,.18,.3)
   }
  })
 }
 // Each stop can change the set, pose and story. Reopening a saved scene rebuilds its finished work.
 function trail({title,art,back,steps,build,finish,ice=false,start,index=0,record,draw,update,label,end='Continue',width,depth}){
  fieldTrip.launch({title,art,back,ice,start,width,depth,setup(a){
   a.people=[];a.n=index;a.view={up:5.64,away:7.48,look:1.34};
   meadow(a,ice);build?.(a);draw?.(a);
   a.labelText=()=>label?.(a)||title+' · '+a.n+'/'+steps.length;
   a.clue=()=>steps[a.n]?.[2]||'All done!';
   let hit=null;
   const landed=()=>{
    a.locked=false;a.busy=false;hit=null;
    const n=a.n,step=steps[n];
    a.save(()=>{
     if(record?.(data(),n+1,a)===false)return false;
     return true
    },()=>{
     a.n++;draw?.(a);const msg=typeof step[3]==='function'?step[3](a):step[3];
     if(a.n===steps.length)a.finish(msg,finish||back,end);
     else a.praise(msg)
    })
   };
   steps.forEach(([x,z,word,msg,tool,where],i)=>a.point(x,z,word,()=>{
    if(a.locked||a.n!==i)return;
    a.farmer.root.rotation.y=Math.atan2(x-a.p.x,z-a.p.z);
    if(!tool||quietMotion.matches)return landed();
    a.locked=a.busy=true;hit={time:a.time,tool}
   },{ready:()=>a.n===i,name:where||'star',hint:word,approach:{x:x-.59,z:z+1.1}}));
   a.step=dt=>{if(hit&&a.time-hit.time>=.72)landed()};
   a.mountPose=()=>{
    if(!hit)return;
    const phase=(a.time-hit.time)/.72;
    return {tool:hit.tool,phase,swing:Math.sin(pi*phase)**3,grip:1,tier:craft[hit.tool]||0,distance:1.24}
   };
   a.animate=(t,dt,speed)=>{
    update?.(a,t,dt,speed);
    for(const {rig,shade} of a.people){
     const v=rig.root.position;
     shade.position.set(v.x,.051,v.z);shade.visible=rig.root.visible;
     rig.animate(dt,t,t?rig.root.userData.pace||0:0,false,{wave:t?rig.root.userData.wave||0:0})
    }
   }
  }})
 }
 valleyBook.add('farm','sun','Living Valley','Build, play and explore',book,available);
 return {data,get,page,register,book,save,name,person,flower,cabin,meadow,trail,available}
})();
