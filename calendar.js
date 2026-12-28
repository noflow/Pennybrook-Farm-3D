'use strict';
Object.assign(art,{
 rain:'<path fill="#b4e5f7" d="M7 20C0 20 0 10 7 10 11 0 22 2 24 10 32 10 32 20 25 20Z"/><path stroke="#258bbd" stroke-width="3" d="M10 24l-2 4m9-4-2 4m9-4-2 4"/>',
 storm:'<path fill="#99b4cd" d="M7 19C0 19 0 9 7 9 11-1 22 1 24 9 32 9 32 19 25 19Z"/><path fill="#ffcf48" d="M15 13 9 23h6l-1 7 9-12h-6l3-5Z"/>',
 snow:'<circle cx="16" cy="16" r="14" fill="#539cbf"/><g stroke="white"><path d="M16 5v22M6 10l20 12M6 22l20-12M13 7l3 3 3-3M13 25l3-3 3 3M7 14l4-1-1-4m15 9-4 1 1 4M7 18l4 1-1 4m15-9-4-1 1-4"/></g>',
 radish:'<path fill="#63b757" d="M15 12Q4 12 5 4q8 0 10 5Q21 0 26 4q0 7-10 8"/><path fill="#f04f77" d="M6 17C6 7 26 7 26 17Q26 24 16 30 6 24 6 17Z"/><path stroke="white" d="M12 15l-2 3"/>',
 berry:'<path fill="#fa5051" d="M4 13C4 4 28 4 28 13q-1 9-12 17Q5 22 4 13Z"/><path fill="#83b537" d="m6 6 7 1 3-5 3 5 7-1-6 5-4 3-5-4Z"/><path stroke="#ffe5a0" d="M11 16v1m6 3v1m5-6v1"/>',
 pumpkin:'<path d="m16 12 2-8" stroke="#509640" stroke-width="5"/><g fill="#ffa332"><rect x="2" y="9" width="28" height="19" rx="9"/><ellipse cx="16" cy="18" rx="7" ry="10"/></g>',
 cabbage:'<circle fill="#a3ca5e" cx="16" cy="15" r="12"/><path fill="#54b079" d="M16 28Q2 28 2 11q8 0 14 10Q21 11 30 11q0 17-14 17Z"/>'
});
function almanac(){
 if(chapter()<9)return growing.day();
 dialog(dateOf(farm.day)+'  ·  Year '+(1+Math.floor((farm.day-1)/28)),weatherIcon(farm.day));
 note('Day '+farm.day+'  ·  '+formatTime()+'  ·  '+estate.climate(farm.day));
 guidebook.links();
 skyWatch.entry(almanac);
 valleyRail.link(almanac);
 note('Next two days  ·  '+[1,2].map(n=>dateOf(farm.day+n)+' '+estate.climate(farm.day+n)).join('  /  '));
 note('Rain and storms water all plots. In snow or drought, water by hand or use irrigation. Crops keep growing through the seasons.');
 const seed=seeds[seasonCrop()];
 option(seed.icon,'This week at Clover Seeds',seeds.filter((s,i)=>seedForSale(i)&&i>2&&i!==7).map(s=>s.name).join(' · '),()=>goTo('seeds'));
 option('sprout','Crop calendar','Seven-day forecast and harvest dates',estate.calendar);
 estate.link();
 option('wheat','Crop guide','Planting seasons, growth and crop rotation',()=>husbandry.guide());
 option('quotes','Market calendar',trading.headline(),trading.calendar);
 villageNews();
 option('home','Go home to sleep','Walk to the farmhouse',()=>goTo('home'))
}
function seasonalCrop(p,id,age,mature,leafy,hue){
 const extent=mature?1:.68;
 if(id===3){
  oval(p,hue||0xe33c61,0,.085,0,.36*extent,.28*extent,.36*extent);leafy(p,.37*extent,.16*extent,5,.636)
 }else if(id===4){
  leafy(p,.329,.066,5,1.21);
  for(let i=0;i<3;i++){
   const a=i*tau/3,x=.232*Math.cos(a),z=.232*Math.sin(a);
   if(!mature&&i===0)tube(p,0xbad164,x,.234,z,.074,.024,.132,7);
   else if(!mature)for(let j=0;j<5;j++)gem(p,white,x+.05*Math.cos(j*tau/5),.224,z+.05*Math.sin(j*tau/5),.085,.067,.085);
   else{for(let k=0;k<5;k++)gem(p,0xffdd7e,x+.082*Math.sin(k*2.4),.246+.024*(k%3),z+.082*Math.cos(k*2.4),.023,.036,.022);tube(p,0xec2342,x,.249,z,.108,.027,.182,8);oval(p,0x57ac43,x,.343,z,.121,.044,.12)}
  }
 }else if(id===5){
  leafy(p,.4,.033,5,1.42);
  for(let i=0;i<7;i++){
   const a=i*tau/7;oval(p,mature?(hue&&i%2===0?0xabebe7:hue||0xff8122):0xcaba30,.124*extent*Math.sin(a),.202*extent,.124*extent*Math.cos(a),.286*extent,.376*extent,.286*extent,8)
  }
  if(!mature)for(let j=0;j<5;j++)gem(p,0xffb324,.23+.084*Math.sin(j*tau/5),.198,.084*Math.cos(j*tau/5),.117,.095,.117);
  rod(p,0x56752d,[0,.25*extent,0],[.071,.44*extent,0],.051)
 }else{
  oval(p,hue||0xb6df6b,0,.214*extent,0,.439*extent,.44*extent,.431*extent);
  for(let i=0;i<6;i++){
   const a=i*tau/6,leaf=group(p);leaf.rotation.y=a;
   oval(leaf,i%2?hue||0x71b35c:0x67bd79,.192*extent,.178*extent,0,.143*extent,.355*extent,.295*extent,8).rotation.z=-.388
  }
 }
}
// One shared buffer for rain, leaves and drifting snow. Keep particles outside rooms.
const climateTint=new T.Color(0x92b3d6),overcast=new T.Color(0x5078a3);
const weatherFX=(()=>{
 const rng=brushSeed(74),src=[],pts=new Float32Array(450*3);
 for(let i=0;i<pts.length;i++)src.push(rng());
 const geo=new T.BufferGeometry(),attr=new T.BufferAttribute(pts,3);
 geo.setAttribute('position',attr);
 const mat=new T.PointsMaterial({map:soft,transparent:true,depthWrite:false});
 const rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xd8f4ff,transparent:true,opacity:.64,depthWrite:false}));
 const flakes=new T.Points(geo,mat);
 rain.frustumCulled=flakes.frustumCulled=false;
 scene.add(rain,flakes);
 return (t,late)=>{
  const w=forecast(farm.day),s=seasonIndex(),storm=w===2,wet=w===1||storm,snow=w===3;
  const skyLight=sky.material.uniforms;
  skyLight.lunarPhase.value=((farm.day-1)%28)*tau/28;
  skyLight.rainbow.value=(!w&&farm.day>1&&rains(farm.day-1))?clamp((549-farm.minutes)/44,0,1):0;
  skyLight.northern.value=!w&&s===3?late:0;
  skyLight.cloudCover.value=storm?1:wet?.84:snow?.72:.27+.045*(farm.day%4);
  skyLight.stormLight.value=storm?1:wet?.64:snow?.37:0;
  surface.season.value=s;surface.wetSky.value=wet?1:0;
  const calm=quietMotion.matches;
  rain.visible=wet&&!calm;flakes.visible=!wet&&!calm&&(snow||s===2);
  pollen.visible=!calm&&!w&&s!==3;butterfly.visible=!calm&&butterfly.visible&&s<2&&!w;
  if(w){
   const k=(storm?.86:snow?.58:.65)*(1-late*.8);
   sky.material.uniforms.top.value.lerp(overcast,k);sky.material.uniforms.low.value.lerp(climateTint,k);
   sun.intensity*=1-k*.56;ambient.color.lerp(climateTint,k*.47);
   if(storm&&!quietMotion.matches)ambient.intensity+=.51*Math.exp(-(((t%10)-1)**2)*13);
   env.stars.visible=false
  }
  if(!rain.visible&&!flakes.visible)return;
  const n=Math.ceil((wet?(storm?225:147):snow?208:44)*(horizon.h.quality===0?.54:1));
  mat.size=snow?.078:.099;mat.color.setHex(snow?0xf6fbff:0xffa23e);mat.opacity=.8;
  geo.setDrawRange(0,wet?n*2:n);
  for(let i=0;i<n;i++){
   const a=i*3,k=wet?a*2:a;
   const y=10*(1-((src[a+1]+t*(wet?1.29:snow?.114:.085))%1));
   pts[k]=pos.x+src[a]*19-9.5+(wet?-.17*y:.69*Math.sin(t+i));
   pts[k+1]=y;pts[k+2]=pos.z+src[a+2]*19-9.5;
   if(!wet&&Math.abs(pts[k]-camera.position.x)<1.735&&Math.abs(pts[k+2]-camera.position.z)<1.735)pts[k+1]=-3;
   if(wet){pts[k+3]=pts[k]-.062;pts[k+4]=y+.37;pts[k+5]=pts[k+2]}
  }
  attr.needsUpdate=true
 }
})();

