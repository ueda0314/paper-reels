// 賢い馬ハンス「作ったら」型: 場面ごとに見せたいもの（馬の顔・ひづめ・カード・人の頭）へ寄り、最後に5つの工夫を積み上げて見せる
const LENS=Object.fromEntries((await (await fetch('eps/hans2/out/timed.json')).json()).scenes.map(s=>[s.id,s.len]));
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person,sun}=K;
// 霧を遠くへ、共通の床は隠して自前の床を使う
scene.fog.near=200;scene.fog.far=400;
for(const o of scene.children)if(o.geometry&&o.geometry.type==='CircleGeometry')o.visible=false;
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7});sun.shadow.camera.updateProjectionMatrix();

function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;draw(x,w,h);return {t,redraw:f=>{f(x,w,h);t.needsUpdate=true}}}
const flat=(t,o={})=>new THREE.MeshBasicMaterial(Object.assign({map:t,toneMapped:false},o));

// ================= 床
const set=new THREE.Group();scene.add(set); // 数字のグラフと工夫の一覧では、これごと隠す
const ground=mesh(new THREE.BoxGeometry(40,0.1,34),mat(0xead7ae,{roughness:.95}),V(0.2,-0.05,7),set);ground.castShadow=false;

// ================= 後ろの町並み
const cityM=[0xcbbfae,0xbfb6c4,0xd3c4a8].map(c=>mat(c,{roughness:.95})),winM=mat(0x8b93a8,{roughness:.6}),roofM=mat(0x9c6b5a,{roughness:.9});
[[-2.9,4.3,1.9],[-0.9,5.0,1.9],[1.1,4.5,1.9],[3.1,5.2,1.9]].forEach(([x,h,w],i)=>{
 rbox(w,h,1,0.03,cityM[i%3],V(x,h/2,-8),set);rbox(w+0.1,0.22,1.1,0.04,roofM,V(x,h+0.1,-8),set);
 for(let r=0;r<4;r++)for(let c=-1;c<=1;c++)rbox(0.28,0.42,0.05,0.02,winM,V(x+c*0.55,h-0.6-r*0.8,-7.48),set)});

// ================= 馬小屋（手前の壁がない断面）
const house=new THREE.Group();house.position.y=0.02;set.add(house);
const wallM=mat(0xf3e2c4,{roughness:.95}),cutM=mat(0xb5533c,{roughness:.8}),woodM=mat(0xa0703c,{roughness:.8}),strawM=mat(0xe9cf8b,{roughness:.95});
rbox(5.0,0.12,2.8,0.02,strawM,V(0.2,-0.06,-0.15),house);
rbox(5.0,2.75,0.12,0.02,wallM,V(0.2,1.375,-1.5),house);
for(const x of [-2.27,2.67])rbox(0.14,2.75,2.7,0.02,cutM,V(x,1.375,-0.15),house);
rbox(5.0,0.12,0.2,0.02,woodM,V(0.2,2.72,-1.42),house);
for(const x of [-1.2,0.35,1.9])rbox(0.1,2.7,0.06,0.02,woodM,V(x,1.35,-1.41),house);
rbox(5.0,0.1,0.05,0.02,woodM,V(0.2,0.85,-1.41),house);
rbox(0.75,0.75,0.05,0.03,woodM,V(1.12,1.75,-1.42),house);rbox(0.6,0.6,0.06,0.02,mat(0xaed4ee,{roughness:.3}),V(1.12,1.75,-1.4),house);
{const g=new THREE.Group();g.position.set(2.2,0,-1.0);house.add(g);for(let i=0;i<3;i++)rbox(0.6,0.3,0.45,0.08,mat(0xd9b45a,{roughness:1}),V(0,0.16+0.31*i,0),g)}

// ---------- HORSE (faces -x)
const H={g:new THREE.Group()};house.add(H.g);H.g.position.set(1.25,0,0);
const coat=mat(0x8b5a2b,{roughness:.6}),dark=mat(0x3b2414,{roughness:.7}),hoofM=mat(0x2b2d42,{roughness:.5});
mesh(new THREE.CapsuleGeometry(0.4,1.05,10,24),coat,V(0,1.38,0),H.g).rotation.z=Math.PI/2;
// neck: group pivoting at the shoulder so the head can move
H.neck=new THREE.Group();H.neck.position.set(-0.6,1.55,0);H.g.add(H.neck);
limb(V(0,0,0),V(-0.38,0.62,0),0.22,coat,H.neck);
for(let i=0;i<5;i++)rbox(0.08,0.16,0.07,0.03,dark,V(-0.02-0.08*i,0.2+0.11*i,0),H.neck).rotation.z=0.55;
H.head=new THREE.Group();H.head.position.set(-0.4,0.66,0);H.neck.add(H.head);
const hg=new THREE.Group();hg.rotation.z=0.75;H.head.add(hg);
rbox(0.66,0.3,0.3,0.13,coat,V(-0.24,0,0),hg);
rbox(0.24,0.27,0.27,0.11,mat(0x6e4420,{roughness:.6}),V(-0.52,-0.02,0),hg);
for(const z of [-0.06,0.06]){const n=mesh(new THREE.SphereGeometry(0.03,12,8),dark,V(-0.64,0.02,z),hg)}
for(const z of [-0.09,0.09]){const e=mesh(new THREE.ConeGeometry(0.06,0.22,12),coat,V(0.06,0.2,z),hg);e.rotation.z=-0.6}
const eyeM=mat(0x111111,{roughness:.25});H.eyes=[];
for(const z of [-0.15,0.15]){const e=mesh(new THREE.SphereGeometry(0.055,16,12),eyeM,V(-0.12,0.07,z),hg);H.eyes.push(e)}
const blindM=mat(0x1d1d1d,{roughness:.5});H.blinders=[];
for(const z of [-0.2,0.2]){const b=rbox(0.3,0.26,0.03,0.04,blindM,V(-0.05,0.08,z),hg);b.rotation.y=z>0?-0.3:0.3;H.blinders.push(b)}
// legs: groups at the hip/shoulder; [x,z]
H.legs=[];
for(const [x,z] of [[-0.5,0.2],[-0.5,-0.2],[0.5,0.2],[0.5,-0.2]]){
 const up=new THREE.Group();up.position.set(x,1.15,z);H.g.add(up);
 limb(V(0,0,0),V(0,-0.55,0),0.1,coat,up);
 const lo=new THREE.Group();lo.position.set(0,-0.55,0);up.add(lo);
 limb(V(0,0,0),V(0,-0.48,0),0.075,coat,lo);
 mesh(new THREE.CylinderGeometry(0.09,0.1,0.1,16),hoofM,V(0,-0.55,0),lo);
 H.legs.push({up,lo});
}
// tail
const tailC=new THREE.CatmullRomCurve3([V(0.88,1.5,0),V(1.08,1.3,0),V(1.12,0.95,0),V(1.1,0.7,0)]);
H.tail=mesh(new THREE.TubeGeometry(tailC,24,0.06,10),dark,null,H.g);
const HOOF=H.legs[0];// front leg nearest the camera
// one tap: lift (0..0.45), strike (0.45..0.6), settle
function tapPose(ph){// ph 0..1 within a tap cycle, returns strike flash 0..1
 let a=0,k=0;
 if(ph<0.45){a=Math.sin(Math.PI/2*ph/0.45)*0.75;k=a*1.3}
 else if(ph<0.6){const q=(ph-0.45)/0.15;a=0.75*(1-q);k=1.0*(1-q)}
 HOOF.up.rotation.z=-a;HOOF.lo.rotation.z=k;
 return ph>=0.6&&ph<0.8?1-(ph-0.6)/0.2:0}
function restHorse(){for(const l of H.legs){l.up.rotation.z=0;l.lo.rotation.z=0}H.neck.rotation.z=0;H.head.rotation.z=0;H.tail.rotation.x=0}


// ================= 人: 飼い主と、質問する人
const Q=person({parent:house,shirt:0x3d405b,pants:0x2b2d42,hair:0xdddddd,seated:false,rotY:Math.PI});
const hatM=mat(0x1b1b1b,{roughness:.6});
mesh(new THREE.CylinderGeometry(0.42,0.42,0.04,32),hatM,V(0,0.27,0),Q.head);
mesh(new THREE.CylinderGeometry(0.27,0.29,0.26,32),hatM,V(0,0.4,0),Q.head);
const beard=mesh(new THREE.SphereGeometry(0.24,24,16),mat(0xeeeeee,{roughness:.8}),V(-0.18,-0.25,0),Q.head);beard.scale.set(0.8,1.0,1.1);
const T=person({parent:house,shirt:0x2a9d8f,pants:0x3d405b,hair:0x4a3021,glasses:true,seated:false,rotY:Math.PI});
const HOME=V(-1.25,0,0.15),FAR=V(-1.6,0,0.15); // FAR: 間にカードを置く場面
function rest(P){P.pose(0,0.2,0.3);P.pose(1,0.2,0.3);P.head.rotation.set(0,0,0);P.g.rotation.set(0,Math.PI,0)}
// fwd: 前かがみ、up: 頭が上がる（どちらも大きく描いている）
function nod(P,fwd,up){P.head.rotation.z=0.2*fwd-0.2*up;P.head.position.y=P.headY-0.05*fwd+0.05*up;P.g.rotation.z=-0.05*fwd}

// ================= 数字カード（表は馬とカメラの側、裏は質問する人の側）
const card=new THREE.Group();card.position.set(-0.72,0,0.5);card.rotation.y=0.85;house.add(card);
limb(V(0,0,0),V(0,1.05,0),0.03,woodM,card);rbox(0.4,0.05,0.3,0.02,woodM,V(0,0.03,0),card);
rbox(0.66,0.8,0.05,0.03,mat(0x6b4a2c),V(0,1.4,0),card);
const five=tex(330,400,(x,w,h)=>{x.fillStyle='#fffdf5';x.fillRect(0,0,w,h);x.fillStyle='#111';x.font='900 300px "JP",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('5',w/2,h/2)});
{const p=new THREE.Mesh(new THREE.PlaneGeometry(0.6,0.73),flat(five.t));p.position.set(0,1.4,0.032);card.add(p)}

// 視線（点線）
const lineM=new THREE.MeshBasicMaterial({color:0xff9f1c,transparent:true,opacity:0,depthWrite:false});
const dots=[];for(let i=0;i<9;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.032,10,8),lineM);scene.add(m);dots.push(m)}
function sight(a,b,op,n=9){lineM.opacity=op;dots.forEach((m,i)=>{m.visible=op>0.01&&i<n;m.position.lerpVectors(a,b,(i+0.5)/9)})}
// 頭の高さの基準線
const refL=new THREE.Mesh(new THREE.PlaneGeometry(1.3,0.014),new THREE.MeshBasicMaterial({color:0xe63946,toneMapped:false}));scene.add(refL);

// ================= 完成: 5つの工夫が下から積み上がる
const stackG=new THREE.Group();scene.add(stackG);
const RH=0.66;
const slabs=[['1','飼い主を外に出す','○ 正解','#3a86c8'],['2','馬にだけ見せる','98→8%','#d9722e'],['3','目隠しをする','89→6%','#6a56a5'],['4','人を観察する','頭が動く','#2b8a6e'],['5','わざと動かす','止まる','#c23b5a']].map(([n,a,b,c],i)=>{const g=new THREE.Group();stackG.add(g);
 rbox(4.7,RH-0.05,0.8,0.06,mat(new THREE.Color(c),{roughness:.6}),V(0,0,0),g);
 const t=tex(1500,186,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);x.textBaseline='middle';x.fillStyle='rgba(255,255,255,.95)';x.beginPath();x.arc(100,h/2,62,0,7);x.fill();
  x.textAlign='center';x.fillStyle=c;x.font='900 88px "JP",sans-serif';x.fillText(n,100,h/2+4);
  x.fillStyle='#fff';x.font='900 100px "JP",sans-serif';x.textAlign='left';x.fillText(a,195,h/2+4);
  x.fillStyle='#ffe14d';x.textAlign='right';x.font='900 '+(b.length>4?88:96)+'px "JP",sans-serif';x.fillText(b,w-40,h/2+4)});
 const p=new THREE.Mesh(new THREE.PlaneGeometry(4.54,0.563),flat(t.t));p.position.set(0,0,0.41);g.add(p);return g});
function stack(u){slabs.forEach((g,i)=>{const q=clamp((u-0.7-0.32*i)/0.3);g.visible=q>0;g.position.set(0.2+(i%2?1:-1)*(1-eout(q))*6,RH/2+RH*i,0)})}

// ================= 結果のグラフ（小屋の前に出る板）
const panel=new THREE.Group();scene.add(panel);
const PT=tex(1160,850,()=>{});const pm=new THREE.Mesh(new THREE.PlaneGeometry(4.7,3.444),flat(PT.t,{transparent:true}));panel.add(pm);
let pk='';
function drawPanel(title,A,B){const k=[title,...A,...B].join('|');if(k===pk)return;pk=k;PT.redraw((x,w,h)=>{
 x.clearRect(0,0,w,h);x.fillStyle='#111';x.beginPath();x.roundRect(0,0,w,h,44);x.fill();x.fillStyle='#fffdf7';x.beginPath();x.roundRect(9,9,w-18,h-18,36);x.fill();
 x.textAlign='center';x.textBaseline='middle';x.fillStyle='#555';x.font='800 50px "JP",sans-serif';x.fillText(title,w/2,70);
 const base=735,H=560;x.fillStyle='#111';x.fillRect(70,base,w-140,6);
 [[A,310,'#2a9d8f'],[B,850,'#e07a1f']].forEach(([[lab,v,op],cx,c])=>{if(op<=0)return;x.globalAlpha=op;
  x.strokeStyle='#cfc8ba';x.lineWidth=4;x.setLineDash([12,10]);x.strokeRect(cx-165,base-H,330,H);x.setLineDash([]);
  x.fillStyle=c;x.fillRect(cx-165,base-H*v/100,330,H*v/100);
  const big=v>50,yy=big?base-H*v/100+110:base-H*v/100-105;x.fillStyle=big?'#fff':'#111';x.font='900 '+(big?150:190)+'px "JP",sans-serif';x.fillText(Math.round(v)+'%',cx,yy);
  x.fillStyle='#111';x.font='900 52px "JP",sans-serif';x.fillText(lab,cx,base+58);x.globalAlpha=1})})}

// 紙ふぶき
const conf=[];{let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;const cs=[0xffe14d,0xe63946,0x2a9d8f,0x3a86ff,0xffffff].map(c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));
 for(let i=0;i<90;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(0.1,0.14),cs[i%5]);scene.add(m);conf.push({m,x:-2.3+5*r(),d:1.6*r(),v:1.5+r(),w:3+5*r(),p:6*r()})}}
function confetti(u){conf.forEach(c=>{const q=u-c.d*0.6;c.m.visible=q>0&&q<5;c.m.position.set(c.x+0.15*Math.sin(q*c.w),5.2-c.v*q,1.2);c.m.rotation.set(q*c.w,q*2,c.p)})}

// ================= カメラ: 場面ごとに見せたいものへ寄る
// カット = [始まる秒, 中心x, 一番上に入れたい物の高さ, その高さを置く画面上の位置px, 横幅(m), 左右の角度(度), 奥行きz]
const HEAD=[0.68,2.68,590,2.75,-34,0],FACE=[0.2,2.68,640,1.75,-28,0];
const CUTS={
 hook:[[0,...HEAD]],plan:[[0,...FACE]],
 owner:[[0,-0.72,2.55,680,2.5,14,0]],owner_r:[[0,...HEAD]],
 know:[[0,-1.6,2.4,720,1.9,24,0.1],[3.15,-0.72,2.68,590,2.5,16,0.2]],know_e:[[0,0.15,2.68,690,2.5,12,0.2]],
 blind:[[0,-0.5,2.68,600,2.45,8,0],[2.6,...FACE],[4.85,0.12,2.68,640,1.5,-30,0],[6.35,0.95,2.72,640,2.9,-12,-0.2]],
 look:[[0,...FACE],[2.95,-1.2,2.4,680,1.7,22,0.1]],look_r:[[0,-1.0,2.36,720,1.75,0,0.1]],
 move:[[0,-1.2,2.4,680,1.8,20,0.1],[2.75,-0.38,2.68,640,2.75,0,0]],
 real:[[0,-0.12,2.68,650,2.8,-14,0]],lesson:[[0,-0.72,2.68,590,2.5,16,0.2]],cite:[[0,...FACE]],outro:[[0,0.2,2.68,730,1.9,-28,0]]};
function shoot(id,u,len){const cs=CUTS[id];let k=0;cs.forEach((c,i)=>{if(u>=c[0])k=i});const [t0,cx,ty,tp,w0,az,z]=cs[k];const end=k<cs.length-1?cs[k+1][0]:len;
 const w=w0*(1-0.06*clamp((u-t0)/(end-t0))),a=az*Math.PI/180,el=0.09,F=28;
 const L=V(cx,ty-(960-tp)*w/1080,z),d=w/0.5625/2/Math.tan(F*Math.PI/360);
 camera.position.set(L.x+d*Math.sin(a)*Math.cos(el),L.y+d*Math.sin(el),L.z+d*Math.cos(a)*Math.cos(el));aim(L,F)}
function flatCam(cy){camera.position.set(0.2,cy,40);aim(V(0.2,cy,0),2*Math.atan(4.95/0.5625/2/40)*180/Math.PI)} // 正面から平らに（グラフ・一覧）
function aim(L,f){camera.fov=f;camera.lookAt(L);camera.updateProjectionMatrix();camera.updateMatrixWorld()}
const P0=V(0,2,12),L0=V(0,1.5,0),fix=bg=>[P0,L0,P0,L0,bg,28]; // 実際の位置は shoot() が決める
const SHOTS=Object.fromEntries(Object.entries({hook:'sky',plan:'sky',owner:'sky',owner_r:'sky',know:'sky',know_e:'mint',know_r:'mint',blind:'sky',blind_r:'mint',look:'sky',look_r:'sky',move:'sky',done:'cream',real:'cream',lesson:'cream',cite:'cream',outro:'cream'}).map(([k,v])=>[k,fix(v)]));

function taps(u,t0,per,n){if(u<t0)return {n:0,f:0};const k=Math.floor((u-t0)/per);if(k>=n){tapPose(0);return {n,f:0}}const ph=((u-t0)/per)%1;const f=tapPose(ph);return {n:k+(ph>=0.6?1:0),f}}
const walk=(P,a,b,q)=>{q=clamp(q);P.g.position.lerpVectors(a,b,eio(q));if(q>0&&q<1)P.g.position.y=0.05*Math.abs(Math.sin(q*14))};
const OUT=V(-3.4,0,0.4);
const pop=(txt,cls,p,u,t0,sc=1,bub=false,t1=1e9)=>[txt,cls,p,eout((u-t0)/0.15)*(1-eout((u-t1)/0.2)),0,sc*back((u-t0)/0.3),bub];

const LEN=id=>LENS[id]||5;
function update(id,u,t){
 const L={},flatS=['know_r','blind_r','done'].includes(id);
 set.visible=!flatS;stackG.visible=id==='done';stack(id==='done'?u:-1);
 restHorse();rest(Q);rest(T);nod(Q,0,0);nod(T,0,0);H.tail.rotation.x=0.08*Math.sin(t*2.2);H.neck.rotation.z=0.02*Math.sin(t*1.4);
 const cardS=['know','know_e','lesson'].includes(id);
 Q.g.visible=['owner','real'].includes(id);T.g.visible=!Q.g.visible&&id!=='hook'&&id!=='plan'&&id!=='owner_r'&&id!=='cite'&&id!=='outro';Q.g.position.copy(HOME);T.g.position.copy(cardS?FAR:HOME);
 H.blinders.forEach(b=>{b.visible=id==='blind';b.scale.setScalar(1)});
 card.visible=cardS;card.scale.setScalar(1);
 sight(V(0,0,0),V(0,0,0),0);refL.visible=false;panel.visible=false;confetti(id==='done'?u-1.9:-1);
 if(flatS)flatCam(id==='done'?1.75:0);else shoot(id,u,LEN(id));
 const cnt=(r,max,p=V(-0.12,1.32,0.5))=>{if(r.n>0)L['n'+r.n]=[String(r.n),r.n===max?'y':'',p,1,0,2.6+0.8*r.f]};
 const over=P=>wpos(P.head).add(V(0,0.52,0));
 const hh=()=>wpos(H.head);
 const mark=(txt,cls,t0,p=V(-0.12,1.74,0.5))=>pop(txt,cls,p,u,t0,2.4);
 if(id==='hook'){const r=taps(u,0.75,0.62,5);cnt(r,5);L.q=['3＋2は？','',V(-0.36,2.45,0),1,0,1.05,true];L.ok=mark('〇','y',3.95)}
 if(id==='plan'){H.neck.rotation.z=0.1*Math.sin(t*2);L.a=pop('？','y',V(1.0,2.42,0),u,0.6,2.6)}
 if(id==='owner'){L.a=pop('答えは5だよ…','',over(Q).add(V(0.35,0.08,0)),u,0.9,1.15,true,2.75);
  const q=(u-3.4)/1.3;if(q>0){walk(Q,HOME,OUT,q);if(q<1)Q.g.rotation.y=0}}
 if(id==='owner_r'){const r=taps(u,0.1,0.25,5);cnt(r,5);L.ok=mark('〇','y',1.4)}
 if(id==='know'){card.visible=u>3.15;card.scale.setScalar(Math.max(0.001,back((u-3.85)/0.35)));
  L.a=pop('答えは5','',over(T).add(V(0.3,-0.02,0)),u,1.7,1.25,true,3.1);
  L.b=pop('見ていない','red',V(-1.45,1.4,0.6),u,4.2,1.2);sight(wpos(H.eyes[1]),wpos(card).add(V(0,1.45,0)),eout((u-5.7)/0.3),9)}
 if(id==='know_e'){const r=taps(u,0.4,0.55,3);cnt(r,5,V(0.0,1.6,0.5));L.e=pop('5で止まる？','',hh().add(V(0.35,0.5,0)),u,0.4,1.2,true)}
 if(id==='know_r'||id==='blind_r'){const k=id==='know_r';const a0=k?1.35:0.9,b0=k?3.35:3.15,p0=k?0.15:0.05;
  panel.visible=u>p0;panel.position.set(0.2,0.12,0);panel.scale.setScalar(Math.max(0.001,back((u-p0)/0.35)));
  drawPanel(k?'馬が正解した割合（数字カード）':'馬が正解した割合（大きな目隠し）',[k?'人が答えを知る':'人が見える',+((k?98:89)*eout((u-a0)/0.6)).toFixed(1),+eout((u-a0+0.1)/0.15).toFixed(2)],[k?'人も知らない':'人が見えない',+((k?8:6)*eout((u-b0)/0.35)).toFixed(1),+eout((u-b0+0.1)/0.15).toFixed(2)])}
 if(id==='blind'){if(u<2.6)L.a=pop('答え','y',new THREE.Vector3().lerpVectors(wpos(T.head).add(V(0.4,0,0)),hh(),clamp((u%1.3)/1.1)).add(V(0,-0.1,0.5)),u,0.7,1.5);
  L.q=pop('？','y',V(1.0,2.42,0),u,3.2,2.6,false,4.7);
  H.blinders.forEach(b=>{b.visible=u>5.5;b.scale.setScalar(Math.max(0.001,back((u-5.5)/0.35)))});
  const q=(u-6.35)/0.9;const A=V(0.2,0,-0.95),B=V(1.75,0,-0.95);if(u>6.35){T.g.position.lerpVectors(A,B,eio(q));T.g.position.y=q<1?0.05*Math.abs(Math.sin(q*14)):0}
  L.c=pop('見えない','red',V(1.75,1.62,0.3),u,7.15,1.5)}
 if(id==='look'){sight(hh().add(V(-0.35,0.05,0.2)),V(-1.0,2.0,0.2),u<2.95?eout((u-0.3)/0.3):0);L.q=pop('？','y',V(1.0,2.42,0),u,0.5,2.4,false,2.6);nod(T,1,0)}
 if(id==='look_r'){const r=taps(u,-0.55,0.42,5);cnt(r,5,V(-0.5,1.62,0.3));
  const up=eout((u-1.65)/0.2);nod(T,1-up,up);
  refL.visible=true;refL.position.set(-1.0,0.02+T.headY+0.30,0.6);
  L.u=pop('↑','y',V(-0.62,2.18,0.4),u,1.75,2.2);
  L.k=pop('気づいていない','red',V(-0.95,1.02,0.7),u,5.0,1.5)}
 if(id==='move'){const go=2.95,per=0.42,n=7,stop=go+per*(n-1+0.6);const r=taps(u,go,per,n);cnt(r,7,V(-0.28,1.4,0.5));
  const up=eout((u-stop+0.1)/0.15)*(1-0.7*eout((u-stop-1.0)/0.4));nod(T,eout((u-go+0.3)/0.3)*(1-up),up);
  L.a=pop('7で止める','teal',V(-1.15,0.62,0.6),u,3.0,1.2);L.u=pop('↑','y',wpos(T.head).add(V(0.55,0.15,0.4)),u,stop,1.8);
  L.ok=pop('ピタッ','y',V(-0.28,1.8,0.6),u,stop+0.25,1.7)}
 if(id==='real'){Q.g.rotation.y=Math.PI*0.72;L.h=pop('馬のハンス','y',V(0.55,1.4,0.6),u,1.85,1.5);L.b=pop('1904年 ベルリン','',V(0.1,0.72,0.7),u,0.4,1.3)}
 if(id==='lesson'){L.a=pop('知らない','teal',V(-1.45,1.4,0.6),u,0.3,1.35)}
 return L}
return {SHOTS,update,BG:{sky:new THREE.Color(0xcfe6f7)}};
}
