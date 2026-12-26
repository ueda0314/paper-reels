// Hoover & Milich (1994) — mothers told "your son had sugar" (all sons actually got aspartame placebo)
// + Wolraich, Wilson & White (1995) — meta-analysis: no effect of sugar on behavior found
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI;
const YEL=0xe9b51e,BLUE=0x5b7db1;

// ---------- people: mother A (told "sugar") + son, mother B (told "no sugar") + son ----------
function mother(shirt,hair){const Q=person({seated:false,shirt,pants:0x4a4e69,hair});
 const hm=mat(hair,{roughness:.7});
 const h=mesh(new THREE.CapsuleGeometry(0.27,0.3,8,20),hm,V(0.17,-0.16,0),Q.head);h.scale.set(.7,1,1.15);
 mesh(new THREE.CylinderGeometry(0.27,0.46,0.75,28),mat(shirt),V(0,0.78,0),Q.g);return Q}
const MA=mother(YEL,0x5b3a29),MB=mother(BLUE,0x2b2320);
const son=(shirt,hair)=>{const Q=person({seated:false,shirt,pants:0x3d405b,hair});Q.g.scale.setScalar(0.62);return Q};
const SA=son(0xe76f51,0x5b3a29),SB=son(0x2a9d8f,0x2b2320);
const PEOPLE=[MA,MB,SA,SB];

// ---------- props ----------
// toy table with blocks
function toyTable(){const g=new THREE.Group();scene.add(g);const wood=mat(0xc89b6c);
 rbox(0.8,0.06,0.5,0.03,wood,V(0,0.5,0),g);for(const x of [-0.33,0.33])for(const z of [-0.18,0.18])limb(V(x,0,z),V(x,0.48,z),0.03,wood,g);
 const c=[0xe63946,0xf6d55c,0x3a86c8,0x57a773];g.blocks=[[-0.22,0.6,0],[-0.08,0.6,0.05],[-0.15,0.74,0.02],[0.2,0.6,0]].map((p,i)=>rbox(0.13,0.13,0.13,0.02,mat(c[i]),V(...p),g));return g}
const TA=toyTable(),TB=toyTable();
// cup with straw
function cup(){const g=new THREE.Group();scene.add(g);
 mesh(new THREE.CylinderGeometry(0.3,0.23,0.8,40,1,true),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.35,roughness:.1,side:THREE.DoubleSide}),V(0,0.4,0),g);
 mesh(new THREE.CylinderGeometry(0.275,0.22,0.62,40),mat(0xf07f8f,{roughness:.25}),V(0,0.33,0),g);
 mesh(new THREE.CylinderGeometry(0.23,0.23,0.03,40),mat(0xffffff),V(0,0.01,0),g);
 limb(V(-0.05,0.1,0.05),V(0.2,1.15,0),0.03,mat(0xffffff),g);return g}
const CA=cup(),CB=cup();
// sugar cubes
const cubeM=()=>new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,transparent:true});
const cubes=[...Array(7)].map((_,i)=>{const o=rbox(0.17,0.17,0.17,0.025,cubeM());o.userData={x:[-0.27,-0.09,0.09,0.27,-0.18,0,0.18][i],y:i<4?0.09:0.265,r:Math.sin(i*7.1)*0.3};return o});
function pile(on,x,y,z,s=1,op=1,lift=0){cubes.forEach((c,i)=>{const q=c.userData;c.visible=on&&op>0.01;c.material.opacity=op;c.scale.setScalar(s);c.position.set(x+q.x*s,y+q.y*s+lift*(1+0.25*i),z);c.rotation.y=q.r})}
// divider
const div=rbox(0.04,2.4,0.04,0.02,mat(0xffffff),V(0,1.2,-0.3));
// video camera on a tripod
const cam3=new THREE.Group();scene.add(cam3);
{const k=mat(0x2b2d42);rbox(0.5,0.32,0.28,0.05,k,V(0,1.2,0),cam3);
 const l=mesh(new THREE.CylinderGeometry(0.1,0.12,0.22,24),mat(0x111111),V(-0.34,1.2,0),cam3);l.rotation.z=PI/2;
 for(const [x,z] of [[-0.3,0.2],[0.3,0.2],[0,-0.35]])limb(V(0,1.05,0),V(x,0,z),0.025,k,cam3)}
const rec=mesh(new THREE.SphereGeometry(0.045,16,12),new THREE.MeshStandardMaterial({color:0xe63946,emissive:0xe63946}),V(0.12,1.42,0.05),cam3);
// clipboard (rating sheet)
const clip=new THREE.Group();scene.add(clip);
rbox(0.5,0.66,0.03,0.03,mat(0xb08968),V(0,0,0),clip);rbox(0.43,0.55,0.02,0.01,mat(0xffffff),V(0,-0.03,0.02),clip);rbox(0.18,0.07,0.04,0.02,mat(0x8d99ae),V(0,0.31,0.02),clip);
for(let j=0;j<3;j++)for(let i=0;i<5;i++)mesh(new THREE.CylinderGeometry(0.025,0.025,0.01,16),mat(i===[3,2,3][j]?0x111111:0xcfcfcf),V(-0.14+i*0.07,0.1-j*0.14,0.035),clip).rotation.x=PI/2;
// shared rating scale (schematic): calm <-> restless, two pointers
const gauge=new THREE.Group();scene.add(gauge);
rbox(2.7,0.09,0.09,0.04,mat(0x333333),V(0,0,0),gauge);
for(let i=0;i<7;i++)rbox(0.03,0.2,0.05,0.01,mat(0x333333),V(-1.2+i*0.4,0,0),gauge);
const ptr=c=>{const g=new THREE.Group();gauge.add(g);const o=mesh(new THREE.ConeGeometry(0.12,0.26,24),mat(c),V(0,0,0),g);return g};
const pA=ptr(YEL),pB=ptr(BLUE);pA.children[0].rotation.z=PI;
// crowd of 35 boys (7 x 5)
const crowd=new THREE.Group();scene.add(crowd);const kids=[];
{const cs=[0xe76f51,0x2a9d8f,0xf4a261,0x3a86c8,0x9b72b0];const sk=mat(0xffdcbf),hr=[mat(0x5b3a29),mat(0x2b2320)];
 for(let r=0;r<5;r++)for(let c=0;c<7;c++){const g=new THREE.Group();g.position.set((c-3)*0.42,0,(r-2)*0.42);crowd.add(g);
  mesh(new THREE.CapsuleGeometry(0.1,0.16,6,14),mat(cs[(r*3+c)%5]),V(0,0.2,0),g);mesh(new THREE.SphereGeometry(0.13,24,16),sk,V(0,0.47,0),g);
  const h=mesh(new THREE.SphereGeometry(0.138,24,16,0,PI*2,0,PI*0.42),hr[(r+c)%2],V(0,0.48,-0.01),g);h.rotation.x=-0.35;
  for(const x of [-0.045,0.045])mesh(new THREE.SphereGeometry(0.016,8,6),mat(0x111111),V(x,0.48,0.125),g);kids.push(g)}}
// 16 reports
const papers=[...Array(16)].map((_,i)=>{const g=new THREE.Group();scene.add(g);rbox(0.42,0.56,0.03,0.01,mat(0xffffff),V(0,0,0),g);
 rbox(0.28,0.04,0.035,0.005,mat(0x333333),V(0,0.19,0.003),g);for(let j=0;j<4;j++)rbox(0.32,0.018,0.035,0.004,mat(0xb5b5b5),V(0,0.08-j*0.08,0.003),g);return g});
// tinted lens = the expectation
const lens=new THREE.Group();scene.add(lens);
mesh(new THREE.TorusGeometry(0.62,0.06,16,64),mat(0x2b2d42),V(0,0,0),lens);
const glassM=new THREE.MeshStandardMaterial({color:0xffc400,transparent:true,opacity:.38,roughness:.1,side:THREE.DoubleSide,depthWrite:false});
const gl=mesh(new THREE.CircleGeometry(0.6,64),glassM,V(0,0,0),lens);gl.castShadow=false;
limb(V(0,-0.66,0),V(0,-1.15,0),0.06,mat(0x2b2d42),lens);

// ---------- helpers ----------
const FR=PI/2; // face the camera
function place(Q,x,z,r){Q.g.position.set(x,0,z);Q.g.rotation.set(0,r,0)}
function calm(Q,t,ph=0){Q.pose(0,0.75+0.12*Math.sin(t*2.2+ph),1.0);Q.pose(1,0.75-0.12*Math.sin(t*2.2+ph),1.0);Q.head.rotation.z=0.12+0.04*Math.sin(t*1.6+ph)}
function restless(Q,t){Q.g.position.y=0.13*Math.abs(Math.sin(t*9));Q.g.position.x+=0.05*Math.sin(t*13);Q.pose(0,1.9+0.8*Math.sin(t*14),0.6);Q.pose(1,1.9-0.8*Math.sin(t*14),0.6);Q.head.rotation.z=0.2*Math.sin(t*11)}
// two pairs side by side: mothers outside, sons inside
function pairs(t){place(MA,-1.3,0,PI*0.72);place(MB,1.3,0,PI*0.28);place(SA,-0.52,0.15,FR);place(SB,0.52,0.15,FR);
 PEOPLE.forEach(q=>q.g.visible=true);div.visible=true;calm(SA,t);calm(SB,t,1);MA.head.rotation.z=MB.head.rotation.z=0.12}
function onePair(t){place(MA,0.72,-0.1,0.45);place(SA,-0.6,0.1,PI*0.62);MA.g.visible=SA.g.visible=true;TA.visible=true;TA.position.set(-0.75,0,0.55);calm(SA,t);MA.head.rotation.z=0.18}

const SHOTS={
 // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(0.1,1.9,8.0),V(0.05,1.45,0),V(0,1.8,7.0),V(0,1.4,0),'dark',38],
 hook2:[V(0,1.3,5.6),V(0,0.62,0),V(0,1.1,4.9),V(0,0.6,0),'dark',38],
 title:[V(1.6,2.5,9.6),V(0,1.35,0),V(0.9,2.3,9.0),V(0,1.35,0),'cream',38],
 who:[V(0,3.9,8.8),V(0,1.75,0),V(0,3.6,8.4),V(0,1.75,0),'sky',38],
 told:[V(0,1.9,9.6),V(0,1.75,0),V(0,1.9,9.2),V(0,1.75,0),'lav',38],
 secret:[V(0,1.6,6.8),V(0,0.72,0),V(0,1.4,6.2),V(0,0.7,0),'mint',38],
 play:[V(-0.5,2.0,8.8),V(0,1.35,0),V(0.3,1.9,8.2),V(0,1.35,0),'rose',38],
 predict:[V(0,2.0,10.4),V(0,2.02,0),V(0,2.0,10.1),V(0,2.02,0),'sky',38],
 result:[V(0,2.0,10.1),V(0,2.02,0),V(0,2.0,9.8),V(0,2.02,0),'mint',38],
 act:[V(0.6,1.9,8.2),V(0,1.45,0),V(0.2,1.8,7.4),V(0,1.45,0),'rose',38],
 meta:[V(0,1.5,7.8),V(0,1.3,0),V(0,1.5,7.4),V(0,1.3,0),'sky',38],
 why:[V(0.4,1.9,8.2),V(0.05,1.45,0),V(0,1.8,7.6),V(0.05,1.45,0),'lav',38],
 end:[V(0,1.9,6.8),V(0,1.85,0),V(0,1.9,6.0),V(0,1.85,0),'dark',38],
};

function update(id,u,t,s){
 const L={};
 for(const Q of PEOPLE){Q.g.visible=false;Q.g.position.y=0;Q.g.rotation.set(0,0,0);Q.head.rotation.set(0,0,0);Q.pose(0,0.35,0.7);Q.pose(1,0.35,0.7)}
 [TA,TB,CA,CB,div,cam3,clip,gauge,crowd,lens].forEach(o=>o.visible=false);papers.forEach(o=>o.visible=false);pile(false,0,0,0);
 CA.scale.setScalar(1);CB.scale.setScalar(1);
 const tag=(k,txt,cls,w,at,sc=1,until=1e9)=>{L[k]=[txt,cls,w,u<until?eout((u-at)/0.22):0,0,sc*back((u-at)/0.32)]};
 const bub=(k,txt,w,at,sc=1)=>{L[k]=[txt,'',w,eout((u-at)/0.2),0,sc*back((u-at)/0.3),true]};

 if(id==='hook'){onePair(t);pile(true,-0.35,2.2,0,1.0,eout((u-0.4)/0.3),0.04*Math.sin(t*3));
  if(u>4.4)restless(SA,t);
  tag('s','砂糖たっぷり','y',V(-0.35,2.05,0.1),0.5,0.9);
  if(u>4.4)tag('r','落ち着きがない…','',V(-0.55,0.2,0.9),4.6,1.0)}
 if(id==='hook2'){CA.visible=true;CA.position.set(0,0,0);CA.rotation.y=0.2*Math.sin(t);
  const k=eio((u-0.8)/0.7);pile(true,0,1.22,0,0.9,1-k,1.2*k);
  tag('z','砂糖 0','y',V(0,0.36,0.35),1.25,1.7)}
 if(id==='title'){pairs(t);div.visible=false;tag('t','Hoover & Milich (1994)','',V(0,1.95,0),0.3,0.85)}
 if(id==='who'){crowd.visible=true;crowd.position.set(0,0,0.9);kids.forEach((g,i)=>{const q=back((u-0.1-i*0.03)/0.3);g.scale.setScalar(Math.max(0.001,q));g.position.y=0.03*Math.abs(Math.sin(t*4+i))});
  MA.g.visible=MB.g.visible=u>1.9;const m=Math.max(0.001,back((u-1.9)/0.4));for(const [Q,x] of [[MA,-0.55],[MB,0.55]]){place(Q,x,-1.1,FR);Q.g.scale.setScalar(m)}
  bub('b','うちの子は砂糖に敏感',V(0,2.6,-1.1),2.6,0.9)}
 else{MA.g.scale.setScalar(1);MB.g.scale.setScalar(1)}
 if(id==='told'){pairs(t);
  bub('a','砂糖\nたっぷり',V(-0.95,2.5,0),1.1,0.95);bub('b','砂糖なしの\n偽物',V(0.95,2.5,0),4.0,0.95);
  tag('la','母親A','y',V(-1.25,1.05,0.5),0.3,0.85);tag('lb','母親B','',V(1.25,1.05,0.5),3.2,0.85);
  tag('r','ランダムに2組','',V(0,-0.2,0.6),0.3,0.85)}
 if(id==='secret'){CA.visible=CB.visible=true;CA.position.set(-0.72,0,0);CB.position.set(0.72,0,0);
  tag('la','A の子','y',V(-0.72,1.5,0),0.1,0.95);tag('lb','B の子','',V(0.72,1.5,0),0.1,0.95);
  tag('z1','砂糖 0','',V(-0.72,0.35,0.35),0.85,1.1);tag('z2','砂糖 0','',V(0.72,0.35,0.35),1.0,1.1);
  tag('q','中身は同じ 人工甘味料','teal',V(0,-0.3,0.4),2.1,1.0)}
 if(id==='play'){onePair(t);cam3.visible=true;cam3.position.set(1.05,0,1.5);cam3.rotation.y=-0.75;cam3.scale.setScalar(0.72);rec.visible=(t*1.6)%1<0.6;
  const k=back((u-3.7)/0.4);clip.visible=u>3.7;clip.position.set(-0.55,2.15,0.2);clip.scale.setScalar(Math.max(0.001,1.1*k));clip.rotation.y=0.15*Math.sin(t*1.5);
  tag('v','録画','red',V(1.05,1.35,1.5),1.0,0.8);tag('c','落ち着きのなさは？','y',V(-0.45,1.62,0.4),3.9,0.8)}
 if(id==='predict'||id==='result'){pairs(t);gauge.visible=true;gauge.position.set(0,2.95,0);
  const r=id==='result',on=r?1:back((u-3.4)/0.4),x=-0.4;const k=r?back((u-4.5)/0.8):0;
  pA.position.set(lerp(x,0.4,k),0.25,0);pB.position.set(x,-0.25,0);pA.scale.setScalar(Math.max(0.001,on));pB.scale.setScalar(Math.max(0.001,on));
  tag('lo','落ち着いている','',V(-0.95,3.36,0),r?-1:2.9,0.72);tag('hi','落ち着きがない','',V(0.95,3.36,0),r?-1:2.9,0.72);
  tag('la','母親A','y',V(-1.25,1.05,0.5),r?-1:0.2,0.85);tag('lb','母親B','',V(1.25,1.05,0.5),r?-1:0.2,0.85);
  if(!r){tag('z1','砂糖 0','',V(-0.52,0.85,0.6),1.2,0.8);tag('z2','砂糖 0','',V(0.52,0.85,0.6),1.35,0.8);tag('e','同じくらい？','y',V(0.45,2.6,0.1),4.2,0.85)}
  else{bub('a','砂糖を\nとった',V(-1.0,2.1,0.3),1.2,0.6);tag('h','Aの評価が高い','red',V(0.75,2.55,0.1),5.0,0.85);tag('m','模式図','',V(-1.2,2.66,0.1),0.2,0.65)}}
 if(id==='act'){onePair(t);const k=eio((u-0.8)/1.4);place(MA,lerp(1.1,0.18,k),-0.1,0.3);MA.g.rotation.z=0.1*k;MA.head.rotation.z=0.3*k;MA.pose(0,0.2,0.5+0.12*Math.sin(t*4));MA.pose(1,0.2,0.5);
  tag('a','すぐそばに','y',V(0.85,1.55,0.4),1.5,0.95);tag('b','小言','',V(-0.75,2.35,0.2),2.8,1.05);tag('c','じっと見る','',V(-0.75,1.95,0.2),4.0,1.05);
  tag('d','多い傾向','red',V(-0.75,1.55,0.3),5.1,0.8)}
 if(id==='meta'){
  CA.visible=u<2.3;CA.position.set(-0.35,0.5,0);pile(u<2.3,0.5,0.5,0,1.1,1);
  papers.forEach((g,i)=>{const at=2.3+i*0.07,q=back((u-at)/0.35);g.visible=u>at;g.scale.setScalar(Math.max(0.001,0.76*q));g.position.set((i%8-3.5)*0.34,1.75-Math.floor(i/8)*0.6,0);g.rotation.z=0.05*Math.sin(i*5)});
  tag('n','16本の報告 → 1つの分析','y',V(0,0.55,0.2),2.9,0.95);
  tag('r','影響は見つからず','red',V(0,1.4,0.3),6.4,1.25);
  tag('c','※小さな影響や 一部の子への\n影響までは否定できない','',V(0,-0.12,0.2),6.9,0.72)}
 if(id==='why'){onePair(t);TA.visible=false;place(SA,-0.65,0,PI*0.8);place(MA,1.0,0,0.15);calm(SA,t);
  lens.visible=u>1.7;const q=Math.max(0.001,back((u-1.8)/0.4));lens.position.set(lerp(0.25,-0.58,eio((u-2.4)/0.7)),1.15,0.75);lens.scale.setScalar(q);
  if(u>2.8)restless(SA,t);
  tag('o','思い込み','y',V(lens.position.x,2.05,0.75),1.9,1.05)}
 if(id==='end'||id==='cite'||id==='outro'){MB.g.visible=true;place(MB,0,0,FR);MB.pose(0,0.95,0.9);
  lens.visible=true;const k=id==='end'?eio((u-0.3)/1.0):1;lens.position.set(0,lerp(0.9,1.88,k),0.75);lens.rotation.z=0.05*Math.sin(t*2);
  if(id==='end')tag('q','？','y',V(0.85,2.5,0.4),1.7,1.6)}
 else lens.rotation.z=0;
 return L;
}
return {SHOTS,update};
}
