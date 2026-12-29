'use strict';
// The four stars use the same counters as Grandma's annual visit. A change of
// speciality never erases another trade, or grants a second daily parcel.
const farmPride=(()=>{
 const {scores,rank}=seasonsBook,{marks}=secrets;
 const names=['Moon gardener','Barn friend','Village baker','Woodworker'];
 const tints=[0x8e58c7,0xdd6443,0xee9a17,0x148477];
 const units=['crops picked','bond points','foods made','crafts & tool upgrades'];
 const work=[
  ()=>growing.garden(),
  ()=>chapter()>=4?goTo('barn'):growing.path(),
  ()=>chapter()>=3?homemade.station():growing.path(),
  ()=>chapter()>=7?goTo('workshop'):growing.path()
 ];
 const nItems=r=>1+(r>=3?1:0)+(r===5?1:0);
 const goods=(i,r)=>nItems(r)===1?['1 Moon carrot seed','1 helping of grain','1 warm loaf',r+' wood and 1 stone'][i]:
  [nItems(r)+' Moon carrot seeds',nItems(r)+' helpings of grain',nItems(r)+' warm loaves',r+' wood and '+nItems(r)+' stone'][i];
 const line=i=>names[i]||'Choose your speciality';
 const key=()=>marks().special==null?'':marks().special+'-'+marks().level;
 const banner=()=>line(marks().special);
 function home(msg=''){
  valleyBook.page('Farm reputation','star',()=>seasonsBook.story(),msg);
  const active=marks().special;
  note(active==null?'Choose what your farm is famous for. Earn one star to hang a ribbon at your shop.':banner()+' · '+marks().level+' ★ on your shop ribbon');
  const tile=simpleUI.grid();
  scores().forEach(([name,ic,n,size],i)=>{
   const r=rank([name,ic,n,size]);
   tile(ic,(active===i?'✓ ':'')+name,()=>detail(i),('★'.repeat(r)+'☆'.repeat(5-r))+' · '+(r===5?'Master':n+' / '+size*(r+1)))
  });
  note(marks().parcel===farm.day?'Today’s parcel is in your bag. Choose again tomorrow.':'Open a trade to see its daily gift. All four keep their stars.');
  if(chapter()>=3)option('basket','Farm shop','North market lane in town',homemade.station);
  option('orders','Grandma’s five years','Story and awards',()=>seasonsBook.story())
 }
 function detail(i,msg=''){
  const a=scores()[i],[name,ic,n,size]=a,r=rank(a);
  valleyBook.page(names[i],ic,home,msg);
  note(name+' · '+'★'.repeat(r)+'☆'.repeat(5-r)+' · '+n+' '+units[i]);
  const got=marks().parcel===farm.day;
  if(!r)note('First star at '+size+' '+units[i]+'. Your first gift is '+goods(i,1)+'.');
  else option(ic,got?'Today’s gift collected':marks().special===i?'Collect my gift':'Choose '+names[i],got?'Pick again tomorrow':'Shop ribbon and '+goods(i,r)+' · One gift a day',()=>claim(i),got);
  if(r<5)note('Next star in '+(size*(r+1)-n)+' '+units[i]+'. Bigger parcels at 3 and 5 stars.');
  option(ic,['Grow crops','Care for animals','Make food','Craft tools'][i],'Go and earn stars',work[i]);
  option('star','All four trades','See my progress',()=>home())
 }
 function claim(i){
  const r=rank(scores()[i]),n=nItems(r);
  if(!r||marks().parcel===farm.day)return;
  life.change(()=>{
   if(marks().parcel===farm.day)return false;
   Object.assign(secrets.write(),{special:i,level:r,parcel:farm.day});
   if(i===0)for(let k=0;k<n;k++)seedKeepers.seedsBack(0);
   if(i===1)farm.ranch.grain+=n;
   if(i===2)for(let k=0;k<n;k++)pack('Bread');
   if(i===3){craft.bag.wood+=r;craft.bag.rock+=n}
  },()=>home(names[i]+' · '+goods(i,r)+'!'),msg=>detail(i,msg))
 }
 function flag(g){
  const i=marks().special;
  if(i==null)return;
  const badge=group(g,0,2.42,-.52);
  box(badge,0x784429,0,-.311,-.04,.094,.711,.083);
  box(badge,tints[i],0,.057,0,1.19,.398,.094);
  for(const s of [-1,1])box(badge,tints[i],s*.441,-.193,0,.204,.366,.062,s*.121);
  for(let j=0;j<marks().level;j++)gem(badge,0xffe668,(j-(marks().level-1)/2)*.207,.057,.071,.177,.241,.081)
 }
 return {home,banner,flag,key}
})();
