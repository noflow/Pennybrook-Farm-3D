'use strict';
// A print is a reusable piece of the wardrobe. None of these flags change tool or movement stats.
const textiles=(()=>{
 const designs=[
  {id:'plain',name:'Plain cloth',note:'Use your own colours.'},
  {id:'picnic',name:'Picnic check',note:'A red gingham picnic blanket.',col:['#fff1cf','#c52d3c','#8a192b']},
  {id:'sailor',name:'Sailor stripe',note:'Navy cotton with a golden thread.',col:['#20395f','#fdf3de','#e2973a']},
  {id:'daisy',name:'Daisy patch',price:6,note:'Cream petals on fresh green linen.',col:['#157863','#fff9da','#ffb623']},
  {id:'cherry',name:'Cherry pie',price:12,note:'Pairs of ripe cherries on pink cotton.',col:['#ffd0bc','#bd1843','#126443']},
  {id:'bee',name:'Honey flight',price:18,note:'Tiny wings above a golden meadow.',col:['#ecab36','#392332','#f5faf6']},
  {id:'stars',name:'Starry night',price:28,note:'Gold stars in a deep purple sky.',col:['#42296c','#ffdb5e','#bba6ff']},
  {id:'bunny',name:'Clover bunnies',price:16,season:0,note:'White rabbits hiding among spring clover.',col:['#408974','#fff2d9','#f89c99']},
  {id:'melon',name:'Melon slices',price:16,season:1,note:'Cool green rind and sweet summer fruit.',col:['#ffe6a3','#ec4558','#147760']},
  {id:'fox',name:'Maple fox',price:16,season:2,note:'A little fox in the autumn leaves.',col:['#512d4e','#ff8638','#fff0c9']},
  {id:'snow',name:'Snow crystals',price:16,season:3,note:'Two kinds of ice stars for a winter walk.',col:['#294a88','#f0faff','#75ddf7']},
  {id:'trout',name:'Silver fins',note:'Little silver fish in a blue current.',col:['#155c85','#b9f6ed','#fa9142'],
   hide:[4.72,4.1],place:'Willow Bend',clue:'Follow the garden path east. Look in the grass before the fishing dock.',
   riddle:'I have scales and a tail. I love the river. Who am I?',answers:['A puppy','A trout','A bee'],answer:1},
  {id:'lantern',name:'Festival glow',note:'Paper lanterns glowing in the dusk.',col:['#223456','#f35c47','#ffe078'],
   hide:[26,-.8],place:'Pennybrook Square',clue:'Cross the bridge. Look south of the fountain.',
   riddle:'I have a little handle. Carry me after sunset and I light the path.',answers:['A lantern','A basket','A watering can'],answer:0},
  {id:'pine',name:'Evergreen',note:'Two shades of pine on warm flannel.',col:['#ffdfaa','#26513e','#578755'],
   hide:[-41.4,-3.2],place:'Pine Hollow',clue:'Walk west beyond the orchard. Search the edge of the campsite.',
   riddle:'I stay green through winter. My needles grow on branches.',answers:['A campfire','A hedgehog','A pine tree'],answer:2},
  {id:'rain',name:'Water music',note:'Sky-blue drops on midnight twill.',col:['#282967','#78cded','#fff5d7'],
   hide:[-18.4,-30.5],place:'Fern Falls',clue:'Look beside the wooden sign on the right of the waterfall.',
   riddle:'I tumble over rocks, splash into a pool and run downhill.',answers:['Smoke','Water','A sunflower'],answer:1},
  {id:'sunflower',name:'Sun seeker',note:'Golden petals with chocolate centres.',col:['#25634e','#ffcc3d','#683020'],
   hide:[-18.95,23.14],place:'Honey Meadow',clue:'Follow the south trail from the orchard to the sunflowers.',
   riddle:'I grow taller than a farmer. I have golden petals and a face full of seeds.',answers:['A sunflower','A daisy','A pumpkin'],answer:0},
  {id:'shell',name:'Pearl tide',note:'Blush shells on lagoon green cotton.',col:['#126d78','#fba49a','#ffe8b6'],
   hide:[-22.4,39.5],place:'Shell Beach',clue:'Walk down to the sand. Search just west of the beach entrance.',
   riddle:'I am a little house a snail can carry. Find me on the sand.',answers:['A feather','A leaf','A shell'],answer:2},
  {id:'paw',pal:0,name:'Muddy paws',note:'Pip traced a tiny paw in the garden.',col:['#f6bc7e','#662e32','#fff8de']},
  {id:'boat',pal:1,name:'Breezy sails',note:'Finn’s paper boats float down the brook.',col:['#2e638b','#ffdea1','#fa7446']},
  {id:'sprig',pal:2,name:'New shoots',note:'Hazel’s first seedlings, stitched in silk.',col:['#244438','#b9de70','#ffd875']},
  {id:'pie',pal:3,name:'Pie day',note:'Rosie’s berry pies with crimped edges.',col:['#933557','#f0a758','#ffdf9f']},
  {id:'gear',pal:4,name:'Clockwork',note:'Gus polished these little copper gears.',col:['#32334a','#ef9762','#fee5a9']},
  {id:'quilt',pal:5,name:'Valley quilt',note:'A piece of every friend’s design.',col:['#225965','#eb7d5a','#ffd392']},
  {id:'berry',card:true,name:'Berry basket',note:'Wild strawberries on a bed of cream.',col:['#fff1c4','#d5364d','#127255']},
  {id:'frog',card:true,name:'Lily leapers',note:'Little green frogs peeping out of the lake.',col:['#213968','#88cc53','#fffbca']},
  {id:'hummer',card:true,name:'Jewel wings',note:'Tiny hummingbirds in the waterfall mist.',col:['#ccebd1','#006558','#c43755']},
  {id:'orca',card:true,name:'Orca splash',note:'A pod of orcas off Pearl Pier.',col:['#2395b0','#192640','#f5fff2']},
  {id:'aurora',card:true,name:'Northern lights',note:'A sky full of stars and ribbons of colour.',col:['#211b56','#57edbc','#e493ff']},
  {id:'tulip',ride:0,name:'Tulip parade',note:'Pink tulips on a sunny blue morning.',col:['#94e1e7','#c62254','#167547']},
  {id:'jam',ride:1,name:'Jam jars',note:'Little pots of berry jam with linen lids.',col:['#ffda7a','#ac1544','#235f66']},
  {id:'jack',ride:2,name:'Pumpkin patch',note:'Smiling pumpkins on a moonlit night.',col:['#342853','#ff902b','#93cd52']},
  {id:'bell',ride:3,name:'Sleigh bells',note:'Gold bells tied with a scarlet bow.',col:['#185c56','#ffda64','#ec3549']},
  {id:'bone',fetch:true,name:'Lucky bones',note:'Cream biscuit bones with a little heart.',col:['#bc2951','#fff4cd','#ffbd4c']},
  {id:'skimmer',fetch:true,name:'Dragonflies',note:'Jewel blue wings above the river reeds.',col:['#163f63','#51e5de','#ffd37a']},
  {id:'pinwheel',trail:true,name:'Home colours',note:'A pinwheel in the six colours of your letters.',col:['#183f55','#ffffeb','#ffb02d']},
  {id:'engine',trail:true,name:'Little engines',note:'Brass wheels and bright red roofs.',col:['#ffefca','#155868','#c43b31']},
  {id:'rosette',trail:true,name:'Show stars',note:'Blue rosettes for all seven breeds.',col:['#f9dd9b','#2468bb','#ffb02d']},
  {id:'stargazer',trail:true,name:'Stargazer',note:'Silver telescopes under golden stars.',col:['#242754','#cdefff','#ffc841']},
  {id:'cloudkid',trail:true,name:'Cloud kids',note:'Little goats in the clouds above Fern Falls.',col:['#28536b','#fff1d2','#ffc842']},
  {id:'peak',trail:true,name:'Trail blazer',note:'Snowy peaks and a sunrise over Pennybrook.',col:['#215762','#83c2a0','#ffb14d']},
  {id:'hearts',trail:true,name:'Best buds',note:'A heart from each of your five new friends.',col:['#5c336b','#ff9394','#ffe5a0']},
  {id:'float',trail:true,name:'Bobber dots',note:'Red floats dancing on a blue stream.',col:['#217890','#fbf5e0','#ed4738']},
  {id:'marlin',trail:true,name:'Marlin club',note:'Golden fish on deep ocean blue. All twelve fishing quests!',col:['#103767','#ffbf44','#fcf5bd']},
  {id:'bearhug',trail:true,name:'Bear hugs',note:'Round ears and honey noses on forest green.',col:['#16504b','#cf7443','#ffdf90']},
  {id:'owlet',trail:true,name:'Night owl',note:'Moonlit owls and tiny golden stars.',col:['#2c225c','#bea3fc','#ffe17e']},
  {id:'chef',trail:true,name:'Tiny chefs',note:'Little white hats and gold buttons from the supper club.',col:['#1b6562','#fff4db','#ffbc43']},
  {id:'volley',fetch:true,name:'Beach balls',note:'Bright beach balls and sea spray.',col:['#39bdca','#f23e4c','#ffcf39']}
 ];
 const design=id=>designs.find(d=>d.id===id);
 const price=d=>d.season===seasonIndex()?8:d.price;
 const special=()=>designs.find(d=>d.season===seasonIndex());
 const owned=d=>!!d&&(!d.price&&!d.hide&&!d.card&&!d.fetch&&!d.trail&&d.pal==null&&d.ride==null||Number.isInteger(farm.patternBook?.[d.id])&&farm.patternBook[d.id]>0);
 function learn(d){
  if(!farm.patternBook||typeof farm.patternBook!=='object'||Array.isArray(farm.patternBook))farm.patternBook={};
  farm.patternBook[d.id]=farm.day
 }
 const equipped=()=>owned(design(farm.look.print))?farm.look.print:'plain';
 const cloth=new Map();
 function material(d){
  if(cloth.has(d.id))return cloth.get(d.id);
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d'),[base,ink,light]=d.col;
  const rect=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  const dot=(col,x,y,w,h=w,a=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,a,0,tau);g.fill()};
  function motif(){
   if(d.id==='chef'){
    for(const x of [-9,0,9])dot(ink,x,x?-5:-9,7,8);
    rect(ink,-11,-6,22,15);rect('#c8dfda',-11,3,22,2);
    rect(ink,-11,5,22,5);dot(light,0,14,2.5);dot(light,19,-15,2.5)
   }else if(d.id==='pinwheel'){
    for(let j=0;j<6;j++){
     g.save();g.rotate(j*pi/3);
     g.fillStyle='#'+villagePost.paint(j).toString(16).padStart(6,'0');
     g.beginPath();g.moveTo(0,0);g.lineTo(-5,-16);g.lineTo(6,-16);g.lineTo(5,-9);g.closePath();g.fill();
     rect(ink,-4,-16,9,1.5);g.restore()
    }
    dot(ink,0,0,5);dot(light,0,0,3)
   }else if(d.id==='engine'){
    rect(ink,-16,-4,28,12);rect(ink,-12,-15,13,17);rect(light,-15,-17,19,4);
    rect(base,-9,-11,5,6);rect(light,7,-11,4,10);rect(ink,5,-13,8,3);
    rect(light,-15,6,31,3);dot('#ffb832',11,1,3);
    for(const x of [-10,0,10]){dot(ink,x,11,5);dot(light,x,11,3);dot('#ffc53d',x,11,1.5)}
   }else if(d.id==='rosette'){
    for(const s of [-1,1]){
     g.save();g.rotate(s*.38);rect('#243e84',-4,3,8,18);g.restore()
    }
    for(let i=0;i<10;i++)dot(ink,10*Math.cos(i*tau/10),10*Math.sin(i*tau/10)-4,5,5);
    dot('#fffdea',0,-4,10);dot(light,0,-4,7.5);dot('#fff9c9',-2,-6,2)
   }else if(d.id==='stargazer'){
    g.save();g.rotate(-.51);rect(ink,-15,-7,29,8);rect('#83bacd',-17,-6,10,6);
    rect(light,10,-9,4,12);rect(light,2,-7,2,8);g.restore();
    for(const s of [-1,1]){
     g.save();g.rotate(s*.45);rect(ink,-1,-2,3,19);g.restore();
     dot(light,-10+s*6,-14,1.5,5);dot(light,-10+s*6,-14,4,1.4)
    }
    dot(light,0,0,3.6);dot(light,16,12,2.3)
   }else if(d.id==='cloudkid'){
    for(const s of [-1,1]){
     dot(light,s*8,-14,3,8,s*.41);
     dot(ink,s*14,-5,8,4,-s*.45)
    }
    dot(ink,0,0,14,14);dot('#e8ad83',0,7,9,6);
    for(const s of [-1,1]){
     dot('#331f28',s*6,-2,2.4,3);dot('#331f28',s*3,6,1.29)
    }
    dot(light,0,16,4,4);dot('#fff',18,14,4);dot('#fff',22,15,3)
   }else if(d.id==='peak'){
    dot(light,11,-10,10);
    for(const [x,y] of [[-7,-16],[9,-8]]){
     g.fillStyle=ink;g.beginPath();g.moveTo(x-17,16);g.lineTo(x,y);g.lineTo(x+16,16);g.fill();
     g.fillStyle='#fffbe7';g.beginPath();g.moveTo(x-5,y+9);g.lineTo(x,y);g.lineTo(x+5,y+9);g.lineTo(x,y+7);g.fill()
    }
   }else if(d.id==='hearts'){
    g.fillStyle=ink;g.beginPath();g.moveTo(0,17);g.bezierCurveTo(-45,-12,-9,-28,0,-11);g.bezierCurveTo(9,-28,45,-12,0,17);g.fill();
    dot(light,-10,-9,4,2,-.6);dot(light,17,16,3)
   }else if(d.id==='float'){
    rect(light,-1.5,-21,3,12);dot(ink,0,-1,11,14);
    g.fillStyle=light;g.beginPath();g.arc(0,-3,11,pi,tau);g.fill();
    rect(ink,-18,14,20,3);rect(ink,1,19,18,2);dot(ink,16,-11,2)
   }else if(d.id==='bearhug'){
    for(const s of [-1,1]){dot(ink,s*13,-11,7);dot(light,s*13,-11,4)}
    dot(ink,0,1,16,16);dot(light,0,7,10,8);
    for(const s of [-1,1])dot('#321e2b',s*7,-3,2,2.7);
    dot('#321e2b',0,5,4.5,3.5);rect('#321e2b',-1,7,2,5)
   }else if(d.id==='owlet'){
    g.fillStyle=ink;g.beginPath();g.moveTo(-17,-19);g.lineTo(0,-8);g.lineTo(17,-19);g.lineTo(15,3);g.lineTo(0,16);g.lineTo(-15,3);g.fill();
    dot(ink,0,5,16,15);
    for(const s of [-1,1]){
     dot(light,s*8,0,8);dot('#321e2b',s*7,-1,4);dot('#fff',s*7-1,-2,1.5)
    }
    dot(light,0,6,3,4);dot(light,0,-18,3)
   }else if(d.id==='marlin'){
    g.fillStyle=light;g.beginPath();g.moveTo(-22,-11);g.lineTo(-10,0);g.lineTo(-22,11);g.fill();
    dot(ink,1,0,16,9);dot(light,1,4,12,4);dot(ink,17,-2,10,1.6,-.12);dot(base,10,-3,2.2);
    dot(light,17,-14,2);dot(light,21,-19,2.7)
   }else if(d.id==='daisy'||d.id==='sunflower'){
    const petals=d.id==='daisy'?7:13;
    for(let k=0;k<petals;k++){
     const a=k*tau/petals;dot(ink,Math.cos(a)*12,Math.sin(a)*12,petals===7?10:13,petals===7?5.4:4,a)
    }
    dot('#c97923',0,1,petals===7?8:12);dot(light,0,-1,petals===7?7:11);
    if(petals>7)for(let k=0;k<6;k++)dot('#ec9b46',Math.cos(k)*6,Math.sin(k)*6,1.5)
   }else if(d.id==='bunny'){
    for(const s of [-1,1]){
     dot(ink,s*7,-10,5.5,15,s*.17);dot(light,s*7,-12,2.8,10,s*.17)
    }
    dot(ink,0,6,16,14);
    for(const s of [-1,1]){dot('#49293c',s*7,4,2.1,2.8);dot(light,s*10,10,3,2)}
    dot(light,0,9,2.7,2);dot('#9acb61',20,-14,4);dot('#9acb61',17,-18,4);dot('#9acb61',16,-12,4)
   }else if(d.id==='melon'){
    for(const [r,c] of [[22,light],[18,'#f7ffd3'],[15,ink]]){
     g.fillStyle=c;g.beginPath();g.arc(0,-6,r,0,pi);g.fill()
    }
    for(const i of [-1,0,1])dot('#453438',i*8,i===0?4:1,1.4,2.6,-i*.46);
    dot(light,-4,-14,9,3,.45);dot(light,6,-16,9,3,-.49)
   }else if(d.id==='fox'){
    for(const s of [-1,1]){dot(ink,s*13,-10,7,13,s*.42);dot(light,s*13,-11,3,7,s*.42)}
    dot(ink,0,1,18,16);
    for(const s of [-1,1]){
     dot(light,s*10,10,13,8,-s*.49);dot('#432035',s*7,3,2.2,3)
    }
    dot('#432035',0,15,4,3)
   }else if(d.id==='snow'){
    const ice=g.getTransform().b<0?ink:light;
    for(let j=0;j<6;j++){
     g.rotate(pi/3);rect(ice,-1.5,0,3,22);
     for(const s of [-1,1])dot(ice,s*3.5,13,1.7,6,-s*.78)
    }
    dot(ink,0,0,5)
   }else if(d.id==='berry'){
    dot(ink,0,1,15,17);dot(ink,0,12,10,11);
    for(const s of [-1,1]){dot(light,s*8,-14,12,5,-s*.46);dot(base,s*7,1,1.7,2.5)}
    dot(light,0,-17,4,8);dot(base,0,-5,1.7,2.5);dot(base,0,10,1.7,2.5)
   }else if(d.id==='frog'){
    dot(ink,0,5,20,14);
    for(const s of [-1,1]){
     dot(ink,s*11,-7,9);dot(light,s*11,-7,6);dot('#182944',s*11,-7,3);
     dot('#ffab74',s*14,5,3,2)
    }
    g.strokeStyle=base;g.lineWidth=2;g.beginPath();g.arc(0,3,7,.27,2.88);g.stroke()
   }else if(d.id==='hummer'){
    dot(ink,-7,5,8,17,.84);dot(ink,6,-4,7);
    dot(light,4,1,6,5);dot('#ffe991',8,-6,1.6);
    dot(ink,17,-6,11,1.24,-.19);dot('#33ae89',-10,-9,6,17,-.68);
    dot(light,-16,14,4,11,.99);dot(ink,-16,-1,4,12,-1.14)
   }else if(d.id==='orca'){
    dot(ink,4,1,20,10,-.25);dot(ink,-3,-7,4,11,-.33);
    dot(light,11,-2,5,2.2,-.31);dot(light,1,7,10,2.7,-.32);
    for(const s of [-1,1])dot(ink,-18,s*6+4,8,3,-s*.81);
    dot(light,18,-17,2);dot(light,13,-21,2.6)
   }else if(d.id==='paw'){
    dot(ink,0,9,15,11);dot(ink,0,4,10,10);
    for(let i=0;i<4;i++)dot(ink,(i-1.5)*11,-16+Math.abs(i-1.5)*5,5,7,(i-1.5)*.28);
    dot(light,18,17,3)
   }else if(d.id==='boat'){
    rect(ink,-1,-22,3,35);
    g.fillStyle=ink;g.beginPath();g.moveTo(-4,-20);g.lineTo(-19,5);g.lineTo(-4,5);g.fill();
    g.fillStyle=light;g.beginPath();g.moveTo(4,-14);g.lineTo(18,5);g.lineTo(4,5);g.fill();
    g.beginPath();g.moveTo(-22,9);g.lineTo(22,9);g.lineTo(13,19);g.lineTo(-13,19);g.fill();
    rect(ink,-18,21,36,2)
   }else if(d.id==='sprig'){
    rect(light,-2,-12,4,34);
    for(const s of [-1,1])dot(ink,10*s,-9+s*6,13,7,-s*.59);
    dot(light,0,16,8,5)
   }else if(d.id==='pie'){
    for(let i=0;i<12;i++)dot(ink,17*Math.cos(i*pi/6),17*Math.sin(i*pi/6),6);
    dot(light,0,0,18);dot('#ad3248',0,0,15);
    for(let i=-1;i<=1;i++){rect(light,-13,i*8-2,26,4);rect(light,i*8-2,-13,4,26)}
   }else if(d.id==='gear'){
    for(let i=0;i<8;i++){g.rotate(pi/4);rect(ink,-5,12,10,11)}
    dot(ink,0,0,18);dot(light,0,0,12);dot(base,0,0,8)
   }else if(d.id==='trout'){
    if(g.getTransform().b>0)g.scale(-1,1);
    for(const s of [-1,1]){dot(light,-19,s*5,10,5,-s*.72);dot(light,1,s*9,8,6,s*.64)}
    dot(ink,4,0,18,11);dot(base,13,-2,3);dot('#fff',14,-3,1.1);dot('#fff',24,-12,3)
   }else if(d.id==='pine'){
    rect('#72462f',-3,7,6,17);
    for(let i=0;i<3;i++){
     const r=22-i*4,y=15-i*11;
     g.fillStyle=i%2?light:ink;g.beginPath();g.moveTo(-r,y);g.lineTo(0,y-23);g.lineTo(r,y);g.fill()
    }
   }else if(d.id==='rain'){
    g.fillStyle=ink;g.beginPath();g.moveTo(0,-24);g.bezierCurveTo(-6,-9,-15,-5,-15,6);
    g.arc(0,6,15,pi,0,true);g.bezierCurveTo(15,-5,6,-9,0,-24);g.fill();
    dot(light,-7,5,3,7,.23);dot(light,17,-16,3)
   }else if(d.id==='shell'){
    for(let i=-3;i<=3;i++){
     g.save();g.translate(0,15);g.rotate(i*.31);dot(i%2?ink:light,0,-18,6,20);g.restore()
    }
    dot(ink,0,17,9,5);dot(light,0,13,6)
   }else if(d.id==='lantern'){
    rect(light,-2,-26,4,52);dot(ink,0,0,19,21);
    dot(light,0,0,11,19);dot(ink,0,0,7,18);
    for(const s of [-1,1])rect(light,-11,s*19-2,22,5)
   }else if(d.id==='cherry'){
    g.strokeStyle=light;g.lineWidth=3;g.beginPath();g.moveTo(-11,8);g.quadraticCurveTo(0,-8,0,-17);
    g.quadraticCurveTo(0,-6,10,9);g.stroke();
    dot(light,10,-15,12,5,.27);dot(light,-8,-15,9,4,-.46);
    for(const s of [-1,1]){dot(ink,s*11,11+s*2,10);dot('#ffd1b6',s*11-3,7+s*2,3)}
   }else if(d.id==='bee'){
    g.rotate(-.4);
    for(const s of [-1,1])dot(light,s*6,-9,6,11,s*.6);
    dot(ink,0,4,19,12);dot('#ffd24a',-5,4,4,11);dot('#ffd24a',5,4,3,10);
    dot(light,12,2,2.2)
   }else if(d.id==='tulip'){
    rect(light,-2,-3,4,28);
    for(const s of [-1,1])dot(light,8*s,14,5,12,s*.68);
    for(const j of [-1,0,1])dot(j===1?'#fa4870':ink,j*9,-9,8,j?14:16,j*.38);
    dot('#ff97a6',-8,-10,2,7,-.24)
   }else if(d.id==='jam'){
    rect(ink,-14,-7,28,20);dot(ink,0,13,14,7);
    rect('#fff5dd',-14,0,28,12);
    dot(ink,0,6,4);dot(light,2,2,3,2,-.48);
    rect(light,-16,-17,32,9);
    for(let j=-2;j<=2;j++)dot('#fff5dd',j*6,-8,3.7,3);
    rect('#fff5',-11,-15,4,4)
   }else if(d.id==='jack'){
    dot(light,3,-16,4,9,.35);dot(light,-5,-15,9,4,.29);
    for(const s of [-1,1])dot('#d55c18',s*9,3,11,14);
    dot(ink,0,3,14,17);
    for(const s of [-1,1])dot(base,s*6,1,2.6,3.2);
    dot(base,0,8,7,4);dot(ink,0,6,8,3)
   }else if(d.id==='bell'){
    dot(ink,0,1,13,15);rect(ink,-13,1,26,11);
    dot(ink,0,12,17,4);dot(ink,0,19,4);
    for(const s of [-1,1])dot(light,s*7,-13,9,5,s*-.51);
    dot('#fffbd9',-7,1,2,6,.11);dot('#ff7b64',0,-12,4)
   }else if(d.id==='bone'){
    g.rotate(-.49);
    rect(ink,-15,-5,30,10);
    for(const x of [-15,15])for(const y of [-5,5])dot(ink,x,y,6);
    dot(light,-3,-17,4,7,-.73);dot(light,3,-17,4,7,.73)
   }else if(d.id==='skimmer'){
    for(const s of [-1,1]){
     dot(ink,12*s,-10,13,5,-.55*s);
     dot('#b7ffff',11*s,1,12,4,.34*s);
     dot(light,22*s,19,1.8)
    }
    dot(light,0,4,2.5,17);dot(light,0,-12,5);
    for(const y of [3,9,14])rect(base,-3,y,6,1.5)
   }else if(d.id==='volley'){
    dot('#fff9e5',0,0,20);
    for(let k=0;k<3;k++){
     g.fillStyle=[ink,light,'#2363ba'][k];
     g.beginPath();g.moveTo(-5,-5);g.arc(0,0,20,k*tau/3,k*tau/3+1.03);g.fill()
    }
    dot('#fff9e5',-5,-5,4);dot('#fffc',-10,-8,3,5,.6);
    for(const s of [-1,1])dot('#fffe',23*s,-17,2.5)
   }else if(d.id==='stars'){
    g.fillStyle=ink;g.beginPath();
    for(let j=0;j<10;j++){const a=j*pi/5,r=j%2?9:22;g.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}
    g.closePath();g.fill();
    dot(light,21,-16,3);dot(light,-23,14,2);dot(light,16,19,2)
   }
  }
  rect(base,0,0,256,256);
  if(d.id==='aurora'){
   for(let j=0;j<4;j++)for(let i=0;i<256;i+=2){
    const y=14+j*64+16*Math.sin(i*pi/64+j);
    for(let k=0;k<12;k++){
     g.globalAlpha=(k+1)/12;rect(j%2?ink:light,i,y+k*2,2,2.2)
    }
    g.globalAlpha=1;if(i%40===0)dot('#fff9db',i,y+34,1.66)
   }
  }else if(d.id==='quilt'){
   const panels=[base,ink,light,'#fff6d5','#902e4b','#8bbb83'];
   for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    g.save();g.translate(i*48+24,j*48+24);g.rotate((i+2*j)*pi/2);
    rect(panels[(i+j*3)%6],-24,-24,48,48);
    g.fillStyle=panels[(i*3+j+1)%6];g.beginPath();g.moveTo(-24,-24);g.lineTo(-24,24);g.lineTo(24,24);g.fill();
    g.strokeStyle='#fff7dbba';g.lineWidth=1.5;g.setLineDash([4,3]);g.strokeRect(-20,-20,40,40);g.restore()
   }
  }else if(d.id==='picnic'||d.id==='sailor'){
   for(let i=0;i<256;i+=64){
    if(d.id==='picnic'){
     g.globalAlpha=.62;rect(ink,i,0,32,256);rect(ink,0,i,256,32);
     g.globalAlpha=.73;rect(light,i+12,0,5,256);rect(light,0,i+12,256,5)
    }else{rect(ink,0,i,256,22);rect(light,0,i+30,256,5)}
   }
   g.globalAlpha=1
  }else{
   for(let i=-1;i<=4;i++)for(let j=-1;j<=4;j++){
    g.save();g.translate(32+64*i+(j%2)*32,32+j*64);
    g.rotate(((i+j)&1)?.18:-.14);motif();g.restore()
   }
  }
  for(let i=0;i<256;i+=4){rect('#fff1',i,0,1,256);rect('#180d1b12',0,i,256,1)}
  // A neutral corner shades the buttons, leather and other unprinted vertices.
  rect('#fff',0,0,18,18);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const m=new T.MeshLambertMaterial({map:tex,vertexColors:true});
  m.customProgramCacheKey=()=> 'printedCloth';m.onBeforeCompile=figurePaint.onBeforeCompile;
  m.userData.printed=true;cloth.set(d.id,m);return m
 }
 function piece(o,section,dye){
  o.userData.fabric={section,dye};return o
 }
 // bake() preserves traversal order. Add one UV buffer to the merged part, so
 // printing a garment never adds draw calls or changes a joint's origin.
 function sew(p,id){
  const d=design(id);
  if(!d?.col)return bake(p,false,figurePaint);
  let n=0;const parts=[];
  p.traverse(o=>{
   if(!o.isMesh)return;
   const start=n;n+=o.geometry.attributes.position.count;
   if(o.userData.fabric)parts.push({start,end:n,...o.userData.fabric})
  });
  if(!parts.length)return bake(p,false,figurePaint);
  bake(p,false,material(d));
  const geom=p.children[0].geometry,{position:v,color:c}=geom.attributes;
  const uv=new T.BufferAttribute(new Float32Array(n*2),2);
  for(let i=0;i<n;i++)uv.setXY(i,.032,.968);
  for(const {start,end,section,dye} of parts){
   const base=new T.Color(dye),max=Math.max(base.r,base.g,base.b,.005);
   for(let i=start;i<end;i++){
    let x=v.getX(i),y=v.getY(i);
    if(section==='pack'){x*=-1.6;y=(y-.352)*1.72+.22}
    else if(section==='sleeve'){x+=v.getZ(i)*.54;y+=.326}
    else if(section==='bib'){x*=1.4;y=(y-.26)*1.42+.22}
    else if(section==='dress'){x*=.88;y=(y-.18)*.902+.22}
    uv.setXY(i,clamp(.5+x*1.08,.09,.91),clamp(.5+y-.22,.09,.91));
    const shade=clamp(Math.max(c.getX(i),c.getY(i),c.getZ(i))/max,.37,1.29);
    c.setXYZ(i,shade,shade,shade)
   }
  }
  geom.setAttribute('uv',uv);return p
 }
 function swatch(row,d){
  const c=wardrobeElement(row,'fabricSample','','canvas');c.width=c.height=92;c.setAttribute('aria-hidden','true');
  const g=c.getContext('2d');
  if(d.col)g.drawImage(material(d).map.image,80,80,96,96,0,0,92,92);
  else{g.fillStyle='#'+clothColors[farm.look.shirt].toString(16).padStart(6,'0');g.fillRect(0,0,92,92)}
  return c
 }
 function heading(title){
  dialog(title,'hat','wardrobe fabricBook')
 }
 const reels=new Map();
 let windowCloth;
 // A draped sample in the existing shop window. No extra destination or pin.
 function display(house,trim){
  const x=1.812,y=1.812,z=2.934,w=1.337,h=1.14;
  const points=[],faces=[],uv=[],shade=[];
  for(let j=0;j<=4;j++)for(let i=0;i<=24;i++){
   const u=i/24,v=j/4,wave=Math.sin(6*pi*u+.46*v);
   points.push((u-.5)*w,(.5-v)*h+wave*.028*v,.053*wave+.09*v*v);
   uv.push(.096+u*.808,.881-v*.761);
   const tone=.91+.124*wave;shade.push(tone,tone,tone);
   const k=j*25+i;
   if(i&&j)faces.push(k-26,k-1,k,k-26,k,k-25)
  }
  const cloth=geometry(points,faces,shade);
  cloth.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const roll=shape(house,cloth,material(special()),x,y,z);
  for(const s of [-1,1]){
   const height=y+s*h*.5;
   rod(trim,timber,[x-.768,height,z+.047],[x+.768,height,z+.047],.047,8);
   for(const end of [-1,1])oval(trim,0xfabb47,x+end*.778,height,z+.047,.141,.141,.141,7)
  }
  windowCloth={model:house,x:house.position.x-z,z:house.position.z+x,h:y,day:farm.day,roll}
 }
 function refreshWindow(){
  if(windowCloth&&windowCloth.day!==farm.day){
   windowCloth.day=farm.day;windowCloth.roll.material=material(special())
  }
 }
 function counter(){
  const d=special();
  option('hat','Hazel’s cloth counter',d.name+' · '+(owned(d)?'Yours':price(d)+' coins this season'),()=>open(1))
 }
 function build(){
  art.spool='<path fill="#a85632" d="M10 5h12v22H10z"/><path fill="#f9bf63" d="M5 3h22v5H5zM5 24h22v5H5z"/><path fill="#e44757" d="M7 8h18v16H7z"/><path stroke="#ffbc86" stroke-width="2" d="m9 18 14-5m-14 9 14-5"/><path stroke="#673724" d="m20 21 9-18"/>';
  for(const d of designs.filter(d=>d.hide&&!owned(d))){
   const [x,z]=d.hide,s=spot('spool',x,z,1.6,.87);
   const p=group(world,x,ground(x,z)+.032,z),g=group(p);
   const core=Number('0x'+d.col[0].slice(1)),edge=Number('0x'+d.col[1].slice(1));
   tube(g,core,0,.386,0,.244,.244,.573,18);
   for(let i=0;i<6;i++){
    const hoop=ring(g,i%3?core:edge,0,.172+i*.081,0,.24,.033);
    hoop.rotation.x=pi*.5+.08*Math.sin(i)
   }
   for(const y of [.069,.689]){
    tube(g,0x995132,0,y,0,.327,.319,.095,18);
    tube(g,0xffcc79,0,y+.03,0,.324,.33,.063,18)
   }
   tube(g,0x613320,0,.757,0,.092,.082,.018);
   rod(g,0xffedbe,[-.096,.64,0],[.186,1.07,.022],.028);
   oval(g,edge,.197,1.066,.018,.153);
   const star=group(g,-.203,.92,.07);
   for(const s of [-1,1])gem(star,0xffdf5d,0,0,0,s>0?.31:.108,s>0?.098:.366,s>0?.31:.108);
   bake(g,false,figurePaint);contact(p,0,0,1.18,1.18,.006);
   p.visible=dist(pos,s)<22;s.model=p;s.design=d;s.placeName='Lost spool · '+d.place;
   reels.set(d.id,s)
  }
 }
 function tapWindow(x,y){
  const cloth=windowCloth;
  if(cloth&&cloth.model.visible&&camera.position.x<cloth.x&&dist(pos,cloth)<11&&!pinObscured(cloth)){
   const a=project(cloth.x,cloth.h,cloth.z),b=project(cloth.x,cloth.h+.62,cloth.z);
   const radius=Math.max(25,Math.abs(a.y-b.y));
   if(a.visible&&Math.abs(x-a.x)<radius*1.09&&Math.abs(y-a.y)<radius){
    preview(special(),1);return true
   }
  }
  return false
 }
 function tap(x,y){
  for(const s of reels.values()){
   if(s.away||!s.model.visible||dist(pos,s)>11)continue;
   const p=project(s.x,s.h*.62,s.z);
   if(p.visible&&Math.hypot(p.x-x,p.y-y)<Math.max(25,innerHeight*.54/zoom)&&!pinObscured(s)){
    travel(s,true);return true
   }
  }
  return false
 }
 function walkTo(d){
  const s=reels.get(d.id);
  if(!s||s.away||owned(d))return open(2);
  if(voyage)endVoyage();
  closePanel();if(room)leaveRoom();
  travel(s,true)
 }
 function riddle(s,msg=''){
  const d=s.design;
  if(owned(d)||s.away)return open(2);
  if(room||!nearby(s))return walkTo(d);
  heading('Lost spool');
  wardrobeElement(content,'fabricSpot',d.place,'strong');note(d.riddle);
  if(msg)wardrobeElement(content,'fittingStatus',msg).setAttribute('role','status');
  d.answers.forEach((a,i)=>{
   if(i!==d.answer){
    const b=option('spool',a,'',()=>{if(b.isConnected)riddle(s,'Try again! A clue is hiding in the words.')});
    return
   }
   estate.pay('spool',a,0,'',()=>{
    learn(d);return 'You solved it! '+d.name+' is yours.'
   },message=>{
    if(!owned(d))return riddle(s,message);
    s.away=true;s.model.visible=false;if(s.pin)s.pin.hidden=true;
    if(active===s)active=null;
    celebrate(s,1.24,'hat');dirty=true;preview(d,2,message)
   })
  });
  option('exit','Pattern book','Come back any time',()=>open(2))
 }
 function trails(back){
  const hides=designs.filter(d=>d.hide);
  note(hides.filter(owned).length+' of '+hides.length+' found. Look for giant spools and solve their riddles. You can try as often as you like.');
  for(const d of hides){
   if(owned(d)){
    const row=option('hat',d.name+' ✓',d.place+' · Found day '+farm.patternBook[d.id],()=>preview(d,2,'',undefined,back));
    row.dataset.print=d.id;
    const sample=swatch(row,d);row.replaceChild(sample,row.firstChild)
   }else option('spool','Walk to '+d.place,d.clue,()=>walkTo(d))
  }
  option('hat','My farmer','',back)
 }
 function shelfFor(tab){
  if(tab===2)return designs.filter(d=>d.hide&&owned(d));
  if(tab>2)return [];
  const shelf=designs.filter(d=>tab?d.price:owned(d));
  if(tab)shelf.unshift(...shelf.splice(shelf.indexOf(special()),1));
  return shelf
 }
 function open(tab=0,back=dressPanel,focus=''){
  heading('Pattern book');
  simpleUI.returnTo(back);
  if(focus)requestAnimationFrame(()=>{
   if(!stats.isConnected)return;
   const b=Array.from(content.querySelectorAll('[data-print]')).find(button=>button.dataset.print===focus);
   if(b){b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'})}
  });
  const count=designs.filter(d=>d.col&&owned(d)).length;
  const stats=wardrobeElement(content,'fabricStats');
  wardrobeElement(stats,'',count+' / '+(designs.length-1)+' prints','strong');
  wardrobeElement(stats,'',farm.coins+' coins','strong');
  const tabs=wardrobeElement(content,'wearTabs');
  if(chapter()<8){tab=0;tabs.remove();adventures.link()}
  else ['My prints','Shop','Find','Quests'].forEach((name,n)=>{
   const b=wardrobeElement(tabs,'',name,'button');b.setAttribute('aria-pressed',n===tab);
   b.onclick=()=>{open(n,back);content.querySelector('.wearTabs [aria-pressed=true]')?.focus({preventScroll:true})}
  });
  if(tab===2)return trails(back);
  if(tab===3)return stitchClub.list(back);
  note(tab?'Hazel’s cloth counter · Try any print for free. The window print costs 8 coins this season, usually 16.':'Pick a print to try it on. Choose Plain cloth to show your own colours again.');
  const list=wardrobeElement(content,'fabricShelf');
  for(const d of shelfFor(tab)){
   const b=wardrobeElement(list,'fabricTile','','button');swatch(b,d);
   if(tab&&d===special())b.classList.add('seasonPrint');
   const tag=wardrobeElement(b,'');wardrobeElement(tag,'',d.name,'strong');
   const wearing=d.id===equipped();
   const deal=tab&&d===special()?seasons[d.season]+' · ':'';
   wardrobeElement(tag,'',deal+(wearing?'Wearing':owned(d)?'Try on':price(d)+' coins'),'small');
   b.dataset.print=d.id;
   b.setAttribute('aria-pressed',wearing);b.onclick=()=>preview(d,tab,'',undefined,back)
  }
  option('hat','My farmer','Change clothes and colours',back)
 }
 function preview(d,tab,msg='',view={turn:0,close:false},back=dressPanel,returnPage){
  heading('Try it on');
  const shelf=shelfFor(tab),i=shelf.indexOf(d),list=()=>open(tab,back,d.id);
  simpleUI.returnTo(returnPage||list);
  const sample={...farm.look,print:d.id};
  fittingMirror(view,sample);
  if(i>=0&&shelf.length>1){
   const controls=wardrobeElement(content,'fabricBrowse');
   function arrow(step,word){
    const b=wardrobeElement(controls,'',word,'button');
    b.onclick=()=>{
     if(!b.isConnected)return;
     const next=shelf[(i+step+shelf.length)%shelf.length];
     preview(next,tab,'',view,back,returnPage);
     const nav=content.querySelector('.fabricBrowse');
     (step>0?nav?.lastElementChild:nav?.firstElementChild)?.focus({preventScroll:true})
    }
   }
   arrow(-1,'‹ Prev');wardrobeElement(controls,'',(i+1)+' / '+shelf.length,'strong');arrow(1,'Next ›')
  }
  const label=wardrobeElement(content,'fabricLabel');swatch(label,d);
  label.setAttribute('role','status');
  const tag=wardrobeElement(label,'');wardrobeElement(tag,'',d.name,'strong');wardrobeElement(tag,'',d.note,'small');
  if(msg)wardrobeElement(content,'fittingStatus',msg).setAttribute('role','status');
  if(owned(d)){
   const wearing=d.id===equipped();
   const b=option('hat',wearing?'Wearing now':d.id==='plain'?'Remove print':'Wear this print','',()=>{
    if(!b.isConnected||!owned(d))return;
    const old=farm.look.print;
    if(d.id==='plain')delete farm.look.print;else farm.look.print=d.id;
    saveFarm();
    if(!canSave){
     if(old==null)delete farm.look.print;else farm.look.print=old;
     return preview(d,tab,'No change made. Free device storage to save.',view,back,returnPage)
    }
    changeLook();dirty=true;dressPanel(view.turn,d.id==='plain'?'Plain cloth':d.name+' is on!',0,view.close)
   },wearing)
  }else if(d.price){
   const deal=d.season==null?'':d===special()?'Half price this season! ':'Wait for '+seasons[d.season]+' to pay 8 coins. ';
   estate.pay('coin','Buy print',price(d),deal+'You have '+farm.coins+' coins. Keep it forever.',()=>{
    learn(d);
    return 'Yours! '+farm.coins+' coins left.'
   },msg=>preview(d,tab,msg,view,back,returnPage))
  }
  if(owned(d))postcards.match(d);
  option('exit','Pattern book','',list)
 }
 function link(view,back){
  const b=wardrobeElement(view.controls,'lookTurn fabricLink','Patterns','button');b.onclick=()=>open(0,back)
 }
 return {link,open,piece,sew,build,riddle,tap,tapWindow,learn,owned,preview,swatch,design,walkTo,display,refreshWindow,counter,
  clothMap:d=>material(d).map,
  finds:()=>designs.filter(d=>d.hide&&owned(d)).length}
})();
