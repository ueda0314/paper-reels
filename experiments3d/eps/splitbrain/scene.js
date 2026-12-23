// 分裂脳の作話（Gazzaniga 2000; Gazzaniga & LeDoux 1978）
// 左右の約束: 人物は -x を向く。本人の左 = +z、右 = -z。後ろ（+x 側）から見ると画面の左右と本人の左右が一致する。
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,mergeVertices,person}=K;
const LC=0xf4845f,RC=0x4d8fe0; // 左脳・右脳（色だけに頼らず、必ずラベルも出す）

// ================= 絵カード（canvas）
const DRAW={
 foot(g){g.strokeStyle='#e08a00';g.lineCap='round';g.lineJoin='round';g.lineWidth=30;
  g.beginPath();g.moveTo(200,50);g.lineTo(200,215);g.stroke();
  g.lineWidth=24;for(const [x,y] of [[85,320],[200,350],[315,320]]){g.beginPath();g.moveTo(200,215);g.lineTo(x,y);g.stroke()}
  g.beginPath();g.moveTo(200,215);g.lineTo(252,168);g.stroke();
  g.strokeStyle='#5b3a00';g.lineWidth=12;for(const [x,y,a,b] of [[85,320,-16,24],[200,350,0,28],[315,320,16,24]]){g.beginPath();g.moveTo(x,y);g.lineTo(x+a,y+b);g.stroke()}
  g.lineWidth=6;for(const y of [90,125,160]){g.beginPath();g.moveTo(187,y);g.lineTo(213,y);g.stroke()}},
 snow(g){g.fillStyle='#8fc1ea';g.fillRect(0,0,400,400);g.fillStyle='#fff';g.beginPath();g.moveTo(0,285);g.quadraticCurveTo(200,235,400,290);g.lineTo(400,400);g.lineTo(0,400);g.fill();
  g.fillStyle='#a8623a';g.fillRect(45,175,150,120);g.fillStyle='#5b3a22';g.fillRect(100,225,40,70);
  g.fillStyle='#fff';g.strokeStyle='#7d8ba0';g.lineWidth=5;g.beginPath();g.moveTo(20,185);g.lineTo(120,85);g.lineTo(220,185);g.quadraticCurveTo(120,160,20,185);g.fill();g.stroke();
  for(const [y,r] of [[290,52],[215,36]]){g.beginPath();g.arc(300,y,r,0,7);g.fill();g.stroke()}
  g.fillStyle='#222';for(const [x,y] of [[288,208],[312,208],[300,275],[300,300]]){g.beginPath();g.arc(x,y,5,0,7);g.fill()}
  g.fillStyle='#f07f13';g.beginPath();g.moveTo(300,216);g.lineTo(326,223);g.lineTo(300,227);g.fill();
  g.fillStyle='#fff';for(const [x,y] of [[40,50],[95,120],[160,40],[235,95],[290,40],[350,110],[370,45],[255,150],[30,140]]){g.beginPath();g.arc(x,y,9,0,7);g.fill()}},
 chicken(g){g.strokeStyle='#e08a00';g.lineWidth=12;g.lineCap='round';for(const x of [185,225]){g.beginPath();g.moveTo(x,290);g.lineTo(x,355);g.moveTo(x-22,358);g.lineTo(x+16,358);g.stroke()}
  g.fillStyle='#fff';g.strokeStyle='#444';g.lineWidth=8;g.beginPath();g.moveTo(130,110);g.quadraticCurveTo(150,190,220,185);g.quadraticCurveTo(290,180,335,110);g.quadraticCurveTo(375,300,220,305);g.quadraticCurveTo(80,300,90,130);g.closePath();g.fill();g.stroke();
  g.beginPath();g.arc(118,112,42,0,7);g.fill();g.stroke();g.fillRect(105,125,60,50);
  g.fillStyle='#d62828';for(const [x,y] of [[95,66],[120,56],[145,68]]){g.beginPath();g.arc(x,y,16,0,7);g.fill()}g.beginPath();g.ellipse(88,158,11,20,0,0,7);g.fill();
  g.fillStyle='#f6a400';g.beginPath();g.moveTo(80,103);g.lineTo(38,120);g.lineTo(80,132);g.fill();
  g.fillStyle='#222';g.beginPath();g.arc(108,106,8,0,7);g.fill();g.beginPath();g.moveTo(190,215);g.quadraticCurveTo(235,275,290,205);g.stroke()},
 shovel(g){g.save();g.translate(200,200);g.rotate(0.5);g.strokeStyle='#a8623a';g.lineWidth=22;g.lineCap='round';g.beginPath();g.moveTo(0,-125);g.lineTo(0,50);g.stroke();
  g.strokeStyle='#333';g.lineWidth=18;g.strokeRect(-34,-172,68,48);
  g.fillStyle='#c1121f';g.strokeStyle='#5c0a10';g.lineWidth=8;g.beginPath();g.moveTo(-75,35);g.lineTo(75,35);g.lineTo(82,165);g.quadraticCurveTo(0,190,-82,165);g.closePath();g.fill();g.stroke();
  g.lineWidth=6;for(const x of [-38,0,38]){g.beginPath();g.moveTo(x,60);g.lineTo(x,150);g.stroke()}g.restore()},
 apple(g){g.fillStyle='#d62828';for(const x of [160,240]){g.beginPath();g.ellipse(x,225,85,105,0,0,7);g.fill()}g.strokeStyle='#5b3a22';g.lineWidth=14;g.beginPath();g.moveTo(200,140);g.quadraticCurveTo(200,95,225,70);g.stroke();g.fillStyle='#4c9f38';g.beginPath();g.ellipse(262,95,40,18,-.4,0,7);g.fill()},
 cup(g){g.strokeStyle='#2a6f97';g.lineWidth=24;g.beginPath();g.arc(285,215,50,-1.4,1.4);g.stroke();g.fillStyle='#3a93c4';g.fillRect(95,125,190,190);g.fillStyle='#fff';g.fillRect(95,175,190,22)},
 key(g){g.strokeStyle='#d99b00';g.lineWidth=28;g.beginPath();g.arc(125,200,55,0,7);g.moveTo(180,200);g.lineTo(335,200);g.moveTo(325,200);g.lineTo(325,255);g.moveTo(275,200);g.lineTo(275,245);g.stroke()},
 umbrella(g){g.fillStyle='#7b4fb5';g.beginPath();g.arc(200,215,140,Math.PI,0);g.fill();g.fillStyle='#fffdf5';for(const x of [107,200,293]){g.beginPath();g.arc(x,218,46,Math.PI,0);g.fill()}g.strokeStyle='#333';g.lineWidth=14;g.lineCap='round';g.beginPath();g.moveTo(200,60);g.lineTo(200,320);g.arc(172,320,28,0,Math.PI*.9);g.stroke()},
 hammer(g){g.save();g.translate(200,200);g.rotate(-.5);g.fillStyle='#a8623a';g.fillRect(-14,-70,28,220);g.fillStyle='#555b66';g.fillRect(-80,-125,150,62);g.restore()},
 flower(g){g.strokeStyle='#3b8c2a';g.lineWidth=16;g.beginPath();g.moveTo(200,200);g.lineTo(200,355);g.stroke();g.fillStyle='#ef6fa0';for(let i=0;i<6;i++){g.beginPath();g.arc(200+58*Math.cos(i*1.047),150+58*Math.sin(i*1.047),38,0,7);g.fill()}g.fillStyle='#ffd23f';g.beginPath();g.arc(200,150,34,0,7);g.fill()},
 faceA(g){face(g,'#2b1d14','#cfe3f5',false)},faceB(g){face(g,'#d9a441','#f6dccb',true)},
};
function face(g,hair,bg,long){g.fillStyle=bg;g.fillRect(0,0,400,400);g.fillStyle=hair;g.beginPath();g.ellipse(200,180,118,125,0,0,7);g.fill();if(long)g.fillRect(82,180,236,190);
 g.fillStyle='#4a6fa5';g.beginPath();g.ellipse(200,420,140,85,0,0,7);g.fill();g.fillStyle='#ffdcbf';g.fillRect(170,270,60,75);g.beginPath();g.ellipse(200,205,84,100,0,0,7);g.fill();
 g.fillStyle=hair;g.beginPath();g.ellipse(200,130,90,48,0,Math.PI,0);g.fill();g.fillStyle='#222';for(const x of [166,234]){g.beginPath();g.ellipse(x,205,10,14,0,0,7);g.fill()}
 g.strokeStyle='#c0392b';g.lineWidth=7;g.beginPath();g.arc(200,240,25,.2*Math.PI,.8*Math.PI);g.stroke()}
const TEX={};
function tex(k){if(TEX[k])return TEX[k];const c=document.createElement('canvas');c.width=c.height=400;const g=c.getContext('2d');g.fillStyle='#fffdf5';g.fillRect(0,0,400,400);DRAW[k](g);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return TEX[k]=t}
// 絵は +x を向く。glow で縁を黄色に
function card(k,size,parent){const g=new THREE.Group();parent.add(g);const fm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,emissive:0xffc300,emissiveIntensity:0});
 rbox(0.03,size*1.12,size*1.12,0.014,fm,V(0,0,0),g);
 const p=mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshStandardMaterial({map:tex(k),roughness:.6}),V(0.0165,0,0),g);p.rotation.y=Math.PI/2;p.castShadow=false;
 return {g,glow(a){fm.color.set(a>0.01?0xffd23f:0xffffff);fm.emissiveIntensity=.7*a}}}

// ================= 脳（左右の半球）
const bump=(x,y,z,s)=>1+.055*Math.sin(x*15+y*6)*Math.sin(y*14+z*5)+.045*Math.sin(z*17+x*7+s);
function half(side,c){const m=new THREE.MeshStandardMaterial({color:c,roughness:.45,emissive:c,emissiveIntensity:.05});
 const g=new THREE.SphereGeometry(1,96,64,side>0?0:Math.PI,Math.PI),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=bump(x,y,z,side);p.setXYZ(i,x*1.2*q,y*.88*q,z*q)}
 g.computeVertexNormals();const o=new THREE.Mesh(g,m);
 const pts=[];for(let i=0;i<120;i++){const a=i/120*Math.PI*2,x=Math.cos(a),y=Math.sin(a),q=bump(x,y,0,side);pts.push(new THREE.Vector2(x*1.2*q,y*.88*q))}
 const cap=new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(pts)),mat(0xf6d3c8,{roughness:.7,side:THREE.DoubleSide}));cap.position.z=.002*-side;o.add(cap);return o}
function brain(parent,R){const g=new THREE.Group();g.scale.setScalar(R);parent.add(g);
 const L=half(1,LC),Rr=half(-1,RC);L.castShadow=Rr.castShadow=true;g.add(L,Rr);
 return {g,L,R:Rr,gap(d){L.position.z=d;Rr.position.z=-d},lit(l,r){L.material.emissiveIntensity=.08+.75*l;Rr.material.emissiveIntensity=.08+.75*r}}}

// ================= 実験室
const lab=new THREE.Group();scene.add(lab);
const wood=mat(0xc68b59,{roughness:.7}),legM=mat(0x3d405b),seatM=mat(0xe9c46a);
const P=person({parent:lab,shirt:0x2a9d8f,pants:0x3d405b,hair:0x4a2c17});
rbox(.6,.08,.6,.04,seatM,V(.05,.66,0),lab);rbox(.08,.5,.6,.04,seatM,V(.42,.98,0),lab);
for(const [a,b] of [[-.2,-.25],[.3,-.25],[-.2,.25],[.3,.25]])rbox(.05,.62,.05,.02,legM,V(a,.31,b),lab);
const hairM=P.head.children[1];
const hb=brain(P.head,.235);hb.g.position.y=.05;hb.gap(.1);
function xray(a){const on=a>.02;hb.g.visible=on;hairM.visible=!on;P.headM.opacity=on?lerp(1,.28,a):1;P.headM.depthWrite=!on}
const table=new THREE.Group();lab.add(table);rbox(.8,.07,2.1,.03,wood,V(-1.05,.95,0),table);
for(const [a,b] of [[-.32,-.92],[.32,-.92],[-.32,.92],[.32,.92]])rbox(.07,.92,.07,.02,legM,V(-1.05+a,.46,b),table);
// 見せる画面（左右に絵、中央に見つめる点）
const scr=new THREE.Group();scr.scale.setScalar(.85);scr.position.set(-2.3,2.35,0);lab.add(scr);
rbox(.1,1.25,2.3,.05,mat(0x2b2d42,{roughness:.35}),V(-.06,0,0),scr);rbox(.02,1.1,2.15,.01,mat(0xe9edf5,{roughness:.6}),V(0,0,0),scr);
rbox(.12,1.95,.12,.03,legM,V(-.12,-1.55,0),scr);
const dot=mesh(new THREE.SphereGeometry(.045,20,14),mat(0x111111),V(.03,0,0),scr);
const pFoot=card('foot',.8,scr),pSnow=card('snow',.8,scr);pFoot.g.position.set(.03,0,-.56);pSnow.g.position.set(.03,0,.56);
// 選ぶ絵 8枚（シャベルとニワトリ以外は創作）
const RX=-1.0,rack=new THREE.Group();lab.add(rack);rbox(.05,1.02,1.98,.03,mat(0x52576b),V(RX-.06,1.68,0),rack);rbox(.12,.25,1.4,.03,mat(0x52576b),V(RX-.06,1.08,0),rack);
const CZ=[.72,.24,-.24,-.72],opts=[['shovel','apple','cup','chicken'],['key','umbrella','hammer','flower']],cards={};
opts.forEach((row,r)=>row.forEach((k,i)=>{const c=card(k,.38,rack);c.g.position.set(RX,1.92-.47*r,CZ[i]);cards[k]=c}));
// 手に持つカード（正面 = -x から見せる場面）
const held=new THREE.Group();lab.add(held);const hS=card('shovel',.44,held),hC=card('chicken',.44,held);hS.g.rotation.y=hC.g.rotation.y=Math.PI;
hS.g.position.set(-.72,1.4,.5);hC.g.position.set(-.72,1.4,-.5);
// 腕: i=0 が左手(+z)。肩から目標へまっすぐ伸ばす（k: 0=下ろした姿勢, 1=届く）
const qA=new THREE.Quaternion(),qB=new THREE.Quaternion(),Y_=V(0,-1,0);
function reach(i,target,k){P.pose(i,.5,1.0);const A=P.arms[i];A.a.scale.setScalar(1);if(k<=0)return;
 qA.copy(A.a.quaternion);const d=target.clone().sub(A.a.position);qB.setFromUnitVectors(Y_,d.clone().normalize());A.a.quaternion.slerpQuaternions(qA,qB,k);A.fore.rotation.z=lerp(-1.0,0,k);A.a.scale.setScalar(lerp(1,clamp(d.length()/1.08,.6,1.25),k))}
// 信号の粒
function stream(c,n=12){const m=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.9,transparent:true});const a=[];for(let i=0;i<n;i++){const o=new THREE.Mesh(new THREE.SphereGeometry(.034,12,8),m);scene.add(o);a.push(o)}
 return (A,B,t,op,head=1)=>a.forEach((o,i)=>{const f=((i/n)+t*.55)%1;o.visible=op>.01&&f<head;m.opacity=op;if(o.visible){o.position.lerpVectors(A,B,f)}})}
const sFoot=stream(LC),sSnow=stream(RC),sHandL=stream(RC),sHandR=stream(LC);

// ================= 大きな脳
const bs=new THREE.Group();bs.position.set(0,1.75,0);scene.add(bs);
const bb=brain(bs,.78);
// 脳梁の束: 左右をつなぐ線。まん中で切れて縮む
const fibM=mat(0xfff3d6,{roughness:.4,emissive:0xffe9b0,emissiveIntensity:.35});const fib=[];
for(let i=0;i<11;i++){const x=-.62+.124*i,y=.12+.1*Math.cos((i-5)*.32);const pr=[1,-1].map(sd=>{const m=mesh(new THREE.CapsuleGeometry(.036,.3,6,12),fibM,V(0,0,0),bs);m.rotation.x=Math.PI/2;return [m,sd]});fib.push([x,y,pr])}
const knife=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.9),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));bs.add(knife);
function setFib(cut,gap){fib.forEach(([x,y,pr],i)=>{const c=clamp(cut*1.8-i*.07);pr.forEach(([m,sd])=>{m.position.set(x,y,sd*(.14+gap*c));m.scale.y=lerp(1,.42,c)})})}
const sig=[0,1,2,3].map(i=>{const c=i%2?RC:LC;const m=new THREE.Mesh(new THREE.SphereGeometry(.06,16,12),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1}));bs.add(m);return m});

// ================= 手術をしていない人（選択盲の実験）
const hs=new THREE.Group();scene.add(hs);
const Q=person({parent:hs,shirt:0xd98324,pants:0x52576b,hair:0x222222});rbox(.6,.08,.6,.04,seatM,V(.05,.66,0),hs);rbox(.08,.5,.6,.04,seatM,V(.42,.98,0),hs);
const fA=card('faceA',.56,hs),fB=card('faceB',.56,hs);fA.g.rotation.y=fB.g.rotation.y=Math.PI;

// カメラ: [位置→, 注視→, 位置, 注視, 背景, 画角]
const BACK=[V(4.1,3.5,0),V(-1.2,2.15,0),V(3.8,3.4,0),V(-1.2,2.15,0)];
const FRONT=[V(-5.3,2.3,.5),V(0,1.74,.0),V(-4.9,2.25,.35),V(0,1.74,0)];
const SHOTS={
 hook:[...FRONT,'dark',34],
 title:[V(4.6,4.4,4.6),V(-1.1,1.95,0),V(4.2,4.1,4.3),V(-1.1,1.95,0),'cream',38],
 cut:[V(4.9,5.3,0.01),V(0,1.8,0),V(4.6,5.0,0.01),V(0,1.8,0),'dark',38],
 normal:[V(4.6,5.0,0.01),V(0,1.8,0),V(4.9,4.9,.01),V(0,1.8,0),'dark',38],
 see:[...BACK,'cream',44],
 pick:[V(2.9,3.75,0),V(-1.0,1.72,0),V(2.7,3.65,0),V(-1.0,1.72,0),'cream',46],
 ask:[V(3.4,2.9,0),V(-.6,2.02,0),V(3.0,2.8,0),V(-.6,2.02,0),'lav',44],
 expect:[...FRONT,'sky',34],
 result:[V(-5.2,2.3,-.4),V(0,1.74,0),V(-4.7,2.25,-.2),V(0,1.74,0),'mint',34],
 interp:[V(3.4,2.9,0),V(-.6,2.02,0),V(3.0,2.8,0),V(-.6,2.02,0),'lav',44],
 healthy:[V(-5.0,2.3,.15),V(0,1.74,-.08),V(-4.7,2.2,0),V(0,1.74,-.08),'rose',36],
 counter:[V(5.2,4.6,0.01),V(0,1.85,0),V(5.0,4.5,.01),V(0,1.85,0),'gray',38],
 end:[V(-5.0,2.25,.3),V(0,1.7,0),V(-4.3,2.15,.2),V(0,1.75,.05),'dark',34],
};
const lb=(txt,cls,p,at,u,sc=1)=>[txt,cls,p,eout((u-at)/.2),0,sc*back((u-at)/.32)];
const bub=(txt,p,at,u,sc=1)=>[txt,'',p,eout((u-at)/.15),0,sc*back((u-at)/.3),true];
const BIG=['cut','normal','counter'];
function update(id,u,t,s){
 const L={};const last=id==='cite'||id==='outro';if(last)id='end';
 const big=BIG.includes(id),hl=id==='healthy';lab.visible=!big&&!hl;bs.visible=big;hs.visible=hl;
 const front=['hook','expect','result','end'].includes(id);
 held.visible=front;table.visible=!front;scr.visible=['title','see'].includes(id);rack.visible=['pick'].includes(id);
 pFoot.g.visible=pSnow.g.visible=false;xray(0);hb.lit(0,0);P.head.rotation.set(0,0,0);
 for(const f of [sFoot,sSnow,sHandL,sHandR])f(V(0,0,0),V(0,0,0),0,0);
 for(const k in cards)cards[k].glow(0);hS.glow(0);hC.glow(0);reach(0,V(0,0,0),0);reach(1,V(0,0,0),0);
 const HL=V(.04,1.88,.12),HR=V(.04,1.88,-.12);
 const names=(at)=>{L.lb=lb('左脳','',V(.1,1.95,.55),at,u);L.rb=lb('右脳','',V(.1,1.95,-.55),at,u)};
 if(front){hC.g.visible=id!=='hook'&&id!=='end';reach(0,V(-.64,1.2,.5),1);if(hC.g.visible)reach(1,V(-.64,1.2,-.5),1);
  hS.g.rotation.z=.03*Math.sin(t*2)}
 if(id==='hook'){P.head.rotation.x=-.12+.05*Math.sin(t*1.4);P.head.rotation.y=.1*Math.sin(t*1.1);hS.glow(.6+.4*Math.sin(t*5));
  L.l=lb('左手','red',V(-.72,1.08,.5),-1,u,1.1);
  L.q=lb('本当の理由は？','y',V(0,2.33,.0),1.0,u,1.15);if(u>4.1)L.q[3]=0;L.a=bub('それはね…',V(-.1,2.22,-.15),4.3,u)}
 if(id==='title'){dot.visible=true;L.t=lb('Gazzaniga & LeDoux (1978)','',V(-.4,.45,1.0),.3,u)}
 if(id==='cut'){const c=eio((u-3.9)/1.2);bb.gap(.16+.1*c);setFib(c,.09);bb.lit(0,0);knife.material.opacity=.75*Math.sin(Math.PI*clamp((u-3.7)/1.0));knife.position.y=lerp(1.3,.1,eio((u-3.7)/.7));
  L.l=lb('左脳','',V(.6,2.0,.72),1.0,u,1.2);L.r=lb('右脳','',V(.6,2.0,-.72),1.0,u,1.2);
  L.b=lb('つなぐ束（脳梁）','y',V(.9,1.05,0),2.5,u,1.1);sig.forEach((m,i)=>{const f=(u*.8+i*.25)%1;m.visible=c<=0;m.position.set(-.35+.25*i,.42,(i%2?-1:1)*lerp(.6,-.6,f))})}
 if(id==='normal'){bb.gap(.26);setFib(1,.09);bb.lit(0,0);knife.material.opacity=0;
  sig.forEach((m,i)=>{const f=(u*.8+i*.25)%1;const d=f<.6?lerp(.75,.17,f/.6):lerp(.17,.5,(f-.6)/.4);m.visible=u>1.9;m.position.set(-.35+.25*i,.42,(i%2?-1:1)*d)});
  L.l=lb('左脳','',V(.6,2.0,.82),-1,u,1.2);L.r=lb('右脳','',V(.6,2.0,-.82),-1,u,1.2);L.x=lb('×','red',V(.45,2.35,0),3.0,u,1.7)}
 if(id==='see'){xray(1);dot.visible=true;const a=u-.9,b=u-4.5;pFoot.g.visible=a>0;pSnow.g.visible=b>0;pFoot.g.scale.setScalar(Math.max(.01,back(a/.3)));pSnow.g.scale.setScalar(Math.max(.01,back(b/.3)));
  const wF=V(-2.2,2.05,-.42),wS=V(-2.2,2.05,.42);
  sFoot(wF,HL,t,u>2.2?1:0,clamp((u-2.2)/.7));sSnow(wS,HR,t,u>5.5?1:0,clamp((u-5.5)/.7));
  hb.lit(u>2.8?.6+.4*Math.sin(t*6):0,u>6.1?.6+.4*Math.sin(t*6):0);names(.1);
  L.f=lb('ニワトリの足','',V(-2.2,1.98,-.8),1.0,u);L.s=lb('雪景色','',V(-2.2,1.98,.8),4.6,u);}
 if(id==='pick'){xray(1);const kr=eio((u-1.8)/.7),kl=eio((u-3.2)/.8);const tr=V(RX+.1,1.78,CZ[3]),tl=V(RX+.1,1.78,CZ[0]);reach(1,tr,kr);reach(0,tl,kl);
  cards.chicken.glow(kr>.9?1:0);cards.shovel.glow(kl>.9?1:0);hb.lit(u>1.8&&u<3?1:0,u>3?.6+.4*Math.sin(t*6):0);
  sHandL(HR,V(-.1,1.45,.36),t,u>3?1:0,clamp((u-3)/.5));sHandR(HL,V(-.1,1.45,-.36),t,u>1.6&&u<3?1:0,clamp((u-1.6)/.4));
  L.r=lb('右手','red',V(-.55,1.42,-.62),2.0,u);L.l=lb('左手','red',V(-.55,1.42,.62),4.0,u);
  L.c=lb('ニワトリ','y',V(RX,2.3,CZ[3]+.06),2.3,u);L.v=lb('シャベル','y',V(RX,2.3,CZ[0]-.06),4.7,u);names(.1);L.lb[2]=V(.3,1.62,.17);L.rb[2]=V(.3,1.62,-.17)}
 if(id==='ask'||id==='interp'){xray(1);names(-1);const I=id==='interp';hb.lit(I||u>1.9?.55+.45*Math.sin(t*6):0,0);
  mini(true);
  if(!I){if(u>2.0){L.lb[3]=0;L.k=lb('左脳\n話す担当','y',V(.1,1.95,.56),2.0,u)}L.f=lb('見た','teal',V(-.9,2.12,.66),4.0,u);L.n=lb('見ていない','red',V(-.9,2.12,-.5),4.6,u);}
  else{L.a=lb('雪は知らない','red',V(-.9,2.12,-.5),.2,u);L.k=lb('知っていること','teal',V(-.9,2.12,.42),.9,u,.95);if(u>2.3)L.lb[3]=0;L.w=lb('だから\n「掃除」','y',V(.1,1.95,.56),2.3,u,.95)}}
 else mini(false);
 if(id==='expect'){P.head.rotation.x=-.18*eio(u/.6);hS.glow(u<2?.8:0);L.l=lb('左手','red',V(-.72,1.08,.5),.1,u);L.r=lb('右手','',V(-.72,1.08,-.5),.1,u);
  L.q=lb('？','y',V(0,2.33,0),.4,u,1.5);if(u>2.5)L.q[3]=0;L.b=bub('…わからない',V(-.1,2.22,-.1),2.6,u)}
 if(id==='result'){P.head.rotation.z=.05*Math.sin(t*5)*(u>2.8?1:0);hS.glow(u>4.6?.9:0);
  L.o=bub('簡単なことです',V(-.1,2.22,-.1),2.75,u);if(u>4.0)L.o[3]=0;L.b=bub('ニワトリ小屋の掃除に',V(-.1,2.22,0),4.7,u,.95);
  L.l=lb('左手','red',V(-.72,1.08,.5),-1,u);L.r=lb('右手','',V(-.72,1.08,-.5),-1,u)}
 if(hl){const k=eio((u-1.7)/.7);// 選んだA → B にすり替わる
  Q.pose(0,.95,.95);Q.pose(1,.95,.95);Q.head.rotation.x=.05*Math.sin(t*1.6);fA.g.position.set(-.8,lerp(1.4,1.36,k),lerp(0,-.56,k));fA.g.scale.setScalar(lerp(1,.62,k));fB.g.visible=k>.02;fB.g.position.set(-.8,1.4,lerp(.9,.08,k));
  L.a=lb('選んだ顔','teal',fA.g.position.clone().add(V(0,lerp(-.45,-.3,k),0)),.2,u,.95);L.b=lb('渡された顔','red',V(-.8,.95,.08),2.4,u,.95);
  L.w=bub('ここが好きで…',V(-.1,2.22,0),3.8,u)}
 if(id==='counter'){bb.gap(.26);setFib(1,.09);knife.material.opacity=0;sig.forEach(m=>m.visible=false);const w=.4+.4*Math.sin(t*4);bb.lit(u>1.9?w:0,u>1.9?.8-w:0);
  L.l=lb('意識？','y',V(.6,2.2,.62),2.0,u,1.15);L.r=lb('意識？','y',V(.6,2.2,-.62),2.3,u,1.15);L.n=lb('決着していない','red',V(.9,1.0,0),3.8,u,1.15)}
 if(id==='end'&&!last){P.head.rotation.y=.08*Math.sin(t*1.2);hS.glow(.5+.5*Math.sin(t*5));L.q=lb('？','y',V(0,2.33,0),.4,u,1.5);if(u>2.1)L.q[3]=0}
 return L;
}
// ask / interp: 頭の前に、左脳が知っている絵だけを浮かべる
const mg=new THREE.Group();lab.add(mg);const mF=card('foot',.42,mg),mS=card('shovel',.42,mg),mN=card('snow',.42,mg);
mF.g.position.set(-.9,2.45,.66);mS.g.position.set(-.9,2.45,.17);mN.g.position.set(-.9,2.45,-.5);
function mini(on){mg.visible=on;}
return {SHOTS,update};
}
