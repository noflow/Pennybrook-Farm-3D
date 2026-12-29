'use strict';
// Run from the project root with Node and Playwright. All requests stay in an
// isolated browser context. Drive game time with the real collision, task,
// save, weather and night routines. Skip only intermediate GPU draws and audio.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');

async function main(){
 const browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||undefined,args:['--enable-unsafe-swiftshader','--mute-audio']});
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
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
  await page.goto('http://farm.test/',{timeout:90000});
  assert.deepEqual(errors,[]);
  const run=code=>page.evaluate(code);
  assert.equal(await run('farm.day'),1);
  assert.equal(await run('openBeds()'),0);
  await run('renderer.render=()=>{};sound.update=()=>{}');
  const settle=()=>run(`for(let i=0;i<600&&!panel.open;i++){
   update(.085);
   if(!destination&&!route.length&&!work&&!doorMotion&&i>1)break
  }`);
  const go=async code=>{
   await run('if(panel.open)closePanel();'+code);
   await settle()
  };
  const tap=async label=>{
   await page.evaluate(word=>{
    const button=[...document.querySelectorAll('#content button')].find(b=>!b.disabled&&b.innerText.toLowerCase().includes(word.toLowerCase()));
    if(!button)throw Error('Missing '+word+' in '+document.querySelector('#panel').innerText);
    button.click()
   },label);
   await settle()
  };
  const bed=i=>go('useAt(plots['+i+'])');
  const counter=id=>go('goInside("'+id+'");useAt(places.find(s=>s.kind==="keeper"))');
  await tap('Start exploring');
  await go('useAt(growing.patch(),1.15)');
  assert.equal(await run('openBeds()'),3);
  for(let day=1;day<=14;day++){
   assert.equal(await run('farm.day'),day);
   await go('walkOut()');
   if(day===2){
    await go('walkOut();useAt(growing.fenceSpot())');
    for(let j=0;j<3;j++)await tap('Fit rail')
   }
   for(let i=0;i<3;i++){
    const plant='farm.beds['+i+']';
    if(await run('ready('+plant+')'))await bed(i);
    if(await run('!'+plant+'&&farm.stock.some(Boolean)')){
     await bed(i);
     if(await run('panel.open'))await tap('Plant ')
    }
    if(await run(plant+'?.stress')){
     await bed(i);await tap('Tend')
    }
    if(await run(plant+'&&soilCare.weeds('+i+')'))await bed(i);
    if(await run('dry('+plant+')')){
     if(!await run('farm.water'))await go("useAt(freeWalk.spot('water'))");
     await bed(i);
     assert.ok(!await run('dry('+plant+')'))
    }
   }
   if(day===1){
    assert.equal(await run('growing.goal()[1]'),'Play or sleep');
    await go('document.querySelector("#bag").click()');
    await tap('My day');
    assert.ok(!await run('panel.innerText.includes("[object ")'))
   }
   if(await run('silos.hasCrop()')){
    await counter('produce');
    const before=await run('farm.coins'),sale=await run('silos.basket()');
    assert.ok(Number.isFinite(sale)&&sale>0);
    await tap('Sell all in bag');
    assert.equal(await run('farm.coins'),before+sale);
    assert.ok(await run('!silos.hasCrop()'))
   }
   if(day===5){
    await counter('tools');await tap('Buy axe');await tap('Buy pickaxe');
    for(let j=0;j<6&&await run('chapter()===3');j++){
     await go('walkOut();useAt(growing.target())');
     if(await run('panel.open&&document.querySelector("#title").innerText.includes("Raise Sunny Barn")'))await tap('Raise Sunny Barn')
    }
    assert.equal(await run('chapter()'),4);
    assert.deepEqual(await run('ranch.ids()'),[]);
    await go("goInside('barn')");
    assert.ok(await run("!places.some(s=>s.livestock&&growing.allowed(s))&&!ranch.give('hen',2)"));
    await counter('produce');
    const priceBefore=await run('farm.coins');
    await tap('Livestock market');
    await run("document.querySelector('[data-animal=hen]').click()");
    assert.deepEqual(await run('ranch.ids()'),[]);
    await tap('Buy for 35');
    assert.deepEqual(await run('[farm.coins,ranch.ids()]'),[priceBefore-35,['hen']]);
    await go("goInside('barn');useAt(places.find(s=>s.kind==='hen'))");
    await tap('Feed Poppy');await tap('Fill the trough');await tap('Gather eggs');
    await run(`for(let i=0;i<66;i++)classic.tick(.08);
     for(let b of document.querySelectorAll('#barnTargets button'))b.click();
     document.querySelector('#barnAction').click();document.querySelector('#barnAction').click()`);
    assert.equal(await run('chapter()'),5);
    assert.deepEqual(await run('ranch.ids()'),['hen']);
    assert.ok(await run('Number.isFinite(silos.basket())&&farm.pals.hen.count>=3'))
   }
   if(day===6||day===9||day===12){
    await counter('seeds');
    const before=await run('JSON.stringify([farm.coins,farm.stock])');
    await tap('Carrot ·');
    if(day===6){
     await tap('Undo ·');
     assert.equal(await run('JSON.stringify([farm.coins,farm.stock])'),before)
    }
   }
   if(day===7){await go("walkOut();if(neighbourRoom(1)){goInside(neighbourRoom(1));useAt(room.people[0].s)}else useAt(exterior.people[1].s)");assert.ok(await run('!!farm.friends[1]'))}
   if(day===8)await go("walkOut();useAt(freeWalk.spot('fish'))");
   if(day===10||day===11){
    await go('walkOut()');
    await go(day===10?'useAt(ownWorld.find("pine"))':'useAt(ownWorld.find("echo"))');
    for(let i=0;i<6;i++)await run("activityInput();for(let j=0;j<75;j++)fieldTrip.tick(.08)");
    assert.ok(await run('panel.innerText.includes("3/3")'))
   }
   if(day===13)await go("walkOut();useAt(townCentre)");
   if(day===14)await go('growing.path()');
   console.log(await run('[farm.day,chapter(),farm.coins,growing.goal()[1]]'));
   assert.ok(await run('canSave&&Number.isFinite(farm.coins)'));
   await go("goInside('home');useAt(places.find(s=>s.kind==='bed'))");await tap('Sleep until')
  }
  const previous=await run('JSON.stringify([farm.day,farm.coins,farm.goods,farm.stock,chapter()])');
  await page.reload({timeout:90000});
  assert.equal(await run('farm.day'),15);
  assert.deepEqual(await run('ranch.ids()'),['hen']);
  assert.equal(await run('JSON.stringify([farm.day,farm.coins,farm.goods,farm.stock,chapter()])'),previous);
  assert.deepEqual(errors,[]);
  console.log('14 days, market, first eggs, two trails and reload passed.')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
