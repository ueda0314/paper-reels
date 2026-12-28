// Galton (1907) Vox Populi — 牛の重さ当て、クイズ形式
import quiz from '../../quiz.js';
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI;
const Q=quiz({q:'800人の予想の真ん中は<br>本当の重さと比べて？',choices:['大きく外れた','少し外れた','ほぼぴったり'],answer:2,short:['大外れ','少し','ぴったり']});

// ---------- 牛 ----------
const ox=new THREE.Group();scene.add(ox);
{const hide=mat(0x8b5a2b,{roughness:.8}),dark=mat(0x4a2c17),horn=mat(0xf1e3c6),pink=mat(0xe8a0a0);
 const body=mesh(new THREE.CapsuleGeometry(0.55,1.0,10,24),hide,V(0,1.15,0),ox);body.rotation.z=PI/2;
 for(const [x,z] of [[-0.55,-0.3],[-0.55,0.3],[0.55,-0.3],[0.55,0.3]]){limb(V(x,0.95,z),V(x,0.12,z),0.12,hide,ox);rbox(0.24,0.1,0.24,0.04,dark,V(x,0.05,z),ox)}
 const head=new THREE.Group();head.position.set(-1.25,1.45,0);ox.add(head);ox.userData.head=head;
 rbox(0.55,0.5,0.5,0.15,hide,V(0,0,0),head);rbox(0.3,0.28,0.44,0.1,pink,V(-0.3,-0.12,0),head);
 for(const z of [-0.14,0.14])mesh(new THREE.SphereGeometry(0.045,12,8),mat(0x111111),V(-0.2,0.1,z*1.7),head);
 for(const s of [1,-1]){const h=limb(V(0,0.22,0.2*s),V(0.05,0.5,0.45*s),0.045,horn,head);limb(V(0.05,0.1,0.25*s),V(0.05,0.05,0.42*s),0.07,hide,head)}
 limb(V(1.05,1.35,0),V(1.25,0.7,0),0.04,hide,ox);mesh(new THREE.SphereGeometry(0.08,10,8),dark,V(1.27,0.65,0),ox);
 }
// 柵（品評会）
const fence=new THREE.Group();scene.add(fence);
{const w=mat(0xc9a36b);for(let i=0;i<9;i++)rbox(0.08,0.8,0.08,0.02,w,V(-2.0+i*0.5,0.4,-1.0),fence);rbox(4.2,0.08,0.06,0.02,w,V(0,0.65,-1.0),fence);rbox(4.2,0.08,0.06,0.02,w,V(0,0.35,-1.0),fence)}
// 見物人
const crowd=[0xf4a261,0x2a9d8f,0x6d597a,0xe76f51,0x457b9d].map((c,i)=>person({seated:false,shirt:c,pants:0x3d405b,hair:[0x222222,0x7f5539,0x9c6644][i%3],pos:V([-2.3,-1.6,1.6,2.3,0][i],0,[0.9,1.3,1.3,0.9,-1.6][i]),rotY:-PI/2}));crowd.forEach(P=>P.g.scale.setScalar(0.8));
// 札（6ペンス）
const ticket=new THREE.Group();scene.add(ticket);rbox(0.7,0.42,0.02,0.02,mat(0xfff3c4),V(0,0,0),ticket);
rbox(0.62,0.07,0.025,0.01,mat(0x9c6644),V(0,0.13,0),ticket);rbox(0.4,0.03,0.025,0.01,mat(0x666666),V(-0.08,0,0),ticket);rbox(0.3,0.03,0.025,0.01,mat(0x666666),V(-0.13,-0.09,0),ticket);
// 雑誌（Nature 1907）
const mag=new THREE.Group();scene.add(mag);rbox(0.9,1.2,0.06,0.02,mat(0xf1e9d2),V(0,0,0),mag);rbox(0.8,0.16,0.065,0.01,mat(0x1d3557),V(0,0.42,0),mag);
for(let i=0;i<6;i++)rbox(0.7,0.03,0.065,0.005,mat(0x888888),V(0,0.18-i*0.1,0),mag);
// 肉にしたあと: 精肉ブロックとはかり
const scaleG=new THREE.Group();scene.add(scaleG);
rbox(1.4,0.12,1.0,0.04,mat(0x8d99ae,{metalness:.5,roughness:.35}),V(0,0.06,0),scaleG);rbox(0.18,0.9,0.18,0.04,mat(0x6c757d),V(0.75,0.5,0),scaleG);
const dial=mesh(new THREE.CylinderGeometry(0.35,0.35,0.08,40),mat(0xffffff),V(0.75,1.1,0.08),scaleG);dial.rotation.x=PI/2;
const needle=rbox(0.03,0.3,0.02,0.01,mat(0xe63946),V(0,0.12,0),new THREE.Group());const ng=needle.parent;ng.position.set(0.75,1.1,0.14);scaleG.add(ng);
const meatM=mat(0xc0504d,{roughness:.6});const meat=[...Array(5)].map((_,i)=>rbox(0.4,0.22,0.3,0.08,meatM,V(-0.35+(i%3)*0.32,0.24+Math.floor(i/3)*0.22,(i%2)*0.2-0.1),scaleG));
// 札を並べた模式図（ヒストグラム）: 160枚の札で表す
const NC=160;const cardG=new THREE.BoxGeometry(0.062,0.034,0.03);const cardIM=new THREE.InstancedMesh(cardG,mat(0xf4a261),NC);scene.add(cardIM);
const AX=1.5; // 横軸: 真ん中=0、±AX
const cols={};const target=[];const src=[];
{let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
 for(let i=0;i<NC;i++){let g=0;for(let k=0;k<4;k++)g+=rnd();g=(g-2)/0.58; // おおよそ正規
  const v=g<0?g*0.55:g*0.4;const c=Math.max(-14,Math.min(14,Math.round(v*6)));cols[c]=(cols[c]||0)+1;
  target.push(V(c*0.07,0.03+(cols[c]-1)*0.034,0));src.push(V((rnd()-0.5)*1.6,0.5+rnd()*0.8,(rnd()-0.5)*1.0))}}
const line=rbox(2.2,0.03,0.05,0.01,mat(0x333333),V(0,0.02,0.05));
const medM=new THREE.Group();scene.add(medM);rbox(0.03,0.85,0.03,0.01,mat(0xe9b51e),V(0,0.42,0.08),medM);
const trueM=new THREE.Group();scene.add(trueM);rbox(0.03,0.85,0.03,0.01,mat(0xe63946),V(0,0.42,0.12),trueM);
const M4=new THREE.Matrix4(),Qt=new THREE.Quaternion(),S1=new THREE.Vector3(1,1,1);
function cardsAt(k,order=true){for(let i=0;i<NC;i++){const kk=clamp(k*1.6-i/NC*0.6);const e=eio(kk);const p=new THREE.Vector3().lerpVectors(src[i],order?target[i]:src[i],e);
 Qt.setFromEuler(new THREE.Euler((1-e)*(i%7),(1-e)*(i%5),0));M4.compose(p,Qt,S1);cardIM.setMatrixAt(i,M4)}cardIM.instanceMatrix.needsUpdate=true}

function standPose(P){P.head.rotation.set(0,0,0);P.pose(0,0.5,1.0);P.pose(1,0.5,1.0);P.g.position.y=0}
const SHOTS={
 // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(-2.0,2.2,8.6),V(-0.2,1.1,0),V(-1.6,2.1,7.8),V(-0.2,1.1,0),'dark',40],
 q:[V(-1.6,2.1,7.8),V(-0.2,1.1,0),V(-1.2,2.3,8.8),V(-0.2,1.1,0),'dark',40],
 setting:[V(0,1.4,4.2),V(0,1.3,0),V(0,1.4,3.7),V(0,1.3,0),'cream',38],
 fair:[V(-1.2,3.0,11.0),V(0,1.2,0),V(-0.8,2.8,10.0),V(0,1.2,0),'sky',40],
 weight:[V(0,2.0,5.4),V(0,0.9,0),V(0,1.9,4.9),V(0,0.9,0),'rose',40],
 cards:[V(0,1.0,4.6),V(0,0.68,0),V(0,0.9,4.0),V(0,0.66,0),'mint',40],
 who:[V(-0.8,2.9,10.4),V(0,1.2,0),V(-0.5,2.8,9.8),V(0,1.2,0),'lav',40],
 spread:[V(0,0.9,4.0),V(0,0.66,0),V(0,0.9,3.8),V(0,0.66,0),'mint',40],
 count:[V(0,0.9,3.8),V(0,0.66,0),V(0,0.9,3.6),V(0,0.66,0),'dark',40],
 reveal:[V(0,0.9,3.6),V(0,0.66,0),V(0,0.9,3.5),V(0,0.66,0),'mint',40],
 nums:[V(0,0.9,3.6),V(0,0.66,0),V(0,0.8,3.0),V(0,0.62,0),'sky',40],
 galton:[V(0,1.4,4.0),V(0,1.3,0),V(0,1.4,3.6),V(0,1.3,0),'cream',38],
 later:[V(-1.2,3.0,11.0),V(0,1.2,0),V(-0.8,2.8,10.2),V(0,1.2,0),'lav',40],
 end:[V(-2.0,2.2,8.6),V(-0.2,1.1,0),V(-1.6,2.1,7.8),V(-0.2,1.1,0),'dark',40],
};
const MODE={hook:'start',q:'ask',setting:'strip',fair:'strip',weight:'strip',cards:'strip',who:'strip',spread:'strip',count:'count',reveal:'reveal'};

function update(id,u,t,s){
 const L={};
 Q.frame(MODE[id]||'off',u,s,{revealAt:0.8,qAt:0.9});
 ox.visible=true;ox.position.set(0,0,0);ox.rotation.y=0;fence.visible=true;crowd.forEach(P=>{P.g.visible=false;standPose(P)});
 [ticket,mag,scaleG,medM,trueM].forEach(o=>o.visible=false);cardIM.visible=line.visible=false;
 ox.userData.head.rotation.z=0.06*Math.sin(t*1.3);
 const tag=(k,txt,cls,w,at,sc=1,until=1e9)=>{L[k]=[txt,cls,w,u<until?eout((u-at)/0.22):0,0,sc*back((u-at)/0.32)]};
 const histo=()=>{ox.visible=fence.visible=false;cardIM.visible=line.visible=true};

 if(id==='hook'||id==='q'||id==='end'){if(id==='hook'){ox.scale.setScalar(Math.max(0.001,back(u/0.5)))}else ox.scale.setScalar(1);
  tag('q','重さは？','y',V(0,1.1,0.8),id==='end'?0.6:0.5,1.3)}
 else ox.scale.setScalar(1);
 if(id==='setting'){ox.visible=fence.visible=false;mag.visible=true;mag.position.set(0,1.3,0);mag.rotation.set(0,0.3*Math.sin(t*0.8),0);mag.scale.setScalar(Math.max(0.001,back((u-0.2)/0.4)));
  tag('n','Nature','',V(0,1.72,0.1),0.5,0.9);tag('g','ゴルトン','y',V(0,0.5,0.2),1.4,1.0)}
 if(id==='fair'||id==='who'||id==='later'){crowd.forEach((P,i)=>{P.g.visible=true;P.head.rotation.z=0.08*Math.sin(t*2+i);if(id!=='later'){P.pose(0,1.0+0.1*Math.sin(t*3+i),0.6)}});
  if(id==='fair'){ticket.visible=true;const h=wpos(crowd[2].arms[0].hand);ticket.position.copy(h).add(V(0,0.35,0.1));ticket.scale.setScalar(Math.max(0.001,back((u-2.2)/0.35)));
   tag('p','1枚 6ペンス','y',wpos(ticket).add(V(0,0.4,0)),2.4,0.9)}
  if(id==='who'){tag('a','肉屋','',wpos(crowd[0].head).add(V(0,0.5,0)),0.4,0.9);tag('b','農家','',wpos(crowd[1].head).add(V(0,0.5,0)),0.9,0.9);
   ['？','？','？'].forEach((x,i)=>tag('c'+i,x,'y',wpos(crowd[2+i].head).add(V(0,0.5,0)),2.6+i*0.2,1.0))}
  }
 if(id==='weight'){ox.visible=fence.visible=false;scaleG.visible=true;scaleG.position.set(0,0.3,0);
  meat.forEach((m,i)=>m.scale.setScalar(Math.max(0.001,back((u-0.3-i*0.12)/0.3))));ng.rotation.z=-2.2*eio(clamp((u-1.2)/1.2))+0.05*Math.sin(t*9)*clamp(u-1.2);
  tag('w','？','y',V(0.75,1.95,0.2),1.6,1.2)}
 if(id==='cards'||id==='spread'||id==='count'||id==='reveal'||id==='nums'){histo();
  if(id==='cards'){cardsAt(clamp((u-2.0)/4.5));tag('n','約800枚','',V(0,1.0,0),0.6,1.0,3.4);tag('m','787枚','y',V(0,1.0,0),3.6,1.0);
   tag('l','← 軽い','',V(-0.5,-0.15,0.3),5.0,0.9);tag('h','重い →','',V(0.5,-0.15,0.3),5.0,0.9)}
  else cardsAt(1);
  if(id==='spread'){tag('l','← 軽すぎ','',V(-0.5,-0.15,0.3),0.4,0.9);tag('h','重すぎ →','',V(0.5,-0.15,0.3),0.4,0.9)}
  if(id==='count'||id==='reveal'||id==='nums'){medM.visible=true;medM.position.set(0,0,0);medM.scale.set(1,1,1);tag('md','真ん中','y',V(0.3,0.75,0.1),0.2,0.85)}
  if(id==='reveal'||id==='nums'){trueM.visible=true;const x=-0.05;trueM.position.set(x,0,0);trueM.scale.y=Math.max(0.001,eout((u-(id==='nums'?3.6:0.8))/0.5))}
  if(id==='nums'){L.md=['真ん中\n1207ポンド','y',V(0.4,0.72,0.1),eout((u-1.2)/0.2),0,1.0*back((u-1.2)/0.3)];
   L.tr=['本当の重さ\n1198ポンド\n（約543kg）','red',V(-0.42,0.55,0.15),eout((u-4.4)/0.2),0,0.95*back((u-4.4)/0.3)];
   tag('d','ずれ 0.8%','y',V(0,0.98,0.3),7.8,1.0)}}
 if(id==='galton'){ox.visible=fence.visible=false;mag.visible=true;mag.position.set(0,1.3,0);mag.rotation.set(0,0.2*Math.sin(t*0.8),0);
  tag('q','「思ったより\n信頼できる」','y',V(0,0.55,0.3),1.2,0.95)}
 return L;
}
return {SHOTS,update};
}
