// 賢い馬ハンス「作ったら」型: 馬小屋の断面図を横からの固定カメラで見せ、工夫を1つ足すたびに土台が1段増えて小屋が持ち上がる
const START=Object.fromEntries((await (await fetch('eps/hans2/out/timed.json')).json()).scenes.map(s=>[s.id,s.start]));
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person,sun}=K;
// 望遠・固定カメラ用: 霧を遠くへ、共通の床は隠して地面の断面を自前で作る
scene.fog.near=200;scene.fog.far=400;
for(const o of scene.children)if(o.geometry&&o.geometry.type==='CircleGeometry')o.visible=false;
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7});sun.shadow.camera.updateProjectionMatrix();

const RISE=0.25; // 土台1段の高さ
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;draw(x,w,h);return {t,redraw:f=>{f(x,w,h);t.needsUpdate=true}}}
const flat=(t,o={})=>new THREE.MeshBasicMaterial(Object.assign({map:t,toneMapped:false},o));

// ================= 地面の断面
const soil=tex(1400,900,(x,w,h)=>{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 [['#7cae5a',0,34],['#8a5f3c',34,250],['#6f4a2f',250,520],['#55382a',520,900]].forEach(([c,a,b])=>{x.fillStyle=c;x.fillRect(0,a,w,b-a)});
 for(let i=0;i<120;i++){x.fillStyle=r()<.5?'rgba(255,235,205,.16)':'rgba(0,0,0,.14)';x.beginPath();x.ellipse(r()*w,60+r()*(h-70),6+r()*20,4+r()*11,r()*3,0,7);x.fill()}});
const gm=mat(0x8cbf68,{roughness:.95});
const ground=mesh(new THREE.BoxGeometry(14,0.1,12),gm,V(0.2,-0.05,-4.4));ground.castShadow=false;
const face=new THREE.Mesh(new THREE.PlaneGeometry(8,5.14),flat(soil.t));face.position.set(0.2,-2.57,1.61);scene.add(face);

// ================= 後ろの町並み
const cityM=[0xcbbfae,0xbfb6c4,0xd3c4a8].map(c=>mat(c,{roughness:.95})),winM=mat(0x8b93a8,{roughness:.6}),roofM=mat(0x9c6b5a,{roughness:.9});
[[-2.9,4.3,1.9],[-0.9,5.0,1.9],[1.1,4.5,1.9],[3.1,5.2,1.9]].forEach(([x,h,w],i)=>{
 rbox(w,h,1,0.03,cityM[i%3],V(x,h/2,-8));rbox(w+0.1,0.22,1.1,0.04,roofM,V(x,h+0.1,-8));
 for(let r=0;r<4;r++)for(let c=-1;c<=1;c++)rbox(0.28,0.42,0.05,0.02,winM,V(x+c*0.55,h-0.6-r*0.8,-7.48))});

// ================= 馬小屋（断面図）: 全部 house に入れて、まるごと持ち上げる
const house=new THREE.Group();scene.add(house);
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
const HOME=V(-1.6,0,0.15);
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

// ================= 土台（工夫1〜5）
const STEPS=[['1','飼い主を外に出す','それでも正解','#3a86c8','owner_r',1.35],['2','答えを馬にだけ見せる','98% → 8%','#d9722e','know_r',3.85],['3','目隠しをする','89% → 6%','#6a56a5','blind_r',3.75],['4','人を観察する','頭が上がる','#2b8a6e','move',0.05],['5','わざと頭を動かす','馬が止まる','#c23b5a','move',6.1]];
const slabs=STEPS.map(([n,a,b,c,id,s])=>{const g=new THREE.Group();scene.add(g);
 rbox(5.0,RISE-0.02,2.8,0.02,mat(new THREE.Color(c),{roughness:.7}),V(0,0,-0.15),g);
 const t=tex(2000,92,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);x.textBaseline='middle';x.fillStyle='#fff';x.font='900 66px "JP",sans-serif';x.textAlign='left';x.fillText('工夫'+n+'　'+a,60,h/2+2);
  x.fillStyle='#ffe14d';x.textAlign='right';x.fillText(b,w-60,h/2+2)});
 const p=new THREE.Mesh(new THREE.PlaneGeometry(4.96,0.228),flat(t.t));p.position.set(0,0,1.262);g.add(p);
 return {g,id,s}});
function stack(t){let y=0;slabs.forEach(o=>{const u=t-(START[o.id]+o.s);const lift=eout(u/0.28),slide=eout((u-0.12)/0.38);
  o.g.visible=u>0.1;o.g.position.set(0.2+(1-slide)*6,y+RISE/2,0);y+=RISE*lift});house.position.y=y+0.12;return y}

// ================= 結果のグラフ（小屋の前に出る板）
const panel=new THREE.Group();scene.add(panel);
const PT=tex(1160,640,()=>{});const pm=new THREE.Mesh(new THREE.PlaneGeometry(4.7,2.593),flat(PT.t,{transparent:true}));panel.add(pm);
let pk='';
function drawPanel(title,A,B){const k=[title,...A,...B].join('|');if(k===pk)return;pk=k;PT.redraw((x,w,h)=>{
 x.clearRect(0,0,w,h);x.fillStyle='#111';x.beginPath();x.roundRect(0,0,w,h,44);x.fill();x.fillStyle='#fffdf7';x.beginPath();x.roundRect(9,9,w-18,h-18,36);x.fill();
 x.textAlign='center';x.textBaseline='middle';x.fillStyle='#555';x.font='800 40px "JP",sans-serif';x.fillText(title,w/2,54);
 const base=545,H=350;x.fillStyle='#111';x.fillRect(70,base,w-140,6);
 [[A,320,'#2a9d8f'],[B,840,'#e07a1f']].forEach(([[lab,v,op],cx,c])=>{if(op<=0)return;x.globalAlpha=op;
  x.strokeStyle='#cfc8ba';x.lineWidth=4;x.setLineDash([12,10]);x.strokeRect(cx-110,base-H,220,H);x.setLineDash([]);
  x.fillStyle=c;x.fillRect(cx-110,base-H*v/100,220,H*v/100);
  x.font='900 120px "JP",sans-serif';const yy=v>50?base-H*v/100+90:base-H*v/100-78;x.fillStyle=v>50?'#fff':'#111';x.font=v>50?'900 100px "JP",sans-serif':'900 130px "JP",sans-serif';x.fillText(Math.round(v)+'%',cx,yy);
  x.fillStyle='#111';x.font='900 44px "JP",sans-serif';x.fillText(lab,cx,base+46);x.globalAlpha=1})})}

// 紙ふぶき
const conf=[];{let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;const cs=[0xffe14d,0xe63946,0x2a9d8f,0x3a86ff,0xffffff].map(c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));
 for(let i=0;i<90;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(0.1,0.14),cs[i%5]);scene.add(m);conf.push({m,x:-2.3+5*r(),d:1.6*r(),v:1.5+r(),w:3+5*r(),p:6*r()})}}
function confetti(u){conf.forEach(c=>{const q=u-c.d*0.6;c.m.visible=q>0&&q<5;c.m.position.set(c.x+0.15*Math.sin(q*c.w),6.6-c.v*q,1.9);c.m.rotation.set(q*c.w,q*2,c.p)})}

// ================= カメラ: 横からの固定。人の頭を見る所だけ寄る
const P0=V(0.2,4.9,37.6),L0=V(0.2,1.68,0),F0=14;
const fix=bg=>[P0,L0,P0,L0,bg,F0];
const SHOTS={hook:fix('sky'),plan:fix('sky'),owner:fix('sky'),owner_r:fix('sky'),know:fix('sky'),know_e:fix('mint'),know_r:fix('sky'),blind:fix('sky'),blind_r:fix('sky'),look:fix('sky'),look_r:fix('sky'),move:fix('sky'),done:fix('cream'),real:fix('cream'),lesson:fix('cream'),end:fix('lav')};
function zoom(q,look,fov){q=eio(q);camera.lookAt(new THREE.Vector3().lerpVectors(L0,look,q));camera.fov=lerp(F0,fov,q);camera.updateProjectionMatrix();camera.updateMatrixWorld()}

function taps(u,t0,per,n){if(u<t0)return {n:0,f:0};const k=Math.floor((u-t0)/per);if(k>=n){tapPose(0);return {n,f:0}}const ph=((u-t0)/per)%1;const f=tapPose(ph);return {n:k+(ph>=0.6?1:0),f}}
const walk=(P,a,b,q)=>{q=clamp(q);P.g.position.lerpVectors(a,b,eio(q));if(q>0&&q<1)P.g.position.y=0.05*Math.abs(Math.sin(q*14))};
const OUT=V(-3.4,0,0.4);
const pop=(txt,cls,p,u,t0,sc=1,bub=false,t1=1e9)=>[txt,cls,p,eout((u-t0)/0.15)*(1-eout((u-t1)/0.2)),0,sc*back((u-t0)/0.3),bub];

function update(id,u,t){
 const y=stack(t);const L={};
 restHorse();rest(Q);rest(T);nod(Q,0,0);nod(T,0,0);H.tail.rotation.x=0.08*Math.sin(t*2.2);H.neck.rotation.z=0.02*Math.sin(t*1.4);
 const early=['hook','plan','owner'].includes(id);
 Q.g.visible=early||id==='real';T.g.visible=!early;Q.g.position.copy(HOME);T.g.position.copy(HOME);
 H.blinders.forEach(b=>{b.visible=id==='blind'||id==='blind_r';b.scale.setScalar(1)});
 card.visible=['know','know_e','know_r','lesson'].includes(id);card.scale.setScalar(1);
 sight(V(0,0,0),V(0,0,0),0);refL.visible=false;panel.visible=false;confetti(id==='done'?u:id==='real'?u+3.4:-1);
 const cnt=(r,max,ok=true)=>{if(r.n>0)L['n'+r.n]=[String(r.n),r.n===max?'y':'',V(0.1,y+0.85,1.2),1,0,1.9+0.6*r.f]};
 const over=P=>wpos(P.head).add(V(0,0.62,0));
 const mark=(txt,cls,t0)=>pop(txt,cls,V(0.1,y+1.55,1.2),u,t0,2);
 if(id==='hook'){const r=taps(u,0.75,0.62,5);cnt(r,5);nod(Q,1,0);L.q=['3＋2は？','',over(Q).add(V(0.35,0.12,0)),1,0,1,true];L.ok=mark('〇','y',3.95)}
 if(id==='plan'){H.neck.rotation.z=0.1*Math.sin(t*2);L.a=pop('計算？','',wpos(H.head).add(V(0.2,0.75,0)),u,0.6,1.2,true);
  L.b=pop('ここに 工夫を足していく','y',V(-0.35,0.42,1.7),u,2.3,1.05)}
 if(id==='owner'){L.a=pop('答えは5だよ…','',over(Q).add(V(0.55,0.12,0)),u,0.9,0.95,true,2.75);
  const q=(u-3.4)/1.45;if(q>0){walk(Q,HOME,OUT,q);if(q<1)Q.g.rotation.y=0}}
 if(id==='owner_r'){walk(T,OUT,HOME,(u+0.15)/0.45);const r=taps(u,0.1,0.25,5);cnt(r,5);L.ok=mark('〇','y',1.4)}
 if(id==='know'){card.visible=u>3.9;card.scale.setScalar(Math.max(0.001,back((u-3.9)/0.35)));
  L.a=pop('答えは5','',over(T).add(V(0.4,0.12,0)),u,1.7,1,true,3.1);
  L.b=pop('人は 見ていない','red',V(-1.25,y+0.55,1.3),u,4.2,1);sight(wpos(H.eyes[1]),wpos(card).add(V(0,1.45,0)),eout((u-5.7)/0.3),9)}
 if(id==='know_e'){const r=taps(u,0.4,0.55,3);cnt(r,5);L.e=pop('5回で止まる？','',wpos(H.head).add(V(0.35,0.75,0)),u,0.4,1,true);L.b=['人は 見ていない','red',V(-1.25,y+0.55,1.3),1,0,1]}
 if(id==='know_r'||id==='blind_r'){const k=id==='know_r';const a0=k?1.35:0.9,b0=k?3.35:3.15,p0=k?0.9:0.1;
  if(k){const r=taps(u,-2,0.4,7);cnt(r,99)}else{T.g.position.set(1.7,0,-0.95)}
  panel.visible=u>p0;panel.position.set(0.2,y+1.5,1.9);panel.scale.setScalar(Math.max(0.001,back((u-p0)/0.35)));
  if(u>p0)for(const q in L)delete L[q];
  drawPanel(k?'馬が正解した割合（数字カード）':'馬が正解した割合（大きな目隠し）',[k?'人が答えを知っている':'人が見える',+((k?98:89)*eout((u-a0)/0.6)).toFixed(1),+eout((u-a0+0.1)/0.15).toFixed(2)],[k?'人も知らない':'人が見えない',+((k?8:6)*eout((u-b0)/0.35)).toFixed(1),+eout((u-b0+0.1)/0.15).toFixed(2)])}
 if(id==='blind'){L.a=pop('答え','y',new THREE.Vector3().lerpVectors(wpos(T.head).add(V(0.55,0,0)),wpos(H.head),clamp((u%1.3)/1.1)).add(V(0,0.1,0.6)),u,0.8,1,false,4.75);
  L.q=pop('どうやって？','',wpos(H.head).add(V(0.3,0.75,0)),u,3.2,1,true,4.85);
  H.blinders.forEach(b=>{b.visible=u>5.5;b.scale.setScalar(Math.max(0.001,back((u-5.5)/0.35)))});
  L.b=pop('目隠し','',wpos(H.head).add(V(0.1,0.62,0.4)),u,5.75,1.1,false,6.9);
  const q=(u-6.4)/1.0;const A=V(-0.6,0,-0.95),B=V(1.7,0,-0.95);if(q>0){T.g.position.copy(q<.35?HOME.clone().lerp(A,q/.35):A.clone().lerp(B,clamp((q-.35)/.65)));T.g.position.y=q<1?0.05*Math.abs(Math.sin(q*14)):0}
  L.c=pop('見えない','red',over(T),u,7.2,1.1)}
 if(id==='look'){const r=taps(u,0.3,0.45,4);const q=clamp((u-3.0)/1.3);zoom(q,V(-0.62,y+1.75,0),8);nod(T,1,0);
  sight(wpos(H.eyes[1]),wpos(T.head).add(V(0.3,0,0)),eout((u-0.3)/0.3));L.q=pop('？','y',V(-0.65,y+2.1,0.8),u,0.4,1.5,false,2.6)}
 if(id==='look_r'){zoom(1,V(-0.62,y+1.75,0),8);const r=taps(u,-0.55,0.42,5);if(r.n>0)L['n'+r.n]=[String(r.n),r.n===5?'y':'',V(-0.45,y+1.05,1.2),1,0,1.8+0.5*r.f];
  const up=eout((u-1.65)/0.2);nod(T,1-up,up);
  refL.visible=true;refL.position.set(-1.5,y+0.12+T.headY+0.30,0.75);
  L.u=pop('↑ 頭が上がる','y',V(-1.35,y+2.78,0.8),u,2.95,1.15);
  L.k=pop('本人は 気づいていない','red',V(-0.45,y+1.5,1.2),u,5.0,1.1)}
 if(id==='move'){const go=2.95,per=0.42,n=7,stop=go+per*(n-1+0.6);const r=taps(u,go,per,n);cnt(r,7);
  const up=eout((u-stop+0.1)/0.15)*(1-0.7*eout((u-stop-1.2)/0.4));nod(T,eout((u-go+0.3)/0.3)*(1-up),up);
  L.a=pop('7で止めよう','teal',V(-1.35,y+0.55,1.3),u,2.5,1.05);L.u=pop('↑','y',wpos(T.head).add(V(0.62,0.2,0.4)),u,stop,1.4);
  L.ok=mark('ピタッ','y',stop+0.25)}
 if(id==='done'){T.pose(0,2.6,0.3);T.pose(1,2.6,0.3);T.g.position.y=0.12*Math.abs(Math.sin(u*5));T.g.rotation.y=Math.PI*0.75}
 if(id==='real'){Q.g.position.set(-0.75,0,-0.75);T.g.position.x=-1.75;T.g.rotation.y=Math.PI*0.75;Q.g.rotation.y=Math.PI*0.75;
  L.h=pop('馬のハンス','y',V(1.35,y+1.5,1.2),u,1.85,1.25);L.b=pop('1904年 ベルリン','',V(1.35,y+0.75,1.2),u,0.4,1.05)}
 if(id==='lesson'){L.a=pop('答えを 知らない','teal',V(-1.2,y+0.55,1.3),u,0.3,1.1)}
 if(id==='end'||id==='cite'||id==='outro'){const q=id==='end'?u:9;T.g.rotation.y=Math.PI/2+0.35*(1-eio(q/0.6));zoom(id==='end'?0.25+0.75*u/2.5:1,V(-1.2,y+(id==='outro'?2.1:1.35),0),7.5);
  const n=Math.max(0,Math.sin((q-1.1)*2.6));if(id==='end'){T.head.position.y=T.headY+0.05*n;L.u=pop('↑','y',wpos(T.head).add(V(0.6,0.15,0.4)),u,1.3,1.5)}}
 return L}
return {SHOTS,update,BG:{sky:new THREE.Color(0xcfe6f7)}};
}
