// Venniro et al. (2018) volitional social interaction vs drug choice in rats
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PINK=0xf2a7b3,STEEL=0xb8bec6,ME=0x2a9d8f,MATE=0xff9f1c,DRUG=0xc0267a;
const group=p=>{const g=new THREE.Group();(p||scene).add(g);return g};
// ---------- rat (faces -x locally)。首輪の色で2匹を見分ける（rats と同じ形）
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
 R.port=new THREE.Object3D();R.port.position.set(0.02,0.25,0);body.add(R.port);
 return R;
}
function put(R,x,z,h,walk=0,t=0,y=0.055){ // h: 0=-x を向く, PI=+x
 R.g.visible=true;R.g.position.set(x,y,z);R.g.rotation.set(0,h,0);
 R.body.position.set(0,walk*0.008*Math.abs(Math.sin(t*14)),0);R.body.rotation.set(0,0,0);R.head.rotation.set(0,0.12*Math.sin(t*2.3+h),0.05*Math.sin(t*7));
 R.front.forEach((l,i)=>l.rotation.set(0,0,walk*0.6*Math.sin(t*14+i*Math.PI)));
 R.hind.forEach((f,i)=>f.position.x=0.1+walk*0.045*Math.sin(t*14+(i+1)*Math.PI));
}
// ---------- 箱: 左の壁にレバー2つ、右の扉の向こうに仲間の部屋
const box=group(),right=group(box),LX=-0.62,DX=0.62,ZD=-0.26,ZS=0.26,DZ=0;
const glass=new THREE.MeshStandardMaterial({color:0xbcd8ef,transparent:true,opacity:0.2,roughness:.1,depthWrite:false});
const frameM=mat(0x4a4e69,{roughness:.4}),wallM=mat(0x8d99ae,{roughness:.6});
rbox(1.3,0.04,1.1,0.02,mat(0xe9e2d0),V(0,0.02,0),box);
rbox(0.95,0.04,1.1,0.02,mat(0xf3deb0),V(1.14,0.02,0),right);
for(let i=-5;i<=5;i++)rbox(0.012,0.012,1.06,0.005,mat(STEEL,{metalness:.6,roughness:.3}),V(i*0.11,0.05,0),box);
rbox(0.04,0.8,1.1,0.02,wallM,V(-0.65,0.42,0),box);
[[0,1.3,box],[1.14,0.95,right]].forEach(([x,w,p])=>{mesh(new THREE.BoxGeometry(w,0.8,0.02),glass,V(x,0.42,-0.55),p).castShadow=false});
const post=(x,z,p)=>rbox(0.04,0.84,0.04,0.015,frameM,V(x,0.42,z),p);
post(-0.65,0.55,box);post(-0.65,-0.55,box);post(DX+0.02,-0.55,box);post(1.61,-0.55,right);
rbox(1.3,0.04,0.04,0.015,frameM,V(0,0.83,-0.55),box);rbox(0.98,0.04,0.04,0.015,frameM,V(1.13,0.83,-0.55),right);rbox(0.04,0.04,1.14,0.015,frameM,V(-0.65,0.83,0),box);
// 仕切り（中央に出入り口）と、上下に動く扉
for(const z of [-0.37,0.37])rbox(0.03,0.76,0.34,0.01,wallM,V(DX+0.02,0.42,z),right);
rbox(0.03,0.3,0.42,0.01,wallM,V(DX+0.02,0.67,0),right);
const door=rbox(0.03,0.46,0.42,0.012,mat(0xff9f1c,{roughness:.4}),V(DX-0.005,0.28,0),right);
const setDoor=k=>{door.position.y=0.28+0.44*clamp(k)};
function lever(z){const g=group(box);g.position.set(LX,0.2,z);
 rbox(0.03,0.13,0.18,0.01,mat(0x555b66,{metalness:.5,roughness:.4}),V(0,0,0),g);
 const pv=group(g);rbox(0.14,0.028,0.11,0.01,mat(0xdfe3e8,{metalness:.4,roughness:.3}),V(0.07,0,0),pv);return {g,pv}}
const lvD=lever(ZD),lvS=lever(ZS);
// 看板: 薬＝カプセル、仲間＝ネズミの顔
const sign=z=>{const g=group(box);g.position.set(LX+0.02,0.5,z);rbox(0.02,0.27,0.34,0.02,mat(0xffffff),V(0,0,0),g);return g};
const sD=sign(ZD),sS=sign(ZS);
function capsule(p,s=1){const g=group(p);for(const [d,c] of [[1,DRUG],[-1,0xfff3c4]]){const m=mat(c,{roughness:.3});
  mesh(new THREE.CylinderGeometry(0.045*s,0.045*s,0.07*s,24),m,V(0,d*0.035*s,0),g);mesh(new THREE.SphereGeometry(0.045*s,24,16),m,V(0,d*0.07*s,0),g)}return g}
{const c=capsule(sD);c.position.x=0.03;c.rotation.x=0.8}
function face(p){const g=group(p),f=mat(0xd9d2c6),k=mat(PINK),d=mat(0x220000);
 mesh(new THREE.SphereGeometry(1,28,20),f,V(0,0,0),g).scale.set(0.035,0.07,0.08);
 for(const s of [-1,1]){mesh(new THREE.SphereGeometry(1,20,14),k,V(0,0.07,0.07*s),g).scale.set(0.02,0.045,0.045);mesh(new THREE.SphereGeometry(0.012,10,8),d,V(0.033,0.015,0.032*s),g)}
 mesh(new THREE.SphereGeometry(0.014,10,8),k,V(0.037,-0.02,0),g);return g}
face(sS).position.x=0.03;
// 薬の管（天井から背中へ）と、流れるしずく
const tubeM=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.75,roughness:.2});
const tube=mesh(new THREE.CylinderGeometry(0.011,0.011,1,10),tubeM,V(0,0,0));tube.castShadow=false;
const swivel=mesh(new THREE.CylinderGeometry(0.045,0.045,0.07,16),frameM,V(0,1.15,0));
const dropM=new THREE.MeshStandardMaterial({color:DRUG,emissive:DRUG,emissiveIntensity:.8});
const drops=[0,1,2,3].map(()=>mesh(new THREE.SphereGeometry(0.026,14,10),dropM,V(0,0,0)));
const TOP=V(-0.15,1.13,0);
// ---------- alone: 2つの飼育ケース
const cages=group();
for(const z of [-0.62,0.62]){const c=group(cages);c.position.z=z;
 rbox(1.5,0.07,0.95,0.03,mat(0x8fb8d8),V(0,0.035,0),c);rbox(1.4,0.05,0.85,0.02,mat(0xead1a0,{roughness:.95}),V(0,0.075,0),c);
 for(let i=0;i<70;i++){const a=i*2.399,r=Math.sqrt(i/70);const s=rbox(0.09,0.01,0.025,0.004,mat([0xe8c98f,0xf3deb0,0xd9b676][i%3]),V(Math.cos(a)*0.64*r,0.103+(i%4)*0.003,Math.sin(a)*0.38*r),c);s.rotation.y=i*1.3}
 for(const [x,zz,w,d] of [[0,-0.47,1.5,0.02],[0,0.47,1.5,0.02],[-0.75,0,0.02,0.95],[0.75,0,0.02,0.95]])mesh(new THREE.BoxGeometry(w,0.6,d),glass,V(x,0.36,zz),c).castShadow=false;
 for(const zz of [-0.47,0.47])rbox(1.53,0.03,0.03,0.01,frameM,V(0,0.66,zz),c);for(const x of [-0.75,0.75])rbox(0.03,0.03,0.97,0.01,frameM,V(x,0.66,0),c)}
// ---------- graph (count / drop)
const gr=group();
rbox(2.5,0.06,0.9,0.03,mat(0xffffff),V(0,0.03,0),gr);
const H=1.9,barM=mat(0x2a9d8f,{roughness:.4}),bar2M=mat(0xe9a23b,{roughness:.4});
const ghost=new THREE.MeshStandardMaterial({color:0x8d99ae,transparent:true,opacity:.16,depthWrite:false});
const mkBar=(x,m)=>{const b=mesh(new THREE.BoxGeometry(0.62,1,0.42),m,V(x,0,0),gr);const f=mesh(new THREE.BoxGeometry(0.64,H,0.44),ghost,V(x,0.06+H/2,0),gr);f.castShadow=false;b.userData.f=f;return b};
const b1=mkBar(-0.6,barM),b2=mkBar(0.6,bar2M);const setBar=(b,k)=>{k=Math.max(0.002,k);b.scale.y=k*H;b.position.y=0.06+k*H/2};
// 40〜50% の幅を示す帯
const band=mesh(new THREE.BoxGeometry(0.63,0.1*H,0.43),new THREE.MeshStandardMaterial({color:0xffe08a,transparent:true,opacity:.85}),V(0.6,0.06+0.45*H,0),gr);
// ---------- 時計（wait）
const clk=group();clk.position.set(0.62,1.2,-0.1);
{const f=mesh(new THREE.CylinderGeometry(0.24,0.24,0.05,48),mat(0xffffff),V(0,0,0),clk);f.rotation.x=Math.PI/2;const r=mesh(new THREE.TorusGeometry(0.24,0.025,12,48),frameM,V(0,0,0.02),clk);
 for(let i=0;i<12;i++){const a=i*Math.PI/6;rbox(0.014,0.04,0.01,0.003,frameM,V(0.19*Math.sin(a),0.19*Math.cos(a),0.03),clk).rotation.z=-a}}
const hand=group(clk);rbox(0.02,0.17,0.012,0.004,mat(0xe63946),V(0,0.075,0.045),hand);
// ---------- 人（human / end）: 部屋で1人、スマホを見ている。扉が開いて友だちが来る
const pp=group();
rbox(0.6,0.08,0.6,0.04,mat(0x8d99ae),V(0.05,0.66,0),pp);rbox(0.08,0.75,0.6,0.04,mat(0x8d99ae),V(0.38,1.05,0),pp);rbox(0.5,0.6,0.5,0.03,mat(0x6b7285),V(0.07,0.33,0),pp);
const P=person({parent:pp,shirt:0x264653,pants:0x3d405b,hair:0x2b2118});
const Q=person({parent:pp,pos:V(-2.45,0,0),rotY:Math.PI,seated:false,shirt:0xe9a23b,pants:0x264653,hair:0x4a2c17});
const phone=group(pp);rbox(0.02,0.3,0.16,0.02,mat(0x111111,{roughness:.3}),V(0,0,0),phone);
const scrM=new THREE.MeshStandardMaterial({color:0x335577,emissive:0x66aaff,emissiveIntensity:1});
mesh(new THREE.PlaneGeometry(0.14,0.27),scrM,V(-0.012,0,0),phone).rotation.y=-Math.PI/2;
const dr=group(pp);dr.position.set(-1.55,0,-0.55);const leaf=group(dr);
rbox(0.08,2.5,1.05,0.02,mat(0xb07d4f),V(0,1.25,0.55),leaf);mesh(new THREE.SphereGeometry(0.05,16,12),mat(0xffd166,{metalness:.6}),V(0.07,1.15,0.95),leaf);
for(const z of [-0.05,1.15])rbox(0.14,2.6,0.1,0.02,mat(0xf3efe8),V(0,1.3,z),dr);rbox(0.14,0.1,1.3,0.02,mat(0xf3efe8),V(0,2.6,0.55),dr);
const warm=new THREE.PointLight(0xffc46b,0,5);warm.position.set(-2.2,2.3,0.8);scene.add(warm);
// ---------- rats
const F=rat(scene,ME),M=rat(scene,MATE);
const cam=(x,y,z,az,el,d0,d1,bg,fov=34,daz=-4)=>{const c=V(x,y,z),at=(a,d)=>{a*=Math.PI/180;const e=el*Math.PI/180;return V(x+d*Math.sin(a)*Math.cos(e),y+d*Math.sin(e),z+d*Math.cos(a)*Math.cos(e))};return [at(az,d0),c,at(az+daz,d1),c,bg,fov]};
const WIDE=[0.42,0.62,0,50,36];
const SHOTS={
 hook:cam(-0.35,0.6,0,64,22,4.3,4.0,'dark'),
 title:cam(...WIDE,7.4,7.1,'cream'),
 alone:cam(0,0.5,0,40,36,7.7,7.4,'mint'),
 drug:cam(-0.25,0.55,0,54,18,4.2,3.9,'rose'),
 many:cam(-0.2,0.58,0,50,18,4.4,4.1,'rose'),
 mate:cam(...WIDE,7.2,6.8,'sky'),
 either:cam(-0.35,0.6,0,64,22,4.2,4.0,'cream'),
 predict:cam(-0.3,0.6,0,58,22,4.4,4.1,'lav'),
 result:cam(...WIDE,7.2,6.9,'mint'),
 count:cam(0,1.45,0,10,10,8.6,8.2,'sky'),
 addict:cam(...WIDE,7.2,6.9,'cream'),
 wait:cam(0.55,0.85,0,-14,30,6.4,6.1,'gray'),
 drop:cam(0,1.45,0,8,10,8.6,8.2,'rose'),
 human:cam(-0.2,1.7,0,-22,8,8.0,7.6,'dark',34,3),
 end:cam(-1.2,1.75,0,-2,8,11.0,10.5,'dark',34,0),
 cite:cam(1.0,0.2,0,30,22,4.6,4.3,'cream'),
};
function atLever(z,pr,t){put(F,-0.36,z,0,0,t);F.body.rotation.z=-0.5;F.body.position.set(0.02,-0.02-0.02*pr,0);F.front.forEach(l=>l.rotation.z=-0.6+0.3*pr);F.head.rotation.set(0,0,0.25)}
const PER=0.5,pressAt=(u,a)=>u<a?0:Math.max(0,Math.sin(((u-a)/PER%1)*Math.PI*2));
// 仲間のレバー(z=ZS) → 扉 → 仲間の部屋の手前
const path=new THREE.CatmullRomCurve3([V(-0.3,0,ZS),V(-0.02,0,0.36),V(0.26,0,0.12),V(0.66,0,0),V(0.84,0,0)]);
function goMate(k,t){const q=clamp(k)*0.995,p=path.getPointAt(q),n=path.getTangentAt(clamp(q,0.001,0.99));put(F,p.x,p.z,Math.atan2(n.z,-n.x),k>0&&k<1?1:0,t)}
function update(id,u,t,s){
 const L={};
 const tag=(k,txt,cls,w,at,bub=false,sc=1,dy=0)=>{L[k]=[txt,cls,w,eout((u-at)/0.25),dy,sc*back((u-at)/0.35),bub]};
 const graph=id==='count'||id==='drop',ppl=id==='human'||id==='end',inBox=!graph&&!ppl&&id!=='alone';
 box.visible=inBox;cages.visible=id==='alone';gr.visible=graph;pp.visible=ppl;clk.visible=id==='wait';warm.intensity=0;
 F.g.visible=M.g.visible=false;tube.visible=swivel.visible=inBox;drops.forEach(d=>d.visible=false);
 setDoor(0);lvD.pv.rotation.z=lvS.pv.rotation.z=0;lvS.g.scale.setScalar(1);sS.scale.setScalar(1);
 let flow=-1;right.visible=!['hook','drug','many','either','predict'].includes(id);
 if(id==='drug'||id==='many'){lvS.g.scale.setScalar(0.001);sS.scale.setScalar(0.001)}
 const mateIdle=(x=1.3)=>{if(right.visible)put(M,x,0.02,0.1*Math.sin(t*1.1),0,t)};
 const meet=()=>{put(M,1.28,0,0,0,t);F.head.rotation.z=0.1*Math.sin(t*6);M.head.rotation.z=0.1*Math.sin(t*6+1.5)};
 const tD=V(LX+0.1,0.74,ZD),tS=V(LX+0.1,0.74,ZS);
 if(id==='hook'){ // 2つのレバーの前で迷う
  const w=u<1.9?0.8*eio(u/0.5):u<4.3?lerp(0.8,-0.8,eio((u-1.9)/0.5)):Math.cos((u-4.3)*3.2)*-0.8;
  put(F,-0.05,0,-0.45*w,0,t);F.head.rotation.y=-0.35*w;
  tag('a','依存性の強い薬','red',V(LX+0.1,0.77,ZD),-1,false,1);tag('b','仲間','y',tS,1.9,false,1.15);tag('q','どっち？','',V(0.08,0.5,0.02),s.c2,true)}
 if(id==='title'||id==='either'||id==='predict'){mateIdle(1.25)}
 if(id==='title'){put(F,0.05,0.1,0.5+0.3*Math.sin(t*0.9),0,t)}
 if(id==='alone'){put(F,-0.1,0.6,1.75+0.1*Math.sin(t),0,t,0.11);put(M,0.1,-0.62,Math.PI/2*1.25+0.1*Math.sin(t*1.2),0,t,0.11);
  tag('a','仲間','y',V(0.1,0.5,-0.62),0.9);tag('b','1匹で…','',V(-0.1,0.62,0.75),s.c1,true)}
 if(id==='drug'){const a=0.5;if(u<a)atLever(ZD,0,t);else{const pr=u<a+0.35?Math.sin(Math.PI*(u-a)/0.35):0;atLever(ZD,pr,t);lvD.pv.rotation.z=-0.35*pr}
  flow=u-0.9;mateIdle();tag('a','薬','red',V(LX+0.1,0.76,ZD),0.3,false,1.15);tag('b','体に入る','',V(0.12,0.85,-0.1),s.c1)}
 if(id==='many'){const pr=u<0.2?0:Math.max(0,Math.sin(((u-0.2)/0.3%1)*Math.PI*2));atLever(ZD,pr,t);lvD.pv.rotation.z=-0.35*pr;flow=u*1.6+1;
  tag('b','今日も…','',V(-0.1,0.56,-0.15),s.hlAt,true);tag('c','1日6時間','',V(0.12,0.85,-0.2),0.95,false,1.05)}
 if(id==='mate'){const a=s.c1-0.55,D=s.c1;
  for(const o of [lvS.g,sS])o.scale.setScalar(Math.max(0.001,back((u-s.c0)/0.4)));
  if(u<s.c0+0.5){atLever(ZD,0,t);F.head.rotation.y=0.7*eio((u-s.c0)/0.4)}
  else if(u<a-0.1){const k=eio((u-s.c0-0.5)/0.7);put(F,-0.3-0.04*k+0.12*Math.sin(Math.PI*k),lerp(ZD,ZS,k),0.9*Math.sin(Math.PI*k),k<1?1:0,t)}
  else if(u<D+0.2){const pr=clamp((u-a)/0.15)*(1-clamp((u-a-0.4)/0.15));atLever(ZS,pr,t);lvS.pv.rotation.z=-0.35*pr}
  else{const k=(u-D-0.2)/1.1;goMate(eio(k),t);if(k>=1)meet()}
  if(u<D+1.3)put(M,1.28,0,0,0,t);
  setDoor(eio((u-D)/0.45));tag('a','仲間','y',V(LX+0.1,0.76,ZS),s.c0+0.2,false,1.1);tag('b','扉が開く','',V(DX,0.95,0),D);tag('c','1分間','y',V(1.0,0.55,0),s.hlAt+0.4,false,1.25)}
 if(id==='either'){const w=Math.sin(u*2.4);put(F,-0.12,0.1*w,-0.5*w,0,t);
  tag('a','薬','red',tD,2.2,false,1.1);tag('b','仲間','y',tS,2.5,false,1.1);tag('c','8分に1回','',V(0.35,0.03,0.1),s.c1,false,1.35)}
 if(id==='predict'){const k=eio((u-0.3)/1.2);put(F,lerp(0.1,-0.2,k),lerp(0,ZD*0.8,k),0,k>0.02&&k<0.98?1:0,t);
  tag('a','薬','red',tD,0.4,false,1.1);tag('b','仲間','y',tS,0.4,false,1.1);tag('c','また 薬？','',V(-0.02,0.52,-0.1),s.hlAt,true)}
 if(id==='result'||id==='addict'){const r=id==='result',a=r?s.hlAt:s.hlAt-0.6; // a: 仲間のレバーを押す時刻
  tag('a','薬','red',tD,0,false,1);tag('b','仲間','y',tS,0,false,1);
  if(u<a-0.6){const w=Math.sin(u*3);put(F,-0.1,0.07*w,-0.4*w,0,t)}
  else if(u<a){const k=eio((u-a+0.6)/0.5);put(F,lerp(-0.1,-0.34,k),lerp(0.05,ZS,k),0.3*(1-k),1,t)}
  else if(u<a+0.45){const pr=Math.sin(Math.PI*clamp((u-a)/0.45));atLever(ZS,pr,t);lvS.pv.rotation.z=-0.35*pr}
  else{const k=(u-a-0.45)/1.0;goMate(eio(k),t);if(k>=1)meet()}
  setDoor(eio((u-a-0.25)/0.4));if(u<a+1.45)put(M,1.28,0,0,0,t);
  if(!r)tag('h','依存の強さ：高い','red',wpos(F.g).add(V(0,0.48,0)),0.5,false,0.95);}
 if(graph){const d=id==='drop',X=d?-0.6:0;b2.visible=d&&u>s.c1-0.4;b2.userData.f.visible=d;b1.position.x=b1.userData.f.position.x=X;band.visible=false;
  const k1=d?0.97:0.97*eio((u-s.c1)/0.6);setBar(b1,k1);
  tag('a','すぐ会える','teal',V(X,0.02,0.55),d?0:0.3,false,1);if(d||u>s.hlAt)tag('b','ほぼ100%','y',V(X,2.17,0),d?0:s.hlAt,false,d?1.05:1.3);
  if(d){const k=u<s.hlAt-0.9?lerp(0,0.97,eio((u-s.c1+0.4)/0.6)):lerp(0.97,0.45,eio((u-s.hlAt+0.9)/0.9));setBar(b2,k);
   if(u>s.hlAt){setBar(b2,0.4);band.visible=true;tag('d','40〜50%','red',V(0.6,1.28,0),s.hlAt,false,1.25)}
   tag('c','待たせる','',V(0.6,0.02,0.55),0.5,false,1);tag('m','薬を使わずにいた割合','',V(0,2.5,0),0.2,false,1)}}
 if(id==='wait'){const pace=Math.sin(u*2.2);put(F,0.32,0.1*pace,Math.PI+0.25*pace,0,t);F.head.rotation.z=0.12*Math.sin(t*5);put(M,1.15,0,0.15*Math.sin(t*2),0,t);
  hand.rotation.z=-u*1.9;tag('a','まだ…？','',V(0.25,0.42,0.05),s.hlAt,true)}
 if(ppl){const e=id==='end',T=s.c2||99,o=e?eio((u-T)/0.7):0;leaf.rotation.y=-1.45*o;Q.g.visible=e&&u>T-0.05;dr.visible=e;
  warm.intensity=14*o;P.head.rotation.z=0.3*(1-eio((u-T-0.4)/0.5));
  const tap=Math.max(0,Math.sin(t*9))*(1-o);P.pose(0,0.55,1.85+0.08*tap);P.pose(1,0.55,1.85);P.arms[0].a.rotation.y=-0.4;P.arms[1].a.rotation.y=0.4;
  scene.updateMatrixWorld(true);const a=wpos(P.arms[0].hand),b=wpos(P.arms[1].hand);phone.position.copy(a.add(b).multiplyScalar(.5)).add(V(-0.05,0.07,0));phone.rotation.set(0,Math.PI,-0.9);scrM.emissiveIntensity=0.9+0.4*Math.sin(t*3.1);
  Q.pose(1,0.1,0.2);Q.pose(0,0.5,1.9+0.25*Math.sin(t*9)*o);
  if(e){tag('a','もう1回…','',V(-0.05,2.45,0),0.6,true);if(u>s.c1)L.a[3]=0;tag('b','意志？','red',V(0.05,2.5,0),s.c1,false,1.2);tag('c','すぐ会える誰か？','y',V(-1.75,2.85,0),T+0.3,false,1.15)}
  else tag('m','ネズミの結果 ≠ 人の結果','',V(-0.1,2.5,0),s.hlAt,false,1)}
 if(id==='cite'||id==='outro'){setDoor(1);put(F,0.72,0,Math.PI,0,t);put(M,1.3,0,0,0,t)}
 // 管としずく
 if(inBox&&F.g.visible){scene.updateMatrixWorld(true);const a=wpos(F.port),b=TOP.clone();b.x=lerp(TOP.x,a.x,0.5);b.z=a.z*0.5;swivel.position.copy(b).add(V(0,0.03,0));
  tube.position.copy(a).add(b).multiplyScalar(.5);tube.scale.set(1,a.distanceTo(b),1);tube.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());
  if(flow>0)drops.forEach((d,i)=>{const q=(flow*0.9-i*0.25);const f=q-Math.floor(q);d.visible=q>0;d.position.lerpVectors(b,a,f)})}
 return L;
}
return {SHOTS,update};
}
