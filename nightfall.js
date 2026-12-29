'use strict';
// Lamp brackets are part of the building batch. Only the small glow is
// translucent. The fireflies use one draw for the entire walkable map.
const nightfall=(()=>{
 let bugs,pass=-1;
 function build(){
  const lamps=group(world),x=riverX(bridgeZ);
  for(const s of [-1,1])for(const k of [-1,1]){
   const a=x+s*2.328,z=bridgeZ+k*1.18;
   tube(lamps,0x4d3b29,a,1.304,z,.056,.071,.445,7);
   const l=group(lamps,a,1.666,z);
   l.rotation.y=pi*.5*k;l.scale.setScalar(.853);
   lantern(l,0,0,-.13);
   const glow=lightSprite(world,a,1.667,z,1.52,1.52,0xffb144);
   glow.userData.bridge=true;windows.push(glow)
  }
  // Swags on the river side of the square follow the line of the benches.
  for(const s of [-1,1]){
   const point=u=>[townX-4.61,3.45-.675*Math.sin(pi*u),townZ+s*(2.67+5.18*u)];
   for(let j=0;j<12;j++){
    rod(lamps,0x354b46,point(j/12),point((j+1)/12),.016,4);
    if(j%2===0)continue;
    const [x,y,z]=point(j/12);
    const hue=j===5?0xe67a44:j===9?0x57a688:0xf1b247;
    tube(lamps,hue,x,y-.126,z,.118,.134,.233,8).userData.lightCore=true;
    for(const end of [0,-.232])tube(lamps,0x8f532b,x,y+end,z,.139,.139,.034,8);
    gem(lamps,hue,x,y-.309,z,.039,.123,.044)
   }
  }
  bake(lamps,false);
  const g=new T.BufferGeometry(),pts=[],seed=[],r=brushSeed(12879);
  for(let j=0;j<685;j++){
   const x=r()*155-103,z=r()*68-35;
   pts.push(x,.364+r()*1.293+uplands.height(x,z),z);seed.push(r()*tau)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  g.setAttribute('angle',new T.Float32BufferAttribute(seed,1));
  const m=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   uniforms:{moment:{value:0},amount:{value:0},pixels:{value:640}},
   vertexShader:`
    attribute float angle;
    varying float spark,phase;
    uniform float moment,amount,pixels;
    void main(){
     vec3 p=position;phase=angle;
     p.x+=1.16*sin(moment*.557+angle);
     p.z+=.86*cos(moment*.881+angle*3.7);
     p.y+=.32*sin(moment*1.48+1.27*angle);
     vec4 mv=modelViewMatrix*vec4(p,1.);
     spark=amount*(.55+.45*sin(2.24*moment+3.14*angle))*(1.-smoothstep(8.,23.,length(mv.xyz)));
     gl_Position=projectionMatrix*mv;
     gl_PointSize=clamp(pixels*.224/max(-mv.z,1.),2.,32.);
    }`,
   fragmentShader:`
    varying float spark,phase;
    void main(){
     float r=length(gl_PointCoord-.5)*2.;
     float bead=1.-smoothstep(.04,.207,r);
     vec3 tint=mix(vec3(1.,.702,.139),vec3(.625,.994,.358),.5+.5*sin(phase));
     gl_FragColor=vec4(tint+vec3(.418*bead),spark*(bead+.38*pow(max(0.,1.-r),2.)));
    }`
  });
  bugs=new T.Points(g,m);bugs.visible=false;world.add(bugs)
 }
 function tick(t,late){
  const meteor=sky.material.uniforms.meteor.value;
  const clear=!forecast(farm.day),still=quietMotion.matches;
  meteor.w=0;
  if(clear&&late>.35&&!still){
   const step=Math.floor(t/14),u=(t%14-.72)/1.24;
   if(pass!==step){
    pass=step;
    const a=yaw+.134*Math.sin(step*15.89);
    meteor.x=-Math.sin(a);meteor.y=-Math.cos(a)
   }
   if(u>0&&u<1){meteor.z=u;meteor.w=late*Math.sin(pi*u)**.56}
  }else pass=-1;
  const lit=surface.houseLight.value;
  for(const o of windows){
   o.visible=lit>.005&&dist(o.position,pos)<36;
   if(!o.visible)continue;
   const flicker=still?1:.971+.029*Math.sin(3.91*t+o.position.x);
   const strength=o.userData.bridge?.61:o.scale.x>2.15?.268:.408;
   o.material.opacity=lit*strength*flicker
  }
  bugs.visible=clear&&seasonIndex()!==3&&lit>.42;
  if(!bugs.visible)return;
  const u=bugs.material.uniforms;
  u.moment.value=still?0:t;u.amount.value=clamp((lit-.42)/.35,0,1);u.pixels.value=canvas.height;
  bugs.geometry.setDrawRange(0,[243,543,685][horizon.h.quality])
 }
 return {build,tick}
})();
