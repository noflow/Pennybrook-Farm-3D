'use strict';
// Run from the project root with Node and Playwright. All requests stay in an
// isolated browser context. Set up a later chapter for the village tests.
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
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0});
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
  await run("sound.update=()=>{};renderer.render=()=>{};closePanel();smallholding.book()");
  assert.match(await run("content.innerText"),/first carrot/);
  await go("farm.beginning.step=9;farm.ranch.residents=produce.slice();farm.coins=400;farm.barnTier=1;farm.friends[1]={hearts:1};warp(-8,10,0,0)");
  assert.equal(await run('active?.title'),'Hoe here');await run('useNearby()');
  await tap('Hoe here');
  assert.equal(await run("active?.title"),'Plant here');
  await walk('lawn0');await tap('Carrot');
  assert.equal(await run("farm.stock[0]"),2);
  await walk('lawn0');await tap('Undo planting');
  assert.equal(await run("farm.stock[0]"),3);
  await walk('lawn0');await tap('Carrot');
  for(let i=0;i<3;i++){
   if(!await run('smallholding.beds()[0].wet')){
    await walk('lawn0');await tap('Water')
   }
   await run('farm.day++;smallholding.dawn();ownWorld.sync()')
  }
  await walk('lawn0');await tap('Pick Carrot');
  assert.equal(await run('farm.goods[0]'),1);
  await go("farm.day=1;enterRoom('seeds');useAt(places.find(s=>s.insideStop))");
  await tap('Carrot');
  await go("useAt(places.find(s=>s.kind==='keeper'))");
  assert.equal(await title(),'At the till');
  await tap('Buy Carrot');assert.equal(await run('farm.coins'),399);
  await tap('Undo');assert.equal(await run('farm.coins'),400);
  await go("leaveRoom()");
  for(const [id,name] of Object.entries({chores:'Barn jobs',hayStack:'Supply rack',hayDrop:'Grazing time',cartShed:'Cart shed',campYard:'Woodland camp',tea:'Copper Kettle',post:'The Pennybrook Post',festLane:'Cherry blossom',summit:'Snowbell lodge',harbour:'Saltwind village',keep:'Bramble castle',ruins:'Crystal railway',canopy:'High oak'})){
   await walk(id);
   assert.equal(await run("panel.open"),true,id);assert.equal(await title(),name);
   if(id==='hayStack')await tap('Carry hay');
   if(id==='hayDrop')await tap('Pour in hay')
  }
  console.log('Hoe, undo, water, pick, store checkout and walking routes passed.');
  const trip=async code=>run(`(()=>{
   closePanel();fieldTrip.tick(.08);porchClub.menu();${code};
   for(let i=0;i<16;i++){
    const btn=content.querySelector('.ridgeAct');
    if(!btn||['Continue','Stand up','Back'].includes(btn.innerText))break;
    activityInput(btn);for(let k=0;k<54;k++)fieldTrip.tick(.085)
   }
   return content.innerText
  })()`);
  const first=";content.querySelector('.choice:not(:disabled)').click()";
  for(let i=0;i<5;i++)assert.match(await trip('faraway.trip('+i+')'),/Badge found/);
  assert.equal(await run('farm.coins'),460);
  await trip('faraway.trip(2)');
  assert.equal(await run('farm.coins'),460);
  assert.match(await trip('faraway.mystery()'+first),/3\/3/);
  assert.match(await trip("porchClub.dinner();content.querySelectorAll('.choice')[1].click()"),/Stand up/);
  assert.equal(await run('farm.fullHarvests'),2);
  assert.match(await trip('porchClub.fair()'+first),/First!|wins/);
  assert.match(await trip("smallholding.supplies();[...content.querySelectorAll('.choice')].find(b=>b.innerText.includes('Sweep')).click()"),/compost/);
  assert.match(await trip("smallholding.supplies();[...content.querySelectorAll('.choice')].find(b=>b.innerText.includes('Poppy home')).click()"),/3\/3/);
  for(let w=0;w<4;w++){
   assert.match(await trip("farm.day="+(1+w*7)+";porchClub.fair();content.querySelectorAll('.choice')[1].click()"),/3\/3/);
   assert.equal(await run('farm.life.event'),w+1)
  }
  await go('farm.day=1;farm.minutes=420;faraway.shed()');await tap('Load Carrot');
  assert.equal(await run('farm.goods[0]'),0);
  await go('faraway.shed()');await tap('Cancel and unpack');
  assert.equal(await run('farm.goods[0]'),1);
  await go('faraway.shed()');await tap('Borrow a horse');await tap('Ride with Pip');
  assert.equal(await run('farm.life.load.horse'),true);
  await walk('unload');await tap('Unload Pip');
  assert.equal(await run('farm.life.haul'),1);
  await go('porchClub.story(1)');await tap('Sail');
  assert.match(await trip('life.data().pack=7;faraway.camp()'+first),/4\/4/);
  await tap('Continue');await tap('Sleep at camp');
  assert.equal(await run('farm.day'),2);
  assert.equal(await run('farm.life.pack'),0);
  await trip('porchClub.story(1)'+first);
  await trip('farm.day=3;porchClub.story(1)'+first);
  assert.equal(await run('farm.life.arcs[1].stage'),3);
  await go("farm.petHouse??={};farm.petHouse.marmalade={name:'Marmalade',home:farm.day,bond:1};enterRoom('home')");
  for(const index of [1,5,6,7,4,5]){
   await run("porchClub.decorate();content.querySelectorAll('.pictureTile')["+index+"].click();closePanel();for(let n=0;n<5;n++)update(.08)");
   assert.equal(await run("indoorAccess(room.interior,farm.cottage).error"),'');
   assert.ok(await run('blockers.filter(b=>b.toy).length<=1'))
  }
  await go("porchClub.decorate()");await tap('Hang a picture');
  await go("editCottage();finishCottage(true)");
  assert.equal(await run("blockers.filter(b=>b.toy).length"),1);
  await go("useAt(places.find(p=>p.kind==='bed'))");
  assert.equal(await title(),'End the day?');
  await go("leaveRoom();warp(-8,10,0,0);farm.life.lawn.flowers=[2,2,0];smallholding.flowers()");
  await tap('Cross two flowers');await walk('lawn0');await tap('Sunrise lily');
  await run("for(let i=0;i<2;i++){smallholding.beds()[0].wet=true;smallholding.dawn()}ownWorld.sync()");
  await walk('lawn0');await tap('Pick Sunrise lily');
  await go('smallholding.flowers()');await tap('Tie a bouquet');
  assert.equal(await run('farm.life.lawn.bunches'),1);
  console.log('Farmhouse paths, furniture, kitten, lilies and bouquet passed.');
  await go("saveFarm()");
  const state=await run('JSON.stringify([farm.life.trips,farm.goods,farm.life.lawn,farm.life.arcs,farm.coins])');
  await page.reload({timeout:90000});
  assert.equal(await run('JSON.stringify([farm.life.trips,farm.goods,farm.life.lawn,farm.life.arcs,farm.coins])'),state);
  console.log('Five badges, seasonal mystery, dinner, race, compost, cart, overnight camp, friendship and reload passed.');
  await run("closePanel();sound.update=()=>{};renderer.render=()=>{};for(let d=1;d<=9;d++){farm.day=d;play.snapshot()}play.backups()");
  const activeBefore=await run('localStorage.getItem(saveKey)');
  await page.locator('#system button').filter({hasText:'Last seven nights'}).click();
  await page.waitForSelector('.nightCopies button');
  assert.deepEqual((await page.locator('.nightCopies button').allTextContents()).map(x=>+x.split(' ')[1]),[9,8,7,6,5,4,3]);
  await page.locator('.nightCopies button').last().click();
  await page.locator('#system button').filter({hasText:'Farm 2'}).click();
  assert.equal(await run('JSON.parse(localStorage.getItem(slotName(1))).day'),3);
  assert.equal(await run('localStorage.getItem(saveKey)'),activeBefore);
  // The test folder is memory-only. Never open a real file picker or cloud account.
  await run(`window.copies=[];
   window.showDirectoryPicker=async()=>({name:"Test garden",getFileHandle:async name=>({
    createWritable:async()=>({write:async file=>copies.push([name,await file.text()]),close:async()=>{}})
   })})`);
  const sysButton=word=>page.locator('#system button').filter({hasText:word}).first().click();
  await sysButton('Cloud folder');await sysButton('Choose folder');
  await page.waitForSelector('#system input[type=file]',{state:'attached'});
  await run('play.snapshot()');
  await page.waitForFunction(()=>window.copies.length===2,null,{polling:50,timeout:6000});
  assert.ok(await run('copies[0][0]!==copies[1][0]'));
  const raw=await run('copies[1][1]');
  await page.locator('#system input[type=file]').setInputFiles({name:'Farm.json',mimeType:'application/json',buffer:Buffer.from(raw)});
  await sysButton('Farm 3');
  assert.equal(await run('JSON.parse(localStorage.getItem(slotName(2))).day'),9);
  assert.equal(await run('localStorage.getItem(saveKey)'),activeBefore);
  console.log('Nightly folder copies and import into an empty slot passed.');
  await run("play.resume();farm.beds[0]={id:0,age:1,wet:false}");
  console.log('Seven nightly backups and restore into a different slot passed.');
  await run("closePanel();familyVisit.menu()");
  const tapFirst=async label=>page.evaluate(label=>[...document.querySelectorAll('#content button')].find(b=>b.innerText.startsWith(label)).click(),label);
  await tapFirst("Garden postcard");
  const card=await page.locator('textarea[readonly]').inputValue();
  assert(card.startsWith('G1-'));
  await page.locator('textarea:not([readonly])').fill('G1-Zz');
  await tapFirst('Open postcard');
  assert.match(await page.locator('#content').innerText(),/different seeds/);
  await page.locator('textarea:not([readonly])').fill(card);
  await tapFirst('Open postcard');
  await run('for(let i=0;i<15;i++)fieldTrip.tick(.06)');
  await tapFirst("Wave");
  assert.match(await page.locator('#title').innerText(),/Garden postcard/);
  await run("closePanel();fieldTrip.tick(.08)");
  // Two pages, two isolated browser contexts. Never transmit a save.
  const guest=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  guest.on('pageerror',e=>errors.push(e.stack));
  await guest.route('**/*',route=>{
   const u=new URL(route.request().url()),f=path.basename(u.pathname)||'index.html';
   if(u.hostname!=='farm.test'||!fs.existsSync(f))return route.abort();
   return route.fulfill({path:path.resolve(f)})
  });
  await guest.addInitScript(()=>{window.requestAnimationFrame=()=>0});
  await guest.goto('https://farm.test/',{timeout:90000});
  for(const p of [page,guest])await p.evaluate("closePanel();renderer.render=()=>{};familyVisit.menu()");
  const select=async(p,label)=>p.evaluate(label=>[...document.querySelectorAll('#content button')].find(b=>b.innerText.startsWith(label)).click(),label);
  async function forward(a,b){
   await a.waitForSelector('textarea[readonly]',{timeout:10000});
   const code=await a.locator('textarea[readonly]').inputValue();
   assert(code.startsWith('PB1-'));
   // Both peers are on this test computer. Resolve their private mDNS
   // names to the loopback interface in the test only. WebRTC still
   // negotiates and transmits over two independent browser peers.
   await b.locator('textarea:not([readonly])').fill("PB1-"+Buffer.from(Buffer.from(code.slice(4),"base64").toString().replace(/[a-z0-9-]+\.local/g,"127.0.0.1")).toString("base64"))
  }
  await select(page,'Host a visit');await select(guest,'Join a visit');
  await forward(page,guest);await select(guest,'Make my reply');
  await forward(guest,page);await select(page,'Start visit');
  for(const p of [guest,page]){
   await p.waitForSelector('.ridgeAct',{timeout:10000});
   assert.match(await p.locator('#title').innerText(),/Family garden/);
   await select(p,'Wave');
   await p.evaluate('for(let i=0;i<15;i++)fieldTrip.tick(.06)')
  }
  await guest.evaluate('closePanel();fieldTrip.tick(.05)');
  await page.waitForSelector('#content .choice',{timeout:5000});
  assert.match(await page.locator('#content').innerText(),/guest room closed/);
  await guest.close();
  console.log('Private peer visit, wave and disconnect passed.');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
