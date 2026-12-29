'use strict';
// Practice rounds never modify daily care, high scores, or produce.
function woollyFriend(parent,inside,meadow=false){
 const x=inside?0:3.686,z=inside?-3.7:-1.044;
 const root=group(parent,x,0,z),fur=group(root),face=group(root,0,1.024,.608);
 const wool=0xfff4dc,foot=0x573930;
 const legs=[];
 for(const a of [-1,1])for(const b of [-1,1]){
  const leg=meadow?group(root,a*.253,.556,b*.327):fur;
  const x=meadow?0:a*.253,z=meadow?0:b*.327,y=meadow?-.556:0;
  tube(leg,foot,x,y+.281,z,.104,.082,.553,8);
  oval(leg,ink,x,y+.087,z,.212,.149,.235);
  if(meadow)legs.push([bake(leg,false,figurePaint),a*b])
 }
 oval(fur,wool,0,.787,0,1.143,1.101,1.466,14);
 for(let j=0;j<3;j++)for(let k=0;k<8;k++){
  const a=tau*(k+.33*j)/8;
  oval(fur,j%2?0xfff0d8:wool,.387*Math.cos(a),.827+.371*Math.sin(a),-.422+.422*j,.465,.46,.433,8)
 }
 oval(fur,wool,0,.866,-.794,.304);bake(fur,false,fleecePaint);
 oval(face,0x68463f,0,.016,.033,.741,.764,.649,16);
 oval(face,0xca8873,0,-.153,.297,.364,.215,.127);
 for(let s of [-1,1]){
  oval(face,foot,s*.412,.058,0,.331,.174,.194).rotation.z=s*.357;
  oval(face,0xe19582,s*.437,.062,.067,.222,.079,.094).rotation.z=s*.373;
  oval(face,0x301c20,s*.15,.049,.331,.104,.137,.069);
  oval(face,0x965639,s*.15,.042,.35,.09,.103,.054,8);
  oval(face,0x21191d,s*.15,.048,.366,.066,.093,.046,8);
  oval(face,0xe5a086,s*.227,-.04,.273,.084,.044,.047);
  oval(face,white,s*.15-.013,.082,.385,.034);
  oval(face,foot,s*.073,-.156,.352,.046);
  oval(face,wool,s*.176,.29,.164,.39,.341,.343)
 }
 oval(face,wool,0,.351,.237,.374,.311,.32);
 for(let j=-1;j<=1;j++)oval(face,wool,j*.112,.292,.381,.127,.139,.118,8);
 threadLine(face,foot,[[-.076,-.2,.348],[0,-.221,.341],[.076,-.2,.348]],.008,5);
 pasture.face(face,.15,.049,.342);
 if(meadow)return {root,face,legs};
 const shade=contact(parent,x,z,1.86,1.72);
 const s=spot('sheep',x,inside?-.45:1.56,1.54,1.68);s.anchor=root.position;s.livestock=true;
 return {s,root,shade,face,tick(t,sleepy){
  root.scale.y=root.scale.x*(sleepy?.72+.023*Math.sin(t*2.1):1);
  root.rotation.y=-.3+(sleepy?.024:.22)*Math.cos(t*.584);root.position.x=x+(sleepy?0:inside?.09:.377)*Math.sin(.3*t);
  shade.position.x=root.position.x;face.rotation.x=sleepy?.51:.14+.87*Math.max(0,Math.sin(.976*t));
  pasture.flick(face,t,1.13);
  face.rotation.z=.09*Math.sin(t*2);face.position.y=1.055-.397*face.rotation.x
 }}
}
function startChore(id,practice=false){
 if(!practice&&!ranch.owns(id))return;
 if(!practice&&(farm.feed!==farm.day||farm.pals[id].collected===farm.day))return petPanel(id);
 classic.startBarn(id,practice)
}
