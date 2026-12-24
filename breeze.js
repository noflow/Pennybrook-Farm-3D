'use strict';
function movingWater(){
 waterMat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,surface);
  shader.vertexShader='varying vec2 place;\n'+shader.vertexShader.replace('#include <project_vertex>',
   'place=(modelMatrix*vec4(transformed,1.)).xz;\n#include <project_vertex>');
  shader.fragmentShader=[
   'varying vec2 place; uniform sampler2D grain; uniform float time,dusk;',
   shader.fragmentShader
  ].join('\n').replace('#include <opaque_fragment>',[
   'vec2 p=place;float t=time;',
   'float x=p.x-(10.55+.68*sin(p.y*.39));',
   'vec2 uv=vec2(x,p.y);',
   'vec3 a=texture2D(grain,uv*vec2(.28,.136)+vec2(.006,-.027)*t).rgb;',
   'vec3 b=texture2D(grain,uv*vec2(.117,.297)+vec2(-.003,.038)*t).rgb;',
   'float shore=smoothstep(.69,1.8,abs(x)+.45*(a.r-.49));',
   'float fresnel=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);',
   'vec3 river=mix(vec3(.018,.58,.88),vec3(.59,1.3,.84),shore);',
   'river+=vec3(.06,.27,.19)*(a.r+b.r-.97);',
   'river+=vec3(.37,.28,.28)*fresnel;',
   'float shine=(a.b*.72+b.b*.7)*(.39+.61*pow(.5+.5*sin(t*2.+p.y*4.+p.x*5.),2.));',
   'river+=vec3(1.,.93,.67)*shine+.09*smoothstep(.31,.37,a.r*b.r);',
   'river+=.4*smoothstep(1.53,1.75,abs(x)+.31*(b.r-.5));',
   'outgoingLight=river*(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+vec3(.02)) + (.98-.72*dusk)*vec3(.97,.97,.85)*shine;',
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
 for(let s of [-1,1])sunlit.push(lightSprite(root,s*4.828,2.43,-2.328,2.87,3.033,0xffd082));
 const fire=id==='home'?lightSprite(root,0,.51,-3.039,2.81,2.98,0xff9f38):null;
 return (t,minutes)=>{
  const amount=clamp(1-(minutes-978)/243,.18,1);
  for(let g of sunlit)g.material.opacity=amount*.417;
  if(fire)fire.material.opacity=.72+.103*Math.sin(t*8.31)+.061*Math.cos(t*17)
 }
}
function streetGlow(){
 for(let s of [-1,1])windows.push(lightSprite(scene,homeSite.x+1.168*s,1.91,homeSite.z+2.685,1.61,1.723,0xffa934));
 for(let s of [-1,1])windows.push(lightSprite(scene,barnSite.x+1.604*s,2.204,barnSite.z+2.858,1.71,2.15,0xffad41));
 for(let d of shops)for(let s of [-1,1]){
  const door=doors[d.id];
  windows.push(lightSprite(scene,29.816,1.718,door.z+1.802*s,2.179,2.539,0xffcf71))
 }
 windows.push(lightSprite(scene,farmX-7,1.8,3.924,3.118,2.555,0xffad3d))
}
const pollen=particles();
movingWater()
