// 横動画・長尺版：Moseley et al. (2002) 膝の関節鏡手術 vs 偽手術（約10分）
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,flex,person,camera}=K;
const COL=[0x4ea8de,0xf4a261,0x9d8df1];// ①洗浄 ②洗浄＋削る ③偽手術
const HEX=['#4ea8de','#f4a261','#9d8df1'];
const NAME=['①洗浄','②洗浄＋削る','③偽手術'];
const hash=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};

// ================= operating room（ショート版と同じ）
const or=new THREE.Group();scene.add(or);
const legM=mat(0x8d99ae,{metalness:.4,roughness:.35}),steel=mat(0xd9dde3,{metalness:.7,roughness:.25});
const TY=1.15;
rbox(2.7,0.14,1.0,0.05,mat(0x3d5a80),V(0.05,TY-0.07,0),or);
rbox(0.5,TY-0.2,0.5,0.05,legM,V(0.05,(TY-0.2)/2,0),or);
rbox(1.0,0.06,0.8,0.03,legM,V(0.05,0.03,0),or);
const P=person({parent:or,seated:false,shirt:0xcfe1f2,pants:0xffd2b3,hair:0x3a2a1a,pos:V(-1.0,TY+0.2,0)});
P.g.rotation.z=-Math.PI/2;P.pose(0,0,0);P.pose(1,0,0);
rbox(1.25,0.07,0.95,0.03,mat(0x5fa8d3,{roughness:.8}),V(0.4,TY+0.52,0),or);
const KNEE=V(-0.52,TY+0.32,0.14);
const cutM=new THREE.MeshStandardMaterial({color:0xc1121f,emissive:0x550000,roughness:.5});
mesh(new THREE.SphereGeometry(0.13,24,16),mat(0xffd2b3,{roughness:.6}),KNEE.clone().add(V(0,-0.1,0)),or).scale.set(1,0.85,1);
const cuts=[-0.09,0,0.09].map(dx=>{const c=rbox(0.016,0.01,0.1,0.005,cutM,KNEE.clone().add(V(dx,0.03,0.03)),or);c.scale.set(1,1,0.001);return c});
const S=person({parent:or,seated:false,shirt:0x52b788,pants:0x40916c,skin:0xf1c9a5,hair:null,pos:V(-0.45,0,-0.95),rotY:Math.PI/2});
mesh(new THREE.SphereGeometry(0.385,32,20,0,Math.PI*2,0,Math.PI*0.45),mat(0x52b788,{roughness:.8}),V(0,0.02,0),S.head);
rbox(0.08,0.2,0.42,0.04,mat(0xe9f5ef),V(-0.31,-0.15,0),S.head);
const N=person({parent:or,seated:false,shirt:0x74c69d,pants:0x40916c,skin:0xffdcbf,hair:null,pos:V(-1.75,0,-0.55),rotY:0.6});
mesh(new THREE.SphereGeometry(0.385,32,20,0,Math.PI*2,0,Math.PI*0.45),mat(0x74c69d,{roughness:.8}),V(0,0.02,0),N.head);
rbox(0.08,0.2,0.42,0.04,mat(0xe9f5ef),V(-0.31,-0.15,0),N.head);
const tray=new THREE.Group();tray.position.set(-1.55,0,0.75);or.add(tray);
rbox(0.7,0.04,0.45,0.02,steel,V(0,1.0,0),tray);rbox(0.04,1.0,0.04,0.01,legM,V(0,0.5,0),tray);
for(let k=0;k<3;k++)rbox(0.32,0.02,0.03,0.01,steel,V(-0.12,1.03,-0.12+k*0.1),tray);
const basin=mesh(new THREE.CylinderGeometry(0.17,0.12,0.1,24,1,true),steel,V(0.18,1.07,0),tray);basin.material.side=THREE.DoubleSide;
mesh(new THREE.CircleGeometry(0.15,24),mat(0x8ecae6,{roughness:.1}),V(0.18,1.08,0),tray).rotation.x=-Math.PI/2;
const pit=new THREE.Group();pit.position.set(0.18,1.45,-0.05);tray.add(pit);
mesh(new THREE.CylinderGeometry(0.08,0.09,0.22,20),steel,V(0,0,0),pit);
const stream=mesh(new THREE.CylinderGeometry(0.012,0.012,1,8),mat(0x8ecae6,{transparent:true,opacity:.85,roughness:.1}),V(0.18,1.25,0.03),tray);
const drops=[];for(let k=0;k<10;k++)drops.push(mesh(new THREE.SphereGeometry(0.018,8,6),mat(0x8ecae6,{roughness:.1}),V(0,0,0),tray));
mesh(new THREE.CylinderGeometry(0.03,0.03,1.3,10),legM,V(-0.3,3.35,-0.4),or);
const lamp=mesh(new THREE.CylinderGeometry(0.42,0.3,0.14,32),mat(0xf1f3f5,{metalness:.3,roughness:.3}),V(-0.3,2.7,-0.2),or);lamp.rotation.x=0.35;
mesh(new THREE.CircleGeometry(0.28,32),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff6d5,emissiveIntensity:1.2}),V(0,-0.075,0),lamp).rotation.x=Math.PI/2;
const opLight=new THREE.SpotLight(0xfff6e0,0,6,0.5,0.7);opLight.position.set(-0.3,2.65,-0.2);opLight.target.position.copy(KNEE);or.add(opLight,opLight.target);
const scope=new THREE.Group();or.add(scope);
mesh(new THREE.CylinderGeometry(0.012,0.012,0.45,10),steel,V(0,0.225,0),scope);
rbox(0.06,0.16,0.06,0.02,mat(0x22223b),V(0,0.5,0),scope);
const knife=new THREE.Group();or.add(knife);
rbox(0.02,0.2,0.02,0.008,steel,V(0,0.14,0),knife);rbox(0.008,0.05,0.025,0.004,mat(0xffffff,{metalness:.9,roughness:.1}),V(0,0.02,0),knife);
// 封筒
const env=new THREE.Group();or.add(env);
const envM=mat(0xe9c46a,{roughness:.8});
rbox(0.5,0.32,0.02,0.01,envM,V(0,0,0),env);
const flap=new THREE.Group();flap.position.set(0,0.16,0.012);env.add(flap);
{const sh=new THREE.Shape();sh.moveTo(-0.25,0);sh.lineTo(0.25,0);sh.lineTo(0,-0.19);sh.lineTo(-0.25,0);mesh(new THREE.ShapeGeometry(sh),mat(0xd4a373,{roughness:.8,side:THREE.DoubleSide}),V(0,0,0.002),flap)}
const card=rbox(0.4,0.26,0.01,0.01,mat(0xffffff),V(0,0,-0.005),env);
// 一晩入院のベッドは省略、点滴スタンド
const iv=new THREE.Group();iv.position.set(0.9,0,-0.7);or.add(iv);
mesh(new THREE.CylinderGeometry(0.02,0.02,2.2,8),legM,V(0,1.1,0),iv);
rbox(0.18,0.28,0.06,0.04,mat(0xbde0fe,{transparent:true,opacity:.8}),V(0.12,2.0,0),iv);
const ivTube=mesh(new THREE.CylinderGeometry(0.008,0.008,1.0,6),mat(0xe0f2ff),V(0.12,1.45,0.2),iv);ivTube.rotation.x=0.5;
const mask=new THREE.Group();or.add(mask);// 全身麻酔のマスクとチューブ
mesh(new THREE.ConeGeometry(0.12,0.16,20,1,true),mat(0x9be7c4,{transparent:true,opacity:.85,side:THREE.DoubleSide}),V(0,0,0),mask);
limb(V(0,0.08,0),V(0.5,0.6,-0.4),0.025,mat(0x5e60ce),mask);

// ================= 膝の断面
const kj=new THREE.Group();scene.add(kj);kj.position.set(0,2.4,0);
const boneM=mat(0xf1e6cf,{roughness:.7}),cartM=mat(0xa9d6e5,{roughness:.35}),menM=mat(0xf2c6c2,{roughness:.5});
mesh(new THREE.CylinderGeometry(0.52,0.62,2.0,32),boneM,V(0,2.1,0),kj);
const condC=[-0.48,0.48];
condC.forEach(x=>mesh(new THREE.SphereGeometry(0.62,40,28),boneM,V(x,0.85,0),kj));
rbox(1.0,0.8,0.9,0.2,boneM,V(0,1.15,0),kj);
const fcart=condC.map(x=>{const m=mesh(new THREE.SphereGeometry(0.69,40,24,0,Math.PI*2,Math.PI/2,Math.PI/2),cartM,V(x,0.85,0),kj);return m});
mesh(new THREE.CylinderGeometry(0.62,0.5,1.6,32),boneM,V(0,-0.95,0),kj);
rbox(2.3,0.36,1.25,0.12,boneM,V(0,-0.25,0),kj);
const tcart=rbox(2.15,0.12,1.15,0.05,cartM,V(0,-0.02,0),kj);
const men=[-1,1].map(sx=>{const g=new THREE.Group();g.position.set(sx*0.98,0.1,0);kj.add(g);const m=rbox(0.42,0.2,1.1,0.08,menM,V(0,0,0),g);g.rotation.z=sx*0.25;return g});
const tear=rbox(0.16,0.1,0.32,0.04,menM,V(0.7,0.12,0.45),kj);
const capsM=new THREE.MeshStandardMaterial({color:0xffb3c6,transparent:true,opacity:.16,roughness:.3,depthWrite:false,side:THREE.DoubleSide});
const caps=mesh(new THREE.SphereGeometry(1,40,28),capsM,V(0,0.35,0),kj);caps.scale.set(1.75,1.05,1.0);caps.castShadow=false;
// ささくれ（凸凹）
const bumpM=mat(0x7fa7b8,{roughness:.8,flatShading:true});
const bumps=[];for(let i=0;i<26;i++){const onT=i<16;const x=onT?(hash(i)*1.6-0.8):(condC[i%2]+(hash(i+3)-0.5)*0.6);
 const z=(hash(i+7)-0.5)*0.9;let y;if(onT)y=0.05;else{const dx=x-condC[i%2];y=0.85-Math.sqrt(Math.max(0,0.69*0.69-dx*dx-z*z*0.6))}
 const b=mesh(new THREE.IcosahedronGeometry(0.06+0.04*hash(i+1),0),bumpM,V(x,y,z),kj);b.userData.b=b.position.clone();bumps.push(b)}
// 浮いたかけら
const debM=mat(0xdde5b6,{roughness:.8,flatShading:true});
const debris=[];for(let i=0;i<12;i++){const b=mesh(new THREE.IcosahedronGeometry(0.05+0.03*hash(i+20),0),debM,V(0,0,0),kj);b.userData.h=V((hash(i+30)-0.5)*2.2,0.25+hash(i+40)*0.75,0.55+hash(i+50)*0.3);debris.push(b)}
// 水
const watM=mat(0x48cae4,{emissive:0x0077b6,emissiveIntensity:.5,transparent:true,opacity:.85,roughness:.1});
const water=[];for(let i=0;i<46;i++)water.push(mesh(new THREE.SphereGeometry(0.045,10,8),watM,V(0,0,0),kj));
// 関節鏡・シェーバー
const tool=(c)=>{const g=new THREE.Group();kj.add(g);mesh(new THREE.CylinderGeometry(0.035,0.035,2.0,12),steel,V(0,1.0,0),g);rbox(0.16,0.45,0.16,0.05,mat(c),V(0,2.2,0),g);return g};
const tScope=tool(0x22223b),tShave=tool(0xe76f51);
const shTip=mesh(new THREE.CylinderGeometry(0.06,0.06,0.12,12),mat(0xadb5bd,{metalness:.8,roughness:.2}),V(0,0,0),tShave);
const sparks=[];for(let i=0;i<10;i++)sparks.push(mesh(new THREE.SphereGeometry(0.02,6,4),new THREE.MeshStandardMaterial({color:0xffd166,emissive:0xffb703,emissiveIntensity:2}),V(0,0,0),kj));
function aim(g,tip,dir){g.position.copy(tip);g.quaternion.setFromUnitVectors(V(0,1,0),dir.clone().normalize())}
const INFLOW=V(-1.55,0.95,0.6),OUTFLOW=V(1.55,0.95,0.6);
const flowPath=f=>{const x=lerp(INFLOW.x,OUTFLOW.x,f);return V(x,0.95-0.75*Math.sin(Math.PI*f),0.6+0.12*Math.sin(f*9))};

// ================= 患者の集団（324人→180人）
const crowd=new THREE.Group();scene.add(crowd);
const NALL=324;const fig=[];
const order=[...Array(NALL).keys()].sort((a,b)=>hash(a+500)-hash(b+500));
const decl=new Set(order.slice(0,144));
const stay=[...Array(NALL).keys()].filter(i=>!decl.has(i));
const grp={};const gOrder=[...stay].sort((a,b)=>hash(a+900)-hash(b+900));
gOrder.forEach((f,k)=>grp[f]=k<61?0:k<120?1:2);// 61 / 59 / 60
const slot={};{const c=[0,0,0];for(const i of stay)slot[i]=c[grp[i]]++}
const female=new Set(gOrder.filter((_,k)=>k%14===3).slice(0,12));
const stayIdx={};stay.forEach((f,k)=>stayIdx[f]=k);
for(let i=0;i<NALL;i++){const g=new THREE.Group();crowd.add(g);const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5,transparent:true,opacity:1});
 mesh(new THREE.CapsuleGeometry(0.07,0.1,5,10),m,V(0,0.13,0),g);mesh(new THREE.SphereGeometry(0.065,14,10),m,V(0,0.3,0),g);
 const A=V(((i%27)-13)*0.26,0,(Math.floor(i/27)-5.5)*0.26);
 const D=V(A.x*1.4+(hash(i)-0.5)*2,0,-5-hash(i+1)*3);
 let C=null,B=null;if(!decl.has(i)){const k=stayIdx[i];C=V(((k%20)-9.5)*0.26,0,(Math.floor(k/20)-4)*0.26);const j=slot[i];B=V((grp[i]-1)*3.4+((j%8)-3.5)*0.26,0,(Math.floor(j/8)-3.5)*0.26)}
 fig.push({g,m,A,C,B,D})}

// ================= 棒グラフ
const bars=new THREE.Group();scene.add(bars);bars.scale.setScalar(0.62);const BW=v=>{bars.updateMatrixWorld();return bars.localToWorld(v.clone())};
rbox(2.6,0.08,0.9,0.04,mat(0xffffff),V(0,0.04,0),bars);
const bar=COL.map((c,k)=>{const g=new THREE.Group();g.position.set((k-1)*0.8,0.08,0);bars.add(g);rbox(0.5,1,0.5,0.06,mat(c),V(0,0.5,0),g);return g});
// ================= 階段
const st=new THREE.Group();scene.add(st);
for(let k=0;k<7;k++)rbox(0.4,0.18*(k+1),1.6,0.02,mat(k%2?0xe9d8a6:0xf2e3bc),V(k*0.4,0.09*(k+1),0),st);
rbox(3.2,0.02,1.6,0.01,mat(0xe9d8a6),V(-1.8,0.01,0),st);
const climbers=[1,2].map(k=>{const p=person({parent:st,seated:false,shirt:COL[k],pants:0x3d405b,hair:0x3a2a1a,rotY:Math.PI});p.g.scale.setScalar(0.42);return p});
// ================= 指針の書類
const doc=new THREE.Group();scene.add(doc);
rbox(1.7,2.2,0.06,0.03,mat(0xffffff,{roughness:.7}),V(0,1.3,0),doc);
rbox(1.1,0.1,0.01,0.02,mat(0x3d405b),V(0,2.15,0.035),doc);
for(let k=0;k<8;k++)rbox(k%3===2?0.9:1.3,0.04,0.01,0.01,mat(0xc5cad3),V(k%3===2?-0.2:0,1.9-k*0.16,0.035),doc);
const stamp=new THREE.Group();doc.add(stamp);
const ring=mesh(new THREE.TorusGeometry(0.42,0.05,10,48),new THREE.MeshStandardMaterial({color:0xe63946,emissive:0x770000,roughness:.4}),V(0,0,0),stamp);
const slash=rbox(0.95,0.09,0.03,0.02,ring.material,V(0,0,0),stamp);slash.rotation.z=-Math.PI/4;

// ---------- どのシーンでどの3D世界を出すか
const W_={};const set=(w,ids)=>ids.split(' ').forEach(i=>W_[i]=w);
set('or','hook hook2 fix1 fix3 title scope1 stat1 stat2 prior1 prior2 prior3 prior4 where sham1 sham2 sham3 sham4 anes1 anes2 anes3 table surg env1 env2 consent meas1 meas2 meas4 result3 result4 result5 safe why1 why2 why3 why4 lim0 lim2 lim4 after0 canada finland sum2 sum3 sum4 note cite outro');
set('knee','fix2 knee1 knee2 oa1 oa2 scope2 lav1 lav2 deb1 deb2 deb3 deb4 sum1');
set('crowd','who1 who2 who3 rand blind1 blind2 guess1 guess2 guess3 lim1 lim3');
set('bars','predict result1 result2 better better2');
set('stairs','meas3 worse1 worse2');
set('doc','guide1 guide2');
const KC=(x,y,z)=>V(x,y+2.4,z);
const SHOTS={
 hook:[V(0.7,2.4,2.4),V(-0.5,1.55,0),V(0.35,2.25,2.0),V(-0.5,1.5,0.05),'dark',30],
 hook2:[V(2.8,3.6,5.2),V(-0.4,1.3,0),V(2.6,3.4,4.8),V(-0.4,1.3,0),'dark',34],
 fix2:[KC(0.3,0.9,6.2),KC(0,0.5,0),KC(-0.2,0.7,5.4),KC(0,0.45,0),'sky',36],
 fix3:[V(-0.1,2.5,2.0),V(-0.52,1.55,0.1),V(-0.3,2.3,1.7),V(-0.52,1.55,0.1),'rose',32],
 title:[V(3.2,4.0,5.6),V(-0.4,1.2,0),V(2.8,3.7,5.0),V(-0.4,1.2,0),'sky',36],
 knee1:[KC(0,1.0,7.4),KC(0,0.7,0),KC(0,0.7,6.4),KC(0,0.6,0),'sky',36],
 knee2:[KC(1.4,0.7,5.2),KC(0.6,0.25,0),KC(1.2,0.5,4.6),KC(0.7,0.2,0),'sky',36],
 oa1:[KC(0,0.6,5.0),KC(0,0.35,0),KC(0.4,0.5,4.4),KC(0,0.3,0),'rose',36],
 oa2:[KC(0,1.2,7.0),KC(0,0.6,0),KC(0,1.0,6.4),KC(0,0.5,0),'rose',36],
 scope1:[V(0.9,2.5,2.8),V(-0.5,1.5,0),V(0.5,2.3,2.2),V(-0.5,1.5,0.05),'sky',32],
 scope2:[KC(0.2,0.9,6.4),KC(0,0.5,0),KC(0,0.8,5.6),KC(0,0.45,0),'sky',36],
 stat1:[V(3.2,3.0,5.6),V(-0.4,1.2,0),V(3.4,3.2,6.0),V(-0.4,1.2,0),'cream',36],
 where:[V(-3.0,3.2,5.4),V(-0.4,1.2,0),V(-2.6,3.0,5.0),V(-0.4,1.2,0),'cream',36],
 who1:[V(0,9.5,7.0),V(0,0,-0.6),V(0,9.0,7.2),V(0,0,-0.6),'cream',40],
 who2:[V(0,9.0,7.2),V(0,0,-1.2),V(0,9.6,7.6),V(0,0,-2.0),'cream',40],
 who3:[V(0,8.0,6.4),V(0,0,-0.3),V(0,7.6,6.2),V(0,0,-0.3),'cream',40],
 rand:[V(0,8.4,6.6),V(0,0,-0.3),V(0,8.0,6.8),V(0,0,-0.3),'cream',40],
 lav1:[KC(0,0.9,6.4),KC(0,0.5,0),KC(0,0.8,6.0),KC(0,0.5,0),'sky',36],
 lav2:[KC(-0.4,0.8,5.6),KC(0,0.45,0),KC(0.4,0.7,5.2),KC(0,0.45,0),'sky',36],
 deb1:[KC(0,0.9,6.4),KC(0,0.5,0),KC(0,0.8,6.0),KC(0,0.5,0),'cream',36],
 deb2:[KC(-0.6,0.6,4.6),KC(-0.1,0.2,0),KC(0.3,0.5,4.2),KC(0,0.2,0),'cream',36],
 deb3:[KC(1.6,0.7,3.8),KC(0.7,0.15,0.3),KC(1.3,0.6,3.4),KC(0.7,0.15,0.3),'cream',36],
 deb4:[KC(0,0.9,6.4),KC(0,0.5,0),KC(0,0.9,6.8),KC(0,0.5,0),'cream',36],
 sham1:[V(0.9,2.6,3.0),V(-0.5,1.5,0),V(0.4,2.4,2.3),V(-0.5,1.5,0.05),'rose',32],
 sham2:[V(-0.1,2.4,1.9),V(-0.52,1.55,0.1),V(-0.3,2.25,1.6),V(-0.52,1.55,0.1),'rose',32],
 sham3:[V(0.4,2.6,4.2),V(-1.2,1.65,0.3),V(0.1,2.5,3.8),V(-1.2,1.65,0.3),'rose',34],
 sham4:[V(2.8,3.4,5.0),V(-0.4,1.3,0),V(2.4,3.2,4.6),V(-0.4,1.3,0),'rose',34],
 anes1:[V(1.6,2.6,3.0),V(0.3,1.6,0),V(1.3,2.4,2.6),V(0.3,1.6,0),'lav',34],
 anes2:[V(2.0,2.6,3.4),V(0.4,1.6,-0.2),V(1.8,2.5,3.0),V(0.4,1.6,-0.2),'lav',34],
 anes3:[V(3.0,3.4,5.0),V(-0.2,1.3,0),V(3.2,3.6,5.4),V(-0.2,1.3,0),'lav',34],
 table:[V(3.0,3.4,5.0),V(-0.2,1.3,0),V(3.2,3.6,5.4),V(-0.2,1.3,0),'sky',34],
 surg:[V(0.6,2.4,3.2),V(-0.45,1.85,-0.9),V(0.4,2.3,2.8),V(-0.45,1.85,-0.9),'gray',32],
 env1:[V(1.4,2.5,4.0),V(0.4,1.7,0.6),V(1.2,2.4,3.6),V(0.4,1.7,0.6),'gray',32],
 env2:[V(1.2,2.4,3.6),V(0.4,1.7,0.6),V(1.8,2.7,4.2),V(0,1.5,0.3),'gray',34],
 blind1:[V(0,8.0,6.4),V(0,0,-0.3),V(0,7.6,6.2),V(0,0,-0.3),'gray',40],
 guess1:[V(0,8.4,6.6),V(0,0,-0.3),V(0,8.0,6.8),V(0,0,-0.3),'gray',40],
 consent:[V(-3.0,3.2,5.4),V(-0.4,1.2,0),V(-2.6,3.0,5.0),V(-0.4,1.2,0),'cream',36],
 meas1:[V(3.2,3.0,5.6),V(-0.4,1.2,0),V(3.4,3.2,6.0),V(-0.4,1.2,0),'mint',36],
 meas3:[V(0.4,2.2,6.4),V(0.4,0.8,0),V(1.0,2.0,5.8),V(0.8,0.9,0),'mint',36],
 meas4:[V(3.2,3.0,5.6),V(-0.4,1.2,0),V(3.4,3.2,6.0),V(-0.4,1.2,0),'mint',36],
 predict:[V(0,1.4,4.6),V(0,0.56,0),V(0,1.35,4.3),V(0,0.54,0),'mint',38],
 result1:[V(0,1.35,4.4),V(0,0.54,0),V(0,1.3,4.2),V(0,0.54,0),'dark',38],
 result3:[V(3.2,3.0,5.6),V(-0.4,1.2,0),V(3.4,3.2,6.0),V(-0.4,1.2,0),'dark',36],
 worse1:[V(0.6,2.2,6.2),V(0.8,1.0,0),V(1.0,2.1,5.6),V(1.1,1.1,0),'cream',36],
 better:[V(0,1.4,4.6),V(0,0.56,0),V(0,1.35,4.3),V(0,0.54,0),'mint',38],
 safe:[V(3.2,3.0,5.6),V(-0.4,1.2,0),V(3.4,3.2,6.0),V(-0.4,1.2,0),'mint',36],
 why1:[V(2.4,2.9,3.6),V(-0.6,1.6,0),V(2.1,2.75,3.2),V(-0.6,1.6,0),'lav',36],
 lim0:[V(3.2,3.0,5.6),V(-0.4,1.2,0),V(3.4,3.2,6.0),V(-0.4,1.2,0),'gray',36],
 lim1:[V(0,8.0,6.4),V(0,0,-0.3),V(0,7.6,6.2),V(0,0,-0.3),'gray',40],
 lim2:[V(0.6,2.4,3.2),V(-0.45,1.85,-0.9),V(0.4,2.3,2.8),V(-0.45,1.85,-0.9),'gray',32],
 lim3:[V(0,9.0,7.2),V(0,0,-1.2),V(0,9.4,7.6),V(0,0,-1.6),'gray',40],
 lim4:[V(3.2,3.0,5.6),V(-0.4,1.2,0),V(3.4,3.2,6.0),V(-0.4,1.2,0),'gray',36],
 after0:[V(3.2,3.0,5.6),V(-0.4,1.2,0),V(3.4,3.2,6.0),V(-0.4,1.2,0),'mint',36],
 guide1:[V(0.3,1.6,5.2),V(0,1.35,0),V(0.1,1.55,4.8),V(0,1.35,0),'mint',36],
 sum1:[KC(0.2,0.9,6.4),KC(0,0.5,0),KC(0,0.8,5.8),KC(0,0.45,0),'lav',36],
 sum2:[V(2.6,3.2,4.4),V(-0.4,1.3,0),V(3.0,3.6,5.2),V(-0.4,1.2,0),'lav',36],
 sum3:[V(3.2,3.0,5.6),V(-0.4,1.2,0),V(3.4,3.2,6.0),V(-0.4,1.2,0),'lav',36],
 note:[V(3.2,3.6,6.0),V(-0.4,1.2,0),V(3.6,4.0,6.6),V(-0.4,1.2,0),'cream',36],
 cite:[V(3.2,3.6,6.0),V(-0.4,1.2,0),V(3.6,4.0,6.6),V(-0.4,1.2,0),'sky',36],
};
const lab=(txt,cls,pos,u0,extra={})=>[txt,cls,pos,eout((extra.u-u0)/0.3)*(extra.until!=null&&extra.u>extra.until?0:1),extra.dy||0,(extra.s||1)*back((extra.u-u0)/0.35),extra.bub];
function setScope(on,angle=0.5,depth=0){scope.visible=on;scope.position.copy(KNEE).add(V(0.02,-depth,0.02));scope.rotation.set(angle,0,-0.35)}

// ---------- 膝の状態: oa(0..1) すり減り, wash(0..1) 洗浄進行, shave(-1..1.2) 削った位置, trim 半月板
function kneeState(o){
 const oa=o.oa??1;fcart.forEach(c=>c.scale.setScalar(1-0.07*oa));tcart.scale.y=1-0.5*oa;tcart.position.y=-0.02-0.03*oa;
 bumps.forEach((b,i)=>{let s=oa;if(o.shave!=null&&b.userData.b.x<o.shave)s=0;if(o.smooth)s=0;b.scale.setScalar(Math.max(0.001,s));b.position.copy(b.userData.b);b.position.y+=(i<16?-0.03:0)*oa});
 tear.visible=!(o.trim>=1);tear.scale.setScalar(o.trim?Math.max(0.001,1-o.trim):1);tear.rotation.y=0.3*Math.sin(o.t*3);
 debris.forEach((d,i)=>{const h=d.userData.h;let p=h.clone().add(V(0.05*Math.sin(o.t*1.3+i),0.06*Math.sin(o.t*1.1+i*2),0));
  if(o.wash!=null){const f=clamp(o.wash*1.4-i*0.05);p=p.lerp(OUTFLOW,eio(f));d.visible=f<0.98}else d.visible=oa>0.3&&!o.clean;
  d.position.copy(p);d.scale.setScalar(Math.max(0.001,oa));d.rotation.set(o.t+i,o.t*0.7+i,0)});
 water.forEach((w,i)=>{w.visible=!!o.flow;if(!o.flow)return;const f=((o.t*0.45+i/water.length)%1);w.position.copy(flowPath(f));w.position.z+=0.15*Math.sin(i*2.3)});
 tScope.visible=!!o.scope;if(o.scope){const k=eout(o.scope);aim(tScope,V(-0.95,0.55,0.62).lerp(V(-2.6,1.6,1.6),1-k),V(-1.6,1.1,1.0))}
 tShave.visible=o.shaver!=null;sparks.forEach(s=>s.visible=false);
 if(o.shaver!=null){const tip=o.shaver.tip;aim(tShave,tip,V(1.2,1.3,1.0));
  if(o.shaver.on)sparks.forEach((s,i)=>{const f=((o.t*2.2+i/10)%1);s.visible=true;s.position.copy(tip).add(V(Math.sin(i*2.4)*0.2*f,0.05+0.25*f*(1-f)*4,0.1+Math.cos(i*2.4)*0.15*f))})}
 capsM.opacity=o.flow?0.24:0.16;
}

// ---------- 2Dパネル
const T=(t,html,style='')=>`<div data-t="${t}" style="opacity:0;${style}">${html}</div>`;
const person2=(c,sz=34)=>`<span style="display:inline-block;width:${sz}px;height:${sz*1.6}px;margin:0 5px;position:relative"><span style="position:absolute;left:${sz*.22}px;top:0;width:${sz*.56}px;height:${sz*.56}px;border-radius:50%;background:${c}"></span><span style="position:absolute;left:0;top:${sz*.62}px;width:${sz}px;height:${sz*.95}px;border-radius:${sz*.45}px ${sz*.45}px 8px 8px;background:${c}"></span></span>`;
const hbar=(label,v,max,c,t,lab2)=>`<div data-t="${t}" style="opacity:0;display:flex;align-items:center;gap:22px;margin:16px 0"><div style="width:300px;font-size:34px;font-weight:900;text-align:right">${label}</div><div style="width:720px;height:70px;background:#eee;border-radius:14px;overflow:hidden"><div class="hb" data-w="${v/max*100}" style="height:100%;width:0;background:${c};border-radius:14px"></div></div><div style="font-size:52px;font-weight:900;width:200px">${lab2}</div></div>`;
const PANELS={
 hook2:{w:900,html:`<div style="display:flex;gap:50px;align-items:center">${T(0,`<div style="width:300px;height:533px;border:12px solid #111;border-radius:40px;overflow:hidden;box-shadow:12px 12px 0 #111;background:#000"><img src="eps/shamlong/thumb.jpg" style="width:100%;height:100%;object-fit:cover"></div>`)}${T(0.8,`<div class="pn" style="width:440px"><div class="mid">以前のショート</div><div class="sm" style="margin-top:10px">「皮膚を切っただけの<br>ニセ手術が、本物と同じ結果」</div></div>`)}</div>`,blur:5},
 fix1:{html:`<div class="pn" style="display:flex;gap:60px;align-items:flex-end">${T(0,`<div style="text-align:center"><div class="sm">ショート</div><div class="big">約1分</div></div>`)}${T(0.9,`<div class="big r">→</div>`)}${T(1.3,`<div style="text-align:center"><div class="sm">この動画</div><div class="big t">約10分</div></div>`)}</div>`,blur:5},
 title:{html:`<div class="pn" style="text-align:center;padding:44px 80px">${T(0,`<div class="sm">完全解説</div><div class="big" style="font-size:96px">偽手術の実験</div>`)}${T(0.8,`<div class="mid" style="margin-top:16px">Moseley ほか（2002）</div><div class="sm">New England Journal of Medicine</div>`)}</div>`,blur:4},
 stat1:{html:`<div class="pn" style="text-align:center;padding:40px 90px">${T(0,`<div class="sm">当時のアメリカ・変形性膝関節症への関節鏡手術</div>`)}${T(0.9,`<div class="big">年<span class="r">65万</span>件以上</div>`)}</div>`,blur:5},
 stat2:{html:`<div class="pn" style="text-align:center;padding:40px 90px"><div class="sm">当時のアメリカ・変形性膝関節症への関節鏡手術</div><div class="big">年<span class="r">65万</span>件以上</div>${T(0.4,`<div class="mid" style="margin-top:16px">1件あたり 約5,000ドル</div>`)}</div>`,blur:5},
 prior1:{html:`<div class="pn" style="text-align:center">${T(0,`<h3>手術を受けた人</h3>`)}${T(0.4,`<div>${[0,1,2,3,4,5,6,7,8,9].map(i=>person2(i<5?'#0f7a70':'#c5cad3',44)).join('')}</div>`)}${T(2.2,`<div class="mid t" style="margin-top:14px">約半数が「痛みが減った」</div>`)}</div>`,blur:5},
 prior2:{html:`<div class="pn" style="text-align:center"><h3>手術を受けた人</h3><div>${[0,1,2,3,4,5,6,7,8,9].map(i=>person2(i<5?'#0f7a70':'#c5cad3',44)).join('')}</div>${T(0.5,`<div class="mid r" style="margin-top:14px">比べる相手がいない</div>`)}</div>`,blur:5},
 prior3:{html:`<div style="display:flex;gap:40px">${['手術が効いた？','時間で自然に<br>良くなった？','「受けた」<br>安心感？'].map((s,i)=>T(0.2+i*1.7,`<div class="pn" style="width:380px;height:240px;display:flex;align-items:center;justify-content:center;text-align:center"><div class="mid">${s}</div></div>`)).join('')}</div>`,blur:6},
 prior4:{html:`<div style="display:flex;gap:50px;align-items:center">${T(0.2,`<div class="pn" style="text-align:center;width:500px">${person2('#4ea8de',60)}<div class="mid" style="margin-top:10px">本物の手術</div><div class="sm">受けたと思っている</div></div>`)}${T(1.2,`<div class="big">vs</div>`)}${T(1.6,`<div class="pn" style="text-align:center;width:500px">${person2('#9d8df1',60)}<div class="mid" style="margin-top:10px">偽手術</div><div class="sm">受けたと思っている<br>（実際は受けていない）</div></div>`)}</div>`,blur:6},
 where:{html:`<div class="pn" style="text-align:center;padding:40px 80px">${T(0,`<div class="sm">アメリカ・テキサス州</div><div class="big" style="font-size:84px">ヒューストン<br>退役軍人病院</div>`)}${T(1.6,`<div class="mid t" style="margin-top:14px">1995年 〜 1998年</div>`)}</div>`,blur:5},
 deb4:{html:`<div class="pn" style="text-align:center">${T(0,`<div class="sm">ショートの「削る手術」は</div>`)}${T(0.7,`<div class="big" style="color:${HEX[1]}">②洗浄＋削る</div>`)}${T(1.6,`<div class="sm" style="margin-top:8px">（デブリードマン）</div>`)}</div>`,blur:4},
 table:{sc:1.18,html:`<div class="pn"><table><tr><th></th>${NAME.map((n,i)=>`<th style="color:${HEX[i]}">${n}</th>`).join('')}</tr>
  ${[['人数','61人','59人','60人'],['皮膚の切開','あり','あり','<b>3か所 1cm</b>'],['関節の中を洗う','10L以上','10L以上','<span class="r">なし</span>'],['軟骨・半月板を削る','<span class="r">なし</span>※','あり','<span class="r">なし</span>'],['麻酔','全身麻酔','全身麻酔','点滴の鎮静薬'],['術後','一晩入院','一晩入院','一晩入院']].map((r,i)=>`<tr data-t="${0.3+i*0.35}" style="opacity:0">${r.map((c,j)=>j?`<td>${c}</td>`:`<th style="text-align:left">${c}</th>`).join('')}</tr>`).join('')}</table>
  <div class="sm" style="font-size:22px;margin-top:10px">※洗浄群でも、膝が引っかかる原因になる不安定な半月板の断裂だけは処置</div></div>`,blur:7},
 guess2:{html:`<div class="pn" style="padding:40px 50px">${T(0,`<h3>2週間後「自分は偽手術だったと思う」</h3>`)}${hbar('③偽手術',13.8,20,HEX[2],0.6,'13.8%')}${hbar('①②本物',13.2,20,'#4ea8de',2.6,'13.2%')}</div>`,blur:5},
 guess3:{html:`<div class="pn" style="padding:40px 50px"><h3>2週間後「自分は偽手術だったと思う」</h3>${hbar('③偽手術',13.8,20,HEX[2],-1,'13.8%')}${hbar('①②本物',13.2,20,'#4ea8de',-1,'13.2%')}${T(0.3,`<div class="mid t" style="text-align:center;margin-top:10px">ほぼ同じ ＝ 見分けられていない</div>`)}</div>`,blur:5},
 consent:{html:`<div class="pn" style="width:1100px;background:#fffdf5">${T(0,`<div class="sm">参加者が自分の手で書いた文（要約）</div>`)}${T(0.8,`<div style="font-size:42px;line-height:1.6;margin-top:14px;font-weight:700;font-style:italic;border-left:10px solid #ffe14d;padding-left:24px">「この研究に参加すると、<b>偽の手術</b>（膝の関節の中には何もしない手術）を受けるかもしれない。その場合、<b>関節炎には効かない</b>と理解しています。」</div>`)}</div>`,blur:6},
 meas1:{html:`<div class="pn" style="padding:44px 60px"><h3>測ったタイミング</h3><div style="display:flex;align-items:center;gap:0;margin-top:30px">${['手術前','2週','6週','3か月','6か月','1年','1年半','2年'].map((s,i)=>T(0.3+i*0.4,`<div style="text-align:center;width:150px"><div style="width:${i==7?54:36}px;height:${i==7?54:36}px;border-radius:50%;background:${i?(i==7?'#e63946':'#0f7a70'):'#888'};margin:0 auto"></div><div style="font-size:30px;margin-top:12px;font-weight:900">${s}</div></div>`)).join('')}</div></div>`,blur:5},
 meas2:{html:`<div style="display:flex;gap:40px">${[['膝の痛み','アンケート'],['歩く・かがむ','日常動作のアンケート'],['30m歩行・階段','実際のテスト']].map((s,i)=>T(i<2?0.2+i*2.2:99,`<div class="pn" style="width:420px;text-align:center"><div class="mid">${s[0]}</div><div class="sm">${s[1]}</div></div>`)).join('')}</div>`,blur:6},
 meas4:{html:`<div class="pn" style="text-align:center;padding:40px 80px">${T(0,`<div class="sm">事前に決めた一番大事な指標</div>`)}${T(0.6,`<div class="big r" style="font-size:96px">2年後の膝の痛み</div>`)}</div>`,blur:5},
 result3:{html:`<div class="pn" style="padding:40px 60px;text-align:center">${T(0,`<h3>2年間・7回の測定</h3>`)}<div style="display:flex;gap:16px;justify-content:center">${['2週','6週','3か月','6か月','1年','1年半','2年'].map((s,i)=>T(0.6+i*0.35,`<div style="width:140px;padding:16px 0;border-radius:16px;background:#f1f3f5"><div style="font-size:28px;font-weight:900">${s}</div><div style="font-size:54px;font-weight:900;color:#e63946">✕</div></div>`)).join('')}</div>${T(3.6,`<div class="mid" style="margin-top:20px">本物の手術が偽手術より痛みが少なかった時点：<span class="r">0回</span></div>`)}</div>`,blur:6},
 result4:{html:`<div class="pn" style="text-align:center;padding:40px 70px">${T(0,`<div class="mid">「差が見つからなかった」</div><div class="sm">＝ 人数が少なくて、見逃しただけかも？</div>`)}${T(2.4,`<div class="big r" style="font-size:80px;margin-top:10px">…ではない</div>`)}</div>`,blur:6},
 result5:{html:`<div class="pn" style="text-align:center;padding:40px 70px"><div class="mid">「患者が実感できる差」があるか</div>${T(1.6,`<div class="big t" style="font-size:80px;margin-top:10px">ほぼ否定</div>`)}${T(3.2,`<div class="sm" style="margin-top:8px">84通りの比較のうち72で、実感できる差の可能性が統計的に除外された</div>`)}</div>`,blur:6},
 better2:{html:`<div class="pn" style="padding:40px 60px;text-align:center"><h3>イメージ図</h3><div style="display:flex;gap:40px;align-items:flex-end;justify-content:center;height:300px">${[0,1,2].map(i=>`<div style="text-align:center"><div style="display:flex;gap:10px;align-items:flex-end"><div style="width:70px;height:240px;background:#c5cad3;border-radius:10px 10px 0 0"></div><div class="hv" data-t="${0.5+i*0.3}" style="width:70px;height:240px;background:${HEX[i]};border-radius:10px 10px 0 0;transform-origin:bottom"></div></div><div style="font-size:26px;margin-top:8px">${NAME[i]}</div></div>`).join('')}</div><div class="sm" style="margin-top:8px">灰色＝手術前の痛み　色＝その後の痛み</div>${T(3.4,`<div class="mid r" style="margin-top:10px">全員下がったが、本物の手術の「上乗せ」はなし</div>`)}</div>`,blur:4},
 safe:{html:`<div class="pn" style="text-align:center;padding:40px 80px">${T(0,`<div class="sm">合併症（3グループ合計）</div><div class="big">軽いもの 2件</div>`)}${T(1.2,`<div class="sm" style="margin-top:8px">傷口の赤み1件・ふくらはぎの腫れ1件（血栓ではなかった）</div>`)}</div>`,blur:5},
 why1:{html:`<div style="display:flex;gap:50px">${T(1.6,`<div class="pn" style="width:520px;text-align:center"><div class="big" style="font-size:64px">①</div><div class="mid">病気の自然な波</div></div>`)}${T(2.4,`<div class="pn" style="width:520px;text-align:center"><div class="big" style="font-size:64px">②</div><div class="mid">期待と安心感</div></div>`)}</div>`,blur:5},
 why2:{html:`<div class="pn" style="width:1100px;text-align:center"><div class="mid">① 病気の自然な波</div><svg width="1000" height="260" viewBox="0 0 1000 260" style="margin-top:10px"><path d="M20,170 C120,60 200,60 270,140 S400,250 470,40 S600,90 680,150 S850,190 980,160" fill="none" stroke="#0f7a70" stroke-width="10" stroke-linecap="round"/><text x="20" y="30" font-size="26" font-weight="900" fill="#555">痛い↑</text><g data-t="1.6" style="opacity:0"><circle cx="470" cy="40" r="22" fill="#e63946"/><text x="500" y="38" font-size="30" font-weight="900" fill="#e63946">つらい時に受診</text></g><g data-t="3.4" style="opacity:0"><path d="M480,70 L640,140" stroke="#111" stroke-width="6" marker-end="url(#ar)"/><text x="660" y="120" font-size="30" font-weight="900">何もしなくても下がりやすい</text></g><defs><marker id="ar" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#111"/></marker></defs></svg></div>`,blur:6},
 why3:{html:`<div class="pn" style="width:1000px;text-align:center"><div class="mid">② 期待と安心感</div>${T(0.6,`<div style="font-size:44px;font-weight:900;margin-top:20px;background:#fff6d5;border-radius:20px;padding:20px">「手術を受けたんだから、良くなるはず」</div>`)}${T(2.6,`<div class="big t" style="font-size:72px;margin-top:16px">プラセボ効果</div>`)}</div>`,blur:6},
 why4:{html:`<div class="pn" style="text-align:center;padding:40px 70px">${T(0,`<div class="sm">論文の結論</div>`)}${T(0.6,`<div class="mid" style="font-size:52px;margin-top:10px">洗う・削ること自体に<br><span class="r">効果があったとは言えない</span></div>`)}</div>`,blur:5},
};
const LIMS=['参加者の9割以上が男性（退役軍人病院）','手術をした医師が1人だけ','声をかけた人の約4割が参加を断った','症状によっては効く、という反論'];
const limPanel=(n,t0)=>({html:`<div class="pn" style="width:1150px;padding:40px 56px"><h3>この研究の限界</h3>${LIMS.map((s,i)=>`<div ${i===n?`data-t="${t0}"`:''} style="font-size:40px;font-weight:900;margin:18px 0;opacity:${i<n?0.45:i===n?0:0};display:flex;gap:20px;align-items:center"><span style="display:inline-block;width:58px;height:58px;border-radius:50%;background:${i===n?'#e63946':'#888'};color:#fff;text-align:center;line-height:54px">${i+1}</span>${s}</div>`).join('')}</div>`,blur:6});
PANELS.lim0={html:`<div class="pn" style="width:1150px;padding:40px 56px"><h3>この研究の限界</h3>${LIMS.map((s,i)=>T(2.0+i*0.6,`<div style="font-size:40px;font-weight:900;margin:18px 0;display:flex;gap:20px;align-items:center"><span style="display:inline-block;width:58px;height:58px;border-radius:50%;background:#888;color:#fff;text-align:center;line-height:54px">${i+1}</span>${s}</div>`)).join('')}</div>`,blur:6};PANELS.lim2=limPanel(1,0.3);PANELS.lim4=limPanel(3,0.3);

const study=(y,place,n,a,b,res,t)=>`<div class="pn" style="width:560px">${T(t,`<div class="sm">${y}・${place}</div><div class="mid" style="margin:6px 0 16px">${n}</div><div style="font-size:32px;line-height:1.5">${a}<br><b>vs</b><br>${b}</div>`)}${T(t+2.2,`<div class="mid r" style="margin-top:14px">${res}</div>`)}</div>`;
PANELS.after0={html:`<div class="pn" style="padding:44px 60px"><h3>その後の流れ</h3><div style="display:flex;gap:30px">${[['2002','この研究'],['2004','米国の公的保険が対象外に'],['2008','カナダの研究'],['2013','フィンランドの研究'],['','診療指針「勧めない」']].map((s,i)=>T(0.4+i*0.5,`<div style="width:230px;text-align:center;border-top:8px solid ${i?'#0f7a70':'#e63946'};padding-top:14px"><div class="mid">${s[0]}</div><div style="font-size:26px">${s[1]}</div></div>`)).join('')}</div></div>`,blur:5};
PANELS.canada={html:`<div style="display:flex;gap:40px">${study('2008年','カナダ','178人','手術＋リハビリ・薬','リハビリ・薬だけ','2年後、差なし',0)}</div>`,blur:5};
PANELS.finland={html:`<div style="display:flex;gap:40px">${study('2008年','カナダ','178人','手術＋リハビリ・薬','リハビリ・薬だけ','2年後、差なし',-9)}${study('2013年','フィンランド','146人','半月板の手術','偽手術','差なし',0.3)}</div>`,blur:5};
PANELS.sum3={html:`<div class="pn" style="text-align:center;padding:40px 70px">${T(0,`<div class="mid" style="font-size:52px">「手術を受けて良くなった」</div>`)}${T(1.4,`<div class="big" style="font-size:80px">≠</div>`)}${T(2.2,`<div class="mid r" style="font-size:52px">手術そのものの効果</div>`)}</div>`,blur:5};
PANELS.sum4={html:`<div class="pn" style="text-align:center;padding:40px 70px"><div class="mid" style="font-size:52px">「手術を受けて良くなった」</div><div class="big" style="font-size:80px">≠</div><div class="mid r" style="font-size:52px">手術そのものの効果</div>${T(0.4,`<div class="mid t" style="margin-top:20px">確かめるには → 偽手術と比べる</div>`)}</div>`,blur:5};
PANELS.note={html:`<div class="pn" style="width:1150px;padding:40px 60px">${T(0,`<div class="mid">この動画の話は</div><div style="font-size:38px;line-height:1.6;margin-top:10px">変形性膝関節症に対する<b>関節鏡での洗浄・デブリードマン</b>の話です。<br>関節鏡手術がすべて無意味、という意味ではありません。</div>`)}${T(4.5,`<div class="mid r" style="margin-top:18px">治療は必ず医師と相談してください</div>`)}</div>`,blur:6};

function anim(el,u){
 el.querySelectorAll('[data-t]').forEach(d=>{const t0=+d.dataset.t;const q=clamp((u-t0)/0.3);d.style.opacity=q;if(!d.classList.contains('hv'))d.style.transform=`translateY(${(1-eout(q))*24}px)`;
  d.querySelectorAll('.hb').forEach(b=>b.style.width=(+b.dataset.w*eio((u-t0-0.2)/0.9))+'%');
  if(d.classList.contains('hv')){d.style.opacity=1;d.style.transform=`scaleY(${1-0.45*eio((u-t0)/1.0)})`}});
 el.querySelectorAll('.hb').forEach(b=>{if(!b.closest('[data-t]'))b.style.width=b.dataset.w+'%'});
}
function panel(id,u){const p=PANELS[id];if(!p)return null;const fi=clamp(u/0.3);
 return {html:`<div style="transform:scale(${p.sc||1.22})">${p.html}</div>`,op:eout(fi),blur:p.blur||0,anim}}

function update(id,u,t,s){
 const L={};const w=W_[id]||'or';const ex={u};
 or.visible=w==='or';kj.visible=w==='knee';crowd.visible=w==='crowd';bars.visible=w==='bars';st.visible=w==='stairs';doc.visible=w==='doc';
 // OR reset
 cuts.forEach(c=>c.scale.z=1);setScope(false);knife.visible=false;stream.visible=false;drops.forEach(d=>d.visible=false);pit.rotation.set(0,0,0);opLight.intensity=4;
 env.visible=false;mask.visible=false;iv.visible=false;
 S.pose(0,0.6,1.2);S.pose(1,0.6,1.2);S.head.rotation.set(0,0,0);N.pose(0,0.5,1.0);
 if(w==='or'){
  if(id==='hook'){opLight.intensity=6;knife.visible=true;const k=clamp(Math.floor(u/1.1),0,2);const fr=(u%1.1)/1.1;
   knife.position.copy(KNEE).add(V(-0.1+0.1*k,0.01+0.08*(1-flex(fr*1.4)),0.06-0.08*clamp(fr*1.6)));knife.rotation.set(0.5,0,0);
   cuts.forEach((c,j)=>c.scale.z=j<k?1:j===k?clamp(fr*1.6):0.001);S.pose(1,0.95,0.5);
   L.a=lab('ニセの手術','red',KNEE.clone().add(V(0.3,0.05,0.3)),2.4,{u,s:1.3});}
  if(id==='fix3'){opLight.intensity=6;L.q=lab('？','y',KNEE.clone().add(V(0,0.4,0)),0.6,{u,s:1.8});}
  if(id==='scope1'){opLight.intensity=6;setScope(true,0.55,0.09*eout((u-0.6)/0.6));S.pose(1,1.0,0.5);L.a=lab('関節鏡','teal',KNEE.clone().add(V(0.25,0.45,0.15)),0.8,ex);}
  if(id==='sham1'){opLight.intensity=6;cuts.forEach(c=>c.scale.z=0.001);L.a=lab('③偽手術','',KNEE.clone().add(V(0,0.35,0.2)),0.3,{u,s:1.2});}
  if(id==='sham2'){opLight.intensity=6;cuts.forEach((c,j)=>c.scale.z=clamp((u-0.3-0.5*j)/0.4));knife.visible=u<1.9;
   const j=clamp(Math.floor((u-0.3)/0.5),0,2);knife.position.copy(KNEE).add(V(-0.09+0.09*j,0.02,0.05));knife.rotation.set(0.5,0,0);
   setScope(u>2.6,0.55,-0.12-0.03*Math.sin(u*3));
   L.a=lab('1cm × 3か所','red',KNEE.clone().add(V(0,0.3,0.25)),0.6,{u,until:2.8});
   L.b=lab('✕ 器具は膝の中に入れない','',KNEE.clone().add(V(0,0.3,0.25)),2.8,ex);S.pose(1,1.0,0.5);}
  if(id==='sham3'){S.head.rotation.y=0.5;S.pose(0,1.2,0.4);N.pose(0,0.9,0.6);
   const tilt=eio((u-2.6)/0.4);pit.rotation.x=1.6*tilt;
   if(u>2.9){stream.visible=true;drops.forEach((d,k)=>{d.visible=true;const f=((u*2.5+k/10)%1);d.position.set(0.18+Math.sin(k*1.7)*0.18*f,1.09+0.25*f*(1-f)*4,0.03+Math.cos(k*1.7)*0.18*f)})}
   L.a=lab('器具をください','',wpos(S.head).add(V(0.1,0.45,0.2)),0.3,{u,until:2.6,bub:true});
   L.b=lab('バシャバシャ…','teal',wpos(tray).add(V(0.2,1.55,0)),3.0,ex);}
  if(id==='sham4'){L.a=lab('⏱ 本物の手術と同じくらいの時間','y',V(-0.4,2.6,0.3),0.4,{u,s:1.1});}
  if(id==='anes1'){mask.visible=true;mask.position.copy(wpos(P.head)).add(V(0,0.38,0));mask.rotation.set(0,0,Math.PI);
   L.a=lab('①② 全身麻酔','',wpos(P.head).add(V(0,0.8,0)),0.8,{u,s:1.1});}
  if(id==='anes2'){iv.visible=true;L.a=lab('③ 点滴の鎮静薬＋鎮痛薬','',V(1.1,2.5,-0.5),1.0,{u,s:1.1});L.b=lab('全身麻酔のリスクを避ける','teal',V(1.1,2.1,-0.5),2.6,ex);P.eyes.forEach(e=>e.scale.y=0.2);}
  else P.eyes.forEach(e=>e.scale.y=1.2);
  if(id==='anes3'){L.a=lab('全員：一晩入院・同じケア','y',V(-0.4,2.7,0.3),0.4,{u,s:1.1});}
  if(id==='surg'||id==='lim2'){L.a=lab(id==='surg'?'執刀は全員この1人':'この医師の腕しだい？',id==='surg'?'':'red',wpos(S.head).add(V(0,0.6,0)),0.4,{u,s:1.1});}
  if(id==='env1'||id==='env2'){env.visible=true;env.position.set(0.6,1.75,0.9);env.rotation.set(-0.2,-0.3,0);
   const op=id==='env2'?eio((u-1.0)/0.6):0;flap.rotation.x=-op*2.6;card.position.y=op*0.25;
   L.n=lab('No. 117','',V(0.6,1.75,0.95),0.3,{u,until:id==='env2'?1.0:99});
   if(id==='env2'){L.c=lab(NAME[2],'red',V(0.6,2.2,0.9),1.6,{u,s:1.1});L.d=lab('患者が手術室に入ってから開封','y',V(0.6,1.4,0.9),2.2,ex);}}
  if(id==='sum2'){L.a=lab('皮膚を切っただけ','red',KNEE.clone().add(V(0,0.4,0.2)),0.6,{u,s:1.2});}
 }
 // knee
 if(w==='knee'){const o={t,oa:1};
  if(id==='knee1'||id==='knee2'){o.oa=0;
   if(id==='knee1'){L.f=lab('大腿骨','',KC(0,2.3,0.7),0.2,ex);L.t=lab('脛骨','',KC(0,-1.2,0.7),0.6,ex);L.c=lab('軟骨（クッション）','teal',KC(-0.6,0.25,1.1),2.4,{u,s:1.1});}
   else L.m=lab('半月板','red',KC(1.05,0.35,0.8),0.8,{u,s:1.2});}
  if(id==='oa1'){o.oa=eio((u-0.8)/2.4);L.a=lab('すり減る','red',KC(-0.6,0.35,1.1),1.0,ex);L.b=lab('かけらが浮く','',KC(0.9,1.1,1.0),3.4,ex);}
  if(id==='scope2'){o.scope=clamp((u-0.4)/1.0);o.shaver=u>1.6?{tip:V(0.4,0.12,0.6).lerp(V(2.4,1.8,1.6),1-eout((u-1.6)/1.0)),on:false}:null;
   L.a=lab('カメラ','teal',KC(-1.6,1.4,1.1),1.0,ex);L.b=lab('器具','',KC(1.6,1.4,1.1),2.2,ex);}
  if(id==='lav1'||id==='lav2'){o.scope=1;o.flow=true;if(id==='lav2')o.wash=clamp((u-1.0)/5.0);
   if(id==='lav2'){L.i=lab('水を入れる','teal',KC(-1.7,1.25,0.6),0.6,ex);L.o=lab('流し出す','teal',KC(1.7,1.25,0.6),1.4,ex);}}
  if(id==='fix2'){o.scope=1;o.flow=u<3;o.wash=clamp(u/3);if(u>3){o.clean=true;const x=lerp(-0.8,0.9,clamp((u-3)/3));o.shave=x;o.shaver={tip:V(x,0.1,0.55),on:true}}
   L.a=lab('洗い流す','teal',KC(0,1.6,1.0),0.2,{u,until:3});L.b=lab('削り取る','',KC(0,1.6,1.0),3.1,ex);}
  if(id==='deb1'){o.clean=true;o.scope=1;o.flow=true;}
  if(id==='deb2'){o.clean=true;o.scope=1;const x=lerp(-0.9,0.9,clamp((u-1.6)/(s.len-2.2)));o.shave=x;o.shaver={tip:V(x,0.1,0.55),on:u>1.6};
   L.a=lab('ささくれた軟骨','red',KC(-0.4,0.45,1.0),0.4,{u,until:1.8});L.b=lab('削ってなめらかに','teal',KC(-0.1,0.6,1.0),2.0,ex);}
  if(id==='deb3'){o.clean=true;o.smooth=true;o.scope=1;o.trim=clamp((u-2.0)/1.2);o.shaver={tip:V(0.75,0.18,0.62),on:u>1.8&&u<3.4};
   L.a=lab('破れた半月板','red',KC(0.7,0.55,0.5),0.5,{u,until:3.2});L.b=lab('切りそろえる','teal',KC(0.7,0.55,0.5),3.3,ex);}
  if(id==='deb4'){o.clean=true;o.smooth=true;o.trim=1;}
  if(id==='sum1'){o.scope=1;o.flow=u<3;o.wash=clamp(u/2.5);if(u>2.5){o.clean=true;const x=lerp(-0.8,0.9,clamp((u-2.5)/2.5));o.shave=x;o.shaver={tip:V(x,0.1,0.55),on:true}}
   L.a=lab('洗う','teal',KC(-0.8,1.6,1.0),0.3,ex);L.b=lab('削る','',KC(0.8,1.6,1.0),2.6,ex);}
  kneeState(o);
 }
 // crowd
 if(w==='crowd'){
  fig.forEach((f,i)=>{let pos=f.A,col=0x9aa5b1,op=1,sc=1;const d=decl.has(i);
   if(id==='who1'){pos=f.A}
   if(id==='who2'){if(d){const k=eio((u-1.4-hash(i)*1.2)/2.2);pos=f.A.clone().lerp(f.D,k);col=0x5c677d;op=1-k}else pos=f.A}
   if(id==='who3'){if(d){op=0}else pos=f.A.clone().lerp(f.C,eio(u/1.4));if(u>3.4&&!d)col=female.has(i)?0xff8fab:0x4a6fa5}
   if(id==='rand'){if(d)op=0;else{const k=eio((u-0.6)/1.6);pos=f.C.clone().lerp(f.B,k);if(u>0.6)col=COL[grp[i]]}}
   if(['blind1','blind2','guess1','guess2','guess3'].includes(id)){if(d)op=0;else{pos=f.B;col=(id==='blind1'&&u<0.8)?COL[grp[i]]:0x9aa5b1}}
   if(id==='lim1'){if(d)op=0;else{pos=f.C;col=female.has(i)?0xff8fab:0x4a6fa5}}
   if(id==='lim3'){pos=d?f.D.clone().lerp(f.A,0.35):f.C;col=d?0x5c677d:0x9aa5b1;op=d?0.55:1}
   f.g.visible=op>0.02;f.m.opacity=op;f.g.position.copy(pos);f.m.color.set(col);
   f.g.position.y=(id==='rand'&&u>0.6&&u<2.2)?Math.abs(Math.sin(u*9+i))*0.06:0});
  if(id==='who1')L.n=lab('条件を満たした 324人','',V(0,0.6,-1.9),0.6,{u,s:1.2});
  if(id==='who2'){L.n=lab('144人が参加を断る','red',V(0,0.6,-3.2),1.6,{u,s:1.2});}
  if(id==='who3'){L.n=lab('参加 180人','',V(0,0.6,-1.4),0.6,{u,s:1.2});L.m=lab('平均52歳・9割以上が男性','teal',V(0,0.6,1.5),2.2,ex);}
  if(id==='rand'||id==='lim1'&&false){}
  if(id==='rand'){[[NAME[0]+' 61人'],[NAME[1]+' 59人'],[NAME[2]+' 60人']].forEach((tx,k)=>L['g'+k]=lab(tx[0],k===2?'red':'',V((k-1)*3.4,0.5,-1.45),2.4+0.3*k,ex));}
  if(id==='blind1'||id==='blind2'){[0,1,2].forEach(k=>L['q'+k]=lab('？','y',V((k-1)*3.4,0.6,0),0.8+0.15*k,{u,s:1.4}));
   L.p=lab(id==='blind1'?'患者は知らない':'評価する人も知らない',id==='blind1'?'':'teal',V(0,0.6,-1.6),0.4,ex);}
  if(id==='guess1'){[0,1,2].forEach(k=>L['q'+k]=lab('「偽手術だった？」','',V((k-1)*3.4,0.6,0),1.6+0.2*k,{u,bub:true}));}
  if(id==='lim1')L.m=lab('9割以上が男性','red',V(0,0.6,-1.4),0.4,{u,s:1.2});
  if(id==='lim3')L.m=lab('約4割が参加せず','red',V(0,0.6,-3.0),0.4,{u,s:1.2});
 }
 // bars
 if(w==='bars'){const H0=[0.75,0.75,1.65],H1=[53.7,51.4,51.6].map(v=>v/36);
  if(id==='predict'){bar.forEach((b,k)=>b.scale.y=back((u-0.2-0.15*k)/0.7)*H0[k]+0.001);
   L.t=lab('予想：手術後の痛み','',BW(V(0,0.12,0.75)),0.1,ex);
   L.lo=lab('痛みが減る','teal',BW(V(-0.4,1.15,0.3)),2.6,ex);L.hi=lab('痛いまま','red',BW(V(0.8,2.0,0.3)),3.6,ex);}
  if(id==='result1'||id==='result2'){const k=id==='result1'?eio((u-0.4)/1.4):1;bar.forEach((b,j)=>b.scale.y=lerp(H0[j],H1[j],k));
   L.t=lab('痛みのスコア（2年後・高いほど痛い）','',BW(V(0,0.12,0.75)),0.1,{u:id==='result1'?u:9});
   ['53.7','51.4','51.6'].forEach((tx,j)=>L['v'+j]=lab(tx,j===2?'red':'',BW(V((j-1)*0.8,H1[j]+0.25,0.3)),id==='result1'?[2.6,6.2,1.6][j]:0,{u:id==='result1'?u:9}));
   if(id==='result2')L.d=lab('ほぼ同じ','y',BW(V(0,0.8,0.4)),0.8,{u,s:1.5});}
  if(id==='better'||id==='better2'){const k=eio((u-1.0)/1.6);bar.forEach((b,j)=>b.scale.y=lerp(2.0,H1[j],id==='better'?k:1));
   if(id==='better')L.d=lab('③偽手術でも、良くなった人が多い','teal',BW(V(0.6,2.6,0.3)),1.6,{u,s:1.1});}
  if(id!=='result1'&&id!=='result2'&&id!=='better'&&id!=='better2'&&id!=='predict'){}
  ['①洗浄','②洗浄＋削る','③偽手術'].forEach((tx,j)=>L['l'+j]=lab(tx,j===2?'red':'',BW(V((j-1)*0.8,0.3,0.45)),0,{u:1}));
 }
 // stairs
 if(w==='stairs'){const rate=id==='worse1'||id==='worse2'?[0.75,1.0]:[1,1];const T0=id==='meas3'?0.4:0.6;
  climbers.forEach((c,k)=>{const prog=clamp((u-T0)/Math.max(2,s.len-1.2)*rate[k],0,1)*12;let x,y;
   if(prog<5){x=-3.0+prog*0.6;y=0.02}else{const stp=Math.min(6,Math.floor((prog-5)));x=0+stp*0.4+0.2;y=0.18*(stp+1)}
   const bob=Math.abs(Math.sin(u*7+k))*0.05;c.g.position.set(x-0.2,y+bob,k?0.35:-0.35);c.pose(0,0.4*Math.sin(u*7+k),0.3);c.pose(1,-0.4*Math.sin(u*7+k),0.3)});
  if(id==='meas3')L.a=lab('30m歩いて→階段','y',V(-0.8,2.0,0),0.4,{u,s:1.1});
  else{L.a=lab(NAME[1],'',wpos(climbers[0].head).add(V(0,0.38,0)),0.4,ex);L.b=lab(NAME[2],'red',wpos(climbers[1].head).add(V(0,0.38,0)),0.7,ex);
   if(id==='worse2')L.c=lab('2週間後・1年後に差','y',V(1.2,2.4,0),0.3,{u,s:1.1});}
 }
 // doc
 if(w==='doc'){stamp.visible=false;
  if(id==='guide1'){L.s=lab('2004年 アメリカの高齢者向け公的保険','teal',V(0,2.6,0.15),0.4,ex);L.n=lab('この手術は対象外','red',V(0,1.2,0.6),2.8,{u,s:1.3});}
  if(id==='guide2'){const d=clamp((u-3.0)/0.35);stamp.position.set(0.15,1.0,0.6-0.55*eout(d));stamp.scale.setScalar(1.6-0.6*eout(d));stamp.visible=u>2.8;
   L.s=lab('アメリカ整形外科学会の診療指針','teal',V(0,2.6,0.15),0.4,ex);L.n=lab('洗浄・デブリードマンは勧めない','red',V(0.15,0.25,0.75),3.3,{u,s:1.1});}
 }
 return L;
}
return {SHOTS,update,panel};
}
