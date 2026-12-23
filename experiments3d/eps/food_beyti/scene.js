// 世界1位: ベイティ・ケバブ。よく知られた形 → 本家の店の形
import {makeFood} from '../../food.js';
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,person,sun,rim,hemi}=K;const F=makeFood(K);
const G={};const grp=n=>G[n]=F.group(V(0,0,0));
// 冒頭: 寿司とピザに×、真ん中に銀のふた
const A=grp('hook');F.table(A,'#8a5a34','#4d2c14',22);
const su=F.group(V(-.72,0,1.0),A);su.scale.setScalar(.56);F.plate(su,1.05,0x2d3138);F.nigiri(su,V(0,.05,-.3),'chutoro');F.nigiri(su,V(0,.05,.42),'akami');
const pz=F.group(V(.74,0,1.0),A);pz.scale.setScalar(.47);F.plate(pz,1.35);const pp=F.pizza(pz);pp.position.y=.06;pp.scale.setScalar(.88);
const cA=F.group(V(0,0,-.95),A);cA.scale.setScalar(.82);F.plate(cA,1.45);F.cloche(cA,1.3);const q1=F.big(cA,'？',V(0,.85,1.35),1.1,'#c1121f');
const x1=F.big(A,'×',V(-.72,.6,1.1),.95),x2=F.big(A,'×',V(.74,.6,1.1),.95);
// 順位
const B=grp('rank');const pd=F.podium(B,1);const bt=F.group(V(0,0,0),pd.top);const s1=F.beytiSarma(bt);s1.scale.setScalar(1.02);const cl=F.cloche(pd.top,1.42);const fB=F.flag(pd.top,V(.62,.1,-.6),'tr',1.05);const stB=F.steam(pd.top,V(0,.5,0));const conf=F.confetti(B);
// 炭火の串
const C=grp('skewer');const gr=F.grill(C,3.4,1.6);const mt=F.meatTex('#7d3f22','#3a180b','#b06a3f',4,{herb:1});const sk=[];for(let i=0;i<3;i++){const g=F.group(V(0,.62,-.5+.5*i),C);limb(V(-2.2,0,0),V(2.2,0,0),.022,mat(0xcfd4da,{metalness:.9,roughness:.25}),g);
 const ge=F.jitter(new THREE.CapsuleGeometry(.165,2.1,16,40,40),.035,6,i*5);ge.rotateZ(Math.PI/2);const q=ge.attributes.position;for(let k=0;k<q.count;k++){const f=1+.09*Math.sin(q.getX(k)*17);q.setY(k,q.getY(k)*f*.85);q.setZ(k,q.getZ(k)*f)}ge.computeVertexNormals();
 mesh(ge,F.phys(0xffffff,{map:mt,bumpMap:mt,bumpScale:2,roughness:.38,clearcoat:.45}),V(0,0,0),g);sk.push(g)}
const smk=F.steam(C,V(0,.7,0),{n:14,w:2.2,h:2.3,op:.3,s:1.5,color:0xf2ece6});
// 巻いて切る
const D=grp('roll');F.table(D,'#c89a62','#8a5a2c',14);const board=F.group(V(0,0,0),D);rbox(3.6,.12,2.7,.06,mat(0xffffff,{map:F.woodTex('#dcb27a','#a8763c',3),roughness:.6}),V(0,.06,0),board);
const lt=F.lavashTex(4),lm=mat(0xffffff,{map:lt,bumpMap:lt,bumpScale:1,roughness:.8,side:THREE.DoubleSide});const NS=120,LEN=2.3;const lg=new THREE.PlaneGeometry(2.3,LEN,2,NS);const lav=mesh(lg,lm,V(0,.13,0),D);
const core=mesh((()=>{const g=F.jitter(new THREE.CapsuleGeometry(.15,2.05,12,32,30),.02,6);g.rotateZ(Math.PI/2);return g})(),F.phys(0xffffff,{map:mt,roughness:.4,clearcoat:.4}),V(0,.3,0),D);
function rollTo(k){// 手前(+z)の端から奥へ巻く。w=巻いた長さ
 const w=k*LEN,q=lg.attributes.position,r0=.17,th=.022;const turns=w/(2*Math.PI*.21),rO=r0+th*turns;const zc=LEN/2-w*.86;for(let i=0;i<=NS;i++){const s=i/NS*LEN;let y,z;if(s>=w){y=0;z=LEN/2-s+0;z=zc-(s-w)}else{const back_=w-s,a=back_/.21,r=rO-th*a/6.283;y=rO-r*Math.cos(a);z=zc+r*Math.sin(a)}for(let j=0;j<3;j++){const id=i*3+j;q.setY(id,y);q.setZ(id,z)}}
 q.needsUpdate=true;lg.computeVertexNormals();core.position.set(0,.13+rO,zc);return {rO,zc}}
const cuts=[];for(let i=0;i<6;i++){const g=F.group(V(0,.36,0),D);const c=F.slice(g,V(0,0,0),i,.235,.36);c.rotation.z=Math.PI/2;cuts.push(g)}
const knife=F.group(V(0,0,0),D);{const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(1.5,0);sh.quadraticCurveTo(1.95,.12,2.05,.36);sh.lineTo(0,.36);const b=mesh(new THREE.ExtrudeGeometry(sh,{depth:.02,bevelEnabled:false}),mat(0xdfe5ea,{metalness:.95,roughness:.18}),V(0,0,0),knife);b.rotation.y=Math.PI/2;rbox(.09,.2,.9,.04,mat(0x2a1a12),V(.01,.25,.42),knife)}
// ソースとヨーグルト
const E=grp('sauce');F.table(E,'#8a5a34','#4d2c14',16);const pl=F.beytiSarma(E);const stE=F.steam(E,V(0,.5,0));F.pepper(E,V(1.0,.1,1.5),.5);
// 人と小さな店
const M=grp('man');const wall=mat(0xe9d9b8,{roughness:.9});rbox(9,5,.1,.02,wall,V(0,2.5,-2.6),M);const fl=mesh(new THREE.PlaneGeometry(12,9),mat(0xffffff,{map:F.canvas(512,512,c=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.fillStyle=(i+j)%2?'#c9a27c':'#f1e4cc';c.fillRect(i*64,j*64,64,64)}}),roughness:.6}),V(0,.005,0),M);fl.rotation.x=-Math.PI/2;
const ch=person({parent:M,seated:false,shirt:0xffffff,pants:0x30343f,hair:0x3b2a20,pos:V(-.35,0,.5),rotY:Math.PI/2});rbox(.06,.75,.5,.02,mat(0xb23a48),V(-.33,1.0,0),ch.g);const mu=rbox(.05,.05,.24,.02,mat(0x3b2a20),V(-.355,-.1,0),ch.head);
const fa=person({parent:M,seated:false,shirt:0x6d7f9c,pants:0x3a3a42,hair:0xb9b9b9,pos:V(.62,0,.1),rotY:Math.PI/2+.25});
const tabs=[];[[-1.2,1.75],[-.4,2.0],[.4,2.0],[1.2,1.75]].forEach(([x,z],i)=>{const g=F.group(V(x*1.0,0,z),M);mesh(new THREE.CylinderGeometry(.34,.34,.06,36),mat(0xb23a48),V(0,.72,0),g);mesh(new THREE.CylinderGeometry(.05,.05,.7,12),mat(0x4a3220),V(0,.36,0),g);const p=F.group(V(0,.75,0),g);p.scale.setScalar(.19);F.plate(p,1.3);tabs.push(g)});
// 本家の店のふた → 中身
const T=grp('twist');F.table(T,'#6e4327','#3a2010',16);const og=F.beytiOrig(T);const cT=F.cloche(T,1.5);const stT=F.steam(T,V(0,.5,0));const qT=F.big(T,'？',V(0,1.0,1.55),1.2,'#c1121f');
// かたまり肉を脂で巻く
const O=grp('orig');const gr2=F.grill(O);gr2.visible=false;const oB=F.group(V(0,0,0),O);F.table(oB,'#c89a62','#8a5a2c',14);
const raw=F.meatTex('#a8323a','#7a1a24','#d2686a',9),fatT=F.canvas(512,64,(c,w,h)=>{c.fillStyle='#fbeedd';c.fillRect(0,0,w,h);F.blot(c,w,h,3,'#f0c9b4',60,4,18,.2,.5);c.fillStyle='rgba(150,80,50,.55)';c.fillRect(0,0,w,5);c.fillRect(0,h-5,w,5)});
const lo=F.group(V(0,0,0),O);const lge=F.jitter(new THREE.CapsuleGeometry(.36,1.4,20,48,30),.016,2.5);lge.rotateZ(Math.PI/2);const rawM=F.phys(0xffffff,{map:raw,roughness:.35,clearcoat:.5});const loin=mesh(lge,rawM,V(0,0,0),lo);
const ws=[];{const N=260,TU=8;const pos=[],uv=[],ix=[];for(let i=0;i<=N;i++){const a=i/N*TU*6.2832,x=-.98+1.96*i/N;for(const d of [-.128,.128]){const e=clamp((1.1-Math.abs(x+d))/.42);const r=.425*Math.sqrt(clamp(.12+.88*(1-(1-e)*(1-e))))+.01*Math.sin(a*3);pos.push(x+d,r*Math.cos(a),r*Math.sin(a));uv.push(i/N*8,d>0?1:0)}}for(let i=0;i<N;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();fatT.wrapS=THREE.RepeatWrapping;const m=mesh(g,F.phys(0xffffff,{map:fatT,roughness:.35,clearcoat:.5,side:THREE.DoubleSide}),V(0,0,0),lo);ws.push(m,N*6)}
const smO=F.steam(O,V(0,.9,0),{n:14,w:1.8,h:2.2,op:.3,s:1.5});
// 2つ並べる
const Q=grp('ask');F.table(Q,'#8a5a34','#4d2c14',22);const L1=F.group(V(-.0,0,-1.35),Q);L1.scale.setScalar(.84);F.beytiOrig(L1);const L2=F.group(V(0,0,1.25),Q);L2.scale.setScalar(.84);F.beytiSarma(L2);const st1=F.steam(L1,V(0,.4,0),{seed:5}),st2=F.steam(L2,V(0,.4,0));
const G2=(d,n,h,tz=0)=>V(0,h,tz+n);
const SHOTS={
 hook:[V(0,7.0,8.4),V(0,.25,.25),V(0,6.6,7.9),V(0,.25,.25),'warm',32],
 rank:[V(.6,4.6,11.4),V(0,.75,0),V(-.4,5.2,9.8),V(0,.7,0),'red',32],
 skewer:[V(-1.6,4.4,8.6),V(0,.3,0),V(1.0,3.9,7.4),V(0,.3,0),'dark2',32],
 roll:[V(.5,6.0,7.8),V(0,.1,.2),V(-.4,5.2,7.0),V(0,.1,.2),'warm',32],
 sauce:[V(.5,6.6,7.0),V(0,.2,.1),V(-.5,5.4,6.6),V(0,.25,0),'warm',32],
 man:[V(-.5,3.6,10.6),V(0,1.05,0),V(.25,3.8,9.8),V(0,1.05,0),'shop',32],
 expect:[V(.6,3.4,9.0),V(0,.5,0),V(-.3,3.6,7.8),V(0,.5,0),'dark2',32],
 twist:[V(-.3,3.8,8.0),V(0,.45,0),V(.5,4.6,6.2),V(0,.3,0),'dark2',32],
 orig:[V(-.9,3.6,8.2),V(0,.5,0),V(.7,3.4,7.2),V(0,.55,0),'dark2',32],
 spread:[V(.3,6.8,9.8),V(0,.2,.7),V(0,6.6,9.3),V(0,.2,.7),'warm',32],
 ask:[V(0,6.6,9.3),V(0,.2,.7),V(0,6.9,8.9),V(0,.2,.7),'warm',32]};
function update(id,u,t,s){F.warm();const sid=(id==='cite'||id==='outro')?'ask':id;const vis={spread:'ask',expect:'twist'}[sid]||sid;for(const k in G)G[k].visible=k===vis;const lab={},p=u/s.dur;
 if(sid==='hook'){x1.userData.pop((u-2.7)/.3);x2.userData.pop((u-3.45)/.3);q1.position.y=.85+.06*Math.sin(t*4)}
 if(sid==='rank'){const k=clamp((u-6.95)/.75);F.lift(cl,k);B.rotation.y=.25*Math.sin(t*.5);conf(u-7.1);stB(t,k);fB.userData.wave(t);fB.scale.setScalar(Math.max(.001,back((u-7.1)/.5)));if(u>7.4){lab.r=['評価 4.61（5点満点）','y',V(0,.0,1.9),clamp((u-7.5)/.2),0,back((u-7.5)/.35)]}}
 if(sid==='skewer'){gr.userData.glow(t);smk(t,1);sk.forEach((g,i)=>{const k=eout((u-.2-.25*i)/.6);g.position.y=.62+1.8*(1-k);g.rotation.x=u*.7+i;g.visible=u>.2+.25*i})}
 if(sid==='roll'){const k=eio((u-.5)/1.6);const cut=u>2.35;lav.visible=core.visible=!cut;const {zc}=rollTo(Math.min(.999,k));lav.visible&&(lav.position.y=.13);D.position.z=-zc*.8;cuts.forEach((g,i)=>{g.visible=cut;const d=clamp((u-2.45-.16*i)/.25);g.position.set((i-2.5)*(.362+.11*eout((u-2.6)/.9)),.365,zc)});knife.visible=u>2.2;const c=(u-2.45)/.16,ci=clamp(Math.floor(c),0,5),f=clamp(c-ci);knife.position.set((ci-2+f*.0)*.44,.16+(c<6?.75*Math.abs(Math.cos(Math.PI*f)):.75+1.5*(c-6)*.4),zc-.45);}
 if(sid==='sauce'){const d=pl.userData;d.sa.forEach((m,i)=>{m.userData.s??=m.scale.clone();const k=back((u-.05-.045*i)/.35);m.visible=k>0;m.scale.copy(m.userData.s).multiplyScalar(Math.max(.001,k))});const k=back((u-1.2)/.45);d.y.visible=k>0;d.y.scale.set(1.2*k+.001,1.8*k+.001,1.2*k+.001);d.hb.forEach((m,i)=>{const f=clamp((u-2.1-.012*i)/.35);m.userData.y??=m.position.y;m.visible=f>0;m.position.y=m.userData.y+1.6*(1-f*f)});pl.rotation.y=u*.12;stE(t,1)}
 if(sid==='man'){const talk=u<4.8;F.talk(ch,u,talk,0);ch.pose(1,.3,.5);ch.head.rotation.z=.04*Math.sin(u*2);fa.g.visible=u>5.9;fa.g.position.y=0;fa.g.scale.setScalar(Math.max(.001,back((u-5.9)/.4)));tabs.forEach((g,i)=>{const k=back((u-7.15-.16*i)/.35);g.visible=k>0;g.scale.setScalar(Math.max(.001,k))});lab.n=['ベイティ・ギュレルさん','',ch.g.position.clone().add(V(.35,2.62,0)),clamp((u-3.6)/.2)*(u<5.3?1:0),0,back((u-3.6)/.35)];lab.y=['1945年  テーブル4つ','y',V(0,2.62,.5),clamp((u-5.4)/.2),0,back((u-5.4)/.35)]}
 if(vis==='twist'){const k=sid==='twist'?clamp((u-1.2)/.7):0;F.lift(cT,k);og.visible=k>0;stT(t,k);qT.visible=sid==='expect'&&u>2;qT.position.y=1+.06*Math.sin(t*4)}
 if(sid==='orig'){const onG=eio((u-5.7)/.6);oB.visible=onG<.5;gr2.visible=onG>=.5;gr2.userData.glow(t);lo.position.set(0,lerp(.42,.95,onG)+.6*Math.sin(Math.PI*onG),0);const w=clamp((u-4.2)/1.4);ws[0].visible=w>0;ws[0].geometry.setDrawRange(0,Math.floor(w*ws[1]/6)*6);lo.rotation.x=u<4.2?-.2:-.2-(u-4.2)*1.1;const br=clamp((u-6.0)/1.3);ws[0].material.color.setRGB(lerp(1,.72,br),lerp(1,.36,br),lerp(1,.12,br));rawM.color.setRGB(lerp(1,.75,br),lerp(1,.62,br),lerp(1,.5,br));smO(t,onG);
  if(u>1.7&&u<4.2)lab.a=['羊のかたまり肉','',lo.position.clone().add(V(0,.85,0)),clamp((u-2.9)/.2),0,back((u-2.9)/.35)];if(u>=4.5&&u<5.8)lab.b=['羊の脂','y',lo.position.clone().add(V(0,.85,0)),clamp((u-4.6)/.2),0,back((u-4.6)/.35)]}
 if(vis==='ask'){st1(t,1);st2(t+2,1);const a=sid==='spread'?1:1;const k2=sid==='spread'?back((u-1.0)/.45):1;L2.scale.setScalar(Math.max(.001,.84*k2));L2.visible=k2>0;const o1=1,o2=sid==='spread'?clamp((u-1.2)/.2):1;const ask=id==='ask';if(id!=='cite'&&id!=='outro'){lab.a=[ask?'A 本家  かたまり肉':'本家  1961年','',V(0,.1,-2.75),1,0,1];lab.b=[ask?'B 広まった形  ひき肉＋パン':'あとから  ひき肉＋パン','y',V(-.5,.1,-.02),o2,0,ask?1+.05*Math.sin(t*4):1]}L1.rotation.y=t*.08;L2.rotation.y=-t*.08}
 return lab}
return {SHOTS,update,BG:{warm:new THREE.Color(0xe9cfa6),red:new THREE.Color(0xf6d9b8),dark2:new THREE.Color(0x3a2a22),shop:new THREE.Color(0xe9d9b8)}};
}
