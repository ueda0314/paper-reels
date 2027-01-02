// Seligman & Maier (1967) escapable / yoked dogs, and the 2016 reinterpretation
// 犬が苦しむ場面は見せない。電気は「床の光」と稲妻の印、逃げない犬は「伏せたまま」で表す
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const TEAL=0x2a9d8f,RED=0xe63946,STEEL=0xb8bec6;
const group=p=>{const g=new THREE.Group();(p||scene).add(g);return g};
// ---------- dog (faces -x locally, 体長およそ1)
function dog(parent,collar,coat=0xd9a066,ear=0x8a5a33){
 const g=group(parent),fur=mat(coat,{roughness:.8}),em=mat(ear,{roughness:.8}),wh=mat(0xfff6e8,{roughness:.8}),dk=mat(0x1a1210,{roughness:.2}),hi=mat(0xffffff,{roughness:.3});
 const R={g},b=group(g);R.body=b;
 const c=mesh(new THREE.CapsuleGeometry(0.15,0.38,8,24),fur,V(0.02,0.46,0),b);c.rotation.z=Math.PI/2;
 mesh(new THREE.SphereGeometry(1,24,18),wh,V(-0.2,0.43,0),b).scale.set(0.13,0.14,0.125);
 limb(V(-0.2,0.5,0),V(-0.33,0.66,0),0.1,fur,b);
 const col=mesh(new THREE.TorusGeometry(0.108,0.026,12,32),mat(collar,{roughness:.4}),V(-0.275,0.6,0),b);col.rotation.set(0,Math.PI/2,0);col.rotation.x=0;col.rotateX(-0.7);
 const h=group(b);h.position.set(-0.34,0.7,0);R.head=h;
 mesh(new THREE.SphereGeometry(1,32,24),fur,V(-0.02,0.03,0),h).scale.set(0.17,0.16,0.155);
 mesh(new THREE.SphereGeometry(1,24,18),wh,V(-0.17,-0.025,0),h).scale.set(0.12,0.075,0.08);
 mesh(new THREE.SphereGeometry(1,16,12),dk,V(-0.28,0.005,0),h).scale.set(0.028,0.025,0.035);
 for(const s of [-1,1]){
  mesh(new THREE.SphereGeometry(0.024,16,12),dk,V(-0.15,0.075,0.07*s),h);mesh(new THREE.SphereGeometry(0.008,8,8),hi,V(-0.17,0.085,0.074*s),h);
  const e=group(h);e.position.set(0.02,0.13,0.12*s);const m=mesh(new THREE.SphereGeometry(1,20,14),em,V(0,-0.09,0.035*s),e);m.scale.set(0.065,0.13,0.03);m.rotation.x=-0.25*s}
 const tl=group(b);tl.position.set(0.33,0.53,0);R.tail=tl;limb(V(0,0,0),V(0.2,0.2,0),0.035,fur,tl);
 R.legs=[];for(const [x,z] of [[-0.19,-0.09],[-0.19,0.09],[0.22,-0.09],[0.22,0.09]]){const l=group(b);l.position.set(x,0.4,z);limb(V(0,0,0),V(0,-0.33,0),0.05,fur,l);mesh(new THREE.SphereGeometry(1,14,10),wh,V(-0.02,-0.36,0),l).scale.set(0.07,0.04,0.055);R.legs.push(l)}
 return R;
}
function stand(D,x,y,z,ry,t,ph=0){D.g.visible=true;D.g.position.set(x,y,z);D.g.rotation.set(0,ry,0);D.body.position.set(0,0,0);D.body.rotation.set(0,0,0);
 D.head.rotation.set(0.05*Math.sin(t*1.3+ph),0.1*Math.sin(t*0.9+ph),0);D.tail.rotation.set(0.35*Math.sin(t*6+ph),0,0);D.legs.forEach(l=>l.rotation.set(0,0,0))}
function walk(D,t){D.legs.forEach((l,i)=>l.rotation.z=0.55*Math.sin(t*11+((i===0||i===3)?0:Math.PI)));D.body.position.y=0.015*Math.abs(Math.sin(t*11))}
// 伏せる k:0..1（静かに伏せるだけ。痛がる様子は描かない）
function lie(D,k,t=0,ph=0){D.body.position.y=-0.315*k;D.legs.forEach((l,i)=>l.rotation.z=(i<2?-1.45:-1.35)*k);D.head.position.y=0.7-0.13*k;D.head.position.x=-0.34-0.05*k;D.head.rotation.z=0.12*k;if(k>0.5){D.head.rotation.y=0.03*Math.sin(t*0.7+ph);D.head.rotation.x=0}D.tail.rotation.set(0,0,-0.95*k)}
// 柵を飛びこえる x0→x1
function jump(D,x0,x1,y,z,k,t,h=0.62){const e=clamp(k);stand(D,lerp(x0,x1,e),y+h*Math.sin(Math.PI*e),z,x1<x0?0:Math.PI,t);
 if(e>0&&e<1){D.body.rotation.z=-0.55*Math.cos(Math.PI*e);D.legs.forEach((l,i)=>l.rotation.z=(i<2?-1.1:1.0)*Math.sin(Math.PI*e));D.head.rotation.z=0.2*Math.cos(Math.PI*e)}}
// ---------- 稲妻
const bs=new THREE.Shape();[[0.08,0.5],[-0.24,-0.06],[-0.02,-0.06],[-0.1,-0.5],[0.24,0.1],[0.03,0.1]].forEach(([x,y],i)=>i?bs.lineTo(x,y):bs.moveTo(x,y));bs.closePath();
const bg=new THREE.ExtrudeGeometry(bs,{depth:0.09,bevelEnabled:true,bevelSize:0.02,bevelThickness:0.02,bevelSegments:3});bg.center();
const boltM=()=>new THREE.MeshStandardMaterial({color:0xffd60a,emissive:0xffb703,emissiveIntensity:.7,roughness:.35});
const glowM=()=>new THREE.MeshStandardMaterial({color:0xcfd6df,emissive:0xffc300,emissiveIntensity:0,roughness:.6});
const ON=new THREE.Color(0xffd447),OFF=new THREE.Color(0xcfd6df);
const glow=(m,k)=>{m.color.copy(OFF).lerp(ON,k);m.emissiveIntensity=0.55*k};
// ---------- 1日目: 2頭が横に並び、頭の左右にパネル
const day1=group(),pods=[];
for(const [x,c] of [[-0.62,TEAL],[0.62,RED]]){const g=group(day1);g.position.set(x,0,0);const P={g};
 rbox(1.08,0.1,1.35,0.04,mat(0x6d7b8d),V(0,0.05,0),g);P.fl=glowM();rbox(0.96,0.05,1.22,0.02,P.fl,V(0,0.115,0),g);
 P.pan=[];for(const s of [-1,1]){const pv=group(g);pv.position.set(0.36*s,0.14,0.42);rbox(0.05,0.7,0.05,0.02,mat(STEEL,{metalness:.5,roughness:.35}),V(0.06*s,0.35,0),pv);rbox(0.05,0.34,0.36,0.03,mat(c,{roughness:.45}),V(0,0.72,0),pv);P.pan.push(pv)}
 P.bolt=mesh(bg,boltM(),V(0,1.38,0.1),g);P.bolt.scale.setScalar(0.5);P.d=dog(g,c,x<0?0xe0ad72:0xc9a88a,x<0?0x8a5a33:0x5d4636);pods.push(P)}
// ---------- 2日目: 柵のある部屋（右→左へ飛びこえる）
const room=group();
rbox(3.0,0.08,1.5,0.03,mat(0x6d7b8d),V(0,0.04,0),room);
const fr=glowM(),fl=glowM();rbox(1.38,0.05,1.38,0.02,fr,V(0.73,0.095,0),room);rbox(1.38,0.05,1.38,0.02,fl,V(-0.73,0.095,0),room);
const wallM=mat(0xf2f5f8,{roughness:.9});rbox(3.0,1.25,0.06,0.02,wallM,V(0,0.68,-0.74),room);
const fence=group(room);const fm=mat(0xa4673a,{roughness:.7});
for(const y of [0.2,0.36,0.52])rbox(0.07,0.1,1.38,0.02,fm,V(0,y,0),fence);for(const z of [-0.6,0,0.6])rbox(0.1,0.6,0.09,0.02,fm,V(0,0.36,z),fence);
const lampM=new THREE.MeshStandardMaterial({color:0xfff3c4,emissive:0xffe28a,emissiveIntensity:1,roughness:.4});
for(const x of [-1.05,-0.35,0.35,1.05]){mesh(new THREE.SphereGeometry(0.085,20,14),lampM,V(x,1.1,-0.64),room)}
const rb=mesh(bg,boltM(),V(1.2,1.0,-0.3),room);rb.scale.setScalar(0.42);
// ---------- 8頭ぶんのレーン
const lanes=group();rbox(3.3,0.06,4.3,0.03,mat(0x6d7b8d),V(0,0.03,0),lanes);
const lr=glowM(),ll=glowM();rbox(1.56,0.05,4.16,0.02,lr,V(0.81,0.06,0),lanes);rbox(1.56,0.05,4.16,0.02,ll,V(-0.81,0.06,0),lanes);
for(const y of [0.16,0.28])rbox(0.05,0.06,4.16,0.015,fm,V(0,y,0),lanes);
for(let i=0;i<=8;i++)rbox(3.2,0.05,0.03,0.01,mat(0xffffff),V(0,0.1,(i-4)*0.52),lanes);
const mkSet=c=>{const g=group(lanes),a=[];for(let i=0;i<8;i++){const D=dog(g,c,[0xe0ad72,0xc9a88a,0xf0d9b5,0xa97c50][i%4],[0x8a5a33,0x5d4636,0xb98552,0x5b3d22][i%4]);D.g.scale.setScalar(0.55);a.push(D)}return {g,a}};
const Y8=mkSet(RED),E8=mkSet(TEAL);
const laneZ=i=>(i-3.5)*0.52;const ESC=[2,5]; // 逃げた2頭の位置（模式）
// ---------- 研究者
const ppl=group();
const r1=person({parent:ppl,pos:V(-0.62,0,0),rotY:Math.PI/2+0.25,seated:false,shirt:0xf1f1f1,pants:0x3d405b,hair:0x4a2c17});
const r2=person({parent:ppl,pos:V(0.62,0,0),rotY:Math.PI/2-0.25,seated:false,shirt:0xf1f1f1,pants:0x264653,hair:0x2b2118,glasses:true});
const hairM=[];r1.head.traverse(o=>{if(o.material&&o.material.color.getHex()===0x4a2c17)hairM.push([o.material,new THREE.Color(0x4a2c17)])});r2.head.traverse(o=>{if(o.material&&o.material.color.getHex()===0x2b2118)hairM.push([o.material,new THREE.Color(0x2b2118)])});
const GR=new THREE.Color(0xd9d9dc);
// 説明の札（ひっくり返る）
const board=group(ppl);board.position.set(0,1.0,0.75);rbox(2.3,0.72,0.08,0.06,mat(0x111111),V(0,0,0),board);rbox(2.42,0.84,0.05,0.07,mat(0xffe14d),V(0,0,-0.0),board);
// ---------- ネズミと回し車（自分で止められる課題）
const lab=group();rbox(2.2,0.08,1.4,0.04,mat(0x8fb8d8),V(0,0.04,0),lab);rbox(2.1,0.04,1.3,0.02,mat(0xf3ead6),V(0,0.09,0),lab);
const wheel=group(lab);wheel.position.set(-0.62,0.5,0);{const wm=mat(0xff9f1c,{roughness:.4});mesh(new THREE.TorusGeometry(0.3,0.035,12,40),wm,V(0,0,0),wheel);for(let i=0;i<8;i++){const a=i*Math.PI/8;if(i<4||1)limb(V(-0.29*Math.cos(a),-0.29*Math.sin(a),0),V(0.29*Math.cos(a),0.29*Math.sin(a),0),0.012,wm,wheel)}mesh(new THREE.SphereGeometry(0.05,16,12),mat(0x6d7b8d),V(0,0,0),wheel)}
rbox(0.06,0.5,0.06,0.02,mat(0x6d7b8d),V(-0.62,0.3,-0.1),lab);
const rat=group(lab);const rH=group(rat);{const f=mat(0xf3efe8,{roughness:.8}),pk=mat(0xf2a7b3),dk=mat(0x220000,{roughness:.15});
 mesh(new THREE.SphereGeometry(1,32,24),f,V(0.08,0.18,0),rat).scale.set(0.3,0.17,0.18);
 rH.position.set(-0.2,0.26,0);mesh(new THREE.SphereGeometry(1,28,20),f,V(-0.03,0,0),rH).scale.set(0.15,0.12,0.12);const c=mesh(new THREE.ConeGeometry(0.078,0.18,24),f,V(-0.2,-0.02,0),rH);c.rotation.z=Math.PI/2;mesh(new THREE.SphereGeometry(0.028,14,10),pk,V(-0.29,-0.02,0),rH);
 for(const s of [-1,1]){mesh(new THREE.SphereGeometry(0.026,14,10),dk,V(-0.13,0.045,0.078*s),rH);mesh(new THREE.SphereGeometry(1,18,12),pk,V(0.02,0.11,0.1*s),rH).scale.set(0.018,0.072,0.063)}
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0.35,0.12,0),V(0.55,0.05,0.04),V(0.75,0.03,0.12),V(0.92,0.04,0.06)]),30,0.02,8),pk,null,rat)}
const paws=group(lab);for(const s of [-1,1])limb(V(0.0,0.3,0.07*s),V(-0.24,0.42,0.06*s),0.028,mat(0xf3efe8),paws);
const orbM=new THREE.MeshStandardMaterial({color:0xfff0a8,emissive:0xffc300,emissiveIntensity:1.1,transparent:true,opacity:.95});const orb=mesh(new THREE.SphereGeometry(0.13,28,20),orbM,V(0,0,0),lab);orb.castShadow=false;
const ol=new THREE.PointLight(0xffc94d,0,3);scene.add(ol);
// ---------- 人と柵（締め）
const fin=group();rbox(0.1,0.1,3.0,0.02,fm,V(0,0.35,0),fin);rbox(0.1,0.1,3.0,0.02,fm,V(0,0.65,0),fin);for(const z of [-1.3,-0.45,0.45,1.3])rbox(0.13,0.85,0.13,0.03,fm,V(0,0.42,z),fin);
const pathM=glowM();const pathO=mesh(new THREE.CircleGeometry(1.5,48),pathM,V(-1.7,0.012,0),fin);pathO.rotation.x=-Math.PI/2;
const me=person({parent:fin,pos:V(1.0,0,0),seated:false,shirt:0x5b7db1,pants:0x3d405b,hair:0x2b2118});
const H=person({pos:V(-1.3,0,0.1),rotY:Math.PI,seated:false,shirt:0xe9a23b,pants:0x264653,hair:0x4a2c17});
const leash=mesh(new THREE.CylinderGeometry(0.014,0.014,1,8),mat(0x3d405b));
function setLeash(a,b){const d=b.clone().sub(a),L=d.length();leash.position.copy(a).add(b).multiplyScalar(.5);leash.scale.set(1,L,1);leash.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
const A=dog(scene,RED,0xc9a88a,0x5d4636),B=dog(scene,TEAL);
// ---------- camera
const cam=(x,y,z,az,el,d0,d1,bg,fov=34,daz=-4)=>{const c=V(x,y,z),at=(a,d)=>{a*=Math.PI/180;const e=el*Math.PI/180;return V(x+d*Math.sin(a)*Math.cos(e),y+d*Math.sin(e),z+d*Math.cos(a)*Math.cos(e))};return [at(az,d0),c,at(az+daz,d1),c,bg,fov]};
const SHOTS={
 hook:cam(0.5,0.35,0,14,14,8.0,7.2,'dark'),
 hook2:cam(0.05,0.3,0,4,20,10.2,9.6,'dark'),
 title:cam(0.1,0.3,0,22,24,10.4,9.9,'cream'),
 press:cam(0,0.5,0,0,16,8.5,8.1,'mint',34,0),
 yoked:cam(0,0.5,0,4,16,8.5,8.2,'rose',34,-6),
 box:cam(0,0.3,0,8,20,10.2,9.7,'sky'),
 predict:cam(0,0.35,0,2,18,10.2,9.8,'lav'),
 result:cam(0,0,0.15,0,38,13.0,12.5,'rose',34,0),
 control:cam(0,0,0.15,0,38,13.0,12.5,'mint',34,0),
 interp:cam(0,1.2,0,0,5,9.2,8.7,'gray',34,0),
 twist:cam(0,1.2,0,0,5,9.2,8.7,'dark',34,0),
 default:cam(0.25,0.3,0,14,18,9.0,7.9,'dark'),
 learn:cam(0.05,0.5,0,12,16,7.6,7.1,'cream'),
 rescue:cam(-0.4,0.75,0,6,15,12.4,11.9,'sky'),
 end:cam(-0.1,1.1,0,14,8,11.2,10.4,'dark'),
 cite:cam(0,0.3,0,10,20,10.2,9.7,'cream'),
};
function update(id,u,t,s){
 const L={};
 const tag=(k,txt,cls,w,at,bub=false,sc=1)=>{L[k]=[txt,cls,w,eout((u-at)/0.25),0,sc*back((u-at)/0.35),bub]};
 const inRoom=['hook','hook2','title','box','predict','default','rescue','cite','outro'].includes(id);
 day1.visible=id==='press'||id==='yoked';room.visible=inRoom;lanes.visible=id==='result'||id==='control';Y8.g.visible=id==='result';E8.g.visible=id==='control';
 ppl.visible=id==='interp'||id==='twist';lab.visible=id==='learn';fin.visible=id==='end';H.g.visible=leash.visible=id==='rescue';
 A.g.visible=B.g.visible=false;fence.scale.y=1;fence.visible=true;fence.position.y=0;lampM.emissiveIntensity=1;lampM.color.set(0xfff3c4);glow(fr,0);glow(fl,0);rb.visible=false;ol.intensity=0;
 const pulse=0.8+0.2*Math.sin(t*9);const lamp=k=>{lampM.emissiveIntensity=k;lampM.color.set(0x555a66).lerp(new THREE.Color(0xfff3c4),k)};
 const shock=(k=1)=>{glow(fr,pulse*k);rb.visible=k>0.02;rb.scale.setScalar(Math.max(0.001,0.42*k*(0.95+0.05*Math.sin(t*9))));rb.rotation.y=0.3*Math.sin(t*2)};
 const Y=0.12;
 if(id==='hook'){lamp(0);shock();stand(A,0.85,Y,0.1,0,t);lie(A,1,t);}
 if(id==='hook2'){lamp(0);shock();stand(A,0.85,Y,0.1,0,t);lie(A,1,t);
  const k=clamp((u-0.8)/0.9);if(k>0&&k<1){};tag('a','ここなら 電気は来ない','teal',V(-0.72,0.62,0.3),1.7);tag('b','？','',wpos(A.head).add(V(0.05,0.3,0)),3.0,true)}
 if(id==='title'||id==='cite'||id==='outro'){stand(A,0.95,Y,0.25,0.25,t);stand(B,-0.55,Y,-0.05,0.25,t,2)}
 if(id==='press'||id==='yoked'){
  // 1回の周期: 光る → 左の犬が頭でパネルを押す → 両方同時に消える
  let on,pr;if(id==='press'){on=u<2.3?0:u<5.3?eout((u-2.3)/0.2):1-eout((u-5.3)/0.15);pr=eio((u-4.6)/0.6)*(1-eio((u-5.9)/0.5))}
  else{const c=u<2.9?-1:(u-2.9)%1.5;on=c<0?1-eout((u-2.7)/0.15):(c<0.85?eout(c/0.12):1-eout((c-0.85)/0.1));pr=c<0?eio((u-2.1)/0.5)*(1-eio((u-2.75)/0.2)):eio((c-0.4)/0.4)*(1-eio((c-1.0)/0.3))}
  on=clamp(on);
  pods.forEach((P,i)=>{glow(P.fl,on*pulse);P.bolt.visible=on>0.02;P.bolt.scale.setScalar(Math.max(0.001,0.5*on));P.bolt.rotation.y=0.3*Math.sin(t*2);
   stand(P.d,0,0.14,0.02,Math.PI/2,t,i*2);
   const q=i===0?pr:(id==='yoked'&&u<2.9?Math.max(0,Math.sin((u-1.0)*7))*(u>1.0?1:0):0);const sd=i===0?1:(Math.sin((u-1.0)*3.5)>0?1:-1);
   P.d.head.rotation.set(0,i===0?0:P.d.head.rotation.y,0);P.d.head.position.z=0.17*q*sd*-1;P.d.head.rotation.x=-0.45*q*sd*-1;
   P.pan.forEach((pv,j)=>{const hit=(j===0?1:-1)*sd;pv.rotation.z=(j===0?1:-1)*(hit>0?0:0)+( (sd>0?j===1:j===0)?-0.16*q*(j===1?1:-1):0)})});
  if(id==='press'){tag('a','押すと 止まる','teal',V(-0.62,-0.02,0.95),5.3)}
  else{tag('a','自分で止められる','teal',V(-0.62,0.02,0.95),0.15,false,0.85);tag('b','止められない','red',V(0.62,0.02,0.95),1.1,false,0.85);tag('c','回数と長さは 同じ','y',V(0,1.42,0.1),3.5,false,0.9)}}
 if(id==='box'){stand(A,0.95,Y,0.3,0,t);stand(B,0.8,Y,-0.3,0,t,2);
  tag('a','柵','y',V(0,0.8,0.5),3.3);
  const k=eio((u-3.5)/0.9);if(k>0)tag('b','電気なし','teal',V(-0.72,0.35,0.5),4.5);if(u>3.5)shock(0.0);
  if(u>4.4){glow(fr,pulse*eout((u-4.4)/0.2));rb.visible=true;rb.scale.setScalar(0.42*eout((u-4.4)/0.2))}}
 if(id==='predict'){lamp(1-eout((u-0.3)/0.15));if(u>1.15)shock(0.55+0.45*Math.sin(t*9)>0?eout((u-1.15)/0.2):0);stand(A,0.95,Y,0.3,0,t);stand(B,0.8,Y,-0.3,0,t,2);
  if(u<4)tag('a','明かりが消える ＝ 合図','',V(-0.3,0.8,-0.6),0.35);
  if(u>2.4){tag('b','こう動くはず','y',V(-0.72,0.1,0.85),4.3)}
  const k=(u-4.2)/0.75;if(k>0)jump(B,0.8,-0.8,Y,-0.3,k,t);const k2=(u-4.45)/0.75;if(k2>0)jump(A,0.95,-0.65,Y,0.3,k2,t)}
 if(id==='result'||id==='control'){const yk=id==='result',S=yk?Y8:E8,T0=yk?1.9:1.0;
  glow(ll,0);glow(lr,pulse*eout((u-0.3)/0.2));
  S.a.forEach((D,i)=>{const z=laneZ(i),esc=!yk||ESC.includes(i);const k=(u-T0-0.1*i)/0.6;
   if(esc&&k>0)jump(D,0.85,-0.75,0.085,z,k,t,0.4);else{stand(D,0.85,0.085,z,0,t,i);if(!esc)lie(D,eio((u-1.2-0.08*i)/0.7),t,i)}});
  if(yk){tag('a','逃げなかった 6頭','red',V(0.82,0.1,-2.5),3.5);tag('b','逃げた 2頭','teal',V(-0.82,0.1,-2.5),3.5)}
  else tag('a','逃げなかった 0頭','teal',V(0.82,0.1,-2.5),s.hlAt)}
 if(id==='interp'||id==='twist'){const old=id==='twist'?eio((u-0.8)/0.8):0;hairM.forEach(([m,c])=>m.color.copy(c).lerp(GR,old));
  r1.pose(0,0.15,0.3);r1.pose(1,0.15,0.3);r2.pose(0,0.15,0.3);r2.pose(1,0.15,0.3);
  r1.head.rotation.y=-0.25+0.05*Math.sin(t*2);r2.head.rotation.y=0.25+0.05*Math.sin(t*2.3);
  const f=id==='twist'?eio((u-4.3)/0.7):0;board.rotation.x=Math.PI*f;const c=Math.cos(Math.PI*f);
  const fs=Math.abs(c);if(c>0)L.t=['何をしても無駄だ\nと 学んだ','none',V(0,1.0,0.85),id==='interp'?eout((u-0.1)/0.25):1,0,(id==='interp'?back((u-0.1)/0.35):1)*fs*1.7,false];else L.r=['？','none',V(0,1.0,0.85),1,0,fs*2.2,false];
  if(id==='twist')tag('y','2016年','y',V(0,1.47,0.85),1.1,false,1.1)}
 if(id==='default'){lamp(0);shock(0.55);stand(A,0.85,Y,0.1,0,t);lie(A,eio((u-2.6)/1.3),t);
  }
 if(id==='learn'){const sp=eio((u-0.6)/0.5);wheel.rotation.z=-t*2.4*sp;rat.position.set(0.15,0.11,0);paws.position.set(0,0,0);paws.rotation.z=0.06*Math.sin(t*10);rH.rotation.z=0.05*Math.sin(t*10);
  const k=back((u-2.8)/0.5);orb.visible=u>2.8;orb.position.set(0.42,0.98,0);orb.scale.setScalar(Math.max(0.001,k*(1+0.06*Math.sin(t*5))));ol.position.set(0.42,0.95,0.3);ol.intensity=2.2*clamp(k);
  tag('a','回すと 電気が止まる','',V(-0.5,1.02,0),0.7)}
 if(id==='rescue'){ // 柵を低くして、ひもで引いて渡らせる → 次は自分で飛びこえる
  const T1=2.9,T2=4.6,low=eio((u-2.2)/0.5)*(1-eio((u-4.4)/0.3));fence.scale.y=1-0.9*low;
  H.pose(1,1.0-0.15*Math.sin(u*3),0.35);H.pose(0,0.7,0.5);H.head.rotation.z=0.2;H.g.position.set(-1.75,0,0.1);
  const k=eio((u-T1)/1.5);stand(A,lerp(0.85,-0.7,k),Y,0.15,0,t);if(k<=0)lie(A,1-eio((u-2.3)/0.6),t);else if(k<1)walk(A,t);
  if(u>T2){A.g.visible=true;const j=(u-5.4)/0.75;if(j<=0){const r=eio((u-T2)/0.45);stand(A,lerp(-0.7,0.85,r),Y+0.5*Math.sin(Math.PI*r),0.15,Math.PI*(1-r),t);if(r<1)walk(A,t)}else jump(A,0.85,-0.7,Y,0.15,j,t);if(u>5.2)shock(eout((u-5.2)/0.2)*(j<0.6?1:0))}
  leash.visible=u>2.1&&u<T2;room.updateMatrixWorld();A.g.updateMatrixWorld(true);H.g.updateMatrixWorld(true);setLeash(wpos(H.arms[1].hand),A.body.localToWorld(V(-0.3,0.55,0)));
  if(u<4.7)tag('a','柵を低く／ひもで引く','',V(0.1,1.78,0),3.1);tag('b','自分で 逃げた','teal',V(0.3,1.6,0),5.8,false,1.1)}
 if(id==='end'){const k=eio((u-2.0)/1.0);glow(pathM,0.25+0.75*k);me.head.rotation.z=0.4-0.45*k;me.pose(0,0.1,0.15);me.pose(1,0.1,0.15);
  }
 return L;
}
return {SHOTS,update};
}
