// Cohn, Maréchal, Tannenbaum & Zünd (2019) Civic honesty around the globe — クイズ形式
import quiz from '../../quiz.js';
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI;
const Q=quiz({q:'お金が入っていたら<br>戻ってくる割合は？',choices:['下がる','変わらない','上がる'],answer:2});

// ---------- 受付カウンターと人 ----------
const desk=new THREE.Group();scene.add(desk);
rbox(0.7,1.05,2.2,0.05,mat(0x8d6e63),V(0,0.525,0),desk);rbox(0.9,0.07,2.4,0.03,mat(0xefe6dc),V(0,1.085,0),desk);
const bell=mesh(new THREE.SphereGeometry(0.08,20,12,0,PI*2,0,PI/2),mat(0xd4af37,{metalness:.7,roughness:.25}),V(0.05,1.12,-0.75),desk);
const clerk=person({seated:false,shirt:0x264653,pants:0x2b2d42,hair:0x222222,pos:V(-0.75,0,0),rotY:PI});
const asst=person({seated:false,shirt:0xf4a261,pants:0x3d405b,hair:0x7f5539,glasses:true,pos:V(2.6,0,0),rotY:0});
const PEOPLE=[clerk,asst];

// ---------- 財布（透明な名刺入れ: 名刺・メモ・鍵） ----------
function makeWallet(money){
 const g=new THREE.Group();scene.add(g);
 const caseM=new THREE.MeshStandardMaterial({color:0xcfe8ff,transparent:true,opacity:.35,roughness:.1,metalness:0});
 const c=rbox(0.42,0.28,0.05,0.03,caseM,V(0,0,0),g);c.castShadow=false;
 rbox(0.36,0.22,0.01,0.005,mat(0xffffff),V(0,0,0.008),g);
 rbox(0.2,0.02,0.012,0.003,mat(0x333333),V(-0.04,0.05,0.012),g);rbox(0.26,0.015,0.012,0.003,mat(0x999999),V(-0.01,0.0,0.012),g);
 if(money){const bm=mat(0x7fb77e);rbox(0.34,0.17,0.012,0.004,bm,V(0.02,0.1,-0.012),g);mesh(new THREE.CircleGeometry(0.035,20),mat(0x4f8a4e),V(0.02,0.15,-0.003),g)}
 return g;
}
const W1=makeWallet(false),W2=makeWallet(true),W3=makeWallet(true);
// 中身を大きく見せる用
const card=new THREE.Group();scene.add(card);rbox(0.9,0.52,0.02,0.02,mat(0xffffff),V(0,0,0),card);
rbox(0.5,0.05,0.025,0.01,mat(0x222222),V(-0.12,0.12,0),card);rbox(0.6,0.035,0.025,0.01,mat(0x888888),V(-0.06,0.0,0),card);rbox(0.6,0.035,0.025,0.01,mat(0x2a6fdb),V(-0.06,-0.1,0),card);
const memo=new THREE.Group();scene.add(memo);rbox(0.5,0.7,0.02,0.01,mat(0xfff3b0),V(0,0,0),memo);
for(let i=0;i<4;i++)rbox(0.34,0.025,0.025,0.01,mat(0x8d99ae),V(0,0.2-i*0.13,0),memo);
const key=new THREE.Group();scene.add(key);const km=mat(0xd4af37,{metalness:.7,roughness:.3});
mesh(new THREE.TorusGeometry(0.12,0.035,12,28),km,V(0,0.22,0),key);rbox(0.06,0.42,0.03,0.01,km,V(0,-0.08,0),key);
rbox(0.1,0.04,0.03,0.01,km,V(0.06,-0.22,0),key);rbox(0.08,0.04,0.03,0.01,km,V(0.05,-0.14,0),key);
// メール（封筒）
const env=new THREE.Group();scene.add(env);rbox(0.5,0.32,0.03,0.01,mat(0xffffff),V(0,0,0),env);
for(const s of [1,-1]){const f=rbox(0.3,0.025,0.035,0.01,mat(0xe63946),V(0.12*s,0.06,0.0),env);f.rotation.z=0.5*s}
// 地球と40本のピン
const globe=new THREE.Group();scene.add(globe);
mesh(new THREE.SphereGeometry(1.1,48,32),mat(0x8ecae6,{roughness:.7}),V(0,0,0),globe);
const land=mat(0x95d5b2,{roughness:.8});
for(let i=0;i<14;i++){const a=i*2.39996,b=Math.acos(1-2*((i*0.618)%1));const m=mesh(new THREE.SphereGeometry(0.32+0.12*((i*0.37)%1),16,12),land,V(0,0,0),globe);
 m.position.setFromSphericalCoords(0.86,b,a);m.scale.set(1,0.25+0.1*((i*0.53)%1),1);m.lookAt(0,0,0)}
const pins=[...Array(40)].map((_,i)=>{const p=new THREE.Group();globe.add(p);const a=i*2.39996+0.4,b=Math.acos(1-2*(((i+0.5)/40)*0.8+0.1));
 p.position.setFromSphericalCoords(1.1,b,a);p.lookAt(0,0,0);p.rotateX(-PI/2);
 mesh(new THREE.CylinderGeometry(0.012,0.012,0.16,6),mat(0x555555),V(0,0.08,0),p);mesh(new THREE.SphereGeometry(0.045,12,8),mat(0xe63946),V(0,0.17,0),p);return p});
// 棒グラフ
const st=new THREE.Group();scene.add(st);rbox(3.0,0.1,0.9,0.05,mat(0xffffff),V(0,0.05,0),st);
const BC=[0x9aa5b1,0x7fb77e,0xe9b51e];const BS=0.028;
const bars=BC.map((c,i)=>{const b=new THREE.Group();st.add(b);rbox(0.62,1,0.62,0.08,mat(c),V(0,0.5,0),b);b.scale.set(1,0.001,1);return b});
const setBar=(b,x,v)=>{b.position.set(x,0.1,0);b.scale.set(1,Math.max(0.001,v*BS),1)};
// 299人の予想（64%が「下がる」）
const crowd=new THREE.Group();scene.add(crowd);
const NC=299,cols=23;const cg=new THREE.CapsuleGeometry(0.035,0.05,4,8),hg=new THREE.SphereGeometry(0.032,10,8);
const cm=new THREE.MeshStandardMaterial({color:0xffffff}),hm=new THREE.MeshStandardMaterial({color:0xffffff});
const cb=new THREE.InstancedMesh(cg,cm,NC),ch=new THREE.InstancedMesh(hg,hm,NC);crowd.add(cb);crowd.add(ch);
{const M=new THREE.Matrix4();for(let n=0;n<NC;n++){const r=Math.floor(n/cols),c=n%cols;const x=(c-(cols-1)/2)*0.1,z=(r-6)*0.12;M.makeTranslation(x,0.06,z);cb.setMatrixAt(n,M);M.makeTranslation(x,0.135,z);ch.setMatrixAt(n,M)}}
const order=[...Array(NC).keys()].sort((a,b)=>((a*7919)%NC)-((b*7919)%NC));const NDOWN=191; // 299人の64%
const cGray=new THREE.Color(0x9aa5b1),cRed=new THREE.Color(0xe63946);
function crowdColor(k){const m=Math.floor(NDOWN*k);order.forEach((n,j)=>{const c=j<m?cRed:cGray;cb.setColorAt(n,c);ch.setColorAt(n,c)});cb.instanceColor.needsUpdate=ch.instanceColor.needsUpdate=true}
crowdColor(0);

// ---------- helpers ----------
function standPose(P){P.head.rotation.set(0,0,0);P.pose(0,0.5,1.0);P.pose(1,0.5,1.0);P.g.position.y=0}
function walk(P,t,f=8){P.g.position.y=0.03*Math.abs(Math.sin(t*f));P.pose(0,0.5+0.4*Math.sin(t*f),0.9);P.pose(1,0.5-0.4*Math.sin(t*f),0.9)}
const onDesk=V(0.15,1.14,0.1);

const SHOTS={
 // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(0.6,2.3,4.6),V(0.1,1.2,0),V(0.5,2.1,4.0),V(0.1,1.2,0),'dark',40],
 q:[V(0.5,2.1,4.0),V(0.1,1.2,0),V(0.7,2.2,4.6),V(0.1,1.2,0),'dark',40],
 world:[V(0,1.3,6.8),V(0,1.25,0),V(0,1.3,6.0),V(0,1.25,0),'sky',36],
 drop:[V(1.2,2.3,9.0),V(0.6,1.25,0),V(0.9,2.2,8.4),V(0.4,1.25,0),'cream',38],
 leave:[V(0.9,2.2,8.4),V(0.4,1.25,0),V(1.4,2.3,9.4),V(1.0,1.25,0),'cream',38],
 inside:[V(0,1.3,5.6),V(0,1.25,0),V(0,1.3,5.1),V(0,1.25,0),'mint',38],
 mail:[V(-0.2,2.2,8.4),V(0,1.55,0),V(0,2.3,7.8),V(0.1,1.7,0),'lav',40],
 two:[V(0,1.5,4.2),V(0,1.25,0),V(0,1.45,3.8),V(0,1.25,0),'rose',38],
 count:[V(0.6,2.1,4.2),V(0.1,1.2,0),V(0.5,2.0,3.8),V(0.1,1.2,0),'dark',38],
 reveal:[V(0.3,1.5,3.8),V(0.1,1.25,0),V(0.2,1.45,3.5),V(0.1,1.25,0),'mint',38],
 bars:[V(0,2.2,8.6),V(0,1.25,0),V(0,2.1,8.2),V(0,1.25,0),'mint',36],
 big:[V(0,2.2,8.6),V(0,1.25,0),V(0,2.1,8.2),V(0,1.25,0),'sky',36],
 guess:[V(0,3.6,3.8),V(0,0,0.1),V(0,3.2,3.3),V(0,0,0.1),'gray',40],
 why:[V(-0.1,2.2,6.6),V(-0.4,1.55,0),V(-0.2,2.1,6.0),V(-0.5,1.55,0),'lav',40],
 end:[V(0.5,2.1,4.0),V(0.1,1.2,0),V(0.4,1.9,3.4),V(0.1,1.2,0),'dark',40],
};
const MODE={hook:'start',q:'ask',world:'strip',drop:'strip',leave:'strip',inside:'strip',mail:'strip',two:'strip',count:'count',reveal:'reveal'};

function update(id,u,t,s){
 const L={};
 Q.frame(MODE[id]||'off',u,s,{revealAt:0.8,qAt:0.9});
 for(const P of PEOPLE){P.g.visible=true;standPose(P)}
 clerk.g.position.set(-0.75,0,0);clerk.g.rotation.y=PI;asst.g.position.set(2.6,0,0);asst.g.rotation.y=0;asst.g.visible=false;
 desk.visible=true;[W1,W2,W3].forEach(w=>{w.visible=false;w.rotation.set(0,0,0);w.scale.setScalar(1)});
 [card,memo,key,env,globe,st,crowd].forEach(o=>o.visible=false);bars.forEach(b=>b.visible=true);
 const tag=(k,txt,cls,w,at,sc=1,until=1e9)=>{L[k]=[txt,cls,w,u<until?eout((u-at)/0.22):0,0,sc*back((u-at)/0.32)]};
 const bub=(k,txt,w,at,until=1e9)=>{L[k]=[txt,'',w,u<until?eout((u-at)/0.2):0,0,back((u-at)/0.3),true]};
 const scene3=on=>{desk.visible=on;clerk.g.visible=on};

 if(id==='hook'||id==='q'||id==='count'||id==='end'){// カウンターの上の財布
  W2.visible=true;const k=id==='hook'?clamp(u/0.7):1;const y=lerp(2.6,onDesk.y,k*k);W2.position.set(onDesk.x,y,onDesk.z);
  W2.rotation.set(-PI/2*k+(id==='hook'?(1-k)*4:0),0,0.3+(id==='hook'?(1-k)*3:0));
  if(id==='q'||id==='count'){W2.rotation.set(-PI/2+0.25,0,0.3+0.15*Math.sin(t*1.2));W2.position.y=onDesk.y+0.08}
  if(id==='end'){W2.rotation.set(-PI/2+0.2,0,t*0.8);W2.position.y=onDesk.y+0.12+0.03*Math.sin(t*3);tag('q','？','y',V(0.15,1.55,0.1),0.8,1.4)}}
 if(id==='world'){scene3(false);globe.visible=true;globe.position.set(0,1.25,0);globe.rotation.set(0.35,t*0.5,0);
  pins.forEach((p,i)=>p.scale.setScalar(Math.max(0.001,back((u-0.4-i*0.04)/0.25))));
  tag('n','40か国','y',V(0,0.0,0.6),1.0,1.1)}
 if(id==='drop'){asst.g.visible=true;const k=eio(clamp(u/1.3));asst.g.position.x=lerp(2.6,0.75,k);if(k<1)walk(asst,t,9);
  if(u>1.3){asst.pose(1,1.3,0.2)}
  W1.visible=true;if(u<1.4){const h=wpos(asst.arms[1].hand);W1.position.copy(h).add(V(-0.1,-0.1,0));W1.rotation.set(0,PI/2,0)}
  else{const k2=eio(clamp((u-1.4)/0.5));W1.position.lerpVectors(V(0.6,1.25,0.33),onDesk,k2);W1.rotation.set(-PI/2*k2,0,0.3*k2)}
  clerk.head.rotation.z=-0.15;
  tag('a','研究者','',wpos(asst.head).add(V(0,0.55,0)),0.3,1.0);tag('b','受付の人','',wpos(clerk.head).add(V(0,0.55,0)),0.6,1.0)}
 if(id==='leave'){asst.g.visible=true;W1.visible=true;W1.position.copy(onDesk);W1.rotation.set(-PI/2,0,0.3);
  if(u<1.9){asst.g.position.x=0.75;asst.head.rotation.z=0.1*Math.sin(t*6);bub('s','急いでるので！',wpos(asst.head).add(V(0.6,0.15,0)),0.2,1.9)}
  else{const k=eio(clamp((u-1.9)/1.6));asst.g.rotation.y=PI;asst.g.position.x=lerp(0.75,3.4,k);walk(asst,t,10)}
  tag('n','連絡先なし','red',V(1.6,0.35,0.5),2.2,0.85);clerk.head.rotation.z=-0.1*Math.sin(t*2)}
 if(id==='inside'){scene3(false);
  card.visible=memo.visible=key.visible=true;
  const pop=(o,at,x)=>{const k=back((u-at)/0.35);o.scale.setScalar(Math.max(0.001,k)*0.8);o.position.set(x,1.3+0.04*Math.sin(t*2+x),0);o.rotation.set(0,0.25*Math.sin(t*0.9+x),0.05*x)};
  pop(card,0.6,-0.62);pop(memo,1.5,0.12);pop(key,2.3,0.72);
  tag('a','名刺','',V(-0.62,0.85,0),0.8,1.1);tag('b','買い物メモ','',V(0.12,0.75,0),1.6,1.1);tag('c','鍵','',V(0.72,0.75,0),2.4,1.1);
  tag('m','名前とメールアドレス','y',V(-0.5,1.78,0),1.0,0.85)}
 if(id==='mail'){W1.visible=true;W1.position.copy(onDesk);W1.rotation.set(-PI/2,0,0.3);clerk.pose(0,1.2,0.6);clerk.pose(1,1.2,0.6);
  env.visible=u>1.0;const k=eio(clamp((u-1.0)/1.6));env.position.set(lerp(-0.6,1.0,k),lerp(1.4,2.3,k)+0.6*Math.sin(PI*k),lerp(0.2,0.3,k));env.rotation.set(0,0,0.3*Math.sin(t*4));
  bub('s','落とし物ですよ',wpos(clerk.head).add(V(0.85,0.05,0)),0.4);tag('n','戻ってきた！','y',V(1.0,2.75,0.3),2.6,1.0)}
 if(id==='two'){clerk.g.visible=false;W1.visible=W2.visible=true;W1.position.set(-0.34,1.3,0.3);W2.position.set(0.34,1.3,0.3);
  W1.rotation.set(0,0.2*Math.sin(t),0);W2.rotation.set(0,-0.2*Math.sin(t),0);
  W1.scale.setScalar(Math.max(0.001,back((u-0.4)/0.3))*1.2);W2.scale.setScalar(Math.max(0.001,back((u-1.4)/0.3))*1.2);
  tag('a','お金なし','',V(-0.34,1.0,0.3),0.6,0.9);tag('b','約13ドル','y',V(0.34,1.0,0.3),1.6,0.9);
  tag('n','17,303個','red',V(0,1.62,0.3),2.6,1.0)}
 if(id==='reveal'){clerk.g.visible=false;W2.visible=true;W2.position.set(0.1,1.25,0.3);W2.rotation.set(0,t*1.2,0);W2.scale.setScalar(1.3)}
 if(id==='bars'||id==='big'){scene3(false);st.visible=true;st.position.set(0,0,0);
  if(id==='bars'){bars[2].visible=false;setBar(bars[0],-0.45,40*eout((u-0.6)/0.6));setBar(bars[1],0.45,51*eout((u-1.0)/0.6));
   L.v0=['40%','',V(-0.45,0.1+40*BS+0.3,0.3),eout((u-0.9)/0.2),0,back((u-0.9)/0.3)];L.v1=['51%','y',V(0.45,0.1+51*BS+0.3,0.3),eout((u-1.3)/0.2),0,back((u-1.3)/0.3)];
   tag('x0','お金なし','',V(-0.45,-0.28,0.4),0.3,0.8);tag('x1','約13ドル入り','y',V(0.45,-0.28,0.4),0.3,0.8);
   tag('c','40か国中 38か国で','red',V(0,2.45,0.3),3.0,0.9)}
  else{const X=[-0.9,0,0.9],v=[46,61,72];X.forEach((x,i)=>{setBar(bars[i],x,v[i]*eout((u-0.4-i*0.25-(i===2?2.4:0))/0.6))});
   ['46%','61%','72%'].forEach((s_,i)=>{const at=i===2?3.2:1.0+i*0.25;L['v'+i]=[s_,i===2?'y':'',V(X[i],0.1+v[i]*BS+0.3,0.3),eout((u-at)/0.2),0,back((u-at)/0.3)]});
   tag('x0','なし','',V(-0.9,-0.28,0.4),0.3,0.8);tag('x1','約13ドル','',V(0,-0.28,0.4),0.3,0.8);tag('x2','約94ドル','y',V(0.9,-0.28,0.4),0.3,0.8);
   tag('c','アメリカ・イギリス・ポーランド','',V(0,2.75,0.3),0.6,0.7)}}
 if(id==='guess'){scene3(false);crowd.visible=true;crowd.position.set(0,0,0);crowdColor(eio(clamp((u-1.6)/1.8)));
  tag('n','アメリカの299人','',V(0,0.3,-0.9),0.4,1.0);tag('p','64%が\n「戻らない」と予想','red',V(0,0.3,0.7),3.0,1.1)}
 if(id==='why'){W2.visible=true;clerk.pose(0,1.3,0.4);clerk.pose(1,1.3,0.4);const h=wpos(clerk.arms[0].hand);W2.position.copy(h).add(V(0.2,0.05,0.25));W2.rotation.set(0,PI/2,0);
  clerk.head.rotation.z=0.12*Math.sin(t*1.5);bub('s','返さないと泥棒？',wpos(clerk.head).add(V(1.0,0.0,0)),0.8)}
 return L;
}
return {SHOTS,update};
}
