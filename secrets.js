'use strict';
// All doors into the same story share the original pages, chest, fish and village.
// Only optional detours and half-finished jobs need additional saved state.
const secrets=(()=>{
 const {read,data}=life;
 const sites=['forest','deep','islet'],names=['Forgotten Forest','Glow Lake','Bell Island'];
 const ink=['wood','diamond','sailboat'],animals=['White stag','Golden fox','Snowy owl'];
 const marks=()=>read().trail||{},write=()=>data().trail??={};
 const found=i=>!!(read().pages&(1<<i));
 const missing=()=>Math.max(0,sites.indexOf(life.nextPage()));
 const hint=()=>read().chest?'Choose your own trail':read().pages===7?'Look between the oak roots':['Follow a rabbit into the woods','Find the lantern beyond the lake','Listen for the island bell'][missing()];
 const button=(p,ic,name,fn,small='')=>{
  const b=document.createElement('button');b.type='button';
  if(ic)b.innerHTML=icon(ic);const label=document.createElement('span');label.textContent=name;b.append(label);
  if(small){const s=document.createElement('small');s.textContent=small;label.append(s)}
  b.onclick=ev=>{ev.stopPropagation();if(b.isConnected)fn()};p.append(b);return b
 };
 function text(p,t,tag='div'){
  const e=document.createElement(tag);e.textContent=t;p.append(e);return e
 }
 // A torn corner becomes coloured as each page comes home.
 function map(){
  const tiles=[
   '<path fill="#87a94c" d="M0 16L106 4 103 99 4 92Z"/><path stroke="#70452d" stroke-width="9" d="M53 68V31"/><path fill="#286849" d="M28 46Q8 31 31 27Q41 3 57 23Q85 9 81 34Q95 59 60 52Z"/><path stroke="#ebbd71" stroke-width="4" d="M44 72l16-15m-16 0 16 15"/>',
   '<path fill="#8875a0" d="M108 4L211 12 203 94 105 99Z"/><ellipse cx="157" cy="55" rx="40" ry="17" fill="#54cbd4"/><path fill="#d6eeea" d="M133 56L120 32 132 21 142 56M173 51L180 13 195 29 183 54"/><path fill="#fff8c5" d="M141 49q11-14 21 0l9-6v12l-9-5q-10 10-21-1"/>',
   '<path fill="#43afa8" d="M213 12L314 8 317 97 206 94Z"/><ellipse fill="#f5dc92" cx="263" cy="52" rx="39" ry="24"/><ellipse fill="#94b95b" cx="264" cy="47" rx="34" ry="20"/><path fill="#764935" d="M248 53V21h32v33h-5V27h-22v26Z"/><path fill="#ffc743" stroke="#8e5125" stroke-width="1.5" d="M254 46q5-2 5-12a6 6 0 0 1 12 0q0 10 5 12Z"/>'
  ];
  return '<svg class="mapInk" role="img" aria-label="Grandma’s map. '+life.pageCount()+' pieces found" viewBox="0 0 320 104"><rect width="320" height="104" rx="11" fill="#d99755"/>'+tiles.map((tile,i)=>'<g opacity="'+(found(i)?1:.19)+'">'+tile+'</g>').join('')+
   '<path d="M38 75Q92 38 139 71T279 62" fill="none" stroke="#71402b" stroke-width="3" stroke-dasharray="4 5"/>'+
   names.map((n,i)=>'<text x="'+(54+104*i)+'" y="86" text-anchor="middle" font-family="system-ui" font-weight="800" font-size="11" fill="#fff5c6" stroke="#4c331f" stroke-width="3.5" paint-order="stroke">'+(found(i)?['Old oak','Lantern','Bell'][i]:'?')+'</text>').join('')+'</svg>'
 }
 function noteCard(parent,i){
  const page=brook.pages[i];
  text(parent,'Page '+(i+1)+' · '+page[1],'strong');
  text(parent,found(i)?'“'+page[2]+'”':'Missing · '+names[i]);
 }
 function progress(i){
  const m=marks();
  if(!found(i)){
   if(i===0)return ['Follow the rabbit','Lift the ivy','Read the note at the oak'][m.wood||0];
   if(i===1)return ['Wake the crystal','Light the lantern','Collect the note'][m.lake||0];
   return m.bell?'Read the note':'Ring the bell'
  }
  if(i===0&&read().pages===7&&!read().chest)return ['Dig at the roots','Keep digging','Lift the tin'][m.dig||0];
  if(i===0&&m.campDay!==farm.day)return m.fireDay===farm.day?'Finish supper':m.pitchDay===farm.day?'Light your fire':'Pitch a tent';
  if(i===1&&read().fished!==farm.day)return 'Fish from the pier';
  if(i===2&&read().island!==2)return read().island?'Help Nico build his bakery':'Help Uma rebuild';
  if(!m.photos?.[i])return 'Follow the prints';
  return ['Visit camp','Explore the shore','Visit the bakery'][i]
 }
 function book(archive=false){
  const short=littleMenu.active()&&archive!==true;
  valleyBook.page('Grandma’s map','orders',archive===true?()=>book():()=>porchClub.menu());
  const card=text(content,'');card.className='secretSheet';card.innerHTML=map();
  text(card,hint(),'strong');
  if(!read().chest)option('boot','Follow the clues',progress(missing())+' · '+names[missing()],()=>ownWorld.go(sites[missing()]));
  else text(card,'Your family map is complete. Keep exploring with the Trails button.');
  if(short){
   option('orders','My pages & photos',life.pageCount()+' of 3 pages',()=>book(true));
   option('star','Grandma’s five years','Farm story and reputation',()=>seasonsBook.story());
   littleMenu.tidy();return
  }
  const count=Object.keys(marks().photos||{}).length;
  text(card,count===3?'All three wildlife photos are in your book!':'Wildlife photos · '+count+' / 3. Choose Trails, then Find prints.');
  for(let i=0;i<3;i++){
   const p=text(content,'');p.className='secretSheet';noteCard(p,i);
   const shot=marks().photos?.[i];
   if(shot&&/^data:image\/jpeg;base64,/.test(shot.pic)){const img=document.createElement('img');img.alt=animals[i];img.src=shot.pic;p.append(img);text(p,animals[i]+' · Day '+shot.day)}
   option(ink[i],names[i],progress(i)+' · '+animals[i],()=>ownWorld.go(sites[i]))
  }
  if(marks().spring)note('Firefly spring · You found Uma’s Moon carrot.');
  if(read().chest)note('Grandma’s tin · Opened on day '+read().chest);
  option('star','Grandma’s five years','Story milestones and reputation',()=>seasonsBook.story())
 }
 function sheet(a,title,draw){
  if(a.locked||a.sheet)return;
  a.to=null;a.keys.clear();a.drag=null;a.locked=true;
  const veil=text(content,'');veil.className='trailNote';a.sheet=veil;
  const paper=text(veil,'');paper.setAttribute('role','dialog');paper.setAttribute('aria-label',title);
  const close=()=>{if(!veil.isConnected)return;veil.remove();a.sheet=null;a.locked=false;a.message='';a.refresh();a.action.focus({preventScroll:true})};
  const head=text(paper,title,'header');
  const exit=button(head,'boot','Back',close);
  const row=(ic,label,go,sub,main=false)=>{
   const b=button(paper,ic,label,()=>{close();go()},sub);b.className='trailRow'+(main?' go':'');return b
  };
  draw(paper,row,close);exit.focus({preventScroll:true});
  veil.onclick=e=>{if(e.target===veil)close()}
 }
 function journal(a,pageNo){
  sheet(a,pageNo!=null?'A letter from Grandma':'Grandma’s map',(p,row)=>{
   p.insertAdjacentHTML('beforeend',map());
   if(pageNo!=null)noteCard(p,pageNo);
   if(!read().chest)row('boot',read().pages===7?'Find the old oak':'Keep exploring',()=>a.follow(a.main()),hint(),true);
   if(pageNo==null)for(let i=0;i<3;i++)if(found(i))noteCard(p,i);
   row('compass','Choose a trail',a.choose,'Camp, go fishing or look for animals');
   if(read().chest)text(p,'Grandma’s seed tin is safe. The old trails are yours to explore.')
  })
 }
 function routes(a){
  a.obstacles=[];
  a.solid=(x,z,rx,rz=rx)=>a.obstacles.push([x,z,rx,rz]);
  a.clear=(x,z)=>Math.abs(x)<=a.width&&Math.abs(z)<=a.depth&&
   !a.obstacles.some(([cx,cz,w,h])=>((x-cx)/w)**2+((z-cz)/h)**2<1)&&!a.water?.(x,z);
  a.blocked=q=>!a.clear(q.x,q.z);
  a.routeTo=goal=>{
   const points=walkingLeg(a.p,goal,.32,true,a.clear).map(({x,z})=>({x,z}));
   const last=points.at(-1)||a.p;
   if(a.clear(goal.x,goal.z)&&clearPath(last,goal,a.clear))points.push(goal);
   if(!points.length)return null;
   if(goal.item)points.at(-1).item=goal.item;
   for(let j=1;j<points.length;j++)points[j-1].next=points[j];
   return points[0]
  };
  const lights=Array.from({length:12},(_,i)=>gem(a.scene,i%2?0xffdf60:0xfff5a7,0,0,0,.17,.115,.25));
  // Draw an advisory trail around obstacles without assigning any motion.
  let lastGoal,from,trail;
  a.guide=()=>{
   let p=a.p,q=null;
   if(!a.close&&a.focus){
    const goal=a.focus.approach||a.focus;
    if(lastGoal!==a.focus||!from||dist(p,from)>.84){
     lastGoal=a.focus;from={x:p.x,z:p.z};
     trail=clearPath(p,goal,a.clear)?goal:a.routeTo({x:goal.x,z:goal.z})
    }
    q=trail;
    while(q&&dist(p,q)<.48)q=q.next
   }else from=null;
   let part=.61;
   for(const [i,m] of lights.entries()){
    while(q&&dist(p,q)<part){part-=dist(p,q);p=q;q=q.next}
    m.visible=!!q&&!a.locked&&!a.won;
    if(!m.visible)continue;
    const t=part/(dist(p,q)||1);
    m.position.set(mix(p.x,q.x,t),.15+(quietMotion.matches?0:.048*Math.sin(i-a.time*5)),mix(p.z,q.z,t));
    m.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);part+=.65
   }
  }
 }
 function enter(i,focus='',start){
  if(!openBeds())return;
  if(!panel.open)valleyBook.page(names[i],ink[i],book);
  fieldTrip.launch({title:names[i],art:ink[i],width:11,depth:10,start:start||[0,i===1?7.26:8.6],back:()=>brook.journal(i),setup(a){
   routes(a);
   a.i=i;a.people=[];a.effects=[];a.events=[];a.stops={};a.spin=0;
   a.focusOnly=true;a.view={up:6.45,away:6.87,look:1.06};
   a.tabs=text(a.pad,'');a.tabs.className='trailTabs';
   a.mapButton=button(a.tabs,'orders',life.pageCount()+'/3',()=>journal(a));
   a.choose=()=>sheet(a,'Which way?',(p,row)=>{
    const primary=a.main();p.classList.add('trailGrid');
    for(const t of new Set([primary,...a.items]))if(t&&t.ready()&&t.list!==false){
     row(t.ic,t.how(),()=>a.follow(t),t.hint()+' · '+Math.ceil(dist(a.p,t))+' m',t===primary)
    }
    row('orders','Grandma’s pages',()=>journal(a),'Read the clues and see the map');
    row('compass','Short adventures',()=>brook.journal(i),'Choose another activity')
   });
   button(a.tabs,'compass','Trails',a.choose);
   a.stop=(key,x,z,ic,label,clue,use,ready=()=>true,opt={})=>{
    const how=()=>typeof label==='function'?label():label;
    const it=a.point(x,z,how,()=>{
     if(a.locked||!ready())return;
     a.pinned=null;a.farmer.root.rotation.y=Math.atan2(x-a.p.x,z-a.p.z);
     use()
    },{key,ic,hint:()=>typeof clue==='function'?clue():clue,ready,approach:{x:x-.38,z:z+.98},radius:1.61,badgeHeight:1.52,...opt});
    Object.defineProperty(it,'name',{get:()=>opt.where||how()});
    a.stops[key]=it;return it
   };
   a.beforeWalk=t=>{a.pinned=t};
   a.follow=t=>{if(t&&t.ready()){a.waypoint=null;a.pinned=t;a.message='';a.refresh()}};
   a.target=()=>{
    if(a.pinned?.ready())return a.pinned;
    a.pinned=null;
    let near=null,min=1.29;
    for(const t of a.items)if(t.ready()&&dist(a.p,t)<min){near=t;min=dist(a.p,t)}
    return near||a.main()
   };
   a.labelText=()=>a.focus?a.focus.how()+(dist(a.p,a.focus)<a.focus.radius?'':' · '+Math.ceil(dist(a.p,a.focus))+' m'):names[i];
   a.clue=()=>a.focus?.hint()||'Pick a trail';
   a.job=(kind,seconds,then)=>{
    if(a.locked)return;
    a.busy=a.locked=true;a.to=null;a.message='';a.jobState={kind,seconds,then,from:a.time,phase:0}
   };
   a.mountPose=()=>{
    const job=a.jobState;
    if(!job)return;
    const phase=job.phase;
    if(job.kind==='kneel')return {kneel:Math.sin(phase*pi),reach:.67};
    if(job.kind==='cast')return {throwing:Math.sin(phase*pi),reach:.63};
    return {tool:job.kind,phase,swing:Math.sin(pi*phase)**3,grip:1,tier:0,distance:1.2}
   };
   a.commit=(fn,msg,extra)=>a.save(()=>fn(data(),write())!==false,()=>{
    a.mapButton.querySelector('span').textContent=life.pageCount()+'/3';
    a.praise(msg);extra?.()
   });
   a.take=()=>a.job('kneel',.83,()=>a.commit(d=>{
    if(found(i))return false;
    d.pages=(d.pages||0)|(1<<i)
   },'A page from Grandma!',()=>journal(a,i)));
   a.leave=(to)=>enter(to);
   secretLand.build(a);
   [wood,lake,island][i](a);
   secretLife.tracks(a);
   if(focus&&a.stops[focus]?.ready())a.pinned=a.stops[focus];
   let next=0;
   a.step=(dt,speed)=>{
    if(a.sheet)return;
    const j=a.jobState;
    if(j){
     j.phase=quietMotion.matches?1:Math.min(1,(a.time-j.from)/j.seconds);
     if(j.phase>=1){a.busy=a.locked=false;a.jobState=null;j.then();if(!a.pad.isConnected)return}
    }
    for(const fn of a.events)fn(dt,speed);
    if(a.time>=next){next=a.time+.12;a.refresh()}
   };
   a.animate=(t,dt,speed)=>{
    a.guide();
    for(const f of a.effects)f(t,dt,speed);
    for(const {rig,shade} of a.people){
     const r=rig.root,p=r.position;shade.visible=r.visible;
     if(!r.visible)continue;
     shade.position.set(p.x,.067,p.z);
     rig.animate(dt,t,r.userData.speed||0,false,{wave:dist(p,a.p)<3?.52:0})
    }
   }
  }})
 }
 function wood(a){secretLife.forest(a)}
 function lake(a){secretLife.lake(a)}
 function island(a){secretLife.island(a)}
 return {enter,book,map,button,text,sheet,journal,routes,found,marks,write,names,animals,missing}
})();
