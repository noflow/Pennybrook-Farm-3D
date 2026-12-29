'use strict';
// Spot your buddy's ears or follow a riddle. Every search is optional and
// untimed. Finding all three spots unlocks a group portrait in the play yard.
const peekaboo=(()=>{
 const {el}=croft;
 const names=['Hay','Flowers','Wagon'],arts=['hay','flower','wagon'];
 const pets=['dog','marmalade','pepper','pebble','clover','ink','thimble'];
 const has=k=>k==='dog'||!!petCentre.pet(k);
 const name=k=>k==='dog'?farm.pals.dog.name:petCentre.name(k);
 const allowed=()=>!!openBeds()&&!voyage&&!machinery.active&&!greenroads.driving&&!requiredSleep;
 const score=k=>clamp(farm.seekStars?.[k]||0,0,3);
 const champions=()=>pets.filter(k=>has(k)&&score(k)===3);
 const progress=()=>champions().length+' / '+pets.filter(has).length+' in the picture';
 const clue=['What do cows munch?','Look for petals!','I can roll on wheels!'];
 let pup,repeat=0;
 function buddy(k){
  const m=k==='dog'?(pup??=puppy()):petCentre.model(k);
  m.root.position.set(0,0,0);m.root.rotation.set(0,0,0);m.root.scale.setScalar(1);
  return m
 }
 function yard(a){
  petCentre.paddock(a,false);
  const random=brushSeed(509);
  const hay=a.object(-3.36,-.72,g=>{
   for(let i=0;i<3;i++){
    const x=i===2?0:i===0?-.55:.55,y=i===2?.968:.349;
    box(g,i===1?0xe8ac3a:0xf5c44a,x,y,0,1.111,.667,.949);
    for(let j=0;j<19;j++){
     const ox=x+(random()-.5)*1.04,oy=y+(random()-.5)*.599;
     box(g,j%2?0xffe578:0xcc812d,ox,oy,.475,.163,.023,.028,random()*.27-.135)
    }
    for(const s of [-1,1])box(g,0xb65b22,x+s*.312,y,0,.061,.703,.98)
   }
  });
  const flowers=a.object(0,-1.41,g=>{
   box(g,0x873d2c,0,.247,0,2.077,.472,.96);
   for(let i=0;i<11;i++)box(g,i%2?0xe3754d:0xc95d39,(i-5)*.184,.272,.476,.167,.534,.08);
   box(g,0xffb372,0,.515,0,2.119,.135,1.071);
   box(g,0x6c4629,0,.57,0,1.922,.079,.902);
   for(let i=0;i<8;i++){
    const x=(i-3.5)*.239,h=.923+.361*(i%3)*.57,z=i%2?-.18:.196;
    rod(g,0x468a3e,[x,.568,z],[x,h,z],.036);
    oval(g,0x7faa3b,x+.113,.757,z,.307,.147,.144).rotation.z=.49;
    for(let j=0;j<6;j++){
     const t=j*pi/3;
     oval(g,[0xff4773,0xffdb58,0xfff2e2,0xba81ff][i%4],x+.141*Math.cos(t),h+.141*Math.sin(t),z,.17,.176,.127)
    }
    oval(g,0xffab0b,x,h,z+.067,.182,.181,.144)
   }
  });
  const wagon=a.object(3.36,-.72,g=>{
   box(g,0xba3835,0,.569,0,2.102,.371,1.023);
   for(const s of [-1,1]){
    for(const y of [.85,1.094])box(g,0xe2443f,0,y,s*.478,2.113,.19,.108);
    for(const x of [-.799,.799]){
     box(g,0x913531,x,.885,s*.537,.168,.654,.11);
     oval(g,0x323c43,x,.355,s*.578,.743,.741,.263,16);
     oval(g,0xf6c56e,x,.355,s*.706,.478,.478,.078,12);
     oval(g,0xd4483a,x,.355,s*.763,.232,.22,.1)
    }
   }
   rod(g,0x684536,[1,.517,0],[1.355,1.181,0],.064);
   rod(g,0x633d27,[1.355,1.181,-.233],[1.355,1.181,.233],.079);
   for(const i of [-1,0,1]){
    oval(g,0xffaa16,i*.566,1.126,0,.629,.563,.637);
    box(g,0x704728,i*.566,1.448,0,.1,.164,.099,.28)
   }
  });
  const objects=[hay,flowers,wagon];
  for(const o of objects)contact(a.scene,o.position.x,o.position.z,2.67,1.625,.049);
  return objects
 }
 function game(k,again,turn=0,origin=null){
  if(!allowed()||!has(k))return;
  const replay=score(k)===3,round=replay?turn:score(k);
  // The three spots form a loop. Quitting and coming back never costs a find.
  const first=origin??(pets.indexOf(k)+(replay?++repeat:1))%3;
  const hiding=(first+round)%3,scale=k==='pebble'?1.749:k==='thimble'?1:1.263;
  const animal=buddy(k),body=animal.root;
  fieldTrip.launch({title:'Hide and seek',art:'pawPrint',start:[hiding===0?1.44:-1.44,2.68],back:again,width:5,depth:4.4,setup:a=>{
   const objects=yard(a),hole=objects[hiding],x=hole.position.x,z=hole.position.z;
   const sign=hiding===2?-1:1,shade=contact(a.scene,x,z,1.55,1.15,.061);
   a.scene.add(body);body.scale.setScalar(scale);
   const strip=el(a.pad,'ptChoices'),buttons=[],checked=new Set();
   const clueText=()=>clue[hiding];
   a.labelText=()=>a.won?name(k)+'!':name(k)+' · '+(round+1)+' / 3';
   a.clue=clueText;a.walkWord='Try';
   a.blocked=p=>p.z<.226;
   let foundAt=0;
   const win=()=>{
    foundAt=a.time;strip.hidden=true;
    const more=round<2;
    const next=more?()=>game(k,again,round+1,first):()=>picture(again);
    a.finish(more?'Found you!':'Three paw prints!',next,more?'Next hide':'Picture')
   };
   function check(i){
    if(checked.has(i)||a.won||!allowed())return;
    if(i!==hiding){
     checked.add(i);buttons[i].disabled=true;
     a.message='Try again. '+clueText();a.refresh();return
    }
    if(replay)return win();
    a.save(()=>{
     if(score(k)!==round)return false;
     (farm.seekStars??={})[k]=round+1;return true
    },win)
   }
   objects.forEach((obj,i)=>{
    const {x,z}=obj.position;
    const it=a.point(x,z,'Look here',()=>check(i),{
     name:names[i],art:arts[i],height:.854,noStar:true,clickable:true,ready:()=>!checked.has(i),
     approach:{x:x-.76,z:.37},radius:2.054,hint:names[i]+' · '+clueText()
    });
    const b=el(strip,'',names[i],'button');b.type='button';
    b.insertAdjacentHTML('afterbegin',icon(arts[i]));
    b.onclick=()=>{
     if(!b.isConnected||b.disabled||a.won||play.paused)return;
     if(a.close&&a.focus===it)check(i);else a.go(it)
    };
    buttons.push(b)
   });
   // A tap on a wheel, ear or petal still counts on a big tablet.
   const ray=new T.Raycaster();
   a.pick=(x,y)=>{
    ray.setFromCamera({x:x*2/innerWidth-1,y:1-y*2/innerHeight},a.cam);
    const hit=ray.intersectObjects([...objects,body],true)[0];
    if(!hit)return;
    let root=hit.object;
    while(root.parent&&root.parent!==a.scene)root=root.parent;
    const i=root===body?hiding:objects.indexOf(root);
    if(i!==-1&&!checked.has(i))return a.items[i]
   };
   a.shortcut=key=>{
    const pick=buttons[Number(key)-1];if(!pick)return false;
    pick.click();return true
   };
   a.placeCamera=(cam,c,portrait)=>{
    const focus=a.won?x:0;
    const short=innerHeight<440;
    const rise=portrait?5.73:short?5.19:4.78;
    const pull=a.won?Math.max(short?6.85:5.84,5.3/cam.aspect):Math.max(short?10.41:8.9,10.6/cam.aspect);
    cam.position.set(focus,a.won?3.23:rise,pull);
    cam.lookAt(focus,a.won?(short?.853:1.064):short?.15:.89,.8)
   };
   a.animate=t=>{
    const won=!!a.won,age=won&&t?clamp((a.time-foundAt)/.71,0,1):won?1:0;
    const p=age*age*(3-2*age),peek=t?.128*Math.cos(t*2.71):.091;
    const around=clamp((p-.57)/.43,0,1);
    const ox=mix(sign*(.93+peek+.752*Math.sin(Math.min(p*1.31,1)*pi)),.746,around);
    body.position.set(x+ox,.071,mix(z-.622,1.857,p));
    body.rotation.y=mix(.32*sign,-.423,p);
    shade.position.set(body.position.x,.055,body.position.z);
    animal.animate(t,won&&age<1?3:0,won&&age===1);
    if(won){
     a.farmer.root.rotation.y=.282;
     a.farmer.root.position.set(x-.704,.04,1.681);
     a.shadow.position.set(x-.704,.072,1.681)
    }
   }
  }})
 }
 function picture(back){
  const cast=champions();
  if(!cast.length||!allowed())return back();
  fieldTrip.launch({title:'Paw picture',art:'star',back,start:[0,0],build:a=>petCentre.paddock(a,false),setup:a=>{
   const standing=cast.length>4;
   // Put longer ears behind shorter friends. Stagger both rows so a
   // small landscape screen can show every face above the Done button.
   const order=['dog','thimble','pepper','marmalade','ink','clover','pebble'];
   const models=order.filter(k=>cast.includes(k)).map((k,i)=>{
    const m=buddy(k),side=i%2?1:-1,j=Math.floor(i/2);
    const front=standing&&i>=4;
    const offset=standing?1.017+1.97*j:1.39+1.37*j;
    const x=front?(cast.length===5||i===6?0:side*1.68):side*offset;
    const z=front?1.495:.354-.098*j;
    m.root.position.set(x,.083,z);
    m.root.rotation.y=-x*.138;
    m.root.scale.setScalar(k==='thimble'?.963:k==='pebble'?1.483:1.17);
    a.scene.add(m.root);contact(a.scene,x,z,1.318,1.256,.08);return m
   });
   a.object(0,0,g=>{
    for(const s of [-1,1]){
     tube(g,0x904c31,s*3.392,1.547,-1.672,.069,.098,3.21);
     oval(g,0xffc322,s*3.392,3.186,-1.672,.229)
    }
    for(let i=-6;i<=6;i++){
     const x=i*.514,y=2.841+i*i*.0097;
     rod(g,0x683124,[x-.259,y-.014*i,-1.664],[x+.259,y+.014*i,-1.664],.019);
     gem(g,[0xd9444d,0x227c99,0xffcb33,0xeb7c99][(i+6)%4],x,y-.229,-1.664,.405,.583,.116)
    }
   });
   a.farmer.root.rotation.y=0;
   a.labelText=()=>'Paw picture · '+cast.length;
   a.placeCamera=(cam,c,portrait)=>{
    const short=innerHeight<440;
    const dist=Math.max(short?7.86:6.36,(standing?7.54:cast.length>2?6.99:4.98)/cam.aspect);
    cam.position.set(0,3.41,dist);cam.lookAt(0,short?.978:1.279,.74)
   };
   a.animate=t=>{for(const m of models)m.animate(t,0,true)};
   a.finish('All together!',back,'Done')
  }})
 }
 function home(back=()=>valleyBook.shelf('friends')){
  if(!allowed())return;
  const again=()=>home(back);
  valleyBook.page('Hide and seek','pawPrint',back);
  note('Find a friend three times. Spot a tail or solve the clue. Tap a place for a hint. Drag to walk over, then tap Look here.');
  if(champions().length)option('star','Paw picture',progress(),()=>picture(again));
  for(const k of pets.filter(has)){
   const n=score(k);
   option(k==='dog'?'dog':'pawPrint',name(k)+' · '+n+' / 3',n===3?'★ In your picture · Play again':'Find '+(n===2?'one more time':n===1?'two more times':'three times to join the picture'),()=>game(k,again))
  }
 }
 function link(back){
  if(allowed())option('pawPrint','Hide and seek',progress(),()=>home(back))
 }
 valleyBook.add('friends','pawPrint','Hide and seek',progress,()=>home(),allowed);
 return {link}
})();
