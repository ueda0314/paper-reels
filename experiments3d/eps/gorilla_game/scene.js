// 見えないゴリラ実験を「あなたが主人公」×昔のゲーム風にした版（Simons & Chabris 1999 ／ Simons 2010）
// 見る人にパスを数えてもらい、その間に ①ゴリラ ②カーテンの色 ③黒チームが1人減る、を同時に起こす。
// パス中の映像は world(tau) だけで決まるので、巻き戻しの場面は「さっきと同じ映像」になる。
export default function(K){
const {THREE,scene,camera,V,clamp,eio,eout,back,lerp,wpos}=K;
const PIXEL=3;
const fm=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.95,flatShading:true},o));
function m(g,mt,p,parent){const o=new THREE.Mesh(g,mt);o.castShadow=true;o.receiveShadow=true;if(p)o.position.copy(p);(parent||scene).add(o);return o}
const box=(w,h,d,mt,p,parent)=>m(new THREE.BoxGeometry(w,h,d),mt,p,parent);
const cyl=(r1,r2,h,n,mt,p,parent)=>m(new THREE.CylinderGeometry(r1,r2,h,n),mt,p,parent);

// ---- 舞台 ----
const court=new THREE.Group();scene.add(court);
const wood=[fm(0xb98552),fm(0xc79260)];
for(let i=0;i<14;i++)box(0.7,0.06,6.2,wood[i%2],V(-4.55+i*0.7,0,0.2),court);
box(9.8,0.3,0.12,fm(0x5b3a29),V(0,-0.12,3.35),court);
box(12,7,0.1,fm(0x3b3f63),V(0,3.4,-2.95),court);
const RED=new THREE.Color(0xc4182b),GOLD=new THREE.Color(0xffae00);
const cur=[fm(0xc4182b),fm(0xc4182b)],curtain=new THREE.Group();court.add(curtain);
for(let i=0;i<20;i++)cyl(0.21,0.25,4.4,6,cur[i%2],V(-3.9+i*0.41,2.2,-2.5),curtain);
box(9,0.25,0.3,fm(0x6d4a2f),V(0,4.5,-2.5),court);
const setCurtain=k=>{cur[0].color.copy(RED).lerp(GOLD,k);cur[1].color.copy(cur[0].color).multiplyScalar(0.78)};

// ---- 人（ローポリ。正面は +z）----
function dude(shirt,pants,hair,skin){
 const g=new THREE.Group();court.add(g);const S=fm(shirt),P=fm(pants),H=fm(hair),K_=fm(skin),B=fm(0x222233);
 cyl(0.27,0.2,0.62,6,S,V(0,1.12,0),g).scale.z=0.72;
 const head=new THREE.Group();head.position.set(0,1.67,0);g.add(head);
 cyl(0.17,0.14,0.34,8,K_,V(0,0,0),head);cyl(0.13,0.2,0.16,8,H,V(0,0.2,-0.01),head);box(0.34,0.24,0.1,H,V(0,0.04,-0.14),head);
 for(const x of [-0.07,0.07])box(0.045,0.07,0.02,B,V(x,0.02,0.165),head);
 const legs=[],arms=[];
 for(const x of [-0.12,0.12]){const l=new THREE.Group();l.position.set(x,0.84,0);g.add(l);cyl(0.11,0.08,0.76,6,P,V(0,-0.4,0),l);box(0.15,0.1,0.28,B,V(0,-0.79,0.05),l);legs.push(l)}
 for(const x of [-0.29,0.29]){const a=new THREE.Group();a.position.set(x,1.36,0);g.add(a);cyl(0.085,0.07,0.34,6,S,V(0,-0.15,0),a);
  const f=new THREE.Group();f.position.set(0,-0.32,0);a.add(f);cyl(0.06,0.05,0.3,6,K_,V(0,-0.14,0),f);box(0.1,0.12,0.1,K_,V(0,-0.32,0),f);arms.push({a,f})}
 return {g,head,legs,arms,arm(up){for(const A of arms){A.a.rotation.x=-(0.45+1.0*up);A.f.rotation.x=-(0.9-0.75*up)}},
  walk(ph,k){legs[0].rotation.x=0.6*k*Math.sin(ph);legs[1].rotation.x=-0.6*k*Math.sin(ph)}}}
const white=[[-1.2,0.85],[0.2,-1.15],[1.36,0.4]].map(([x,z],i)=>Object.assign(dude(0xf6f6f2,0x7f8fb0,[0x3a2a20,0x7a4a22,0x20202a][i],[0xf0c39c,0xe2ab7f,0xf3cda8][i]),{x,z}));
const black=[[-0.95,-0.85],[1.15,-1.0],[0.62,1.75]].map(([x,z],i)=>Object.assign(dude(0x17171c,0x3a3f5e,[0x5a3518,0x20202a,0x8a5a2a][i],[0xf3cda8,0xe2ab7f,0xf0c39c][i]),{x,z}));
const balls=[0,1].map(()=>m(new THREE.IcosahedronGeometry(0.15,1),fm(0xf07a1a),V(0,1,0),court));

// ---- ゴリラ（正面は +z）----
const gor=new THREE.Group();court.add(gor);const fur=fm(0x2b2b33),fur2=fm(0x3d3d48),skinG=fm(0x7b6a62);
const GT=new THREE.Group();gor.add(GT);
cyl(0.5,0.36,0.95,7,fur,V(0,1.2,0),GT).scale.z=0.75;cyl(0.33,0.27,0.5,6,fur2,V(0,1.27,0.16),GT).scale.z=0.7;
const GH=new THREE.Group();GH.position.set(0,1.86,0.05);GT.add(GH);
{const h=m(new THREE.IcosahedronGeometry(0.29,1),fur,V(0,0.02,0),GH);h.scale.set(0.95,1.08,0.95);m(new THREE.IcosahedronGeometry(0.17,1),fur,V(0,0.24,-0.05),GH).scale.set(0.8,0.8,1.2);for(const x of [-0.27,0.27])box(0.07,0.13,0.08,skinG,V(x,0.0,0),GH)}{const f=m(new THREE.IcosahedronGeometry(0.18,1),skinG,V(0,-0.1,0.2),GH);f.scale.set(1.05,0.8,0.8);for(const x of [-0.04,0.04])box(0.035,0.03,0.03,fm(0x2a2020),V(x,-0.07,0.345),GH);box(0.16,0.02,0.03,fm(0x2a2020),V(0,-0.16,0.33),GH)}box(0.34,0.12,0.12,skinG,V(0,0.03,0.21),GH);box(0.4,0.09,0.12,fur,V(0,0.1,0.22),GH);
for(const x of [-0.08,0.08]){box(0.08,0.07,0.03,fm(0xffffff),V(x,0.02,0.27),GH);box(0.04,0.05,0.03,fm(0x111111),V(x,0.02,0.285),GH)}
const GA=[],GL=[];
for(const s of [-1,1]){const a=new THREE.Group();a.position.set(0.52*s,1.52,0);GT.add(a);cyl(0.17,0.14,0.56,6,fur,V(0,-0.24,0),a);
 const f=new THREE.Group();f.position.set(0,-0.5,0);a.add(f);cyl(0.14,0.15,0.5,6,fur,V(0,-0.22,0),f);box(0.24,0.2,0.22,skinG,V(0,-0.52,0),f);GA.push({a,f,s});
 const l=new THREE.Group();l.position.set(0.21*s,0.8,0);gor.add(l);cyl(0.2,0.15,0.68,6,fur,V(0,-0.36,0),l);box(0.24,0.13,0.4,skinG,V(0,-0.73,0.07),l);GL.push(l)}
gor.scale.setScalar(0.98);
function gorPose(x,mode,tt){gor.visible=true;gor.position.set(x,0.03,0.15);const w=Math.sin(tt*7);
 if(mode==='walk'){gor.rotation.y=-Math.PI/2+0.35;GL[0].rotation.x=0.5*w;GL[1].rotation.x=-0.5*w;GA.forEach((A,i)=>{A.a.rotation.set((i?1:-1)*0.45*-w,0,0.12*A.s);A.f.rotation.set(-0.3,0,0)});GT.position.y=0.04*Math.abs(w)}
 else{gor.rotation.y=0;GL.forEach(l=>l.rotation.x=0);GT.position.y=0;
  if(mode==='thump')GA.forEach((A,i)=>{const b=Math.max(0,(i?1:-1)*Math.sin(tt*18));A.a.rotation.set(-0.55-0.15*b,0,0.5*A.s);const e=V(0,-0.5,0).applyEuler(A.a.rotation).add(A.a.position);const d=V(0.15*A.s,1.36,0.42+0.3*b).sub(e).normalize().applyQuaternion(A.a.quaternion.clone().invert());A.f.quaternion.setFromUnitVectors(V(0,-1,0),d)});
  else GA.forEach(A=>{A.a.rotation.set(0,0,0.15*A.s);A.f.rotation.set(-0.2,0,0)})}}

// ---- パス中の世界（tau 秒）----
const N=8,IV=1.1,FL=0.45,END=N*IV;         // 白チームは必ず8回
const G0=1.9,G1=3.5,G2=5.7,G3=7.3;          // ゴリラ: 入る→胸を叩く→出ていく
const L0=2.35,L1=4.3;                        // 黒チームの1人が抜ける
const wSeq=k=>k%3, bIV=0.95, bSeq=k=>k<3?[0,1,2][k]:(k%2?0:2);
const face=(D,p)=>{D.g.rotation.y=Math.atan2(p.x-D.g.position.x,p.z-D.g.position.z)};
function pass(T,seq,iv,n,tau,ball){const ph=Math.max(0,tau);let k=Math.min(n,Math.floor(ph/iv+1e-6));const f=k>=n?0:clamp((ph-k*iv)/iv);
 const A=T[seq(k)],B=T[seq(k+1)],ff=clamp((f-(1-FL))/FL);
 T.forEach(D=>{if(!D.gone){D.arm(0.15);if(D!==A)face(D,A.g.position)}});face(A,B.g.position);
 A.arm(ff>0?1-0.6*ff:0.25+0.5*f);B.arm(0.15+0.7*clamp((ff-0.4)/0.6));
 const hand=(P,Q)=>{const d=Q.g.position.clone().sub(P.g.position).setY(0).normalize();return P.g.position.clone().add(V(d.x*0.5,1.2,d.z*0.5))};
 const b=hand(A,B).lerp(hand(B,A),ff);b.y+=0.5*Math.sin(Math.PI*ff);
 // 受け取った直後は、相手向きの手の位置からなめらかに持ち替える
 if(k>0&&f<0.25&&ff===0){const Pv=T[seq(k-1)];b.lerpVectors(hand(A,Pv),b.clone(),eio(f/0.25))}
 ball.position.copy(b);ball.rotation.set(tau*5,tau*3,0)}
scene.fog.near=60;scene.fog.far=90;
const clearFront=()=>{black[2].g.position.x=2.6;white[0].g.position.x-=0.25};  // 寄りの場面で手前の人がゴリラを隠さないように
function world(tau){
 const tt=clamp(tau,0,END);const mv=clamp(tau/0.6);
 [...white,...black].forEach((D,i)=>{D.g.position.set(D.x+0.2*mv*Math.sin(tt*1.1+i*1.7),0.03,D.z+0.16*mv*Math.cos(tt*0.9+i*2.3));D.walk(tt*6+i,0.25*mv*(tau<END?1:0));D.g.visible=true});
 const L=black[1];const q=clamp((tau-L0)/(L1-L0));L.gone=q>0;
 if(q>0){L.g.position.x=lerp(L.g.position.x,3.4,q);L.walk(tau*9,1);L.arm(0);L.g.rotation.y=Math.PI/2;L.g.visible=q<1}
 pass(white,wSeq,IV,N,tau,balls[0]);pass(black,bSeq,bIV,Math.floor(END/bIV),tau,balls[1]);
 setCurtain(eio((tau-1.8)/5.2));
 if(tau<G0||tau>G3)gor.visible=false;
 else if(tau<G1)gorPose(lerp(2.9,0,(tau-G0)/(G1-G0)),'walk',tau);
 else if(tau<G2)gorPose(0,'thump',tau);
 else gorPose(lerp(0,-2.9,(tau-G2)/(G3-G2)),'walk',tau)}

// ---- 結果のドット人形（100人 / 23人）----
const crowd=new THREE.Group();scene.add(crowd);const fig=[];
for(let i=0;i<100;i++){const g=new THREE.Group();crowd.add(g);const mt=fm(0x5b6285);cyl(0.13,0.09,0.3,6,mt,V(0,0.2,0),g);m(new THREE.IcosahedronGeometry(0.11,1),mt,V(0,0.47,0),g);fig.push({g,mt})}
const order=[...Array(100).keys()].sort((a,b)=>Math.sin(a*78.233)*43758%1-Math.sin(b*78.233)*43758%1);
function people(n,cols,dx,dz,hit,yes=0xffd23f){fig.forEach((f,i)=>{f.g.visible=i<n;if(i>=n)return;const r=Math.floor(i/cols),rows=Math.ceil(n/cols),inRow=r===rows-1&&n%cols?n%cols:cols;
  f.g.position.set((i%cols-(inRow-1)/2)*dx,0,(r-(rows-1)/2)*dz+0.42);const y=hit(i);f.mt.color.set(y?yes:0x4a5072);f.mt.emissive.set(y?0x6b4a00:0);f.g.scale.setScalar(n<50?1.35:0.95);f.g.position.y=y?0.08:0})}

// ---- 画面表示（HUD）----
const css=document.createElement('link');css.rel='stylesheet';css.href='node_modules/@fontsource/dotgothic16/index.css';document.head.appendChild(css);
const st=document.createElement('style');st.textContent=`
#head{top:322px;gap:14px;font-family:Dot}
.ln{font-family:DotGothic16,JP;font-weight:400;-webkit-text-stroke:3px currentColor;color:#fff;background:#10164a;border:6px solid #fff;outline:6px solid #10164a;border-radius:6px;box-shadow:none;padding:6px 28px 10px}
.ln.hl{background:#10164a;color:#ffe14d;border-color:#ffe14d}
#cap{top:1318px;left:80px;right:80px;font-family:DotGothic16,JP;font-weight:400;font-size:54px;color:#fff;-webkit-text-stroke:2.5px #fff;background:#0b0f33;border:6px solid #fff;outline:6px solid #0b0f33;border-radius:6px;padding:22px 20px 26px}
#cap:empty{display:none}
.lab{font-family:DotGothic16,JP;font-weight:400;-webkit-text-stroke:2px currentColor;border-radius:4px;border:5px solid #fff;background:#10164a;font-size:46px}
.lab.y{border-color:#111}.lab.red{background:#b3122a}
.lab.cur{background:none;border:none;color:#ffe14d;font-size:64px;text-shadow:4px 4px 0 #111}
#follow{top:640px;border-radius:6px;font-family:DotGothic16,JP;-webkit-text-stroke:2px #fff}
#hud{position:absolute;top:222px;left:60px;right:60px;height:76px;display:flex;justify-content:space-between;align-items:center;font-family:DotGothic16,JP;font-size:46px;color:#fff;-webkit-text-stroke:2px currentColor}
#hud span{background:#0b0f33;border:5px solid #fff;padding:4px 20px 8px;border-radius:4px;white-space:nowrap}
#big{position:absolute;left:0;right:0;top:800px;padding:10px 0 34px;background:rgba(11,15,51,.86);border-top:8px solid #fff;border-bottom:8px solid #fff;text-align:center;font-family:DotGothic16,JP;font-size:190px;color:#ffe14d;-webkit-text-stroke:8px #ffe14d;text-shadow:12px 12px 0 #b3122a,0 0 0 #111}
#lock{position:absolute;--c:#ffe14d;background:linear-gradient(var(--c),var(--c)) 0 0/60px 12px,linear-gradient(var(--c),var(--c)) 0 0/12px 60px,linear-gradient(var(--c),var(--c)) 100% 0/60px 12px,linear-gradient(var(--c),var(--c)) 100% 0/12px 60px,linear-gradient(var(--c),var(--c)) 0 100%/60px 12px,linear-gradient(var(--c),var(--c)) 0 100%/12px 60px,linear-gradient(var(--c),var(--c)) 100% 100%/60px 12px,linear-gradient(var(--c),var(--c)) 100% 100%/12px 60px;background-repeat:no-repeat}
#scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.13) 0 3px,transparent 3px 9px)}
#rew{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.28) 0 14px,transparent 14px 70px)}`;
document.head.appendChild(st);
const ov=document.getElementById('ov'),mk=(id,first)=>{const e=document.createElement('div');e.id=id;first?ov.prepend(e):ov.appendChild(e);return e};
const lock=mk('lock',true),rew=mk('rew',true),scan=mk('scan',true),hud=mk('hud'),big=mk('big');
hud.innerHTML='<span></span><span></span>';
const ready=(async()=>{await new Promise(r=>{css.onload=r;css.onerror=r});
 const T=await (await fetch('eps/gorilla_game/out/timed.json')).json();
 await document.fonts.load('46px DotGothic16',JSON.stringify(T)+'任務被験者残り時間秒結果巻き戻し記録隠しSTARTOPCLEAR!▼▶◀0123456789％スタート時は金色赤いなかった人気づいたゴリラ年ほかの変化に？')})();

const cntShot=[V(0,4.9,10.9),V(0,1.35,0),V(0,4.9,10.9),V(0,1.35,0),'stage',32];
const SHOTS={
 hook:[V(-1.4,2.0,7.6),V(0,1.5,0),V(-0.7,2.3,8.6),V(0,1.5,0),'stage',34],
 mission:[V(0,2.6,9.0),V(0,1.55,0),...cntShot.slice(2)],
 count:cntShot,clear:cntShot,ask:cntShot,
 replay:[V(0,4.9,10.9),V(0,1.35,0),V(0,2.2,6.6),V(0,1.55,0),'stage',32],
 predict:[V(1.5,1.6,5.8),V(0,1.55,0),V(1.0,1.5,5.2),V(0,1.55,0),'stage',34],
 result:[V(0,6.6,7.2),V(0,0,0.15),V(0,6.3,6.8),V(0,0,0.15),'night',34],
 know:[V(0,1.9,5.4),V(0,1.75,0),V(0,1.9,4.7),V(0,1.8,0),'night',34],
 curtain:cntShot,leave:cntShot,
 r2010:[V(0,6.6,7.2),V(0,0,0.15),V(0,6.3,6.8),V(0,0,0.15),'night',34],
 r2010b:[V(0,6.3,6.8),V(0,0,0.15),V(0,6.3,6.8),V(0,0,0.15),'night',34],
 meaning:[V(-1.6,2.6,9.6),V(0,1.5,0),V(-0.6,2.6,9.0),V(0,1.5,0),'stage',32],
 end:[V(0,2.6,9.4),V(0,1.55,0),V(0,2.3,8.2),V(0,1.55,0),'stage',32],
};
const BG={stage:new THREE.Color(0x1b1f45),night:new THREE.Color(0x0d1033)};
const S0=0.55;  // 「スタート！」の0.55秒後からパスが始まる
const ON={hook:1,mission:1,count:1};
function update(id,u,t,s){
 const L={},stat=['result','r2010','r2010b'].includes(id);court.visible=!stat;crowd.visible=stat;
 const lab=(k,txt,cls,w,at,dy=0)=>{L[k]=[txt,cls,w,u>=at?1:0,dy,back((u-at)/0.25)*1.0+1e-3]};
 if(id==='hook'||id==='mission')world(-1);
 if(id==='mission')white.forEach((D,i)=>lab('w'+i,'▼','cur',wpos(D.head).add(V(0,0.42+0.05*Math.floor(u*4%2),0)),1.2+0.12*i));
 if(id==='count')world(u-S0);
 if(id==='clear'||id==='ask')world(99);
 if(id==='replay'){const r=clamp(u/0.9);world(u<0.9?lerp(END,G1+0.3,r):G1+0.3+Math.min(u-0.9,99)%1.8)}
 if(id==='predict'){world(G1+0.2+u%1.8);clearFront()}
 if(id==='know'){world(99);clearFront();gorPose(0,'idle',u)}
 if(id==='curtain'){const r=clamp(u/0.7);world(lerp(END,0,r));const sw=u>2.0;if(sw)world(END)}
 if(id==='leave'){const r=clamp(u/0.7);world(lerp(END,0,r));const sw=u>1.7;if(sw)world(END);
  if(u>0.8)black.forEach((D,i)=>{if(!sw||i!==1)lab((sw?'n':'m')+i,String(sw&&i===2?2:i+1),'y',wpos(D.head).add(V(0,0.5,0)),(sw?1.75:0.8)+0.1*i)});
  if(sw)lab('x','いない','red',V(1.25,2.0,-1.0),2.0)}
 if(id==='result'){const k=Math.round(44*clamp((u-3.55)/0.85));people(100,10,0.285,0.315,i=>order.indexOf(i)<k)}
 if(id==='r2010'){const k=Math.round(23*clamp((u-3.5)/0.8));people(23,6,0.46,0.62,i=>i<k)}
 if(id==='r2010b'){const h=s.hlAt;people(23,6,0.46,0.62,i=>u<h-0.9+0.035*i||[2,9,13,19].includes(i))}
 if(id==='meaning'){world((u*1.0+1.6)%END);clearFront()}
 if(id==='end'||id==='cite'||id==='outro'){world(99);clearFront();if(id!=='end')gorPose(0,'idle',u)}
 return L}
function put(P,w,h,col){const p=P.clone().project(camera);const x=(p.x+1)/2*1080,y=(1-p.y)/2*1920;lock.style.cssText=`left:${x-w/2}px;top:${y-h/2}px;width:${w}px;height:${h}px;opacity:1;--c:${col}`}
function overlay(id,u,t,s){
 const [a,b]=hud.children;lock.style.opacity=0;rew.style.opacity=0;big.style.opacity=0;let l='任務中',r='';
 const left=Math.ceil(END-clamp(u-S0,0,END));
 if(id==='hook'){l='被験者：あなた';r='残り '+Math.ceil(END)+'秒'}
 if(id==='mission')r='残り '+Math.ceil(END)+'秒';
 if(id==='count'){if(u>1.1)document.getElementById('cap').textContent='';r='残り '+left+'秒';if(u<0.75){big.textContent='START!';big.style.opacity=1}else if(u-S0>=END+0.1){big.textContent='STOP!';big.style.opacity=1}}
 if(id==='clear'){l='結果';if(u>1.2&&u<9){big.textContent='CLEAR!';big.style.opacity=1}}
 if(id==='ask'){l='結果'}
 const REW={replay:.9,curtain:.7,leave:.7};
 if(id==='curtain'&&u>0.8)r=u>2.0?'終わり：金色':'スタート：赤';
 if(REW[id]){l=u<REW[id]?'◀◀ 巻き戻し':'▶ さっきの映像';if(u<REW[id]){rew.style.opacity=1;rew.style.backgroundPositionY=(u*900%70)+'px'}}
 if((id==='replay'&&u>1.7)||id==='predict'){const d=camera.position.distanceTo(V(0,1.2,0.15)),k=1920/(2*Math.tan(camera.fov*Math.PI/360))/d;
  const j=id==='replay'?1+0.5*(1-eout((u-1.7)/0.3)):1;put(V(0,1.22,0.15),1.75*k*j,2.5*k*j,'#ffe14d')}
 if(id==='predict')l='▶ さっきの映像';
 if(id==='result'){l='記録 1999年';if(u>4.42)r='気づいた '+Math.round(44*clamp((u-3.55)/0.85))+'%'}
 if(id==='know')l='隠し任務あり';
 if(id==='r2010'){l='記録 2010年';if(u>3.55)r='ゴリラ '+Math.round(23*clamp((u-3.5)/0.8))+'/23人'}
 if(id==='r2010b'){l='記録 2010年';if(u>(s.hlAt||0))r='ほかの変化 17%'}
 if(id==='meaning')l='解説';
 if(id==='end')l='次の任務';
 if(id==='cite'||id==='outro'){hud.style.opacity=0}else hud.style.opacity=1;
 a.textContent=l;b.textContent=r;b.style.opacity=r?1:0;
}
return {SHOTS,BG,PIXEL,update,overlay,ready};
}
