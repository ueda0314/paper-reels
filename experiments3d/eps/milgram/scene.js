// Milgram (1963) obedience
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,flex,person,camera}=K;
const set=new THREE.Group();scene.add(set);
const legM=mat(0x3d405b),tableM=mat(0xd9a066),wallM=mat(0xf7f3ea,{roughness:.8}),chairM=mat(0x8d99ae);
// ---- teacher room
rbox(0.8,0.07,1.9,0.03,tableM,V(0.2,0.78,0),set);
for(const [x,z] of [[-0.15,-0.85],[0.55,-0.85],[-0.15,0.85],[0.55,0.85]])rbox(0.06,0.76,0.06,0.02,legM,V(x,0.38,z),set);
rbox(0.6,0.08,0.6,0.04,chairM,V(1.0,0.66,0),set);rbox(0.08,0.75,0.6,0.04,chairM,V(1.33,1.05,0),set);
for(const [x,z] of [[0.75,-0.25],[1.25,-0.25],[0.75,0.25],[1.25,0.25]])rbox(0.05,0.62,0.05,0.02,legM,V(x,0.31,z),set);
const T=person({parent:set,shirt:0x6d9dc5,pants:0x3d405b,hair:0x3a2a1a,pos:V(0.95,0,0)});
// ---- generator: front face toward +x, 15V at +z, 450V at -z
const gen=new THREE.Group();gen.position.set(0.15,0.815,0);set.add(gen);
rbox(0.42,0.36,1.6,0.04,mat(0x4a4e69,{roughness:.4}),V(0,0.18,0),gen);
rbox(0.02,0.26,1.5,0.01,mat(0x22223b,{roughness:.3}),V(0.215,0.18,0),gen);
const groupCol=[0x80ed99,0xb5e48c,0xffe66d,0xffb347,0xff7b54,0xff4d4d,0xc9184a,0x111111];
const sw=[],lamps=[];const zOf=i=>0.7-1.4*i/29;
for(let i=0;i<30;i++){
 const g=Math.min(7,Math.floor(i/4));
 const lampM=new THREE.MeshStandardMaterial({color:0x333333,emissive:groupCol[g]===0x111111?0xff2020:groupCol[g],emissiveIntensity:0});
 const l=mesh(new THREE.SphereGeometry(0.018,12,8),lampM,V(0.225,0.27,zOf(i)),gen);lamps.push(lampM);
 const s=new THREE.Group();s.position.set(0.225,0.14,zOf(i));gen.add(s);
 rbox(0.05,0.08,0.03,0.01,mat(0xe0e0e0,{metalness:.5,roughness:.3}),V(0.03,0,0),s);sw.push(s);
}
for(let g=0;g<8;g++){const a=g*4,b=Math.min(29,g*4+3);const z0=zOf(a)+0.022,z1=zOf(b)-0.022;rbox(0.01,0.035,z0-z1,0.005,mat(groupCol[g],{roughness:.4}),V(0.226,0.215,(z0+z1)/2),gen)}
const redGlow=new THREE.PointLight(0xff3030,0,1.6);redGlow.position.set(0.5,1.15,-0.6);set.add(redGlow);
// ---- experimenter (standing, lab coat)
const E=person({parent:set,seated:false,shirt:0xbfc6cf,pants:0x4a4e69,hair:0x222222,glasses:true,pos:V(1.75,0,-0.85),rotY:0.7});
rbox(0.04,0.32,0.24,0.02,mat(0x8b5e34),V(-0.32,1.05,0.05),E.g);
// ---- wall & learner room
const wall=rbox(0.12,1.5,3.2,0.03,wallM,V(-0.65,0.75,0),set);
const L_=person({parent:set,shirt:0xe9c46a,pants:0x6b705c,hair:0x6b4226,pos:V(-1.75,0,0),rotY:Math.PI});
rbox(0.6,0.08,0.6,0.04,chairM,V(-1.8,0.66,0),set);rbox(0.08,0.95,0.6,0.04,chairM,V(-2.13,1.15,0),set);
for(const y of [1.0,1.3])rbox(0.66,0.05,0.66,0.02,mat(0x5c4033),V(-1.78,y,0),set);
L_.pose(0,0.35,0.9);L_.pose(1,0.35,0.9);
// intercom speaker on teacher side wall
rbox(0.06,0.2,0.2,0.03,mat(0x22223b),V(-0.57,1.25,0.9),set);
// ---- crowd set (result)
const crowd=new THREE.Group();scene.add(crowd);crowd.visible=false;
const fig=[];const cT=mat(0x9aa5b1),cR=mat(0xe63946);
for(let i=0;i<40;i++){const r=Math.floor(i/8),c=i%8;const g=new THREE.Group();g.position.set((c-3.5)*0.42,0,(r-2)*0.48);crowd.add(g);
 const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5});
 mesh(new THREE.CapsuleGeometry(0.11,0.18,6,12),m,V(0,0.2,0),g);mesh(new THREE.SphereGeometry(0.1,20,14),m,V(0,0.48,0),g);fig.push({g,m})}
// order in which figures turn red (26 of 40), deterministic shuffle
const order=[...Array(40).keys()].sort((a,b)=>Math.sin(a*12.9898)*43758%1-Math.sin(b*12.9898)*43758%1);
// ---- 100 people (prediction)
const hund=new THREE.Group();scene.add(hund);hund.visible=false;const hf=[];
for(let i=0;i<100;i++){const r=Math.floor(i/10),c=i%10;const g=new THREE.Group();g.position.set((c-4.5)*0.34,0,(r-4.5)*0.36);hund.add(g);
 const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5});mesh(new THREE.CapsuleGeometry(0.085,0.14,5,10),m,V(0,0.16,0),g);mesh(new THREE.SphereGeometry(0.08,14,10),m,V(0,0.38,0),g);hf.push({g,m})}
// ---- predict set
const pr=new THREE.Group();scene.add(pr);pr.visible=false;
rbox(2.6,0.1,0.8,0.05,mat(0xffffff),V(0,0.05,0),pr);
const barA=new THREE.Group();barA.position.set(-0.6,0.1,0);pr.add(barA);rbox(0.6,1,0.6,0.08,mat(0x9aa5b1),V(0,0.5,0),barA);
const barB=new THREE.Group();barB.position.set(0.6,0.1,0);pr.add(barB);rbox(0.6,1,0.6,0.08,mat(0xe63946),V(0,0.5,0),barB);

const SHOTS={
 hook:[V(1.25,1.45,-1.7),V(0.25,0.98,-0.45),V(1.0,1.32,-1.35),V(0.25,0.98,-0.5),'dark',36],
 hook2:[V(0.95,1.3,-1.6),V(0.2,0.98,0.05),V(0.85,1.25,-1.35),V(0.2,0.98,0.05),'dark',40],
 title:[V(6.6,6.4,2.4),V(-0.9,1.35,0),V(6.0,5.9,2.1),V(-0.9,1.35,0),'cream',36],
 setup:[V(6.2,6.1,2.2),V(-0.9,1.35,0),V(5.8,5.8,2.0),V(-0.9,1.35,0),'cream',36],
 gen:[V(0.75,1.2,1.8),V(0.2,1.2,-0.3),V(0.7,1.15,1.55),V(0.2,1.2,-0.4),'cream',40],
 secret:[V(0.4,2.0,5.2),V(-1.6,1.3,0),V(0.2,1.9,4.8),V(-1.6,1.3,0),'rose',38],
 wall:[V(1.4,2.8,4.0),V(-0.9,1.1,0),V(1.1,2.6,3.6),V(-0.9,1.1,0),'rose',40],
 prod:[V(-0.6,2.6,5.8),V(1.2,1.45,-0.4),V(-0.4,2.5,5.3),V(1.2,1.45,-0.4),'gray',36],
 result:[V(0,4.6,5.8),V(0,0.2,0),V(0,4.0,5.0),V(0,0.25,0),'dark',38],
 predict:[V(0,5.0,5.2),V(0,0.2,0),V(0,4.4,4.6),V(0,0.25,0),'mint',38],
 gap:[V(0,2.0,5.6),V(0,1.25,0),V(0,1.9,5.2),V(0,1.25,0),'mint',36],
 end:[V(1.2,3.4,6.4),V(-0.1,0.9,-0.2),V(1.6,4.4,8.0),V(-0.1,0.9,-0.2),'lav',36],
};
function setLevel(n){for(let i=0;i<30;i++){lamps[i].emissiveIntensity=i<n?2.2:0;sw[i].rotation.z=i<n?-0.5:0}}
function reach(z,press){// teacher right arm toward generator switch at z
 T.pose(0,1.05+0.1*press,0.35,clamp((z-0.0)*-0.9,-0.9,0.9));T.pose(1,0.45,0.9)}
function update(id,u,t,s){
 const L={};
 set.visible=!['result','predict','gap'].includes(id);crowd.visible=id==='result';pr.visible=id==='gap';hund.visible=id==='predict';
 setLevel(0);redGlow.intensity=0;wall.position.x=-0.65;T.pose(0,0.5,1.0);T.pose(1,0.5,1.0);L_.pose(0,0.35,0.9);L_.pose(1,0.35,0.9);
 E.pose(0,0.15,0.2);E.pose(1,0.6,1.4);
 T.head.rotation.set(0,0,0);
 if(id==='hook'){setLevel(29);redGlow.intensity=2.5+1.5*Math.sin(t*6);reach(zOf(29),0);
  L.v=['450V','red',gen.localToWorld(V(0.24,-0.02,zOf(29))),1,0,1.8]}
 if(id==='hook2'){const n=Math.min(30,Math.floor(eout(u/5.8)*30)+1);setLevel(n);redGlow.intensity=n>20?(n-20)*0.3:0;reach(zOf(n-1),flex((u*5)%1));
  L.v=[`${n*15}V`,n>=20?'red':'y',gen.localToWorld(V(0.24,-0.02,zOf(n-1))),1,0,1.8]}
 if(id==='title'){L.t=['Milgram (1963)','',V(-0.6,1.75,0.6),eout((u-0.3)/0.3),0,back((u-0.3)/0.35)];setLevel(3)}
 if(id==='setup'){setLevel(Math.floor(u/1.2));
  L.a=['先生役（参加者）','teal',wpos(T.head).add(V(0,0.6,0)),eout((u-0.8)/0.3),0,back((u-0.8)/0.35)];
  L.b=['生徒役','y',wpos(L_.head).add(V(0.2,-0.1,0.65)),eout((u-1.6)/0.3),0,back((u-1.6)/0.35)];
  if(u>3.6){L.x=['✕ 不正解','red',wpos(L_.head).add(V(0.2,0.2,0.6)),eout((u-3.6)/0.2),0,back((u-3.6)/0.3)];L.z=['ビリッ','y',gen.localToWorld(V(0.3,0.5,0)),Math.sin(clamp((u-4.3)/0.6)*Math.PI),0,1]}
  reach(0.3,flex(u-4.2))}
 if(id==='gen'){const n=Math.min(30,1+Math.floor(eout((u-0.3)/4.8)*29));setLevel(n);T.pose(0,0.3,0.6);
  L.lo=['15V','',gen.localToWorld(V(0.24,0.44,zOf(0))),eout((u-0.2)/0.3),0,1];
  L.hi=['450V','red',gen.localToWorld(V(0.24,0.44,zOf(29))),eout((u-4.6)/0.3),0,back((u-4.6)/0.35)];
  L.dg=['危険：激しいショック','red',gen.localToWorld(V(0.24,-0.12,zOf(25))),eout((u-3.6)/0.3),0,1]}
 if(id==='secret'){setLevel(10);const wink=u>2.2&&u<2.6;L_.eyes[1].scale.y=wink?0.2:1.2;
  L.a=['仕掛け人','y',wpos(L_.head).add(V(0.5,0,0.5)),eout((u-0.8)/0.3),0,back((u-0.8)/0.35)];
  L.b=['電気は流れていない','teal',wpos(L_.g).add(V(0.4,0.9,0.7)),eout((u-2.6)/0.3),0,back((u-2.6)/0.35)]}
 else L_.eyes[1].scale.y=1.2;
 if(id==='wall'){setLevel(20);const bang=[1.34,1.69,2.04,2.39].some(b=>u>b&&u<b+0.12);wall.position.x=-0.65+(bang?0.03*Math.sin(u*90):0);
  L_.pose(0,bang?1.6:1.2,bang?0.2:0.6);L_.g.rotation.y=Math.PI;
  L.v=['300V','red',gen.localToWorld(V(0.24,0.45,zOf(19))),1,0,1];
  L.d1=['ドン！','red',V(-0.5,1.9,0.6),bang?1:0,0,1.2];
  L.q=['……','',wpos(L_.head).add(V(0,0.6,0)),eout((u-3.94)/0.3),0,1];T.head.rotation.y=0.4*eout((u-1.54)/0.5)}
 if(id==='prod'){setLevel(22);T.head.rotation.y=-0.9;T.pose(0,0.3,0.9);T.pose(1,0.3,0.9);
  E.pose(1,1.1,0.4);
  L.p1=['続けてください','',wpos(E.head).add(V(-0.5,0.3,0.6)),eout((u-1.1)/0.2)*(u<3.3?1:0),0,back((u-1.1)/0.3),true];
  L.p2=['あなたに選択の\n余地はありません','',wpos(E.head).add(V(-0.5,0.3,0.6)),eout((u-3.3)/0.2),0,back((u-3.3)/0.3),true]}
 if(id==='result'){
  fig.forEach(({g,m},i)=>{m.color.set(0x9aa5b1);m.emissive.set(0x000000);g.position.y=0});
  const k=Math.floor(clamp((u-4.7)/3.0)*26);for(let j=0;j<k;j++){const f=fig[order[j]];f.m.color.set(0xe63946);f.m.emissive.set(0x550000)}
  const pop=u>7.7?Math.sin(clamp((u-7.7)/0.4)*Math.PI)*0.15:0;for(let j=0;j<26;j++)fig[order[j]].g.position.y=j<k?pop:0;
  L.z=['300V前にやめた人 0人','teal',V(0,1.1,0),eout((u-1.4)/0.3)*(u<4.4?1:0),0,back((u-1.4)/0.35)];
  L.r=['450Vまで 26人','red',V(0,1.1,0),eout((u-7.5)/0.3),0,back((u-7.5)/0.35)]}
 if(id==='predict'){
  const on=u>6.75;const f=hf[43];f.m.color.set(on?0xe63946:0x9aa5b1);f.m.emissive.set(on?0x550000:0);f.g.position.y=on?Math.sin(clamp((u-6.75)/0.4)*Math.PI)*0.15:0;
  L.a=['14人の予想 平均1.2%','',V(0,1.1,0),eout((u-5.7)/0.3),0,back((u-5.7)/0.35)];
  L.b=['100人に1人','red',f.g.position.clone().add(V(0,0.75,0)),eout((u-6.95)/0.3),0,back((u-6.95)/0.35)]}
 if(id==='gap'){
  barA.scale.set(1,0.03,1);barB.scale.set(1,1.65*back(u/0.6)+0.001,1);
  L.a=['予想\n1.2%','',V(-0.6,0.5,0.4),1,0,1];
  L.b=['実際\n65%','red',V(0.6,1.85,0.4),eout((u-0.2)/0.3),0,back((u-0.2)/0.35)];
  L.c=['50倍以上','y',V(0,1.1,0.4),eout((u-0.9)/0.3),0,1.3*back((u-0.9)/0.35)]}
 if(id==='end'||id==='cite'||id==='outro'){setLevel(30);redGlow.intensity=1.5;reach(zOf(29),0);
  if(id==='end'){L.a=['人？','y',wpos(T.head).add(V(0,0.62,0)),eout((u-0.3)/0.3),0,back((u-0.3)/0.35)];L.b=['状況？','red',wpos(E.head).add(V(0,0.62,0)),eout((u-1.2)/0.3),0,back((u-1.2)/0.35)]}}
 return L;
}
return {SHOTS,update};
}
