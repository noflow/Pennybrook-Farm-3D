'use strict';
// Run from the project root with Node and Playwright. All requests stay in an
// isolated browser context. Render the real shaders with fixed camera poses.
// Advance time explicitly, including reloads and a change of motion settings.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');

async function main(){
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined,args:['--enable-unsafe-swiftshader','--mute-audio']});
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
  const errors=[];page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-1000))});
  page.on('pageerror',e=>errors.push(e.stack));
  await page.route('**/*',route=>{
   const u=new URL(route.request().url());
   const f=path.basename(u.pathname)||'index.html';
   if(u.hostname!=='farm.test'||!fs.existsSync(f))return route.abort();
   return route.fulfill({path:path.resolve(f)})
  });
  await page.addInitScript(()=>{
   window.requestAnimationFrame=()=>0;
   localStorage.setItem('pennybrook.3d.sound','off')
  });
  await page.addInitScript(require('./steps.cjs'));
  await page.goto('http://farm.test/',{timeout:90000});
  assert.deepEqual(errors,[]);
  const run=code=>page.evaluate(code);

  const check=async (label,expr)=>assert.ok(await run(expr),label);
  // Start with a real portrait touch sequence. Pick the nearest bed with the
  // action button, then tap the other two directly in the world.
  const step=n=>run('for(let i=0;i<'+n+'&&!panel.open;i++)update(.057)');
  const tap=async selector=>{
   const b=await page.locator(selector).first().boundingBox();
   assert.ok(b,selector);
   await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)
  };
  await page.setViewportSize({width:390,height:844});
  await run('resize();sound.update=()=>{}');
  await tap('.pbStart');await step(12);
  const box=await page.locator('#stick').boundingBox();
  const pad=await page.context().newCDPSession(page);
  await pad.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+.30*box.width,y:box.y+.17*box.height}]});
  await run("for(let i=0;i<11;i++)update(.06)");
  await pad.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await step(4);
  await check('Stick reaches the sprout without digging','freeWalk.local()?.digGarden&&!openBeds()&&!axisX&&!axisY');
  await tap('#action');await step(90);
  const row=await run('plots.slice(0,3).map(b=>project(b.x,.24,b.z))');
  for(const [i] of row.entries()){
   await run('stepTo(plots['+i+'],1.37)');await step(19);
   const p=await run('project(plots['+i+'].x,.24,plots['+i+'].z)');
   assert.ok(p.visible&&p.x>43&&p.x<347&&p.y>260&&p.y<654);
   if(i)assert.ok(p.x-row[i-1].x>64);
   if(!i)await tap('#action');else await page.touchscreen.tap(p.x,p.y);
   await step(25);
   await check('one tap plants the only ordinary seed in the chosen bed',
    '!panel.open&&active.index==='+i+'&&farm.beds['+i+']?.id===0&&farm.stock[0]==='+(2-i));
   await step(26);
   await check('smart action is Water','action.innerText==="Water"');
   if(!i)await tap('#action');else await page.touchscreen.tap(p.x,p.y);
   await step(36);
   await check('first garden progress','farm.water==='+ (2-i)+'&&!dry(farm.beds['+i+'])')
  }
  await run('renderer.render(scene,camera)');
  assert.deepEqual(errors,[]);
  console.log('First three carrots planted and watered on a portrait phone.');
  await page.setViewportSize({width:844,height:390});
  await page.reload({timeout:90000});
  await run(`
   closePanel();sound.update=()=>{};farm.beginning.step=9;farm.ranch.residents=produce.slice();farm.coins=600;
   farm.barnTier=1;farm.friends[1]={hearts:2};growing.syncSite();helpUntil=0;
   window.atView=(x,z,yaw1,day,hour,t=4,p=.31,l=6.84)=>{
    if(room)selectRoom(null);
    if(panel.open)closePanel();
    farm.day=day;farm.minutes=hour;clock=t;
    warp(x,z,yaw1+pi,yaw1);pitch=p;zoom=l;
    helpingHands.manualView();
    for(let i=0;i<7;i++)update(.041);
    view(.016);light();reflections.draw(performance.now());renderer.render(scene,camera);
    return [renderer.info.render.calls,renderer.info.render.triangles,renderer.info.memory.geometries]
   };
   window.aimAt=(x,z)=>{
    const y=ground(x,z),v=project(x,y,z);
    if(!v.visible)return Infinity;
    const hit=rayToGround(v.x,v.y);
    return hit?hit.distanceTo(V(x,y,z)):Infinity
   };
   window.terrainError=(x,z)=>{
    const ray=new T.Raycaster(V(x,10,z),V(0,-1,0));
    const tiles=[];world.traverse(o=>{if(o.material===lawn)tiles.push(o)});
    const hit=ray.intersectObjects(tiles,false)[0];
    return hit?Math.abs(hit.point.y-uplands.height(x,z)):Infinity
   };
  `);
  await check('farm and town are level','[homeSite,barnSite,millSite,...friendFarms].every(o=>!uplands.height(o.x,o.z))');
  await check('distinct mature tree forms','new Set(forest.map(s=>s.model.userData.species)).size>=5');
  await check('tree growth and sloping shadows',`(()=>{
   const tree=forest.find(o=>o.timber&&o.age===4&&o.root.position.y>.6);
   if(!tree)return false;
   const key=tree.key;
   let h=0;
   for(let n=0;n<=4;n++){
    setTreeAge(tree,n);
    if(tree.key!==key||tree.model.visible!==(n===4)||tree.sprout.visible!==(n>0&&n<4)||tree.cover.height<=h)return false;
    h=tree.cover.height
   }
   return V(0,0,1).applyQuaternion(tree.shadow.quaternion).y>.7
  })()`);
  await check('packed frost increases on a snowy day and thaws on a sunny one',
    'rainfall.pack(22,1150)>rainfall.pack(22,430)&&rainfall.pack(23,1150)<rainfall.pack(23,430)&&!rainfall.pack(2,500)');
  for(const q of [0,1,2]){
   await run('horizon.h.quality='+q+';horizon.quality();resize()');
   const woods=await run('atView(-36,-12,0,17,715,8,.46)');
   assert.ok(woods[0]>20&&woods[1]>10000);
   await check('quality selected','surface.detailLevel.value==='+q);
   await check('slope, drawn ground, foot and screen tap agree',
    'pos.y>.25&&Math.abs(ground(pos.x,pos.z)-pos.y)<.002&&aimAt(-36,-12)<.01&&terrainError(-36,-12)<.003');
   await check('active grass and current foot position',
    'surface.turfSteps.value[0].x===pos.x&&surface.turfSteps.value[0].z===1');
   await run('atView(7.1,2.16,-1.392,2,613,9,.443)');
   await check('clear inland water and nearby reflections',
    'waterMat.transparent&&lakeMat.transparent&&shallows.crowns.some(v=>v.w>0)&&shallows.hollow(riverX(3),3)<-.26');
   await run('atView(-68,-18,0,8,837,7,.42)');
   await check('lake basin','shallows.hollow(-68,-25)<-.3');
   await check('lake reflection mode',q===2?
    'reflections.uniforms.poolLevel.value===.118&&reflections.count>0&&!renderer.getRenderTarget()':
    '!reflections.uniforms.poolLevel.value');
   await run('atView(-6,3.86,0,6,910,.92,.208)');
   await check('storm, eaves and mud','sky.material.uniforms.bolt.value.z>.89&&rainfall.rainCount>0&&surface.saturation.value>.7');
   await run('atView(-5.28,4.39,0,27,844,12)');
   await check('winter cover','surface.snowPack.value>.82&&!rainfall.rainCount');
   const lights=await run('atView(8,-4,-1.47,8,1240,1.03,.17)');
   await check('shooting star and bridge lamps',
    'sky.material.uniforms.meteor.value.w>.8&&windows.some(o=>o.userData.bridge&&o.visible)&&surface.houseLight.value===1');
   await check('shader compilation completed and context intact','!renderer.getContext().isContextLost()');
   assert.deepEqual(errors,[]);
   console.log('Quality',q,'woods / bridge draws and triangles',woods.slice(0,2),lights.slice(0,2));
  }
  await run(`
   atView(-36,-12,0,26,714);
   for(let i=0;i<34;i++){
    pos.z+=.05;pos.y=ground(pos.x,pos.z);clock+=.033;
    sward.tick(.033);hoofprints.tick(.033)
   }
   renderer.render(scene,camera)
  `);
  await check('short steps bend grass behind the farmer',
    'surface.turfSteps.value.filter(s=>s.z>.15&&s.y<pos.z).length>=2');
  await check('winter tracks follow the slope',`(()=>{
   const f=world.getObjectByName("Footprints");
   if(!f?.visible)return false;
   const {position:p,color:c}=f.geometry.attributes;
   let seen=0;
   for(let j=0;j<c.count;j++)if(c.getW(j)>0){
    if(Math.abs(p.getY(j)-ground(p.getX(j),p.getZ(j))-.049)>.01)return false;
    seen++
   }
   return seen>=4
  })()`);
  await run('clock+=22;hoofprints.tick(.033);sward.tick(2)');
  await check('tracks and pressed grass recover',
    '!world.getObjectByName("Footprints").visible&&surface.turfSteps.value.slice(1).every(s=>s.z===0)');
  await check('runner and puppy keep their footing between hill samples',`(()=>{
   atView(-36,-12,0,17,714,12);
   running=true;axisX=axisY=-.707;
   let steps=0,puppy=0,highest=0;
   for(let i=0;i<140&&Math.hypot(pos.x+40,pos.z+16)>.3;i++){
    update(.027);
    highest=Math.max(highest,pos.y);
    if(uplands.height(pos.x,pos.z)>.1){
     if(Math.abs(pos.y-ground(pos.x,pos.z))>.002)return false;
     steps++
    }
    if(dog.root.visible&&uplands.height(dogPos.x,dogPos.z)>.1){
     if(Math.abs(dogPos.y-ground(dogPos.x,dogPos.z))>.002)return false;
     puppy++
    }
   }
   running=false;axisX=axisY=0;
   return steps>10&&puppy>8&&highest>1.4
  })()`);
  await run('atView(-5.3,3,0,2,444)');
  await check('the animated shadow darkens the rendered path',`(()=>{
   const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
   function capture(){
    renderer.render(scene,camera);
    const bytes=new Uint8Array(w*h*4);
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    return bytes
   }
   const strength=walkerShadow.w,before=capture();
   walkerShadow.w=0;
   const after=capture();walkerShadow.w=strength;
   let pixels=0;
   for(let i=0;i<before.length;i+=4)if(before[i]+8<after[i])pixels++;
   return pixels>60
  })()`);
  const morning=await run('castLine.x');
  await run('farm.minutes=1090;light()');
  await check('evening shadows reverse','castLine.x*'+morning+'<0');
  const arm=await run('surface.puppet.value[4].toArray()');
  await run('hero.animate(.14,1,0,false,{wave:1,cheer:1});light();renderer.render(scene,camera)');
  assert.notDeepEqual(await run('surface.puppet.value[4].toArray()'),arm);
  await check('farmer reacts to reward','hero.expression[0]>.6');
  await run(`
   for(const style of [0,1,2,3,4,5]){
    farm.look.style=style;changeLook();hero.animate(.038,3,1,false,{kneel:.4});
    renderer.render(scene,camera)
   }
   for(const type of ['hen','duck','cow','sheep','goat','pig','jersey']){
    const rig=herdArt.make(type,world);
    rig.root.position.set(pos.x-1.7,pos.y,pos.z);
    herdArt.animate(rig,1.2,2.1,.6,.4);
    rig.root.traverse(o=>{if(!Number.isFinite(o.position.y+o.rotation.x+o.rotation.z))throw Error(type)});
    renderer.render(scene,camera);rig.root.removeFromParent()
   }
  `);
  console.log('Sun, animated shadows, six hairstyles and seven animal rigs passed.');
  for(const [width,height] of [[390,844],[1024,768],[844,390]]){
   await page.setViewportSize({width,height});
   await run('resize();atView(30,-13.54,-1.56,8,632,9,.205,6.5)');
   await check('Clover Seeds has an open sightline','forest.every(t=>t.anchor.x<22||t.anchor.x>34||Math.abs(t.anchor.z+13.54)>1.6)');
   await run('atView(-9.93,-4.423,3.052,2,731,9,.77,6.48)');
   await check('roof clears the player','occluders.some(b=>b.building==="home"&&b.fade>.92)');
   await run("selectRoom('home');warp(0,2.2,pi,0);farm.minutes=1230;update(.05);renderer.render(scene,camera)");
   await check('interior at night','!world.visible&&room.root.visible&&surface.houseLight.value>.95');
   assert.deepEqual(errors,[])
  }
  await run('atView(-4.31,6.6,0,2,914,18,.26,8)');
  await check('no tent or shop on the home lawn',`!occluders.some(o=>(o.x===-4&&Math.abs(o.z-8.28)<.01)||(o.x===-10&&o.z===9))
   &&ownWorld.find('campYard').x< -35&&ownWorld.find('dairy').x>17&&ownWorld.find('stand').x>17`);
  await check('both pavilions have a level floor and open centre',`[[-96,-7.5],[42.62,6.51]].every(([x,z])=>
    valleyWalkable(x,z)&&Array.from({length:32},(_,i)=>i*pi/16).every(a=>
     Math.abs(uplands.height(x+2.7*Math.cos(a),z+2.7*Math.sin(a)))<.002))`);
  await check('trees leave the walking paths clear',`valleyRoads.every(({points,width})=>{
    const curve=new T.CatmullRomCurve3(points.map(([x,z])=>V(x,0,z)));
    return curve.getSpacedPoints(Math.ceil(curve.getLength()*3)).every(p=>
     forest.every(t=>dist(t.anchor,p)>width/2+.45))
   })`);
  await check('farm haulers load with their trailers',`['van','truck','dairy','lift','tanker'].every(k=>
    farmroutes.displayMachine(k).children.length>0)`);
  await check('large wagon keeps its capacity and uses the tractor',`(()=>{
    const kit=farm.machinery,old=[kit.tractor,kit.wagon],a={scene:group(null)};
    try{
     kit.tractor=true;kit.wagon=4;
     harvest.mount(a,{root:group(null)});
     return !a.truck&&a.lift.length===8&&createFleet(kit).capacity()===160
    }finally{[kit.tractor,kit.wagon]=old}
   })()`);
  await run('atView(23.18,-17.35,0,2,914,19,.26,8)');
  await check('shop awning clears the path in town','occluders.some(o=>o.x===23.18&&Math.abs(o.z+15.76)<.01&&o.fade>.9)');
  await run('atView(-39.8,-5.71,0,2,914,19,.26,8)');
  await check('tent fades in the forest','occluders.some(o=>o.x===-39.8&&o.z===-4.7&&o.fade>.9)');
  await run('atView(-2,2,0,1,439,27,.36,7)');
  await check('stock leave the barn, drink together and get home',`(()=>{
   const stock=exterior.places.filter(s=>s.animalWalk);
   let drinking=false,apart=Infinity;
   for(let i=0;i<6270;i++){
    farm.minutes+=.114;clock+=.038;smallholding.tick(.038);
    const out=stock.filter(s=>s.ready());
    if(farm.minutes>644&&farm.minutes<649&&out.length===3&&out.every(s=>dist(s,{x:2.1,z:-1.86})<2.24))drinking=true;
    if(farm.minutes>465)for(let j=0;j<out.length;j++)for(let k=0;k<j;k++)apart=Math.min(apart,dist(out[j],out[k]))
   }
   return drinking&&apart>1&&!stock.some(s=>s.ready())
  })()`);
  console.log('Tree growth, visible shadows, tent, farm shop and a day with the herd passed.');
  await page.emulateMedia({reducedMotion:'reduce'});
  await run('atView(-6,4,0,6,754,.93)');
  await check('reduced motion suppresses storm flash and eave animation',
    'quietMotion.matches&&sky.material.uniforms.bolt.value.z===0&&!rainfall.rainCount&&surface.windClock.value===0');
  await run('atView(-6,4,0,1,1240,1.05)');
  await check('no meteor with motion reduced','sky.material.uniforms.meteor.value.w===0');
  assert.deepEqual(errors,[]);
  console.log('Phone portrait and landscape, tablet, shop, house and reduced motion passed.')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
