'use strict';
// One program for river, lake and sea. Detail also samples nearby silhouettes.
const lakeMat=waterMat.clone(),seaMat=waterMat.clone(),poolMat=waterMat.clone(),riverWidth={value:1.72};
function movingWater(){
 for(const m of [waterMat,lakeMat]){m.transparent=true;m.forceSinglePass=true}
 waterMat.onBeforeCompile=lakeMat.onBeforeCompile=seaMat.onBeforeCompile=poolMat.onBeforeCompile=function(shader){
  const skyU=sky.material.uniforms;
  Object.assign(shader.uniforms,surface,reflections.uniforms,{
   bankCrowns:{value:shallows.crowns},swimmer:{value:shallows.swimmer},
   lake:{value:+(this===lakeMat||this===poolMat)},fallsPool:{value:+(this===poolMat)},coast:{value:+(this===seaMat)},riverWidth,
   orb:skyU.orb,waterTime:skyU.clockSky,skyLow:skyU.low,skyHigh:skyU.top,
   northern:skyU.northern,cloudTile:skyU.haze,cover:skyU.cloudCover,sunlight:skyU.clearSky,moon:skyU.moon
  });
  shader.vertexShader='varying vec2 place;\n'+shader.vertexShader.replace('#include <project_vertex>',
   'place=(modelMatrix*vec4(transformed,1.)).xz;\n#include <project_vertex>');
  shader.fragmentShader=`
   varying vec2 place;
   uniform sampler2D grain,cloudTile,reflected;
   uniform mat4 glassView;uniform float poolLevel;
   uniform float waterTime,dusk,lake,coast,wetSky,detailLevel,cover,moon,sunlight,riverWidth,fallsPool;
   uniform vec3 orb,skyLow,skyHigh;
   uniform float northern;
   uniform vec4 bankCrowns[6],swimmer;
   float reach(vec4 proxy,vec3 p,vec3 ray,float height){
    vec3 d=proxy.xyz-p;
    d.y/=height;ray.y/=height;
    float along=max(0.,dot(d,ray)/dot(ray,ray));
    vec3 miss=d-ray*along;
    return 1.-smoothstep(.31,1.,dot(miss,miss)/(.00001+proxy.w*proxy.w));
   }
   ${polarLight}
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 p=place;
   float t=waterTime;
   float x=p.x-(10.55+.68*sin(p.y*.39));
   float inland=1.-coast-lake;
   float distEye=length(vViewPosition);
   float nearWater=1.-smoothstep(11.,41.,distEye);
   vec2 uv=inland*vec2(x,p.y)+lake*p*vec2(.52,1.58)+coast*p*vec2(.49,1.17);
   vec3 a=texture2D(grain,uv*vec2(.28,.136)+vec2(.006,-.027)*t).rgb;
   vec3 b=texture2D(grain,uv*vec2(.117,.297)+vec2(-.003,.038)*t).rgb;
   float border=mix(abs(x)/(riverWidth+.06*sin(p.y*2.6)),length((p+vec2(68.,25.))/vec2(8.855,5.5)),lake);
   if(fallsPool>.5)border=length(p+vec2(21.,36.14))/3.065;
   float depth=p.y-44.9-.88*sin(p.x*.277)-.36*cos(p.x*.616);
   float edge=mix(border,1.-depth*.052,coast)+.105*(a.r+b.r-1.);
   float shore=smoothstep(.44,1.04,edge);
   // Crossed wave trains alter the reflection direction, with finer waves near the viewer.
   float wave=sin(uv.y*5.5+1.38*t+a.r*6.+uv.x*.85+1.38*sin(.63*uv.x+.78*uv.y-.52*t));
   float chop=sin(uv.y*12.7-uv.x*3.1+t*1.84+5.*b.r)*nearWater;
   float surge=.035*wave+.024*chop+.35*(a.r-b.r);
   vec3 n=normalize(vec3((a.r+b.r-1.)*.27+.02*chop,1.,surge)*(vec3(.67,1.,.67)+vec3(.41,0.,.41)*(coast+wetSky*.52)));
   vec3 eyeDir=normalize(vViewPosition*mat3(viewMatrix));
   vec3 mirrored=reflect(-eyeDir,n);
   float h=max(mirrored.y,0.);
   float fresnel=pow(1.-clamp(dot(n,eyeDir),0.,1.),3.);
   vec3 refl=mix(skyLow,skyHigh,smoothstep(-.085,.43,h));
   if(detailLevel>.5){
    vec2 plane=mirrored.xz*vec2(.228,.199)/(h+.147)+vec2(.00154,.00039)*t+vec2(.02,.27);
    float clouds=texture2D(cloudTile,plane).r+.364*cover;
    float veil=smoothstep(.64,.82,clouds)*.87;
    refl=mix(refl,mix(skyLow,vec3(.91),.34*(1.-dusk)),veil);
    refl+=curtains(mirrored,t,northern,cloudTile)*(1.-veil);
   }
   float bank=mix(p.y,dot(p,vec2(.75,.35)),lake)+mirrored.x*2.6;
   float canopy=.167+.068*sin(bank*3.61)+.049*sin(bank*7.87);
   if(detailLevel>.5){
    // Slightly broken reflections of pines at the banks, softened by weather.
    float peak=1.-abs(fract(bank*1.63+.081*chop)*2.-1.);
    canopy+=peak*.095*shore+.036*surge;
    refl=mix(refl,skyLow,.22*wetSky);
   }
   refl=mix(refl,vec3(.023,.123,.078)*(1.-.8*dusk),(1.-coast)*(1.-smoothstep(canopy-.024,canopy+.047,h)));
   float clearStream=1.-coast-fallsPool;
   vec3 source=vec3(p.x,.031+.087*lake,p.y);
   float realMirror=0.;
   if(nearWater>.0&&clearStream>.5&&poolLevel>.0&&abs(poolLevel-source.y)<.023){
    vec4 clip=glassView*vec4(p.x,poolLevel,p.y,1.);
    vec2 sampleUV=clip.xy/max(.001,clip.w)*.5+.5;
    sampleUV+=n.xz*vec2(.116,.168);
    if(clip.w>0.&&all(greaterThan(sampleUV,vec2(.0)))&&all(lessThan(sampleUV,vec2(1.)))){
     vec4 actual=texture2D(reflected,sampleUV);
     realMirror=actual.a*nearWater;
     refl=mix(refl,actual.rgb*(1.-.71*dusk),realMirror);
    }
   }else if(nearWater>.0&&clearStream>.5&&detailLevel>.5){
    float silhouette=0.;
    for(int j=0;j<6;j++)silhouette=max(silhouette,reach(bankCrowns[j],source,mirrored,1.21));
    refl=mix(refl,vec3(.024,.112,.079)*(1.-.76*dusk),silhouette);
    refl=mix(refl,vec3(.29,.083,.037)*(1.-.8*dusk),reach(swimmer,source,mirrored,2.16));
   }
   vec3 deep=mix(vec3(.012,.234,.371),vec3(.009,.147,.253),lake);
   deep=mix(deep,mix(vec3(.008,.261,.411),vec3(.007,.074,.219),smoothstep(4.,49.,depth)),coast);
   vec3 water=mix(deep,vec3(.136,.744,.569),shore);
   water*=.96+.57*(a.r+b.r-1.)+.39*surge;
   // Bands of light on the river bed. Tiny rings radiate from individual raindrops.
   float rings=0.;
   if(detailLevel>.5&&nearWater>.001){
    float caustic=abs(a.r+b.r-1.+.058*wave);
    water+=vec3(.036,.14,.106)*(1.-smoothstep(.005,.039,caustic))*shore*nearWater*sunlight;
    if(wetSky>.5){
     vec2 cell=uv*1.48;
     vec3 seed=texture2D(grain,(floor(cell)+.5)/31.).rgb;
     float age=fract(t*1.39+seed.r*19.);
     float rad=length(fract(cell)-.5+vec2(seed.r-.5,seed.b-.12)*.31);
     rings=(1.-smoothstep(.014,.052,abs(rad-age*.392)))*(1.-age)*nearWater;
    }
   }
   float lip=smoothstep(.7,.96,edge)*smoothstep(.85,.996,sin(39.*edge-1.6*t+b.r*6.));
   if(coast>.5){
    float curl=depth*2.56+1.47*t+2.17*(a.r+b.r-.93)+.7*sin(p.x*1.33+.46*t);
    lip=(1.-smoothstep(0.,6.8,depth))*smoothstep(.41,.97,sin(curl))*
      smoothstep(.39,.58,b.r+.16*wave)+.27*(1.-smoothstep(.01,.46,depth));
   }
   if(fallsPool>.5){
    float spread=length((p+vec2(21.,35.58))*vec2(.58,1.))+.46*(a.r+b.r-1.);
    lip+=.62*(1.-smoothstep(.32,1.13,spread))+.21*smoothstep(.52,.93,sin(spread*26.-t*3.))*(1.-smoothstep(1.,2.18,spread));
   }
   // Long flecks drift south with the channel, faster in the middle.
   vec2 drift=vec2(x*1.9+.097*wave,p.y*.21-t*.23);
   float thread=texture2D(grain,drift).b;
   float flow=inland*nearWater*smoothstep(.13,.84,thread)*(1.-shore);
   water+=vec3(.74,.83,.77)*(lip+.28*rings+.61*flow);
   water*=1.-inland*.28*(1.-smoothstep(1.13,1.8,abs(p.y+3.9)));
   vec3 lit=water*(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+vec3(.015));
   float facing=clamp(dot(mirrored,orb),0.,1.);
   float gleam=.33*pow(facing,32.)+1.46*pow(facing,256.);
   float flecks=(a.b*.54+b.b*.58)*smoothstep(-.2,.82,wave+chop*.43);
   outgoingLight=mix(lit,refl,.126+.49*fresnel+.076*shore*(1.-wetSky)+.261*realMirror);
   outgoingLight+=mix(vec3(1.,.806,.481),vec3(.427,.685,.978),moon)*sunlight*(gleam+.72*flecks)*(1.-.68*moon);
   float glass=.478-.167*shore+.134*realMirror+.268*fresnel+.23*lip+.24*flow+.3*rings+.19*gleam+.1*wetSky;
   diffuseColor.a*=mix(1.,min(1.,glass),clearStream*nearWater);
   #include <opaque_fragment>
  `)
 }
}
// A single light batch for daytime pollen and the fireflies at dusk.
function particles(){
 const positions=[],phases=[],r=brushSeed(907);
 for(let i=0;i<198;i++){
  const u=r()*48-12,z=r()*22-11;
  positions.push(u,.41+r()*2.46,z);phases.push(r()*tau)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('phase',new T.Float32BufferAttribute(phases,1));
 const shader=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{time:surface.time,dusk:surface.dusk,scale:{value:1}},
  vertexShader:[
   'attribute float phase;uniform float time,dusk,scale;varying float light;',
   'void main(){float a=time*.99+phase; vec3 p=position;',
   'p+=vec3(.67*cos(.56*a+phase),.26*sin(a*1.58),.55*sin(a*.65+phase));',
   'vec4 eye=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*eye;',
   'float blink=pow(.5+.5*cos(a*1.753+phase),2.);',
   'light=(.11+.85*blink)*(1.-smoothstep(7.,20.,-eye.z))*smoothstep(1.5,4.,-eye.z);',
   'gl_PointSize=clamp(scale*(.077+.174*dusk)*(.56+.46*blink)/max(1.,-eye.z),1.,41.);}'
  ].join('\n'),
  fragmentShader:[
   'varying float light;uniform float dusk;',
   'void main(){float r=length(gl_PointCoord-.5);',
   'float shape=1.-smoothstep(.046,.114,r);shape+=.36*pow(1.-smoothstep(0.,.49,r),2.);',
   'gl_FragColor=vec4(1.,.96,.51,light*shape*(.63+.48*dusk));}'
  ].join('\n')
 });
 const p=new T.Points(g,shader);scene.add(p);return p
}
function lightSprite(parent,x,y,z,w,h,col){
 const glow=new T.Sprite(new T.SpriteMaterial({map:soft,color:col,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 glow.position.set(x,y,z);glow.scale.set(w,h,1);parent.add(glow);return glow
}
function indoorLights(root,id){
 const sunlit=[],sconces=[];
 if(id!=='barn')for(const s of [-1,1])sconces.push(lightSprite(root,4.58*s,2.43,-.753,2.43,2.77,0xffb54d));
 if(id==='barn')for(let j=-1;j<=1;j++)sunlit.push(lightSprite(root,j*5.2,3.42,-6.07,2.32,2.49,0xffe299));
 else for(let s of [-1,1])sunlit.push(lightSprite(root,s*4.828,2.43,-2.328,2.87,3.033,0xffd082));
 const fire=id==='home'?lightSprite(root,0,.51,-3.039,2.81,2.98,0xff9f38):null;
 return (t,minutes)=>{
  const amount=clamp(1-(minutes-978)/243,.18,1);
  for(let g of sunlit)g.material.opacity=amount*.417;
  for(const s of sconces){
   s.material.opacity=(quietMotion.matches?.343:.343+.039*Math.sin(t*3.2))*(1-amount*.83)*(id==='home'&&!familyHome.on()?.18:1)
  }
  if(fire)fire.material.opacity=familyHome.h.fire?(quietMotion.matches?.72:.72+.103*Math.sin(t*8.31)+.061*Math.cos(t*17)):0
 }
}
function streetGlow(){
 for(let s of [-1,1]){
  glowAtSite('home',1.168*s,1.91,2.685,1.61,1.723);
  glowAtSite('barn',1.604*s,2.204,2.858,1.71,2.15)
 }
 for(let d of shops)for(let s of [-1,1]){
  const door=doors[d.id];
  windows.push(lightSprite(scene,door.x+.606,1.718,door.z+1.802*s,2.179,2.539,0xffcf71))
 }
}
const pollen=particles();
movingWater()
