// Brickman, Coates & Janoff-Bulman (1978) — lottery winners vs. controls vs. accident victims
// + Lindqvist, Östling & Cesarini (2020) — long-run effects of lottery wealth (Sweden)
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI;
const GOLD=0xe9b51e,BLUE=0x5b7db1,TEAL=0x0f7a70;

// ---------- three people: winner (W), ordinary person (C), accident victim in a wheelchair (P) ----------
const W=person({seated:false,shirt:GOLD,pants:0x3d405b,hair:0x5b3a29,pos:V(-1.15,0,0),rotY:PI/2});
const C=person({seated:false,shirt:BLUE,pants:0x4a4e69,hair:0x222222,glasses:true,pos:V(0,0,0),rotY:PI/2});
const chair=new THREE.Group();scene.add(chair);chair.position.set(1.2,0,0);chair.rotation.y=PI/2;
{const fm=mat(0x8d99ae,{metalness:.5,roughness:.35}),sm=mat(0x2b2d42);
 rbox(0.62,0.08,0.66,0.03,sm,V(0,0.66,0),chair);rbox(0.08,0.62,0.62,0.03,sm,V(0.3,1.0,0),chair);
 for(const z of [-0.4,0.4]){const w=mesh(new THREE.TorusGeometry(0.4,0.04,12,40),fm,V(0.12,0.44,z),chair);
  for(let i=0;i<4;i++){const s=rbox(0.02,0.78,0.02,0.01,fm,V(0.12,0.44,z),chair);s.rotation.z=i*PI/4}
  mesh(new THREE.TorusGeometry(0.1,0.025,8,20),fm,V(-0.35,0.12,z),chair);
  limb(V(0.12,0.44,z),V(-0.35,0.12,z),0.02,fm,chair)}
 for(const z of [-0.34,0.34])limb(V(-0.42,0.05,z),V(-0.25,0.66,z),0.02,fm,chair);}
const P=person({parent:chair,shirt:TEAL,pants:0x6d6875,hair:0x9c6644,pos:V(0.05,-0.05,0)});
const PEOPLE=[W,C,P];

// ---------- props ----------
// lottery ticket
const ticket=new THREE.Group();scene.add(ticket);
rbox(0.9,0.45,0.03,0.03,mat(0xfff3c4),V(0,0,0),ticket);
rbox(0.86,0.1,0.035,0.01,mat(0xe63946),V(0,0.15,0),ticket);
for(let i=0;i<5;i++)mesh(new THREE.CylinderGeometry(0.055,0.055,0.04,20),mat(GOLD,{metalness:.6,roughness:.3}),V(-0.3+i*0.15,-0.06,0.01),ticket).rotation.x=PI/2;
// giant check held by the winner
const check=new THREE.Group();scene.add(check);
rbox(1.5,0.72,0.04,0.03,mat(0xffffff),V(0,0,0),check);rbox(1.42,0.08,0.045,0.01,mat(0x2a9d8f),V(0,0.27,0),check);
rbox(0.6,0.02,0.045,0.005,mat(0x111111),V(0.35,-0.22,0),check);
// coins (shower)
const coinM=mat(GOLD,{metalness:.7,roughness:.25});
const coins=[...Array(26)].map((_,i)=>{const c=mesh(new THREE.CylinderGeometry(0.09,0.09,0.025,24),coinM);c.userData={x:Math.sin(i*12.9898)*1.6,z:Math.cos(i*7.233)*0.6+0.4,d:(i*0.137)%1.3,s:0.8+((i*0.61)%0.5)};return c});
function shower(u,on){coins.forEach(c=>{const q=c.userData;const k=u-q.d;c.visible=on&&k>0;if(!c.visible)return;
 const y=4.2-2.8*k*k*q.s;c.position.set(q.x,Math.max(0.03,y),q.z);c.rotation.set(k*7*q.s,0,k*4)})}
// money stacks
const stacks=new THREE.Group();scene.add(stacks);
{const bm=mat(0x7fb77e),bm2=mat(0x5e9c5d);for(let s=0;s<3;s++)for(let j=0;j<6;j++)rbox(0.5,0.07,0.26,0.02,j%2?bm:bm2,V(s*0.56-0.56,0.04+j*0.075,0),stacks)}
// rating scale 0..5 (six blocks)
const scale6=new THREE.Group();scene.add(scale6);const blocks=[];
for(let i=0;i<6;i++){const m=mat(0xffffff);const b=rbox(0.42,0.42,0.2,0.06,m,V((i-2.5)*0.5,0,0),scale6);blocks.push({b,m})}
const marker=new THREE.Group();scale6.add(marker);
{const mk=mesh(new THREE.ConeGeometry(0.12,0.24,20),mat(0xe63946),V(0,0,0),marker);mk.rotation.z=PI}
// small pleasures: TV, breakfast, chat
const tv=new THREE.Group();scene.add(tv);
rbox(1.0,0.66,0.14,0.04,mat(0x2b2d42),V(0,0.55,0),tv);
const scrM=new THREE.MeshStandardMaterial({color:0x7fc8f8,emissive:0x2d6a8e,roughness:.3});rbox(0.86,0.52,0.02,0.02,scrM,V(0,0.55,0.075),tv);
rbox(0.3,0.06,0.2,0.02,mat(0x2b2d42),V(0,0.2,0),tv);limb(V(0,0.22,0),V(0,0.3,0),0.04,mat(0x2b2d42),tv);
const bfast=new THREE.Group();scene.add(bfast);
mesh(new THREE.CylinderGeometry(0.42,0.38,0.05,32),mat(0xffffff),V(0,0.03,0),bfast);
rbox(0.3,0.06,0.3,0.05,mat(0xd9a05b),V(-0.1,0.09,0),bfast);rbox(0.2,0.02,0.2,0.03,mat(0xf6d55c),V(-0.1,0.13,0),bfast);
{const mug=mesh(new THREE.CylinderGeometry(0.13,0.12,0.28,24),mat(0xe76f51),V(0.55,0.14,0),bfast);const h=mesh(new THREE.TorusGeometry(0.07,0.025,8,16),mat(0xe76f51),V(0.69,0.15,0),bfast);
 mesh(new THREE.CylinderGeometry(0.11,0.11,0.01,24),mat(0x5b3a29),V(0.55,0.275,0),bfast)}
const chatA=person({seated:false,shirt:0xf4a261,pants:0x3d405b,hair:0x222222});chatA.g.scale.setScalar(0.55);
const chatB=person({seated:false,shirt:0x8ecae6,pants:0x3d405b,hair:0x7f5539});chatB.g.scale.setScalar(0.55);
// bar chart stage (0..5 points)
const BH=0.36,BX=[-0.8,0,0.8],BC=[GOLD,BLUE,TEAL];
const st=new THREE.Group();scene.add(st);
rbox(3.0,0.1,0.9,0.05,mat(0xffffff),V(-0.05,0.05,0),st);
const bars=BX.map((x,i)=>{const b=new THREE.Group();b.position.set(x,0.1,0);st.add(b);rbox(0.6,1,0.6,0.08,mat(BC[i]),V(0,0.5,0),b);b.scale.set(1,0.001,1);return b});
const ghosts=BX.slice(0,2).map((x,i)=>{const m=new THREE.MeshStandardMaterial({color:BC[i],transparent:true,opacity:0.32,roughness:.5});const b=new THREE.Group();b.position.set(x,0.1,0);st.add(b);rbox(0.6,1,0.6,0.08,m,V(0,0.5,0),b);b.scale.set(1,0.001,1);return b});
const mid=rbox(2.7,0.03,0.04,0.01,mat(0x111111),V(-0.15,0.1+2.5*BH,0.34),st);
const ticks=[0,1,2,3,4,5].map(v=>rbox(0.12,0.025,0.04,0.01,mat(0x555555),V(-1.3,0.1+v*BH,0.34),st));
const setBar=(b,v)=>b.scale.set(1,Math.max(0.001,v*BH),1);
// treadmill
const tm=new THREE.Group();scene.add(tm);
rbox(2.2,0.22,0.9,0.06,mat(0x3d405b),V(0,0.11,0),tm);const beltM=mat(0x22223b);rbox(2.0,0.02,0.75,0.01,beltM,V(0,0.23,0),tm);
const stripes=[...Array(8)].map(()=>rbox(0.06,0.01,0.74,0.005,mat(0x9a8c98),V(0,0.245,0),tm));
limb(V(-0.95,0.2,-0.38),V(-1.05,1.25,-0.38),0.03,mat(0x8d99ae),tm);limb(V(-0.95,0.2,0.38),V(-1.05,1.25,0.38),0.03,mat(0x8d99ae),tm);
rbox(0.14,0.06,0.86,0.03,mat(0x8d99ae),V(-1.05,1.25,0),tm);
// crowd of small figures (Sweden study)
const crowd=new THREE.Group();scene.add(crowd);
{const g=new THREE.CapsuleGeometry(0.035,0.05,4,8),h=new THREE.SphereGeometry(0.032,10,8);const m=mat(0x9aa5b1);
 const N=33*14,bi=new THREE.InstancedMesh(g,m,N),hi=new THREE.InstancedMesh(h,m,N);const M=new THREE.Matrix4();let n=0;
 for(let r=0;r<14;r++)for(let c=0;c<33;c++){const x=(c-16)*0.095+(r%2)*0.04,z=(r-7)*0.11;M.makeTranslation(x,0.06,z);bi.setMatrixAt(n,M);M.makeTranslation(x,0.135,z);hi.setMatrixAt(n,M);n++}
 crowd.add(bi);crowd.add(hi);}
// long-run chart: two lines over time (life satisfaction rises & stays; happiness ~flat)
const lr=new THREE.Group();scene.add(lr);
rbox(3.0,0.05,0.4,0.02,mat(0x555555),V(0,0,0),lr);rbox(0.05,2.0,0.4,0.02,mat(0x555555),V(-1.5,1.0,0),lr);
const seg=(a,b,c)=>{const o=limb(a,b,0.05,mat(c),lr);return o};
const lineLS=[],lineH=[];
{const ls=[[-1.4,0.6],[-0.9,0.6],[-0.6,1.45],[0.2,1.5],[1.0,1.48],[1.4,1.5]],hp=[[-1.4,0.55],[-0.9,0.55],[-0.6,0.66],[0.2,0.62],[1.0,0.65],[1.4,0.63]];
 for(let i=0;i<ls.length-1;i++){lineLS.push(seg(V(ls[i][0],ls[i][1],0.1),V(ls[i+1][0],ls[i+1][1],0.1),GOLD));lineH.push(seg(V(hp[i][0],hp[i][1],0.15),V(hp[i+1][0],hp[i+1][1],0.15),0x7a7a7a))}}

// ---------- helpers ----------
function standPose(Q){Q.head.rotation.set(0,0,0);Q.g.rotation.z=0;Q.pose(0,0.5,1.0);Q.pose(1,0.5,1.0)}
function cheer(Q,t,amp=1){Q.pose(0,2.6+0.2*Math.sin(t*9),0.3);Q.pose(1,2.6-0.2*Math.sin(t*9),0.3);Q.g.position.y=0.12*amp*Math.abs(Math.sin(t*6))}
function walk(Q,t,f=8){Q.g.position.y=0.03*Math.abs(Math.sin(t*f));Q.pose(0,0.5+0.4*Math.sin(t*f),0.9);Q.pose(1,0.5-0.4*Math.sin(t*f),0.9)}
function holdCheck(Q,u,at){check.visible=true;const s=Math.max(0.001,back((u-at)/0.4));check.scale.setScalar(s);const h=wpos(Q.head);check.position.set(h.x,h.y-0.75,h.z+0.55);Q.pose(0,1.25,0.25);Q.pose(1,1.25,0.25)}

const SHOTS={
 // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(-1.15,2.0,7.4),V(-1.15,1.9,0),V(-1.15,1.9,6.6),V(-1.15,1.85,0),'dark',38],
 hook2:[V(-0.55,2.0,7.6),V(-0.55,1.75,0),V(-0.55,1.95,7.0),V(-0.55,1.7,0),'dark',38],
 title:[V(2.4,3.0,9.4),V(0,1.55,0),V(1.8,2.8,8.8),V(0,1.5,0),'cream',38],
 winners:[V(-0.9,1.9,6.8),V(-1.15,1.75,0),V(-0.95,1.85,6.2),V(-1.15,1.7,0),'sky',40],
 others:[V(1.4,2.0,6.0),V(0.7,1.6,0),V(0.6,2.0,8.8),V(0.05,1.6,0),'lav',40],
 ask:[V(0,1.5,9.2),V(0,1.25,0),V(0,1.45,8.6),V(0,1.25,0),'mint',38],
 small:[V(0,2.0,8.4),V(0,1.25,0),V(0,1.95,7.9),V(0,1.25,0),'rose',40],
 predict:[V(0,2.1,9.8),V(0,1.25,0),V(0,2.0,9.4),V(0,1.25,0),'sky',36],
 result:[V(0,2.1,9.8),V(0,1.25,0),V(0,2.0,9.4),V(0,1.25,0),'mint',36],
 victim:[V(0,2.0,9.4),V(0,1.25,0),V(0,2.0,9.8),V(0,1.25,0),'cream',36],
 pleasure:[V(0,2.1,9.8),V(0,1.25,0),V(0,2.0,9.4),V(0,1.25,0),'rose',36],
 why:[V(-2.2,2.4,7.6),V(-0.2,1.65,0),V(-1.8,2.3,7.0),V(-0.2,1.6,0),'lav',40],
 but:[V(0,4.8,5.4),V(0,0.2,0),V(0,4.2,4.4),V(0,0.2,0),'gray',40],
 later:[V(0,1.1,9.6),V(0,1.15,0),V(0,1.1,9.1),V(0,1.15,0),'mint',38],
 end:[V(-1.15,1.9,6.6),V(-1.15,1.85,0),V(-1.15,1.85,5.8),V(-1.15,1.8,0),'dark',38],
};

function update(id,u,t,s){
 const L={};
 // reset everything
 for(const Q of PEOPLE){Q.g.visible=true;standPose(Q);Q.headM.opacity=1}
 W.g.position.set(-1.15,0,0);C.g.position.set(0,0,0);chair.visible=true;chair.position.set(1.2,0,0);P.pose(0,0.3,1.2);P.pose(1,0.3,1.2);
 [ticket,check,stacks,scale6,tv,bfast,st,tm,crowd,lr].forEach(o=>o.visible=false);chatA.g.visible=chatB.g.visible=false;
 shower(0,false);ghosts.forEach(g=>g.visible=true);bars.forEach(b=>b.visible=true);
 const tag=(k,txt,cls,w,at,sc=1,until=1e9)=>{L[k]=[txt,cls,w,u<until?eout((u-at)/0.22):0,0,sc*back((u-at)/0.32)]};
 const bub=(k,txt,w,at,until=1e9)=>{L[k]=[txt,'',w,u<until?eout((u-at)/0.2):0,0,back((u-at)/0.3),true]};
 const peopleOnly=on=>{for(const Q of PEOPLE)Q.g.visible=on;chair.visible=on};
 const barStage=()=>{peopleOnly(false);st.visible=true;for(let v=0;v<=5;v++)L['t'+v]=[String(v),'',V(-1.5,0.1+v*BH,0.34),0.85,0,0.7]};

 if(id==='hook'){C.g.visible=false;chair.visible=false;cheer(W,t,1);shower(u+0.6,true);
  ticket.visible=true;const h=wpos(W.head);ticket.position.set(h.x+0.75,h.y+0.15,0.3);ticket.rotation.set(0,0,0.25+0.08*Math.sin(t*5));
  tag('q','お金 ＝ 幸せ？','y',V(-1.15,0.7,0.8),1.6,1.2)}
 if(id==='hook2'){chair.visible=false;cheer(W,t,0.6);stacks.visible=true;stacks.position.set(-1.25,0,0.75);stacks.scale.setScalar(0.7);shower(u,u<2.5);
  tag('a','当選者','y',V(-1.15,0.25,0.9),0.8);tag('b','普通の人','',V(0,0.25,0.9),1.2);
  tag('eq','≒','',V(-0.58,1.2,0.3),3.4,2.0)}
 if(id==='title'){W.pose(0,1.7,0.6);tag('t','Brickman et al. (1978)','',V(0,2.75,0),0.3)}
 if(id==='winners'){C.g.visible=false;chair.visible=false;holdCheck(W,u,0.3);
  L.amt=['$50,000〜\n$1,000,000','y',wpos(check).add(V(0,0.02,0.05)),eout((u-0.9)/0.2),0,0.85*back((u-0.9)/0.3)];
  tag('n','当選者 22人','',V(-1.15,0.35,0.8),2.4,1.1)}
 if(id==='others'){
  tag('c','普通の人\n22人','',wpos(C.head).add(V(0,0.55,0)),0.9,0.85);
  tag('p','事故で\nまひした人\n29人','teal',wpos(P.head).add(V(0,0.7,0)),2.2,0.85);
  tag('w','当選者\n22人','y',wpos(W.head).add(V(0,0.55,0)),3.0,0.85)}
 if(id==='ask'){peopleOnly(false);scale6.visible=true;scale6.position.set(0,1.2,0);
  blocks.forEach((B,i)=>{B.b.scale.setScalar(Math.max(0.001,back((u-0.2-i*0.08)/0.3)));B.m.color.set(0xffffff)});
  for(let i=0;i<6;i++)L['n'+i]=[String(i),'',V((i-2.5)*0.5,1.2,0.15),eout((u-0.3-i*0.08)/0.2),0,0.9];
  const k=eio(clamp((u-1.6)/2.0));marker.position.set(lerp(-1.25,1.25,k)*(u<3.8?1:1),0.45+0.05*Math.sin(t*6),0.1);marker.visible=u>1.4;
  tag('lo','全く\n幸せでない','',V(-1.0,0.55,0.2),0.8,0.75);tag('hi','とても\n幸せ','y',V(1.1,0.55,0.2),1.2,0.75)}
 if(id==='small'){peopleOnly(false);
  tv.visible=true;tv.position.set(-0.95,0.4,0);tv.scale.setScalar(Math.max(0.001,back((u-0.2)/0.35)));scrM.emissive.setHSL((t*0.15)%1,0.5,0.2);
  bfast.visible=true;bfast.position.set(0.0,0.4,0.6);bfast.scale.setScalar(Math.max(0.001,back((u-0.8)/0.35)));
  chatA.g.visible=chatB.g.visible=u>1.5;chatA.g.position.set(0.75,0,0.2);chatA.g.rotation.y=0.3;chatB.g.position.set(1.25,0,0.2);chatB.g.rotation.y=PI-0.3;
  chatA.head.rotation.z=0.1*Math.sin(t*5);chatB.head.rotation.z=0.1*Math.sin(t*5+1);
  tag('a','テレビ','',V(-0.95,1.6,0),0.4,0.9);tag('b','朝ごはん','',V(0,1.0,0.6),1.0,0.9);tag('c','おしゃべり','',V(1.0,1.75,0.2),1.7,0.9)}
 if(id==='predict'){barStage();bars.forEach(b=>setBar(b,0));bars[2].visible=false;
  setBar(ghosts[0],4.9*eout((u-0.6)/1.2));setBar(ghosts[1],2.6*eout((u-1.0)/1.0));
  L.ga=['？','y',V(BX[0],0.1+4.9*BH+0.3,0.3),eout((u-1.8)/0.2),0,1.4*back((u-1.8)/0.3)];
  tag('x0','当選者','y',V(BX[0],-0.28,0.4),0.3,0.8);tag('x1','普通の人','',V(BX[1],-0.28,0.4),0.3,0.8);tag('pr','予想','',V(1.05,2.1,0.3),0.6,1.1)}
 if(id==='result'){barStage();bars[2].visible=false;
  ghosts.forEach((g,i)=>setBar(g,[4.9,2.6][i]*(1-eout(u/0.4))));
  setBar(bars[0],4.00*back((u-1.2)/0.6));setBar(bars[1],3.82*back((u-2.15)/0.6));
  L.v0=['4.00','y',V(BX[0],0.1+4.0*BH+0.32,0.3),eout((u-1.5)/0.2),0,back((u-1.5)/0.3)];
  L.v1=['3.82','',V(BX[1],0.1+3.82*BH+0.32,0.3),eout((u-2.45)/0.2),0,back((u-2.45)/0.3)];
  tag('x0','当選者','y',V(BX[0],-0.28,0.4),0,0.8);tag('x1','普通の人','',V(BX[1],-0.28,0.4),0,0.8);
  tag('eq','差なし','red',V(-0.4,2.3,0.4),3.6,1.1)}
 if(id==='victim'){barStage();ghosts.forEach(g=>g.visible=false);setBar(bars[0],4.0);setBar(bars[1],3.82);setBar(bars[2],2.96*back((u-0.4)/0.6));
  L.v0=['4.00','y',V(BX[0],0.1+4.0*BH+0.32,0.3),1,0,1];L.v1=['3.82','',V(BX[1],0.1+3.82*BH+0.32,0.3),1,0,1];
  L.v2=['2.96','teal',V(BX[2],0.1+2.96*BH+0.32,0.3),eout((u-0.8)/0.2),0,back((u-0.8)/0.3)];
  mid.scale.x=Math.max(0.001,eout((u-2.5)/0.5));tag('m','真ん中\n2.5','red',V(1.42,0.1+2.5*BH,0.5),2.7,0.7);
  tag('x0','当選者','y',V(BX[0],-0.28,0.4),0,0.75);tag('x1','普通の人','',V(BX[1],-0.28,0.4),0,0.75);tag('x2','まひした人','teal',V(BX[2],-0.28,0.4),0.3,0.75)}
 if(id!=='victim')mid.scale.x=0.001;
 if(id==='pleasure'){barStage();ghosts.forEach(g=>g.visible=false);
  const tgt=[3.33,3.82,3.48],from=[4.0,3.82,2.96],k=eio(clamp((u-2.4)/0.6));bars.forEach((b,i)=>setBar(b,lerp(from[i],tgt[i],k)));
  tgt.forEach((v,i)=>{const val=lerp(from[i],v,k);L['p'+i]=[v.toFixed(2),['y','','teal'][i],V(BX[i],0.1+val*BH+0.32,0.3),eout((u-2.7)/0.2),0,back((u-2.7)/0.3)]});
  tag('d','↓ いちばん低い','red',V(BX[0],0.1+3.33*BH+0.85,0.3),3.3,0.8);
  tag('x0','当選者','y',V(BX[0],-0.28,0.4),0,0.75);tag('x1','普通の人','',V(BX[1],-0.28,0.4),0,0.75);tag('x2','まひした人','teal',V(BX[2],-0.28,0.4),0,0.75)}
 if(id==='why'){C.g.visible=false;chair.visible=false;tm.visible=true;tm.position.set(0,0,0);
  W.g.position.set(0.1,0.24,0);walk(W,t,9);W.g.position.y+=0.24;
  stripes.forEach((sp,i)=>{sp.position.x=((i*0.25-t*1.2)%2+2)%2-1.0});
  stacks.visible=true;stacks.position.set(-1.3,0,0.9);stacks.scale.setScalar(0.6);
  tag('a','いつもの\n楽しみ','',V(0.85,2.0,0.6),1.4,0.85);tag('b','色あせる','red',V(0.85,1.35,0.6),3.2,0.85);
  tag('c','快楽のトレッドミル','y',V(0,-0.2,0.9),0.6,0.9)}
 W.g.rotation.y=id==='why'?0:PI/2;
 if(id==='but'){peopleOnly(false);crowd.visible=true;crowd.scale.setScalar(Math.max(0.001,eout((u-2.4)/0.8)));
  tag('a','小さな研究','',V(0,1.2,0),0.3,0.9,2.3);
  tag('y','2020年 スウェーデン','',V(0,0.35,-0.9),2.6,0.9);tag('n','約3,300人','y',V(0,0.5,0.9),5.7,1.2)}
 if(id==='later'){peopleOnly(false);lr.visible=true;
  const k1=clamp((u-1.2)/2.0),k2=clamp((u-4.4)/2.4);
  lineLS.forEach((o,i)=>o.visible=k1>i/lineLS.length);lineH.forEach((o,i)=>o.visible=k2>i/lineH.length);
  tag('ax','当選からの年数 →','',V(0.9,0.2,0.3),0.2,0.7,4.9);
  tag('ls','人生の満足度 ↑','y',V(0.4,1.85,0.3),1.8,0.85);
  tag('lt','10年以上つづく','',V(0.6,1.15,0.3),3.0,0.7);
  tag('hp','毎日の幸福感 ≒','',V(0.4,0.3,0.4),5.0,0.85)}
 if(id==='end'||id==='cite'||id==='outro'){C.g.visible=false;chair.visible=false;holdCheck(W,u,-1);W.head.rotation.z=0.18*Math.sin(t*1.5);
  if(id==='end'){L.amt=['$1,000,000','y',wpos(check).add(V(0,0.02,0.05)),1,0,0.85];tag('q','？','y',wpos(W.head).add(V(0.65,0.1,0)),1.6,1.4)}}
 return L;
}
return {SHOTS,update};
}
