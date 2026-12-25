'use strict';
// Ocean habitats use indices 3–5 so a saved line always knows which water it came from.
const oceanFish={
 clown:{name:'Clownfish',spot:3,min:8,range:9,value:10,hue:'#ff7227',fin:'#ef4d19',shape:'stripes'},
 tang:{name:'Blue tang',spot:3,min:17,range:18,value:14,hue:'#328fde',fin:'#ffc326',shape:'tang'},
 parrot:{name:'Parrotfish',spot:3,min:32,range:48,value:32,hue:'#37d6ae',fin:'#f8698f',rare:true,shape:'scales'},
 sunRay:{name:'Sunrise manta',spot:3,min:320,range:340,value:78,hue:'#fa9752',fin:'#f05e32',shape:'ray',legend:true,hours:[7,10],where:'7–10 AM · Green cast'},
 snapper:{name:'Red snapper',spot:4,min:24,range:63,value:16,hue:'#fb6d66',fin:'#b83658',shape:'scales'},
 mackerel:{name:'Mackerel',spot:4,min:19,range:41,value:13,hue:'#5dbaaf',fin:'#2e7b9d',shape:'mackerel'},
 sword:{name:'Swordfish',spot:4,min:110,range:248,value:39,hue:'#4567ad',fin:'#224876',shape:'sword',rare:true},
 sail:{name:'Royal sailfish',spot:4,min:189,range:180,value:94,hue:'#5745a6',fin:'#ffbd3f',shape:'sail',legend:true,hours:[16,19],where:'4–7 PM · Green cast'},
 tuna:{name:'Bluefin tuna',spot:5,min:61,range:179,value:19,hue:'#2667a9',fin:'#ffbe21',shape:'tuna'},
 mahi:{name:'Mahi-mahi',spot:5,min:60,range:76,value:21,hue:'#20b589',fin:'#dce53c',shape:'mackerel'},
 hammer:{name:'Hammerhead',spot:5,min:129,range:308,value:47,hue:'#6596a6',fin:'#47759c',shape:'hammer',rare:true},
 meg:{name:'Megalodon',spot:5,min:1300,range:500,value:247,hue:'#2d517e',fin:'#192e56',shape:'mega',legend:true,hours:[19,22],where:'7–10 PM · Star rod · 3 ocean species · Green cast'}
};
const seaCount=()=>Object.values(oceanFish).filter(f=>farm.catches[f.name]).length;
function oceanPortrait(f){
 const {hue,fin,shape}=f;
 const bill=['sword','sail'].includes(shape),shark=['mega','hammer'].includes(shape);
 const marks=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 let body;
 if(shape==='ray')body=`<path d="M40 57Q93 29 193 9L134 57Q177 87 187 116 98 97 40 70L17 78 30 62 18 44Z" fill="url(#scales)"/><path d="M104 55Q174 69 231 43Q177 75 107 70Z" fill="${fin}"/><path d="M40 66Q71 76 124 68L146 89Q83 80 40 66Z" fill="#ffeebb" stroke="none"/>`;
 else if(shark)body=`<path fill="url(#scales)" d="M11 65Q34 32 97 38L130 5 135 43Q153 44 185 57L222 18 216 65 232 98 185 75Q149 84 118 88L145 115 91 94Q28 94 11 65Z"/><path d="M13 67Q72 70 109 79L184 69Q104 104 40 86Z" fill="#f4f3e5" stroke="none"/>
 ${shape==='hammer'?'<path d="M10 47Q18 40 36 51L43 69 30 96 9 93Z" fill="#6995ac"/>':'<path d="M21 70Q48 79 71 64Q64 103 21 70Z" fill="#56213c"/><path stroke-width="1" d="M30 73 37 81 41 74 47 82 52 73 59 79 65 69Z" fill="white"/>'}
 <path d="M76 56l-2 13m9-14-2 13m9-13-2 14M97 72l37 28-15-27" fill="${fin}"/>`;
 else body=`<g transform="${bill?'translate(54 4) scale(.78 .91)':shape==='mackerel'?'translate(0 17) scale(1 .74)':''}">
 <path fill="${fin}" d="M60 35Q78 ${shape==='sail'?'-14':'2'} 149 18L181 57 183 80Q143 118 78 100L96 86Z"/>
 <path fill="${fin}" d="M152 59Q202 50 228 23L215 64 230 103Q199 83 156 78Z"/>
 <path fill="url(#scales)" d="M10 65Q52 -1 134 36Q176 53 191 64 137 103 82 101Q30 100 10 65Z"/>
 ${shape==='stripes'?'<path d="M52 35Q41 68 63 96L86 101Q61 61 78 26ZM117 32Q100 71 126 93L146 87Q123 61 141 40ZM165 52V79L180 73V60Z" fill="#fffceb"/>':
 shape==='tang'?'<path d="M52 39Q126 10 180 65L103 69Q77 93 63 59Q94 74 104 45Q78 36 52 39Z" fill="#213761"/>':
 shape==='mackerel'?marks(7,i=>'<path d="M'+(69+i*13)+' '+(33+i*i*.45)+'q13 11 0 21" fill="none" stroke="#226966"/>'):
 shape==='scales'?marks(6,i=>'<path d="M'+(69+i*14)+' 49q12 9 0 17t0 16" fill="none" stroke="#ffe59f" opacity=".68"/>'):
 '<path d="M57 47Q106 34 173 61" stroke="#98ecff" fill="none"/>'}
 <path d="M74 64Q99 58 117 70L93 85Z" fill="${fin}"/>
 <path d="M12 68Q32 84 44 72" stroke-width="3" fill="none"/>
 ${bill?'<path d="M22 60L-62 62 22 70" fill="#669bbb"/>':''}
 </g>`;
 const x=bill?87:shape==='hammer'?21:shape==='ray'?48:41;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120"><defs><linearGradient id="scales" x2="0" y2="1"><stop stop-color="${fin}"/><stop offset=".48" stop-color="${hue}"/><stop offset="1" stop-color="#fffbcc"/></linearGradient></defs><g stroke="#17344d" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}<circle cx="${x}" cy="55" r="9" fill="white"/><circle cx="${x-2}" cy="55" r="6" fill="#14253d" stroke="none"/><circle cx="${x-4}" cy="52" r="2" fill="white" stroke="none"/></g></svg>`)
}
for(const [id,f] of Object.entries(oceanFish)){
 f.ocean=true;f.where??='Any time';f.pace=id==='meg'?8:f.legend?12:f.rare?15:19;
 f.cycle=id==='meg'?1.88:f.legend?2.46:f.rare?2.8:3.45;
 valleyArt[id]=[240,120,oceanPortrait(f)]
}
function seaPick(spot,good,legend){
 if(legend&&good)return legend;
 const rare=Math.random()<(good?.23:.1);
 const pool=Object.keys(oceanFish).filter(id=>{
  const f=oceanFish[id];return f.spot===spot&&!f.legend&&!!f.rare===rare
 });
 return pool[Math.floor(Math.random()*pool.length)]
}
function oceanView(w,h){
 const r=brushSeed(9437);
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
 return panorama+`<g transform="translate(${w*.12},${h*.286}) scale(${Math.min(w*.00155,h*.00132)})">
 <path fill="#468e83" d="M-130 0Q-72-112-12-45Q19-72 49-26L95 0Z"/>
 <path fill="#fdf4df" d="M3-12 16-105H38L48-12Z"/><path fill="#dc5044" d="M10-48h34l-3-23H13ZM5-22h42v14H5Z"/>
 <path fill="#354569" d="M7-107H47V-97H7ZM10-127 27-142 45-127V-106H10Z"/><path fill="#ffec81" d="M15-125h24v15H15Z"/>
 <path fill="#437360" d="M-127 0Q-48-28-16-10Q41-29 106 0Z"/></g>
 <g transform="translate(${w*.81},${h*.329}) scale(${Math.min(w*.00147,h*.00124)})">
 <path fill="#a84e38" d="M-41-12H45L31 0H-26Z"/><path stroke="#744235" stroke-width="3" d="M0-10V-93"/><path fill="ivory" d="M-4-89V-19H-33Z"/><path fill="#ffb944" d="M4-80 39-19H4Z"/></g>
 <g stroke="#35607a" stroke-width="3" fill="none" transform="translate(${w*.66},${h*.17})"><path d="M0 0q7-6 13 0 6-8 13-4M38 9q6-5 10 0 6-5 10-3"/></g>`
}
