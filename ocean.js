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
 rockfish:{name:'Rockfish',spot:6,min:28,range:45,value:26,hue:'#fa6736',fin:'#9d3836',shape:'rock'},
 lingcod:{name:'Lingcod',spot:6,min:55,range:88,value:30,hue:'#98a653',fin:'#456341',shape:'spots'},
 wolfEel:{name:'Wolf eel',spot:6,min:109,range:121,value:58,hue:'#7e89a5',fin:'#55637e',shape:'eel',rare:true},
 wahoo:{name:'Wahoo',spot:7,min:84,range:144,value:31,hue:'#60b8d5',fin:'#2a5592',shape:'mackerel'},
 albacore:{name:'Albacore',spot:7,min:51,range:83,value:28,hue:'#4f869e',fin:'#254567',shape:'albacore'},
 marlin:{name:'Blue marlin',spot:7,min:180,range:262,value:74,hue:'#3896ee',fin:'#203f7e',shape:'sail',rare:true},
 lanternfish:{name:'Lanternfish',spot:8,min:8,range:19,value:33,hue:'#313d86',fin:'#17d4d5',shape:'lantern'},
 anglerfish:{name:'Anglerfish',spot:8,min:25,range:78,value:39,hue:'#8c508c',fin:'#4d2f66',shape:'angler'},
 oarfish:{name:'Oarfish',spot:8,min:290,range:501,value:86,hue:'#88c3eb',fin:'#ef4365',shape:'ribbon',rare:true},
 starlight:{name:'Starlight squid',spot:8,min:154,range:204,value:126,hue:'#8065ed',fin:'#27faea',shape:'squid',legend:true,hours:[18,22],where:'6–10 PM · Green cast'},
 meg:{name:'Megalodon',spot:5,min:1300,range:500,value:247,hue:'#2d517e',fin:'#192e56',shape:'mega',legend:true,hours:[19,22],where:'7–10 PM · Star rod · 3 ocean species · Green cast'}
};
const seaCount=()=>Object.values(oceanFish).filter(f=>farm.catches[f.name]).length;
function oceanPortrait(f){
 const {hue,fin,shape}=f;
 const bill=['sword','sail'].includes(shape),shark=['mega','hammer'].includes(shape);
 const marks=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 let body;
 if(shape==='squid')body=`<path d="M106 55Q125 14 172 10L220 35 193 62 220 92 157 103 107 74Z" fill="${fin}"/>
 <path d="M106 64Q126 15 211 60 143 109 106 75" fill="url(#scales)"/>
 <path d="M67 48Q31 48 19 25M59 59Q26 46 11 61M60 66Q17 79 31 96M75 75Q61 102 12 89" stroke="#7e65df" stroke-width="9" fill="none"/>
 <ellipse cx="90" cy="61" rx="38" ry="28" fill="url(#scales)"/><path d="M81 75q12 9 19-2" fill="none"/>
 <path fill="#fffbd7" stroke="none" d="M137 45l4 11 11 4-11 3-4 11-4-11-11-3 11-4ZM171 49l3 6 6 2-6 3-3 6-2-6-6-3 6-2Z"/>`;
 else if(shape==='eel'||shape==='ribbon')body=`<path d="M56 48Q90 8 156 45T227 32Q230 77 183 83T81 75Z" fill="${fin}"/>
 <path d="M14 68Q26 30 76 42T162 62 228 47Q224 104 132 81T67 89Q18 94 14 68Z" fill="url(#scales)"/>
 <path d="M19 73q16 7 31-1M68 58l-2 14" fill="none"/>
 ${shape==='ribbon'?'<path d="M56 44Q26 1 100 15L67 25 91 31 72 43Z" fill="#ee4861"/>':marks(6,i=>'<circle cx="'+(83+i*19)+'" cy="'+(60+10*Math.sin(i*.9))+'" r="4" fill="#536385" stroke="none"/>')}`;
 else if(shape==='angler')body=`<path d="M50 51Q87-16 136 27L171 54 216 38 209 63 222 91 165 77Q111 141 17 89L53 63Z" fill="url(#scales)"/>
 <path d="M19 87Q55 53 90 79L101 99Q39 107 19 87Z" fill="#422141"/>
 <path d="M33 81l12 7 3-13 10 11 6-13 12 14 4-10" fill="#fffce4" stroke-width="2"/>
 <path d="M112 31Q61-17 31 36" fill="none" stroke-width="6"/><circle cx="28" cy="38" r="13" fill="#ffeb67"/><circle cx="26" cy="34" r="5" fill="white" stroke="none"/>`;
 else if(shape==='ray')body=`<path d="M40 57Q93 29 193 9L134 57Q177 87 187 116 98 97 40 70L17 78 30 62 18 44Z" fill="url(#scales)"/><path d="M104 55Q174 69 231 43Q177 75 107 70Z" fill="${fin}"/><path d="M40 66Q71 76 124 68L146 89Q83 80 40 66Z" fill="#ffeebb" stroke="none"/>`;
 else if(shark)body=`<path fill="url(#scales)" d="M11 65Q34 32 97 38L130 5 135 43Q153 44 185 57L222 18 216 65 232 98 185 75Q149 84 118 88L145 115 91 94Q28 94 11 65Z"/><path d="M13 67Q72 70 109 79L184 69Q104 104 40 86Z" fill="#f4f3e5" stroke="none"/>
 ${shape==='hammer'?'<path d="M10 47Q18 40 36 51L43 69 30 96 9 93Z" fill="#6995ac"/>':'<path d="M21 70Q48 79 71 64Q64 103 21 70Z" fill="#56213c"/><path stroke-width="1" d="M30 73 37 81 41 74 47 82 52 73 59 79 65 69Z" fill="white"/>'}
 <path d="M76 56l-2 13m9-14-2 13m9-13-2 14M97 72l37 28-15-27" fill="${fin}"/>`;
 else body=`<g transform="${bill?'translate(54 4) scale(.78 .91)':shape==='mackerel'?'translate(0 17) scale(1 .74)':''}">
 <path fill="${fin}" d="M60 35Q78 ${shape==='sail'?'-14':'2'} 149 18L181 57 183 80Q143 118 78 100L96 86Z"/>
 <path fill="${fin}" d="M152 59Q202 50 228 23L215 64 230 103Q199 83 156 78Z"/>
 <path fill="url(#scales)" d="M10 65Q52 -1 134 36Q176 53 191 64 137 103 82 101Q30 100 10 65Z"/>
 ${shape==='rock'?'<path d="M58 32 55 14 77 23 86 5 98 22 119 9 123 29 150 19 145 39Z" fill="#ea683e"/><path d="M82 38l8 16m19-9 12 11m15-3 10 10" stroke="#ffd473" stroke-width="7"/>':
 shape==='spots'?marks(10,i=>'<circle cx="'+(63+i*10)+'" cy="'+(51+10*Math.cos(i*4))+'" r="4" stroke="none" fill="#4a6d47"/>'):
 shape==='albacore'?'<path d="M78 57L181 100 130 59Z" fill="#295379"/><path d="M55 46Q113 30 176 64" fill="none" stroke="white"/>':
 shape==='lantern'?marks(8,i=>'<circle cx="'+(54+i*14)+'" cy="'+(74+6*Math.sin(i*.62))+'" r="5" fill="#edff79" stroke="#79fff0" stroke-width="2"/>'):
 shape==='stripes'?'<path d="M52 35Q41 68 63 96L86 101Q61 61 78 26ZM117 32Q100 71 126 93L146 87Q123 61 141 40ZM165 52V79L180 73V60Z" fill="#fffceb"/>':
 shape==='tang'?'<path d="M52 39Q126 10 180 65L103 69Q77 93 63 59Q94 74 104 45Q78 36 52 39Z" fill="#213761"/>':
 shape==='mackerel'?marks(7,i=>'<path d="M'+(69+i*13)+' '+(33+i*i*.45)+'q13 11 0 21" fill="none" stroke="#226966"/>'):
 shape==='scales'?marks(6,i=>'<path d="M'+(69+i*14)+' 49q12 9 0 17t0 16" fill="none" stroke="#ffe59f" opacity=".68"/>'):
 '<path d="M57 47Q106 34 173 61" stroke="#98ecff" fill="none"/>'}
 <path d="M74 64Q99 58 117 70L93 85Z" fill="${fin}"/>
 <path d="M12 68Q32 84 44 72" stroke-width="3" fill="none"/>
 ${bill?'<path d="M22 60L-62 62 22 70" fill="#669bbb"/>':''}
 </g>`;
 const x=shape==='squid'?78:shape==='angler'?73:bill?87:shape==='hammer'?21:shape==='ray'?48:41;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120"><defs><linearGradient id="scales" x2="0" y2="1"><stop stop-color="${fin}"/><stop offset=".48" stop-color="${hue}"/><stop offset="1" stop-color="#fffbcc"/></linearGradient></defs><g stroke="#17344d" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}<circle cx="${x}" cy="55" r="9" fill="white"/><circle cx="${x-2}" cy="55" r="6" fill="#14253d" stroke="none"/><circle cx="${x-4}" cy="52" r="2" fill="white" stroke="none"/></g></svg>`)
}
for(const [id,f] of Object.entries(oceanFish)){
 f.ocean=true;f.where??=f.spot>=6?'Boat · Any time':'Any time';
 f.pace=id==='meg'?8:f.spot>=6?(f.legend?10:f.rare?13:16):f.legend?12:f.rare?15:19;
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
