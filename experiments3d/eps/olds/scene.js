// Olds & Milner (1954) brain stimulation reward ("pleasure centre" rat)
export default function(K){
const {THREE,scene,camera,V,mat,mesh,rbox,limb,clamp,eio,eout,back,lerp,wpos,person}=K;
const FUR=0xf3efe8,PINK=0xf2a7b3,STEEL=0xb8bec6;
// ---------- rat (faces -x locally)
function rat(parent){
 const g=new THREE.Group();parent.add(g);
 const fur=mat(FUR,{roughness:.8}),pink=mat(PINK,{roughness:.5}),dark=mat(0x220000,{roughness:.2});
 const R={g,fur};
 const body=new THREE.Group();g.add(body);R.body=body;
 const b1=mesh(new THREE.SphereGeometry(1,40,28),fur,V(0,0.13,0),body);b1.scale.set(0.2,0.115,0.125);
 const b2=mesh(new THREE.SphereGeometry(1,40,28),fur,V(0.1,0.125,0),body);b2.scale.set(0.15,0.12,0.135);
 R.belly=[b1,b2];
 const head=new THREE.Group();head.position.set(-0.19,0.17,0);body.add(head);R.head=head;
 const h=mesh(new THREE.SphereGeometry(1,32,24),fur,V(-0.03,0,0),head);h.scale.set(0.1,0.08,0.08);
 const sn=mesh(new THREE.ConeGeometry(0.052,0.12,24),fur,V(-0.15,-0.012,0),head);sn.rotation.z=Math.PI/2;
 mesh(new THREE.SphereGeometry(0.02,16,12),pink,V(-0.21,-0.012,0),head);
 for(const z of [-0.05,0.05]){mesh(new THREE.SphereGeometry(0.017,16,12),dark,V(-0.1,0.03,z),head);
  const e=mesh(new THREE.SphereGeometry(1,20,14),pink,V(0.01,0.075,z*1.3),head);e.scale.set(0.012,0.048,0.042)}
 // electrode cap on skull
 R.cap=mesh(new THREE.CylinderGeometry(0.03,0.035,0.05,20),mat(0x9aa0a8,{metalness:.6,roughness:.3}),V(0,0.095,0),head);
 R.tip=new THREE.Object3D();R.tip.position.set(0,0.13,0);head.add(R.tip);
 // legs
 R.front=[];for(const z of [-0.06,0.06]){const l=new THREE.Group();l.position.set(-0.13,0.09,z);body.add(l);limb(V(0,0,0),V(-0.01,-0.08,0),0.02,fur,l);mesh(new THREE.SphereGeometry(0.022,12,10),pink,V(-0.02,-0.09,0),l);R.front.push(l)}
 for(const z of [-0.08,0.08]){const f=mesh(new THREE.SphereGeometry(1,16,12),pink,V(0.12,0.012,z),body);f.scale.set(0.05,0.012,0.025)}
 const tc=new THREE.CatmullRomCurve3([V(0.23,0.1,0),V(0.36,0.04,0.03),V(0.5,0.02,0.12),V(0.62,0.02,0.1)]);
 mesh(new THREE.TubeGeometry(tc,30,0.014,8),pink,null,body);
 return R;
}
// ---------- Skinner box
const box=new THREE.Group();scene.add(box);
const glass=new THREE.MeshStandardMaterial({color:0xcfe8ff,transparent:true,opacity:0.16,roughness:.1,depthWrite:false});
const frameM=mat(0x4a4e69,{roughness:.4});
rbox(1.3,0.04,1.0,0.02,mat(0xe9e2d0),V(0,0.02,0),box);
for(let i=-5;i<=5;i++)rbox(0.012,0.012,0.96,0.005,mat(STEEL,{metalness:.6,roughness:.3}),V(i*0.11,0.05,0),box);
const wl=rbox(0.04,0.75,1.0,0.02,mat(0x8d99ae),V(-0.65,0.4,0),box); // lever wall
const wb=mesh(new THREE.BoxGeometry(1.3,0.75,0.02),glass,V(0,0.4,-0.5),box);wb.castShadow=false;
const wr=mesh(new THREE.BoxGeometry(0.02,0.75,1.0),glass,V(0.65,0.4,0),box);wr.castShadow=false;
for(const [x,z] of [[0.65,-0.5],[0.65,0.5],[-0.65,0.5],[-0.65,-0.5]])rbox(0.04,0.78,0.04,0.015,frameM,V(x,0.4,z),box);
rbox(1.34,0.04,0.04,0.015,frameM,V(0,0.78,-0.5),box);rbox(0.04,0.04,1.04,0.015,frameM,V(0.65,0.78,0),box);rbox(1.34,0.04,0.04,0.015,frameM,V(0,0.78,0.5),box);
// stimulation lever
function lever(z,col){const g=new THREE.Group();g.position.set(-0.62,0.2,z);box.add(g);
 rbox(0.03,0.12,0.16,0.01,mat(0x555b66,{metalness:.5,roughness:.4}),V(0,0,0),g);
 const pv=new THREE.Group();g.add(pv);rbox(0.13,0.025,0.09,0.01,mat(col,{metalness:.3,roughness:.35}),V(0.07,0,0),pv);return pv}
const lev=lever(0,0xe63946);
const lampM=new THREE.MeshStandardMaterial({color:0x664422,emissive:0xffcc33,emissiveIntensity:0});
rbox(0.02,0.1,0.1,0.01,mat(0x555b66),V(-0.625,0.42,0),box);mesh(new THREE.SphereGeometry(0.03,16,12),lampM,V(-0.605,0.42,0),box);
// food lever + cup (food scene)
const foodSet=new THREE.Group();box.add(foodSet);
const levF=(()=>{const g=new THREE.Group();g.position.set(-0.62,0.2,-0.3);foodSet.add(g);rbox(0.03,0.12,0.16,0.01,mat(0x555b66,{metalness:.5}),V(0,0,0),g);const pv=new THREE.Group();g.add(pv);rbox(0.13,0.025,0.09,0.01,mat(0x2a9d8f),V(0.07,0,0),pv);return pv})();
mesh(new THREE.CylinderGeometry(0.07,0.06,0.05,24),mat(0xdddddd,{metalness:.4,roughness:.3}),V(-0.53,0.065,-0.3),foodSet);
const pellets=[];for(let i=0;i<7;i++){const p=mesh(new THREE.SphereGeometry(0.018,10,8),mat(0xa0703a),V(-0.53+0.03*Math.cos(i*2.1),0.095,-0.3+0.03*Math.sin(i*2.1)),foodSet);pellets.push(p)}
// water bottle on back wall + nest (predict)
const extras=new THREE.Group();box.add(extras);
mesh(new THREE.CylinderGeometry(0.06,0.06,0.3,24),new THREE.MeshStandardMaterial({color:0x9fd3ff,transparent:true,opacity:.7,roughness:.1}),V(0.25,0.55,-0.42),extras);
limb(V(0.25,0.4,-0.42),V(0.25,0.3,-0.36),0.01,mat(STEEL,{metalness:.7}),extras);
const nest=new THREE.Group();nest.position.set(0.4,0.05,0.25);extras.add(nest);
for(let i=0;i<40;i++){const s=rbox(0.08,0.01,0.025,0.004,mat(0xe8c98f),V(Math.cos(i*2.4)*0.12*Math.sqrt(i/40),0.01+(i%4)*0.008,Math.sin(i*2.4)*0.12*Math.sqrt(i/40)),nest);s.rotation.y=i*1.3}
// wire from ceiling swivel
const wireM=mat(0x222222);
const wire=mesh(new THREE.CylinderGeometry(0.008,0.008,1,8),wireM,V(0,0,0));
const swivel=mesh(new THREE.CylinderGeometry(0.04,0.04,0.06,16),frameM,V(0,1.2,0));
// open field (accident)
const field=new THREE.Group();scene.add(field);
rbox(2.0,0.06,2.0,0.03,mat(0xd8c3a0,{roughness:.8}),V(0,0.03,0),field);
for(const [x,z,w,d] of [[0,-1,2.0,0.05],[0,1,2.0,0.05],[-1,0,0.05,2.0],[1,0,0.05,2.0]])rbox(w,0.3,d,0.02,mat(0x6d7b8d),V(x,0.18,z),field);
const spotM=new THREE.MeshStandardMaterial({color:0xffe14d,emissive:0xffc400,emissiveIntensity:0,transparent:true,opacity:.75});
const spot=mesh(new THREE.CylinderGeometry(0.3,0.3,0.012,40),spotM,V(-0.35,0.065,-0.6),field);spot.castShadow=false;
// rat
const ratHolder=new THREE.Group();scene.add(ratHolder);
const Rt=rat(ratHolder);
// spark at electrode
const sparkM=new THREE.MeshStandardMaterial({color:0xffe14d,emissive:0xffd000,emissiveIntensity:2.5});
const spark=new THREE.Group();scene.add(spark);
for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const b=rbox(0.01,0.08,0.01,0.004,sparkM,V(Math.cos(a)*0.08,Math.sin(a)*0.08,0),spark);b.rotation.z=a+Math.PI/2;b.castShadow=false}
const zap=new THREE.PointLight(0xffd000,0,1.2);scene.add(zap);
// ---------- brain (interp / counter)
const brain=new THREE.Group();brain.position.set(0,1.0,0);scene.add(brain);
const bM=new THREE.MeshStandardMaterial({color:0xf4a6b6,transparent:true,opacity:.42,roughness:.5,depthWrite:false});
for(const z of [-0.2,0.2]){const h=mesh(new THREE.SphereGeometry(1,48,32),bM,V(0,0.05,z),brain);h.scale.set(0.62,0.42,0.22);h.castShadow=false}
const cb=mesh(new THREE.SphereGeometry(1,32,24),bM,V(0.42,-0.27,0),brain);cb.scale.set(0.2,0.14,0.3);cb.castShadow=false;
const stemC=new THREE.CatmullRomCurve3([V(0.12,-0.1,0),V(0.25,-0.35,0),V(0.3,-0.6,0)]);
mesh(new THREE.TubeGeometry(stemC,20,0.08,16),bM,null,brain).castShadow=false;
const glowM=new THREE.MeshStandardMaterial({color:0xffe14d,emissive:0xffb000,emissiveIntensity:1.5});
const core=mesh(new THREE.SphereGeometry(0.07,24,16),glowM,V(0.05,-0.1,0),brain);
const pathC=new THREE.CatmullRomCurve3([V(0.25,-0.3,0),V(0.12,-0.12,0),V(-0.15,-0.05,0),V(-0.45,0.05,0)]);
const pathM=new THREE.MeshStandardMaterial({color:0xffe14d,emissive:0xff9f1c,emissiveIntensity:1.2,transparent:true,opacity:1});
const path=mesh(new THREE.TubeGeometry(pathC,40,0.025,10),pathM,null,brain);
const bLight=new THREE.PointLight(0xffc040,0,3);bLight.position.set(0.05,-0.1,0.3);brain.add(bLight);
// ---------- person + phone (end)
const pp=new THREE.Group();scene.add(pp);
const chairM=mat(0x8d99ae);
rbox(0.6,0.08,0.6,0.04,chairM,V(0.05,0.66,0),pp);rbox(0.08,0.75,0.6,0.04,chairM,V(0.38,1.05,0),pp);
const P=person({parent:pp,pos:V(0,0,0),shirt:0x264653,pants:0x3d405b,hair:0x2b2118});
const hold=(tap=0)=>{P.pose(0,0.55,1.85+0.08*tap);P.pose(1,0.55,1.85);P.arms[0].a.rotation.y=-0.4;P.arms[1].a.rotation.y=0.4};hold();
const phone=new THREE.Group();pp.add(phone);
rbox(0.02,0.3,0.16,0.02,mat(0x111111,{roughness:.3}),V(0,0,0),phone);
const scrM=new THREE.MeshStandardMaterial({color:0x335577,emissive:0x66aaff,emissiveIntensity:1});
const scrMesh=mesh(new THREE.PlaneGeometry(0.14,0.27),scrM,V(-0.012,0,0),phone);scrMesh.rotation.y=-Math.PI/2;
const SHOTS={
 hook:[V(-0.2,0.55,1.0),V(-0.45,0.25,0),V(-0.15,0.5,0.85),V(-0.45,0.25,0),'dark',38],
 hook2:[V(0.9,1.4,2.6),V(-0.1,0.45,0),V(0.8,1.3,2.3),V(-0.1,0.45,0),'dark',36],
 title:[V(1.8,2.6,2.8),V(0,0.45,0),V(1.6,2.3,2.5),V(0,0.45,0),'cream',36],
 accident:[V(0.2,3.0,2.2),V(-0.1,0,-0.75),V(0.15,2.8,2.0),V(-0.1,0,-0.75),'mint',38],
 lever:[V(0.3,0.7,1.2),V(-0.5,0.25,0),V(0.15,0.6,1.0),V(-0.5,0.22,0),'sky',38],
 learn:[V(0.7,0.9,1.6),V(-0.35,0.25,0),V(0.6,0.8,1.4),V(-0.35,0.25,0),'cream',38],
 predict:[V(0.6,1.5,2.4),V(0,0.45,0),V(0.5,1.35,2.2),V(0,0.45,0),'lav',36],
 result:[V(0.5,0.8,1.5),V(-0.35,0.25,0),V(0.35,0.7,1.25),V(-0.35,0.22,0),'rose',38],
 food:[V(0.9,1.2,1.4),V(-0.4,0.2,-0.12),V(0.75,1.05,1.2),V(-0.4,0.2,-0.12),'gray',38],
 interp:[V(-0.6,1.5,3.6),V(0,1.25,0),V(-0.45,1.45,3.3),V(0,1.25,0),'dark',38],
 counter:[V(0.6,1.5,3.6),V(0,1.25,0),V(0.45,1.45,3.3),V(0,1.25,0),'lav',38],
 end:[V(-3.0,2.3,-2.2),V(0.1,1.55,0),V(-2.7,2.2,-2.0),V(0.1,1.5,0),'dark',40],
 cite:[V(0.9,1.4,2.6),V(-0.1,0.45,0),V(0.8,1.3,2.3),V(-0.1,0.45,0),'cream',36],
};
const scr=(x,y)=>V(x,y,0.5).unproject(camera);
const PER=0.4; // press period (matches sfx tick_every)
function pressAt(u,start){const ph=((u-start)/PER)%1;return u<start?0:Math.max(0,Math.sin(ph*Math.PI*2))}
function setRatAtLever(pr,z=0){ // reared at lever, pr in 0..1
 ratHolder.position.set(-0.36,0.04,z);ratHolder.rotation.set(0,0,0);
 Rt.body.rotation.z=-0.5;Rt.body.position.set(0.02,-0.02-0.025*pr,0);
 Rt.front.forEach(l=>l.rotation.z=-0.6+0.3*pr);Rt.head.rotation.z=0.25;
}
function update(id,u,t,s){
 const L={};
 const inBox=!['accident','interp','counter','end'].includes(id);
 box.visible=inBox;field.visible=id==='accident';brain.visible=id==='interp'||id==='counter';pp.visible=id==='end';
 ratHolder.visible=inBox||id==='accident';wire.visible=swivel.visible=inBox;
 foodSet.visible=id==='food';extras.visible=['predict','title','hook2','lever','learn'].includes(id);
 Rt.body.rotation.set(0,0,0);Rt.body.position.set(0,0,0);Rt.head.rotation.set(0,0,0);Rt.front.forEach(l=>l.rotation.set(0,0,0));
 Rt.belly[0].scale.set(0.2,0.115,0.125);Rt.belly[1].scale.set(0.15,0.12,0.135);
 lev.rotation.z=0;levF.rotation.z=0;lampM.emissiveIntensity=0;spark.visible=false;zap.intensity=0;spotM.emissiveIntensity=0;
 let pr=0,stim=false;
 const pressing=(start,z=0)=>{pr=pressAt(u,start);setRatAtLever(pr,z);lev.rotation.z=-0.35*pr;stim=pr>0.6};
 const tag=(k,txt,cls,w,at,bub=false)=>{L[k]=[txt,cls,w,eout((u-at)/0.25),0,back((u-at)/0.35),bub]};
 if(id==='hook'){pressing(0.2)}
 if(id==='hook2'){pressing(0.3);
  const n=Math.min(4800,Math.floor(Math.pow(clamp((u-0.8)/5.0),2.2)*4800/50)*50);
  if(u>0.8)L['n'+n]=[n.toLocaleString()+' 回','y',scr(0,-0.2),1,0,2.2];
  tag('h','1時間で','',scr(0,-0.2),4.0);if(u>4.0){L.h[4]=-110;L.h[5]*=1.4}}
 if(id==='title'){ratHolder.position.set(0.1,0.04,0.1);ratHolder.rotation.y=0.6+0.2*Math.sin(t*0.8);Rt.head.rotation.y=0.3*Math.sin(t*2.2);
  tag('t','Olds & Milner (1954)','',V(0.1,0.45,0.1),0.3)}
 if(id==='accident'){
  // wander loop: from spot out and back, twice
  const pts=[V(-0.35,0,-0.6),V(0.3,0,-0.3),V(0.3,0,0.4),V(-0.3,0,0.45),V(-0.35,0,-0.6),V(0.2,0,0.0),V(-0.35,0,-0.6)];
  const cv=new THREE.CatmullRomCurve3(pts);const q=eio(clamp((u-0.3)/(s.len-0.6)));
  const p=cv.getPointAt(q),tn=cv.getTangentAt(q);
  ratHolder.position.set(p.x,0.06,p.z);ratHolder.rotation.set(0,Math.atan2(tn.z,-tn.x),0);
  const d=Math.hypot(p.x+0.35,p.z+0.6);stim=d<0.12&&u>0.5;spotM.emissiveIntensity=d<0.3?1.2:0.25;
  Rt.head.rotation.y=0.15*Math.sin(t*6);
  tag('a','ここで電気','y',V(-0.35,0.08,-0.35),1.2);
  if(u>4.2)tag('b','また来た！','',V(-0.35,0.4,-0.6),4.2,true)}
 if(id==='lever'){ratHolder.position.set(0.05,0.04,0.05);ratHolder.rotation.y=0.3;Rt.head.rotation.y=0.3*Math.sin(t*2);
  if(u>3.6&&u<4.0){lev.rotation.z=-0.35;stim=false;lampM.emissiveIntensity=2}
  tag('a','レバー','red',V(-0.5,0.33,0.0),0.8);tag('b','脳に一瞬の電気','y',V(0,1.05,0),3.0)}
 if(id==='learn'){const st=1.2;if(u<st){const k=eio(u/st);ratHolder.position.set(lerp(0.1,-0.36,k),0.04,0);Rt.head.rotation.y=0.2*Math.sin(t*3)}else pressing(st);
  tag('a','自分で押す','y',V(-0.2,0.5,0.1),1.6)}
 if(id==='predict'){ratHolder.position.set(0.0,0.04,0.05);ratHolder.rotation.y=Math.PI*0.15*Math.sin(t*0.9);
  tag('a','餌','teal',V(-0.45,0.35,-0.25),1.2);tag('b','水','teal',V(0.25,0.4,-0.42),1.9);tag('c','休息','teal',V(0.4,0.3,0.25),2.6);
  tag('d','こっちが大事なはず','',V(0,0.05,0.35),3.2);L.d[5]*=1.5}
 if(id==='result'){const exh=4.6;
  if(u<exh)pressing(0.1);
  else{const k=eout((u-exh)/0.8);ratHolder.position.set(-0.3,0.04+0.06*k,0);ratHolder.rotation.set(Math.PI/2*k*0.95,0,0);Rt.front.forEach(l=>l.rotation.z=0.6*k)}
  const n=Math.min(5000,Math.floor(Math.pow(clamp(u/4.4),1.6)*5000/50)*50);
  L['n'+n]=[n.toLocaleString()+' 回','y',scr(0,-0.2),1,0,2.2];
  tag('a','1時間に数千回','red',scr(0,-0.2),2.2);if(u>2.2){L.a[4]=-110;L.a[5]*=1.4}
  if(u>5.0)tag('z','ぐったり…','',V(-0.3,0.35,0.1),5.0,true)}
 if(id==='food'){pressing(0.2,0.1);foodSet.visible=true;
  const thin=eio(clamp((u-1.5)/3.5));Rt.belly[0].scale.set(0.2,0.115-0.03*thin,0.125-0.045*thin);Rt.belly[1].scale.set(0.15,0.12-0.035*thin,0.135-0.05*thin);
  tag('a','餌','teal',V(-0.5,0.3,-0.3),0.6);tag('b','電気','red',V(-0.5,0.3,0.1),1.6);tag('c','餌を食べずに…','',V(0.1,0.15,0.3),4.2)}
 if(id==='interp'||id==='counter'){brain.rotation.y=0.35*Math.sin(t*0.4)-0.2;
  const pulse=0.5+0.5*Math.sin(t*5);glowM.emissiveIntensity=1.2+1.5*pulse;bLight.intensity=1.5+2*pulse;core.scale.setScalar(1+0.15*pulse);
  pathM.opacity=id==='interp'?eout((u-1.5)/0.8):1;
  if(id==='interp'){tag('a','報酬の仕組み','y',brain.localToWorld(V(0.05,-0.1,0)),0.6);if(u>0.6){L.a[4]=-90;L.a[5]*=1.5};tag('b','→ 依存症研究へ','teal',V(0,0.35,0.3),4.0)}
  else{L.a=['気持ちいい（快楽）','',V(-0.3,1.38,0.1),eout((u-2.4)/0.25)*(u>3.8?0.35:1),0,back((u-2.4)/0.35)];
   tag('b','欲しい！','red',V(0.3,1.3,0.2),3.8)}}
 if(id==='end'){const tap=Math.max(0,Math.sin(t*9));hold(tap);scene.updateMatrixWorld(true);{const a=wpos(P.arms[0].hand),b=wpos(P.arms[1].hand);phone.position.copy(a.add(b).multiplyScalar(0.5)).add(V(-0.05,0.07,0));phone.rotation.set(0,Math.PI,-0.9)};scrM.emissiveIntensity=0.9+0.4*Math.sin(t*3.1);
  P.head.rotation.z=0.3;
  tag('a','もう1回…','',wpos(phone).add(V(0,0.3,0)),1.4,true)}
 if(id==='cite'||id==='outro'){pressing(0.1)}
 // wire + spark
 if(ratHolder.visible&&inBox){scene.updateMatrixWorld(true);const a=wpos(Rt.tip),b=V(a.x*0.5,1.17,a.z*0.5);swivel.position.copy(b).add(V(0,0.03,0));
  wire.position.copy(a).add(b).multiplyScalar(0.5);wire.scale.set(1,a.distanceTo(b),1);wire.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())}
 if(stim){scene.updateMatrixWorld(true);const a=wpos(Rt.tip);spark.visible=true;spark.position.copy(a);spark.rotation.set(t*5,t*7,0);zap.position.copy(a);zap.intensity=2.5;lampM.emissiveIntensity=2}
 return L;
}
return {SHOTS,update};
}
