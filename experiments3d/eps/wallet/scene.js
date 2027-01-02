// Cohn, Maréchal, Tannenbaum & Zünd (2019) Civic honesty around the globe（落とした財布の実験）
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI;
// ---------- 文字や絵を描いた板（フォントが読めたら描き直す）
const redraw=[];
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 const d=()=>{x.clearRect(0,0,w,h);draw(x,w,h);t.needsUpdate=true};d();redraw.push(d);return t}
document.fonts.load('900 40px JP').then(()=>redraw.forEach(d=>d()));
const cardT=tex(620,380,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#1d3557';x.fillRect(0,0,26,h);x.fillStyle='#111';x.font='900 82px JP';x.fillText('名刺',70,125);
 x.fillStyle='#9aa5b1';x.fillRect(70,170,360,20);x.fillRect(70,212,280,20);x.fillStyle='#1d4ed8';x.font='900 50px JP';x.fillText('✉ メール',70,325)});
const memoT=tex(300,480,(x,w,h)=>{x.fillStyle='#fff0a8';x.fillRect(0,0,w,h);x.fillStyle='#333';x.font='900 46px JP';x.fillText('買い物',40,72);x.fillStyle='#8a7b4a';for(let i=0;i<5;i++){x.fillRect(40,130+i*66,28,28);x.fillRect(86,138+i*66,[150,120,165,100,140][i],12)}});
const billT=tex(800,360,(x,w,h)=>{x.fillStyle='#8fc48a';x.fillRect(0,0,w,h);x.strokeStyle='#2f6b3a';x.lineWidth=16;x.strokeRect(22,22,w-44,h-44);x.fillStyle='#2f6b3a';x.beginPath();x.arc(w/2,h/2,105,0,7);x.fill();
 x.fillStyle='#e9f7e4';x.font='900 150px JP';x.textAlign='center';x.fillText('$',w/2,h/2+54);x.fillStyle='#2f6b3a';x.font='900 86px JP';x.fillText('$',100,118);x.fillText('$',w-100,118);x.textAlign='left'});
const signT=tex(400,170,(x,w,h)=>{x.fillStyle='#1d3557';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='900 104px JP';x.textAlign='center';x.fillText('受付',w/2,122);x.textAlign='left'});
function slab(w,h,t,edge,parent,p){const m=mat(0xffffff,{map:t,roughness:.75}),e=mat(edge);return mesh(new THREE.BoxGeometry(w,h,0.012),[e,e,e,e,m,m],p,parent)}
const bill=(parent,p,s=1)=>slab(0.84*s,0.38*s,billT,0x6fa86b,parent,p);
const gold=mat(0xd4af37,{metalness:.7,roughness:.3});
function keyObj(parent,s=1){const g=new THREE.Group();g.scale.setScalar(s);parent.add(g);mesh(new THREE.TorusGeometry(0.12,0.035,12,28),gold,V(0,0.22,0),g);rbox(0.06,0.42,0.03,0.01,gold,V(0,-0.08,0),g);rbox(0.1,0.04,0.03,0.01,gold,V(0.06,-0.22,0),g);rbox(0.08,0.04,0.03,0.01,gold,V(0.05,-0.14,0),g);return g}
// ---------- 財布（透明なケース。横幅 1）
const caseM=new THREE.MeshStandardMaterial({color:0xa9d4ff,transparent:true,opacity:.26,roughness:.08,depthWrite:false});
const rimM=mat(0x5b7fa6,{roughness:.35});
function wallet(money){const g=new THREE.Group();scene.add(g);
 const c=rbox(1.04,0.68,0.09,0.04,caseM,V(0,0,0),g);c.castShadow=false;
 rbox(1.08,0.035,0.11,0.015,rimM,V(0,-0.34,0),g);for(const s of [-1,1])rbox(0.035,0.7,0.11,0.015,rimM,V(0.525*s,0,0),g);
 slab(0.6,0.37,cardT,0xffffff,g,V(-0.17,-0.09,0.022));slab(0.3,0.48,memoT,0xfff0a8,g,V(0.32,-0.03,0.006));
 const k=keyObj(g,0.62);k.position.set(0.33,-0.12,0.04);
 g.bills=[];if(money)for(let i=0;i<2;i++){const b=bill(g,V(0.03-0.07*i,0.3+0.06*i,-0.012-0.014*i));b.rotation.z=0.05-0.12*i;g.bills.push(b)}
 return g}
const W0=wallet(false),W1=wallet(true);
const flat=(w,x,y,z,yaw=0)=>{w.position.set(x,y,z);w.rotation.set(-PI/2,0,yaw)};
// ---------- 受付
const desk=new THREE.Group();scene.add(desk);
rbox(0.8,1.05,1.7,0.05,mat(0x8d6e63),V(0,0.525,0),desk);rbox(1.0,0.07,1.9,0.03,mat(0xefe6dc),V(0,1.085,0),desk);
const TOP=1.13;
const sign=slab(0.46,0.2,signT,0x1d3557,desk,V(0.0,0.72,0.87));
const bell=mesh(new THREE.SphereGeometry(0.09,20,12,0,PI*2,0,PI/2),gold,V(-0.1,TOP,-0.7),desk);
const clerk=person({seated:false,shirt:0x264653,pants:0x2b2d42,hair:0x222222});
const asst=person({seated:false,shirt:0xf4a261,pants:0x3d405b,hair:0x7f5539,glasses:true});
const you=person({seated:false,shirt:0x2a9d8f,pants:0x3d405b,hair:0x2b2118});
// 「泥棒みたいな自分」の影
const thief=person({seated:false,shirt:0x23232b,pants:0x17171d,skin:0x4a4a58,hair:0x101014});
rbox(0.12,0.15,0.62,0.04,mat(0x08080a),V(-0.3,0.04,0),thief.head);
for(const e of thief.eyes){const w=mesh(new THREE.SphereGeometry(0.055,16,12),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.7}),V(-0.36,0.04,e.position.z),thief.head);w.scale.set(.4,.8,1)}
{const s=mesh(new THREE.SphereGeometry(0.34,28,20),mat(0x6b5b45,{roughness:.9}),V(0.32,1.55,0.42),thief.g);s.scale.set(1,1.1,1);rbox(0.16,0.14,0.16,0.04,mat(0x6b5b45),V(0.2,1.95,0.4),thief.g)}
const PEOPLE=[clerk,asst,you,thief];
// 一人称の手
const hands=new THREE.Group();scene.add(hands);
for(const s of [-1,1]){limb(V(-1.0,1.28,0.62*s),V(-0.45,1.2,0.5*s),0.1,mat(0x264653),hands);rbox(0.26,0.1,0.17,0.045,mat(0xffdcbf),V(-0.28,1.19,0.46*s),hands)}
// メール
const env=new THREE.Group();scene.add(env);rbox(0.6,0.4,0.03,0.01,mat(0xffffff),V(0,0,0),env);
for(const s of [1,-1]){const f=rbox(0.35,0.028,0.035,0.01,mat(0xe63946),V(0.145*s,0.07,0.004),env);f.rotation.z=0.5*s}
// ---------- 床いっぱいの財布 17,303個
const field=new THREE.Group();scene.add(field);
{const N=17303,cols=110;const cm=new THREE.MeshStandardMaterial({color:0xffffff}),e=mat(0xdfe7ee);
 const fc=new THREE.InstancedMesh(new THREE.BoxGeometry(0.4,0.03,0.27),mat(0x86aed6,{roughness:.3}),N),cc=new THREE.InstancedMesh(new THREE.BoxGeometry(0.24,0.012,0.16),[e,e,new THREE.MeshStandardMaterial({map:cardT}),e,e,e],N),bc=new THREE.InstancedMesh(new THREE.BoxGeometry(0.34,0.014,0.12),[e,e,new THREE.MeshStandardMaterial({map:billT}),e,e,e],N);
 const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),U=V(0,1,0),O=V(1,1,1),Z=V(0,0,0);
 for(let n=0;n<N;n++){const r=Math.floor(n/cols),c=n%cols;const x=(c-(cols-1)/2)*0.56,z=3.2-r*0.46,ry=0.35*Math.sin(n*12.9898);Q.setFromAxisAngle(U,ry);
  const off=(a,y,b)=>V(a,y,b).applyQuaternion(Q).add(V(x,0,z));
  M.compose(off(0,0.03,0),Q,O);fc.setMatrixAt(n,M);M.compose(off(-0.05,0.052,0.03),Q,O);cc.setMatrixAt(n,M);M.compose(off(0.02,0.045,-0.15),Q,n%2?O:Z);bc.setMatrixAt(n,M)}
 for(const i of [fc,cc,bc]){i.frustumCulled=false;field.add(i)}}
// ---------- 中身を大きく見せる
const big={card:new THREE.Group(),memo:new THREE.Group(),key:new THREE.Group()};
slab(0.95,0.58,cardT,0xffffff,big.card);slab(0.46,0.74,memoT,0xfff0a8,big.memo);keyObj(big.key,1.15);Object.values(big).forEach(o=>scene.add(o));
// ---------- 棒グラフ
const st=new THREE.Group();scene.add(st);rbox(3.0,0.6,0.9,0.05,mat(0xffffff),V(0,0.3,0),st);
const BS=0.0195,BASE=0.6;
const bars=[0x9aa5b1,0x7fb77e,0x3f8f55].map(c=>{const b=new THREE.Group();st.add(b);rbox(0.6,1,0.6,0.06,mat(c),V(0,0.5,0),b);return b});
const setBar=(b,x,v)=>{b.position.set(x,BASE,0);b.scale.set(1,Math.max(0.001,v*BS),1)};
// ---------- 40カ国（38は上向き・2は下向きの矢印）
const nat=new THREE.Group();scene.add(nat);
const DOWN=new Set([13,30]);
const arrows=[...Array(40)].map((_,i)=>{const g=new THREE.Group();nat.add(g);g.position.set((i%8-3.5)*0.34,2.13-Math.floor(i/8)*0.36,0);
 const u=!DOWN.has(i),m=mat(u?0x3f8f55:0x8b93a0);const a=new THREE.Group();g.add(a);mesh(new THREE.ConeGeometry(0.12,0.14,24),m,V(0,0.06,0),a);mesh(new THREE.CylinderGeometry(0.045,0.045,0.13,16),m,V(0,-0.07,0),a);if(!u)a.rotation.z=PI;
 const d=mesh(new THREE.SphereGeometry(0.07,16,12),mat(0xffffff),V(0,0,0),g);return {g,a,d,u}});
// ---------- 積み上がるお札
const pile=[...Array(12)].map((_,i)=>{const b=bill(scene,V(0,0,0),0.55);b.rotation.set(-PI/2,0,0.15*Math.sin(i*2.3));return b});

const SHOTS={
 hook:[V(0.25,0.95,4.1),V(0,0.52,0.6),V(0.3,1.8,6.2),V(0,1.45,0),'dark',36],
 hook2:[V(0,1.3,5.2),V(0,0.1,1.6),V(0,4.6,7.4),V(0,-0.2,-1.0),'sky',42],
 drop:[V(0.7,2.2,8.2),V(0.12,1.42,0),V(0.5,2.1,7.5),V(0.1,1.42,0),'cream',36],
 leave:[V(0.5,2.1,7.5),V(0.1,1.42,0),V(0.6,2.2,8.0),V(0.2,1.42,0),'cream',36],
 inside:[V(0,1.35,7.0),V(0,1.25,0),V(0,1.32,6.6),V(0,1.25,0),'mint',36],
 two:[V(0.1,1.7,7.7),V(0,1.28,0),V(-0.1,1.65,7.2),V(0,1.28,0),'rose',36],
 mail:[V(-0.5,2.2,7.9),V(0,1.45,0),V(-0.4,2.1,7.3),V(0.05,1.45,0),'lav',36],
 predict:[V(-1.75,2.55,0),V(0.1,1.12,0),V(-1.5,2.4,0),V(0.12,1.12,0),'lav',44],
 result:[V(0,1.9,8.6),V(0,1.25,0),V(0,1.8,8.2),V(0,1.25,0),'mint',36],
 countries:[V(0,1.45,7.9),V(0,1.27,0),V(0,1.4,7.5),V(0,1.27,0),'cream',36],
 big:[V(0,1.9,8.6),V(0,1.25,0),V(0,1.8,8.2),V(0,1.25,0),'sky',36],
 why:[V(-0.1,2.2,8.2),V(-0.3,1.5,0),V(-0.4,2.1,8.1),V(-0.6,1.55,0),'dark',36],
 end:[V(0,1.9,6.6),V(0,1.5,0),V(0,1.8,5.8),V(0,1.52,0),'dark',36],
};
const CY=PI*0.8,AY=PI*0.2; // 受付の人・助手の向き（少しカメラ側）
function stand(P,t,ph=0){P.head.rotation.set(0,0,0);P.pose(0,0.12,0.25+0.03*Math.sin(t*2+ph));P.pose(1,0.12,0.25+0.03*Math.sin(t*2+ph));P.g.position.y=0}
function walk(P,t,f){P.g.position.y=0.035*Math.abs(Math.sin(t*f));P.pose(0,0.45*Math.sin(t*f),0.4);P.pose(1,-0.45*Math.sin(t*f),0.4)}
function hold(P,w,s,yaw,sz=0.75,ez=1.0){P.pose(0,sz,ez,-0.25);P.pose(1,sz,ez,0.25);scene.updateMatrixWorld(true);const m=wpos(P.arms[0].hand).add(wpos(P.arms[1].hand)).multiplyScalar(.5);
 const f=V(-1,0,0).applyAxisAngle(V(0,1,0),P.g.rotation.y);w.position.copy(m).add(f.multiplyScalar(0.14)).add(V(0,0.12,0));w.rotation.set(-0.15,yaw,0);w.scale.setScalar(s)}

function update(id,u,t,s){
 const L={};const cid=id;if(id==='cite'||id==='outro')id='end';
 scene.fog.near=id==='hook2'?10:9;scene.fog.far=id==='hook2'?34:24;
 PEOPLE.forEach((P,i)=>{P.g.visible=false;P.g.scale.setScalar(1);stand(P,t,i)});
 clerk.g.position.set(-0.95,0,0);clerk.g.rotation.y=CY;asst.g.position.set(1.0,0,0);asst.g.rotation.y=AY;
 [desk,hands,env,field,st,nat,W0,W1,...pile,...Object.values(big)].forEach(o=>o.visible=false);
 [W0,W1].forEach(w=>{w.scale.setScalar(0.5);w.rotation.set(0,0,0)});bars.forEach(b=>b.visible=true);
 const tag=(k,txt,cls,w,at,sc=1,until=1e9)=>{L[k]=[txt,cls,w,u<until?eout((u-at)/0.22):0,0,sc*back((u-at)/0.32)]};
 const bub=(k,txt,w,at,until=1e9,sc=1)=>{L[k]=[txt,'',w,u<until?eout((u-at)/0.2):0,0,sc*back((u-at)/0.3),true]};
 const above=(P,dx=0,dy=0.55)=>wpos(P.head).add(V(dx,dy,0));
 const place=()=>{desk.visible=clerk.g.visible=true};

 if(id==='hook'){you.g.visible=true;you.g.position.set(0,0,-0.45);you.g.rotation.y=PI/2;you.head.rotation.z=0.42;
  // 床の財布 → 拾い上げて手元へ
  W1.visible=true;const b=Math.abs(Math.sin(u*7))*0.18*Math.exp(-u*3.2),k=eio(clamp((u-1.5)/1.3));hold(you,W1,0.62,0,lerp(0.12,0.6,k),lerp(0.3,1.15,k));const to=W1.position.clone();
  W1.position.lerpVectors(V(0,0.36+b,0.75),to,k);W1.scale.setScalar(lerp(0.95,0.62,k));W1.rotation.set(-0.22+0.12*k,0.1+0.05*Math.sin(t*1.3),0.04+b*0.4);you.head.rotation.z=lerp(0.42,0.12,k);
  scene.updateMatrixWorld(true);bub('q','どうする？',above(you,0.72,0.02),3.3)}
 if(id==='hook2'){field.visible=true;tag('a','40カ国','',V(-0.75,0.5,-0.6),0.35,1.2);tag('n','17,303個','y',V(0.0,0.35,1.0),1.65,1.7)}
 if(id==='drop'){place();asst.g.visible=true;const k=eio(clamp(u/1.9));asst.g.position.x=lerp(2.6,1.0,k);clerk.head.rotation.z=0.08;
  W1.visible=true;
  if(k<1)walk(asst,t,8);
  if(u<2.9){asst.pose(1,k<1?0.7:1.0,0.75);scene.updateMatrixWorld(true);const h=wpos(asst.arms[1].hand);W1.position.copy(h).add(V(-0.16,0.08,0.12));W1.rotation.set(0,0.15,0);W1.scale.setScalar(0.42)}
  else{const q=eio(clamp((u-2.9)/0.6));asst.pose(1,lerp(1.0,0.12,clamp((u-3.4)/0.5)),lerp(0.75,0.3,clamp((u-3.4)/0.5)));W1.position.lerpVectors(V(0.42,1.5,0.35),V(0.05,TOP+0.03,0.35),q);W1.rotation.set(-PI/2*q*0.82,0.15*(1-q),0);W1.scale.setScalar(0.42)}
  scene.updateMatrixWorld(true);tag('a','助手','',above(asst,0.05,0.49),0.4,1);tag('b','受付の人','',above(clerk,0,0.49),1.0,1);
  if(u>4.0){L.a[3]=0;L.b[3]=0;bub('s',u<5.2?'道で拾いました':'急いでいるので！',V(0.08,1.72,0.3),4.0,1e9,0.72);if(u>=5.2){L.s2=L.s;delete L.s}}}
 if(id==='leave'){place();asst.g.visible=true;W1.visible=true;W1.scale.setScalar(0.42);W1.position.set(0.05,TOP+0.03,0.35);W1.rotation.set(-PI/2*0.82,0,0);
  const k=clamp((u-0.7)/2.2);asst.g.rotation.y=lerp(AY,PI*0.9,eio(clamp((u-0.2)/0.6)));asst.g.position.x=1.0+2.6*k*k;if(u>0.6)walk(asst,t,10);
  clerk.head.rotation.z=0.1;clerk.pose(1,0.5+0.3*eout(u),0.9);scene.updateMatrixWorld(true);tag('n','連絡先：なし','red',V(0.75,0.72,0.9),0.9,0.95);if(u>1.6)bub('s','えっ…',above(clerk,0.45,0.32),1.6,1e9,0.9)}
 if(id==='inside'){W0.visible=true;const k=eio(clamp((u-1.1)/0.6));W0.scale.setScalar(lerp(1.25,0.85,k));W0.position.set(0,lerp(1.3,1.78,k),0);W0.rotation.set(0,0.3*Math.sin(t*1.1),0);
  const pop=(o,at,x,y)=>{o.visible=u>at;const q=back((u-at)/0.4);o.scale.setScalar(Math.max(0.001,q)*0.9);o.position.set(lerp(0,x,eout((u-at)/0.5)),lerp(1.7,y,eout((u-at)/0.5)),0.3);o.rotation.set(0,0.2*Math.sin(t*1.3+x),0)};
  pop(big.card,1.7,-0.55,1.08);pop(big.memo,3.0,0.27,1.05);pop(big.key,4.1,0.8,1.08);
  tag('a','持ち主の名刺','y',V(-0.55,0.62,0.3),1.85,0.85);tag('b','買い物メモ','',V(0.27,0.62,0.3),3.1,0.75);tag('c','鍵','',V(0.8,0.62,0.3),4.2,0.85)}
 if(id==='two'){[[W0,-0.63,0.85],[W1,0.63,2.6]].forEach(([w,x,at])=>{w.visible=u>at-0.05;w.scale.setScalar(Math.max(0.001,back((u-at)/0.35))*1.05);w.position.set(x,1.35+0.03*Math.sin(t*2+x),0);w.rotation.set(0,-0.18*Math.sign(x)+0.08*Math.sin(t*1.5),0)});
  tag('a','お金なし','',V(-0.63,0.78,0.1),1.0,1);tag('b','約13ドル入り','y',V(0.63,0.78,0.1),2.8,1)}
 if(id==='mail'||id==='why'){place()}
 if(id==='mail'){W1.visible=true;hold(clerk,W1,0.42,0.35);clerk.head.rotation.z=0.12;env.visible=u>2.0;const k=eio(clamp((u-2.0)/1.4));env.scale.setScalar(Math.max(0.001,back((u-2.0)/0.3)));env.position.set(lerp(-0.2,0.8,k),lerp(1.6,1.95,k)+0.35*Math.sin(PI*k),0.4);env.rotation.set(0,0.2*Math.sin(t*2),0.12*Math.sin(t*4));
  scene.updateMatrixWorld(true);bub('s','持ち主に連絡しよう',above(clerk,0.85,0.18),1.2,2.6,0.72);tag('n','メールが来たら 1件','y',V(0.78,1.58,0.4),3.1,0.8)}
 if(id==='predict'){desk.visible=hands.visible=W1.visible=true;sign.visible=true;W1.scale.setScalar(0.75);
  W1.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,0,1),V(1,0,0),V(0,1,0)));W1.position.set(0.1,TOP+0.05,0);
  tag('a','連絡する？','',V(0.6,1.2,-0.3),2.5,0.9);tag('b','黙っておく？','',V(0.6,1.2,0.3),3.2,0.9)}
 if(id==='result'){st.visible=true;bars[2].visible=false;const v0=40*eout((u-3.4)/0.7),v1=51*eout((u-5.4)/0.8);setBar(bars[0],-0.62,v0);setBar(bars[1],0.62,v1);
  L.v0=['40%','',V(-0.62,BASE+40*BS+0.2,0.3),eout((u-3.65)/0.2),0,1.35*back((u-3.65)/0.3)];L.v1=['51%','y',V(0.62,BASE+51*BS+0.2,0.3),eout((u-5.9)/0.2),0,1.35*back((u-5.9)/0.3)];
  tag('x0','お金なし','',V(-0.62,0.43,0.46),0.2,0.95);tag('x1','約13ドル入り','y',V(0.62,0.43,0.46),0.2,0.95);tag('c','持ち主に連絡が来た割合','',V(0,-0.35,0.5),0.5,0.9)}
 if(id==='countries'){nat.visible=true;const n=eio(clamp((u-1.5)/1.1))*40;arrows.forEach((o,i)=>{const on=clamp(n-i);o.g.scale.setScalar(Math.max(0.001,back((u-0.1-i*0.018)/0.25)));o.d.visible=on<0.5;o.a.visible=on>=0.5;o.a.scale.setScalar(0.6+0.4*back(on))});
  tag('a','▲ お金入りの方が多い 38','teal',V(-0.4,0.43,0.2),2.7,0.72);tag('b','▼ 逆 2','',V(0.95,0.43,0.2),2.9,0.72)}
 if(id==='big'){st.visible=true;const X=[-0.95,0,0.95],v=[46,61,72],at=[0.7,1.0,3.4];X.forEach((x,i)=>{setBar(bars[i],x,v[i]*eout((u-at[i])/0.7));const a=i===2?3.85:at[i]+0.3;
   L['v'+i]=[v[i]+'%',i===2?'y':'',V(x,BASE+v[i]*BS+0.2,0.3),eout((u-a)/0.2),0,1.3*back((u-a)/0.3)]});
  tag('x0','お金なし','',V(-0.95,0.43,0.46),0.2,0.85);tag('x1','約13ドル','',V(0,0.43,0.46),0.2,0.85);tag('x2','約94ドル','y',V(0.95,0.43,0.46),1.9,0.95);tag('c','アメリカ・イギリス・ポーランドの結果','',V(0,-0.35,0.5),0.8,0.8)}
 if(id==='why'){W1.visible=true;hold(clerk,W1,0.42,0.35);clerk.head.rotation.z=0.18;clerk.head.rotation.y=u>5.6?0.12*Math.sin(t*9)*Math.exp(-(u-5.6)):0;
  pile.forEach((b,i)=>{const a=2.8+i*0.09,k=eout((u-a)/0.3);b.visible=u>a;b.position.set(0.1,TOP+0.012+i*0.03+0.6*(1-k),0.2)});
  const k=eio(clamp((u-4.1)/1.4));thief.g.visible=u>4.1;thief.g.position.set(lerp(-0.95,-1.72,k),0,-1.2);thief.g.rotation.y=PI*0.68;thief.g.scale.setScalar(lerp(0.85,1.1,k));thief.pose(0,0.5,1.6);
  scene.updateMatrixWorld(true);bub('s','このまま黙っていたら…',above(clerk,0.8,0.25),3.3,5.5,0.62);tag('n','「泥棒」のような自分？','red',V(0.25,2.12,0),5.6,0.78)}
 if(id==='end'){you.g.visible=W1.visible=true;you.g.rotation.y=PI/2;hold(you,W1,0.62,0,0.6,1.15);W1.rotation.set(-0.1,0.12*Math.sin(t*1.4),0);you.head.rotation.x=0;you.head.rotation.y=0.12*Math.sin(t*1.1);
  if(cid==='end'){scene.updateMatrixWorld(true);tag('a','優しいから？','teal',V(-0.69,2.0,0.1),1.42,0.85);tag('b','泥棒に\nなりたくないから？','red',V(0.69,2.0,0.1),3.35,0.7)}}
 return L;
}
return {SHOTS,update};
}
