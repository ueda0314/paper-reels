// Simons & Levin (1998) — person swap during a real-world conversation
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
// P = pedestrian (older, grey hair, glasses). A = first asker. B = second asker (taller, different clothes). C = front door carrier
const P=person({seated:false,shirt:0x6d6875,pants:0x8d7b68,hair:0xbfbfbf,glasses:true,pos:V(-0.85,0,0),rotY:PI});
const A=person({seated:false,shirt:0x2a9d8f,pants:0x3d405b,hair:0x3a2a1a,pos:V(0.85,0,0),rotY:0});
const B=person({seated:false,shirt:0xf4a261,pants:0x6b705c,hair:0x111111,pos:V(0,0,1),rotY:-PI/2});B.g.scale.setScalar(1.04);
const C=person({seated:false,shirt:0x8d99ae,pants:0x3d405b,hair:0x6b4226,pos:V(0,0,-1),rotY:-PI/2});
P.g.scale.setScalar(0.97);
// map in A's right hand
const mapM=mat(0xfdf6e3),mapL=mat(0x5fa8d3);
const mapG=new THREE.Group();A.arms[0].hand.add(mapG);rbox(0.03,0.34,0.44,0.01,mapM,V(-0.06,-0.12,0),mapG);rbox(0.035,0.04,0.3,0.01,mapL,V(-0.06,-0.05,0),mapG);
// construction worker outfits (hard hat + vest) for A and B
const hatM=mat(0xffc300,{roughness:.35}),vestM=mat(0xff7b00,{roughness:.6}),stripeM=mat(0xf1f1f1,{roughness:.3});
function worker(Q){const parts=[];const h=mesh(new THREE.SphereGeometry(0.4,32,16,0,PI*2,0,PI/2),hatM,V(0,0.07,0),Q.head);const br=mesh(new THREE.CylinderGeometry(0.47,0.47,0.04,32),hatM,V(0,0.08,0),Q.head);
 const v=mesh(new THREE.CapsuleGeometry(0.315,0.36,8,20),vestM,V(0,1.3,0),Q.g);const s=mesh(new THREE.CylinderGeometry(0.33,0.33,0.06,24),stripeM,V(0,1.22,0),Q.g);
 parts.push(h,br,v,s);parts.forEach(o=>o.visible=false);return on=>parts.forEach(o=>o.visible=on)}
const wA=worker(A),wB=worker(B);
// door
const door=new THREE.Group();scene.add(door);
const doorM=mat(0xf7f3ea,{roughness:.5}),frameM=mat(0xa47148,{roughness:.6});
rbox(0.09,1.75,1.6,0.03,doorM,V(0,0,0),door);
for(const y of [-0.42,0.42])rbox(0.11,0.62,1.2,0.04,frameM,V(0,y,0),door).scale.set(1,1,1);
rbox(0.1,0.56,1.1,0.04,doorM,V(0,0.42,0),door);rbox(0.1,0.56,1.1,0.04,doorM,V(0,-0.42,0),door);
mesh(new THREE.SphereGeometry(0.06,16,12),mat(0xd4a017,{metalness:.6,roughness:.3}),V(0.08,0,-0.62),door);
const DOOR_Y=1.7,HALF=0.8,SLOT=1.05;

// ---------- crowds for numbers ----------
function crowd(n,cols,sp=0.42){const g=new THREE.Group();scene.add(g);g.visible=false;const f=[];
 for(let i=0;i<n;i++){const r=Math.floor(i/cols),c=i%cols;const q=new THREE.Group();q.position.set((c-(cols-1)/2)*sp,0,(r-(Math.ceil(n/cols)-1)/2)*sp*1.5);g.add(q);
  const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5});mesh(new THREE.CapsuleGeometry(0.1,0.16,5,10),m,V(0,0.19,0),q);mesh(new THREE.SphereGeometry(0.095,14,10),m,V(0,0.46,0),q);f.push({q,m})}
 return {g,f}}
const C15=crowd(15,5,0.5),C12=crowd(12,4,0.5);
const paint=(F,idx,col,em,k)=>{F.f.forEach(o=>{o.m.color.set(0x9aa5b1);o.m.emissive.set(0);o.q.position.y=0});idx.slice(0,k).forEach(j=>{F.f[j].m.color.set(col);F.f[j].m.emissive.set(em)})};
const MISS15=[0,2,4,5,7,9,12,13],HIT15=[1,3,6,8,10,11,14],HIT12=[1,5,6,10];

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
const pointP=(on)=>{if(on)P.pose(1,1.9,0.15,0.6);else P.pose(1,0.4,0.9)};

const SHOTS={
 // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(-4.4,2.9,-1.9),V(0.5,1.55,0.2),V(-3.9,2.75,-1.6),V(0.5,1.6,0.2),'dark',34],
 hook2:[V(4.4,5.0,6.2),V(0,1.7,0.4),V(3.8,4.5,5.4),V(0,1.7,0.2),'dark',38],
 title:[V(6.5,4.6,8.5),V(0,1.0,0),V(5.4,3.9,7.0),V(0,1.1,0),'cream',38],
 ask:[V(3.0,2.5,-8.0),V(0.2,1.35,0),V(2.6,2.4,-7.2),V(0.1,1.4,0),'sky',38],
 door:[V(5.2,3.2,-7.2),V(-0.2,1.3,1.4),V(4.6,3.0,-6.4),V(-0.2,1.3,0.9),'cream',40],
 swap:[V(0.8,9.0,5.0),V(0,0.9,0.3),V(0.6,8.4,4.5),V(0,0.9,0.2),'rose',36],
 diff:[V(-6.6,1.9,0),V(0.85,1.35,0),V(-6.0,1.9,0),V(0.85,1.4,0),'lav',32],
 predict:[V(-4.4,2.9,-1.9),V(0.5,1.6,0.2),V(-4.0,2.8,-1.6),V(0.5,1.65,0.2),'sky',34],
 result:[V(0,7.6,5.9),V(0,0.75,0),V(0,7.2,5.5),V(0,0.75,0),'mint',36],
 why:[V(-4.4,2.1,0),V(0.85,1.55,0),V(-3.8,2.1,0),V(0.85,1.6,0),'lav',34],
 group:[V(-3.4,2.0,-1.2),V(0.85,1.5,0),V(-3.0,1.95,-1.0),V(0.85,1.5,0),'gray',38],
 caveat:[V(0,7.2,5.5),V(0,0.75,0),V(0,7.6,5.9),V(0,0.75,0),'dark',38],
 end:[V(-4.4,2.9,-1.9),V(0.5,1.6,0.2),V(-3.8,2.75,-1.5),V(0.5,1.65,0.2),'dark',34],
};
const crowdCam=()=>{camera.position.set(0,7.2,5.5);camera.lookAt(0,0.75,0);camera.fov=36;camera.updateProjectionMatrix();camera.updateMatrixWorld()};

function update(id,u,t,s){
 const L={};const len=s.len;
 // reset
 set.visible=true;[P,A,B,C].forEach(Q=>{Q.eyes.forEach(e=>e.visible=true);Q.g.visible=true;Q.g.position.y=0;Q.head.rotation.set(0,0,0);Q.pose(0,0.5,1.0);Q.pose(1,0.5,1.0);Q.headM.opacity=1});
 C15.g.visible=false;C12.g.visible=false;wA(false);wB(false);
 P.g.position.set(-0.85,0,0);P.g.rotation.y=PI;
 const talk=(Q,k)=>{Q.head.rotation.z=0.04*Math.sin(t*9)*k};
 if(id==='hook'){const w=setSwap(clamp((u-0.4)/2.8),t);pointP(u<1.2||u>2.6);talk(B,1);
  if(u>3.0)L.q=['？','y',wpos(B.head).add(V(0,0.55,0)),eout((u-3.0)/0.2),0,back((u-3.0)/0.3)]}
 if(id==='hook2'){const w=setSwap(clamp((u-0.2)/4.2),t);pointP(true);
  L.a=['A','teal',wpos(A.head).add(V(0,0.6,0)),eout((u-0.2)/0.2),0,back((u-0.2)/0.3)];
  L.b=['B','red',wpos(B.head).add(V(0,0.62,0)),eout((u-0.5)/0.2),0,back((u-0.5)/0.3)];
  L.p=['道案内中','',wpos(P.head).add(V(0,0.6,0)),eout((u-0.1)/0.2)*(u<4.4?1:0),0,1];
  if(u>4.4)L.x=['気づかない…','y',wpos(P.head).add(V(0,0.6,0)),eout((u-4.4)/0.2),0,back((u-4.4)/0.3)]}
 if(id==='title'){pre();talk(A,1);pointP(u>1.5);L.t=['Simons & Levin (1998)','',V(0,0.4,0.9),eout((u-0.3)/0.3),0,back((u-0.3)/0.35)]}
 if(id==='ask'){pre();const k=eio(clamp(u/1.6));A.g.position.set(lerp(3.2,0.85,k),0,0);if(u<1.6)walk(A,u);else{A.pose(0,1.1,1.3);talk(A,1)}
  P.head.rotation.y=u<1.6?-0.25*(1-k):0;pointP(u>3.0);
  L.a=['すみません、\n○○はどこですか？','',wpos(A.head).add(V(0,0.5,0)),eout((u-1.7)/0.2),0,back((u-1.7)/0.3),true];
  if(u>3.0)L.b=['あっちです','',wpos(P.head).add(V(0,0.5,0)),eout((u-3.0)/0.2),0,back((u-3.0)/0.3),true];if(u>3.0)L.a[3]=0}
 if(id==='door'){setSwap(lerp(0,0.38,eio(u/len)),t);pointP(true);talk(P,1);
  L.d=['ドア','y',wpos(door).add(V(0,1.1,0)),eout((u-0.9)/0.2),0,back((u-0.9)/0.3)];
  L.t=['10秒後','',wpos(P.head).add(V(0,0.6,0)),eout((u-0.2)/0.2),0,back((u-0.2)/0.3)]}
 if(id==='swap'){const w=setSwap(lerp(0.38,0.66,clamp((u-0.2)/(len-0.6))),t);pointP(true);
  L.a=['A','teal',wpos(A.head).add(V(0,0.5,0)),1,0,1];L.b=['B','red',wpos(B.head).add(V(0,0.5,0)),1,0,1];
  L.s=['ドアの陰で 1秒','y',V(0,2.7,0.9),eout((u-1.4)/0.2),0,back((u-1.4)/0.3)]}
 if(id==='diff'){door.visible=false;C.g.visible=false;P.g.visible=false;mapG.visible=false;
  A.g.position.set(0.85,0,0.62);A.g.rotation.y=0;B.g.position.set(0.85,0,-0.62);B.g.rotation.y=0;
  L.a=['A','teal',wpos(A.g).add(V(0,0.95,0)),1,0,1.4];L.b=['B','red',wpos(B.g).add(V(0,0.95,0)),1,0,1.4];
  L.c=['服','y',V(0.6,1.25,0),eout((u-0.6)/0.2),0,1.4*back((u-0.6)/0.3)];
  L.h=['背 約5cm','y',V(0.6,2.0,0),eout((u-1.3)/0.2),0,1.4*back((u-1.3)/0.3)];
  L.v=['声','y',V(0.6,1.65,0),eout((u-2.0)/0.2),0,1.4*back((u-2.0)/0.3)]}
 if(id==='predict'){post();pointP(u<1.1);talk(B,1);P.head.rotation.y=u>1.1?0.12*Math.sin((u-1.1)*3):0;
  L.a=['…え、別人？','',wpos(P.head).add(V(0.2,0.55,0)),eout((u-1.1)/0.2),0,back((u-1.1)/0.3),true];
  L.p=['予想','y',wpos(B.head).add(V(0,0.62,0)),eout((u-2.6)/0.2),0,back((u-2.6)/0.3)]}
 if(id==='result'){set.visible=false;[P,A,B,C].forEach(Q=>Q.g.visible=false);door.visible=false;C15.g.visible=true;
  const k=Math.floor(clamp((u-1.2)/1.6)*8);paint(C15,MISS15,0xe63946,0x3a0000,k);
  if(u>3.2){HIT15.forEach(j=>{C15.f[j].m.color.set(0x2a9d8f)})}
  L.a=['気づかず 8人','red',V(-0.6,0.5,-1.25),eout((u-3.0)/0.2),0,1.3*back((u-3.0)/0.3)];
  L.b=['気づいた 7人','teal',V(0.6,0.5,-1.25),eout((u-3.5)/0.2),0,1.3*back((u-3.5)/0.3)]}
 if(id==='why'){post();P.g.visible=false;B.headM.opacity=lerp(1,0.15,eout((u-0.6)/0.6));
  B.eyes.forEach(e=>e.visible=u<0.9);L.q=['？','y',wpos(B.head),eout((u-0.9)/0.3),0,2.6*back((u-0.9)/0.3)];
  L.s=['道を聞いてきた学生','y',wpos(B.g).add(V(0,1.5,0)),eout((u-2.9)/0.2),0,back((u-2.9)/0.3)]}
 if(id==='group'){
  if(u<3.3){crowdCam();set.visible=false;[P,A,B,C].forEach(Q=>Q.g.visible=false);door.visible=false;C15.g.visible=true;paint(C15,[],0,0,0);
   HIT15.forEach(j=>{C15.f[j].m.color.set(0x2a9d8f);C15.f[j].m.emissive.set(0x002a24)});
   L.a=['気づいた7人＝20〜30代','teal',V(0,0.5,-1.25),eout((u-0.4)/0.2),-50,1.3*back((u-0.4)/0.3)];
   L.b=['見落とした8人＝35〜65歳','',V(0,0.5,-1.25),eout((u-1.4)/0.2),40,1.3*back((u-1.4)/0.3)]}
  else if(u<5.3){camera.position.set(-6.3,1.9,0);camera.lookAt(0.85,1.4,0);camera.fov=34;camera.updateProjectionMatrix();camera.updateMatrixWorld();door.visible=false;C.g.visible=false;P.g.visible=false;mapG.visible=false;wA(true);wB(true);
   A.g.position.set(0.85,0,0.62);A.g.rotation.y=0;B.g.position.set(0.85,0,-0.62);B.g.rotation.y=0;
   L.w=['作業員の服に','y',V(0.85,0.95,0),eout((u-3.4)/0.2),0,back((u-3.4)/0.3)]}
  else{crowdCam();set.visible=false;[P,A,B,C].forEach(Q=>Q.g.visible=false);door.visible=false;C12.g.visible=true;
   const k=Math.floor(clamp((u-6.2)/0.9)*4);paint(C12,HIT12,0x2a9d8f,0x002a24,k);
   L.c=['学生12人中 4人','teal',V(0,0.5,-1.25),eout((u-6.6)/0.2),0,1.3*back((u-6.6)/0.3)]}}
 if(id==='caveat'){set.visible=false;[P,A,B,C].forEach(Q=>Q.g.visible=false);door.visible=false;
  C15.g.visible=true;C12.g.visible=true;C15.g.position.x=-0.95;C12.g.position.x=0.95;C15.g.scale.setScalar(0.65);C12.g.scale.setScalar(0.65);paint(C15,[],0,0,0);paint(C12,[],0,0,0);
  L.a=['15人','',V(-0.95,0.5,-0.9),eout((u-0.6)/0.2),0,back((u-0.6)/0.3)];L.b=['12人','',V(0.95,0.5,-0.9),eout((u-0.9)/0.2),0,back((u-0.9)/0.3)]}
 else{C15.g.position.x=0;C12.g.position.x=0;C15.g.scale.setScalar(1);C12.g.scale.setScalar(1)}
 if(id==='end'||id==='cite'||id==='outro'){post();talk(B,1);pointP(true);B.headM.opacity=id==='end'?lerp(1,0.2,eout((u-1.2)/1.2)):0.2;
  if(id==='end')L.q=['？','y',wpos(B.head).add(V(0,0,0)),eout((u-1.6)/0.3),0,back((u-1.6)/0.35)]}
 return L;
}
return {SHOTS,update};
}
