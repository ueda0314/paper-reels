// Nisbett & Wilson (1977) stocking position effect
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,clamp,eio,eout,back,lerp,wpos,person}=K;
const store=new THREE.Group();scene.add(store);
// counter (legs ordered left->right along +x when seen from +z)
const CT=0.8;
rbox(3.4,0.1,0.9,0.04,mat(0xffffff,{roughness:.4}),V(0,CT-0.05,0),store);
rbox(3.3,CT-0.1,0.8,0.04,mat(0xe76f51),V(0,(CT-0.1)/2,0),store);
rbox(3.32,0.06,0.82,0.03,mat(0xf4a261),V(0,CT*0.55,0.01),store);
// back shelves with boxes (store feel)
const shelf=new THREE.Group();shelf.position.set(0,0,-1.9);store.add(shelf);
const boxCols=[0xe9c46a,0x2a9d8f,0xf4a261,0x8ecae6,0xb5838d,0x90be6d,0xffafcc];
for(let r=0;r<3;r++){rbox(4.6,0.05,0.5,0.02,mat(0xd9cbb3),V(0,0.6+r*0.65,0),shelf);
 for(let c=0;c<9;c++){const h=0.3+0.2*((c*7+r*3)%4)/3;rbox(0.36,h,0.34,0.04,mat(boxCols[(c+r*2)%7]),V(-2.0+c*0.5,0.625+r*0.65+h/2,0),shelf)}}
for(const x of [-2.3,2.3])rbox(0.06,2.2,0.5,0.02,mat(0xd9cbb3),V(x,1.1,0),shelf);
// leg display forms
const nylon=mat(0xc98f6b,{roughness:.32});
const prof=[[0.001,0],[0.04,0.0],[0.042,0.04],[0.05,0.12],[0.068,0.26],[0.072,0.33],[0.058,0.48],[0.06,0.52],[0.085,0.66],[0.1,0.82],[0.098,0.86],[0.001,0.865]].map(([r,y])=>new THREE.Vector2(r,y));
const legGeo=new THREE.LatheGeometry(prof,40);
const LX=[-1.08,-0.36,0.36,1.08],legs=[];
const baseM=mat(0x2b2d42,{roughness:.4});
const ringM=new THREE.MeshStandardMaterial({color:0xffd23f,emissive:0xffd23f,emissiveIntensity:0});
for(let i=0;i<4;i++){const g=new THREE.Group();g.position.set(LX[i],CT,0);store.add(g);
 mesh(new THREE.CylinderGeometry(0.17,0.19,0.04,32),baseM,V(0,0.02,0),g);
 const leg=new THREE.Group();leg.position.y=0.04;g.add(leg);
 mesh(legGeo,nylon,V(0,0.07,0),leg);
 const foot=mesh(new THREE.CapsuleGeometry(0.045,0.16,8,16),nylon,V(0,0.06,0.07),leg);foot.rotation.x=Math.PI/2;foot.scale.set(1.15,1,0.8);
 mesh(new THREE.CylinderGeometry(0.1,0.1,0.02,32),baseM,V(0,0.94,0),leg);
 const ring=mesh(new THREE.TorusGeometry(0.2,0.018,10,40),ringM,V(0,0.045,0),g);ring.rotation.x=Math.PI/2;ring.visible=false;
 legs.push({g,leg,ring})}
// bars behind legs
const BZ=-0.36,U=0.03;
const ghostM=new THREE.MeshStandardMaterial({color:0x9aa5b1,transparent:true,opacity:.45});
const barCols=[0x9aa5b1,0x9aa5b1,0xf4a261,0xe63946];
const bars=[],ghosts=[];
for(let i=0;i<4;i++){
 const gg=new THREE.Group();gg.position.set(LX[i],CT,BZ);store.add(gg);rbox(0.4,1,0.2,0.05,ghostM,V(0,0.5,0),gg);ghosts.push(gg);
 const bg=new THREE.Group();bg.position.set(LX[i],CT,BZ-0.02);store.add(bg);rbox(0.4,1,0.2,0.05,mat(barCols[i]),V(0,0.5,0),bg);bars.push(bg)}
const PCT=[12,17,31,40];
// people
const shopper=person({parent:store,seated:false,shirt:0x7b2cbf,pants:0x3d405b,hair:0x3a2a1a,pos:V(2.0,0,1.15),rotY:-0.5});
const inter=person({parent:store,seated:false,shirt:0x457b9d,pants:0x2b2d42,hair:0x222222,glasses:true,pos:V(3.15,0,0.75),rotY:0.25});
rbox(0.04,0.34,0.26,0.02,mat(0x8d6e63),V(-0.06,-0.12,0),inter.arms[1].hand);
rbox(0.045,0.28,0.2,0.01,mat(0xffffff),V(-0.08,-0.12,0),inter.arms[1].hand);
const SH=shopper.head,IH=inter.head;
const spot=new THREE.SpotLight(0xfff2cc,0,7,0.32,0.5);spot.position.set(1.4,3.6,1.6);spot.target=legs[3].g;store.add(spot);
const spotS=new THREE.SpotLight(0xffffff,0,7,0.35,0.6);spotS.position.set(2.4,4.2,2.2);spotS.target=shopper.g;store.add(spotS);
const C=V(0,1.25,0);
const SHOTS={
 hook:[V(0.2,1.7,7.4),V(0.1,1.25,0),V(0.3,1.6,6.6),V(0.1,1.25,0),'dark',36],
 hook2:[V(-0.8,2.0,7.6),V(0,1.3,0),V(0.6,1.9,7.2),V(0,1.35,0),'dark',38],
 title:[V(6.0,4.2,10.0),V(1.1,1.1,0.4),V(5.4,3.8,9.2),V(1.1,1.1,0.4),'cream',40],
 task:[V(1.4,3.8,11.2),V(1.45,1.6,0.6),V(1.3,3.6,10.4),V(1.45,1.6,0.6),'cream',40],
 trick:[V(0,1.6,7.0),V(0,1.25,0),V(0,1.55,6.5),V(0,1.25,0),'rose',38],
 pred:[V(0,2.6,7.6),V(0,1.35,0),V(0,2.5,7.2),V(0,1.35,0),'sky',38],
 result:[V(0,2.6,7.6),V(0,1.35,0),V(0.4,2.6,7.1),V(0,1.4,0),'mint',38],
 why:[V(-0.9,2.7,-1.6),V(1.9,2.25,1.2),V(-0.7,2.65,-1.45),V(1.9,2.3,1.25),'lav',40],
 deny:[V(-1.2,2.8,-1.7),V(2.5,2.25,1.0),V(-1.0,2.75,-1.6),V(2.5,2.3,1.0),'rose',42],
 meaning:[V(0.2,6.6,7.8),V(0.9,1.1,0.6),V(0.4,6.2,7.3),V(0.9,1.1,0.6),'dark',44],
 counter:[V(-0.2,2.8,-1.6),V(2.9,2.25,0.8),V(0,2.75,-1.5),V(2.95,2.3,0.8),'gray',36],
 end:[V(0.1,2.5,-0.9),V(1.95,2.15,1.15),V(0.3,2.45,-0.7),V(1.95,2.2,1.15),'dark',36],
};
const bub=(txt,head,at,u,dy=0.5)=>[txt,'',wpos(head).add(V(0,dy,0)),eout((u-at)/0.15),0,back((u-at)/0.3),true];
const lab=(txt,cls,w,at,u)=>[txt,cls,w,eout((u-at)/0.3),0,back((u-at)/0.35)];
const legTop=i=>V(LX[i],CT+1.15,0.05);
function setBars(h,show){bars.forEach((b,i)=>{b.visible=show;b.scale.set(1,Math.max(0.001,h[i]),1)})}
function update(id,u,t,s){
 const L={};
 shopper.pose(0,0.12,0.15);shopper.pose(1,0.12,0.15);inter.pose(0,0.12,0.15);inter.pose(1,0.6,1.5);
 SH.rotation.set(0,0,0);IH.rotation.set(0,0,0);
 shopper.g.visible=inter.g.visible=!['hook','hook2','trick','pred','result'].includes(id);
 shelf.visible=!['hook','hook2','meaning','end','cite','outro'].includes(id);
 legs.forEach(l=>{l.g.scale.setScalar(1);l.ring.visible=false;l.leg.rotation.y=0});ringM.emissiveIntensity=1.3;
 ghosts.forEach(g=>{g.visible=false});setBars([0,0,0,0],false);
 spot.intensity=0;spotS.intensity=0;
 if(id==='hook'){spot.intensity=30;legs.forEach((l,i)=>l.leg.rotation.y=0.3*Math.sin(t*0.8+i));
  L.q=['？','y',legTop(3),1,0,1]}
 if(id==='hook2'){spot.intensity=u>3.4?40:10;
  legs.forEach((l,i)=>l.g.scale.setScalar(Math.max(0.001,back((u-0.8-0.4*i)/0.35))));
  legs[3].ring.visible=u>3.4;
  L.l=lab('左端','',legTop(0),3.4,u);L.r=lab('右端\n3倍以上','red',legTop(3),3.4,u)}
 if(id==='title'){L.t=lab('Nisbett & Wilson (1977)','',V(0,2.35,0),0.3,u)}
 if(id==='task'){IH.rotation.y=0.3;inter.pose(0,0.12+0.5*Math.max(0,Math.sin(u*2)),0.4);
  L.c=lab('調査員','teal',wpos(IH).add(V(0,-0.75,0)),1.0,u);
  L.b=bub('一番品質がいいのは？',IH,3.2,u,0.5);
  SH.rotation.y=-0.4*Math.sin(clamp((u-1)/4)*Math.PI*2)}
 if(id==='trick'){legs.forEach((l,i)=>{L['s'+i]=lab('同じ商品','red',legTop(i),1.0+0.15*i,u)});
  for(let i=0;i<3;i++)L['e'+i]=lab('＝','y',V((LX[i]+LX[i+1])/2,CT+0.55,0.2),1.8+0.12*i,u)}
 if(id==='pred'||id==='result')legs.forEach(l=>l.g.scale.setScalar(0.5));
 if(id==='pred'){ghosts.forEach((g,i)=>{g.visible=true;g.scale.set(1,Math.max(0.001,25*U*back((u-1.3)/0.6)),1);
  L['p'+i]=lab('25%','',V(LX[i],CT+25*U+0.22,BZ),1.5,u)})}
 if(id==='result'){ghosts.forEach((g,i)=>{g.visible=u<1.0;g.scale.set(1,25*U,1)});
  setBars(PCT.map((p,i)=>p*U*back((u-1.0-0.4*i)/0.6)),true);
  PCT.forEach((p,i)=>{L['v'+i]=lab(p+'%',i===3?'red':'',V(LX[i],CT+p*U+0.22,BZ),1.1+0.4*i,u)});
  legs[3].ring.visible=u>4.4;L.x=lab('左端の\n3倍以上','y',V(LX[3],CT+0.25,0.5),4.4,u)}
 if(id==='why'){spotS.intensity=10;shopper.pose(0,u>0.6?1.5:0.12,u>0.6?0.15:0.15);SH.rotation.y=-0.15;
  legs[3].ring.visible=u>0.6;
  L.b=bub('これが一番良さそう',SH,0.8,u,0.45);
  L.z=lab('位置を挙げた人\n0人','red',V(1.6,1.0,1.0),3.4,u)}
 if(id==='deny'){IH.rotation.y=0.3;L.q=bub('位置のせいでは？',IH,0.2,u,0.5);
  SH.rotation.y=u>1.2?0.45*Math.sin((u-1.2)*9)*Math.exp(-(u-1.2)*1.2):0;
  L.a=bub('まさか',SH,1.2,u,0.45)}
 if(id==='meaning'){spot.intensity=30;spotS.intensity=12;legs[3].ring.visible=true;
  L.r=lab('語った理由\n「品質」','teal',wpos(SH).add(V(0.1,0.55,0)),0.4,u);
  L.p=lab('本当の原因\n「位置」？','red',legTop(3),2.5,u)}
 if(id==='counter'){inter.pose(0,1.2+0.2*Math.sin(u*3),0.6);IH.rotation.y=0.3;
  L.q=bub('一番品質がいいのは？',IH,0.2,u,0.5);
  L.c=lab('「違いがある」\n前提の質問？','y',wpos(IH).add(V(0.1,-0.65,0.1)),1.4,u)}
 if(id==='end'||id==='cite'||id==='outro'){spotS.intensity=16;spot.intensity=12;legs[3].ring.visible=true;SH.rotation.y=0.25*Math.sin(t*1.1);
  if(id==='end')L.q=lab('？','y',wpos(SH).add(V(0,0.5,0.1)),0.4,u)}
 return L;
}
return {SHOTS,update};
}
