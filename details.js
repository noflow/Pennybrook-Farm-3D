'use strict';
// Small-scale scenery shares the existing rigid batches and a separate random stream.
const fleck=brushSeed(8821);
function daisy(p,x,y,z,r,color){
 const a=group(p,x,y,z);a.rotation.x=-.44;a.rotation.y=fleck()-.5;
 for(let j=0;j<6;j++){
  const f=j*pi/3;
  gem(a,color,Math.cos(f)*r*.65,Math.sin(f)*r*.65,0,r*.937,r*.812,r*.58)
 }
 gem(a,0xffad28,0,0,.39*r,r*.961,r*.893,r*.73)
}
function tuft(p,x,y,z,size){
 for(let j=0;j<4;j++){
  const a=j*tau/4,h=size*(.58+fleck()*.5);
  const f=gem(p,[0x77ba34,0x479f45,0xa1d850][j%3],x+Math.cos(a)*size*.29,y+h*.344,z+Math.sin(a)*size*.292,h*.456,h,h*.26);
  f.rotation.order='YXZ';f.rotation.y=-a;f.rotation.z=-.72
 }
}
function flowerBorder(p,x,z,length,depth,count){
 for(let j=0;j<count;j++){
  const u=x+length*((j+fleck())/count-.5),v=z+depth*(fleck()-.5),h=.104+fleck()*.221;
  tuft(p,u,.008,v,h);
  if(j%3===0){
   const r=.055+fleck()*.057;
   daisy(p,u,h*.74,v,r,[0xfff6dc,0xffc233,0xff876e,0xfff9df][j%4])
  }
 }
}
function flowerBeds(){
 const bed=group(scene);
 for(let [x,z,w,d,n] of [[-8.48,-3.91,2.91,.61,21],[-12.38,-3.88,2.89,.75,21],[-.48,1.196,5.82,.51,27],
 [-8.029,7.25,1.642,.81,15],[-11.8,1.875,2.51,.564,11],[6.818,6.09,2.75,1.33,14],
 [17.857,-6.471,.49,2.505,9],[20.588,-6.471,.48,2.505,9],[19.723,-1.225,2.73,.639,18]])flowerBorder(bed,x,z,w,d,n);
 for(let [x,z] of [[-6.71,-4.682],[2.911,.61],[17.87,-5.381],[20.369,2.273]]){
  for(let j=-1;j<=1;j++){
   const dx=x+.235*j,h=.961+.191*fleck()-(j===0?0:.295);
   rod(bed,0x509536,[dx,0,z],[dx,h,z],.025,5);
   for(let k of [-1,1])gem(bed,k===1?0x529945:0x79ba3e,dx+.085*k,h*.47+.075*k,z,.29,.092,.124).rotation.z=.47*k;
   const f=group(bed,dx,h,z);f.rotation.y=x>12?-pi/2:fleck()*.65-.325;f.rotation.x=-.38;
   for(let k=0;k<9;k++)gem(f,k%2?0xffce16:0xffac12,.137*Math.cos(k*tau/9),.137*Math.sin(k*tau/9),0,.135,.146,.076);
   oval(f,0x914321,0,0,.047,.213,.21,.084,8);oval(f,0xbb6f2b,0,0,.083,.142,.144,.045,7)
  }
 }
 for(let i=0;i<114;i++){
  const x=(fleck()-.5)*16,z=fleck()*11.6-1.2;
  if(reservedLane(farmX+x,z)||Math.abs(x)<1.1||x<0&&z<5.94||x>0&&z<3.35)continue;
  tuft(bed,farmX+x,0,z,.111+fleck()*.153);
  if(i%7===0)daisy(bed,farmX+x,.176,z,.089,0xfffdeb)
 }
 bake(bed,false,foliage)
}
function dressTree(p,pine){
 const wild=brushSeed((p.position.x*7919+p.position.z*10753)|0);
 // Flared roots and a few vertical furrows break up the smooth trunks.
 for(let j=0;j<6;j++){
  const a=j*tau/6,dx=Math.cos(a),dz=Math.sin(a);
  rod(p,j%2?0x77432e:0x925b3a,[dx*.46,.027,dz*.46],[dx*.186,.51,dz*.186],.087,5,.052);
  rod(p,j%2?0x683927:0xa46a40,[dx*.263,.32,dz*.263],[dx*.171,1.68,dz*.171],.024,4,.01)
 }
 const tips=[],colors=[],faces=[];
 function spray(a,r,y,w,l,c,fall){
  const u=Math.cos(a),v=Math.sin(a),x=u*r,z=v*r;
  const b=tips.length/3,color=new T.Color(c);
  tips.push(x,y,z,x+u*l*.47+v*w,y-fall*.39,z+v*l*.47-u*w,x+u*l,y-fall,z+v*l,
   x+u*l*.47-v*w,y-fall*.39,z+v*l*.47+u*w,x+u*l*.49,y-fall*.37+w*.48,z+v*l*.49);
  for(const k of [.65,.96,1.15,.97,1.08])colors.push(color.r*k,color.g*k,color.b*k);
  for(let i=0;i<4;i++)faces.push(b+i,b+4,b+(i+1)%4)
 }

 if(pine){
  for(let k=0;k<3;k++)for(let j=0;j<13;j++){
   const a=j*tau/13+.26*k,r=1.029-.157*k,y=.917+.939*k+fleck()*.192;
   const shade=[0x296e54,0x398a59,0x65ab54][k];
   const branch=gem(p,shade,Math.cos(a)*r,y,Math.sin(a)*r,.846,.452,.61);
   branch.rotation.order='YXZ';branch.rotation.y=-a;branch.rotation.z=-.785;
   for(let i=-1;i<=1;i++){
    const tilt=a+i*.115;
    spray(tilt,r-.378,y+.334,.186,.74+wild()*.18,i?shade:[0x44895d,0x549f59,0x82bd5b][k],.56+wild()*.266);
    spray(tilt+.104,r-.697,y+1.051,.202,.66+wild()*.088,shade,.51+wild()*.264)
   }
  }
 }else{
  for(let k=0;k<3;k++)for(let j=0;j<13;j++){
   const a=(j+fleck()*.67)*tau/13+k*1.11,r=[1.281,1.102,.65][k]+fleck()*.336;
   const h=2.189+k*.891+fleck()*.85;
   const color=[[0x398752,0x449c4f],[0x6ebc53,0x539e39],[0x88c33d,0xa5d641]][k][j%2];
   const branch=gem(p,color,Math.cos(a)*r,h,Math.sin(a)*r,.93,.61+wild()*.36,1.078,1);
   branch.rotation.order='YXZ';branch.rotation.y=-a;branch.rotation.z=wild()*.6-.3;
   for(let l=0;l<7;l++){
    const t=a+(wild()-.5)*.78;
    spray(t,r+.11,h+.348*(wild()-.26),.074+wild()*.09,.289+wild()*.239,l%2?color:[0x6eae45,0x8fc749,0xbbdb52][k],.292*wild()-.16)
   }
   for(let f of [fleck()*.31-.155]){
    let l=gem(p,j%2?0xadd848:0x87cc47,Math.cos(a+f)*(r+.398),h+.097,Math.sin(a+f)*(r+.398),.094,.231,.169);
    l.rotation.order='YXZ';l.rotation.y=-a;l.rotation.x=f*6
   }
  }
 }
 if(pine)for(let i=1;i<tips.length;i+=3)tips[i]=1.06+.85*(tips[i]-.55);
 shape(p,geometry(tips,faces,colors),white,0,0,0);
 for(let j=0;j<7;j++)tuft(p,.402*Math.cos(j),.014,.402*Math.sin(j),.39)
}
function apple(p,c,x,y,z){
 const a=group(p,x,y,z);a.rotation.y=Math.atan2(x,z);
 oval(a,c,0,0,0,.303,.28,.281,8);
 rod(a,timber,[0,.11,0],[.035,.203,0],.017,4);
 gem(a,0xb5d942,-.068,.167,0,.224,.085,.119).rotation.z=-.416;
 oval(a,0xffb581,-.067,.054,.112,.051,.066,.027,6)
}
function cottageFinish(p,f){
 const g=group(p,0,0,f);
 for(let i=-1;i<=1;i++){
  box(g,i?0xf7be74:0xffce83,0,2.981+(i+1)*.21,.029,4.917-(i+1)*.74,.033,.032)
 }
 for(let k of [-1,1]){
  for(let j=0;j<6;j++)box(g,j%2?0xc8824e:0xdf9558,k*(.886+j*.279),2.664,.144,.106,.26,.324);
  // Keep the climbing roses in front of the corner posts and below the eaves.
  const vine=group(g,k*2.888,0,.206);
  for(const side of [-1,1])box(vine,0xbf7643,.115*side,1.58,0,.038,1.88,.048);
  for(let j=0;j<6;j++)box(vine,honey,0,.79+.317*j,.022,.311,.046,.04);
  const stem=t=>[k*.083*Math.sin(t*.79),.774+t*.13,.086];
  for(let j=0;j<13;j++){
   const a=stem(j),b=stem(j+1),side=j%2?1:-1;
   rod(vine,0x32704a,a,b,.027,6);
   const leaf=gem(vine,[0x367e48,0x62a347,0x33855b][j%3],a[0]+.062*side,a[1]+.044,.128,.137,.26,.081,1);
   leaf.rotation.z=-.74*side;
   if(j%3===0)daisy(vine,a[0],a[1]+.057,.193,.096,j%2?0xff927d:0xffedb0)
  }
  for(let j=-2;j<=2;j++)daisy(g,k*1.897+j*.172,1.117,.492,.108,j%2?0xf25045:0xffd848);
  for(let j=0;j<9;j++){
   let x=k*(1.418+.145*j),y=.758+fleck()*.163;
   gem(g,0x71ab3c,x,y,.575,.286,.391,.23);
   if(j%2)daisy(g,x,y,.727,.128,0xffedad)
  }
  box(g,0x824031,k*.956,2.51,.884,.071,.116,.102)
 }
 for(let i=-2;i<=2;i++){
  const h=2.411+.021*i*i;
  rod(g,timber,[i*.389-.196,h-i*.018,.993],[i*.389+.196,h+i*.018,.993],.013,5);
  tube(g,[0xe75a35,0xffbe27,0x20907c,0xffbe27,0xe75a35][i+2],i*.389,h-.155,.993,.155,.008,.297,4)
 }
}
function barnFinish(p,f){
 const g=group(p,0,0,f);
 for(let s of [-1,1]){
  for(let i=0;i<4;i++)box(g,cream,s*(.976+.423*i),3.013,.178,.128,.296,.28);
  lantern(g,s*1.606,2.205,.182)
 }
 box(g,timber,0,2.938,.261,.649,.649,.091,pi*.25);
 for(let s of [-1,1])gem(g,0xf5c457,s*.096,2.991,.333,.15,.281,.083).rotation.z=-.785*s;
 rod(g,cream,[0,2.762,.34],[0,2.99,.34],.017)
}
function fancyRug(g,x,z,w,d){
 for(let s of [-1,1]){
  box(g,0xffc949,x,.063,z+s*(d/2-.248),w-.317,.013,.024);
  box(g,0xffc949,x+s*(w/2-.257),.063,z,.026,.011,d-.469);
  for(let i=-2;i<=2;i++){
   box(g,cream,x+i*w*.139,.061,z+s*(d*.5-.419),.106,.014,.106).rotation.y=pi*.25
  }
 }
 for(let i=0;i<8;i++){
  const t=i*pi/4;
  oval(g,0x62ba99,x+.295*Math.cos(t),.067,z+.295*Math.sin(t),.363,.019,.141,8).rotation.y=-t
 }
 tube(g,0xffbf45,x,.071,z,.146,.146,.019,12)
}
function cosyHouse(g){
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const x=-2.862+s*(.887+j*.151);
   tube(g,j%2?0xf57047:0xff9162,x,2.388,-3.692,.147,.115,2.01,9);
   tube(g,honey,x,2.082,-3.692,.152,.152,.145,9)
  }
  if(s<0)pot(g,s*1.203,0,-3.25,.693);
  
 }
 rod(g,timber,[-4.442,3.454,-3.672],[-1.298,3.454,-3.672],.053);

 for(let j=0;j<2;j++){
  rod(g,timber,[-.245,.097,-3.105+j*.083],[.239,.142,-3.074-j*.128],.09)
 }

}
function indoorBackdrop(){
 const c=document.createElement('canvas');c.width=512;c.height=512;
 const g=c.getContext('2d'),grad=g.createRadialGradient(250,214,90,250,214,366);
 grad.addColorStop(0,'#50787c');grad.addColorStop(.56,'#2d525c');grad.addColorStop(1,'#172f40');
 g.fillStyle=grad;g.fillRect(0,0,512,512);
 g.fillStyle='#ffffff08';
 for(let x=0;x<520;x+=32)for(let y=0;y<520;y+=32){
  g.beginPath();g.ellipse(x+((y/32)%2)*16,y,3,5,.65,0,tau);g.fill()
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex
}
const roomBackdrop=indoorBackdrop();
