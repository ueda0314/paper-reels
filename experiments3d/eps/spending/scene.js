// Dunn, Aknin & Norton (2008) spending money on others promotes happiness
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,clamp,eio,eout,back,lerp,wpos,person}=K;
const world=new THREE.Group();scene.add(world);
const PI=Math.PI;
// ---- campus backdrop
const campus=new THREE.Group();campus.position.set(0,0,-3.2);world.add(campus);
const bld=mat(0xe9d8c4),win=mat(0x8ecae6,{roughness:.2});
rbox(7.5,3.4,0.8,0.06,bld,V(0,1.7,-1.2),campus);
rbox(7.7,0.18,1.0,0.04,mat(0xb5838d),V(0,3.45,-1.2),campus);
for(let r=0;r<2;r++)for(let c=0;c<7;c++)rbox(0.55,0.7,0.06,0.03,win,V(-3+c*1.0,1.2+r*1.3,-0.78),campus);
rbox(1.0,1.4,0.08,0.03,mat(0x6d4c41),V(0,0.7,-0.76),campus);
const trunkM=mat(0x8d6e63),leafM=mat(0x90be6d,{roughness:.8}),leafM2=mat(0x6a994e,{roughness:.8});
for(const [x,z,s] of [[-3.0,0.6,1],[3.1,0.5,1.1],[-4.4,-0.2,0.9],[4.5,-0.3,0.95]]){
 const t=new THREE.Group();t.position.set(x,0,z);t.scale.setScalar(s);campus.add(t);
 mesh(new THREE.CylinderGeometry(0.1,0.14,1.2,16),trunkM,V(0,0.6,0),t);
 mesh(new THREE.SphereGeometry(0.62,32,24),leafM,V(0,1.55,0),t);mesh(new THREE.SphereGeometry(0.45,32,24),leafM2,V(0.35,1.35,0.2),t);mesh(new THREE.SphereGeometry(0.42,32,24),leafM2,V(-0.3,1.9,0.1),t)}
const bench=new THREE.Group();bench.position.set(-1.9,0,0.4);campus.add(bench);
rbox(1.4,0.08,0.45,0.03,mat(0xc08552),V(0,0.45,0),bench);rbox(1.4,0.4,0.06,0.03,mat(0xc08552),V(0,0.75,-0.2),bench);
for(const x of [-0.6,0.6])rbox(0.06,0.45,0.4,0.02,mat(0x2b2d42),V(x,0.22,0),bench);
// sun / moon
const sunM=new THREE.MeshStandardMaterial({color:0xffd166,emissive:0xffb703,emissiveIntensity:0.8});
const sunS=mesh(new THREE.SphereGeometry(0.45,32,24),sunM,V(-2.6,5.2,-5),world);sunS.castShadow=false;
const moonM=new THREE.MeshBasicMaterial({color:0xfff3c4,fog:false});
const moon=mesh(new THREE.SphereGeometry(0.35,32,24),moonM,V(2.1,2.9,-4),world);moon.castShadow=false;
// ---- props
// money: a small fanned stack of banknotes (canvas-textured)
const billTex={};
function billMat(txt){if(billTex[txt])return billTex[txt];
 const c=document.createElement('canvas');c.width=512;c.height=240;const x=c.getContext('2d');
 x.fillStyle='#8cc084';x.fillRect(0,0,512,240);x.strokeStyle='#3f7d4e';x.lineWidth=14;x.strokeRect(14,14,484,212);
 x.lineWidth=4;x.strokeRect(34,34,444,172);
 x.fillStyle='#d8efcf';x.beginPath();x.ellipse(256,120,78,70,0,0,PI*2);x.fill();
 x.fillStyle='#2f6b3f';x.font='900 92px JP, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,256,124);
 x.font='900 40px JP, sans-serif';x.fillText(txt,90,74);x.fillText(txt,422,170);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 return billTex[txt]=new THREE.MeshStandardMaterial({map:t,roughness:.7})}
const billEdge=mat(0x7fb07a,{roughness:.7});
function envelope(parent,s=1,txt='$',n=3){const g=new THREE.Group();(parent||world).add(g);g.scale.setScalar(s);
 const m=billMat(txt);
 for(let i=0;i<n;i++){const b=new THREE.Group();g.add(b);b.position.set(0.03*(i-(n-1)/2),-0.01*i,-0.006*i);b.rotation.z=0.12*(i-(n-1)/2);
  rbox(0.5,0.235,0.008,0.003,billEdge,V(0,0,0),b);
  const f=mesh(new THREE.PlaneGeometry(0.49,0.225),m,V(0,0,0.0045),b);f.castShadow=false;
  const k=mesh(new THREE.PlaneGeometry(0.49,0.225),m,V(0,0,-0.0045),b);k.rotation.y=PI;k.castShadow=false}
 return g}
const heartShape=(()=>{const s=new THREE.Shape();s.moveTo(0,-0.5);s.bezierCurveTo(-0.15,-0.32,-0.55,-0.1,-0.5,0.18);s.bezierCurveTo(-0.45,0.45,-0.12,0.5,0,0.25);s.bezierCurveTo(0.12,0.5,0.45,0.45,0.5,0.18);s.bezierCurveTo(0.55,-0.1,0.15,-0.32,0,-0.5);return s})();
const heartGeo=new THREE.ExtrudeGeometry(heartShape,{depth:0.18,bevelEnabled:true,bevelThickness:0.06,bevelSize:0.05,bevelSegments:4,curveSegments:24});heartGeo.center();
const heartM=new THREE.MeshStandardMaterial({color:0xff4d6d,emissive:0xff4d6d,emissiveIntensity:0.25,roughness:.35});
function heart(s){const h=mesh(heartGeo,heartM,V(0,0,0),world);h.scale.setScalar(s);h.visible=false;return h}
function giftBox(parent,pos,s=1){const g=new THREE.Group();g.position.copy(pos);g.scale.setScalar(s);parent.add(g);
 rbox(0.3,0.24,0.3,0.03,mat(0xe63946),V(0,0,0),g);rbox(0.32,0.05,0.06,0.01,mat(0xffd166),V(0,0,0),g);rbox(0.06,0.05,0.32,0.01,mat(0xffd166),V(0,0.0,0),g);
 rbox(0.06,0.25,0.31,0.01,mat(0xffd166),V(0,0,0),g);rbox(0.31,0.25,0.06,0.01,mat(0xffd166),V(0,0,0),g);
 for(const r of [-0.6,0.6]){const b=mesh(new THREE.TorusGeometry(0.05,0.018,8,20),mat(0xffd166),V(r*0.06,0.15,0),g);b.rotation.z=r}
 return g}
// ---- people (rotY=PI/2 faces camera, 0 faces -x, PI faces +x)
const A=person({parent:world,seated:false,shirt:0x2a9d8f,pants:0x3d405b,hair:0x3a2a1a,pos:V(-1.4,0,0),rotY:PI/2});
const B=person({parent:world,seated:false,shirt:0xf4a261,pants:0x2b2d42,hair:0x222222,pos:V(1.4,0,0),rotY:PI/2});
const F=person({parent:world,seated:false,shirt:0x7b2cbf,pants:0x3d405b,hair:0x5c3d2e,pos:V(2.6,0,0.2),rotY:PI});
const E=person({parent:world,seated:false,shirt:0x457b9d,pants:0x2b2d42,hair:0x222222,glasses:true,pos:V(0.8,0,0),rotY:0});
rbox(0.04,0.34,0.26,0.02,mat(0x8d6e63),V(-0.06,-0.12,0),E.arms[1].hand);
rbox(0.045,0.28,0.2,0.01,mat(0xffffff),V(-0.08,-0.12,0),E.arms[1].hand);
// hand-held items
const envA=envelope(A.arms[0].hand,0.9);envA.position.set(-0.08,-0.2,0);envA.rotation.set(-PI/2,0,PI/2);
const envB=envelope(B.arms[1].hand,0.9);envB.position.set(-0.08,-0.2,0);envB.rotation.set(-PI/2,0,PI/2);
const cup=new THREE.Group();A.arms[1].hand.add(cup);cup.position.set(-0.05,-0.2,0);
mesh(new THREE.CylinderGeometry(0.07,0.055,0.2,24),mat(0xffffff),V(0,0,0),cup);mesh(new THREE.CylinderGeometry(0.075,0.075,0.07,24),mat(0x8d6e63),V(0,0.01,0),cup);mesh(new THREE.CylinderGeometry(0.072,0.072,0.02,24),mat(0x3d2b1f),V(0,0.11,0),cup);
const bag=new THREE.Group();world.add(bag);
rbox(0.4,0.42,0.2,0.02,mat(0x8ecae6),V(0,0.21,0),bag);const hd=mesh(new THREE.TorusGeometry(0.1,0.015,8,20,PI),mat(0x2b2d42),V(0,0.42,0),bag);
const giftB=giftBox(B.arms[0].hand,V(-0.18,-0.18,0),0.9);
const donate=new THREE.Group();world.add(donate);donate.position.set(2.5,0,0.5);
rbox(0.5,0.6,0.4,0.03,mat(0xffd166),V(0,0.3,0),donate);rbox(0.24,0.03,0.06,0.01,mat(0x2b2d42),V(0,0.61,0),donate);
mesh(geoHeart2(),heartM,V(0,0.33,0.21),donate).scale.setScalar(0.24);
function geoHeart2(){return heartGeo}
const phA=rbox(0.05,0.18,0.09,0.02,mat(0x2b2d42),V(-0.05,-0.12,0),A.arms[0].hand);
const phB=rbox(0.05,0.18,0.09,0.02,mat(0x2b2d42),V(-0.05,-0.12,0),B.arms[1].hand);
// floating envelopes
const env1=envelope(world,1),env2=envelope(world,2.2,'$5',1),env3=envelope(world,2.2,'$20',1),envEnd=envelope(world,1);
// hearts
const hB=heart(0.32),hearts=[0,1,2,3].map(()=>heart(0.18));
// ---- bars
const barGrp=new THREE.Group();world.add(barGrp);
function bar(x,col){const g=new THREE.Group();g.position.set(x,0,0);barGrp.add(g);const m=mat(col);rbox(0.5,1,0.3,0.05,m,V(0,0.5,0),g);g.m=m;return g}
const PX=[-1.8,-0.72,0.72,1.8],PU=0.017;
const pBars=[bar(PX[0],0x2a9d8f),bar(PX[1],0xe63946),bar(PX[2],0xffb703),bar(PX[3],0xd9cbb3)];
const PN=[69,40,94,15];
// result bars (around a zero line)
const ZY=1.35,RU=3.4;
const zline=rbox(2.8,0.04,0.34,0.02,mat(0x2b2d42),V(0,ZY,0),barGrp);
const rUp=new THREE.Group(),rDn=new THREE.Group();rUp.position.set(0.55,ZY,0);rDn.position.set(-0.55,ZY,0);barGrp.add(rUp,rDn);
const rUpM=mat(0xe63946),rDnM=mat(0x2a9d8f);
rbox(0.7,1,0.3,0.05,rUpM,V(0,0.5,0),rUp);rbox(0.7,1,0.3,0.05,rDnM,V(0,-0.5,0),rDn);
// ---- globe with 136 country pins
const globe=new THREE.Group();globe.position.set(0,1.45,0);globe.scale.setScalar(0.88);world.add(globe);
mesh(new THREE.SphereGeometry(1.0,64,48),mat(0x8ecae6,{roughness:.5}),V(0,0,0),globe);
const landM=mat(0x90be6d,{roughness:.8});
for(const [la,lo,r] of [[45,-100,0.42],[-15,-60,0.36],[10,20,0.4],[50,20,0.3],[45,90,0.5],[-25,135,0.3],[20,78,0.25]]){
 const a=la*PI/180,b=lo*PI/180,pp=V(Math.cos(a)*Math.sin(b),Math.sin(a),Math.cos(a)*Math.cos(b));
 const m=mesh(new THREE.SphereGeometry(r,32,16),landM,pp.clone().multiplyScalar(0.93),globe);m.scale.set(1,1,0.35);m.lookAt(pp.clone().multiplyScalar(5).add(globe.position))}
const pinR=new THREE.MeshStandardMaterial({color:0xe63946,emissive:0xe63946,emissiveIntensity:0.3}),pinG=mat(0x9aa5b1);
const pins=[];const ga=PI*(3-Math.sqrt(5));
for(let i=0;i<136;i++){const y=1-2*(i+0.5)/136,r=Math.sqrt(1-y*y),th=ga*i;const pp=V(r*Math.cos(th),y,r*Math.sin(th));
 const k=(i*37)%136;const p=mesh(new THREE.SphereGeometry(0.045,12,8),pinG,pp.multiplyScalar(1.02),globe);p.castShadow=false;pins[k]=p}
const SHOTS={
 hook:[V(0,1.5,4.2),V(0,1.5,0),V(0,1.5,3.6),V(0,1.5,0),'dark',36],
 hook2:[V(0,1.4,10),V(0,1.25,0),V(0.2,1.4,9.4),V(0.1,1.25,0),'dark',40],
 title:[V(5.2,4.0,10.5),V(0,1.4,-1),V(4.4,3.5,9.6),V(0,1.4,-1),'cream',40],
 task:[V(0,1.5,10),V(0.05,1.25,0),V(0.2,1.45,9.4),V(0.05,1.25,0),'cream',40],
 split:[V(0.3,1.5,10.5),V(0.3,1.25,0),V(0.4,1.45,10),V(0.3,1.25,0),'cream',40],
 measure:[V(0,1.5,10),V(0,1.25,0),V(0,1.45,9.5),V(0,1.25,0),'dark',40],
 pred:[V(0,1.4,12),V(0,1.2,0),V(0,1.4,11.5),V(0,1.2,0),'sky',40],
 result:[V(0,1.7,9.6),V(0,1.35,0),V(0,1.7,9.0),V(0,1.4,0),'mint',38],
 amount:[V(0,1.6,7.4),V(0,1.55,0),V(0,1.6,7.0),V(0,1.55,0),'lav',38],
 meaning:[V(1.3,1.5,8.5),V(2.0,1.25,0),V(1.4,1.45,8.0),V(2.0,1.25,0),'rose',40],
 world:[V(0,1.5,8.2),V(0,1.45,0),V(0,1.5,7.6),V(0,1.45,0),'sky',38],
 kids:[V(0,1.7,9.6),V(0,1.35,0),V(0,1.7,9.0),V(0,1.4,0),'cream',38],
 end:[V(-1.4,1.5,7.4),V(-1.4,1.3,0),V(-1.3,1.5,6.8),V(-1.4,1.3,0),'dark',38],
};
const lab=(txt,cls,w,at,u)=>[txt,cls,w,eout((u-at)/0.3),0,back((u-at)/0.35)];
const bubW=(txt,w,at,u)=>[txt,'',w,eout((u-at)/0.15),0,back((u-at)/0.3),true];
const bub=(txt,head,at,u,dy=0.5)=>bubW(txt,wpos(head).add(V(0,dy,0)),at,u);
const pop=(u,at,d=0.35)=>Math.max(0.001,back((u-at)/d));
function reset(){
 for(const P of [A,B,F,E]){P.pose(0,0.12,0.15);P.pose(1,0.12,0.15);P.head.rotation.set(0,0,0);P.g.visible=false;P.g.position.y=0}
 A.g.position.set(-1.4,0,0);A.g.rotation.y=PI/2;B.g.position.set(1.4,0,0);B.g.rotation.y=PI/2;F.g.position.set(2.6,0,0.2);F.g.rotation.y=PI;E.g.position.set(0.8,0,0);E.g.rotation.y=0;
 campus.visible=false;sunS.visible=false;moon.visible=false;globe.visible=false;
 for(const o of [envA,envB,cup,bag,giftB,donate,phA,phB,env1,env2,env3,envEnd,hB,...hearts,barGrp])o.visible=false;
 envA.scale.setScalar(0.9);envB.scale.setScalar(0.9);giftB.scale.setScalar(0.9);
 pBars.forEach(b=>{b.visible=false;b.scale.set(1,0.001,1)});zline.visible=false;rUp.visible=rDn.visible=false;
 rUpM.color.set(0xe63946);rDnM.color.set(0x2a9d8f);
 heartM.emissiveIntensity=0.25;
}
function holdOut(P,i,on){if(on)P.pose(i,1.1,0.5)}
function phone(P,i){P.pose(i,2.3,2.4)}
function update(id,u,t,s){
 const L={};reset();
 if(id==='hook'){env1.visible=true;env1.position.set(0,1.5+0.05*Math.sin(t*2),0);env1.rotation.set(0.15,0.6*Math.sin(t*0.9),0.05*Math.sin(t*1.3));env1.scale.setScalar(1.6);
  L.q=lab('？','y',V(0.55,1.85,0),1.2,u);L.d=lab('5ドル / 20ドル','',V(0,1.15,0),1.2,u)}
 if(id==='hook2'){A.g.visible=B.g.visible=true;A.g.position.x=-0.9;B.g.position.x=0.9;envA.visible=envB.visible=true;
  holdOut(A,0,true);holdOut(B,1,true);envA.scale.setScalar(0.9*pop(u,0.6));envB.scale.setScalar(0.9*pop(u,1.0));
  if(u>3.6){B.g.position.y=0.25*Math.abs(Math.sin((u-3.6)*5))*Math.exp(-(u-3.6)*0.6);hB.visible=true;hB.position.copy(wpos(B.head).add(V(0.45,0.3,0.3)));hB.scale.setScalar(0.28*pop(u,3.6));hB.rotation.y=0.5*Math.sin(t*2)}
  L.a=lab('自分のため','teal',V(-0.9,1.1,0.5),3.6,u);L.b=lab('他人のため','red',V(0.9,1.1,0.5),3.6,u)}
 if(id==='title'){campus.visible=true;A.g.visible=B.g.visible=E.g.visible=true;
  A.g.position.set(-1.5,0,0.4);A.g.rotation.y=PI*0.62;B.g.position.set(1.6,0,0.3);B.g.rotation.y=PI*0.4;E.g.position.set(0,0,-0.3);E.g.rotation.y=PI/2;
  L.t=lab('Dunn, Aknin & Norton (2008)','',V(0,2.7,0),0.3,u)}
 if(id==='task'){campus.visible=true;sunS.visible=true;A.g.visible=E.g.visible=true;
  A.g.position.set(-0.75,0,0);A.g.rotation.y=PI*0.85;E.g.position.set(0.85,0,0);E.g.rotation.y=PI*0.15;
  E.pose(1,0.6,1.5);
  L.q=bub('今どのくらい幸せ？',E.head,0.4,u,0.42);
  const k=eio((u-2.2)/1.0);E.pose(0,u>1.8&&u<3.4?1.2:0.12,0.4);A.pose(0,u>2.6?1.1:0.12,0.5);
  env1.visible=u>1.8;env1.scale.setScalar(0.9);
  if(env1.visible){const p0=wpos(E.arms[0].hand).add(V(0,-0.15,0.05)),p1=wpos(A.arms[0].hand).add(V(0,-0.15,0.05));env1.position.lerpVectors(p0,p1,k);env1.rotation.set(0,0,0);env1.position.y+=0.25*Math.sin(PI*k)}
  L.f=lab('5ドル','y',V(-0.75,0.75,0.6),3.6,u);L.o=lab('か','',V(0,0.75,0.6),3.8,u);L.g=lab('20ドル','y',V(0.75,0.75,0.6),4.0,u)}
 if(id==='split'){campus.visible=true;sunS.visible=true;A.g.visible=B.g.visible=true;envA.visible=true;envB.visible=true;
  A.g.position.set(-1.1,0,0.2);B.g.position.set(0.8,0,0.2);
  holdOut(A,0,true);holdOut(B,1,true);
  L.a=lab('自分のため','teal',wpos(A.head).add(V(0,0.42,0)),1.0,u);
  cup.visible=u>2.0;cup.scale.setScalar(pop(u,2.0));if(u>2.0)A.pose(1,0.9,1.3);
  bag.visible=u>2.6;bag.position.set(-1.6,0,0.7);bag.scale.setScalar(pop(u,2.6));
  L.a1=lab('自分へのごほうび','',V(-1.0,0.6,0.9),2.6,u);
  L.b=lab('他人のため','red',wpos(B.head).add(V(0,0.42,0)),4.2,u);
  if(u>4.2){B.pose(0,1.2,0.4);giftB.visible=true;giftB.scale.setScalar(0.9*pop(u,4.3))}
  F.g.visible=u>4.8;F.g.position.set(1.85,0,0.25);F.g.scale.setScalar(pop(u,4.8));
  donate.visible=u>5.6;donate.position.set(-0.1,0,1.1);donate.scale.setScalar(pop(u,5.6));
  L.p=lab('プレゼント','',V(1.35,0.6,0.7),4.8,u);L.d=lab('寄付','',V(-0.1,0.95,1.1),5.6,u)}
 if(id==='measure'){moon.visible=true;A.g.visible=B.g.visible=true;phA.visible=phB.visible=true;
  A.g.position.set(-0.9,0,0);B.g.position.set(0.9,0,0);phone(A,0);phone(B,1);
  L.n=lab('夜','y',V(2.1,2.3,-4),0.2,u);
  L.q=bubW('今の幸福度は？',V(0,2.3,0),1.4,u)}
 if(id==='pred'){barGrp.visible=true;
  pBars.forEach((b,i)=>{const at=i<2?1.2+0.4*i:5.6+0.4*(i-2);b.visible=true;b.scale.set(1,Math.max(0.001,PN[i]*PU*back((u-at)/0.6)),1);
   L['v'+i]=lab(PN[i]+'人',i===0||i===2?'red':'',V(PX[i],PN[i]*PU+0.25,0.2),at+0.1,u);
   L['n'+i]=lab(['自分のため','他人のため','20ドル','5ドル'][i],'',V(PX[i],-0.12,0.4),at,u)});
  L.h1=lab('使いみち','teal',V(-1.2,2.4,0),0.6,u);L.h2=lab('金額','y',V(1.2,2.4,0),5.0,u);
  L.s=lab('109人の予想','',V(0,2.6,0),0.3,u)}
 if(id==='result'||id==='kids'){barGrp.visible=true;zline.visible=true;
  const R=id==='result',vd=R?0.19:0.24,vu=R?0.18:0.26,at=R?3.6:4.6;
  const kd=back((u-(R?1.0:1.2))/0.6),ku=back((u-(R?1.6:1.8))/0.6);
  rDn.visible=rUp.visible=true;rDn.scale.set(1,Math.max(0.001,vd*RU*kd),1);rUp.scale.set(1,Math.max(0.001,vu*RU*ku),1);
  L.z=lab('平均','',V(-1.35,ZY+0.15,0.2),0.3,u);
  L.d=lab(R?'自分のため':'自分に買った','teal',V(-0.55,ZY+0.25,0.3),R?1.0:1.2,u);L.u=lab(R?'他人のため':'子どもに買った','red',V(0.55,ZY-0.25,0.3),R?1.6:1.8,u);
  if(u>at){hB.visible=true;hB.position.set(0.55,ZY+vu*RU+0.35+0.05*Math.sin(t*3),0.1);hB.scale.setScalar(0.26*pop(u,at));hB.rotation.y=0.5*Math.sin(t*2)}
  L.w=lab(R?'夜の幸福度が\n高かった':'気分が\n良くなった','y',V(0.6,ZY-0.75,0.3),at,u);
  if(!R)L.n=lab('カナダ・南アフリカ 200人','',V(-0.8,2.35,0),0.3,u)}
 if(id==='world'){globe.visible=true;globe.rotation.y=-0.4+0.12*t;
  pins.forEach((p,i)=>{const st=0.6+2.4*(i/pins.length);p.scale.setScalar(pop(u,st,0.25));p.material=(i<120&&u>5.5+1.0*(i/120))?pinR:pinG});
  L.a=lab('136か国','',V(-0.95,0.7,0.8),3.2,u);L.b=lab('120か国で\n同じ傾向','red',V(0.95,0.7,0.8),5.5,u)}
 if(id==='amount'){env2.visible=env3.visible=true;
  env2.position.set(-0.7,1.55+0.04*Math.sin(t*2),0);env3.position.set(0.7,1.55+0.04*Math.sin(t*2+1),0);
  env2.scale.setScalar(2.0*pop(u,0.5));env3.scale.setScalar(2.0*pop(u,1.3));env2.rotation.y=0.25;env3.rotation.y=-0.25;
  L.a=lab('5ドル','y',V(-0.7,1.05,0.3),0.6,u);L.b=lab('20ドル','y',V(0.7,1.05,0.3),1.4,u);
  L.e=lab('＝','',V(0,1.55,0.3),2.6,u);L.n=lab('差なし','red',V(0,1.95,0.3),2.6,u)}
 if(id==='meaning'){campus.visible=true;sunS.visible=true;B.g.visible=F.g.visible=true;
  B.g.position.set(1.4,0,0);B.g.rotation.y=PI*0.85;F.g.position.set(2.6,0,0.1);F.g.rotation.y=PI*0.12;
  B.pose(0,1.2,0.4);giftB.visible=true;F.pose(1,u>1.0?1.0:0.12,0.4);
  hearts.forEach((h,i)=>{const st=0.4+0.5*i;h.visible=u>st;const q=(u-st)/3;h.position.set(2.0+0.45*Math.sin(i*2.1)+0.1*Math.sin(t*2+i),1.55+0.75*clamp(q),0.4+0.2*Math.cos(i));h.scale.setScalar(0.18*pop(u,st));h.rotation.y=Math.sin(t*2+i)});
  L.m=lab('金額より','',V(0.85,2.2,0),0.4,u);L.c=lab('使いみち','red',V(3.15,2.2,0),2.4,u)}
 if(id==='end'||id==='cite'||id==='outro'){A.g.visible=true;A.g.position.set(-1.4,0,0);envA.visible=true;holdOut(A,0,true);A.head.rotation.y=0.25*Math.sin(t*1.1);
  if(id==='end')L.q=lab('？','y',wpos(A.head).add(V(0.45,0.25,0.1)),0.4,u)}
 return L;
}
return {SHOTS,update};
}
