// Roediger & McDermott (1995) — 「見ている人が試されていた」型。10個の言葉を見せ、出していない「眠る」を聞く（最後に種明かし）
await document.fonts.load('900 40px JP');
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,person}=K;
const PI=Math.PI;
const WORDS=['ベッド','休む','起きる','疲れた','夢','毛布','いびき','うとうと','あくび','やすらぎ'];
const group=()=>{const g=new THREE.Group();scene.add(g);return g};
// ---------- 言葉のカード（幅2.4×高さ0.8） ----------
function card(txt,{fg='#111',bg='#ffffff',edge=0x222222}={}){
 const g=new THREE.Group(),c=document.createElement('canvas');c.width=960;c.height=320;const x=c.getContext('2d');
 x.fillStyle=bg;x.fillRect(0,0,960,320);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
 x.font=`900 ${Math.min(230,Math.floor(860/txt.length))}px JP`;x.fillText(txt,480,168);
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;
 rbox(2.56,0.96,0.12,0.055,mat(edge),V(0,0,0),g);
 const p=new THREE.Mesh(new THREE.PlaneGeometry(2.4,0.8),new THREE.MeshBasicMaterial({map:tx,toneMapped:false,fog:false}));p.position.z=0.065;g.add(p);
 return g}
function ring(color){return mesh(new THREE.TorusGeometry(0.5,0.09,16,64),mat(color),V(0,0,0))}
function cross(color,L=1.2,r=0.09){const g=new THREE.Group(),m=mat(color);for(const s of [-1,1])mesh(new THREE.CapsuleGeometry(r,L,8,16),m,V(0,0,0),g).rotation.z=s*PI/4;scene.add(g);return g}

// ---------- 人 ----------
const lipM=mat(0x7a2f35,{roughness:.5});
function face(Q,brow,pants,seated){Q.brows=[];const bm=mat(brow);
 for(const z of [-0.12,0.12]){const b=mesh(new THREE.CapsuleGeometry(0.014,0.075,4,8),bm,V(-0.335,0.15,z),Q.head);b.rotation.x=PI/2+(z>0?1:-1)*0.12;Q.brows.push(b)}
 Q.mouth=mesh(new THREE.SphereGeometry(0.05,20,12),lipM,V(-0.325,-0.14,0),Q.head);Q.mouth.scale.set(0.3,0.25,1);
 mesh(new THREE.SphereGeometry(0.035,16,12),Q.headM,V(-0.36,-0.04,0),Q.head);
 for(const z of [-1,1]){const e=mesh(new THREE.SphereGeometry(0.075,16,12),Q.headM,V(0.02,-0.02,0.355*z),Q.head);e.scale.set(0.8,1.1,0.45)}
 if(!seated)mesh(new THREE.SphereGeometry(0.318,32,20),mat(pants),V(0,0.915,0),Q.g).scale.set(1,0.76,1)}
const eyes=(Q,k)=>Q.eyes.forEach(e=>e.scale.y=1.2*k);
const H=person({seated:false,shirt:0x2a9d8f,pants:0x3d405b,hair:0x3a2a1a,rotY:PI/2});face(H,0x3a2a1a,0x3d405b);
const S=person({shirt:0xf4a261,pants:0x3d5a80,hair:0x5a3a22,rotY:PI/2});face(S,0x5a3a22,0x3d5a80,true);
const wood=mat(0xa47148),white=mat(0xfaf6ee),navy=mat(0x3d5a80),red=mat(0xe07a5f),yel=mat(0xffd166),metal=mat(0xb8c0cc,{metalness:.6,roughness:.3});
const chair=new THREE.Group();S.g.add(chair);
rbox(0.8,0.12,0.86,0.05,wood,V(0.0,0.64,0),chair);rbox(0.12,1.0,0.86,0.05,wood,V(0.42,1.15,0),chair);
for(const x of [-0.3,0.3])for(const z of [-0.34,0.34])limb(V(x,0.6,z),V(x,0.03,z),0.04,wood,chair);

// ---------- 言葉ごとの小道具 ----------
const props=WORDS.map(group);
{const g=props[0];rbox(1.7,0.35,2.6,0.08,wood,V(0,0.35,0),g);rbox(1.6,0.3,2.5,0.13,white,V(0,0.62,0),g);rbox(1.8,1.35,0.14,0.07,wood,V(0,0.7,-1.35),g);
 rbox(1.05,0.24,0.55,0.11,mat(0xffffff),V(0,0.86,-0.88),g);rbox(1.7,0.22,1.6,0.1,navy,V(0,0.75,0.45),g);rbox(1.72,0.1,0.35,0.05,white,V(0,0.85,-0.3),g);g.rotation.y=-0.55}
const clock=new THREE.Group();{const g=props[2];g.add(clock);clock.position.y=1.05;
 const b=mesh(new THREE.CylinderGeometry(0.78,0.78,0.42,48),red,V(0,0,0),clock);b.rotation.x=PI/2;const f=mesh(new THREE.CylinderGeometry(0.66,0.66,0.05,48),white,V(0,0,0.21),clock);f.rotation.x=PI/2;
 const ink=mat(0x222222);limb(V(0,0,0.27),V(0,0.46,0.27),0.035,ink,clock);limb(V(0,0,0.27),V(-0.22,-0.24,0.27),0.045,ink,clock);
 for(let i=0;i<12;i++){const a=i*PI/6;mesh(new THREE.SphereGeometry(0.035,10,8),ink,V(Math.sin(a)*0.56,Math.cos(a)*0.56,0.25),clock)}
 for(const s of [-1,1]){const h=mesh(new THREE.SphereGeometry(0.3,28,16,0,PI*2,0,PI/2),yel,V(0.48*s,0.72,0),clock);h.rotation.z=-0.55*s;limb(V(0.4*s,-0.6,0),V(0.58*s,-0.95,0),0.07,ink,clock)}}
const drops=[];{const g=props[3];for(let i=0;i<3;i++){const d=mesh(new THREE.SphereGeometry(0.065,16,12),mat(0x5fa8d3,{roughness:.2}),V(0,0,0),g);d.scale.y=1.5;drops.push(d)}}
const stars=[];{const g=props[4];const cm=mat(0xffffff,{roughness:.9});for(const [x,y,r] of [[0,0.95,0.55],[-0.55,0.85,0.4],[0.58,0.85,0.42],[0.25,1.25,0.42],[-0.28,1.22,0.36]])mesh(new THREE.SphereGeometry(r,32,20),cm,V(x,y,0),g);
 for(const [x,y,r] of [[-0.2,0.24,0.13],[-0.36,0.08,0.08]])mesh(new THREE.SphereGeometry(r,20,14),cm,V(x,y,0.2),g);
 const sh=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?0.11:0.25,a=i*PI/5;sh[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
 const sg=new THREE.ExtrudeGeometry(sh,{depth:0.07,bevelSize:0.02,bevelThickness:0.02,bevelSegments:2});
 for(const [x,y,s] of [[0,1.0,1.3],[-0.55,1.0,.7],[0.55,1.05,.8]]){const m=mesh(sg,yel,V(x,y,0.55),g);m.scale.setScalar(s);stars.push(m)}}
{const g=props[5];[0x3d5a80,0xe07a5f,0x81b29a].forEach((c,i)=>{rbox(1.8-0.08*i,0.36,1.2,0.16,mat(c,{roughness:.95}),V(0,0.2+i*0.37,0),g);for(const x of [-0.5,0.5])rbox(0.12,0.37,1.21,0.03,white,V(x,0.2+i*0.37,0),g)});g.rotation.y=-0.35}
const waves=[];{const g=props[6];for(let i=0;i<3;i++){const w=mesh(new THREE.TorusGeometry(0.3,0.03,10,48),mat(0xffd166,{transparent:true}),V(0,0,0),g);w.castShadow=false;waves.push(w)}}
const flame=new THREE.Group();{const g=props[9];mesh(new THREE.CylinderGeometry(0.7,0.55,0.12,40),wood,V(0,0.1,0),g);mesh(new THREE.CylinderGeometry(0.3,0.3,0.85,32),white,V(0,0.58,0),g);limb(V(0,1,0),V(0,1.1,0),0.015,mat(0x222222),g);
 g.add(flame);flame.position.y=1.12;const f=mesh(new THREE.SphereGeometry(0.12,24,16),mat(0xffb347,{emissive:0xff8c1a,emissiveIntensity:1.6}),V(0,0.14,0),flame);f.scale.y=1.8;f.castShadow=false;
 const l=new THREE.PointLight(0xffb066,5,6);l.position.set(0,0.3,0.4);flame.add(l);
 for(const s of [-1,1])for(let i=0;i<3;i++){const e=mesh(new THREE.SphereGeometry(0.16,20,12),mat(0x81b29a),V(s*(0.72+i*0.2),0.25+i*0.22,0),g);e.scale.set(1.3,0.35,0.7);e.rotation.z=s*0.7}}
const cards=WORDS.map(w=>{const c=card(w);scene.add(c);return c});
const lure=card('眠る',{bg:'#ffe14d'});scene.add(lure);
const qcards=WORDS.map(()=>{const c=card('？',{bg:'#ffe14d'});scene.add(c);return c});
const maru=ring(0x2a9d8f),batsu=cross(0xe63946);
// ---------- 1995年の教室 ----------
const cls=group(),pupils=[];
[0xe07a5f,0x3d5a80,0x81b29a,0xf4a261,0x6d6875,0x5fa8d3,0x2a9d8f,0xc08497,0x8d99ae].forEach((c,i)=>{const x=((i%3)-1)*1.35,z=-Math.floor(i/3)*1.9;
 const Q=person({parent:cls,shirt:c,pants:0x3d405b,hair:[0x3a2a1a,0xb8935a,0x151515,0x6b4226][i%4],pos:V(x,0,z),rotY:PI/2});face(Q,0x3a2a1a,0,true);pupils.push(Q);
 rbox(0.7,0.1,0.6,0.04,wood,V(x,0.6,z-0.02),cls);rbox(1.05,0.07,0.5,0.03,mat(0xd6b48c),V(x,1.0,z+0.68),cls);for(const s of [-0.45,0.45])limb(V(x+s,0.97,z+0.68),V(x+s,0.03,z+0.68),0.03,metal,cls);rbox(0.34,0.02,0.4,0.008,white,V(x,1.05,z+0.68),cls)});
const deck=new THREE.Group();cls.add(deck);deck.position.set(0,1.0,2.35);
rbox(1.5,0.1,0.8,0.04,wood,V(0,-0.05,0),deck);for(const x of [-0.65,0.65])limb(V(x,-0.1,0),V(x,-0.97,0),0.05,wood,deck);
rbox(1.15,0.62,0.3,0.07,mat(0x33415c),V(0,0.32,0),deck);rbox(0.6,0.32,0.04,0.03,white,V(0,0.36,0.15),deck);const reels=[];
for(const x of [-0.14,0.14]){const r=new THREE.Group();r.position.set(x,0.36,0.18);deck.add(r);mesh(new THREE.TorusGeometry(0.07,0.022,8,24),mat(0x222222),V(0,0,0),r);rbox(0.13,0.025,0.02,0.008,mat(0x222222),V(0,0,0),r);reels.push(r)}
for(const x of [-0.44,0.44]){const c=mesh(new THREE.CylinderGeometry(0.1,0.1,0.04,24),metal,V(x,0.36,0.15),deck);c.rotation.x=PI/2}
const cwaves=[0,1,2].map(()=>{const w=mesh(new THREE.TorusGeometry(0.4,0.025,10,56),mat(0xffd166,{transparent:true}),V(0,0,0),cls);w.castShadow=false;return w});
// ---------- 仲間の言葉（論文の付録「needle」のリストから） ----------
const web=group();const NB=['糸','ピン','縫う','とがった','注射','編みもの'].map(w=>{const c=card(w);c.scale.setScalar(0.5);web.add(c);return c});
const NP=[[-0.7,1.3],[0.7,1.3],[-0.7,0.78],[0.7,0.78],[-0.7,-0.5],[0.7,-0.5]];
const lines=NP.map(([x,y])=>limb(V(0,0.14,-0.1),V(x,y,-0.1),0.022,mat(0x8d99ae),web));
const needle=card('針',{bg:'#ffe14d'});web.add(needle);web.position.y=1.5;
// ---------- 解答用紙 ----------
const desk=group();rbox(1.7,0.1,0.75,0.04,mat(0xd6b48c),V(0,1.02,0.95),desk);for(const x of [-0.75,0.75])limb(V(x,1,0.95),V(x,0.03,0.95),0.04,metal,desk);
rbox(0.62,0.02,0.5,0.008,white,V(0,1.09,1.0),desk);for(let i=0;i<4;i++)rbox(0.45,0.008,0.015,0.003,mat(0x8d99ae),V(0,1.105,0.85+i*0.1),desk);
const pen=limb(V(0,-0.02,0),V(0.04,-0.26,0.0),0.02,yel,S.arms[1].hand);
// ---------- 棒グラフ ----------
const bars=group();const bar=(x,c)=>{const g=new THREE.Group();g.position.set(x,0.1,0);bars.add(g);rbox(0.72,1,0.72,0.03,mat(c),V(0,0.5,0),g);return g};
rbox(2.5,0.1,1.1,0.04,white,V(0,0.05,0),bars);const B1=bar(-0.58,0xe63946),B2=bar(0.58,0x2a9d8f);const HT=p=>p/55*1.5;
// ---------- 思い出の写真 ----------
const pics=[];[[-0.82,2.55,0x5fa8d3,0x81b29a],[0.82,2.55,0xffb4a2,0xe07a5f],[-0.95,1.6,0xffd166,0x6a994e],[0.95,1.6,0xb8c0ff,0x3d5a80]].forEach(([x,y,a,b],i)=>{const g=group();g.position.set(x,y,0.1);rbox(0.74,0.74,0.05,0.02,mat(0xffffff),V(0,0,0),g);
 const pic=new THREE.Group();g.add(pic);rbox(0.6,0.5,0.02,0.008,mat(a),V(0,0.05,0.03),pic);rbox(0.6,0.18,0.02,0.008,mat(b),V(0,-0.11,0.04),pic);
 mesh(new THREE.SphereGeometry(0.06,16,12),i%2?white:yel,V(0.17,0.18,0.04),pic).scale.z=0.4;
 for(const s of [-0.1,0.06]){mesh(new THREE.SphereGeometry(0.045,14,10),mat(0xffdcbf),V(s,0.03,0.06),pic).scale.z=0.5;mesh(new THREE.CapsuleGeometry(0.04,0.08,4,10),mat(s<0?0xe63946:0x2a9d8f),V(s,-0.07,0.06),pic).scale.z=0.5}
 const q=card('？',{bg:'#ffffff',edge:0xffffff});q.scale.setScalar(0.62);q.position.z=0.05;
 const mask=new THREE.Group();g.add(mask);q.scale.set(0.27,0.7,0.5);mask.add(q);q.children[1].scale.x=1.0;q.children[1].material.map.repeat.set(0.36,1);q.children[1].material.map.offset.set(0.32,0);
 pics.push({g,pic,q:mask,x,y})});

const bgs=['sky','cream','rose','lav','sky','mint','cream','rose','sky','dark'];
const F=V(0,1.75,9.6),T=V(0,1.75,0);
const SHOTS={hook:[V(0,2.0,10.2),V(0,1.75,0),V(0,2.0,9.2),V(0,1.75,0),'dark',34]};
WORDS.forEach((w,i)=>SHOTS['w'+i]=[V(0,2.1,8.6),V(0,1.6,0),V(0,2.05,8.2),V(0,1.6,0),bgs[i],34]);
Object.assign(SHOTS,{
 q1:[F,T,V(0,1.75,9.3),T,'mint',34],q2:[F,T,V(0,1.75,8.9),T,'dark',34],
 exp:[V(3.0,4.4,11.4),V(0,1.35,0),V(2.0,4.0,10.8),V(0,1.35,0.2),'cream',34],
 web:[V(0,1.75,9.2),V(0,1.8,0),V(0,1.75,8.8),V(0,1.8,0),'lav',34],
 predict:[V(1.1,2.5,8.6),V(0,1.8,0),V(0.8,2.4,8.2),V(0,1.8,0),'sky',34],
 result:[V(1.8,2.5,10),V(0,0.85,0),V(1.3,2.3,9.4),V(0,0.85,0),'rose',34],
 result2:[V(1.3,2.3,9.4),V(0,0.85,0),V(1.0,2.2,9.1),V(0,0.85,0),'rose',34],
 twist:[V(0,1.75,10.4),T,V(0,1.75,10.4),T,'dark',34],
 why:[V(0,1.9,9.2),T,V(0,1.9,8.9),T,'lav',34],
 end:[V(0,1.9,9.4),T,V(0,1.9,8.9),T,'dark',34]});
const pop=(o,u,a,s=1)=>{o.visible=u>=a;o.scale.setScalar(Math.max(0.001,s*back((u-a)/0.28)))};
const all=[H.g,S.g,...props,...cards,...qcards,lure,maru,batsu,cls,web,desk,bars,...pics.map(p=>p.g)];
const wave=(ws,u,o,r=1)=>ws.forEach((w,i)=>{const k=((u*1.1+i/3)%1);w.position.copy(o);w.position.z+=k*0.5;w.scale.setScalar((0.4+k*1.9)*r);w.material.opacity=0.9*(1-k)});

function reset(Q){Q.g.position.set(0,0,0);Q.g.scale.setScalar(1);Q.head.rotation.set(0,0,0);Q.pose(0,0.12,0.15);Q.pose(1,0.12,0.15);eyes(Q,1);Q.mouth.scale.set(0.3,0.25,1);Q.brows.forEach(b=>b.position.y=0.15)}
function update(id,u,t,s){
 const L={};all.forEach(o=>o.visible=false);reset(H);reset(S);S.g.rotation.y=PI/2;pen.visible=false;cwaves.forEach(w=>w.visible=false);
 if(id==='hook'){H.g.visible=true;H.pose(0,1.0,1.3);H.pose(1,1.0,1.3);H.mouth.scale.set(0.3,0.3+0.6*Math.abs(Math.sin(t*10)*Math.sin(t*4+1)),1);
  qcards.forEach((c,i)=>{c.visible=true;const a=i*PI/5+0.9*u+0.3,q=eout((u+0.5)/0.6);c.scale.setScalar(0.36);c.position.set(Math.sin(a)*1.25*q,1.62-0.66*Math.cos(a)*q,Math.cos(a)*1.25);c.rotation.set(0,0,0.08*Math.sin(t*2+i))})}
 const m=/^w(\d)$/.exec(id);
 if(m){const i=+m[1],c=cards[i];H.g.scale.setScalar(0.88);props[i].visible=true;props[i].scale.setScalar(Math.max(0.001,0.7+0.3*back(u/0.25)));
  pop(c,u+0.1,0,0.98);c.position.set(0,2.75,0.3);c.rotation.set(0,0,0.03*(i%2?1:-1));
  if(i===1){S.g.visible=true;S.g.rotation.y=PI/2-0.45;S.pose(0,0.45,0.8);S.pose(1,0.45,0.8);S.head.rotation.z=-0.12}
  if(i===2)clock.rotation.z=0.09*Math.sin(t*55);
  if(i===3){H.g.visible=true;H.head.rotation.z=0.42;H.pose(0,0.35,0.1);H.pose(1,0.35,0.1);eyes(H,0.4);H.brows.forEach(b=>b.position.y=0.12);drops.forEach((d,j)=>d.position.set([0.46,-0.46,0.52][j],2.0-0.5*((u*0.9+j*0.33)%1),0.2))}
  if(i===4)stars.forEach((q,j)=>q.rotation.z=0.25*Math.sin(t*5+j));
  if(i===6){H.g.visible=true;H.head.rotation.z=-0.2;eyes(H,0.12);H.mouth.scale.set(0.3,0.9+0.5*Math.sin(t*9),1.2);wave(waves,u,V(0,1.64,0.45),0.8)}
  if(i===7){S.g.visible=true;S.g.rotation.y=PI/2-0.45;eyes(S,0.12);S.head.rotation.z=0.15+0.25*Math.abs(Math.sin(u*4))}
  if(i===8){H.g.visible=true;H.head.rotation.z=-0.15;eyes(H,0.15);const k=eout(u/0.35);H.mouth.scale.set(0.35,0.3+2.0*k,1.5);H.pose(0,2.6*k,0.5);H.pose(1,0.12,0.15);H.brows.forEach(b=>b.position.y=0.19)}
  if(i===9){flame.scale.set(1+0.06*Math.sin(t*13),1+0.1*Math.sin(t*9),1)}}
 if(id==='q1'||id==='q2'){H.g.visible=true;const c=id==='q1'?cards[6]:lure,at=id==='q1'?1.0:0.72;
  pop(c,u,at,0.95);c.position.set(0,2.42,0.3);c.rotation.set(0,0,0);H.g.position.set(0,-0.6,0);H.head.rotation.x=0.12*Math.sin(t*2.5);
  H.pose(0,1.0,1.5);H.pose(1,0.12,0.15);
  if(id==='q1'){pop(maru,u,s.len-0.8,0.55);maru.position.set(0.9,1.4,0.5);L.a=['あった','teal',V(-0.9,1.4,0.5),eout((u-s.len+0.8)/0.2),0,1.5*back((u-s.len+0.8)/0.3)]}
  else{L.a=['あった','teal',V(-0.92,1.35,0.5),eout((u-1.4)/0.2),0,1.5*back((u-1.4)/0.3)+0.05*Math.sin(t*8)];L.b=['なかった','red',V(0.92,1.35,0.5),eout((u-1.6)/0.2),0,1.5*back((u-1.6)/0.3)+0.05*Math.sin(t*8+PI)]}}
 if(id==='exp'){cls.visible=true;pupils.forEach((Q,i)=>{reset2(Q,t,i)});reels.forEach(r=>r.rotation.z=-t*4);const on=u>1.0;cwaves.forEach(w=>w.visible=on);if(on)wave(cwaves,u,V(0,1.36,2.6),0.8);
  L.a=['30人','y',V(0,-0.1,2.35),eout((u-3.58)/0.2),0,1.6*back((u-3.58)/0.3)]}
 if(id==='web'){web.visible=true;NB.forEach((c,i)=>{pop(c,u,0.1+i*0.12,0.5);c.position.set(NP[i][0],NP[i][1]+0.02*Math.sin(t*3+i),0.1)});lines.forEach((l,i)=>l.visible=u>0.9+i*0.04);
  pop(needle,u,0.95,0.46);needle.position.set(0,0.14,0.1);if(u>3.2){pop(batsu,u,3.24,0.4);batsu.position.set(0.95,1.64,0.2)}}
 if(id==='predict'){S.g.visible=desk.visible=true;pen.visible=true;S.pose(1,0.75,0.75);S.pose(0,0.6,0.7);S.head.rotation.y=u>1.0?0.3*Math.sin((u-1.0)*9)*(1-eout((u-1.0)/1.6)):0;S.head.rotation.z=u<1.0?0.2:0;
  L.a=['聞いてないし…','',V(0.2,2.42,0),eout((u-1.1)/0.2),0,back((u-1.1)/0.3),true]}
 if(id==='result'||id==='result2'){bars.visible=true;const two=id==='result2',k1=two?1:eio((u-2.7)/0.7),k2=two?eio((u-2.35)/0.7):0;
  B1.scale.y=Math.max(0.01,HT(55)*k1);B2.scale.y=Math.max(0.01,HT(47)*k2);B2.visible=two;
  L.a=['聞いていない\n言葉','',V(-0.58,0.38,0.42),two?1:eout((u-1.4)/0.2),0,1];L.p=['55%','y',V(-0.58,HT(55)*k1+0.36,0),two?1:eout((u-2.9)/0.2),0,1.7];
  if(two){L.b=['本当に聞いた\n真ん中の言葉','',V(0.58,0.38,0.42),eout((u-0.4)/0.2),0,1];L.q=['47%','y',V(0.58,HT(47)*k2+0.36,0),eout((u-2.5)/0.2),0,1.7]}}
 if(id==='twist'){const k=eio((u-1.9)/0.5);lure.visible=true;lure.scale.setScalar(lerp(1,0.52,k));lure.position.set(0,lerp(1.9,2.8,k),0.3);lure.rotation.set(0,0,0);
  cards.forEach((c,i)=>{const a=2.1+i*0.07;pop(c,u,a,0.36);const f=3.5+i*0.09,b=Math.max(0,1-Math.abs(u-f-0.1)/0.14);c.scale.multiplyScalar(1+0.12*b);c.position.set(i%2?0.52:-0.52,2.3-Math.floor(i/2)*0.37,0.1+0.2*b);c.rotation.set(0,0,0)});
  if(u>3.2){pop(batsu,u,3.45,0.42);batsu.position.set(1.0,2.8,0.4)}}
 if(id==='why'){H.g.visible=true;H.g.position.y=-0.75;H.brows.forEach(b=>b.position.y=0.18);H.head.rotation.x=0.1*Math.sin(t*2);
  [0,4,5,6,7,8].forEach((j,n)=>{const c=cards[j];const k=eio((u-0.05-n*0.09)/0.8);c.visible=k<0.98;const a=n*PI/3+0.5;c.position.set(lerp(Math.cos(a)*1.0,0,k),lerp(1.3+Math.sin(a)*1.1,1.3,k),lerp(0.9,0.1,k));c.scale.setScalar(lerp(0.36,0.05,k));c.rotation.set(0,0,0)});
  pop(lure,u,0.75,0.72);lure.position.set(0,2.32+0.03*Math.sin(t*3),0.2);lure.rotation.set(0,0,0);
  L.a=['聞いた…？','',V(0.75,1.62,0.2),eout((u-1.6)/0.2),0,0.9*back((u-1.6)/0.3),true]}
 if(['end','cite','outro'].includes(id)){H.g.visible=true;H.g.position.y=-0.35;const v=id==='end'?u:9;H.pose(0,0.12,0.15);H.pose(1,1.9,2.2);H.head.rotation.x=0.14*eout((v-2.8)/0.4);H.brows.forEach(b=>b.position.y=0.18);
  pics.forEach((p,i)=>{pop(p.g,v,1.7+i*0.12,1);p.g.position.set(p.x,p.y-0.35+0.03*Math.sin(t*2+i),0.1);p.g.rotation.z=0.06*(i%2?1:-1);const f=clamp((v-2.8-i*0.1)/0.3);p.g.rotation.y=PI*2*eio(f);p.pic.visible=f<0.5;p.q.visible=f>=0.5})}
 return L}
function reset2(Q,t,i){Q.pose(0,0.6,0.8);Q.pose(1,0.6,0.8);Q.head.rotation.z=0.06*Math.sin(t*2+i)}
return {SHOTS,update};
}
