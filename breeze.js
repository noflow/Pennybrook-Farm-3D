'use strict';
// Both surfaces use the same program. Lake depth follows its elliptical shore.
const lakeMat=waterMat.clone();
function movingWater(){
 waterMat.onBeforeCompile=lakeMat.onBeforeCompile=function(shader){
  shader.uniforms.lake={value:this===lakeMat?1:0};
  Object.assign(shader.uniforms,surface);
  shader.vertexShader='varying vec2 place;\n'+shader.vertexShader.replace('#include <project_vertex>',
   'place=(modelMatrix*vec4(transformed,1.)).xz;\n#include <project_vertex>');
  shader.fragmentShader=[
   'varying vec2 place; uniform sampler2D grain; uniform float time,dusk,lake,wetSky;',
   shader.fragmentShader
  ].join('\n').replace('#include <opaque_fragment>',[
   'vec2 p=place;float t=time;',
   'float x=p.x-(10.55+.68*sin(p.y*.39));',
   'vec2 uv=mix(vec2(x,p.y),p*vec2(.52,1.58),lake);',
   'vec3 a=texture2D(grain,uv*vec2(.28,.136)+vec2(.006,-.027)*t).rgb;',
   'vec3 b=texture2D(grain,uv*vec2(.117,.297)+vec2(-.003,.038)*t).rgb;',
   'float border=mix(abs(x)/1.72,length((p+vec2(68.,25.))/vec2(8.855,5.5)),lake);',
   'float edge=border+.092*(a.r+b.r-1.);',
   'float shore=smoothstep(.51,1.,edge);',
   'float fresnel=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);',
   'vec3 deep=mix(vec3(.012,.293,.481),vec3(.015,.234,.43),lake);',
   'vec3 river=mix(deep,vec3(.16,.81,.601),shore);',
   'river+=vec3(.06,.29,.24)*(a.r+b.r-.97);',
   'float wave=sin(17.*p.y+1.97*t+8.*a.r+sin(5.*p.x+2.*t))*smoothstep(.4,.61,b.r);',
   'river+=vec3(.37,.46,.55)*fresnel*(1.+.39*wave);',
   'river+=vec3(.121,.21,.19)*smoothstep(.38,.92,wave);',
   // Distort the sky and tree line in view space rather than re-render the valley on mobile.
   'vec3 ray=reflect(normalize(-vViewPosition),normal);',
   'vec3 mirrorRay=normalize(ray*mat3(viewMatrix));',
   'float elevation=mirrorRay.y+.061*wave+.139*(a.r-b.r);',
   'float bank=mix(p.y,dot(p,vec2(.75,.35)),lake)+mirrorRay.x*2.6+.19*wave;',
   'float canopy=.167+.068*sin(bank*3.61)+.049*sin(bank*7.87);',
   'vec3 skyImage=mix(vec3(.81,.88,.94),vec3(.125,.43,.81),smoothstep(.02,.94,elevation));',
   'skyImage=mix(skyImage,vec3(.99,.51,.24),sin(3.14*dusk)*(1.-elevation*.66));',
   'vec3 treeline=mix(vec3(.029,.17,.126),skyImage,smoothstep(canopy-.032,canopy+.041,elevation));',
   'river=mix(river,treeline,(.081+.52*fresnel+.12*shore)*(1.-.57*wetSky));',
   'river+=vec3(1.,.79,.46)*(.35+.22*wave)*pow(max(0.,dot(mirrorRay,normalize(vec3(-.64,.73,.21)))),58.);',
   'river*=1.-(1.-lake)*.28*(1.-smoothstep(1.13,1.8,abs(p.y+3.9)));',
   'float shine=(a.b*.72+b.b*.7)*(.24+.76*pow(.5+.5*sin(t*2.+p.y*4.+p.x*5.),2.));',
   'float foam=smoothstep(.67,.94,edge)*smoothstep(.87,.99,sin(57.*edge-1.55*t+b.r*6.));',
   'river+=vec3(.57,.63,.53)*foam+.081*smoothstep(.31,.37,a.r*b.r);',
   'river+=.13*smoothstep(.93,1.,edge);',
   'vec3 light=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse;',
   'outgoingLight=river*(light+vec3(.02))+(.83-.62*dusk)*vec3(1.,.99,.84)*shine*(1.-wetSky*.53);',
   '#include <opaque_fragment>'
  ].join('\n'))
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
 const sunlit=[];
 if(id==='barn')for(let j=-1;j<=1;j++)sunlit.push(lightSprite(root,j*5.2,3.42,-6.07,2.32,2.49,0xffe299));
 else for(let s of [-1,1])sunlit.push(lightSprite(root,s*4.828,2.43,-2.328,2.87,3.033,0xffd082));
 const fire=id==='home'?lightSprite(root,0,.51,-3.039,2.81,2.98,0xff9f38):null;
 return (t,minutes)=>{
  const amount=clamp(1-(minutes-978)/243,.18,1);
  for(let g of sunlit)g.material.opacity=amount*.417;
  if(fire)fire.material.opacity=familyHome.h.fire?.72+.103*Math.sin(t*8.31)+.061*Math.cos(t*17):0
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
