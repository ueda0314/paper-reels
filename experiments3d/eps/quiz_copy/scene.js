// Langer, Blank & Chanowitz (1978) コピー機の「〜なので」— クイズ形式（2問）
import quiz from '../../quiz.js';
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI;
const Q1=quiz({q:'意味のない理由をつけたら<br>OKする人は？',choices:['理由なしより減る','理由なしと同じ','本物の理由並みに増える'],answer:2,short:['減る','同じ','増える']});
const Q2=quiz({q:'20枚だったら<br>意味のない理由は？',choices:['やっぱり効く','効かなくなる'],answer:1,label:'Q2'});

// ---------- コピー機 ----------
const cp=new THREE.Group();scene.add(cp);
rbox(1.0,1.0,0.8,0.06,mat(0xe9ecef),V(0,0.5,0),cp);
rbox(1.04,0.12,0.84,0.04,mat(0x6c757d),V(0,1.06,0),cp);
const glassM=new THREE.MeshStandardMaterial({color:0x9bd1ff,emissive:0x2a7fbf,emissiveIntensity:0,roughness:.2});
rbox(0.8,0.02,0.6,0.01,glassM,V(0,1.125,0),cp);
const lid=new THREE.Group();lid.position.set(0,1.13,-0.4);cp.add(lid);rbox(1.0,0.05,0.82,0.03,mat(0x495057),V(0,0.02,0.41),lid);
rbox(0.5,0.04,0.36,0.02,mat(0xadb5bd),V(0.68,0.7,0),cp);// 排紙トレイ
rbox(0.22,0.08,0.3,0.02,mat(0x343a40),V(-0.3,1.13,0.32),cp);
const outSheets=[...Array(6)].map((_,i)=>rbox(0.42,0.008,0.3,0.002,mat(0xffffff),V(0.68,0.73+i*0.012,0),cp));
// 紙の束（5枚 / 20枚）
function stack(n){const g=new THREE.Group();scene.add(g);for(let i=0;i<n;i++){const s=rbox(0.42,0.012,0.3,0.003,mat(0xffffff),V(0.01*Math.sin(i*2.1),i*0.016,0.01*Math.cos(i*1.7)),g);s.rotation.y=0.04*Math.sin(i*3.3)}return g}
const S5=stack(5),S20=stack(20);

const user=person({seated:false,shirt:0x6d597a,pants:0x2b2d42,hair:0x222222,pos:V(-0.95,0,0.1),rotY:0});
const req=person({seated:false,shirt:0xf4a261,pants:0x3d405b,hair:0x7f5539,glasses:true,pos:V(-2.2,0,0.1),rotY:PI});
const PEOPLE=[user,req];
// 棒グラフ
const st=new THREE.Group();scene.add(st);rbox(3.0,0.1,0.9,0.05,mat(0xffffff),V(0,0.05,0),st);
const BC=[0x9aa5b1,0x2a9d8f,0xe9b51e];const BS=0.02,BX=[-0.82,0,0.82];
const bars=BC.map((c,i)=>{const b=new THREE.Group();b.position.set(BX[i],0.1,0);st.add(b);rbox(0.62,1,0.62,0.08,mat(c),V(0,0.5,0),b);b.scale.set(1,0.001,1);return b});
const setBar=(i,v)=>bars[i].scale.set(1,Math.max(0.001,v*BS),1);

function standPose(P){P.head.rotation.set(0,0,0);P.pose(0,0.5,1.0);P.pose(1,0.5,1.0);P.g.position.y=0}
function walk(P,t,f=8){P.g.position.y=0.03*Math.abs(Math.sin(t*f));P.pose(0,0.5+0.4*Math.sin(t*f),0.9);P.pose(1,0.5-0.4*Math.sin(t*f),0.9)}

const SHOTS={
 // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(0.4,2.4,5.2),V(-0.4,1.2,0),V(0.3,2.2,4.6),V(-0.4,1.2,0),'dark',40],
 q:[V(0.3,2.2,4.6),V(-0.4,1.2,0),V(0.6,2.4,5.4),V(-0.4,1.2,0),'dark',40],
 setting:[V(1.6,2.8,8.6),V(-0.6,1.65,0),V(1.0,2.6,7.8),V(-0.6,1.65,0),'cream',38],
 plain:[V(-0.6,2.4,7.4),V(-1.2,1.7,0),V(-0.8,2.3,6.8),V(-1.3,1.7,0),'sky',40],
 real:[V(-0.8,2.3,6.8),V(-1.3,1.7,0),V(-0.9,2.2,6.4),V(-1.3,1.7,0),'mint',40],
 fake:[V(-0.9,2.2,6.4),V(-1.3,1.7,0),V(-0.7,2.3,7.0),V(-1.2,1.7,0),'rose',40],
 count:[V(0.6,2.4,5.6),V(-0.6,1.2,0),V(0.4,2.2,5.0),V(-0.6,1.2,0),'dark',38],
 reveal:[V(0.4,2.2,5.0),V(-0.6,1.2,0),V(0.3,2.1,4.6),V(-0.6,1.2,0),'mint',38],
 bars:[V(0,1.9,9.0),V(0,1.25,0),V(0,1.85,8.6),V(0,1.25,0),'mint',36],
 q2:[V(0.2,1.9,3.0),V(0,1.0,0),V(0.3,2.0,3.4),V(0,1.0,0),'dark',40],
 count2:[V(0.3,2.0,3.4),V(0,1.0,0),V(0.2,1.9,3.0),V(0,1.0,0),'dark',40],
 reveal2:[V(0.2,1.9,3.0),V(0,1.0,0),V(0.2,1.85,2.8),V(0,1.0,0),'lav',40],
 bars2:[V(0,1.9,9.0),V(0,1.25,0),V(0,1.85,8.6),V(0,1.25,0),'lav',36],
 why:[V(-0.6,2.4,7.2),V(-1.2,1.7,0),V(-0.8,2.3,6.6),V(-1.3,1.7,0),'sky',40],
 end:[V(0.4,2.4,5.6),V(-0.6,1.2,0),V(0.3,2.2,5.0),V(-0.6,1.2,0),'dark',40],
};
const M1={hook:'start',q:'ask',setting:'strip',plain:'strip',real:'strip',fake:'strip',count:'count',reveal:'reveal'};
const M2={q2:'ask',count2:'count',reveal2:'reveal'};

function update(id,u,t,s){
 const L={};
 Q1.frame(M1[id]||'off',u,s,{revealAt:0.8,qAt:0.9});Q2.frame(M2[id]||'off',u,s,{revealAt:0.8,rowsAt:[1.2,1.6]});
 for(const P of PEOPLE){P.g.visible=true;standPose(P)}
 user.g.position.set(-0.75,0,0.1);user.g.rotation.y=PI;req.g.position.set(-1.75,0,0.1);req.g.rotation.y=PI;
 cp.visible=true;st.visible=false;S5.visible=S20.visible=false;lid.rotation.x=0;glassM.emissiveIntensity=0;
 outSheets.forEach(o=>o.visible=true);
 const tag=(k,txt,cls,w,at,sc=1,until=1e9)=>{L[k]=[txt,cls,w,u<until?eout((u-at)/0.22):0,0,sc*back((u-at)/0.32)]};
 const bub=(k,txt,w,at,until=1e9)=>{L[k]=[txt,'',w,u<until?eout((u-at)/0.2):0,0,back((u-at)/0.3),true]};
 const copying=()=>{lid.rotation.x=-0.25;glassM.emissiveIntensity=0.6+0.6*Math.sin(t*7);user.pose(0,1.1,0.5);user.pose(1,1.1,0.5)};
 const handStack=(S,P)=>{S.visible=true;const h=wpos(P.arms[0].hand);S.position.copy(h).add(V(-0.22,-0.05,0));S.rotation.set(0,0,0)};

 if(id==='hook'||id==='q'||id==='setting'||id==='count'||id==='reveal'||id==='end'){copying();
  if(id==='hook'||id==='q'||id==='count'||id==='end'){req.g.visible=id==='setting'}
  if(id==='setting'){const k=eio(clamp(u/2.2));req.g.position.x=lerp(-3.4,-1.75,k);if(k<1)walk(req,t,9);
   tag('a','コピーする人','',wpos(user.head).add(V(0,0.6,0)),0.5,1.0);tag('b','割り込みたい人','y',wpos(req.head).add(V(0,0.6,0)),2.2,1.0);
   }
  if(id==='reveal'){req.g.visible=true;user.pose(0,0.9,0.3);user.head.rotation.z=-0.2}
  if(id==='end'){tag('q','？','y',V(0,1.8,0.2),0.8,1.4)}}
 if(id==='plain'||id==='real'||id==='fake'||id==='why'){copying();user.head.rotation.y=PI*0.0;
  user.g.rotation.y=u>0.3?lerp(PI,PI-2.2,eio(clamp((u-0.3)/0.6))):PI;
  req.pose(0,1.0,0.4);handStack(S5,req);
  const tx={plain:'先にいいですか？',real:'急いでるので',fake:'コピーを取らなきゃ',why:'〜なので'}[id];
  if(id!=='why')bub('s',tx,wpos(req.head).add(V(0.15,0.38,0)),0.6);
  if(id==='plain')tag('n','5枚','y',wpos(S5).add(V(0,0.3,0.2)),1.6,1.1);
  if(id==='fake')tag('m','みんな同じ！','red',wpos(user.head).add(V(0.3,0.55,0)),3.6,1.0);
  if(id==='why'){bub('s','〜なので',wpos(req.head).add(V(0.1,0.38,0)),0.4);user.g.rotation.y=PI-2.2;
   const nod=Math.max(0,Math.sin(t*5))*0.25*clamp((u-2.4)/0.3);user.head.rotation.z=-nod;
   tag('ok','OK','y',wpos(user.head).add(V(0.3,0.45,0)),2.6,1.3);tag('n','中身は考えていない？','',V(-1.25,0.75,0.8),4.2,1.0)}}
 if(id==='q2'||id==='count2'||id==='reveal2'){cp.visible=false;user.g.visible=req.g.visible=false;
  S20.visible=true;S20.position.set(0,0.75,0);S20.rotation.set(0,t*0.6,0);S20.scale.setScalar(1.5*Math.max(0.001,back((u-0.1)/0.4)));
  if(id==='q2')tag('n','20枚','y',V(0,0.55,0.5),0.6,1.2)}
 if(id==='bars'||id==='bars2'){cp.visible=false;user.g.visible=req.g.visible=false;st.visible=true;
  const v=id==='bars'?[60,94,93]:[24,42,24],at=id==='bars'?[1.2,3.8,7.6]:[2.6,5.8,2.6];
  // 並び: 理由なし / 本物の理由 / 意味のない理由
  v.forEach((x,i)=>{setBar(i,x*eout((u-at[i]+0.3)/0.6));L['v'+i]=[x+'%',i===2?'y':'',V(BX[i],0.1+x*BS+0.3,0.3),eout((u-at[i])/0.2),0,back((u-at[i])/0.3)]});
  tag('x0','理由なし','',V(BX[0],-0.28,0.4),0.2,0.8);tag('x1','本物の理由','',V(BX[1],-0.28,0.4),0.2,0.8);tag('x2','意味のない理由','y',V(BX[2],-0.28,0.4),0.2,0.8);
  tag('h',id==='bars'?'5枚のとき':'20枚のとき','',V(0,-0.62,0.4),0.2,1.0);
  if(id==='bars2')tag('eq','理由なしと同じ','red',V(BX[2],0.1+24*BS+0.75,0.3),3.0,0.85)}
 return L;
}
return {SHOTS,update};
}
