// Warren (1970) — せきで消えた音。listen で「ロ」をせきに替えた文を流し、gap / back で穴とせきを聞き比べる。
// listen では、せきの時刻が絵から分からないようにする（針やリールは音と関係なく動かす）
export default async function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const PI=Math.PI;
await document.fonts.load('900 40px JP','メロンパン日曜朝駅前屋焼買ABC');
const stim=await (await fetch('eps/cough/stim.json')).json();
// 文字の板
function textMat(txt,w,h,{bg='#ffffff',fg='#111111',size=.7,align='center'}={}){const c=document.createElement('canvas');const S=420;c.width=w*S;c.height=h*S;const x=c.getContext('2d');
 x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.fillStyle=fg;x.font=`900 ${h*S*size}px JP`;x.textBaseline='middle';x.textAlign=align;x.fillText(txt,align==='left'?h*S*.35:c.width/2,c.height*.53);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.MeshStandardMaterial({map:t,roughness:.6})}
function tile(txt,w,h,parent,o={}){const g=new THREE.Group();parent.add(g);rbox(w,h,.16,.04,mat(o.edge??0x4a5a9a),V(0,0,0),g);
 const f=mesh(new THREE.PlaneGeometry(w*.9,h*.9),textMat(txt,w*.9,h*.9,o),V(0,0,.083),g);f.castShadow=false;return g}
// ---------- 録音機と聞く人 ----------
const set=new THREE.Group();scene.add(set);
const table=rbox(3.6,.12,1.3,.04,mat(0xb07d56,{roughness:.6}),V(0,.99,.3),set);
for(const x of [-1.5,1.5])limb(V(x,0,.3),V(x,.95,.3),.07,mat(0x8a5f3f),set);
const deck=new THREE.Group();deck.position.set(0,1.05,.35);deck.scale.setScalar(.68);set.add(deck);
rbox(1.9,.86,.42,.08,mat(0x1f7a8c,{roughness:.4}),V(0,.45,0),deck);rbox(1.76,.72,.04,.03,mat(0xe9eef2,{roughness:.35,metalness:.2}),V(0,.45,.21),deck);
const reelM=mat(0xd9dee3,{metalness:.5,roughness:.3}),tapeM=mat(0x5b3a29,{roughness:.5}),darkM=mat(0x22242c);
const reels=[];for(const x of [-.5,.5]){const r=new THREE.Group();r.position.set(x,.53,.26);deck.add(r);
 const t=mesh(new THREE.CylinderGeometry(.22,.22,.05,40),tapeM,V(0,0,0),r);t.rotation.x=PI/2;
 const d=mesh(new THREE.CylinderGeometry(.27,.27,.015,48),reelM,V(0,0,.035),r);d.rotation.x=PI/2;
 for(let i=0;i<3;i++){const a=i*2*PI/3;const h=mesh(new THREE.CylinderGeometry(.07,.07,.02,24),tapeM,V(.15*Math.cos(a),.15*Math.sin(a),.037),r);h.rotation.x=PI/2}
 const c=mesh(new THREE.CylinderGeometry(.035,.035,.05,20),darkM,V(0,0,.05),r);c.rotation.x=PI/2;reels.push(r)}
rbox(.2,.13,.06,.02,darkM,V(0,.24,.25),deck);
for(const s of [-1,1]){limb(V(.5*s+.0,.3,.25),V(.1*s,.2,.25),.012,tapeM,deck);for(const k of [0,1]){const b=mesh(new THREE.CylinderGeometry(.04,.04,.05,20),mat(k?0xe63946:0x22242c),V((.42+.16*k)*s,.17,.25),deck);b.rotation.x=PI/2}}
const P=person({seated:false,shirt:0xf4a261,pants:0x2b2d42,hair:0x2b1d14,pos:V(0,.1,-.45),rotY:PI/2});
const browM=mat(0x3a2a1a);const brows=[];for(const z of [-.12,.12]){const b=mesh(new THREE.CapsuleGeometry(.013,.07,4,8),browM,V(-.335,.15,z),P.head);b.rotation.x=PI/2;brows.push(b)}
const mouth=mesh(new THREE.SphereGeometry(.045,20,12),mat(0x8c3b3b),V(-.325,-.14,0),P.head);mouth.scale.set(.3,.25,1);
const hp=mat(0x22242c,{roughness:.35}),hpY=mat(0xffe14d);
const band=mesh(new THREE.TorusGeometry(.41,.035,12,40,PI),hp,V(.02,.02,0),P.head);band.rotation.y=PI/2;
for(const z of [-1,1]){const c=mesh(new THREE.CylinderGeometry(.15,.15,.11,28),hp,V(.02,-.02,.42*z),P.head);c.rotation.x=PI/2;const d=mesh(new THREE.CylinderGeometry(.08,.08,.12,24),hpY,V(.02,-.02,.425*z),P.head);d.rotation.x=PI/2}
// ---------- せきの煙 ----------
function puff(parent,s=1){const g=new THREE.Group();parent.add(g);const m=mat(0xfff3c4,{roughness:.9}),q=[[0,0,.2],[-.16,.03,.15],[.16,.02,.15],[-.08,.14,.14],[.09,.14,.14],[-.08,-.13,.13],[.09,-.13,.13],[0,0,.0]];
 for(const [x,y,r] of q)if(r)mesh(new THREE.SphereGeometry(r*s,24,16),m,V(x*s,y*s,.06*s),g);return g}
const puffSet=(g,k,t)=>{g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*(1+.04*Math.sin(t*9)))};
// ---------- 6枚の選択肢 ----------
const quizG=new THREE.Group();scene.add(quizG);
const cards=['日曜日の朝','駅前の','パン屋さんで','焼きたての','メロンパンを','買いました'].map((w,i)=>{const g=tile(`${i+1}　${w}`,2.1,.265,quizG,{align:'left',size:.62});g.position.set(0,2.5-.3*i,0);return g});
const ring=mesh(new THREE.TorusGeometry(.11,.028,14,48),mat(0xe63946,{roughness:.4}),V(.86,2.5-.3*4,.14),quizG);
// ---------- 単語の板（テープの上） ----------
function word(str,w,h,gap){const g=new THREE.Group();scene.add(g);const n=str.length,T=w+gap,a=[...str].map((c,i)=>{const t=tile(c,w,h,g,{size:.78});t.position.set((i-(n-1)/2)*T,0,0);return t});
 rbox(n*T+.5,h*1.35,.06,.02,mat(0x6b4632,{roughness:.5}),V(0,0,-.16),g);return {g,a,T,n}}
const en=word('LEGISLATURES',.235,.36,.02),ja=word('メロンパン',.46,.56,.04);
function hole(W,i,w,h){const g=new THREE.Group();W.g.add(g);g.position.set((i-(W.n-1)/2)*W.T,0,-.06);const f=mesh(new THREE.PlaneGeometry(w*.9,h*.9),mat(0x1a1210),V(0,0,0),g);f.castShadow=false;return g}
hole(en,4,.235,.36);hole(ja,1,.46,.56);
const pE=puff(en.g,.5),pJ=puff(ja.g,.95);pE.position.set((4-5.5)*en.T,0,.12);pJ.position.set(-ja.T,0,.14);
const ghost=tile('ロ',.46,.56,ja.g,{size:.78});ghost.position.set(-ja.T,0,0);ghost.visible=false;
// ---------- 20人 ----------
const crowdG=new THREE.Group();scene.add(crowdG);const F=[];
for(let i=0;i<20;i++){const q=new THREE.Group();crowdG.add(q);const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5});
 mesh(new THREE.CapsuleGeometry(.1,.16,6,14),m,V(0,.19,0),q);mesh(new THREE.SphereGeometry(.1,18,14),m,V(0,.47,0),q);
 const one=i===19,x0=((i%5)-2)*.4,z0=(Math.floor(i/5)-1.5)*.5;F.push({q,m,one,x0,z0,x1:one?1.12:-1.2+(i%5)*.4,z1:one?.1:z0})}
const cG=new THREE.Color(0x9aa5b1),cR=new THREE.Color(0xe63946),cT=new THREE.Color(0x2a9d8f);
const crowd=(k,c)=>F.forEach(f=>{f.q.position.set(lerp(f.x0,f.x1,k),.12*Math.sin(PI*k),lerp(f.z0,f.z1,k));f.m.color.copy(cG).lerp(f.one?cT:cR,c)});

const A=V(0,1.86,0),near=[V(0,2.0,6.6),A],W=[V(0,1.9,8.4),V(0,1.9,0)];
const SHOTS={
 hook:[V(0,2.2,7.9),A,V(0,2.15,7.5),A,'dark',34],
 listen:[V(0,2.15,7.5),A,V(0,2.1,6.9),V(0,1.9,0),'dark',34],
 quiz:[V(0,1.9,8.0),V(0,1.72,0),V(0,1.9,7.7),V(0,1.72,0),'lav',34],
 answer:[V(0,1.9,7.7),V(0,1.72,0),V(0,1.9,7.4),V(0,1.72,0),'lav',34],
 exp:[V(1.6,2.5,7.8),A,V(.8,2.3,7.6),A,'sky',34],
 cut:[V(0,2.0,11),V(0,1.72,0),V(0,2.0,10.4),V(0,1.72,0),'sky',34],
 predict:[V(0,2.15,7.3),V(0,1.97,0),V(0,2.15,7.0),V(0,1.97,0),'lav',34],
 result:[V(0,8.0,5.4),V(0,.1,-.35),V(0,7.8,5.2),V(0,.1,-.35),'mint',34],
 zero:[V(0,7.8,5.2),V(0,.1,-.35),V(0,7.5,5.0),V(0,.1,-.35),'mint',34],
 twist:[V(0,2.0,9.4),V(0,1.72,0),V(0,2.0,8.8),V(0,1.72,0),'dark',34],
 pre:[V(0,2.0,8.8),V(0,1.72,0),V(0,2.0,8.7),V(0,1.72,0),'dark',34],
 gap:[V(0,2.0,8.7),V(0,1.72,0),V(0,2.0,8.7),V(0,1.72,0),'dark',34],
 pre2:[V(0,2.0,8.7),V(0,1.72,0),V(0,2.0,8.7),V(0,1.72,0),'dark',34],
 back:[V(0,2.0,8.7),V(0,1.72,0),V(0,2.0,8.7),V(0,1.72,0),'dark',34],
 end:[V(0,2.15,7.1),V(0,1.97,0),V(0,2.15,7.5),V(0,1.97,0),'dark',34],
};
const on=(u,a)=>[eout((u-a)/.2),0,back((u-a)/.3)];
const ms=stim.moras.slice(stim.moras.findIndex((m,i)=>m[0]==='メ'&&stim.moras[i+1][0]==='ロ'),undefined).slice(0,5).map(m=>[m[1]-stim.cut,m[2]-stim.cut]);
function update(id,u,t,s){
 const L={};const end=['end','cite','outro'].includes(id);
 const vis={set:['hook','listen','exp','predict'].includes(id)||end,quiz:id==='quiz'||id==='answer',en:id==='cut',ja:['twist','pre','gap','pre2','back'].includes(id),crowd:id==='result'||id==='zero'};
 set.visible=P.g.visible=vis.set;quizG.visible=vis.quiz;en.g.visible=vis.en;ja.g.visible=vis.ja;crowdG.visible=vis.crowd;
 const run=id==='predict'||end?0:1;reels.forEach((r,i)=>r.rotation.z=-t*3.2*run-i*.7);
 P.head.rotation.set(.05*Math.sin(t*1.7),.08*Math.sin(t*1.1),0);P.pose(0,2.2,2.15,.3);P.pose(1,2.2,2.15,-.3);
 brows.forEach(b=>b.position.y=.15);mouth.scale.set(.3,.25,1);ghost.visible=false;
 if(vis.quiz){cards.forEach((c,i)=>{const k=id==='quiz'?back((u-.15-.1*i)/.3):1;c.scale.setScalar(Math.max(.01,k));c.position.z=0;if(id==='answer'&&i===4)c.position.z=.25*back((u-.9)/.3)});
  const k=id==='answer'?back((u-.9)/.35):0;ring.visible=k>.01;ring.position.z=.4;ring.scale.setScalar(Math.max(.01,k))}
 if(id==='exp'){P.head.rotation.y=.15*Math.sin(t*1.5);L.a=['英語の文をテープで再生','y',V(0,.72,.9),...on(u,1.3)]}
 if(id==='cut'){en.g.position.set(0,1.75,0);const k=eio((u-2.0)/.5);en.a[4].position.y=-1.1*k;en.a[4].rotation.z=-.5*k;en.a[4].visible=k<.98;puffSet(pE,back((u-.8)/.3)*(1-.0),t);
  const w=V(pE.position.x,2.2,0);L.a=['せき','y',w,...on(u,.8)];L.b=['実験で使われた単語（議会）','',V(0,2.62,0),...on(u,.1)];
  L.c=['「S」の音は 消してある','red',V(0,1.25,0),...on(u,2.5)]}
 if(id==='predict'){mouth.scale.set(.3,.25+.5*eout((u-3.3)/.2),1-.3*eout((u-3.3)/.2));brows.forEach(b=>b.position.y=.15+.04*eout((u-3)/.2));
  L.a=['1つ 足りない！','',wpos(P.head).add(V(.12,.5,0)),...on(u,3.31),true]}
 if(id==='result'){crowd(eio((u-1.3)/.6),eio((u-2.9)/.5));L.a=['「全部あった」 19人','red',V(-.4,.5,-1.35),...on(u,2.95)];L.b=['1人','teal',V(1.12,.5,-.45),...on(u,3.3)]}
 if(id==='zero'){crowd(1-eio(u/.5),1-eio(u/.4));[0,2,4,6,8].forEach((i,j)=>{L['q'+j]=['？','',V(F[i].x0,.62,F[i].z0),...on(u,1.15+.06*j),true]})}
 if(vis.ja){ja.g.position.set(0,1.72,0);ja.a.forEach((a,i)=>{a.position.y=0;a.scale.setScalar(1);a.visible=i!==1;a.rotation.z=0});
  if(id==='twist'){const k=eio((u-4.2)/.5),c=back((u-.9)/.3);ja.a[1].visible=k<.98;ja.a[1].position.y=-1.1*k;ja.a[1].rotation.z=-.5*k;puffSet(pJ,c,t);L.a=['せき','y',V(-.5,2.35,0),...on(u,.9)]}
  if(id==='pre'){const k=eio((u-.4)/.45);puffSet(pJ,1-k,t);pJ.position.y=.9*k;L.a=['音がない','red',V(-.5,2.28,0),...on(u,.95)]}else pJ.position.y=0;
  if(id==='gap'){puffSet(pJ,0,t);L.a=['音がない','red',V(-.5,2.28,0),1,0,1]}
  if(id==='pre2'){puffSet(pJ,back((u-.4)/.3),t);L.a=['せき','y',V(-.5,2.35,0),...on(u,.4)]}
  if(id==='back'){puffSet(pJ,1+.1*(u>ms[1][0]&&u<ms[1][1]+.1),t);L.a=['せき','y',V(-.5,2.35,0),1,0,1]}
  if(id==='gap'||id==='back')ms.forEach(([a,b],i)=>{const k=clamp((u-a)/.04)*(1-clamp((u-b)/.12));ja.a[i].position.y=.12*k;ja.a[i].scale.setScalar(1+.1*k)})}
 if(end){const k=id==='end'?eout((u-1.3)/.3):1;brows.forEach(b=>b.position.y=.15+.03*k);P.head.rotation.y=0;
  if(id==='end')L.a=['ロ？','',wpos(P.head).add(V(.12,.5,0)),...on(u,1.3),true]}
 return L}
return {SHOTS,update};
}
