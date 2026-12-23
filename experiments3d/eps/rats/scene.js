// Ben-Ami Bartal, Decety & Mason (2011) rats freeing a trapped cagemate
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PINK=0xf2a7b3,STEEL=0xb8bec6,FREE=0x2a9d8f,MATE=0xe63946;
const group=p=>{const g=new THREE.Group();(p||scene).add(g);return g};
// ---------- rat (faces -x locally)。首輪の色で2匹を見分ける
function rat(parent,collar){
 const g=group(parent),fur=mat(0xf3efe8,{roughness:.8}),pink=mat(PINK,{roughness:.5}),dark=mat(0x220000,{roughness:.15}),wh=mat(0xffffff,{roughness:.3});
 const R={g};const body=group(g);R.body=body;
 mesh(new THREE.SphereGeometry(1,40,28),fur,V(0,0.13,0),body).scale.set(0.2,0.115,0.125);
 mesh(new THREE.SphereGeometry(1,40,28),fur,V(0.1,0.125,0),body).scale.set(0.15,0.12,0.135);
 const c=mesh(new THREE.TorusGeometry(0.088,0.016,12,32),mat(collar,{roughness:.4}),V(-0.135,0.155,0),body);c.rotation.y=Math.PI/2;
 const head=group(body);head.position.set(-0.19,0.17,0);R.head=head;
 mesh(new THREE.SphereGeometry(1,32,24),fur,V(-0.03,0,0),head).scale.set(0.1,0.08,0.08);
 mesh(new THREE.ConeGeometry(0.052,0.12,24),fur,V(-0.15,-0.012,0),head).rotation.z=Math.PI/2;
 mesh(new THREE.SphereGeometry(0.02,16,12),pink,V(-0.21,-0.012,0),head);
 for(const s of [-1,1]){
  mesh(new THREE.SphereGeometry(0.019,16,12),dark,V(-0.1,0.03,0.052*s),head);
  mesh(new THREE.SphereGeometry(0.006,8,8),wh,V(-0.112,0.04,0.064*s),head);
  mesh(new THREE.SphereGeometry(1,20,14),pink,V(0.01,0.075,0.066*s),head).scale.set(0.012,0.048,0.042);
  for(const a of [-0.25,0,0.25])limb(V(-0.17,-0.015,0.02*s),V(-0.16,-0.015+a*0.1,0.12*s),0.0018,wh,head).castShadow=false;
 }
 R.front=[];R.hind=[];
 for(const z of [-0.06,0.06]){const l=group(body);l.position.set(-0.13,0.09,z);limb(V(0,0,0),V(-0.01,-0.07,0),0.02,fur,l);mesh(new THREE.SphereGeometry(0.022,12,10),pink,V(-0.02,-0.075,0),l);R.front.push(l)}
 for(const z of [-0.08,0.08]){const f=mesh(new THREE.SphereGeometry(1,16,12),pink,V(0.1,0.012,z),body);f.scale.set(0.05,0.012,0.025);R.hind.push(f)}
 const tc=new THREE.CatmullRomCurve3([V(0.23,0.1,0),V(0.34,0.04,0.02),V(0.46,0.02,0.06),V(0.58,0.02,0.04)]);
 mesh(new THREE.TubeGeometry(tc,30,0.014,8),pink,null,body);
 return R;
}
// set(x,z,heading): heading=顔の向き(ラジアン, 0=-x, PI=+x)
function put(R,x,z,h,walk=0,t=0,y=0.04){
 R.g.visible=true;R.g.position.set(x,y,z);R.g.rotation.set(0,h,0);
 R.body.position.set(0,walk*0.008*Math.abs(Math.sin(t*14)),0);R.body.rotation.set(0,0,0);R.head.rotation.set(0,0.12*Math.sin(t*2.3+h),0.05*Math.sin(t*7));
 R.front.forEach((l,i)=>l.rotation.set(0,0,walk*0.6*Math.sin(t*14+i*Math.PI)));
 R.hind.forEach((f,i)=>f.position.x=0.1+walk*0.045*Math.sin(t*14+(i+1)*Math.PI));
}
const heading=(dx,dz)=>Math.atan2(dz,-dx);
function follow(R,curve,q,t,moving){const p=curve.getPointAt(clamp(q,0,1)),n=curve.getTangentAt(clamp(q,0.001,0.999));put(R,p.x,p.z,heading(n.x,n.z),moving?1:0,t)}
const curve=a=>new THREE.CatmullRomCurve3(a.map(([x,z])=>V(x,0,z)));
// ---------- arena
const arena=group();
rbox(3.2,0.04,3.2,0.02,mat(0xe9e2d0,{roughness:.85}),V(0.2,0.02,0),arena);
const wallM=new THREE.MeshStandardMaterial({color:0xaec6dd,transparent:true,opacity:0.3,roughness:.15,depthWrite:false});
for(const [x,z,w,d] of [[0.2,-1.6,3.2,0.03],[-1.4,0,0.03,3.2]]){const w1=mesh(new THREE.BoxGeometry(w,0.6,d),wallM,V(x,0.34,z),arena);w1.castShadow=false;rbox(w+0.02,0.03,d+0.02,0.01,mat(0x6d7b8d),V(x,0.65,z),arena)}
// ---------- restrainer: 透明な筒。扉は +x 側、横（+z）へ倒れる
const DX=0.45;
function tube(z){
 const g=group(arena);g.position.set(0,0,z);const T={g};
 const am=new THREE.MeshStandardMaterial({color:0xbfe0ff,transparent:true,opacity:0.2,roughness:.05,side:THREE.DoubleSide,depthWrite:false});
 const cy=mesh(new THREE.CylinderGeometry(0.19,0.19,0.86,48,1,true),am,V(0,0.24,0),g);cy.rotation.z=Math.PI/2;cy.castShadow=false;cy.renderOrder=3;
 const rm=mat(0x5b6b80,{roughness:.35});
 for(const x of [-0.42,0,0.4]){const r=mesh(new THREE.TorusGeometry(0.192,0.013,10,48),rm,V(x,0.24,0),g);r.rotation.y=Math.PI/2}
 for(const x of [-0.36,0.34])rbox(0.06,0.06,0.3,0.015,rm,V(x,0.06,0),g);
 const cap=mesh(new THREE.RingGeometry(0.06,0.19,40),am,V(-0.42,0.24,0),g);cap.rotation.y=Math.PI/2;cap.castShadow=false;
 const pv=group(g);pv.position.set(DX,0.05,0.21);T.pv=pv;
 T.dm=mat(0xff9f1c,{roughness:.4});
 rbox(0.025,0.42,0.42,0.012,T.dm,V(0,0.21,-0.21),pv);
 rbox(0.03,0.05,0.16,0.01,mat(0x8a4b00),V(0.012,0.3,-0.21),pv);
 T.open=k=>{pv.rotation.x=k*(Math.PI/2-0.02);pv.position.y=0.05};
 return T;
}
const A=tube(0),B=tube(-0.8);
const chipM=mat(0x4a2511,{roughness:.45});
const chip=(p,x,y,z,s=1)=>{const c=mesh(new THREE.ConeGeometry(0.045*s,0.055*s,20),chipM,V(x,y,z),p);return c};
const inChips=group(B.g);[[-0.1,-0.05],[0.02,0.06],[0.12,-0.04],[0.22,0.05],[0.28,-0.05]].forEach(([x,z])=>chip(inChips,x,0.105,z,1.25));
const outChips=[];for(let i=0;i<5;i++)outChips.push(chip(arena,1.1+0.09*Math.cos(i*1.26),0.068,-0.4+0.09*Math.sin(i*1.26),1.25));
// ---------- home cage
const home=group();
rbox(2.0,0.08,1.5,0.04,mat(0x8fb8d8),V(0,0.04,0),home);
rbox(1.9,0.05,1.4,0.02,mat(0xead1a0,{roughness:.95}),V(0,0.09,0),home);
for(let i=0;i<150;i++){const a=i*2.399,r=Math.sqrt(i/150);const s=rbox(0.09,0.01,0.025,0.004,mat([0xe8c98f,0xf3deb0,0xd9b676][i%3]),V(Math.cos(a)*0.88*r,0.12+(i%4)*0.004,Math.sin(a)*0.64*r),home);s.rotation.y=i*1.3}
for(const [x,z,w,d] of [[0,-0.75,2.0,0.03],[-1,0,0.03,1.5],[1,0,0.03,1.5]]){const m=mesh(new THREE.BoxGeometry(w,0.7,d),wallM,V(x,0.42,z),home);m.castShadow=false}
rbox(2.04,0.04,0.05,0.015,mat(0x6d7b8d),V(0,0.78,-0.75),home);
mesh(new THREE.CylinderGeometry(0.08,0.08,0.34,24),new THREE.MeshStandardMaterial({color:0x7cc4ff,transparent:true,opacity:.7,roughness:.1}),V(0.6,0.72,-0.66),home);
limb(V(0.6,0.55,-0.66),V(0.6,0.4,-0.58),0.012,mat(STEEL,{metalness:.7}),home);
// ---------- 匹数のマス（小さいネズミを並べ、開けたネズミに 〇）
const mFur=mat(0xf3efe8,{roughness:.8}),mPink=mat(PINK),mDark=mat(0x220000),ringM=mat(0xe63946,{roughness:.4});
function grid(cols,rows,hit){
 const g=group();const G={g,rings:[]};const dx=0.42,dz=0.44;
 rbox(cols*dx+0.2,0.04,rows*dz+0.2,0.03,mat(0xffffff,{roughness:.9}),V(0,0.02,0),g);
 for(let i=0;i<cols*rows;i++){const m=group(g);m.position.set((i%cols-(cols-1)/2)*dx,0.04,(Math.floor(i/cols)-(rows-1)/2)*dz);
  const r=group(m);r.rotation.y=Math.PI/2; // 顔をカメラ側へ
  mesh(new THREE.SphereGeometry(1,20,14),mFur,V(0.02,0.07,0),r).scale.set(0.12,0.07,0.075);
  mesh(new THREE.SphereGeometry(1,20,14),mFur,V(-0.09,0.09,0),r).scale.set(0.075,0.05,0.05);
  mesh(new THREE.SphereGeometry(0.014,10,8),mPink,V(-0.165,0.085,0),r);
  for(const z of [-0.035,0.035]){mesh(new THREE.SphereGeometry(0.03,12,10),mPink,V(-0.05,0.13,z*1.2),r);mesh(new THREE.SphereGeometry(0.011,8,8),mDark,V(-0.135,0.112,z*0.8),r)}
  if(hit>i){const o=mesh(new THREE.TorusGeometry(0.17,0.02,10,40),ringM,V(0,0.12,0.03),m);o.rotation.x=-Math.PI/2+0.1;G.rings.push(o)}}
 return G;
}
const G30=grid(6,5,23),G40=grid(8,5,5);
// ---------- heart (interp)
const hs=new THREE.Shape();hs.moveTo(0,-0.5);hs.bezierCurveTo(-0.95,0.1,-0.5,0.8,0,0.35);hs.bezierCurveTo(0.5,0.8,0.95,0.1,0,-0.5);
const heartM=new THREE.MeshStandardMaterial({color:0xff5c7a,emissive:0xff2d55,emissiveIntensity:.6,roughness:.35});
const hg=new THREE.ExtrudeGeometry(hs,{depth:0.22,bevelEnabled:true,bevelSize:0.06,bevelThickness:0.06,bevelSegments:6,curveSegments:32});hg.center();
const heart=mesh(hg,heartM,V(0.75,0.85,0));
const hl=new THREE.PointLight(0xff5577,0,2.5);scene.add(hl);
// ---------- water rescue (after)：水の部屋（手前左）→ 乾いた部屋（奥左）、壁の右に助ける側
const wet=group();
rbox(2.3,0.05,1.7,0.02,mat(0xdfe5ec),V(0,0.025,0),wet);
const solid=mat(0x7b8da3,{roughness:.6});
rbox(0.05,0.62,1.7,0.015,solid,V(0.12,0.34,0),wet);
for(const [x,z,w,d] of [[0,-0.85,2.3,0.03],[-1.15,0,0.03,1.7],[1.15,0,0.03,1.7]]){const m=mesh(new THREE.BoxGeometry(w,0.62,d),wallM,V(x,0.34,z),wet);m.castShadow=false}
const waterM=new THREE.MeshStandardMaterial({color:0x3aa0e8,transparent:true,opacity:.55,roughness:.08});
const water=mesh(new THREE.BoxGeometry(1.22,0.16,0.84),waterM,V(-0.52,0.13,0.43),wet);water.castShadow=false;
const front=mesh(new THREE.BoxGeometry(2.3,0.3,0.02),wallM,V(0,0.2,0.86),wet);front.castShadow=false;
rbox(1.22,0.12,0.82,0.02,mat(0xead1a0,{roughness:.9}),V(-0.52,0.1,-0.43),wet);
rbox(0.36,0.62,0.04,0.01,solid,V(-0.97,0.34,0),wet);rbox(0.36,0.62,0.04,0.01,solid,V(-0.07,0.34,0),wet);
const gate=rbox(0.54,0.5,0.03,0.01,mat(0xff9f1c,{roughness:.4}),V(-0.52,0.4,0),wet);
const chain=group(wet);chain.position.set(0.42,0,0.2);
for(let i=0;i<14;i++){const l=mesh(new THREE.TorusGeometry(0.022,0.007,8,16),mat(STEEL,{metalness:.6,roughness:.3}),V(0,0.27+i*0.04,0),chain);l.rotation.y=i%2?Math.PI/2:0}
// ---------- people (end)
const pp=group();
rbox(0.75,0.08,2.4,0.04,mat(0xb07d4f),V(0.05,0.62,0),pp);for(const z of [-1,1])rbox(0.6,0.6,0.1,0.03,mat(0x6b4a2f),V(0.05,0.3,z),pp);
const sad=person({parent:pp,pos:V(0,0,0.35),shirt:0x5b7db1,pants:0x3d405b,hair:0x2b2118});
const helper=person({parent:pp,pos:V(-1.35,0,-0.35),rotY:Math.PI-0.5,seated:false,shirt:0xe9a23b,pants:0x264653,hair:0x4a2c17});
// ---------- rats
const F=rat(scene,FREE),M=rat(scene,MATE);
const walk1=curve([[1.25,0.75],[0.4,0.62],[-0.6,0.55],[-0.85,0.0],[-0.5,-0.55],[0.4,-0.6],[0.85,-0.45]]);
const outC=curve([[0.0,0],[0.5,0],[0.85,0.1],[1.1,0.5]]);
// カメラ: 見る点と、方位(+zから+xへ, 度)・仰角・距離(始→終)で決める
const cam=(x,y,z,az,el,d0,d1,bg,fov=34,daz=-4)=>{const c=V(x,y,z),at=(a,d)=>{a*=Math.PI/180;const e=el*Math.PI/180;return V(x+d*Math.sin(a)*Math.cos(e),y+d*Math.sin(e),z+d*Math.cos(a)*Math.cos(e))};return [at(az,d0),c,at(az+daz,d1),c,bg,fov]};
const SHOTS={
 hook:cam(0.5,0.2,0,33,20,4.7,4.3,'dark'),
 hook2:cam(0.55,0.15,-0.4,52,34,5.6,5.3,'dark'),
 title:cam(0.45,0.15,0,35,32,5.9,5.5,'cream'),
 pair:cam(0.22,0.25,0,14,26,5.0,4.6,'mint'),
 trap:cam(0.15,0.1,0,25,42,6.6,6.3,'sky'),
 door:cam(0.62,0.2,0,42,18,3.9,3.6,'cream'),
 predict:cam(0.6,0.2,0.15,33,24,5.3,5.0,'lav'),
 result:cam(0.6,0.15,0.1,38,28,5.4,5.1,'rose'),
 count:cam(0,0,0.05,0,56,8.7,8.4,'sky',34,0),
 control:cam(0,0,0.05,0,56,11.2,10.8,'gray',34,0),
 choco:cam(0.55,0.15,-0.4,52,34,5.6,5.3,'cream'),
 share:cam(0.7,0.1,-0.4,62,36,5.6,5.0,'mint'),
 interp:cam(0.5,0.4,0,30,18,5.2,4.8,'dark'),
 counter:cam(0.9,0.25,0.45,22,20,5.6,5.2,'lav'),
 after:cam(0,0.2,0.1,20,42,7.4,7.0,'sky'),
 end:cam(-0.55,1.45,0,-6,6,10.6,9.8,'dark'),
 cite:cam(1.15,0.2,0.3,35,24,5.6,5.3,'cream'),
};
const PUSHX=0.86;
function push(k,t){ // 頭で扉を押す姿勢 k:0..1
 put(F,PUSHX-0.02*k,0,0,0,t);F.head.rotation.set(0,0,-0.18+0.3*k);F.body.rotation.z=-0.12*k;F.body.position.x=-0.02*k;
 F.front.forEach(l=>l.rotation.z=-0.5*k)}
function trapped(t){put(M,0.02,0,Math.PI,0,t,0.06);M.head.rotation.set(0,0.28*Math.sin(t*2.1),0.12*Math.sin(t*5));M.body.position.x=-0.02*Math.max(0,Math.sin(t*3));M.front.forEach((l,i)=>l.rotation.z=0.3*Math.sin(t*9+i*3))}
function update(id,u,t,s){
 const L={},q=clamp(u/s.len);
 const tag=(k,txt,cls,w,at,bub=false,sc=1)=>{L[k]=[txt,cls,w,eout((u-at)/0.25),0,sc*back((u-at)/0.35),bub]};
 const other=['pair','count','control','after','end'];
 arena.visible=!other.includes(id);home.visible=id==='pair';G30.g.visible=id==='count';G40.g.visible=id==='control';wet.visible=id==='after';pp.visible=id==='end';
 B.g.visible=['hook2','choco','share'].includes(id);inChips.visible=id!=='share'||u<2.8;outChips.forEach(c=>c.visible=false);
 heart.visible=id==='interp';hl.intensity=0;F.g.visible=M.g.visible=false;A.g.visible=id!=='counter';
 A.open(0);B.open(0);
 if(id==='hook'){trapped(t);put(F,0.98-0.06*Math.sin(u*1.3),0.02,0,0,t);F.head.rotation.z=0.1*Math.sin(t*5)}
 if(id==='hook2'){trapped(t);const k=eio((u-1.7)/0.7);put(F,1.2,-0.4,lerp(0.35,-0.45,k),0,t);
  tag('a','仲間','red',V(0.1,0.62,0),0.3);tag('b','チョコ','y',V(0.05,0.5,-0.8),2.5)}
 if(id==='title'){trapped(t);put(F,1.05,0.15,0.15,0,t);}
 if(id==='pair'){put(F,-0.02,0.12,Math.PI+0.25+0.05*Math.sin(t),0,t,0.11);put(M,0.72,0.1,-0.2+0.05*Math.sin(t*1.2),0,t,0.11);
  F.g.position.x=-0.12;F.head.rotation.z=0.12*Math.sin(t*6);M.head.rotation.z=0.12*Math.sin(t*6+1.5);
  tag('d','2週間','y',V(0.2,0.65,0.1),1.1,false,1.3)}
 if(id==='trap'){trapped(t);follow(F,walk1,eio(q)*0.98,t,q>0.05&&q<0.95);
  tag('a','閉じ込め','red',V(0,0.62,0),0.5);tag('b','自由','teal',wpos(F.g).add(V(0,0.45,0)),1.9)}
 if(id==='door'){trapped(t);const k=Math.max(0,Math.sin((u-0.6)*3.2))*(u>0.6?1:0);push(k,t);A.open(0.13*k);
  tag('a','扉','y',V(DX,0.62,0),0.4);if(u>3.0)tag('b','？','',wpos(F.g).add(V(0,0.42,0)),3.3,true)}
 if(id==='predict'){trapped(t);const k=eio((u-2.7)/1.1);put(F,lerp(0.95,1.0,k),lerp(0.05,0.3,k),lerp(0,2.6,k),k>0.02&&k<0.98?1:0,t);
  tag('a','自分の得は 0','y',V(0.95,0.62,0.2),1.0)}
 if(id==='result'){const T0=2.0,k=clamp((u-T0)/0.5);
  A.open(k*k*(1+0.0));
  if(u<T0+0.35){push(clamp((u-0.7)/0.5)*(0.7+0.3*Math.sin(t*12)),t);if(u<T0)A.open(0.1*Math.max(0,Math.sin((u-0.7)*6))*(u>0.7?1:0))}
  else{const b=eio((u-T0-0.35)/0.7);put(F,lerp(PUSHX,1.12,b),lerp(0,-0.38,b),lerp(0,1.2,b),b<1?1:0,t)}
  const m=clamp((u-T0-0.6)/1.6);if(m<=0)trapped(t);else{follow(M,outC,eio(m)*0.99,t,m<1);M.g.position.y=lerp(0.06,0.04,m)}
  if(u>T0)tag('a','開いた！','y',V(DX,0.62,0.2),T0+0.2)}
 if(id==='count'||id==='control'){const G=id==='count'?G30:G40,t0=s.hlAt||1,n=G.rings.length;
  G.rings.forEach((o,i)=>o.scale.setScalar(Math.max(0.001,back((u-t0-i*0.7/n)/0.3))));
  if(id==='count')tag('a','〇 ＝ 扉を開けるようになった','red',V(0,0,1.8),t0);
  else{tag('a','空の筒や ぬいぐるみの筒など','',V(0,0.05,-1.45),0.6);tag('b','〇 ＝ 扉を開けるようになった','red',V(0,0,1.95),t0)}}
 if(id==='choco'){trapped(t);const sw=Math.sin(u*1.6);put(F,1.2,-0.4,0.42*sw,0,t);
  tag('a','仲間','red',V(0.1,0.62,0),0.3);tag('b','チョコ','y',V(0.05,0.5,-0.8),0.8)}
 if(id==='share'){
  const T1=1.2,T2=2.0;const kb=clamp((u-T1)/0.4),ka=clamp((u-T2)/0.4);B.open(kb*kb);A.open(ka*ka);
  // チョコの扉 → 仲間の扉 → 2匹で食べる
  if(u<T1+0.3){put(F,0.86,-0.8,0,0,t);F.head.rotation.z=0.15*Math.sin(t*12)}
  else if(u<T2+0.3){const b=eio((u-T1-0.3)/0.6);put(F,0.88+0.22*Math.sin(Math.PI*b),lerp(-0.8,0,b),1.4*Math.sin(Math.PI*b),b<1?1:0,t)}
  else{const b=eio((u-T2-0.3)/0.8);put(F,lerp(0.88,1.1,b)+0.35*Math.sin(Math.PI*b),lerp(0,-0.88,b),lerp(0,Math.PI/2,b),b<1?1:0,t);if(b>=1)F.head.rotation.z=0.28+0.12*Math.sin(t*9)}
  const m=eio((u-T2-0.5)/1.1);if(m<=0)trapped(t);else{const c=curve([[0.02,0],[0.45,0],[0.85,0.05],[1.1,0.08]]);follow(M,c,m*0.99,t,m<1);M.g.position.y=lerp(0.06,0.04,m);
   const e=eio((u-T2-1.5)/0.5);if(e>0)M.g.rotation.y=lerp(Math.PI,Math.PI*1.5,e);if(e>=1)M.head.rotation.z=0.28+0.12*Math.sin(t*9+2)}
  outChips.forEach((c,i)=>{const a=T2+0.8+i*0.08;c.visible=u>a;const eat=i<3?1-clamp((u-(4.4+i*0.5))/0.3):1;c.scale.setScalar(Math.max(0.001,back((u-a)/0.3)*eat))});
  tag('a','モグモグ','',V(1.1,0.42,-0.4),4.2,true,0.85)}
 if(id==='interp'){trapped(t);put(F,1.0,0,0,0,t);const b=back((u-0.9)/0.5),p=1+0.09*Math.max(0,Math.sin(t*6));heart.scale.setScalar(Math.max(0.001,0.26*b*p));heart.position.set(0.95,0.68,0);heart.rotation.y=0.45+0.15*Math.sin(t);hl.position.set(0.95,0.65,0.4);hl.intensity=2*clamp(b)}
 if(id==='counter'){const k=eio((u-0.6)/1.6);put(F,lerp(0.1,0.5,k),0.45,Math.PI,k>0.02&&k<0.98?1:0,t);put(M,lerp(1.7,1.3,k),0.45,0,k>0.02&&k<0.98?1:0,t);
  if(k>=1){F.head.rotation.z=0.1*Math.sin(t*6);M.head.rotation.z=0.1*Math.sin(t*6+1.5)}
  tag('a','助けたい？','',V(0.45,0.58,0.45),1.2);tag('b','触れ合いたい？','red',V(1.25,0.58,0.45),(s.hlAt||3))}
 if(id==='after'){const T0=2.2,k=eio((u-T0)/0.5);
  const pull=eout((u-T0+0.4)/0.3)*(1-eout((u-T0-1)/0.4));put(F,0.74,0.2,0,0,t,0.05);F.body.rotation.z=-0.32;F.body.position.y=0.05;F.head.rotation.z=0.15-0.2*pull;chain.position.y=-0.07*pull;
  gate.position.y=0.4+0.42*k;
  const m=clamp((u-T0-0.5)/1.4);const c=curve([[-0.75,0.5],[-0.52,0.3],[-0.52,0],[-0.5,-0.45]]);
  if(m<=0){put(M,-0.7,0.48,Math.PI+0.3,1,t*0.7,0.07);M.head.rotation.z=0.3}else{follow(M,c,eio(m)*0.99,t,m<1);M.g.position.y=lerp(0.07,0.16,clamp(m*1.6))}
  tag('a','水','',V(-0.8,0.5,0.8),0.4);tag('b','鎖を引く','teal',V(0.72,0.72,0.2),1.2);tag('c','壁で触れ合えない','y',V(0.12,0.6,0.85),2.0);tag('d','議論は続いている','',V(0.35,0,1.75),4.4,false,1.1)}
 if(id==='end'){sad.g.rotation.y=0;sad.head.rotation.z=0.35-0.3*eio((u-1.5)/1.0);sad.pose(0,0.35,0.9);sad.pose(1,0.35,0.9);
  const k=eio((u-0.3)/1.0);helper.pose(0,0.2,0.3);helper.pose(1,lerp(0.2,1.25,k),lerp(0.3,0.25,k));helper.head.rotation.z=0.18;
  tag('a','相手のため？','teal',V(0.05,2.5,0.35),s.len*0.35);tag('b','自分のため？','red',V(-1.35,2.6,-0.35),s.len*0.68)}
 if(id==='cite'||id==='outro'){A.open(1);put(F,0.98,0.45,Math.PI,0,t);put(M,1.76,0.45,0,0,t)}
 return L;
}
return {SHOTS,update};
}
