// Simons & Levin (1998) — 「不思議な疑問」型の短縮版。道を教える人 P も途中で P1→P2 に入れ替わる（最後に種明かし）
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI;
// ---------- campus set ----------
const set=new THREE.Group();scene.add(set);
const pathM=mat(0xd9cbb3,{roughness:.95});
const path=mesh(new THREE.PlaneGeometry(2.6,40),pathM,V(0,0.005,0),set);path.rotation.x=-PI/2;path.castShadow=false;
const bldM=mat(0xc9b59a),winM=mat(0x7d8fa3,{roughness:.3}),roofM=mat(0x8c5a46);
function building(x,z,w,h,d,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;set.add(g);
 rbox(w,h,d,0.08,bldM,V(0,h/2,0),g);rbox(w+0.2,0.25,d+0.2,0.06,roofM,V(0,h+0.12,0),g);
 for(let r=0;r<Math.floor(h/1.3);r++)for(let c=0;c<Math.floor(w/1.1);c++)rbox(0.55,0.75,0.06,0.04,winM,V(-w/2+0.6+c*1.1,0.9+r*1.3,d/2+0.02),g);return g}
building(-6.5,-3,4.5,4.2,3,PI/2);building(6.8,2,4.5,3.6,3,-PI/2);building(-1.5,-9,7,5,3,0);
const trunkM=mat(0x7a5236),leafM=mat(0x6a994e,{roughness:.8}),leaf2=mat(0x8ab17d,{roughness:.8});
function tree(x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);set.add(g);
 mesh(new THREE.CylinderGeometry(0.1,0.14,1.4,12),trunkM,V(0,0.7,0),g);
 mesh(new THREE.SphereGeometry(0.75,24,16),leafM,V(0,1.9,0),g);mesh(new THREE.SphereGeometry(0.5,20,14),leaf2,V(0.35,2.3,0.2),g)}
[[-3,3],[6.5,8],[-3.4,-5],[5.5,-4],[-2.8,7.5],[5.5,-9.5]].forEach(([x,z],i)=>tree(x,z,0.9+0.15*(i%3)));
const lampM=mat(0x2b2d42);for(const [x,z] of [[1.8,3.5],[-1.8,-5]]){mesh(new THREE.CylinderGeometry(0.04,0.05,2.6,10),lampM,V(x,1.3,z),set);mesh(new THREE.SphereGeometry(0.14,16,12),mat(0xfff3c4,{emissive:0xffe08a,emissiveIntensity:.4}),V(x,2.65,z),set)}

// ---------- people ----------
// P1/P2 = 道を教える人（predict から P2 に変わる）。A = 最初に道を聞く人。B = 入れ替わる人（約5cm高い）。C = ドアの前側
const browM=mat(0x3a2a1a),lipM=mat(0x8c3b3b,{roughness:.5});
function face(Q,o={}){ // まゆ・口・耳・鼻・腰まわりを足して、なめらかなカートゥーンに寄せる
 const skin=Q.headM;const bm=o.brow!=null?mat(o.brow):browM;Q.brows=[];
 for(const z of [-0.12,0.12]){const b=mesh(new THREE.CapsuleGeometry(0.014,0.075,4,8),bm,V(-0.335,0.15,z),Q.head);b.rotation.x=PI/2+(z>0?1:-1)*(o.tilt??0.12);Q.brows.push(b)}
 Q.mouth=mesh(new THREE.SphereGeometry(0.05,20,12),lipM,V(-0.325,-0.14,0),Q.head);Q.mouth.scale.set(0.3,0.25,1);
 mesh(new THREE.SphereGeometry(0.035,16,12),skin,V(-0.36,-0.04,0),Q.head);
 for(const z of [-1,1]){const e=mesh(new THREE.SphereGeometry(0.075,16,12),skin,V(0.02,-0.02,0.355*z),Q.head);e.scale.set(0.8,1.1,0.45)}
 mesh(new THREE.SphereGeometry(0.318,32,20),mat(o.pants),V(0,0.915,0),Q.g).scale.set(1,0.76,1);
 if(o.collar){const c=mesh(new THREE.TorusGeometry(0.15,0.04,10,28),mat(o.collar),V(0,1.68,0),Q.g);c.rotation.x=PI/2}
 if(o.hairTuft)for(const [x,y,z,r] of o.hairTuft)mesh(new THREE.SphereGeometry(r,20,14),mat(o.hairCol,{roughness:.7}),V(x,y,z),Q.head)}
const say=(Q,t,k=1)=>{Q.mouth.scale.set(0.3,0.25+k*0.6*Math.abs(Math.sin(t*11)*Math.sin(t*4.3+1)),1-0.25*k*Math.abs(Math.sin(t*7)))};
const P1=person({seated:false,shirt:0x6d6875,pants:0x8d7b68,hair:0xbfbfbf,glasses:true,rotY:PI});
const P2=person({seated:false,shirt:0x5b7391,pants:0x4a4f5a,hair:0xb8935a,rotY:PI});
face(P1,{pants:0x8d7b68,brow:0x9a9a9a,collar:0xe8e4dc});face(P2,{pants:0x4a4f5a,brow:0x8a6a3a});
const A=person({seated:false,shirt:0x2a9d8f,pants:0x3d405b,hair:0x5a3a22,pos:V(0.85,0,0),rotY:0});
const B=person({seated:false,shirt:0xf4a261,pants:0x6b705c,hair:0x151515,pos:V(0,0,1),rotY:-PI/2});
const C=person({seated:false,shirt:0x8d99ae,pants:0x3d405b,hair:0x6b4226,pos:V(0,0,-1),rotY:-PI/2});
face(A,{pants:0x3d405b,collar:0xf1f1f1});face(C,{pants:0x3d405b});
face(B,{pants:0x6b705c,brow:0x111111,tilt:-0.15,hairCol:0x151515,hairTuft:[[-0.22,0.25,-0.16,0.1],[-0.25,0.27,-0.03,0.11],[-0.22,0.26,0.11,0.11],[-0.14,0.3,0.2,0.1],[-0.12,0.33,-0.08,0.1],[-0.1,0.33,0.07,0.11]]});
B.g.scale.setScalar(1.025); // 約5cm
[P1,P2].forEach(P=>P.g.scale.setScalar(0.97));
const ALL=[P1,P2,A,B,C];
const mapM=mat(0xfdf6e3),mapL=mat(0x5fa8d3);
const mapG=new THREE.Group();A.arms[0].hand.add(mapG);rbox(0.03,0.34,0.44,0.01,mapM,V(-0.06,-0.12,0),mapG);rbox(0.035,0.04,0.3,0.01,mapL,V(-0.06,-0.05,0),mapG);rbox(0.035,0.2,0.04,0.01,mat(0xe07a5f),V(-0.06,-0.14,0.08),mapG);
// door
const door=new THREE.Group();scene.add(door);
const doorM=mat(0xf7f3ea,{roughness:.5}),frameM=mat(0xa47148,{roughness:.6});
rbox(0.09,1.75,1.6,0.03,doorM,V(0,0,0),door);
for(const y of [-0.42,0.42])rbox(0.11,0.62,1.2,0.04,frameM,V(0,y,0),door).scale.set(1,1,1);
rbox(0.1,0.56,1.1,0.04,doorM,V(0,0.42,0),door);rbox(0.1,0.56,1.1,0.04,doorM,V(0,-0.42,0),door);
mesh(new THREE.SphereGeometry(0.06,16,12),mat(0xd4a017,{metalness:.6,roughness:.3}),V(0.08,0,-0.62),door);
const DOOR_Y=1.7,HALF=0.8,SLOT=1.05;

// ---------- swap choreography ----------
// s: door transit 0..1 (z from +5 to -5). swap happens while door center passes z≈0
const homeA=V(0.85,0,0);
function walk(Q,u,amp=1){Q.g.position.y=0.035*Math.abs(Math.sin(u*7))*amp;Q.pose(0,0.5+0.35*Math.sin(u*7)*amp,0.9);Q.pose(1,0.5-0.35*Math.sin(u*7)*amp,0.9)}
function carry(Q,front){if(front){Q.pose(0,-0.55,0.2);Q.pose(1,-0.55,0.2)}else{Q.pose(0,1.45,0.35);Q.pose(1,1.45,0.35)}}
function setSwap(s,u){
 const zc=lerp(5.5,-5.5,s);door.visible=true;C.g.visible=true;B.g.visible=true;
 door.position.set(0,DOOR_Y+0.02*Math.sin(u*14),zc);
 C.g.position.set(0,0,zc-SLOT);C.g.rotation.y=-PI/2;walk(C,u,0.4);carry(C,true);C.g.position.y=0.03*Math.abs(Math.sin(u*7));
 const w=eio(clamp((0.55-zc)/1.1)); // 0 before cover, 1 after
 const back=V(0,0,zc+SLOT);
 // A: home -> back slot ; B: back slot -> home
 A.g.position.lerpVectors(homeA,back,w);A.g.rotation.y=lerp(0,-PI/2,w);
 B.g.position.lerpVectors(back,homeA,w);B.g.rotation.y=lerp(-PI/2,0,w);
 if(w>=1){A.g.position.copy(back);carry(A,false);}
 if(w<=0){carry(B,false);}
 if(w>0&&w<1){walk(A,u,0.6);walk(B,u,0.6)}
 if(w<=0){A.pose(0,1.1,1.3);A.pose(1,0.5,1.0)}
 if(w>=1){B.pose(0,0.5,1.0);B.pose(1,0.5,1.0);B.head.rotation.y=0}
 mapG.visible=w<0.5;
 return w}
function pre(){door.visible=false;C.g.visible=false;B.g.visible=false;A.g.position.copy(homeA);A.g.rotation.y=0;mapG.visible=true}
function post(){door.visible=false;C.g.visible=false;A.g.visible=false;B.g.visible=true;B.g.position.copy(homeA);B.g.rotation.y=0;B.pose(0,0.5,1.0);B.pose(1,0.5,1.0)}
// ---------- 15人 ----------
const crowdG=new THREE.Group();scene.add(crowdG);const F15=[];
for(let i=0;i<15;i++){const q=new THREE.Group();crowdG.add(q);const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5});
 mesh(new THREE.CapsuleGeometry(0.1,0.16,6,14),m,V(0,0.19,0),q);mesh(new THREE.SphereGeometry(0.1,18,14),m,V(0,0.47,0),q);F15.push({q,m,x0:((i%5)-2)*0.4,z0:(Math.floor(i/5)-1)*0.62})}
const MISS=[0,1,2,5,6,7,10,11],HIT=[3,4,8,9,12,13,14];
MISS.forEach((j,k)=>{F15[j].x1=-0.86+(k%2)*0.42;F15[j].z1=(Math.floor(k/2)-1.5)*0.4-0.12});
HIT.forEach((j,k)=>{F15[j].x1=0.44+(k%2)*0.42;F15[j].z1=(Math.floor(k/2)-1.5)*0.4-0.12});
const cG=new THREE.Color(0x9aa5b1),cR=new THREE.Color(0xe63946),cT=new THREE.Color(0x2a9d8f);
function crowd(k){F15.forEach((f,j)=>{const miss=MISS.includes(j);f.q.position.set(lerp(f.x0,f.x1,k),0.12*Math.sin(PI*k),lerp(f.z0,f.z1,k));f.m.color.copy(cG).lerp(miss?cR:cT,k)})}

let P=P1;
const pointP=on=>{if(on)P.pose(1,1.9,0.15,0.6);else P.pose(1,0.4,0.9)};
const SHOTS={
 // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(-2.5,1.95,0),V(0.85,1.82,0),V(-1.75,1.98,0),V(0.85,1.88,0),'dark',34],
 ask:[V(3.6,2.7,-7.6),V(0.35,1.85,0),V(2.8,2.4,-7.0),V(0.0,1.85,0),'sky',36],
 door:[V(4.4,3.3,-6.6),V(0.1,1.8,1.0),V(4.0,3.1,-6.3),V(0.0,1.8,0.6),'cream',40],
 swap:[V(6.0,3.4,3.4),V(0.1,1.9,0.35),V(5.9,3.4,2.9),V(0.1,1.9,0.1),'rose',36],
 diff:[V(-6.0,1.9,0),V(0.85,1.7,0),V(-5.5,1.9,0),V(0.85,1.7,0),'lav',34],
 predict:[V(2.6,2.4,-6.4),V(0.0,1.85,0),V(2.5,2.35,-6.2),V(-0.1,1.85,0),'sky',36],
 result:[V(2.6,2.4,-6.4),V(0.0,1.85,0),V(2.4,2.3,-6.2),V(0,1.85,0),'mint',36],
 twist:[V(5.6,1.9,0),V(-0.85,1.7,0),V(5.4,1.9,0),V(-0.85,1.7,0),'dark',34],
 end:[V(5.4,1.9,0),V(-0.85,1.7,0),V(5.1,1.9,0),V(-0.85,1.7,0),'dark',34],
};
const cam=(p,l,f)=>{camera.position.copy(p);camera.lookAt(l);camera.fov=f;camera.updateProjectionMatrix();camera.updateMatrixWorld()};
const on=(u,a)=>[eout((u-a)/0.2),0,back((u-a)/0.3)];

function update(id,u,t,s){
 const L={},len=s.len;
 set.visible=true;crowdG.visible=false;
 ALL.forEach(Q=>{Q.g.visible=true;Q.g.position.y=0;Q.head.rotation.set(0,0,0);Q.pose(0,0.5,1.0);Q.pose(1,0.5,1.0);Q.headM.opacity=1;Q.mouth.visible=true;Q.eyes.forEach(e=>e.visible=true);Q.brows.forEach(e=>e.visible=true);Q.mouth.scale.set(0.3,0.25,1)});
 P=['hook','ask','door','swap'].includes(id)?P1:P2;(P===P1?P2:P1).g.visible=false;
 [P1,P2].forEach(Q=>{Q.g.position.set(-0.85,0,0);Q.g.rotation.y=PI});
 if(id==='hook'){P1.g.visible=false;setSwap(clamp((u-0.35)/2.5),t);if(u<1.2)say(A,t);
  if(u>1.9){const k=eio((u-1.9)/1.6);B.head.rotation.z=0.16*k;B.mouth.scale.set(0.3,0.25,1+0.5*k)}}
 if(id==='ask'){pre();const k=eio(clamp(u/1.5));A.g.position.set(lerp(3.0,0.85,k),0,0);
  if(u<1.5)walk(A,u);else{A.pose(0,1.1,1.3);say(A,t,u<4.6?1:0)}
  pointP(u>4.8);if(u>4.8)say(P,t);
  L.a=['道を教えて','',wpos(A.head).add(V(0,0.52,0)),eout((u-3.4)/0.2)*(u<4.8?1:0),0,back((u-3.4)/0.3),true];
  L.b=['あっちです','',wpos(P.head).add(V(0,0.52,0)),...on(u,4.8),true]}
 if(id==='door'){setSwap(lerp(0,0.4,eio(u/len)),t);pointP(true);say(P,t)}
 if(id==='swap'){setSwap(lerp(0.36,0.7,eio(clamp((u-0.3)/(len-0.9)))),t);pointP(true);
  L.a=['A','teal',wpos(A.head).add(V(0,0.55,0)),1,0,1.2];L.b=['B','red',wpos(B.head).add(V(0,0.55,0)),1,0,1.2]}
 if(id==='diff'){door.visible=false;C.g.visible=false;P.g.visible=false;mapG.visible=false;
  A.g.position.set(0.85,0,0.6);A.g.rotation.y=0;B.g.position.set(0.85,0,-0.6);B.g.rotation.y=0;say(A,t);say(B,t+1);
  L.a=['A','teal',V(0.5,1.28,0.6),1,0,1.4];L.b=['B','red',V(0.5,1.28,-0.6),1,0,1.4];
  L.c=['服','y',V(0.5,1.3,0),...on(u,0.35)];L.h=['背 約5cm','y',V(0.5,1.95,0),...on(u,0.75)];L.v=['声','y',V(0.5,1.62,0),...on(u,1.4)];
  for(const k of ['c','h','v'])L[k][5]*=1.3}
 if(id==='predict'){post();pointP(u<0.7);say(B,t);if(u>2.0){P.head.rotation.z=-0.18*eout((u-2.0)/0.3);P.brows.forEach(b=>b.position.y=0.19)}else P.brows.forEach(b=>b.position.y=0.15);
  L.a=['誰？','',wpos(P.head).add(V(0,0.52,0)),...on(u,2.2),true]}
 else P2.brows.forEach(b=>b.position.y=0.15);
 if(id==='result'){
  if(u<1.5){post();pointP(true);say(P,t)}
  else{set.visible=false;ALL.forEach(Q=>Q.g.visible=false);door.visible=false;crowdG.visible=true;cam(V(0,7.0,5.0),V(0,0.1,-0.5),32);
   crowd(eio(clamp((u-1.9)/0.7)));
   L.a=['気づかず 8人','red',V(-0.66,0.5,-1.3),...on(u,2.3)];L.b=['気づいた 7人','teal',V(0.66,0.5,-1.3),...on(u,2.8)];
   L.a[5]*=1.15;L.b[5]*=1.15}}
 if(['twist','end','cite','outro'].includes(id)){
  [A,B,C].forEach(Q=>Q.g.visible=false);door.visible=false;P1.g.visible=true;P2.g.visible=true;
  const k=id==='twist'?eio((u-3.4)/0.6):1;
  P1.g.position.set(-0.85,0,0.56*k);P2.g.position.set(-0.85,0,lerp(-6,-0.56,k));
  L.a=['前半','teal',V(-0.5,1.28,0.56*k),id==='twist'?eout((u-4.0)/0.2):1,0,1.4];L.b=['後半','red',V(-0.5,1.28,P2.g.position.z),id==='twist'?eout((u-4.2)/0.2):1,0,1.4];
  if(id==='end'){P1.head.rotation.z=0.1*eout(u/0.3);P2.head.rotation.z=-0.1*eout(u/0.3)}
  if(id==='cite'||id==='outro'){delete L.a;delete L.b}}
 return L;
}
return {SHOTS,update};
}
