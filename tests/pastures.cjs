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
  const draw=()=>run("update(.06);paintValley()");
  const label=async word=>hit('#content button:visible:has-text("'+word+'")');
  const heading=async word=>assert.equal(await page.locator('#title').innerText(),word);
  const fits=()=>check("panel.open&&[panel,content].every(e=>e.scrollHeight<=e.clientHeight+1&&e.scrollWidth<=e.clientWidth+1)&&[...content.querySelectorAll('button')].filter(b=>b.offsetWidth).every(b=>b.offsetHeight>=44&&b.offsetWidth>=44)");
  await hit('.pbStart');
  await go("sound.update=()=>{};farm.beginning.step=4;farm.beginning.barn=true;farm.coins=35;growing.syncSite();goInside('produce');useAt(places.find(s=>s.kind==='keeper'))");
  await label("Livestock market");
  await hit('[data-animal=cow]');
  await check("[...content.querySelectorAll('button')].some(b=>b.disabled&&b.innerText.includes('Buy for 100'))");
  await check("farm.coins===35&&!ranch.ids().length");
  await label("Back to market");
  await run("farm.coins=250");
  for(const [kind,name,cost,left] of [['sheep','Willow',80,170],['hen','Goldie',35,135],['cow','Daisy',100,35],['hen','Pepper',35,0]]){
   await hit('[data-animal='+kind+']');
   await page.locator('#content input').fill(name);
   assert.equal(await run('farm.coins'),left+cost);
   await label('Buy for '+cost);
   await heading('Welcome, '+name+'!');
   assert.equal(await run('farm.coins'),left);
   assert.ok(await run('ranch.ids().some(id=>farm.pals[id].name==="'+name+'")'));
   assert.equal(await run('ranch.owns("hen")'),kind!=='sheep');
   await label("Livestock market")
  }
  const tally="ranch.ids().map(id=>farm.pals[id].name).sort()";
  const names=['Daisy','Goldie','Pepper','Willow'];
  assert.deepEqual(await run(tally),names);
  await page.reload({timeout:90000});
  assert.deepEqual(await run(tally),names);
  assert.equal(await run("farm.coins"),0);
  await check("ranch.pens().hen.length===2&&ranch.pens().cow.length===1&&ranch.pens().sheep.length===1");
  for(const [step,legacy] of [[5,['cow','hen','sheep']],[4,['hen']],[3,[]]]){
   await page.evaluate(step=>{
    const legacy=JSON.parse(localStorage.getItem(saveKey));
    legacy.beginning.step=step;legacy.beginning.barn=step>=4;
    legacy.ranch.ids=[];delete legacy.ranch.residents;delete legacy.pals.pal1;
    localStorage.setItem(saveKey,JSON.stringify(legacy))
   },step);
   await page.reload({timeout:90000});
   assert.deepEqual(await run("ranch.ids().sort()"),legacy)
  }
  console.log('Unaffordable cow, four purchases, names, pens, reload and legacy animal ownership passed.');
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
