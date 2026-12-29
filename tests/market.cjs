'use strict';
// Run from the project root with Node and Playwright. All requests stay in an
// isolated browser context. Exercise the hands-on paths, then verify the save.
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
   for(let j=0;j<n;j++)await run("if(!window.activity?.won)activityInput();for(let k=0;k<10;k++)fieldTrip.tick(.19)")
  };
  const setup="renderer.render=()=>{};sound.update=()=>{};";
  await go(setup+"farm.coins=400;farm.beginning.step=3;farm.beginning.kit={};growing.syncSite();enterRoom('tools')");
  const rack=side=>go("useAt(places.find(s=>s.kind==='browse'&&s.x*"+side+">0))");
  await rack(-1);await tap("Axe ·");await go("useAt(places.find(s=>s.kind==='keeper'))");await tap("Buy axe");
  await verify('farm.coins===395&&adventures.has("axe")');
  await tap("Undo");await verify('farm.coins===400&&!adventures.has("axe")');

  await go("leaveRoom();farm.beginning.kit={axe:true,pickaxe:true}");
  for(const [chapter,lot,id,wood,rock] of [
   [3,'doors.barn','barn',3,2],[6,'buildLot','workshop',6,4],[8,"exterior.places.find(s=>s.kind==='mill')",'mill',4,2]
  ]){
   await go('farm.beginning.step='+chapter+';craft.bag.wood=20;craft.bag.rock=20;growing.syncSite();window.lot='+lot+';warp(lot.x,lot.z+.46,pi,0);useAt(lot)');
   await tap('Build here');
   for(let n=1;n<=4;n++){
    if(n===3&&id==='barn'){
     await page.reload({timeout:90000});await go(setup+"useAt(doors.barn)");
     await tap('Build here')
    }else if(n>1)await go("useNearby()");
    await frames(15);
    await verify('living.get().jobs.'+id+'==='+n+'&&craft.bag.wood===20&&craft.bag.rock===20')
   }
   await go('useNearby()');
   assert.deepEqual(await run('[craft.bag.wood,craft.bag.rock]'),[20-wood,20-rock])
  }
  await verify('farm.beginning.barn&&craft.built&&growing.hasMill()');
  console.log('Construction and tool receipts passed.');

  await go("farm.beginning.step=9;farm.ranch.residents=produce.slice();farm.coins=400;farm.friends[1]={hearts:1};growing.syncSite();enterRoom('home')");
  await go("useAt(places.find(s=>s.passage==='den'))");
  await verify("room.section==='den'");
  await go("useAt(places.find(s=>s.kind==='sofaRest'))");await tap("Sit down");await frames(12);
  await verify("marketDay.seated()");
  await go("leaveRoom();enterRoom('seeds')");
  const stock=await run('farm.stock.slice()');
  await rack(-1);await tap("Fill a basket");
  const add=name=>page.evaluate(n=>content.querySelector('[aria-label="Add '+n+'"]').click(),name);
  await add("Carrot");await add("Carrot");await tap("Other shelf");await rack(1);await add("Tomato");
  await tap("Take to till");await go("useAt(places.find(s=>s.kind==='keeper'))");await tap("Pay 5 coins");
  assert.deepEqual(await run('[farm.coins,farm.stock[0],farm.stock[1]]'),[395,stock[0]+2,stock[1]+1]);
  await tap('Undo');assert.deepEqual(await run('farm.stock'),stock);await verify('farm.coins===400');
  await go("leaveRoom();farm.goods[0]=2;enterRoom('home')");
  await go("useAt(places.find(s=>s.kind==='stove'))");
  await tap('Roasted carrot');await tap('Cook at the counter');await play(1);
  await go("kitchenPanel()");await verify("farm.goods[0]===2");
  await tap('Roasted carrot');await tap('Cook at the counter');await play(7);
  await verify("farm.goods[0]===1&&farm.cooked['Roasted carrot']===1&&farm.crate['Roasted carrot']===1");
  console.log('Room transfers, seating, basket refund and kitchen cancellation passed.');

  await go("leaveRoom();farm.minutes=480;farm.goods[0]=3;warp(-5,10,2.9,3.1)");
  await walk('dairy');
  for(let i=0;i<2;i++){
   await tap('Stock shelf');await tap('Carrot');await tap((await run('silos.price(0)'))+' coins')
  }
  await tap('Open for shoppers');await frames(248);
  await verify("exterior.people.filter(p=>routine(p.s.index).activity==='Waiting in line').length===2");
  await go("useAt(exterior.people.find(p=>routine(p.s.index).activity==='Ready to pay').s)");
  await tap('Sell Carrot');await frames(64);
  await verify("farm.coins===400+silos.price(0)&&homemade.shelf().length===1&&homemade.sold()===1");
  await go("highStreet.reset();talk(0,true)");await tap("Share farm news");await tap("I picked");
  await go("farm.day=2;farm.minutes=1154;planToday()");
  await verify("[0,1].every(i=>routine(i).key.startsWith('picnic')&&!routine(i).walking)");
  await go("farm.minutes=541;talk(0,true)");
  await verify("panel.innerText.includes('that carrot')");
  console.log('Customer queue, shop accounting, visits and memories passed.');

  await go("farm.day=1;farm.minutes=543;planToday();warp(0,1.9,pi,0)");await frames(145);
  await walk('roam0');await tap("Play chase");await frames(128);
  await verify('farm.pals.cow.playDay===farm.day');
  await run('farm.day=6;farm.minutes=620');await frames(300);
  await verify('smallholding.shelter()&&!exterior.places.some(s=>s.animalWalk&&s.ready())');
  await go("petPanel('dog')");await tap("Best friends");
  const oldBond=await run('farm.pals.dog.bond');
  for(const act of ["Bubble bath","Bubble bath","Teach Spin","Play fetch"]){
   await tap(act);await play(3);await tap('All done')
  }
  assert.equal(await run('farm.pals.dog.bond'),oldBond+3);
  await go("farm.petHouse={clover:{home:true,bond:0,name:'Clover'}};petCentre.card('clover')");
  await tap('Best friends');await tap("Brush and groom");await play(3);await tap("All done");
  await verify('farm.petHouse.clover.bond===1&&farm.pals.dog.training[1]');
  console.log('Herd shelter, chase and individual pet progress passed.');

  const day=async n=>{
   await go("farm.day="+n+";farm.minutes=600;planToday();warp(25,-6.2,1.2,-1.46);townShow.tick(.03);ownWorld.sync()");
   await walk("streetShow")
  };
  await day(1);const coins=await run("farm.coins");
  await tap('Join Kit');await play(6);await tap('Take a bow');
  await tap('Play again');await play(6);await tap('Take a bow');
  assert.equal(await run('farm.coins'),coins+4);
  await day(2);await run("Array.from(content.querySelectorAll('button')).find(b=>b.innerText.includes('Trade 3 coins')).click()");
  assert.equal(await run('farm.coins'),coins+1);
  await tap('Undo · Seed swap');
  assert.equal(await run('farm.coins'),coins+4);
  await run("farm.goods[0]=1");await walk('streetShow');
  await run("Array.from(content.querySelectorAll('button')).find(b=>b.innerText.includes('Trade one carrot')).click()");
  await verify("!farm.goods[0]");await tap('Undo · Seed swap');await verify("farm.goods[0]===1");
  await day(3);await tap("Look for");await walk('parcelTrail');
  await tap("Return the parcel");await walk('streetShow');await tap("Give it back");
  await verify('farm.life.showDay===3');
  await day(4);assert.match(await title(),/Pip/);
  await tap("Bring a song");await play(6);
  await verify('living.get().party===4');
  await go("saveFarm()");await verify("canSave");
  const state='JSON.stringify([farm.coins,farm.stock,farm.life,farm.pals.dog.training,farm.cooked,farm.petHouse.clover.bond,living.get().jobs])';
  const before=await run(state);
  await page.reload({timeout:90000});
  assert.deepEqual(errors,[]);
  assert.equal(await run(state),before);
  console.log('Four calendar events, duplicate rewards and reload passed.')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
