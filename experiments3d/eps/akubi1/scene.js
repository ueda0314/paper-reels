// 古典落語「あくび指南」前編: 高座に座った噺家が、話し手ごとに左右を向いて（上下を切って）演じる
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp}=K;

// ================= 高座（緋毛氈の台・座布団・金屏風・めくり）
const set=new THREE.Group();scene.add(set);
const feltM=mat(0xb3202a,{roughness:.95});
rbox(3.4,0.5,2.3,0.04,feltM,V(0,0.25,0),set);
const zabutonM=mat(0x6b2d7a,{roughness:.8});
rbox(1.05,0.14,1.0,0.07,zabutonM,V(0,0.57,0.05),set);
// 金屏風（6枚を山折り・谷折り）
const goldM=mat(0xd8ac4e,{roughness:.32,metalness:.65});const frameM=mat(0x2a1a10,{roughness:.6});
const PW=0.78;
for(let i=0;i<6;i++){const x=(i-2.5)*PW*0.97;const g=new THREE.Group();g.position.set(x,0,-1.55+(i%2?0.12:0));g.rotation.y=(i%2?-1:1)*0.26;set.add(g);
 rbox(PW,2.6,0.05,0.01,goldM,V(0,1.3,0),g);rbox(PW,0.06,0.07,0.01,frameM,V(0,2.6,0),g);rbox(PW,0.06,0.07,0.01,frameM,V(0,0.03,0),g)}
// めくり（演目を縦書きで）
const cv=document.createElement('canvas');cv.width=256;cv.height=640;const cx=cv.getContext('2d');
cx.fillStyle='#f6f1e4';cx.fillRect(0,0,256,640);cx.fillStyle='#111';cx.font='900 108px "JP", serif';cx.textAlign='center';cx.textBaseline='middle';
[...'あくび指南'].forEach((ch,i)=>cx.fillText(ch,128,78+i*122));
const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
const mk=new THREE.Group();mk.position.set(-1.35,0.5,0.85);mk.rotation.y=0.3;set.add(mk);
const woodM=mat(0x6b4423,{roughness:.7});
for(const x of [-0.3,0.3])limb(V(x,0,0),V(x,1.5,0),0.03,woodM,mk);
limb(V(-0.36,1.5,0),V(0.36,1.5,0),0.03,woodM,mk);
const paper=new THREE.Mesh(new THREE.PlaneGeometry(0.56,1.4),new THREE.MeshStandardMaterial({map:tex,roughness:.9}));paper.position.set(0,0.78,0.03);mk.add(paper);

// ================= 噺家（正座、カメラ(+z)を向く）
const R={};
const g=new THREE.Group();g.position.set(0,0.64,0.05);set.add(g);
const kimonoM=mat(0x1f2d4a,{roughness:.75}),haoriM=mat(0x2c2c34,{roughness:.7}),skin=mat(0xf1cfb0,{roughness:.6}),hairM=mat(0x1a1a1a,{roughness:.8}),whiteM=mat(0xf2f2ee,{roughness:.6});
// ひざ（正座）
rbox(1.0,0.3,0.86,0.14,kimonoM,V(0,0.15,0.16),g);
// 上半身（腰を軸に回す）
const up=new THREE.Group();up.position.set(0,0.28,0);g.add(up);R.up=up;
const prof=[[0.001,0],[0.4,0],[0.42,0.12],[0.37,0.32],[0.4,0.6],[0.43,0.78],[0.36,0.86],[0.14,0.92],[0.001,0.93]].map(([r,y])=>new THREE.Vector2(r,y));
const torso=mesh(new THREE.LatheGeometry(prof,40),haoriM,V(0,0,0),up);torso.scale.set(1,1,0.68);
// 着物のえり（V字）と羽織の紐
for(const s of [-1,1]){const e=rbox(0.07,0.42,0.03,0.015,whiteM,V(0.075*s,0.71,0.265),up);e.rotation.z=-0.4*s;e.rotation.x=-0.1}
for(const s of [-1,1])mesh(new THREE.SphereGeometry(0.035,12,8),whiteM,V(0.07*s,0.42,0.28),up);limb(V(-0.07,0.42,0.285),V(0.07,0.42,0.285),0.014,whiteM,up);
// 頭
const head=new THREE.Group();head.position.set(0,1.18,0.02);up.add(head);R.head=head;
mesh(new THREE.CylinderGeometry(0.1,0.12,0.18,16),skin,V(0,-0.2,0),head);
mesh(new THREE.SphereGeometry(0.3,40,28),skin,V(0,0,0),head);
const hair=mesh(new THREE.SphereGeometry(0.312,40,28,0,Math.PI*2,0,Math.PI*0.45),hairM,V(0,0.02,-0.02),head);hair.rotation.x=-0.35;
for(const s of [-1,1])mesh(new THREE.SphereGeometry(0.07,16,12),skin,V(0.29*s,-0.02,0),head).scale.set(.5,1,.8);
const eyeM=mat(0x111111,{roughness:.3});R.eyes=[];
for(const s of [-1,1]){const e=mesh(new THREE.SphereGeometry(0.032,16,12),eyeM,V(0.1*s,0.04,0.275),head);e.scale.set(1.1,1.2,.6);R.eyes.push(e)}
R.brows=[];for(const s of [-1,1]){const b=rbox(0.1,0.022,0.02,0.01,hairM,V(0.1*s,0.13,0.272),head);R.brows.push(b)}
const mouthM=mat(0x5a1e1e,{roughness:.5});
R.mouth=mesh(new THREE.SphereGeometry(0.06,20,14),mouthM,V(0,-0.12,0.262),head);R.mouth.scale.set(1.1,0.15,0.4);
const cheekM=mat(0xff9e9e,{transparent:true,opacity:.55});
for(const s of [-1,1])mesh(new THREE.SphereGeometry(0.045,16,12),cheekM,V(0.17*s,-0.05,0.25),head).scale.set(1,.6,.4);
// 腕（肩→ひじ→手）。i=0 は画面左（本人の右手、扇子を持つ）
R.arms=[];
for(const s of [-1,1]){const a=new THREE.Group();a.position.set(0.38*s,0.82,0);up.add(a);
 limb(V(0,0,0),V(0,-0.4,0),0.12,haoriM,a);
 const fore=new THREE.Group();fore.position.set(0,-0.4,0);a.add(fore);
 limb(V(0,0,0),V(0,-0.34,0),0.1,haoriM,fore);
 const hand=new THREE.Group();hand.position.set(0,-0.42,0);fore.add(hand);
 rbox(0.11,0.15,0.12,0.04,skin,V(0,0,0),hand);
 R.arms.push({a,fore,hand,s})}
// 扇子（閉じたもの）
const fan=rbox(0.05,0.4,0.035,0.012,mat(0xe9dcc0,{roughness:.6}),V(0,-0.1,0.05),R.arms[0].hand);fan.rotation.x=1.2;R.fan=fan;

// ================= 思い浮かべる場面: 夏の隅田川の小舟
const dream=new THREE.Group();dream.position.set(-0.8,2.55,0.3);set.add(dream);
const water=mesh(new THREE.CircleGeometry(0.85,48),mat(0x4f9fd8,{roughness:.25,metalness:.1,transparent:true,opacity:.92}),V(0,0,0),dream);water.rotation.x=-Math.PI/2;water.castShadow=false;
const boat=new THREE.Group();dream.add(boat);const boatM=mat(0x8a5a2b,{roughness:.7});
rbox(0.9,0.12,0.32,0.05,boatM,V(0,0.06,0),boat);
for(const s of [-1,1])rbox(0.9,0.12,0.04,0.02,boatM,V(0,0.14,0.15*s),boat);
const roofM=mat(0xc23b2b,{roughness:.7});
for(const x of [-0.2,0.2])limb(V(x,0.12,0),V(x,0.42,0),0.015,boatM,boat);
rbox(0.56,0.04,0.38,0.02,roofM,V(0,0.44,0),boat);
const tiny=new THREE.Group();tiny.position.set(0.3,0.12,0);boat.add(tiny);
mesh(new THREE.CapsuleGeometry(0.05,0.1,6,12),haoriM,V(0,0.1,0),tiny);mesh(new THREE.SphereGeometry(0.05,16,12),skin,V(0,0.24,0),tiny);
limb(V(-0.02,0.15,0),V(0.18,-0.05,0.1),0.008,woodM,tiny);// 竿
dream.scale.setScalar(0.001);dream.rotation.y=0.5;

// ================= 動き
const POSE={// 各腕 [肩の前後(-で前), 肩の開き(+で外), ひじ(-で曲げる)]
 rest:[[-0.35,0.05,-1.15],[-0.35,0.05,-1.15]],
 beckon:[[-1.1,0.25,-1.3],[-0.35,0.05,-1.15]],
 point:[[-1.35,0.35,-0.25],[-0.35,0.05,-1.15]],
 cross:[[-0.55,-0.35,-1.75],[-0.55,-0.35,-1.75]],
 explain:[[-0.75,0.15,-1.45],[-0.35,0.05,-1.15]],
 upstream:[[-0.7,1.05,-0.35],[-0.35,0.05,-1.15]],
 lazy:[[-0.5,0.1,-1.9],[-0.35,0.05,-1.15]],
 stretch:[[-0.2,2.55,-0.35],[-0.2,2.55,-0.35]],
};
const TURN={ji:0,hachi:0.42,kuma:-0.42,shisho:-0.34};
const GEST={hook:'rest',title:'rest',hachi1:'beckon',kuma1:'cross',hachi2:'point',ji1:'rest',shisho1:'explain',shisho2:'upstream',yawn:'lazy',ji2:'rest',cite:'rest',outro:'rest'};
// 前の場面の姿勢から移る（フレームを順不同で描くので、状態を持たずに決める）
const ORDER=['hook','title','hachi1','kuma1','hachi2','ji1','shisho1','shisho2','yawn','ji2','cite','outro'];
const WHO={hachi1:'hachi',kuma1:'kuma',hachi2:'hachi',shisho1:'shisho',shisho2:'shisho',yawn:'shisho'};
const mixPose=(A,B,k)=>A.map((a,i)=>a.map((v,j)=>lerp(v,B[i][j],k)));
function applyPose(P){P.forEach((p,i)=>{const A=R.arms[i];A.a.rotation.set(p[0],0,p[1]*A.s);A.fore.rotation.set(p[2],0,0)})}

const SHOTS={ // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(0,1.9,9.2),V(0,1.45,0),V(0,1.85,7.4),V(0,1.5,0),'yose',32],
 title:[V(-0.5,1.7,8.4),V(-0.55,1.4,0),V(-0.7,1.6,7.8),V(-0.65,1.35,0),'yose',32],
 hachi1:[V(0.6,1.9,6.4),V(0.1,1.55,0),V(0.45,1.85,6.0),V(0.05,1.6,0),'yose',32],
 kuma1:[V(-0.6,1.9,6.4),V(-0.1,1.55,0),V(-0.45,1.85,6.0),V(-0.05,1.6,0),'yose',32],
 hachi2:[V(0.5,1.85,6.0),V(0.05,1.6,0),V(0.35,1.8,5.6),V(0,1.62,0),'yose',32],
 ji1:[V(0,2.1,8.6),V(0,1.5,0),V(0,2.0,8.0),V(0,1.5,0),'yose',32],
 shisho1:[V(-0.5,1.85,6.2),V(-0.05,1.6,0),V(-0.35,1.8,5.8),V(0,1.62,0),'yose',32],
 shisho2:[V(-0.2,2.0,7.6),V(-0.25,1.85,0),V(-0.15,2.0,7.2),V(-0.2,1.85,0),'yose',32],
 yawn:[V(-0.1,2.05,7.0),V(-0.1,1.95,0),V(-0.05,2.0,6.3),V(-0.05,1.95,0),'yose',32],
 ji2:[V(0,1.9,7.0),V(0,1.55,0),V(0,1.95,7.8),V(0,1.5,0),'yose',32],
 cite:[V(0,1.95,8.0),V(0,1.5,0),V(0,2.0,8.6),V(0,1.5,0),'yose',32],
 outro:[V(0,1.95,8.6),V(0,1.5,0),V(0,1.9,8.2),V(0,1.5,0),'yose',32],
};

function update(id,u,t,s){
 // 寄席らしい暖かい照明
 K.hemi.intensity=0.55;K.hemi.color.setHex(0xfff0dc);K.sun.intensity=2.4;K.sun.color.setHex(0xffe6c4);K.rim.intensity=3;K.rim.color.setHex(0xffc27a);
 const pid=ORDER[Math.max(0,ORDER.indexOf(id)-1)];
 const who=WHO[id]||'ji';const k=eio(u/0.35);
 const tgtPose=POSE[GEST[id]||'rest'];
 const cur={turn:lerp(TURN[WHO[pid]||'ji'],TURN[who],k),pose:mixPose(POSE[GEST[pid]||'rest'],tgtPose,eio(u/0.45))};
 let P=cur.pose.map(a=>a.slice());
 const talking=u<s.dur;
 // 手招き・指さしの小さな動き
 if(id==='hachi1'&&talking){P[0][2]+=0.35*Math.sin(u*9)*clamp((u-0.4)/0.2)}
 if(id==='shisho2'){P[0][1]+=0.08*Math.sin(u*2.2)}
 up.rotation.y=cur.turn;
 head.rotation.set(0,cur.turn*0.35,0);
 up.rotation.x=who==='shisho'?-0.03:(who==='hachi'?0.06:0);
 up.rotation.z=0;
 let mouth=talking?0.25+0.75*Math.abs(Math.sin(u*13+Math.sin(u*5))):0.12;
 let eye=(Math.sin(t*0.9)>0.985)?0.15:1;// まばたき
 let brow=0;
 if(who==='kuma'){brow=-0.18;head.rotation.z=0.06*Math.sin(u*1.2)}
 if(id==='yawn'){
  const y0=s.dur-1.7,yk=eio((u-y0)/0.7),yo=eio((u-(s.dur+0.15))/0.5);
  const lz=eio(u/1.2);eye=lerp(1,0.45,lz);head.rotation.z=0.12*lz;up.rotation.x=0.05*lz;
  const amt=yk*(1-yo);
  P=mixPose(P,POSE.stretch,amt);
  head.rotation.x=-0.32*amt;up.rotation.x+= -0.12*amt;
  if(u>y0){mouth=lerp(mouth,1.6,amt);eye=lerp(eye,0.08,amt)}
  if(u>s.dur+0.15)mouth=0.12;
 }
 if(id==='ji2'){head.rotation.y+=0.15*Math.sin(u*1.5)}
 applyPose(P);
 R.mouth.scale.set(1.1,0.15+0.55*mouth,0.4);
 R.eyes.forEach(e=>e.scale.y=1.2*eye);
 R.brows.forEach((b,i)=>{b.rotation.z=brow*(i?1:-1);b.position.y=0.13+(who==='shisho'?0.01:0)});
 // 小舟（師匠が思い浮かべる場面）
 const dreamOn=id==='shisho2'?back((u-1.2)/0.5):(id==='yawn'?1:(id==='ji2'?1-eout(u/0.4):0));
 dream.scale.setScalar(Math.max(0.001,0.75*dreamOn));
 boat.position.y=0.03*Math.sin(t*1.6);boat.rotation.z=0.04*Math.sin(t*1.3);boat.position.x=0.1*Math.sin(t*0.4);
 return {};
}
return {SHOTS,update,BG:{yose:new THREE.Color(0x2a1714)}};
}
