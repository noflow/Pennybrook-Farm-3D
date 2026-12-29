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
  await page.addInitScript(require("./steps.cjs"));
  await page.goto('https://farm.test/',{timeout:90000});
  assert.deepEqual(errors,[]);
  const run=code=>page.evaluate(code);
  const settle=()=>run("for(let i=0;i<640&&!panel.open;i++){update(.083);if(!destination&&!work&&!doorMotion&&!route.length&&i>2)break}");
  const go=async code=>{await run("closePanel();fieldTrip.tick(.05);"+code);await settle()};
  const hit=async sel=>{await page.locator(sel).first().tap({timeout:5000});await settle()};
  const check=async code=>assert.ok(await run(code),code);
  const label=async word=>hit('#content button:visible:has-text("'+word+'")');
  const heading=async word=>assert.equal(await page.locator('#title').innerText(),word);
  await hit('.pbStart');
  // Fixed choices give two apples, then addition, then subtraction.
  await go("sound.update=()=>{};goInside('home');useAt(places.find(p=>p.kind==='schoolBook'))");
  await heading('Grandma’s book');
  const before=await run("farm.coins");
  await run("Math.random=()=>0");
  for(const name of ['Farm math','Farm math','Story time']){
   await label(name);
   if(name==='Farm math'){
    await hit('.sbCount button');
    await hit('.sbAnswers button:not(:has-text("2"))');
    await check("!!content.querySelector('.sbTry')&&!content.querySelector('.sbNext')");
    assert.equal(await run("farm.coins"),before+(await run("farm.school?.stars")?5:0))
   }
   for(const answer of name==='Farm math'?['2','2','1']:['In a hat','A fly','The gate']){
    await hit('.sbAnswers button:has-text("'+answer+'")');
    await check("!!content.querySelector('.sbRight')");
    await hit('.sbNext')
   }
   await heading('Well done!');await label('Choose a game')
  }
  assert.equal(await run("farm.coins"),before+10);
  await check("farm.school.stars===9");
  await label('Farm math');await check("content.innerText.includes('Growing strong')");
  await hit('.sbHead .sbBand');await check("content.innerText.includes('Big thinkers')");
  const bond=await run("farm.pals.dog.bond");
  await go("petPanel('dog')");await label('Pocket games');
  const orders=[[0,4,2],[2,0,1],[0],[0],[0,4,2],[2,0,1,2]];
  for(let i=0;i<6;i++){
   if(i===3)await label("More games");
   await page.locator('.sbPet').nth(i%3).tap({timeout:4000});
   for(const j of orders[i])await page.locator('.sbPick').nth(j).tap({timeout:4000});
   await label('Other games')
  }
  await page.reload({timeout:90000});
  await check("farm.school.stars===9&&farm.pals.dog.pocketDay===farm.day");
  assert.equal(await run("farm.pals.dog.bond"),bond+1);
  assert.equal(await run("farm.coins"),before+10);
  console.log('Math, reading, hints, levels, six pet games, daily rewards and reload passed.');

  await go("sound.update=()=>{};walkOut()");
  await check("!room");
  await go("farm.beginning.step=9;growing.syncSite();ownWorld.sync();stepTo(freeWalk.spot('fish'));waters.d.flat=false;classic.practiceCast();classic.tick(.12)");
  const illustrated="classic.active&&!!document.querySelector('#fishScene image')&&!document.body.classList.contains('wyFish')";
  await check(illustrated);
  await hit('#fishLeave');
  await go("classic.startLake(0);classic.tick(.12)");
  await check(illustrated);await hit('#fishPress');await run("classic.tick(.05)");
  await check("!!classic.line");await hit('#fishLeave');
  console.log("Original illustrated fishing lesson and lake cast passed.");
  await go("window.originalRandom=Math.random;Math.random=()=>0;playFetch();Math.random=originalRandom");
  for(const j of [0,4,2])await page.locator('.sbPick').nth(j).tap({timeout:4000});
  await check("farm.pals.dog.played===farm.day");
  await go("sound.update=()=>{};farm.beginning.step=9;farm.ranch.residents=produce.slice();farm.coins=500;farm.barnTier=1;growing.syncSite();ownWorld.sync();warp(-7,7,0,0);dialog('Biscuit','dog');living.trail({title:'Pitch a tent',art:'tent',back:closePanel,steps:[[-3,1,'Pitch tent','Great!'],[0,0,'Toast marshmallow','Hot!'],[3,-1,'Tell a story','Done!']]})");

  const board="!!document.querySelector('#panel .pbFlat')?.getContext('2d')";
  await check(board);
  for(let i=0;i<3;i++){
   await run("fieldTrip.tick(.23)");
   const [x,y]=await run("(()=>{const b=activity.pad.getBoundingClientRect(),p=activity.tiles[0];return [p.x+b.left,p.y+b.top]})()");
   await page.touchscreen.tap(x,y);
  }
  await check('!!activity.won');
  await go("dialog('Barn','barn');grooming.open('hen',()=>'+1',closePanel);grooming.tick(.03)");
  await check(board);
  for(let i=0;i<3;i++){
   await hit('.brushSpot');
   await run('grooming.tick(.11)')
  }
  await check("document.querySelector('.brushSpot').hidden");
  await go("grooming.tick(.05);farm.horse=mounts[0].name;warp(derbyStop.x,derbyStop.z,0,0);startRace()");
  await check("!!race");
  await run("for(let i=0;i<61;i++)raceFrame(.072)");
  await check(board);await hit('#leap');await hit('#dash');
  await check("race.racers[0].jump>=0&&race.boost>0");
  await run("for(let i=0;i<420&&race;i++)raceFrame(.072)");
  await check("!race&&pony.best>0");
  console.log("2D fetch, touch targets, grooming and derby finish passed.");
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});