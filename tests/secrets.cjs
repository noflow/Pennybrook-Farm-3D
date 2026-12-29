'use strict';
// Run from the project root with Node and Playwright. All requests stay in an
// isolated browser context. Run the real scene controls and check shared rewards.
// Run tests/life.cjs separately for a fresh game through day 15.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');

async function main(){
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined,args:['--enable-unsafe-swiftshader','--mute-audio']});
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  await page.route('**/*',route=>{
   const u=new URL(route.request().url());
   const f=path.basename(u.pathname)||'index.html';
   if(u.hostname!=='farm.test'||!fs.existsSync(f))return route.abort();
   return route.fulfill({path:path.resolve(f)})
  });
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;localStorage.setItem('pennybrook.3d.sound','off')});
  await page.addInitScript(require('./steps.cjs'));
  await page.goto('https://farm.test/',{timeout:90000});
  assert.deepEqual(errors,[]);
  const run=code=>page.evaluate(code);
  const settle=()=>run("for(let i=0;i<640&&!panel.open;i++){update(.083);if(!destination&&!work&&!doorMotion&&!route.length&&i>2)break}");
  const go=async code=>{await run("closePanel();fieldTrip.tick(.05);"+code);await settle()};
  const tap=async label=>{
   await page.evaluate(word=>{
    const button=[...document.querySelectorAll('#content button')].find(b=>!b.disabled&&b.innerText.startsWith(word));
    if(!button)throw Error(word+' missing from '+document.querySelector('#content').innerText);
    button.click()
   },label);
   await settle()
  };
  const walk=id=>go('useAt(ownWorld.find("'+id+'"))');
  const title=()=>page.locator('#title').innerText();
  const frames=async n=>run("for(let i=0;i<"+n+"&&!panel.open;i++)update(.046)");
  const verify=async code=>assert.ok(await run(code),code);
  const play=async n=>{
   for(let j=0;j<n;j++)await run("activityInput();for(let k=0;k<10;k++)fieldTrip.tick(.19)")
  };
  const act=async(n=1)=>{for(let j=0;j<n;j++)await run("activityInput();for(let k=0;k<52;k++)fieldTrip.tick(.09)")};
  const tick=async n=>run("for(let j=0;j<"+n+";j++)fieldTrip.tick(.08)");
  const setup="sound.update=()=>{};farm.beginning.step=9;farm.ranch.residents=produce.slice();farm.coins=400;craft.bag.wood=12;craft.bag.rock=9;growing.syncSite();warp(-8,10,0,0)";
  await go(setup);
  // Advance simulated time in small steps without sending every intermediate
  // frame to the GPU. Render actual photos and the opening of each trail.
  await run("window.drawScene=renderer.render.bind(renderer);renderer.render=()=>{}");
  const render=async()=>run("renderer.render=window.drawScene;fieldTrip.tick(.2);renderer.render=()=>{}");
  const step=async()=>{
   await run(`(()=>{
    const pop=document.querySelector('.trailNote');
    const b=pop?pop.querySelector('.go'):document.querySelector('.ridgeAct');
    if(!b)throw Error(panel.innerText);
    if(pop)b.click();else activityInput(b);for(let j=0;j<66;j++)fieldTrip.tick(.087)
   })()`)
  };
  const trip=async(i,focus)=>go("secrets.enter("+i+","+JSON.stringify(focus)+")");
  const done=async expr=>{for(let i=0;i<38;i++){if(await run(expr))return;await step()}throw Error(await run("panel.innerText"))};
  const tin=await run("farm.stock[4]");
  await walk("forest");await render();
  await done("secrets.marks().dig===1");
  await verify("life.read().pages===7&&!life.read().chest");
  await page.reload({timeout:90000});
  await verify("life.read().pages===7&&secrets.marks().dig===1");
  await run("window.drawScene=renderer.render.bind(renderer);renderer.render=()=>{}");
  await walk('forest');await done("!!farm.life.chest");
  assert.equal(await run("farm.stock[4]"),tin+3);
  await verify("farm.coins===425&&life.read().chest===farm.day");
  await step();await done("secrets.marks().campDay===farm.day");
  await verify("farm.coins===429&&farm.living.camp&&farm.life.meals===1");
  await trip(0,'camp');await act(2);
  await verify("farm.coins===429&&farm.life.meals===1");
  await trip(0,'spring');await act(2);
  await verify("secrets.marks().spring&&seedKeepers.packet(0)===1");
  console.log('Three pages, mid-dig reload, tin, fireflies, spring and once-a-day supper passed.');

  await page.setViewportSize({width:390,height:844});
  for(const i of [0,1,2,0]){
   await trip(i,'tracks');await render();
   await act(2);
   await run("dragToActivity();renderer.render=window.drawScene;fieldTrip.tick(.2);document.querySelector('.ridgeAct').click();renderer.render=()=>{}");
   await verify("document.querySelector('.trailNote img')?.src.length>1700");
   await tap(i===1?'Use for the fair':'Keep photo');
   await verify("secrets.marks().photos["+i+"].pic.startsWith('data:image/jpeg;')")
  }
  await verify("farm.life.tracks===7&&farm.coins===450&&farm.life.pic.subject==='Wildlife'");
  await trip(1,'fish');await render();
  // A thumb can release a drag and immediately tap Cast. The approach alone
  // must leave the line out of the water, even after a distant action tap.
  const pad=await page.context().newCDPSession(page),box=await page.locator('.ridgePad').boundingBox();
  const pt={x:box.x+box.width*.31,y:box.y+box.height*.67};
  const press=()=>page.locator('.ridgeAct').tap({timeout:4000});
  await press();await tick(18);
  await verify("!activity.to&&!activity.close&&activity.p.z===7.26&&farm.life.fished!==farm.day");
  await pad.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]});
  await pad.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pt.x,y:pt.y-94}]});
  await run("for(let i=0;i<10;i++)fieldTrip.tick(.06)");
  await pad.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await tick(10);
  await verify("activity.close&&activity.action.innerText==='Cast line'&&!activity.locked&&farm.life.fished!==farm.day");
  await press();await verify("activity.locked&&activity.jobState.kind==='cast'");
  await tick(30);await verify("activity.action.innerText==='Hook!'");
  await press();await verify("activity.action.innerText==='Reel in'");
  await press();await tick(15);
  await verify("farm.life.fished===farm.day&&farm.catches.Starfin===1&&farm.crate.Starfin===1");
  await trip(1,'fish');
  await verify("!panel.innerText.includes('Cast line')");
  console.log('Three wildlife portraits, photo retake, fair entry and glowing catch passed.');

  await page.setViewportSize({width:844,height:390});
  await run("craft.bag.wood=0;craft.bag.rock=0;farm.goods[7]=1");
  for(let i=0;i<2;i++){
   await trip(2,'supply'+i);await act(2);
   await verify("craft.bag.wood===2&&craft.bag.rock===1");
   await trip(2,'build'+i);await act(2);await tap("Hammer the");await tick(20);
   await verify("craft.bag.wood===0&&craft.bag.rock===0&&farm.life.island==="+(1+i));
   await act();await verify("document.querySelector('.trailNote header').innerText.includes('"+(i?'Nico':'Uma')+"')");
   if(i){await tap("Collect bread");await act();await tap("Bake together");await tick(20)}
  }
  await verify("farm.crate.Bread===3&&farm.goods[7]===0&&secrets.marks().wrack===3");
  console.log('Both beach supply caches, rebuilds, residents and bakery passed.');

  await walk('playpark');await act(6);await verify("farm.life.playBadge");
  await tap('Play with friends');await tap('Tag');await act(6);
  await verify("secrets.marks().games===1");await act();
  await tap('Hide-and-seek');
  for(let i=0;i<2;i++){await tap('Hint');await tick(48);await run('dragToActivity()');await act()}
  await verify("secrets.marks().games===3");await act();
  await tap('Bike race');await act(7);await verify("secrets.marks().games===7");
  await act();await tap('Bike race');
  // Queue a bell in advance to beat Ollie. This second ride cannot pay twice.
  const before=await run("farm.coins");
  await run(`(()=>{
   const key=document.querySelector('.ridgeAct');key.click();
   for(let j=0;j<425&&!secrets.marks().beatOllie;j++){
    fieldTrip.tick(.06);
    if(['Ring bell','Finish'].includes(key.innerText))key.click()
   }
  })()`);
  await verify("secrets.marks().beatOllie&&secrets.marks().best[3]<=16");
  assert.equal(await run("farm.coins"),before);
  await go("woodland.club()");
  for(const [i,title] of ['Applewood','Willow weave','Woodland chase'].entries()){
   await tap(title);await act(6+i);
   await verify("secrets.marks().best["+i+"]>0");await act()
  }
  await verify("secrets.marks().cup===farm.day");
  await tap('Display my cup');await tap('Woodland champion');
  await verify("living.get().display===6");
  await tap('Playground pals');await verify("living.get().display===7");
  console.log('Playground, tag, hiding, two race results, three riding courses and both cups passed.');

  await go("farm.harvest=8;farm.pals.hen.bond=6;farm.life.meals=3;craft.axe=2;farmPride.home()");
  for(const [i,title] of ['Crops','Livestock','Cooking','Crafts'].entries()){
   if(i)await go("farm.day++;farmPride.home()");
   await tap(title);await tap('Choose ');
   await verify("secrets.marks().special==="+i+"&&secrets.marks().parcel===farm.day");
   await tap("✓ "+title);await verify("content.innerText.includes('Today’s gift collected')")
  }
  await verify("seedKeepers.packet(0)===2&&farm.ranch.grain===1&&farm.crate.Bread===4&&craft.bag.wood===1");
  await go("saveFarm()");await verify("canSave");await page.reload({timeout:90000});
  await verify("secrets.marks().special===3&&farm.life.chest&&farm.life.island===2&&secrets.marks().cup&&secrets.marks().games===7&&living.get().display===7");
  await verify("Object.keys(secrets.marks().photos).length===3&&farm.catches.Starfin===1");
  console.log('All four specialities, single daily parcel and saved progress passed.');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});