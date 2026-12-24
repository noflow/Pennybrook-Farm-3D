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
 [-11.08,5.97,2.71,.52,17],[-2.553,3.329,2.63,.54,16],[-8.029,7.25,1.642,.81,15],
 [-1.898,6.904,2.466,.928,15],[-11.8,1.875,2.51,.564,11],[6.818,6.09,2.75,1.33,14],
 [19.719,-6.471,2.579,.612,18],[19.723,-1.225,2.73,.639,18]])flowerBorder(bed,x,z,w,d,n);
 for(let [x,z] of [[-14.3,3.84],[-10.782,2.745],[-6.71,-4.682],[-2.88,-6.707],[.928,-6.51],[2.911,.61],[20.59,-10.688],[20.369,2.273]]){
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
  if(Math.abs(x)<1.1||x<0&&z<5.94||x>0&&z<3.35)continue;
  tuft(bed,farmX+x,0,z,.111+fleck()*.153);
  if(i%7===0)daisy(bed,farmX+x,.176,z,.089,0xfffdeb)
 }
 bake(bed,false,foliage)
}
function dressTree(p,pine){
 if(pine){
  for(let k=0;k<3;k++)for(let j=0;j<13;j++){
   const a=j*tau/13+.26*k,r=.971-.148*k,y=.808+.936*k+fleck()*.192;
   const branch=gem(p,[0x33844f,0x4da55b,0x77b94b][k],Math.cos(a)*r,y,Math.sin(a)*r,.531,.792,.451);
   branch.rotation.order='YXZ';branch.rotation.y=-a;branch.rotation.z=.374
  }
 }else{
  for(let k=0;k<3;k++)for(let j=0;j<13;j++){
   const a=(j+fleck()*.67)*tau/13+k*1.11,r=[1.281,1.102,.65][k]+fleck()*.336;
   const h=2.189+k*.891+fleck()*.85;
   const color=[[0x398752,0x449c4f],[0x6ebc53,0x539e39],[0x88c33d,0xa5d641]][k][j%2];
   gem(p,color,Math.cos(a)*r,h,Math.sin(a)*r,.91,.815,.87,1);
   for(let f of [fleck()*.31-.155]){
    let l=gem(p,j%2?0xadd848:0x87cc47,Math.cos(a+f)*(r+.398),h+.097,Math.sin(a+f)*(r+.398),.094,.231,.169);
    l.rotation.order='YXZ';l.rotation.y=-a;l.rotation.x=f*6
   }
  }
 }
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
  for(let j=0;j<16;j++){
   const y=1.012+j*.143,x=k*(2.835-.214*Math.sin(j*.458));
   gem(g,j%3?0x328150:0x57993d,x,y,.178,.363,.426,.251,1);
   if(j%2===0)daisy(g,x,y,.316,.091,j%3?0xff887b:0xfff4cd)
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
  for(let y of [.493,2.12]){
   box(g,0x493438,s*1.174,y,.398,.5,.117,.071);
   for(let k of [-1,1])oval(g,0xd79951,s*1.17+k*.158,y,.451,.049,.05,.037,6)
  }
  for(let j=0;j<5;j++)box(g,0x951b1c,s*(.112+.25*j),1.337,.288,.017,2.42,.013);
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
  pot(g,s*1.203,0,-3.25,.693);
  
 }
 rod(g,timber,[-4.442,3.454,-3.672],[-1.298,3.454,-3.672],.053);
 for(let j=-2;j<=2;j++)for(let k=0;k<5;k++)if((j+k)%2===0){
  box(g,0xffe694,-3.125+j*.51,1.097,-2.088+k*.48,.186,.012,.186).rotation.y=.785
 }
 for(let j=0;j<2;j++){
  rod(g,timber,[-.245,.097,-3.105+j*.083],[.239,.142,-3.074-j*.128],.09)
 }
 for(let j=0;j<3;j++)box(g,[0xffc947,0x438999,0xd84833][j],3.712,1.019+j*.114,-.251,.583,.108,.37).rotation.y=.43*j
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
