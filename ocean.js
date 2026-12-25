'use strict';
// Ocean habitats use indices 3–8 so a saved line always knows which water it came from.
const oceanFish={
 clown:{name:'Clownfish',spot:3,min:8,range:9,value:10},
 tang:{name:'Blue tang',spot:3,min:17,range:18,value:14},
 parrot:{name:'Parrotfish',spot:3,min:32,range:48,value:32,rare:true},
 sunRay:{name:'Sunrise manta',spot:3,min:320,range:340,value:78,legend:true,hours:[7,10],where:'7–10 AM · Green cast'},
 snapper:{name:'Red snapper',spot:4,min:24,range:63,value:16},
 mackerel:{name:'Mackerel',spot:4,min:19,range:41,value:13},
 sword:{name:'Swordfish',spot:4,min:110,range:248,value:39,rare:true},
 sail:{name:'Royal sailfish',spot:4,min:189,range:180,value:94,legend:true,hours:[16,19],where:'4–7 PM · Green cast'},
 tuna:{name:'Bluefin tuna',spot:5,min:61,range:179,value:19},
 mahi:{name:'Mahi-mahi',spot:5,min:60,range:76,value:21},
 hammer:{name:'Hammerhead',spot:5,min:129,range:308,value:47,rare:true},
 rockfish:{name:'Rockfish',spot:6,min:28,range:45,value:26},
 lingcod:{name:'Lingcod',spot:6,min:55,range:88,value:30},
 wolfEel:{name:'Wolf eel',spot:6,min:109,range:121,value:58,rare:true},
 wahoo:{name:'Wahoo',spot:7,min:84,range:144,value:31},
 albacore:{name:'Albacore',spot:7,min:51,range:83,value:28},
 marlin:{name:'Blue marlin',spot:7,min:180,range:262,value:74,rare:true},
 lanternfish:{name:'Lanternfish',spot:8,min:8,range:19,value:33},
 anglerfish:{name:'Anglerfish',spot:8,min:25,range:78,value:39},
 oarfish:{name:'Oarfish',spot:8,min:290,range:501,value:86,rare:true},
 starlight:{name:'Starlight squid',spot:8,min:154,range:204,value:126,legend:true,hours:[18,22],where:'6–10 PM · Green cast'},
 meg:{name:'Megalodon',spot:5,min:1300,range:500,value:247,legend:true,hours:[19,22],where:'7–10 PM · Star rod · 3 ocean species · Green cast'}
};
const seaCount=()=>Object.values(oceanFish).filter(f=>farm.catches[f.name]).length;
for(const [id,f] of Object.entries(oceanFish)){
 f.ocean=true;f.where??=f.spot>=6?'Boat · Any time':'Any time';
 f.pace=id==='meg'?8:f.spot>=6?(f.legend?10:f.rare?13:16):f.legend?12:f.rare?15:19;
 f.cycle=id==='meg'?1.88:f.legend?2.46:f.rare?2.8:3.45;
}
function seaPick(spot,good,legend){
 if(legend&&good)return legend;
 const rare=Math.random()<(good?.23:.1);
 const pool=Object.keys(oceanFish).filter(id=>{
  const f=oceanFish[id];return f.spot===spot&&!f.legend&&!!f.rare===rare
 });
 return pool[Math.floor(Math.random()*pool.length)]
}
function oceanView(w,h,spot){
 const r=brushSeed(9437+spot);
 let panorama=`<defs>
 <linearGradient id="seaSky" x2="0" y2="1"><stop stop-color="#509ee8"/><stop offset="1" stop-color="#ffedb5"/></linearGradient>
 <linearGradient id="tide" x2="0" y2="1"><stop stop-color="#2e8db7"/><stop offset=".35" stop-color="#21b3bb"/><stop offset="1" stop-color="#0a3d6e"/></linearGradient>
 </defs><rect fill="url(#seaSky)" width="100%" height="29%"/><rect y="28%" width="100%" height="75%" fill="url(#tide)"/>`;
 for(let i=0;i<9;i++){
  const x=r()*w,y=(.09+r()*.114)*h;
  for(let j=0;j<5;j++)panorama+='<ellipse cx="'+(x+26*j)+'" cy="'+(y-8*(2-Math.abs(j-2)))+'" rx="39" ry="14" fill="#fffefa" opacity=".51"/>'
 }
 for(let i=0;i<280;i++){
  const t=r(),x=r()*w,y=(.282+t*.72)*h;
  panorama+='<path stroke="'+(i%3?'#8de5ef':'#fff7ba')+'" stroke-width="'+(1+t*2)+'" stroke-linecap="round" fill="none" opacity="'+(.074+r()*.39)+'" d="M'+x+' '+y+'q12 3 '+(5+r()*w*.08)+' 0"/>'
 }
 if(spot>=6){
  const buoy=banks[spot-6];
  return panorama.replace('#21b3bb',['#117c84','#1b77b9','#4151a6'][spot-6])+`<g transform="translate(${w*.27},${h*.282}) scale(${Math.min(w*.002,h*.0013)})">
  <path fill="#386c73" d="M-170 0Q-84-36-35-15L17-41 74-14Q103-23 138 0Z"/>
  <path fill="#fff4ac" d="M-154 0Q-42-17 98-5L141 1Z"/>
  <path d="M-32-6Q-48-46-38-74M-69-5Q-62-40-81-54" fill="none" stroke="#624b41" stroke-width="8"/>
  <path fill="#409658" d="M-39-74Q-66-109-87-70L-50-71Q-70-62-65-38L-39-67-20-43Q-16-57-33-70L3-62Q-1-81-32-79L-16-96Q-37-95-39-74M-81-54L-117-40Q-107-65-85-60L-89-74Q-75-72-75-58L-50-62-65-47Z"/></g>
  <g transform="translate(${w*.82},${h*.34}) scale(${Math.min(w*.0012,h*.001)})">
  <ellipse cy="3" rx="41" ry="6" fill="#fff9cc" opacity=".6"/><path d="M0 0V-83" stroke="#24496a" stroke-width="5"/>
  <path d="M-24 0L-11-42H11L24 0ZM0-78V-55L34-68Z" fill="${buoy.tint}" stroke="#173856" stroke-width="3"/><path d="M-16-21H16" stroke="#fffbe1" stroke-width="6"/><circle cy="-85" r="7" fill="#ffeb6c"/></g>`
 }
 return panorama+`<g transform="translate(${w*.12},${h*.286}) scale(${Math.min(w*.00155,h*.00132)})">
 <path fill="#468e83" d="M-130 0Q-72-112-12-45Q19-72 49-26L95 0Z"/>
 <path fill="#fdf4df" d="M3-12 16-105H38L48-12Z"/><path fill="#dc5044" d="M10-48h34l-3-23H13ZM5-22h42v14H5Z"/>
 <path fill="#354569" d="M7-107H47V-97H7ZM10-127 27-142 45-127V-106H10Z"/><path fill="#ffec81" d="M15-125h24v15H15Z"/>
 <path fill="#437360" d="M-127 0Q-48-28-16-10Q41-29 106 0Z"/></g>
 <g transform="translate(${w*.81},${h*.329}) scale(${Math.min(w*.00147,h*.00124)})">
 <path fill="#a84e38" d="M-41-12H45L31 0H-26Z"/><path stroke="#744235" stroke-width="3" d="M0-10V-93"/><path fill="ivory" d="M-4-89V-19H-33Z"/><path fill="#ffb944" d="M4-80 39-19H4Z"/></g>
 <g stroke="#35607a" stroke-width="3" fill="none" transform="translate(${w*.66},${h*.17})"><path d="M0 0q7-6 13 0 6-8 13-4M38 9q6-5 10 0 6-5 10-3"/></g>`
}
