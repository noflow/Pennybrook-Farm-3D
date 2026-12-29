'use strict';
// Shared hand-painted surface maps. Fixed seeds keep the brushwork independent of world generation.
function brushSeed(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
function tileSurface(){
 const c=document.createElement('canvas'),n=512; c.width=c.height=n;
 const ctx=c.getContext('2d'),r=brushSeed(964);
 ctx.fillStyle='#808080';ctx.fillRect(0,0,n,n);
 for(let [count,w,h,opacity] of [[110,65,43,.092],[550,26,14,.088],[2800,6,3,.14],[9900,1.6,1,.157]]){
  for(let i=0;i<count;i++){
   const x=r()*n,y=r()*n,rx=w*(.43+r()),ry=h*(.43+r()),a=(r()-.5)*.55;
   ctx.globalAlpha=opacity;ctx.fillStyle=r()>.47?'#fff':'#000';
   for(let u of [x,x<n/2?x+n:x-n])for(let v of [y,y<n/2?y+n:y-n]){
    if(u+rx<0||v+ry<0||u-rx>n||v-ry>n)continue;
    ctx.beginPath();ctx.ellipse(u,v,rx,ry,a,0,tau);ctx.fill()
   }
  }
 }
 // R for pigment, G for grass strokes, B for water flecks.
 const pixels=ctx.getImageData(0,0,n,n),data=pixels.data;
 for(let i=0;i<data.length;i+=4){data[i+1]=0;data[i+2]=0}
 ctx.putImageData(pixels,0,0);ctx.globalCompositeOperation='lighter';
 for(let i=0;i<168;i++){
  const x=r()*(n-20)+10,y=r()*(n-20)+10;
  ctx.globalAlpha=.28+r()*.65;ctx.strokeStyle='#00ff00';ctx.lineWidth=1.45+r();
  for(let j=-1;j<=1;j++){
   ctx.beginPath();ctx.moveTo(x+j*2,y);ctx.lineTo(x+j*5+.5,y-2-r()*4);ctx.stroke()
  }
 }
 for(let i=0;i<330;i++){
  ctx.globalAlpha=.32+r()*.62;ctx.fillStyle='#0000ff';ctx.beginPath();
  ctx.ellipse(r()*n,r()*n,1+r()*6,.52+r()*1.63,.02,0,tau);ctx.fill()
 }
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=2;
 return map
}
// One small repeatable relief tile. Each channel is an independent mask:
// sawn wood, grit, grass blades and leaf clusters. Never consume world RNG.
function reliefTile(){
 const n=256,pixels=new Uint8Array(n*n*4),rng=brushSeed(3117);
 const c=document.createElement('canvas');c.width=c.height=n;
 const ctx=c.getContext('2d',{willReadFrequently:true});
 function fill(){ctx.fillStyle='#808080';ctx.fillRect(0,0,n,n)}
 function copy(channel){
  const data=ctx.getImageData(0,0,n,n).data;
  for(let i=0;i<data.length;i+=4)pixels[i+channel]=data[i]
 }
 function dab(x,y,w,h,a,color){
  ctx.fillStyle=color;
  const r=Math.max(w,h);
  const u=x<r?n:x>n-r?-n:0,v=y<r?n:y>n-r?-n:0;
  for(let i=0;i<=(u?1:0);i++)for(let j=0;j<=(v?1:0);j++){
   ctx.beginPath();ctx.ellipse(x+i*u,y+j*v,w,h,a,0,tau);ctx.fill()
  }
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x*tau/n,v=y*tau/n;
  const knot=Math.exp(-(.015*(x-147)**2+.043*(y-87)**2));
  const f=v*22+.86*Math.sin(u+v*3)+.47*Math.sin(u*2-v*6)+knot*4;
  pixels[(y*n+x)*4]=clamp(139+25*Math.sin(f)+12*Math.sin(f*3)+13*Math.sin(2*f+u)-96*knot+31*(rng()-.5),0,255)
 }
 fill();
 for(let i=0;i<5200;i++){
  const x=rng()*n,y=rng()*n,r=.38+1.46*rng()**3;
  dab(x,y,r,r*.76,rng()*2,rng()>.55?'#fffa':'#22181392')
 }
 for(let i=0;i<114;i++){
  const x=rng()*n,y=rng()*n,r=1.16+2.74*rng(),a=rng()*3;
  dab(x,y+1,r*1.15,r*.82,a,'#180c08ab');dab(x,y,r,r*.72,a,'#dfcdae');
  dab(x-.31,y-.65,r*.72,r*.35,a,'#fff6');
 }
 copy(1);fill();
 for(let i=0;i<3200;i++){
  const x=rng()*n,y=rng()*n,a=rng()*2-.67;
  dab(x,y,.42+rng(),1.8+rng()*5,a,rng()>.46?'#20200b79':'#ffffd47a')
 }
 copy(2);fill();
 for(let i=0;i<1140;i++){
  const x=rng()*n,y=rng()*n,r=3.5+rng()*6,a=rng()*pi;
  dab(x,y+1.6,r,r*.53,a,'#0f1a0bd1');
  dab(x,y,r*.92,r*.46,a,rng()>.4?'#d5e9aeae':'#687358bb');
  dab(x,y-1,r*.74,.7,a,'#fff7')
 }
 copy(3);
 const tex=new T.DataTexture(pixels,n,n);tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex
}
const paintMap=tileSurface(),surface={
 surfaceRelief:{value:reliefTile()},detailLevel:{value:1},keyDirection:{value:sunOffset},
 houseLight:{value:0},saturation:{value:0},snowPack:{value:0},castLine:{value:castLine},puppet:{value:Array.from({length:8},()=>new T.Vector2())},
 turfSteps:{value:Array.from({length:5},()=>new T.Vector4(1e3,1e3,0,0))},
 windClock:{value:0},walker:{value:new T.Vector4()},season:{value:0},wetSky:{value:0},grain:{value:paintMap},contactMap:{value:null},area:{value:new T.Vector4()},dusk:{value:0},inside:{value:0},time:{value:0}
};
const areas=new Map();
function selectSurface(id,objects,preview=false){
 const indoor=!!id,key=preview?'designer':id==='mine'?'mine'+mining.level:id||'outside';
 if(!areas.has(key)){
  // Red stores soft contact shade. Green stores the pool of light under each lamp.
  const w=indoor?12:195,h=indoor?10:98,x=indoor?-6:-116,z=indoor?-5:-55;
  const c=document.createElement('canvas');c.width=indoor?512:1024;c.height=indoor?512:1024;
  const g=c.getContext('2d');g.scale(c.width/w,c.height/h);g.translate(-x,-z);
  g.fillStyle='#000';g.fillRect(x,z,w,h);g.globalCompositeOperation='lighter';
  function ovalShade(px,pz,dx,dz,amount,color='#f00'){
   g.save();g.translate(px,pz);g.scale(dx,dz);g.globalAlpha=amount;
   let gradient=g.createRadialGradient(0,0,0,0,0,1);
   gradient.addColorStop(0,color);gradient.addColorStop(1,'#000');
   g.fillStyle=gradient;g.fillRect(-1,-1,2,2);g.restore()
  }
  function edge(px,pz,dx,dz,spread,weight){
   for(let j=0;j<=15;j++){
    let d=spread*(j/15)**1.63;
    g.fillStyle='red';g.globalAlpha=weight*(16-j)/136;
    g.fillRect(px-dx-d,pz-dz-d,2*(dx+d),2*(dz+d))
   }
  }
  for(let b of objects){
   if(preview&&(b.custom||b.building))continue;
   if(b.w<.22&&b.d<.22){ovalShade(b.x,b.z,.65,.56,.92);continue}
   edge(b.x,b.z,b.w,b.d,b.low?.74:1.72,b.low?.56:.87);
   edge(b.x,b.z,b.w,b.d,.59,.73)
  }
  if(indoor){
   for(let side of [-1,1]){
    edge(side*5.16,0,.12,4.38,1.17,.94);
    edge(side*3.14,4.34,2.01,.18,.82,.87);
    ovalShade(side*4.39,2.71,.78,.7,.92);
    ovalShade(side*4,-2.34,2.75,1.64,.72,'#0f0')
   }
   edge(0,-4.18,5.29,.14,1.55,1.16);
   if(id==='home')ovalShade(0,-2.99,2.8,2.27,1,'#0f0')
  }else{
   for(let s of plots)if(s.index<openBeds())edge(s.x,s.z,.675,.68,.315,.34);
   if(!preview)for(const item of farm.yard.items)if(item.type==='lamp'||forgeGlows[item.type])ovalShade(item.x,item.z,2.82,2.83,.88,'#0f0');
   if(!preview)for(let [u,v] of [[homeSite.x,homeSite.z+3.22],...(chapter()>=4?[[barnSite.x,barnSite.z+3.19]]:[]),...streetLights.map(p=>[p.x,p.z]),...shops.map(d=>[doors[d.id].x,doors[d.id].z])]){
    ovalShade(u,v,3.55,3.56,.96,'#0f0')
   }
   for(let side of [-1,1]){
    ovalShade(riverX(bridgeZ)+side*2.32,bridgeZ,2.08,1.78,.76,'#0f0');
    for(const f of friendFarms)ovalShade(f.x+side*.89,f.z-1.51*f.dir,1.76,1.58,.83,'#0f0')
   }
   for(let side of [-1,1])for(let x of [1.2,2.82,4.37,5.82]){
    ovalShade(townX+x,townZ+side*6.16,1.7,1.8,.37,'#0f0')
   }
   for(let k of [-1,1]){
    if(!preview)ovalShade(homeSite.x+k*1.96,homeSite.z+2.6,1.93,.89,.86);
    if(!preview&&chapter()>=4)ovalShade(barnSite.x+k*2.28,barnSite.z+2.68,1.78,.71,.68);
    for(let s of shops)ovalShade(doors[s.id].x+.02,doors[s.id].z+k*1.86,1.18,.92,.78)
   }
  }
  const map=new T.CanvasTexture(c);map.flipY=false;map.anisotropy=2;
  areas.set(key,{map,area:new T.Vector4(x,z,1/w,1/h)})
 }
 const data=areas.get(key);
 surface.contactMap.value=data.map;surface.area.value.copy(data.area);surface.inside.value=indoor?1:0
}
// Share light, contact shade and the packed relief map across scenery batches.
const backdropFocus={value:V()};
// Bend the tip while keeping the foot of each blade on its own triangle.
const STRAND_MOTION=`
 float gust=sin(position.x*.83+position.z*.57+windClock*1.81);
 float flutter=sin(position.z*2.48+windClock*3.12+2.6*gust);
 float press=0.;vec2 push=vec2(0.);
 for(int j=0;j<5;j++){
  vec2 d=position.xz-turfSteps[j].xy;
  float f=(1.-smoothstep(.045,.44,dot(d,d)*turfSteps[j].w))*turfSteps[j].z;
  if(f>press){press=f;push=d;}
 }
 float snowHeight=.83*snowPack;
 transformed.xz+=blade*(vec2(.11+.27*gust+.087*flutter,.082*gust)*(.99-.86*press)+push*press*1.36);
 float farBlade=smoothstep(detailLevel<.5?4.:9.,detailLevel<.5?6.:12.,length(position.xz-turfSteps[0].xy));
 transformed.y-=blade*max(max(press*.91,snowHeight),farBlade*1.25)+.035*farBlade;
`;
function paintMaterial(m,kind,treeStyle=0){
 m.customProgramCacheKey=()=>kind;
 m.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,surface);
  if(kind==='backdrop')shader.uniforms.focusPoint=backdropFocus;
  if(kind==='foliage')shader.uniforms.treeStyle={value:treeStyle};
  shader.vertexShader='varying vec3 worldP; varying vec3 localP;\n'+shader.vertexShader.replace('#include <project_vertex>',
  (kind==='fieldLeaves'?'vec2 fieldXZ=position.xz+modelMatrix[3].xz;float gust=sin(dot(fieldXZ,vec2(.52,.88))+windClock*1.91);float lift=max(0.,position.y-.234);transformed.x+=lift*(.08*gust+.036*sin(fieldXZ.x*2.+windClock*3.));transformed.z+=lift*.039*sin(fieldXZ.y*1.66+gust+windClock*2.);':kind==='grass'?STRAND_MOTION:kind==='foliage'?`
    if(treeStyle>.5&&position.y>.91){
     vec2 site=modelMatrix[3].xz;
     float breezeTime=windClock*1.27+dot(site,vec2(.4,.67));
     float bend=.0051*position.y*position.y*(.74*sin(breezeTime)+.35*sin(breezeTime*1.87+position.y*.39));
     transformed.x+=bend;
     transformed.z+=.49*bend*sin(breezeTime*.62);
    }`:'')+
  'localP=transformed;worldP=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
  if(kind==='lamplight')shader.vertexShader='attribute float glass; varying float pane;\n'+shader.vertexShader.replace('localP=transformed;','pane=glass;localP=transformed;');
  if(kind==='trail')shader.vertexShader='attribute float lane; varying float road;\n'+shader.vertexShader.replace('localP=transformed;','road=lane;localP=transformed;');
  if(kind==='foliage')shader.vertexShader='uniform float treeStyle,windClock;\n'+shader.vertexShader;
  if(kind==='grass'||kind==='fieldLeaves')shader.vertexShader='uniform float windClock;\n'+shader.vertexShader;
  if(kind==='grass')shader.vertexShader='attribute float blade; uniform vec4 turfSteps[5]; uniform float season,detailLevel,snowPack;\n'+shader.vertexShader;
  shader.fragmentShader=[
   'varying vec3 worldP;varying vec3 localP;',
   'uniform sampler2D grain,contactMap; uniform vec4 area,walker;uniform vec3 castLine;uniform float dusk,inside,time,season,wetSky;',
   'uniform sampler2D surfaceRelief;uniform float detailLevel,windClock;uniform vec3 keyDirection;',
   kind==='backdrop'?'uniform vec3 focusPoint;':kind==='foliage'?'uniform float treeStyle;':'',
   'uniform vec2 puppet[8];uniform float saturation,snowPack;',
   kind==='trail'?'varying float road;':kind==='lamplight'?'varying float pane;uniform float houseLight;':'',
   'float falloff(vec2 p,vec2 a,vec2 b,float size,float blur){',
   ' vec2 edge=b-a; p-=a;',
   ' float u=clamp(dot(p,edge)/max(.00001,dot(edge,edge)),0.,1.);',
   ' return 1.-smoothstep(size-blur,size+blur,length(p-edge*u));',
   '}',
   shader.fragmentShader
  ].join('\n').replace('#include <opaque_fragment>',[
   // Outer woods are batched. Cut a softly edged opening only through
   // foreground hills and trees, using the sightline to the farmer.
   kind==='backdrop'?`
    vec3 gaze=focusPoint-cameraPosition;
    float len2=max(dot(gaze,gaze),.01);
    float part=dot(worldP-cameraPosition,gaze)/len2;
    if(part<1.){
     float span=length(worldP-cameraPosition-part*gaze);
     float width=mix(5.1,1.56,clamp(part,0.,1.));
     float fade=(1.-smoothstep(width,width+1.85,span))*(1.-smoothstep(.88,1.,part));
     if(fade>.994)discard;
     diffuseColor.a*=1.-fade;
    }`:'',
   'vec3 col=outgoingLight;',
   'vec3 wn=normalize(inverseTransformDirection(normal,viewMatrix));',
   'float rim=1.0-clamp(dot(normal,normalize(vViewPosition)),0.,1.);',
   'vec2 base=worldP.xz;',
   'vec2 groundLight=texture2D(contactMap,(base-area.xy)*area.zw).rg;',
   'float low=1.-smoothstep(.05,1.45,worldP.y);',
   'float level=smoothstep(.58,.94,wn.y);',
   'float lit=groundLight.y*(dusk+inside*.28)*(1.-smoothstep(.2,3.2,worldP.y));',
   'float strength=inside>.5?.59:mix(.68,.45,wetSky);',
   'float contact=groundLight.x*low*strength*mix(.33,1.,level);',
   'float closeUp=1.-smoothstep(8.,24.+detailLevel*12.,length(vViewPosition));',
   'vec3 key=normalize(keyDirection);',
   'vec3 eye=normalize(cameraPosition-worldP);',
   'float shine=max(0.,dot(wn,normalize(key+eye+vec3(.0001))));',
   kind==='lawn'?
   `
    vec3 pat=texture2D(grain,base*.139).rgb;
    float m=texture2D(grain,base*.052+.61).r;
    float blades=texture2D(grain,base*vec2(.48,.31)).g;
    col*=mix(vec3(.68,.886,.89),vec3(.93,1.04,.82),smoothstep(.36,.63,m));
    col*=.97+(pat.r-.5)*.53+(m-.5)*.51-.28*pat.g+.134*pat.b-.204*blades;
    if(season!=3.)col*=vec3(.824,.928,.93);
    if(detailLevel>.5){
     vec4 grit=texture2D(surfaceRelief,base*vec2(.78,.68));
     col*=1.+closeUp*((grit.b-.51)*.79+(grit.g-.51)*.37);
     col=mix(col,col*vec3(.57,.81,.92),smoothstep(.34,.65,pat.r)*.55*(1.-wetSky*.45));
    }
    // The mowing stops short of the rough verges. Let snow cover the stripes.
    vec2 edge=abs(base-vec2(.42,-1.07))-vec2(3.52,1.31);
    float turf=1.-smoothstep(.22,1.,length(max(edge,vec2(0.)))+.34*(pat.r-.5));
    float stripe=smoothstep(-.44,.44,sin(dot(base,vec2(3.46,1.79))));
    if(season!=3.)col*=mix(vec3(1.),mix(vec3(.76,.91,.83),vec3(1.08,1.055,1.01),stripe),turf);
   `: 
   'vec2 uv=mix(vec2(localP.x+localP.z,localP.y*2.35),localP.xz,level);vec3 pat=texture2D(grain,uv*.238).rgb;float rough=mix(.156,.39,low*level);col*=1.+(pat.r-.51)*rough+pat.b*.12*low*level;',
   (kind==='lawn'||kind==='foliage'||kind==='grass'||kind==='backdrop')?[
    'float leaf=smoothstep(.005,.088,diffuseColor.g-diffuseColor.r*.64);',
    'float warm=.5+.5*sin(worldP.x*.57+worldP.z*.753+worldP.y*.524);',
    kind==='backdrop'?'if(diffuseColor.g>diffuseColor.r*1.42&&diffuseColor.b>diffuseColor.r*.7&&season==2.)leaf*=.08;':'',
    kind==='foliage'?`
      vec3 dapples=texture2D(grain,(localP.xz+vec2(.47,.91)*localP.y)*.44).rgb*.55+pat*.45;
      if(treeStyle>3.5&&season==2.)leaf*=.054;
      if(treeStyle==5.)col*=vec3(.85,.986,1.18);
      if(treeStyle==2.&&season==2.&&leaf>.5){
       col=mix(col,col.g*vec3(1.75,1.19,.135),.83);
       leaf*=.33;
      }
      if(treeStyle==3.&&season==2.&&leaf>.5){
       col=mix(col,col.g*vec3(1.73,.21,.114),.895);
       leaf*=.16;
      }
      if(treeStyle==1.){
       float pink=step(.28,diffuseColor.b)*step(diffuseColor.g,.13)*step(.55,diffuseColor.r);
       if(pink>.5)col=season==0.?vec3(1.,.54,.59)*(.58+level*.57)*(1.-dusk*.63):vec3(.15,.36,.036)*(.37+level*.7)*(1.-dusk*.67);
       if(season==0.){
        float blossom=smoothstep(.528,.678,dapples.r)*leaf*smoothstep(1.4,2.75,localP.y);
        col=mix(col,vec3(.99,.49,.57)*(.52+.64*wn.y+.38*col.g)*(1.-.65*dusk),blossom*.7);
       }
      }
      float crown=smoothstep(.24,2.1,worldP.y)*leaf;
      float glaze=clamp(.62+wn.y*.32+(dapples.r-.5)*1.6,0.,1.);
      col*=mix(vec3(1.),mix(vec3(.41,.58,.77),vec3(1.22,1.08,.92),glaze),crown);
      col+=diffuseColor.rgb*crown*smoothstep(.59,.73,dapples.r)*(.22+.18*level)*(1.-dusk);
      if(detailLevel>.5){
       vec2 twig=vec2(localP.x+localP.z*.73,localP.y-localP.z*.42)*.52;
       vec4 crinkle=texture2D(surfaceRelief,twig);
       float facets=(crinkle.a-.5)*1.12+(crinkle.b-.5)*.32;
       col*=1.+mix((crinkle.r-.5)*.91,facets,leaf)*closeUp;
       col+=diffuseColor.rgb*leaf*closeUp*pow(shine,12.)*(.064+wetSky*.167)*smoothstep(.38,.8,crinkle.a);
      }
      // Cool, occluded branches beneath the canopy, warm light through the tips.
      col*=mix(vec3(1.),mix(vec3(.55,.72,.87),vec3(1.07,1.015,.93),smoothstep(-.57,.86,dot(wn,key))),crown);
      col+=diffuseColor.rgb*crown*pow(max(0.,dot(-eye,key)),4.)*(.11+.18*rim)*(1.-dusk);
    `:'',
    'if(season==1.) col*=mix(vec3(1.),vec3(.87,.93,.87),leaf);',
    'if(season==2.) col=mix(col,col.g*mix(vec3(1.32,.78,.157),vec3(1.74,.313,.062),warm),leaf*.93);',
    'if(season==3.){float blanket=smoothstep(.11,.54,snowPack+(pat.r-.5)*1.41);',
    'float snow=leaf*smoothstep(-.08,.53,wn.y)*blanket;col=mix(col,col.g*vec3(.47,.89,.95),leaf*(.37+.36*blanket));',
    'col=mix(col,vec3(.877,.962,1.)*(.26+.68*col.g)*(1.-dusk*.71),snow);}',
    'col*=1.-.146*wetSky;',
    // Shared, slow bands of skylight through the leaves.
    'float wind=.008*windClock;',
    'float patchLight=texture2D(grain,(base+worldP.y*.32)*.041+vec2(wind,wind*.38)).r;',
    'float sunlit=smoothstep(.34,.63,patchLight);',
    'col*=mix(vec3(.76,.87,.99),vec3(1.11,1.04,.93),sunlit);',
    'col+=vec3(.062,.072,.029)*sunlit*sunlit*level*(1.-dusk)*(1.-wetSky);'
   ].join('\n'):'',
   kind==='trail'?`
    if(road>.05){
     float path=abs(road-2.);
     float groove=1.-smoothstep(.021,.149,abs(path-.556));
     float grit=texture2D(surfaceRelief,base*.559).g-.51;
     float stain=texture2D(grain,base*.391).r;
     float soaked=saturation*(.49+.373*groove+smoothstep(.39,.659,stain)*.275);
     col*=1.+grit*1.16*closeUp;
     col*=mix(vec3(1.),vec3(.451,.327,.218),min(soaked,1.));
     float wetSpot=saturation*smoothstep(.48,.65,stain+groove*.129+grit*.24);
     col=mix(col,vec3(.136,.184,.217)*(1.-.62*dusk),wetSpot*.56);
     col+=vec3(.213,.276,.339)*wetSpot*(pow(shine,18.)+.22*rim)*(1.-.63*dusk);
     if(snowPack>.0){
      float cover=smoothstep(.22,.87,snowPack+.53*path+.21*grit+.951*(stain-.57)-.34*groove);
      vec3 powder=vec3(.71,.84,.96)*(.38+.47*max(0.,dot(wn,key)))*(1.-.692*dusk);
      col=mix(col,powder,cover*(.54+.34*path-.21*groove));
     }
    }
   `:'',
   // Keep the sun map cached. The farmer's soft projected shadow follows
   // the walking surface and fades while airborne or in overcast weather.
   kind==='lawn'||kind==='finish'||kind==='trail'||kind==='grass'?`
    if(walker.w>.0 && inside<.5 && level>.01 && length(base-walker.xz)<8.){
     float dh=worldP.y-walker.y;
     vec2 projected=base+dh*castLine.xy*castLine.z;
     float shade=0.;
     if(length(projected-walker.xz)<5.8){
      float blur=.09+.054*castLine.z;
      shade=falloff(projected,puppet[0],puppet[1],.27,blur);
      shade=max(shade,falloff(projected,puppet[1],puppet[1],.47,blur*1.16));
      shade=max(shade,falloff(projected,puppet[0],puppet[2],.126,.052));
      shade=max(shade,falloff(projected,puppet[0],puppet[3],.126,.052));
      vec2 shoulder=mix(puppet[0],puppet[1],.44);
      shade=max(shade,falloff(projected,shoulder,puppet[4],.129,.09));
      shade=max(shade,falloff(projected,shoulder,puppet[5],.129,.09));
     }
     shade=max(shade,falloff(projected,puppet[6],puppet[7],.252,.11));
     float shadePower=walker.w*level*(1.-.73*dusk)*(1.-smoothstep(1.2,2.6,abs(dh)));
     col*=vec3(1.)-vec3(.626,.56,.392)*shade*shadePower;
    }
   `:'',
   'col*=vec3(1.-contact,1.-contact*.92,1.-contact*.74);',
   kind==='grass'?'col=max(col,diffuseColor.rgb*(.49-.34*dusk));col*=mix(vec3(.94,1.,.86),vec3(1.16,1.06,.98),smoothstep(.13,.48,diffuseColor.g));':'',
   kind==='fieldLeaves'? `
    float shoot=smoothstep(.19,.31,localP.y)*smoothstep(.02,.18,diffuseColor.g-diffuseColor.r*.75);
    float earth=(1.-smoothstep(.17,.224,localP.y))*level;
    if(detailLevel>.5){
     vec4 grit=texture2D(surfaceRelief,localP.xz*.96+localP.y*.33);
     col*=1.+closeUp*((grit.g-.5)*earth*1.26+shoot*(grit.b-.5)*.45);
    }
    col*=mix(vec3(1.),vec3(.65,.81,.82),shoot*(1.-smoothstep(.24,.61,localP.y)));
    col+=diffuseColor.rgb*shoot*(.17*pow(shine,11.)+.14*rim);
   `:'',
   kind==='meadow'?`
    // Keep the mapped margins and lane markings visible at a distance.
    float grassland=smoothstep(.016,.082,diffuseColor.g-diffuseColor.r*.91);
    float striping=sin(base.x*2.46+sin(base.y*.61)*.19);
    col*=1.+grassland*(striping*.044+(pat.r-.5)*.39)*(1.-wetSky*.52);
    if(detailLevel>.5){
     vec4 cell=texture2D(surfaceRelief,base*vec2(.93,.71));
     col*=1.+mix(cell.g-.51,cell.b-.5,grassland)*.93*closeUp;
    }
    col*=1.-.19*wetSky*(1.-grassland);
    col+=vec3(.15,.19,.24)*wetSky*pow(shine,12.)*(1.-grassland);
   `:'',
   kind==='vehicle'?`
    // Painted steel reflects sky above, and the darker lane below.
    float rubber=1.-smoothstep(.047,.154,max(diffuseColor.g,max(diffuseColor.r,diffuseColor.b)));
    vec3 reflectRay=reflect(-eye,wn);
    vec3 env=mix(vec3(.18,.148,.098),vec3(.41,.73,.965),smoothstep(-.23,.28,reflectRay.y));
    float fleck=detailLevel>.5?texture2D(surfaceRelief,(localP.xz+localP.y)*.61).g-.5:0.;
    float clearcoat=pow(shine,46.)*(.29+wetSky*.211)+.038*pow(shine,7.);
    float dirt=low*closeUp*(.1+wetSky*.244)*smoothstep(.38,.74,pat.r+fleck*.23);
    col*=1.+(fleck*.32-.047)*rubber;
    col+=mix(1.,.075,rubber)*((.035+.136*rim*rim)*env+vec3(1.,.955,.85)*clearcoat)*(1.-.72*dusk);
    col=mix(col,vec3(.142,.083,.043)*(.55+.49*max(0.,wn.y)),dirt);
   `:'',
   kind==='finish'||kind==='trail'||kind==='lamplight'?`
    // Horizontal fibres and water-darkened grain in timber and packed earth.
    float timberMask=smoothstep(.05,.18,diffuseColor.r-diffuseColor.g)*step(diffuseColor.b,diffuseColor.g*.62);
    vec2 boardUV=mix(vec2(localP.x+localP.z,localP.y),localP.xz,level);
    float grainLine=texture2D(grain,boardUV*vec2(.101,.915)+pat.r*.036).r;
    float board=timberMask*(1.-smoothstep(.55,.93,level)*.78*low);
    col*=1.+(grainLine-.5)*board*.43;
    if(detailLevel>.5){
     float gritMask=(1.-inside)*level*(1.-smoothstep(.13,.25,worldP.y));
     float warmWood=smoothstep(.034,.17,diffuseColor.r-diffuseColor.b);
     float upright=step(diffuseColor.g*2.5,diffuseColor.r)*(1.-level);
     vec2 fibreUV=mix(boardUV,boardUV.yx,upright)*vec2(.515,1.09);
     vec4 relief=texture2D(surfaceRelief,mix(fibreUV,base*.68,gritMask));
     float saw=(relief.r-.53)*warmWood;
     float grit=(relief.g-.5);
     float pores=mix(saw*.88+grit*.19,grit*1.17,gritMask);
     col*=1.+pores*closeUp;
     float roughness=clamp(.63+pores*.63,.1,1.);
     float sheen=mix(.04,.24,wetSky*(1.-inside));
     col+=vec3(1.,.894,.76)*pow(shine,26.)*sheen*roughness*closeUp*(1.-dusk);
     col*=1.-.15*gritMask*wetSky;
    }
    // A dusting of snow catches on sloping tiles above the doors.
    if(season==3.&&inside<.5&&worldP.y>2.68){
     float top=smoothstep(.38,.82,wn.y+(pat.r-.5)*.32);
     col=mix(col,vec3(.76,.86,.95)*(.41+.48*max(0.,dot(wn,key)))*(1.-.64*dusk),top*smoothstep(.05,.81,snowPack+pat.r-.47)*.94);
    }
    col*=1.-.106*wetSky*(1.-inside)*timberMask*level;
   `:'',
   kind==='backdrop'?`
    // Only blue-grey ridges cross the snow line. The hills in front stay wooded.
    float alpine=smoothstep(.064,.16,diffuseColor.b-diffuseColor.r);
    if(alpine>.0){
     vec2 slope=vec2(worldP.x+worldP.z*.79,worldP.y+.17*worldP.x);
     float rock=texture2D(grain,slope*vec2(.101,.061)).r-.5;
     float ledge=texture2D(grain,slope*vec2(.036,.17)).r-.5;
     float snowLine=season==3.?7.:season==1.?15.:12.;
     float cap=smoothstep(-.37,.33,worldP.y-snowLine+rock*9.+ledge*6.+(wn.y-.52)*5.);
     vec3 granite=col*vec3(.83,.86,.97)*(1.+rock*1.47+ledge*.82);
     vec3 snow=vec3(.74,.836,.975)*(.55+.47*max(0.,dot(wn,key)))*(1.-dusk*.71);
     col=mix(col,mix(granite,snow,cap),alpine);
    }
   `:'',
   'col*=mix(vec3(.78,.84,.92),vec3(1.),smoothstep(-.79,.21,wn.y));',
   'col+=vec3(1.,.79,.43)*rim*rim*rim*(.045+.103*max(0.,wn.y))*(1.-.82*dusk);',
   'col+=dusk*(rim*rim*vec3(.045,.084,.14)+.036*diffuseColor.rgb)*(1.-level);',
   'col+=lit*(diffuseColor.rgb*vec3(1.,.64,.25)*.78+vec3(.112,.05,.009));',
   'col+=wetSky*low*max(wn.y,0.)*smoothstep(.46,.8,texture2D(grain,base*.16).r)*vec3(.064,.097,.122)*(.38+rim);',
   kind==='lamplight'?`
    if(pane>.5){
     float warm=.48+.27*sin(floor(worldP.x*.67)+floor(worldP.z*1.17));
     float pulse=.951+.045*sin(windClock*3.1+localP.y+1.3*localP.z);
     vec3 indoor=mix(vec3(1.,.437,.121),vec3(1.,.743,.349),warm);
     float grad=clamp(.71+diffuseColor.r*.19-.18*diffuseColor.b+.1*wn.y,.43,1.);
     indoor*=grad;
     vec3 nightScene=mix(vec3(.037,.093,.172),vec3(.092,.237,.389),diffuseColor.g);
     vec3 lamp=vec3(1.392,.788,.23)*pulse;
     col=mix(col,pane>1.5?lamp:mix(indoor,nightScene,inside),houseLight*.97);
    }
   `:'',
   'outgoingLight=col;',
   '#include <opaque_fragment>'
  ].join('\n'))
 };
 return m
}
// A softer fill for skin, fabric and fur. This material also serves
// the farmer preview, which has its own lights and no landscape.
const figurePaint=new T.MeshLambertMaterial({vertexColors:true});
figurePaint.userData.range=.46;
figurePaint.customProgramCacheKey=()=> 'figure';
figurePaint.onBeforeCompile=shader=>{
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 facing=normalize(vViewPosition);
  float bevel=1.-clamp(dot(normal,facing),0.,1.);
  vec3 worldN=inverseTransformDirection(normal,viewMatrix);
  float glow=smoothstep(-.39,.92,worldN.y);
  vec3 light=outgoingLight;
  // Soft sky fill on curved silhouettes, warm ground bounce under chins.
  light*=mix(vec3(.81,.74,.79),vec3(1.035,1.026,1.028),smoothstep(-1.,.16,worldN.y));
  light+=vec3(.118,.091,.065)*(glow+.28)*bevel*bevel*sqrt(max(light,vec3(.0)));
  outgoingLight=light+diffuseColor.rgb*vec3(.064,.047,.048);
  #include <opaque_fragment>
 `)
};
// Keep fur attached to the moving body segment. Unlike timber and stone,
// the coat uses soft, directional fibres and catches light on its silhouette.
function animalMaterial(fleece){
 const material=new T.MeshLambertMaterial({vertexColors:true});
 material.customProgramCacheKey=()=> 'animalCoat';
 material.onBeforeCompile=shader=>{
  figurePaint.onBeforeCompile(shader);
  Object.assign(shader.uniforms,{fibres:surface.surfaceRelief,quality:surface.detailLevel,fleece:{value:fleece}});
  shader.vertexShader='varying vec3 coatP;\n'+shader.vertexShader.replace('#include <project_vertex>',
   'coatP=position;\n#include <project_vertex>');
  shader.fragmentShader='varying vec3 coatP;uniform sampler2D fibres;uniform float quality,fleece;\n'+
   shader.fragmentShader.replace('#include <opaque_fragment>',`
    float nearCoat=1.-smoothstep(5.,14.,length(vViewPosition));
    float fluff=0.;
    if(quality>.5&&nearCoat>.001){
     vec2 hairs=vec2(coatP.x+.66*coatP.z,coatP.y+.41*coatP.z);
     vec4 f=texture2D(fibres,hairs*vec2(1.44,.75));
     vec4 curl=texture2D(fibres,hairs.yx*1.04+coatP.z*.49);
     fluff=mix((f.b-.5)*.68+(curl.b-.5)*.24,(f.a+curl.a-.92)*.52+(f.g-.5)*.25,fleece);
     outgoingLight*=1.+fluff*nearCoat;
    }
    float halo=bevel*bevel*(.095+fleece*.071)*(.51+glow);
    outgoingLight+=sqrt(max(outgoingLight,vec3(0.)))*halo*(1.+fluff);
    #include <opaque_fragment>
   `)
 };
 return material
}
const coatPaint=animalMaterial(0),fleecePaint=animalMaterial(1);
paintMaterial(solid,'finish');
const lamplight=paintMaterial(new T.MeshLambertMaterial({vertexColors:true}),'lamplight');
const enamelPaint=paintMaterial(new T.MeshLambertMaterial({vertexColors:true}),'vehicle');
function bakeEquipment(root){
 bake(root,false,enamelPaint);
 if(root.children.length)root.children[0].userData.enamel=true;
 return root
}
const foliage=paintMaterial(new T.MeshLambertMaterial({vertexColors:true}),'foliage');
const backdrop=paintMaterial(new T.MeshLambertMaterial({vertexColors:true,transparent:true}),'backdrop');
const lawn=paintMaterial(new T.MeshLambertMaterial({vertexColors:true}),'lawn');

// Indexed chamfered edges, kept for foreground props to avoid extra draw calls.
const bevelCache=new Map();
function bevelBox(w,h,d,b){
 const k=[w,h,d,b].join('/');
 if(bevelCache.has(k))return bevelCache.get(k);
 let half=[w/2,h/2,d/2],points=[],index=[],normal=[];
 const signs=[-1,1],vertex=(s,a)=>3*((s[0]>0?1:0)+(s[1]>0?2:0)+(s[2]>0?4:0))+a;
 for(let z of signs)for(let y of signs)for(let x of signs){
  const s=[x,y,z];
  for(let a=0;a<3;a++){
   let n=V();
   for(let j=0;j<3;j++){points.push(s[j]*(half[j]-(j===a?0:b)));n.setComponent(j,s[j]*(j===a?1:.09))}
   normal.push(...n.normalize().toArray())
  }
 }
 function face(a,b,c,d){
  const v=i=>V().fromArray(points,i*3),q=v(a);
  if(v(b).sub(q).cross(v(c).sub(q)).dot(q)<0){index.push(c,b,a);if(d!==undefined)index.push(d,c,a)}
  else{index.push(a,b,c);if(d!==undefined)index.push(a,c,d)}
 }
 for(let i=0;i<24;i+=3)face(i,i+1,i+2);
 for(let a=0;a<3;a++){
  const i=(a+1)%3,j=(a+2)%3;
  for(let v of signs){
   let f=[-1,-1,-1];f[a]=v;
   const p=(x,y)=>{f[i]=x;f[j]=y;return vertex(f,a)};
   face(p(-1,-1),p(1,-1),p(1,1),p(-1,1));
   for(let t of signs){
    f[i]=v;f[j]=t;f[a]=-1;const one=vertex(f,i),two=vertex(f,j);
    f[a]=1;face(one,two,vertex(f,j),vertex(f,i))
   }
  }
 }
 const out=geometry(points,index);out.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
 bevelCache.set(k,out);return out
}
function softBox(p,c,x,y,z,w,h,d,b=.038,tilt=0){
 const o=shape(p,bevelBox(w,h,d,Math.min(b,w*.32,h*.32,d*.32)),c,x,y,z);
 o.rotation.z=tilt;return o
}
