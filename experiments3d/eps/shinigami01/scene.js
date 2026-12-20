// 古典落語「死神」第1話: 長屋で女房に責められる → 夜の川べりで死神に声をかけられる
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
 if(o.bun){const b=mesh(new THREE.SphereGeometry(0.17,24,16),hairM,V(0,0.24,-0.2),head);b.scale.set(1.3,0.8,0.9);mesh(new THREE.SphereGeometry(0.1,16,12),hairM,V(0,0.33,-0.05),head).scale.set(1.6,0.7,1);rbox(0.42,0.02,0.02,0.01,M(0xd0a040),V(0,0.27,-0.18),head)}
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
mesh(new THREE.SphereGeometry(0.55,24,16),new THREE.MeshBasicMaterial({color:0xf3eed2}),V(-3.2,5.6,-12),A);
{const t=new THREE.Group();t.position.set(-1.2,0,-1.0);A.add(t);const trunkM=mat(0x3a2c20,{roughness:.9});
 limb(V(0,0,0),V(0.1,2.8,0),0.14,trunkM,t);limb(V(0.1,2.2,0),V(0.9,2.9,0.1),0.07,trunkM,t);const leaf=mat(0x3f5a38,{roughness:.9});
 for(let i=0;i<30;i++){const a=i*0.9,r=0.3+0.7*((i*7)%5)/5;const x=Math.cos(a)*r,z=Math.sin(a)*r;limb(V(x*0.6+0.3,2.8,z*0.6),V(x+0.3,0.9+0.4*((i*3)%4)/4,z),0.035,leaf,t)}}
for(let i=0;i<9;i++)limb(V(-3+i*0.75,0,-2.2),V(-3+i*0.75,0.75,-2.2),0.04,darkWood,A);
rbox(6.2,0.06,0.08,0.02,darkWood,V(0,0.75,-2.2),A);
const MA=makeChar(Object.assign({parent:A,standing:true,pos:V(-0.35,0,0.3),rotY:0.15},MAN));
const SA=makeChar(Object.assign({parent:A,standing:true,pos:V(0.95,0,-0.35),rotY:-0.6,scale:1.12},SHINI));

// ================= H. 長屋の部屋（x=40）
const H=new THREE.Group();H.position.set(40,0,0);scene.add(H);room(H,0xcbbd9c);
for(let i=0;i<2;i++){const x=1.4+i*0.75;rbox(0.72,2.0,0.04,0.005,mat(0xe4dcc6,{roughness:.9}),V(x,1.05,-2.12),H);for(let k=1;k<5;k++)rbox(0.72,0.02,0.05,0.004,darkWood,V(x,0.05+0.4*k,-2.1),H)}
// ちゃぶ台と欠けた茶碗、壁のしみ
const tb=new THREE.Group();tb.position.set(-0.2,0,0.2);H.add(tb);mesh(new THREE.CylinderGeometry(0.55,0.55,0.05,32),woodM,V(0,0.32,0),tb);for(const a of [0,1.57,3.14,4.71])limb(V(0.3*Math.cos(a),0,0.3*Math.sin(a)),V(0.3*Math.cos(a),0.3,0.3*Math.sin(a)),0.03,darkWood,tb);
mesh(new THREE.CylinderGeometry(0.07,0.05,0.07,16),mat(0xe8e0d0),V(0.15,0.38,0.05),tb);
const NY=makeChar({parent:H,kimono:0x9a4a50,obi:0x3a2a4a,bun:true,nomage:true,pos:V(-0.75,0,-0.3),rotY:0.75});// 女房
const MH=makeChar(Object.assign({parent:H,standing:true,pos:V(0.75,0,-0.1),rotY:-0.7},MAN));

const SHOTS={
 hook:[V(0.3,1.7,8.4),V(0.25,1.1,-0.2),V(0.3,1.6,7.6),V(0.25,1.15,-0.2),'dark',36],
 title:[V(0.2,2.2,9.4),V(0.1,1.3,-0.6),V(0.1,2.0,8.6),V(0.1,1.3,-0.6),'dark',32],
 ji1:[V(40.2,2.4,8.0),V(40,0.8,-0.2),V(40.1,2.2,7.2),V(40,0.8,-0.2),'room',32],
 nyobo:[V(40.4,1.4,3.4),V(39.3,0.85,-0.3),V(40.3,1.35,3.0),V(39.25,0.9,-0.3),'room',32],
 otoko1:[V(39.6,1.6,3.6),V(40.75,1.45,-0.1),V(39.7,1.55,3.2),V(40.75,1.5,-0.1),'room',32],
 ji2:[V(-0.4,2.6,9.6),V(-0.4,1.4,-0.8),V(-0.5,2.0,7.6),V(-0.4,1.2,-0.5),'dark',32],
 voice1:[V(-0.35,1.7,4.2),V(-0.35,1.5,0.3),V(-0.35,1.7,4.0),V(-0.35,1.5,0.3),'dark',32],
 ji3:[V(-1.2,1.8,5.6),V(0.3,1.3,-0.3),V(-0.8,1.7,5.0),V(0.6,1.4,-0.3),'dark',32],
 shini1:[V(0.0,1.8,4.6),V(0.9,1.6,-0.35),V(0.1,1.75,4.0),V(0.95,1.65,-0.35),'dark',32],
 otoko2:[V(0.6,1.6,4.0),V(-0.35,1.45,0.3),V(0.5,1.55,3.6),V(-0.35,1.5,0.3),'dark',32],
 shini2:[V(0.4,1.8,3.8),V(0.95,1.7,-0.35),V(0.75,2.4,3.6),V(0.95,2.1,-0.35),'dark',32],
 cite:[V(0.75,2.4,3.6),V(0.95,2.1,-0.35),V(0.6,1.8,3.4),V(0.9,1.6,-0.35),'dark',32],
 outro:[V(0.6,1.8,3.4),V(0.9,1.6,-0.35),V(0.4,2.0,5.0),V(0.5,1.4,-0.35),'dark',32],
};
function update(id,u,t,s){
 const talking=u<s.dur;const blink=Math.sin(t*0.9+0.4)>0.985?0.15:1;const p=u/s.dur;
 const night=!['ji1','nyobo','otoko1'].includes(id);
 if(night){hemi.color.set(0x8090c0);hemi.intensity=0.45;sun.color.set(0xa8b8ff);sun.intensity=1.1;rim.intensity=5}
 else{hemi.color.set(0xffffff);sun.color.set(0xfff0dd)}
 // ---- 長屋
 {const angry=id==='nyobo';NY.pose(angry?mixPose(POSE.lap,POSE.pointL,eio(u/0.4)):POSE.lap);
  NY.face(angry&&talking,u,blink,angry?-0.35:-0.2);NY.up.rotation.x=angry?-0.06:0;NY.head.rotation.y=angry?0.25:0.1;
  const sad=id==='otoko1';MH.pose(POSE.droop);MH.head.rotation.x=sad?0.3*eio(u/0.6):(id==='nyobo'?0.2:0.1);MH.up.rotation.x=sad?0.12:0.05;
  MH.face(sad&&talking,u,0.7,0.3)}
 // ---- 川べり
 {let sop=0;if(id==='ji3')sop=eio(p/0.35);if(['shini1','otoko2','shini2','cite','outro'].includes(id))sop=1;
  if(id==='hook')sop=eio((p-0.55)/0.3);
  SA.opacity(sop*0.92);SA.g.position.y=0.05*Math.sin(t*1.3);SA.pose(POSE.droop);
  SA.face((id==='shini1'||id==='shini2')&&talking,u,id==='shini2'?lerp(0.55,1.1,eio((u-1.2)/0.4)):0.55,0.25);
  SA.head.rotation.x=id==='shini2'?lerp(0.1,-0.05,eio((u-1.2)/0.4)):0.1;
  const look=['voice1','ji3','shini1','otoko2','shini2','cite','outro'].includes(id)||(id==='hook'&&p>0.55);
  const turn=id==='voice1'?eio((u-0.2)/0.5):(look?1:0);
  MA.g.rotation.y=lerp(0.15,0.9,turn);
  const down=(id==='ji2'||id==='title'||(id==='hook'&&p<0.55));
  MA.pose(id==='otoko2'?mixPose(POSE.droop,[[-0.5,0.2,-1.4],[-0.5,0.2,-1.4]],eio(u/0.3)):POSE.droop);
  MA.head.rotation.x=down?0.35:0;MA.up.rotation.x=down?0.2:(id==='otoko2'?-0.08:0);
  MA.face(id==='otoko2'&&talking,u,look?1.45:0.6,look?-0.25:0.3)}
 return {};
}
return {SHOTS,update,BG:{room:new THREE.Color(0xcbbd9c),dark:new THREE.Color(0x0d1226)}};
}
