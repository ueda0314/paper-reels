// Darley & Batson (1973) — "From Jerusalem to Jericho": hurried seminarians pass a slumped man in an alley
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI;
// ---------- alley set (runs along x; back wall at z=-1.8; student walks +x -> -x) ----------
const set=new THREE.Group();scene.add(set);
const pathM=mat(0xcdbfa8,{roughness:.95});
const path=mesh(new THREE.PlaneGeometry(14,2.6),pathM,V(0,0.005,-0.5),set);path.rotation.x=-PI/2;path.castShadow=false;
const brickM=mat(0xb5654a,{roughness:.85}),brick2=mat(0xa0563f,{roughness:.85}),mortM=mat(0xd9c7b0,{roughness:.9});
// back wall with brick rows (two halves around a doorway at x=0)
for(const [x0,x1] of [[-4.6,-0.75],[0.75,4.6]]){const w=x1-x0;rbox(w,3.0,0.3,0.04,mortM,V((x0+x1)/2,1.5,-1.95),set);
 for(let r=0;r<10;r++)for(let c=0;c<Math.floor(w/0.52);c++){const off=r%2?0.26:0;const x=x0+0.27+c*0.52+off;if(x>x1-0.26)continue;rbox(0.48,0.26,0.06,0.02,(r+c)%3?brickM:brick2,V(x,0.17+r*0.29,-1.78),set)}}
rbox(1.5,0.5,0.3,0.04,mortM,V(0,2.75,-1.95),set);
// doorway: dark recess + frame + stoop
rbox(1.5,2.5,0.1,0.02,mat(0x2b2118,{roughness:.9}),V(0,1.25,-2.05),set);
const frM=mat(0x5c4636,{roughness:.7});rbox(0.12,2.55,0.36,0.03,frM,V(-0.75,1.27,-1.9),set);rbox(0.12,2.55,0.36,0.03,frM,V(0.75,1.27,-1.9),set);rbox(1.62,0.14,0.36,0.03,frM,V(0,2.55,-1.9),set);
rbox(1.5,0.62,0.7,0.04,mat(0x9a948a,{roughness:.95}),V(0,0.31,-1.47),set);
// trash can + box for street feel
mesh(new THREE.CylinderGeometry(0.28,0.25,0.8,20),mat(0x6c757d,{metalness:.4,roughness:.5}),V(2.3,0.4,-1.45),set);
rbox(0.6,0.45,0.5,0.03,mat(0xc19a6b),V(-2.2,0.23,-1.5),set);
// start building (right, +x) and destination building (left, -x)
const bldM=mat(0xe9dcc5),bld2=mat(0xd4c4a8),winM=mat(0x7d8fa3,{roughness:.3}),roofM=mat(0x6b4f3a),drM=mat(0x7f5539);
function building(x,m,label){const g=new THREE.Group();g.position.set(x,0,-0.2);set.add(g);
 rbox(3.2,4.4,4.6,0.08,m,V(0,2.2,0),g);rbox(3.4,0.25,4.8,0.06,roofM,V(0,4.5,0),g);
 const sx=x>0?-1.62:1.62;rbox(0.08,2.0,1.0,0.03,drM,V(sx,1.0,-0.3),g);
 for(const z of [-1.6,1.2])for(const y of [1.4,3.1])rbox(0.06,0.8,0.6,0.03,winM,V(sx,y,z),g);
 return g}
const bldA=building(6.1,bldM),bldB=building(-6.1,bld2);
// ---------- people ----------
// S = seminary student (dark suit), Vt = victim (slumped on stoop, facing +z), E = experimenter (assistant)
const S=person({seated:false,shirt:0x34495e,pants:0x2b2d42,hair:0x5b3a29,pos:V(3,0,-0.3)});
const Vt=person({shirt:0x8d7b68,pants:0x6d6875,skin:0xf1c9a5,hair:0x9c9c9c,pos:V(0,-0.04,-1.42),rotY:PI/2});
const E=person({seated:false,shirt:0xf1f1f1,pants:0x4a4e69,hair:0x222222,glasses:true,pos:V(-4.0,0,-0.3),rotY:PI});
// three students for the hurry conditions (left->right: low, intermediate, high)
const COL={low:0x0f7a70,mid:0xe0b000,high:0xe63946};
const S3=[[-1.25,0x0f7a70],[0,0xb08900],[1.25,0xc1121f]].map(([x,c])=>{const Q=person({seated:false,shirt:0x34495e,pants:0x2b2d42,hair:0x5b3a29,pos:V(x,0,0),rotY:PI/2});
 const tie=rbox(0.08,0.36,0.05,0.02,mat(c),V(-0.3,1.4,0),Q.g);tie.rotation.z=0.05;Q.g.visible=false;return Q});
// talk cards (paper sheets) for the theme scene
function card(col){const g=new THREE.Group();scene.add(g);rbox(0.55,0.72,0.04,0.02,mat(0xfdf6e3),V(0,0,0),g);for(let i=0;i<4;i++)rbox(0.38,0.035,0.05,0.01,mat(col),V(0,0.2-i*0.12,0),g);g.visible=false;return g}
const cardS=card(0x0f7a70),cardJ=card(0x6d6875);
// clock
const clock=new THREE.Group();scene.add(clock);clock.visible=false;
{const f=mesh(new THREE.CylinderGeometry(0.42,0.42,0.06,40),mat(0xffffff),V(0,0,0),clock);f.rotation.x=PI/2;
 const r=mesh(new THREE.TorusGeometry(0.43,0.045,12,40),mat(0x111111),V(0,0,0.01),clock);
 for(let i=0;i<12;i++){const a=i/12*PI*2;rbox(0.03,i%3?0.06:0.1,0.02,0.01,mat(0x111111),V(0.34*Math.sin(a),0.34*Math.cos(a),0.04),clock).rotation.z=-a}}
const hM=new THREE.Group(),hH=new THREE.Group();clock.add(hM);clock.add(hH);hM.position.z=hH.position.z=0.05;
rbox(0.03,0.32,0.02,0.01,mat(0xe63946),V(0,0.14,0),hM);rbox(0.045,0.22,0.02,0.01,mat(0x111111),V(0,0.09,0),hH);
// ---------- figures: 10-person row (hook2) & result bars ----------
const row=new THREE.Group();scene.add(row);row.visible=false;const figs=[];
for(let i=0;i<10;i++){const q=new THREE.Group();q.position.set((i-4.5)*0.27,0,0);row.add(q);const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5});
 mesh(new THREE.CapsuleGeometry(0.1,0.16,5,10),m,V(0,0.19,0),q);mesh(new THREE.SphereGeometry(0.095,14,10),m,V(0,0.46,0),q);figs.push({q,m})}
const st=new THREE.Group();scene.add(st);st.visible=false;
rbox(3.0,0.1,0.8,0.05,mat(0xffffff),V(0,0.05,0),st);
const bars=[[-0.85,COL.low],[0,COL.mid],[0.85,COL.high]].map(([x,c])=>{const b=new THREE.Group();b.position.set(x,0.1,0);st.add(b);rbox(0.55,1,0.55,0.08,mat(c),V(0,0.5,0),b);b.scale.set(1,0.001,1);return b});
const BH=1.6; // bar height for 100%

// ---------- motion helpers ----------
function walk(Q,u,f=7,amp=1){Q.g.position.y=0.035*Math.abs(Math.sin(u*f))*amp;Q.pose(0,0.5+0.35*Math.sin(u*f)*amp,0.9);Q.pose(1,0.5-0.35*Math.sin(u*f)*amp,0.9)}
function run(Q,u){Q.g.position.y=0.07*Math.abs(Math.sin(u*11));Q.pose(0,0.4+0.7*Math.sin(u*11),1.5);Q.pose(1,0.4-0.7*Math.sin(u*11),1.5);Q.g.rotation.z=0.12}
function slump(t,cough=-1){Vt.g.rotation.z=0.34;Vt.head.rotation.set(0,0,0.95);Vt.pose(0,-0.05,0.25);Vt.pose(1,-0.05,0.25);Vt.g.position.y=0.1+0.006*Math.sin(t*1.6);
 if(cough>=0&&cough<0.35){const k=Math.sin(cough/0.35*PI);Vt.head.rotation.z=0.95-0.45*k;Vt.g.rotation.z=0.34-0.12*k}}
const tieLook=(Q,y)=>{Q.head.rotation.y=y};

const SHOTS={
 // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(-3.8,2.0,4.8),V(0.3,1.35,-0.9),V(-3.3,1.9,4.2),V(0.2,1.35,-0.9),'dark',38],
 hook2:[V(4.2,4.6,5.6),V(0,0.9,-0.6),V(3.7,4.2,5.0),V(0,0.9,-0.6),'dark',38],
 title:[V(5.2,5.4,8.8),V(0,1.2,-0.6),V(4.4,4.8,7.8),V(0,1.2,-0.6),'cream',40],
 task:[V(0.4,6.4,8.8),V(0,1.0,-0.6),V(0.3,6.0,8.2),V(0,1.0,-0.6),'sky',46],
 theme:[V(0,2.5,8.8),V(0,2.0,0),V(0,2.45,8.2),V(0,2.0,0),'lav',38],
 hurry:[V(0,2.5,9.8),V(0,2.0,0),V(0,2.45,9.0),V(0,2.0,0),'rose',38],
 alley:[V(-2.4,1.7,2.9),V(0,1.25,-1.4),V(-2.0,1.6,2.5),V(0,1.25,-1.4),'gray',40],
 predict:[V(-3.6,2.1,3.9),V(0.3,1.35,-0.9),V(-3.2,2.0,3.5),V(0.3,1.35,-0.9),'sky',38],
 result:[V(0,2.0,8.8),V(0,1.05,0),V(0,1.9,8.2),V(0,1.05,0),'mint',36],
 theme_res:[V(-3.0,1.9,3.9),V(0.3,1.2,-0.95),V(-2.6,1.8,3.4),V(0,1.2,-0.95),'cream',40],
 why:[V(-3.9,2.3,4.6),V(-0.2,1.6,-0.6),V(-3.4,2.2,4.1),V(-0.2,1.6,-0.6),'lav',40],
 but:[V(-1.0,3.6,11.5),V(-1.9,1.6,-0.6),V(-1.0,3.4,10.6),V(-1.9,1.6,-0.6),'gray',42],
 end:[V(-2.4,1.7,2.9),V(0,1.25,-1.4),V(-1.7,1.5,2.1),V(0,1.2,-1.4),'dark',38],
};
const camAt=(p,l,f)=>{camera.position.copy(p);camera.lookAt(l);camera.fov=f;camera.updateProjectionMatrix();camera.updateMatrixWorld()};

function update(id,u,t,s){
 const L={};const len=s.len;
 // reset
 set.visible=true;row.visible=false;st.visible=false;clock.visible=false;cardS.visible=false;cardJ.visible=false;
 for(const Q of [S,E,Vt,...S3]){Q.g.visible=true;Q.head.rotation.set(0,0,0);Q.g.rotation.z=0;Q.pose(0,0.5,1.0);Q.pose(1,0.5,1.0);Q.headM.opacity=1}
 S3.forEach(Q=>{Q.g.visible=false;Q.g.position.y=0});
 S.g.position.set(3,0,-0.3);S.g.rotation.y=0;E.g.visible=false;E.g.position.set(-4.0,0,-0.3);E.g.rotation.y=PI;
 slump(t);
 const tag=(k,txt,cls,w,at,sc=1)=>{L[k]=[txt,cls,w,eout((u-at)/0.22),0,sc*back((u-at)/0.32)]};
 const bub=(k,txt,w,at,until=1e9)=>{L[k]=[txt,'',w,u<until?eout((u-at)/0.2):0,0,back((u-at)/0.3),true]};
 const sHead=()=>wpos(S.head),vHead=()=>wpos(Vt.head);

 if(id==='hook'){const k=clamp((u-0.2)/3.0);S.g.position.set(lerp(2.6,-2.4,k),0,-0.35);run(S,t);slump(t,(u-1.6)%1.6);
  tag('q','？','y',vHead().add(V(-0.3,0.1,0.5)),2.3,1.8)}
 if(id==='hook2'){
  if(u<3.2){const k=clamp(u/3.2);S.g.position.set(lerp(3.2,-2.8,k),0,-0.35);run(S,t);
   tag('a','人助けの話をしに行く','teal',sHead().add(V(0,0.6,0)),0.2);
   tag('b','急いでる','red',V(1.4,2.6,-0.6),2.0)}
  else{set.visible=false;[S,Vt].forEach(Q=>Q.g.visible=false);row.visible=true;camAt(V(0,2.4,7.4),V(0,0.8,0),34);
   figs.forEach((f,i)=>{f.m.color.set(0x9aa5b1);f.m.emissive.set(0);f.q.position.y=Math.max(0,0.12*Math.sin(clamp((u-3.3-i*0.05)/0.3)*PI))});
   if(u>4.9){figs[3].m.color.set(0x2a9d8f);figs[3].m.emissive.set(0x002a24);figs[3].q.position.y=0.08*back((u-4.9)/0.3)}
   L.n=['10人に1人','red',V(0,1.05,0),eout((u-5.2)/0.2),0,1.4*back((u-5.2)/0.3)]}}
 if(id==='title'){S.g.position.set(4.2,0,-0.3);S.head.rotation.y=-0.2;
  tag('t','Darley & Batson (1973)','',V(0,0.4,0.6),0.3)}
 if(id==='task'){const k=eio(clamp((u-0.6)/3.8));S.g.position.set(lerp(4.2,-3.4,k),0,-0.3);if(k>0&&k<1)walk(S,t);
  E.g.visible=true;E.g.position.set(-4.3,0,-0.3);
  tag('a','神学生 40人','',V(4.2,2.7,-0.3),0.5);tag('b','隣の建物で\n話して録音','y',V(-5.4,5.6,-0.2),2.4)}
 if(id==='theme'){set.visible=false;Vt.g.visible=false;S3[0].g.visible=true;S3[2].g.visible=true;S.g.visible=false;
  S3[0].g.position.set(-1.0,0,0);S3[2].g.position.set(1.0,0,0);S3.forEach(Q=>{Q.pose(0,1.15,0.6);Q.pose(1,1.15,0.6)});
  cardS.visible=true;cardJ.visible=true;cardS.position.set(-1.0,1.45,0.55);cardJ.position.set(1.0,1.45,0.55);
  cardS.scale.setScalar(Math.max(0.001,back((u-0.6)/0.4)));cardJ.scale.setScalar(Math.max(0.001,back((u-4.6)/0.4)));
  L.a=['善きサマリア人\n（人助けの話）','teal',V(-1.0,2.62,0),eout((u-1.6)/0.2),0,back((u-1.6)/0.3)];
  L.b=['神学生の\n仕事の話','',V(1.0,2.62,0),eout((u-5.0)/0.2),0,back((u-5.0)/0.3)]}
 if(id==='hurry'){set.visible=false;Vt.g.visible=false;S.g.visible=false;S3.forEach(Q=>{Q.g.visible=true;Q.g.position.y=0});
  walk(S3[2],t,14,u>1.0?0.7:0);S3[2].g.position.x=1.25+(u>1.0?0.04*Math.sin(t*20):0);
  L.h=['もう\n遅れています！','red',V(1.25,2.62,0),eout((u-1.0)/0.2),0,0.85*back((u-1.0)/0.3)];
  L.m=['すぐ\n向かって','y',V(0,2.62,0),eout((u-2.6)/0.2),0,0.85*back((u-2.6)/0.3)];
  L.l=['まだ\n時間あります','teal',V(-1.25,2.62,0),eout((u-3.9)/0.2),0,0.85*back((u-3.9)/0.3)]}
 if(id==='alley'){S.g.visible=false;slump(t,(u-0.9)%1.1);
  if(u>0.9)L.c=['ゴホッ','',vHead().add(V(-0.55,-0.45,0.6)),eout((u-0.9)/0.15),0,back((u-0.9)/0.25),true];
  if(u>2.2){L.c[3]=0;L.g=['うぅ…','',vHead().add(V(0.55,-0.45,0.6)),eout((u-2.2)/0.15),0,back((u-2.2)/0.25),true]}}
 if(id==='predict'){const k=eio(clamp(u/1.4));S.g.position.set(lerp(2.4,0.55,k),0,-0.45);if(k<1)walk(S,t);
  else{S.g.rotation.y=lerp(0,-PI/2,eio(clamp((u-1.4)/0.4)));S.pose(0,1.2,0.4);S.head.rotation.z=-0.25}
  bub('b','大丈夫ですか？',sHead().add(V(-0.6,-0.35,0.7)),1.9)}
 if(id==='result'){set.visible=false;[S,Vt].forEach(Q=>Q.g.visible=false);st.visible=true;
  const P=[[0.63,2.4],[0.45,4.3],[0.10,6.9]];bars.forEach((b,i)=>b.scale.set(1,P[i][0]*BH*Math.max(0.001,back((u-P[i][1])/0.6))+0.001,1));
  const nm=['余裕あり\n63%','すぐ向かう\n45%','遅れている\n10%'],cl=['teal','y','red'],xs=[-0.85,0,0.85];
  P.forEach(([v,at],i)=>{L['b'+i]=[nm[i],cl[i],V(xs[i],0.1+v*BH+0.32,0.3),eout((u-at-0.3)/0.25),0,back((u-at-0.3)/0.35)]});
  tag('c','助けた人の割合','',V(0,-0.25,0.4),0.6)}
 if(id==='theme_res'){const k=clamp((u-1.6)/2.6);const x=lerp(2.2,-2.2,k);S.g.position.set(x,0,-0.92);run(S,t);
  S.g.position.y+=0.42*Math.max(0,1-Math.pow(x/0.45,2));
  if(u>1.6)tag('b','またいで行った','red',V(0.95,1.25,-0.9),2.6)}
 if(id==='why'){const k=clamp(u/len);S.g.position.set(lerp(2.6,-2.2,k),0,-0.3);run(S,t);
  clock.visible=true;clock.position.set(1.3,1.95,-1.55);clock.scale.setScalar(0.8*Math.max(0.001,back((u-2.6)/0.4)));hM.rotation.z=-t*PI*2*0.6;hH.rotation.z=-t*PI*0.1;
  L.a=['信仰の深さ','',V(-0.9,1.95,-1.55),eout((u-0.9)/0.2)*(u<2.6?1:0.35),0,0.85*back((u-0.9)/0.3)];
  tag('b','急いでいるか','red',V(1.3,1.25,-1.4),3.0,1.2)}
 if(id==='but'){E.g.visible=true;E.g.position.set(-3.4,0,-0.3);E.g.rotation.y=0;S.g.position.set(-1.7,0,-0.35);S.g.rotation.y=PI/2*0;
  S.head.rotation.y=u>3.4?0.9*Math.sin((u-3.4)*2.4):0;
  tag('w','待っている人','teal',wpos(E.head).add(V(0,0.62,0)),4.0);
  tag('v','倒れた人','red',vHead().add(V(0,0.75,0)),5.0);
  tag('x','板挟み','y',sHead().add(V(0,0.65,0)),6.4)}
 if(id==='end'||id==='cite'||id==='outro'){S.g.visible=false;slump(t,(u-0.6)%2.2);
  if(id==='end')tag('q','？','y',vHead().add(V(0,0.6,0)),1.6,1.3)}
 return L;
}
return {SHOTS,update};
}
