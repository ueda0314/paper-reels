// Nunes & Drèze (2006) endowed progress effect: car-wash loyalty cards -> EV充電は「また来る理由」
import {kit,parkingSet} from '../_ev/common.js';
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const P=kit(K);
// ---------- car wash
const cw=new THREE.Group();scene.add(cw);
const wallM=mat(0xffffff,{roughness:.6}),blueM=mat(0x457b9d,{roughness:.5});
rbox(2.4,0.2,1.9,0.05,blueM,V(0,2.0,0),cw);rbox(2.4,1.9,0.12,0.03,wallM,V(0,1.0,-0.9),cw);
for(const x of [-1.15,1.15])rbox(0.14,1.95,0.14,0.04,blueM,V(x,1.0,0.88),cw);
P.plane(P.textTex('洗車',{w:512,h:200,bg:'#ffffff',fg:'#1d3557',size:150}),1.0,0.39,cw,V(0,2.32,0.6)).rotation.x=-0.15;
rbox(1.0,0.4,0.06,0.03,mat(0xffffff),V(0,2.32,0.55),cw).visible=false;
const brushes=[];for(const x of [-0.45,0.45]){const b=new THREE.Group();b.position.set(x,1.0,-0.55);cw.add(b);
 mesh(new THREE.CylinderGeometry(0.22,0.22,1.6,24),mat(0x48cae4,{roughness:.9}),V(0,0,0),b);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;rbox(0.05,1.6,0.12,0.02,mat(0x0096c7,{roughness:.9}),V(Math.cos(a)*0.22,0,Math.sin(a)*0.22),b).rotation.y=-a}
 brushes.push(b)}
const bubM=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.85,roughness:.2});
const bubs=[];for(let i=0;i<16;i++){const m=mesh(new THREE.SphereGeometry(0.06+0.04*(i%3),16,12),bubM,V(0,0,0),cw);m.castShadow=false;bubs.push(m)}
const wcar=P.car(cw,0xe76f51);wcar.g.position.set(-2.5,0,0.1);
// ---------- crowd of 300
const cr=new THREE.Group();scene.add(cr);
const N=300,COLS=20;const bodyG=new THREE.CapsuleGeometry(0.035,0.06,4,8),headG=new THREE.SphereGeometry(0.035,10,8);
const bodyI=new THREE.InstancedMesh(bodyG,mat(0xffffff),N),headI=new THREE.InstancedMesh(headG,mat(0xffdcbf),N);cr.add(bodyI,headI);
const CA=new THREE.Color(0x2a9d8f),CB=new THREE.Color(0xf4a261),CN=new THREE.Color(0x8d99ae);
const dm=new THREE.Object3D();
function setCrowd(u,split){for(let i=0;i<N;i++){const c=i%COLS,r=Math.floor(i/COLS);const k=Math.max(0.001,back((u-0.3-0.004*i)/0.3));
 const x=(c-(COLS-1)/2)*0.14+(split&&c>=COLS/2?0.18:0)-(split&&c<COLS/2?0.18:0),z=(r-7)*0.14;
 dm.position.set(x,0.08*k,z);dm.scale.setScalar(k);dm.updateMatrix();bodyI.setMatrixAt(i,dm.matrix);
 dm.position.set(x,0.16*k,z);dm.updateMatrix();headI.setMatrixAt(i,dm.matrix);
 bodyI.setColorAt(i,split?(c<COLS/2?CA:CB):CN)}
 bodyI.instanceMatrix.needsUpdate=headI.instanceMatrix.needsUpdate=true;bodyI.instanceColor.needsUpdate=true}
// ---------- stamp cards (face +z)
const stampT=P.textTex('洗',{w:256,h:256,size:170,fg:'#ffffff',bg:null});
function makeCard(n,pre,color,label){const g=new THREE.Group();scene.add(g);const cols=n/2,SP=0.25,w=cols*SP+0.3,h=0.95;
 rbox(w,h,0.05,0.05,mat(0xffffff,{roughness:.5}),V(0,0,0),g);
 rbox(w,0.22,0.055,0.04,mat(color,{roughness:.5}),V(0,h/2-0.11,0.003),g);
 P.plane(P.textTex(label,{w:512,h:96,fg:'#ffffff',size:64}),w*0.9,w*0.9*96/512,g,V(0,h/2-0.11,0.035));
 const cells=[],stamps=[];for(let i=0;i<n;i++){const cx=(i%cols-(cols-1)/2)*SP,cy=Math.floor(i/cols)?-0.3:-0.03;
  const ring=mesh(new THREE.TorusGeometry(0.095,0.012,8,32),mat(0xb0b0b0),V(cx,cy,0.03),g);cells.push(ring);
  const st=new THREE.Group();st.position.set(cx,cy,0.04);g.add(st);
  const disc=mesh(new THREE.CylinderGeometry(0.09,0.09,0.02,32),mat(0xc1121f,{roughness:.5}),V(0,0,0),st);disc.rotation.x=Math.PI/2;
  P.plane(stampT,0.15,0.15,st,V(0,0,0.012));st.visible=false;stamps.push(st)}
 return {g,stamps,n,pre,w}}
const cardA=makeCard(8,0,0x2a9d8f,'8マス'),cardB=makeCard(10,2,0xf4a261,'10マス');
function showStamps(C,count,u0,u,pop=true){C.stamps.forEach((s,i)=>{const on=i<count;s.visible=on;if(on){const k=pop&&i>=C.pre?back((u-u0-0.25*(i-C.pre))/0.25):1;s.scale.setScalar(Math.max(0.001,k));s.visible=k>0.01}})}
// ---------- graph
const gr=new THREE.Group();scene.add(gr);
rbox(2.3,0.08,1.2,0.04,mat(0xffffff,{roughness:.6}),V(0,0.04,0),gr);
const bA=P.bar(gr,0.7,0.7,0x2a9d8f,-0.6),bB=P.bar(gr,0.7,0.7,0xf4a261,0.6);bA.position.y=bB.position.y=0.08;const UH=1.55/34;
// ---------- parking
const pk=parkingSet(K,P);
const loopM=mat(0xffc300,{emissive:0xffc300,emissiveIntensity:.3});
const loop=new THREE.Group();loop.position.set(-0.4,0.15,-0.4);pk.g.add(loop);
const arc=mesh(new THREE.TorusGeometry(1.45,0.05,10,80,Math.PI*1.7),loopM,V(0,0,0),loop);arc.rotation.x=-Math.PI/2;
const head=mesh(new THREE.ConeGeometry(0.14,0.3,20),loopM,V(1.45,0,0),loop);head.rotation.x=Math.PI/2;
const visitors=[0x2a9d8f,0x457b9d,0xe76f51,0x8338ec,0x06d6a0].map((c,i)=>{const p=person({shirt:c,pants:0x3d405b,hair:0x2b2018,seated:false,parent:pk.g});p.g.scale.setScalar(0.45);p.g.visible=false;return p});

const SHOTS={ // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(0,1.2,9.6),V(0,0.6,0),V(0,1.2,9.1),V(0,0.6,0),'dark',34],
 title:[V(1.4,2.0,9.6),V(0,1.0,0),V(0.6,1.8,9.0),V(0,1.0,0),'cream',34],
 setup:[V(0,4.8,6.8),V(0,0,0),V(0,4.4,6.2),V(0,0,0),'cream',34],
 cardA:[V(0,0.9,7.0),V(0,0.55,0),V(0,0.9,6.6),V(0,0.55,0),'mint',34],
 cardB:[V(0,1.2,9.4),V(0,0.6,0),V(0,1.2,9.2),V(0,0.6,0),'mint',34],
 predict:[V(0,1.2,9.4),V(0,0.6,0),V(0,1.2,9.0),V(0,0.6,0),'sky',34],
 result:[V(0,1.3,8.4),V(0,0.6,0),V(0,1.3,8.0),V(0,0.6,0),'sky',34],
 why:[V(0,0.9,7.0),V(0,0.55,0),V(0,0.9,6.6),V(0,0.55,0),'rose',34],
 bridge:[V(0.9,2.6,10.4),V(-0.3,0.85,-0.4),V(0.3,2.4,9.8),V(-0.4,0.85,-0.4),'cream',34],
 study:[V(-0.6,2.0,10.2),V(0,0.95,-0.6),V(0.4,2.0,9.6),V(0,0.95,-0.6),'lav',34],
 end:[V(0.3,1.8,9.4),V(-0.1,0.95,-0.5),V(0.6,2.4,11.6),V(-0.1,0.95,-0.6),'lav',34],
};
for(const k in SHOTS){SHOTS[k][1].y+=0.4;SHOTS[k][3].y+=0.4}
const CW=['title'],CR=['setup'],CD=['hook','cardA','cardB','predict','why'],GR=['result'],PK=['bridge','study','end','cite','outro'];
const sc=(u,d,w=0.35)=>back((u-d)/w),op=(u,d,w=0.3)=>eout((u-d)/w);
function walkPose(Pp,t,sp){const s=Math.sin(t*sp);Pp.pose(0,0.45*s,0.3);Pp.pose(1,-0.45*s,0.3);Pp.g.position.y=Math.abs(Math.cos(t*sp))*0.03}
function update0(id,u,t,s){
 cw.visible=CW.includes(id);cr.visible=CR.includes(id);gr.visible=GR.includes(id);pk.g.visible=PK.includes(id);
 const cardsOn=CD.includes(id);cardA.g.visible=cardB.g.visible=cardsOn;
 const L={};
 if(id==='title'){brushes.forEach((b,i)=>b.rotation.y=t*(i?6:-6));const x=lerp(-2.6,2.6,clamp(u/s.len));wcar.g.position.x=x;
  bubs.forEach((b,i)=>{const ph=(t*0.5+i/bubs.length)%1;b.position.set(Math.sin(i*1.9)*0.9,0.3+ph*1.6,-0.2+Math.cos(i*2.7)*0.4);b.scale.setScalar(Math.sin(Math.PI*ph)+0.01)});
  L.t=['Nunes & Drèze (2006)','',V(0,0.15,1.4),op(u,0.4),0,sc(u,0.4)]}
 if(id==='setup'){setCrowd(u,false);L.n=['300人','y',V(0,0.6,1.3),op(u,1.6),0,sc(u,1.6)];
  L.c=['たまると洗車1回無料','',V(0,0.6,-1.4),op(u,4.0),0,sc(u,4.0)]}
 if(cardsOn){
  // 縦に並べる: A が上、B が下
  let ax=0,bx=0,aS=1,bS=1,ay=1.62,by=0.52;cardA.g.visible=true;cardB.g.visible=true;
  if(id==='hook'){showStamps(cardA,0,0,u);showStamps(cardB,2,0,u,false);
   L.a=['8マス','teal',V(0.55,1.28,0.3),op(u,0.8),0,sc(u,0.8)];L.b=['2つ押し済み','',V(0.62,0.85,0.3),op(u,1.4),0,sc(u,1.4)];
   L.q=['どっちが続く？','y',V(0.0,1.11,0.3),op(u,3.6),0,sc(u,3.6)]}
  if(id==='cardA'){cardB.g.visible=false;ay=0.9;aS=1.15;showStamps(cardA,0,0,u)}
  if(id==='cardB'){const k=eio(u/0.8);ay=lerp(0.9,1.62,k);aS=lerp(1.15,1,k);bS=Math.max(0.001,sc(u,0.3));
   showStamps(cardA,0,0,u);const st=2.4;cardB.stamps.forEach((sp,i)=>{const on=i<2;const k2=on?back((u-st-0.3*i)/0.3):0;sp.visible=k2>0.01;sp.scale.setScalar(Math.max(0.001,k2))});
   L.p=['最初から2つ','y',V(-0.95,0.52,0.3),op(u,2.6),0,sc(u,2.6)];
   L.ra=['あと8回','',V(0.55,1.28,0.3),op(u,5.4),0,sc(u,5.4)];L.rb=['あと8回','',V(0.62,0.85,0.3),op(u,5.6),0,sc(u,5.6)]}
  if(id==='predict'){showStamps(cardA,0,0,u);showStamps(cardB,2,0,u,false);
   L.ra=['あと8回','',V(0.55,1.28,0.3),1,0,1];L.rb=['あと8回','',V(0.62,0.85,0.3),1,0,1];L.eq=['＝','y',V(-0.9,1.11,0.3),op(u,3.2),0,sc(u,3.2)]}
  if(id==='why'){cardA.g.visible=false;by=0.9;bS=1.15;const n=2+Math.min(8,Math.floor(Math.max(0,u-1.0)/0.55)+ (u>1.0?1:0));
   cardB.stamps.forEach((sp,i)=>{const on=i<n;sp.visible=on;const k2=i<2?1:back((u-1.0-0.55*(i-2))/0.25);sp.scale.setScalar(Math.max(0.001,on?k2:0))});
   L.g=['ゴールまで続く','teal',V(0,0.2,0.3),op(u,4.2),0,sc(u,4.2)]}
  cardA.g.position.set(ax,ay,0);cardA.g.scale.setScalar(aS);cardB.g.position.set(bx,by,0);cardB.g.scale.setScalar(bS)}
 if(id==='result'){const kA=eio((u-2.6)/1.2),kB=eio((u-5.6)/1.6);
  bA.scale.y=Math.max(0.001,19*UH*kA);bB.scale.y=Math.max(0.001,34*UH*kB);bA.visible=kA>0.002;bB.visible=kB>0.002;
  L.la=['8マス','teal',V(-0.6,0.35,0.45),op(u,2.6),0,1];L.lb=['2つ押し済み','',V(0.6,0.35,0.45),op(u,5.6),0,1];
  L.va=['19%','y',V(-0.6,19*UH+0.35,0.3),op(u,3.6),0,sc(u,3.6)];L.vb=['34%','y',V(0.6,34*UH+0.35,0.3),op(u,6.9),0,sc(u,6.9)];
  L.n=['満タンにした人','',V(-0.6,1.75,0.3),op(u,1.0),0,1]}
 if(pk.g.visible){pk.clk.set(0);loop.visible=false;visitors.forEach(v=>v.g.visible=false);
  if(id==='bridge'){loop.visible=u>5.0;const k=eout((u-5.0)/1.2);arc.scale.setScalar(Math.max(0.001,k));head.visible=k>0.9;loop.rotation.y=-t*0.6;pk.clk.set(u*12);
   L.c=['充電','y',V(0.2,1.75,0.25),op(u,7.2),0,sc(u,7.2)]}
  if(id==='study'){visitors.forEach((v,i)=>{const ph=((u*0.32+i/visitors.length)%1);v.g.visible=true;v.g.position.set(lerp(2.0,0.6,ph),0,lerp(1.7,-0.85,ph));v.g.rotation.y=-Math.PI*0.25-0.6;walkPose(v,t+i,8)});
   L.p=['来店 平均4%増','y',V(0.9,1.45,0.6),op(u,4.6),0,sc(u,4.6)];L.f=['地域で最初の充電器 → 効果大','',V(0,0.2,1.7),op(u,7.4),0,sc(u,7.4)]}
  if(id==='end'||id==='cite'||id==='outro'){loop.visible=true;arc.scale.setScalar(1);head.visible=true;loop.rotation.y=-t*0.6;pk.clk.set(90)}}
 return L;
}
// 台本を速く・短くしたので、元の長さに合わせてアニメの時間を伸び縮みさせる
const ORIG={"hook": 6.911, "title": 4.261, "setup": 7.813, "cardA": 2.554, "cardB": 8.25, "predict": 8.122, "result": 8.666, "why": 8.858, "bridge": 8.965, "study": 11.066, "end": 3.621};
function update(id,u,t,s){const L0=ORIG[id];if(!L0)return update0(id,u,t,s);return update0(id,u*L0/s.len,t,Object.assign({},s,{len:L0}))}
return {SHOTS,update};
}
