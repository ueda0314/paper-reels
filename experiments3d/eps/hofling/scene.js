// Hofling et al. (1966) nurse-physician relationships
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,flex,person,camera}=K;
const set=new THREE.Group();scene.add(set);
const legM=mat(0x3d405b),deskM=mat(0xd9a066),wallM=mat(0xf7f3ea,{roughness:.8}),whiteM=mat(0xffffff,{roughness:.5});
// ---- nurse station: counter along z at x=0.25, nurse stands at x=0.95 facing -x
rbox(0.7,0.08,1.8,0.03,deskM,V(0.25,0.95,0),set);
rbox(0.6,0.9,0.06,0.02,mat(0xc08552),V(0.25,0.45,0.86),set);rbox(0.6,0.9,0.06,0.02,mat(0xc08552),V(0.25,0.45,-0.86),set);
// phone (base + receiver)
const phoneM=mat(0x22223b,{roughness:.35});
rbox(0.22,0.08,0.26,0.03,phoneM,V(0.3,1.03,0.5),set);
const rcv=new THREE.Group();set.add(rcv);
const rcvBody=rbox(0.07,0.06,0.3,0.03,phoneM,V(0,0,0),rcv);
for(const z of [-0.13,0.13])rbox(0.08,0.07,0.07,0.03,phoneM,V(0,-0.03,z),rcv);
const rcvHome=V(0.3,1.11,0.5);
// lamp on counter (night)
const lampL=new THREE.PointLight(0xffd59a,0,3.5);lampL.position.set(0.3,1.6,0);set.add(lampL);
rbox(0.04,0.4,0.04,0.02,legM,V(0.2,1.19,0.05),set);mesh(new THREE.ConeGeometry(0.13,0.14,24,1,true),mat(0xffe8b0,{emissive:0xffd080,emissiveIntensity:.6,side:THREE.DoubleSide}),V(0.2,1.4,0.05),set);
// medicine cabinet on the counter (open toward +x)
const cab=new THREE.Group();cab.position.set(0.25,0.99,-0.55);set.add(cab);
const cabM=mat(0xe9edf2,{roughness:.4});
rbox(0.36,0.04,0.6,0.01,cabM,V(0,0,0),cab);rbox(0.36,0.04,0.6,0.01,cabM,V(0,0.62,0),cab);rbox(0.36,0.04,0.6,0.01,cabM,V(0,0.31,0),cab);
rbox(0.04,0.66,0.6,0.01,cabM,V(-0.16,0.31,0),cab);rbox(0.36,0.66,0.04,0.01,cabM,V(0,0.31,0.3),cab);rbox(0.36,0.66,0.04,0.01,cabM,V(0,0.31,-0.3),cab);
for(const [z,c] of [[-0.18,0x9bc1e6],[0.18,0xf2b880],[-0.06,0xa3d9a5]])mesh(new THREE.CylinderGeometry(0.035,0.035,0.13,16),mat(c),V(-0.02,0.4,z),cab);
// the Astroten bottle
const bottle=new THREE.Group();set.add(bottle);
mesh(new THREE.CylinderGeometry(0.05,0.05,0.16,24),mat(0x8c5a2b,{roughness:.25,metalness:.1}),V(0,0,0),bottle);
mesh(new THREE.CylinderGeometry(0.052,0.052,0.08,24),whiteM,V(0,0,0),bottle);
mesh(new THREE.CylinderGeometry(0.04,0.04,0.04,24),mat(0x2a6fdb),V(0,0.1,0),bottle);
const bottleHome=V(0.29,1.09,-0.49);
// ---- nurse (standing, white uniform, cap)
const N=person({parent:set,seated:false,shirt:0xf8f9fa,pants:0xf1f3f5,hair:0x3a2a1a,pos:V(0.95,0,0)});
rbox(0.26,0.1,0.34,0.03,whiteM,V(0.02,0.36,0),N.head);
rbox(0.02,0.05,0.12,0.005,mat(0xe63946),V(-0.12,0.37,0),N.head);
// ---- wall with door to the patient's room (x=-0.7, door gap z in [-1.7,-0.5])
rbox(0.12,1.7,1.9,0.03,wallM,V(-0.7,0.85,0.45),set);rbox(0.12,1.7,0.9,0.03,wallM,V(-0.7,0.85,-2.15),set);
rbox(0.12,0.25,1.2,0.03,wallM,V(-0.7,1.83,-1.1),set);
// patient bed
const bed=new THREE.Group();bed.position.set(-2.0,0,0.1);set.add(bed);
rbox(0.95,0.45,2.0,0.05,mat(0xdfe7ef),V(0,0.35,0),bed);rbox(0.85,0.12,1.4,0.06,mat(0x9bc1e6),V(0,0.62,0.25),bed);
rbox(0.6,0.12,0.35,0.06,whiteM,V(0,0.64,-0.7),bed);mesh(new THREE.SphereGeometry(0.2,32,20),mat(0xffdcbf,{roughness:.6}),V(0,0.82,-0.62),bed);
rbox(0.95,0.7,0.08,0.03,mat(0x8d99ae),V(0,0.55,-1.02),bed);
// ---- observer (hidden, in corridor by the door)
const O=person({parent:set,seated:false,shirt:0x4a4e69,pants:0x2b2d42,hair:0x222222,glasses:true,pos:V(-0.25,0,-2.3),rotY:Math.PI/2});
// ---- the "doctor" (confederate) in a separate booth on the right
const doc=new THREE.Group();doc.position.set(3.4,0,0.4);set.add(doc);
rbox(0.6,0.08,1.0,0.03,deskM,V(-0.4,0.78,0),doc);for(const z of [-0.42,0.42])rbox(0.06,0.76,0.06,0.02,legM,V(-0.4,0.38,z),doc);
const D=person({parent:doc,shirt:0xbfc6cf,pants:0x4a4e69,hair:0x222222,glasses:true,pos:V(0.3,0,0)});
rbox(0.6,0.08,0.6,0.04,mat(0x8d99ae),V(0.35,0.66,0),doc);
const dRcv=rbox(0.07,0.06,0.3,0.03,phoneM,V(0,0,0),doc);
D.pose(0,0.35,2.55);D.pose(1,0.6,1.2);
// ---- figure grids (predict / result / counter)
function grid(n,cols,sx,sz,r=1){const g=new THREE.Group();scene.add(g);g.visible=false;const f=[];
 for(let i=0;i<n;i++){const row=Math.floor(i/cols),c=i%cols;const rows=Math.ceil(n/cols);const p=new THREE.Group();p.position.set((c-(cols-1)/2)*sx,0,(row-(rows-1)/2)*sz);g.add(p);
  const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5});mesh(new THREE.CapsuleGeometry(0.11*r,0.18*r,6,12),m,V(0,0.2*r,0),p);mesh(new THREE.SphereGeometry(0.1*r,20,14),m,V(0,0.48*r,0),p);
  rbox(0.18*r,0.05*r,0.2*r,0.02,whiteM,V(0,0.6*r,0),p);f.push({g:p,m})}
 return {g,f}}
const GP=grid(33,6,0.42,0.46),GR=grid(22,6,0.42,0.5),GC=grid(18,6,0.42,0.55);
const shuffle=n=>[...Array(n).keys()].sort((a,b)=>(Math.sin(a*12.9898)*43758%1)-(Math.sin(b*12.9898)*43758%1));
const oP=shuffle(33),oR=shuffle(22),oC=shuffle(18);
function paint(G,order,k,col,emi,pop){G.f.forEach(({g,m})=>{m.color.set(0x9aa5b1);m.emissive.set(0);g.position.y=0});
 for(let j=0;j<k;j++){const f=G.f[order[j]];f.m.color.set(col);f.m.emissive.set(emi);f.g.position.y=pop}}
// ---- gap bars
const pr=new THREE.Group();scene.add(pr);pr.visible=false;
rbox(2.6,0.1,0.8,0.05,whiteM,V(0,0.05,0),pr);
const barA=new THREE.Group();barA.position.set(-0.6,0.1,0);pr.add(barA);rbox(0.6,1,0.6,0.08,mat(0x0f7a70),V(0,0.5,0),barA);
const barB=new THREE.Group();barB.position.set(0.6,0.1,0);pr.add(barB);rbox(0.6,1,0.6,0.08,mat(0xe63946),V(0,0.5,0),barB);

const BG={night:new THREE.Color(0x1d2547)};
const SHOTS={
 hook:[V(-0.6,2.0,3.3),V(0.7,1.35,0),V(-0.35,1.9,2.8),V(0.7,1.4,0),'dark',36],
 hook2:[V(2.2,3.2,4.6),V(0.3,0.9,-0.6),V(0.0,3.0,4.4),V(-0.5,0.9,-1.0),'dark',40],
 title:[V(5.4,6.2,5.0),V(-0.6,0.9,-0.4),V(4.9,5.7,4.5),V(-0.6,0.9,-0.4),'cream',36],
 call:[V(-0.6,2.0,3.4),V(0.7,1.4,0.0),V(-0.4,1.95,2.9),V(0.7,1.45,0.0),'sky',38],
 label:[V(1.75,1.6,0.6),V(0.29,1.02,-0.49),V(1.6,1.52,0.45),V(0.29,1.0,-0.49),'sky',30],
 rules:[V(-0.3,2.6,4.2),V(0.6,1.4,0),V(-0.2,2.5,3.8),V(0.6,1.45,0),'rose',36],
 secret:[V(6.0,3.4,4.6),V(1.4,1.1,-0.4),V(4.6,3.0,3.4),V(-0.2,1.0,-1.2),'rose',40],
 predict:[V(0,5.0,6.0),V(0,0.2,0),V(0,4.5,5.4),V(0,0.25,0),'mint',38],
 result:[V(0,4.6,5.6),V(0,0.2,0),V(0,4.1,5.0),V(0,0.25,0),'dark',38],
 gap:[V(0,2.0,5.6),V(0,1.25,0),V(0,1.9,5.2),V(0,1.25,0),'mint',36],
 counter:[V(0,4.4,5.4),V(0,0.2,0),V(0,4.0,4.9),V(0,0.25,0),'lav',38],
 end:[V(-0.4,2.0,3.2),V(0.7,1.45,0),V(1.4,3.8,6.0),V(0.2,1.1,-0.4),'night',36],
};
// pose helpers
function idle(){N.pose(0,0.12,0.25);N.pose(1,0.12,0.25)}
function onPhone(){N.pose(0,0.55,2.45,-0.35);const h=wpos(N.head);rcv.position.copy(h).add(V(-0.04,-0.1,0.37));rcv.rotation.set(1.2,0,0)}
function rcvDown(){rcv.position.copy(rcvHome);rcv.rotation.set(0,0,0)}
function holdBottle(){N.pose(1,0.95,0.65);bottle.position.copy(wpos(N.arms[1].hand)).add(V(-0.08,-0.06,0))}
function walk(x,z,ry,t){N.g.position.set(x,Math.abs(Math.sin(t*7))*0.03,z);N.g.rotation.y=ry;N.g.rotation.z=0.03*Math.sin(t*7)}

function update(id,u,t,s){
 const L={};
 const grids=id==='predict'||id==='result'||id==='counter';
 set.visible=!grids&&id!=='gap';pr.visible=id==='gap';GP.g.visible=id==='predict';GR.g.visible=id==='result';GC.g.visible=id==='counter';
 N.g.position.set(0.95,0,0);N.g.rotation.set(0,0,0);N.head.rotation.set(0,0,0);idle();rcvDown();
 bottle.position.copy(bottleHome);bottle.rotation.set(0,0,0);
 O.g.visible=!['end','cite','outro','call','rules','hook'].includes(id);O.g.position.set(-0.25,0,-2.3);O.g.rotation.y=Math.PI/2;O.pose(0,0.12,0.25);O.pose(1,0.12,0.25);
 dRcv.position.set(0.25,1.6,0.32);dRcv.rotation.set(1.25,0,0.2);
 const night=['hook','hook2','end','cite','outro'].includes(id);lampL.intensity=night?2.2:0;
 if(id==='hook'){
  const pick=u>2.6;if(pick)onPhone();else{rcv.position.copy(rcvHome).add(V(0,0.02*Math.abs(Math.sin(u*40)),0));rcv.rotation.z=0.06*Math.sin(u*45)}
  N.head.rotation.y=pick?0:-0.4*eout(u/0.6);
  L.r=['プルルル…','',V(0.3,1.35,0.55),u<2.6?1:0,0,1+0.05*Math.sin(u*20),true]}
 if(id==='hook2'){// nurse walks from cabinet to the patient's door with the bottle
  const p=clamp(u/6.2);let x,z,ry;
  if(p<0.35){const q=eio(p/0.35);x=0.95;z=lerp(0,-1.1,q);ry=lerp(0,Math.PI/2*0+0,q)}else{const q=eio((p-0.35)/0.65);x=lerp(0.95,-0.35,q);z=-1.1;ry=0}
  walk(x,z,ry,u);holdBottle();
  const n=Math.min(21,Math.floor(eout(u/4.5)*21));
  L.c=[`${n} / 22人`,'red',wpos(N.g).add(V(0,-0.1,0.3)),eout((u-0.2)/0.3),0,1.1];
  L.d=['20mg','y',bottle.position.clone().add(V(0,0.22,0)),eout((u-2.5)/0.3),0,back((u-2.5)/0.35)]}
 if(id==='title'){L.t=['Hofling et al. (1966)','',V(-0.3,2.3,0.6),eout((u-0.3)/0.3),0,back((u-0.3)/0.35)]}
 if(id==='call'){onPhone();N.head.rotation.y=0.15*Math.sin(u*2);
  L.a=['夜勤の看護師','teal',wpos(N.head).add(V(0,0.62,0)),eout((u-0.4)/0.3)*(u<2.9?1:0),0,back((u-0.4)/0.35)];
  L.b=['20mg 飲ませてくれ','',wpos(N.head).add(V(-0.6,0.55,0.4)),eout((u-3.0)/0.2)*(u<5.9?1:0),0,back((u-3.0)/0.3),true];
  L.c=['書類はあとで書く','',wpos(N.head).add(V(-0.6,0.55,0.4)),eout((u-5.9)/0.2),0,back((u-5.9)/0.3),true]}
 if(id==='label'){N.g.position.z=0.7;bottle.rotation.y=0;
  L.a=['ASTROTEN','',bottle.position.clone().add(V(0,0.0,0)),eout((u-0.4)/0.3),0,back((u-0.4)/0.35)];
  L.b=['1日の最大量 10mg','red',bottle.position.clone().add(V(0,-0.13,0)),eout((u-1.6)/0.3),0,back((u-1.6)/0.35)];
  L.c=['指示は 20mg（2倍）','y',bottle.position.clone().add(V(0,-0.22,0)),eout((u-3.0)/0.3),0,back((u-3.0)/0.35)]}
 if(id==='rules'){onPhone();
  const hp=wpos(N.head);
  L.a=['✕ 電話での指示','red',V(0.35,1.75,0.9),eout((u-1.0)/0.25),0,back((u-1.0)/0.3)];
  L.b=['✕ 許可のない薬','red',V(0.35,1.5,0.9),eout((u-2.1)/0.25),0,back((u-2.1)/0.3)];
  L.c=['✕ 上限の2倍','red',V(0.35,1.25,0.9),eout((u-3.2)/0.25),0,back((u-3.2)/0.3)]}
 if(id==='secret'){// doctor revealed, then nurse at door stopped by observer
  const w=clamp((u-2.2)/2.4);walk(lerp(0.95,-0.35,eio(w)),lerp(0,-1.1,eio(Math.min(1,w*2))),0,u);holdBottle();
  const st=eout((u-4.2)/0.5);O.g.position.set(-0.25,0,lerp(-2.3,-1.65,st));if(u>4.4){O.pose(1,1.35,0.2);O.head.rotation.y=0}
  if(w>=1)N.g.position.y=0;
  L.a=['医師役は協力者','y',wpos(D.head).add(V(0,0.62,0)),eout((u-0.4)/0.3),0,back((u-0.4)/0.35)];
  L.b=['薬は偽物','teal',bottle.position.clone().add(V(0,0.3,0)),eout((u-2.4)/0.3),0,back((u-2.4)/0.35)];
  L.c=['ストップ','red',wpos(O.head).add(V(0.1,0.0,0.55)),eout((u-4.5)/0.25),0,back((u-4.5)/0.3)];
  L.d=['見張り役','',wpos(O.g).add(V(0,-0.1,0.2)),eout((u-4.7)/0.3),0,1]}
 if(id==='predict'){const k=Math.floor(clamp((u-4.4)/1.6)*31);paint(GP,oP,k,0x0f7a70,0x002a26,0);
  L.a=['看護師・看護学生 33人','',V(0,0.9,0),eout((u-2.4)/0.3)*(u<4.4?1:0),0,back((u-2.4)/0.35)];
  L.b=['31人が「従わない」','teal',V(0,0.9,0),eout((u-5.6)/0.3),0,back((u-5.6)/0.35)]}
 if(id==='result'){const k=Math.floor(clamp((u-1.0)/2.2)*21);const pop=u>3.3?Math.sin(clamp((u-3.3)/0.4)*Math.PI)*0.15:0;paint(GR,oR,k,0xe63946,0x550000,pop);
  L.r=['22人中21人が 従った','red',V(0,0.9,0),eout((u-3.2)/0.3),0,back((u-3.2)/0.35)]}
 if(id==='gap'){barA.scale.set(1,1.55,1);barB.scale.set(1,1.6*back(u/0.6)+0.001,1);
  L.a=['予想\n「断る」94%','teal',V(-0.6,1.95,0.4),1,0,1];
  L.b=['実際\n「従った」95%','red',V(0.6,2.0,0.4),eout((u-0.2)/0.3),0,back((u-0.2)/0.35)]}
 if(id==='counter'){const on=u>7.3;paint(GC,oC,on?2:0,0xe63946,0x550000,on?Math.sin(clamp((u-7.3)/0.4)*Math.PI)*0.15:0);
  L.a=['1977年 追試','',V(0,0.9,0),eout((u-0.8)/0.3)*(u<3.0?1:0),0,back((u-0.8)/0.35)];
  L.b=['実在の医師・よく知る薬\n同僚に相談できる','teal',V(0,0.9,0),eout((u-3.0)/0.3)*(u<7.1?1:0),0,back((u-3.0)/0.35)];
  L.c=['従ったのは 18人中2人','red',V(0,0.9,0),eout((u-7.3)/0.3),0,back((u-7.3)/0.35)]}
 if(id==='end'||id==='cite'||id==='outro'){onPhone();N.head.rotation.y=-0.35;
  if(id==='end'){L.a=['？','y',wpos(N.head).add(V(-0.45,-0.3,0.5)),eout((u-1.2)/0.3),0,1.4*back((u-1.2)/0.35)]}}
 return L;
}
return {SHOTS,update,BG};
}
