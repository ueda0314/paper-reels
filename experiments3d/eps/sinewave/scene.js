// Remez et al. (1981) — サイン波音声。3本の光る線は、流れている音そのもの（tts.py が付ける tracks = 時刻, 3本の高さHz, 3本の強さ）
// play1 / play2 / play3 は同じ音・同じ線。voice は同じ文のもとの声で、線の代わりに口が動く
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI,show=(o,v)=>{o.visible=v};
// ---------- 聞いている人 ----------
const browM=mat(0x3a2a1a),lipM=mat(0x8c3b3b,{roughness:.5});
function face(Q,pants){Q.brows=[];for(const z of [-0.12,0.12]){const b=mesh(new THREE.CapsuleGeometry(0.013,0.07,4,8),browM,V(-0.335,0.15,z),Q.head);b.rotation.x=PI/2+(z>0?1:-1)*0.12;Q.brows.push(b)}
 Q.mouth=mesh(new THREE.SphereGeometry(0.05,20,12),lipM,V(-0.325,-0.14,0),Q.head);
 for(const z of [-1,1])mesh(new THREE.SphereGeometry(0.075,16,12),Q.headM,V(0.02,-0.02,0.355*z),Q.head).scale.set(0.8,1.1,0.45);
 mesh(new THREE.SphereGeometry(0.318,32,20),mat(pants),V(0,0.915,0),Q.g).scale.set(1,0.76,1)}
const mouth=(Q,k)=>Q.mouth.scale.set(0.3,0.25+0.95*k,1-0.3*k);
const hpM=mat(0x22242c,{roughness:.35}),hpR=mat(0xffe14d);
function phones(Q){const b=mesh(new THREE.TorusGeometry(0.41,0.035,12,40,PI),hpM,V(0.02,0.02,0),Q.head);b.rotation.y=PI/2;
 for(const z of [-1,1]){const c=mesh(new THREE.CylinderGeometry(0.15,0.15,0.11,28),hpM,V(0.02,-0.02,0.42*z),Q.head);c.rotation.x=PI/2;const d=mesh(new THREE.CylinderGeometry(0.08,0.08,0.12,24),hpR,V(0.02,-0.02,0.425*z),Q.head);d.rotation.x=PI/2}}
const you=person({seated:false,shirt:0x3a86c8,pants:0x2b2d42,hair:0x2b1d14});face(you,0x2b2d42);phones(you);
// 1981年の部屋: 机、テープデッキ、スピーカー、研究者、参加者
const lab=new THREE.Group();scene.add(lab);
const wall=rbox(9,6,0.2,0.05,mat(0xcfe0d8,{roughness:.95}),V(0,3,-2.2),lab);wall.castShadow=false;
rbox(9,0.2,0.1,0.03,mat(0xffffff),V(0,0.1,-2.05),lab);
const woodM=mat(0xa9744f,{roughness:.6}),metal=mat(0xb9bec6,{roughness:.35,metalness:.3}),blk=mat(0x2b2d36,{roughness:.5});
rbox(2.5,0.1,0.95,0.03,woodM,V(0,0.95,-0.15),lab);for(const x of [-1.12,1.12])for(const z of [-0.5,0.2])rbox(0.1,0.92,0.1,0.02,woodM,V(x,0.46,z),lab);
rbox(0.95,0.72,0.35,0.04,metal,V(0,1.36,-0.25),lab);
const reels=[];for(const x of [-0.23,0.23]){const r=new THREE.Group();r.position.set(x,1.47,-0.05);lab.add(r);const d=mesh(new THREE.CylinderGeometry(0.19,0.19,0.04,36),blk,V(0,0,0),r);d.rotation.x=PI/2;
 for(let i=0;i<3;i++){const h=mesh(new THREE.CylinderGeometry(0.045,0.045,0.05,18),metal,V(0.1*Math.cos(i*2.094),0.1*Math.sin(i*2.094),0.003),r);h.rotation.x=PI/2}reels.push(r)}
for(let i=0;i<5;i++)mesh(new THREE.SphereGeometry(0.03,14,10),i==0?mat(0xe63946):blk,V(-0.24+i*0.12,1.13,-0.06),lab);
for(const x of [-0.85,0.85]){rbox(0.5,0.75,0.4,0.03,mat(0x6b4a33),V(x,1.38,-0.25),lab);for(const [y,r] of [[1.27,0.17],[1.56,0.09]]){const c=mesh(new THREE.CylinderGeometry(r,r,0.03,30),blk,V(x,y,-0.04),lab);c.rotation.x=PI/2}}
const sub=person({seated:false,shirt:0xe07a5f,pants:0x3d405b,hair:0x6b4a2e,parent:lab,pos:V(-0.68,0,1.35),rotY:PI/2+0.25});face(sub,0x3d405b);phones(sub);
const res=person({seated:false,shirt:0xf4f4f0,pants:0x4a4f5a,hair:0x8a8a8a,glasses:true,parent:lab,pos:V(0.72,0,0.95),rotY:PI/2-0.3});face(res,0x4a4f5a);
// 話している人（made）
const spk=person({seated:false,shirt:0x2a9d8f,pants:0x3d405b,hair:0x4a2c1a,pos:V(0,0,0),rotY:PI/2});face(spk,0x3d405b);
// ---------- 3本の光る線 ----------
const COL=[0xffd23f,0x35d0ba,0xff6f91],Wd=2.4,N=900;
const wave=new THREE.Group();scene.add(wave);
const dot=new THREE.SphereGeometry(1,10,8);
const tone=COL.map(c=>{const im=new THREE.InstancedMesh(dot,new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.1,roughness:.4}),N);im.frustumCulled=false;wave.add(im);
 const tip=mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshStandardMaterial({color:0xffffff,emissive:c,emissiveIntensity:1.6}),V(0,0,0),wave);tip.castShadow=false;return {im,tip}});
const fy=f=>0.9*Math.log(f/220)/Math.log(3600/220);  // 高い音ほど上
const M=new THREE.Matrix4();let TR=null,T1=1;
function at(t){const i=clamp(t/0.02,0,TR.length-1.001),a=Math.floor(i),k=i-a;return TR[a].map((v,j)=>lerp(v,TR[a+1][j],k))}
function init(SC){const s=SC.find(x=>x.tracks);const t0=s.tracks[0][0];TR=s.tracks;T1=TR[TR.length-1][0];
 at.t0=t0;
 tone.forEach((o,k)=>{for(let n=0;n<N;n++){const r=at(n/(N-1)*(T1-t0)),a=r[4+k];const R=a>0.01?0.016+0.05*Math.sqrt(a):0.0001;
  M.makeScale(R,R,R);M.setPosition(-Wd/2+Wd*n/(N-1),fy(r[1+k]),0);o.im.setMatrixAt(n,M)}o.im.instanceMatrix.needsUpdate=true})}
// u: 場面の頭からの秒。線は左から右へ、音と同じ時刻に伸びる
function waves(u,y,z,sc=1,tips=true){show(wave,true);wave.position.set(0,y,z);wave.scale.setScalar(sc);const p=clamp((u-at.t0)/(T1-at.t0)),r=at(p*(T1-at.t0));
 tone.forEach((o,k)=>{o.im.count=Math.max(1,Math.round(p*N));const a=r[4+k],on=tips&&p>0&&p<1&&a>0.01;show(o.tip,on);if(on){o.tip.position.set(-Wd/2+Wd*p,fy(r[1+k]),0.02);o.tip.scale.setScalar(0.05+0.09*Math.sqrt(a))}});show(wave,p>0)}
const loud=u=>{const r=at(u-at.t0);return u>at.t0&&u<T1?clamp(Math.sqrt(r[4])*1.1):0};
// ---------- 18人 ----------
const crowdG=new THREE.Group();scene.add(crowdG);const cG=new THREE.Color(0x9aa5b1),cT=new THREE.Color(0xffc21a);
const F=[];for(let i=0;i<18;i++){const q=new THREE.Group();crowdG.add(q);const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5});
 mesh(new THREE.CapsuleGeometry(0.1,0.16,6,14),m,V(0,0.19,0),q);mesh(new THREE.SphereGeometry(0.1,18,14),m,V(0,0.47,0),q);
 const ok=i===7||i===10,c=i%6,w=Math.floor(i/6);q.userData={ok,x:(c-2.5)*0.44,z:(w-1)*0.62};
 if(ok){const r=mesh(new THREE.TorusGeometry(0.17,0.032,12,36),new THREE.MeshStandardMaterial({color:0xe63946}),V(0,0.86,0),q);q.userData.ring=r}
 F.push({q,m})}
const D='dark',front=[V(0,2.6,8.4),V(0,2.45,0)];
const SHOTS={
 hook:[V(0,2.3,6.6),V(0,2.0,0),V(0,2.3,6.1),V(0,2.05,0),D,34],
 play1:[...front,V(0,2.6,8.1),V(0,2.45,0),D,34],
 again:[V(0,2.6,8.1),V(0,2.45,0),V(0,2.6,8.1),V(0,2.45,0),D,34],
 play2:[V(0,2.6,8.1),V(0,2.45,0),V(0,2.6,7.9),V(0,2.45,0),D,34],
 wait:[V(0,2.3,6.3),V(0,2.0,0),V(0,2.3,5.9),V(0,2.0,0),D,34],
 exp:[V(0,2.7,9.4),V(0,1.95,0),V(0,2.6,8.8),V(0,1.95,0),'cream',34],
 made:[...front,V(0,2.6,8.1),V(0,2.45,0),D,34],
 predict:[V(-0.4,2.5,7.0),V(-0.45,2.2,0.6),V(-0.4,2.5,6.5),V(-0.45,2.2,0.6),'lav',34],
 result:[V(0,5.2,6.6),V(0,0.25,0),V(0,4.9,6.2),V(0,0.25,0),'mint',34],
 twist:[V(0,2.3,6.3),V(0,2.0,0),V(0,2.3,5.9),V(0,2.0,0),D,34],
 voice:[V(0,2.3,5.9),V(0,2.0,0),V(0,2.3,5.5),V(0,2.0,0),'sky',34],
 ready:[V(0,2.6,8.4),V(0,2.45,0),V(0,2.6,8.1),V(0,2.45,0),D,34],
 play3:[V(0,2.6,8.1),V(0,2.45,0),V(0,2.6,7.9),V(0,2.45,0),D,34],
 end:[V(0,2.6,7.9),V(0,2.45,0),V(0,2.6,7.6),V(0,2.45,0),D,34],
 ask:[V(0,2.3,6.0),V(0,2.0,0),V(0,2.3,5.4),V(0,2.0,0),D,34],
};
const on=(u,a)=>[eout((u-a)/0.2),0,back((u-a)/0.3)];
function update(id,u,t,s){
 const L={};[you.g,lab,spk.g,wave,crowdG].forEach(o=>show(o,false));
 const Y=you;Y.head.rotation.set(0,0,0);Y.brows.forEach(b=>b.position.y=0.15);mouth(Y,0);
 const me=(tilt=0)=>{show(Y.g,true);Y.g.position.set(0,0,0);Y.g.rotation.y=PI/2;Y.head.rotation.x=tilt+0.03*Math.sin(t*1.7);Y.pose(0,2.35,1.75,0.25);Y.pose(1,2.35,1.75,-0.25)};
 const play=()=>{me(0.1*Math.sin(u*1.3));waves(u,2.56,0.0)};
 if(id==='hook'){me();L.q=['？','',V(0.12,2.55,0),...on(u,2.09),true]}
 if(id==='play1'||id==='play2')play();
 if(id==='again'){me();waves(99,2.56,0,1,false)}
 if(id==='wait'){me(0.16);Y.brows.forEach(b=>b.position.y=0.18);L.q=['？？','',V(0.12,2.55,0),1,0,1,true]}
 if(id==='exp'||id==='predict'){show(lab,true);reels.forEach(r=>r.rotation.z=-t*2.4);
  sub.pose(0,0.2,0.4);sub.pose(1,0.2,0.4);res.pose(0,0.35,1.5);res.pose(1,0.2,0.3);mouth(sub,0);mouth(res,0);
  sub.head.rotation.set(0.05*Math.sin(t*1.9),0,0);
  if(id==='predict'){const k=eout((u-2.62)/0.25);sub.brows.forEach(b=>b.position.y=0.15+0.04*k);L.a=['わかった！','',wpos(sub.head).add(V(0.15,0.5,0)),...on(u,2.62),true]}}
 if(id==='made'){show(spk.g,true);spk.pose(0,0.3,0.6);spk.pose(1,0.3+0.15*Math.sin(t*2.5),0.9);
  const a=u<2.2;mouth(spk,a?Math.abs(Math.sin(t*9)*Math.sin(t*3.1+1)):0);
  if(u<3.15)L.b=['Where were you a year ago?','',V(0.0,2.5,0),...on(u,0.69),true];
  if(u>=3.15){waves((u-3.2)*(T1/2.0),2.56,0.0,1)}}
 if(id==='result'){show(crowdG,true);const k=eio((u-6.95)/0.4);
  F.forEach((f,i)=>{const d=f.q.userData;f.q.position.set(d.x,d.ok?0.18*k+0.03*k*Math.sin(t*5+i):0,d.z);f.m.color.copy(cG).lerp(cT,d.ok?k:0);if(d.ring)d.ring.scale.setScalar(Math.max(0.001,back((u-7.15)/0.3)))});
  const off=1-eout((u-4.7)/0.3);const A=on(u,1.31),B=on(u,3.04);
  L.a=['SF映画の効果音？','',V(-0.45,0.85,-0.5),A[0]*off,0,A[2],true];L.b=['コンピュータの音？','',V(0.5,0.75,0.62),B[0]*off,0,B[2],true];}
 if(id==='twist'){me();waves(0,2.56,0)}
 if(id==='voice'){show(spk.g,true);spk.pose(0,0.3,0.6);spk.pose(1,0.3+0.12*Math.sin(t*2.5),0.9);mouth(spk,loud(u))}
 if(id==='ready')me();
 if(id==='play3')play();
 if(id==='end'){const k=eout((u-0.1)/0.3);me();Y.brows.forEach(b=>b.position.y=0.15+0.04*k);waves(99,2.56,0,1,false)}
 if(['ask','cite','outro'].includes(id)){me();Y.pose(0,0.25,0.5);Y.pose(1,0.25,0.5)}
 return L}
return {SHOTS,update,init};
}
