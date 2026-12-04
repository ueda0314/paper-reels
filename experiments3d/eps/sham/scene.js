// Moseley et al. (2002) arthroscopic surgery vs placebo (sham) surgery for knee OA
export default function(K){
const {THREE,scene,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,flex,person,camera}=K;
const COL=[0x4ea8de,0xf4a261,0x9d8df1];// ①洗う ②削る ③ニセ
// ================= operating room
const or=new THREE.Group();scene.add(or);
const legM=mat(0x8d99ae,{metalness:.4,roughness:.35}),steel=mat(0xd9dde3,{metalness:.7,roughness:.25});
const TY=1.15;
rbox(2.7,0.14,1.0,0.05,mat(0x3d5a80),V(0.05,TY-0.07,0),or);// table
rbox(0.5,TY-0.2,0.5,0.05,legM,V(0.05,(TY-0.2)/2,0),or);
rbox(1.0,0.06,0.8,0.03,legM,V(0.05,0.03,0),or);
// patient lying, head toward +x, face up
const P=person({parent:or,seated:false,shirt:0xcfe1f2,pants:0xffd2b3,hair:0x3a2a1a,pos:V(-1.0,TY+0.2,0)});
P.g.rotation.z=-Math.PI/2;P.pose(0,0,0);P.pose(1,0,0);
rbox(1.25,0.07,0.95,0.03,mat(0x5fa8d3,{roughness:.8}),V(0.4,TY+0.52,0),or);// drape over torso
const KNEE=V(-0.52,TY+0.32,0.14);// top of right knee (camera side)
const cutM=new THREE.MeshStandardMaterial({color:0xc1121f,emissive:0x550000,roughness:.5});
mesh(new THREE.SphereGeometry(0.13,24,16),mat(0xffd2b3,{roughness:.6}),KNEE.clone().add(V(0,-0.1,0)),or).scale.set(1,0.85,1);// kneecap
const cuts=[-0.09,0,0.09].map(dx=>{const c=rbox(0.016,0.01,0.1,0.005,cutM,KNEE.clone().add(V(dx,0.03,0.03)),or);c.scale.set(1,1,0.001);return c});
// surgeon (scrubs) behind table facing +z
const S=person({parent:or,seated:false,shirt:0x52b788,pants:0x40916c,skin:0xf1c9a5,hair:null,pos:V(-0.45,0,-0.95),rotY:Math.PI/2});
mesh(new THREE.SphereGeometry(0.385,32,20,0,Math.PI*2,0,Math.PI*0.45),mat(0x52b788,{roughness:.8}),V(0,0.02,0),S.head);// cap
const mask=rbox(0.08,0.2,0.42,0.04,mat(0xe9f5ef),V(-0.31,-0.15,0),S.head);
// assistant nurse
const N=person({parent:or,seated:false,shirt:0x74c69d,pants:0x40916c,skin:0xffdcbf,hair:null,pos:V(-1.75,0,-0.55),rotY:0.6});
mesh(new THREE.SphereGeometry(0.385,32,20,0,Math.PI*2,0,Math.PI*0.45),mat(0x74c69d,{roughness:.8}),V(0,0.02,0),N.head);
rbox(0.08,0.2,0.42,0.04,mat(0xe9f5ef),V(-0.31,-0.15,0),N.head);
// instrument tray + basin
const tray=new THREE.Group();tray.position.set(-1.55,0,0.75);or.add(tray);
rbox(0.7,0.04,0.45,0.02,steel,V(0,1.0,0),tray);rbox(0.04,1.0,0.04,0.01,legM,V(0,0.5,0),tray);
for(let k=0;k<3;k++)rbox(0.32,0.02,0.03,0.01,steel,V(-0.12,1.03,-0.12+k*0.1),tray);
const basin=mesh(new THREE.CylinderGeometry(0.17,0.12,0.1,24,1,true),steel,V(0.18,1.07,0),tray);basin.material.side=THREE.DoubleSide;
mesh(new THREE.CircleGeometry(0.15,24),mat(0x8ecae6,{roughness:.1}),V(0.18,1.08,0),tray).rotation.x=-Math.PI/2;
// pitcher
const pit=new THREE.Group();pit.position.set(0.18,1.45,-0.05);tray.add(pit);
mesh(new THREE.CylinderGeometry(0.08,0.09,0.22,20),steel,V(0,0,0),pit);
const stream=mesh(new THREE.CylinderGeometry(0.012,0.012,1,8),mat(0x8ecae6,{transparent:true,opacity:.85,roughness:.1}),V(0.18,1.25,0.03),tray);
const drops=[];for(let k=0;k<10;k++)drops.push(mesh(new THREE.SphereGeometry(0.018,8,6),mat(0x8ecae6,{roughness:.1}),V(0,0,0),tray));
// surgical lamp
mesh(new THREE.CylinderGeometry(0.03,0.03,1.3,10),legM,V(-0.3,3.35,-0.4),or);
const lamp=mesh(new THREE.CylinderGeometry(0.42,0.3,0.14,32),mat(0xf1f3f5,{metalness:.3,roughness:.3}),V(-0.3,2.7,-0.2),or);lamp.rotation.x=0.35;
mesh(new THREE.CircleGeometry(0.28,32),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff6d5,emissiveIntensity:1.2}),V(0,-0.075,0),lamp).rotation.x=Math.PI/2;
const opLight=new THREE.SpotLight(0xfff6e0,0,6,0.5,0.7);opLight.position.set(-0.3,2.65,-0.2);opLight.target.position.copy(KNEE);or.add(opLight,opLight.target);
// arthroscope (rod + handle), pivoting at its tip
const scope=new THREE.Group();or.add(scope);
mesh(new THREE.CylinderGeometry(0.012,0.012,0.45,10),steel,V(0,0.225,0),scope);
rbox(0.06,0.16,0.06,0.02,mat(0x22223b),V(0,0.5,0),scope);
const wat=[];for(let k=0;k<8;k++)wat.push(mesh(new THREE.SphereGeometry(0.02,8,6),mat(0x48cae4,{emissive:0x0077b6,emissiveIntensity:.6}),V(0,0,0),or));
const spark=[];for(let k=0;k<8;k++)spark.push(mesh(new THREE.SphereGeometry(0.012,6,4),new THREE.MeshStandardMaterial({color:0xffd166,emissive:0xffb703,emissiveIntensity:2}),V(0,0,0),or));
// scalpel
const knife=new THREE.Group();or.add(knife);
rbox(0.02,0.2,0.02,0.008,steel,V(0,0.14,0),knife);rbox(0.008,0.05,0.025,0.004,mat(0xffffff,{metalness:.9,roughness:.1}),V(0,0.02,0),knife);
// ================= crowd (180 patients)
const crowd=new THREE.Group();scene.add(crowd);
const fig=[];
const perm=[...Array(180).keys()].sort((a,b)=>(Math.sin(a*91.7)*43758%1)-(Math.sin(b*91.7)*43758%1));
const grp=new Array(180);perm.forEach((f,k)=>grp[f]=Math.floor(k/60));
const slot=new Array(180);{const c=[0,0,0];for(let i=0;i<180;i++){slot[i]=c[grp[i]]++}}
for(let i=0;i<180;i++){const g=new THREE.Group();crowd.add(g);const m=new THREE.MeshStandardMaterial({color:0x9aa5b1,roughness:.5});
 mesh(new THREE.CapsuleGeometry(0.07,0.1,5,10),m,V(0,0.13,0),g);mesh(new THREE.SphereGeometry(0.065,14,10),m,V(0,0.3,0),g);
 const A=V(((i%12)-5.5)*0.26,0,(Math.floor(i/12)-7)*0.26);
 const j=slot[i],B=V(((j%12)-5.5)*0.22,0,(grp[i]-1)*1.55+(Math.floor(j/12)-2)*0.22);
 fig.push({g,m,A,B})}
const female=new Set(perm.filter((_,k)=>k%14===5).slice(0,13));// 167/180 men
// ================= bars
const bars=new THREE.Group();scene.add(bars);bars.scale.setScalar(0.62);const BW=v=>{bars.updateMatrixWorld();return bars.localToWorld(v.clone())};
rbox(2.6,0.08,0.9,0.04,mat(0xffffff),V(0,0.04,0),bars);
const bar=COL.map((c,k)=>{const g=new THREE.Group();g.position.set((k-1)*0.8,0.08,0);bars.add(g);rbox(0.5,1,0.5,0.06,mat(c),V(0,0.5,0),g);return g});
// ================= stairs
const st=new THREE.Group();scene.add(st);
for(let k=0;k<7;k++)rbox(0.4,0.18*(k+1),1.6,0.02,mat(k%2?0xe9d8a6:0xf2e3bc),V(k*0.4,0.09*(k+1),0),st);
const climbers=[1,2].map(k=>{const p=person({parent:st,seated:false,shirt:COL[k],pants:0x3d405b,hair:0x3a2a1a,rotY:Math.PI});p.g.scale.setScalar(0.42);return p});
// ================= guideline document
const doc=new THREE.Group();scene.add(doc);
rbox(1.7,2.2,0.06,0.03,mat(0xffffff,{roughness:.7}),V(0,1.3,0),doc);
rbox(1.1,0.1,0.01,0.02,mat(0x3d405b),V(0,2.15,0.035),doc);
for(let k=0;k<8;k++)rbox(k%3===2?0.9:1.3,0.04,0.01,0.01,mat(0xc5cad3),V(k%3===2?-0.2:0,1.9-k*0.16,0.035),doc);
const stamp=new THREE.Group();doc.add(stamp);
const ring=mesh(new THREE.TorusGeometry(0.42,0.05,10,48),new THREE.MeshStandardMaterial({color:0xe63946,emissive:0x770000,roughness:.4}),V(0,0,0),stamp);
const slash=rbox(0.95,0.09,0.03,0.02,ring.material,V(0,0,0),stamp);slash.rotation.z=-Math.PI/4;

const SHOTS={
 hook:[V(0.7,2.6,2.6),V(-0.5,1.55,0),V(0.35,2.35,2.1),V(-0.5,1.5,0.05),'dark',34],
 hook2:[V(0,1.6,5.4),V(0,0.56,0),V(0,1.5,5.0),V(0,0.54,0),'dark',38],
 title:[V(3.2,4.6,5.4),V(-0.4,1.2,0),V(2.8,4.2,4.8),V(-0.4,1.2,0),'sky',38],
 setup:[V(0,11.5,6.5),V(0,0,-1.1),V(0,11.0,6.8),V(0,0,-1.1),'cream',38],
 groups:[V(0.7,2.6,2.4),V(-0.5,1.55,0.05),V(0.45,2.4,2.0),V(-0.5,1.55,0.1),'sky',34],
 sham:[V(-0.1,2.5,2.0),V(-0.52,1.55,0.1),V(-0.3,2.3,1.7),V(-0.52,1.55,0.1),'rose',34],
 act:[V(0.4,2.8,4.4),V(-1.2,1.75,0.3),V(0.1,2.7,4.0),V(-1.2,1.75,0.3),'rose',36],
 blind:[V(0,11.0,6.8),V(0,0,-1.1),V(0,11.5,6.5),V(0,0,-1.1),'gray',38],
 predict:[V(0,1.6,5.4),V(0,0.56,0),V(0,1.5,5.0),V(0,0.54,0),'mint',38],
 result:[V(0,1.5,5.2),V(0,0.54,0),V(0,1.45,4.9),V(0,0.54,0),'dark',38],
 worse:[V(1.9,2.4,6.6),V(1.3,1.55,0),V(1.6,2.3,6.1),V(1.4,1.6,0),'cream',36],
 interp:[V(2.4,2.9,3.6),V(0.7,1.95,0),V(2.1,2.75,3.2),V(0.8,1.95,0),'lav',36],
 counter:[V(0,11.5,6.5),V(0,0,-1.1),V(0,11.0,6.8),V(0,0,-1.1),'gray',38],
 after:[V(0.3,1.8,6.6),V(0,1.55,0),V(0.1,1.7,6.1),V(0,1.55,0),'mint',36],
 end:[V(2.6,3.4,4.2),V(-0.4,1.3,0),V(3.4,4.4,5.6),V(-0.4,1.2,0),'lav',36],
};
const lab=(txt,cls,pos,u0,extra={})=>[txt,cls,pos,eout((extra.u-u0)/0.3)*(extra.until!=null&&extra.u>extra.until?0:1),extra.dy||0,(extra.s||1)*back((extra.u-u0)/0.35),extra.bub];
function setScope(on,angle=0.5,depth=0){scope.visible=on;scope.position.copy(KNEE).add(V(0.02,-depth,0.02));scope.rotation.set(angle,0,-0.35)}
function update(id,u,t,s){
 const L={};const isOR=!['hook2','setup','blind','predict','result','worse','counter','after'].includes(id);
 or.visible=isOR;crowd.visible=['setup','blind','counter'].includes(id);bars.visible=['hook2','predict','result'].includes(id);
 st.visible=id==='worse';doc.visible=id==='after';
 // reset OR state
 cuts.forEach(c=>c.scale.z=0.001);setScope(false);knife.visible=false;wat.forEach(w=>w.visible=false);spark.forEach(w=>w.visible=false);
 stream.visible=false;drops.forEach(d=>d.visible=false);pit.rotation.set(0,0,0);opLight.intensity=0;
 S.pose(0,0.6,1.2);S.pose(1,0.6,1.2);S.head.rotation.set(0,0,0);P.head.rotation.set(0,0,0);P.eyes.forEach(e=>e.scale.y=1.2);
 const ex={u};
 if(id==='hook'){opLight.intensity=6;knife.visible=true;
  const k=clamp(Math.floor(u/1.1),0,2);const fr=(u%1.1)/1.1;
  knife.position.copy(KNEE).add(V(-0.1+0.1*k,0.01+0.08*(1-flex(fr*1.4)),0.06-0.08*clamp(fr*1.6)));knife.rotation.set(0.5,0,0);
  cuts.forEach((c,j)=>c.scale.z=j<k?1:j===k?clamp(fr*1.6):0.001);S.pose(1,0.95,0.5);
  L.a=lab('ニセの手術','red',KNEE.clone().add(V(0.3,0.05,0.3)),2.4,{u,s:1.3});}
 if(id==='hook2'){bar[0].visible=false;bar[1].visible=bar[2].visible=true;
  const h=back((u-0.3)/0.9)*1.4+0.001;bar[1].scale.y=h;bar[2].scale.y=h;
  L.a=lab('本物の手術','',BW(V(0,0.35,0.4).add(bar[1].position)),0.2,ex);L.b=lab('ニセ手術','red',BW(V(0,0.35,0.4).add(bar[2].position)),0.4,ex);
  L.c=lab('＝','y',BW(V(0.4,0.9,0.4)),2.4,{u,s:1.6});}
 else bar[0].visible=true;
 if(id==='title'){opLight.intensity=4;cuts.forEach(c=>c.scale.z=1);L.a=lab('Moseley ら (2002)','',V(0.4,1.0,0.7),0.3,ex);}
 // ---- crowd
 if(crowd.visible){
  fig.forEach((f,i)=>{let mix=0,col=0x9aa5b1;
   if(id==='setup'){mix=eio((u-1.4)/1.6);if(u>1.4)col=COL[grp[i]]}
   if(id==='blind'){mix=1;col=u<0.7?COL[grp[i]]:0x9aa5b1}
   if(id==='counter'){mix=0;col=u>1.0?(female.has(i)?0xff8fab:0x4a6fa5):0x9aa5b1}
   f.g.position.lerpVectors(f.A,f.B,mix);f.m.color.set(col);
   f.g.position.y=(id==='setup'&&mix>0&&mix<1)?Math.abs(Math.sin(mix*Math.PI*3+i))*0.06:0});
  if(id==='setup'){L.n=lab('180人','',V(0,0.6,0.3),0.2,{u,until:1.4,s:1.4});
   ['①洗う手術','②削る手術','③ニセ手術'].forEach((tx,k)=>L['g'+k]=lab(tx,k===2?'red':'',V(-1.85,0.3,(k-1)*1.55),2.6+0.25*k,ex));}
  if(id==='blind'){[0,1,2].forEach(k=>L['q'+k]=lab('？','y',V(0,0.5,(k-1)*1.55),0.8+0.15*k,{u,s:1.3}));
   L.p=lab('患者も知らない','',V(0,0.5,-2.45),1.6,ex);L.e=lab('評価する人も知らない','teal',V(0,0.5,2.5),2.6,ex);}
  if(id==='counter'){L.h=lab('退役軍人病院','',V(0,0.5,-2.4),0.2,ex);L.m=lab('男性が9割以上','red',V(0,0.6,0.3),1.2,{u,s:1.2});}
 }
 // ---- bars
 if(id==='predict'){const H=[0.75,0.75,1.65];bar.forEach((b,k)=>b.scale.y=back((u-0.2-0.15*k)/0.7)*H[k]+0.001);
  L.t=lab('予想：手術後の痛み','',BW(V(0,0.12,0.75)),0.1,ex);
  ['①洗う','②削る','③ニセ'].forEach((tx,k)=>L['l'+k]=lab(tx,k===2?'red':'',BW(V((k-1)*0.8,0.3,0.4)),0.3,ex));
  L.lo=lab('痛みが減る','teal',BW(V(-0.4,1.15,0.3)),1.6,ex);L.hi=lab('痛いまま','red',BW(V(0.8,2.0,0.3)),2.2,ex);}
 if(id==='result'){const H0=[0.75,0.75,1.65],H1=[53.7,51.4,51.6].map(v=>v/36);const k=eio((u-0.4)/1.2);
  bar.forEach((b,j)=>b.scale.y=lerp(H0[j],H1[j],k));
  L.t=lab('痛みのスコア（2年後）','',BW(V(0,0.12,0.75)),0.1,ex);
  ['53.7','51.4','51.6'].forEach((tx,j)=>L['v'+j]=lab(tx,j===2?'red':'',BW(V((j-1)*0.8,H1[j]+0.25,0.3)),1.6+0.15*j,ex));
  ['①洗う','②削る','③ニセ'].forEach((tx,j)=>L['l'+j]=lab(tx,j===2?'red':'',BW(V((j-1)*0.8,0.3,0.4)),0,{u:1}));
  L.d=lab('差なし','y',BW(V(0,0.8,0.4)),3.0,{u,s:1.5});}
 // ---- stairs
 if(id==='worse'){const prog=[eio(u/4.2)*2.4,eio(u/4.2)*4.6];
  climbers.forEach((c,k)=>{const x=prog[k]*0.4+0.2;const step=Math.floor(prog[k]);const bob=Math.abs(Math.sin(u*7+k))*0.05;
   c.g.position.set(x-0.3,0.18*(step+1)+bob,k?0.35:-0.35);c.pose(0,0.4*Math.sin(u*7+k),0.3);c.pose(1,-0.4*Math.sin(u*7+k),0.3)});
  L.a=lab('②削る手術','',wpos(climbers[0].head).add(V(0,0.38,0)),0.4,ex);L.b=lab('③ニセ手術','red',wpos(climbers[1].head).add(V(0,0.38,0)),0.7,ex);
  L.c=lab('2週間後と1年後','y',V(1.6,2.1,0),2.0,{u,s:1.2});}
 // ---- after
 if(id==='after'){const d=clamp((u-2.6)/0.35);stamp.position.set(0.15,1.0,0.6-0.55*eout(d));stamp.scale.setScalar(1.6-0.6*eout(d));stamp.visible=u>2.4;
  L.s=lab('膝の関節炎に\n関節鏡で洗う・削る手術','teal',V(0,1.75,0.15),0.9,ex);
  L.n=lab('勧めない','red',V(0.15,1.1,0.75),3.0,{u,s:1.4});}
 // ---- OR scenes
 if(id==='groups'){opLight.intensity=6;cuts.forEach(c=>c.scale.z=1);
  if(u<2.2){setScope(true,0.55,0.09*eout(u/0.5));wat.forEach((w,k)=>{const f=((u*1.2+k/8)%1);w.visible=u>0.5;w.position.copy(KNEE).add(V(0.02+0.5*Math.sin(-0.35)*-(1-f)*0.9,0.45*(1-f),0.02+0.45*Math.sin(0.55)*(1-f)))});
   L.a=lab('①洗う','',KNEE.clone().add(V(0.3,0.25,0.2)),0.3,{u,s:1.3});}
  else{setScope(true,0.55+0.12*Math.sin(u*14),0.1);spark.forEach((w,k)=>{const f=((u*2+k/8)%1);w.visible=true;w.position.copy(KNEE).add(V(Math.sin(k*2.4)*0.12*f,0.03+0.12*f*(1-f)*4,Math.cos(k*2.4)*0.12*f))});
   L.b=lab('②削る','',KNEE.clone().add(V(0.3,0.25,0.2)),2.3,{u,s:1.3});}
  S.pose(1,1.0,0.5);}
 if(id==='sham'){opLight.intensity=6;cuts.forEach((c,j)=>c.scale.z=clamp((u-0.4-0.35*j)/0.3));
  setScope(true,0.55,-0.12-0.03*Math.sin(u*3));
  L.a=lab('皮膚を3か所切るだけ','red',KNEE.clone().add(V(0,0.3,0.25)),0.3,{u,until:1.6});
  L.b=lab('✕ 関節の中には入れない','',KNEE.clone().add(V(0,0.3,0.25)),1.6,ex);S.pose(1,1.0,0.5);}
 if(id==='act'){opLight.intensity=4;cuts.forEach(c=>c.scale.z=1);
  S.head.rotation.y=0.5;S.pose(0,1.2,0.4);N.pose(0,0.9,0.6);
  const tilt=eio((u-1.2)/0.4);pit.rotation.x=1.6*tilt;
  if(u>1.5){stream.visible=true;drops.forEach((d,k)=>{d.visible=true;const f=((u*2.5+k/10)%1);d.position.set(0.18+Math.sin(k*1.7)*0.18*f,1.09+0.25*f*(1-f)*4,0.03+Math.cos(k*1.7)*0.18*f)})}
  L.a=lab('道具をください','',wpos(S.head).add(V(0.1,0.45,0.2)),0.2,{u,until:1.6,bub:true});
  L.b=lab('ジャバジャバ…','teal',wpos(tray).add(V(0.2,1.55,0)),1.7,ex);
  L.c=lab('本物のふり','y',V(-0.6,2.55,0.3),2.2,ex);}
 if(id==='interp'){opLight.intensity=3;cuts.forEach(c=>c.scale.z=1);P.head.rotation.x=0;
  L.a=lab('手術したし、治るはず！','',wpos(P.head).add(V(0,0.55,0.1)),0.3,{u,bub:true});
  L.b=lab('この体験が効いた？','red',V(0.6,1.0,0.6),2.0,{u,s:1.2});}
 if(id==='end'||id==='cite'||id==='outro'){opLight.intensity=4;cuts.forEach(c=>c.scale.z=1);
  if(id==='end')L.q=lab('？','y',KNEE.clone().add(V(0,0.5,0)),0.3,{u,s:1.8});}
 return L;
}
return {SHOTS,update};
}
