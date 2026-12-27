// 古典落語「あくび指南」後編: あくび教室と、八っつぁんが思い浮かべる隅田川の船。最後は待たされた熊さんのあくびでオチ
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp}=K;

// ---------- 文字のテクスチャ（看板・掛け軸）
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
 beckon:[[-1.2,0.3,-1.2],[-0.08,0.1,-0.25]],
 pointR:[[-0.08,0.1,-0.25],[-1.4,0.5,-0.2]],
 cross:[[-0.55,-0.35,-1.75],[-0.55,-0.35,-1.75]],
 open:[[-0.9,0.5,-0.9],[-0.9,0.5,-0.9]],
 explain:[[-0.35,0.05,-1.15],[-0.8,0.15,-1.4]],
 lazy:[[-0.5,0.1,-2.0],[-0.35,0.05,-1.15]],
 stretch:[[-0.2,2.55,-0.35],[-0.2,2.55,-0.35]],
 eager:[[-0.75,0.1,-0.9],[-0.75,0.1,-0.9]],
 pole:[[-0.9,0.2,-0.9],[-0.6,0.1,-1.2]],
};
const mixPose=(A,B,k)=>A.map((a,i)=>a.map((v,j)=>lerp(v,B[i][j],k)));

// ---------- 登場人物（着物、カメラ(+z)を向く。standing=立ち / それ以外は正座）
function makeChar(o){
 const R={};const g=new THREE.Group();(o.parent||scene).add(g);R.g=g;
 const kim=mat(o.kimono,{roughness:.75}),obi=mat(o.obi??0x2b2b2b,{roughness:.6}),skin=mat(0xf1cfb0,{roughness:.6}),hairM=mat(o.hair??0x1a1a1a,{roughness:.8}),whiteM=mat(0xf2f2ee,{roughness:.6});
 let hip;
 if(o.standing){
  mesh(new THREE.CylinderGeometry(0.3,0.36,0.9,32),kim,V(0,0.47,0),g);
  for(const s of [-1,1])rbox(0.13,0.07,0.24,0.03,mat(0x6b4a2a),V(0.12*s,0.035,0.06),g);// 草履
  hip=0.9;
 }else{rbox(0.95,0.3,0.84,0.14,kim,V(0,0.15,0.16),g);hip=0.28}
 const up=new THREE.Group();up.position.set(0,hip,0);g.add(up);R.up=up;
 const prof=[[0.001,0],[0.33,0],[0.34,0.1],[0.32,0.3],[0.36,0.58],[0.39,0.74],[0.32,0.82],[0.13,0.88],[0.001,0.89]].map(([r,y])=>new THREE.Vector2(r,y));
 mesh(new THREE.LatheGeometry(prof,36),kim,V(0,0,0),up).scale.set(1,1,0.7);
 const ob=mesh(new THREE.CylinderGeometry(0.345,0.345,0.14,32),obi,V(0,0.12,0),up);ob.scale.set(1,1,0.72);
 for(const s of [-1,1]){const e=rbox(0.065,0.36,0.03,0.015,whiteM,V(0.065*s,0.66,0.245),up);e.rotation.z=-0.42*s;e.rotation.x=-0.1}
 const head=new THREE.Group();head.position.set(0,1.12,0.02);up.add(head);R.head=head;
 mesh(new THREE.CylinderGeometry(0.09,0.11,0.16,16),skin,V(0,-0.2,0),head);
 mesh(new THREE.SphereGeometry(0.29,36,26),skin,V(0,0,0),head);
 const hair=mesh(new THREE.SphereGeometry(0.302,36,26,0,Math.PI*2,0,Math.PI*0.42),hairM,V(0,0.02,-0.03),head);hair.rotation.x=-0.45;
 const mg=rbox(0.07,0.06,0.26,0.03,hairM,V(0,0.3,-0.02),head);mg.rotation.x=0.15;// ちょんまげ
 for(const s of [-1,1])mesh(new THREE.SphereGeometry(0.065,16,12),skin,V(0.28*s,-0.02,0),head).scale.set(.5,1,.8);
 const eyeM=mat(0x111111,{roughness:.3});R.eyes=[];
 for(const s of [-1,1]){const e=mesh(new THREE.SphereGeometry(0.03,16,12),eyeM,V(0.1*s,0.03,0.265),head);e.scale.set(1.1,1.2,.6);R.eyes.push(e)}
 R.brows=[];for(const s of [-1,1]){const b=rbox(0.1,0.022+(o.thick?0.015:0),0.02,0.01,hairM,V(0.1*s,0.12,0.262),head);R.brows.push(b)}
 if(o.beard){const bd=mesh(new THREE.SphereGeometry(0.12,20,14),hairM,V(0,-0.21,0.17),head);bd.scale.set(1.1,0.9,0.6)}
 R.mouth=mesh(new THREE.SphereGeometry(0.055,20,14),mat(0x5a1e1e,{roughness:.5}),V(0,-0.12,0.252),head);R.mouth.scale.set(1.1,0.15,0.4);
 const cheekM=mat(0xff9e9e,{transparent:true,opacity:.5});
 for(const s of [-1,1])mesh(new THREE.SphereGeometry(0.042,16,12),cheekM,V(0.16*s,-0.05,0.24),head).scale.set(1,.6,.4);
 if(o.hachimaki){const hm=mesh(new THREE.TorusGeometry(0.29,0.035,8,32),mat(0xe8e8e8),V(0,0.1,0),head);hm.rotation.x=Math.PI/2}
 R.arms=[];
 for(const s of [-1,1]){const a=new THREE.Group();a.position.set(0.34*s,0.76,0);up.add(a);
  limb(V(0,0,0),V(0,-0.36,0),0.11,kim,a);
  const fore=new THREE.Group();fore.position.set(0,-0.36,0);a.add(fore);
  limb(V(0,0,0),V(0,-0.3,0),0.095,kim,fore);
  const hand=new THREE.Group();hand.position.set(0,-0.38,0);fore.add(hand);
  rbox(0.1,0.14,0.11,0.04,skin,V(0,0,0),hand);
  R.arms.push({a,fore,hand,s})}
 R.pose=P=>P.forEach((p,i)=>{const A=R.arms[i];A.a.rotation.set(p[0],0,p[1]*A.s);A.fore.rotation.set(p[2],0,0)});
 R.face=(talk,u,eye=1,brow=0)=>{R.mouth.scale.set(1.1,0.15+0.55*(talk?0.25+0.75*Math.abs(Math.sin(u*13+Math.sin(u*5))):0.1),0.4);
  R.eyes.forEach(e=>e.scale.y=1.2*eye);R.brows.forEach((b,i)=>b.rotation.z=brow*(i?1:-1))};
 if(o.pos)g.position.copy(o.pos);if(o.rotY!=null)g.rotation.y=o.rotY;if(o.scale)g.scale.setScalar(o.scale);
 R.pose(o.standing?POSE.down:POSE.lap);R.face(false,0);
 return R;
}
const woodM=mat(0x7b5534,{roughness:.8}),darkWood=mat(0x4a3220,{roughness:.8}),roofM=mat(0x3a3a42,{roughness:.6}),shojiM=mat(0xf3efe2,{roughness:.9});

// ================= A. 町の路地（x=0）
const A=new THREE.Group();scene.add(A);
const road=mesh(new THREE.PlaneGeometry(14,4),mat(0xcbb28a,{roughness:.95}),V(0,0.004,0.2),A);road.rotation.x=-Math.PI/2;road.castShadow=false;
for(let i=0;i<4;i++){const x=(i-1.5)*2.3;const h=new THREE.Group();h.position.set(x,0,-1.9);A.add(h);
 rbox(2.25,2.3,0.9,0.02,woodM,V(0,1.15,0),h);
 const r=rbox(2.5,0.12,1.4,0.02,roofM,V(0,2.42,0.2),h);r.rotation.x=0.25;
 rbox(0.9,1.5,0.05,0.01,shojiM,V(-0.35,0.95,0.46),h);// 障子戸
 for(let k=1;k<4;k++)rbox(0.9,0.025,0.06,0.005,darkWood,V(-0.35,0.2+0.37*k,0.48),h);
 rbox(0.025,1.5,0.06,0.005,darkWood,V(-0.35,0.95,0.48),h);
 rbox(0.6,0.5,0.05,0.01,shojiM,V(0.6,1.45,0.46),h);
}
// 角の家の看板「あくび指南所」と提灯
const sign=new THREE.Group();sign.position.set(2.95,1.25,-1.32);A.add(sign);
rbox(0.5,1.5,0.06,0.01,darkWood,V(0,0,0),sign);
plane(0.4,1.38,textTex('あくび指南所',{bg:'#efe4c8',size:96}),V(0,0,0.035),sign);
const lantern=mesh(new THREE.SphereGeometry(0.2,24,16),mat(0xd9362b,{roughness:.5,emissive:0x551008}),V(2.5,1.95,-1.25),A);lantern.scale.set(1,1.3,1);
const HA=makeChar({parent:A,kimono:0x2f6fa8,standing:true,pos:V(1.3,0,0.3),rotY:0.75});// 八五郎
const KA=makeChar({parent:A,kimono:0x8a5a33,standing:true,thick:true,pos:V(2.4,0,0.15),rotY:-0.8,scale:1.08});// 熊五郎

// ================= B. あくび教室（x=40）
const B=new THREE.Group();B.position.set(40,0,0);scene.add(B);
const tcv=document.createElement('canvas');tcv.width=512;tcv.height=512;const tx=tcv.getContext('2d');tx.fillStyle='#d8cf98';tx.fillRect(0,0,512,512);
for(let i=0;i<60;i++){tx.strokeStyle='rgba(120,110,60,.18)';tx.lineWidth=1;tx.beginPath();tx.moveTo(0,i*8.5);tx.lineTo(512,i*8.5);tx.stroke()}
tx.strokeStyle='#5a5030';tx.lineWidth=6;tx.strokeRect(0,0,256,512);tx.strokeRect(256,0,256,256);tx.strokeRect(256,256,256,256);
const ttex=new THREE.CanvasTexture(tcv);ttex.colorSpace=THREE.SRGBColorSpace;ttex.wrapS=ttex.wrapT=THREE.RepeatWrapping;ttex.repeat.set(3,3);
const tatami=new THREE.Mesh(new THREE.PlaneGeometry(7,6),new THREE.MeshStandardMaterial({map:ttex,roughness:.9}));tatami.rotation.x=-Math.PI/2;tatami.position.set(0,0.006,0);tatami.receiveShadow=true;B.add(tatami);
rbox(7,2.8,0.1,0.01,mat(0xe9dfc8,{roughness:.9}),V(0,1.4,-2.2),B);
for(let i=0;i<4;i++){const x=0.6+i*0.75;rbox(0.72,2.0,0.04,0.005,shojiM,V(x,1.05,-2.12),B);for(let k=1;k<5;k++)rbox(0.72,0.02,0.05,0.004,darkWood,V(x,0.05+0.4*k,-2.1),B);rbox(0.02,2.0,0.05,0.004,darkWood,V(x,1.05,-2.1),B)}
rbox(2.0,0.12,0.7,0.02,darkWood,V(-1.5,0.06,-1.85),B);// 床の間
plane(0.55,1.5,textTex('欠伸',{bg:'#f3ecd8',size:150}),V(-1.5,1.35,-2.13),B);
rbox(0.62,0.05,0.05,0.02,darkWood,V(-1.5,2.12,-2.12),B);
mesh(new THREE.CylinderGeometry(0.08,0.12,0.3,20),mat(0x3b5d7a,{roughness:.3}),V(-1.1,0.27,-1.8),B);
const TB=makeChar({parent:B,kimono:0x4b3b5a,obi:0xa08a5a,hair:0x9a9a9a,beard:true,pos:V(-0.95,0,-0.35),rotY:0.85});// 先生
const HB=makeChar({parent:B,kimono:0x2f6fa8,pos:V(0.55,0,0.25),rotY:-1.0});
const KB=makeChar({parent:B,kimono:0x8a5a33,thick:true,pos:V(1.35,0,-0.4),rotY:-1.05,scale:1.08});

// ================= C. 夏の隅田川（x=-40）
const C=new THREE.Group();C.position.set(-40,0,0);scene.add(C);
const wg=new THREE.PlaneGeometry(30,24,60,48);wg.rotateX(-Math.PI/2);
const water=new THREE.Mesh(wg,mat(0x3f86c2,{roughness:.18,metalness:.15}));water.position.y=0.02;water.receiveShadow=true;C.add(water);
const wbase=wg.attributes.position.array.slice();
rbox(30,0.5,2,0.05,mat(0x6f9a4c,{roughness:.9}),V(0,0.25,-9),C);// 向こう岸
for(let i=0;i<9;i++){const x=-12+i*3+(i%2)*0.6;const t=new THREE.Group();t.position.set(x,0.5,-8.6);C.add(t);
 limb(V(0,0,0),V(0,1.4,0),0.07,darkWood,t);const f=mesh(new THREE.SphereGeometry(0.75,20,14),mat(0x5f9a3c,{roughness:.8}),V(0,1.7,0),t);f.scale.set(1,1.25,1)}
mesh(new THREE.TorusGeometry(3.2,0.16,10,48,Math.PI),mat(0x9a6a3a,{roughness:.7}),V(5,0,-6.5),C);// 橋
for(let i=0;i<8;i++){const a=Math.PI*(0.1+0.8*i/7);limb(V(5+Math.cos(a)*3.2,Math.sin(a)*3.2,-6.5),V(5+Math.cos(a)*3.2,0,-6.5),0.06,darkWood,C)}
// 屋形船
const boat=new THREE.Group();C.add(boat);
const hullM=mat(0x8a5a2b,{roughness:.7});
rbox(3.4,0.35,1.3,0.12,hullM,V(0,0.12,0),boat);
for(const s of [-1,1])rbox(3.4,0.14,0.08,0.03,darkWood,V(0,0.33,0.62*s),boat);
const bow=rbox(0.6,0.3,0.9,0.12,hullM,V(-1.9,0.22,0),boat);bow.rotation.z=-0.35;
for(const x of [-0.9,0.9])for(const z of [-0.5,0.5])limb(V(x,0.3,z),V(x,1.95,z),0.035,darkWood,boat);
rbox(2.2,0.08,1.4,0.03,mat(0x2f2f36,{roughness:.6}),V(0,2.0,0),boat);
for(const x of [-0.6,0,0.6]){const l=mesh(new THREE.SphereGeometry(0.11,16,12),mat(0xe0402f,{emissive:0x551008}),V(x,1.8,-0.62),boat);l.scale.set(1,1.3,1)}
const HC=makeChar({parent:boat,kimono:0x2f6fa8,pos:V(0.05,0.3,0.05),rotY:0.25,scale:0.95});// 船の上の八っつぁん（想像）
const SD=makeChar({parent:boat,kimono:0xd9d2bf,standing:true,hachimaki:true,pos:V(1.45,0.3,-0.1),rotY:-0.6,scale:0.95});// 船頭
SD.pose(POSE.pole);
const pole=limb(V(0,-1.2,0),V(0,2.0,0),0.025,mat(0xb8915a),SD.arms[0].hand);
mesh(new THREE.SphereGeometry(0.7,24,16),new THREE.MeshBasicMaterial({color:0xfff0b0}),V(-6,7,-14),C);

// ================= 場面ごとの動き
const SHOTS={ // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(40.3,2.2,10.2),V(40.05,0.9,-0.4),V(40.2,2.0,9.4),V(40.05,0.9,-0.3),'room',32],
 title:[V(38.2,1.45,1.6),V(38.45,1.35,-2.1),V(38.25,1.4,1.1),V(38.45,1.35,-2.1),'room',32],
 shisho3:[V(39.6,1.5,4.6),V(39.3,1.1,-0.4),V(39.5,1.45,4.1),V(39.2,1.15,-0.4),'room',32],
 hachi3:[V(-36,3.4,9.0),V(-40,0.8,-1),V(-37.2,2.4,7.4),V(-40,0.9,-0.5),'sky',32],
 shisho4:[V(39.3,1.45,4.0),V(39.15,1.15,-0.4),V(39.2,1.4,3.6),V(39.1,1.2,-0.4),'room',32],
 hachi4:[V(-39.5,1.55,5.0),V(-39.95,1.2,0),V(-39.7,1.5,4.3),V(-39.95,1.25,0),'sky',32],
 ji3:[V(41.6,1.7,6.0),V(41.1,1.0,-0.3),V(41.5,1.6,5.0),V(41.2,1.05,-0.4),'room',32],
 kuma2:[V(41.3,1.55,4.0),V(41.35,1.2,-0.4),V(41.3,1.5,3.3),V(41.35,1.25,-0.4),'room',32],
 ochi:[V(40.6,2.0,8.6),V(40.2,0.95,-0.4),V(40.5,1.9,7.6),V(40.2,0.95,-0.4),'room',32],
 cite:[V(40.5,1.9,7.6),V(40.2,0.95,-0.4),V(40.5,2.0,8.4),V(40.2,0.95,-0.4),'room',32],
 outro:[V(40.5,2.0,8.4),V(40.2,0.95,-0.4),V(40.5,1.9,7.8),V(40.2,0.95,-0.4),'room',32],
};
// フレームは順不同で描くので、前の場面の姿勢を状態として持たずに ORDER から決める
const ORDER=['hook','title','shisho3','hachi3','shisho4','hachi4','ji3','kuma2','ochi','cite','outro'];
function gp(id,map,def){const i=ORDER.indexOf(id),pid=ORDER[Math.max(0,i-1)];return [map[pid]||def,map[id]||def]}
const after=id=>ORDER.indexOf(id);
// あくび: 場面の終わり（ふわぁ〜あ）で両腕を伸ばし、口を大きく開ける
function yawnAmt(u,s){const y0=s.dur-1.7;return {y0,amt:eio((u-y0)/0.7)*(1-eio((u-(s.dur+0.15))/0.5))}}

function update(id,u,t,s){
 const talking=u<s.dur;const blink=Math.sin(t*0.9+0.4)>0.985?0.15:1;
 // ---- 教室
 {const TP={shisho3:'explain',shisho4:'open',ochi:'pointR',cite:'pointR',outro:'pointR'};const [a,b]=gp(id,TP,'lap');
  TB.pose(mixPose(POSE[a],POSE[b],eio(u/0.45)));
  const tTalk=(id==='shisho3'||id==='shisho4'||id==='ochi')&&talking;
  TB.face(tTalk,u,id==='ochi'?1.25:blink,id==='shisho4'?-0.15:(id==='ochi'?0.15:0));
  TB.head.rotation.set(0,id==='ochi'||id==='cite'||id==='outro'?0.35:0,id==='shisho4'?0.08*Math.sin(u*2):0);
  // 八っつぁん: 教室では元気に身を乗り出す。オチでは熊さんのほうを見て驚く
  const [c,d]=gp(id,{shisho3:'eager',hachi3:'eager',shisho4:'eager',hachi4:'eager'},'lap');HB.pose(mixPose(POSE[c],POSE[d],eio(u/0.45)));
  HB.up.rotation.x=['shisho3','shisho4'].includes(id)?0.15:0;
  HB.head.rotation.y=(id==='kuma2'||id==='ochi'||id==='cite'||id==='outro')?-0.7*eio(u/0.4)-(id==='kuma2'?0:0)*1:0;
  if(id==='cite'||id==='outro')HB.head.rotation.y=-0.7;
  HB.face(false,u,id==='ochi'?1.35:blink,id==='ochi'?0.2:0);
  // 熊さん: だんだん退屈 → あくび
  let kp=POSE.lap,keye=blink,khx=0,khy=0,kmouth=null,ktalk=false;
  if(after(id)>=after('shisho4')&&after(id)<after('kuma2')){keye=0.5;khx=0.12}
  if(id==='ji3'){keye=lerp(0.5,0.3,eio(u/2));khx=0.12+0.1*Math.abs(Math.sin(u*0.9));khy=0}
  if(id==='kuma2'){const {y0,amt}=yawnAmt(u,s);ktalk=talking&&u<y0;khy=0.55*eio(u/0.5);
   kp=mixPose(POSE.lap,POSE.cross,eio(u/0.5)*(1-amt));kp=mixPose(kp,POSE.stretch,amt);khx=-0.32*amt;keye=lerp(0.6,0.08,amt);if(u>y0)kmouth=lerp(0.1,1.6,amt)}
  if(id==='ochi'||id==='cite'||id==='outro'){keye=1;khy=0.3}
  KB.pose(kp);KB.face(ktalk,u,keye,-0.2);KB.head.rotation.set(khx,khy,0);if(kmouth!=null)KB.mouth.scale.set(1.1,0.15+0.55*kmouth,0.4);}
 // ---- 隅田川（八っつぁんの挑戦）
 if(id==='hachi3'||id==='hachi4'){const pos=wg.attributes.position.array;
  for(let i=0;i<pos.length;i+=3){const x=wbase[i],z=wbase[i+2];pos[i+1]=0.05*Math.sin(x*1.3+t*1.6)+0.04*Math.sin(z*1.7-t*1.2)}
  wg.attributes.position.needsUpdate=true;wg.computeVertexNormals()}
 boat.position.set(0.12*Math.sin(t*0.15),0.04*Math.sin(t*1.5),0);boat.rotation.z=0.025*Math.sin(t*1.2);boat.rotation.x=0.02*Math.sin(t*0.9);
 SD.up.rotation.x=0.1*Math.sin(t*1.1);
 {let P=POSE.lazy,eye=1,hx=0,hy=0,hz=0;
  if(id==='hachi3'){// 元気すぎる: 両手を上げて弾む
   P=mixPose(POSE.open,[[-1.6,0.9,-0.4],[-1.6,0.9,-0.4]],0.5+0.5*Math.sin(u*7));eye=1.3;hy=0.4;HC.g.position.y=0.3+0.05*Math.abs(Math.sin(u*7))}
  else HC.g.position.y=0.3;
  if(id==='hachi4'){// 退屈そうにしようとして、途中で忘れる
   const lost=eio((u-(s.dur-1.6))/0.5);P=mixPose(POSE.lazy,[[-1.5,-0.2,-2.2],[-0.35,0.05,-1.15]],lost);// 頭をかく
   eye=lerp(0.6,1.2,lost);hz=lerp(0.15,-0.2,lost)}
  HC.pose(P);HC.head.rotation.set(hx,hy,hz);HC.face((id==='hachi3'||id==='hachi4')&&talking,u,eye,id==='hachi4'?0.12:0);}
 return {};
}
return {SHOTS,update,BG:{street:new THREE.Color(0xe8dcc4),room:new THREE.Color(0xe9dfc8),sky:new THREE.Color(0xbfe0f5)}};
}
