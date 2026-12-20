// 古典落語「死神」前編: 夜の川べり → 男の診療所 → 大店の病室 → 夜の帰り道 を3Dで見せる
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,sun,rim,hemi}=K;

// ---------- 文字のテクスチャ（看板・千両箱）
function textTex(lines,{w=256,h=640,bg='#f6f1e4',fg='#111',size=108}={}){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;const cx=cv.getContext('2d');
 cx.fillStyle=bg;cx.fillRect(0,0,w,h);
 cx.fillStyle=fg;cx.font=`900 ${size}px "JP", serif`;cx.textAlign='center';cx.textBaseline='middle';
 const chs=[...lines];const step=Math.min(size*1.1,(h-60)/chs.length);chs.forEach((ch,i)=>cx.fillText(ch,w/2,h/2+(i-(chs.length-1)/2)*step));
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return t}
const plane=(w,h,tex,p,parent,rough=.9)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,roughness:rough}));m.position.copy(p);parent.add(m);return m};

const POSE={// 各腕 [肩の前後(-で前), 肩の開き(+で外), ひじ(-で曲げる)]。腕0は画面左
 down:[[-0.08,0.1,-0.25],[-0.08,0.1,-0.25]],
 lap:[[-0.35,0.05,-1.15],[-0.35,0.05,-1.15]],
 droop:[[0.05,0.05,-0.1],[0.05,0.05,-0.1]],
 pointL:[[-1.4,-0.2,-0.2],[-0.08,0.1,-0.25]],
 reach:[[-1.25,0.15,-0.5],[-1.25,0.15,-0.5]],
 clapOpen:[[-1.1,0.55,-0.9],[-1.1,0.55,-0.9]],
 clapShut:[[-1.15,-0.2,-1.05],[-1.15,-0.2,-1.05]],
 bow:[[-0.9,0.1,-0.6],[-0.9,0.1,-0.6]],
 think:[[-0.35,0.05,-1.15],[-0.6,-0.3,-2.2]],
 carry:[[-0.7,-0.15,-1.35],[-0.7,-0.15,-1.35]],
 fist:[[-0.5,0.1,-2.3],[-0.35,0.05,-1.15]],
};
const mixPose=(A,B,k)=>A.map((a,i)=>a.map((v,j)=>lerp(v,B[i][j],k)));

// ---------- 登場人物（着物、カメラ(+z)を向く。standing=立ち / それ以外は正座）
// ghost: 透けさせられる（死神）。skin, nomage, longHair, sunken(目のくま), thin
function makeChar(o){
 const R={};const g=new THREE.Group();(o.parent||scene).add(g);R.g=g;R.mats=[];
 const M=(c,x={})=>{const m=mat(c,Object.assign(x,o.ghost?{transparent:true}:{}));R.mats.push(m);return m};
 const kim=M(o.kimono,{roughness:.75}),obi=M(o.obi??0x2b2b2b,{roughness:.6}),skin=M(o.skin??0xf1cfb0,{roughness:.6}),hairM=M(o.hair??0x1a1a1a,{roughness:.8}),whiteM=M(0xf2f2ee,{roughness:.6});
 let hip;
 if(o.standing){
  mesh(new THREE.CylinderGeometry(0.3,0.36,0.9,32),kim,V(0,0.47,0),g);
  for(const s of [-1,1])rbox(0.13,0.07,0.24,0.03,M(0x6b4a2a),V(0.12*s,0.035,0.06),g);
  hip=0.9;
 }else{rbox(0.95,0.3,0.84,0.14,kim,V(0,0.15,0.16),g);hip=0.28}
 const up=new THREE.Group();up.position.set(0,hip,0);g.add(up);R.up=up;
 const prof=[[0.001,0],[0.33,0],[0.34,0.1],[0.32,0.3],[0.36,0.58],[0.39,0.74],[0.32,0.82],[0.13,0.88],[0.001,0.89]].map(([r,y])=>new THREE.Vector2(r,y));
 mesh(new THREE.LatheGeometry(prof,36),kim,V(0,0,0),up).scale.set(o.thin?0.78:1,1,0.7);
 const ob=mesh(new THREE.CylinderGeometry(0.345,0.345,0.14,32),obi,V(0,0.12,0),up);ob.scale.set(o.thin?0.78:1,1,0.72);
 for(const s of [-1,1]){const e=rbox(0.065,0.36,0.03,0.015,whiteM,V(0.065*s,0.66,0.245),up);e.rotation.z=-0.42*s;e.rotation.x=-0.1}
 const head=new THREE.Group();head.position.set(0,1.12,0.02);up.add(head);R.head=head;
 mesh(new THREE.CylinderGeometry(0.09,0.11,0.16,16),skin,V(0,-0.2,0),head);
 const hd=mesh(new THREE.SphereGeometry(0.29,36,26),skin,V(0,0,0),head);if(o.thin)hd.scale.set(0.86,1.08,0.92);
 const hair=mesh(new THREE.SphereGeometry(0.302,36,26,0,Math.PI*2,0,Math.PI*0.42),hairM,V(0,0.02,-0.03),head);hair.rotation.x=-0.45;if(o.thin)hair.scale.set(0.88,1.08,0.94);
 if(!o.nomage){const mg=rbox(0.07,0.06,0.26,0.03,hairM,V(0,0.3,-0.02),head);mg.rotation.x=0.15}
 if(o.longHair){for(let i=0;i<13;i++){const a=Math.PI*0.55+i*Math.PI*0.9/12;const x=Math.sin(a)*0.27,z=Math.cos(a)*0.27-0.03;
  limb(V(x,0.08,z),V(x*1.2,-0.5-0.07*(i%3),z*1.15-0.04),0.022,hairM,head)}}
 for(const s of [-1,1])mesh(new THREE.SphereGeometry(0.065,16,12),skin,V(0.28*s*(o.thin?0.86:1),-0.02,0),head).scale.set(.5,1,.8);
 const eyeM=M(o.eyeColor??0x111111,{roughness:.3});R.eyes=[];
 for(const s of [-1,1]){const e=mesh(new THREE.SphereGeometry(0.03,16,12),eyeM,V(0.1*s,0.03,0.265),head);e.scale.set(1.1,1.2,.6);R.eyes.push(e)}
 if(o.sunken){const sk=M(0x55606a,{roughness:.8});for(const s of [-1,1]){const c=mesh(new THREE.SphereGeometry(0.048,16,12),sk,V(0.1*s,0.025,0.25),head);c.scale.set(1.1,0.9,.3)}
  for(const s of [-1,1]){const c=mesh(new THREE.SphereGeometry(0.04,16,12),sk,V(0.15*s,-0.1,0.225),head);c.scale.set(.5,1.1,.25)}}
 R.brows=[];for(const s of [-1,1]){const b=rbox(0.1,0.022+(o.thick?0.015:0),0.02,0.01,hairM,V(0.1*s,0.12,0.262),head);R.brows.push(b)}
 if(o.beard){const bd=mesh(new THREE.SphereGeometry(0.12,20,14),hairM,V(0,-0.21,0.17),head);bd.scale.set(1.1,0.9,0.6)}
 R.mouth=mesh(new THREE.SphereGeometry(0.055,20,14),M(0x3a1414,{roughness:.5}),V(0,-0.12,0.252),head);R.mouth.scale.set(1.1,0.15,0.4);
 if(!o.sunken){const cheekM=M(0xff9e9e,{transparent:true,opacity:.5});
  for(const s of [-1,1])mesh(new THREE.SphereGeometry(0.042,16,12),cheekM,V(0.16*s,-0.05,0.24),head).scale.set(1,.6,.4)}
 R.arms=[];
 for(const s of [-1,1]){const a=new THREE.Group();a.position.set(0.34*s*(o.thin?0.82:1),0.76,0);up.add(a);
  limb(V(0,0,0),V(0,-0.36,0),o.thin?0.08:0.11,kim,a);
  const fore=new THREE.Group();fore.position.set(0,-0.36,0);a.add(fore);
  limb(V(0,0,0),V(0,-0.3,0),o.thin?0.07:0.095,kim,fore);
  const hand=new THREE.Group();hand.position.set(0,-0.38,0);fore.add(hand);
  rbox(o.thin?0.08:0.1,0.14,0.11,0.04,skin,V(0,0,0),hand);
  R.arms.push({a,fore,hand,s})}
 R.pose=P=>P.forEach((p,i)=>{const A=R.arms[i];A.a.rotation.set(p[0],0,p[1]*A.s);A.fore.rotation.set(p[2],0,0)});
 R.face=(talk,u,eye=1,brow=0)=>{R.mouth.scale.set(1.1,0.15+0.55*(talk?0.25+0.75*Math.abs(Math.sin(u*13+Math.sin(u*5))):0.1),0.4);
  R.eyes.forEach(e=>e.scale.y=1.2*eye);R.brows.forEach((b,i)=>b.rotation.z=brow*(i?1:-1))};
 R.opacity=op=>{g.visible=op>0.01;R.mats.forEach(m=>{if(!m.userData.o0)m.userData.o0=m.opacity;m.opacity=m.userData.o0*op;m.depthWrite=op>0.98})};
 if(o.pos)g.position.copy(o.pos);if(o.rotY!=null)g.rotation.y=o.rotY;if(o.scale)g.scale.setScalar(o.scale);
 R.pose(o.standing?POSE.down:POSE.lap);R.face(false,0);
 return R;
}
const woodM=mat(0x7b5534,{roughness:.8}),darkWood=mat(0x4a3220,{roughness:.8}),roofM=mat(0x2c2c34,{roughness:.6}),shojiM=mat(0xf3efe2,{roughness:.9});
const MAN={kimono:0x6a7f5a,obi:0x3a2a1a};// 男（くすんだ緑）
const SHINI={kimono:0x3a3d45,obi:0x22242a,skin:0xb7c2bb,hair:0xd8d8d2,nomage:true,longHair:true,sunken:true,thin:true,ghost:true};

function tatamiTex(){const cv=document.createElement('canvas');cv.width=512;cv.height=512;const tx=cv.getContext('2d');tx.fillStyle='#d8cf98';tx.fillRect(0,0,512,512);
 for(let i=0;i<60;i++){tx.strokeStyle='rgba(120,110,60,.18)';tx.lineWidth=1;tx.beginPath();tx.moveTo(0,i*8.5);tx.lineTo(512,i*8.5);tx.stroke()}
 tx.strokeStyle='#5a5030';tx.lineWidth=6;tx.strokeRect(0,0,256,512);tx.strokeRect(256,0,256,256);tx.strokeRect(256,256,256,256);
 const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t}
function room(parent,wallC){
 const tat=new THREE.Mesh(new THREE.PlaneGeometry(8,6),new THREE.MeshStandardMaterial({map:tatamiTex(),roughness:.9}));tat.rotation.x=-Math.PI/2;tat.position.set(0,0.006,0);tat.receiveShadow=true;parent.add(tat);
 rbox(8,2.8,0.1,0.01,mat(wallC,{roughness:.9}),V(0,1.4,-2.2),parent);
}
// 布団に寝ている病人（頭は local -x 側）。group ごと回せる
function patient(parent,pos,o={}){
 const f=new THREE.Group();f.position.copy(pos);parent.add(f);
 rbox(2.0,0.14,1.1,0.05,mat(o.shiki??0xf1ece0,{roughness:.9}),V(0,0.07,0),f);// 敷き布団
 const kake=rbox(1.45,0.2,1.15,0.09,mat(o.kake??0x9b4a4a,{roughness:.85}),V(0.25,0.22,0),f);// 掛け布団
 rbox(0.32,0.14,0.48,0.06,mat(0xe9e2cf,{roughness:.9}),V(-0.78,0.21,0),f);// 枕
 const h=new THREE.Group();h.position.set(-0.72,0.38,0);f.add(h);h.rotation.z=-Math.PI/2;
 mesh(new THREE.SphereGeometry(0.22,28,20),mat(o.skin??0xe6c6a8,{roughness:.6}),V(0,0,0),h);
 mesh(new THREE.SphereGeometry(0.23,28,20,0,Math.PI*2,0,Math.PI*0.4),mat(o.hair??0x8a8a8a,{roughness:.8}),V(-0.02,0.01,0),h).rotation.z=0.9;
 for(const s of [-1,1])rbox(0.07,0.012,0.012,0.005,mat(0x222222),V(0.07*s,0.2,0.08),h).rotation.y=Math.PI/2;// 閉じた目
 return f;
}
const kobanM=mat(0xe2b33a,{roughness:.25,metalness:.85});
function kobanPile(parent,pos,n){const coins=[];for(let i=0;i<n;i++){const c=mesh(new THREE.CylinderGeometry(0.1,0.1,0.025,24),kobanM,V(pos.x+((i*37)%7-3)*0.06,pos.y+0.015+0.025*Math.floor(i/3)+((i%3)*0.004),pos.z+((i*53)%5-2)*0.06),parent);c.scale.set(0.65,1,1);c.rotation.y=i*0.7;coins.push(c)}return coins}
function senryoBox(parent,pos){const b=new THREE.Group();b.position.copy(pos);parent.add(b);
 rbox(0.6,0.32,0.4,0.03,mat(0x6a3f22,{roughness:.6}),V(0,0,0),b);
 for(const x of [-0.27,0.27])rbox(0.04,0.34,0.42,0.01,mat(0x2a2a2a,{metalness:.6,roughness:.4}),V(x,0,0),b);
 plane(0.28,0.22,textTex('千両',{w:256,h:200,bg:'#efe4c8',size:84}),V(0,0,0.205),b);return b}

// ================= A. 夜の川べり（x=0）
const A=new THREE.Group();scene.add(A);
const bank=mesh(new THREE.PlaneGeometry(16,8),mat(0x2f3a2a,{roughness:.95}),V(0,0.004,0.5),A);bank.rotation.x=-Math.PI/2;bank.castShadow=false;
const riv=mesh(new THREE.PlaneGeometry(30,8),mat(0x1d2c4a,{roughness:.2,metalness:.2}),V(0,0.01,-5),A);riv.rotation.x=-Math.PI/2;riv.castShadow=false;
mesh(new THREE.SphereGeometry(0.55,24,16),new THREE.MeshBasicMaterial({color:0xf3eed2}),V(-3.2,5.6,-12),A);// 月
// 柳
{const t=new THREE.Group();t.position.set(-1.5,0,-1.2);A.add(t);const trunkM=mat(0x3a2c20,{roughness:.9});
 limb(V(0,0,0),V(0.1,2.6,0),0.12,trunkM,t);const leaf=mat(0x3f5a38,{roughness:.9});
 for(let i=0;i<22;i++){const a=i*0.9,r=0.3+0.5*((i*7)%5)/5;const x=Math.cos(a)*r,z=Math.sin(a)*r;limb(V(x*0.6+0.1,2.6,z*0.6),V(x+0.1,0.9+0.3*((i*3)%4)/4,z),0.04,leaf,t)}}
// 欄干（川の手前）
for(let i=0;i<9;i++)limb(V(-3+i*0.75,0,-2.2),V(-3+i*0.75,0.75,-2.2),0.04,darkWood,A);
rbox(6.2,0.06,0.08,0.02,darkWood,V(0,0.75,-2.2),A);
const MA=makeChar(Object.assign({parent:A,standing:true,pos:V(-0.4,0,0.2),rotY:0.55},MAN));
const SA=makeChar(Object.assign({parent:A,standing:true,pos:V(0.85,0,-0.25),rotY:-0.7,scale:1.12},SHINI));

// ================= B. 男の診療所（x=40）
const B=new THREE.Group();B.position.set(40,0,0);scene.add(B);room(B,0xe6dcc4);
{const sg=new THREE.Group();sg.position.set(-2.4,1.55,-2.13);B.add(sg);rbox(0.5,1.3,0.05,0.01,darkWood,V(0,0,0),sg);plane(0.4,1.18,textTex('医者',{bg:'#efe4c8',size:120}),V(0,0,0.03),sg)}
for(let i=0;i<3;i++){const x=1.2+i*0.75;rbox(0.72,2.0,0.04,0.005,shojiM,V(x,1.05,-2.12),B);for(let k=1;k<5;k++)rbox(0.72,0.02,0.05,0.004,darkWood,V(x,0.05+0.4*k,-2.1),B)}
const PB=patient(B,V(0,0,0),{kake:0x4a6a9b});
const MB=makeChar(Object.assign({parent:B,pos:V(-0.1,0,-1.05),rotY:0},MAN));
const SB=makeChar(Object.assign({parent:B,pos:V(1.4,0,0.1),rotY:-Math.PI/2+0.45,scale:1.05},SHINI));
const coins=kobanPile(B,V(-1.35,0,-0.6),36);
const BB=makeChar({parent:B,kimono:0x5a4a3a,obi:0x222222,pos:V(1.7,0,1.25),rotY:-1.2});// 番頭
const boxB=senryoBox(B,V(1.15,0.16,1.45));boxB.rotation.y=-0.4;

// ================= C. 大店の病室（x=80）
const C=new THREE.Group();C.position.set(80,0,0);scene.add(C);room(C,0xd9cfb4);
// 金屏風
for(let i=0;i<4;i++){const p=rbox(0.62,1.5,0.04,0.01,mat(0xd6ad4a,{roughness:.35,metalness:.6}),V(-1.9+i*0.6,0.76,-1.75+(i%2)*0.12),C);p.rotation.y=(i%2?-1:1)*0.2}
const lampC=mesh(new THREE.CylinderGeometry(0.16,0.16,0.42,20),mat(0xfff1c8,{emissive:0xffcf70,emissiveIntensity:.6}),V(2.0,0.55,-1.4),C);
limb(V(2.0,0,-1.4),V(2.0,0.34,-1.4),0.03,darkWood,C);
const PC=patient(C,V(0,0,0),{kake:0x7a3a5a,hair:0xb0b0b0});
const SC_=makeChar(Object.assign({parent:C,pos:V(-1.4,0,0.1),rotY:Math.PI/2-0.45,scale:1.05},SHINI));// 枕元の死神
const MC=makeChar(Object.assign({parent:C,pos:V(0.2,0,-1.1),rotY:0},MAN));

// ================= D. 夜の帰り道（x=-40）
const D=new THREE.Group();D.position.set(-40,0,0);scene.add(D);
const road=mesh(new THREE.PlaneGeometry(16,8),mat(0x3d3a34,{roughness:.95}),V(0,0.004,0),D);road.rotation.x=-Math.PI/2;road.castShadow=false;
for(let i=0;i<5;i++){const x=(i-2)*2.3;const h=new THREE.Group();h.position.set(x,0,-3.2);D.add(h);
 rbox(2.25,2.3,0.9,0.02,mat(0x3a2e24,{roughness:.9}),V(0,1.15,0),h);const r=rbox(2.5,0.12,1.4,0.02,roofM,V(0,2.42,0.2),h);r.rotation.x=0.25}
const MD=makeChar(Object.assign({parent:D,standing:true,pos:V(0,0,0.6),rotY:0},MAN));
const boxD=senryoBox(MD.up,V(0,0.62,0.42));
const lampLight=new THREE.PointLight(0xffc070,0,5);lampLight.position.set(-39.45,1.0,1.2);scene.add(lampLight);
const SD=makeChar(Object.assign({parent:D,standing:true,pos:V(0.62,0,-0.8),rotY:-0.25,scale:1.12},SHINI));

// ================= 場面ごとのカメラ [camFrom, lookFrom, camTo, lookTo, bg, fov]
const SHOTS={
 hook:[V(40.3,4.4,9.0),V(40.1,0.5,-0.2),V(40.25,4.0,8.2),V(40.1,0.5,-0.2),'room',40],
 title:[V(38.2,1.7,3.1),V(41.2,1.2,0.1),V(38.5,1.65,2.8),V(41.2,1.22,0.1),'room',32],
 ji1:[V(0.6,1.6,7.4),V(0.1,1.0,-0.4),V(0.4,1.5,6.4),V(0.1,1.05,-0.3),'dark',32],
 shini1:[V(0.3,1.75,4.6),V(0.75,1.55,-0.2),V(0.35,1.7,4.0),V(0.8,1.6,-0.2),'dark',32],
 shini2:[V(0.4,1.7,4.0),V(0.8,1.6,-0.2),V(0.6,1.9,5.6),V(0.6,1.2,-0.3),'dark',32],
 ji2:[V(40.2,4.6,9.2),V(40.1,0.5,-0.2),V(40.1,4.2,8.4),V(40.0,0.5,-0.2),'room',40],
 ban1:[V(41.2,2.3,7.2),V(40.7,0.7,0.2),V(41.1,2.1,6.4),V(40.7,0.7,0.2),'room',36],
 ji3:[V(80.0,4.4,8.8),V(80,0.5,-0.2),V(79.0,2.2,4.6),V(78.7,0.9,0.1),'cream',40],
 otoko1:[V(80.3,1.5,3.6),V(80.2,1.05,-1.1),V(80.25,1.45,3.0),V(80.2,1.1,-1.1),'cream',32],
 ji4:[V(80.0,7.4,6.8),V(80,0.2,-0.1),V(80.0,7.0,6.2),V(80,0.2,-0.1),'cream',40],
 ji5:[V(-39.8,1.6,8.0),V(-40,1.1,0),V(-39.9,1.5,6.6),V(-40,1.2,0),'dark',32],
 shini3:[V(-39.7,1.7,5.6),V(-39.75,1.55,-0.3),V(-39.72,1.68,4.8),V(-39.72,1.6,-0.3),'dark',32],
 cite:[V(-39.72,1.68,4.8),V(-39.72,1.6,-0.3),V(-39.75,1.7,5.4),V(-39.75,1.5,-0.3),'dark',32],
 outro:[V(-39.75,1.7,5.4),V(-39.75,1.5,-0.3),V(-39.8,1.8,6.2),V(-39.8,1.4,-0.3),'dark',32],
};
const ORDER=['hook','title','ji1','shini1','shini2','ji2','ban1','ji3','otoko1','ji4','ji5','shini3','cite','outro'];
const after=(id,ref)=>ORDER.indexOf(id)>=ORDER.indexOf(ref);

function update(id,u,t,s){
 const talking=u<s.dur;const blink=Math.sin(t*0.9+0.4)>0.985?0.15:1;const p=u/s.dur;
 // 夜の場面は青い月明かり
 const night=['ji1','shini1','shini2','ji5','shini3','cite','outro'].includes(id);
 if(night){hemi.color.set(0x8090c0);hemi.intensity=0.45;sun.color.set(0xa8b8ff);sun.intensity=1.1;rim.intensity=5}
 else{hemi.color.set(0xffffff);sun.color.set(0xffffff)}
 lampLight.intensity=(id==='ji5'||id==='shini3'||id==='cite'||id==='outro')?6:0;
 // ---- A 川べり
 {let sop=0;if(id==='ji1')sop=eio((p-0.55)/0.35);if(id==='shini1'||id==='shini2')sop=1;
  SA.opacity(sop*0.92);SA.g.position.y=0.05*Math.sin(t*1.3);
  let P=POSE.droop;if(id==='shini2')P=mixPose(POSE.down,POSE.pointL,eio(u/0.5));
  SA.pose(id==='shini1'?POSE.down:P);SA.face((id==='shini1'||id==='shini2')&&talking,u,0.55,0.25);
  MA.pose(POSE.droop);MA.up.rotation.x=id==='ji1'?lerp(0.25,0.05,eio((p-0.6)/0.3)):0.05;
  MA.head.rotation.x=id==='ji1'?lerp(0.35,0,eio((p-0.6)/0.3)):0;MA.head.rotation.y=id==='ji1'?0.6*eio((p-0.6)/0.3):0.55;
  MA.face(false,u,id==='ji1'?lerp(0.5,1.35,eio((p-0.6)/0.3)):1.3,id==='ji1'?0:0.2)}
 // ---- B 診療所（hook / title / ji2 / ban1）
 {let sop=1,clap=0;
  if(id==='ji2'){sop=1-eio((p-0.32)/0.2);clap=eio((p-0.12)/0.1)-eio((p-0.28)/0.08)}
  if(id==='title')sop=1;if(id==='ban1')sop=0;
  SB.opacity(sop*0.92);SB.g.position.y=0.04*Math.sin(t*1.3)+(id==='ji2'?0.6*eio((p-0.32)/0.2):0);
  SB.face(false,u,0.55,0.25);SB.pose(POSE.droop);
  let P=POSE.lap;if(id==='ji2')P=mixPose(mixPose(POSE.lap,POSE.clapOpen,eio(p/0.12)),POSE.clapShut,clamp(clap));
  if(id==='ji2'&&p>0.3)P=mixPose(POSE.clapShut,POSE.lap,eio((p-0.3)/0.15));
  if(id==='hook')P=POSE.lap;
  MB.pose(P);MB.head.rotation.y=(id==='hook'||id==='title')?-0.5:(id==='ban1'?-0.7:0);MB.face(false,u,blink);
  // 小判が増える（ji2 の後半）。hook は山盛り
  let n=36;if(id==='ji2')n=Math.floor(36*eio((p-0.45)/0.5));if(id==='title')n=36;
  coins.forEach((c,i)=>c.visible=i<n);
  BB.g.visible=id==='ban1';boxB.visible=id==='ban1';
  if(id==='ban1'){const bw=0.35+0.15*Math.sin(clamp(u/s.dur)*Math.PI*2);BB.up.rotation.x=bw;BB.pose(POSE.bow);BB.face(talking,u,blink,-0.15);BB.head.rotation.x=-0.25}
  PB.visible=true}
 // ---- C 大店の病室（ji3 / otoko1 / ji4）
 {let rot=0,sop=1,clap=0,rise=0;
  if(id==='ji4'){rot=eio((p-0.12)/0.25);clap=eio((p-0.62)/0.06)-eio((p-0.7)/0.06);sop=1-eio((p-0.72)/0.2);rise=eio((p-0.72)/0.2)}
  PC.rotation.y=Math.PI*rot;
  SC_.opacity(sop*0.92);SC_.g.position.y=0.04*Math.sin(t*1.3)+0.7*rise;
  // うとうと（ji4 の頭で頭がかくんと落ちる）
  const doze=id==='ji4'?eio(p/0.1)*(1-eio((p-0.5)/0.1)):0;
  SC_.head.rotation.x=0.4*doze;SC_.face(false,u,id==='ji4'&&p<0.55?0.12:0.55,0.25);SC_.pose(POSE.droop);
  if(id==='ji4'&&p>0.55){SC_.face(false,u,1.6,-0.3)}// 目を見開く
  let P=POSE.lap;let hy=0,ux=0;
  if(id==='ji3'){hy=0.6*eio((p-0.3)/0.3)}// 枕元の死神を見る（画面左）
  if(id==='otoko1'){P=mixPose(POSE.lap,POSE.think,eio(u/0.5));if(p>0.6)P=mixPose(POSE.think,POSE.fist,eio((p-0.6)/0.15))}
  if(id==='ji4'){P=mixPose(POSE.lap,POSE.reach,eio((p-0.08)/0.06)*(1-eio((p-0.4)/0.1)));
   if(p>0.5)P=mixPose(mixPose(POSE.lap,POSE.clapOpen,eio((p-0.5)/0.1)),POSE.clapShut,clamp(clap));
   if(p>0.72)P=mixPose(POSE.clapShut,POSE.lap,eio((p-0.72)/0.15));ux=0.15*eio((p-0.08)/0.06)*(1-eio((p-0.4)/0.1))}
  MC.pose(P);MC.head.rotation.y=hy+(id==='ji4'&&p>0.5?0.5:0);MC.up.rotation.x=ux;
  MC.face(id==='otoko1'&&talking,u,id==='ji3'?lerp(1,1.4,eio((p-0.3)/0.3)):blink,id==='otoko1'?-0.15:0)}
 // ---- D 帰り道（ji5 / shini3 / cite / outro）
 {MD.pose(POSE.carry);const walk=id==='ji5'?1-eio((p-0.6)/0.2):0;
  MD.g.position.z=0.6+(id==='ji5'?-0.6*(1-p):0);MD.up.rotation.z=0.04*Math.sin(t*7)*walk;MD.g.position.y=0.03*Math.abs(Math.sin(t*7))*walk;
  const scared=id==='shini3'||id==='cite'||id==='outro'?1:(id==='ji5'?eio((p-0.75)/0.2):0);
  MD.face(false,u,lerp(1,1.6,scared),lerp(0,-0.3,scared));MD.head.rotation.y=-0.25*scared;
  let sop=0;if(id==='shini3'||id==='cite'||id==='outro')sop=1;if(id==='shini3')sop=eio(u/0.6);
  SD.opacity(sop*0.9);SD.g.position.y=0.05*Math.sin(t*1.3);SD.face(id==='shini3'&&talking,u,0.7,0.35);SD.pose(POSE.droop);SD.head.rotation.x=0.12}
 return {};
}
return {SHOTS,update,BG:{room:new THREE.Color(0xe6dcc4),cream:new THREE.Color(0xd9cfb4),dark:new THREE.Color(0x0d1226)}};
}
