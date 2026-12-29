'use strict';
// Run from the project root with Node and Playwright. All requests stay in an
// isolated browser context. Check the real touch targets with an isolated save.
// Run tests/life.cjs separately for a fresh game through day 15.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');

async function main(){
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined,args:['--enable-unsafe-swiftshader','--mute-audio']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  await page.route('**/*',route=>{
   const u=new URL(route.request().url());
   const f=path.basename(u.pathname)||'index.html';
   if(u.hostname!=='farm.test'||!fs.existsSync(f))return route.abort();
   return route.fulfill({path:path.resolve(f)})
  });
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>0;localStorage.setItem('pennybrook.3d.sound','off')});
  await page.goto('https://farm.test/',{timeout:90000});
  assert.deepEqual(errors,[]);
  const run=code=>page.evaluate(code);
  const settle=()=>run("for(let i=0;i<640&&!panel.open;i++){update(.083);if(!destination&&!work&&!doorMotion&&!route.length&&i>2)break}");
  const go=async code=>{await run("closePanel();fieldTrip.tick(.05);"+code);await settle()};
  const hit=async sel=>{await page.locator(sel).first().tap({timeout:5000});await settle()};
  const check=async code=>assert.ok(await run(code),code);
  const draw=()=>run("update(.06);paintValley()");
  const label=async word=>hit('#content button:visible:has-text("'+word+'")');
  const heading=async word=>assert.equal(await page.locator('#title').innerText(),word);
  const count=async sel=>page.locator('#content '+sel+':visible').count();
  const root=()=>go("life.menu()");
  const back=()=>hit('#panelBack');
  const fits=()=>check("panel.open&&[panel,content].every(e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1)&&[...content.querySelectorAll('button')].filter(b=>b.offsetWidth).every(b=>b.offsetHeight>=44&&b.offsetWidth>=44)");
  await heading('From Grandma');await fits();
  await hit('.pbStart');await draw();
  await check("farm.stock[0]===3&&openBeds()===3");
  // A route to a plot still asks. Only a direct action can skip the picker.
  await go('travel(plots[0],true)');
  await heading('Pick a seed');await check("farm.stock[0]===3");
  await hit('#close');await draw();
  await hit('#action');
  await check("!panel.open&&farm.stock[0]===2&&farm.beds[0].id===0");
  await hit('.pbUndo');
  await check("!panel.open&&farm.stock[0]===3&&!farm.beds[0]");
  await run("farm.stock[1]=2;farm.stock[2]=3");await draw();
  await hit('#action');await heading('Pick a seed');
  assert.equal(await count('.pbCard'),3);
  await label('Plant Tomato');await draw();
  await check("farm.stock[0]===3&&farm.stock[1]===1&&farm.beds[0].id===1");
  await hit('#bag');await heading('Farm menu');
  assert.deepEqual(await page.locator('.pbCard .pbLabel').allInnerTexts(),['Garden','Explore','My bag','My day']);
  assert.equal(await count('.pbScene'),4);
  await hit('#panel .sysCog');
  assert.equal(await page.locator('.sysPage button:visible').count(),3);
  await hit('.sysPage button:has-text("Keep playing")');await heading('Farm menu');
  await label('Garden');assert.equal(await count('.pbPlot'),3);await back();
  await label('Explore');await heading('Explore');await back();
  await label('My bag');await heading('Picture bag');await back();
  await label('My day');await heading('My day');await label('Friends');
  assert.equal(await count('.choice'),4);await hit('.pbNext');
  assert.equal(await count('.choice'),3);await hit('.pbPrev');await back();
  await heading('My day');await back();await label('More');await label('Village life');
  assert.equal(await count('.pbCard'),4);
  await label('In town');await heading('In town');await back();await back();
  await heading('More to do');await label('Pets');
  await heading(await run('farm.pals.dog.name'));await back();await back();
  await hit('#close');await draw();
  await hit('#time');await heading('My day');
  console.log('Walking, planting, Undo, seed choice, pause, picture cards and Back passed.');
  for(const [width,height] of [[320,568],[568,320],[667,375],[390,844],[844,390],[768,1024],[1024,768],[1366,768]]){
   await page.setViewportSize({width,height});
   for(const code of ['life.menu()','growing.garden()','littleMenu.explore()','life.today()','littleMenu.more()']){
    await go(code);
    try{await fits()}catch(e){throw Error(width+' x '+height+' '+code+' '+e.message)}
   }
  }
  console.log('All main cards and garden controls fit eight mobile, tablet and desktop sizes.');
  await go('littleMenu.explore()');await label('Grandma’s map');
  await check("content.innerText.includes('Follow the clues')");
  await label('My pages');await check("content.innerText.includes('Page 3')");
  await go('littleMenu.explore()');await label('Fishing');await heading('Willow Bend');
  await check("content.innerText.includes('Lily Cove')&&content.innerText.includes('fishing lesson')");
  assert.equal(await count('.choice'),4);
  await go('littleMenu.explore()');await label('Go to town');await heading('Town square');
  await label('Meet the neighbours');await heading('Friends');await back();await heading('Town square');
  await go('littleMenu.explore()');await label('Playground');await heading('The tree swing');
  await go("sound.update=()=>{};farm.beginning.step=9;farm.coins=400;craft.bag.wood=12;craft.bag.rock=9;growing.syncSite();warp(-8,10,0,0)");
  await go("farm.heirlooms={pouch:{0:1}};travel(plots[1],true,true)");
  await heading('Pick a seed');await check("!farm.beds[1]&&seedKeepers.packet(0)===1");
  await label('Plant Moon carrot');await check('farm.beds[1].heirloom&&seedKeepers.packet(0)===0');
  await hit('.pbUndo');await check('!farm.beds[1]&&seedKeepers.packet(0)===1');
  await root();assert.equal(await count('.pbLink'),1);
  await go('supplyPanel()');await label('Carrot ·');
  await check('farm.coins===399&&farm.stock[0]===4');await label('Undo ·');
  await check('farm.coins===400&&farm.stock[0]===3');
  await label('Other seeds');await label('Grain');
  await check("content.innerText.includes('Wheat')");
  await go('talk(0,true)');await check("content.innerText.includes('Small talk')");
  await go("petPanel('cow')");await check("content.innerText.includes('Fill the feeders')");
  await root();await label('More');await label('All tools');
  // Turn every page and verify that all old commands can still be reached.
  for(const code of ['life.full()','simpleUI.settings()','seasonsBook.home()','valleyBook.open()','life.pins()','supplyPanel()']){
   await go(code);
   const all=await run("[...content.querySelectorAll(':scope > .choice,:scope > .pictureGrid > button')].length");
   let seen=0;
   for(let i=0;i<20;i++){
    const n=await run("[...content.querySelectorAll(':scope > .choice,:scope > .pictureGrid > button')].filter(b=>b.offsetWidth).length");
    assert.ok(n>=1&&n<=4,code);seen+=n;
    if(!await count('.pbNext:enabled'))break;
    await hit('.pbNext')
   }
   assert.equal(seen,all,code)
  }
  await go("farm.play.kids=false;horizon.h.simpleScreen=false;simpleUI.apply();simpleUI.menu()");
  await check("!simpleUI.on&&!content.querySelector('.pbTurn')&&content.querySelectorAll('.pictureTile').length>4");
  console.log('Seed purchase, refund, groups, friends, animal care, tools, paging and full mode passed.');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
