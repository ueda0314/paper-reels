// Clever Hans (Pfungst 1907): horse taps answers; blinders test; questioner's head cue
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;

// ================= YARD (main set)
const yard=new THREE.Group();scene.add(yard);
// sand patch + little fence
const sand=mesh(new THREE.CircleGeometry(3.6,64),mat(0xe9d3a8,{roughness:.95}),V(0,0.005,0),yard);sand.rotation.x=-Math.PI/2;sand.castShadow=false;
const woodM=mat(0xa0703c,{roughness:.8});
for(let i=0;i<9;i++){const a=Math.PI*(0.15+0.7*i/8);const x=Math.cos(a)*3.4,z=-Math.sin(a)*3.4;rbox(0.12,0.9,0.12,0.03,woodM,V(x,0.45,z),yard)}
for(const y of [0.55,0.8]){const c=new THREE.CatmullRomCurve3([...Array(9).keys()].map(i=>{const a=Math.PI*(0.15+0.7*i/8);return V(Math.cos(a)*3.4,y,-Math.sin(a)*3.4)}));mesh(new THREE.TubeGeometry(c,48,0.035,8),woodM,null,yard)}

// ---------- HORSE (faces -x)
const H={g:new THREE.Group()};yard.add(H.g);H.g.position.set(1.15,0,0);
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

// ---------- QUESTIONER (von Osten), faces +x
const Q=person({shirt:0x3d405b,pants:0x2b2d42,hair:0xdddddd,seated:false,pos:V(-1.35,0,0.15),rotY:Math.PI});
yard.remove(Q.g);yard.add(Q.g);
// hat + beard
const hatM=mat(0x1b1b1b,{roughness:.6});
mesh(new THREE.CylinderGeometry(0.42,0.42,0.04,32),hatM,V(0,0.27,0),Q.head);
mesh(new THREE.CylinderGeometry(0.27,0.29,0.26,32),hatM,V(0,0.4,0),Q.head);
const beard=mesh(new THREE.SphereGeometry(0.24,24,16),mat(0xeeeeee,{roughness:.8}),V(-0.18,-0.25,0),Q.head);beard.scale.set(0.8,1.0,1.1);
Q.pose(0,0.25,0.3);Q.pose(1,0.25,0.3);

// blackboard
const cv=document.createElement('canvas');cv.width=512;cv.height=320;const cx=cv.getContext('2d');
const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;let lastTxt='';
function board(txt){if(txt===lastTxt)return;lastTxt=txt;cx.fillStyle='#24443a';cx.fillRect(0,0,512,320);cx.strokeStyle='#a0703c';cx.lineWidth=18;cx.strokeRect(0,0,512,320);
 cx.fillStyle='#f4f4ea';cx.font='900 130px "JP", sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(txt,256,168);tex.needsUpdate=true}
const bd=new THREE.Group();bd.position.set(-0.1,0,-1.4);yard.add(bd);
for(const x of [-0.7,0.7])limb(V(x,0,0),V(x*0.8,1.95,0.05),0.04,woodM,bd);
const bm=new THREE.Mesh(new THREE.PlaneGeometry(1.5,0.94),new THREE.MeshStandardMaterial({map:tex,roughness:.9}));bm.position.set(0,1.45,0.09);bd.add(bm);
board('3＋2＝？');

// ---------- COMMISSION (13 small people in an arc behind)
const com=new THREE.Group();yard.add(com);
const COLS=[0x2a9d8f,0xe76f51,0x457b9d,0xf4a261,0x6d597a,0x264653,0xe9c46a,0x8d99ae,0xb5838d,0x588157,0xbc6c25,0x3a86ff,0x9c6644];
const members=COLS.map((c,i)=>{const a=Math.PI*(0.12+0.76*i/12);const P=person({shirt:c,hair:i%3?0x3b2a20:0x888888,seated:false,glasses:i%4===1});
 yard.remove(P.g);com.add(P.g);P.g.scale.setScalar(0.62);P.base=V(Math.cos(a)*2.75,0,-Math.sin(a)*2.2-0.2);P.g.position.copy(P.base);
 P.g.rotation.y=Math.atan2(P.base.z, -P.base.x)+0;P.pose(0,0.15,0.2);P.pose(1,0.15,0.2);return P});
// make each member face the horse/center
members.forEach(P=>{P.g.lookAt(V(0,0,0.4));P.g.rotateY(Math.PI/2)});

// sight line from horse eye to questioner face (dots)
const lineM=new THREE.MeshBasicMaterial({color:0xffc300,transparent:true,opacity:0,depthWrite:false});
const dots=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.03,10,8),lineM);yard.add(m);dots.push(m)}
function sight(a,b,op){lineM.opacity=op;dots.forEach((m,i)=>m.position.lerpVectors(a,b,(i+0.5)/10))}

// ================= CHART SET (result)
const ch=new THREE.Group();scene.add(ch);ch.visible=false;
rbox(2.8,0.12,1.0,0.06,mat(0xffffff,{roughness:.5}),V(0,0.06,0),ch);
const BH=1.8;
const ghostM=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.35,roughness:.3});
for(const x of [-0.7,0.7])rbox(0.8,BH,0.8,0.1,ghostM,V(x,0.12+BH/2,0),ch);
function bar(x,c){const g=new THREE.Group();g.position.set(x,0.12,0);ch.add(g);rbox(0.76,1,0.76,0.1,mat(c,{roughness:.4}),V(0,0.5,0),g);return g}
const bSeen=bar(-0.7,0x2a9d8f),bHid=bar(0.7,0xe63946);

const SHOTS={ // [camFrom, lookFrom, camTo, lookTo, bg, fov]
 hook:[V(0.8,2.2,10.0),V(0.2,1.3,0),V(0.2,2.0,9.0),V(0.2,1.3,0),'dark',38],
 hook2:[V(-0.9,2.5,4.4),V(0.0,1.95,0),V(-1.4,2.3,3.9),V(0.0,1.95,0),'dark',36],
 title:[V(-0.6,4.6,13.0),V(0,1.2,-0.4),V(0.4,4.0,12.0),V(0,1.2,-0.4),'cream',36],
 owner:[V(0.4,2.4,7.4),V(-0.9,1.55,0),V(-0.2,2.3,6.8),V(-0.9,1.6,0),'cream',36],
 tap:[V(0.6,2.0,8.6),V(0.0,1.2,-0.3),V(0.2,2.0,8.0),V(0.0,1.2,-0.3),'cream',38],
 commission:[V(0,6.0,13.0),V(0,1.2,-0.8),V(0,6.6,12.0),V(0,1.2,-0.8),'sky',38],
 setup:[V(-1.2,2.8,7.4),V(0.2,1.8,0),V(0.3,3.4,10.6),V(0.6,1.4,0.4),'cream',38],
 expect:[V(0.5,3.3,11.0),V(0.6,1.5,0.3),V(0.5,3.2,10.4),V(0.6,1.5,0.3),'mint',38],
 result:[V(0,1.7,10.4),V(0,1.0,0),V(0,1.7,9.8),V(0,1.0,0),'mint',36],
 cue:[V(0.1,2.4,6.6),V(-0.8,1.85,0),V(-0.2,2.3,6.0),V(-0.9,1.9,0),'cream',38],
 unaware:[V(-0.2,2.4,6.6),V(-1.2,2.05,0),V(-0.6,2.3,6.0),V(-1.2,2.1,0),'cream',36],
 lesson:[V(0,3.6,10.2),V(0,1.4,0),V(0,4.0,11.2),V(0,1.3,0),'lav',38],
 end:[V(2.4,2.4,9.6),V(0,1.6,0),V(-2.0,2.6,9.6),V(0,1.6,0),'dark',38],
};

// tap schedule for a scene: start time, period, count -> returns {n: taps done, flash}
function taps(u,t0,per,n){if(u<t0)return {n:0,f:0};const k=Math.floor((u-t0)/per);if(k>=n){tapPose(0);return {n,f:0}}const f=tapPose(((u-t0)/per)%1);return {n:k+(((u-t0)/per)%1>=0.6?1:0),f}}
function nodQ(fwd,up){Q.head.rotation.z=0.18*fwd-0.22*up}

function update(id,u,t,s){
 const isChart=id==='result';yard.visible=!isChart;ch.visible=isChart;
 restHorse();nodQ(0,0);Q.pose(0,0.25,0.3);Q.pose(1,0.25,0.3);sight(V(0,0,0),V(0,0,0),0);
 H.tail.rotation.x=0.08*Math.sin(t*2.2);
 H.blinders.forEach(b=>b.visible=['setup','expect','result','cue','lesson'].includes(id));
 Q.g.position.set(-1.35,0,0.15);Q.g.rotation.y=Math.PI;
 com.visible=['commission'].includes(id);
 members.forEach(P=>P.g.scale.setScalar(0.62));
 bd.visible=!['hook2','unaware'].includes(id);
 board('3＋2＝？');
 const L={};// key -> [txt,cls,world,op,dy,scale,bub]
 const hoofPos=()=>wpos(HOOF.lo).add(V(-0.05,-0.15,0.35));
 const countLab=(n,f,key='n',max=5)=>{if(n>0)L[key+n]=[String(n),n===max?'y':'',hoofPos().add(V(-0.2,0.9,0)),1,0,1.5+0.5*f]};
 if(id==='hook'){const r=taps(u,0.6,0.62,7);countLab(Math.min(r.n,7),r.f,'h',99);board('？');
  L.q=['？','y',V(-0.1,2.6,-1.2),eout((u-0.2)/0.3),0,back((u-0.2)/0.35)]}
 if(id==='hook2'){H.neck.rotation.z=0.08*Math.sin(t*1.5);
  L.x=['計算？','red',wpos(H.head).add(V(-0.75,0.05,0.3)),eout((u-0.5)/0.3),0,back((u-0.5)/0.35)]}
 if(id==='title'){const r=taps(u,0.8,0.62,5);countLab(r.n,r.f);
  L.t=['Pfungst (1907)','',V(0,0.3,1.8),eout((u-0.4)/0.3),0,back((u-0.4)/0.35)];
 }
 if(id==='owner'){Q.pose(0,0.3+0.15*Math.sin(t*2),0.6);
  L.n=['フォン・オステン','',wpos(Q.head).add(V(0.95,-0.05,0)),eout((u-0.3)/0.3),0,back((u-0.3)/0.35)];
  L.m=['元数学教師','y',wpos(Q.head).add(V(0,-1.0,0.3)),eout((u-1.3)/0.3),0,back((u-1.3)/0.35)]}
 if(id==='tap'){const r=taps(u,1.6,0.55,5);countLab(r.n,r.f);Q.pose(1,0.9,0.4);
  L.ok=['〇','y',V(0.2,2.25,-1.2),eout((u-4.5)/0.2),0,1.6*back((u-4.5)/0.3)];
  if(u>4.3)board('3＋2＝5')}
 if(id==='commission'){
  members.forEach((P,i)=>{const q=back((u-0.2-0.12*i)/0.4);P.g.scale.setScalar(0.62*Math.max(0.001,q))});
  const r=taps(u,0.4,0.6,5);
  L.c=['13人','y',V(0,2.3,-2.6),eout((u-2.0)/0.3),0,1.3*back((u-2.0)/0.35)];
  L.z=['動物園の園長','',wpos(members[2].head).add(V(0,0.55,0)),eout((u-0.7)/0.3),0,0.8*back((u-0.7)/0.35)];
  L.v=['獣医','',wpos(members[6].head).add(V(0,0.55,0)),eout((u-1.1)/0.3),0,0.8*back((u-1.1)/0.35)];
  L.s=['サーカスの団長','',wpos(members[10].head).add(V(0,0.55,0)),eout((u-1.5)/0.3),0,0.8*back((u-1.5)/0.35)];
  L.r=['トリックなし','teal',V(0,0.3,2.4),eout((u-4.6)/0.3),0,1.2*back((u-4.6)/0.35)]}
 if(id==='setup'){
  // blinders pop on, then questioner steps to the horse's side (out of view)
  const pb=back((u-0.6)/0.4);H.blinders.forEach(b=>b.scale.setScalar(Math.max(0.001,pb)));
  const mv=eio((u-4.2)/1.4);Q.g.position.set(lerp(-1.35,2.0,mv),0,lerp(0.15,0.9,mv));Q.g.rotation.y=lerp(Math.PI,2*Math.PI-0.35,mv);
  const eye=wpos(H.eyes[1]),face=wpos(Q.head);
  L.b=['目隠し','',wpos(H.head).add(V(0.15,0.5,0.35)),eout((u-0.8)/0.3)*(1-eout((u-3.2)/0.3)),0,back((u-0.8)/0.35)];
  const seen=u<4.2;sight(eye,face,seen?eout((u-3.0)/0.3):eout((u-5.4)/0.3)*0.5);
  L.s1=['見える','teal',face.clone().add(V(0,0.62,0)),eout((u-3.0)/0.3)*(1-eout((u-4.0)/0.2)),0,back((u-3.0)/0.35)];
  L.s2=['見えない','red',face.clone().add(V(0,0.62,0)),eout((u-5.6)/0.3),0,back((u-5.6)/0.35)]}
 if(id==='expect'){
  Q.g.position.set(2.0,0,0.9);Q.g.rotation.y=-0.35;board('3＋2＝？');
  L.e=['5回で止まる？','',wpos(H.head).add(V(-0.3,0.3,0.2)),eout((u-1.6)/0.3),0,back((u-1.6)/0.35),true];
  L.h=['×見えない','red',wpos(Q.head).add(V(0,0.62,0)),eout((u-0.3)/0.3),0,back((u-0.3)/0.35)]}
 if(id==='result'){
  const g1=back((u-0.9)/0.6),g2=back((u-3.4)/0.6);
  bHid.scale.set(1,Math.max(0.001,BH*0.06*g1),1);bSeen.scale.set(1,Math.max(0.001,BH*0.89*g2),1);
  L.a=['見えない\n6%','red',V(0.7,0.12+BH*0.06+0.5,0.4),eout((u-1.1)/0.3),0,1.2*back((u-1.1)/0.35)];
  L.b=['見える\n89%','teal',V(-0.7,0.12+BH*0.89+0.5,0.4),eout((u-3.6)/0.3),0,1.2*back((u-3.6)/0.35)];
 }
 if(id==='cue'){
  // questioner bends forward at the start, taps run, at the 5th tap head jerks up and the horse stops
  const r=taps(u,2.2,0.6,5);countLab(r.n,r.f);const stop=2.2+0.6*4.6;
  const fwd=eout((u-1.4)/0.5)*(1-eout((u-stop)/0.18)),up=eout((u-stop)/0.18)*(1-eout((u-stop-1.6)/0.6));nodQ(fwd,up);
  sight(wpos(H.eyes[1]),wpos(Q.head),0.6);
  L.f=['前かがみ＝はじめ','',wpos(Q.head).add(V(0,0.75,0)),eout((u-1.5)/0.3)*(1-eout((u-stop)/0.2)),0,back((u-1.5)/0.35)];
  L.u=['↑ 頭が上がる＝止まれ','y',wpos(Q.head).add(V(0,0.75,0)),eout((u-stop)/0.2),0,1.1*back((u-stop)/0.3)]}
 if(id==='unaware'){
  L.b=['何もしてないよ？','',wpos(Q.head).add(V(0.5,0.5,0.3)),eout((u-0.5)/0.3),0,back((u-0.5)/0.35),true]}
 if(id==='lesson'){
  const r=taps(u,0.4,0.6,5);countLab(r.n,r.f);nodQ(eout((u-0.2)/0.4)*(1-eout((u-3.2)/0.2)),eout((u-3.2)/0.2));
  sight(wpos(H.eyes[1]),wpos(Q.head),0.5);
  L.k=['期待','y',wpos(Q.head).add(V(0,0.75,0)),eout((u-0.4)/0.3),0,back((u-0.4)/0.35)];
  L.r=['結果','',hoofPos().add(V(0,1.35,0)),eout((u-1.8)/0.3),0,back((u-1.8)/0.35)];
  L.d=['答えを知らない人が測る','teal',V(-0.1,1.45,-1.2),eout((u-4.6)/0.3),0,back((u-4.6)/0.35)]}
 if(id==='end'){H.neck.rotation.z=0.06*Math.sin(t*1.3);
  L.a=['計算 ×','red',V(0.9,2.75,0),eout((u-0.4)/0.3),0,1.1*back((u-0.4)/0.35)];
  L.b=['人を読む力 〇','y',V(-1.3,2.75,0),eout((u-2.8)/0.3),0,1.1*back((u-2.8)/0.35)]}
 if(id==='cite'||id==='outro'){/* hold */}
 return L;
}
return {SHOTS,update};
}
