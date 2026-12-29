'use strict';
// The river ribbon still has two vertices per row, so flood and drought can
// move it independently of the sand and gravel below it.
const shallows=(()=>{
 const crowns=Array.from({length:6},()=>new T.Vector4(0,-40,0,0));
 const swimmer=new T.Vector4(),nearby=[];
 function hollow(x,z){
  const d=x>6?Math.abs(x-riverX(z))/1.95:Math.hypot((x+68)/8.91,(z+25)/5.58);
  return -.53*clamp((1-d)*2.55,0,1)
 }
 function bed(parent,lake){
  const ps=[],ind=[],colors=[],r=brushSeed(lake?946:1232),rows=lake?88:177,cols=lake?12:20;
  const deep=new T.Color(0x237e96),middle=new T.Color(0x64bfaf),sand=new T.Color(0xe2bd77);
  function point(i,j){
   const q=lake?j/cols:2*j/cols-1,z=lake?5.98*q*Math.cos(tau*i/rows):i*.5-48;
   const x=lake?9.61*q*Math.sin(tau*i/rows):riverX(z)+(2.05+.06*Math.sin(2.6*z))*q;
   const depth=clamp((.93-Math.abs(q))*(lake?3.6:1.65),0,1);
   return [x,(lake?.074:.012)-.277*depth,z,depth]
  }
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
   const [x,y,z,d]=point(i,j),k=i*(cols+1)+j;
   const c=sand.clone().lerp(middle,clamp(d*2.75,0,1)).lerp(deep,d).multiplyScalar(.81+r()*.32);
   ps.push(x,y,z);colors.push(c.r,c.g,c.b);
   if(i&&j){
    const a=k-cols-2;
    ind.push(a,k-1,a+1,k-1,k,a+1)
   }
  }
  // In the lake the angular coordinate runs clockwise from south.
  if(lake)ind.reverse();
  shape(parent,geometry(ps,ind,colors),solid,0,0,0);
  for(let i=0;i<(lake?100:200);i++){
   const [x,y,z]=point(r()*rows,lake?cols*(.6+r()*.32):cols*(r()>.5?.5:-.5)*(.25+r()*.66)+cols*.5);
   const w=.038+r()*.097;
   gem(parent,[0xe0c999,0x4b8780,0x7aaca1,0x527582][i%4],x,y,z,w*1.38,w*.85,w);
   if(i%5===2)for(let l=-1;l<2;l++)gem(parent,0x399277,x+.032*l,y+.048,z,.041,.132,.035).rotation.z=-l*.45
  }
 }
 let anchorX=1e3,anchorZ=1e3,rev=-1;
 function mirrors(){
  // Six proxy crowns and the farmer give local reflections even on tablets.
  // Update the set only after a few steps or a change to a tree.
  swimmer.set(pos.x,pos.y+1,pos.z,.47);
  if(Math.abs(pos.x-10.55)>18&&Math.hypot(pos.x+68,pos.z+25)>24)return;
  if(rev===treeRevision&&Math.hypot(pos.x-anchorX,pos.z-anchorZ)<2.8)return;
  anchorX=pos.x;anchorZ=pos.z;rev=treeRevision;nearby.length=0;
  for(const s of forest)if(s.age>=3&&Math.abs(s.anchor.x-pos.x)<22&&Math.abs(s.anchor.z-pos.z)<22)nearby.push(s);
  const score=s=>dist(s.anchor,pos)+(pos.x>0?Math.abs(s.anchor.x-10.55)*.81:0);
  nearby.sort((a,b)=>score(a)-score(b));
  crowns.forEach((v,i)=>{
   const s=nearby[i];if(!s)return v.set(0,-40,0,0);
   const k=s.size*(s.age===4?1:.53);v.set(s.anchor.x,s.root.position.y+2.58*k,s.anchor.z,k*(s.pine?1.26:1.54))
  })
 }
 function trout(p,i){
  const tint=[0xff9c41,0x297582,0xe8f7df,0xffad46,0x568792][i%5];
  const body=group(p),fin=group(body,0,0,-.185),part=group(body);
  for(const s of [-1,1]){
   gem(fin,0xe47c37,s*.052,0,-.095,.12,.055,.204).rotation.y=-s*.43;
   gem(part,0xe88e41,s*.102,0,.028,.081,.051,.134).rotation.y=-s*.6;
   oval(part,ink,.065*s,.04,.138,.036,.037,.038,6)
  }
  oval(part,tint,0,0,0,.176,.15,.482,9);
  gem(part,0x2a6670,0,.072,-.05,.036,.06,.161);
  for(let k=0;k<3;k++)gem(part,i%2?0xb0db94:0xffebca,0,.064-.007*k,-.092+.1*k,.117,.018,.043);
  bake(part,false);bake(fin,false);
  body.scale.setScalar(.82+.075*(i%5));body.visible=false;
  return {body,fin}
 }
 function swim(shoal,t){
  mirrors();
  for(const [j,{body,fin}] of shoal.entries()){
   const lake=j>=12,phase=.316*t+j*8.417,a=Math.sin(phase),b=Math.cos(phase);
   const z=lake?-25+(3.57+.37*Math.cos(j))*a:[2.23,-14,14.6,-30][j/3|0]+j%3*1.52+2.27*a;
   body.visible=Math.abs(pos.x-(lake?-68:10.55))<17&&Math.abs(pos.z-z)<16;
   if(!body.visible)continue;
   const x=lake?-68+5.25*b:riverX(z)+.87*b;
   const turn=lake?Math.atan2(-5.25*a,3.7*b):Math.atan2(-.87*a+.6*b*Math.cos(.39*z),2.27*b);
   const kick=Math.sin(10.2*t+2.3*j);
   body.position.set(x,(lake?-.014:-.094)+.018*Math.cos(t+j*1.55),z);
   body.rotation.y=turn+.054*kick;fin.rotation.y=.58*kick
  }
 }
 return {hollow,bed,swim,crowns,swimmer,trout}
})();
