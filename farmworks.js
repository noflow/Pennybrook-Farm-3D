'use strict';
// South Plains shares the player's wallet, crop stacks, equipment and day.
const farmworks=(()=>{
 const d=farm.country??={owned:{},leases:{},lots:{},sites:{},loose:{},straw:{},cargo:[],racks:[],green:[],yards:[100,100,100],paddock:0,care:{},slurry:0,strawStock:0,accounts:[],last:farm.coins,loans:[],freight:[],companies:[],awards:[]};
 const kit=farm.machinery,head=estate.head,pay=estate.pay;
 const list={
  tedder:['Tedder',75,'hay','Fluff cut grass for faster drying'],
  rake:['Windrow rake',85,'hay','Gather dried hay for double feed'],
  round:['Round baler',165,'baler','Roll straw and hay into round bales'],
  wrapper:['Bale wrapper',120,'baler','Ferment wrapped grass for silage'],
  loader:['Front loader',165,'tractor','Lift individual bales with the spike'],
  forks:['Pallet forks',58,'build','Lift pallets with a loader'],
  potato:['Potato harvester',235,'potato','Lift an extra potato per plot'],
  beet:['Beet harvester',285,'beets','Lift an extra beet per plot'],
  forage:['Forage harvester',390,'corn','Chop mature corn into a trailing cart'],
  vine:['Vine picker',245,'grapes','Pick extra grapes from the trellis'],
  dry:['Manure spreader',120,'manure','Fertilise up to six plots per scoop'],
  liquid:['Slurry tank',180,'drop','Fertilise and water six plots per tank'],
  van:['Market tractor',220,'wagon','Two pallets or eight loose crates'],
  truck:['Freight tractor',480,'wagon','Six pallets or 24 loose crates'],
  lift:['Forklift',185,'build','Stack pallets at your warehouse'],
  flat:['Low-bed trailer',275,'trailer','Tow machinery between depots'],
  tanker:['Fuel tanker',310,'drop','Collect fuel at farm pickup'],
  dairy:['Dairy tractor',320,'milk','Deliver up to 32 milk to the creamery']
 };
 const owned=id=>!!d.owned[id]||d.leases[id]>=farm.day;
 const field=()=>machinery.currentField()||machinery.ownedFields()[0];
 const back=()=>option('exit','Farm office','',()=>estate.office());
 const period=()=>Math.floor((farm.day-1)/7);
 const tiles=()=>[
  ['hay','Forage yard',Object.keys(d.loose).length+' bales outside · '+d.strawStock+' straw',()=>forage()],
  ['grapes','Specialty crops',d.green.filter(Boolean).length+' greenhouse beds · '+(d.variety||'standard'),()=>farmlife.growing()],
  ['heart','Animal health',ranch.ids().filter(i=>!farmlife.healthy(i)).length+' need attention',()=>farmlife.herd()],
  ['wagon','Transport',d.freight.length+' loads on board',()=>farmroutes.freight()],
  ['build','South Plains',Object.keys(d.sites).length+' buildings · Map & construction',()=>south.plan()],
  ['coin','Farm business',d.loans.length+' loans · Reports & dealership',()=>business()]
 ];
 function tabs(items){
  const el=document.createElement('div');el.className='eoTabs';content.append(el);
  for(const [name,go,active] of items){
   const b=document.createElement('button');b.textContent=name;b.setAttribute('aria-pressed',String(!!active));b.onclick=()=>go();el.append(b)
  }
 }
 function choice(f,go,hay=false){
  tabs((hay?haymaking.meadows:machinery.ownedFields()).map(t=>[t.name,()=>go(t),t===f]))
 }
 function record(){
  const id=period(),change=farm.coins-d.last;
  let r=d.accounts.at(-1);
  if(!r||r.id!==id){
   r={id,opening:d.last,income:0,cost:0,loans:0,principal:0};d.accounts.push(r);
   if(d.accounts.length>16)d.accounts.shift()
  }
  if(change>=0)r.income+=change;else r.cost-=change;
  d.last=farm.coins;
  if(!d.million&&farm.coins-d.loans.reduce((n,l)=>n+l.left,0)>=1000000)d.million=farm.day;
  return r
 }
 function business(msg=''){
  const r=record(),debt=d.loans.reduce((n,l)=>n+l.left,0);
  head('Farm business','coin',debt+' owed · '+d.companies.length+' farms acquired',msg);
  option('tractor','Equipment dealership','Buy new or used, rent, lease or finance',()=>dealer());
  option('coin','Farm bank','Borrow or make an early payment',()=>bank());
  option('orders','Monthly reports','Seven days per game month · Includes day-to-day expenses',reports);
  option('barn','Buy another farm','Acquire a neighbouring business and earn daily income',()=>companies());
  const today=farm.day,remaining=Math.max(0,(d.policy||0)-today+1);
  pay('heart','Insure crops',65,'Seven days · 12 coins per storm-damaged plot, up to 180 per day',()=>{d.policy=today+6},business,remaining?'Covered for '+remaining+' days':'');
  const goal=Math.max(0,farm.coins-debt);
  note(d.million?'★ Million-coin farm · Reached on day '+d.million:'Million-coin challenge · '+goal.toLocaleString()+' / 1,000,000 coins after debt');
  note('This month · '+r.income+' income · '+r.cost+' expenses · '+(r.income-r.cost)+' net');
  if(d.claim?.day===today)note('Insurance paid '+d.claim.amount+' coins this morning.');
  back()
 }
 function reports(){
  record();head('Monthly reports','orders','Four game months per year · Balances in coins');
  for(const r of [...d.accounts].reverse()){
   const net=r.income-r.cost,close=r.opening+net+r.loans-r.principal;
   const div=document.createElement('div');div.className='fwBill';
   div.innerHTML='<strong>'+seasons[r.id%4]+' · Year '+(1+Math.floor(r.id/4))+'</strong><b>Net '+net+'</b><span>Opening balance</span><b>'+r.opening+'</b><span>Farm income</span><b>+'+r.income+'</b><span>Expenses</span><b>−'+r.cost+'</b><span>Borrowed / repaid</span><b>+'+r.loans+' / −'+r.principal+'</b><strong>Balance</strong><b>'+close+'</b>';
   content.append(div)
  }
  option('coin','Farm business','',()=>business())
 }
 function bank(msg=''){
  head('Farm bank','coin','One bank loan and one equipment plan at a time',msg);
  note('Payments come out each morning while coins are available. Missed amounts wait, with no extra charges or loss of your farm.');
  for(const n of [250,750,1500]){
   const total=Math.round(n*[1,1.08,1.12][play.mode()]);
   pay('coin','Borrow '+n+' coins',0,'Return '+total+' over 14 days · Fixed fee '+(total-n),()=>{
    record().loans+=n;d.last+=n;farm.coins+=n;d.loans.push({name:'Farm loan',left:total,outstanding:n,payment:Math.ceil(total/14),cash:true});return 'Loan received'
   },bank,d.loans.some(l=>l.cash)?'Repay your current bank loan first':'')
  }
  for(const l of d.loans){
   const n=Math.min(l.payment,l.left);
   pay('coin','Pay '+l.name,n,l.left+' left · '+n+' due each morning',()=>{applyPayment(l,n);return 'Payment made'},bank)
  }
  if(d.payment?.day===farm.day)note('Paid '+d.payment.total+' coins this morning.');
  option('coin','Farm business','',()=>business())
 }
 function applyPayment(l,n){
  l.left-=n;
  if(l.cash){
   const r=d.accounts.at(-1),principal=Math.min(n,l.outstanding??Math.round((l.left+n)/1.08));
   l.outstanding=(l.outstanding??Math.round((l.left+n)/1.08))-principal;
   d.last-=principal;r.principal+=principal
  }
  if(!l.left)d.loans.splice(d.loans.indexOf(l),1)
 }
 const firms=[['Millstone Dairy',1350,48,'milk'],['Oriole Orchards',2600,96,'grapes'],['Redwood Farms',5200,202,'wheat']];
 function companies(msg=''){
  head('Regional farms','barn','Keep your neighbours in their homes and buy the farm business',msg);
  firms.forEach(([name,cost,profit,ic],i)=>{
   const mine=d.companies.includes(i);
   pay(ic,name,mine?0:cost,'Net income of '+profit+' coins every morning',()=>{d.companies.push(i)},companies,mine?'Owned · +'+profit+' coins each morning':'')
  });
  option('coin','Farm business','',()=>business())
 }
 const used=id=>(Object.keys(list).indexOf(id)+farm.day*3)%6===0;
 function dealer(msg='',category=0){
  head('Country equipment','tractor','Tap a machine to compare payment options',msg);
  if(!kit.tractor)option('tractor','Get a tractor','Start at Copper Tools',()=>machinery.tradeIn());
  tabs(['Forage','Crops & soil','Hauling'].map((name,n)=>[name,()=>dealer('',n),n===category]));
  for(const [id,[name,price,ic,info]] of Object.entries(list).slice(...[[0,6],[6,12],[12,18]][category])){
   const badge=d.owned[id]?'Owned':owned(id)?'Leased · '+(d.leases[id]-farm.day+1)+' days':used(id)?'Used offer · '+Math.ceil(price*.62):price+' coins';
   option(ic,name+' · '+badge,info,()=>deal(id,category))
  }
  option('coin','Farm business','Loans, insurance and reports',()=>business());back()
 }
 function deal(id,cat,msg=''){
  const [name,price,ic,info]=list[id],again=m=>deal(id,cat,m);
  head(name,ic,info,msg);
  if(!kit.tractor)option('tractor','Buy a tractor first','Visit Copper Tools',()=>machinery.tradeIn());
  if(!d.owned[id]){
   const need=!kit.tractor?'Requires a tractor':'',down=Math.ceil(price*.2),left=Math.ceil(price*1.09)-down;
   pay(ic,'Buy new',price,'Keep this machine',()=>{d.owned[id]=true;delete d.leases[id]},again,need);
   if(used(id))pay(ic,'Buy used',Math.ceil(price*.62),'Used machinery adds 15% fleet wear',()=>{d.owned[id]=true;delete d.leases[id];estate.d.wear=Math.min(100,estate.d.wear+15)},again,need);
   pay('coin','Finance',down,left+' more in 10 daily payments of up to '+Math.ceil(left/10)+' coins',()=>{
    d.owned[id]=true;delete d.leases[id];d.loans.push({name,left,payment:Math.ceil(left/10)})
   },again,need||(d.loans.some(l=>!l.cash)?'Finish your equipment payments first':''));
   if(!owned(id))for(const days of [1,7])pay('sun',days===1?'Rent today':'Lease for seven days',Math.ceil(price*(days===1?.09:.35)),'Return automatically after '+days+' night'+(days===1?'':'s'),()=>{d.leases[id]=farm.day+days-1},again,need)
  }
  if(owned(id))option(ic,'Use equipment','Open the job list',()=>cat===0&&id!=='forks'?forage():cat===2||id==='forks'?farmroutes.freight():['dry','liquid'].includes(id)?farmlife.herd():farmlife.growing());
  option('exit','Back to equipment','',()=>dealer('',cat));back()
 }
 function work(id,go,label,desc,need='',standard=false){
  const [name,price,ic]=standard?['Square baler',85,'baler']:list[id],have=standard||owned(id),cat=Object.keys(list).indexOf(id);
  if(!have)return option(ic,'Get '+name.toLowerCase(),'Rent for '+Math.ceil(price*.09)+' or buy for '+price,()=>deal(id,cat<6?0:cat<12?1:2));
  option(ic,label,need||desc,go,!!need)
 }
 const extra=b=>Number(b.strain==='abundant')+Number(!!b.prolific);
 function residue(i,id,fleet){
  if([2,7,13,14,17].includes(id))(d.stubble??={})[i]=true;
  else if(d.stubble)delete d.stubble[i];
  if(fleet&&kit.headerTier>=2&&[7,13,14].includes(id))d.straw[i]=true
 }
 const strawGain=i=>d.straw[i]?8:0;
 function mulch(i){
  if(d.stubble)delete d.stubble[i];
  if(d.straw[i]){const s=farm.soil.plots[i];if(s)s.n=Math.min(100,s.n+strawGain(i));delete d.straw[i]}
 }
 function forage(msg='',f=field(),m=haymaking.meadows[0]){
  head('Forage yard','hay',farm.hay.loft+' hay · '+d.strawStock+' straw · '+estate.d.silage+' silage',msg);
  const outside=Object.keys(d.loose).length;
  if(outside||d.cargo.length)option('trailer','Load & stack bales',outside+' in fields · '+d.cargo.length+' on trailer',()=>handling());
  option('tractor','Equipment dealership','Rent a tool for a day or buy it',()=>dealer());
  note('Grass · Mow, fluff with the tedder and rake for double feed. Wrap round grass bales for silage.');
  choice(m,t=>forage('',f,t),true);
  const cut=m.ids.filter(i=>haymaking.ready(i)===1),ted=cut.filter(i=>farm.hay.rows[i].tedded),raked=ted.filter(i=>farm.hay.rows[i].raked);
  note(haymaking.status(m)+' · '+ted.length+' dried · '+raked.length+' raked');
  option('mower','Mow & bale','Use your regular mower or square baler',()=>machinery.hayMenu());
  work('tedder',()=>farmroutes.start('tedder',m),'Turn cut grass','Dry the cut swaths',cut.length===ted.length?'Mow more grass first':'');
  work('rake',()=>farmroutes.start('rake',m),'Rake into windrows','Gather the dried hay',ted.length===raked.length?'Use the tedder first':'');
  for(const id of ['square','round']){
   const round=id==='round';
   if(!round&&!kit.baler)continue;
   work(id,()=>farmroutes.start(id,m),'Make '+id+' hay bales','Leave bales for the loader',!cut.length?'Cut some grass first':'',!round)
  }
  work('wrapper',()=>farmroutes.start('wrapper',m),'Wrap round bales','Silage ferments overnight after storage',Object.values(d.loose).some(b=>b.field===m.name&&b.kind==='hay'&&b.round)?'':'Make round grass bales here first');
  note('Straw · Combine wheat, oats or barley. Plow to mix straw back into the soil or bale it first.');
  choice(f,t=>forage('',t,m));
  const n=f.ids.filter(i=>d.straw[i]).length;
  if(!n)note('No straw in '+f.name+'. Use an Amber or Summit combine on ripe wheat, barley or oats.');
  for(const id of ['square','round'])if(id==='round'||kit.baler)work(id,()=>farmroutes.start(id,f),'Bale '+id+' straw',n+' plots of straw',!n?'No straw here yet':'',id==='square');
  if(!kit.baler)option('baler','Get a square baler','Shop at Copper Tools',()=>machinery.tradeIn());
  option('trailer','Load & stack bales',outside+' in fields · '+d.cargo.length+' on trailer',()=>handling());
  option('cow','Winter feed & bedding','See hay reserves and muck out stalls',()=>farmlife.herd());back()
 }
 function handling(msg=''){
  head('Bale storage','trailer',d.cargo.length+' / 4 on trailer · '+farm.hay.loft+' in loft',msg);
  const missing=!kit.trailer?'Buy a hay trailer at Copper Tools':'';
  if(missing)option('trailer','Shop for a hay trailer','60 coins',()=>machinery.tradeIn());
  if(d.cargo.length)option('trailer','Haul bales','Drive to storage and stack the load',()=>farmroutes.start('baleHaul',field()));
  for(const name of new Set(Object.values(d.loose).map(b=>b.field))){
   const f=machinery.sections.find(t=>t.name===name);
   work('loader',()=>farmroutes.start('loader',f),'Lift at '+name,'Use the spike to put bales on your trailer',missing||(d.cargo.length>=4?'Unload the trailer first':haymaking.load()?'Unload your regular hay trailer first':''))
  }
  if(!Object.keys(d.loose).length)note('Make bales in the forage yard first.');
  if(!d.sites.hay)option('barn','Build a hay shed','An extra feed portion per hay bale',()=>south.plan());
  if(d.curing)note(d.curing+' silage fermenting until morning');
  option('hay','Forage yard','',()=>forage());back()
 }
 function night(){
  record();farmlife.night()
 }
 function protect(){
  let claims=0;
  for(const f of machinery.ownedFields())for(const i of f.ids){
   const b=machinery.plantAt(i);if(!b?.stress)continue;
   if(['Storm damage','Flooded','Hail damage'].includes(b.stress)){
    if(south.drained(i)&&b.stress!=='Hail damage'||horizon.shield(f.index))delete b.stress;
    else if(b.claimed!==farm.day&&!b.claimed&&d.policy>=farm.day){b.claimed=farm.day;claims++}
   }else if(b.strain==='hardy'&&['Aphids','Leaf spot'].includes(b.stress))delete b.stress
  }
  if(claims){
   const amount=Math.min(180,12*claims);farm.coins+=amount;d.claim={day:farm.day+1,amount};record()
  }
 }
 function dawn(){
  record();farmlife.dawn();
  if(d.curing){estate.d.silage+=d.curing;d.curing=0}
  for(const i of d.companies)farm.coins+=firms[i][2];
  record();let total=0;
  for(const l of [...d.loans]){
   const n=Math.min(l.left,l.payment,farm.coins);total+=n;farm.coins-=n;applyPayment(l,n)
  }
  d.payment={day:farm.day,total};record()
 }
 return {d,owned,list,field,back,tabs,choice,tiles,record,business,dealer,deal,work,extra,residue,strawGain,mulch,forage,handling,night,protect,dawn}
})();
