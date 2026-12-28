'use strict';
// One nursery, one stall count. The family book remembers pictures and
// names independently of inventory, including grown animals that move on.
const familyAlbum=(()=>{
 const {page,shelf}=valleyBook;
 const kinds={
  hen:['Golden chicken','Golden chick','Two hens','A sunny crest and long tail feathers'],
  cow:['Highland cow','Highland calf','Holsteins or Jerseys','Rust curls and wide, sweeping horns'],
  sheep:['Rainbow sheep','Rainbow lamb','Two sheep','Clouds of colourful wool']
 };
 const effects={
  Friendly:'Starts with half a heart',
  Early:'Grows up one night sooner',
  Silky:'Daily cuddles help produce gold goods',
  Productive:'One extra item at two hearts'
 };
 const colours=['Classic','Chestnut','Midnight','Golden'];
 const swatches=[0xfff6dd,0xb66537,0x38364b,0xf9bd35];
 const family=id=>ranch.kind(id).family;
 const coat=id=>[1,2,3].includes(farm.pals[id]?.coat)?farm.pals[id].coat:0;
 const rare=id=>{
  if(!farm.pals[id])return '';
  const k=family(id);
  return kinds[k]&&(farm.pals[id].heritage===k||k==='hen'&&coat(id)===3)?k:''
 };
 const display=id=>kinds[rare(id)]?.[ranch.adult(id)?0:1]||'';
 const eligible=(a,b)=>!!kinds[family(a)]&&family(a)===family(b)&&([a,b].some(rare)||[a,b].every(id=>farm.pals[id].bond>=4));
 const born=id=>farm.pals[id]?.born||farm.day;
 const picture=k=>ranch.ids().find(id=>rare(id)===k);
 const record=k=>farm.ranch.heritage?.[k];
 const count=()=>Object.keys(kinds).filter(k=>!!picture(k)||!!record(k)).length;
 const canVisit=()=>chapter()>=7&&!voyage;
 const genes=id=>farm.pals[id].traits||estate.firstTraits(id);
 function remember(id){
  const k=rare(id);
  if(k&&!record(k))(farm.ranch.heritage??={})[k]={name:farm.pals[id].name,day:born(id)}
 }
 function welcome(id,parents,choice){
  if(!parents)return;
  const p=farm.pals[id],k=family(id);
  // A face patch follows one line and the tail marking follows the other.
  p.markings=parents.map((v,i)=>farm.pals[v]?.markings?.[i]??coat(v));
  p.familyNames=parents.map(v=>farm.pals[v]?.name||'Old friend');
  if(choice===k&&kinds[k]){
   p.heritage=k;
   if(k==='hen')p.coat=3
  }
  remember(id)
 }
 function markings(id,body,head,bird){
  const m=farm.pals[id].markings;
  if(!Array.isArray(m)||m.length!==2)return;
  const [a,b]=m.map(v=>swatches[v]||swatches[0]),cow=family(id)==='cow',pig=family(id)==='pig';
  if(bird){
   for(const s of [-1,1])oval(head,a,.192*s,.295,.276,.092,.071,.088,8);
   for(const s of [-1,0,1])oval(body,b,s*.118,.667,-.533,.115,.151,.118,8).rotation.x=-.88
  }else{
   oval(head,a,0,pig?.211:.283,pig?.402:.391,.128,.155,.122,9);
   for(const s of [-1,1]){
    const x=(cow?.382:pig?.334:.294)*s;
    oval(body,b,x,cow?1.19:pig?.712:.908,cow?-.736:-.566,.27,.222,.261,9)
   }
  }
 }
 function lineage(id){
  const p=farm.pals[id];
  return p.parents?.map((v,i)=>safeName(farm.pals[v]?.name||p.familyNames?.[i])||'Past herd')||[]
 }
 function plan(a,b,confirm){
  const k=family(a),info=kinds[k];
  for(const v of [a,b]){
   note(farm.pals[v].name+' · '+colours[coat(v)]+' · '+[...new Set(genes(v))].join(' or '))
  }
  note('One trait from each parent. The face mark follows '+farm.pals[a].name+' and the tail mark follows '+farm.pals[b].name+'.');
  if(!info)return;
  const ready=eligible(a,b);
  option(k,info[1],ready?'Pick this rare family instead · One space · Free':'Build two hearts with each parent',()=>confirm(k),!ready)
 }
 function sheet(id,back=()=>album()){
  if(!ranch.ids().includes(id))return album();
  const p=farm.pals[id],k=rare(id),parents=lineage(id);
  page(p.name,ranch.breed(id),back);
  bondBar(p);
  note((display(id)||ranch.kind(id).name)+' · '+colours[coat(id)]+' coat'+(p.born?' · Born on day '+p.born:''));
  if(k)note(kinds[k][3]);
  option(ranch.breed(id),'See up close','Turn your animal to see the markings',()=>pose(id,k,()=>sheet(id,back)),!canVisit()||machinery.active);
  if(parents.length){
   note('Family · '+parents.join(' + '));
   if(p.markings)note('Face · '+colours[p.markings[0]]+'   Tail · '+colours[p.markings[1]])
  }
  for(const [i,t] of genes(id).entries())if(effects[t])note(t+(parents[i]?' from '+parents[i]:'')+' · '+effects[t]);
  for(const [i,key] of (p.parents||[]).entries())if(ranch.ids().includes(key))
   option(ranch.breed(key),'Parent · '+parents[i],'See their traits',()=>sheet(key));
  const kids=ranch.ids().filter(v=>farm.pals[v].parents?.includes(id));
  for(const v of kids)option(ranch.breed(v),'Child · '+farm.pals[v].name,display(v)||ranch.kind(v).name,()=>sheet(v));
  option('heart','Visit '+p.name,'Care, petting and friendship',()=>ranch.animal(id))
 }
 function link(id,back){
  if(canVisit())option(ranch.breed(id),'Family card',display(id)||colours[coat(id)]+' coat · Traits and parents',()=>sheet(id,back))
 }
 function album(msg=''){
  if(!canVisit())return;
  page('Family album','heart',()=>shelf('friends'),msg);
  note(count()+' / 3 rare families · '+ranch.space());
  option('barn','Open nursery','See parents and babies',()=>ranch.book('family'));
  note('Choose two unrelated adults with one heart each. Two hearts each unlock a rare family choice. A rare parent can pass on that look at one heart. Regular births still have a chance of gold.');
  for(const [k,[name,,pair,detail]] of Object.entries(kinds)){
   const id=picture(k),past=record(k);
   option(k,name+(past||id?' ✓':''),id?farm.pals[id].name+' · '+detail:past?safeName(past.name)+' · Day '+past.day:pair+' · Preview',()=>id?sheet(id):pose(null,k,()=>album()),!id&&machinery.active)
  }
  note('My herd · Choose any animal for its family card.');
  for(const id of ranch.ids())option(ranch.breed(id),farm.pals[id].name,display(id)||colours[coat(id)]+' · '+genes(id).join(' · '),()=>sheet(id))
 }
 function pose(id,k,back){
  if(!canVisit()||machinery.active)return;
  const type=id?ranch.breed(id):k;
  const name=id?farm.pals[id].name:kinds[k][0];
  fieldTrip.launch({title:name,art:type,back,start:[0,1],width:.01,depth:1,setup:a=>{
   a.blocked=()=>true;
   a.shadow.visible=a.farmer.root.visible=false;
   a.view={up:2.78,away:6.82,look:1.089};
   const {scene}=a;
   a.object(0,0,g=>{
    box(g,0x88bb58,0,-.29,0,43,.55,43);
    tube(g,0xfcdaa6,0,.057,0,2.3,2.356,.116,28);
    tube(g,0x227776,0,.124,0,2.15,2.16,.069,28);
    for(const s of [-1,1]){
     box(g,0xf7ddac,0,s>0?.6:1.08,-3.25,22,.137,.142);
     for(let i=0;i<6;i++){
      box(g,0x9f5f31,s*(.94+i*1.8),.67,-3.25,.226,1.34,.227);
      valleyWorks.pine(g,s*(1.46+i*1.94),-8.92,.98+.71*Math.cos(i),seasonIndex()===3);
      oval(g,i%2?0xe98f63:0xffd452,s*(.94+i*1.8),1.388,-3.25,.284)
     }
    }
   });
   const rig=herdArt.make(type,scene,id,k);
   const cow=type==='cow'||type==='jersey';
   rig.root.position.y=.164;rig.root.scale.setScalar((cow?1.086:rig.bird?1.664:1.32)*(id&&!ranch.adult(id)?.828:1));
   contact(scene,0,0,cow?2.81:2.25,3,.172);
   let yaw=-.613,goal=yaw;
   a.labelText=()=>id?display(id)||ranch.kind(id).name:'Preview';
   a.point(0,0,'Turn',()=>{goal+=pi/2;a.fx=a.time;a.busy=true},{height:3.064,hint:id?colours[coat(id)]+' coat':kinds[k][2]});
   a.animate=(t,dt)=>{
    a.mark.visible=false;
    yaw=quietMotion.matches?goal:mix(yaw,goal,1-Math.exp(-dt*9));
    rig.root.rotation.y=yaw;a.busy=Math.abs(goal-yaw)>.01;
    herdArt.animate(rig,t)
   }
  }})
 }
 valleyBook.add('friends','heart','Family album',()=>count()+' / 3 rare families · Visit the nursery',()=>album(),canVisit,()=>!!farm.ranch.pairs.length);
 function discovery(k){
  const old=record(k),id=picture(k);
  return old?.day||id&&farm.pals[id].born||!!(id||old)
 }
 return {discovery,album,plan,welcome,remember,display,rare,markings,eligible,link}
})();
