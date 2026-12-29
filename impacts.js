'use strict';
// A small, reusable pool of chips. Simulate in world coordinates so the
// material keeps flying after the tool has recoiled or the farmer moves.
const chips=(()=>{
 const slots=48,items=[],dummy=new T.Object3D(),tint=new T.Color();
 const mats=new T.MeshLambertMaterial();
 const chips=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mats,slots);
 const stones=new T.InstancedMesh(new T.DodecahedronGeometry(.66),mats,slots);
 for(const mesh of [chips,stones]){
  mesh.userData.debris=true;mesh.frustumCulled=false;mesh.visible=false;mesh.count=0;scene.add(mesh);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 }
 function spray(s,final){
  if(quietMotion.matches)return;
  const wood=s.mat==='wood',ore=minerals[s.mat],angle=heading;
  const tintOre=ore?.color??0xbdc7c8;
  const forward=Math.sin(angle),across=Math.cos(angle);
  const n=final?23:14;
  const radius=wood?.209*(s.size||1):.439;
  const x=s.anchor.x-radius*forward,z=s.anchor.z-radius*across;
  const rand=Math.random;
  for(let i=0;i<n;i++){
   const dust=i%4===3,spark=i%6===0,leaf=final&&wood&&i%4===2;
   const side=(i%2?1:-1)*(.91+rand()*3.26),back=1.24-rand()*3.91;
   const speed=1.33+rand()*2.89;
   const c=leaf?(i%3?0x8dbd3e:0xf8bd46):spark?0xffefab:dust?(wood?0xffe3a4:0xcfc4aa):
    wood?[0xda833d,0xffca78,0xb46132,0xffdd93][i%4]:[tintOre,0x7f889c,tintOre,0x495972,0xcbd2d7][i%5];
   const w=(final?.109:.085)*(.63+rand());
   items.push({x,z,y:ground(s.anchor.x,s.anchor.z)+(leaf?1.8+rand()*.68:wood?.95:.93),
    vx:side*across+back*forward,vz:-side*forward+back*across,vy:speed,
    t:0,life:(dust?.32:spark?.4:.74)+rand()*.27,spin:(rand()-.5)*31,c,
    box:wood||spark,size:spark?[.041,.034,.25]:dust?[.053,.058,.063]:wood?[w*1.82,w*.56,w*.76]:[w,w*1.2,w*.92]})
  }
  if(items.length>slots)items.splice(0,items.length-slots)
 }
 function clear(){
  items.length=chips.count=stones.count=0;chips.visible=stones.visible=false
 }
 function tick(dt){
  if(!items.length){chips.visible=stones.visible=false;return}
  chips.count=stones.count=0;
  for(let i=items.length-1;i>=0;i--){
   const p=items[i];p.t+=dt;
   if(p.t>p.life){items.splice(i,1);continue}
   p.x+=dt*p.vx;p.z+=dt*p.vz;p.y+=dt*(p.vy-8*dt);p.vy-=16*dt;
   const floor=room?.12:.061+uplands.height(p.x,p.z);
   if(p.y<floor){
    p.y=floor;p.vy*=-.28;p.vx*=.59;p.vz*=.59;p.spin*=.71
   }
   dummy.position.set(p.x,p.y,p.z);
   dummy.rotation.set(p.spin*p.t,p.t*11,p.t*p.spin*.54);
   dummy.scale.fromArray(p.size).multiplyScalar(1-easeInto(.58,1,p.t/p.life));
   dummy.updateMatrix();
   const mesh=p.box?chips:stones;
   mesh.setColorAt(mesh.count,tint.setHex(p.c));mesh.setMatrixAt(mesh.count++,dummy.matrix)
  }
  for(const mesh of [chips,stones]){
   mesh.visible=!!mesh.count;mesh.instanceMatrix.needsUpdate=true;
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
 }
 return {spray,clear,tick}
})();
// Match both hands to the handle. Solve the elbow bend in torso space
// with a pole just outside the body so the arms never flip over the grip.
function holdTool(arm,wrist,body,weight){
 const {a,elbow,s}=arm,hand=V(.043*s,-.239,.045);
 const to=wrist.sub(body.position).applyQuaternion(body.quaternion.clone().invert()).sub(a.position);
 const upper=elbow.position.length(),lower=hand.length();
 const d=clamp(to.length(),.048,upper+lower-.0001),dir=to.normalize();
 const along=(d*d+upper*upper-lower*lower)/(2*d);
 const out=V(.83*s,-.88,-.16);
 out.addScaledVector(dir,-out.dot(dir)).normalize();
 const bend=out.multiplyScalar(Math.sqrt(Math.max(0,upper*upper-along*along))).addScaledVector(dir,along);
 const q=new T.Quaternion().setFromUnitVectors(elbow.position.clone().normalize(),bend.clone().normalize());
 const fore=dir.multiplyScalar(d).sub(bend).applyQuaternion(q.clone().invert());
 const r=new T.Quaternion().setFromUnitVectors(hand.normalize(),fore.normalize());
 a.quaternion.slerp(q,weight);elbow.quaternion.slerp(r,weight)
}
function gatherPose(p,heroTool,arms,body){
 heroTool.visible=!!p.tool;
 if(!p.tool)return;
 const {swing,tool,tier,grip,phase,distance}=p;
 const style=tool+tier+(heirlooms.has(tool)?'legend':'');
 if(heroTool.userData.style!==style){
  for(const part of heroTool.children)part.children[0].geometry.dispose();
  heroTool.clear();heroTool.add(fieldTool(null,tool,tier));
  heroTool.userData.style=style
 }
 const axe=tool==='axe',wind=span(phase,0,.26,.34,.56),hit=span(phase,.42,.56,.61,.91);
 const snap=phase>.565?Math.sin((phase-.565)*23)*Math.exp(-10*(phase-.565)):0;
 const turn=axe?.42+.28*wind-1.04*swing:.12*(1-swing);
 body.rotation.y+=turn*grip;body.rotation.z+=grip*(axe?-.128+.21*swing:-.075*wind);
 body.position.x+=grip*(.063*wind-.076*hit);
 body.position.z+=grip*(axe?.073:.058)*hit;
 const dir=V(),edge=V(),at=heroTool.position;
 if(axe){
  const a=mix(-.13-.69*wind,1.017,swing)-.113*snap;
  dir.set(Math.cos(a),.73-.88*swing,Math.sin(a)).normalize();
  edge.set(-Math.sin(a),0,Math.cos(a));
  at.set(mix(.242+.047*wind,.017,swing),mix(.974+.075*wind,1.032,swing),mix(.285,clamp(distance-.743,.172,.446),swing))
 }else{
  const a=mix(.91-.295*wind,1.167,swing)-.102*snap;
  dir.set((1-swing)*.46,Math.cos(a),Math.sin(a)).normalize();edge.set(0,-Math.sin(a),Math.cos(a));
  at.set(.098*(1-swing),mix(1.185+.142*wind,1.092,swing),mix(.476,clamp(distance-.622,.32,.464),swing))
 }
 heroTool.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(dir,edge),dir,edge));
 heroTool.scale.setScalar(Math.max(.001,grip));
 for(const arm of arms){
  const offset=(axe?1:-1)*arm.s*.096;
  holdTool(arm,at.clone().addScaledVector(dir,offset),body,grip)
 }
}
function strikePose(w,beat,phase,u,pose){
 const {s,tool,tier,swings}=w,wood=tool==='axe',end=beat===swings-1;
 const swing=span(phase,.302,.557,.61,.978);
 Object.assign(pose,{tool,tier,swing,phase,grip:span(u*swings,0,.138,swings-.115,swings),
  distance:dist(pos,s.anchor)-(wood?.21*(s.size||1):.438),
  kneel:(wood?.18:.195)*swing,reach:.42*swing});
 if(phase>=.55&&w.hit!==beat){w.hit=beat;chips.spray(s,end)}
 if(quietMotion.matches)return;
 const recoil=Math.max(0,phase-.55);
 const kick=Math.sin(recoil*29)*Math.exp(-recoil*10),model=s.model;
 const tumble=end?easeInto(.614,1,phase):0;
 const bend=(wood?.082:.126)*kick+(wood?1.1:0)*tumble;
 const spin=w.restTurn;
 model.rotation.set(bend*Math.cos(heading-spin),spin,-bend*Math.sin(heading-spin),'YXZ');
 const size=w.restSize*(1-.91*tumble*tumble);
 model.scale.set(size,size*(1-.13*kick),size)
}
