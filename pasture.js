'use strict';
// Small joints, coat patterns and movement shared by the starter herd,
// later breeds, the grooming pen and the animal portraits.
const pasture=(()=>{
 function flank(p,coat,spot,y,w,h,d,pied){
  const ps=[],colors=[],idx=[],n=24,rings=17;
  const base=new T.Color(coat),patch=new T.Color(spot),c=new T.Color();
  for(let j=0;j<=rings;j++){
   const a=pi*(j/rings-.5),z=Math.sin(a),b=Math.cos(a)**.73;
   const haunch=1+.077*Math.cos(4.86*z+.09)-.06*z;
   for(let i=0;i<n;i++){
    const theta=tau*i/n,x=b*Math.sin(theta)*haunch,up=b*Math.cos(theta);
    ps.push(x*w*.486,y+h*(up*.49+.038*z-.022*z*z),z*d*.5);
    const side=Math.sign(x),m=z*side;
    const edge=.117*Math.sin(12*x-5*z)+.083*Math.sin(up*11+z*8+side);
    const marking=Math.min(Math.hypot(m*1.87-.46,up+.26*side),
       Math.hypot(m*2.04+1.16,up-.38),Math.hypot((m+.22)*2.8,up-1));
    const blend=pied?clamp((.74+edge-marking)*13,0,1):0;
    c.copy(base).lerp(patch,blend).multiplyScalar(.984+.154*up+.037*Math.cos(16*z-3*x));
    colors.push(c.r,c.g,c.b);
    const k=j*n+i,q=j*n+((i+1)%n);
    if(j)idx.push(k-n,k,q-n,q-n,k,q)
   }
  }
  shape(p,geometry(ps,idx,colors),solid,0,0,0);
  // Neck between the shoulders, visible when reaching down for grass.
  oval(p,coat,0,y+.103,d*.327,w*.703,h*.773,d*.402,11).rotation.x=-.27
 }
 function shin(p,coat,hoof,w,y,front){
  const knee=front>0?.042:-.068;
  oval(p,coat,0,-.032,-knee*.34,w*.312,y*.91,w*.357,9);
  rod(p,coat,[0,-.041,0],[0,-y*.53,knee],w*.135,8,w*.09);
  rod(p,coat,[0,-y*.52,knee],[0,-y+.109,.019],w*.09,8,w*.071);
  oval(p,coat,0,-y*.53,knee,w*.191,w*.196,w*.188,7);
  tube(p,hoof,0,-y+.127,.011,w*.085,w*.105,.101,8);
  for(const side of [-1,1])oval(p,hoof,side*w*.052,-y+.063,.038,w*.127,.129,.239,8).rotation.y=side*.075
 }
 function muzzle(head,nose,z){
  for(const side of [-1,1]){
   for(let k=0;k<3;k++)oval(head,nose,side*(.221+k*.047),-.155+.034*k,z-.015*k-.008*k*k,.021,.017,.02,6);
   oval(head,0xffc0a6,side*.132,-.046,z+.012,.083,.018,.026,7)
  }
 }
 // Keep the ears in a single draw with the head. Cues are
 // independent per animal. Clones share mesh data but have their own weights.
 // Select whole eye components before the meshes are merged. The eyes, glints
 // and pupils close together, leaving the coat and eyebrows in place.
 function face(p,eyeX,eyeY,origin=.37){
  const eyes=[];
  let count=0;
  p.traverse(o=>{
   if(!o.isMesh)return;
   const {x,y,z}=o.position,n=o.geometry.attributes.position.count;
   if(z>.23&&Math.abs(Math.abs(x)-eyeX)<.033&&Math.abs(y-eyeY)<.048)
    eyes.push([count,count+n]);
   count+=n
  });
  bake(p,false,coatPaint);
  const v=p.children[0].geometry.attributes.position,delta=new Float32Array(3*v.count);
  for(const [first,end] of eyes)for(let i=first;i<end;i++){
   delta[3*i+1]=.92*(eyeY-v.getY(i));
   delta[3*i+2]=-.008
  }
  ears(p,origin,new T.BufferAttribute(delta,3))
 }
 function ears(p,origin=.37,blink=null){
  const mesh=p.children[0],g=mesh.geometry,v=g.attributes.position;
  g.morphTargetsRelative=true;
  g.morphAttributes.position=(origin?[-1,1]:[]).map(sign=>{
   const a=[];
   for(let i=0;i<v.count;i++){
    const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
    const amount=clamp((sign*x-origin)*4.3,0,1)*(y>.091&&z<.167?1:0);
    a.push(-sign*.056*amount,.146*amount,-.097*amount)
   }
   return new T.Float32BufferAttribute(a,3)
  });
  if(blink)g.morphAttributes.position.push(blink);
  mesh.updateMorphTargets()
 }
 function flick(p,t,seed){
  const weights=p.children[0]?.morphTargetInfluences;
  if(!weights)return;
  if(weights.length!==2){
   const phase=(t*(1.52+.17*Math.sin(seed))+seed*3.61);
   weights[weights.length-1]=quietMotion.matches?0:clamp((Math.cos(phase)-.978)*66,0,1);
   if(weights.length===1)return
  }
  for(let i=0;i<2;i++){
   const t1=t*(i?1.16:1)+seed+3.64*i;
   weights[i]=quietMotion.matches?0:Math.max(0,Math.cos(t1))**24*(.56+.4*Math.cos(t1*19))
  }
 }
 function swish(t){
  return quietMotion.matches?0:.201*Math.sin(t*1.67)+.734*Math.sin(t*5.48)*Math.max(0,Math.sin(.94*t))**2
 }
 function step(part,t,pace,sign,bird){
  const stride=Math.sin(t)*sign,raise=Math.max(0,Math.cos(t)*sign);
  part.rotation.x=stride*pace*(bird?.534:.361);
  if(part.userData.atRest===undefined)part.userData.atRest=part.position.y;
  part.position.y=part.userData.atRest+pace*(raise*(bird?.074:.112)-.034*stride*stride)
 }
 return {flank,shin,muzzle,face,ears,flick,swish,step}
})();
