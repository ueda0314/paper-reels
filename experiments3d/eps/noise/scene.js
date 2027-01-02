// Hiroto (1974) 止められる音・止められない音（人の実験）と、2016年の見直し
// 音は耳もとの輪で表す。輪が出ている = うるさい音が鳴っている
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const TEAL=0x2a9d8f,RED=0xe63946;
const group=p=>{const g=new THREE.Group();(p||scene).add(g);return g};
// ---------- 机・ヘッドホン・装置つきの参加者（カメラを向いて座る）
const arcM=new THREE.MeshStandardMaterial({color:0xff8c1a,emissive:0xff6a00,emissiveIntensity:.8,transparent:true,opacity:1,roughness:.4});
function seat(color,shirt,hair){
 const g=group(),S={g};S.p=person({parent:g,rotY:Math.PI/2,shirt,pants:0x3d405b,hair});
 const hm=mat(0x2b2d42,{roughness:.4}),h=S.p.head;
 const band=mesh(new THREE.TorusGeometry(0.4,0.03,12,40,Math.PI),hm,V(0.02,0.02,0),h);band.rotation.y=Math.PI/2;
 S.arcs=[];
 for(const s of [-1,1]){const c=mesh(new THREE.CylinderGeometry(0.13,0.13,0.1,28),mat(color,{roughness:.4}),V(0.02,0,0.385*s),h);c.rotation.x=Math.PI/2;
  for(let i=0;i<3;i++){const a=mesh(new THREE.TorusGeometry(0.13+0.1*i,0.02,8,28,1.5),arcM.clone(),V(0.0,0,(0.44+0.02*i)*s),h);a.castShadow=false;a.rotation.set(0,Math.PI/2,0);a.rotateZ(s>0?Math.PI-0.75:-0.75);S.arcs.push([a,i])}}
 rbox(1.3,0.07,0.62,0.03,mat(0xb07d4f,{roughness:.7}),V(0,0.8,0.72),g);
 for(const x of [-0.55,0.55])rbox(0.08,0.78,0.5,0.03,mat(0x8a5f3a),V(x,0.39,0.72),g);
 // ボタンの箱
 S.btn=group(g);rbox(0.42,0.1,0.34,0.03,mat(0x3d405b),V(0.33,0.885,0.8),S.btn);S.cap=mesh(new THREE.CylinderGeometry(0.1,0.11,0.08,28),mat(color,{roughness:.35}),V(0.33,0.97,0.8),S.btn);
 // つまみの箱（横に動かす）とランプ
 S.knob=group(g);rbox(1.02,0.1,0.34,0.03,mat(0x3d405b),V(0,0.885,0.8),S.knob);rbox(0.72,0.02,0.05,0.01,mat(0x11131f),V(0,0.94,0.8),S.knob);
 S.kM=new THREE.MeshStandardMaterial({color,roughness:.35,emissive:0xffc300,emissiveIntensity:0});S.k=mesh(new THREE.SphereGeometry(0.085,28,20),S.kM,V(0.32,1.0,0.8),S.knob);
 S.lM=new THREE.MeshStandardMaterial({color:0x5a1a1f,emissive:0xff1a1a,emissiveIntensity:0,roughness:.3});mesh(new THREE.SphereGeometry(0.06,24,16),S.lM,V(0,0.98,0.66),S.knob);
 return S;
}
const A=seat(RED,0x5b7db1,0x2b2118),B=seat(TEAL,0xe9a23b,0x4a2c17);
// on: 音が鳴っているか 0..1 / press: ボタン 0..1 / slide: つまみ 0..1 / sag: うつむき 0..1
function pose(S,x,t,{on=0,press=null,slide=0,lamp=0,sag=0,ph=0,reach=1}={}){
 S.g.visible=true;S.g.position.x=x;S.btn.visible=press!=null;S.knob.visible=press==null;
 S.arcs.forEach(([a,i])=>{const w=on*clamp(0.55+0.6*Math.sin(t*13-i*1.5),0,1);a.visible=w>0.03;a.material.opacity=w;a.scale.setScalar(1+0.05*Math.sin(t*13-i*1.5))});
 const P=S.p;P.head.rotation.set(0.025*Math.sin(t*1.1+ph)+0.012*on*Math.sin(t*40),0.05*Math.sin(t*0.9+ph),0.06+0.3*sag);
 const pr=press||0;
 if(press!=null){P.pose(0,0.62,1.0-0.16*pr+0.06);S.cap.position.y=0.97-0.035*pr;P.pose(1,0.3,1.2)}
 else{const kx=lerp(0.32,-0.3,slide);S.k.position.x=kx;const r=reach;P.pose(0,lerp(0.1,0.6,r),lerp(1.1,0.98,r),0);P.arms[0].a.rotation.x=r*Math.asin(clamp((0.33-kx)/0.95,-1,1))*1.0;P.pose(1,0.1,1.1)}
 S.lM.emissiveIntensity=1.6*lamp;S.lM.color.set(lamp>0.5?0xff4d4d:0x5a1a1f);S.kM.emissiveIntensity=0;
}
// ---------- 割合の棒（高さ1.6 = 100%）
const bar=group();rbox(0.62,1.64,0.06,0.03,new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.55,roughness:.8}),V(0,1.66,-0.2),bar);
const bM=mat(RED,{roughness:.45}),bIn=mesh(new THREE.BoxGeometry(0.5,1,0.3),bM,V(0,0,0),bar);rbox(0.8,0.06,0.5,0.02,mat(0x3d405b),V(0,0.82,0),bar);
const half=rbox(0.78,0.025,0.05,0.01,mat(0x111111),V(0,1.65,0.2),bar);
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
const cam=(x,y,z,az,el,d0,d1,bg,fov=34,daz=-4)=>{const c=V(x,y,z),at=(a,d)=>{a*=Math.PI/180;const e=el*Math.PI/180;return V(x+d*Math.sin(a)*Math.cos(e),y+d*Math.sin(e),z+d*Math.cos(a)*Math.cos(e))};return [at(az,d0),c,at(az+daz,d1),c,bg,fov]};

const SHOTS={
 hook:cam(0,1.38,0.2,12,10,6.9,6.1,'dark'),
 hook2:cam(0,1.45,0.3,-8,18,7.2,6.8,'dark'),
 title:cam(0,1.3,0.2,8,14,9.4,8.9,'cream'),
 press:cam(0,1.3,0.2,0,18,9.3,8.9,'mint',34,0),
 yoked:cam(0,1.3,0.2,0,18,9.0,8.8,'rose',34,0),
 box:cam(0,1.3,0.2,4,24,9.3,8.9,'sky'),
 predict:cam(0,1.3,0.2,-2,20,9.3,8.9,'lav'),
 result:cam(0.1,1.3,0.2,4,14,8.7,8.3,'rose'),
 control:cam(0.1,1.3,0.2,4,14,8.7,8.3,'mint'),
 interp:cam(0,1.43,0.2,0,10,6.9,6.5,'gray',34,0),
 twist:cam(0,1.2,0,0,5,9.2,8.7,'dark',34,0),
 default:cam(0,1.45,0.3,14,12,7.4,6.9,'dark'),
 learn:cam(0.05,0.5,0,12,16,7.6,7.1,'cream'),
 end:cam(0,1.45,0.3,-10,16,7.4,6.8,'dark'),
 cite:cam(0,1.3,0.2,8,14,9.4,8.9,'cream'),
};
function update(id,u,t,s){
 const L={};const tag=(k,txt,cls,w,at,bub=false,sc=1)=>{L[k]=[txt,cls,w,eout((u-at)/0.25),0,sc*back((u-at)/0.35),bub]};
 const on=(a,b)=>clamp((u-a)/0.05)*(1-clamp((u-b)/0.05));
 A.g.visible=B.g.visible=false;bar.visible=half.visible=false;ppl.visible=id==='twist';lab.visible=id==='learn';ol.intensity=0;
 const LX=-0.74,RX=0.74;
 if(id==='hook'){pose(A,0,t,{on:on(0.0,9),sag:0.35,reach:0})}
 if(id==='hook2'){pose(A,0,t,{on:on(0,9),sag:0.35,reach:0});A.kM.emissiveIntensity=0.5+0.4*Math.sin(t*6);
  tag('a','つまみ','y',V(0.42,1.25,0.9),0.3);tag('b','？','',V(0.85,1.62,0.2),2.8,true)}
 if(id==='title'||id==='cite'||id==='outro'){pose(B,LX,t,{reach:0});pose(A,RX,t,{ph:2,reach:0})}
 if(id==='press'){const o=on(2.2,5.2),pr=eio((u-4.8)/0.35)*(1-eio((u-5.7)/0.4));pose(B,LX,t,{on:o,press:pr});pose(A,RX,t,{on:o,press:0,ph:2});
  tag('a','押すと 止まる','teal',V(LX,1.16,0.5),5.2)}
 if(id==='yoked'){const o=on(0.3,3.2);pose(B,LX,t,{on:0,press:0});pose(A,RX,t,{on:o,press:u>1.1?Math.abs(Math.sin((u-1.1)*6)):0,ph:2});
  tag('a','止められる','teal',V(LX,1.16,0.5),0.1);tag('b','止められない','red',V(RX,1.16,0.5),1.3)}
 if(id==='box'){const k=eio((u-3.5)/0.7)*(1-eio((u-4.9)/0.7));pose(B,LX,t,{slide:k});pose(A,RX,t,{slide:0,ph:2,reach:0});
  tag('a','つまみを横へ','y',V(LX,1.16,0.5),3.5)}
 if(id==='predict'){const lp=eout((u-0.3)/0.1),k1=eio((u-4.5)/0.4),k2=eio((u-4.65)/0.4);pose(B,LX,t,{on:on(1.4,4.8),slide:k1,lamp:lp});pose(A,RX,t,{on:on(1.4,4.95),slide:k2,lamp:lp,ph:2});
  if(u<3.5)tag('a','赤いランプ ＝ 合図','red',V(0,1.16,0.5),0.35);else tag('b','こう動くはず','y',V(0,1.16,0.5),4.5)}
 if(id==='result'){pose(A,-0.62,t,{on:on(0.0,9),lamp:1,sag:0.35*eio((u-1)/1),reach:0});bar.visible=u>3.3;bar.position.set(0.88,0,0.2);const k=eio((u-3.5)/0.8),h=Math.max(0.01,0.84*k);bM.color.set(RED);bIn.scale.y=h;bIn.position.y=0.85+h/2;half.visible=u>3.3;
  tag('a','止めなかった回','',V(0.88,0.62,0.6),3.4);tag('b','半分以上','red',V(0.88,2.0,0.3),3.9,false,1.15)}
 if(id==='control'){const c=u<0.5?0:eio((u-0.9)/0.4);pose(B,-0.62,t,{on:on(0.3,1.25),lamp:u<1.3?1:0,slide:c});bar.visible=true;bar.position.set(0.88,0,0.2);half.visible=true;const k=eio((u-2.4)/0.6),h=Math.max(0.01,0.208*k);bM.color.set(TEAL);bIn.scale.y=h;bIn.position.y=0.85+h/2;
  tag('a','止めなかった回','',V(0.88,0.62,0.6),0.1);tag('b','約13%','teal',V(0.88,1.36,0.3),2.5,false,1.15)}
 if(id==='interp'){pose(A,0,t,{sag:0.45,reach:0});A.g.position.y=0}
 if(id==='twist'){r1.pose(0,0.15,0.3);r1.pose(1,0.15,0.3);r2.pose(0,0.15,0.3);r2.pose(1,0.15,0.3);hairM.forEach(([m])=>m.color.copy(GR));
  r1.head.rotation.y=-0.25+0.05*Math.sin(t*2);r2.head.rotation.y=0.25+0.05*Math.sin(t*2.3);
  const f=eio((u-4.6)/0.7);board.rotation.x=Math.PI*f;const c=Math.cos(Math.PI*f),fs=Math.abs(c);
  if(c>0)L.t=['何をしても無駄だ\nと 学んだ','none',V(0,1.0,0.85),1,0,fs*1.7,false];else L.r=['？','none',V(0,1.0,0.85),1,0,fs*2.2,false]}
 if(id==='default'){const k=eio((u-2.6)/1.4);pose(A,0,t,{on:on(1.3,9),sag:0.1+0.75*k,reach:1-k})}
 if(id==='learn'){wheel.rotation.z=-t*2.4*eio((u-0.6)/0.5);rat.position.set(0.15,0.11,0);paws.rotation.z=0.06*Math.sin(t*10);rH.rotation.z=0.05*Math.sin(t*10);
  const k=back((u-2.8)/0.5);orb.visible=u>2.8;orb.position.set(0.42,0.98,0);orb.scale.setScalar(Math.max(0.001,k*(1+0.06*Math.sin(t*5))));ol.position.set(0.42,0.95,0.3);ol.intensity=2.2*clamp(k);
  tag('a','回すと 電気が止まる','',V(-0.5,1.02,0),0.7)}
 if(id==='end'){const k=eio((u-2.0)/1.0);pose(A,0,t,{sag:0.6*(1-k),reach:k});A.kM.emissiveIntensity=k*(0.9+0.25*Math.sin(t*5));ol.position.copy(wpos(A.k)).add(V(0,0.15,0.2));ol.intensity=2*k}
 return L;
}
return {SHOTS,update};
}
